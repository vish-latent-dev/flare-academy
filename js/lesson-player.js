// lesson-player.js: runs module.html. It reads which module and step to show from
// the address (module.html?id=discernment&step=lesson-2), draws the module outline
// in the side rail, then plays the step: a lesson as one organized page, the
// module's activity, or its quiz. Owners: Member B (logic) and Member A (look).
//
// A lesson page, top to bottom: In this lesson (goals and a guess), the taught
// sections (each with a diagram, a callout and a quick check), Try it, the aha,
// key takeaways, an exercise, reflection questions, sources and What's next.

const CALLOUT_TITLES = { example: "For example", tip: "Tip", watch: "Watch out" };

let player = null;   // the step on screen: its module, step, lesson memory and page parts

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

/* ---------- The page head: breadcrumbs, title and chips ---------- */

// Builds the breadcrumbs: Learn / Module 5: Discernment / Lesson 5.1.
function renderBreadcrumbs(module, step) {
  const list = makeElement("ol");
  const hubItem = makeElement("li");
  const hubLink = makeElement("a", "", "Learn");
  hubLink.href = "learn.html";
  hubItem.append(hubLink);
  const moduleItem = makeElement("li");
  const moduleLink = makeElement("a", "", "Module " + module.number + ": " + module.title);
  moduleLink.href = getStepAddress(module.id, getStepIds(module)[0]);
  moduleItem.append(moduleLink);
  const stepItem = makeElement("li", "", step.label);
  stepItem.setAttribute("aria-current", "page");
  list.append(hubItem, moduleItem, stepItem);
  document.getElementById("breadcrumbs").replaceChildren(list);
}

// Makes one chip, like "8 min". A tone gives it a competency's color dot.
function makeChip(text, tone) {
  const chip = makeElement("li", "chip", text);
  if (tone) chip.dataset.tone = tone;
  return chip;
}

// Shows the step's title, subtitle and chips: where it sits, how long, which D, and if it's done.
function renderStepHead(module, step) {
  document.getElementById("step-title").textContent = step.title;
  document.getElementById("step-subtitle").textContent = step.subtitle || "";
  const chips = document.getElementById("step-chips");
  const done = isStepDone(loadState(), module, step.id);

  if (step.kind === "lesson") {
    const lesson = step.lesson;
    chips.replaceChildren(makeChip("Lesson " + (step.index + 1) + " of " + module.lessons.length));
    if (lesson.minutes) chips.append(makeChip(lesson.minutes + " min"));
    if (lesson.competency && COMPETENCIES[lesson.competency]) chips.append(makeChip(COMPETENCIES[lesson.competency].name, lesson.competency));
  } else if (step.kind === "activity") {
    chips.replaceChildren(makeChip("Activity"), makeChip("+" + XP_PER_ACTIVITY + " XP"));
  } else {
    chips.replaceChildren(makeChip(QUIZ_LENGTH + " questions"), makeChip("Pass with " + PASSING_SCORE + " of " + QUIZ_LENGTH));
  }
  if (done) chips.append(makeChip(step.kind === "quiz" ? "✓ Passed" : "✓ Completed", "done"));
}

/* ---------- The side rail: module outline and this lesson's contents ---------- */

// Lists the parts of a lesson page that the rail links to, in order.
function getLessonContents(lesson) {
  const contents = [{ id: "in-this-lesson", label: "In this lesson" }];
  lesson.sections.forEach((section, index) => contents.push({ id: "part-" + (index + 1), label: section.heading }));
  contents.push(
    { id: "try-it", label: "Try it" },
    { id: "aha", label: "The aha" },
    { id: "takeaways", label: "Key takeaways" },
    { id: "exercise", label: "Exercise" },
    { id: "reflect", label: "Reflect" },
    { id: "whats-next", label: "What's next" }
  );
  return contents;
}

