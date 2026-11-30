# Example 1: New resume from Telugu-English speech

> Fictional student. Shows extraction, honest gaps, follow-ups and confirmations.

## Input
- `inputLanguage`: `te`, `outputLanguage`: `en`
- Transcript (from speech):

> "naa peru Sai Charan. nenu B.Tech ECE complete chesanu, 2025 lo, JNTU Kakinada. naaku C, Python, konchem MATLAB vachu. final year lo oka project chesanu, IoT based smart irrigation, Arduino tho, naa part sensors connect cheyyadam. Docker nerchukuntunna. Embedded jobs kavali."

(Roughly: "My name is Sai Charan. I completed B.Tech ECE in 2025 at JNTU Kakinada. I know C, Python and a little MATLAB. In final year I did a project, IoT-based smart irrigation, with Arduino; my part was connecting the sensors. I'm learning Docker. I want embedded jobs.")

## Expected output (abridged)

```json
{
  "resume": {
    "fullName": "Sai Charan",
    "targetRole": "Embedded Systems Engineer (Fresher)",
    "email": "", "phone": "", "location": "",
    "summary": "Electronics and Communication Engineering graduate (2025) with skills in C, Python and MATLAB. Built an IoT-based smart irrigation system with Arduino, handling sensor integration. Seeking an entry-level embedded systems role.",
    "skills": { "technical": ["C", "Python", "MATLAB"], "tools": ["Arduino"], "soft": [] },
    "education": [{ "id": "edu-1", "degree": "B.Tech", "specialization": "Electronics and Communication Engineering", "institution": "JNTU Kakinada", "startYear": "", "endYear": "2025", "score": "" }],
    "experience": [],
    "projects": [{ "id": "proj-1", "name": "IoT-Based Smart Irrigation System", "techStack": ["Arduino", "IoT sensors"], "description": "Final-year project that automates irrigation using sensor data.", "contribution": "Connected and integrated the sensors with the Arduino controller.", "link": "" }],
    "certifications": [], "achievements": [], "languages": []
  },
  "missingFields": ["contact.email", "contact.phone", "contact.location", "education[0].score"],
  "needsConfirmation": [
    { "field": "fullName", "heard": "Sai Charan", "question": "Should your name be written as 'Sai Charan'?" },
    { "field": "education[0].institution", "heard": "JNTU Kakinada", "question": "Is your college 'JNTU Kakinada' (or a college affiliated to it)?" }
  ],
  "followUpQuestions": [
    { "id": "fq-contact", "field": "contact", "priority": "high",
      "question": "What phone number, email and city should appear on your resume?",
      "questionInInputLanguage": "Resume lo mee phone number, email, city emi raayali?",
      "example": "98480 22338, sai.charan@gmail.com, Vijayawada" },
    { "id": "fq-project-result", "field": "projects", "priority": "medium",
      "question": "Did your irrigation project show any result, like water saved or a demo at college?",
      "questionInInputLanguage": "Mee irrigation project lo edaina result vachinda? Water save ayyinda, leda college lo demo ichara?",
      "example": "Demo at college tech fest; reduced manual watering" },
    { "id": "fq-extras", "field": "extras", "priority": "medium",
      "question": "Any internships, certificates or awards? It's fine if not.",
      "questionInInputLanguage": "Edaina internship, certificates leda awards unnaya? Lekapoyina parledu.",
      "example": "NPTEL Embedded Systems certificate 2024" }
  ],
  "suggestions": [
    { "id": "sug-learning", "priority": "medium", "title": "Docker is not listed yet",
      "detail": "You said you are learning Docker. Add it to Skills after you've used it in a project." },
    { "id": "sug-embedded", "priority": "medium", "title": "Strengthen for embedded roles",
      "detail": "Add any microcontroller work (Arduino, ESP32, Embedded C) and lab projects you have done." }
  ]
}
```

## Why this is correct
- **"konchem MATLAB"** ("a little MATLAB") → listed, because the student says they know it, but no "proficient".
- **"Docker nerchukuntunna"** ("learning Docker") → *not* a skill, only a suggestion.
- **No email or phone invented.** They're empty, with a high-priority question.
- **"Embedded jobs kavali"** ("want embedded jobs") → target role, phrased as a fresher title.
- **No metrics invented** for the project. A follow-up asks for a real result instead.
