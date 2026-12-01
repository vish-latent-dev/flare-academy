// lesson-player.js: runs module.html. It reads which module and step to show from
// the address (module.html?id=discernment&step=lesson-2) and plays that step full
// screen: a lesson one card at a time, the module's activity, or its quiz.
// The quiet note beside a card lives in js/guide.js.
// Owners: Member B (logic) and Member A (look).
//
// The screen has three parts that never move:
//   the top bar     an X to leave, a thin progress line that fills card by card, the outline, and your streak and XP
//   the card        one part of the lesson at a time, in one centred reading column
//   the bottom bar  one ink button: Check on a quick check, Continue, or Complete lesson
// A lesson's cards, in teaching order: the goal, your guess, each part (reading and its
// diagram), each part's quick check, the Try it, the key idea, takeaways, the exercise,
// reflection, and Finish. (Finish links to this lesson's sources on the References page; each unit's Overview lists them too.)

const CALLOUT_TITLES = { example: "For example", tip: "Tip", watch: "Watch out" };
const CALLOUT_ICONS = { example: "activity", tip: "bolt", watch: "flag" };
// The small icon on each card's role label, by the card's kind
const KICKER_ICONS = {
  "lesson-guess": "goal", "lesson-part": "lesson", "lesson-check": "bolt", "lesson-try": "play",
  "lesson-aha": "star", "lesson-takeaways": "tick", "lesson-exercise": "activity",
  "lesson-reflect": "flag", "lesson-next": "award"
};

let player = null;   // the lesson on screen: its module, step, memory, cards and which card is showing

/* ---------- Addresses and steps ---------- */

// Reads the module id and step from the address. A missing step means the first lesson.
function readRoute() {
  const params = new URLSearchParams(window.location.search);
  return { moduleId: params.get("id") || "", stepId: params.get("step") || "lesson-1" };
}

// Finds a module by its id, or null if there's no such module.
function findModule(moduleId) {
  return MODULES.find((module) => module.id === moduleId) || null;
}

// Lists a module's steps in order: its lessons, its activity if it has one, then its quiz.
function getStepIds(module) {
  const ids = module.lessons.map((lesson) => lesson.id);
  if (module.activity) ids.push("activity");
  ids.push("quiz");
  return ids;
}

// Describes one step: what kind it is, its title, subtitle and short name.
function describeStep(module, stepId) {
  const index = module.lessons.findIndex((lesson) => lesson.id === stepId);
  if (index >= 0) {
    const lesson = module.lessons[index];
    const number = module.number + "." + (index + 1);
    return { id: stepId, kind: "lesson", lesson, index, number, title: lesson.title, subtitle: lesson.topic, label: "Lesson " + number };
  }
  if (stepId === "activity" && module.activity) {
    return { id: stepId, kind: "activity", number: "", title: module.activity.title, subtitle: "Hands-on activity", label: "Activity" };
  }
  return { id: "quiz", kind: "quiz", number: "", title: "Unit " + module.number + " quiz", subtitle: (typeof QUIZ_LENGTH === "number" ? QUIZ_LENGTH : 10) + " questions on this module. Pass with " + (typeof PASSING_SCORE === "number" ? PASSING_SCORE : 8) + ".", label: "Quiz" };
}

// True if a step is finished, using the saved record.
function isStepDone(state, module, stepId) {
  if (stepId === "activity") return isActivityDone(state, module);
  if (stepId === "quiz") return hasPassedQuiz(state, module.id);
  return isLessonDone(state, module.id, stepId);
}

// Finds the step after this one: the next step in the module, the next module, or your path.
function getNextDestination(module, step) {
  const stepIds = getStepIds(module);
  const index = stepIds.indexOf(step.id);
  if (index < stepIds.length - 1) {
    const next = describeStep(module, stepIds[index + 1]);
    return { label: next.label, title: next.title, href: getStepAddress(module.id, next.id) };
  }
  const nextModule = MODULES.find((item) => item.number === module.number + 1);
  if (nextModule) {
    return { label: "Module " + nextModule.number, title: nextModule.title, href: getStepAddress(nextModule.id, getStepIds(nextModule)[0]) };
  }
  return { label: "your path", title: "You’ve reached the end of the course", href: "learn.html" };
}

// Builds a link to the step after this one (the quiz and the Training Lab use it too).
function buildNextLink(module, step, className) {
  const next = getNextDestination(module, step);
  const link = makeElement("a", className, next.href === "learn.html" ? "Back to your path" : "Next: " + next.label);
  link.href = next.href;
  return link;
}

// Builds Previous and Next under an activity: the step before, and the step after.
function buildStepButtons(module, step) {
  const row = makeElement("nav", "step-buttons");
  row.setAttribute("aria-label", "Previous and next step");
  const stepIds = getStepIds(module);
  const index = stepIds.indexOf(step.id);
  if (index > 0) {
    const previous = makeElement("a", "button button-quiet", "Previous: " + describeStep(module, stepIds[index - 1]).label);
    previous.href = getStepAddress(module.id, stepIds[index - 1]);
    row.append(previous);
  } else {
    row.append(makeElement("span"));
  }
  row.append(buildNextLink(module, step, "button button-primary"));
  return row;
}

// Builds the "Up next" card at the end of a lesson: where the next step goes and its title.
function buildNextCard(module, step) {
  const next = getNextDestination(module, step);
  const card = makeElement("a", "next-card");
  card.href = next.href;
  card.append(makeElement("span", "next-card-label", "Up next: " + next.label), makeElement("span", "next-card-title", next.title));
  return card;
}

/* ---------- The top bar: exit, progress, outline, streak and XP ---------- */

// Puts the unit's small app-style tile beside the title above the card (once per page).
function placeHeadingTile(module) {
  const heading = document.querySelector(".focus-heading");
  if (!heading || heading.querySelector(".unit-icon") || typeof makeUnitIcon !== "function") return;
  const tile = makeUnitIcon(module);
  tile.setAttribute("aria-hidden", "true");
  heading.prepend(tile);
}

// Builds a centred message card for a page that can't show a lesson: a mark in a soft
// circle, the words, and the buttons that lead somewhere useful.
function makeEmptyStateCard(icon, text, actions, tone) {
  const box = makeElement("div", "lesson-card lesson-empty");
  if (tone) box.dataset.tone = tone;
  const mark = makeElement("span", "lesson-empty-mark");
  mark.setAttribute("aria-hidden", "true");
  if (typeof makeIcon === "function") mark.append(makeIcon(icon, "lesson-empty-icon"));
  const row = makeElement("div", "actions");
  row.append(...actions);
  box.append(mark, makeElement("p", "lesson-text", text), row);
  return box;
}

// Fills the top bar and the title above the card for this step, with the unit's tile beside it.
function renderFocusTop(module, step) {
  document.getElementById("step-label").textContent = step.label + ", Unit " + module.number + ": " + module.title;
  document.getElementById("step-title").textContent = step.title;
  placeHeadingTile(module);
  document.getElementById("focus-exit").addEventListener("click", confirmExit);
  document.getElementById("focus-outline-button").addEventListener("click", openOutline);
  renderFocusStats();
}

