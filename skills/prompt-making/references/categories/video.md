# AI Video Generation
Tools in catalog: Runway, Luma Dream Machine (plus ElevenLabs/Murf AI for narration, ChatGPT/Gemini for the script).

## Reality check (put in `guidance.whatIsPossible`)
AI video tools usually make **short clips, a few seconds each**. A 60-second video = a script + several clips + narration, joined in an editor. Plan scene by scene.

## Two outputs for video ideas
1. **Storyboard / scene plan** (for a text tool): scene number, visual, narration line, duration.
2. **Per-scene clip prompts** (for Runway/Luma), each one short flowing paragraph.

## Per-scene prompt order
**Subject → action (one clear motion) → setting → lighting → camera move → style → duration/format.**

## Camera words that work (use one per shot)
static shot · slow push-in · slow pull-back · pan left/right · tilt up/down · tracking shot (follows subject) · orbit around subject · top-down · close-up · wide shot · over-the-shoulder.
Every camera move should have a reason (reveal, follow, focus on an emotion).

## Rules
- **One main action per shot.** "A robot waves" works better than "a robot waves, dances and flies".
- **Keep characters consistent:** repeat the same short description in every scene ("a small round white robot with blue eyes").
- **Image-to-video:** if the user has a starting image, describe only the **motion, camera and mood**, not what's already in the image.
- Don't put model names, resolution or duration inside the creative text unless the tool asks for it there.
- No filler ("cinematic, epic"). Describe light, motion and framing instead.

## Must-have details
Platform (9:16 reel vs 16:9 YouTube) · total length · style · narration language.

## Example scene prompt
> A small round white robot with blue eyes rolls into a sunny school classroom and stops beside a chalkboard covered with simple drawings of cats and dogs. Warm morning light through the windows. Slow push-in from a wide shot to a medium shot. Friendly 3D cartoon style, bright colors. 16:9.
