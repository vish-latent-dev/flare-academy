// lesson-player.js: runs module.html. It reads which module and step to show
// from the address (module.html?id=foundations&step=lesson-2), then builds the
// breadcrumbs, the step list and the step itself. Owners: Member B (logic)
// and Member A (look).
//
// Stage 0: the step area shows the step's title and an "In development" note.
// Stage 2 replaces that with the Aha Arc cards from documentation/lesson-experience.md.

const STEP_IDS = ["lesson-1", "lesson-2", "lesson-3", "activity", "quiz"];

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
    const number = module.number + "." + (index + 1);
    return { id: stepId, kind: "lesson", title: lesson.title, subtitle: lesson.topic, label: "Lesson " + number };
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
  const nav = document.getElementById("breadcrumbs");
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
  nav.replaceChildren(list);
}

// Shows the module's title, objective and track in the sky band.
function renderModuleHead(module) {
  document.getElementById("module-title").textContent = "Module " + module.number + ": " + module.title;
  document.getElementById("module-objective").textContent = module.objective;
}

// Builds the step list, like "Lesson 2 of 3 in Module 1", with Done, Current or Not started on each step.
function renderStepNavigator(state, module, step) {
  const nav = document.getElementById("step-nav");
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
    const stateWord = isCurrent ? "Current" : (done ? "Done" : "Not started");
    link.append(icon, makeElement("span", "step-name", info.label + ": " + info.title), makeElement("span", "step-state", stateWord));

    const item = makeElement("li");
    item.append(link);
    list.append(item);
  });

  nav.replaceChildren(makeElement("p", "step-nav-title", title), list);
}

// Shows the current step. For now: its title and an honest "In development" note.
function renderStepArea(module, step) {
  const area = document.getElementById("step-area");
  const card = makeElement("article", "step-card");
  const notes = {
    lesson: "This lesson's hands-on cards are being built.",
    activity: "The " + module.activity.title + " is being built.",
    quiz: "This quiz is being built."
  };
  const note = makeElement("p", "in-development");
  note.append(makeElement("strong", "", "In development"), makeElement("span", "", notes[step.kind]));

  card.append(
    makeElement("p", "step-number", step.label),
    makeElement("h2", "", step.title),
    makeElement("p", "", step.subtitle),
    note
  );
  area.replaceChildren(card, buildStepButtons(module, step));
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

  let next;
  if (index < STEP_IDS.length - 1) {
    next = makeElement("a", "button button-primary", "Next: " + describeStep(module, STEP_IDS[index + 1]).label);
    next.href = getStepAddress(module.id, STEP_IDS[index + 1]);
  } else {
    const nextModule = MODULES.find((item) => item.number === module.number + 1);
    next = makeElement("a", "button button-primary", nextModule ? "Next: Module " + nextModule.number : "Back to the Learning Hub");
    next.href = nextModule ? getStepAddress(nextModule.id, "lesson-1") : "learn.html";
  }
  row.append(next);
  return row;
}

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

// Starts the module page: check the address, then draw everything.
function startModulePage() {
  const route = readRoute();
  const module = findModule(route.moduleId);
  if (!module || !STEP_IDS.includes(route.stepId)) {
    renderNotFound();
    return;
  }

  const step = describeStep(module, route.stepId);
  const state = loadState();
  document.title = step.label + ": " + step.title + " | Phoenix AI";
  renderBreadcrumbs(module, step);
  renderModuleHead(module);
  renderStepNavigator(state, module, step);
  renderStepArea(module, step);
  recordLastLocation(getStepAddress(module.id, step.id));
}

startModulePage();