// Shows the streak and total XP at the right of the top bar as two stat chips, each an icon
// and a number. When XP has gone up since the last time, the number counts up and the chip
// gives one small pop (css/lesson.css); with motion off it simply shows the new number.
function renderFocusStats() {
  const holder = document.getElementById("focus-stats");
  if (!holder) return;
  const state = loadState();
  const xp = getXP(state);
  const streak = typeof getStreak === "function" ? getStreak(state) : 0;
  const before = Number(holder.dataset.xp || xp);
  holder.dataset.xp = String(xp);
  const streakChip = makeStatChip("focus-chip focus-streak", "fire", String(streak), streak + "-day streak");
  streakChip.dataset.lit = String(streak > 0);
  const xpChip = makeStatChip("focus-chip focus-xp", "star", String(before), xp + " XP");
  xpChip.append(makeElement("span", "focus-chip-unit", "XP"));
  holder.replaceChildren(streakChip, xpChip);
  holder.setAttribute("aria-label", streak + "-day streak, " + xp + " XP");
  holder.setAttribute("role", "img");
  if (xp > before) countChipUp(xpChip, before, xp);
}

// Makes one stat chip: an icon (js/icons.js), then the number.
function makeStatChip(className, iconName, number, title) {
  const chip = makeElement("span", className);
  chip.title = title;
  if (typeof makeIcon === "function") chip.append(makeIcon(iconName, "focus-chip-icon"));
  chip.append(makeElement("span", "focus-chip-number", number));
  return chip;
}

// Counts a chip's number up from the old XP to the new, with one pop, unless motion is off.
function countChipUp(chip, from, to) {
  const number = chip.querySelector(".focus-chip-number");
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!number || reduced || document.documentElement.dataset.motion === "off") { if (number) number.textContent = String(to); return; }
  chip.dataset.pop = "true";
  const start = performance.now();
  // One frame of the count: eases out, so it slows as it reaches the new total.
  const tick = (now) => {
    const t = Math.min(1, (now - start) / 700);
    number.textContent = String(Math.round(from + (to - from) * (1 - Math.pow(1 - t, 3))));
    if (t < 1) requestAnimationFrame(tick);
    else delete chip.dataset.pop;
  };
  requestAnimationFrame(tick);
}

// Fills the top progress bar to a share of the step (done of total), moves the small flame
// that rides its leading edge, and writes the counter beside it ("Card 3 of 9" in a lesson,
// "3 of 10 answered" in a quiz; hidden when the step has only one part).
function setFocusProgress(done, total) {
  const bar = document.getElementById("focus-progress");
  const fill = document.getElementById("focus-progress-fill");
  if (!bar || !fill) return;
  const percent = total ? Math.round((done / total) * 100) : 0;
  fill.style.transform = "scaleX(" + (percent / 100) + ")";
  bar.setAttribute("aria-valuenow", String(percent));
  bar.setAttribute("aria-valuetext", done + " of " + total);
  if (bar.parentElement) bar.parentElement.style.setProperty("--progress", String(percent / 100));
  placeProgressRider();
  const count = document.getElementById("focus-count");
  if (!count) return;
  const inQuiz = document.body.dataset.step === "quiz";
  count.textContent = total > 1 ? (inQuiz ? done + " of " + total + " answered" : "Card " + done + " of " + total) : "";
}

// Puts the Pika flame on the progress bar's leading edge, once (js/icons.js draws it).
function placeProgressRider() {
  const rider = document.getElementById("focus-rider");
  if (!rider || rider.firstChild || typeof makeIcon !== "function") return;
  rider.append(makeIcon("fire", "focus-rider-icon"));
}

// Redraws the top bar's numbers after the student finishes something (used by the quiz and activities too).
function refreshStepNavigator() {
  renderFocusStats();
  if (player && player.cards) updateCardBar();
}

// True when leaving now would drop work that isn't saved yet: the lesson has started but isn't complete.
function hasUnfinishedWork() {
  if (!player || !player.lesson) return false;
  if (isLessonDone(loadState(), player.module.id, player.lesson.id)) return false;
  const memory = player.memory;
  return Boolean(memory.bet || memory.tryDone || Object.keys(memory.checks).length || player.index > 0);
}

// The X: leaves for your path, first asking if this lesson has started but isn't complete.
function confirmExit(event) {
  if (!hasUnfinishedWork() || typeof HTMLDialogElement !== "function") return;
  event.preventDefault();
  let dialog = document.getElementById("exit-dialog");
  if (!dialog) {
    dialog = makeElement("dialog", "focus-dialog");
    dialog.id = "exit-dialog";
    dialog.setAttribute("aria-labelledby", "exit-title");
    const title = makeElement("h2", "", "Leave this lesson?");
    title.id = "exit-title";
    const stay = makeButton("button button-primary", "Keep learning", () => dialog.close());
    const leave = makeElement("a", "button button-quiet", "Leave lesson");
    leave.href = "learn.html";
    const actions = makeElement("div", "dialog-actions");
    actions.append(stay, leave);
    dialog.append(title, makeElement("p", "", "Your place is kept in this tab, but the lesson isn’t complete yet, so it hasn’t earned XP."), actions);
    document.body.append(dialog);
  }
  dialog.showModal();
  dialog.querySelector(".button-primary").focus();
}

// The kind of each card, as the outline names it under the card's title
const OUTLINE_KINDS = {
  goal: "Start here", guess: "Your guess", part: "Reading", check: "Quick check", try: "Try it",
  aha: "Key idea", takeaways: "Takeaways", exercise: "On your own", reflect: "Reflect", finish: "Finish"
};
const OUTLINE_CLOSE_MS = 220;   // how long the panel takes to slide away (css/lesson.css)

// Opens the outline: a panel that slides in from the right with this lesson's cards (press
// one to jump there) and every step in the module. The X, Escape or a press outside closes it.
function openOutline() {
  let dialog = document.getElementById("outline-dialog");
  if (!dialog) {
    dialog = makeElement("dialog", "focus-dialog focus-outline");
    dialog.id = "outline-dialog";
    dialog.setAttribute("aria-labelledby", "outline-title");
    dialog.addEventListener("cancel", (event) => { event.preventDefault(); closeOutline(dialog); });
    dialog.addEventListener("click", (event) => { if (event.target === dialog) closeOutline(dialog); });
    document.body.append(dialog);
  }
  delete dialog.dataset.closing;
  dialog.replaceChildren(...buildOutlineParts(dialog));
  dialog.showModal();
  const current = dialog.querySelector(".outline-card[aria-current]");
  (current || dialog.querySelector(".outline-close")).focus();
  if (current) current.scrollIntoView({ block: "center" });
}

// Slides the outline away, then closes it (at once when motion is off), and calls back after.
function closeOutline(dialog, then) {
  if (!dialog.open || dialog.dataset.closing) return;
  const finish = () => { delete dialog.dataset.closing; dialog.close(); if (then) then(); };
  if (!cardMotionAllowed()) { finish(); return; }
  dialog.dataset.closing = "true";
  setTimeout(finish, OUTLINE_CLOSE_MS);
}


