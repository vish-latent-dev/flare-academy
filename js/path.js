// path.js: the learning path page (learn.html). Owner: Member B.
// Draws each module as a unit: a coloured banner, then a winding trail of big round step
// buttons (lessons, key ideas, the activity, the quiz) ending in the unit's feather. The step
// that's up next carries a card with everything about it and a Start +XP button, and Ember
// stands beside it (touch him: js/ember-art.js). Later units offer a "Jump ahead" bubble.
// A preview window at the top of the side column shows the details of whichever step you
// point at or focus, and the step that's up next the rest of the time. Every step is a real
// link, so opening one plays the ripple page change. When you come back from a lesson, the
// steps you just finished fill in one by one. Every number comes from progress.js and the
// saved record. Ember is scripted.

const PATH_SEEN_KEY = "flareAcademy.pathSeen";   // what the path showed last time, this tab only

// Which Pika icon (js/icons.js) each part of the path uses.
const PATH_ICON_NAMES = {
  tick: "tick", lock: "lock", chevron: "chevronRight", ideas: "gift", feather: "award", close: "close"
};

// The icon on each kind of step's round button.
const STEP_ICONS = { lesson: "lesson", activity: "activity", chest: "gift", quiz: "quiz" };

// How far each step sits from the middle of the trail, in turn (-1 is far left, 1 far right),
// so the steps wind down the page like a path. The pattern restarts in every unit.
const TRAIL_SWAY = [0, 0.75, 1, 0.75, 0, -0.75, -1, -0.75];

// Which of Ember's five stages stands beside each unit's trail, so he grows along the path.
const UNIT_EMBER_STAGES = [1, 2, 2, 3, 4, 4, 5];
// How much each unit asks of you. Starter units need no experience, Core units build the
// four Ds, and Advanced looks at where AI is going. Every unit stays open either way.
const UNIT_LEVELS = {
  foundations: "Starter",
  framework: "Starter",
  delegation: "Core",
  description: "Core",
  discernment: "Core",
  diligence: "Core",
  frontier: "Advanced"
};

// Everything the page keeps track of while it's open.
const pathPage = {
  units: [],             // one entry per module: { module, steps, element }
  steps: new Map(),      // step key → step, for every step on the page
  shownDone: new Set(),  // step keys currently drawn as finished
  openKey: "",           // the step whose card is open
  currentKey: "",        // the step drawn as "up next"
  previewKey: "",        // the step shown in the preview window
  previewTimer: 0,       // the short wait before the preview goes back to "up next"
  ember: null            // the Ember who stands beside the step that's up next
};

/* ---------- Motion and small helpers ---------- */

// True when the student allows animation (device setting and our Animations switch).
function pathMotionAllowed() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// Waits a number of milliseconds (no wait when motion is off).
function pathWait(ms) {
  return new Promise((resolve) => setTimeout(resolve, pathMotionAllowed() ? ms : 0));
}

// Makes one small icon for the path, from the shared Pika icon set.
function makePathIcon(name, className) {
  return makeIcon(PATH_ICON_NAMES[name] || name, "lp-icon " + (className || ""));
}

// Says something once to screen readers through the page's polite live region.
function pathAnnounce(text) {
  const announcer = document.getElementById("lp-announcer");
  if (announcer) announcer.textContent = text;
}

/* ---------- Steps: what is in each unit's list ---------- */

// Lists one module's steps: its lessons, the key ideas, the activity (if any) and the quiz.
function getUnitSteps(module) {
  const steps = module.lessons.map((lesson, index) => ({
    key: module.id + "/" + lesson.id, kind: "lesson", module, stepId: lesson.id, lesson,
    title: lesson.title, number: module.number + "." + (index + 1), position: index + 1,
    minutes: lesson.minutes, xp: XP_PER_LESSON
  }));
  steps.push({ key: module.id + "/chest", kind: "chest", module, title: "Key ideas" });
  if (module.activity) {
    steps.push({ key: module.id + "/activity", kind: "activity", module, stepId: "activity",
      title: "Activity: " + module.activity.title, minutes: module.activity.minutes, xp: XP_PER_ACTIVITY });
  }
  steps.push({ key: module.id + "/quiz", kind: "quiz", module, stepId: "quiz",
    title: "Unit " + module.number + " quiz", xp: XP_PER_QUIZ_PASS });
  return steps;
}

// True if a step is finished in the saved record. Key ideas count as open once the unit's lessons are.
function isPathStepDone(state, step) {
  if (step.kind === "lesson") return isLessonDone(state, step.module.id, step.stepId);
  if (step.kind === "activity") return isActivityDone(state, step.module);
  if (step.kind === "quiz") return hasPassedQuiz(state, step.module.id);
  return countLessonsDone(state, step.module) === step.module.lessons.length;
}

// The keys of every finished step (and open key ideas) in the saved record.
function getDoneKeys(state) {
  const keys = [];
  pathPage.steps.forEach((step) => { if (isPathStepDone(state, step)) keys.push(step.key); });
  return keys;
}

// The first unfinished step (never the key ideas) among the steps drawn as finished.
function findCurrentKey(doneKeys) {
  for (const step of pathPage.steps.values()) {
    if (step.kind !== "chest" && !doneKeys.has(step.key)) return step.key;
  }
  return "";
}

// How a step is drawn: done, current or ahead (key ideas are open or locked).
function getStepStatus(step) {
  if (step.kind === "chest") return pathPage.shownDone.has(step.key) ? "open" : "locked";
  if (pathPage.shownDone.has(step.key)) return "done";
  return step.key === pathPage.currentKey ? "current" : "ahead";
}

/* ---------- The side column stays in view ---------- */

// The side column sticks under the header. If it's taller than the window, it scrolls
// with the page until its bottom shows, then sticks there instead.
function fitStickySide() {
  const side = document.querySelector(".lp-side");
  if (!side) return;
  side.style.top = "";
  const style = getComputedStyle(side);
  if (style.position !== "sticky") return;
  const below = parseFloat(style.top) || 16;   // path.css puts it just under the app shell's top bar
  if (side.offsetHeight > window.innerHeight - below - 16) side.style.top = (window.innerHeight - side.offsetHeight - 16) + "px";
}

/* ---------- Building the page ---------- */

