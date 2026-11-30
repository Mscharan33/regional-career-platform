# Sources and Credits

This skill is written for VoiceResume. Ideas were checked against these open-source projects. No text was copied; where an idea was adapted, it's noted below.

| Source | License | What we used | What we deliberately did NOT use |
|---|---|---|---|
| [Paramchoudhary/ResumeSkills](https://github.com/Paramchoudhary/ResumeSkills), `resume-ats-optimizer` | MIT | The idea of a keyword match score (hard skills / soft skills / domain terms, matched ÷ required) and ATS formatting checks → `references/role-guides.md`, `references/ats-checklist.md` | `resume-quantifier`: it *estimates numbers when exact data is unavailable*, which breaks our "never invent facts" rule. Also its example figures and unsourced statistics |
| [jsonresume/resume-schema](https://github.com/jsonresume/resume-schema) | MIT | Field naming reference for the output schema (basics, work, education, skills, projects) for a future JSON Resume export | Not adopted as-is: we need extra fields (`needsConfirmation`, `missingFields`, `contribution`) |
| [amanattar/resume-tailoring-skill](https://github.com/amanattar/resume-tailoring-skill) | MIT | Nothing yet (its SKILL.md could not be reviewed) | Review before use |

India-specific content (Telugu/Hindi/Tamil phrases, college abbreviations, B.Com/BPO/core-engineering role guides, privacy rules for DOB/caste/Aadhaar, confirmation read-backs) is original to this project.

Reviewed on 2026-11-29.
