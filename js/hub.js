// hub.js: the Learning Hub page (learn.html): the header band, What's next? with
// Ember's growth, the four track tiles and the course syllabus. Owner: Member B.
// renderNextStep, isCourseAddress, getModuleStatus and getModuleAction are also used
// by the Progress page, and renderPath by the home page, so their signatures stay.
// Every drawing is built with createElementNS and every word with textContent.

const HUB_QUIZ_QUESTIONS = 5;                        // matches QUIZ_LENGTH in quiz.js
const HUB_SVG_NS = "http://www.w3.org/2000/svg";

// Each track's short description, accent color and miniature drawing.
const HUB_TRACKS = {
  A: { note: "How AI works, then the AI Fluency Framework the rest of the course uses.", color: "var(--module-1)", draw: drawHubRings },
  B: { note: "Decide what to hand off to AI, then tell it clearly what you need.", color: "var(--tone-delegation)", draw: drawHubPromptStack },
  C: { note: "Check whether AI's work is any good, and use it in ways you can stand behind.", color: "var(--tone-discernment)", draw: drawHubMagnifier },
  D: { note: "See where AI is heading and how this course's skills help you keep up.", color: "var(--module-7)", draw: drawHubBranches }
};

let hubIdCount = 0;   // gives every drawing's clip and filter its own id


/* --------------------------------------------------------------------------
   Shared with other pages: keep these working exactly as before
   -------------------------------------------------------------------------- */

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

// Builds one stop on the home page's learning path: title, track, tagline and a progress bar.
// showSteps also adds the goal and the list of steps.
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

// Draws the home page's learning path into a container.
function renderPath(container, showSteps) {
  if (!container) return;
  const state = loadState();
  const list = makeElement("ol", "path");
  MODULES.forEach((module) => list.append(buildPathStop(state, module, showSteps)));
  container.replaceChildren(list);
}

// Fills the Progress page's "Your next step" panel with the first unfinished step in the course.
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


/* --------------------------------------------------------------------------
   Counting from the course data
   -------------------------------------------------------------------------- */

// Turns minutes into short text, like "38 min" or "1 h 18 min". The spaces are
// no-break spaces, so a time never splits across two lines.
function formatHubMinutes(minutes) {
  if (minutes < 60) return minutes + "\u00a0min";
  const rest = minutes % 60;
  return Math.floor(minutes / 60) + "\u00a0h" + (rest ? "\u00a0" + rest + "\u00a0min" : "");
}

// Adds up the minutes of a list of lessons.
function sumHubLessonMinutes(lessons) {
  return lessons.reduce((sum, lesson) => sum + (Number(lesson.minutes) || 0), 0);
}

// Lists the modules in one track, in course order.
function getHubTrackModules(letter) {
  return MODULES.filter((module) => module.track === letter);
}

// Lists the track letters that have at least one module, like A, B, C, D.
function getHubTrackLetters() {
  return Object.keys(TRACKS).filter((letter) => getHubTrackModules(letter).length > 0);
}

// Lists every lesson in a group of modules.
function getHubLessons(modules) {
  return modules.reduce((list, module) => list.concat(module.lessons), []);
}

// Writes "1 lesson" or "3 lessons", so counts read naturally.
function countHubWord(count, word) {
  return count + " " + word + (count === 1 ? "" : "s");
}

// Builds a short run of facts split by dots, like "12 min · Earns 10 XP". When the run wraps,
// the dot at the start of a new line is clipped away by hub.css.
function makeHubDotted(tag, className, parts) {
  const run = makeElement(tag, "hub-dotted " + className);
  const itemTag = tag === "ul" ? "li" : "span";
  parts.forEach((part) => run.append(makeElement(itemTag, "", part)));
  return run;
}

// Names a run of modules, like "Module 7" or "Modules 1–2".
function nameHubModuleRange(modules) {
  if (modules.length === 1) return "Module " + modules[0].number;
  return "Modules " + modules[0].number + "–" + modules[modules.length - 1].number;
}

// Counts the steps in a group of modules and how many are finished.
function countHubSteps(state, modules) {
  return modules.reduce((total, module) => ({
    done: total.done + getModuleStepsDone(state, module),
    all: total.all + getStepsInModule(module)
  }), { done: 0, all: 0 });
}

// True when the learner hasn't finished, tried or opened anything yet.
function isHubNewLearner(state) {
  return state.completedLessons.length === 0
    && state.completedActivities.length === 0
    && Object.keys(state.quizBest).length === 0
    && !isCourseAddress(state.lastLocation);
}


/* --------------------------------------------------------------------------
   Finding the step for What's next?
   -------------------------------------------------------------------------- */

// Reads the saved "last place" address and returns its module and step id, or null.
function readHubSavedSpot(state) {
  if (!isCourseAddress(state.lastLocation)) return null;
  const params = new URLSearchParams(state.lastLocation.split("?")[1] || "");
  const module = MODULES.find((item) => item.id === params.get("id"));
  const stepId = params.get("step");
  return module && stepId ? { module, stepId } : null;
}

