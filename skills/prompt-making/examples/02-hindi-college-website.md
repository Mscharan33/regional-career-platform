# Example 2: Hindi idea → college project website, with refinement

## Input
- `inputLanguage`: `hi`, `outputLanguage`: `en`
- Idea: *"Mujhe apne college project 'smart campus waste tracking' ke liye ek website banani hai. Coding thodi aati hai."*
  ("I need to build a website for my college project 'smart campus waste tracking'. I know a little coding.")

## Follow-ups asked (2)
1. "Which pages do you need?" / *"Aapko kaunse pages chahiye?"* → options: `Home + About + Team` · `Home + Dashboard + Contact` · `Single page`
2. "Should it show live data, like a chart of waste collected?" / *"Kya isme data dikhana hai, jaise waste ka chart?"* → `Yes, sample chart` · `No, information only`

Answers: `Home + Dashboard + Contact`, `Yes, sample chart`.

## Structured prompt (for Bolt.new, English)
```
[Role & Context]
You are a web developer helping a college student build a project website for a final-year review.
[Main Objective]
Build a responsive 3-page website for the project "Smart Campus Waste Tracking".
[Target Audience]
College faculty reviewers and fellow students.
[Important Requirements]
- Home: project title, problem statement, how the system works (3 steps with icons)
- Dashboard: a bar chart of waste collected per campus block, using clearly labelled SAMPLE data
- Contact: a simple form (name, email, message), no backend needed
- Mobile-friendly; simple, readable code with comments (the student knows basic coding)
- Use placeholder text marked [Add your content] where real content is missing
[Style & Format]
Clean, green-and-white eco theme, simple top navigation, large readable fonts.
[Desired Output]
A working website. List the files created and explain how to run and edit them.
```

## Refinement note (spoken): *"Isme team members ka section bhi add karo, aur colors blue kar do."* ("Also add a team members section, and make the colors blue.")
Changes applied **only** to what was asked:
```json
"changeLog": [
  "Added a Team section on Home with placeholders for member names and roles",
  "Changed the theme colors from green-and-white to blue-and-white"
]
```
All other requirements (3 pages, sample chart, contact form, mobile-friendly) stay unchanged.

## Recommended tools
1. **Bolt.new:** generates a working web app from this prompt.
2. **Cursor:** edit and understand the generated code afterwards.
3. **Framer:** a visual alternative if the student prefers designing without code.
