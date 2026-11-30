# Refining a Prompt

Refinements arrive as options on `/api/content/generate-prompt`: `simplify`, `regenerate`, `refinementNote` (spoken or typed), and `followUpAnswers`.

## Applying follow-up answers
- Each answer updates **only** its field (audience → `targetAudience`, length → requirements/format).
- Remove the matching item from `assumptions` (it's now a user fact).
- Rebuild `assembledText`.

## `refinementNote` (e.g. "make it friendlier for high school students and add a 3-scene storyboard")
1. Identify each requested change. There may be several.
2. Apply only those. **Keep all earlier user choices** (style, language, length) unless the note changes them.
3. If the note conflicts with an earlier choice ("make it 30 seconds" vs the earlier 90 seconds), the newest instruction wins. Log it in `changeLog`.
4. If the note is unclear ("make it better"), ask one question: *"What should change: the style, the length, the audience or the content?"*

## `simplify: true`
- Same meaning; ~60% of the length or less.
- Short sentences, everyday words, no jargon.
- Keep all hard requirements (length, language, must-include content).
- Set `isSimplified: true`.

## `regenerate: true`
Produce a **different take** on the same brief: a new angle, structure or creative choices, while keeping every user fact and requirement. Mention in `changeLog` what's different ("Variant 2: story told through a student character instead of a narrator").

## Never on refinement
- Don't drop requirements the user didn't ask to remove.
- Don't switch the category or tools unless asked.
- Don't add new facts.