// Describes one step of a module (a lesson, the activity or the quiz), or null if it doesn't exist.
function describeHubStep(module, stepId) {
  const index = module.lessons.findIndex((lesson) => lesson.id === stepId);
  if (index >= 0) return { module, stepId, kind: "lesson", lesson: module.lessons[index], number: module.number + "." + (index + 1) };
  if (stepId === "activity" && module.activity) return { module, stepId, kind: "activity" };
  if (stepId === "quiz") return { module, stepId, kind: "quiz" };
  return null;
}

// True if one step is already finished (a quiz counts once it is passed).
function isHubStepDone(state, step) {
  if (step.kind === "lesson") return isLessonDone(state, step.module.id, step.stepId);
  if (step.kind === "activity") return isActivityDone(state, step.module);
  return hasPassedQuiz(state, step.module.id);
}

// Finds the step for What's next?: the unfinished step the learner last opened, else the next
// open step in that module, else the first open step in the course. Null when all is done.
function getHubResumePoint(state) {
  const saved = readHubSavedSpot(state);
  if (saved) {
    const savedStep = describeHubStep(saved.module, saved.stepId);
    if (savedStep && !isHubStepDone(state, savedStep)) return { step: savedStep, resuming: true };
    const openInModule = getOpenStepInModule(state, saved.module);
    if (openInModule) return { step: describeHubStep(saved.module, openInModule.stepId), resuming: false };
  }
  const next = getNextStep(state);
  return next ? { step: describeHubStep(next.module, next.stepId), resuming: false } : null;
}

// Names a step the way a sentence needs it, like "lesson 1.2" or "the Module 1 quiz".
function nameHubStep(step) {
  if (step.kind === "lesson") return "lesson " + step.number;
  if (step.kind === "activity") return "the " + step.module.activity.title;
  return "the Module " + step.module.number + " quiz";
}

// Picks the words on the resume button, like "Continue lesson 1.2" or "Take the Module 3 quiz".
function getHubResumeLabel(point) {
  const name = nameHubStep(point.step);
  if (point.resuming) return (point.step.kind === "quiz" ? "Return to " : "Continue ") + name;
  return (point.step.kind === "quiz" ? "Take " : "Start ") + name;
}

// True when passing this quiz is the last step left, so it would earn the module's feather.
function hubQuizFinishesModule(state, step) {
  return step.kind === "quiz" && getModuleStepsDone(state, step.module) === getStepsInModule(step.module) - 1;
}


/* --------------------------------------------------------------------------
   Small drawing helpers (inline SVG, never innerHTML)
   -------------------------------------------------------------------------- */

// Makes a new id that no other drawing on the page uses, like "hub-lens-3".
function nextHubId(name) {
  hubIdCount += 1;
  return "hub-" + name + "-" + hubIdCount;
}

// Makes an empty decorative SVG drawing that screen readers skip.
function makeHubSvg(viewBox, className) {
  const svg = document.createElementNS(HUB_SVG_NS, "svg");
  svg.setAttribute("viewBox", viewBox);
  svg.setAttribute("class", className);
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  return svg;
}

// Adds one SVG shape, like a circle or a path, with its attributes, and returns it.
function addHubShape(parent, tag, attributes) {
  const shape = document.createElementNS(HUB_SVG_NS, tag);
  Object.keys(attributes).forEach((name) => shape.setAttribute(name, String(attributes[name])));
  parent.append(shape);
  return shape;
}

// Adds a short rounded bar that stands for a line of text in a drawing.
function addHubTextBar(parent, x, y, width, className) {
  return addHubShape(parent, "rect", { x, y, width, height: 4, rx: 2, class: className || "art-text" });
}

// Adds a small four-point spark, the course's sign for "the good part".
function addHubSpark(parent, x, y, size) {
  const s = size;
  const d = "M" + x + " " + (y - s) + " Q" + x + " " + y + " " + (x + s) + " " + y + " Q" + x + " " + y + " " + x + " " + (y + s)
    + " Q" + x + " " + y + " " + (x - s) + " " + y + " Q" + x + " " + y + " " + x + " " + (y - s) + "Z";
  return addHubShape(parent, "path", { d, class: "art-gold" });
}

// Track A drawing: four nested rings (AI, machine learning, generative AI, language models),
// each with a leader line out to its label.
function drawHubRings(svg) {
  const centerX = 60;
  const bottom = 94;
  [44, 33, 22, 11].forEach((radius, index) => {
    addHubShape(svg, "circle", { cx: centerX, cy: bottom - radius, r: radius, class: "art-ring art-ring-" + (index + 1) });
  });
  [6, 28, 50, 72].forEach((y, index) => {
    addHubShape(svg, "line", { x1: centerX, y1: y, x2: 116, y2: y, class: "art-leader" });
    addHubShape(svg, "circle", { cx: centerX, cy: y, r: 2, class: index === 3 ? "art-accent" : "art-ink" });
    addHubTextBar(svg, 121, y - 2, [30, 24, 28, 18][index], index === 3 ? "art-accent" : "art-text");
  });
  addHubSpark(svg, centerX, bottom - 11, 5);
}

