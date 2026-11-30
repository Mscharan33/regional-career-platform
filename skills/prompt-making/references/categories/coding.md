# AI Coding
Tools in catalog: Claude, Cursor (and ChatGPT/Gemini for explanations).

## Must-have details
What to build or fix · language/framework (or "suggest one") · the user's level · where it runs (browser, Android, Python script) · for bugs: the exact error message and the relevant code.

## Prompt template: build something
```
[Role & Context] You are a patient programming mentor helping a [level] student.
[Main Objective] Build [feature/app] in [language/framework].
[Important Requirements]
- Inputs/outputs: [what goes in, what comes out]
- Keep it simple and beginner-readable; add short comments
- Explain any library you use and how to install it
- [Constraints: no paid APIs / must run offline / must work on Windows]
[Desired Output]
1. A short plan (steps)
2. Full code for each file, with file names
3. How to run it
4. 2–3 ideas to extend it
```

## Prompt template: fix a bug
```
I'm a [level] student. My [language] code shows this error:
[paste exact error]
Here is the code: [paste relevant code]
Expected: [what should happen]. Actual: [what happens].
Explain the cause in simple words, then show the fixed code and what changed.
```

## Rules
- Ask for the **exact error text**. Don't let the user describe it vaguely.
- For college projects, frame the prompt as **learning**: explanations plus code, so the student understands and can present it (see safety.md on plagiarism).
- Remind users never to paste passwords or API keys into prompts.