// Adds the "Take the tour" button beside the page title.
function renderTourButton() {
  const top = document.querySelector(".lp-top");
  if (!top || top.querySelector(".lp-tour-button")) return;
  top.append(makeButton("button button-quiet button-small lp-tour-button", "Take the tour", () => startPathTour()));
}

// Fills in the line under "Your path": the step that's up next.
function renderLead() {
  const lead = document.getElementById("lp-lead");
  if (!lead) return;
  const step = pathPage.steps.get(pathPage.currentKey);
  if (!step) { lead.textContent = "You’ve finished every unit. Ember is a Phoenix."; return; }
  const name = step.kind === "lesson" ? "Lesson " + step.number + ", " + step.title : step.title;
  lead.replaceChildren(document.createTextNode("Up next: " + name + ". "));
  lead.append(makeButton("text-button lp-jump", "Go to it", () => focusStep(pathPage.currentKey, true)));
}

// Draws the seven units and the end of the path.
function renderUnits(state) {
  const holder = document.getElementById("lp-units");
  holder.replaceChildren();
  const current = pathPage.steps.get(pathPage.currentKey);
  const currentIndex = current ? MODULES.indexOf(current.module) : -1;
  pathPage.units.forEach((unit, index) => holder.append(buildUnit(state, unit, index, currentIndex)));
  holder.append(buildFinale(state));
}

// One unit: its banner, a "Jump ahead" bubble if it's a later unit you haven't started,
// then the winding trail of its steps and its feather.
function buildUnit(state, unit, index, currentIndex) {
  const module = unit.module;
  const section = makeElement("section", "lp-unit");
  section.style.setProperty("--unit", "var(--module-" + module.number + ")");
  section.setAttribute("aria-labelledby", "unit-title-" + module.id);
  const trail = makeElement("ol", "lp-trail");
  trail.setAttribute("aria-label", "Unit " + module.number + " steps");
  unit.steps.forEach((step, stepIndex) => trail.append(buildRow(step, stepIndex)));
  trail.append(buildFeatherRow(state, module, unit.steps.length));
  section.append(buildUnitHead(state, module, index === 0));
  if (currentIndex >= 0 && index > currentIndex && getModuleStepsDone(state, module) === 0) section.append(buildJumpAhead(module, index === currentIndex + 1));
  const wrap = makeElement("div", "lp-trail-wrap");
  wrap.dataset.side = index % 2 ? "left" : "right";
  wrap.append(trail);
  if (index !== currentIndex) wrap.append(buildUnitEmber(index));
  section.append(wrap);
  unit.element = section;
  return section;
}

// The unit's banner: its app-style icon, number, title and one sentence, a progress bar and the Overview button.
function buildUnitHead(state, module, isFirst) {
  const head = makeElement("header", "lp-unit-head");
  if (isFirst) head.dataset.tour = "unit";
  const title = makeElement("h3", "lp-unit-title");
  title.append(makeElement("span", "lp-unit-number", "Unit " + module.number), makeElement("span", "lp-unit-name", module.title));
  title.id = "unit-title-" + module.id;
  const done = getModuleStepsDone(state, module);
  const total = getStepsInModule(module);
  const progress = makeElement("div", "lp-unit-progress");
  progress.append(
    makeMeter("meter lp-unit-meter", "Unit " + module.number + " progress", done, total),
    makeElement("span", "lp-unit-count", done + " of " + total + " steps")
  );
  const overview = makeButton("button button-quiet button-small lp-unit-overview", "Overview", () => openOverview(module));
  overview.setAttribute("aria-label", "Unit " + module.number + " overview");
  if (typeof makeUnitIcon === "function") head.append(makeUnitIcon(module, "unit-icon-lg"));
  head.append(title, overview, buildUnitTags(state, module, done < total), makeElement("p", "lp-unit-tagline", module.tagline), progress);
  return head;
}

// The unit's small tags: how much it asks of you, and Ember's pick from your setup answers
// ("Ember suggests starting here", then "Then this one") until you finish the unit.
function buildUnitTags(state, module, unfinished) {
  const tags = makeElement("p", "lp-unit-tags");
  const level = UNIT_LEVELS[module.id];
  if (level) {
    const tag = makeElement("span", "lp-unit-level", level);
    tag.dataset.level = level.toLowerCase();
    tags.append(tag);
  }
  const pick = unfinished ? getUnitPick(state, module) : -1;
  if (pick >= 0) {
    const tag = makeElement("span", "lp-unit-pick", pick === 0 ? "Ember suggests starting here" : "Ember’s next pick");
    if (typeof makeIcon === "function") tag.prepend(makeIcon("sparkle", "lp-unit-pick-icon"));
    tags.append(tag);
  }
  return tags;
}

// Where this unit sits in Ember's suggestion from your setup answers: 0 (start here), 1 (then), or -1.
function getUnitPick(state, module) {
  const profile = state.profile || {};
  if (!profile.onboarded || typeof getStartRecommendation !== "function") return -1;
  if (!profile.reason && !profile.experience) return -1;
  return getStartRecommendation(profile).findIndex((unit) => unit.module === module);
}

// A touchable Ember standing beside a unit's trail, at the stage he'd be by then.
// He's an extra for the pointer, so he stays out of the keyboard's tab order.
function buildUnitEmber(index) {
  const holder = makeElement("div", "lp-unit-ember");
  const ember = makeEmberImage("lp-unit-ember-art", 104, UNIT_EMBER_STAGES[index] || 1);
  if (typeof attachEmberInteractions === "function") attachEmberInteractions(ember);
  ember.tabIndex = -1;
  ember.setAttribute("aria-hidden", "true");
  holder.append(ember);
  return holder;
}

// A bubble at the top of a later unit: every unit is open, so you can start it now.
// Only the first later unit carries the note on why to go in order, so it isn't repeated.
function buildJumpAhead(module, withNote) {
  const box = makeElement("div", "lp-jump-ahead");
  const link = makeElement("a", "lp-jump-link");
  link.href = getStepAddress(module.id, module.lessons[0].id);
  link.append(makePathIcon("play", "lp-jump-icon"), makeElement("span", "", "Jump ahead to Unit " + module.number));
  box.append(link);
  if (withNote) box.append(makeElement("p", "lp-jump-note", "Every unit is open. Units 1 and 2 explain ideas the others build on."));
  return box;
}

