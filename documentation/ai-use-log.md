# AI-use log

Every time we use AI on Phoenix AI, we log it here. This log is the source for our Resources and AI Reflection form, so entries must be specific and honest.

**How to fill it in**

- One row per session: the date, the tool, what we asked, and what it produced.
- The teammate who reviewed the output fills in the last column after reviewing it: what we kept, what we changed, what we rejected, and why. Until then it says "To fill in after review."
- Never describe AI work as our own, and never leave out a session because it went badly. What we rejected is the most useful part of the reflection.

| # | Date | Tool | What we asked | What it produced | What we kept, changed or rejected (and why) | Logged by |
|---|---|---|---|---|---|---|
| 1 | 2026-11-28 | Claude Code (Anthropic) | Read the event rules and the school's intraschool requirements, and plan the week | A week plan and a Webmaster context summary (team notes, not on the site) | To fill in after review | Member C |
| 2 | 2026-11-29 | Claude (a Claude project) | Turn our brief into a full plan | Context document, PRD and lesson drafts (private planning files) | To fill in after review | Member C |
| 3 | 2026-11-29 | Claude Code (Claude Opus 5.5) | Check the official theme wording, audit the plan for weak spots, design an aha moment for every lesson, and set up the repository | A theme check against tsaweb.org; a list of gaps; `documentation/lesson-experience.md`; `README.md`, `LICENSE`, `js/config.js` and the documentation templates | To fill in after review | Member C |
| 4 | 2026-11-29 | Claude Code (Claude Opus 5.5) | Build the site's skeleton before the team goes deeper, and split the remaining work between Members A and B | All 8 pages; `css/styles.css` (design system); `js/storage.js`, `progress.js`, `curriculum.js`, `app.js`, `hub.js`, `progress-page.js`, `lesson-player.js`; a placeholder Ember SVG; `team-tasks.md` and `code-guide.md`. It also checked the pages in a browser at phone, tablet and desktop widths | To fill in after review | Member C |
| 5 | 2026-11-29 | Claude Code (Claude Opus 5.5), including two helper agents it ran | Complete the Monday site: lesson player, Try-it engines, quiz, Training Lab, Ember's art and behavior, and first-draft content | Code: `tryit.js`, `lesson-player.js`, `quiz.js`, `activities.js`, `phoenix.js`, `info-pages.js`, `lesson.css`. Content drafts (all marked DRAFT): 7 full lessons, 10 Module 1 quiz questions, 12 sources (it opened most of them and corrected titles and authors), the Training Lab announcements, 5 warm-up cards, 3 Toolkit workflows. Art: Ember (`ember-art.js`, `phoenix.css`) and the lesson 1.1 diagram. It tested every lesson, the quiz and the Training Lab in a browser | To fill in after review. Every lesson, question and source must be rewritten or checked by us before submitting | Member C |
