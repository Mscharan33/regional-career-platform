# Follow-up Questions

## Completeness checklist (run after every extraction)

| Priority | Check | Field id |
|---|---|---|
| high | Full name present | `contact` |
| high | Valid phone (10 digits, starts 6–9) | `contact` |
| high | Valid email | `contact` |
| high | City/state | `contact` |
| high | Degree + institution + year | `education` |
| high | At least 1 project **or** 1 experience entry | `projects` |
| high | Each experience has organization + duration | `experience` |
| medium | Each experience has 2+ highlights | `experience` |
| medium | Each project has tech stack + the student's contribution | `projects` |
| medium | At least 5 relevant skills | `skills` |
| medium | Target role is clear | `role` |
| medium | Certifications or achievements asked about at least once | `extras` |

**Rules**
- Ask **at most 3 questions per turn**, highest priority first. Don't overwhelm the student.
- **One topic per question**, with an example answer.
- Never re-ask something already answered. Skip a question if the student said "I don't have one" ("ledu", "nahi hai", "illa").
- Give `question` in English, plus `questionInInputLanguage` when the input language isn't English.

## Question templates

### Contact
- en: "What's your full name, phone number and email for the resume?" — e.g. *"Ravi Kumar, 98480 22338, ravi.kumar@gmail.com"*
- te: "Resume lo mee full name, phone number, email emi raayali?"
- hi: "Resume ke liye aapka poora naam, phone number aur email kya hai?"
- ta: "Resume-ku unga full name, phone number, email enna?"

### Education
- en: "Which college did you study at, and which year did you (or will you) finish?" — e.g. *"JNTU Kakinada, 2025, CGPA 8.1"*
- te: "Meeru e college lo chadivaru, e samvatsaram lo complete chesaru (leda chestaru)?"
- hi: "Aapne kis college se padhai ki, aur kis saal poori hui (ya hogi)?"
- ta: "Neenga entha college-la padicheenga, entha varusham mudichinga (illa mudikkuveenga)?"

### Projects
- en: "Tell me about 1–2 projects you built. What did it do, which tools did you use, and what was your part?"
- te: "Meeru chesina 1–2 projects gurinchi cheppandi. Adi emi chestundi, e tools vaadaru, mee part enti?"
- hi: "Apne 1–2 projects ke baare mein bataiye. Woh kya karta hai, kaunse tools use kiye, aur aapka kya role tha?"
- ta: "Neenga panna 1–2 projects pathi sollunga. Adhu enna pannudhu, enna tools use panneenga, unga part enna?"

### Experience (organization / duration missing)
- en: "Which company was your internship with, and for how long?" — e.g. *"Infosys Springboard, 2 months"*
- te: "Mee internship e company lo, entha kaalam chesaru?"
- hi: "Aapki internship kis company mein thi, aur kitne samay ki thi?"
- ta: "Unga internship entha company-la, evlo naal pannineenga?"

### Experience (no highlights)
- en: "What did you do day to day in that internship? Any result you're proud of?"
- te: "Aa internship lo roju emi pani chesaru? Edaina result unda?"
- hi: "Us internship mein aap roz kya kaam karte the? Koi result jis par aapko garv ho?"
- ta: "Andha internship-la dhinamum enna velai senjeenga? Ethavathu result irukka?"

### Target role
- en: "What kind of job are you looking for?" — e.g. *"Data Analyst", "Web Developer", "Customer Support"*
- te: "Meeku e type job kavali?"
- hi: "Aap kis tarah ki job dhoondh rahe hain?"
- ta: "Ungalukku entha maathiri job venum?"

### Certifications and achievements (ask once)
- en: "Do you have any certificates, hackathon results, awards or leadership roles? It's fine if not."
- te: "Mee daggara edaina certificates, hackathon results, awards leda leadership roles unnaya? Lekapoyina parledu."
- hi: "Kya aapke paas koi certificate, hackathon result, award ya leadership role hai? Na ho toh bhi theek hai."
- ta: "Ungakitta ethavathu certificates, hackathon results, awards illa leadership roles irukka? Illanaalum parava illa."

## Confirmation read-backs (`needsConfirmation`)

Always confirm these when they come from speech: **name spelling, phone, email, college name, years, CGPA/percentage.**

- Read digits in groups: "I heard **98480 22338**. Is that right?"
- Spell emails: "I heard **r-a-v-i dot k-u-m-a-r at gmail dot com**. Correct?"
- Names: "Should your name be written as **Sai Charan** or **Saicharan**?"
- After the student confirms, remove the item from `needsConfirmation`. If they correct it, replace the value and confirm again.
