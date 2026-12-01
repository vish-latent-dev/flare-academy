# Team tasks

## Before submission: tasks only students can do (added 30 Nov 2026)

Claude Code (AI) listed these after the improvement pass on 30 November. None is done yet. Tick one only when a student has really done it, and add the date and member letter.

| # | Task | Who | Done when |
|---|---|---|---|
| S1 | Rewrite the DRAFT text in your own words, unit by unit, then delete each DRAFT marker | Member C, with A and B | `node tools/check-site.cjs` reports 0 DRAFT markers |
| S2 | Open each of the 45 sources and confirm it says what the lesson claims. Set `checked: true` only after you've done it | Member C | `source-register.md` has a date and member letter for each one |
| S3 | Review each of the 84 quiz questions (two members each). Set `review: "approved"` only after both agree | Members A, B and C | `question-provenance.md` shows two reviewers per question |
| S4 | Fill in the official Student Copyright Checklist (1 page) and save it as a PDF | Member C, with the advisor | The PDF is linked from the References page |
| S5 | Write the Resources and AI Reflection on the official form (4 pages max), from `ai-use-log.md` | Member C | The PDF is linked from the References page |
| S6 | Fill in the last column of the AI-use log: what we kept, changed and rejected | Whoever reviewed each session | No row says "To fill in after review" |
| S7 | Confirm which tool made Ember and the logo, and its license | Member A | The rows in `asset-register.md` are complete |
| S8 | Enter the real team ID in `js/config.js` | Any member | The footer shows the team ID |
| S9 | Run tests T1–T16 in Chrome, Edge, Firefox, Safari and on a phone | Member B | `test-log.md` has a dated result for each |
| S10 | Run the user test with 3 to 5 students | Any two members | One observation sheet per participant (`user-test-script.md`) |
| S11 | Proofread every page | Member A | — |
| S12 | Practise the interview three times with a timer | Everyone | `interview-practice.md` |
| S13 | Confirm the intraschool deadline with the advisor. It isn't in any official document we have | Any member | The date is written in `competition-checklist.md` |
| S14 | Push to GitHub Pages and open the live URL on a phone over cellular data | Member B | The live site matches the local copy |

## The original plan (29 Nov 2026)

Who builds what, so two people never edit the same file at once. The skeleton (all pages, navigation, saving, XP and module addresses) is built; everything below goes deeper. Member letters are mapped to people in the private `planning/team-labels.md`.

## Member A: how it looks and moves

You own `css/styles.css`, `css/phoenix.css`, `assets/phoenix.svg` and `assets/diagrams/`.

| # | Task | Done when | When |
|---|---|---|---|
| A1 | **Lock the design language.** Review the tokens in section 1 of `styles.css`: palette, module colors, type sizes, spacing, corner sizes. Change anything you'd choose differently, and write two lines on why for the interview | Every color you keep or add passes 4.5:1 for text (WebAIM checker), including white text on all five sky stages | Sunday night |
| A2 | **Draw Ember: Spark and Hatchling first.** Original SVG with separate, named parts: body, left wing, right wing, eyes, eyelids, beak, feet, crest, tail, feather-1 to feather-5. Must read as a phoenix (flame crest, slim beak, long tail), not a recolored owl, and still be clear at 40 px in the navigation | Spark and Hatchling look finished at 40 px and at 190 px; part names agreed with Member B; `EMBER_IMAGE` in `js/app.js` points at the new file | Monday midday |
| A3 | **Ember's motion** in `css/phoenix.css`: idle (breathing, a blink every few seconds, tail sway), welcome, correct (bounce and wing lift), retry (calm nod), lessonComplete (flutter), badgeEarned (sparkle) and evolve (glow, then the new stage). Transform and opacity only. Each one plays in 1.5 seconds or less | Every pose has a reduced-motion version (a fade of 200 ms or less); test T13 passes | Monday afternoon |
| A4 | **Lesson card look**, with Member B's markup: the 8 cards, the Continue bar, the key idea reveal (the belief crossed out, the key idea line arriving), the lesson-complete screen and the evolution scene | Looks right at 360, 768 and 1280 px wide; nothing shifts when feedback appears | Monday afternoon |
| A5 | **One icon set.** Replace the text symbols (✓ ○ ◐ ●) with original SVG icons that share one stroke width and corner style | Every status still pairs an icon with a word | State |
| A6 | **Seven lesson diagrams** for the Monday lessons (1.1, 1.2, 1.3, 2.1, 3.1, 4.1, 5.1). Start with 1.1: how AI, machine learning and generative AI nest inside each other | Each one has alt text and an entry in `asset-register.md` | Monday |
| A7 | **Run the anti-slop check** (below) on every page before each submission | No item fails | Before submitting |

