// hub.js: draws the learning path and the "next step" panel. Used on the
// Home, Learning Hub and Progress pages. Owner: Member B.

// Only addresses inside the course can be used for "Continue learning".
function isCourseAddress(address) {
  return typeof address === "string" && address.startsWith("module.html?");
}

// Describes where a module stands, as an icon, a word and a detail.
function getModuleStatus(state, module) {
  const stepsDone = getModuleStepsDone(state, module);
  if (stepsDone === STEPS_PER_MODULE) {
    return { kind: "done", icon: "✓", word: "Complete", detail: "All 5 steps done" };
  }
  if (stepsDone > 0) {
    return { kind: "current", icon: "◐", word: "In progress", detail: stepsDone + " of 5 steps done" };
  }
  return { kind: "todo", icon: "○", word: "Not started", detail: "3 lessons, an activity and a quiz" };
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

// Builds a status line: icon, word and detail, so color is never the only clue.
function buildStatusLine(status) {
  const line = makeElement("p", "status status-" + status.kind);
  const icon = makeElement("span", "status-icon", status.icon);
  icon.setAttribute("aria-hidden", "true");
  line.append(icon, makeElement("span", "", status.word));
  if (status.detail) line.append(makeElement("span", "status-detail", "(" + status.detail + ")"));
  return line;
}

// Lists a module's five steps, each marked Done or Not done.
function buildStepList(state, module) {
  const list = makeElement("ul", "step-list");
  const steps = module.lessons.map((lesson, index) => ({
    name: "Lesson " + module.number + "." + (index + 1) + ": " + lesson.title,
    done: isLessonDone(state, module.id, lesson.id)
  }));
  steps.push({ name: "Activity: " + module.activity.title, done: isActivityDone(state, module) });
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

// Builds one stop on the learning path. showSteps adds the list of five steps.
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
    makeElement("h3", "", "Module " + module.number + ": " + module.title),
    makeElement("p", "path-track", "Track " + module.track + ": " + TRACKS[module.track]),
    makeElement("p", "", module.objective),
    buildStatusLine(status)
  );
  if (showSteps) {
    body.append(buildStepList(state, module));
    body.append(makeElement("p", "feather-line", "Finish all five steps to earn the " + module.badge.name + " feather."));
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

// Home page: the path preview, and "Continue learning" when there's saved progress.
function startHomePage() {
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
