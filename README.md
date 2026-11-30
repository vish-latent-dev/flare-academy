# Phoenix AI

**Learn AI. Think critically. Take responsibility.**

Phoenix AI is a free AI-fluency learning portal for high school students in grades 9 to 12. Students work through 7 modules and 22 hands-on lessons built on the four skills of AI fluency (Delegation, Description, Discernment and Diligence), guided by Ember, a plush phoenix who grows as they learn. It is a student project for the TSA Webmaster event, not endorsed by TSA, any school or any AI company named on the site.

## Status

The redesigned site works end to end: all 8 pages in a dark design, the home intro, an interactive Ember, and all 7 modules (22 one-page lessons with diagrams, quick checks, Try-its and exercises; the Training Lab; a quiz for every module). All lesson text, questions and sources are first drafts marked DRAFT that the team rewrites and checks. Nothing counts as finished until `documentation/competition-checklist.md` says so.

## Open it on your computer

1. Open Terminal in this folder.
2. Run `python3 -m http.server 8000`
3. Open http://localhost:8000

## How the project is organized

| Path | What's in it | Built in |
|---|---|---|
| `index.html`, `learn.html`, `module.html`, `toolkit.html`, `progress.html`, `references.html`, `help.html`, `404.html` | The pages | Built |
| `css/styles.css`, `css/lesson.css` | The dark design system, and the look of lessons, diagrams, engines, quiz and Training Lab | Built (Member A refines) |
| `css/phoenix.css`, `js/ember-art.js`, `js/fx.js`, `js/intro.js`, `css/intro.css` | Ember's layered art, poses and press reactions; drifting embers; the home intro | Built (Member A refines) |
| `js/config.js` | Site name, tagline and team ID, in one place | Built |
| `js/curriculum.js`, `js/sources.js`, `js/content/` | The course registry, warm-up and Toolkit; shared sources; one file per module with its lessons, quiz questions and sources | All 7 modules drafted (DRAFT) |
| `js/storage.js`, `js/progress.js` | Saving progress; XP, badges and Ember's stage | Built |
| `js/app.js`, `js/hub.js`, `js/progress-page.js`, `js/info-pages.js` | Navigation and progress display, learning path, warm-up, Progress, Toolkit and References | Built |
| `js/lesson-player.js`, `js/diagrams.js`, `js/tryit.js` | The one-page lesson and its outline rail, the lesson diagrams, and the five Try-it engines | Built |
| `js/quiz.js`, `js/activities.js`, `js/phoenix.js` | Quizzes, the Training Lab, Ember's behavior | Built (other modules' activities and quizzes: State) |
| `assets/` | Ember's layered art, the intro phoenix, and the favicon | Built (AI-generated art, see the asset register) |
| `documents/` | The two required PDFs for the References page | Before submission |
| `documentation/` | Lesson design, logs, registers and checklists | Ongoing |

## How we build

- `CLAUDE.md` holds the rules Claude Code follows in this project.
- `documentation/lesson-experience.md` explains how every lesson works: one aha moment per lesson. The lesson page now follows `documentation/redesign-plan.md`.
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