## Member B: how it works

You own `js/storage.js`, `js/progress.js`, `js/app.js`, `js/path.js`, `js/progress-page.js`, `js/lesson-player.js`, `js/tryit.js`, `js/quiz.js`, `js/phoenix.js` and hosting.

| # | Task | Done when | When |
|---|---|---|---|
| B1 | **Go live (Go/No-Go).** Create a free GitHub organization with a neutral name, push this repository to it as `<org>.github.io`, and turn on GitHub Pages | The URL opens the Home page on a phone over cellular data, and no name appears in it | Sunday night |
| B2 | **The lesson player** in `js/lesson-player.js`: the 8-card Key Idea Arc, Continue that's disabled until the card is done (and says why), Enter to continue, the card number kept in session storage, "See the whole lesson," and Complete Lesson that records the lesson, shows "+10 XP" and refreshes the progress display | Tests T3 and T16 pass | Monday morning |
| B3 | **The five Try-it engines** in `js/tryit.js`: pick-reveal (with a slider option), compare, tap-sentence, sort and build. All of them read their content from `curriculum.js` | Each one works with keyboard only and announces feedback politely; T12 passes | Monday morning |
| B4 | **The quiz** in `js/quiz.js`: draw 5 from the bank (one per lesson plus 2 more), keep the attempt through a refresh, require every answer before submitting, score it, explain every choice, keep the best score | Tests T1, T4, T5 and T6 pass | Monday afternoon |
| B5 | **The Training Lab** in `js/activities.js`, using Member C's 16 announcements | Training it lopsided makes it mislabel a test announcement | Monday afternoon |
| B6 | **Ember's brain** in `js/phoenix.js`: `setPhoenixState(name)`, feedback that interrupts idle, celebrations that queue and play once each, the same state twice within 1 second playing once, the five fixed spots, the speech bubble, and the evolution scene when the stage passes `seen.stage` | Ember never covers a control (T14); each celebration plays exactly once | Monday afternoon |
| B7 | **Log the tests** you run in `test-log.md` | T1 to T16 each have a dated result | Before submitting |

## Member C: what it teaches

You own `js/curriculum.js`, `js/questions.js` and `js/sources.js`, plus the Toolkit, References and Help text, the logs and both PDFs. Before Monday: lesson content for 1.1 to 1.3 and lesson 1 of Modules 2 to 5 (in the version 2 shape in `lesson-experience.md`), 10 Module 1 questions with sources, the 16 Training Lab announcements, checking every source you cite, and the two PDFs.

## Handoffs (agree these before building)

| From | To | What | Needed by |
|---|---|---|---|
| C | B | Module 1 lesson data in the version 2 shape, so the player has real content to test | Monday morning |
| C | B | The 16 Training Lab announcements and 4 test ones | Monday midday |
| A and B | Both | Ember's part names and pose names (from the lists above) | Before A2 and B6 start |
| B | A | The lesson card markup and class names | Before A4 starts |

## Monday timeline

| When | Member A | Member B | Member C |
|---|---|---|---|
| Sunday night | A1, start A2 | B1 | Module 1 lesson data, questions |
| Monday morning | A2 | B2, B3 | Lesson 1 of Modules 2 to 5, Training Lab data |
| Monday afternoon | A3, A4, A6 | B4, B5, B6 | Source checks, References, PDFs |
| 8 pm | Feature freeze: nothing new, only fixes | | |
| 9 pm | Live and tested on a phone (B7, A7, the competition checklist) | | |
| 11 pm | Submitted | | |

## The anti-slop check

The site should look like one team designed it on purpose, not like a template.

- No emoji used as icons, no stock photos, no clip art.
- No ALL-CAPS labels stacked above headings, no "·" between bits of text, no "→" tacked onto buttons.
- No decorative gradients. The sky is the only gradient, because it shows progress.
- No grid of identical cards when the content has a real order: modules and steps are a path.
- Corners match their size: 20 px on large surfaces, 12 px on controls, round for pills.
- Every button says exactly what it does ("Start lesson 1.1," not "Get started").
- No placeholder text, made-up numbers or fake quotes anywhere.
- Motion only answers something the student did, except Ember's idle.
- Every page checked at 360, 768 and 1280 px wide, and with a keyboard only.

## How to use Claude Code on your tasks

Work one task at a time. Start each session with the stage prompt in `CLAUDE.md`, name the task (for example "Build B3, the sort engine only"), and read every line it writes before you keep it. Afterward, make the one edit it suggests yourself and log the session in `ai-use-log.md`.
