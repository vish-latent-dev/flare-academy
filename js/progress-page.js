// progress-page.js: draws the Progress page: finished work, quiz scores,
// Ember's growth, the feathers (badges), the Aha deck and Reset. Owner: Member B.

// Shows Ember's stage and XP in the page heading.
function renderProgressHeading(state) {
  const stage = getStage(state);
  const nextStage = getNextStage(state);
  const summary = document.getElementById("stage-summary");
  if (!summary) return;
  const toGo = nextStage ? " " + (nextStage.minXP - getXP(state)) + " XP until " + nextStage.name + "." : " Ember is fully grown.";
  summary.textContent = "Ember is a " + stage.name + ", with " + getXP(state) + " of " + MAX_XP + " XP." + toGo;
}

// Builds one figure, like "Lessons finished: 3 of 15".
function buildFigure(label, value, total) {
  const figure = makeElement("div", "figure");
  const amount = makeElement("dd", "", String(value));
  amount.append(makeElement("span", "figure-of", " of " + total));
  figure.append(makeElement("dt", "", label), amount);
  return figure;
}

// Shows how much finished work the student has.
function renderFigures(state) {
  const container = document.getElementById("figures");
  if (!container) return;
  const lessons = MODULES.reduce((sum, module) => sum + countLessonsDone(state, module), 0);
  const activities = MODULES.filter((module) => isActivityDone(state, module)).length;
  const modules = MODULES.filter((module) => isModuleComplete(state, module)).length;
  container.replaceChildren(
    buildFigure("XP", getXP(state), MAX_XP),
    buildFigure("Modules complete", modules, MODULES.length),
    buildFigure("Lessons finished", lessons, 15),
    buildFigure("Activities finished", activities, MODULES.length)
  );
}

// Lists the best quiz score for each module.
function renderQuizScores(state) {
  const list = document.getElementById("quiz-scores");
  if (!list) return;
  list.replaceChildren();
  MODULES.forEach((module) => {
    const best = state.quizBest[module.id];
    const result = best === undefined
      ? "Not taken yet"
      : "Best score " + best + " of 5" + (best >= PASSING_SCORE ? " (passed)" : " (pass with 4)");
    const item = makeElement("li");
    item.append(makeElement("span", "", "Module " + module.number + ": " + module.title), makeElement("strong", "", result));
    list.append(item);
  });
}

// Shows all five growth stages, so anyone can see where Ember is headed.
function renderStageGallery(state) {
  const gallery = document.getElementById("stage-gallery");
  if (!gallery) return;
  const current = getStage(state);
  gallery.replaceChildren();
  STAGES.forEach((stage) => {
    const reached = getXP(state) >= stage.minXP;
    const item = makeElement("li", "stage");
    item.dataset.reached = String(reached);
    if (stage.number === current.number) item.setAttribute("aria-current", "step");
    const size = 48 + stage.number * 10;
    item.append(
      makeEmberImage("", size, stage.number),
      makeElement("p", "stage-name", stage.name),
      makeElement("p", "stage-xp", stage.minXP + " XP"),
      buildStatusLine(reached ? { kind: "done", icon: "✓", word: "Reached", detail: "" } : { kind: "todo", icon: "○", word: "Not yet", detail: "" }),
      makeElement("p", "stage-change", stage.change)
    );
    gallery.append(item);
  });
}

// Lists the feathers: earned or "not yet", each with how to earn it.
function renderFeathers(state) {
  const list = document.getElementById("feather-list");
  if (!list) return;
  list.replaceChildren();

  getModuleBadges(state).forEach((badge) => {
    const item = makeElement("li");
    item.style.setProperty("--module-color", "var(--module-" + badge.module.number + ")");
    item.append(
      makeElement("span", "feather-name", badge.name + " feather"),
      buildStatusLine(badge.earned ? { kind: "done", icon: "✓", word: "Earned", detail: "Module " + badge.module.number } : { kind: "todo", icon: "○", word: "Not yet", detail: "Module " + badge.module.number }),
      makeElement("span", "feather-how", "Finish Module " + badge.module.number + "'s three lessons and activity, then pass its quiz.")
    );
    list.append(item);
  });

  const final = makeElement("li");
  const finalEarned = hasFinalBadge(state);
  final.append(
    makeElement("span", "feather-name", FINAL_BADGE.name),
    buildStatusLine(finalEarned ? { kind: "done", icon: "✓", word: "Earned", detail: "all five feathers" } : { kind: "todo", icon: "○", word: "Not yet", detail: "all five feathers" }),
    makeElement("span", "feather-how", "Earn all five feathers to complete Ember's tail.")
  );
  list.append(final);
}

// Shows the 15 Aha cards: face up once the lesson is finished, face down before.
function renderAhaDeck(state) {
  const deck = document.getElementById("aha-deck");
  if (!deck) return;
  deck.replaceChildren();
  getAhaCards(state).forEach((card) => {
    const item = makeElement("li", "aha-card");
    item.dataset.earned = String(card.earned);
    const number = makeElement("p", "aha-number", "Lesson " + card.number);
    const line = card.earned
      ? makeElement("p", "aha-line", card.lesson.aha)
      : makeElement("p", "aha-line", "Finish \"" + card.lesson.title + "\" to reveal this card.");
    item.append(number, line);
    deck.append(item);
  });
}

// Draws every part of the Progress page from the saved record.
function renderProgressPage() {
  const state = loadState();
  renderProgressHeading(state);
  renderFigures(state);
  renderNextStep(document.getElementById("next-step"));
  renderQuizScores(state);
  renderStageGallery(state);
  renderFeathers(state);
  renderAhaDeck(state);
}

// Wires up Reset: the dialog lists what will be cleared, and Cancel is focused first.
function setupResetDialog() {
  const openButton = document.getElementById("reset-button");
  const dialog = document.getElementById("reset-dialog");
  if (!openButton || !dialog) return;

  openButton.addEventListener("click", () => dialog.showModal());
  document.getElementById("reset-cancel").addEventListener("click", () => dialog.close());
  document.getElementById("reset-confirm").addEventListener("click", () => {
    resetProgress();
    dialog.close();
    applySettings();
    refreshProgressHud();
    renderProgressPage();
    showToast("Progress reset. Ember is a Spark again.");
  });
}

renderProgressPage();
setupResetDialog();