// Draws the rail: the module, how far along it is, every step, and (for a lesson) its contents.
// On wide screens the outline starts open; on phones it starts closed above the lesson.
function renderRail(module, step) {
  const rail = document.getElementById("lesson-rail");
  if (!rail) return;
  const state = loadState();
  const stepIds = getStepIds(module);
  const doneCount = stepIds.filter((stepId) => isStepDone(state, module, stepId)).length;

  const box = makeElement("details", "rail-box");
  const wide = window.matchMedia("(min-width: 64em)").matches;
  box.open = rail.dataset.open ? rail.dataset.open === "true" : wide;
  box.addEventListener("toggle", () => { rail.dataset.open = String(box.open); });
  const summary = makeElement("summary", "rail-summary");
  summary.append(makeElement("span", "rail-module", "Module " + module.number + " of " + MODULES.length), makeElement("span", "rail-title", module.title));

  const meter = makeMeter("meter rail-meter", "Steps done in this module", doneCount, stepIds.length);

  const list = makeElement("ol", "rail-steps");
  stepIds.forEach((stepId) => list.append(buildRailStep(state, module, step, stepId)));

  const back = makeElement("a", "rail-back", "All modules");
  back.href = "learn.html";
  box.append(summary, meter, makeElement("p", "rail-count", doneCount + " of " + stepIds.length + " steps done"), list, back);
  rail.replaceChildren(box);
  if (player && player.activeId) markActiveSection(player.activeId);
}

// Names a rail step's status: done, current (the step you're on) or todo.
function getRailStatus(done, isCurrent) {
  if (done) return "done";
  if (isCurrent) return "current";
  return "todo";
}

// Picks the mark in a rail step's circle: a check when done, else its number, Q for the quiz or A for the activity.
function getRailMarker(info, done) {
  if (done) return "✓";
  if (info.number) return info.number;
  return info.kind === "quiz" ? "Q" : "A";
}

// Builds one step in the rail. The lesson you're on also lists its contents and your progress.
function buildRailStep(state, module, current, stepId) {
  const info = describeStep(module, stepId);
  const done = isStepDone(state, module, stepId);
  const isCurrent = stepId === current.id;
  const status = getRailStatus(done, isCurrent);
  const item = makeElement("li", "rail-step");
  item.dataset.status = status;

  const link = makeElement("a", "rail-step-link");
  link.href = getStepAddress(module.id, stepId);
  if (isCurrent) link.setAttribute("aria-current", "page");
  const icon = makeElement("span", "rail-icon", getRailMarker(info, done));
  icon.setAttribute("aria-hidden", "true");
  const spokenStatus = { done: " (done)", current: " (you're here)", todo: "" }[status];
  link.append(icon, makeElement("span", "rail-step-name", info.title), makeElement("span", "visually-hidden", spokenStatus));
  item.append(link);

  if (isCurrent && info.kind === "lesson" && hasLessonContent(info.lesson)) {
    item.append(buildRailContents(info.lesson), buildRailProgress());
  }
  return item;
}

// Builds the "on this page" links for the lesson you're on.
function buildRailContents(lesson) {
  const list = makeElement("ol", "rail-toc");
  list.setAttribute("aria-label", "On this page");
  getLessonContents(lesson).forEach((entry) => {
    const item = makeElement("li");
    const link = makeElement("a", "", entry.label);
    link.href = "#" + entry.id;
    item.append(link);
    list.append(item);
  });
  return list;
}

// Shows this lesson's progress: quick checks answered and whether the Try it is done.
function buildRailProgress() {
  const box = makeElement("ul", "rail-progress");
  box.id = "rail-progress";
  if (!player || !player.lesson) return box;
  const total = countChecks(player.lesson);
  const answered = Object.keys(player.memory.checks).length;
  const tryDone = isTryDone();
  const rows = [
    { done: total > 0 && answered >= total, text: "Quick checks: " + answered + " of " + total },
    { done: tryDone, text: tryDone ? "Try it: done" : "Try it: not yet" }
  ];
  rows.forEach((row) => {
    const item = makeElement("li", row.done ? "status-done" : "status-todo");
    const icon = makeElement("span", "status-icon", row.done ? "✓" : "○");
    icon.setAttribute("aria-hidden", "true");
    item.append(icon, makeElement("span", "", row.text));
    box.append(item);
  });
  return box;
}

