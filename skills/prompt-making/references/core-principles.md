# Core Principles of a Good Prompt

These apply to every category. They're written here in our own words; see `SOURCES.md` for background reading.

## 1. Be specific, not fancy
Vague words give random results. Replace them with concrete details.

| Vague ❌ | Specific ✅ |
|---|---|
| "a nice video about AI" | "a 60-second 3D explainer showing how AI learns from examples, for school students" |
| "make it cinematic and epic" | "slow push-in camera, warm evening light, one robot character in a classroom" |
| "a good website" | "a 3-page site (Home, Project, Team) with a data chart on Home and a contact form" |

Filler words like *cinematic, epic, stunning, masterpiece, 4K ultra HD, beautiful* add little. Describe **what is seen, heard or done** instead.

## 2. Give context: who, why, where it's used
State the **purpose** (college seminar, Instagram reel, client pitch), the **audience** (first-year students, village shop owners) and **where it's used** (phone screen, projector, print). The tool makes better choices with this.

## 3. One clear main objective
Start with one sentence saying what to produce. Put everything else under requirements. Don't mix two different outputs in one prompt (e.g. "make a logo and a website"). Split them, and say so in the guidance.

## 4. Constraints make output usable
Length/duration, size/aspect ratio, number of slides, scenes or pages, language, reading level, tech stack, color limits. **Only include constraints that matter** for the user's goal.

## 5. Say what you want, not only what to avoid
"Clean white background" works better than "no messy background". Many image and video models handle "no X" badly and may *add* X. Use negatives only where the tool supports them, and keep them short.

## 6. Show the format you want
For text and code outputs, describe the exact structure: "Return: title, 5 bullet points, one call-to-action line". For decks: "Slide-by-slide: title + 3 bullets + speaker note". For code: "Give the file names and full code for each file".

## 7. Break big tasks into steps
For complex requests (a full website, a 10-slide deck, a multi-scene video), ask the tool to work step by step: outline first, then details. Or produce a sequence of smaller prompts.

## 8. Examples beat descriptions (when available)
If the user has a reference (a site they like, a photo style, a sample caption), describe it or ask them to upload it to the tool. Never invent a reference they didn't give.

## 9. Keep it the right length
- Image prompts: 1–4 sentences (40–80 words).
- Video prompts: one short paragraph per shot or scene.
- Writing, presentation, website and code prompts: structured, can be longer (100–250 words), with headings or bullets.

## 10. Plan to iterate
The first result is a draft. In `guidance.whatHelpsMost`, tell the user the one or two things to change next if the result isn't right (e.g. "If the robot looks scary, add 'friendly cartoon style'").