// One step on the trail: a big round button with its icon. Pressing it opens the step's
// card underneath, which holds everything about it and the real link to start it (so the
// ripple page change still plays). Its name is read out by screen readers but not shown.
function buildRow(step, index) {
  const element = makeElement("li", "lp-row");
  element.dataset.kind = step.kind;
  const sway = TRAIL_SWAY[index % TRAIL_SWAY.length];
  element.style.setProperty("--sway", String(sway));
  element.style.setProperty("--i", String(index));
  element.dataset.side = sway > 0 ? "left" : "right";
  const cardId = "step-card-" + step.key.replace("/", "-");
  const node = makeElement("button", "path-node");
  node.type = "button";
  node.dataset.kind = step.kind;
  node.dataset.key = step.key;
  node.setAttribute("aria-expanded", "false");
  node.setAttribute("aria-controls", cardId);
  node.addEventListener("click", () => toggleStepCard(step.key));
  if (step.kind === "chest" && step.module === MODULES[0]) node.dataset.tour = "chest";   // the tour points at the first unit's key ideas
  const disc = makeElement("span", "lp-node-disc");
  disc.setAttribute("aria-hidden", "true");
  disc.append(makeElement("span", "lp-mark"));
  const name = makeElement("span", "visually-hidden lp-row-title", (step.number ? step.number + " " : "") + step.title);
  node.append(makeElement("span", "visually-hidden lp-row-status"), disc, name);
  const card = makeElement("div", "lp-callout");
  card.id = cardId;
  card.hidden = true;
  element.append(node, card);
  const row = { step, element, node, card };
  pathPage.steps.get(step.key).row = row;
  return element;
}

// The last stop of each unit: the feather that finishing the unit earns. It isn't a link.
function buildFeatherRow(state, module, index) {
  const earned = isModuleComplete(state, module);
  const element = makeElement("li", "lp-row lp-row-feather");
  element.dataset.status = earned ? "earned" : "locked";
  const sway = TRAIL_SWAY[index % TRAIL_SWAY.length];
  element.style.setProperty("--sway", String(sway));
  element.style.setProperty("--i", String(index));
  element.dataset.side = sway > 0 ? "left" : "right";
  const body = makeElement("div", "lp-row-static");
  const disc = makeElement("span", "lp-node-disc");
  disc.setAttribute("aria-hidden", "true");
  const mark = makeElement("span", "lp-mark");
  mark.append(makePathIcon(earned ? "feather" : "lock"));
  disc.append(mark);
  body.append(makeElement("span", "visually-hidden", (earned ? "Earned: " : "Locked: ") + module.badge.name + " feather. " + (earned ? "" : "Finish every step to earn it.")), disc);
  body.title = module.badge.name + " feather";
  element.append(body);
  return element;
}

// The end of the path, as one glass card: Ember as a Phoenix (grey until you get there), the
// final badge and what it takes, and the seven feathers so far, one dot each in its unit's colour.
function buildFinale(state) {
  const finale = makeElement("section", "lp-finale");
  finale.setAttribute("aria-labelledby", "lp-finale-title");
  const done = hasFinalBadge(state);
  finale.dataset.done = String(done);
  const art = makeElement("span", "lp-finale-art");
  art.setAttribute("aria-hidden", "true");
  if (typeof makeEmberImage === "function") art.append(makeEmberImage("lp-finale-ember", 96, STAGES.length));
  finale.append(art, buildFinaleWords(state, done));
  return finale;
}

// The finale's words: the title, what earns the final badge, and the feathers so far.
function buildFinaleWords(state, done) {
  const words = makeElement("div", "lp-finale-words");
  const title = makeElement("h3", "lp-finale-title", done ? "Phoenix Rising" : "The end of the path");
  title.id = "lp-finale-title";
  words.append(title, makeElement("p", "lp-finale-text", done
    ? "Every unit is finished and Ember is a Phoenix. You earned the " + FINAL_BADGE.name + " badge."
    : "Finish all " + MODULES.length + " units to earn the " + FINAL_BADGE.name + " badge and see Ember fully grown."));
  const badges = getModuleBadges(state);
  const feathers = makeElement("div", "lp-finale-feathers");
  const dots = makeElement("span", "lp-finale-dots");
  dots.setAttribute("aria-hidden", "true");
  badges.forEach((badge) => {
    const dot = makeElement("span", "lp-finale-dot");
    dot.dataset.earned = String(badge.earned);
    dot.style.setProperty("--dot", "var(--unit-" + badge.module.number + "-b)");
    dots.append(dot);
  });
  const earned = badges.filter((badge) => badge.earned).length;
  feathers.append(dots, makeElement("span", "lp-finale-count", earned + " of " + badges.length + " feathers"));
  words.append(feathers);
  return words;
}

/* ---------- Step states ---------- */

// The hidden word that starts a step's name for screen readers, like "Finished."
function getStatusWords(status) {
  return { done: "Finished. ", current: "Up next. ", ahead: "", open: "Open. ", locked: "Locked. " }[status];
}

// How many questions a unit quiz has. learn.html doesn't load quiz.js, so 10 is the fallback.
function getQuizLength() {
  return typeof QUIZ_LENGTH === "number" ? QUIZ_LENGTH : 10;
}

// The score that passes a unit quiz (progress.js), or 8 if it isn't loaded.
function getQuizPassMark() {
  return typeof PASSING_SCORE === "number" ? PASSING_SCORE : 8;
}

// The small muted text beside a step: minutes and XP, questions, a best score or why it's locked.
function getStepMeta(step, status, state) {
  if (step.kind === "chest") {
    const count = step.module.lessons.length;
    return status === "open" ? count + " cards to read" : "Opens after the " + count + " lessons";
  }
  if (step.kind === "quiz") {
    const best = state.quizBest[step.module.id];
    return best !== undefined ? "Best " + best + " of " + getQuizLength() : getQuizLength() + " questions, +" + step.xp + " XP";
  }
  return (step.minutes ? step.minutes + " min, " : "") + "+" + step.xp + " XP";
}

// The icon inside a step's button: a tick when done, a lock or a gift for key ideas, otherwise its kind.
function buildNodeIcon(step, status) {
  if (status === "done") return makePathIcon("tick");
  if (status === "locked") return makePathIcon("lock");
  return makePathIcon(STEP_ICONS[step.kind] || "lesson");
}

