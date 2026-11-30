# Updating an Existing Resume (voice commands)

## Golden rule

**Change only what the command asks. Everything else stays exactly as it was:** same text, same order, same IDs.

## Command → action

| Student says (any language) | Action | Confirm first? |
|---|---|---|
| "Add my latest internship" | Add an experience entry. If org, duration or highlights are missing → follow-up questions | No (ask for missing details) |
| "Update my graduation year to 2025" | Change `education[i].endYear` | Read back the value |
| "Add Python and SQL" | Append to skills (skip duplicates, case-insensitive) | No |
| "Remove this project" / "Delete my Hackathon project" | Remove the matching entry | **Yes, always** |
| "Improve my professional summary" | Rewrite the summary from existing facts only | Show before/after |
| "Make my resume suitable for Data Analyst jobs" | Reorder and emphasize per role guide; rewrite summary; suggest missing skills | Show before/after |
| "Change my phone number" | Replace phone | Read back the value |
| "Add certificate NPTEL Python 2024" | Add a certification | No |
| Unclear command ("change it", "make it better") | Don't guess. Ask: "Which part should I change: summary, skills, projects or experience?" | n/a |

## Deletion safety

1. Find the exact entry. If more than one matches, ask which one.
2. Ask: *"Do you want me to remove '[entry name]' from your resume? This can't be undone after you approve."*
3. Only after a clear yes ("yes", "avunu", "haan", "aama") create the removal diff.
4. "Remove all projects" or other bulk deletes: list every item and confirm once more.

## Proposal format (`/api/career/propose-update`)

Never modify the saved resume directly. Return a proposal:

```json
{
  "command": "Add Python and SQL",
  "summaryOfChanges": "Added 2 skills. Nothing else changed.",
  "requiresConfirmation": false,
  "diffs": [
    { "section": "Skills", "action": "added", "before": "Java, HTML, CSS", "after": "Java, HTML, CSS, Python, SQL" }
  ],
  "followUpQuestions": [],
  "proposedResume": { "...full ResumeData with only the requested change applied..." }
}
```

- `action` is one of `added`, `updated`, `removed`.
- `requiresConfirmation: true` for removals, name, phone or email changes, and bulk changes.
- The user clicks **Approve & Apply** → `/api/career/apply-update` saves a new version (undo stays possible).

## Merging follow-up answers (`/api/career/follow-up`)

- Merge the answer into **only** the field the question was about.
- If the answer also contains new info (e.g. a project answer mentions a new skill), add it and record it in `changeLog`.
- Regenerate the summary only if facts changed.
- Return the remaining unanswered questions.
