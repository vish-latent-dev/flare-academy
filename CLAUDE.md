# Phoenix AI: instructions for Claude Code

Phoenix AI is a TSA Webmaster entry: a static AI-fluency learning portal for grades 9 to 12, with 5 modules, 15 lessons, 5 activities, a quiz bank, saved progress and Ember, an original phoenix pet that grows with the student's progress. A three-person high school team builds it with your help and must be able to explain every line in a 10-minute interview.

## Read first, in this order

1. `planning/02-prd.md`: what to build, with requirement IDs (FR-..., QR-...), build stages and tests.
2. `documentation/lesson-experience.md`: how every lesson works (one aha moment per lesson, built as 8 cards), the five Try-it engines, and Ember as the progress system. It replaces the lesson template in the PRD and Context Document.
3. `planning/01-context-document.md`: why, the rules, scoring, curriculum, Ember, design system, sources.
4. `planning/03-lesson-drafts.md`: draft lesson text and quiz questions to use as placeholders only.
5. `planning/rules/`: the official TSA PDFs. Check the PRD against them before any submission.

**If sources disagree:** official TSA PDFs win, then `documentation/lesson-experience.md` for anything about lessons and Ember's progress mechanics, then the PRD, then the Context Document, then the lesson drafts. `planning/reference/` holds the team's earlier notes and an earlier brief; they are background only and lose every conflict (for example, the earlier brief's school branding breaks the team-ID rule).

## Hard rules (never break these)

- **Plain HTML, CSS and JavaScript only.** No frameworks, libraries, CDNs, web fonts, analytics, build step or package manager. Relative paths only; every page must work on GitHub Pages and when opened directly.
- **No login, accounts or personal data.** Progress lives in one versioned `localStorage` record (see PRD, Data model).
- **Team ID only.** Never write a school name, county, city, state, student name or school logo into any file that gets published, including code comments, `documentation/` and the project log. Use `config.js` for the site name and team ID, and "Member A, B, C" for people.
- **`planning/` is private.** It contains names and is listed in `.gitignore`. Never copy names or school details from it into published files. Teammates get it from the team kit, not from Git; `planning/team-labels.md` maps member letters to people.
- **No live AI on the site.** Every made-up AI answer is labeled "Practice example written by our team, not a live AI." Ember is scripted, never a chatbot.
- **Honesty:** never invent completed forms, signatures, approvals, statistics, testimonials, development history or student authorship. Unfinished features are labeled "In development."
- **Citations:** APA 7th edition everywhere. Paraphrase sources; never copy course text.
- **Safety and accessibility:** show typed text with `textContent`, never `innerHTML`; no `eval`; WCAG 2.2 AA contrast; full keyboard use; honor reduced motion; never cover controls with Ember.
- **Logos and characters:** no TSA logo, no school logo, nothing taken from Duolingo. Ember is original SVG art.

## How to work

- Build **one stage at a time** from the PRD section "Files, owners and build stages." Stay inside the current phase (Phase 1 is the Monday slice) unless the team says otherwise.
- Keep functions small, named clearly, with a one-line comment saying what each does. Keep content in data files (`curriculum.js`, `questions.js`, `sources.js`), not in HTML.
- **Every lesson is built around one aha moment** (see `documentation/lesson-experience.md`). The lesson player lives in `js/lesson-player.js` and the five Try-it engines in `js/tryit.js`; a new lesson reuses an engine instead of adding new interaction code.
- Lesson text from the drafts goes in marked `DRAFT`. The team rewrites it in their own words; a search for "DRAFT" must find nothing before submission.
- **After every stage, report:**
  1. The files you changed.
  2. Each new function, explained in one sentence a 9th grader understands.
  3. One meaningful edit for a teammate to make.
  4. How to check that it works (use the PRD tests T1 to T15 where they apply).
- Report only what you actually verified. Never mark student tasks as done.
- Every session is recorded in the team's AI-use log for the Resources and AI Reflection form, so be specific about what you generated.

## Run and publish

- Local preview: `python3 -m http.server 8000`, then open http://localhost:8000
- Publish: push to the `main` branch of a GitHub repository with GitHub Pages turned on (Settings, Pages, deploy from `main`, root folder). The Pages URL must open `index.html`.