// Makes the small status mark at the start of an outline row: a tick, a number, or the current dot.
function makeOutlineMark(state, number) {
  const mark = makeElement("span", "outline-mark");
  mark.setAttribute("aria-hidden", "true");
  if (state === "done" && typeof makeIcon === "function") mark.append(makeIcon("tick", "outline-mark-icon"));
  else mark.textContent = String(number);
  return mark;
}

// The outline's top: what it is, the module's name, where you are, and the X.
function buildOutlineHead(dialog, module) {
  const head = makeElement("div", "outline-head");
  const words = makeElement("div", "outline-head-words");
  const title = makeElement("h2", "outline-title", module.title);
  title.id = "outline-title";
  words.append(makeElement("p", "outline-kicker", "Outline, Unit " + module.number), title);
  if (player && player.cards) words.append(makeElement("p", "outline-where", "Card " + (player.index + 1) + " of " + player.cards.length));
  const close = makeButton("outline-close", "", () => closeOutline(dialog));
  close.setAttribute("aria-label", "Close outline");
  if (typeof makeIcon === "function") close.append(makeIcon("close", "outline-close-icon"));
  head.append(words, close);
  return head;
}

// One card of this lesson in the outline: its mark, its title and its kind. Pressing it jumps there.
function buildOutlineCard(dialog, card, index) {
  const state = index < player.index ? "done" : index === player.index ? "current" : "ahead";
  const button = makeButton("outline-card", "", () => closeOutline(dialog, () => showCard(index, index < player.index ? -1 : 1)));
  button.dataset.state = state;
  if (state === "current") button.setAttribute("aria-current", "step");
  const words = makeElement("span", "outline-card-words");
  words.append(makeElement("span", "outline-card-title", card.label));
  const kind = OUTLINE_KINDS[card.kind];
  if (kind && kind !== card.label) words.append(makeElement("span", "outline-card-kind", kind));
  button.append(makeOutlineMark(state, index + 1), words);
  if (state === "current") button.append(makeElement("span", "outline-here", "You’re here"));
  const item = makeElement("li");
  item.append(button);
  return item;
}

// One step of the module in the outline: a link with its mark, kind and title.
function buildOutlineStep(module, stepId, number, state, currentId) {
  const info = describeStep(module, stepId);
  const link = makeElement("a", "outline-step");
  link.href = getStepAddress(module.id, stepId);
  const done = isStepDone(state, module, stepId);
  link.dataset.state = stepId === currentId ? "current" : done ? "done" : "ahead";
  if (stepId === currentId) link.setAttribute("aria-current", "page");
  const words = makeElement("span", "outline-card-words");
  words.append(makeElement("span", "outline-card-title", info.title), makeElement("span", "outline-card-kind", info.label));
  link.append(makeOutlineMark(done ? "done" : "ahead", number), words);
  const item = makeElement("li");
  item.append(link);
  return item;
}

// Builds the outline's contents: the head with the X, the lesson's cards, the module's steps, and the tour.
function buildOutlineParts(dialog) {
  const route = readRoute();
  const module = findModule(route.moduleId);
  const step = describeStep(module, route.stepId);
  const state = loadState();
  const parts = [buildOutlineHead(dialog, module)];
  const body = makeElement("div", "outline-body");

  if (player && player.cards) {
    const cards = makeElement("ol", "outline-cards");
    cards.setAttribute("aria-label", "Cards in this lesson");
    player.cards.forEach((card, index) => cards.append(buildOutlineCard(dialog, card, index)));
    body.append(makeElement("p", "outline-label", "This lesson"), cards);
  }

  const steps = makeElement("ol", "outline-steps");
  steps.setAttribute("aria-label", "Steps in this unit");
  getStepIds(module).forEach((stepId, index) => steps.append(buildOutlineStep(module, stepId, index + 1, state, step.id)));
  body.append(makeElement("p", "outline-label", "This unit"), steps);

  if (player && player.lesson && typeof startWalkthrough === "function") {
    body.append(makeButton("button button-quiet button-small outline-tour", "Take the tour", () => closeOutline(dialog, runLessonTour)));
  }
  parts.push(body);
  return parts;
}

/* ---------- The bottom bar: one big button ---------- */

// Sets the bottom bar: the button's words and action, whether it can be pressed,
// and the feedback line with its colour (neutral, right, wrong or locked).
function setBar(options) {
  const bar = document.getElementById("focus-bar");
  const primary = document.getElementById("focus-primary");
  const back = document.getElementById("focus-back");
  const feedback = document.getElementById("focus-feedback");
  bar.hidden = false;
  bar.dataset.tone = options.tone || "neutral";
  primary.textContent = options.label;
  primary.dataset.action = options.action;
  primary.disabled = Boolean(options.disabled);
  back.hidden = !options.back;
  const words = [];
  if (options.title) words.push(makeElement("strong", "focus-feedback-title", options.title));
  if (options.text) words.push(makeElement("span", "focus-feedback-text", options.text));
  feedback.replaceChildren(...words);
}

// Runs what the big button says: continue, check, try again, complete or go next.
function pressPrimary() {
  const primary = document.getElementById("focus-primary");
  if (!primary || primary.disabled || !player) return;
  const action = primary.dataset.action;
  const card = player.cards[player.index];
  if (action === "continue") showCard(player.index + 1, 1);
  else if (action === "check") gradeQuickCheck(card);
  else if (action === "retry") resetCheck(card);
  else if (action === "complete") completeLesson();
  else if (action === "next") window.location.href = getNextDestination(player.module, player.step).href;
}

// Enter presses the big button, unless the student is typing or pressing another control.
// On a quick check, Enter on the answer you picked checks it.
function handleFocusKeys(event) {
  if (event.key !== "Enter" || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
  if (document.querySelector("dialog[open]") || document.documentElement.dataset.tour === "open") return;
  const target = event.target;
  if (target.closest && target.closest("textarea, input, select, a, summary, .focus-bar")) return;
  const pickedChoice = target.closest && target.closest(".lesson-check .choice[aria-pressed='true']");
  if (target.closest && target.closest("button") && !pickedChoice) return;
  event.preventDefault();
  pressPrimary();
}

/* ---------- Placeholders and errors ---------- */

// Shows an honest note when a step's content isn't built yet.
function renderStepPlaceholder(area, module, step) {
  const notes = { lesson: "This lesson is being written.", activity: "This activity is being built.", quiz: "This quiz is being built." };
  const next = getNextDestination(module, step);
  const link = makeElement("a", "button button-primary", next.href === "learn.html" ? "Back to your path" : "Next: " + next.label);
  link.href = next.href;
  area.replaceChildren(makeInDevelopmentNote(notes[step.kind]), link);
}

// Shows a readable message if something goes wrong while the step is drawn, instead of
// leaving "Loading the lesson" on screen. The error still goes to the console for us.
function renderLessonError(error) {
  console.error(error);
  const title = document.getElementById("step-title");
  if (title) title.textContent = "This lesson didn’t load";
  const area = document.getElementById("step-area");
  if (!area) return;
  const reload = makeButton("button button-primary", "Try again", () => window.location.reload());
  const back = makeElement("a", "button button-quiet", "Back to your path");
  back.href = "learn.html";
  const box = makeEmptyStateCard("alert", "Something went wrong while drawing this page. Your saved progress is safe. Try again, or go back to your path.", [reload, back], "error");
  box.classList.add("lesson-error");
  area.replaceChildren(box);
  const bar = document.getElementById("focus-bar");
  if (bar) bar.hidden = true;
}

/* ---------- Lesson memory (this tab only) ---------- */

// True if a lesson has everything the card layout needs.
function hasLessonContent(lesson) {
  return Boolean(lesson && Array.isArray(lesson.sections) && lesson.sections.length && lesson.tryIt && lesson.bet);
}

// Counts the quick checks in a lesson.
function countChecks(lesson) {
  return lesson.sections.filter((section) => section.check).length;
}

// The session-storage key for one lesson's memory, so a refresh keeps your guess, answers and card.
function lessonMemoryKey() {
  return SESSION_PREFIX + "lesson." + player.module.id + "." + player.lesson.id;
}

// A fresh memory: no guess, Try it not done, no quick checks answered, on the first card.
function emptyLessonMemory() {
  return { bet: null, tryDone: false, tryResult: null, checks: {}, missed: {}, card: 0, startedAt: Date.now() };
}

// Loads this lesson's memory for the tab.
function loadLessonMemory() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(lessonMemoryKey()));
    return saved ? { ...emptyLessonMemory(), ...saved, checks: saved.checks || {}, missed: saved.missed || {} } : emptyLessonMemory();
  } catch (error) {
    return emptyLessonMemory();
  }
}

