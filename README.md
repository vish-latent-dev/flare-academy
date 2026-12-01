# Flare Academy

**Learn AI. Think critically. Take responsibility.**

Flare Academy is a free AI-fluency learning portal for high school students in grades 9 to 12. Students work through 7 modules and 22 hands-on lessons built on the four skills of AI fluency (Delegation, Description, Discernment and Diligence), guided by Ember, a plush phoenix who grows as they learn. It is a student project for the TSA Webmaster event, not endorsed by TSA, any school or any AI company named on the site.

## Status

The site works end to end: a 3D launch page, a landing page where every section moves, a learning path with streaks, daily goals and chests, full-screen lessons one card at a time, an interactive Ember who guides a walkthrough, and all 7 modules (22 one-page lessons with diagrams, quick checks, Try-its and exercises; the Training Lab; a quiz for every module). All lesson text, questions and sources are first drafts marked DRAFT that the team rewrites and checks. Nothing counts as finished until `documentation/competition-checklist.md` says so.

## Open it on your computer

1. Open Terminal in this folder.
2. Run `python3 -m http.server 8000`
3. Open http://localhost:8000

## Check it before you submit

Run `node tools/check-site.cjs` (it needs only Node.js). It checks:

- the course data and every local link;
- for unsafe code;
- how saving and XP handle damaged, blocked or full storage.

It also counts what only students can finish: DRAFT text, unchecked sources, unreviewed questions and the team ID. Where each rating-form item stands is in `documentation/rubric-evidence.md`.

## How the project is organized

| Path | What's in it | Built in |
|---|---|---|
| `index.html` | The launch page: a scroll-driven 3D phoenix (hand-written WebGL) that introduces the course, then Enter Flare Academy | Built |
| `home.html`, `learn.html`, `module.html`, `toolkit.html`, `progress.html`, `references.html`, `help.html`, `404.html` | The landing page, the learning path, a lesson, and the other pages | Built |
| `css/styles.css`, `css/lesson.css` | The design system (colors, type, pill buttons, the floating header, page transitions), and the look of lessons, engines, quiz and Training Lab | Built (Member A refines) |
| `documentation/look-and-motion.md` | The one look and motion spec every page follows | Built |
| `css/phoenix.css`, `js/ember-art.js`, `js/fx.js` | Ember's layered art, poses and press reactions; drifting embers | Built (Member A refines) |
| `js/icons.js` | Every icon on the site, from the Pika Icons free pack (MIT, notice inside the file) | Built |
| `js/launch.js`, `js/launch-gl.js`, `css/launch.css` | The launch page's chapters and its WebGL particle phoenix | Built |
| `js/path.js`, `js/onboarding.js`, `css/path.css`, `css/onboarding.css` | The learning path (units, lesson nodes, chests, streak, daily goals, Ember's growth) and first-visit setup | Built |
| `js/walkthrough.js`, `css/walkthrough.css`, `js/layers.js`, `css/layers.css` | The zoomed walkthrough with Ember, and the pull-apart layers on the landing page | Built |
| `js/config.js` | Site name, tagline and team ID, in one place | Built |
| `js/curriculum.js`, `js/sources.js`, `js/content/` | The course registry, warm-up and Toolkit; shared sources; one file per module with its lessons, quiz questions and sources | All 7 modules drafted (DRAFT) |
| `js/storage.js`, `js/progress.js` | Saving progress; XP, badges and Ember's stage | Built |
| `js/app.js`, `js/home.js`, `js/progress-page.js`, `js/references-page.js`, `js/info-pages.js` | The three page frames (landing nav, course sidebar and tab bar, full-screen lessons), page transitions and the stats; the landing page; Progress; References; Toolkit | Built |
| `js/lesson-player.js`, `js/diagrams.js`, `js/tryit.js` | The one-page lesson and its outline rail, the lesson diagrams, and the five Try-it engines | Built |
| `js/quiz.js`, `js/activities.js`, `js/phoenix.js` | Quizzes, the Training Lab, Ember's behavior | Built (other modules' activities and quizzes: State) |
| `assets/` | Ember's layered art, the intro phoenix, and the favicon | Built (AI-generated art, see the asset register) |
| `documents/` | The two required PDFs for the References page | Before submission |
| `documentation/` | Lesson design, logs, registers and checklists | Ongoing |

## How we build

- `CLAUDE.md` holds the rules Claude Code follows in this project.
- `documentation/lesson-experience.md` explains how every lesson works: one key idea per lesson. The lesson page now follows `documentation/redesign-plan.md`.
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