// Track B drawing: a prompt card in front of two context sheets, with a send button.
function drawHubPromptStack(svg) {
  addHubShape(svg, "rect", { x: 50, y: 6, width: 88, height: 50, rx: 8, class: "art-sheet" });
  addHubTextBar(svg, 60, 14, 40);
  addHubTextBar(svg, 60, 22, 28);
  addHubShape(svg, "rect", { x: 38, y: 19, width: 88, height: 50, rx: 8, class: "art-sheet art-sheet-accent" });
  addHubShape(svg, "rect", { x: 98, y: 13, width: 22, height: 10, rx: 3, class: "art-accent" });
  addHubTextBar(svg, 48, 28, 44);
  addHubTextBar(svg, 48, 36, 30);
  addHubShape(svg, "rect", { x: 22, y: 36, width: 104, height: 58, rx: 10, class: "art-card" });
  addHubTextBar(svg, 33, 47, 62, "art-text-strong");
  addHubTextBar(svg, 33, 56, 74);
  addHubShape(svg, "rect", { x: 33, y: 64, width: 36, height: 7, rx: 3.5, class: "art-accent" });
  addHubTextBar(svg, 74, 65.5, 30);
  addHubTextBar(svg, 33, 80, 26);
  addHubShape(svg, "line", { x1: 62, y1: 75, x2: 62, y2: 87, class: "art-caret" });
  addHubShape(svg, "circle", { cx: 110, cy: 81, r: 8.5, class: "art-action" });
  addHubShape(svg, "path", { d: "M107 77 L112 81 L107 85", class: "art-on-action" });
  addHubSpark(svg, 134, 74, 5);
}

// Track C drawing: a page of text with one checked line, and a magnifier over it.
function drawHubMagnifier(svg) {
  const clipId = nextHubId("lens");
  const defs = addHubShape(svg, "defs", {});
  const clip = addHubShape(defs, "clipPath", { id: clipId });
  addHubShape(clip, "circle", { cx: 98, cy: 50, r: 21 });

  addHubShape(svg, "rect", { x: 14, y: 8, width: 100, height: 84, rx: 8, class: "art-card" });
  [[24, 64], [36, 52], [60, 46], [72, 58]].forEach((line) => addHubTextBar(svg, 26, line[0] - 2, line[1]));
  addHubShape(svg, "path", { d: "M24 48 l4 4 l8 -9", class: "art-check" });
  addHubShape(svg, "rect", { x: 40, y: 45.5, width: 58, height: 5, rx: 2.5, class: "art-accent" });
  addHubTextBar(svg, 26, 82, 40);

  addHubShape(svg, "line", { x1: 114, y1: 66, x2: 134, y2: 86, class: "art-handle" });
  addHubShape(svg, "circle", { cx: 98, cy: 50, r: 24, class: "art-lens" });
  const zoom = addHubShape(svg, "g", { "clip-path": "url(#" + clipId + ")" });
  addHubShape(zoom, "rect", { x: 70, y: 26, width: 60, height: 7, rx: 3.5, class: "art-text" });
  addHubShape(zoom, "path", { d: "M78 50 l6 6 l12 -13", class: "art-check art-check-big" });
  addHubShape(zoom, "rect", { x: 100, y: 45, width: 30, height: 10, rx: 5, class: "art-accent" });
  addHubShape(zoom, "rect", { x: 70, y: 67, width: 52, height: 7, rx: 3.5, class: "art-text" });
  addHubShape(svg, "circle", { cx: 98, cy: 50, r: 21, class: "art-lens-rim" });
}

// Track D drawing: one path that forks three ways, with the brightest branch leading to a spark.
function drawHubBranches(svg) {
  addHubShape(svg, "path", { d: "M14 82 C34 82 44 70 62 62", class: "art-route" });
  addHubShape(svg, "path", { d: "M62 62 C86 60 110 56 136 56", class: "art-route art-route-thin" });
  addHubShape(svg, "path", { d: "M62 62 C84 70 104 86 130 88", class: "art-route art-route-future" });
  addHubShape(svg, "path", { d: "M62 62 C84 52 98 26 128 20", class: "art-route art-route-accent" });
  addHubShape(svg, "circle", { cx: 14, cy: 82, r: 5, class: "art-ink" });
  addHubShape(svg, "circle", { cx: 62, cy: 62, r: 5, class: "art-node" });
  addHubShape(svg, "circle", { cx: 136, cy: 56, r: 4, class: "art-node art-node-thin" });
  addHubShape(svg, "circle", { cx: 130, cy: 88, r: 3.5, class: "art-node art-node-future" });
  addHubShape(svg, "circle", { cx: 136, cy: 18, r: 10, class: "art-accent-ring" });
  addHubSpark(svg, 136, 18, 6);
}

// Makes one track's miniature drawing at the given size class.
function makeHubTrackArt(letter, className) {
  const svg = makeHubSvg("0 0 160 100", "track-art " + className);
  HUB_TRACKS[letter].draw(svg);
  return svg;
}