// Saves this lesson's memory for the tab.
function saveLessonMemory() {
  try {
    sessionStorage.setItem(lessonMemoryKey(), JSON.stringify(player.memory));
  } catch (error) {
    // Session storage is blocked; the lesson still works, it just won't survive a refresh.
  }
}

// True once the Try it is done in this tab, or the lesson was finished before.
function isTryDone() {
  return Boolean(player && player.lesson) && (player.memory.tryDone || isLessonDone(loadState(), player.module.id, player.lesson.id));
}

// Passes a reaction to the note beside the card (guide.js), or just sets Ember's pose if the guide isn't loaded.
// announce: say it in the live region. pose: false when something else (the reward screen) already set his pose.
function reactInLesson(kind, text, announce, pose) {
  if (typeof guideReact === "function") {
    guideReact(kind, text, { announce, pose });
    return;
  }
  const poses = { correct: "correct", retry: "retry", complete: "lessonComplete" };
  if (pose !== false && poses[kind] && typeof setPhoenixState === "function") setPhoenixState(poses[kind]);
}

// Writes Ember's reaction line: a short opener and the lesson's own explanation.
function makeLessonReaction(kind, why, nextStep) {
  if (typeof makeReactionLine === "function") return makeReactionLine(kind, why, nextStep);
  return why + (nextStep ? " " + nextStep : "");
}

/* ---------- The lesson: one card at a time ---------- */

// Builds every card of the lesson, shows the one the student was on, and starts the tour the first time.
function playLesson(area, module, step) {
  player = { area, module, step, lesson: step.lesson, memory: null, parts: {}, cards: [], index: 0, checks: {}, result: null };
  player.memory = loadLessonMemory();
  player.cards = buildLessonCards();
  area.replaceChildren(...player.cards.map((card) => card.element));
  document.addEventListener("keydown", handleFocusKeys);
  document.getElementById("focus-primary").addEventListener("click", pressPrimary);
  document.getElementById("focus-back").addEventListener("click", () => showCard(player.index - 1, -1));
  showCard(Math.min(player.memory.card || 0, player.cards.length - 1), 0);
  offerLessonTour();
}

// Makes one card: its key (like "part-2"), its kind, a short label for the outline, its element and its lesson data.
function makeCard(key, kind, label, element, data) {
  element.classList.add("lesson-card");
  element.dataset.card = kind;
  element.hidden = true;
  return { key, kind, label, element, data: data || {} };
}

// Lists the lesson's cards in teaching order. Each part's quick check is its own card.
function buildLessonCards() {
  const lesson = player.lesson;
  const cards = [
    makeCard("intro", "goal", "In this lesson", buildGoalsCard()),
    makeCard("guess", "guess", "Your guess", buildGuessCard())
  ];
  lesson.sections.forEach((part, index) => {
    cards.push(makeCard("part-" + (index + 1), "part", part.heading, buildTeachingSection(part, index, lesson.sections), { part, index }));
    if (part.check) {
      const name = "check-" + index;
      cards.push(makeCard(name, "check", "Quick check " + (index + 1), buildCheckCard(part.check, name, index), { check: part.check, name, part, index }));
    }
  });
  cards.push(
    makeCard("try-it", "try", "Try it", buildTrySection()),
    makeCard("aha", "aha", "Key idea", buildAhaSection()),
    makeCard("takeaways", "takeaways", "Key takeaways", buildTakeawaysSection()),
    makeCard("exercise", "exercise", "Exercise", buildExerciseSection()),
    makeCard("reflect", "reflect", "Reflect", buildReflectSection()),
    makeCard("whats-next", "finish", "Finish", buildFinishCard())
  );
  return cards;
}

// Shows one card: the card on screen leaves toward where you're going, then the new one
// arrives from that side. It fills the progress line, sets the button, and shows the card's note.
function showCard(index, direction) {
  const cards = player.cards;
  const target = Math.max(0, Math.min(index, cards.length - 1));
  const leaving = cards.find((card) => !card.element.hidden);
  if (player.leaving) {   // a second press while a card is leaving skips straight to the next card
    player.leaving.onfinish = null;
    player.leaving = null;
    revealCard(target, direction);
    return;
  }
  if (direction && leaving && leaving !== cards[target] && cardMotionAllowed() && leaving.element.animate) {
    player.leaving = playCardExit(leaving.element, direction);
    const fallback = setTimeout(() => { if (player.leaving) player.leaving.finish(); }, 300);   // if the page's clock is paused, move on anyway
    player.leaving.onfinish = () => { clearTimeout(fallback); player.leaving = null; revealCard(target, direction); };
    return;
  }
  revealCard(target, direction);
}

// True unless the device asks for reduced motion or the student turned animations off.
function cardMotionAllowed() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// The card on screen leaves toward where you're going: from wherever it is now, it fades,
// slides 16 px and softens, in 160 ms (leaving is quicker than arriving).
function playCardExit(element, direction) {
  return element.animate([
    { opacity: 0, transform: "translateX(" + (direction > 0 ? -16 : 16) + "px)", filter: "blur(3px)" }
  ], { duration: 160, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "forwards" });
}

