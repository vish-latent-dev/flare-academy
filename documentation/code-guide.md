# Code guide

How Phoenix AI's code works, in plain words. Every function gets one sentence. Read your own files first, then one teammate's, so you can answer questions about both in the interview.

## How a page starts

Every page loads the same scripts in the same order, with `defer` so they run after the page's HTML is ready:

1. `config.js`: the site name, tagline and team ID.
2. `curriculum.js`: the tracks and competencies, the empty course lists, and `registerModule`, which each content file calls.
3. `sources.js`: the shared sources.
4. `content/m1-foundations.js` to `content/m7-frontier.js`: one file per module with its lessons, quiz questions and any new sources.
5. `storage.js`: saving and loading progress.
6. `progress.js`: working out XP, badges and Ember's stage.
7. `fx.js`, `ember-art.js` and `phoenix.js`: drifting embers and sparkles, Ember's layered art, and Ember's moods and poses.
8. `app.js`: building the navigation, progress display and footer.
9. The page's own scripts, like `hub.js`, or `tryit.js`, `quiz.js`, `activities.js`, `diagrams.js` and `lesson-player.js` on module.html. The home page also runs `intro.js`.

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
| `getModuleStepsDone` | Counts a module's finished steps. |
| `isModuleComplete` | Checks whether every step of a module is done. |
| `getMaxXP` | Adds up the most XP the course can give (590 with 7 modules). |
| `getStageMinXP` | Works out the XP each growth stage needs, as a share of the maximum. |
| `getStepsInModule` | Counts a module's steps: its lessons, its activity if any, and its quiz. |
| `getLessonCount` | Counts every lesson in the course. |
| `getXP` | Adds up XP: 10 per lesson, 20 per activity, 50 per passed quiz. |
| `getModuleBadges` | Lists the feathers, one per module, and whether each is earned. |
| `hasFinalBadge` | Checks whether every feather is earned (Phoenix Rising). |
| `getStage` | Finds Ember's growth stage for the current XP. |
| `getNextStage` | Finds the next stage, or none when Ember is fully grown. |
| `getStagePercent` | Works out how far along the way to the next stage the student is. |
| `getAhaCards` | Lists every Aha card (one per lesson) and which ones are earned. |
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
| `buildStepList` | Lists a module's steps, each marked done or not. |
| `buildPathStop` | Builds one module on the learning path. |
| `buildModuleMeter` | Draws a thin bar showing how many of a module's steps are done. |
| `renderPath` | Draws the whole learning path. |
| `renderNextStep` | Shows the "Your next step" panel. |
| `startHomePage` | Sets up the Home page, including "Continue learning." |
| `startLearnPage` | Sets up the Learning Hub. |

## progress-page.js

| Function | What it does |
|---|---|
| `renderProgressHeading` | Says Ember's stage and how much XP is left until the next one. |
| `buildFigure` | Builds one number, like "3 of 22 lessons." |
| `renderFigures` | Shows XP, modules, lessons and activities finished. |
| `renderQuizScores` | Lists the best quiz score for each module. |
| `renderStageGallery` | Shows all five of Ember's stages, reached or not yet. |
| `renderFeathers` | Lists the feathers, earned or not, with how to earn each. |
| `renderAhaDeck` | Shows every Aha card, face up once its lesson is finished. |
| `renderProgressPage` | Draws every part of the Progress page. |
| `setupResetDialog` | Makes Reset open a window that lists what will be cleared, with Cancel first. |

## lesson-player.js

module.html shows one step at a time: a lesson, Module 1's Training Lab, or a module's quiz. The side rail lists every step in the module; for the lesson you're on, it also lists the lesson's parts and highlights the one you're reading.

| Function | What it does |
|---|---|
| `readRoute` | Reads which module and step to show from the address. |
| `findModule` | Finds a module by its id. |
| `getStepIds` | Lists a module's steps in order: its lessons, its activity if it has one, then its quiz. |
| `describeStep` | Gives a step's kind, title, subtitle and short name, like "Lesson 5.4". |
| `isStepDone` | Checks whether a step is finished. |
| `renderBreadcrumbs` | Builds "Learn / Module 5 / Lesson 5.4" at the top. |
| `makeChip` / `renderStepHead` | Show the title and chips: lesson 4 of 4, minutes, which D, and Completed. |
| `getLessonContents` | Lists the parts of a lesson page the rail links to. |
| `renderRail` / `buildRailStep` | Draw the rail: the module, its progress bar and every step. |
| `buildRailContents` | Lists "on this page" links for the lesson you're on. |
| `buildRailProgress` / `updateRailProgress` | Show quick checks answered and whether the Try it is done. |
| `refreshStepNavigator` | Redraws the rail and chips after something is finished (the quiz and Training Lab use it too). |
| `markActiveSection` / `startScrollSpy` | Highlight the rail link for the part of the lesson near the top of the screen. |
| `buildStepButtons` | Builds Previous and Next (used by the Training Lab). |
| `getNextDestination` / `buildNextLink` / `buildNextCard` | Work out where Next goes: the next step, the next module, or the hub. |
| `renderStepPlaceholder` | Shows an honest "In development" note for a step without content. |
| `renderNotFound` | Shows a friendly message for a link to a lesson that doesn't exist. |
| `startModulePage` | Checks the address, then draws the page and plays the step. |