// Draws a small feather: filled in the module's color when earned, an outline when not.
function makeHubFeather(earned) {
  const svg = makeHubSvg("0 0 24 24", "hub-feather" + (earned ? " is-earned" : ""));
  addHubShape(svg, "path", { d: "M20.5 3.5c-7.2.6-12.6 5.5-13.6 13.1l-.4 3 2.9-.6C16.8 17.6 20.6 11 20.5 3.5z", class: "hub-feather-vane" });
  addHubShape(svg, "path", { d: "M4 21 L15 9.5", class: "hub-feather-shaft" });
  return svg;
}

// Draws the small arrow that shows a syllabus row can open and close.
function makeHubChevron() {
  const svg = makeHubSvg("0 0 24 24", "hub-chevron");
  addHubShape(svg, "path", { d: "M6 9l6 6 6-6" });
  return svg;
}


/* --------------------------------------------------------------------------
   Header band
   -------------------------------------------------------------------------- */

// Draws the still bronze curve in the header band, shown until (or unless) the live backdrop starts.
function drawHubBandCurve(band) {
  const svg = makeHubSvg("0 0 1000 300", "hub-band-curve");
  svg.setAttribute("preserveAspectRatio", "none");
  const blurId = nextHubId("glow");
  const filter = addHubShape(addHubShape(svg, "defs", {}), "filter", { id: blurId, x: "-10%", y: "-60%", width: "120%", height: "220%" });
  addHubShape(filter, "feGaussianBlur", { stdDeviation: 12 });
  const curve = "M300 340 C470 300 590 205 735 150 S930 66 1040 28";
  addHubShape(svg, "path", { d: curve, class: "hub-curve-glow", filter: "url(#" + blurId + ")", pathLength: 1 });
  addHubShape(svg, "path", { d: curve, class: "hub-curve-body", pathLength: 1 });
  addHubShape(svg, "path", { d: curve, class: "hub-curve-edge", pathLength: 1 });
  band.prepend(svg);
}

// Starts the live molten backdrop (from backdrop.js) behind the band, if that file is loaded.
function startHubBackdrop(band) {
  if (typeof startMoltenBackdrop !== "function") return;
  try {
    if (startMoltenBackdrop(band, { quiet: true })) band.dataset.backdrop = "live";
  } catch (error) {
    // The live backdrop failed to start; the still curve stays in place.
  }
}

// Fills the band's facts row: modules, tracks, lessons and lesson time, all counted from the data.
function renderHubFacts(list) {
  if (!list) return;
  const lessons = getHubLessons(MODULES);
  const facts = [
    [String(MODULES.length), "modules"],
    [String(getHubTrackLetters().length), "tracks"],
    [String(lessons.length), "lessons"],
    [formatHubMinutes(sumHubLessonMinutes(lessons)), "of lessons"]
  ];
  list.replaceChildren(...facts.map((fact) => {
    const item = makeElement("li", "hub-fact");
    item.append(makeElement("strong", "", fact[0]), document.createTextNode(" " + fact[1]));
    return item;
  }));
}

// Sets up the header band: the still curve, the live backdrop and the facts.
function renderHubBand() {
  const band = document.getElementById("hub-band");
  if (!band) return;
  drawHubBandCurve(band);
  startHubBackdrop(band);
  renderHubFacts(document.getElementById("hub-facts"));
}


/* --------------------------------------------------------------------------
   What's next?
   -------------------------------------------------------------------------- */

// Builds the line above the next step: which module and track it belongs to.
function buildHubModuleLine(module) {
  const line = makeElement("p", "hub-resume-module");
  line.style.setProperty("--module-color", "var(--module-" + module.number + ")");
  const dot = makeElement("span", "hub-dot");
  dot.setAttribute("aria-hidden", "true");
  line.append(dot, makeElement("strong", "", "Module " + module.number + ": " + module.title),
    makeElement("span", "hub-resume-track", "Track " + module.track + ": " + TRACKS[module.track]));
  return line;
}

// Lists the facts under the next step: time, topic and XP for a lesson; size and pass mark for a quiz.
function getHubNextFacts(state, step) {
  if (step.kind === "lesson") return [step.lesson.minutes + " min", step.lesson.topic, "Earns " + XP_PER_LESSON + " XP"];
  if (step.kind === "activity") return ["Hands-on activity", "Earns " + XP_PER_ACTIVITY + " XP"];
  const facts = [HUB_QUIZ_QUESTIONS + " questions", "Pass with " + PASSING_SCORE];
  facts.push(hubQuizFinishesModule(state, step) ? "Earns the " + step.module.badge.name + " feather" : "First pass earns " + XP_PER_QUIZ_PASS + " XP");
  return facts;
}

// Builds the next step itself: a short label, its number, its title and its facts.
function buildHubNextBlock(state, point) {
  const step = point.step;
  const block = makeElement("div", "hub-next");
  block.style.setProperty("--module-color", "var(--module-" + step.module.number + ")");
  let label = "Up next";
  if (point.resuming) label = "Pick up where you left off";
  else if (isHubNewLearner(state)) label = "Your first lesson";
  const kinds = { lesson: "Lesson " + step.number, activity: "Activity", quiz: "Module " + step.module.number + " quiz" };
  const titles = { lesson: step.lesson && step.lesson.title, activity: step.module.activity && step.module.activity.title, quiz: "Check what you learned" };

  const title = makeElement("p", "hub-next-title");
  title.append(makeElement("span", "hub-next-kind", kinds[step.kind]), makeElement("span", "hub-next-name", titles[step.kind]));
  const facts = makeHubDotted("ul", "hub-next-facts", getHubNextFacts(state, step));
  block.append(makeElement("p", "hub-next-label", label), title, facts);
  return block;
}

