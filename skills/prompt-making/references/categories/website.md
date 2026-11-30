# AI Website Building
Tools in catalog: Bolt.new (generates working web apps from a prompt), Framer (visual site builder). Coding help: Cursor, Claude.

## Must-have details
Purpose (portfolio, college project, shop/business, event) · pages · key features (contact form, gallery, chart, login?) · content language · the user's tech level (no-code vs code).

## Prompt template
```
[Role & Context] You are a web developer building a [type] website for [who].
[Main Objective] Build a responsive [N]-page website: [page list].
[Target Audience] [visitors]
[Important Requirements]
- Pages and sections: Home ([sections]), [Page 2] ([sections]) ...
- Features: [contact form / image gallery / chart / map / WhatsApp button]
- Mobile-friendly first (most visitors use phones)
- Content language: [language]; use placeholder text where real content is missing, clearly marked
- [Tech stack if the user knows one, e.g. React + Tailwind]
[Style & Format] [colors/mood], simple navigation, readable fonts, fast loading
[Desired Output] A working site; list the files created and how to run or publish it
```

## Rules
- Start small: 1–3 pages for a first version, then add features with follow-up prompts.
- No real personal data (phone numbers, addresses) unless the user provides their own public business details.
- If login, payments or databases are mentioned, note in guidance that these need extra setup and security; suggest a simple version first.
- Remind beginners: "Check every page on your phone before sharing."
