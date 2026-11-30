# Example 2: Updating an uploaded resume (Hindi voice commands)

> Fictional student. Shows non-destructive diffs and delete confirmation.

## Existing resume (abridged)
- Skills: `Java, HTML, CSS`
- Projects: `Library Management System`, `Weather App`
- Experience: none

## Command A: add skills
> "Mere resume mein Python aur SQL add kar do." ("Add Python and SQL to my resume.")

```json
{
  "command": "Add Python and SQL",
  "summaryOfChanges": "Added 2 skills. Nothing else changed.",
  "requiresConfirmation": false,
  "diffs": [{ "section": "Skills", "action": "added", "before": "Java, HTML, CSS", "after": "Java, HTML, CSS, Python, SQL" }],
  "followUpQuestions": []
}
```

## Command B: add an internship with missing details
> "Meri latest internship add karo, web development ki thi." ("Add my latest internship; it was in web development.")

The organization and duration weren't given, so **don't invent them**. Ask instead:

```json
{
  "command": "Add latest web development internship",
  "summaryOfChanges": "Need a few details before adding the internship.",
  "requiresConfirmation": false,
  "diffs": [],
  "followUpQuestions": [
    { "id": "fq-exp", "field": "experience", "priority": "high",
      "question": "Which company was the internship with, how long was it, and what did you work on?",
      "questionInInputLanguage": "Internship kis company mein thi, kitne samay ki thi, aur aapne kya kaam kiya?",
      "example": "TechNova Solutions, 2 months, built landing pages in React" }
  ]
}
```

## Command C: delete (needs confirmation)
> "Weather app wala project hata do." ("Remove the weather app project.")

```json
{
  "command": "Remove Weather App project",
  "summaryOfChanges": "Will remove 1 project after you confirm.",
  "requiresConfirmation": true,
  "confirmationQuestion": "Do you want me to remove 'Weather App' from your resume? / Kya aap 'Weather App' project ko resume se hatana chahte hain?",
  "diffs": [{ "section": "Projects", "action": "removed", "before": "Library Management System, Weather App", "after": "Library Management System" }]
}
```

The removal is applied only after the student says "haan" (yes) and clicks **Approve & Apply**.

## Command D: tailor to a role
> "Isko Data Analyst jobs ke liye suitable bana do." ("Make this suitable for Data Analyst jobs.")

- Reorder skills: `Python, SQL, Java, HTML, CSS`
- Rewrite the summary toward Data Analyst using only existing facts
- **Suggestions** (not added): "Data Analyst jobs usually ask for Excel and Power BI. Add them after you learn them, and add a data project."
- Show a before/after diff for the summary and the skills order.