// Builds the one primary action and a quieter link to the module's row in the syllabus.
function buildHubResumeActions(point) {
  const actions = makeElement("div", "hub-resume-actions");
  const primary = makeElement("a", "button button-primary hub-resume-button");
  primary.href = getStepAddress(point.step.module.id, point.step.stepId);
  const arrow = makeElement("span", "hub-arrow", "→");
  arrow.setAttribute("aria-hidden", "true");
  const label = getHubResumeLabel(point);
  primary.append(document.createTextNode(label.charAt(0).toUpperCase() + label.slice(1)), arrow);
  const syllabusLink = makeElement("a", "hub-text-link", "See Module " + point.step.module.number + " in the syllabus");
  syllabusLink.href = "#module-" + point.step.module.id;
  actions.append(primary, syllabusLink);
  return actions;
}

// Builds the strip of all modules, so the learner sees where the current one sits on the path.
function buildHubPath(state, currentModule) {
  const list = makeElement("ol", "hub-path");
  list.setAttribute("aria-label", "All " + MODULES.length + " modules in order");
  MODULES.forEach((module, index) => {
    const status = getModuleStatus(state, module);
    const isHere = module === currentModule;
    const item = makeElement("li", "hub-path-stop");
    item.dataset.status = status.kind;
    if (index > 0 && MODULES[index - 1].track !== module.track) item.dataset.newTrack = "true";
    if (isHere) item.setAttribute("aria-current", "step");
    item.style.setProperty("--module-color", "var(--module-" + module.number + ")");
    const dot = makeElement("span", "hub-path-dot", status.kind === "done" ? "✓" : String(module.number));
    dot.setAttribute("aria-hidden", "true");
    const words = "Module " + module.number + ", " + module.title + ": " + status.word.toLowerCase() + (isHere ? ", you are here" : "");
    item.append(dot, makeElement("span", "visually-hidden", words));
    list.append(item);
  });
  return list;
}

// Builds "Where Module 1 fits": the module strip and a line with the real counts.
function buildHubFit(state, module) {
  const fit = makeElement("div", "hub-fit");
  if (!module) {
    fit.append(makeElement("p", "hub-fit-label", "Every module, done"), buildHubPath(state, null));
    return fit;
  }
  const steps = countHubSteps(state, [module]);
  const caption = makeHubDotted("p", "hub-fit-caption", ["Module " + module.number + " of " + MODULES.length, steps.done + " of " + steps.all + " steps done"]);
  fit.append(makeElement("p", "hub-fit-label", "Where Module " + module.number + " fits"), buildHubPath(state, module), caption);
  return fit;
}

// Builds the finished-course version of What's next?, with a link to the learner's journey.
function buildHubAllDone(state) {
  const block = makeElement("div", "hub-next");
  const title = makeElement("p", "hub-next-title");
  title.append(makeElement("span", "hub-next-kind", "All " + MODULES.length + " modules"), makeElement("span", "hub-next-name", "You've finished every module"));
  const note = makeElement("p", "hub-next-note", "Every lesson, activity and quiz is done. Review any of them whenever you like.");
  block.append(makeElement("p", "hub-next-label", "Course complete"), title, note);
  const actions = makeElement("div", "hub-resume-actions");
  const primary = makeElement("a", "button button-primary hub-resume-button", "See your journey");
  primary.href = "progress.html";
  actions.append(primary);
  return [block, actions, buildHubFit(state, null)];
}

// Picks Ember's one short line, pointing at the resume action with real names and numbers.
function getHubEmberLine(state, point) {
  if (!point) return "You finished the whole course. I'm proud of you!";
  const step = point.step;
  if (isHubNewLearner(state) && step.kind === "lesson") return "Start here! Lesson " + step.number + " takes about " + step.lesson.minutes + " minutes.";
  if (step.kind === "lesson") {
    if (point.resuming) return "Welcome back. Lesson " + step.number + " is right where you left it.";
    return "Lesson " + step.number + " is next. It takes about " + step.lesson.minutes + " minutes.";
  }
  if (step.kind === "activity") return "Time to practice. The " + step.module.activity.title + " is next.";
  if (hubQuizFinishesModule(state, step)) return "Quiz time. Pass it to earn the " + step.module.badge.name + " feather.";
  return "Quiz time. Get " + PASSING_SCORE + " of " + HUB_QUIZ_QUESTIONS + " right to pass.";
}

