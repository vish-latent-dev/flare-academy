# Phoenix AI

**Learn AI. Think critically. Take responsibility.**

Phoenix AI is a free AI-fluency learning portal for high school students in grades 9 to 12. Students work through 5 modules and 15 short, hands-on lessons, guided by Ember, an original phoenix who grows as they learn. It is a student project for the TSA Webmaster event, not endorsed by TSA, any school or any AI company named on the site.

## Status

The Monday version works end to end: all 8 pages, the Aha Arc lesson player, five Try-it engines, Module 1 (three lessons, the Training Lab and the quiz), lesson 1 of Modules 2 to 5, Ember's art and behavior, the home warm-up, the Toolkit and the References page. All lesson text, questions and sources are first drafts marked DRAFT that the team rewrites and checks. Nothing counts as finished until `documentation/competition-checklist.md` says so.

## Open it on your computer

1. Open Terminal in this folder.
2. Run `python3 -m http.server 8000`
3. Open http://localhost:8000

## How the project is organized

| Path | What's in it | Built in |
|---|---|---|
| `index.html`, `learn.html`, `module.html`, `toolkit.html`, `progress.html`, `references.html`, `help.html`, `404.html` | The pages | Built |
| `css/styles.css`, `css/lesson.css` | The design system, the sky, and the look of lessons, engines, quiz and Training Lab | Built (Member A refines) |
| `css/phoenix.css`, `js/ember-art.js` | Ember's art (5 stages, 5 feathers) and poses | Built (Member A refines) |
| `js/config.js` | Site name, tagline and team ID, in one place | Built |
| `js/curriculum.js`, `js/questions.js`, `js/sources.js` | Lessons, Training Lab, warm-up, Toolkit, quiz questions and sources | Monday content drafted (DRAFT) |
| `js/storage.js`, `js/progress.js` | Saving progress; XP, badges and Ember's stage | Built |
| `js/app.js`, `js/hub.js`, `js/progress-page.js`, `js/info-pages.js` | Navigation and progress display, learning path, warm-up, Progress, Toolkit and References | Built |
| `js/lesson-player.js`, `js/tryit.js` | The Aha Arc lesson cards and the five Try-it engines | Built |
| `js/quiz.js`, `js/activities.js`, `js/phoenix.js` | Quizzes, the Training Lab, Ember's behavior | Built (other modules' activities and quizzes: State) |
| `assets/` | Ember's still image, the placeholder and the lesson 1.1 diagram | Started |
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
