# Code guide

How Flare Academy's code works, in plain words. Every function gets one sentence. Read your own files first, then one teammate's, so you can answer questions about both in the interview.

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
9. The page's own scripts, like `home.js` on home.html, `path.js` on learn.html, or `tryit.js`, `quiz.js`, `activities.js`, `diagrams.js` and `lesson-player.js` on module.html. The launch page (`index.html`) is different: it loads the course data (for its counts), `progress.js`, `ember-art.js`, `launch-gl.js` and `launch.js`, and no header or footer.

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
| `getAhaCards` | Lists every key idea card (one per lesson) and which ones are earned. |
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
| `buildProgressHud` | Builds the progress display: mini Ember, stage, XP bar, feathers, key idea cards. |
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
| `renderAhaDeck` | Shows every key idea card, face up once its lesson is finished. |
| `renderProgressPage` | Draws every part of the Progress page. |
| `setupResetDialog` | Makes Reset open a window that lists what will be cleared, with Cancel first. |

## lesson-player.js

module.html takes over the whole screen, like a learning app: no site header or footer. It shows one step: a lesson, Module 1's Training Lab, or a module's quiz. The screen has three fixed parts: the **top bar** (an X to leave, a progress bar, Outline, and your streak and XP), the **card** with Ember beside it, and the **bottom bar** with one big button.