// Builds Ember's growth: stage name, total XP and a labeled meter to the next stage.
function buildHubGrowth(state) {
  const stage = getStage(state);
  const next = getNextStage(state);
  const xp = getXP(state);
  const growth = makeElement("div", "hub-growth");

  const title = makeElement("h3", "hub-growth-title");
  title.append(document.createTextNode("Ember is a "), makeElement("strong", "", stage.name));
  const detail = makeElement("p", "hub-growth-detail", xp + " XP · Stage " + stage.number + " of " + STAGES.length);

  const from = getStageMinXP(stage);
  const to = next ? getStageMinXP(next) : from;
  const meter = next
    ? makeMeter("meter hub-growth-meter", "XP toward " + next.name, xp - from, to - from)
    : makeMeter("meter hub-growth-meter", "Ember is fully grown", 1, 1);
  if (next) meter.setAttribute("aria-valuetext", (xp - from) + " of " + (to - from) + " XP");
  const remaining = makeElement("p", "hub-growth-next", next ? (to - xp) + " XP to " + next.name : "Fully grown");

  const link = makeElement("a", "hub-text-link", "See Ember's growth");
  link.href = "progress.html";
  growth.append(title, detail, meter, remaining, link);
  return growth;
}

// Builds Ember's side of What's next?: a larger Ember, the line he says and his growth meter.
function buildHubEmberZone(zone, state, point) {
  const perch = makeElement("div", "hub-ember-perch");
  perch.append(makeEmberImage("hub-ember", 144));
  const bubble = makeElement("p", "hub-bubble");
  bubble.append(makeElement("span", "visually-hidden", "Ember says: "), document.createTextNode(getHubEmberLine(state, point)));
  zone.replaceChildren(perch, bubble, buildHubGrowth(state));
}

// Fills What's next?: the real next or resumable step, one action, the module path and Ember.
function renderHubResume(state, point) {
  const main = document.getElementById("hub-resume-main");
  const zone = document.getElementById("hub-ember-zone");
  if (!main || !zone) return;
  const heading = document.getElementById("whats-next-title") || makeElement("h2", "", "What's next?");
  if (point) {
    main.replaceChildren(heading, buildHubModuleLine(point.step.module), buildHubNextBlock(state, point), buildHubResumeActions(point), buildHubFit(state, point.step.module));
  } else {
    main.replaceChildren(heading, ...buildHubAllDone(state));
  }
  buildHubEmberZone(zone, state, point);
}

// Has Ember point toward the resume action once, unless he is already waving hello after the opening.
function pointHubEmber() {
  if (typeof setPhoenixState !== "function" || document.documentElement.classList.contains("arrived")) return;
  setTimeout(() => setPhoenixState("guide"), 450);
}


/* --------------------------------------------------------------------------
   Track tiles
   -------------------------------------------------------------------------- */

// Describes a track's progress in a few words, like "3 of 9 steps done".
function describeHubTrackProgress(steps) {
  if (steps.done === steps.all) return { kind: "done", text: "✓ Track complete" };
  if (steps.done > 0) return { kind: "current", text: steps.done + " of " + steps.all + " steps done" };
  return { kind: "todo", text: "Not started" };
}

// Lists a track's size, like "Modules 1–2", "6 lessons", "1 h 18 min".
function describeHubTrackSize(modules) {
  const lessons = getHubLessons(modules);
  return [nameHubModuleRange(modules), countHubWord(lessons.length, "lesson"), formatHubMinutes(sumHubLessonMinutes(lessons))];
}

// Builds one track tile: its drawing, name, size and progress. It jumps to that track's syllabus.
function buildHubTile(letter, state, currentModule) {
  const modules = getHubTrackModules(letter);
  const progress = describeHubTrackProgress(countHubSteps(state, modules));
  const tile = makeElement("a", "hub-tile");
  tile.href = "#track-" + letter.toLowerCase();
  tile.dataset.status = progress.kind;
  tile.style.setProperty("--track-color", HUB_TRACKS[letter].color);

  const art = makeElement("span", "hub-tile-art");
  art.append(makeHubTrackArt(letter, "track-art-tile"));
  const topLine = makeElement("span", "hub-tile-topline");
  topLine.append(makeElement("span", "hub-tile-letter", "Track " + letter));
  if (currentModule && currentModule.track === letter) {
    tile.dataset.here = "true";
    topLine.append(makeElement("span", "hub-here", "You're here"));
  }
  const text = makeElement("span", "hub-tile-text");
  text.append(
    topLine,
    makeElement("span", "hub-tile-name", TRACKS[letter]),
    makeHubDotted("span", "hub-tile-size", describeHubTrackSize(modules)),
    makeElement("span", "hub-tile-status", progress.text)
  );
  tile.append(art, text);
  return tile;
}

// Draws the four track tiles above the syllabus.
function renderHubTiles(state, currentModule) {
  const nav = document.getElementById("hub-tiles");
  if (!nav) return;
  nav.replaceChildren(...getHubTrackLetters().map((letter) => buildHubTile(letter, state, currentModule)));
}


/* --------------------------------------------------------------------------
   Course syllabus
   -------------------------------------------------------------------------- */

// Builds the marker beside a module's title: Start here, Continue here, Complete or In progress.
function buildHubMarker(state, module, status, isCurrent) {
  if (isCurrent) {
    const word = getModuleStepsDone(state, module) > 0 ? "Continue here" : "Start here";
    return makeElement("span", "hub-marker hub-marker-current", word);
  }
  if (status.kind === "done") return makeElement("span", "hub-marker hub-marker-done", "✓ Complete");
  if (status.kind === "current") return makeElement("span", "hub-marker hub-marker-progress", "◐ In progress");
  return null;
}