// The new card arrives from the side you're moving toward: it fades in, slides 20 px and sharpens, in 320 ms.
function playCardEntrance(element, direction) {
  return element.animate([
    { opacity: 0, transform: "translateX(" + (direction > 0 ? 20 : -20) + "px)", filter: "blur(4px)" },
    { opacity: 1, transform: "none", filter: "blur(0)" }
  ], { duration: 320, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
}

// Shows one card: hides the rest, and lets it arrive unless motion is turned off.
function revealCard(target, direction) {
  const cards = player.cards;
  cards.forEach((card, cardIndex) => {
    card.element.hidden = cardIndex !== target;
    card.element.getAnimations().forEach((animation) => animation.cancel());   // clears a finished or half-done exit
  });
  const card = cards[target];
  if (direction && cardMotionAllowed() && card.element.animate) playCardEntrance(card.element, direction);
  player.index = target;
  player.memory.card = target;
  saveLessonMemory();
  setFocusProgress(target + 1, cards.length);
  updateCardBar();
  if (typeof showCardCue === "function") showCardCue(player, card);
  window.scrollTo({ top: 0, behavior: "auto" });
  if (direction) {
    const heading = card.element.querySelector(".lesson-section-title");
    if (heading) heading.focus({ preventScroll: true });
  }
}

// Sets the big button for the card on screen: what it says, whether it's ready, and any feedback.
function updateCardBar() {
  const card = player.cards[player.index];
  const back = player.index > 0;
  const isLast = player.index === player.cards.length - 1;
  if (card.kind === "guess" && !player.memory.bet) {
    setBar({ label: "Continue", action: "continue", disabled: true, back, text: "Pick a guess to continue. There’s no wrong answer yet." });
  } else if (card.kind === "check") {
    setCheckBar(card, back);
  } else if (card.kind === "try" && !isTryDone()) {
    setBar({ label: "Continue", action: "continue", disabled: true, back, tone: "locked", text: "Finish the Try it to continue." });
  } else if (isLast) {
    setFinishBar(back);
  } else {
    setBar({ label: "Continue", action: "continue", back });
  }
}

// The finish card's button: Complete lesson, or Next once the lesson is saved.
function setFinishBar(back) {
  const next = getNextDestination(player.module, player.step);
  if (isLessonDone(loadState(), player.module.id, player.lesson.id)) {
    setBar({ label: next.href === "learn.html" ? "Back to your path" : "Next: " + next.label, action: "next", back, tone: "right", title: "Lesson complete.", text: "Up next: " + next.title + "." });
    return;
  }
  const ready = isTryDone();
  setBar({
    label: "Complete lesson", action: "complete", disabled: !ready, back, tone: ready ? "neutral" : "locked",
    text: ready ? "Save it and earn " + XP_PER_LESSON + " XP." : "Finish the Try it first. Then you can complete the lesson."
  });
}

// Makes one card's section: its heading, its role label, and an id the outline and tour use.
function makeLessonSection(id, heading, className, kicker) {
  const section = makeElement("section", "lesson-section " + className);
  const title = makeElement("h2", "lesson-section-title", heading);
  title.id = id + "-title";
  title.tabIndex = -1;
  section.id = id;
  section.setAttribute("aria-labelledby", title.id);
  section.append(title);
  if (kicker) section.append(makeKicker(kicker, className));
  return section;
}

// Makes a card's role label ("Quick check, part 1") with a small icon for its kind. It comes
// after the heading (so screen readers start on the heading); css/lesson.css shows it above
// the heading as a small chip, so you can tell a check from a reading part at a glance.
function makeKicker(text, className) {
  const kicker = makeElement("p", "lesson-kicker");
  const tile = makeElement("span", "lesson-kicker-tile");   // a small glossy tile in the unit's colour
  tile.setAttribute("aria-hidden", "true");
  if (typeof makeIcon === "function") tile.append(makeIcon(KICKER_ICONS[className] || "lesson", "lesson-kicker-icon"));
  kicker.append(tile, makeElement("span", "", text));
  return kicker;
}

// Makes one chip, like "12 min". A tone gives it a competency's colour dot.
function makeChip(text, tone) {
  const chip = makeElement("li", "chip", text);
  if (tone) chip.dataset.tone = tone;
  return chip;
}

// Card 1, the goal: the lesson's facts as one quiet line under the heading, its topic, then what you'll be able to do.
function buildGoalsCard() {
  const lesson = player.lesson;
  const section = makeLessonSection("in-this-lesson", "In this lesson", "lesson-intro");
  const facts = makeElement("ul", "chips lesson-meta");
  facts.id = "step-chips";
  facts.setAttribute("aria-label", "About this lesson");
  facts.append(makeChip("Lesson " + (player.step.index + 1) + " of " + player.module.lessons.length));
  if (lesson.minutes) facts.append(makeChip(lesson.minutes + " min"));
  if (lesson.competency && COMPETENCIES[lesson.competency]) facts.append(makeChip(COMPETENCIES[lesson.competency].name, lesson.competency));
  if (isLessonDone(loadState(), player.module.id, lesson.id)) {
    const doneChip = makeChip("Completed", "done");
    if (typeof makeIcon === "function") doneChip.prepend(makeIcon("tick", "chip-icon"));
    facts.append(doneChip);
  }
  const goals = makeElement("ol", "objective-list");
  (lesson.objectives || []).forEach((objective) => goals.append(makeElement("li", "", objective)));
  section.append(facts);
  if (lesson.topic) section.append(makeElement("p", "lesson-topic", lesson.topic));
  section.append(makeElement("p", "lesson-lead", "By the end, you’ll be able to:"), goals);
  return section;
}

// Card 2, the guess: the student picks an answer now and sees how it compares after the Try it.
function buildGuessCard() {
  const bet = player.lesson.bet;
  const section = makeLessonSection("your-guess", bet.question, "lesson-guess", "Make a guess first");
  const choices = makeElement("div", "choice-list guess-choices");
  bet.choices.forEach((choice) => {
    const button = makeButton("choice", choice);
    button.setAttribute("aria-pressed", String(player.memory.bet === choice));
    button.addEventListener("click", () => {
      player.memory.bet = choice;
      saveLessonMemory();
      choices.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      fillAha();
      fillFinish();
      updateCardBar();
      reactInLesson("info", "Locked in: \"" + choice + ".\" The Try it will show you what really happens.", false);
    });
    choices.append(button);
  });
  // A lesson can say what its guess is for (bet.why); otherwise the note says how the guess is used.
  const note = bet.why ? bet.why + " There’s no wrong answer yet." : "There’s no wrong answer yet. You’ll see how your guess compares after the Try it.";
  section.append(choices, makeElement("p", "card-note", note));
  return section;
}

// A part card: reading, a framed diagram and an example. Its quick check is the next card.
function buildTeachingSection(part, index, all) {
  const total = all ? all.length : player.lesson.sections.length;
  const section = makeLessonSection("part-" + (index + 1), part.heading, "lesson-part", "Part " + (index + 1) + " of " + total);
  const reading = makeElement("div", "lesson-reading");
  (part.body || []).forEach((paragraph) => reading.append(makeElement("p", "lesson-text", paragraph)));
  section.append(reading);
  if (part.visual && typeof renderVisual === "function") {
    const figure = renderVisual(part.visual);
    if (figure) section.append(buildVisualFrame(figure));
  }
  if (part.callout) section.append(buildCallout(part.callout));
  return section;
}

// Frames a diagram so it reads as the worked picture for this part (the note beside the card points into this frame).
function buildVisualFrame(figure) {
  const frame = makeElement("div", "lesson-visual");
  frame.append(figure);
  return frame;
}

// A callout box: an example, a tip, or something to watch out for. The title says which.
function buildCallout(callout) {
  const kind = CALLOUT_TITLES[callout.kind] ? callout.kind : "tip";
  const box = makeElement("aside", "callout");
  box.dataset.kind = kind;
  const title = makeElement("p", "callout-title");
  if (typeof makeIcon === "function") title.append(makeIcon(CALLOUT_ICONS[kind], "callout-icon"));
  title.append(makeElement("span", "", CALLOUT_TITLES[kind]));
  box.append(title, makeElement("p", "callout-text", callout.text));
  return box;
}

/* ---------- Quick checks: pick, then Check ---------- */

// A quick check card: the question as its heading and one button per answer.
// Pressing an answer picks it; the big Check button below grades it.
function buildCheckCard(check, name, index) {
  const section = makeLessonSection(name, check.question, "lesson-check", "Quick check, part " + (index + 1));
  const choices = makeElement("div", "choice-list check-choices");
  choices.setAttribute("role", "group");
  choices.setAttribute("aria-labelledby", name + "-title");
  player.checks[name] = { picked: null, wrong: [], showing: null, buttons: [] };
  check.choices.forEach((choice, choiceIndex) => {
    const button = makeButton("choice", choice.text, () => pickCheckChoice(name, choiceIndex));
    const key = makeElement("span", "choice-key", String.fromCharCode(65 + choiceIndex));   // A, B, C on the tile
    key.setAttribute("aria-hidden", "true");
    button.prepend(key);
    button.setAttribute("aria-pressed", "false");
    player.checks[name].buttons.push(button);
    choices.append(button);
  });
  if (player.memory.checks[name]) markCheckAnswered(check, name);
  section.append(choices);
  return section;
}

// Shows a quick check already answered right: the right answer marked and every answer locked.
function markCheckAnswered(check, name) {
  const buttons = player.checks[name].buttons;
  buttons[check.answer].dataset.state = "right";
  buttons.forEach((button) => { button.disabled = true; button.setAttribute("aria-pressed", "false"); });
}

// Picks an answer (not graded yet). Picking again after a miss starts a fresh try.
function pickCheckChoice(name, choiceIndex) {
  const record = player.checks[name];
  if (player.memory.checks[name] || record.wrong.includes(choiceIndex)) return;
  record.picked = choiceIndex;
  record.showing = null;
  record.buttons.forEach((button, buttonIndex) => button.setAttribute("aria-pressed", String(buttonIndex === choiceIndex)));
  updateCardBar();
}

// Sets the bar for a quick check: Check (once something is picked), the result, or Continue.
function setCheckBar(card, back) {
  const name = card.data.name;
  const check = card.data.check;
  const record = player.checks[name];
  if (player.memory.checks[name]) {
    const firstTry = player.memory.checks[name] === "first";
    const bonus = firstTry && typeof XP_PER_FIRST_TRY === "number" ? " First try: +" + XP_PER_FIRST_TRY + " bonus XP when you complete the lesson." : "";
    setBar({ label: "Continue", action: "continue", back, tone: "right", title: "Correct.", text: check.choices[check.answer].why + bonus });
  } else if (record.showing === "wrong") {
    setBar({ label: "Try again", action: "retry", back, tone: "wrong", title: "Not quite.", text: check.choices[record.wrong[record.wrong.length - 1]].why });
  } else {
    setBar({ label: "Check", action: "check", back, disabled: record.picked === null, text: record.picked === null ? "Pick the answer that fits best." : "" });
  }
}

// Grades the picked answer. Right: locked, saved, and counted as first try unless it was missed before.
// Wrong: that answer is crossed out, the bar explains why, and the student can try again.
// (Named gradeQuickCheck because quiz.js already has a checkAnswer for its own questions.)
function gradeQuickCheck(card) {
  const name = card.data.name;
  const check = card.data.check;
  const record = player.checks[name];
  if (record.picked === null || player.memory.checks[name]) return;
  const picked = record.picked;
  const button = record.buttons[picked];
  const choice = check.choices[picked];
  if (picked !== check.answer) {
    record.wrong.push(picked);
    record.picked = null;
    record.showing = "wrong";
    player.memory.missed[name] = true;
    saveLessonMemory();
    button.dataset.state = "wrong";
    button.disabled = true;
    button.setAttribute("aria-pressed", "false");
    updateCardBar();
    reactInLesson("retry", makeLessonReaction("retry", choice.why, "Try another answer."), false);
    return;
  }
  player.memory.checks[name] = player.memory.missed[name] ? "retry" : "first";
  saveLessonMemory();
  markCheckAnswered(check, name);
  updateCardBar();
  reactInLesson("correct", makeLessonReaction("correct", choice.why), false);
  document.getElementById("focus-primary").focus({ preventScroll: true });
}

// Try again: clears the amber result so the student can pick another answer.
function resetCheck(card) {
  const record = player.checks[card.data.name];
  record.showing = null;
  updateCardBar();
  const open = record.buttons.find((button) => !button.disabled);
  if (open) open.focus({ preventScroll: true });
}

// Counts the quick checks answered right on the very first try.
function countFirstTry() {
  return Object.values(player.memory.checks).filter((value) => value === "first").length;
}

/* ---------- Try it, the key idea and the rest of the cards ---------- */

// Try it: the hands-on part, drawn by one of the five engines in tryit.js, on its own practice surface.
function buildTrySection() {
  const tryIt = player.lesson.tryIt;
  const section = makeLessonSection("try-it", "Try it: " + (tryIt.title || "hands-on"), "lesson-try", "Practice");
  const holder = makeElement("div", "try-holder");
  section.append(holder);
  if (player.memory.tryDone) {
    holder.append(makeElement("p", "card-note", "You’ve finished this Try it. The key idea is next."), makeButton("button button-quiet", "Do it again", () => startTryIt(holder)));
  } else {
    startTryIt(holder);
  }
  return section;
}

// Reads what a Try-it engine just wrote in its feedback line (it writes it right after telling us the answer).
function readTryFeedback(holder) {
  const feedback = holder.querySelector(".tryit-feedback");
  const text = feedback ? feedback.textContent.trim() : "";
  const sentences = text.match(/[^.!?]+[.!?]+["”’)]?/g) || [text];
  return sentences.slice(0, 3).map((sentence) => sentence.trim()).join(" ");
}

// Runs the Try it in its holder and unlocks Continue when it's done.
function startTryIt(holder) {
  renderTryIt(holder, player.lesson.tryIt, {
    onAnswer(isCorrect) {
      if (typeof setPhoenixState === "function") setPhoenixState(isCorrect ? "correct" : "retry");
      setTimeout(() => {
        const said = readTryFeedback(holder);
        if (said) reactInLesson(isCorrect ? "correct" : "retry", said, false);
      }, 0);
    },
    onComplete(result) {
      const firstTime = !player.memory.tryDone;
      player.memory.tryDone = true;
      player.memory.tryResult = result;
      saveLessonMemory();
      fillAha();
      fillFinish();
      updateCardBar();
      if (firstTime && player.lesson.ember) reactInLesson("correct", player.lesson.ember.aha, true);
    }
  });
}

// The key idea card. It stays locked until the Try it is done.
function buildAhaSection() {
  const section = makeLessonSection("aha", "Key idea", "lesson-aha", "What really happened");
  player.parts.aha = makeElement("div", "aha-body");
  section.append(player.parts.aha);
  fillAha();
  return section;
}

// Fills the key idea: your guess next to what really happens, the broken belief crossed out, and the key idea line.
function fillAha() {
  const body = player.parts.aha;
  if (!body) return;
  const lesson = player.lesson;
  if (!isTryDone()) {
    body.replaceChildren(makeElement("p", "aha-locked", "Finish the Try it to see what really happens, and how it compares with your guess."));
    return;
  }
  const compare = makeElement("div", "aha-compare");
  const guessBox = makeElement("div", "aha-box");
  guessBox.append(makeElement("p", "aha-box-label", "You guessed"), makeElement("p", "", player.memory.bet || "You didn’t make a guess."));
  const resultBox = makeElement("div", "aha-box");
  resultBox.dataset.kind = "result";
  resultBox.append(makeElement("p", "aha-box-label", "What really happens"), makeElement("p", "", lesson.bet.result));
  compare.append(guessBox, resultBox);
  const belief = makeElement("p", "aha-belief");
  belief.append(makeElement("span", "aha-belief-label", "The idea this lesson breaks: "), makeElement("s", "", lesson.belief));
  body.replaceChildren(compare, belief, makeElement("p", "aha-line", lesson.aha));
}

// Key takeaways: the few things worth remembering.
function buildTakeawaysSection() {
  const section = makeLessonSection("takeaways", "Key takeaways", "lesson-takeaways", "Remember");
  const list = makeElement("ul", "takeaway-list");
  (player.lesson.takeaways || []).forEach((takeaway) => list.append(makeElement("li", "", takeaway)));
  section.append(list);
  return section;
}

// The exercise: something to do with a real AI tool, with a prompt to copy.
function buildExerciseSection() {
  const exercise = player.lesson.exercise || { title: "Practice", steps: [] };
  const section = makeLessonSection("exercise", "Exercise: " + exercise.title, "lesson-exercise", "On your own" + (exercise.time ? ", " + exercise.time : ""));
  if (exercise.intro) section.append(makeElement("p", "lesson-text", exercise.intro));
  const steps = makeElement("ol", "exercise-steps");
  (exercise.steps || []).forEach((step) => steps.append(makeElement("li", "", step)));
  section.append(steps);
  if (exercise.prompt) section.append(buildPromptBox(exercise.prompt));
  return section;
}

// A prompt the student can copy with one button. If copying is blocked, the text is selected instead.
function buildPromptBox(text) {
  const box = makeElement("div", "prompt-box");
  const top = makeElement("div", "prompt-top");
  const words = makeElement("p", "prompt-text", text);
  const status = makeElement("p", "prompt-status");
  status.setAttribute("aria-live", "polite");
  const selectInstead = () => {
    window.getSelection().selectAllChildren(words);
    status.textContent = "The prompt is selected. Press Ctrl+C or Command+C to copy it.";
  };
  const copy = makeButton("button button-quiet button-small prompt-copy", "Copy prompt", () => {
    if (!navigator.clipboard || !navigator.clipboard.writeText) { selectInstead(); return; }
    navigator.clipboard.writeText(text)
      .then(() => { status.textContent = "Copied. Paste it into an AI tool your school allows."; })
      .catch(selectInstead);
  });
  top.append(makeElement("p", "prompt-label", "Prompt to copy"), copy);
  box.append(top, words, status);
  return box;
}

// Reflection: questions to think over or talk through. Nothing is typed, saved or sent.
function buildReflectSection() {
  const section = makeLessonSection("reflect", "Reflect", "lesson-reflect", "Think it over");
  const list = makeElement("ol", "reflect-list");
  (player.lesson.reflection || []).forEach((question) => list.append(makeElement("li", "", question)));
  section.append(makeElement("p", "lesson-text", "Think these over, talk them through with a partner, or answer them in your notebook."), list);
  return section;
}

// The last card: what you did in this lesson and what's next.
function buildFinishCard() {
  const section = makeLessonSection("whats-next", "Finish the lesson", "lesson-next", "Finish");
  player.parts.finish = makeElement("div", "finish-box");
  section.append(player.parts.finish);
  fillFinish();
  return section;
}

// Fills the finish card: a summary of this lesson so far, then the step after it.
function fillFinish() {
  const box = player.parts.finish;
  if (!box) return;
  const done = isLessonDone(loadState(), player.module.id, player.lesson.id);
  box.dataset.state = done ? "done" : "open";
  const summary = makeElement("ul", "finish-summary");
  const tryDone = isTryDone();
  [
    { done: true, text: "Your guess: " + (player.memory.bet || "none") },
    { done: countFirstTry() > 0, text: "Quick checks right first try: " + countFirstTry() + " of " + countChecks(player.lesson) },
    { done: tryDone, text: tryDone ? "Try it: done" : "Try it: not yet" },
    { done, text: done ? "Lesson complete" : "Complete lesson: +" + XP_PER_LESSON + " XP" + (typeof XP_PER_FIRST_TRY === "number" ? ", plus " + XP_PER_FIRST_TRY + " for each first-try check" : "") }
  ].forEach((row) => {
    const item = makeElement("li", row.done ? "status-done" : "status-todo");
    const icon = makeElement("span", "status-icon");
    icon.setAttribute("aria-hidden", "true");
    if (row.done && typeof makeIcon === "function") icon.append(makeIcon("tick"));
    item.append(icon, makeElement("span", "", row.text));
    summary.append(item);
  });
  const parts = [summary, buildNextCard(player.module, player.step)];
  const sources = buildSourcesLink();
  if (sources) parts.push(sources);
  box.replaceChildren(...parts);
}

// One quiet line under the next step: a link to the References page, showing only the
// sources this lesson cites (references.html reads ?module= and &lesson=).
function buildSourcesLink() {
  const count = (player.lesson.sources || []).length;
  if (!count) return null;
  const line = makeElement("p", "finish-sources");
  const link = makeElement("a", "", count === 1 ? "The source for this lesson" : "Sources for this lesson (" + count + ")");
  link.href = "references.html?module=" + encodeURIComponent(player.module.id) + "&lesson=" + encodeURIComponent(player.lesson.id) + "#sources-title";
  line.append(link);
  return line;
}

/* ---------- Finishing: save, bonus, and the full-screen reward ---------- */

// The numbers the reward screen shows: first-try checks, how many there are, and time spent.
function getLessonStats() {
  const seconds = Math.max(0, Math.round((Date.now() - (player.memory.startedAt || Date.now())) / 1000));
  return { correctFirstTry: countFirstTry(), totalChecks: countChecks(player.lesson), seconds };
}

// Sums up the Try it in one line, like "Try it, right on the first try: 3 of 4." The reward
// panel's stat cell already shows the quick checks, so they aren't repeated here.
function describeLessonResults() {
  const tryResult = player.memory.tryResult;
  return tryResult && tryResult.total ? "Try it, right on the first try: " + tryResult.firstTry + " of " + tryResult.total + "." : "";
}

// Records the finished lesson and its first-try bonus (XP only the first time), then shows the reward full screen.
function completeLesson() {
  if (!isTryDone() || player.result) return;
  const hasPanel = typeof takeProgressSnapshot === "function" && typeof buildRewardPanel === "function";
  const before = hasPanel ? takeProgressSnapshot() : null;   // taken just before saving, so the screen can show what changed
  const xpBefore = getXP(loadState());
  const isNew = recordLessonComplete(player.module.id, player.lesson.id);
  // The first-try bonus is saved only on a first completion; it returns the XP it added.
  const bonusXP = isNew && typeof recordLessonBonus === "function" ? Number(recordLessonBonus(player.module.id, player.lesson.id, countFirstTry())) || 0 : 0;
  const gained = getXP(loadState()) - xpBefore;
  player.result = { isNew, before, gained, bonusXP };

  const next = getNextDestination(player.module, player.step);
  const nextAction = { label: next.href === "learn.html" ? "Back to your path" : "Next: " + next.title, href: next.href };
  let panel = null;
  if (hasPanel) {
    panel = buildRewardPanel(before, {
      heading: "Lesson complete",
      detail: describeLessonResults(),
      next: nextAction,
      headingLevel: 2,
      extra: buildAhaCard(),
      stats: getLessonStats(),
      bonusXP
    });
  }
  if (!panel) {
    if (gained > 0) showToast("+" + gained + " XP");
    panel = buildLessonResults(nextAction);
  }
  showRewardLayer(panel);
  if (typeof celebrateNewProgress === "function") celebrateNewProgress();
  fillFinish();
  renderFocusStats();
  updateCardBar();
  const earned = gained > 0 ? "That’s +" + gained + " XP. " : "";
  const where = next.href === "learn.html" ? "That’s the whole course!" : "Up next: " + next.title + ".";
  reactInLesson("complete", "Lesson complete! " + earned + where, !hasPanel, !hasPanel);
}

// Shows the reward on its own full screen layer, above the lesson, and moves focus to its heading.
function showRewardLayer(panel) {
  let layer = document.getElementById("focus-reward");
  if (!layer) {
    layer = makeElement("div", "focus-reward");
    layer.id = "focus-reward";
    layer.setAttribute("role", "dialog");
    layer.setAttribute("aria-modal", "true");
    layer.setAttribute("aria-label", "Lesson complete");
    document.body.append(layer);
  }
  const inner = makeElement("div", "focus-reward-inner");
  const review = makeButton("button button-quiet", "Review this lesson", closeRewardLayer);
  inner.append(panel, review);
  layer.replaceChildren(inner);
  layer.hidden = false;
  document.documentElement.dataset.reward = "open";
  if (typeof endWalkthrough === "function") endWalkthrough(false, true);   // no tour on top of the reward
  const heading = layer.querySelector("h2, h3, [tabindex='-1']");
  if (heading) {
    if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

// Closes the reward layer and goes back to the finish card, which now says Next.
function closeRewardLayer() {
  const layer = document.getElementById("focus-reward");
  if (layer) layer.hidden = true;
  delete document.documentElement.dataset.reward;
  document.getElementById("focus-primary").focus({ preventScroll: true });
}

// Builds one figure for the results, like "Quick checks right first try: 2 of 3".
function buildResultFigure(label, value) {
  const figure = makeElement("div", "figure");
  figure.append(makeElement("dt", "", label), makeElement("dd", "", value));
  return figure;
}

// The new key idea card for this lesson.
function buildAhaCard() {
  const card = makeElement("div", "aha-card");
  card.dataset.earned = "true";
  card.append(makeElement("p", "aha-number", "New key idea card: " + player.step.label), makeElement("p", "aha-line", player.lesson.aha));
  return card;
}

// The results when the reward screen isn't available: XP, first-try answers, the key idea card and Next.
function buildLessonResults(nextAction) {
  const stats = getLessonStats();
  const results = makeElement("div", "lesson-results");
  const heading = makeElement("h2", "lesson-results-title", "Lesson complete");
  heading.tabIndex = -1;
  const figures = makeElement("dl", "figures");
  figures.append(
    buildResultFigure("XP", player.result.gained > 0 ? "+" + player.result.gained : "Already counted"),
    buildResultFigure("Quick checks right first try", stats.correctFirstTry + " of " + stats.totalChecks)
  );
  const next = makeElement("a", "button button-primary button-large", nextAction.label);
  next.href = nextAction.href;
  results.append(heading, figures, buildAhaCard(), next);
  return results;
}

/* ---------- The lesson tour ---------- */

// The very first time a student opens a lesson, the tour starts by itself once the card has settled.
// It can be started again from the outline.
function offerLessonTour() {
  if (typeof startWalkthrough !== "function") return;
  const profile = loadState().profile;
  const asked = /[?&]walkthrough=/.test(location.search);
  if (profile && !profile.lessonTourSeen && !asked) setTimeout(runLessonTour, 900);
}

// Starts the lesson tour and remembers that it was seen, finished or skipped.
// It never opens over the reward screen.
function runLessonTour() {
  if (document.documentElement.dataset.reward === "open") return;
  startWalkthrough("lesson", {
    onFinish() { if (typeof updateProfile === "function") updateProfile({ lessonTourSeen: true }); }
  });
}

/* ---------- Page start ---------- */

// Shows a friendly message when the address names a module or step that doesn't exist.
function renderNotFound() {
  document.title = "Not found | " + SITE_CONFIG.siteName;
  document.getElementById("step-label").textContent = "";
  document.getElementById("step-title").textContent = "We couldn’t find that lesson";
  const pathLink = makeElement("a", "button button-primary", "Go to your path");
  pathLink.href = "learn.html";
  const homeLink = makeElement("a", "button button-quiet", "Go to the home page");
  homeLink.href = "home.html";
  const box = makeEmptyStateCard("search", "The link may be mistyped or out of date. Every lesson is on your path.", [pathLink, homeLink]);
  document.getElementById("step-area").replaceChildren(box);
  const ember = document.getElementById("focus-ember");
  if (ember) ember.hidden = true;
}

// Starts the module page: check the address, then draw the frame and play the step.
function startModulePage() {
  const route = readRoute();
  const module = findModule(route.moduleId);
  if (!module || !getStepIds(module).includes(route.stepId)) {
    renderNotFound();
    return;
  }
  const step = describeStep(module, route.stepId);
  const area = document.getElementById("step-area");
  document.title = step.label + ": " + step.title + " | " + SITE_CONFIG.siteName;
  document.body.dataset.step = step.kind;
  document.body.style.setProperty("--unit", "var(--module-" + module.number + ")");   // the unit's own colour (css/styles.css)
  renderFocusTop(module, step);
  recordLastLocation(getStepAddress(module.id, step.id));

  if (step.kind === "lesson" && hasLessonContent(step.lesson)) {
    playLesson(area, module, step);
    return;
  }
  setFocusProgress(0, 1);
  if (step.kind === "activity" && typeof renderActivity === "function" && module.activity.pool) renderActivity(area, module, step);
  else if (step.kind === "quiz" && typeof renderQuiz === "function" && getModuleQuestions(module.id).length >= QUIZ_LENGTH) renderQuiz(area, module, step);
  else renderStepPlaceholder(area, module, step);
  if (typeof showStepGuide === "function") showStepGuide(module, step);
}

// Runs the page, and shows a readable message instead of a stuck page if anything fails.
function runModulePage() {
  try {
    startModulePage();
  } catch (error) {
    renderLessonError(error);
  }
}

runModulePage();
