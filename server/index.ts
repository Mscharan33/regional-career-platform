import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { config, isLlmConfigured, isWisprConfigured } from './config';
import { voiceRouter } from './routes/voice';
import { careerRouter } from './routes/career';
import { contentRouter } from './routes/content';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 'loopback');

app.use(
  cors({
    origin(origin, callback) {
      // Same-origin requests (e.g. via the Vite dev proxy) carry no Origin header.
      if (!origin || config.corsOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    methods: ['GET', 'POST'],
  })
);

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, wisprConfigured: isWisprConfigured(), llmConfigured: isLlmConfigured() });
});

app.use('/api/voice', voiceRouter);
app.use('/api/career', careerRouter);
app.use('/api/content', contentRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'not_found', message: 'Unknown API route.' });
});

// Production / Docker: serve the built frontend (npm run build -> dist/) from the same origin,
// so the browser calls /api without CORS and the mic works on http://localhost.
const distDir = fileURLToPath(new URL('../dist', import.meta.url));
const serveFrontend = existsSync(`${distDir}/index.html`);
if (serveFrontend) {
  app.use(express.static(distDir, { index: false, maxAge: '1h' }));
  app.get('*', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(`${distDir}/index.html`);
  });
}

// Body-parser errors (too large / malformed JSON) and anything else unexpected.
app.use(
  (
    err: Error & { type?: string; status?: number },
    _req: express.Request,
    res: express.Response,
    // Express identifies error handlers by their 4-argument signature.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: express.NextFunction
  ) => {
    if (err.type === 'entity.too.large') {
      return res.status(413).json({ error: 'payload_too_large', message: 'Request is too large.' });
    }
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'invalid_json', message: 'Request body is not valid JSON.' });
    }
    console.error('[server] unhandled error', err);
    return res.status(500).json({ error: 'internal_error', message: 'Unexpected server error.' });
  }
);

app.listen(config.port, () => {
  console.log(`[server] VoiceResume API listening on http://localhost:${config.port}`);
  if (serveFrontend) console.log(`[server] Serving web app from ${distDir}`);
  console.log(
    `[server] Wispr Flow: ${isWisprConfigured() ? 'configured' : 'NOT configured (set WISPR_FLOW_API_KEY in server/.env)'}`
  );
  console.log(
    `[server] AI resume parser: ${isLlmConfigured() ? `Gemini (${config.llm.models.join(' → ')})` : 'NOT configured (set LLM_API_KEY in server/.env) — demo parser fallback'}`
  );
});
