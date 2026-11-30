# Example 3: Tamil idea → climate change presentation (no invented stats)

## Input
- `inputLanguage`: `ta`, `outputLanguage`: `ta`
- Idea: *"Climate change pathi college seminar-ku 10 slides PPT venum, Chennai flood example serkanum, Tamil-la."*
  ("I need a 10-slide PPT on climate change for a college seminar, including the Chennai flood example, in Tamil.")

All key details are given (topic, slides, purpose, example, language), so **no follow-ups are needed**. One assumption is recorded:
```json
"assumptions": ["Audience assumed to be college students and faculty (seminar)"]
```

## Structured prompt (for Gamma: English structure, Tamil content)
```
[Role & Context]
You are a presentation designer helping a college student prepare a seminar.
[Main Objective]
Create a 10-slide presentation on "Climate Change and Local Solutions".
[Target Audience]
College students and faculty.
[Important Requirements]
- Write ALL slide text in Tamil (keep terms like "carbon emission" in English where commonly used)
- Flow: Title → What is climate change → Causes → Effects in India → Case study: Chennai floods → Local solutions → What students can do → Government initiatives → Conclusion → Thank you / Questions
- For the Chennai flood slide, describe it generally; do NOT invent numbers. Add "[Add verified data and source]" where figures are needed
- Max 5 bullets per slide, short phrases
[Style & Format]
Clean, professional, blue-green theme, 16:9, one relevant visual per slide.
[Desired Output]
Slide-by-slide: title, bullets, suggested visual, and a 1–2 line speaker note in Tamil.
```

## Explanation in user language (Tamil, romanized)
> Indha prompt-ai Gamma-la paste pannunga. Chennai flood slide-la numbers neengale reliable source-la irundhu serkanum. AI thappana numbers kudukka koodadhu nu adhu "[Add verified data]" nu kaattum.

(English: "Paste this prompt into Gamma. On the Chennai flood slide, add the numbers yourself from a reliable source. It will show '[Add verified data]' so that AI doesn't give wrong numbers.")

## Recommended tools
1. **Gamma:** creates presentation decks from a text prompt.
2. **Canva:** polish the design or add Tamil text styles.
3. **ChatGPT / Gemini:** expand the speaker notes in Tamil if needed.
