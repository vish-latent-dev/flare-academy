# Student code guide: start here

A short map of the code so each member can explain their files in the interview. The full, function-by-function guide is `code-guide.md`. Claude Code (AI) drafted most of the code and this guide. **Be honest about that in the interview:** say what AI drafted, what you checked, and what you changed yourself. The AI-use log is the record.

## How the site fits together

1. Every page is plain HTML that loads the same scripts in the same order: `config.js`, then `curriculum.js` and `sources.js`, then the seven `js/content/` files, then `storage.js`, `progress.js`, `app.js` and the page's own script.
2. **Content is data.** Each unit lives in one file in `js/content/` and adds itself with `registerModule()`. Change a lesson there, not in the HTML.
3. **Saving:** `storage.js` keeps one record, `phoenixAI.v1`, in the browser's `localStorage`. Nothing leaves the device.
4. **XP is never stored.** `progress.js` works it out from the lists of finished lessons, activities and quiz scores every time. That's why nothing can count twice.
5. **Drawing:** pages build elements with `makeElement()` and `textContent`, never `innerHTML`, so typed text can't become code.

## Who explains what

| Member | Files to know line by line | One thing to demonstrate |
|---|---|---|
| A (look and motion) | `css/styles.css`, `css/path.css`, `css/lesson.css`, `js/icons.js`, `js/ripple-transition.js`, `js/scroll-choreography.js` | Open a unit and explain the ripple; then turn on reduced motion and show the site still works |
| B (how it works) | `js/storage.js`, `js/progress.js`, `js/app.js`, `js/lesson-player.js`, `js/quiz.js`, `js/path.js` | Finish a lesson twice and show the XP stays the same |
| C (what it teaches) | `js/content/*.js`, `js/sources.js`, `js/references-page.js`, the documentation | Open a source and show the lesson claim it supports |

## Five edits to make yourselves (good interview evidence)

1. Rewrite one lesson's DRAFT text in your own words, then delete its DRAFT marker.
2. Change a colour token in `css/styles.css` (the design rules are in `look-and-motion.md`), check that the contrast still passes, and undo it if it doesn't.
3. Add one quiz question to a module, then run the checker to confirm it's valid.
4. Change `XP_PER_LESSON` in `progress.js` and watch every XP number update. Then put it back.
5. Add one workflow to the Toolkit's `WORKFLOWS` list in `js/curriculum.js`, then open the Toolkit to see it.

## Before every submission

```bash
node tools/check-site.cjs
```

Fix every FAIL. Each WARN is work only a student can finish: DRAFT text, sources to check, questions to review, and the team ID.
