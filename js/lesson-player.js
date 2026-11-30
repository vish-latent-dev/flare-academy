// lesson-player.js: runs module.html. It reads which module and step to show from
// the address (module.html?id=discernment&step=lesson-2) and plays that step full
// screen: a lesson one card at a time, the module's activity, or its quiz.
// Ember's cue for each card lives in js/guide.js.
// Owners: Member B (logic) and Member A (look).
//
// The screen has three parts that never move:
//   the top bar     an X to leave, a progress bar that fills card by card, the outline, and your streak and XP
//   the card        one part of the lesson at a time, with Ember beside it
//   the bottom bar  one big button: Check on a quick check, Continue, or Complete lesson
// A lesson's cards, in teaching order: the goal, your guess, each part (reading and its
// diagram), each part's quick check, the Try it, the key idea, takeaways, the exercise,
// reflection, sources, and Finish.

const CALLOUT_TITLES = { example: "For example", tip: "Tip", watch: "Watch out" };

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
  return { id: "quiz", kind: "quiz", number: "", title: "Module " + module.number + " quiz", subtitle: "Five questions on this module. Pass with 4.", label: "Quiz" };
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
  return { label: "your path", title: "You've reached the end of the course", href: "learn.html" };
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

// Fills the top bar and the small title above the card for this step.
function renderFocusTop(module, step) {
  document.getElementById("step-label").textContent = step.label + " · Module " + module.number + ": " + module.title;
  document.getElementById("step-title").textContent = step.title;
  document.getElementById("focus-exit").addEventListener("click", confirmExit);
  document.getElementById("focus-outline-button").addEventListener("click", openOutline);
  renderFocusStats();
}

// Shows the streak flame and total XP at the right of the top bar.
function renderFocusStats() {
  const holder = document.getElementById("focus-stats");
  if (!holder) return;
  const state = loadState();
  const xp = getXP(state);
  const parts = [];
  if (typeof getStreak === "function") {
    const streak = getStreak(state);
    const flame = makeElement("span", "focus-streak");
    flame.dataset.lit = String(streak > 0);
    if (typeof makeFlameIcon === "function") flame.append(makeFlameIcon());
    flame.append(makeElement("span", "", String(streak)));
    flame.title = streak + "-day streak";
    parts.push(flame);
  }
  const xpPill = makeElement("span", "focus-xp", xp + " XP");
  parts.push(xpPill);
  holder.replaceChildren(...parts);
  holder.setAttribute("aria-label", (typeof getStreak === "function" ? getStreak(state) + "-day streak, " : "") + xp + " XP");
  holder.setAttribute("role", "img");
}

// Fills the top progress bar to a share of the step (done of total).
function setFocusProgress(done, total) {
  const bar = document.getElementById("focus-progress");
  const fill = document.getElementById("focus-progress-fill");
  if (!bar || !fill) return;
  const percent = total ? Math.round((done / total) * 100) : 0;
  fill.style.transform = "scaleX(" + (percent / 100) + ")";
  bar.setAttribute("aria-valuenow", String(percent));
  bar.setAttribute("aria-valuetext", done + " of " + total);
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
    dialog.append(title, makeElement("p", "", "Your place is kept in this tab, but the lesson isn't complete yet, so it hasn't earned XP."), actions);
    document.body.append(dialog);
  }
  dialog.showModal();
  dialog.querySelector(".button-primary").focus();
}

// Opens the outline: this lesson's cards (press one to jump there) and every step in the module.
function openOutline() {
  let dialog = document.getElementById("outline-dialog");
  if (!dialog) {
    dialog = makeElement("dialog", "focus-dialog focus-outline");
    dialog.id = "outline-dialog";
    dialog.setAttribute("aria-labelledby", "outline-title");
    document.body.append(dialog);
  }
  dialog.replaceChildren(...buildOutlineParts(dialog));
  dialog.showModal();
  const current = dialog.querySelector("[aria-current]");
  (current || dialog.querySelector("button, a")).focus();
}