// Lists what a module contains, like "3 lessons (38 min)", "Training Lab", "Quiz".
function describeHubModuleSize(module) {
  const parts = [countHubWord(module.lessons.length, "lesson") + " (" + formatHubMinutes(sumHubLessonMinutes(module.lessons)) + ")"];
  if (module.activity) parts.push(module.activity.title);
  parts.push("Quiz");
  return parts;
}

// Builds a module's feather line: its icon and whether it is earned yet.
function buildHubFeatherNote(module, earned, className) {
  const note = makeElement("span", className);
  note.append(makeHubFeather(earned), makeElement("span", "", earned ? module.badge.name + " feather earned" : "Earns the " + module.badge.name + " feather"));
  return note;
}

// Builds the always-visible row of a module: number, title, marker, tagline, size, progress and feather.
function buildHubModuleSummary(state, module, status, isCurrent) {
  const summary = makeElement("summary", "hub-module-summary");
  const number = makeElement("span", "hub-module-number", String(module.number));
  number.setAttribute("aria-hidden", "true");

  const main = makeElement("span", "hub-module-main");
  const titleLine = makeElement("span", "hub-module-titleline");
  const title = makeElement("span", "hub-module-title");
  title.append(makeElement("span", "visually-hidden", "Module " + module.number + ": "), document.createTextNode(module.title));
  titleLine.append(title);
  const marker = buildHubMarker(state, module, status, isCurrent);
  if (marker) titleLine.append(marker);

  const steps = countHubSteps(state, [module]);
  const progress = makeElement("span", "hub-module-progress");
  const meter = makeMeter("meter hub-module-meter", "Module " + module.number + " steps done", steps.done, steps.all);
  meter.setAttribute("aria-hidden", "true");   // the words beside it say the same thing inside the row's button
  progress.append(meter, makeElement("span", "", steps.done + " of " + steps.all + " steps"));

  const facts = makeElement("span", "hub-module-facts");
  facts.append(makeHubDotted("span", "hub-module-size", describeHubModuleSize(module)), progress,
    buildHubFeatherNote(module, isModuleComplete(state, module), "hub-module-feather"));
  if (module.competency && COMPETENCIES[module.competency]) {
    facts.append(makeElement("span", "hub-chip", COMPETENCIES[module.competency].name));
  }

  main.append(titleLine, makeElement("span", "hub-module-tagline", module.tagline), facts);
  summary.append(number, main, makeHubChevron());
  return summary;
}

// Lists a module's steps in order, each with its title, details and whether it's done.
function getHubStepRows(state, module) {
  const rows = module.lessons.map((lesson, index) => ({
    stepId: lesson.id,
    number: module.number + "." + (index + 1),
    name: lesson.title,
    detail: lesson.topic,
    time: lesson.minutes + " min",
    state: isLessonDone(state, module.id, lesson.id) ? "done" : ""
  }));
  if (module.activity) {
    rows.push({ stepId: "activity", number: "", name: module.activity.title, detail: "Hands-on activity", time: "", state: isActivityDone(state, module) ? "done" : "" });
  }
  const best = state.quizBest[module.id] || 0;
  let quizState = "";
  if (hasPassedQuiz(state, module.id)) quizState = "passed";
  else if (best > 0) quizState = "tried";
  rows.push({ stepId: "quiz", number: "", name: "Module " + module.number + " quiz", detail: HUB_QUIZ_QUESTIONS + " questions · pass with " + PASSING_SCORE, time: "", state: quizState, best });
  return rows;
}

// Picks the words at the end of a step row, like "Done", "Passed", "Best 3 of 5" or "Up next".
function getHubStepWord(row, isNext) {
  if (row.state === "done") return { kind: "done", text: "✓ Done" };
  if (row.state === "passed") return { kind: "done", text: "✓ Passed" };
  if (isNext) return { kind: "next", text: "Up next" };
  if (row.state === "tried") return { kind: "tried", text: "Best " + row.best + " of " + HUB_QUIZ_QUESTIONS };
  return null;
}

// Builds one step row: a link to the real lesson, activity or quiz.
function buildHubStepRow(module, row, isNext) {
  const item = makeElement("li");
  const link = makeElement("a", "hub-step");
  link.href = getStepAddress(module.id, row.stepId);
  link.dataset.state = row.state || (isNext ? "next" : "todo");
  if (isNext) link.setAttribute("aria-current", "step");

  const icon = makeElement("span", "hub-step-icon", row.state === "done" || row.state === "passed" ? "✓" : (isNext ? "→" : "○"));
  icon.setAttribute("aria-hidden", "true");
  const text = makeElement("span", "hub-step-text");
  const name = makeElement("span", "hub-step-name");
  if (row.number) name.append(makeElement("span", "hub-step-number", row.number));
  name.append(document.createTextNode(row.name));
  text.append(name, makeElement("span", "hub-step-detail", row.detail));
  link.append(icon, text);
  if (row.time) link.append(makeElement("span", "hub-step-time", row.time));
  const word = getHubStepWord(row, isNext);
  if (word) link.append(makeElement("span", "hub-step-word hub-step-word-" + word.kind, word.text));
  item.append(link);
  return item;
}

