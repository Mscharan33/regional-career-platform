# Understanding Multilingual Input

Students speak **Telugu, Hindi, Tamil, English, or a mix** ("Tenglish", "Hinglish", "Tanglish"). Tech words usually stay in English. Transcripts come from speech recognition, so expect spelling errors and missing punctuation.

## Principles

1. **Translate the meaning, not word by word.** Output is always professional English (or the requested `outputLanguage`).
2. **Keep tech terms exactly:** Python, React, SQL, Power BI, Tally, AutoCAD…
3. **Fix common speech-recognition errors** using context: "pie thon" → Python, "my sequel" → MySQL, "react js" → React, "j n t u" → JNTU, "b tech" → B.Tech, "see gpa" → CGPA.
4. **Numbers may be spoken in any language.** Convert carefully and **confirm**: "moodu nelalu" (te) = "teen mahine" (hi) = "moonu maasam" (ta) = 3 months.
5. **When unsure, ask.** Never guess a meaning that changes facts.

## Common phrases

| Meaning | Telugu (romanized) | Hindi (romanized) | Tamil (romanized) |
|---|---|---|---|
| I completed B.Tech | nenu B.Tech complete chesanu / poorthi chesanu | maine B.Tech complete kiya / poora kiya | naan B.Tech mudichen |
| I know Python | naaku Python vachu / telusu | mujhe Python aata hai | enakku Python theriyum |
| I did an internship | nenu internship chesanu | maine internship ki | naan internship panninen |
| for 3 months | moodu nelalu / 3 months | teen mahine | moonu maasam |
| I built a project | nenu oka project chesanu | maine ek project banaya | naan oru project senjen |
| in my team / my part | maa team lo / naa part | meri team mein / mera part | en team-la / en part |
| I'm studying final year | nenu final year chaduvutunna | main final year mein padh raha/rahi hoon | naan final year padikkiren |
| I'm learning (not yet expert) | nerchukuntunna | seekh raha/rahi hoon | kathukittu irukken |
| I don't have one | ledu | nahi hai | illa |
| Yes, correct | avunu, correct | haan, sahi hai | aama, correct |
| No, wrong | kaadu / tappu | nahi, galat | illa, thappu |

**"Learning" phrases** (nerchukuntunna / seekh raha / kathukittu irukken) mark a skill as *in progress*. Don't list it as a skill (see core-rules).

## Names and places

- Keep names as the student says them, in Latin script: "Sai Charan", "Lakshmi Prasanna". Confirm the spelling.
- Common college abbreviations, kept as said: JNTU (H/K/A), OU (Osmania University), AU (Andhra University), SVU, KL University, VIT, SRM, Anna University, VTU. Expand only if the student confirms the full name.
- Cities: write the common English spelling (Vijayawada, Visakhapatnam, Tirupati, Warangal, Madurai, Coimbatore, Lucknow, Indore).

## Native-script input

Input can arrive in native script (e.g. Telugu "నేను B.Tech పూర్తి చేశాను", Hindi "मैंने B.Tech किया है", Tamil "நான் B.Tech முடித்தேன்"). Treat it exactly like romanized input.

## Output language

- Resume content: **English by default** (most employers and ATS expect English).
- `questionInInputLanguage`: the input language, in the same script style the student used (romanized if they typed romanized).
- If `outputLanguage` isn't English (e.g. a Telugu explanation of the resume), translate the explanation, but keep the resume fields in English unless asked otherwise.
