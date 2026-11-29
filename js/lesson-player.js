// lesson-player.js: runs module.html. It reads which module and step to show from
// the address (module.html?id=foundations&step=lesson-2), builds the breadcrumbs and
// step list, then plays the step: a lesson as the 8-card Aha Arc, the module's
// activity, or its quiz. Owners: Member B (logic) and Member A (look).

const STEP_IDS = ["lesson-1", "lesson-2", "lesson-3", "activity", "quiz"];
const ARC_CARDS = ["bet", "try", "aha", "explain-1", "explain-2", "takeaways", "use", "finish"];
const GATE_HINTS = {
  bet: "Make your guess to continue.",
  try: "Finish the Try it to continue.",
  "explain-1": "Answer the quick check to continue.",
  "explain-2": "Answer the quick check to continue."
};

let player = null;   // the lesson that's playing: its module, lesson, memory and page parts

/* ---------- Addresses and the step list ---------- */

// Reads the module id and step from the address. A missing step means lesson 1.
function readRoute() {
  const params = new URLSearchParams(window.location.search);
  return { moduleId: params.get("id") || "", stepId: params.get("step") || "lesson-1" };
}

// Finds a module by its id, or null if there's no such module.
function findModule(moduleId) {
  return MODULES.find((module) => module.id === moduleId) || null;
}

// Describes one step: what kind it is, its title and its short name.
function describeStep(module, stepId) {
  if (stepId.startsWith("lesson-")) {
    const index = Number(stepId.slice(-1)) - 1;
    const lesson = module.lessons[index];
    return { id: stepId, kind: "lesson", lesson, title: lesson.title, subtitle: lesson.topic, label: "Lesson " + module.number + "." + (index + 1) };
  }
  if (stepId === "activity") {
    return { id: stepId, kind: "activity", title: module.activity.title, subtitle: "Hands-on activity", label: "Activity" };
  }
  return { id: stepId, kind: "quiz", title: "Module " + module.number + " quiz", subtitle: "5 questions, pass with 4", label: "Quiz" };
}

// True if a step is finished, using the saved record.
function isStepDone(state, module, stepId) {
  if (stepId === "activity") return isActivityDone(state, module);
  if (stepId === "quiz") return hasPassedQuiz(state, module.id);
  return isLessonDone(state, module.id, stepId);
}

// Builds the breadcrumbs: Learn / Module 1: AI Foundations / Lesson 1.2.
function renderBreadcrumbs(module, step) {
  const list = makeElement("ol");
  const hubItem = makeElement("li");
  const hubLink = makeElement("a", "", "Learn");
  hubLink.href = "learn.html";
  hubItem.append(hubLink);
  const moduleItem = makeElement("li");
  const moduleLink = makeElement("a", "", "Module " + module.number + ": " + module.title);
  moduleLink.href = getStepAddress(module.id, "lesson-1");
  moduleItem.append(moduleLink);
  const stepItem = makeElement("li", "", step.label);
  stepItem.setAttribute("aria-current", "page");
  list.append(hubItem, moduleItem, stepItem);
  document.getElementById("breadcrumbs").replaceChildren(list);
}

// Shows the module's title and objective in the sky band.
function renderModuleHead(module) {
  document.getElementById("module-title").textContent = "Module " + module.number + ": " + module.title;
  document.getElementById("module-objective").textContent = module.objective;
}

// Builds the step list, like "Lesson 2 of 3 in Module 1", with Done, Current or Not started on each step.
function renderStepNavigator(module, step) {
  const state = loadState();
  const title = step.kind === "lesson"
    ? "Lesson " + step.id.slice(-1) + " of 3 in Module " + module.number
    : (step.kind === "activity" ? "Activity" : "Quiz") + " in Module " + module.number;

  const list = makeElement("ol");
  STEP_IDS.forEach((stepId) => {
    const info = describeStep(module, stepId);
    const done = isStepDone(state, module, stepId);
    const isCurrent = stepId === step.id;
    const link = makeElement("a", "step-link");
    link.href = getStepAddress(module.id, stepId);
    link.dataset.status = done ? "done" : "todo";
    if (isCurrent) link.setAttribute("aria-current", "step");
    const icon = makeElement("span", "step-icon", done ? "✓" : (isCurrent ? "●" : "○"));
    icon.setAttribute("aria-hidden", "true");
    const stateWord = isCurrent ? (done ? "Current, done" : "Current") : (done ? "Done" : "Not started");
    link.append(icon, makeElement("span", "step-name", info.label + ": " + info.title), makeElement("span", "step-state", stateWord));
    const item = makeElement("li");
    item.append(link);
    list.append(item);
  });
  document.getElementById("step-nav").replaceChildren(makeElement("p", "step-nav-title", title), list);
}