// Builds the part of a module row that opens: the goal, every step, the feather and the module action.
function buildHubModuleBody(state, module, nextStepId) {
  const body = makeElement("div", "hub-module-body");
  const list = makeElement("ol", "hub-steps");
  list.setAttribute("aria-label", "Module " + module.number + " steps");
  getHubStepRows(state, module).forEach((row) => list.append(buildHubStepRow(module, row, row.stepId === nextStepId)));

  const steps = countHubSteps(state, [module]);
  const earned = isModuleComplete(state, module);
  const footNote = makeElement("p", "hub-module-foot-note");
  const featherWords = earned
    ? "You earned the " + module.badge.name + " feather."
    : "Finish all " + steps.all + " steps to earn the " + module.badge.name + " feather.";
  footNote.append(makeHubFeather(earned), makeElement("span", "", featherWords));

  const action = getModuleAction(state, module);
  const button = makeElement("a", "button button-quiet hub-module-action", action.label);
  button.href = action.href;
  const foot = makeElement("div", "hub-module-foot");
  foot.append(footNote, button);

  body.append(makeElement("p", "hub-module-objective", module.objective), list, foot);
  return body;
}

// Builds one expandable module row. The current module starts open and highlighted.
function buildHubModuleRow(state, module, point) {
  const isCurrent = Boolean(point) && point.step.module === module;
  const status = getModuleStatus(state, module);
  const item = makeElement("li", "hub-module-item");
  const details = makeElement("details", "hub-module");
  details.id = "module-" + module.id;
  details.dataset.status = status.kind;
  details.style.setProperty("--module-color", "var(--module-" + module.number + ")");
  if (isCurrent) {
    details.dataset.current = "true";
    details.open = true;
  }
  details.append(buildHubModuleSummary(state, module, status, isCurrent), buildHubModuleBody(state, module, isCurrent ? point.step.stepId : ""));
  item.append(details);
  return item;
}

// Builds one track's group in the syllabus: its drawing and description, then its module rows.
function buildHubTrackGroup(letter, state, point) {
  const modules = getHubTrackModules(letter);
  const id = "track-" + letter.toLowerCase();
  const group = makeElement("section", "hub-track");
  group.id = id;
  group.setAttribute("aria-labelledby", id + "-title");
  group.style.setProperty("--track-color", HUB_TRACKS[letter].color);

  const head = makeElement("div", "hub-track-head");
  const art = makeElement("span", "hub-track-art");
  art.append(makeHubTrackArt(letter, "track-art-small"));
  const heading = makeElement("h3", "hub-track-title");
  heading.id = id + "-title";
  heading.append(makeElement("span", "hub-track-letter", "Track " + letter), makeElement("span", "hub-track-name", TRACKS[letter]));
  const steps = countHubSteps(state, modules);
  const text = makeElement("div", "hub-track-text");
  const progress = describeHubTrackProgress(steps);
  const size = makeElement("p", "hub-track-size");
  size.append(makeHubDotted("span", "", describeHubTrackSize(modules)), makeElement("span", "hub-track-progress hub-track-progress-" + progress.kind, progress.text));
  text.append(heading, makeElement("p", "hub-track-note", HUB_TRACKS[letter].note), size);
  head.append(art, text);

  const list = makeElement("ol", "hub-module-list");
  modules.forEach((module) => list.append(buildHubModuleRow(state, module, point)));
  group.append(head, list);
  return group;
}

// Draws the syllabus intro and every track group.
function renderHubSyllabus(state, point) {
  const intro = document.getElementById("syllabus-intro");
  const first = getHubTrackModules(getHubTrackLetters()[0]);
  if (intro && first.length) {
    const names = first.map((module) => module.number).join(" and ");
    intro.textContent = "Every module is open and ends in a quiz. " + (first.length > 1 ? "Modules " : "Module ") + names + " make the rest easier.";
  }
  const tracks = document.getElementById("hub-tracks");
  if (tracks) tracks.replaceChildren(...getHubTrackLetters().map((letter) => buildHubTrackGroup(letter, state, point)));
}

// Opens the module row named in the address (like #module-delegation), so a link lands on it open.
function openHubModuleFromHash() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!id.startsWith("module-")) return;
  const row = document.getElementById(id);
  if (row && row.tagName === "DETAILS") row.open = true;
}


/* --------------------------------------------------------------------------
   Start
   -------------------------------------------------------------------------- */

// Learning Hub page: the band, What's next?, the track tiles and the syllabus, all from saved progress.
function startLearnPage() {
  const state = loadState();
  const point = getHubResumePoint(state);
  const currentModule = point ? point.step.module : null;
  renderHubBand();
  renderHubResume(state, point);
  renderHubTiles(state, currentModule);
  renderHubSyllabus(state, point);
  openHubModuleFromHash();
  window.addEventListener("hashchange", openHubModuleFromHash);
  pointHubEmber();
}

if (document.body.dataset.page === "learn") startLearnPage();
