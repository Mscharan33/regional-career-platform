import { apiFetch } from '@/lib/api';
import { encodeWavBase64, int16ToBase64 } from '@/services/voice/pcm';
import { PACKET_DURATION_SECS } from '@/services/voice/audioCapture';
import type { LanguageCode, PendulumMode } from '@/types/pendulum';

/**
 * Browser client for Wispr Flow (https://api-docs.wisprflow.ai).
 *
 * Primary path: short-lived client JWT from our backend -> WebSocket streaming (`client_ws`).
 * Fallback path: the same recorded audio is posted as a WAV to our backend REST proxy.
 * The organization API key is never sent to the browser.
 */

export interface VoiceCapabilities {
  wispr: {
    configured: boolean;
    streaming: boolean;
    rest: boolean;
    wsUrl: string | null;
    languages: string[];
    languagesVerified: boolean;
    /** Domain vocabulary (degrees, colleges, tech skills, AI tools) sent as dictionary_context. */
    dictionary: Record<PendulumMode, string[]>;
  };
}

const NO_WISPR: VoiceCapabilities = {
  wispr: {
    configured: false,
    streaming: false,
    rest: false,
    wsUrl: null,
    languages: [],
    languagesVerified: false,
    dictionary: { career: [], content: [] },
  },
};

let capabilitiesPromise: Promise<VoiceCapabilities> | null = null;

/** Fetched once per page load; a failed fetch (server offline) is retried on the next call. */
export function getVoiceCapabilities(): Promise<VoiceCapabilities> {
  if (!capabilitiesPromise) {
    capabilitiesPromise = apiFetch<VoiceCapabilities>('/api/voice/capabilities', { timeoutMs: 5_000 })
      .then((caps) => (caps?.wispr ? caps : NO_WISPR))
      .catch(() => {
        capabilitiesPromise = null;
        return NO_WISPR;
      });
  }
  return capabilitiesPromise;
}

const CLIENT_ID_KEY = 'voiceresume_client_id';

/** Anonymous, stable per-browser id (Wispr asks for a consistent client_id per user). */
function getClientId(): string {
  try {
    const existing = window.localStorage.getItem(CLIENT_ID_KEY);
    if (existing && /^[A-Za-z0-9_-]{8,64}$/.test(existing)) return existing;
  } catch {
    // Storage blocked: fall through to an ephemeral id.
  }
  const id =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  try {
    window.localStorage.setItem(CLIENT_ID_KEY, id);
  } catch {
    // Ignore
  }
  return id;
}

let cachedToken: { accessToken: string; wsUrl: string; expiresAt: number } | null = null;

async function getStreamingToken() {
  if (cachedToken && cachedToken.expiresAt - Date.now() > 60_000) return cachedToken;
  const res = await apiFetch<{ accessToken: string; expiresIn: number; wsUrl: string }>(
    '/api/voice/token',
    { method: 'POST', body: JSON.stringify({ clientId: getClientId() }), timeoutMs: 10_000 }
  );
  cachedToken = {
    accessToken: res.accessToken,
    wsUrl: res.wsUrl,
    expiresAt: Date.now() + res.expiresIn * 1000,
  };
  return cachedToken;
}

interface WisprServerMessage {
  status?: 'auth' | 'info' | 'text' | 'error' | string;
  final?: boolean;
  body?: { text?: string; detected_language?: string };
  message?: unknown;
  error?: unknown;
}

type SessionState = 'idle' | 'connecting' | 'ready' | 'committed' | 'done' | 'failed';

export interface WisprStreamOptions {
  language: LanguageCode;
  mode: PendulumMode;
  dictionary?: string[];
  onInterim?: (text: string) => void;
}

/** One dictation = one WebSocket session: auth -> append packets -> commit -> final text. */
export class WisprStreamSession {
  private ws: WebSocket | null = null;
  private state: SessionState = 'idle';
  private queue: Array<{ pcm: Int16Array; volume: number }> = [];
  private sent = 0;
  private latestText = '';
  private readyPromise: Promise<void> | null = null;
  private finalResolve: ((text: string) => void) | null = null;
  private finalReject: ((err: Error) => void) | null = null;

  constructor(private readonly opts: WisprStreamOptions) {}

  get failed() {
    return this.state === 'failed';
  }

  open(): Promise<void> {
    if (this.readyPromise) return this.readyPromise;
    this.state = 'connecting';

    this.readyPromise = (async () => {
      const token = await getStreamingToken();
      const url = `${token.wsUrl}?client_key=${encodeURIComponent(`Bearer ${token.accessToken}`)}`;

      await new Promise<void>((resolve, reject) => {
        const ws = new WebSocket(url);
        this.ws = ws;
        const timer = window.setTimeout(() => reject(new Error('Wispr Flow auth timed out')), 8_000);

        ws.onopen = () => {
          ws.send(
            JSON.stringify({
              type: 'auth',
              access_token: token.accessToken,
              language: [this.opts.language],
              context: {
                app: { name: 'VoiceResume', type: 'ai' },
                dictionary_context: this.opts.dictionary ?? [],
              },
            })
          );
        };

        ws.onmessage = (ev) => {
          let msg: WisprServerMessage;
          try {
            msg = JSON.parse(typeof ev.data === 'string' ? ev.data : '');
          } catch {
            return;
          }
          this.handleMessage(msg, () => {
            window.clearTimeout(timer);
            resolve();
          });
        };

        ws.onerror = () => {
          window.clearTimeout(timer);
          reject(new Error('Wispr Flow connection error'));
          this.fail(new Error('Wispr Flow connection error'));
        };

        ws.onclose = () => {
          window.clearTimeout(timer);
          if (this.state === 'connecting') reject(new Error('Wispr Flow closed during auth'));
          // Closing after commit without a `final` flag: use the last text we received.
          if (this.state === 'committed') this.complete(this.latestText);
          else if (this.state !== 'done') this.fail(new Error('Wispr Flow connection closed'));
        };
      });

      this.state = 'ready';
      this.flushQueue();
    })().catch((err: Error) => {
      this.fail(err);
      throw err;
    });

    return this.readyPromise;
  }