// Redraws the step list after the student finishes something (used by the quiz and activities too).
function refreshStepNavigator() {
  const route = readRoute();
  const module = findModule(route.moduleId);
  if (module) renderStepNavigator(module, describeStep(module, route.stepId));
}

// Builds Previous and Next. Next after the quiz goes to the next module, or back to the hub.
function buildStepButtons(module, step) {
  const row = makeElement("nav", "step-buttons");
  row.setAttribute("aria-label", "Previous and next step");
  const index = STEP_IDS.indexOf(step.id);
  if (index > 0) {
    const previous = makeElement("a", "button button-quiet", "Previous: " + describeStep(module, STEP_IDS[index - 1]).label);
    previous.href = getStepAddress(module.id, STEP_IDS[index - 1]);
    row.append(previous);
  } else {
    row.append(makeElement("span"));
  }
  row.append(buildNextLink(module, step, "button button-primary"));
  return row;
}

// Builds a link to the step after this one.
function buildNextLink(module, step, className) {
  const index = STEP_IDS.indexOf(step.id);
  if (index < STEP_IDS.length - 1) {
    const link = makeElement("a", className, "Next: " + describeStep(module, STEP_IDS[index + 1]).label);
    link.href = getStepAddress(module.id, STEP_IDS[index + 1]);
    return link;
  }
  const nextModule = MODULES.find((item) => item.number === module.number + 1);
  const link = makeElement("a", className, nextModule ? "Next: Module " + nextModule.number : "Back to the Learning Hub");
  link.href = nextModule ? getStepAddress(nextModule.id, "lesson-1") : "learn.html";
  return link;
}

// Shows the step's title and an honest note when its content isn't built yet.
function renderStepPlaceholder(area, module, step) {
  const card = makeElement("article", "step-card");
  const notes = {
    lesson: "This lesson's hands-on cards are being built.",
    activity: "The " + module.activity.title + " is being built.",
    quiz: "This quiz is being built."
  };
  card.append(
    makeElement("p", "step-number", step.label),
    makeElement("h2", "", step.title),
    makeElement("p", "", step.subtitle),
    makeInDevelopmentNote(notes[step.kind])
  );
  area.replaceChildren(card, buildStepButtons(module, step));
}

/* ---------- The Aha Arc lesson player ---------- */

// True if a lesson has its full Aha Arc content.
function hasLessonContent(lesson) {
  return Boolean(lesson && lesson.bet && lesson.tryIt && lesson.explain && lesson.explain.length === 2);
}

// The session-storage key for one lesson's place, so a refresh returns to the same card.
function lessonMemoryKey() {
  return SESSION_PREFIX + "lesson." + player.module.id + "." + player.lesson.id;
}

