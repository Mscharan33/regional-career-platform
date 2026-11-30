# regional-career-platform (Pendulum / VoiceResume)

A voice-first career and content assistant for Indian students: speak in your own language to build or update a resume, match it to a job, or turn an idea into an AI prompt.

## Architecture

```
React + Vite (src/)  ──/api──►  Express API (server/)  ──►  Gemini (resume + prompt AI)
                                        └─────────────────►  Wispr Flow API (speech-to-text, when a key is set)
```

## How voice input works today

| Way to speak | Status | How it works |
|---|---|---|
| **Wispr Flow desktop app** | ✅ Used in our demo | Dictate with Wispr Flow straight into the app's editable text box (works in any language Wispr Flow supports, no API key needed) |
| **Browser speech recognition** | ✅ Active by default | The mic button uses the browser's Web Speech API (Chrome / Edge) in the selected language |
| **Wispr Flow API** | 🔧 Built, not yet live | Server-side integration is implemented (see below) but runs only once `WISPR_FLOW_API_KEY` is set; it has been tested against a mock Wispr server, not yet with a real key |
| **Typing** | ✅ Always available | Every voice box is also an editable text box, so progress is never lost |

**Wispr Flow API integration (ready for a key).** When a key is configured, the mic switches to Wispr automatically: the browser streams 16 kHz mono PCM to Wispr over WebSocket using a short-lived client token minted by our server, and if streaming fails the same recording is sent to Wispr's REST API through `POST /api/voice/transcribe`. Languages Wispr doesn't handle fall back to browser speech. The Wispr organization key lives only in `server/.env`; the browser only ever sees short-lived client tokens.

## Run with Docker (recommended)

```bash
git clone https://github.com/Mscharan33/regional-career-platform.git
cd regional-career-platform
docker compose up --build
```

Open **http://localhost:8080**. One container serves the web app and the API, and its health check is `GET /api/health`.

- It runs without a Wispr key: voice falls back to browser speech recognition, then typing.
- To enable Wispr Flow, copy `server/.env.example` to `server/.env`, set `WISPR_FLOW_API_KEY`, and run `docker compose up -d --force-recreate`. The key is injected when the container starts and is never baked into the image.
- To enable the **AI resume parser**, set `LLM_API_KEY` (free Gemini key from aistudio.google.com) in `server/.env`. The default model is `gemini-flash-lite-latest`, with `gemini-flash-latest` as backup. Without a key, the app uses the offline demo parser, and the UI badge shows which one is active.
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

## Resume output

- **One clean ATS template:** single column, standard headings, no tables, icons or images (`src/components/career/ResumeDocument.tsx`). Toggle **Resume / Edit** in the preview section.
- **Download PDF** draws the resume with **jsPDF** as real text (`src/services/resumePdf.ts`), so ATS systems can read it. It's not a screenshot. A `.txt` export uses the same layout.
- The layout and the PDF approach are adapted from [ResumeAI](https://github.com/AsthaChandel123/react-fullstack-resume-builder-capstone) (MIT). See `THIRD_PARTY_NOTICES.md`.

## Career AI API (server/)

| Endpoint | Purpose |
|---|---|
| `POST /api/career/parse` | `{ transcript, inputLanguage, outputLanguage }` → resume + follow-up questions (in the speaker's language) + read-back confirmations + suggestions |
| `POST /api/career/follow-up` | `{ currentResume, question, answer, inputLanguage }` → merges the answer into only the relevant section |

| `POST /api/content/prompt` | `{ idea, inputLanguage, followUpAnswers, options, toolCatalog }` → idea analysis (in the speaker's language), structured prompt, and recommended tools chosen only from the app's catalog. Handles analyze, regenerate, simplify, refine and translate |

The career endpoints use the `resume-making` skill and the content endpoint uses the `prompt-making` skill as Gemini's system prompt. A server-side normalizer removes placeholder or invalid contact data, and limits are 15 requests per minute per IP.

## Skills (LLM instructions)

`skills/` holds Markdown "skills": the rules and examples the AI follows. `server/lib/skills.ts` loads one into a system prompt.

| Skill | Status | Used by (Phase 2) |
|---|---|---|
| `skills/resume-making/` | ✅ Written: hard rules (never invent facts), sections, bullets, follow-ups in en/te/hi/ta, multilingual input, role guides, update commands, 3 templates, ATS checklist, 3 worked examples | `/api/career/parse`, `/follow-up`, `/summary`, `/propose-update` |
| `skills/prompt-making/` | ✅ Written: 8 hard rules (catalog-only tool facts, plain-language guidance, safety), idea understanding and follow-up bank (en/te/hi/ta), 6-part prompt structure, localization (prompt vs explanation vs content language), refinement, safety, 9 category guides, 3 worked examples | `/api/content/analyze-idea`, `/generate-prompt`, `/recommend-tools` |

Load only the relevant category guides to save tokens: `loadSkill('prompt-making', { categories: ['video', 'voice-audio'] })`. `PROMPT_CATEGORY_GUIDES` maps the app's `AIToolCategory` names to guide files.

Sources and licenses are listed in each skill's `SOURCES.md`.

## When a Wispr API key is available: verify these

Wispr's docs leave a few details open, so check these with a live key before relying on the API path:

1. **Languages:** Wispr does not publish a language list. Test Telugu (`te`), Hindi (`hi`) and Tamil (`ta`). Remove any code that fails from `WISPR_FLOW_LANGUAGES`, and those languages will fall back to browser speech.
2. **Streaming auth:** the client connects to `client_ws?client_key=Bearer <JWT>` and also sends the JWT as `access_token` in the auth message.
3. **Packet format:** streaming sends raw int16 PCM packets (as in Wispr's quickstart). REST sends a full WAV file.

## Status

**Built:** Gemini-powered resume parsing, follow-up questions and merging (`/api/career/*`); idea-to-prompt with tool suggestions (`/api/content/*`); job-description tailoring with match score; text-based ATS PDF export; Docker deployment. `src/services/aiService.ts` is now only the offline fallback used when the AI is unavailable.

**Not built yet:** live Wispr Flow API use (needs a key), server-side PDF/DOCX resume upload parsing, a daily job feed and apply flow inside the app, user accounts and saved resumes (Supabase), automated tests and CI.
