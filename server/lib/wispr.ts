import { config } from '../config';

/**
 * Thin server-side client for the Wispr Flow API (https://api-docs.wisprflow.ai).
 * The organization API key never leaves this module.
 */

export class WisprError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly detail?: string
  ) {
    super(message);
  }
}

export type WisprMode = 'career' | 'content';

/** Domain vocabulary that helps Wispr spell names, degrees and tools correctly. */
const DICTIONARY: Record<WisprMode, string[]> = {
  career: [
    'B.Tech', 'M.Tech', 'B.Sc', 'M.Sc', 'B.Com', 'BBA', 'MBA', 'MCA', 'BCA', 'CGPA', 'SGPA',
    'JNTU', 'JNTUH', 'JNTUK', 'Osmania University', 'Andhra University', 'VIT', 'SRM', 'IIT', 'NIT',
    'Python', 'Java', 'JavaScript', 'TypeScript', 'React', 'Node.js', 'SQL', 'MySQL', 'PostgreSQL',
    'MongoDB', 'HTML', 'CSS', 'Tailwind CSS', 'Git', 'GitHub', 'Docker', 'AWS', 'Power BI', 'Tableau',
    'Excel', 'Machine Learning', 'Data Analyst', 'REST API', 'Spring Boot', 'Django', 'Flask',
    'internship', 'resume', 'LinkedIn', 'NPTEL', 'Coursera',
  ],
  content: [
    'Runway', 'Gamma', 'Bolt.new', 'ElevenLabs', 'Midjourney', 'Canva', 'Figma', 'ChatGPT', 'Claude',
    'Gemini', 'Luma', 'Meshy', 'Suno', 'Lovable', 'Cursor', 'storyboard', 'explainer', 'reel',
    'thumbnail', 'logo', 'presentation', 'website', 'animation', '3D',
  ],
};

export function buildDictionary(mode: WisprMode, extra: unknown): string[] {
  const extras = Array.isArray(extra)
    ? extra
        .filter((w): w is string => typeof w === 'string')
        .map((w) => w.trim())
        .filter((w) => w.length > 0 && w.length <= 40)
        .slice(0, 50)
    : [];
  return Array.from(new Set([...DICTIONARY[mode], ...extras]));
}

async function wisprFetch(path: string, init: RequestInit, timeoutMs = 30_000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${config.wispr.restBase}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${config.wispr.apiKey}`,
        'Content-Type': 'application/json',
        ...(init.headers || {}),
      },
    });
    const text = await res.text();
    let body: unknown = null;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = { detail: text.slice(0, 300) };
    }
    if (!res.ok) {
      const detail =
        body && typeof body === 'object' && 'detail' in body
          ? String((body as { detail: unknown }).detail)
          : undefined;
      throw new WisprError(`Wispr Flow request failed (${res.status})`, res.status, detail);
    }
    return body as Record<string, unknown>;
  } catch (err) {
    if (err instanceof WisprError) throw err;
    if (err instanceof Error && err.name === 'AbortError') {
      throw new WisprError('Wispr Flow request timed out', 504);
    }
    throw new WisprError('Could not reach Wispr Flow', 502);
  } finally {
    clearTimeout(timer);
  }
}

/** Mints a short-lived client JWT so the browser can stream audio without the org key. */
export async function generateClientToken(clientId: string) {
  const body = await wisprFetch('/generate_access_token', {
    method: 'POST',
    body: JSON.stringify({ client_id: clientId, duration_secs: config.wispr.tokenTtlSecs }),
  });
  const accessToken = typeof body.access_token === 'string' ? body.access_token : '';
  if (!accessToken) throw new WisprError('Wispr Flow returned no access token', 502);
  const expiresIn = typeof body.expires_in === 'number' ? body.expires_in : config.wispr.tokenTtlSecs;
  return { accessToken, expiresIn };
}

/** Pre-warms Wispr's inference path at dictation start (best effort, never throws). */
export function warmUp() {
  wisprFetch('/warmup_dash', { method: 'GET' }, 5_000).catch(() => {});
}

export interface TranscribeInput {
  audioBase64: string;
  language?: string;
  dictionary: string[];
  userFirstName?: string;
}

export async function transcribe(input: TranscribeInput) {
  const body = await wisprFetch(
    '/api',
    {
      method: 'POST',
      body: JSON.stringify({
        audio: input.audioBase64,
        ...(input.language ? { language: [input.language] } : {}),
        context: {
          app: { name: 'VoiceResume', type: 'ai' },
          dictionary_context: input.dictionary,
          ...(input.userFirstName ? { user_first_name: input.userFirstName } : {}),
        },
      }),
    },
    60_000
  );
  return {
    id: typeof body.id === 'string' ? body.id : '',
    text: typeof body.text === 'string' ? body.text : '',
    detectedLanguage: typeof body.detected_language === 'string' ? body.detected_language : null,
    totalTimeMs: typeof body.total_time === 'number' ? body.total_time : null,
  };
}