// Loads this lesson's memory for the tab: card, bet, Try it, checks and flame combo.
function loadLessonMemory() {
  const empty = { card: 0, bet: null, tryDone: false, tryResult: null, checks: {}, combo: 0, bestCombo: 0, wholeView: false };
  try {
    const saved = JSON.parse(sessionStorage.getItem(lessonMemoryKey()));
    return saved ? { ...empty, ...saved } : empty;
  } catch (error) {
    return empty;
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

// Starts a lesson: builds the frame, then shows the saved card (or the whole lesson).
function playLesson(area, module, step) {
  player = { area, module, step, lesson: step.lesson, memory: null, parts: {} };
  player.memory = loadLessonMemory();
  buildArcFrame();
  if (player.memory.wholeView) showWholeLesson();
  else showCard(player.memory.card, false);
  if (player.lesson.ember) emberSay(player.lesson.ember.start, false);
}

// Builds the lesson frame: the progress bar Ember rides, the card area and the controls.
function buildArcFrame() {
  const root = makeElement("div", "arc");

  const top = makeElement("div", "arc-top");
  const bar = makeElement("div", "lesson-bar");
  bar.setAttribute("role", "progressbar");
  bar.setAttribute("aria-label", "Lesson progress");
  bar.setAttribute("aria-valuemin", "1");
  bar.setAttribute("aria-valuemax", String(ARC_CARDS.length));
  const fill = makeElement("span", "lesson-bar-fill");
  const rider = makeEmberImage("lesson-rider", 34);
  bar.append(fill, rider);
  const combo = makeElement("p", "flame-combo");
  const viewToggle = makeButton("text-button", "", toggleWholeView);
  top.append(bar, combo, viewToggle);

  const holder = makeElement("div", "arc-card-holder");
  const controls = makeElement("div", "arc-controls");
  const back = makeButton("button button-quiet", "Back", () => showCard(player.memory.card - 1, true));
  const hint = makeElement("p", "arc-hint");
  hint.setAttribute("aria-live", "polite");
  const next = makeButton("button button-primary", "Continue", () => showCard(player.memory.card + 1, true));
  controls.append(back, hint, next);

  root.append(top, holder, controls);
  root.addEventListener("keydown", continueOnEnter);
  player.area.replaceChildren(root);
  player.parts = { root, bar, fill, rider, combo, viewToggle, holder, controls, back, hint, next };
}

// Presses Continue when Enter is pressed anywhere in the lesson except on a control.
function continueOnEnter(event) {
  if (event.key !== "Enter" || player.memory.wholeView) return;
  if (event.target.closest("button, a, input, textarea, select, summary")) return;
  if (!player.parts.next.disabled && player.parts.next.isConnected && !player.parts.next.hidden) {
    event.preventDefault();
    player.parts.next.click();
  }
}

// Shows one card. moveFocus is true when the student moved there, so focus goes to its heading.
function showCard(index, moveFocus) {
  const safeIndex = Math.max(0, Math.min(index, ARC_CARDS.length - 1));
  player.memory.card = safeIndex;
  saveLessonMemory();
  const card = buildCard(ARC_CARDS[safeIndex]);
  card.classList.add("arc-card-enter");
  player.parts.holder.replaceChildren(card);
  updateBar();
  updateControls();
  if (moveFocus) {
    const heading = card.querySelector(".arc-card-title");
    heading.focus({ preventScroll: true });
    player.area.scrollIntoView({ block: "start", behavior: "smooth" });
  }
}

// Builds one card by name, starting with its heading.
function buildCard(name) {
  const card = makeElement("section", "arc-card");
  card.dataset.card = name;
  const heading = makeElement("h2", "arc-card-title", getCardTitle(name));
  heading.tabIndex = -1;
  card.append(heading);
  const builders = {
    bet: buildBetCard, try: buildTryCard, aha: buildAhaCard,
    "explain-1": (target) => buildExplainCard(target, 0), "explain-2": (target) => buildExplainCard(target, 1),
    takeaways: buildTakeawaysCard, use: buildUseCard, finish: buildFinishCard
  };
  builders[name](card);
  return card;
}

// The heading for each card.
function getCardTitle(name) {
  const lesson = player.lesson;
  const titles = {
    bet: "Make your bet",
    try: lesson.tryIt.title || "Try it",
    aha: "Aha",
    "explain-1": lesson.explain[0].heading,
    "explain-2": lesson.explain[1].heading,
    takeaways: "Takeaways",
    use: "Use it today",
    finish: "Finish the lesson"
  };
  return titles[name];
}

// Moves the progress bar and Ember along it, and labels it "Card 3 of 8".
function updateBar() {
  const position = player.memory.wholeView ? ARC_CARDS.length : player.memory.card + 1;
  const percent = (position / ARC_CARDS.length) * 100;
  player.parts.fill.style.width = percent + "%";
  player.parts.rider.style.left = "calc(" + percent + "% - 17px)";
  player.parts.bar.setAttribute("aria-valuenow", String(position));
  player.parts.bar.setAttribute("aria-valuetext", "Card " + position + " of " + ARC_CARDS.length);
  player.parts.viewToggle.textContent = player.memory.wholeView ? "Go back to one card at a time" : "See the whole lesson";
  updateCombo();
}

// True when the current card's task is done, so Continue can be pressed.
function canContinue(name) {
  if (name === "bet") return Boolean(player.memory.bet);
  if (name === "try") return player.memory.tryDone;
  if (name.startsWith("explain")) return Boolean(player.memory.checks[name]);
  return true;
}

// Turns Back and Continue on or off, and says what to do next when Continue is off.
function updateControls() {
  const name = ARC_CARDS[player.memory.card];
  const parts = player.parts;
  parts.controls.hidden = player.memory.wholeView;
  parts.back.disabled = player.memory.card === 0;
  parts.next.hidden = name === "finish";
  const ready = canContinue(name);
  parts.next.disabled = !ready;
  parts.hint.textContent = ready ? "" : GATE_HINTS[name];
}

// Records an answer from a Try it or quick check: Ember reacts and the flame combo grows or quietly resets.
function handleAnswer(isCorrect, isFirstTry) {
  setPhoenixState(isCorrect ? "correct" : "retry");
  if (isCorrect && isFirstTry) player.memory.combo += 1;
  else if (!isCorrect) player.memory.combo = 0;
  player.memory.bestCombo = Math.max(player.memory.bestCombo, player.memory.combo);
  saveLessonMemory();
  updateCombo();
}

// Shows "On fire ×3" once three first-try answers land in a row.
function updateCombo() {
  const combo = player.memory.combo;
  player.parts.combo.textContent = combo >= 3 ? "On fire ×" + combo : "";
}

// Card 1: the bet. The student commits to a guess before anything is explained.
function buildBetCard(card) {
  const bet = player.lesson.bet;
  card.append(makeElement("p", "bet-question", bet.question));
  const choices = makeElement("div", "choice-list");
  bet.choices.forEach((choice) => {
    const button = makeButton("choice", choice);
    button.setAttribute("aria-pressed", String(player.memory.bet === choice));
    button.addEventListener("click", () => {
      player.memory.bet = choice;
      saveLessonMemory();
      choices.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      updateControls();
    });
    choices.append(button);
  });
  card.append(choices, makeElement("p", "card-note", "There's no wrong answer yet. Just commit to one."));
}

// Card 2: the hands-on Try it, drawn by one of the five engines.
function buildTryCard(card) {
  const holder = makeElement("div", "try-holder");
  card.append(holder);
  if (player.memory.tryDone) {
    const again = makeButton("button button-quiet", "Do it again", () => startTryIt(holder));
    holder.append(makeElement("p", "card-note", "You've finished this Try it. Continue, or do it again."), again);
    return;
  }
  startTryIt(holder);
}

// Runs the lesson's Try it in a container and records when it's done.
function startTryIt(holder) {
  renderTryIt(holder, player.lesson.tryIt, {
    onAnswer: handleAnswer,
    onComplete(result) {
      player.memory.tryDone = true;
      player.memory.tryResult = result;
      saveLessonMemory();
      updateControls();
    }
  });
}

// Card 3: the aha. The student's bet sits next to what happened, the belief is crossed out, and the aha line lands.
function buildAhaCard(card) {
  const lesson = player.lesson;
  const compare = makeElement("div", "aha-compare");
  const betBox = makeElement("div", "aha-box");
  betBox.append(makeElement("p", "aha-box-label", "You bet"), makeElement("p", "", player.memory.bet || "No bet made"));
  const resultBox = makeElement("div", "aha-box");
  resultBox.append(makeElement("p", "aha-box-label", "What happened"), makeElement("p", "", lesson.bet.result));
  compare.append(betBox, resultBox);

  const belief = makeElement("p", "aha-belief");
  belief.append(makeElement("span", "visually-hidden", "The belief we just broke: "), makeElement("s", "", lesson.belief));
  card.append(compare, belief, makeElement("p", "aha-line-big", lesson.aha), makeElement("p", "card-note", "Finish the lesson to keep this Aha card in your deck."));
  if (lesson.ember) emberSay(lesson.ember.aha, true);
  setPhoenixState("correct");
}

// Cards 4 and 5: one idea, an optional diagram, and a quick check with a reason for every choice.
function buildExplainCard(card, index) {
  const part = player.lesson.explain[index];
  const name = "explain-" + (index + 1);
  if (part.visual) {
    const figure = makeElement("figure", "explain-visual");
    const image = makeElement("img");
    image.src = part.visual;
    image.alt = part.visualAlt || "";
    figure.append(image);
    card.append(figure);
  }
  card.append(makeElement("p", "explain-text", part.text), buildQuickCheck(part.check, name));
}

// Builds a quick check. A wrong answer explains why and allows another try; nothing is lost.
function buildQuickCheck(check, name) {
  const box = makeElement("div", "quick-check");
  box.append(makeElement("p", "quick-check-label", "Quick check"), makeElement("p", "quick-check-question", check.question));
  const choices = makeElement("div", "choice-list");
  const feedback = makeElement("p", "tryit-feedback");
  feedback.setAttribute("aria-live", "polite");
  let missed = false;

  check.choices.forEach((choice, choiceIndex) => {
    const button = makeButton("choice", choice.text);
    button.addEventListener("click", () => {
      const isRight = choiceIndex === check.answer;
      button.dataset.state = isRight ? "right" : "wrong";
      feedback.dataset.kind = isRight ? "right" : "wrong";
      feedback.replaceChildren(makeElement("strong", "", isRight ? "Right. " : "Not quite. "), makeElement("span", "", choice.why));
      handleAnswer(isRight, !missed);
      if (!isRight) { missed = true; button.disabled = true; return; }
      choices.querySelectorAll("button").forEach((item) => { item.disabled = true; });
      player.memory.checks[name] = missed ? "retry" : "first";
      saveLessonMemory();
      updateControls();
    });
    choices.append(button);
  });

  if (player.memory.checks[name]) {
    const rightButton = choices.querySelectorAll("button")[check.answer];
    rightButton.dataset.state = "right";
    choices.querySelectorAll("button").forEach((item) => { item.disabled = true; });
    feedback.dataset.kind = "right";
    feedback.replaceChildren(makeElement("strong", "", "Right. "), makeElement("span", "", check.choices[check.answer].why));
  }
  box.append(choices, feedback);
  return box;
}

// Card 6: three takeaways and a Myth vs. Fact card that flips.
function buildTakeawaysCard(card) {
  const list = makeElement("ul", "takeaways");
  player.lesson.takeaways.forEach((takeaway) => list.append(makeElement("li", "", takeaway)));
  const myth = player.lesson.myth;
  const flip = makeButton("myth-card");
  flip.setAttribute("aria-pressed", "false");
  const label = makeElement("span", "myth-label", "Myth");
  const text = makeElement("span", "myth-text", myth.myth);
  const tip = makeElement("span", "myth-tip", "Tap to see the fact");
  flip.append(label, text, tip);
  flip.addEventListener("click", () => {
    const showFact = flip.getAttribute("aria-pressed") !== "true";
    flip.setAttribute("aria-pressed", String(showFact));
    label.textContent = showFact ? "Fact" : "Myth";
    text.textContent = showFact ? myth.fact : myth.myth;
    tip.textContent = showFact ? "Tap to see the myth again" : "Tap to see the fact";
  });
  card.append(list, flip);
}

// Card 7: one thing to try in class, and an optional reflection that isn't saved.
function buildUseCard(card) {
  const lesson = player.lesson;
  card.append(makeElement("p", "use-today", lesson.useToday));
  if (!lesson.reflection) return;
  const fieldId = "reflection-" + player.module.id + "-" + lesson.id;
  const label = makeElement("label", "reflection-label", lesson.reflection + " (optional)");
  label.htmlFor = fieldId;
  const field = makeElement("textarea", "reflection-field");
  field.id = fieldId;
  field.rows = 3;
  card.append(label, field, makeElement("p", "card-note", "Your answer stays on this screen. It isn't saved or sent anywhere."));
}

// Card 8: the lesson's sources and Complete Lesson.
function buildFinishCard(card) {
  const lesson = player.lesson;
  const sources = (lesson.sources || []).map(findSource).filter(Boolean);
  if (sources.length) {
    card.append(makeElement("p", "finish-label", "Sources for this lesson"));
    const list = makeElement("ul", "source-list");
    sources.forEach((source) => {
      const item = makeElement("li");
      item.append(buildCitation(source));
      list.append(item);
    });
    card.append(list);
  }
  const complete = makeButton("button button-primary complete-button", "Complete lesson", completeLesson);
  if (!player.memory.tryDone) {
    complete.disabled = true;
    card.append(makeElement("p", "arc-hint", "Finish the Try it first, then come back to complete the lesson."));
  }
  card.append(complete);
}

// Switches between one card at a time and the whole lesson on one page.
function toggleWholeView() {
  player.memory.wholeView = !player.memory.wholeView;
  saveLessonMemory();
  if (player.memory.wholeView) showWholeLesson();
  else showCard(player.memory.card, true);
}

// Shows every card on one scrolling page, for review, skimming or printing.
function showWholeLesson() {
  const cards = ARC_CARDS.map(buildCard);
  player.parts.holder.replaceChildren(...cards);
  updateBar();
  updateControls();
}

// Records the finished lesson (XP only the first time), celebrates, and shows the results.
function completeLesson() {
  if (!player.memory.tryDone) return;
  const isNew = recordLessonComplete(player.module.id, player.lesson.id);
  if (isNew) {
    showToast("+" + XP_PER_LESSON + " XP");
    refreshProgressHud();
  }
  setPhoenixState("lessonComplete");
  celebrateNewProgress();
  renderStepNavigator(player.module, player.step);
  showLessonComplete(isNew);
}

// Builds one figure for the lesson-complete screen.
function buildResultFigure(label, value) {
  const figure = makeElement("div", "figure");
  figure.append(makeElement("dt", "", label), makeElement("dd", "", value));
  return figure;
}

// Shows the lesson-complete screen: XP, first-try answers, the best flame combo and the new Aha card.
function showLessonComplete(isNew) {
  const memory = player.memory;
  const checksFirst = ["explain-1", "explain-2"].filter((name) => memory.checks[name] === "first").length;
  const screen = makeElement("section", "lesson-complete");
  const heading = makeElement("h2", "arc-card-title", "Lesson complete");
  heading.tabIndex = -1;

  const figures = makeElement("dl", "figures");
  figures.append(
    buildResultFigure("XP", isNew ? "+" + XP_PER_LESSON : "Already counted"),
    buildResultFigure("Quick checks right first try", checksFirst + " of 2"),
    buildResultFigure("Best flame combo", String(memory.bestCombo))
  );
  if (memory.tryResult && memory.tryResult.total) {
    figures.append(buildResultFigure("Try it, first try", memory.tryResult.firstTry + " of " + memory.tryResult.total));
  }

  const ahaCard = makeElement("div", "aha-card");
  ahaCard.dataset.earned = "true";
  ahaCard.append(makeElement("p", "aha-number", "New Aha card: " + player.step.label), makeElement("p", "aha-line", player.lesson.aha));

  const actions = makeElement("div", "actions");
  const replay = makeButton("button button-quiet", "Replay this lesson", () => {
    player.memory = { card: 0, bet: null, tryDone: false, tryResult: null, checks: {}, combo: 0, bestCombo: 0, wholeView: false };
    saveLessonMemory();
    buildArcFrame();
    showCard(0, true);
  });
  actions.append(buildNextLink(player.module, player.step, "button button-primary"), replay);

  screen.append(heading, figures, ahaCard, actions);
  player.area.replaceChildren(screen);
  heading.focus({ preventScroll: true });
}

/* ---------- Page start ---------- */

// Shows a friendly message when the address names a module or step that doesn't exist.
function renderNotFound() {
  document.title = "Module not found | Phoenix AI";
  document.getElementById("module-title").textContent = "We couldn't find that module";
  document.getElementById("module-objective").textContent = "The link may be mistyped or out of date. Every module is listed in the Learning Hub.";
  document.getElementById("breadcrumbs").replaceChildren();
  document.getElementById("step-nav").replaceChildren();
  const actions = makeElement("div", "actions");
  const hubLink = makeElement("a", "button button-primary", "Go to the Learning Hub");
  hubLink.href = "learn.html";
  const homeLink = makeElement("a", "button button-quiet", "Go to the home page");
  homeLink.href = "index.html";
  actions.append(hubLink, homeLink);
  document.getElementById("step-area").replaceChildren(actions);
}

// Starts the module page: check the address, then draw the page and play the step.
function startModulePage() {
  const route = readRoute();
  const module = findModule(route.moduleId);
  if (!module || !STEP_IDS.includes(route.stepId)) {
    renderNotFound();
    return;
  }
  const step = describeStep(module, route.stepId);
  const area = document.getElementById("step-area");
  document.title = step.label + ": " + step.title + " | Phoenix AI";
  renderBreadcrumbs(module, step);
  renderModuleHead(module);
  renderStepNavigator(module, step);
  recordLastLocation(getStepAddress(module.id, step.id));

  if (step.kind === "lesson" && hasLessonContent(step.lesson)) playLesson(area, module, step);
  else if (step.kind === "activity" && typeof renderActivity === "function" && module.activity.pool) renderActivity(area, module, step);
  else if (step.kind === "quiz" && typeof renderQuiz === "function" && getModuleQuestions(module.id).length >= QUIZ_LENGTH) renderQuiz(area, module, step);
  else renderStepPlaceholder(area, module, step);
}

startModulePage();