// Builds the outline's contents: a heading, the lesson's cards, the module's steps and Close.
function buildOutlineParts(dialog) {
  const route = readRoute();
  const module = findModule(route.moduleId);
  const step = describeStep(module, route.stepId);
  const state = loadState();
  const title = makeElement("h2", "", "Module " + module.number + ": " + module.title);
  title.id = "outline-title";
  const parts = [title];

  if (player && player.cards) {
    const cards = makeElement("ol", "outline-cards");
    cards.setAttribute("aria-label", "Cards in this lesson");
    player.cards.forEach((card, index) => {
      const item = makeElement("li");
      const button = makeButton("outline-card", (index + 1) + ". " + card.label, () => { dialog.close(); showCard(index, index < player.index ? -1 : 1); });
      if (index === player.index) button.setAttribute("aria-current", "step");
      if (index < player.index) button.dataset.seen = "true";
      item.append(button);
      cards.append(item);
    });
    parts.push(makeElement("p", "outline-label", "This lesson"), cards);
  }

  const steps = makeElement("ol", "outline-steps");
  steps.setAttribute("aria-label", "Steps in this module");
  getStepIds(module).forEach((stepId) => {
    const info = describeStep(module, stepId);
    const item = makeElement("li");
    const link = makeElement("a", "outline-step", info.label + ": " + info.title);
    link.href = getStepAddress(module.id, stepId);
    if (isStepDone(state, module, stepId)) link.dataset.done = "true";
    if (stepId === step.id) link.setAttribute("aria-current", "page");
    item.append(link);
    steps.append(item);
  });
  parts.push(makeElement("p", "outline-label", "This module"), steps);

  const actions = makeElement("div", "dialog-actions");
  if (player && player.lesson && typeof startWalkthrough === "function") {
    actions.append(makeButton("button button-quiet", "Take the tour", () => { dialog.close(); runLessonTour(); }));
  }
  actions.append(makeButton("button button-primary", "Close", () => dialog.close()));
  parts.push(actions);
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
  if (title) title.textContent = "This lesson didn't load";
  const area = document.getElementById("step-area");
  if (!area) return;
  const box = makeElement("div", "lesson-card lesson-error");
  const reload = makeButton("button button-primary", "Try again", () => window.location.reload());
  const back = makeElement("a", "button button-quiet", "Back to your path");
  back.href = "learn.html";
  const actions = makeElement("div", "actions");
  actions.append(reload, back);
  box.append(makeElement("p", "lesson-text", "Something went wrong while drawing this page. Your saved progress is safe. Try again, or go back to your path."), actions);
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
  return { bet: null, tryDone: false, tryResult: null, checks: {}, missed: {}, helpful: null, card: 0, startedAt: Date.now() };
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

// Lets Ember react to an answer beside the card, or just change his pose if the guide isn't loaded.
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
    makeCard("sources", "sources", "Sources", buildSourcesSection()),
    makeCard("whats-next", "finish", "Finish", buildFinishCard())
  );
  return cards;
}

