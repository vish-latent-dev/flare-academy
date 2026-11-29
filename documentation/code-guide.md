# Code guide

How Phoenix AI's code works, in plain words. Every function gets one sentence. Read your own files first, then one teammate's, so you can answer questions about both in the interview.

## How a page starts

Every page loads the same scripts in the same order, with `defer` so they run after the page's HTML is ready:

1. `config.js`: the site name, tagline and team ID.
2. `curriculum.js`: the list of modules and lessons.
3. `storage.js`: saving and loading progress.
4. `progress.js`: working out XP, badges and Ember's stage.
5. `app.js`: building the navigation, progress display and footer.
6. The page's own script: `hub.js`, `progress-page.js` or `lesson-player.js`.

Order matters: each file uses things the files before it made.

## How progress works, start to finish

1. The browser keeps one small record, `phoenixAI.v1`, on this device. It lists finished lessons, finished activities and best quiz scores.
2. When a student finishes something, a `record...` function adds it to the list, but only if it isn't there already.
3. XP, badges and Ember's stage are never saved. `getXP` adds them up fresh from the lists every time.
4. That's why finishing a lesson twice can't give 20 XP: the list only holds it once, so the count only finds it once.

## storage.js

| Function | What it does |
|---|---|
| `createEmptyState` | Makes a fresh record with nothing finished yet. |
| `isValidState` | Checks a saved record has the right shape, so a damaged one can't crash a page. |
| `fillMissingFields` | Adds any settings an older record is missing, using the defaults. |
| `loadState` | Reads the saved record, or starts fresh if it's missing or damaged. |
| `saveState` | Saves the record; if the browser blocks saving, keeps it in memory for this visit. |
| `addOnce` | Adds an item to a list only if it isn't already there. |
| `recordLessonComplete` | Marks a lesson finished and says whether this was the first time. |
| `recordActivityComplete` | Marks an activity finished and says whether this was the first time. |
| `recordQuizScore` | Keeps a module's best quiz score; a lower retake never replaces it. |
| `recordLastLocation` | Remembers the last lesson page, for "Continue learning." |
| `updateSetting` | Changes one setting, like turning animations off. |
| `resetProgress` | Clears this site's saved data and nothing else. |
| `takeStorageMessage` | Hands over a saving warning once, so it's shown only once. |

## progress.js

| Function | What it does |
|---|---|
| `isLessonDone` | Checks whether one lesson is in the finished list. |
| `isActivityDone` | Checks whether a module's activity is in the finished list. |
| `hasPassedQuiz` | Checks whether a module's best quiz score is 4 or 5. |
| `countLessonsDone` | Counts a module's finished lessons. |
| `getModuleStepsDone` | Counts a module's finished steps, out of 5. |
| `isModuleComplete` | Checks whether all 5 steps of a module are done. |
| `getXP` | Adds up XP: 10 per lesson, 20 per activity, 50 per passed quiz. |
| `getModuleBadges` | Lists the five feathers and whether each is earned. |
| `hasFinalBadge` | Checks whether all five feathers are earned (Phoenix Rising). |
| `getStage` | Finds Ember's growth stage for the current XP. |
| `getNextStage` | Finds the next stage, or none when Ember is fully grown. |
| `getStagePercent` | Works out how far along the way to the next stage the student is. |
| `getAhaCards` | Lists all 15 Aha cards and which ones are earned. |
| `getStepAddress` | Builds a link to one step, like the Module 1 quiz. |
| `getOpenStepInModule` | Finds the first unfinished step in one module. |
| `getNextStep` | Finds the first unfinished step in the whole course. |

## app.js

| Function | What it does |
|---|---|
| `makeElement` | Makes a page element and puts text in safely, so nothing can run as code. |
| `makeEmberImage` | Makes a picture of Ember that screen readers skip, because it's decoration. |
| `renderSiteHeader` | Builds the header: logo, progress display, links and buttons. |
| `buildSiteNav` | Builds the page links and marks the page you're on. |
| `buildProgressHud` | Builds the progress display: mini Ember, stage, XP bar, feathers, Aha cards. |
| `refreshProgressHud` | Redraws the progress display after the student earns something. |
| `toggleMenu` | Opens or closes the links on phones. |
| `closeMenuOnEscape` | Closes the phone menu when Escape is pressed. |
| `renderFooter` | Builds the footer with the team ID, disclaimer and licenses. |
| `applySettings` | Turns animations off or minimizes Ember if the student chose that. |
| `applyStage` | Sets the sky's color for Ember's current stage. |
| `buildSettingsDialog` | Builds the Settings window with one switch per setting. |
| `openSettings` | Opens the Settings window showing the saved choices. |
| `showToast` | Shows a short message like "+10 XP" that screen readers also announce. |
| `showStorageMessage` | Shows a warning at the top if saving failed or a save was damaged. |
| `startSharedLayout` | Runs all of the above in order when a page opens. |

## hub.js

| Function | What it does |
|---|---|
| `isCourseAddress` | Makes sure a saved "Continue" link only points inside our course. |
| `getModuleStatus` | Describes a module as Not started, In progress or Complete. |
| `getModuleAction` | Picks a module's button: Start, Continue or Review. |
| `buildStatusLine` | Builds a status with an icon and a word, so color is never the only clue. |
| `buildStepList` | Lists a module's five steps, each marked done or not. |
| `buildPathStop` | Builds one module on the learning path. |
| `renderPath` | Draws the whole learning path. |
| `renderNextStep` | Shows the "Your next step" panel. |
| `startHomePage` | Sets up the Home page, including "Continue learning." |
| `startLearnPage` | Sets up the Learning Hub. |

## progress-page.js

| Function | What it does |
|---|---|
| `renderProgressHeading` | Says Ember's stage and how much XP is left until the next one. |
| `buildFigure` | Builds one number, like "3 of 15 lessons." |
| `renderFigures` | Shows XP, modules, lessons and activities finished. |
| `renderQuizScores` | Lists the best quiz score for each module. |
| `renderStageGallery` | Shows all five of Ember's stages, reached or not yet. |
| `renderFeathers` | Lists the feathers, earned or not, with how to earn each. |
| `renderAhaDeck` | Shows the 15 Aha cards, face up once their lesson is finished. |
| `renderProgressPage` | Draws every part of the Progress page. |
| `setupResetDialog` | Makes Reset open a window that lists what will be cleared, with Cancel first. |

## lesson-player.js

| Function | What it does |
|---|---|
| `readRoute` | Reads which module and step to show from the address. |
| `findModule` | Finds a module by its id. |
| `describeStep` | Gives a step's kind, title and short name. |
| `isStepDone` | Checks whether a step is finished. |
| `renderBreadcrumbs` | Builds "Learn / Module 1 / Lesson 1.2" at the top. |
| `renderModuleHead` | Shows the module's title and objective. |
| `renderStepNavigator` | Builds the step list with Done, Current or Not started on each. |
| `renderStepArea` | Shows the current step (for now, an "In development" note). |
| `buildStepButtons` | Builds the Previous and Next buttons. |
| `renderNotFound` | Shows a friendly message for a link to a module that doesn't exist. |
| `startModulePage` | Checks the address, then draws the module page. |

## Safety rules in the code

- Text always goes in with `textContent` (inside `makeElement`), never `innerHTML`, so anything typed or stored shows as plain text.
- A saved "Continue" link is used only if it starts with `module.html?`, so a tampered record can't send students anywhere else.
- Nothing loads from other websites: no fonts, libraries or trackers.
