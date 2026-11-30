# Example 3: Tamil-English, non-IT role, confirmation read-backs

> Fictional student. Shows a B.Com fresher, misheard numbers and a privacy filter.

## Input
- `inputLanguage`: `ta`
- Transcript (with speech-recognition errors):

> "en peyar Priya Lakshmi. naan B.Com computer applications mudichen, 2024, Madurai. CGPA eight point four. enakku Tally, excel, GST basics theriyum. en appa kadai la moonu varusham billing and stock paathukitten. phone nine eight four zero one two three four five six. date of birth 2003. customer support job venum, Tamil English Hindi pesuven."

(Roughly: "My name is Priya Lakshmi. I completed B.Com Computer Applications in 2024, in Madurai. CGPA 8.4. I know Tally, Excel and GST basics. At my father's shop I handled billing and stock for three years. Phone 98401 23456. Date of birth 2003. I want a customer support job; I speak Tamil, English and Hindi.")

## Key decisions
| Heard | Handling |
|---|---|
| "nine eight four zero one two three four five six" | `phone: "+91 98401 23456"`, **confirm** ("I heard 98401 23456. Is that right?") |
| "CGPA eight point four" | `score: "8.4/10"`, **confirm** |
| "Madurai" (no college name) | City only. Ask for the college name; don't guess one |
| "en appa kadai la moonu varusham billing and stock" | Experience: **Billing and Stock Assistant, Family Retail Store, 3 years**. Highlights: "Managed daily billing and stock records using Tally." *(Tally use confirmed in a follow-up before stating it in this bullet)* |
| "date of birth 2003" | **Not included** (privacy). Suggestion: "Date of birth isn't needed on a resume, so we left it out." |
| "Tamil English Hindi pesuven" | `languages: ["Tamil", "English", "Hindi"]`. Highlighted for customer support |
| "customer support job venum" | `targetRole: "Customer Support Executive"` |

## Follow-ups (max 3, highest first)
1. **high:** "Which college did you study at in Madurai?" / *"Madurai-la entha college-la padicheenga?"*
2. **high:** "What email should appear on your resume?" / *"Resume-la entha email podanum?"*
3. **medium:** "At the shop, did you use Tally for billing? Roughly how many bills a day?" / *"Kadai-la billing-ku Tally use panneengala? Oru naalukku evlo bills?"*

## Resulting summary (after confirmations)
"B.Com (Computer Applications) graduate (2024) with 3 years of hands-on billing and stock management experience in a family retail store. Skilled in Tally, Excel and GST basics, and fluent in Tamil, English and Hindi. Seeking a Customer Support Executive role."

Template default: **Classic Professional** (non-IT role).