// Redraws the lesson's progress in the rail after an answer or a finished Try it.
function updateRailProgress() {
  const old = document.getElementById("rail-progress");
  if (old) old.replaceWith(buildRailProgress());
}

// Redraws the rail and chips after the student finishes something (used by the quiz and activities too).
function refreshStepNavigator() {
  const route = readRoute();
  const module = findModule(route.moduleId);
  if (!module) return;
  const step = describeStep(module, route.stepId);
  renderRail(module, step);
  renderStepHead(module, step);
}

// Highlights the rail link for the part of the lesson being read.
function markActiveSection(sectionId) {
  document.querySelectorAll(".rail-toc a").forEach((link) => {
    if (link.hash === "#" + sectionId) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

// Watches the lesson's sections and highlights whichever one is near the top of the screen.
function startScrollSpy() {
  if (typeof IntersectionObserver !== "function") return;
  const watcher = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || !entry.target.id) return;
      player.activeId = entry.target.id;
      markActiveSection(entry.target.id);
    });
  }, { rootMargin: "-20% 0px -70% 0px" });
  player.area.querySelectorAll(".lesson-section[id]").forEach((section) => watcher.observe(section));
}

/* ---------- Previous and next ---------- */

// Builds Previous and Next. Next after the quiz goes to the next module, or back to the hub.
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

// Finds the step after this one: the next step in the module, the next module, or the hub.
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
  return { label: "the Learning Hub", title: "You've reached the end of the course", href: "learn.html" };
}

// Builds a link to the step after this one.
function buildNextLink(module, step, className) {
  const next = getNextDestination(module, step);
  const link = makeElement("a", className, next.href === "learn.html" ? "Back to the Learning Hub" : "Next: " + next.label);
  link.href = next.href;
  return link;
}

// Builds the "Up next" card at the end of a lesson: where the next step goes and its title.
function buildNextCard(module, step) {
  const next = getNextDestination(module, step);
  const card = makeElement("a", "next-card");
  card.href = next.href;
  card.append(makeElement("span", "next-card-label", "Up next: " + next.label), makeElement("span", "next-card-title", next.title));
  return card;
}

// Shows an honest note when a step's content isn't built yet.
function renderStepPlaceholder(area, module, step) {
  const notes = {
    lesson: "This lesson is being written.",
    activity: "This activity is being built.",
    quiz: "This quiz is being built."
  };
  area.replaceChildren(makeInDevelopmentNote(notes[step.kind]), buildStepButtons(module, step));
}

/* ---------- The lesson page ---------- */

// True if a lesson has everything the one-page layout needs.
function hasLessonContent(lesson) {
  return Boolean(lesson && Array.isArray(lesson.sections) && lesson.sections.length && lesson.tryIt && lesson.bet);
}

// Counts the quick checks in a lesson.
function countChecks(lesson) {
  return lesson.sections.filter((section) => section.check).length;
}

// The session-storage key for one lesson's memory, so a refresh keeps your guess and answers.
function lessonMemoryKey() {
  return SESSION_PREFIX + "lesson." + player.module.id + "." + player.lesson.id;
}

// A fresh memory: no guess, Try it not done, no quick checks answered.
function emptyLessonMemory() {
  return { bet: null, tryDone: false, tryResult: null, checks: {}, helpful: null };
}

// Loads this lesson's memory for the tab.
function loadLessonMemory() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(lessonMemoryKey()));
    return saved ? { ...emptyLessonMemory(), ...saved, checks: saved.checks || {} } : emptyLessonMemory();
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
  return player.memory.tryDone || isLessonDone(loadState(), player.module.id, player.lesson.id);
}

// Draws the whole lesson as one page, in teaching order.
function playLesson(area, module, step) {
  player = { area, module, step, lesson: step.lesson, memory: null, parts: {}, activeId: "", result: null };
  player.memory = loadLessonMemory();
  const lesson = player.lesson;
  area.replaceChildren(
    buildIntroSection(),
    ...lesson.sections.map(buildTeachingSection),
    buildTrySection(),
    buildAhaSection(),
    buildTakeawaysSection(),
    buildExerciseSection(),
    buildReflectSection(),
    buildSourcesSection(),
    buildNextSection()
  );
  renderRail(module, step);
  startScrollSpy();
  if (lesson.ember) emberSay(lesson.ember.start, false);
}