// Says where today's goal will be after this step, or that the goal is already met.
function describeGoalAfter(step, state) {
  const goal = getDailyGoal(state);
  const today = getTodayXP(state);
  if (today >= goal) return "Today's goal is done. This adds to your total.";
  const verb = step.kind === "quiz" ? "Passing it takes" : "Finishing it takes";
  return verb + " today's goal to " + Math.min(goal, today + step.xp) + " of " + goal + " XP.";
}

// The words under a step's facts: today's goal for the step up next, otherwise where it stands.
function describeStepState(step, status, state) {
  if (status === "current") return describeGoalAfter(step, state);
  if (status === "done") return "Finished. Open it again any time to review.";
  if (status === "locked") return "Opens after the unit's " + step.module.lessons.length + " lessons.";
  if (status === "open") return "Ready to read: one card per lesson.";
  return "Not started yet. Every step is open.";
}

// Fills a step's card: what it is, where it sits in the unit, how long it takes, where it
// stands, and a big button: Start +XP (a real link to the step), Review, or Read key ideas.
function fillStepCard(row, step, status, state) {
  const card = row.card;
  if (!card) return;
  const steps = getUnitSteps(step.module).filter((item) => item.kind !== "chest");
  const place = steps.findIndex((item) => item.key === step.key) + 1;
  // Only lessons and the activity get a small label above the title; "Key ideas" and
  // "Unit 1 quiz" already say what they are.
  const kicker = { lesson: "Lesson " + step.number, activity: "Activity" }[step.kind];
  let facts = step.module.lessons.length + " cards, one per lesson";
  if (step.kind !== "chest") facts = "Step " + place + " of " + steps.length + " in Unit " + step.module.number + (step.minutes ? ", about " + step.minutes + " min" : "");
  if (step.kind === "quiz") facts += ", " + getStepMeta(step, status, state).replace(/, \+\d+ XP$/, "");
  const parts = [
    makeElement("span", "lp-callout-title", step.title.replace(/^Activity: /, "")),
    makeElement("span", "lp-callout-where", facts),
    makeElement("span", "lp-callout-goal", describeStepState(step, status, state))
  ];
  if (kicker) parts.unshift(makeElement("span", "lp-callout-kicker", kicker));
  if (step.kind === "chest") {
    if (status === "open") parts.push(makeButton("lp-callout-start lp-callout-read", "Read the key ideas", () => openKeyIdeas(step.module)));
  } else {
    const start = makeElement("a", "lp-callout-start");
    start.href = getStepAddress(step.module.id, step.stepId);
    const words = status === "done" ? "Review" : step.kind === "quiz" ? "Take quiz" : "Start";
    start.append(makeElement("span", "", words), makeElement("span", "lp-callout-xp", status === "done" ? "Done" : "+" + step.xp + " XP"));
    parts.push(start);
  }
  card.replaceChildren(...parts);
  card.dataset.status = status;
}

/* ---------- Opening a step's card ---------- */

// Opens one step's card (closing any other) and has Ember hop over beside it.
function openStepCard(key) {
  pathPage.steps.forEach((other) => { if (other.row && other.key !== key) closeStepCard(other.row); });
  const step = pathPage.steps.get(key);
  if (!step || !step.row) return;
  step.row.card.hidden = false;
  step.row.node.setAttribute("aria-expanded", "true");
  step.row.element.dataset.open = "true";
  pathPage.openKey = key;
  placePathEmber(false, key);
}

// Closes one step's card.
function closeStepCard(row) {
  row.card.hidden = true;
  row.node.setAttribute("aria-expanded", "false");
  delete row.element.dataset.open;
}

// A press on a step opens its card, or closes it if it's already open.
function toggleStepCard(key) {
  const step = pathPage.steps.get(key);
  if (!step || !step.row) return;
  if (step.row.card.hidden) openStepCard(key);
  else {
    closeStepCard(step.row);
    pathPage.openKey = "";
    placePathEmber(false, pathPage.currentKey);
  }
}

// Escape, or a press anywhere off the trail's cards, closes the open card.
function watchStepCards() {
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !pathPage.openKey) return;
    const step = pathPage.steps.get(pathPage.openKey);
    if (!step || !step.row || document.querySelector("dialog[open]")) return;
    closeStepCard(step.row);
    step.row.node.focus();
    pathPage.openKey = "";
    placePathEmber(false, pathPage.currentKey);
  });
  document.addEventListener("pointerdown", (event) => {
    if (!pathPage.openKey || event.target.closest(".lp-row, .ember, dialog")) return;
    const step = pathPage.steps.get(pathPage.openKey);
    if (step && step.row) closeStepCard(step.row);
    pathPage.openKey = "";
    placePathEmber(false, pathPage.currentKey);
  });
}

// Draws one step in its status: its icon, its hidden status word, its facts and its card.
function paintNode(step, state) {
  const row = step.row;
  if (!row) return;
  const status = getStepStatus(step);
  if (row.node.dataset.status === status) return;
  row.node.dataset.status = status;
  row.element.dataset.status = status;
  row.node.querySelector(".lp-row-status").textContent = getStatusWords(status);
  row.node.querySelector(".lp-mark").replaceChildren(buildNodeIcon(step, status));
  fillStepCard(row, step, status, state);
  if (status === "current") row.node.dataset.tour = "next";
  else if (step.kind !== "chest") delete row.node.dataset.tour;
}

// Draws every step in its current status.
function paintAllNodes(state) {
  pathPage.steps.forEach((step) => paintNode(step, state));
}

/* ---------- Ember beside the step that's up next ---------- */

// Stands a live, touchable Ember beside a step (the open card, or the step up next), moving
// him if he's already on the page. With "say", he says once what's next.
function placePathEmber(say, key) {
  const step = pathPage.steps.get(key || pathPage.currentKey);
  if (!step || !step.row) {
    if (pathPage.ember) pathPage.ember.remove();
    return;
  }
  if (!pathPage.ember) {
    const holder = makeElement("div", "lp-trail-ember");
    const ember = makeEmberImage("lp-trail-ember-art", 120);
    if (typeof attachEmberInteractions === "function") attachEmberInteractions(ember);
    holder.append(ember);
    pathPage.ember = holder;
  }
  if (pathPage.ember.parentElement !== step.row.element) {
    step.row.element.append(pathPage.ember);
    const ember = pathPage.ember.querySelector(".ember");
    if (ember && typeof playEmberMood === "function" && !say) playEmberMood(ember, "hop", 700);
  }
  if (!say || typeof sayEmberLine !== "function") return;
  const ember = pathPage.ember.querySelector(".ember");
  const line = step.kind === "lesson" ? "Up next: " + step.title + ". About " + step.minutes + " minutes." : "Up next: " + step.title + ".";
  setTimeout(() => { if (ember && ember.isConnected) sayEmberLine(ember, line); }, pathMotionAllowed() ? 1400 : 0);
}

