# The 6-Part Prompt Structure

Every `StructuredPrompt` has these parts. The UI shows them as editable blocks; `assembledText` joins them into the copy-paste prompt.

| Part | Field | What to write |
|---|---|---|
| 1. Role / context | `roleOrContext` | Who the AI should act as, and the situation. "You are an expert educational video designer creating content for an Indian college tech fest." |
| 2. Main objective | `mainObjective` | One sentence: what to produce. "Create a 60-second 3D animated explainer on how AI learns from examples." |
| 3. Target audience | `targetAudience` | Who it's for and their level. "First-year students with no AI background." |
| 4. Important requirements | `importantRequirements` | 3–7 bullets: must-include content, constraints, length, language, facts the user gave |
| 5. Style and format | `styleAndFormat` | Look/tone/structure: "Friendly 3D cartoon, bright colors, 16:9, 6 scenes of ~10 sec" |
| 6. Desired output | `desiredOutput` | Exactly what to return: "A scene-by-scene storyboard: scene number, visuals, narration line, duration" |

## Assembling `assembledText`

**For text-based tools** (ChatGPT, Gemini, Claude, Gamma, Bolt.new, Cursor), use labeled sections:

```
[Role & Context]
...
[Main Objective]
...
[Target Audience]
...
[Important Requirements]
- ...
[Style & Format]
...
[Desired Output]
...
```

**For image and video generators** (Firefly, Ideogram, Runway, Luma), labeled sections don't work well. Write **one flowing description**: subject → action → setting → lighting → camera/composition → style → format. Keep the role/context out of the prompt itself; put it in the explanation instead. See `categories/image.md` and `categories/video.md`.

**For design tools** (Canva, Looka, Figma): a short brief (what, brand name if given, colors, mood, where used), since these tools take short text inputs or templates.

## Rules

- Requirements contain **only user facts plus marked assumptions**. Each assumption also goes in `analysis.assumptions`.
- No contradictions (e.g. "minimal" and "lots of details").
- Put the most important requirement first.
- `isSimplified: true` version: same meaning, max ~60% of the length, short sentences, no technical words (see `refinement.md`).