// Makes one section of the lesson page with its heading. The id is what the rail links to.
function makeLessonSection(id, heading, className) {
  const section = makeElement("section", "lesson-section " + className);
  const title = makeElement("h2", "lesson-section-title", heading);
  title.id = id + "-title";
  title.tabIndex = -1;
  section.id = id;
  section.setAttribute("aria-labelledby", title.id);
  section.append(title);
  return section;
}

// In this lesson: what you'll be able to do, then a guess to commit to before learning anything.
function buildIntroSection() {
  const section = makeLessonSection("in-this-lesson", "In this lesson", "lesson-intro");
  const goals = makeElement("ul", "objective-list");
  (player.lesson.objectives || []).forEach((objective) => goals.append(makeElement("li", "", objective)));
  section.append(makeElement("p", "lesson-lead", "By the end, you'll be able to:"), goals, buildGuessCard());
  return section;
}

// The guess: the student picks an answer now and sees how it compares after the Try it.
function buildGuessCard() {
  const bet = player.lesson.bet;
  const card = makeElement("div", "guess-card");
  const note = makeElement("p", "card-note");
  note.setAttribute("aria-live", "polite");
  const lockedText = "Locked in. The Try it will show you what really happens.";
  note.textContent = player.memory.bet ? lockedText : "There's no wrong answer yet. Just pick one.";

  const choices = makeElement("div", "choice-list");
  bet.choices.forEach((choice) => {
    const button = makeButton("choice", choice);
    button.setAttribute("aria-pressed", String(player.memory.bet === choice));
    button.addEventListener("click", () => {
      player.memory.bet = choice;
      saveLessonMemory();
      choices.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      note.textContent = lockedText;
      fillAha();
    });
    choices.append(button);
  });
  card.append(makeElement("h3", "guess-title", "Make a guess first"), makeElement("p", "guess-question", bet.question), choices, note);
  return card;
}

// One taught section: short paragraphs, a diagram, a callout and a quick check, in that order.
function buildTeachingSection(part, index) {
  const section = makeLessonSection("part-" + (index + 1), part.heading, "lesson-part");
  (part.body || []).forEach((paragraph) => section.append(makeElement("p", "lesson-text", paragraph)));
  if (part.visual && typeof renderVisual === "function") {
    const figure = renderVisual(part.visual);
    if (figure) section.append(figure);
  }
  if (part.callout) section.append(buildCallout(part.callout));
  if (part.check) section.append(buildQuickCheck(part.check, "check-" + index));
  return section;
}

// A callout box: an example, a tip, or something to watch out for. The title says which.
function buildCallout(callout) {
  const kind = CALLOUT_TITLES[callout.kind] ? callout.kind : "tip";
  const box = makeElement("aside", "callout");
  box.dataset.kind = kind;
  box.append(makeElement("p", "callout-title", CALLOUT_TITLES[kind]), makeElement("p", "callout-text", callout.text));
  return box;
}

// A quick check. A wrong answer explains why and allows another try; nothing is lost.
function buildQuickCheck(check, name) {
  const box = makeElement("div", "quick-check");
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
      setPhoenixState(isRight ? "correct" : "retry");
      if (!isRight) { missed = true; button.disabled = true; return; }
      choices.querySelectorAll("button").forEach((item) => { item.disabled = true; });
      player.memory.checks[name] = missed ? "retry" : "first";
      saveLessonMemory();
      updateRailProgress();
    });
    choices.append(button);
  });

  if (player.memory.checks[name]) {
    const buttons = choices.querySelectorAll("button");
    buttons[check.answer].dataset.state = "right";
    buttons.forEach((item) => { item.disabled = true; });
    feedback.dataset.kind = "right";
    feedback.replaceChildren(makeElement("strong", "", "Right. "), makeElement("span", "", check.choices[check.answer].why));
  }
  box.append(makeElement("p", "quick-check-label", "Quick check"), makeElement("p", "quick-check-question", check.question), choices, feedback);
  return box;
}