// Shows one card: hides the others, slides it in from the side you're moving toward,
// fills the progress bar, sets the big button, and has Ember say the card's cue.
function showCard(index, direction) {
  const cards = player.cards;
  const target = Math.max(0, Math.min(index, cards.length - 1));
  cards.forEach((card, cardIndex) => { card.element.hidden = cardIndex !== target; });
  const card = cards[target];
  delete card.element.dataset.enter;
  if (direction) {
    void card.element.offsetWidth;   // lets the slide play again for a card seen before
    card.element.dataset.enter = direction > 0 ? "forward" : "back";
  }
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
    setBar({ label: "Continue", action: "continue", disabled: true, back, text: "Pick a guess to continue. There's no wrong answer yet." });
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

// Makes one card's section: a small kicker, its heading, and an id the outline and tour use.
function makeLessonSection(id, heading, className, kicker) {
  const section = makeElement("section", "lesson-section " + className);
  const title = makeElement("h2", "lesson-section-title", heading);
  title.id = id + "-title";
  title.tabIndex = -1;
  section.id = id;
  section.setAttribute("aria-labelledby", title.id);
  if (kicker) section.append(makeElement("p", "lesson-kicker", kicker));
  section.append(title);
  return section;
}

// Makes one chip, like "12 min". A tone gives it a competency's colour dot.
function makeChip(text, tone) {
  const chip = makeElement("li", "chip", text);
  if (tone) chip.dataset.tone = tone;
  return chip;
}

// Card 1, the goal: the lesson's topic and chips, then what you'll be able to do.
function buildGoalsCard() {
  const lesson = player.lesson;
  const section = makeLessonSection("in-this-lesson", "In this lesson", "lesson-intro", "Your goal");
  const chips = makeElement("ul", "chips");
  chips.id = "step-chips";
  chips.setAttribute("aria-label", "About this lesson");
  chips.append(makeChip("Lesson " + (player.step.index + 1) + " of " + player.module.lessons.length));
  if (lesson.minutes) chips.append(makeChip(lesson.minutes + " min"));
  if (lesson.competency && COMPETENCIES[lesson.competency]) chips.append(makeChip(COMPETENCIES[lesson.competency].name, lesson.competency));
  if (isLessonDone(loadState(), player.module.id, lesson.id)) chips.append(makeChip("✓ Completed", "done"));
  const goals = makeElement("ol", "objective-list");
  (lesson.objectives || []).forEach((objective) => goals.append(makeElement("li", "", objective)));
  if (lesson.topic) section.append(makeElement("p", "lesson-topic", lesson.topic));
  section.append(chips, makeElement("p", "lesson-lead", "By the end, you'll be able to:"), goals);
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
      updateCardBar();
      reactInLesson("info", "Locked in: \"" + choice + ".\" The Try it will show you what really happens.", false);
    });
    choices.append(button);
  });
  section.append(choices, makeElement("p", "card-note", "There's no wrong answer yet. You'll see how your guess compares after the Try it."));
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

// Frames a diagram so it reads as the worked picture for this part (Ember points into this frame).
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
  box.append(makeElement("p", "callout-title", CALLOUT_TITLES[kind]), makeElement("p", "callout-text", callout.text));
  return box;
}

/* ---------- Quick checks: pick, then Check ---------- */

// A quick check card: the question as its heading and one button per answer.
// Pressing an answer picks it; the big Check button below grades it.
function buildCheckCard(check, name, index) {
  const section = makeLessonSection(name, check.question, "lesson-check", "Quick check · Part " + (index + 1));
  const choices = makeElement("div", "choice-list check-choices");
  choices.setAttribute("role", "group");
  choices.setAttribute("aria-labelledby", name + "-title");
  player.checks[name] = { picked: null, wrong: [], showing: null, buttons: [] };
  check.choices.forEach((choice, choiceIndex) => {
    const button = makeButton("choice", choice.text, () => pickCheckChoice(name, choiceIndex));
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
    setBar({ label: "Continue", action: "continue", back, tone: "right", title: "Right.", text: check.choices[check.answer].why + bonus });
  } else if (record.showing === "wrong") {
    setBar({ label: "Try again", action: "retry", back, tone: "wrong", title: "Not quite.", text: check.choices[record.wrong[record.wrong.length - 1]].why });
  } else {
    setBar({ label: "Check", action: "check", back, disabled: record.picked === null, text: record.picked === null ? "Pick the answer that fits best." : "" });
  }
}

// Grades the picked answer. Right: locked, saved, and counted as first try unless it was missed before.
// Wrong: that answer is crossed out, Ember explains why, and the student can try again.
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
    holder.append(makeElement("p", "card-note", "You've finished this Try it. The key idea is next."), makeButton("button button-quiet", "Do it again", () => startTryIt(holder)));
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
  guessBox.append(makeElement("p", "aha-box-label", "You guessed"), makeElement("p", "", player.memory.bet || "You didn't make a guess."));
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
  const section = makeLessonSection("exercise", "Exercise: " + exercise.title, "lesson-exercise", "On your own");
  if (exercise.time) section.append(makeElement("p", "exercise-time", "Time: " + exercise.time));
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

// Sources: every source this lesson draws on, in APA style.
function buildSourcesSection() {
  const section = makeLessonSection("sources", "Sources", "lesson-sources", "Where this comes from");
  const list = makeElement("ul", "source-list");
  (player.lesson.sources || []).map(findSource).filter(Boolean).forEach((source) => {
    const item = makeElement("li");
    item.append(buildCitation(source));
    list.append(item);
  });
  section.append(list);
  return section;
}

// The last card: what you did in this lesson, what's next, and "Was this helpful?"
function buildFinishCard() {
  const section = makeLessonSection("whats-next", "Finish the lesson", "lesson-next", "Finish");
  player.parts.finish = makeElement("div", "finish-box");
  section.append(player.parts.finish, buildHelpfulBox());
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
    const icon = makeElement("span", "status-icon", row.done ? "✓" : "○");
    icon.setAttribute("aria-hidden", "true");
    item.append(icon, makeElement("span", "", row.text));
    summary.append(item);
  });
  box.replaceChildren(summary, buildNextCard(player.module, player.step));
}

