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

## How a lesson plays (the Aha Arc)

1. `startModulePage` reads the address and sees a lesson with full content, so it calls `playLesson`.
2. `buildArcFrame` draws the progress bar (Ember rides it), the card area and the Back and Continue buttons.
3. `showCard` draws one of the 8 cards. Continue stays off until `canContinue` says the card's task is done, and the hint says why.
4. The Try it card calls `renderTryIt`, which picks one of the five engines in `tryit.js`.
5. Every answer calls `handleAnswer`: Ember reacts, and the flame combo grows or quietly resets.
6. Complete Lesson calls `completeLesson`: `recordLessonComplete` saves it once, the toast shows "+10 XP", `celebrateNewProgress` plays any new feather or growth, and `showLessonComplete` shows the results.

## lesson-player.js (lesson parts)

| Function | What it does |
|---|---|
| `hasLessonContent` | Checks a lesson has everything the 8 cards need. |
| `loadLessonMemory` / `saveLessonMemory` | Remember the card, bet and answers for this tab, so a refresh returns to the same card. |
| `playLesson` | Starts a lesson. |
| `buildArcFrame` | Draws the progress bar, card area and controls. |
| `continueOnEnter` | Lets Enter press Continue. |
| `showCard` / `buildCard` / `getCardTitle` | Draw one card and its heading. |
| `updateBar` | Moves the progress bar and Ember along it. |
| `canContinue` / `updateControls` | Turn Continue on only when the card's task is done, and explain why when it's off. |
| `handleAnswer` / `updateCombo` | Make Ember react and track the flame combo. |
| `buildBetCard` … `buildFinishCard` | Build each of the 8 cards. |
| `buildQuickCheck` | Builds a quick check where a wrong answer explains why and allows another try. |
| `toggleWholeView` / `showWholeLesson` | Switch to seeing every card on one page. |
| `completeLesson` / `showLessonComplete` | Save the finished lesson and show the results. |
| `refreshStepNavigator` | Redraws the step list after something is finished. |

## tryit.js

| Function | What it does |
|---|---|
| `renderTryIt` | Picks the right engine for a lesson's Try it. |
| `buildEngineFrame` / `setFeedback` / `setAction` / `finishEngine` | The parts every engine shares: instructions, label, feedback, Next button, summary. |
| `renderPickReveal` | Pick an option, then see the odds or best answer and why. |
| `buildOddsChart` | Draws a bar for each word's odds. |
| `applyCreativity` / `pickByOdds` / `buildCreativityLab` | The Creativity slider: flattens the odds, then picks a word using them as chances. |
| `renderCompare` | Two versions side by side; pick one, see why. |
| `renderTapSentence` | Tap the false or unsupported sentence. |
| `renderSort` / `buildPermissionCard` | Sort cards into bins; the privacy lesson shows them as app permission requests. |
| `renderBuild` | Build a prompt one part at a time; each part peels off one thing the AI had to guess. |

## quiz.js

| Function | What it does |
|---|---|
| `shuffle` | Puts a copy of a list in random order. |
| `drawQuiz` | Picks 5 questions: one from each lesson, then 2 more. |
| `loadAttempt` / `saveAttempt` / `clearAttempt` | Keep an attempt through a refresh, and clear it after submitting. |
| `renderQuiz` / `showQuizStart` / `startAttempt` | Start screen, then a fresh draw. |
| `showQuestion` | One question with radio buttons, Previous, Next and Submit. |
| `submitQuiz` | Scores it if every question is answered, otherwise names the missing ones; keeps the best score. |
| `showResults` / `buildReviewItem` | The score and a review with a reason for every choice and the source. |

## activities.js (Training Lab)

| Function | What it does |
|---|---|
| `tokenize` | Splits text into words, skipping short and common ones. |
| `trainSorter` | Counts how often each word appears in each category's training examples. |
| `classify` | Labels new text with the category whose words it matches most, or "Not sure." |
| `renderTrainingLab` | Draws Part A (train and test) and Part B (spot the unsupported claim). |
| `togglePick` / `updatePickCounter` | Pick 8 announcements and show how they split by category. |
| `showTraining` / `showTestResults` | Show what the sorter learned, then test it on new announcements. |
| `checkLabDone` | When both parts are done, saves the activity once and celebrates. |

## phoenix.js (Ember)

| Function | What it does |
|---|---|
| `createEmber` / `mountEmbers` | Make Ember and put it in every marked spot. |
| `setPhoenixState` | Picks Ember's pose: feedback cuts in, celebrations wait their turn, the same request twice in a second plays once. |
| `playPose` / `finishPose` / `showPose` | Play a pose, then go back to idle or the next celebration. |
| `updateEmbers` | Grows every Ember after new progress. |
| `emberSay` / `closeEmberBubble` / `setupEmberBubble` | Ember's speech bubble: at most one unasked tip per page, Escape closes it. |
| `celebrateNewProgress` / `showEvolution` | Celebrate a new feather or growth stage exactly once. |

## info-pages.js and hub.js additions

| Function | What it does |
|---|---|
| `renderWarmup` | The home page's five Myth or Fact cards. |
| `copyText` | Copies an example prompt, or selects it and says how to copy if the browser blocks that. |
| `buildWorkflowCard` / `filterWorkflows` / `startToolkitPage` | The Toolkit page. |
| `buildSourceList` / `renderSourcesByModule` / `renderQuestionTotals` / `startReferencesPage` | The References page, built from `sources.js` and `questions.js`. |

## Safety rules in the code

- Text always goes in with `textContent` (inside `makeElement`), never `innerHTML`, so anything typed or stored shows as plain text.
- A saved "Continue" link is used only if it starts with `module.html?`, so a tampered record can't send students anywhere else.
- Nothing loads from other websites: no fonts, libraries or trackers.