// Try it: the hands-on part, drawn by one of the five engines in tryit.js.
function buildTrySection() {
  const tryIt = player.lesson.tryIt;
  const section = makeLessonSection("try-it", "Try it: " + (tryIt.title || "hands-on"), "lesson-try");
  const holder = makeElement("div", "try-holder");
  section.append(holder);
  if (player.memory.tryDone) {
    holder.append(makeElement("p", "card-note", "You've finished this Try it. The aha below is unlocked."), makeButton("button button-quiet", "Do it again", () => startTryIt(holder)));
  } else {
    startTryIt(holder);
  }
  return section;
}

// Runs the Try it in its holder and unlocks the aha and Complete lesson when it's done.
function startTryIt(holder) {
  renderTryIt(holder, player.lesson.tryIt, {
    onAnswer(isCorrect) { setPhoenixState(isCorrect ? "correct" : "retry"); },
    onComplete(result) {
      const firstTime = !player.memory.tryDone;
      player.memory.tryDone = true;
      player.memory.tryResult = result;
      saveLessonMemory();
      fillAha();
      fillFinish();
      updateRailProgress();
      if (firstTime && player.lesson.ember) emberSay(player.lesson.ember.aha, true);
    }
  });
}

// The aha section. It stays locked until the Try it is done.
function buildAhaSection() {
  const section = makeLessonSection("aha", "The aha", "lesson-aha");
  player.parts.aha = makeElement("div", "aha-body");
  section.append(player.parts.aha);
  fillAha();
  return section;
}

// Fills the aha: your guess next to what really happens, the broken belief crossed out, and the aha line.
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
  const section = makeLessonSection("takeaways", "Key takeaways", "lesson-takeaways");
  const list = makeElement("ul", "takeaway-list");
  (player.lesson.takeaways || []).forEach((takeaway) => list.append(makeElement("li", "", takeaway)));
  section.append(list);
  return section;
}

