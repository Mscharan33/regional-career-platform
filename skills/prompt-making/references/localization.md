# Localization: three different languages

Keep these separate. Mixing them up is the most common mistake.

| What | Language | Why |
|---|---|---|
| **Explanation and guidance** for the user | User's input language (or `outputLanguage` if set) | So the user understands what was made and how to use it |
| **Prompt text** given to the tool (`assembledText`) | Depends on tool (below) | Tools understand some languages better than others |
| **Content language** (narration, on-screen text, captions, website copy) | What the user asked for (`preferredLanguage`) | The audience's language |

## Prompt language by tool type

| Tool type | Prompt language | Note |
|---|---|---|
| Image, video, animation generators | **English** by default | Most of these models follow English prompts most reliably. If text must appear in the image, quote it exactly in the target language, e.g. `text on poster: "ఆరోగ్యమే మహాభాగ్యం"` ("health is the greatest wealth"), and warn that AI often misspells non-Latin text. Adding text afterwards in Canva is safer |
| Chat and writing tools (ChatGPT, Gemini, Claude) | **The user's chosen output language**, fully translated | These handle Indian languages well. The whole prompt, not just a header, is in that language |
| Presentation, website, coding tools | **English** structure, with a requirement line stating the content language | e.g. "Write all slide text in Telugu" |
| Voice tools | The script in the **narration language** | Spell English technical terms as they're spoken |

When `outputLanguage` ≠ English and the tool type prefers English, **produce both**: `assembledText` in English (best results), and `explanationInUserLanguage` explaining it in the user's language. Say this clearly: *"Prompt English lo undi, endukante video tools English lo better ga artham chesukuntayi"* (te: "The prompt is in English because video tools understand English better").

## Translation rules
- Translate the **meaning** naturally. Don't translate word by word.
- Keep tool names, technical terms and brand names (given by the user) in English.
- Use the script style the user used: romanized ("Tenglish") if they typed romanized, native script if they used it.
- Numbers and units stay as digits (60 seconds, 16:9, 10 slides).
