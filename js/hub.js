// hub.js: draws the learning path and the "next step" panel. Used on the
// Home, Learning Hub and Progress pages. Owner: Member B.

// Only addresses inside the course can be used for "Continue learning".
function isCourseAddress(address) {
  return typeof address === "string" && address.startsWith("module.html?");
}

// Describes where a module stands, as an icon, a word and a detail.
function getModuleStatus(state, module) {
  const stepsDone = getModuleStepsDone(state, module);
  if (stepsDone === getStepsInModule(module)) {
    return { kind: "done", icon: "✓", word: "Complete", detail: "All " + getStepsInModule(module) + " steps done" };
  }
  if (stepsDone > 0) {
    return { kind: "current", icon: "◐", word: "In progress", detail: stepsDone + " of " + getStepsInModule(module) + " steps done" };
  }
  return { kind: "todo", icon: "○", word: "Not started", detail: module.lessons.length + " lessons" + (module.activity ? ", an activity" : "") + " and a quiz" };
}

// Picks the button for a module: Start, Continue or Review, and where it goes.
function getModuleAction(state, module) {
  const openStep = getOpenStepInModule(state, module);
  if (!openStep) {
    return { label: "Review Module " + module.number, href: getStepAddress(module.id, "lesson-1") };
  }
  const verb = getModuleStepsDone(state, module) > 0 ? "Continue" : "Start";
  return { label: verb + " Module " + module.number, href: getStepAddress(module.id, openStep.stepId) };
}

// Lists a module's steps (its lessons, any activity and the quiz), each marked Done or Not done.
function buildStepList(state, module) {
  const list = makeElement("ul", "step-list");
  const steps = module.lessons.map((lesson, index) => ({
    name: "Lesson " + module.number + "." + (index + 1) + ": " + lesson.title,
    done: isLessonDone(state, module.id, lesson.id)
  }));
  if (module.activity) steps.push({ name: "Activity: " + module.activity.title, done: isActivityDone(state, module) });
  steps.push({ name: "Quiz: pass with 4 of 5", done: hasPassedQuiz(state, module.id) });

  steps.forEach((step) => {
    const item = makeElement("li", step.done ? "status-done" : "status-todo");
    const icon = makeElement("span", "status-icon", step.done ? "✓" : "○");
    icon.setAttribute("aria-hidden", "true");
    item.append(icon, makeElement("span", "", step.name + (step.done ? " (done)" : "")));
    list.append(item);
  });
  return list;
}

// Builds one stop on the learning path: title, track, tagline and a progress bar.
// showSteps (the Learning Hub) also adds the goal and the list of steps.
function buildPathStop(state, module, showSteps) {
  const status = getModuleStatus(state, module);
  const action = getModuleAction(state, module);

  const stop = makeElement("li", "path-stop");
  stop.dataset.status = status.kind;
  stop.style.setProperty("--module-color", "var(--module-" + module.number + ")");

  const node = makeElement("span", "path-node", status.kind === "done" ? "✓" : String(module.number));
  node.setAttribute("aria-hidden", "true");

  const body = makeElement("div", "path-body");
  body.append(
    makeElement("p", "path-track", "Track " + module.track + ": " + TRACKS[module.track]),
    makeElement("h3", "", "Module " + module.number + ": " + module.title),
    makeElement("p", "path-tagline", module.tagline || module.objective),
    makeMeter("meter path-meter", "Module " + module.number + " steps done", getModuleStepsDone(state, module), getStepsInModule(module)),
    buildStatusLine(status)
  );
  if (showSteps) {
    body.append(makeElement("p", "", module.objective), buildStepList(state, module));
    body.append(makeElement("p", "feather-line", "Finish every step to earn the " + module.badge.name + " feather."));
  }
  const button = makeElement("a", "button " + (status.kind === "todo" ? "button-quiet" : "button-primary"), action.label);
  button.href = action.href;
  body.append(button);

  stop.append(node, body);
  return stop;
}

// Draws the whole learning path into a container.
function renderPath(container, showSteps) {
  if (!container) return;
  const state = loadState();
  const list = makeElement("ol", "path");
  MODULES.forEach((module) => list.append(buildPathStop(state, module, showSteps)));
  container.replaceChildren(list);
}

