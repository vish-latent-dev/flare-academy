# Flare Academy rebuild plan (2026-11-29, late night)

> **Note (30 Nov 2026):** `js/intro.js`, `js/hub.js`, `js/backdrop.js`, `css/hub.css` and `css/intro.css` were removed because no page loaded them. Mentions of them below are history.

The full creative brief is `../Flare-Academy-Claude-Code-Master-Prompt.md` (one folder above the repo). This file is the shared contract: who owns which files, the design tokens, and the functions files call across owners. Read both before starting.

## Decisions from the team (these override the brief where they differ)

- The product is **Flare Academy** (`SITE_CONFIG.siteName` in `js/config.js`). Never write "Phoenix AI" in the site again. Ember's stage "Phoenix" and the "Phoenix Rising" badge keep their names.
- **The home page opens on the landing page, not on the cinematic.** The fire cinematic plays when the learner presses **Begin** (the hero's primary action, and the header's Start/Continue action on the home page). It plays once per tab session. When it ends, the screen settles to page ivory and the browser goes to the Begin link's destination (the Learning Hub for a new learner, or the saved lesson for a returning one). Later Begin presses in the same tab go straight to the destination. With reduced motion or the Animations switch off, Begin is a plain link.
- Course pages are warm ivory and light. Only the home hero, the cinematic and the closing strip on the home page use the dark stage.
- Everything stays plain HTML, CSS and JavaScript: no frameworks, libraries, CDNs, web fonts or build step. It must work from GitHub Pages and from `file://`. Text goes in with `textContent`, never `innerHTML`. No `eval`. Respect `prefers-reduced-motion` and `html[data-motion="off"]`. WCAG AA contrast, full keyboard use, 44 px hit areas. Small named functions, each with a one-line comment a 9th grader understands. No school, place or student names anywhere (team ID only, "Member A/B/C" for people).
- Do not commit. The main session reviews and the team commits.

## Design tokens (all in the `:root` block of `css/styles.css`)

Use these names; never hard-code their hex values in other files.

| Token | Value | Use |
|---|---|---|
| `--page` | #F9F4F0 | page ivory |
| `--raised` | #FFFDF9 | cards, lesson surfaces, menus |
| `--tint` / `--tint-strong` | #F4EBE3 / #EEE1D6 | quiet panel inside a card / its hover |
| `--ink` / `--ink-muted` | #17110F / #695148 | text / secondary text |
| `--hairline` / `--control-line` | #E6D6CB / #947669 | dividers and card outlines / outlines that mark a control |
| `--action` / `--action-hover` / `--action-edge` / `--on-action` | #A52A20 / #861F19 / #5E1611 / #FFF | primary fill, links, selected labels |
| `--orange` / `--red` / `--gold` | #E3612A / #C93026 / #ECB03E | decoration, progress fill, feather accents (never small text on ivory) |
| `--pale-gold` / `--gold-wash` | #F3D59C / #FFF4DE | dark-stage focus and highlights / tip and selected backgrounds |
| `--stage` / `--stage-burgundy` | #140C0A / #391511 | the dark stage and its halo |
| `--on-stage` / `--on-stage-muted` | #F9F4F0 / #DFC3AF | text on the stage |
| `--spark-core` | #FFF2CF | a few tiny hot cores |
| `--good` / `--good-wash` | #22563D / #EAF5ED | correct (pine on mint) |
| `--bad` / `--bad-wash` | #71391F / #FFF1DE | incorrect or retry (deep brown on amber) |
| `--tone-delegation` / `--tone-description` / `--tone-discernment` / `--tone-diligence` | #0E6F66 / #8A5A00 / #2D55C2 / #A8285B | the 4Ds (text-safe on ivory) |
| `--module-1` … `--module-7` | per module | module stripes and numbers |
| `--font-display` / `--font-body` | system sans | headings bold, tracking about -0.025em; body 1.0625rem, 1.6 line height |
| `--radius-control` / `--radius-surface` / `--radius-stage` | 12 / 16 / 24 px | controls / teaching panels / the one large lesson stage |
| `--shadow-lift` | | slight surface lift |
| `--ease-out`, `--duration-quick` (160ms), `--duration-base` (260ms), `--duration-handoff` (320ms) | | motion |
| `--header-height` (4rem), `--page-width` (75rem), `--gutter`, `--page-inset` | | layout |