| Function | What it does |
|---|---|
| `readRoute` / `findModule` / `getStepIds` / `describeStep` / `isStepDone` | Read which module and step to show, list a module's steps, and say what a step is and whether it's done. |
| `getNextDestination` / `buildNextLink` / `buildNextCard` / `buildStepButtons` | Work out where Next goes (the next step, the next module, or your path) and build links to it. The quiz and Training Lab use them too. |
| `renderFocusTop` / `renderFocusStats` | Fill the top bar: the step's name and title, and the streak flame and XP. |
| `setFocusProgress` | Fills the top progress bar (the quiz uses it too, one question at a time). |
| `refreshStepNavigator` | Redraws the top bar's numbers after something is finished (used by the quiz and Training Lab). |
| `hasUnfinishedWork` / `confirmExit` | The X: if the lesson has started but isn't complete, it asks "Leave this lesson?" first. |
| `openOutline` / `buildOutlineParts` | The Outline window: jump to any card in this lesson, or to another step in the module. |
| `setBar` / `pressPrimary` / `handleFocusKeys` | Set the bottom bar (what the button says, whether it's ready, the feedback line and its colour), run what it says, and let Enter press it. |
| `renderStepPlaceholder` / `renderNotFound` / `renderLessonError` | Honest messages for a step still being built, a link to nothing, or an error while drawing, so the page never sticks on "Loading". |
| `startModulePage` / `runModulePage` | Check the address, draw the frame and play the step, catching any error. |

## How a lesson plays (one card at a time)

1. `startModulePage` reads the address and sees a lesson with full content, so it calls `playLesson`.
2. `buildLessonCards` makes every card in teaching order: the goal, your guess, each part (reading and its diagram), each part's quick check, the Try it, the key idea, takeaways, the exercise, reflection, sources, and Finish. Only one card shows at a time; `showCard` slides it in, fills the progress bar and has Ember say its cue (from `guide.js`).
3. The big button reads **Continue**. It waits on the guess card until a guess is picked, and on the Try it until the Try it is done.
4. On a quick check you pick an answer, then press **Check**. Right turns the bar green with the reason; wrong turns it amber with the reason, crosses that answer out, and the button becomes **Try again**. Only answers right on the very first try count as first try.
5. On the last card the button reads **Complete lesson**. `completeLesson` saves the lesson once (`recordLessonComplete`), saves the first-try bonus once (`recordLessonBonus`, +2 XP per first-try check), and shows the reward screen from `rewards.js` full screen, with the stats: first-try checks and time spent.

## lesson-player.js (lesson parts)

| Function | What it does |
|---|---|
| `hasLessonContent` / `countChecks` | Check a lesson has what the cards need, and count its quick checks. |
| `loadLessonMemory` / `saveLessonMemory` / `emptyLessonMemory` | Remember the guess, answers, misses, Try it and which card you're on for this tab, so a refresh keeps them. |
| `isTryDone` | True once the Try it is done, or the lesson was finished before. |
| `playLesson` / `buildLessonCards` / `makeCard` | Build every card of the lesson and show the one you were on. |
| `showCard` / `updateCardBar` / `setFinishBar` | Show one card, then set the big button for it. |
| `makeLessonSection` / `makeChip` | Make one card's section with its kicker, heading and id; make a small chip like "12 min". |
| `buildGoalsCard` / `buildGuessCard` | The goal card, then the guess to commit to. |
| `buildTeachingSection` / `buildVisualFrame` / `buildCallout` | A part card: paragraphs, its framed diagram and its callout. |
| `buildCheckCard` / `pickCheckChoice` / `setCheckBar` / `gradeQuickCheck` / `resetCheck` / `markCheckAnswered` | A quick check card: pick an answer, press Check, see right or wrong in the bar, and try again if needed. |
| `countFirstTry` | Counts the quick checks answered right on the very first try. |
| `buildTrySection` / `startTryIt` / `readTryFeedback` | Run the Try it and unlock Continue when it's done. |
| `buildAhaSection` / `fillAha` | Show the guess next to what really happens, the broken belief crossed out, and the key idea line. |
| `buildTakeawaysSection` / `buildExerciseSection` / `buildPromptBox` / `buildReflectSection` / `buildSourcesSection` | Takeaways, the exercise with a prompt to copy, reflection questions and APA sources. |
| `buildFinishCard` / `fillFinish` / `buildHelpfulBox` | The finish card: a summary of what you did, the next step, and "Was this helpful?" (never sent anywhere). |
| `getLessonStats` / `describeLessonResults` | The numbers for the reward screen: first-try checks and seconds spent. |
| `completeLesson` / `showRewardLayer` / `closeRewardLayer` | Save the lesson and its bonus, then show the reward full screen (and close any walkthrough under it). Review this lesson closes it again. |
| `buildAhaCard` / `buildLessonResults` / `buildResultFigure` | The new key idea card, and plain results if `rewards.js` didn't load. |
| `reactInLesson` / `makeLessonReaction` | Have Ember react beside the card with the lesson's own explanation. |
| `offerLessonTour` / `runLessonTour` | Start the walkthrough the very first time a student opens a lesson (never over the reward screen), and save `profile.lessonTourSeen`. It can be started again from the Outline. |

### guide.js (Ember's cue for each card)

Ember's cue is made from the lesson's own words, unless `guide-cues.js` has a written one. `showCardCue` writes the cue and points into the card's diagram (`focusCardDiagram`, through `focusDiagramPart` in `diagrams.js`). `guideReact` and `makeReactionLine` write his reaction to an answer. `showStepGuide` gives one calm cue for a quiz or an activity. The cue makers (`cueForGoal`, `cueForGuess`, `cueForPart`, `cueForCheck`, `cueForTry`, `cueForTakeaways`, `cueForExercise`, `cueForReflect`, `cueForSources`) each build one kind of cue, and `describeVisual` says what to notice in each kind of diagram.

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
| `intro.js` | No longer loaded by any page. The launch page (`index.html`) replaced it. |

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

## Flare Academy rebuild: the new files

Read `documentation/flare-plan.md` first: it lists who owns each file and the functions files call across owners.

| File | What it does |
|---|---|
| `js/app.js` | One-row header (brand, Learn, Toolkit, Progress, a Resources menu, the XP display, one Start/Continue action), the footer with the engraved wordmark, and `getResumeAddress`, which finds where a returning student picks up. |
| `js/home.js`, `css/home.css` | The landing page. See "home.js (the landing page, home.html)" below for its sections. |
| `js/backdrop.js` | `startMoltenBackdrop(container, options)`: the two slow curves of bronze light behind the dark stage. The hero passes its own curves so the light bends around Ember. |
| `js/intro.js`, `css/intro.css` | No longer loaded by any page; the launch page replaced the Begin opening. |
| `js/hub.js`, `css/hub.css` | No longer loaded by any page; Your path (`path.js`) replaced the Learning Hub. |
| `js/lesson-player.js`, `js/guide.js`, `js/guide-cues.js`, `css/lesson.css`, `css/guide.css` | The full-screen lesson: a top bar (X to exit, progress bar, Outline, streak and XP), one card at a time, a bottom bar with one big Check or Continue button, and Ember beside the card with a cue for it (`guide.js` and `guide-cues.js` write the cues). |
| `js/diagrams.js`, `css/diagrams.css` | Seven diagram types that each draw their relationship (rings, loops with Step through, pipelines, paired comparisons, the 4D map, scales, stacked plates). `focusDiagramPart` lets Ember point at one part. |
| `js/quiz.js`, `css/quiz.css` | The quiz: pick, Check answer locks that one answer, and Ember explains it at once; Finish quiz records the attempt. Pass with 4 of 5; the best score is kept. |
| `js/rewards.js`, `css/rewards.css` | `buildRewardPanel`: after a real completion it shows +XP, fills Ember's growth meter to the saved total, and shows a new stage or feather once. It never awards XP itself. |
| `progress.html`, `js/progress-page.js`, `css/journey.css` | Your journey: up next, Ember's growth, earned feathers, completed learning and the key idea cards. |

## Second rebuild: launch page, landing page, path, walkthrough

`documentation/look-and-motion.md` is the one spec for how every page looks and moves.

### app.js additions

Every page gets one of three frames (`getShell`). The landing page (home.html) gets a top nav with no XP. Lessons, quizzes and activities (module.html) get no frame, because the lesson takes over the screen. The course pages (learn, toolkit, progress, references, help) get a sidebar on computers, a tab bar on phones, and the stats at the top right.

| Function | What it does |
|---|---|
| `getShell` | Decides which frame this page gets: landing, focus or app. |
| `renderSiteHeader` | Builds the header for that frame, or hides it for a lesson. |
| `renderLandingHeader` / `buildLandingNav` / `watchHeaderTone` | The landing page's pill: the brand, How it works, Skills, Your path and Start learning. It turns dark over the dark hero. |
| `renderAppShell` / `buildAppNav` | The course frame: the top bar with the stats, and the navigation (Path, Toolkit, Progress, More). |
| `buildEmberCard` | Ember's card at the bottom of the sidebar: the stage and the XP to the next one. |
| `makeIcon` | Draws one line icon for the navigation from `ICON_PATHS`. |
| `buildProgressHud` | The stats pill: `buildStreakStat` (the flame, days in a row), `buildGoalStat` (today's XP filling a ring toward the daily goal) and `buildXpStat` (total XP and Ember's bar to the next stage). |
| `makeFlameIcon` | Draws the streak's small flame. |
| `watchHeaderScroll` | Marks the header once the page scrolls, so the floating pill turns more solid. |
| `hasPageTransitions` | Checks whether the browser animates between pages by itself (View Transitions). |
| `isPageChangeClick` | Checks that a click is a plain left click on a link to another page of this site. |
| `smoothPageExits` | In browsers without View Transitions, fades the page out for a moment before the next one opens. |
| `motionIsOn` | True unless the device asks for reduced motion or the student turned animations off. |

### home.js (the landing page, home.html)

Six scenes, each with one thing that moves. The pinned scenes (the walkthrough, the layers on wide screens, Ember's growth) use `position: sticky` in a tall section; `getPinProgress` turns the scroll position into 0 to 1, and one frame loop (`startScrollScenes`) redraws them. With motion off, nothing is pinned and every scene shows its final state.

| Function | What it does |
|---|---|
| `getPinProgress` / `scrollToPin` / `startScrollScenes` | Read how far you've scrolled through a pinned section, jump to a point in one, and redraw every scroll scene once per frame. |
| `startSparkField` and `makeSpark` / `moveSparks` / `drawSparks` / `runSparkFrame` | The canvas of sparks in the hero and the closing: they rise, sway and get pushed away from your pointer. Paused off screen and in a hidden tab; one still frame with motion off. |
| `followPointerWithEmber` | Makes the hero's Ember lean toward the pointer, eased so it never snaps. |
| `setupAskCard` / `renderAskChips` / `typeAskExample` / `stopAskDemo` | The prompt card types real questions by itself until the student types or picks a chip. |
| `findAskRoute` / `answerAsk` / `showAskHint` / `makeAskFace` | Match the question to a unit with a word list (`ASK_ROUTES`) and show Ember's scripted reply. The reply's space is always kept, so the page never jumps. Nothing is sent anywhere. |
| `buildTourCanvas` and `buildBetRegion` / `buildTryRegion` / `buildIdeaRegion` / `buildEarnRegion` | Build the lesson 1.1 mock inside the window from the real lesson data: the bet, the next-word odds, the key idea, the reward. |
| `layoutTour` / `aimTourCamera` | Measure the window and each part, then move and scale the lesson to frame one part, with a soft spotlight around it. |
| `goToTourStep` / `showTourCaption` / `playTourRegion` / `updateTourFromScroll` | Step through Predict, Test, Explain and Earn as you scroll: the caption card with Ember, the part's own animation, and the stage bar's filling lines. |
| `buildTourBar` / `buildTourStepList` / `renderTour` | The stage bar (press a step to jump to it, or Skip the walkthrough), and the plain list of steps used when motion is off. |
| `renderSendLayers` | Mounts the layers from `layers.js` in scrub mode and ties them to scrolling, so they open as a message falls through them and close again when you scroll back. |
| `makeSkillCard` and `buildDelegationDemo` / `buildDescriptionDemo` / `buildDiscernmentDemo` / `buildDiligenceDemo` | The four skills, each with a small thing to try: sort tasks into Me, AI or Together; add details to sharpen a prompt; find the made-up claim; flip the switch that pastes personal details into a chat. |
| `renderGrowth` / `showGrowthStage` / `updateGrowthFromScroll` / `renderGrowthWays` | Ember grows through all five stages as you scroll, the stage names light up along the track, and the ways to earn XP are listed (the first-try bonus only if the course gives one). |
| `renderClosing` | The closing wordmark rises out of the fire as it scrolls into view. |
| `countUp` / `fillCounts` / `setBeginLinks` | Count XP up, write the real counts, and point the start buttons at the right lesson. |

### walkthrough.js (the zoomed tour with Ember)

`startWalkthrough(tourId, { onFinish(completed) })` starts a tour from `WALKTHROUGH_TOURS` (`path` for learn.html, `lesson` for module.html). Each stop names a CSS selector; a stop whose part isn't on the page is skipped. Nothing is saved here: the page that starts a tour remembers that it was seen. Testing: add `?walkthrough=path&walkthroughStep=3` to a page's address.

| Function | What it does |
|---|---|
| `startWalkthrough` / `endWalkthrough` | Open the tour (dim, zoom, caption, bottom bar) and close it, giving focus back where it was. |
| `showTourStep` | Moves to one stop: scrolls it into view, zooms the page toward it, moves the light and the caption, and has Ember react. |
| `planCamera` / `applyCamera` | Work out how far to zoom and where to point, then move the page there smoothly. |
| `placeTourCard` / `placeTourSpot` / `cueTourEmber` | Put the caption card beside the lit part without covering it, draw the soft light, and set Ember's pose. |
| `buildTourBar` / `buildTourCard` / `buildTourOverlay` | Build the bottom bar of stops with "Skip the walkthrough", the caption card, and the dimmed layer. |
| `handleTourKeys` / `getTourFocusables` | Left and Right arrows move, Escape skips, and Tab stays inside the tour. |
| `handleTourResize` | Recomputes the zoom and positions when the window changes size. |
| `startWalkthroughFromAddress` | Opens a tour from the page address, for testing. |

### layers.js (the pull-apart layers)

`renderExplodedLayers(container, "send" or "fourd", { heading: false })` draws a stack of plates with a label card for each layer. The plates pull apart as the section scrolls into view, or with the Pull apart / Stack button. Pointing at or focusing a card lifts its plate.

| Function | What it does |
|---|---|
| `drawPromptArt` … `drawDiligenceArt` | Draw the small picture on each plate (a chat box, token chips, a web of patterns, odds, an answer with a Check it badge, and one for each of the four skills). |
| `buildLayerPlate` / `buildLayerCard` | Build one plate, and its label card as a real button. |
| `sizeLayerScene` / `applyLayerPositions` / `drawLayerLeaders` | Fit the stack to the screen, place every plate, and draw the thin lines from cards to plates. |
| `readScrollSpread` / `stepLayers` / `watchLayerScroll` | Tie how far apart the plates are to scrolling, and ease them there. |
| `selectLayer` / `setLayerHover` / `updateLayerHighlight` | Light one layer and dim the rest. |

### The launch page (index.html, launch.js, launch-gl.js, launch.css)

The first page judges see. It loads `config.js`, `curriculum.js`, `sources.js` and the content files (for its counts), then `progress.js`, `ember-art.js`, `launch-gl.js` and `launch.js`. Everything 3D is plain WebGL that the team wrote: no libraries.

How it works in one paragraph: `launch-gl.js` builds up to 30,000 sparks. For each chapter it works out where every spark should sit (the phoenix, the next-word picture, four glowing worlds, three plates, Ember's growth spiral). The shader on the graphics card blends each spark from one shape to the next. `launch.js` turns the scroll position into "which chapter, and how far to the next", flies the camera there with a rest at each chapter, and swings each text panel in with the CSS variable `--p`.

| Function | What it does |
|---|---|
| `buildPhoenixShape` and `addPhoenixBody` / `Head` / `Crest` / `Wings` / `Tail` | Place the phoenix's sparks: an egg-shaped body, a head with a crest of plumes, two wings made of curved feathers, and a tail of flame streamers. |
| `buildNextWordShape` / `buildFourSkillsShape` / `buildPracticeShape` / `buildGrowthShape` | Place the sparks for chapters 1 to 4. Flat pictures are drawn on a hidden canvas first, then sampled into spark positions (`sampleDrawing`). |
| `makePerspective` / `makeLookAt` / `transformPoint` | The camera math: how wide the lens sees, where the camera stands and looks, and where a 3D point lands on screen. |
| `compileLaunchShader` / `makeLaunchProgram` / `makeLaunchBuffer` | Send the shaders and the spark lists to the graphics card. |
| `createLaunchScene` | Builds the whole scene and returns the controls `launch.js` uses each frame. |
| `measureLaunchChapters` / `morphForScroll` / `updateLaunchPanels` | Turn scrolling into a camera position with a rest at each chapter, and swing each text panel in. |
| `launchFrame` / `startLaunchLoop` / `stopLaunchLoop` | Draw one frame, and pause while the tab is hidden. |
| `buildEmberDemo` / `showEmberStage` / `playEmberStages` | Chapter 4's real Ember with a button for each growth stage. |
| `showLaunchPoster` | The still version with all the text, used with no WebGL, reduced motion, the Animations switch off, or an error. |
| `leaveForHome` / `markLaunchArrival` | Enter Flare Academy: the sparks rush past the camera, the screen warms to ivory, and home.html opens with Ember waving. |
| `readLaunchHooks` / `jumpToLaunchChapter` | Test hooks: `?chapter=N`, `?freeze=SECONDS`, `?no3d`. |