## How a lesson plays (one organized page)

1. `startModulePage` reads the address and sees a lesson with full content, so it calls `playLesson`.
2. `playLesson` draws every part, top to bottom: In this lesson (goals and a guess), the taught sections, Try it, the aha, key takeaways, the exercise, reflection, sources and What's next.
3. The student commits to a guess first. Each taught section has short paragraphs, a diagram from `diagrams.js`, a callout and a quick check. A wrong answer explains why and allows another try.
4. The Try it calls `renderTryIt`, which picks one of the five engines in `tryit.js`. Finishing it unlocks the aha (the guess next to what really happens) and the Complete lesson button.
5. Complete lesson calls `completeLesson`: `recordLessonComplete` saves it once, the toast shows "+10 XP", `celebrateNewProgress` plays any new feather or growth, and the results appear in What's next.

## lesson-player.js (lesson parts)

| Function | What it does |
|---|---|
| `hasLessonContent` / `countChecks` | Check a lesson has what the page needs, and count its quick checks. |
| `loadLessonMemory` / `saveLessonMemory` / `emptyLessonMemory` | Remember the guess, answers and Try it for this tab, so a refresh keeps them. |
| `isTryDone` | True once the Try it is done, or the lesson was finished before. |
| `playLesson` | Draws the whole lesson page. |
| `makeLessonSection` | Makes one part of the page with its heading and the id the rail links to. |
| `buildIntroSection` / `buildGuessCard` | "In this lesson": the goals, then a guess to commit to. |
| `buildTeachingSection` / `buildCallout` / `buildQuickCheck` | One taught section: paragraphs, diagram, callout and quick check. |
| `buildTrySection` / `startTryIt` | Run the Try it and unlock the aha when it's done. |
| `buildAhaSection` / `fillAha` | Show the guess next to what really happens, the broken belief crossed out, and the aha line. |
| `buildTakeawaysSection` | Lists the key takeaways. |
| `buildExerciseSection` / `buildPromptBox` | The exercise, with a prompt the student can copy in one press. |
| `buildReflectSection` / `buildSourcesSection` | Reflection questions, then the lesson's sources in APA style. |
| `buildNextSection` / `fillFinish` | What's next: Complete lesson, then the results and the next step. |
| `completeLesson` / `buildLessonResults` / `buildResultFigure` | Save the finished lesson and show XP, first-try answers and the new Aha card. |
| `buildHelpfulBox` | "Was this lesson helpful?" The answer stays in this browser tab and is never sent. |

## diagrams.js

Every lesson diagram is built from page elements, not pictures, so it stays sharp, works at any width and reads out as one picture with its alt text.

| Function | What it does |
|---|---|
| `renderVisual` | Turns a section's `visual` data into a figure with a caption. |
| `numberDiagramParts` | Numbers the parts so CSS can reveal them one after another. |
| `makeDiagramPart` | Makes one labeled part with an optional note. |
| `buildNestedDiagram` | Boxes inside boxes (AI holds machine learning, which holds generative AI). |
| `buildFlowDiagram` | Steps in order with arrows (a pipeline). |
| `buildCycleDiagram` | Steps around a loop (describe, discern, refine). |
| `buildColumnsDiagram` | Ideas side by side. |
| `buildGridDiagram` | Tiles; a tile can take a competency's color (the 4Ds). |
| `buildSpectrumDiagram` | Numbered marks along a line between two ends, with a key. |
| `buildStackDiagram` | Layers top to bottom (what's inside a context window). |
| `diagramMotionAllowed` / `watchDiagram` | Reveal a diagram's parts when it scrolls into view, or show it complete right away when animation is off. |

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
| `makeEmbersInteractive` | Makes the big Embers (home and lesson guide) follow the pointer with their eyes and react when pressed. |

## ember-art.js, fx.js and intro.js (Ember's art and the home intro)

| File | What it does |
|---|---|
| `ember-art.js` | Builds Ember from layered pictures (tail, wings, body, head, eyes, five mood faces). `attachEmberInteractions` makes one Ember a button: its eyes follow the pointer and a press plays a reaction and a line. |
| `fx.js` | `startAmbientEmbers` draws slowly rising embers behind the home hero; `emberBurst` throws sparks for celebrations. Both stop when animation is off. |
| `intro.js` | Plays the home intro once per tab: a flaming wing fills the screen, the phoenix flies out, and Ember appears. Skip button and Escape skip it; it never plays when animation is off. |

## info-pages.js and hub.js additions

| Function | What it does |
|---|---|
| `renderWarmup` | The home page's five Myth or Fact cards. |
| `copyText` | Copies an example prompt, or selects it and says how to copy if the browser blocks that. |
| `buildWorkflowCard` / `filterWorkflows` / `startToolkitPage` | The Toolkit page. |
| `buildSourceList` / `renderSourcesByModule` / `renderQuestionTotals` / `startReferencesPage` | The References page, built from `sources.js` and the questions in the content files. |

## Safety rules in the code

- Text always goes in with `textContent` (inside `makeElement`), never `innerHTML`, so anything typed or stored shows as plain text.
- A saved "Continue" link is used only if it starts with `module.html?`, so a tampered record can't send students anywhere else.
- Nothing loads from other websites: no fonts, libraries or trackers.
