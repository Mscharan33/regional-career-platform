# regional-career-platform (Pendulum / VoiceResume)

A voice-first career and content assistant for Indian students: speak in your own language to build or update a resume, find jobs, or turn an idea into an AI prompt.

## Architecture

```
React + Vite (src/)  ──/api──►  Express API (server/)  ──►  Wispr Flow API (speech-to-text)
   mic → 16 kHz PCM ─────── WebSocket (client JWT) ──────►  wss://…/client_ws
```

- **Wispr Flow is the primary voice engine.** The browser streams 16 kHz mono PCM to Wispr over WebSocket using a short-lived client token minted by our server. If streaming fails, the same recording is sent to Wispr's REST API through `POST /api/voice/transcribe`.
- **Fallbacks:** browser Web Speech API (when Wispr isn't configured or a language isn't routed to it), then the editable text box. Progress is never lost.
- The Wispr organization key lives only in `server/.env`. The browser only ever sees short-lived client JWTs.

## Run with Docker (recommended)

```bash
git clone https://github.com/Mscharan33/regional-career-platform.git
cd regional-career-platform
docker compose up --build
```

Open **http://localhost:8080**. One container serves the web app and the API, and its health check is `GET /api/health`.

- It runs without a Wispr key: voice falls back to browser speech recognition, then typing.
- To enable Wispr Flow, copy `server/.env.example` to `server/.env`, set `WISPR_FLOW_API_KEY`, and run `docker compose up -d --force-recreate`. The key is injected when the container starts and is never baked into the image.
- Use `http://localhost`. Browsers only allow microphone access on localhost or HTTPS.
- Stop with `docker compose down`.

## Local development

```bash
npm install
cp server/.env.example server/.env   # add WISPR_FLOW_API_KEY
npm run dev                           # web on :5173 + API on :8787
```

Without a Wispr key the app still runs, using browser speech recognition and typing.

| Script | What it does |
|---|---|
| `npm run dev` | Vite + API server together |
| `npm run dev:web` / `npm run dev:server` | Run each one alone |
| `npm run build && npm start` | Production mode: the API also serves `dist/` on :8787 |
| `npm run typecheck` | Type-check the frontend and the server |
| `npm run lint` / `npm run build` | Lint / production build |

## Voice API (server/)

| Endpoint | Purpose |
|---|---|
| `GET /api/health` | Liveness check and whether Wispr is configured |
| `GET /api/voice/capabilities` | Wispr status, routed languages and domain dictionary |
| `POST /api/voice/token` | `{ clientId }` → short-lived Wispr client JWT and WebSocket URL |
| `POST /api/voice/transcribe` | `{ audioBase64, inputLanguage, mode }` → `{ text, detectedLanguage, totalTimeMs }` (REST fallback, max 25 MB / 6 min) |

Rate limits are per IP and in memory: 20 token requests and 12 transcriptions per minute by default.

## Before the demo: verify with a real key

Wispr's docs leave a few details open, so check these once with a live key:

1. **Languages:** Wispr does not publish a language list. Test Telugu (`te`), Hindi (`hi`) and Tamil (`ta`). Remove any code that fails from `WISPR_FLOW_LANGUAGES`, and those languages will fall back to browser speech.
2. **Streaming auth:** the client connects to `client_ws?client_key=Bearer <JWT>` and also sends the JWT as `access_token` in the auth message.
3. **Packet format:** streaming sends raw int16 PCM packets (as in Wispr's quickstart). REST sends a full WAV file.

## Not built yet

Phase 2+ from `Pendulum-Backend-Integration-Report`: LLM endpoints (`/api/career/*`, `/api/content/*`), PDF export, DOCX upload, job matching and apply, and Supabase auth and database. Resume and prompt logic in `src/services/aiService.ts` is still a deterministic mock.