/* ---------- Dialogs: unit overview, key ideas, daily goal ---------- */

// Makes an empty dialog with a title and a Close button, ready to fill.
function makePathDialog(id, titleText) {
  const old = document.getElementById(id);
  if (old) old.remove();
  const dialog = makeElement("dialog", "lp-dialog");
  dialog.id = id;
  dialog.setAttribute("aria-labelledby", id + "-title");
  const head = makeElement("div", "lp-dialog-head");
  const title = makeElement("h2", "", titleText);
  title.id = id + "-title";
  const close = makeButton("lp-dialog-close", "", () => dialog.close());
  close.setAttribute("aria-label", "Close");
  close.append(makePathIcon("close"));
  head.append(title, close);
  dialog.append(head);
  dialog.addEventListener("close", () => dialog.remove());
  document.body.append(dialog);
  return dialog;
}

// Shows a unit's steps with their status, and the sources its lessons cite (APA).
function openOverview(module) {
  const state = loadState();
  const dialog = makePathDialog("lp-overview", "Unit " + module.number + ": " + module.title);
  dialog.append(makeElement("p", "lp-dialog-lead", module.objective));
  const list = makeElement("ol", "lp-overview-steps");
  getUnitSteps(module).filter((step) => step.kind !== "chest").forEach((step) => {
    const item = makeElement("li", "lp-overview-step");
    const done = isPathStepDone(state, step);
    item.dataset.done = String(done);
    const link = makeElement("a", "", step.kind === "lesson" ? step.number + " " + step.title : step.title);
    link.href = getStepAddress(module.id, step.stepId);
    const facts = (step.minutes ? step.minutes + " min, " : "") + step.xp + " XP" + (done ? ", finished" : "");
    item.append(link, makeElement("span", "lp-overview-facts", facts));
    list.append(item);
  });
  dialog.append(makeElement("h3", "lp-dialog-subhead", "Steps"), list);
  appendUnitSources(dialog, module);
  dialog.showModal();
}

// Adds the APA list of every source the unit's lessons cite.
function appendUnitSources(dialog, module) {
  const ids = [];
  module.lessons.forEach((lesson) => (lesson.sources || []).forEach((id) => { if (!ids.includes(id)) ids.push(id); }));
  const sources = ids.map(findSource).filter(Boolean);
  if (!sources.length) return;
  const list = makeElement("ul", "lp-overview-sources");
  sources.forEach((source) => {
    const item = makeElement("li");
    item.append(buildCitation(source));
    list.append(item);
  });
  dialog.append(makeElement("h3", "lp-dialog-subhead", "Sources"), list);
}

// Shows the unit's key idea cards: one per lesson, readable once that lesson is finished.
function openKeyIdeas(module) {
  const state = loadState();
  const dialog = makePathDialog("lp-key-ideas", "Unit " + module.number + " key ideas");
  dialog.classList.add("lp-dialog-ideas");
  const list = makeElement("ul", "lp-idea-cards");
  getKeyIdeaCards(state).filter((card) => card.module === module).forEach((card) => {
    const item = makeElement("li", "lp-idea-card");
    item.dataset.earned = String(card.earned);
    item.append(makeElement("p", "lp-idea-number", "Key idea " + card.number),
      makeElement("p", "lp-idea-lesson", card.lesson.title),
      makeElement("p", "lp-idea-line", card.earned ? card.lesson.aha : "Finish this lesson to read this card."));
    list.append(item);
  });
  dialog.append(list);
  dialog.showModal();
}

// Lets the student change their daily XP goal.
function openGoalPicker() {
  const state = loadState();
  const dialog = makePathDialog("lp-goal-picker", "Pick a daily goal");
  dialog.append(makeElement("p", "lp-dialog-lead", "Your goal only sets today’s target. You can change it any time."));
  const group = makeElement("div", "lp-goal-options");
  group.setAttribute("role", "radiogroup");
  group.setAttribute("aria-label", "Daily goal");
  ONBOARDING_GOALS.forEach((goal) => {
    const option = makeButton("lp-goal-option", "", () => {
      updateProfile({ dailyGoal: goal.xp });
      dialog.close();
      renderRail(loadState());
      if (typeof refreshProgressHud === "function") refreshProgressHud();   // the top bar's goal ring
      showToast("Daily goal set to " + goal.xp + " XP");
    });
    option.setAttribute("role", "radio");
    option.setAttribute("aria-checked", String(getDailyGoal(state) === goal.xp));
    option.append(makeElement("strong", "", goal.name), makeElement("span", "", goal.xp + " XP a day"), makeElement("span", "lp-goal-option-detail", goal.detail));
    group.append(option);
  });
  dialog.append(group);
  dialog.showModal();
}

/* ---------- The side column ---------- */

// The top of a side card: its title, and an optional text button or link on the right.
function buildCardHead(id, titleText, action) {
  const head = makeElement("div", "lp-card-head");
  const title = makeElement("h2", "lp-card-title", titleText);
  title.id = id;
  head.append(title);
  if (action) head.append(action);
  return head;
}

// A big plain number with a small muted word after it, like "10 of 30 XP".
function buildFigure(value, rest) {
  const figure = makeElement("p", "lp-figure");
  figure.append(makeElement("strong", "", value), document.createTextNode(" " + rest));
  return figure;
}

