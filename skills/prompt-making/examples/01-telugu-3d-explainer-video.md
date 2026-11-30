# Example 1: Telugu idea → 3D AI explainer video

## Input
- `inputLanguage`: `te`, `outputLanguage`: `te`
- Idea (spoken): *"Naaku AI ela pani chestundo explain chese oka 3D animated video kavali, college students kosam, Telugu lo. Kani ela cheyalo teliyadu."*
  (Roughly: "I want a 3D animated video explaining how AI works, for college students, in Telugu. But I don't know how to make it.")

## Step 1: analysis (abridged)
```json
{
  "whatToCreate": "3D animated explainer video about how AI works",
  "purpose": "Explain AI simply",
  "targetAudience": "College students",
  "desiredOutput": "",
  "preferredLanguage": "Telugu",
  "styleOrFormat": "3D animation",
  "primaryCategory": "AI Video Generation",
  "secondaryCategories": ["AI Voice and Audio", "AI Writing"],
  "followUpQuestions": [
    { "id": "cfq-length", "question": "How long should the video be?",
      "questionInInputLanguage": "Video entha length undali?",
      "placeholder": "e.g. 1 minute", "options": ["30 seconds", "60–90 seconds", "3–5 minutes"] },
    { "id": "cfq-platform", "question": "Where will you show it?",
      "questionInInputLanguage": "Ee video ekkada chupistaru?",
      "placeholder": "e.g. YouTube", "options": ["YouTube (16:9)", "Instagram Reel (9:16)", "Classroom projector (16:9)"] }
  ],
  "assumptions": [],
  "guidance": {
    "whatIsPossible": "AI tools ok video ni chinna clips (konni seconds) ga tayaru chestayi. 1 nimisham video kosam script, voice, 5–6 clips tayaru chesi kalapali.",
    "recommendedApproach": "1) ChatGPT/Gemini lo Telugu script raayandi 2) ElevenLabs leda Murf AI tho Telugu voice tayaru cheyandi 3) Runway/Luma lo prati scene clip tayaru cheyandi 4) Video editor lo kalapandi",
    "whatHelpsMost": "Video length, ekkada chupistaru: ee rendu cheppandi."
  }
}
```

(Guidance in English: "AI tools make video as short clips of a few seconds. For a 1-minute video, make a script, a voice and 5–6 clips, then join them." · "1) Write the Telugu script in ChatGPT/Gemini 2) Make the Telugu voice with ElevenLabs or Murf AI 3) Make each scene clip in Runway/Luma 4) Join them in a video editor." · "Tell us two things: the video length, and where you'll show it.")

## Step 2: after answers ("60–90 seconds", "YouTube")
**Storyboard prompt (for ChatGPT/Gemini, fully in Telugu since chat tools handle Telugu well):**
> Meeru oka educational video script writer. College students kosam "AI ela nerchukuntundi" ane topic meeda 60–90 seconds 3D animated explainer video kosam 6 scenes storyboard tayaru cheyandi. Prati scene ki: scene number, visuals (English lo, video tool kosam), Telugu narration line (simple Telugu, English tech words alaage), duration. Easy example vaadandi: AI ki pillulu, kukkala photos chupinchi nerpinchadam. Statistics invent cheyakandi.

(English: "You are an educational video script writer. For college students, create a 6-scene storyboard for a 60–90 second 3D animated explainer on 'how AI learns'. For each scene: scene number, visuals (in English, for the video tool), a Telugu narration line (simple Telugu, keeping English tech words as they are), and duration. Use an easy example: teaching AI with photos of cats and dogs. Don't invent statistics.")

**Scene 1 clip prompt (for Runway/Luma, English):**
> A small round white robot with blue eyes rolls into a bright college classroom and looks curiously at a large screen showing photos of cats and dogs. Warm morning light. Slow push-in from wide shot to medium shot. Friendly 3D cartoon style, vibrant colors. 16:9.

**Explanation in user language:**
> Modati prompt ni ChatGPT lo paste chesi Telugu script tisukondi. Prati scene ki video prompt English lo undi, endukante video tools English baaga artham chesukuntayi. Robot description prati scene lo same ga unchandi, appude character same ga kanipistundi.

(English: "Paste the first prompt into ChatGPT to get the Telugu script. The video prompt for each scene is in English, because video tools understand English well. Keep the robot description the same in every scene so the character looks the same.")

## Recommended tools (from catalog)
1. **Runway:** generates short video clips from text prompts; use it for each of the 6 scenes.
2. **Luma Dream Machine:** an alternative for the same scene clips.
3. **ElevenLabs / Murf AI:** turn the Telugu script into narration (check the site for Telugu voice availability).
4. **ChatGPT / Gemini:** write the Telugu storyboard and script first.