// "Was this helpful?": two buttons. The answer stays in this tab and is never sent anywhere.
function buildHelpfulBox() {
  const box = makeElement("div", "helpful");
  const reply = makeElement("p", "card-note");
  reply.setAttribute("aria-live", "polite");
  const buttons = makeElement("div", "helpful-buttons");
  const thanks = "Thanks for telling us. Your answer stays in this browser and isn't sent anywhere.";
  if (player.memory.helpful) reply.textContent = thanks;
  [{ value: "yes", label: "Yes" }, { value: "no", label: "Not really" }].forEach((option) => {
    const button = makeButton("button button-quiet button-small", option.label);
    button.setAttribute("aria-pressed", String(player.memory.helpful === option.value));
    button.addEventListener("click", () => {
      player.memory.helpful = option.value;
      saveLessonMemory();
      buttons.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      reply.textContent = thanks;
    });
    buttons.append(button);
  });
  box.append(makeElement("p", "helpful-question", "Was this lesson helpful?"), buttons, reply);
  return box;
}

/* ---------- Finishing: save, bonus, and the full-screen reward ---------- */

// The numbers the reward screen shows: first-try checks, how many there are, and time spent.
function getLessonStats() {
  const seconds = Math.max(0, Math.round((Date.now() - (player.memory.startedAt || Date.now())) / 1000));
  return { correctFirstTry: countFirstTry(), totalChecks: countChecks(player.lesson), seconds };
}

// Sums up the lesson in one line, like "Quick checks right on the first try: 2 of 3."
function describeLessonResults() {
  const stats = getLessonStats();
  let line = "Quick checks right on the first try: " + stats.correctFirstTry + " of " + stats.totalChecks + ".";
  const tryResult = player.memory.tryResult;
  if (tryResult && tryResult.total) line += " Try it, right on the first try: " + tryResult.firstTry + " of " + tryResult.total + ".";
  return line;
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
  const earned = gained > 0 ? "That's +" + gained + " XP. " : "";
  const where = next.href === "learn.html" ? "That's the whole course!" : "Up next: " + next.title + ".";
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
  document.getElementById("step-title").textContent = "We couldn't find that lesson";
  const box = makeElement("div", "lesson-card");
  box.append(makeElement("p", "lesson-text", "The link may be mistyped or out of date. Every lesson is on your path."));
  const actions = makeElement("div", "actions");
  const pathLink = makeElement("a", "button button-primary", "Go to your path");
  pathLink.href = "learn.html";
  const homeLink = makeElement("a", "button button-quiet", "Go to the home page");
  homeLink.href = "home.html";
  actions.append(pathLink, homeLink);
  box.append(actions);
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