// The Today card: today's XP toward the goal, how much is left, then the three daily goals.
function buildTodayCard(state) {
  const today = getTodayXP(state);
  const goal = getDailyGoal(state);
  const card = makeElement("section", "lp-card lp-today");
  card.dataset.tour = "goals";
  card.setAttribute("aria-labelledby", "lp-today-title");
  const left = Math.max(0, goal - today);
  const lessons = Math.ceil(left / XP_PER_LESSON);
  const line = left === 0 ? "Goal met for today." : left + " XP to go, about " + lessons + (lessons === 1 ? " lesson." : " lessons.");
  const meter = makeMeter("meter lp-card-meter", "Today’s goal", Math.min(today, goal), goal);
  meter.setAttribute("aria-valuetext", today + " of " + goal + " XP");
  card.append(
    buildCardHead("lp-today-title", "Today", makeButton("text-button lp-card-link", "Change goal", openGoalPicker)),
    buildFigure(String(today), "of " + goal + " XP"),
    meter,
    makeElement("p", "lp-card-note", line),
    buildQuestList(state)
  );
  return card;
}

// The three daily goals as plain lines. They reset at midnight, the student's time.
function buildQuestList(state) {
  const list = makeElement("ul", "lp-quest-list");
  list.setAttribute("aria-label", "Daily goals");
  getDailyQuests(state).forEach((quest) => {
    const item = makeElement("li", "lp-quest");
    item.dataset.done = String(quest.done);
    const count = makeElement("span", "lp-quest-count");
    if (quest.done) count.append(makePathIcon("tick", "lp-quest-tick"), makeElement("span", "visually-hidden", "Done"));
    else count.textContent = quest.current + "/" + quest.target;
    item.append(makeElement("span", "lp-quest-title", quest.title), count);
    list.append(item);
  });
  return list;
}

// The streak card: days in a row, and the last seven days as small dots.
function buildStreakCard(state) {
  const streak = getStreak(state);
  const card = makeElement("section", "lp-card lp-streak");
  card.setAttribute("aria-labelledby", "lp-streak-title");
  card.dataset.active = String(streak > 0);
  let note = "Finish a lesson to start one.";
  if (streak > 0) note = getTodayXP(state) > 0 ? "You kept it going today." : "Earn any XP today to keep it.";
  const week = makeElement("ol", "lp-week");
  week.setAttribute("aria-label", "The last 7 days");
  getWeekDays(state).forEach((day) => {
    const item = makeElement("li", "lp-day");
    item.dataset.done = String(day.done);
    if (day.isToday) item.dataset.today = "true";
    const letter = makeElement("span", "lp-day-letter", day.letter);
    letter.setAttribute("aria-hidden", "true");
    item.append(letter, makeElement("span", "lp-day-dot"),
      makeElement("span", "visually-hidden", (day.isToday ? "Today, " : day.name + ", ") + (day.done ? "practiced" : "no practice")));
    week.append(item);
  });
  card.append(
    buildCardHead("lp-streak-title", "Streak"),
    buildFigure(String(streak), streak === 1 ? "day in a row" : "days in a row"),
    makeElement("p", "lp-card-note", note),
    week
  );
  return card;
}

// Ember's growth card: her stage now, a bar toward the next one, and a link to the Progress page.
function buildGrowthCard(state) {
  const stage = getStage(state);
  const next = getNextStage(state);
  const xp = getXP(state);
  const card = makeElement("section", "lp-card lp-growth");
  card.dataset.tour = "growth";
  card.setAttribute("aria-labelledby", "lp-growth-title");
  const from = getStageMinXP(stage);
  const to = next ? getStageMinXP(next) : from;
  const meter = next ? makeMeter("meter lp-card-meter", "XP toward " + next.name, Math.min(xp - from, to - from - 1), to - from) : makeMeter("meter lp-card-meter", "Ember is fully grown", 1, 1);
  const link = makeElement("a", "lp-card-link", "See Ember");
  link.href = "progress.html";
  card.append(
    buildCardHead("lp-growth-title", "Ember’s growth", link),
    buildFigure(stage.name, "with " + xp + " XP"),
    meter,
    makeElement("p", "lp-card-note", getNextStageText(state))
  );
  return card;
}

/* ---------- The step preview window ---------- */

// The words for a step's status in the preview, like "Up next" or "Finished".
function getPreviewStatus(step) {
  return { done: "Finished", current: "Up next", ahead: "Not started", open: "Open to read", locked: "Locked" }[getStepStatus(step)];
}

// Adds a short titled block (a heading and some lines or one paragraph) to the preview.
// Several lines become numbered steps in the unit's colour; "myth" puts one line in a quote panel.
function addPreviewBlock(body, heading, lines, kind) {
  if (!lines || !lines.length) return;
  body.append(makeElement("p", "lp-preview-subhead", heading));
  if (kind === "myth") { body.append(makeElement("blockquote", "lp-preview-myth", lines[0])); return; }
  if (lines.length === 1) { body.append(makeElement("p", "lp-preview-text", lines[0])); return; }
  const list = makeElement("ol", "lp-preview-list");
  lines.forEach((line) => list.append(makeElement("li", "", line)));
  body.append(list);
}

// Builds everything the preview says about one step: its unit, name, status, facts and,
// for a lesson, what you'll be able to do, the myth it busts and (once done) its key idea.
function buildPreviewBody(step, state) {
  const body = makeElement("div", "lp-preview-body");
  body.dataset.key = step.key;
  body.style.setProperty("--unit", "var(--module-" + step.module.number + ")");
  const band = makeElement("div", "lp-preview-band");
  const disc = makeElement("span", "lp-preview-disc");
  disc.setAttribute("aria-hidden", "true");
  disc.append(makePathIcon(STEP_ICONS[step.kind] || "lesson"));
  const kicker = step.kind === "lesson" ? "Unit " + step.module.number + ", lesson " + step.number : "Unit " + step.module.number;
  const words = makeElement("div", "lp-preview-head");
  words.append(makeElement("p", "lp-preview-kicker", kicker), makeElement("p", "lp-preview-title", step.title));
  band.append(disc, words);
  const chips = makeElement("ul", "lp-preview-chips");
  const status = makeElement("li", "lp-preview-chip lp-preview-status", getPreviewStatus(step));
  status.dataset.status = getStepStatus(step);
  chips.append(status);
  if (step.minutes) chips.append(makeElement("li", "lp-preview-chip", step.minutes + " min"));
  if (step.xp) chips.append(makeElement("li", "lp-preview-chip", "+" + step.xp + " XP"));
  body.append(band, chips);
  if (step.kind === "lesson") {
    const lesson = step.lesson;
    body.append(makeElement("p", "lp-preview-topic", lesson.topic));
    addPreviewBlock(body, "You'll be able to", (lesson.objectives || []).slice(0, 3));
    if (lesson.belief) addPreviewBlock(body, "The myth it busts", [lesson.belief], "myth");
    if (getStepStatus(step) === "done" && (lesson.keyIdea || lesson.aha)) addPreviewBlock(body, "Your key idea", [lesson.keyIdea || lesson.aha]);
  } else if (step.kind === "activity") {
    addPreviewBlock(body, "What you'll do", [step.module.activity.objective]);
  } else if (step.kind === "quiz") {
    const best = state.quizBest[step.module.id];
    const length = getQuizLength();
    addPreviewBlock(body, "How it works", [length + " questions on Unit " + step.module.number + ". Pass with " + getQuizPassMark() + " of " + length + " to earn " + step.xp + " XP." + (best !== undefined ? " Your best so far: " + best + " of " + length + "." : "")]);
  } else {
    addPreviewBlock(body, "What's inside", ["One card per lesson, each holding that lesson's key idea. They open once you finish the unit's lessons."]);
  }
  return body;
}

