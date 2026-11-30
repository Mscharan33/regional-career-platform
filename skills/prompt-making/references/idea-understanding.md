# Understanding the Idea

## Extract these fields (`IdeaAnalysis`)

| Field | Question it answers | Example |
|---|---|---|
| whatToCreate | What thing? | "3D animated explainer video" |
| purpose | Why? | "Teach how AI works at a college tech fest" |
| targetAudience | For whom? | "First-year engineering students" |
| desiredOutput | Final deliverable and format | "60–90 second MP4, 16:9, English narration" |
| preferredLanguage | Language of the *content* (narration, text on screen) | "Telugu" |
| styleOrFormat | Look and feel | "Friendly 3D cartoon, bright colors" |
| primaryCategory | Main tool type | AI Video Generation |
| secondaryCategories | Supporting tools (max 2) | AI Voice and Audio (narration), AI Writing (script) |

Leave a field empty if the user gave no hint; don't invent it. Put reasonable defaults you choose into `assumptions`.

## Category detection cues

| Cue words (any language) | Category |
|---|---|
| photo, image, poster, thumbnail, picture, "bomma" (te), "tasveer" (hi), "padam" (ta) | AI Image Generation |
| video, reel, ad, short film, clip, YouTube | AI Video Generation |
| PPT, presentation, slides, seminar, deck | AI Presentation Creation |
| website, web page, portfolio, landing page, site | AI Website Building |
| app, code, program, bug, Python, project code, API | AI Coding |
| voice, voiceover, narration, podcast, audio, song | AI Voice and Audio |
| caption, blog, essay, script, email, post text, letter | AI Writing |
| logo, brand, banner, flyer, social media post design | AI Design |
| 3D model, character, animation, cartoon, motion | AI Animation |

**Multi-part ideas** (e.g. "an animated ad with voiceover"): primary = what the user will finally show (video); secondaries = the parts (voice, script). Say in `guidance.recommendedApproach` which part to make first.

## When to ask follow-ups

Ask only if the answer **changes the prompt meaningfully**. Max 3 per turn. Each has 3–5 `options` plus a free-text `placeholder`.

| Missing | Ask when | Options |
|---|---|---|
| Audience | Almost always for educational or marketing content | School students · College students · General public · Business owners · Kids |
| Length/size | Video, presentation, writing | Video: 15–30 sec reel · 60–90 sec explainer · 3–5 min · Slides: 5 · 10 · 15 |
| Style | Image, video, design, animation | Realistic · 3D cartoon · Flat/minimal · Hand-drawn · Professional/corporate |
| Platform/format | Video, image, design | Instagram Reel (9:16) · YouTube (16:9) · Presentation/projector (16:9) · Print (A4) |
| Content language | When narration or on-screen text exists | English · Telugu · Hindi · Tamil · Mixed |
| Tech level | Coding, website | No coding (drag-and-drop) · Beginner code · I know [language] |

## Question bank (show `questionInInputLanguage` when the input isn't English)

- **Audience:** en "Who will watch or use this?" · te "Idi evaru chustaru / vaadataru?" · hi "Ise kaun dekhega ya use karega?" · ta "Idha yaar paarpaanga / use pannuvaanga?"
- **Length:** en "How long should it be?" · te "Entha length undali?" · hi "Yeh kitna lamba hona chahiye?" · ta "Evlo neram / evlo neelam irukkanum?"
- **Style:** en "What style do you like?" · te "E style meeku nachutundi?" · hi "Aapko kaunsa style pasand hai?" · ta "Ungalukku entha style pidikkum?"
- **Platform:** en "Where will you post or show it?" · te "Idi ekkada post chestaru leda chupistaru?" · hi "Ise kahan post ya dikhayenge?" · ta "Idha enga post pannuveenga illa kaattuveenga?"
- **Language:** en "Which language should the voice or text be in?" · te "Voice leda text e bhasha lo undali?" · hi "Awaaz ya text kis bhasha mein ho?" · ta "Voice illa text entha mozhiyila irukkanum?"

## Guidance text (plain language)

- `whatIsPossible`: what AI tools can realistically do for this idea, including honest limits (e.g. "AI video tools make short clips of a few seconds each; a 60-second video is made by joining several clips").
- `recommendedApproach`: 3–5 simple steps, in order.
- `whatHelpsMost`: the 1–2 inputs that would improve the result most.