// Fills the "Your next step" panel with the first unfinished step in the course.
function renderNextStep(container) {
  if (!container) return;
  const nextStep = getNextStep(loadState());
  const text = makeElement("div");

  if (!nextStep) {
    text.append(makeElement("h2", "", "You've finished every module"), makeElement("p", "", "Ember is a full Phoenix. Review any lesson whenever you like."));
    container.replaceChildren(text);
    return;
  }

  const verbs = { lesson: "Start ", activity: "Start ", quiz: "Take " };
  text.append(
    makeElement("h2", "", "Your next step"),
    makeElement("p", "", "Module " + nextStep.module.number + ": " + nextStep.module.title)
  );
  const label = verbs[nextStep.kind] + nextStep.label;
  const button = makeElement("a", "button button-primary", label.charAt(0).toUpperCase() + label.slice(1));
  button.href = getStepAddress(nextStep.module.id, nextStep.stepId);
  container.replaceChildren(text, button);
}

// Home page warm-up: five quick Myth or Fact cards. Nothing is saved and no XP is given.
function renderWarmup(container) {
  if (!container || typeof WARMUP_CARDS === "undefined") return;
  let index = 0;
  let right = 0;
  const missed = [];

  // Shows the current card with Myth and Fact buttons.
  function showWarmupCard() {
    const card = WARMUP_CARDS[index];
    const box = makeElement("div", "warmup-card");
    const feedback = makeElement("p", "tryit-feedback");
    feedback.setAttribute("aria-live", "polite");
    const buttons = makeElement("div", "sort-bins");
    const next = makeElement("div", "tryit-actions");
    [{ label: "Myth", isFact: false }, { label: "Fact", isFact: true }].forEach((option) => {
      buttons.append(makeButton("button button-quiet sort-bin", option.label, () => answer(option.isFact)));
    });
    box.append(makeElement("p", "tryit-progress", "Card " + (index + 1) + " of " + WARMUP_CARDS.length), makeElement("p", "warmup-statement", card.statement), buttons, feedback, next);
    container.replaceChildren(box);

    // Shows whether the answer was right, and why.
    function answer(saidFact) {
      const isRight = saidFact === card.isFact;
      if (isRight) right += 1;
      else missed.push(card.lesson);
      buttons.querySelectorAll("button").forEach((button) => { button.disabled = true; });
      feedback.dataset.kind = isRight ? "right" : "wrong";
      feedback.replaceChildren(makeElement("strong", "", (isRight ? "Right. " : "Not quite. ") + "It's a " + (card.isFact ? "fact. " : "myth. ")), makeElement("span", "", card.why));
      setPhoenixState(isRight ? "correct" : "retry");
      const isLast = index === WARMUP_CARDS.length - 1;
      next.append(makeButton("button button-primary", isLast ? "See your score" : "Next card", () => {
        if (isLast) showWarmupScore();
        else { index += 1; showWarmupCard(); }
      }));
    }
  }

  // Shows the score and points to Module 1.
  function showWarmupScore() {
    const box = makeElement("div", "warmup-card");
    const message = missed.length
      ? "Lessons " + Array.from(new Set(missed)).join(", ") + " bust the ones you missed."
      : "You know your stuff. The lessons go deeper than these cards.";
    const start = makeElement("a", "button button-primary", "Start lesson 1.1");
    start.href = getStepAddress("foundations", "lesson-1");
    const again = makeButton("button button-quiet", "Try the cards again", () => { index = 0; right = 0; missed.length = 0; showWarmupCard(); });
    const actions = makeElement("div", "actions");
    actions.append(start, again);
    box.append(makeElement("p", "warmup-statement", "You got " + right + " of " + WARMUP_CARDS.length + "."), makeElement("p", "", message), actions);
    container.replaceChildren(box);
  }

  showWarmupCard();
}

// Home page: the warm-up, the path preview, and "Continue learning" when there's saved progress.
function startHomePage() {
  if (typeof startAmbientEmbers === "function") startAmbientEmbers(document.querySelector(".hero"));
  renderWarmup(document.getElementById("warmup"));
  renderPath(document.getElementById("module-path"), false);
  const state = loadState();
  const startLink = document.getElementById("start-link");
  if (startLink && isCourseAddress(state.lastLocation) && getNextStep(state)) {
    startLink.textContent = "Continue learning";
    startLink.href = state.lastLocation;
  }
}

// Learning Hub page: the next step, then the full path with every step listed.
function startLearnPage() {
  renderNextStep(document.getElementById("next-step"));
  renderPath(document.getElementById("module-path"), true);
}

if (document.body.dataset.page === "home") startHomePage();
if (document.body.dataset.page === "learn") startLearnPage();