// Shows one step in the preview window, sliding the new details in (once per step).
function showPreview(key) {
  const card = document.getElementById("lp-preview");
  const step = pathPage.steps.get(key);
  if (!card || !step || pathPage.previewKey === key) return;
  pathPage.previewKey = key;
  card.dataset.showing = key === pathPage.currentKey ? "next" : "other";
  const head = card.querySelector(".lp-card-title");
  if (head) head.textContent = key === pathPage.currentKey ? "Up next" : "Step details";
  const old = card.querySelector(".lp-preview-body");
  const body = buildPreviewBody(step, loadState());
  if (old) old.replaceWith(body);
  else card.append(body);
}

// The preview window: a card at the top of the side column (filled by showPreview).
function buildPreviewCard() {
  const card = makeElement("section", "lp-card lp-preview");
  card.id = "lp-preview";
  card.setAttribute("aria-labelledby", "lp-preview-title");
  card.append(buildCardHead("lp-preview-title", "Up next"));
  return card;
}

// Points the preview at whichever step the pointer or keyboard focus is on, and back at
// the step that's up next a moment after you move away from the trail.
function watchPreview() {
  const units = document.getElementById("lp-units");
  if (!units) return;
  const follow = (event) => {
    const node = event.target.closest ? event.target.closest(".path-node") : null;
    if (!node || !node.dataset.key) return;
    clearTimeout(pathPage.previewTimer);
    showPreview(node.dataset.key);
  };
  const settle = () => {
    clearTimeout(pathPage.previewTimer);
    pathPage.previewTimer = setTimeout(() => showPreview(pathPage.currentKey), 600);
  };
  units.addEventListener("pointerover", follow);
  units.addEventListener("focusin", follow);
  units.addEventListener("pointerleave", settle);
  units.addEventListener("focusout", (event) => { if (!units.contains(event.relatedTarget)) settle(); });
}

// Fills the side column: today's goal, the streak and Ember's growth, then the step preview
// in its own zone below them (path.css pins it once you scroll past the cards, so nothing
// ever slides underneath it).
function renderRail(state) {
  const rail = document.getElementById("lp-rail");
  if (!rail) return;
  const zone = makeElement("div", "lp-preview-zone");
  zone.append(buildPreviewCard());
  rail.replaceChildren(buildTodayCard(state), buildStreakCard(state), buildGrowthCard(state), zone);
  pathPage.previewKey = "";
  showPreview(pathPage.currentKey);
  fitStickySide();
}

/* ---------- Coming back: animate what changed ---------- */

// Reads what the path showed last time in this tab, or null on a first visit.
function readPathSnapshot() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(PATH_SEEN_KEY) || "null");
    return saved && Array.isArray(saved.done) ? saved : null;
  } catch (error) {
    return null;
  }
}

// Remembers what the path shows now, so next time only new progress animates.
function savePathSnapshot(state) {
  try {
    sessionStorage.setItem(PATH_SEEN_KEY, JSON.stringify({ done: getDoneKeys(state), xp: getXP(state) }));
  } catch (error) {
    // Session storage is blocked; the path just won't animate next time.
  }
}

// Ticks newly finished steps one at a time, then moves "up next" on.
async function playNewProgress(state, newKeys) {
  await pathWait(500);
  for (const key of newKeys) {
    const step = pathPage.steps.get(key);
    pathPage.shownDone.add(key);
    if (step.row) scrollRowIntoView(step.row, true);
    await pathWait(240);
    paintNode(step, state);
    if (step.row) {
      step.row.element.classList.add("is-filling");
      setTimeout(() => step.row.element.classList.remove("is-filling"), 600);
    }
    await pathWait(360);
  }
  pathPage.currentKey = findCurrentKey(pathPage.shownDone);
  paintAllNodes(state);
  renderLead();
  openStepCard(pathPage.currentKey);
  placePathEmber(true);
  pathPage.previewKey = "";
  showPreview(pathPage.currentKey);
  if (typeof setPhoenixState === "function") setPhoenixState("lessonComplete");
  const next = pathPage.steps.get(pathPage.currentKey);
  if (next && next.row) { await pathWait(240); scrollRowIntoView(next.row, true); }
  pathAnnounce(newKeys.length + (newKeys.length === 1 ? " step" : " steps") + " finished. " + (next ? "Up next: " + next.title + "." : "Every unit is finished."));
}

// Scrolls so a row sits a little above the middle of the window.
function scrollRowIntoView(row, smooth) {
  const box = row.node.getBoundingClientRect();
  const target = window.scrollY + box.top - window.innerHeight * 0.4;
  window.scrollTo({ top: Math.max(0, target), behavior: smooth && pathMotionAllowed() ? "smooth" : "auto" });
}

// True when a row is below the bottom of the window (so it needs a scroll to be seen).
function isRowBelowFold(row) {
  return row.node.getBoundingClientRect().bottom > window.innerHeight - 24;
}

// Scrolls so the unit holding a step starts just under the top bar (used once, on load).
function scrollUnitIntoView(step) {
  const unit = pathPage.units.find((item) => item.module === step.module);
  if (!unit || !unit.element) return;
  const header = document.querySelector(".site-header");
  const topBar = header ? header.getBoundingClientRect().bottom : 0;
  window.scrollTo({ top: Math.max(0, window.scrollY + unit.element.getBoundingClientRect().top - topBar - 24), behavior: "auto" });
}