Brand art in `assets/brand/`: `flame-mark.webp` (512 px, transparent), `wordmark-ink.webp`, `wordmark-ivory.webp`, `wordmark-paper.webp` (1994×331, cropped to ink), `favicon-64.png`, `touch-icon-180.png`. Ember's art: `assets/ember/*.webp` (rig in `js/ember-art.js`, poses in `css/phoenix.css`). Intro art: `assets/intro/body.webp`, `left-wing.webp`, `right-wing.webp`.

## Who owns which files

Only edit files you own. If you need a change in someone else's file, write it in your final report instead.

| Owner | Files | Pages |
|---|---|---|
| Main session | `css/styles.css`, `js/app.js` (header, HUD, footer, settings), `js/config.js`, `index.html`, `js/home.js`, `css/home.css`, `help.html`, `references.html`, `toolkit.html`, `404.html`, `assets/brand/` | home, shared frame |
| Cinematic helper | `js/intro.js`, `css/intro.css`, `js/backdrop.js`, `js/fx.js` | the Begin cinematic, the molten backdrop |
| Quiz and XP helper | `js/quiz.js`, `css/quiz.css`, `js/rewards.js`, `css/rewards.css`, `progress.html`, `js/progress-page.js`, `css/journey.css`, `js/activities.js` (only its completion step), `js/phoenix.js` (only `celebrateNewProgress` and `showEvolution`) | quiz, reward panel, Your journey |
| Diagram helper | `js/diagrams.js`, `css/diagrams.css`, and only the `visual` objects inside `js/content/*.js` | every lesson diagram |
| Guide helper | `js/lesson-player.js`, `module.html`, `css/lesson.css`, `js/guide.js`, `js/guide-cues.js`, `css/guide.css` | lesson page, outline, Ember's walkthrough |
| Hub helper | `learn.html`, `js/hub.js`, `css/hub.css` | Learning Hub |

