import { config } from '../config';

/**
 * Minimal Gemini client (REST, no SDK) that returns parsed JSON.
 * Models in config.llm.models are tried in order; overloaded/unavailable models fall through
 * to the next one. The API key stays on the server.
 */

export class LlmError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly retryable = false
  ) {
    super(message);
  }
}

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

interface GenerateJsonInput {
  system: string;
  user: string;
  temperature?: number;
}

export interface GenerateJsonResult<T> {
  data: T;
  model: string;
  latencyMs: number;
}

/** Extracts the first JSON object from model text (handles ```json fences or stray prose). */
export function parseJsonLoose(text: string): unknown {
  const trimmed = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start >= 0 && end > start) return JSON.parse(trimmed.slice(start, end + 1));
    throw new LlmError('Model did not return valid JSON', 502, true);
  }
}

async function callGemini(model: string, input: GenerateJsonInput): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.llm.timeoutMs);
  try {
    const res = await fetch(`${GEMINI_BASE}/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', 'X-goog-api-key': config.llm.apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: input.system }] },
        contents: [{ role: 'user', parts: [{ text: input.user }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: input.temperature ?? 0.2,
        },
      }),
    });

    const body = (await res.json().catch(() => ({}))) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> }; finishReason?: string }>;
      error?: { message?: string };
    };

    if (!res.ok) {
      const retryable = res.status === 429 || res.status >= 500;
      throw new LlmError(
        `Gemini ${model} failed (${res.status}): ${body.error?.message?.slice(0, 160) ?? 'unknown error'}`,
        res.status,
        retryable
      );
    }

    const text = body.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
    if (!text) {
      throw new LlmError(
        `Gemini ${model} returned no text (finishReason: ${body.candidates?.[0]?.finishReason ?? 'n/a'})`,
        502,
        true
      );
    }
    return parseJsonLoose(text);
  } catch (err) {
    if (err instanceof LlmError) throw err;
    if (err instanceof Error && err.name === 'AbortError') {
      throw new LlmError(`Gemini ${model} timed out`, 504, true);
    }
    if (err instanceof SyntaxError) throw new LlmError('Model returned malformed JSON', 502, true);
    throw new LlmError(`Could not reach Gemini (${model})`, 502, true);
  } finally {
    clearTimeout(timer);
  }
}

export async function generateJson<T>(input: GenerateJsonInput): Promise<GenerateJsonResult<T>> {
  if (!config.llm.apiKey) throw new LlmError('LLM is not configured', 503);

  let lastError: LlmError | null = null;
  // Gemini "high demand" (503/429) spikes are usually brief: try every model, then one more
  // round after a short pause, before letting the app fall back to the offline parser.
  for (let round = 0; round < 2; round += 1) {
    if (round > 0) await new Promise((r) => setTimeout(r, 1500));
    for (const model of config.llm.models) {
      const started = Date.now();
      try {
        const data = (await callGemini(model, input)) as T;
        return { data, model, latencyMs: Date.now() - started };
      } catch (err) {
        lastError = err instanceof LlmError ? err : new LlmError('Unknown LLM error', 500);
        console.warn(`[llm] ${lastError.message}${round > 0 ? ' (retry)' : ''}`);
        if (!lastError.retryable) throw lastError;
        // A timeout already cost the full budget; don't spend another round on it.
        if (lastError.status === 504 && round > 0) break;
      }
    }
  }
  throw lastError ?? new LlmError('No LLM model configured', 503);
}