  private handleMessage(msg: WisprServerMessage, onAuth: () => void) {
    if (msg.status === 'auth') {
      onAuth();
      return;
    }
    if (msg.status === 'error' || msg.error) {
      this.fail(new Error('Wispr Flow reported an error'));
      return;
    }
    if (msg.status === 'text') {
      const text = msg.body?.text ?? '';
      if (text) this.latestText = text;
      if (msg.final) {
        this.complete(this.latestText);
      } else if (text && this.state !== 'committed') {
        this.opts.onInterim?.(text);
      }
    }
  }

  sendPacket(pcm: Int16Array, volume: number) {
    if (this.state === 'failed' || this.state === 'committed' || this.state === 'done') return;
    if (this.state !== 'ready') {
      this.queue.push({ pcm, volume });
      return;
    }
    this.sendAppend([{ pcm, volume }]);
  }

  private flushQueue() {
    if (this.queue.length === 0) return;
    const pending = this.queue;
    this.queue = [];
    // Send in groups of 4 packets (1 second) to keep messages small.
    for (let i = 0; i < pending.length; i += 4) this.sendAppend(pending.slice(i, i + 4));
  }

  private sendAppend(items: Array<{ pcm: Int16Array; volume: number }>) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(
      JSON.stringify({
        type: 'append',
        position: this.sent,
        audio_packets: {
          packets: items.map((i) => int16ToBase64(i.pcm)),
          volumes: items.map((i) => Number(i.volume.toFixed(3))),
          packet_duration: PACKET_DURATION_SECS,
          audio_encoding: 'wav',
          byte_encoding: 'base64',
        },
      })
    );
    this.sent += items.length;
  }

  /** Commits the audio and resolves with Wispr's final transcript. */
  async finish(timeoutMs = 15_000): Promise<string> {
    if (this.state === 'idle') throw new Error('Session was never opened');
    await this.open();
    if (this.state !== 'ready') throw new Error('Wispr Flow session is not ready');

    const finalText = new Promise<string>((resolve, reject) => {
      this.finalResolve = resolve;
      this.finalReject = reject;
    });

    this.flushQueue();
    this.state = 'committed';
    this.ws?.send(JSON.stringify({ type: 'commit', total_packets: this.sent }));

    let timer = 0;
    const timeout = new Promise<string>((resolve, reject) => {
      timer = window.setTimeout(() => {
        // Prefer a late partial over nothing; otherwise let the REST fallback take over.
        if (this.latestText) resolve(this.latestText);
        else reject(new Error('Wispr Flow did not return a final transcript in time'));
      }, timeoutMs);
    });

    try {
      return await Promise.race([finalText, timeout]);
    } finally {
      window.clearTimeout(timer);
      this.close();
    }
  }

  private complete(text: string) {
    if (this.state === 'done') return;
    this.state = 'done';
    this.finalResolve?.(text);
    this.finalResolve = this.finalReject = null;
  }

  private fail(err: Error) {
    if (this.state === 'done' || this.state === 'failed') return;
    this.state = 'failed';
    this.finalReject?.(err);
    this.finalResolve = this.finalReject = null;
    this.close();
  }

  private close() {
    const ws = this.ws;
    this.ws = null;
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      ws.onclose = null;
      try {
        ws.close();
      } catch {
        // Ignore
      }
    }
  }

  abort() {
    this.queue = [];
    this.fail(new Error('aborted'));
  }
}

/** REST fallback: posts the whole recording as a 16 kHz WAV to our backend proxy. */
export async function transcribeRecording(
  packets: Int16Array[],
  language: LanguageCode,
  mode: PendulumMode
): Promise<string> {
  const res = await apiFetch<{ text: string }>('/api/voice/transcribe', {
    method: 'POST',
    body: JSON.stringify({
      audioBase64: encodeWavBase64(packets),
      inputLanguage: language,
      mode,
    }),
    timeoutMs: 70_000,
  });
  return res.text ?? '';
}

/**
 * Turns a finished recording into text: streaming result first, REST second.
 * Resolves with '' when Wispr heard no speech; rejects when both paths fail.
 */
export async function finalizeRecording(
  session: WisprStreamSession | null,
  packets: Int16Array[],
  language: LanguageCode,
  mode: PendulumMode
): Promise<{ text: string; via: 'stream' | 'rest' }> {
  if (session && !session.failed) {
    try {
      return { text: (await session.finish()).trim(), via: 'stream' };
    } catch {
      // Fall through to REST with the same audio.
    }
  } else {
    session?.abort();
  }

  if (packets.length === 0) return { text: '', via: 'rest' };
  const text = await transcribeRecording(packets, language, mode);
  return { text: text.trim(), via: 'rest' };
}
