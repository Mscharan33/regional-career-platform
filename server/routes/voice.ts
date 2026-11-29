import express, { Router, type Response } from 'express';
import { config, isWisprConfigured } from '../config';
import { rateLimit } from '../lib/rateLimit';
import {
  WisprError,
  buildDictionary,
  generateClientToken,
  transcribe,
  warmUp,
  type WisprMode,
} from '../lib/wispr';

export const voiceRouter = Router();

const CLIENT_ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
const LANG_RE = /^[a-z]{2}$/;
// 25 MB decoded audio limit from Wispr Flow ≈ 34.9M base64 characters.
const MAX_BASE64_CHARS = Math.ceil((25 * 1024 * 1024 * 4) / 3);

function notConfigured(res: Response) {
  return res.status(503).json({
    error: 'wispr_not_configured',
    message: 'Wispr Flow is not configured on the server. Browser speech and text input still work.',
  });
}

function sendWisprError(res: Response, err: unknown) {
  if (err instanceof WisprError) {
    const status = err.status === 401 ? 502 : err.status >= 400 && err.status < 600 ? err.status : 502;
    // 401 from Wispr means OUR org key is wrong — don't leak that as a client auth error.
    console.error(`[voice] ${err.message}${err.detail ? `: ${err.detail}` : ''}`);
    return res.status(status).json({
      error: 'wispr_error',
      message:
        err.status === 413
          ? 'Recording is too long. Please keep it under 6 minutes.'
          : 'Voice transcription failed. Please try again — your text is safe.',
    });
  }
  console.error('[voice] unexpected error', err);
  return res.status(500).json({ error: 'internal_error', message: 'Unexpected server error.' });
}

function parseMode(value: unknown): WisprMode {
  return value === 'content' ? 'content' : 'career';
}

/** GET /api/voice/capabilities — lets the UI decide which voice engine and languages to offer. */
voiceRouter.get('/capabilities', (_req, res) => {
  const configured = isWisprConfigured();
  res.json({
    wispr: {
      configured,
      streaming: configured,
      rest: configured,
      wsUrl: configured ? config.wispr.clientWsUrl : null,
      languages: configured ? config.wispr.languages : [],
      // Wispr does not publish a language list; codes above are configured, not verified.
      languagesVerified: false,
      dictionary: {
        career: buildDictionary('career', []),
        content: buildDictionary('content', []),
      },
    },
    fallbacks: ['browser-speech', 'text'],
  });
});

/** POST /api/voice/token — mints a short-lived Wispr client JWT for WebSocket streaming. */
voiceRouter.post(
  '/token',
  express.json({ limit: '4kb' }),
  rateLimit(config.rateLimit.tokenPerWindow, config.rateLimit.windowMs),
  async (req, res) => {
    if (!isWisprConfigured()) return notConfigured(res);

    const clientId = typeof req.body?.clientId === 'string' ? req.body.clientId : '';
    if (!CLIENT_ID_RE.test(clientId)) {
      return res.status(400).json({ error: 'invalid_client_id', message: 'clientId is missing or malformed.' });
    }

    try {
      const { accessToken, expiresIn } = await generateClientToken(`vr-${clientId}`);
      warmUp();
      res.setHeader('Cache-Control', 'no-store');
      return res.json({ accessToken, expiresIn, wsUrl: config.wispr.clientWsUrl });
    } catch (err) {
      return sendWisprError(res, err);
    }
  }
);

/** POST /api/voice/transcribe — REST fallback: forwards a 16 kHz mono WAV clip to Wispr Flow. */
voiceRouter.post(
  '/transcribe',
  express.json({ limit: '36mb' }),
  rateLimit(config.rateLimit.transcribePerWindow, config.rateLimit.windowMs),
  async (req, res) => {
    if (!isWisprConfigured()) return notConfigured(res);

    const { audioBase64, inputLanguage, mode, context } = req.body ?? {};

    if (typeof audioBase64 !== 'string' || audioBase64.length < 100) {
      return res.status(400).json({ error: 'no_audio', message: 'No audio was received. Please record again.' });
    }
    if (audioBase64.length > MAX_BASE64_CHARS) {
      return res.status(413).json({ error: 'audio_too_large', message: 'Recording is too long. Please keep it under 6 minutes.' });
    }
    if (!/^[A-Za-z0-9+/=]+$/.test(audioBase64.slice(0, 1000))) {
      return res.status(400).json({ error: 'invalid_audio', message: 'Audio must be base64-encoded WAV.' });
    }

    const language =
      typeof inputLanguage === 'string' && LANG_RE.test(inputLanguage) ? inputLanguage : undefined;
    const userFirstName =
      typeof context?.userFirstName === 'string' ? context.userFirstName.trim().slice(0, 40) : undefined;

    try {
      const result = await transcribe({
        audioBase64,
        language,
        dictionary: buildDictionary(parseMode(mode), context?.dictionary),
        userFirstName: userFirstName || undefined,
      });
      res.setHeader('Cache-Control', 'no-store');
      return res.json(result);
    } catch (err) {
      return sendWisprError(res, err);
    }
  }
);
