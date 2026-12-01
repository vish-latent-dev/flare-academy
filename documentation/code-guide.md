# Code guide

How Flare Academy's code works, in plain words. Every function gets one sentence. Read your own files first, then one teammate's, so you can answer questions about both in the interview.

## How a page starts

Every page loads the same scripts in the same order. All but the first use `defer`, so they run after the page's HTML is ready:

1. `ripple-transition.js`: the ripple when a module opens. It loads first, in the `<head>` and without `defer`, because the new page has to listen for the browser's page-change event before it is first drawn. It uses no other file.
2. `config.js`: the site name, tagline and team ID.
3. `curriculum.js`: the tracks and competencies, the empty course lists, and `registerModule`, which each content file calls.
4. `sources.js`: the shared sources.
5. `content/m1-foundations.js` to `content/m7-frontier.js`: one file per module with its lessons, quiz questions and any new sources.
6. `storage.js`: saving and loading progress.
7. `progress.js`: working out XP, badges and Ember's stage.
8. `fx.js`, `ember-art.js` and `phoenix.js`: the motion check and the count-up, Ember's layered art, and Ember's moods and poses.
9. `icons.js`: every icon on the site.
10. `app.js`: building the navigation, progress display and footer.
11. `scroll-choreography.js`: the scroll reveals and the home page's gather scene (no page uses reveals right now).
12. The page's own scripts, like `layers.js` and `home.js` on home.html, `onboarding.js`, `path.js` and `walkthrough.js` on learn.html, or `rewards.js`, `tryit.js`, `quiz.js`, `activities.js`, `diagrams.js`, `guide-cues.js`, `guide.js`, `walkthrough.js` and `lesson-player.js` on module.html. The opening page (`index.html`) is different: after `ripple-transition.js` it loads only the course data (for its counts) and `launch.js`, with no header or footer. No page loads `launch-gl.js` any more.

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
| `hasCurrentQuizScale` | Checks whether a record's quiz scores already count out of 10 (its `quizOutOf` is 10). |
| `upgradeQuizScores` | Doubles quiz scores saved out of 5, capped at 10, so a 4-of-5 pass stays a pass as 8 of 10. Scores already out of 10 are left alone. |
| `repairRecord` | Repairs a loaded record, and saves it right away if its quiz scores were just upgraded, so the upgrade happens only once. |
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
| `hasPassedQuiz` | Checks whether a module's best quiz score is 8, 9 or 10 out of 10. |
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
| `makeUnitIcon` | Makes a unit's app-style icon: a glossy rounded tile in the unit's own colour with a white symbol from `UNIT_SYMBOLS` (chat, layers, people, pencil, search, shield, trend). Screen readers skip it; the unit's name is always written next to it. |
| `makeEmberImage` | Makes a picture of Ember that screen readers skip, because it's decoration: the live layered Ember when `phoenix.js` is loaded, otherwise a still picture. |
| `buildStatusLine` | Builds a status line with an icon, a word and a detail, so color is never the only clue. No page calls it at the moment. |
| `makeMeter` | Builds a thin progress bar that screen readers read as "now of max", like 2 of 5 steps. |
| `makeButton` | Makes a button with a class, words and a click action. |
| `findSource` | Finds one source in `sources.js` by its id, or nothing if it isn't there. |
| `buildCitation` | Builds one APA citation with the title in italics and the web link at the end. |
| `getShell` | Decides which frame this page gets: landing (home.html), focus (module.html, no header) or app (the course pages). |
| `renderSiteHeader` | Builds the header for that frame, or hides it on a lesson, quiz or activity. |
| `renderLandingHeader` / `buildLandingNav` | Build the home page's header: the brand, How it works, Skills, Your path, and one Start or Continue learning button. |
| `watchHeaderTone` | Was made to turn the home header dark over dark sections; the minimal redesign has no dark sections (`section.on-stage`), so it stops at once and the header stays light. |
| `renderAppShell` / `buildAppNav` | Build the course frame: a top bar with the stats, and the navigation (Path, Toolkit, Progress, More) as a sidebar on computers and a tab bar on phones. |
| `buildEmberCard` | Builds Ember's small card at the bottom of the sidebar: its stage, the XP to the next one and a bar, as a link to the Progress page. |
| `buildBrand` / `makeBrandImage` | Build the brand link: the flame mark and the Flare Academy wordmark pictures, with the site name for screen readers. |
| `getResumeAddress` | Finds where a returning student picks up: the saved step if it isn't finished, then the next open step in that module, then the next open step anywhere. |
| `getLearningAction` | Picks the one main action: Continue learning, Start learning (to the path), or Review the course once everything is done. |
| `buildHeaderAction` | Builds that action as an ink button for the home header. |
| `buildResourcesMenu` / `setResourcesOpen` / `closeResourcesOnOutsideClick` | The More menu (References, Help and Settings): its button opens and closes it, and a click outside or focus leaving closes it. |
| `watchHeaderScroll` | Marks the header once the page scrolls, so it turns more solid. |
| `hasPageTransitions` | Checks whether the browser animates between pages by itself (View Transitions); it never does for files opened straight from the folder. |
| `isPageChangeClick` | Checks that a click is a plain left click on a link to another page of this site. |
| `smoothPageExits` | In browsers without View Transitions, fades the page out for 180 ms before the next one opens, and shows it again if the student comes back with Back. |
| `motionIsOn` | True unless the device asks for reduced motion or the student turned animations off. |
| `buildProgressHud` | Builds the stats at the top right of the course pages: the streak, today's goal and total XP. |
| `buildStreakStat` | The streak: a flame and the days in a row, dimmed until the streak is lit. |
| `buildGoalStat` | Today's XP as a small ring that fills toward the daily goal. |
| `buildXpStat` | Total XP with a small Ember and a bar to the next stage, as a link to the Progress page. |
| `refreshProgressHud` | Redraws the stats, the sidebar's Ember card and every Ember after the student earns something. |
| `toggleMenu` | Opens or closes the header links on phones. |
| `closeMenuOnEscape` | Escape closes the More menu or the phone menu and puts focus back on its button. |
| `renderFooter` | Builds the footer: the brand, a one-line promise, three groups of links, the team ID, the disclaimer and the licenses. Lessons have no footer. |
| `greetAfterOpening` | When the student came from the opening page, fades the page in and has Ember wave once. |
| `applySettings` | Turns animations off or minimizes Ember if the student chose that. |
| `applyStage` | Puts Ember's stage number on the page (`data-stage`); `styles.css` turns it into a `--glow` value, but no style uses that value now, so nothing visible changes. |
| `buildSettingsDialog` / `openSettings` | Build the Settings window with one switch per setting (Ember's tips, Animations, Minimize Ember), saved as soon as it changes, and open it showing the saved choices. |
| `showToast` | Shows a short message like "+10 XP" that screen readers also announce. |
| `showStorageMessage` | Shows a warning at the top if saving failed or a save was damaged. |
| `startSharedLayout` | Runs the shared steps in order when a page opens: settings, stage, header, footer, saving warning, Ember, the greeting and the page fades. |

## hub.js (removed on 30 Nov 2026)

No page loaded this file, so it was deleted. Your path (`path.js`) replaced the Learning Hub. The table below is history.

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

The Progress page (progress.html). Every number comes from `progress.js`, the same place the header reads, so the two always agree. Ember appears once, and the only motion is the numbers counting up and the stage line filling, once.

| Function | What it does |
|---|---|
| `profileMotionAllowed` | True unless the device asks for reduced motion or animations are off. Nothing calls it at the moment: the count-ups check motion themselves through `fxCountUp`. |
| `profilePlural` | Writes "1 day" or "3 days", depending on the number. |
| `describeNextStep` | Describes the next real step: its button words, its title and the XP it gives. |
| `renderProfileEmber` | Puts Ember on the page once, at a modest size; pressing Ember plays one small reaction. |
| `renderProfileWords` | Writes the heading, like "Ember is a Hatchling", and the line under it: how much more XP, or that the last stage needs the whole course. |
| `renderProfileNext` | Shows the next step as the page's one ink button, or a quiet Review link when everything is done. |
| `buildStatTile` / `renderProfileStats` | Build the four number cells: day streak, total XP, today's XP against the goal, and feathers. |
| `renderStageTrack` | Draws Ember's five stages as dots on one line, filled up to where Ember is, each with its XP goal. |
| `renderWeek` / `buildStreakWords` / `buildGoalBar` | This week: the streak and what it means today, the last seven days with a flame on days with XP, and today's goal as a thin bar. |
| `buildFeatherRow` / `renderTail` | One row per module with its feather, a bar of steps done and a Start, Continue or Review link, plus how feathers are earned and a note that they are not certificates. |
| `buildIdeaCard` / `buildIdeaPile` / `renderKeyIdeas` | Show the key idea cards collected so far, then one cell saying how many are left and which lesson gives the next one, never empty boxes. |
| `playArrival` | Plays the page's one motion: the numbers count up and the stage line fills, once. |
| `renderProgressPage` | Draws every part of the Progress page from the saved record. |
| `setupResetDialog` | Makes Reset open a window that lists what will be cleared, with Cancel first; confirming clears progress and redraws the page. |

## lesson-player.js

module.html takes over the whole screen, like a learning app: no site header or footer. It shows one step: a lesson, Module 1's Training Lab, or a module's quiz. The screen has three fixed parts: the **top bar** (an X to leave, a thin progress line, Outline, and your streak and XP), the **card** in one centred reading column, with a quiet note beside some cards (from `guide.js`), and the **bottom bar** with Back and one ink button.

| Function | What it does |
|---|---|
| `readRoute` / `findModule` / `getStepIds` / `describeStep` / `isStepDone` | Read which module and step to show, list a module's steps, and say what a step is and whether it's done. |
| `getNextDestination` / `buildNextLink` / `buildNextCard` / `buildStepButtons` | Work out where Next goes (the next step, the next module, or your path) and build links to it: a Next link, the "Up next" card on a lesson's last card, and Previous and Next under an activity. The quiz and Training Lab use them too. |
| `renderFocusTop` / `renderFocusStats` | Fill the top bar: the step's name and title, the X and Outline buttons, and the streak flame and XP. |
| `setFocusProgress` | Fills the top progress line (the quiz uses it too, one question at a time). |
| `refreshStepNavigator` | Redraws the top bar's numbers after something is finished (used by the quiz and Training Lab). |
| `hasUnfinishedWork` / `confirmExit` | The X: if the lesson has started but isn't complete, it asks "Leave this lesson?" first. |
| `openOutline` / `buildOutlineParts` | The Outline window: jump to any card in this lesson or to another step in the module, or take the tour again. |
| `setBar` / `pressPrimary` / `handleFocusKeys` | Set the bottom bar (what the button says, whether it's ready, Back, and the feedback line and its tone), run what the button says, and let Enter press it. |
| `renderStepPlaceholder` / `renderNotFound` / `renderLessonError` | Honest messages for a step still being built, a link to nothing, or an error while drawing, so the page never sticks on "Loading". |
| `startModulePage` / `runModulePage` | Check the address, draw the frame and play the step, catching any error. |

## How a lesson plays (one card at a time)

1. `startModulePage` reads the address and sees a lesson with full content, so it calls `playLesson`.
2. `buildLessonCards` makes every card in teaching order: the goal, your guess, each part (reading and its diagram), each part's quick check, the Try it, the key idea, takeaways, the exercise, reflection, sources, and Finish. Only one card shows at a time; `showCard` slides it in (with motion on), fills the progress line and, on the guess, part and takeaways cards, shows a short note beside the card (from `guide.js`).
3. The big button reads **Continue**. It waits on the guess card until a guess is picked, and on the Try it until the Try it is done.
4. On a quick check you pick an answer, then press **Check**. Right shows "Correct." with the reason; wrong shows "Not quite." with the reason, crosses that answer out, and the button becomes **Try again**. Only answers right on the very first try count as first try.
5. On the last card the button reads **Complete lesson**. `completeLesson` saves the lesson once (`recordLessonComplete`), saves the first-try bonus once (`recordLessonBonus`, +2 XP per first-try check), and shows the reward screen from `rewards.js` full screen, with the stats: the share of quick checks right on the first try, and time spent. This is where Ember appears.

## lesson-player.js (lesson parts)

| Function | What it does |
|---|---|
| `hasLessonContent` / `countChecks` | Check a lesson has what the cards need, and count its quick checks. |
| `lessonMemoryKey` / `loadLessonMemory` / `saveLessonMemory` / `emptyLessonMemory` | Remember the guess, answers, misses, Try it and which card you're on, for this tab only, so a refresh keeps them. |
| `isTryDone` | True once the Try it is done, or the lesson was finished before. |
| `playLesson` / `buildLessonCards` / `makeCard` | Build every card of the lesson and show the one you were on. |
| `showCard` / `revealCard` | Show one card: the old card leaves first, then the new one appears, the progress line fills, the button is set, the card's note shows and focus moves to its heading. |
| `cardMotionAllowed` / `playCardExit` / `playCardEntrance` | With motion on, the old card fades and slides 16 px away in 160 ms, and the new one slides 20 px in from the side you're heading in 320 ms. |
| `updateCardBar` / `setFinishBar` | Set the big button for the card on screen; on the last card it reads Complete lesson, then Next once the lesson is saved. |
| `makeLessonSection` / `makeChip` | Make one card's section with its heading, caption and id; make a small chip like "12 min". |
| `buildGoalsCard` / `buildGuessCard` | The goal card, then the guess to commit to. |
| `buildTeachingSection` / `buildVisualFrame` / `buildCallout` | A part card: paragraphs, its framed diagram and its callout (an example, a tip or a watch out). |
| `buildCheckCard` / `pickCheckChoice` / `setCheckBar` / `gradeQuickCheck` / `resetCheck` / `markCheckAnswered` | A quick check card: pick an answer, press Check, see right or wrong in the bar, and try again if needed. |
| `countFirstTry` | Counts the quick checks answered right on the very first try. |
| `buildTrySection` / `startTryIt` / `readTryFeedback` | Run the Try it, pass its feedback on to the note, and unlock Continue when it's done. |
| `buildAhaSection` / `fillAha` | Show the guess next to what really happens, the broken belief crossed out, and the key idea line. |
| `buildTakeawaysSection` / `buildExerciseSection` / `buildPromptBox` / `buildReflectSection` | Takeaways, the exercise with a prompt to copy, and reflection questions. (A lesson no longer ends with its sources; they are on the References page and in each unit's Overview.) |
| `buildFinishCard` / `fillFinish` | The finish card: a summary of what you did, and the next step. |
| `buildSourcesLink` | The one line under the next step, "Sources for this lesson", which opens the References page showing only this lesson's sources. |
| `getLessonStats` / `describeLessonResults` | The numbers for the reward screen (first-try checks and seconds spent), and one line about the Try it. |
| `completeLesson` / `showRewardLayer` / `closeRewardLayer` | Save the lesson and its bonus, then show the reward full screen (and close any walkthrough under it). Review this lesson closes it again. |
| `buildAhaCard` / `buildLessonResults` / `buildResultFigure` | The new key idea card, and plain results if `rewards.js` didn't load. |
| `reactInLesson` / `makeLessonReaction` | Pass a reaction to the note beside the card (through `guide.js`) as a short opener plus the lesson's own explanation; without `guide.js`, only Ember's pose is set. |
| `offerLessonTour` / `runLessonTour` | Start the walkthrough the very first time a student opens a lesson (never over the reward screen), and save `profile.lessonTourSeen`. It can be started again from the Outline. |

### guide.js (the quiet note beside each card)

The note is made from the lesson's own words, unless `guide-cues.js` has a written one. It shows only on the guess, part and takeaways cards; cards that explain themselves (the goal, quick checks, the exercise and the rest) get no note, so nothing is said twice. Every word is scripted by our team, never a chatbot.

| Function | What it does |
|---|---|
| `guideMotionAllowed` | True unless the device asks for reduced motion or animations are off. |
| `dropPeriod` / `joinNames` / `countWord` | Small word helpers: drop a final period, join names as "A, B and C", and write a small number as a word. |
| `getGuideParts` / `announceGuide` / `setGuideLine` | Find the note's parts in module.html, say a line once to screen readers, and write the note's heading and words (or hide it when there's nothing to say). |
| `getCueEntry` / `getWrittenCue` | Look up a note our team wrote for this card in `guide-cues.js`. |
| `getStateCue` | Confirms the guess the student locked in. |
| `cueForPart` / `cueForTakeaways` / `getCardCue` | Make a note from the lesson (what to notice in a part's diagram, or one self-test question on the takeaways), and pick a card's note: what the student did first, then a written note, then a made one. |
| `getVisualLabels` / `withCaption` / `describeSpectrum` / `describeVisual` | Say what to notice in each kind of diagram, from its labels and, when it's a full sentence, its caption. |
| `makePartKey` / `listDiagramParts` / `focusPart` / `releaseDiagramFocus` / `focusCardDiagram` | Point at the diagram parts a note names, one after another (through `focusDiagramPart` in `diagrams.js`), and give the diagram back when the card changes. |
| `showCardCue` | Shows the note for the card on screen and points into its diagram. |
| `makeReactionLine` / `guideReact` | Write a reaction to an answer or a finish (a changing opener like "Nice work." plus the lesson's own explanation), set Ember's pose, and show the note only when the bottom bar doesn't already say it. |
| `showStepGuide` | Hides the note on a quiz, an activity or an unfinished step, which explain themselves. |

## diagrams.js

Every lesson diagram is built from page elements and inline SVG, not pictures, so it stays sharp, works at any width and reads out as one picture with its caption. There are seven kinds: nested, cycle, flow, columns, grid, spectrum and stack. Positions are measured from the real page after every width change, and each figure fades in once when it scrolls into view. With motion off, everything shows at once.

| Function | What it does |
|---|---|
| `renderVisual` | Turns a section's `visual` data into a figure: the drawing, any Step through controls, then its caption. |
| `focusDiagramPart` / `getDiagramParts` | Let the lesson note point at one part (it lifts a little and its number turns to the accent) or give the whole view back, and list a diagram's parts in reading order. |
| `diagramKey` / `looseDiagramKey` | Turn a label into a part key, like "large-language-models", and a looser form so small differences still match. |
| `makeDiagramState` / `findDiagramState` | Create the record that remembers a figure's parts, layout and current step, and find it again from any element inside. |
| `clampDiagram` / `roundDiagram` / `wrapDiagram` | Keep a number between limits, round a coordinate to one decimal, and wrap a distance around a loop. |
| `finishDiagramSentence` / `diagramNumber` / `makeDiagramNumber` | End a note with a period, and write a part's place as two digits, like "01". |
| `appendPartText` / `addDiagramPart` / `linkToPart` / `findDiagramPart` | Write a part's label and note, record the part in reading order, tie extra drawn pieces to it, and find a part by its key or label. |
| `setRevealOrder` / `fadeOnReveal` | Give each part or SVG piece its place in the entrance, so they appear one after another. |
| `makeSvgPart` / `addDiagramLayer` / `clearDiagramLayer` | Make an SVG element, add the drawing layer behind the words (screen readers skip it), and resize and clear it for a redraw. |
| `boxIn` / `rectIn` | Find where an element sits inside the drawing, ignoring lift and scale effects (`rectIn` is the backup way). |
| `circlePath` / `linePath` / `roundedPolyline` / `arrowPath` / `polygonPoints` | Build SVG shape data: a circle, a straight line, a line with rounded corners, a small arrowhead, and polygon points. |
| `drawArrowLine` | Draws a thin line that ends in an arrowhead, tied to the part it points into. |
| `spreadDiagramPoints` / `tallestPart` | Spread points evenly between two positions, and find the tallest part. |
| `markActivePart` | Marks one part, and every piece drawn for it, as active. |
| `buildDiagramControls` / `stepDiagram` / `setDiagramStep` / `updateDiagramControls` / `describeDiagramStep` | The Previous part and Step through buttons under a cycle, flow or stack: move one step (starting over after the last), light that part, and say in the status line where the student is (only the student's own presses are announced). |
| `diagramMotionAllowed` | True unless the device asks for reduced motion or animations are off. |
| `watchDiagram` / `handleDiagramResize` / `handleDiagramVisible` / `layoutDiagram` | Draw a figure once it has a width, redraw it when its width changes, and notice when it scrolls into view. |
| `revealDiagram` / `showDiagramNow` | Play the one-time fade-and-rise entrance, or show the figure complete at once (when the note points into it). |
| `buildNestedDiagram` / `drawNestedDiagram` | Rings around one center, with a numbered note for each ring, drawn beside the notes on wide screens and above them on phones. |
| `nestedRadii` / `drawNestedRing` / `makeRingLabel` / `fitNestedLabels` | Work out each ring's size, draw each ring, write its name along the top of its band, and shrink names that don't fit. |
| `buildCycleDiagram` / `describeCycleReturn` | Stations on one loop track with a numbered card each, and what happens when the loop comes back around. |
| `buildTokenShelf` / `describeTokenStage` / `setTokenShelfStage` / `flyToken` | The token example inside the loop: the sentence so far, an open slot and the scored next tokens; each station shows reading, scoring, picking or adding, and the picked token slides into place. |
| `buildCycleCenter` / `showCycleCenter` | For a loop with no example, write the current station's name and note large in the middle. |
| `drawCycleDiagram` / `placeCycleWide` / `placeCycleCard` / `placeCycleNarrow` | Lay the loop out as a wide racetrack with cards above and below, or as a tall loop with cards beside it on phones. |
| `drawCycleTrack` / `drawCycleArrows` / `drawCycleStation` | Draw the track, small arrowheads that show its direction, and a node for each station. |
| `lightCycleSegment` / `lightCycleStep` / `showCycleStep` | Light the stretch of track into the current station, and change the middle of the loop for that step. |
| `buildFlowDiagram` / `drawFlowDiagram` | Numbered stages joined by arrows, in one row when every stage has room, otherwise in one column. |
| `drawFlowLink` / `drawFlowRetry` | Draw the arrow into each stage, and a dashed path back to an earlier stage for "if not, try again". |
| `buildColumnsDiagram` / `isPairedComparison` / `drawColumnsDiagram` | Side-by-side columns (stacked on phones); when the rows pair up, each row lines up across the columns. |
| `buildPairedColumns` / `comparisonTrack` / `buildComparisonRow` | Build the lined-up rows, with an arrow between the cells of a "change" row. |
| `appendComparisonText` / `findAddedPhrase` | Mark the words a "change" row adds, like "since I have 2 minutes". |
| `buildSheetColumns` | Builds columns that each keep their own list. |
| `lightComparisonCells` | Highlights the active column or row. |
| `buildGridDiagram` / `chooseGridLayout` | Pick a grid's shape from its data: the 4Ds map, two groups, a hub, a checklist, a request's anatomy, or one sheet of tiles. |
| `makeGridTile` / `toneName` | Make one tile with its label, note and optional mark, and turn a tone into its skill's name. |
| `buildGridMap` / `drawGridMap` / `mapLines` | The 4Ds map: Delegation leads into a loop between Description and Discernment, inside a Diligence frame. |
| `buildGridGroups` / `drawGridGroups` | Tiles in two groups, side by side, or one above the other on phones. |
| `buildGridHub` / `drawGridHub` / `drawHubSpoke` | Tiles around a center, each joined to it by a line with square turns. |
| `buildGridSheet` / `drawGridSheet` | Tiles on one sheet with fine rules, fewer per row when cells would get too narrow; a checklist's tiles get ticks. |
| `buildGridAnatomy` / `writeAnatomyRequest` / `numberAnatomyLabels` / `drawGridAnatomy` | A request's anatomy: the lesson's example with each part's words underlined and numbered in reading order, and the labels in two columns (one on phones). |
| `buildSpectrumDiagram` / `makeSpectrumEnd` / `makeSpectrumScale` / `drawSpectrumDiagram` | A key naming both ends, then one row per mark with its own short scale and a dot where the mark sits; on phones each label sits above its scale. |
| `buildStackDiagram` / `drawStackDiagram` / `drawStackPlate` / `drawStackConnector` / `drawStackFrame` | Exploded layers: blank, angled paper plates down the left, each tied by a thin line to its numbered label, with a bracket for the frame's name (like "Context window"). |

## tryit.js

| Function | What it does |
|---|---|
| `renderTryIt` / `makeSafeHooks` | Pick the right engine for a lesson's Try it, and make sure its "done" signal runs only once. |
| `buildEngineFrame` / `setFeedback` / `setAction` / `finishEngine` | The parts every engine shares: title, instructions, label, work area, feedback with a word first, one action button, and the closing summary. |
| `makeInDevelopmentNote` | Makes the honest "In development" note for anything not built yet (the lesson player uses it too). |
| `lockButtons` | Locks a group of buttons once they're used, so they can't be pressed again. |
| `renderPickReveal` | Pick an option, then see every option explained. |
| `buildOddsChart` | Draws a bar for each option's odds, like "jelly 82%". |
| `applyCreativity` / `describeCreativity` | Turn the odds flatter or sharper for a creativity setting, and say the setting in a few words ("Low: plays it safe", "Normal", "High: takes chances"). |
| `buildCreativityLab` | The last round's creativity lab: the sentence with a blank, the slider with its number, the odds bars, and "Let it pick a word", which runs a light down the words and drops the pick into the sentence. |
| `buildLabChart` | The lab's odds bars, made once and then updated in place, so the bars glide and the numbers count to their new odds. |
| `pickIndexByOdds` | Picks one word at random, using the odds as chances (a 45% word wins about 45 times in 100). |
| `buildLabSentence` | Splits the sentence at its blank (`___`) and puts a slot there for the picked word. |
| `renderCompare` | Two versions side by side; pick one, see why. |
| `renderTapSentence` | Tap the false or unsupported sentence. |
| `renderSort` / `buildPermissionCard` | Sort cards into bins; the privacy lesson shows them as app permission requests. |
| `renderBuild` | Build a prompt one part at a time; each part peels off one thing the AI had to guess. |

Inside the engines, small inner functions (`showRound`, `reveal`, `redraw`, `choose`, `showPassage`, `tap`, `showCard`, `buildSlot`, `updateBuild`, `finishEngineOnce`) run one round, one tap or one choice.

## quiz.js

Ember stays out of the quiz. The explanation appears right under the choices.

| Function | What it does |
|---|---|
| `shuffle` | Puts a copy of a list in random order. |
| `getModuleQuestions` / `findQuestion` / `findChoice` | Get one module's questions from the bank, and find one question or one choice by its id. |
| `drawQuiz` | Picks 10 questions (`QUIZ_LENGTH`) from the module's bank of 12: one from each lesson, then more from the rest, in random order. |
| `quizKey` / `createAttempt` / `normalizeAttempt` / `loadAttempt` / `saveAttempt` / `clearAttempt` | Keep an attempt through a refresh in this tab (an older saved shape is converted, a damaged one dropped), and clear it once it's finished. |
| `countChecked` / `firstUncheckedIndex` / `countRight` | Count the checked answers, find the first question not checked yet, and count the right answers. |
| `renderQuiz` / `showQuizScreen` / `showQuizStart` | The start screen ("10 questions, pass with 8" and how checking works), with focus moved to its heading. |
| `startAttempt` / `resumeAttempt` | Draw a fresh set and show the first question, or pick up the saved attempt where it was. |
| `buildQuestionScreen` / `showQuestion` / `fillQuestion` / `fillQuestionGroup` / `buildChoiceRow` | Build the question screen once, then refill it for each question: the question as a heading and one full-width answer tile per choice around a real radio button; a checked question comes back locked. |
| `quizMotionAllowed` / `playQuestionEntry` | With motion on, the new question slides in from the side you're moving toward, its answers following in turn. |
| `rememberPick` / `focusQuestionHeading` | Remember the picked answer before it's checked, and move focus to the question heading. |
| `updateQuizSteps` / `updateQuizActions` / `runPrimaryAction` | Mark the progress segments, one per question (right, missed, current or open) and the top line, and run the one main button: Check answer, Next question or Finish quiz, with Previous after question 1. |
| `checkAnswer` | Locks only this question's answer, saves it, and shows why once. |
| `trimExplanation` / `endSentence` / `buildQuizFeedback` | Build the explanation from the question's own words: why it's right, or a clue from the picked choice and then why the answer fits. |
| `showWaiting` / `showFeedback` / `announceQuiz` | Empty the explanation panel (or nudge to pick an answer first, never hinting at it), show the explanation, and say short messages to screen readers. |
| `goToNextQuestion` / `goToPreviousQuestion` | Move between questions; going back never replays anything. |
| `recordFirstQuizAttempt` | Saves a first score of zero, which `recordQuizScore` skips, so the try still shows as taken. |
| `finishQuiz` | Scores the 10 checked answers once, keeps the best score, and shows the result; a second press is ignored. |
| `describeQuizResult` / `buildQuizScore` / `markResultHeading` / `buildQuizScoreMarks` | The result in plain words (passed, passed again, not a pass this time, not passed yet), the score as one large number, a tick or cross on the heading, and one small right-or-missed mark per question. |
| `getQuizNextAction` / `findQuizLesson` / `makeNextQuietLink` | Find the real next step after a pass and the lesson a missed question comes from, and make a quiet Next link. |
| `showQuizResult` / `buildPlainResult` | Show the reward panel (or a plain card if `rewards.js` didn't load) with Review answers, Retry quiz and, after a miss, Review lessons. |
| `buildQuizRecap` / `buildRecapItem` / `buildRecapBody` / `buildRecapAnswer` / `jumpToRecap` | The recap under every result: one row per question that opens with a click, Enter or Space, showing your answer, the right one if you missed, a short reason, "Hint used", a link back to the lesson and the source. (It replaced the old hidden full review on 30 Nov 2026.) |

## activities.js (Training Lab)

| Function | What it does |
|---|---|
| `renderActivity` | Draws a module's activity, or the "being built" note when it has no activity data. |
| `tokenize` | Splits text into words, skipping short and common ones. |
| `trainSorter` | Counts how often each word appears in each category's training examples. |
| `classify` | Labels new text with the category whose words it matches most, or "Not sure" when nothing matches or two categories tie. |
| `categoryLabel` | Turns a category's id into its name, like "STEM". |
| `renderTrainingLab` | Draws Part A (train and test) and Part B (spot the unsupported claim, using the tap-sentence Try-it engine). |
| `buildPoolItem` | Builds one announcement the student can pick for training. |
| `togglePick` / `updatePickCounter` | Pick 8 announcements and show how they split by category; Train turns on only at 8. |
| `showTraining` / `showTestResults` | Show what the sorter learned, then test it on new announcements. |
| `resetPicks` | Clears the picks so the student can train the sorter again. |
| `checkLabDone` | When both parts are done, saves the activity once and shows the reward panel with the next step. |

## phoenix.js (Ember)

| Function | What it does |
|---|---|
| `countFeathers` | Counts the feathers (module badges) the student has earned. |
| `createEmber` | Makes one Ember; given a stage number, it's a fixed picture of that stage. |
| `mountEmbers` | Puts a live Ember in every spot marked `data-ember-spot`. No page has such a spot right now: Embers are made directly through `makeEmberImage`. |
| `makeEmbersInteractive` | Makes the Embers in the hero and guide spots follow the pointer and react when pressed; with no spots on the pages, it finds none today. |
| `getLiveEmbers` | Lists the Embers that react to progress, skipping the fixed stage pictures. |
| `setPhoenixState` | Picks Ember's pose: feedback cuts in, celebrations wait their turn, the same request twice in a second plays once. |
| `playPose` / `finishPose` / `showPose` | Play a pose, then go back to idle or the next celebration. |
| `updateEmbers` | Grows every Ember after new progress. |
| `emberSay` / `closeEmberBubble` / `setupEmberBubble` | Ember's speech bubble: at most one unasked tip per page (only with the Tips setting on), and Escape closes it. Only module.html has the bubble element (it holds the lesson note), so on other pages Ember's lines don't show. |
| `celebrateNewProgress` / `showEvolution` | Celebrate a new feather or growth stage exactly once; while the reward panel is showing, it shows them itself, so the separate growth window is skipped. |
| `startEmber` | Starts Ember on a page: draws the Embers, sets up the bubble, and says hello on the home page. |

## ember-art.js, fx.js and intro.js (Ember's art and the motion helpers)

### ember-art.js

| Function | What it does |
|---|---|
| `makeEmberPicture` / `makeEmberBox` | Make one transparent picture of a body part (with empty alt text, since Ember is decoration), and a box around parts so CSS can turn each one at its own joint. |
| `makeEmberHead` / `createEmberArt` | Build the head (a face, two eyes that move on their own, and five hidden mood faces) and the whole layered Ember: tail, wings, body and head. `createEmberSvg` is another name for `createEmberArt`, kept because `phoenix.js` calls it. |
| `emberMotionAllowed` | True unless the device asks for reduced motion or animations are off. |
| `setEmberLook` / `updateEmberLook` / `trackEmberPointer` | Turn each interactive Ember's eyes toward the pointer, at most once per frame. |
| `playEmberReaction` / `attachEmberInteractions` | Make one Ember a button: a click, Enter or Space plays the next reaction (happy, amazed, wave) and asks `emberSay` for a short line. |

### fx.js

| Function | What it does |
|---|---|
| `fxMotionAllowed` | The motion check many scripts use: true unless the device asks for reduced motion or animations are off. |
| `fxCountUp` | Counts a number up once, easing out like a soft landing; it waits until the element is on the page, and shows the final number at once with motion off. |

The drifting embers and spark bursts are gone: `startAmbientEmbers` and `emberBurst` no longer exist.

`intro.js` was removed on 30 Nov 2026: no page loaded it. The opening page (`index.html`) replaced it.

## info-pages.js and hub.js additions (hub.js was removed on 30 Nov 2026)

| Function | What it does |
|---|---|
| `copyText` | Copies an example prompt, or selects it and says how to copy if the browser blocks that. |
| `buildWorkflowCard` / `buildWorkflowExample` / `buildWorkflowDetails` / `buildWorkflowLink` | One Toolkit card: its name and when it helps, the example prompt with Copy, "Your job" and "Limits", and a link to the related lesson. |
| `filterWorkflows` / `startToolkitPage` | Show only one category of workflows, and fill the Toolkit page with its filters and cards. |
| `buildSourceList` / `getCitingModules` / `renderSourcesByModule` / `renderQuestionTotals` / `startReferencesPage` | An older version of the References page. references.html now loads `references-page.js` instead, so this half of the file never runs. |

`renderWarmup` (the home page's Myth or Fact cards) no longer exists.

## Safety rules in the code

- Text always goes in with `textContent` (inside `makeElement`), never `innerHTML`, so anything typed or stored shows as plain text.
- A saved "Continue" link is used only if it starts with `module.html?`, so a tampered record can't send students anywhere else.
- Nothing loads from other websites: no fonts, libraries or trackers.

## Flare Academy rebuild: the new files

Read `documentation/flare-plan.md` first: it lists who owns each file and the functions files call across owners.

| File | What it does |
|---|---|
| `js/app.js` | The shared frames (the home header, the course sidebar or tab bar with the stats, and no frame on lessons), the More menu, the footer, and `getResumeAddress`, which finds where a returning student picks up. |
| `js/home.js`, `css/home.css` | The landing page. See "home.js (the landing page, home.html)" below for its sections. |
| `js/backdrop.js` | Removed on 30 Nov 2026: no page loaded it. It held `startMoltenBackdrop(container, options)`: the two slow curves of bronze light behind the dark stage. The hero passes its own curves so the light bends around Ember. |
| `js/intro.js`, `css/intro.css` | Removed on 30 Nov 2026: no page loaded them. The launch page replaced the Begin opening. |
| `js/hub.js`, `css/hub.css` | Removed on 30 Nov 2026: no page loaded them. Your path (`path.js`) replaced the Learning Hub. |
| `js/lesson-player.js`, `js/guide.js`, `js/guide-cues.js`, `css/lesson.css`, `css/guide.css` | The full-screen lesson: a top bar (X to exit, progress line, Outline, streak and XP), one card at a time, a bottom bar with Back and one ink Check or Continue button, and a quiet note beside some cards (`guide.js` and `guide-cues.js` write the notes). Ember appears when the lesson is finished. |
| `js/diagrams.js`, `css/diagrams.css` | Seven diagram types that each draw their relationship (rings, loops with Step through, pipelines, comparisons, the 4D map and other grids, scales, exploded layers). `focusDiagramPart` lets the lesson note point at one part. |
| `js/quiz.js`, `css/quiz.css` | The quiz: pick, Check answer locks that one answer and shows why right under the choices; Finish quiz records the attempt. Pass with 8 of 10; the best score is kept. |
| `js/rewards.js`, `css/rewards.css` | `buildRewardPanel`: after a real completion it shows +XP, fills Ember's growth meter to the saved total, and shows a new stage or feather once. It never awards XP itself. See "rewards.js" below. |
| `progress.html`, `js/progress-page.js`, `css/journey.css` | The Progress page: Ember, four numbers, the next step, Ember's five stages, this week, the feathers and the key idea cards. |

### rewards.js (the reward moment)

It compares the saved record just before and just after a completion and shows only what truly changed, so a refresh, a second click or a repeat can never count twice.

| Function | What it does |
|---|---|
| `rewardMotionOff` | True when the device asks for reduced motion or animations are off. |
| `readRewardFacts` / `takeProgressSnapshot` | Read the XP, Ember's stage and the earned feathers from a record, and note them just before a completion is saved. |
| `isRewardMomentOpen` | True while a reward panel is about to show or is showing, so Ember's growth window and toasts stay out of the way. |
| `getRewardStageRange` / `getRewardPercent` | Find the XP range of Ember's current stage, and how full the meter is inside it (never full before Phoenix is earned). |
| `findNewFeathers` / `findStageChange` | Find the feathers and the growth the student hasn't seen celebrated yet. |
| `pickRewardPose` / `pickRewardLine` | Pick Ember's one reaction and short line: growing beats a feather, and a feather beats XP. |
| `makeFeatherIcon` | Draws one feather; earned feathers are filled, the rest are outlines. |
| `buildRewardGain` | Builds the "+50 XP" number (noting any first-try bonus), or "No new XP this time". |
| `buildRewardMeter` | Shows the total XP and a thin bar that fills from before to after, with Ember's stage and the XP to the next one. |
| `buildRewardGrowth` / `buildRewardFeathers` | Show Ember before and after when it grew, and each new feather with the module that earned it (and Phoenix Rising once every feather is earned). |
| `buildRewardActions` | Puts the real next step first, then any extra buttons. |
| `countRewardGain` / `announceReward` | Count the +XP up once, in step with the meter, and say what changed once to screen readers. |
| `formatRewardTime` / `buildRewardStat` / `buildRewardStats` | Two stat cells: the share right on the first try and the time spent for a lesson, or today's goal and the streak otherwise. |
| `makeLevelUpEmber` / `buildLevelUpStages` / `buildLevelUpScene` / `showLevelUp` / `openLevelUpWhenShown` | The level-up: once the panel is on the page, a full-screen window shows the old Ember fading into the new one, the five stages and Keep going, then gives focus back to the panel. |
| `buildRewardPanel` | Builds the panel after a real completion: it reads the record again, shows +XP only when it's above zero, records the growth and feathers as seen, and ends with the real next step. |

## Second rebuild: launch page, landing page, path, walkthrough

`documentation/look-and-motion.md` is the one spec for how every page looks and moves.

### app.js additions

Every page gets one of three frames (`getShell`). The landing page (home.html) gets a top nav with no XP. Lessons, quizzes and activities (module.html) get no frame, because the lesson takes over the screen. The course pages (learn, toolkit, progress, references, help) get a sidebar on computers, a tab bar on phones, and the stats at the top right. Every app.js function is in the "app.js" table near the top of this guide.

### home.js (the landing page, home.html)

Seven sections, top to bottom: the hero (a big live Ember and a playable slice of lesson 1.1 in a floating window), what happens when you press send (the layer stack), the four skills (the gather scene from `scroll-choreography.js`), "What's next?" (five ways in), the units of the path, and a last invitation. Everything comes from the course data, so the counts stay true. Only the hero Ember's blink repeats. With motion off, nothing moves and the layer stack doesn't follow scrolling.

| Function | What it does |
|---|---|
| `homeMotionAllowed` / `clampUnit` / `countWord` | Small helpers: the motion check, keep a number between 0 and 1, and write a small count as a word ("Seven"). |
| `fillCounts` / `setBeginLinks` | Write the real counts (units, lessons, the first lesson's minutes), and point the start buttons at the saved lesson or the path. |
| `getEmberStageNumber` / `mountHomeEmber` / `setEmberPose` / `renderHeroEmber` | Find Ember's stage from the student's XP, put an Ember into a holder, play one pose on it, and set up the hero Ember (its eyes follow the pointer, a press plays a reaction, and it waves once). |
| `countUp` | Counts a number up from 0 over a set time, or jumps to the end with motion off. |
| `getDemoLesson` / `makeDemoChoice` / `makeDemoGroup` / `moveDemoFocus` / `markDemoChoice` | The demo's data (lesson 1.1) and its choice buttons: build them, group them, move between them with the arrow keys, and mark the one picked. |
| `makeDemoView` / `makeDemoReveal` / `buildGuessView` / `makeDemoWord` / `buildTryView` / `buildXpView` / `getDemoView` | Build the demo's views: the guess, the next-word odds you pick from, the key idea that appears once you pick, and the XP reward. |
| `showDemoStage` / `updateDemoSteps` / `announceDemo` / `pickDemoGuess` / `pickDemoWord` / `resetDemo` / `renderDemo` | Move between the demo's four steps, fill the step tracker, tell screen readers what changed, handle each pick, start over, and draw the demo. |
| `getLayerScrollShare` / `renderSendLayers` | Draw the layer stack from `layers.js` and let scrolling pick the current layer, once per frame; scrolling back moves it back. |
| `renderSkillIcons` | Draws each skill card's icon. |
| `makeNextFeature` / `makeNextRow` / `renderNextCards` | Fill "What's next?" from `NEXT_CARDS`: a "Not sure where to start?" panel that lists the three setup questions and has a still Ember (the whole panel links to Your path, where setup suggests two units), then one list of four rows, each opening a unit's first lesson and saying which lesson that is and how long it takes. |
| `launchFindMyStart` / `getBloomPoint` / `resetFindMyStart` | "Find my start": Ember crouches and takes off, and the evening sky blooms out of the spot you pressed to fill the screen, then Your path opens on Ember's questions (`learn.html?start=questions`). Without animation it's a plain link; the Back button clears the sky. |
| `describeUnitLength` / `makeUnitLessons` / `makeUnitRow` / `renderUnitList` | List every unit as one row (number, title, one line, a small tag for each of its lessons, and its lesson count and minutes) that opens its first lesson. |
| `renderClosingEmber` / `setupSkyDepth` | Put a large Ember beside the last invitation, and move the hero's sky, horizon and Ember a little with the pointer (a spring with no bounce, only with a real pointer and never with reduced motion). |
| `startHomePage` | Sets up the home page, top to bottom. |

### path.js (Your path, learn.html)

Each unit is a heading, one sentence and a thin progress bar, then a plain list of its steps: lessons, key ideas, the activity, the quiz and the feather. Every step is a real link, so opening one plays the ripple. A side column shows today's goal, the streak and Ember's growth. When you come back from a lesson, the steps you just finished get their tick one by one. Testing, on localhost only: `learn.html?seed=new`, `?seed=start`, `?seed=demo` or `?seed=return`.

| Function | What it does |
|---|---|
| `pathMotionAllowed` / `pathWait` / `makePathIcon` / `pathAnnounce` | Small helpers: the motion check, wait a moment (no wait with motion off), make one icon, and say one line to screen readers. |
| `getUnitSteps` / `isPathStepDone` / `getDoneKeys` | List a unit's steps, check whether one is finished (key ideas open once the unit's lessons are), and list every finished step. |
| `findCurrentKey` / `getStepStatus` | Find the first unfinished step ("Up next"), and say how each row is drawn: done, current or ahead, and key ideas open or locked. |
| `fitStickySide` / `watchPathEvents` | Keep the side column in view under the header, even when it's taller than the window, and refit it when the window changes size. |
| `renderTourButton` / `renderLead` | Add the Take the tour button, and the "Up next" line with Go to it. |
| `renderUnits` / `buildUnit` / `buildUnitHead` / `buildRow` / `buildFeatherRow` / `buildFinale` | Draw every unit: its heading with a bar and an Overview button, one link per step (key ideas open a window instead), the feather row, and the end of the path. |
| `UNIT_LEVELS` / `buildUnitTags` / `getUnitPick` | Each unit banner's small tags: how much the unit asks of you (Starter, Core or Advanced; every unit stays open), and, from your setup answers, Ember's pick ("Ember suggests starting here", then "Ember's next pick") until you finish that unit. The pick reuses `getStartRecommendation` from walkthrough.js, so it always matches the tour's suggestion. |
| `getStatusWords` / `getStepMeta` / `buildMarkIcon` / `buildRowEnd` / `paintNode` / `paintAllNodes` | Draw each row in its status: a hidden word for screen readers, muted text (minutes, best quiz score, or why it's locked), a tick or a lock, and a Start pill on the current step. |
| `makePathDialog` / `openOverview` / `appendUnitSources` / `openKeyIdeas` / `openGoalPicker` | The path's windows: a unit's overview with its steps and APA sources, its key idea cards (readable once each lesson is done), and the daily goal picker. |
| `buildCardHead` / `buildFigure` / `buildTodayCard` / `buildQuestList` / `buildStreakCard` / `buildGrowthCard` / `renderRail` | The side column: today's XP toward the goal and the three daily goals, the streak with the last seven days, and Ember's growth with a link to the Progress page. |
| `readPathSnapshot` / `savePathSnapshot` / `playNewProgress` | Remember (for this tab) what the path showed last time, and tick newly finished steps one at a time before moving "Up next" on. |
| `scrollRowIntoView` / `isRowBelowFold` / `scrollUnitIntoView` / `focusStep` | Scroll a row or a unit into view, and give a step focus for "Go to it". |
| `startPathTour` | Starts the path walkthrough and remembers that it was seen. |
| `applyPathTestSeed` | The localhost-only test hook that fills in sample progress. |
| `preparePathData` / `startLearnPage` | Build the list of units and steps, then draw the page and play any new progress. |
| `maybeStartOnboarding` / `takeStartQuestionsRequest` | Opens setup for a brand-new student, or when "Find my start" sent you (`?start=questions`, taken off the address at once). A student who is already set up skips Ember's hello and starts at the first question. Then it starts the tour or goes to the next step. |

### walkthrough.js (the guided tour)

`startWalkthrough(tourId, { onFinish(completed) })` starts a tour from `WALKTHROUGH_TOURS` (`path` for learn.html, `lesson` for module.html). Everything but one part of the page dims a little, a soft light sits on that part, and a caption card beside it says "1 of 6" with Back, Next and Skip tour. Each stop names a CSS selector; a stop whose part isn't on the page is skipped. Nothing is saved here: the page that starts a tour remembers that it was seen. The file can also zoom the page toward each part (when a page passes `maxZoom` above 1), but neither page asks for that, so today the tour only scrolls and lights. Testing: add `?walkthrough=path&walkthroughStep=3` to a page's address.

| Function | What it does |
|---|---|
| `tourMotionAllowed` / `tourElement` / `tourButton` / `tourClamp` | Small helpers: the motion check, make an element or a button with text, and keep a number between limits. |
| `findTourTarget` | Finds a stop's part on the page, or nothing when it's missing or hidden. |
| `startWalkthrough` / `endWalkthrough` | Open the tour (shade, light and caption) and close it the way it came, giving focus back where it was. |
| `showTourStep` | Moves to one stop: fills the card, scrolls the part into view (or zooms, when zoom is on), lights it and places the card. |
| `fillTourCard` | Writes "2 of 6", the title, the words and the buttons, and says them to screen readers. |
| `measureTourScreen` / `getTourTopInset` / `scrollPartIntoView` | Measure the window and the card, find where the page's own header ends, and scroll until the part sits in the free space. |
| `spotFromTarget` / `getSpotRadius` / `placeTourSpot` | Work out the light's box and corner rounding from the part, and move the light there. |
| `tourBoxesOverlap` / `placeTourCard` | Put the caption card beside the lit part (right, left, below or above), or dock it away from the light when no side fits. |
| `isPinnedToScreen` / `readCamera` / `measureInRoot` / `planTourRegion` / `planCamera` / `applyCamera` / `hidePinnedInRoot` / `restorePinnedInRoot` | The zoom: measure the part as if the page weren't zoomed, plan how far to zoom and where to point, move the page there, and hide pinned pieces that zooming would knock out of place. Used only when a page passes `maxZoom` above 1. |
| `setTourInstant` | Turns the tour's movement off for a moment, at the start and while resizing. |
| `buildTourCard` / `buildTourOverlay` | Build the caption card ("1 of 6", Skip tour, title, words, Back and Next) and the layer that holds the light, the card and a screen-reader line. |
| `lockTourScroll` / `unlockTourScroll` / `setPageInert` | Stop the page scrolling under the tour without shifting it, and make the rest of the page unreachable by keyboard and screen readers while the tour is open. |
| `getTourFocusables` / `handleTourKeys` | Left and Right arrows move, Escape skips, and Tab stays inside the tour. |
| `handleTourResize` | Recomputes the positions, without animation, when the window changes size. |
| `makeTourEmber` / `writeSpokenLine` | Make the Ember in the caption card (pressable, like Ember everywhere else) and write his line word by word. |
| `getTourLine` / `showTourLine` / `cueTourEmber` / `listenForTourTaps` | Build Ember's line for a stop from its `say()` and the saved answers, show it in his bubble, turn him toward the lit part and play the stop's reaction once the card lands, and answer a press with a short line before his stop line comes back. |
| `sayGoalLine` / `sayReasonLine` / `sayExperienceLine` / `sayChestLine` / `sayGrowthLine` | Ember's lines on the path tour: the daily goal in lessons, the unit that fits why you came, a line for how much you've used AI, the lessons left before the first key idea cards open, and the XP to his next stage. |
| `isFirstPathTour` / `requireFirstPathTour` | Tell whether this student still has to take the path tour (no Skip), and start it on the next visit for a student who set up but never finished it. |
| `getStartRecommendation` / `makeStartChoice` / `showStartRecommendation` / `cheerStartPick` | After the first path tour, pick two units from the answers (one for experience, one for the reason), build each as a link to its first lesson, open Ember's Where to start card, and have him hop with sparks as it opens. |
| `startWalkthroughFromAddress` | Opens a tour from the page address, for testing. |

### layers.js (the layer stack)

`renderExplodedLayers(container, "send" or "fourd", options)` draws thin paper plates floating one above another (five for "send", four for "fourd"), each with a label beside it joined by one straight line. Only the top plate shows a picture (your prompt); the others show their number. The current layer lifts a few pixels and its number turns to the accent colour. The picture is hidden from screen readers; the ordered list of labels carries every word. It returns `{ select, setProgress, destroy }`.

| Function | What it does |
|---|---|
| `layerElement` / `layerClamp` / `layerNumber` / `layersMotionAllowed` | Small helpers: make an element with text, keep a number between 0 and 1, write a layer's number as "01", and the motion check. |
| `drawPromptArt` | Draws the top plate's picture: a small chip with "You" and a question. |
| `getLayerWords` | Reads a layer's title and line, using the course's own skill questions for the four skills. |
| `buildLayerPlate` / `buildLayerCard` | Build one plate, and its label as a real button with the line that joins it to its plate. |
| `updateLayerHighlight` / `setLayerHover` / `selectLayer` | Pick the current layer: the one pointed at comes first, then the focused one, then the pressed one, then the one scrolling reached. |
| `setLayerProgress` | In scrub mode, turns a scroll share from 0 to 1 into the layer it has reached (the home page calls it through `setProgress`). |
| `buildLayerHeading` | Builds the optional title and short introduction. |
| `renderExplodedLayers` | Draws a whole stack into a container and returns its controls. |

### The opening page (index.html, launch.js, launch.css)

The first page judges see: the flame mark, the name, one line, **Enter Flare Academy**, and the real unit and lesson counts. It loads `ripple-transition.js`, the course data (for its counts) and `launch.js`, with no header or footer.

| Function | What it does |
|---|---|
| `applySavedMotionSetting` | Turns the page's entrance off when the student switched Animations off in Settings, reading the saved record directly because `storage.js` isn't loaded here. |
| `fillLaunchCounts` | Writes the real unit and lesson counts and the team ID from the course files. |
| `markLaunchArrival` | Leaves a note for home.html so it fades in and Ember says hello (`greetAfterOpening` in `app.js` reads it). |
| `initLaunch` | Sets up the page: the counts, and the note when Enter is pressed. |

`js/launch-gl.js` (the old WebGL sparks scene, with functions like `buildPhoenixShape` and `createLaunchScene`) is still in the folder, but no page loads it, so none of its code runs. The old launch.js functions that drove it (the chapters, the camera flight, the poster and `leaveForHome`) were removed. `index.html?no3d` still opens the same page.

### icons.js (every icon on the site)

All icons come from the Pika Icons free pack (MIT; the license notice is at the top of the file), except `fire`, which is our own: a solid flame with a hollow core (one path with a hole, filled with `currentColor`) and a second path, `.fire-core`, that CSS fills with amber (`--fire-core`) only where the streak is lit, so it reads at 16 px. `ICONS` maps our names (`fire`, `star`, `flag`, `award`, `tick`, `cross`, `lesson`, `activity`, `quiz`, `path`, `toolkit`, `progress`, `more`, and more) to the pack's shapes. There are no emoji or text symbols as icons anywhere.

| Function | What it does |
|---|---|
| `makeIcon(name, className)` | Draws one icon as an inline SVG in the text colour, hidden from screen readers because the words beside it carry the meaning. |

CSS draws two marks itself, the tick and the cross, using the same Pika shapes as masks (`--icon-tick` and `--icon-cross` in `styles.css`).

### How the styles follow Hallmark's rules

`styles.css` starts with a Hallmark stamp and a one-line critique. Every colour on the site is a token in `:root`. Tokens that already had a role keep their names (`--action`, `--gold` and so on); every other exact colour is named by its hex value, with `-aNN` for NN% opacity. Spacing uses `--space-1` to `--space-7`, all multiples of 8 px. Focus rings are drawn with `outline`, never animated, so they appear instantly. Nothing animates width, height, top or left; moving things use `transform`. Anything hidden until a script runs is scoped under the `js` class that each page's first script adds, so pages still read with scripts off. Check with `node <hallmark>/scripts/sloplint.mjs home.html learn.html module.html progress.html index.html references.html toolkit.html help.html`: a clean run reports 0 FAIL.

## Minimal redesign (30 November 2026)

Drafted by Claude Code (AI). Students must check it and be able to explain it.

- **One light theme with one accent** (later replaced: see "Sky theme" below).
- **Ink primary buttons.** The one main button on a screen is an ink pill with white text (`.button-primary`); other buttons are paper with a thin ring (`.button-quiet`).
- **No ledges or gradients.** No hard shadows without blur, no inner gloss, and no gradients on buttons, cards or text. Only things that float (the header, menus, dialogs, toasts and the layer plates) get a soft shadow.
- **The rules** for colour, type, spacing, components and motion are in `documentation/look-and-motion.md`.
- **Two new motion files.** They are our own plain-JavaScript versions of two effects from the Componentry component library, "Ripple Transition" and "Scroll Choreography". We used none of the library's code (the originals need React); ours use only what the browser has.
  - `js/ripple-transition.js`: opening a unit, lesson, activity or quiz grows the next page out of the spot you pressed, as a widening circle with a thin ring of light at its edge. It uses the browser's View Transitions; browsers without them get the same ripple drawn over the old page.
  - `js/scroll-choreography.js`: elements marked `data-reveal-on-scroll` rise into place the first time they scroll into view, and the home page's four skills section pins while you scroll through it: the four cards drift, gather into one stack, and the last panel grows to fill the frame. A spring with no bounce follows the scroll. Both are off for reduced motion, and the gather scene is also off on small screens, where the cards are a plain grid.
- **`js/launch-gl.js` is no longer loaded** by any page. It stays in the folder until the team decides whether to delete it.
- **New `css/help.css`**: the Help page as a calm list of questions, each question on the left and its answer on the right (the question sits above its answer on phones).

### ripple-transition.js

| Function | What it does |
|---|---|
| `rippleMotionIsOn` | True unless the device asks for reduced motion or animations are off. |
| `rippleHasPageTransitions` | True when this browser animates between pages by itself (View Transitions); never for files opened straight from the folder. |
| `getRipplePoint` / `getRippleRadius` / `setRippleGeometry` | Work out the ripple's centre (the pointer, or the middle of the link after Enter) and the radius that reaches the farthest corner, and put both on `<html>` for the CSS. |
| `addRippleRing` | Adds the ring of light at the circle's edge, and removes it when the ripple ends. |
| `isRippleClick` | Checks that a click is a plain left click on a module link to another page of this site. |
| `startRipple` | On the old page: saves the press point for the next page (for this tab only), or, without View Transitions, plays the ripple here and then opens the link. |
| `takeRipplePoint` | Reads and forgets the saved press point (also when the Back button brings an old page back). |
| `revealWithRipple` | On the new page: turns the browser's page change into a ripple from the press point. |

### scroll-choreography.js

| Function | What it does |
|---|---|
| `choreoMotionIsOn` | True unless the device asks for reduced motion or animations are off. |
| `numberRevealGroups` / `watchReveals` | Number the elements inside each `data-reveal-group` so CSS can stagger them, and mark each reveal element as revealed the first time it's in view. |
| `makeSpring` / `stepSpring` | Make a spring with no bounce that chases a target, and move it one frame closer. |
| `getSceneProgress` / `phase` / `easeInOut` | Work out how far you've scrolled through the scene (0 to 1), how far through one phase of it, and a smooth easing so no card starts or stops suddenly. |
| `placeCornerCard` / `placeHeroCard` / `drawScene` | For one progress value, place each corner card (drift, gather into a stack, then fade) and grow the hero card to fill the frame. |
| `runGatherScene` | Runs one scene: scrolling wakes a frame loop (its inner `wake` and `frame` functions) that steps the spring and redraws until it settles. |
| `setupGatherScenes` / `setupScrollChoreography` | Start every gather scene unless the screen is small, and start both pieces once the page is ready, unless motion is off. |

## Changes on 30 November 2026 (improvement pass)

Drafted by Claude Code (AI). Each function has a one-line comment in the code too.

### storage.js: saves that repair themselves

- `isValidState(record)`: now only checks that the record is an object with our version number.
- `fillMissingFields(record)`: repairs a saved record one field at a time, so one broken field no longer wipes the whole record. Lists keep only their text items (`keepTextItems`), and score records keep only numbers of 0 or more (`keepCounts`).
- `keepDamagedCopy(text)`: before starting fresh after a record that isn't valid JSON, saves the damaged text once under `phoenixAI.v1.damaged`, so it can still be looked at. `resetProgress()` clears that copy too.
- The record's key (`phoenixAI.v1`) and version (1) didn't change, so every existing save still loads.
- Quiz scores now count out of 10 (the quiz grew from 5 questions to 10, with a pass at 8). A new field, `quizOutOf: 10`, says so. A record saved before that field existed scored quizzes out of 5, so `upgradeQuizScores` doubles each best score once, capped at 10, and `repairRecord` saves the result right away. A 4-of-5 pass becomes 8 of 10 and still counts; a 3 of 5 becomes 6 of 10 and still doesn't. Loading the record again never doubles it twice. `tools/check-site.cjs` tests all of this.

### progress.js: Phoenix means the whole course

- `isFinalStage(stage)`: true for Phoenix.
- `hasReachedStage(state, stage)`: Phoenix needs `hasFinalBadge(state)` (every unit finished). The other stages still use XP, bonus included. Before this change, bonus XP could make Ember a Phoenix with lessons unfinished.
- `getStageGoalText(stage)`: "240 XP", or "Whole course" for Phoenix. The ladders on the path, the progress page, the home page and the launch page use it.
- `getNextStageText(state)`: "40 XP to Fledgling", or "Finish every unit to become a Phoenix". Used by the sidebar card, the stats pill and the reward panel.
- `getStagePercent(state)`: never shows a full bar before Phoenix is earned.

### 404.html

GitHub Pages serves this page for any wrong address, even several folders deep. A small script finds the folder that really holds `home.html` (it asks for it with a `HEAD` request) and repoints the logo, icon and home link. Opened from the project folder, the relative links already work.

### tools/check-site.cjs: the self-check

Run `node tools/check-site.cjs` from the project folder. It needs only Node.js and changes no files. It checks:

- **The course data:** ids, answers, explanations and source ids.
- **Links:** every local link, picture and module address.
- **Banned code:** `innerHTML`, `eval`, and outside scripts or fonts.
- **Identity:** named schools or counties.
- **Saving and XP:** it runs `storage.js` and `progress.js` against damaged, blocked and full storage.

It also counts the work only students can do: DRAFT markers, unchecked sources, unreviewed questions and the team ID. A FAIL means something is broken; a WARN means a person still has work to do.

### onboarding.js (first-visit setup on Your path)

A five-step window shown once to a brand-new student (`shouldOnboard`: setup not done and no XP yet): hello from Ember, why you're here, how much you've used AI, a daily goal, and "your path is ready". Every choice comes from a fixed list, so nothing typed or personal is saved. There's no Skip, and Escape can't close it: every new student answers the three questions, then takes the path tour. `learn.html?onboard=3` opens step 3, on localhost only.

| Function | What it does |
|---|---|
| `onboardingMotionAllowed` / `makeOnboardingIcon` / `makeLevelBars` / `getGoalMinutes` | Small helpers: the motion check, one icon, 1 to 3 filled bars for the experience choices, and about how many minutes a day a goal means. |
| `shouldOnboard` / `getForcedOnboardingStep` | Decide who sees setup, and read the localhost-only test hook. |
| `writeOnboardingLine` / `getSpeakingEmber` / `setOnboardingLine` | Write a line into Ember's speech bubble (word by word), find the Ember who is speaking (the big one on the hello step, the one beside the bubble after that), and have him say a line with a reaction and sometimes sparks. |
| `answerOnboardingTap` / `lookAtChoice` / `getChoiceReply` | Answer a tap on Ember with a short line, then go back to his last one; turn his eyes to a card that gets keyboard focus; and build his reply to a pick, which says what it changes (the unit he'll suggest, or the minutes a goal takes). |
| `buildOnboardingDialog` / `buildOnboardingEmber` / `buildOnboardingStep` / `makeOnboardingHeading` | Build the window (Back, "1 of 5", the step, Ember beside his bubble, and the footer), one interactive Ember (the big hello one or the one beside the bubble), one step's content, and its heading, which takes focus. |
| `buildHelloStep` / `buildReasonStep` / `buildExperienceStep` / `buildGoalStep` / `buildReadyStep` | Build the five steps; the last one sums up the choices and the first lesson. |
| `buildChoiceGroup` / `pickChoice` / `markChoices` / `moveChoiceFocus` | Radio-style choice cards: picking one saves the answer and shows a reply, exactly one card is in the Tab order, and the arrow keys move and pick (Enter on a picked card continues). |
| `getStepField` / `updateOnboardingFoot` / `getStepLine` / `getStepReaction` | Say which answer a step needs before Continue works, redraw the footer button (Show me the units on the last step), give the line a step opens with (it says how the answer will be used), and the reaction Ember plays as a step opens (a wave on hello, a hop with sparks when the path is ready). |
| `showOnboardingStep` / `slideSteps` | Show one step and move focus to its heading; with motion on, the old step slides away and the new one slides in. |
| `getOnboardingFrames` / `fadeOnboardingBackdrop` | The window's rise-and-fade arrival (played backwards when it closes), and the dim behind it fading in or out. |
| `goNextOnboarding` / `goBackOnboarding` | Continue (only once the step has its answer) and Back. |
| `saveOnboardingAnswers` / `finishOnboarding` / `startOnboarding` | Save the choices with `updateProfile()` so setup never shows again, close the window and tell the path how it ended (tour or skip), and open setup at a chosen step. |

### references-page.js (the References page)

| Function | What it does |
|---|---|
| `findCitingModules` / `getCitedSources` | Find which modules' lessons or quiz questions cite each source, and list only the sources really cited, sorted by author. |
| `getSourceSite` / `getCitationText` | Get a source's website name, like "anthropic.com", and its full APA citation as plain text. |
| `renderFacts` / `renderStatus` | Write the facts as one sentence under the title (sources cited, quiz questions with a source, no live AI), and one plain line saying how many sources no teammate has checked yet; it reads the `checked` flags and never sets them. |
| `describeModules` / `buildSourceRow` / `buildCheckedMark` | Build one source row: the citation with its link, then a muted line with the website, the modules when it's shared, and "Checked" with a tick once a teammate has checked it. |
| `buildSourceActions` / `copyCitation` | The Copy citation button; if the clipboard is blocked, the button asks the student to select and copy the text instead. |
| `buildSourceGroup` / `renderSourceGroups` | Group the rows: sources used in more than one module first, then each module's own. |
| `readLessonFilter` / `renderLessonNote` | When a lesson's sources link opened the page (`?module=…&lesson=…`), find that lesson's sources, show only them, and say so in one line with a Show all sources button. |
| `findToolkitSources` | Lists the sources the Toolkit's tools are based on (each tool's `source` or `sources` in `TOOLKIT_TOOLS`), so they appear on References too, in their own "Used in the Toolkit" group when no lesson uses them. |
| `findSourceUses` / `joinWords` / `describeSourceUse` | Work out where each source is used from the course data (the lessons that list it and how many quiz questions rest on it) and write it under the citation, like "Used in lessons 1.2, 3.2 and 6.1, and 1 quiz question." Nothing is typed by hand, so it can't drift out of date. |
| `watchSectionInView` | Lights the "On this page" link for the section you're reading as you scroll. |
| `renderFilters` / `applySourceView` / `setupSearch` | The filter buttons (All, Shared, each module) and the search box, which show only matching rows and say how many are shown. |
| `renderQuestionOrigins` | Shows how the quiz questions were made as one bar split by origin, plus how many two teammates have reviewed. |
| `startReferences` | Fills the References page. |

## Sky theme (30 November 2026)

Drafted by Claude Code (AI) after Member C asked for one cohesive, premium theme across the whole site instead of white cards on white paper. Students must check it and be able to explain it. The full rules are in `look-and-motion.md`.

- **The sky.** `body` in `styles.css` paints one fixed sky behind every page: a golden-hour gradient with thin clouds made from fractal noise in an SVG (`--sky-image`), the sunset along the horizon (`--sky-warmth`) and a low sun glow (`--sky-sun`). (It was a daylight blue sky first; the team chose the warm golden hour the same day.) `html[data-stage]` (set by `applyStage` in `app.js`) makes both warmer as Ember grows. Sections no longer paint their own backgrounds.
- **Glass.** The glass tokens (`--glass-strong`, `--glass-blur`, `--shadow-glass`) became brighter and sky-tinted, so every component that already used them changed at once. The sidebar, top bars, path cards, unit banners, home panels, quiz start and lesson bottom bar use them. Help and References are one big glass sheet.
- **Unit colours.** `--unit-1-a/b` to `--unit-7-a/b`, with `--module-N` pointing at each (so the path and the feathers in `rewards.js` pick them up). `makeUnitIcon` in `app.js` draws the icons; home (skills, What's next, the units list), the path banners, and lessons (`lesson-player.js` sets `--unit` on the page) use them.
- **Text on the sky.** New token `--ink-on-sky` (a warm near-black) for secondary text straight on the sky; grey `--ink-muted` is only for text inside panels. A script checked every page for light text on the sky; none is left.
- **Removed:** the "Minimize Ember" setting in `app.js` (it never changed anything on screen). Its saved value stays in the record and is ignored.

## References and About Flare (30 November 2026)

**References page order.** The page now follows the order a judge checks it in, with an "On this page" list that stays put on wide screens and wraps above the sections on phones:
1. Submission documents: TSA's four required reference-page items, each with its real status (the source list and permissions are in place; the two PDF forms are "Not finished yet" until the team adds them), then the event rules we build to.
2. Learning sources: search, unit filters, Copy citation and the lesson filter work as before; each source now says where it's used.
3. Art, diagrams, animation and design credits.
4. Technology and development resources, separating the AI tool we used while building (Claude Code) from the site itself, which runs no AI.
5. Permissions and licenses.
6. AI help and review, including how the quiz questions were made.
7. Development evidence: the project log, kept apart from the TSA forms.

Every old link target still works (`#sources-title`, `#licenses-title`, `#ai-title`, `#documents-title`, `#questions-title`, `#assets-title`, `#permissions-title`, `#tech-title`).

### about-page.js (the About Flare page, about.html)

| Function | What it does |
|---|---|
| `describeCourse` | Counts the units, lessons, hands-on activities, quiz questions and cited sources from the course data, and writes them as one sentence. |
| `fillAboutFacts` | Puts that sentence under the title, and the typical lesson length (the average of every lesson's minutes) in "How you learn here". |
| `fillFourDs` | Puts each of the four Ds beside its unit's tile, with a link to that unit on Your path. |
| `fillStages` | Draws a small Ember above each of the five stage names, from Spark to Phoenix. |
| `fillWayIcons` | Puts a small icon beside each way of learning. |
| `startAboutPage` | Runs the four steps above once the course data has loaded. |

The page's words are a draft written with Claude Code (AI); the team rewrites them before submitting (the page carries a DRAFT comment). About Flare is in the More menu and the footer's Project links.

### The Toolkit (toolkit.html, js/info-pages.js, js/curriculum.js, css/toolkit.css)

Twelve workflows, three for each of the four Ds, with filter chips (All, Delegation, Description, Discernment, Diligence) and a live count; then five tools that run in the browser and save nothing. The workflow data is `WORKFLOWS` (each has `d`, `whenUseful`, `example`, `yourJob`, `limits` and a `lesson` link) and the tool data is `TOOLKIT_TOOLS`, both in `js/curriculum.js` and marked DRAFT for the team to rewrite.

| Function | What it does |
|---|---|
| `buildWorkflowFilters` / `filterWorkflows` / `describeFilter` | The All and four D chips with their counts; pressing one shows only that D's cards and says how many, like "3 workflows. Discernment asks: …". |
| `buildWorkflowCard` / `makeTitleRow` / `makeDTile` / `buildWorkflowExample` | One workflow card: the title beside its D's small tile, when it helps, the example prompt in a quiet box with Copy, Your job, Limits, and the lesson it comes from. |
| `copyText` / `copyRichText` / `makeCopyButton` | Copy to the clipboard (or select the text if the browser says no); citations keep their italics where the paste target allows. |
| `makeField` / `makeTextInput` / `makeTextArea` / `makeSelect` / `wrapSelect` / `makeOption` / `makeSwitchRow` / `makeChoiceGroup` / `makeToolForm` / `makeToolActions` / `fillExample` | The shared form pieces the tools are built from: labelled fields, choices, switches, a form that redraws its result after every change, and "Try an example" and "Start over". |
| `buildOutputBlock` / `makeToolNote` / `buildToolCard` / `buildToolSources` / `fillOrBlank` / `renderParts` / `partsToText` / `copyParts` / `finishSentence` / `joinList` / `setVerdict` | Show a tool's result (with a [bracketed blank] where something is missing), its "Based on" sources, and verdicts that use an icon and words, never colour alone. |
| `buildPromptBuilder` / `assemblePrompt` | Prompt builder (Description): who you are, your goal, context, the format and a check question, assembled live into a prompt you can copy. |
| `buildClaimCheck` / `judgeClaim` | Claim check (Discernment): find the original, read laterally, check the date, compare a second source; the verdict changes as you tick. |
| `buildPasteCheck` / `buildRemovalRow` | Before you paste (Diligence): switch on what your text contains and it lists what to take out first. |
| `buildUseStatement` / `writeUseStatement` | AI-use statement maker (Diligence): what AI helped with, the tool and what you did yourself, written as an honest note for your teacher. |
| `buildCiteTool` / `buildMlaCitation` / `buildMlaInText` / `buildApaCitation` / `buildApaInText` / `describeCiteNote` / `readDate` / `todayForDateBox` / `cleanPrompt` | Cite AI (Diligence): MLA or APA, building the reference entry and the in-text citation from the tool, version, date and prompt. |
| `buildToolJumps` / `startToolkitTools` / `startToolkitPage` | Jump links to each tool, and building the page when it opens. |

## Quiz upgrades (30 November 2026)

**Hints.** On each question a quiet "Hint: rule out one" button removes one wrong answer (never the right one or the one you picked). Using it never changes your score, but that question no longer counts toward the "right in a row" streak and is marked "Hint used" in the recap. Hints are saved in the quiz try, so a resumed quiz keeps them; the saved try is now version 3, and a try saved before hints existed loads with none.

**Challenge round.** Once a quiz is passed, you can try 3 harder questions for that unit (21 in all, `challenge: true`, `difficulty: "hard"`, still drafts). A first try that's right earns +5 XP, once per question ever; replays are labelled practice and earn nothing. Challenge questions never appear in the normal 10-question draw and don't change the quiz score.

**Storage.** One new field, `state.challenge`, like `{ "Q-FND-C1": true, "Q-FND-C2": false }` (true means right on the first try). It defaults to `{}`, and older saves without it load normally. `XP_PER_CHALLENGE = 5`. Challenge XP counts toward your XP and Ember's stages, like the first-try bonus, but `getMaxXP` is unchanged, so it never unlocks Phoenix by itself.

**Wrong answers.** 35 quiz questions had a wrong answer that gave itself away (absolute words, a joke option, a much longer or shorter choice); they were rewritten with the right answer unchanged and review still "draft".

| Function | What it does |
|---|---|
| `getModuleQuestions` / `getChallengeQuestions` | A unit's normal question bank (challenge questions left out), and its 3 challenge questions. |
| `createAttempt` / `normalizeAttempt` / `isQuizRecord` | A quiz try now remembers which answer each hint removed; older tries load with no hints. |
| `pickHintChoice` / `useHint` / `markRuledOut` / `updateQuizHint` / `focusFirstChoice` | Pick a wrong answer to rule out, grey it out and label it "Ruled out", tell screen readers, and swap the button for a "Hint used" note. |
| `countRightInARow` | Counts right answers in a row, stopping at a miss or a question where you used a hint. |
| `buildChallengeOffer` / `getChallengeButtonLabel` / `countChallengeTries` | The challenge card under a passed result, with how many you've tried and earned. |
| `startChallenge` / `saveChallengeTry` / `addChallengeNote` / `updateChallengeChip` | Run the 3 questions, save each first try, add the XP in the top bar at once, and say what each answer earned. |
| `finishChallenge` / `describeChallengeResult` / `showChallengeResult` / `copyAttemptForResult` | The round's result: XP gained and a recap. |
| `setResultGuide` | Gives Ember's margin bubble a line about the result (or clears it at the start), so it never keeps the last question's verdict. |
| `recordChallengeAnswer` / `keepFlags` (storage.js) | Save a challenge question's first try (adding 5 XP to today if right), and keep only true or false values when loading. |
| `getChallengeXP` (progress.js) | Adds up challenge XP; `getXP` includes it. |
| `renderXpWays` (progress-page.js) | The "How you earn XP" band now also shows +5 XP per challenge question. |

