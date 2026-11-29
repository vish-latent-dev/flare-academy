# Phoenix AI

**Learn AI. Think critically. Take responsibility.**

Phoenix AI is a free AI-fluency learning portal for high school students in grades 9 to 12. Students work through 5 modules and 15 short, hands-on lessons, guided by Ember, an original phoenix who grows as they learn. It is a student project for the TSA Webmaster event, not endorsed by TSA, any school or any AI company named on the site.

## Status

The skeleton is built: all 8 pages, the navigation with the progress display, the design system, saving, XP and module addresses. Lessons, quizzes, activities and Ember's art come next; `documentation/team-tasks.md` says who builds what. Nothing counts as finished until `documentation/competition-checklist.md` says so.

## Open it on your computer

1. Open Terminal in this folder.
2. Run `python3 -m http.server 8000`
3. Open http://localhost:8000

## How the project is organized

| Path | What's in it | Built in |
|---|---|---|
| `index.html`, `learn.html`, `module.html`, `toolkit.html`, `progress.html`, `references.html`, `help.html`, `404.html` | The pages | Built |
| `css/styles.css` | The design system: colors, type, layouts, the sky | Built (Member A refines) |
| `css/phoenix.css` | Ember's animations | Stage 5 |
| `js/config.js` | Site name, tagline and team ID, in one place | Built |
| `js/curriculum.js` | Modules and lesson titles (full lesson content comes in Stage 2) | Started |
| `js/questions.js`, `js/sources.js` | Quiz questions and sources | Stages 3 and 6 |
| `js/storage.js`, `js/progress.js` | Saving progress; XP, badges and Ember's stage | Built |
| `js/app.js` | Navigation, progress display, settings and footer on every page | Built |
| `js/hub.js`, `js/progress-page.js` | The learning path, the next step and the Progress page | Built |
| `js/lesson-player.js` | Module pages: addresses, step list, Previous and Next (the Aha Arc cards come in Stage 2) | Started |
| `js/tryit.js`, `js/quiz.js`, `js/activities.js`, `js/phoenix.js` | Try-it engines, quizzes, activities, Ember's behavior | Stages 2 to 5 |
| `assets/` | Ember (a placeholder for now) and the lesson diagrams | Started |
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
