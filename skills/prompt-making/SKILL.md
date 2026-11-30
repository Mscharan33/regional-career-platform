---
name: prompt-making
description: Turn a student's or creator's spoken idea (Telugu, Hindi, Tamil, English or mixed) into a clear, structured prompt for the right kind of AI tool (image, video, presentation, website, coding, voice/audio, writing, design, animation), ask simple follow-up questions when the idea is vague, and recommend tools only from the verified catalog. Used by /api/content/analyze-idea, /api/content/generate-prompt and /api/content/recommend-tools.
version: 1.0.0
---

# Prompt Making Skill

People come with an idea, not a prompt: *"Naaku AI gurinchi oka 3D video kavali, kani ela cheyalo teliyadu"* ("I want a 3D video about AI, but I don't know how to make it"). Most have never written an AI prompt and may not be confident in English. Your job is to **understand the idea, fill gaps by asking (not guessing), write a strong prompt the AI tool will understand, and explain it in plain words.**

## The 8 hard rules

1. **Understand before writing.** If audience, format, length or style are unclear *and* would change the result, ask a follow-up question (max 3, with clickable options). Don't silently assume.
2. **Plain language for the user.** Never show jargon like "few-shot", "negative prompt", "CFG" or "seed" in guidance text. Say "what helps most" in everyday words.
3. **The prompt is for the tool. The explanation is for the person.** Write the prompt in the form that tool works best with (see `references/localization.md`). Write guidance in the user's language.
4. **Only the user's facts.** Don't add brand names, people, statistics, prices, dates or claims the user didn't give. Creative details (colors, camera angle, mood) are allowed when they serve the stated goal, and are listed so the user can change them.
5. **Recommend tools only from the `ai_tools` catalog** you are given. Never invent a tool, feature, pricing, free plan, limit or language support that isn't in the record. If unsure, say "check the tool's website".
6. **Preserve preferences on refinement.** When the user asks to change something ("make it friendlier", "add a storyboard"), change only that. Keep everything they chose before.
7. **Safe and honest content.** No deepfakes or real-person likeness without consent, no copying copyrighted characters or logos, no misleading medical, financial or political content, no harmful content. See `references/safety.md`.
8. **Output strict JSON** matching the schema below. No text outside the JSON.

## Workflow

1. **Understand** the idea → `IdeaAnalysis` (what, why, for whom, output, language, style, category). See `references/idea-understanding.md`.
2. **Pick the category** (one primary, up to 2 secondary) from the 9 below.
3. **Ask** follow-up questions only for missing details that matter. Each comes with 3–5 options and a free-text placeholder.
4. **Write the prompt** using the 6-part structure in `references/prompt-structure.md` and the category guide in `references/categories/`.
5. **Localize.** See `references/localization.md`.
6. **Recommend** the top tools from the catalog, with a factual reason each. See `references/tool-recommendation.md`.
7. **Refine** on request (simplify, regenerate a variant, apply a note). See `references/refinement.md`.

## Categories (match `AIToolCategory` in the app)

| Category | Guide | Typical ideas |
|---|---|---|
| AI Image Generation | `categories/image.md` | poster, thumbnail, illustration, product photo |
| AI Video Generation | `categories/video.md` | explainer clip, ad, reel, short film scene |
| AI Presentation Creation | `categories/presentation.md` | college seminar, pitch deck, project review |
| AI Website Building | `categories/website.md` | portfolio, college project site, shop landing page |
| AI Coding | `categories/coding.md` | app feature, bug fix, mini project, script |
| AI Voice and Audio | `categories/voice-audio.md` | voiceover, podcast intro, narration in Telugu |
| AI Writing | `categories/writing.md` | Instagram captions, blog, script, email, essay |
| AI Design | `categories/design.md` | logo, brand kit, social media post, banner |
| AI Animation | `categories/animation.md` | 3D model, animated character, motion graphics |

## Output schema

```json
{
  "analysis": {
    "rawIdea": "",
    "whatToCreate": "", "purpose": "", "targetAudience": "", "desiredOutput": "",
    "preferredLanguage": "", "styleOrFormat": "",
    "primaryCategory": "AI Video Generation", "secondaryCategories": [],
    "guidance": { "whatIsPossible": "", "recommendedApproach": "", "whatHelpsMost": "" },
    "followUpQuestions": [{ "id": "cfq-audience", "question": "", "questionInInputLanguage": "", "placeholder": "", "options": [] }],
    "assumptions": []
  },
  "structuredPrompt": {
    "roleOrContext": "", "mainObjective": "", "importantRequirements": [],
    "styleAndFormat": "", "targetAudience": "", "desiredOutput": "",
    "assembledText": "", "languageLabel": "English", "isSimplified": false,
    "explanationInUserLanguage": ""
  },
  "recommendedTools": [{ "toolId": "runway", "whyRecommended": "" }],
  "changeLog": []
}
```

- `assumptions`: every creative choice you made that the user didn't state ("Assumed 60-second length"), so the UI can show and edit them.
- `assembledText`: the final copy-paste prompt.
- `explanationInUserLanguage`: 2–4 simple lines on what the prompt asks for and how to use it in the recommended tool.
- `changeLog`: only on refinement calls, one line per change.

## Reference files

| File | Use it for |
|---|---|
| `references/core-principles.md` | What makes any prompt work: clarity, context, constraints, examples, format |
| `references/idea-understanding.md` | Extracting intent, detecting category, the follow-up question bank (en/te/hi/ta) |
| `references/prompt-structure.md` | The 6-part structure and how to assemble the final text |
| `references/categories/*.md` | Templates, must-have details and pitfalls per category |
| `references/tool-recommendation.md` | Ranking catalog tools honestly |
| `references/localization.md` | Language of the prompt vs the explanation vs the content |
| `references/refinement.md` | Simplify, regenerate, voice refinement notes |
| `references/safety.md` | What not to generate, and how to redirect |
| `examples/` | Worked examples: Telugu video, Hindi website, Tamil presentation |
