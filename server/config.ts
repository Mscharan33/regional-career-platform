import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// Load server/.env regardless of the directory the server is started from.
dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });

/**
 * Server-side configuration. Secrets live ONLY here (never in VITE_* variables).
 * See server/.env.example for every supported variable.
 */

const DEFAULT_WISPR_BASE = 'https://platform-api.wisprflow.ai/api/v1/dash';

function readInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function readList(name: string, fallback: string[]): string[] {
  const raw = process.env[name];
  if (!raw) return fallback;
  return raw
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

const restBase = (process.env.WISPR_FLOW_REST_URL || DEFAULT_WISPR_BASE).replace(/\/+$/, '');

export const config = {
  port: readInt('PORT', 8787),
  corsOrigins: readList('CORS_ORIGIN', ['http://localhost:5173', 'http://localhost:5174']),

  wispr: {
    apiKey: process.env.WISPR_FLOW_API_KEY?.trim() || '',
    restBase,
    /** Browser-facing WebSocket URL that accepts a short-lived client JWT. */
    clientWsUrl:
      process.env.WISPR_FLOW_WS_URL?.trim() ||
      `${restBase.replace(/^http/, 'ws')}/client_ws`,
    tokenTtlSecs: readInt('WISPR_FLOW_TOKEN_TTL_SECS', 900),
    /**
     * ISO 639-1 codes we send to Wispr Flow. Wispr advertises 100+ languages but does not
     * publish a list, so verify each code with a live request before relying on it.
     */
    languages: readList('WISPR_FLOW_LANGUAGES', [
      'en', 'hi', 'te', 'ta', 'kn', 'ml', 'mr', 'bn', 'gu', 'pa', 'or', 'as', 'ur',
    ]),
  },

  llm: {
    provider: (process.env.LLM_PROVIDER?.trim().toLowerCase() || 'gemini') as 'gemini',
    apiKey: process.env.LLM_API_KEY?.trim() || '',
    /** Tried in order; later models are used when earlier ones are overloaded (429/5xx). */
    models: readList('LLM_MODEL', ['gemini-flash-lite-latest']).concat(
      readList('LLM_FALLBACK_MODELS', ['gemini-flash-latest'])
    ),
    // Normal replies take 2–4 s; keep the worst case (2 rounds × all models) under ~45 s.
    timeoutMs: readInt('LLM_TIMEOUT_MS', 20_000),
  },

  rateLimit: {
    windowMs: 60_000,
    tokenPerWindow: readInt('RATE_LIMIT_TOKEN_PER_MIN', 20),
    transcribePerWindow: readInt('RATE_LIMIT_TRANSCRIBE_PER_MIN', 12),
    careerPerWindow: readInt('RATE_LIMIT_CAREER_PER_MIN', 15),
  },
} as const;

export const isWisprConfigured = () => config.wispr.apiKey.length > 0;
export const isLlmConfigured = () => config.llm.apiKey.length > 0;
