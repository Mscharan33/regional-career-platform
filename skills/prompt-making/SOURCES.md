# Sources and Credits

This skill is written for VoiceResume / Pendulum. It was informed by the open-source projects below. No text was copied verbatim; adapted ideas are credited here.

| Source | License | What informed us | Not used |
|---|---|---|---|
| [dair-ai/Prompt-Engineering-Guide](https://github.com/dair-ai/Prompt-Engineering-Guide) ([promptingguide.ai](https://www.promptingguide.ai)) | MIT | General techniques: clarity and specificity, context, examples, output format, step-by-step decomposition, iteration → `references/core-principles.md` | Research-level techniques (ReAct, RAG), which aren't needed for end users |
| [Creatify-AI/ai-ad-prompt-guide](https://github.com/Creatify-AI/ai-ad-prompt-guide) | MIT | Subject → lighting → camera → technical ordering for image/video prompts; reducing bad generations (max ~3 subjects, explicit positions, stated quantities, avoiding negatives) → `categories/image.md`, `categories/video.md` | Its API/credits sections and model claims |
| [smixs/visual-skills](https://github.com/smixs/visual-skills) by smixs | CC BY 4.0 | General video-direction ideas: avoid filler words like "cinematic/epic", one main action per shot, motivated camera moves, consistent character descriptions → `categories/video.md`. *Attribution: ideas adapted from "visual-skills" by smixs, licensed CC BY 4.0* | Its detailed shot cards, model-specific guides and dramaturgy weighting |
| [0xhughs/director-skills](https://github.com/0xhughs/director-skills) | MIT | Reviewed for workflow structure (reference sheets for consistency) | Not adapted |

Not used:
- [anthropics/prompt-eng-interactive-tutorial](https://github.com/anthropics/prompt-eng-interactive-tutorial): no license file found
- [Square-Zero-Labs/video-prompting-skill](https://github.com/Square-Zero-Labs/video-prompting-skill): license unverified, and includes real-person likeness workflows

Original to this project: Indian-language follow-up question bank (en/te/hi/ta), the localization rules (explanation vs prompt vs content language), the catalog-only tool recommendation rules, the student safety and plagiarism guidance, and the presentation, website, coding, voice, writing, design and animation category guides.

Reviewed on 2026-11-29.