// Scrolls to a step's row and gives it focus (for "Go to it").
function focusStep(key, smooth) {
  const step = pathPage.steps.get(key);
  if (!step || !step.row) return;
  openStepCard(key);
  scrollRowIntoView(step.row, smooth);
  step.row.node.focus({ preventScroll: true });
}

/* ---------- The tour ---------- */

// Starts the walkthrough of this page, if js/walkthrough.js is loaded.
function startPathTour() {
  if (typeof startWalkthrough !== "function") {
    showToast("The tour isn’t available right now.");
    return;
  }
  startWalkthrough("path", { onFinish() { updateProfile({ tourSeen: true }); } });
}

/* ---------- Test hook (only on this computer) ---------- */

// Testing only, and only on localhost: learn.html?seed=new (first visit), ?seed=start
// (set up, nothing done), ?seed=demo (some progress and a 3-day streak) or ?seed=return
// (like demo, but the last two steps animate in as if you just finished them).
function applyPathTestSeed() {
  const params = new URLSearchParams(location.search);
  const seed = params.get("seed");
  if (!seed || !["localhost", "127.0.0.1"].includes(location.hostname)) return;
  const state = createEmptyState();
  if (seed !== "new") state.profile.onboarded = true;
  if (seed === "demo" || seed === "return") {
    state.completedLessons = ["foundations/lesson-1", "foundations/lesson-2", "foundations/lesson-3", "framework/lesson-1"];
    state.completedActivities = ["foundations/training-lab"];
    state.quizBest = { foundations: 9 };   // a pass: quizzes are out of 10 (8 to pass)
    state.quizOutOf = 10;                  // already on the 10-point scale, so storage.js won't double it
    state.profile.dailyGoal = 30;
    state.days[getDayKeyBefore(0)] = { xp: 10, lessons: 1, activities: 0, quizzes: 0 };
    state.days[getDayKeyBefore(1)] = { xp: 70, lessons: 0, activities: 1, quizzes: 1 };
    state.days[getDayKeyBefore(2)] = { xp: 30, lessons: 3, activities: 0, quizzes: 0 };
  }
  saveState(state);
  try {
    sessionStorage.removeItem(PATH_SEEN_KEY);
    if (seed === "return") {
      sessionStorage.setItem(PATH_SEEN_KEY, JSON.stringify({ done: ["foundations/lesson-1", "foundations/lesson-2", "foundations/lesson-3", "foundations/chest", "foundations/activity"], xp: 50 }));
    }
  } catch (error) {
    // Session storage is blocked; the seed still works without the animation.
  }
  if (typeof refreshProgressHud === "function") refreshProgressHud();   // the header drew before the seed
  params.delete("seed");
  history.replaceState(null, "", location.pathname + (params.toString() ? "?" + params : "") + location.hash);
}

/* ---------- Start ---------- */

// Builds the list of units and steps the page draws.
function preparePathData() {
  pathPage.units = MODULES.map((module) => ({ module, steps: getUnitSteps(module) }));
  pathPage.units.forEach((unit) => unit.steps.forEach((step) => pathPage.steps.set(step.key, step)));
}

// Draws the whole page, reveals it, then plays any new progress since the last visit.
function startLearnPage() {
  const main = document.getElementById("main");
  if (!main || !document.getElementById("lp-units") || typeof MODULES === "undefined") return;
  applyPathTestSeed();
  const state = loadState();
  preparePathData();

  const snapshot = readPathSnapshot();
  const realDone = getDoneKeys(state);
  const newKeys = snapshot && pathMotionAllowed() ? realDone.filter((key) => !snapshot.done.includes(key)) : [];
  pathPage.shownDone = new Set(realDone.filter((key) => !newKeys.includes(key)));
  pathPage.currentKey = findCurrentKey(pathPage.shownDone);

  renderUnits(state);
  paintAllNodes(state);
  renderRail(state);
  renderLead();
  renderTourButton();
  if (pathPage.currentKey) openStepCard(pathPage.currentKey);
  placePathEmber(!newKeys.length);
  watchPreview();
  watchStepCards();
  watchPathEvents();

  const current = pathPage.steps.get(pathPage.currentKey);
  if (current && current.row && !location.hash && isRowBelowFold(current.row)) scrollUnitIntoView(current);
  requestAnimationFrame(() => { main.dataset.ready = "true"; fitStickySide(); });
  setTimeout(() => { main.dataset.entered = "true"; }, 2000);   // after the entrance, cards open without its delays
  savePathSnapshot(state);
  if (newKeys.length) playNewProgress(state, newKeys);
  maybeStartOnboarding(state);
}

// Keeps the side column's sticky place right when the window changes size.
function watchPathEvents() {
  let frame = 0;
  window.addEventListener("resize", () => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; fitStickySide(); });
  });
}

// Opens setup (js/onboarding.js) for a brand-new student, or when the home page's
// "Find my start" sent you here (learn.html?start=questions). A student who is already set
// up skips Ember's hello and goes straight to the first question.
function maybeStartOnboarding(state) {
  if (typeof startOnboarding !== "function") return;
  const forced = typeof getForcedOnboardingStep === "function" ? getForcedOnboardingStep() : 0;
  const asked = takeStartQuestionsRequest();
  const isNew = shouldOnboard(state);
  if (!forced && !asked && !isNew) return;
  startOnboarding({
    startAt: forced || (isNew ? 1 : 2),
    onDone(choice) {
      renderRail(loadState());
      if (typeof refreshProgressHud === "function") refreshProgressHud();
      if (choice === "tour") startPathTour();
      else focusStep(pathPage.currentKey, true);
    }
  });
}

// True when the address asks for Ember's questions (?start=questions); takes that off the
// address so a reload or the Back button doesn't open them again.
function takeStartQuestionsRequest() {
  const params = new URLSearchParams(location.search);
  if (params.get("start") !== "questions") return false;
  params.delete("start");
  history.replaceState(null, "", location.pathname + (params.toString() ? "?" + params : "") + location.hash);
  return true;
}

document.addEventListener("DOMContentLoaded", startLearnPage);