Nobody edits `js/storage.js`, `js/progress.js`, `js/curriculum.js`, `js/sources.js`, `js/tryit.js`, `js/ember-art.js`, `css/phoenix.css` or the lesson text in `js/content/` (only the diagram helper may add fields inside `visual` objects). XP rules, storage keys, routes, query parameters, quiz pass mark and best-score rules stay exactly as they are. (Update, 2026-11-30: at the team's request the quiz later grew to 10 questions with a pass mark of 8 of 10, and older saved scores out of 5 are doubled once, so earlier passes still count.)

## Script order (already wired in every page)

`config.js`, `curriculum.js`, `sources.js`, `content/m1…m7`, `storage.js`, `progress.js`, `fx.js`, `ember-art.js`, `phoenix.js`, `app.js`, then page scripts:

- index.html: `hub.js`, `tryit.js`, `diagrams.js`, `backdrop.js`, `home.js`, `intro.js` (+ `css/intro.css`, `css/home.css`, `css/diagrams.css`)
- learn.html: `backdrop.js`, `hub.js` (+ `css/hub.css`)
- module.html: `rewards.js` (right after app.js), `tryit.js`, `quiz.js`, `activities.js`, `diagrams.js`, `guide-cues.js`, `guide.js`, `lesson-player.js` (+ `css/diagrams.css`, `css/quiz.css`, `css/guide.css`, `css/rewards.css`)
- progress.html: `rewards.js` (right after app.js), `hub.js`, `progress-page.js` (+ `css/rewards.css`, `css/journey.css`)

If you need another file loaded, say so in your report.

## Cross-owner functions (the contract)

Guard every cross-owner call with `typeof fn === "function"` so a page still works if a file is missing.

**Existing, keep their signatures:** `makeElement`, `makeButton`, `makeMeter(className, label, now, max)`, `makeEmberImage(className, size, fixedStage)`, `buildStatusLine`, `buildCitation`, `findSource`, `showToast`, `refreshProgressHud` (app.js); `loadState` and the `record…` functions (storage.js); `getXP`, `getMaxXP`, `getStage`, `getNextStage`, `getStagePercent`, `getStageMinXP`, `getModuleBadges`, `getNextStep`, `getStepAddress`, `STAGES` (progress.js); `createEmber`, `setPhoenixState(name)`, `emberSay(text, wasAsked)`, `celebrateNewProgress` (phoenix.js; poses: idle, welcome, returning, guide, thinking, correct, retry, lessonComplete, badgeEarned, evolve, resting); `attachEmberInteractions(el)` (ember-art.js); `renderTryIt(container, tryIt, hooks)` (tryit.js); `renderQuiz(area, module, step)` (quiz.js); `renderActivity` (activities.js); `refreshStepNavigator`, `buildNextLink`, `buildStepButtons`, `getStepIds`, `describeStep` (lesson-player.js).

**New, owned by the cinematic helper (`js/backdrop.js`, `js/intro.js`):**
- `startMoltenBackdrop(container, options)` → `{ stop(), flare(amount) }`. Puts one canvas behind the container's content (z-index -1) and draws the two slow curves of bronze light on the stage colors. Paints a static frame at once; pauses when off screen or the tab is hidden; static under reduced motion. `options.quiet` = a single softer curve for the Learning Hub header.
- `intro.js` wires itself to every `a[data-begin]` on the home page (see Decisions). `?intro=play` replays at once for testing, `&introAt=1.2` freezes. Exposes `window.FlareIntro = { play(href), isPlaying() }`. When it navigates it sets `sessionStorage["flareAcademy.arrived"] = "1"`.

**New, owned by the quiz and XP helper (`js/rewards.js`):**
- `takeProgressSnapshot()` → `{ xp, stageNumber, badgeIds }` from `loadState()`.
- `buildRewardPanel(before, options)` → an element. Call it right after a `record…` function saves a completion. It reads the state again, shows **+N XP** only when N = after − before is positive, animates a meter to the saved total (instant under reduced motion), shows a stage change with before and after Ember art and any new feather once (it records them as seen), and ends with the real next action. `options = { heading, detail, next: { label, href } }`. It never awards XP itself and never covers the next action.

**New, owned by the diagram helper (`js/diagrams.js`):**
- `renderVisual(visual)` keeps its signature. Every labeled part gets `data-key` = its label lowercased with non-letters turned into `-` (for example "Large language models" → `large-language-models`). The figure gets `data-type`.
- `focusDiagramPart(figure, key)` emphasizes one part (gold outline, slight lift, its note shown) and returns true if found; `focusDiagramPart(figure, null)` restores the whole view.
- `getDiagramParts(figure)` → `[{ key, label, element }]` in reading order.

**New, owned by the guide helper (`js/guide.js`):**
- `startLessonGuide(player)` after a lesson page is drawn; `stopLessonGuide()`; `guideReact(kind, text)` where kind is `correct`, `retry`, `complete` or `info`, for any lesson feedback that should come from Ember's rail.

## Shared page frame (main session)

- One header row: flame mark and Flare Academy wordmark on the left; Learn, Toolkit, Progress in the center; a Resources disclosure (References, Help, Settings); the compact XP display (Ember icon, total XP, a labeled meter to the next stage); one primary Start learning or Continue learning action on the right. Dark on the home hero, warm ivory everywhere else and after scrolling past the hero.
- A large footer with link groups and an oversized engraved wordmark.
- `body[data-page]` stays as it is: home, learn, module, toolkit, progress, references, help.