// The exercise: something to do with a real AI tool, with a prompt to copy.
function buildExerciseSection() {
  const exercise = player.lesson.exercise || { title: "Practice", steps: [] };
  const section = makeLessonSection("exercise", "Exercise: " + exercise.title, "lesson-exercise");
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
  const copy = makeButton("button button-quiet prompt-copy", "Copy prompt", () => {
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
  const section = makeLessonSection("reflect", "Reflect", "lesson-reflect");
  const list = makeElement("ol", "reflect-list");
  (player.lesson.reflection || []).forEach((question) => list.append(makeElement("li", "", question)));
  section.append(makeElement("p", "lesson-text", "Think these over, talk them through with a partner, or answer them in your notebook."), list);
  return section;
}

// Sources: every source this lesson draws on, in APA style.
function buildSourcesSection() {
  const section = makeLessonSection("sources", "Sources", "lesson-sources");
  const list = makeElement("ul", "source-list");
  (player.lesson.sources || []).map(findSource).filter(Boolean).forEach((source) => {
    const item = makeElement("li");
    item.append(buildCitation(source));
    list.append(item);
  });
  section.append(list);
  return section;
}

// What's next: Complete lesson (once the Try it is done), the next step, and "Was this helpful?"
function buildNextSection() {
  const section = makeLessonSection("whats-next", "What's next", "lesson-next");
  player.parts.finish = makeElement("div", "finish-box");
  section.append(player.parts.finish, buildHelpfulBox());
  fillFinish();
  return section;
}

// Fills What's next: the Complete button, or the results once the lesson is finished.
function fillFinish() {
  const box = player.parts.finish;
  if (!box) return;
  const next = buildNextCard(player.module, player.step);
  if (player.result) {
    box.replaceChildren(buildLessonResults(), next);
    return;
  }
  if (isLessonDone(loadState(), player.module.id, player.lesson.id)) {
    box.replaceChildren(buildStatusLine({ kind: "done", icon: "✓", word: "Lesson complete", detail: "its Aha card is in your deck" }), next);
    return;
  }
  const complete = makeButton("button button-primary complete-button", "Complete lesson", completeLesson);
  const parts = [complete];
  if (!isTryDone()) {
    complete.disabled = true;
    parts.push(makeElement("p", "card-note", "Finish the Try it first. Then you can complete the lesson and earn " + XP_PER_LESSON + " XP."));
  }
  box.replaceChildren(...parts, next);
}

// Records the finished lesson (XP only the first time), celebrates, and shows the results.
function completeLesson() {
  if (!isTryDone()) return;
  const isNew = recordLessonComplete(player.module.id, player.lesson.id);
  if (isNew) {
    showToast("+" + XP_PER_LESSON + " XP");
    refreshProgressHud();
  }
  player.result = { isNew };
  setPhoenixState("lessonComplete");
  celebrateNewProgress();
  refreshStepNavigator();
  fillFinish();
  const heading = document.getElementById("whats-next-title");
  if (heading) heading.focus({ preventScroll: true });
}

// Builds one figure for the results, like "Quick checks right first try: 2 of 3".
function buildResultFigure(label, value) {
  const figure = makeElement("div", "figure");
  figure.append(makeElement("dt", "", label), makeElement("dd", "", value));
  return figure;
}

// The results: XP, first-try answers and the new Aha card.
function buildLessonResults() {
  const memory = player.memory;
  const firstTry = Object.values(memory.checks).filter((value) => value === "first").length;
  const results = makeElement("div", "lesson-results");
  const figures = makeElement("dl", "figures");
  figures.append(
    buildResultFigure("XP", player.result.isNew ? "+" + XP_PER_LESSON : "Already counted"),
    buildResultFigure("Quick checks right first try", firstTry + " of " + countChecks(player.lesson))
  );
  if (memory.tryResult && memory.tryResult.total) {
    figures.append(buildResultFigure("Try it, right first try", memory.tryResult.firstTry + " of " + memory.tryResult.total));
  }
  const card = makeElement("div", "aha-card");
  card.dataset.earned = "true";
  card.append(makeElement("p", "aha-number", "New Aha card: " + player.step.label), makeElement("p", "aha-line", player.lesson.aha));
  results.append(buildStatusLine({ kind: "done", icon: "✓", word: "Lesson complete", detail: "" }), figures, card);
  return results;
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
    const button = makeButton("button button-quiet", option.label);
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

/* ---------- Page start ---------- */

// Shows a friendly message when the address names a module or step that doesn't exist.
function renderNotFound() {
  document.title = "Not found | Phoenix AI";
  document.getElementById("step-title").textContent = "We couldn't find that lesson";
  document.getElementById("step-subtitle").textContent = "The link may be mistyped or out of date. Every module is listed in the Learning Hub.";
  document.getElementById("breadcrumbs").replaceChildren();
  document.getElementById("step-chips").replaceChildren();
  const rail = document.getElementById("lesson-rail");
  if (rail) rail.hidden = true;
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
  if (!module || !getStepIds(module).includes(route.stepId)) {
    renderNotFound();
    return;
  }
  const step = describeStep(module, route.stepId);
  const area = document.getElementById("step-area");
  document.title = step.label + ": " + step.title + " | Phoenix AI";
  document.body.dataset.step = step.kind;
  renderBreadcrumbs(module, step);
  renderStepHead(module, step);
  renderRail(module, step);
  recordLastLocation(getStepAddress(module.id, step.id));

  if (step.kind === "lesson" && hasLessonContent(step.lesson)) playLesson(area, module, step);
  else if (step.kind === "activity" && typeof renderActivity === "function" && module.activity.pool) renderActivity(area, module, step);
  else if (step.kind === "quiz" && typeof renderQuiz === "function" && getModuleQuestions(module.id).length >= QUIZ_LENGTH) renderQuiz(area, module, step);
  else renderStepPlaceholder(area, module, step);
}

startModulePage();
