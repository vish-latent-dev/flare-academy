# Phoenix AI

**Learn AI. Think critically. Take responsibility.**

Phoenix AI is a free AI-fluency learning portal for high school students in grades 9 to 12. Students work through 5 modules and 15 short, hands-on lessons, guided by Ember, an original phoenix who grows as they learn. It is a student project for the TSA Webmaster event, not endorsed by TSA, any school or any AI company named on the site.

## Status

The repository is set up; the site is built in stages (see "How we build"). Nothing counts as finished until `documentation/competition-checklist.md` says so.

## Open it on your computer

Pages arrive in Stage 0. After that:

1. Open Terminal in this folder.
2. Run `python3 -m http.server 8000`
3. Open http://localhost:8000

## How the project is organized

| Path | What's in it | Built in |
|---|---|---|
| `index.html`, `learn.html`, `module.html`, `toolkit.html`, `progress.html`, `references.html`, `help.html`, `404.html` | The pages | Stage 0 |
| `css/styles.css`, `css/phoenix.css` | Layout, colors and Ember's animations | Stages 1 and 5 |
| `js/config.js` | Site name, tagline and team ID, in one place | Done |
| `js/curriculum.js`, `js/questions.js`, `js/sources.js` | Content: lessons, quiz questions and sources | Stages 2, 3 and 6 |
| `js/storage.js`, `js/progress.js`, `js/quiz.js` | Saving progress, XP and badges, quizzes | Stages 2 and 3 |
| `js/lesson-player.js`, `js/tryit.js` | The Aha Arc lesson cards and the five Try-it engines | Stage 2 |
| `js/activities.js`, `js/phoenix.js`, `js/app.js` | The five activities, Ember's behavior, page startup | Stages 4, 5 and 0 |
| `assets/` | Ember's SVG and the lesson diagrams | Stages 5 and 2 |
| `documents/` | The two required PDFs for the References page | Before submission |
| `documentation/` | Lesson design, logs, registers and checklists | Ongoing |

## How we build

- `CLAUDE.md` holds the rules Claude Code follows in this project.
- `documentation/lesson-experience.md` explains how every lesson works: one aha moment per lesson, built as 8 short cards.
- We build one stage at a time. After each stage, a teammate makes one real edit and checks it, so we can explain every line.
- Private planning files (the PRD, context document and lesson drafts) live in `planning/`, which Git ignores because they contain names. Teammates get them from the team kit, not from this repository.

## Rules we never break

- Plain HTML, CSS and JavaScript: no frameworks, libraries, outside fonts or trackers.
- No login. Progress stays in the student's own browser.
- Team ID only: no school, place or student names in any public file.
- No live AI. Every made-up AI answer is labeled as a practice example written by our team.
- APA 7th edition for every citation.

## Licenses

- **Code:** MIT License (see `LICENSE`).
- **Lesson content:** CC BY-NC-SA 4.0. Our lessons adapt ideas from the AI Fluency Framework by Rick Dakan, Joseph Feller and Anthropic (2025), which uses that license.
