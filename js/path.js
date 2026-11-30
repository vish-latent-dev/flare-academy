// path.js: the learning path page (learn.html). Owner: Member B.
// Draws each module as a unit banner and a winding trail of round buttons (lessons,
// a key idea chest, the activity and the quiz), the stats row, today's goals, the
// streak and Ember's growth. When you come back from a lesson, the steps you just
// finished fill in one by one and Ember hops to your next lesson.
// Every number comes from progress.js and the saved record. Ember is scripted.

const PATH_ROW = 112;              // px from one node's center to the next
const PATH_NODE = 72;              // node width and height
const PATH_TOP_PAD = 44;           // room above the first node for the "Start" tab
const PATH_SEEN_KEY = "flareAcademy.pathSeen";   // what the path showed last time, this tab only
const PATH_SVG = "http://www.w3.org/2000/svg";

// Simple 24 by 24 icons. Each part is a filled shape unless it says stroke.
const PATH_ICONS = {
  book: [{ d: "M3.5 5.2c2.9-1.1 5.7-.9 7.8.7v13.2c-2.1-1.4-4.9-1.6-7.8-.5z" }, { d: "M20.5 5.2c-2.9-1.1-5.7-.9-7.8.7v13.2c2.1-1.4 4.9-1.6 7.8-.5z" }],
  flask: [{ d: "M9 2.8h6v1.9h-1.1v4.1l5.3 8.9c.9 1.5-.2 3.5-2 3.5H6.8c-1.8 0-2.9-2-2-3.5l5.3-8.9V4.7H9z" }],
  trophy: [
    { d: "M7 3.5h10v4.8a5 5 0 0 1-10 0z" },
    { d: "M7 5.6H4.6v1.1a3 3 0 0 0 2.8 3M17 5.6h2.4v1.1a3 3 0 0 1-2.8 3", stroke: 1.8 },
    { d: "M10.7 12.8h2.6v3.6h-2.6z" },
    { d: "M7.5 16.6h9v3.4h-9z" }
  ],
  check: [{ d: "M5 12.6l4.4 4.4L19.2 7.4", stroke: 3.4 }],
  flame: [{ d: "M12 2.5c.8 3.4 5.6 5.6 5.6 11.1a5.6 5.6 0 0 1-11.2 0c0-2.3 1-4.1 2.4-5.3.1 1.8.9 3 2.1 3.5-.6-3.3-.2-6.8 1.1-9.3z" }],
  bolt: [{ d: "M13.4 2.5 5.6 13.3h5.2l-1.3 8.2 8-11.2h-5.3z" }],
  spark: [{ d: "M12 4.5c.9 4.6 2.9 6.6 7.5 7.5-4.6.9-6.6 2.9-7.5 7.5-.9-4.6-2.9-6.6-7.5-7.5 4.6-.9 6.6-2.9 7.5-7.5z" }],
  feather: [{ d: "M19.5 3.5C12 4 6.8 9.6 6.3 16.6L4 20.5l1.3.7 2.3-3.6c6.9-.6 11.6-6.6 11.9-14.1z" }],
  close: [{ d: "M6.5 6.5l11 11M17.5 6.5l-11 11", stroke: 2.2 }]
};

// Everything the page keeps track of while it's open.
const pathPage = {
  units: [],             // one entry per module: { module, steps, element, list, rows, direction }
  steps: new Map(),      // step key → step, for every step on the page
  shownDone: new Set(),  // step keys currently drawn as finished
  currentKey: "",        // the step drawn as "up next"
  ember: null,           // the perch that holds Ember and her bubble
  popover: null,
  openKey: "",           // the step whose popover is open
  shownXP: 0             // the XP number the stats row shows right now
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

// Makes one small icon from PATH_ICONS.
function makePathIcon(name, className) {
  const svg = document.createElementNS(PATH_SVG, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("class", "lp-icon " + (className || ""));
  PATH_ICONS[name].forEach((part) => {
    const shape = document.createElementNS(PATH_SVG, "path");
    shape.setAttribute("d", part.d);
    if (part.stroke) {
      shape.setAttribute("fill", "none");
      shape.setAttribute("stroke", "currentColor");
      shape.setAttribute("stroke-width", String(part.stroke));
      shape.setAttribute("stroke-linecap", "round");
      shape.setAttribute("stroke-linejoin", "round");
    } else {
      shape.setAttribute("fill", "currentColor");
    }
    svg.append(shape);
  });
  return svg;
}

// Says something once to screen readers through the page's polite live region.
function pathAnnounce(text) {
  const announcer = document.getElementById("lp-announcer");
  if (announcer) announcer.textContent = text;
}

// Counts a number up (or down) inside an element over a short time.
function countPathNumber(element, from, to, ms, format) {
  const show = (value) => { element.textContent = format ? format(value) : String(value); };
  if (!pathMotionAllowed() || from === to) { show(to); return; }
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / ms);
    const eased = 1 - Math.pow(1 - t, 3);
    show(Math.round(from + (to - from) * eased));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Steps: what is on each unit's trail ---------- */

// Lists one module's trail: its lessons, the key idea chest, the activity (if any) and the quiz.
function getUnitSteps(module) {
  const steps = module.lessons.map((lesson, index) => ({
    key: module.id + "/" + lesson.id, kind: "lesson", module, stepId: lesson.id, lesson,
    title: lesson.title, number: module.number + "." + (index + 1), position: index + 1,
    minutes: lesson.minutes, xp: XP_PER_LESSON
  }));
  steps.push({ key: module.id + "/chest", kind: "chest", module, title: "Key idea chest" });
  if (module.activity) {
    steps.push({ key: module.id + "/activity", kind: "activity", module, stepId: "activity",
      title: module.activity.title, minutes: module.activity.minutes, xp: XP_PER_ACTIVITY });
  }
  steps.push({ key: module.id + "/quiz", kind: "quiz", module, stepId: "quiz",
    title: "Unit " + module.number + " quiz", xp: XP_PER_QUIZ_PASS });
  return steps;
}

// True if a step is finished in the saved record. A chest counts as open once its unit's lessons are.
function isPathStepDone(state, step) {
  if (step.kind === "lesson") return isLessonDone(state, step.module.id, step.stepId);
  if (step.kind === "activity") return isActivityDone(state, step.module);
  if (step.kind === "quiz") return hasPassedQuiz(state, step.module.id);
  return countLessonsDone(state, step.module) === step.module.lessons.length;
}

// The keys of every finished step (and open chest) in the saved record.
function getDoneKeys(state) {
  const keys = [];
  pathPage.steps.forEach((step) => { if (isPathStepDone(state, step)) keys.push(step.key); });
  return keys;
}

// The first unfinished step (never a chest) among the steps drawn as finished.
function findCurrentKey(doneKeys) {
  for (const step of pathPage.steps.values()) {
    if (step.kind !== "chest" && !doneKeys.has(step.key)) return step.key;
  }
  return "";
}

// How a step is drawn: done, current or ahead (a chest is open or locked).
function getStepStatus(step) {
  if (step.kind === "chest") return pathPage.shownDone.has(step.key) ? "open" : "locked";
  if (pathPage.shownDone.has(step.key)) return "done";
  return step.key === pathPage.currentKey ? "current" : "ahead";
}

/* ---------- Layout: where each node sits on the winding trail ---------- */

// How far the trail swings left and right, from the width it has.
function getSwing(width) {
  return Math.round(Math.max(36, Math.min(84, (width / 2 - PATH_NODE / 2 - 16) * 0.5)));
}

// The sideways offset of the node in row "index": a smooth wave, mirrored on every other unit.
function getRowOffset(index, direction, swing) {
  return Math.round(Math.sin(index * Math.PI / 4) * swing) * direction;
}

// Places every node of one unit, then redraws its trail line.
function layoutUnit(unit) {
  const width = unit.list.clientWidth;
  const swing = getSwing(width);
  unit.width = width;
  unit.rows.forEach((row, index) => {
    row.offset = getRowOffset(index, unit.direction, swing);
    row.element.style.setProperty("--x", row.offset + "px");
  });
  if (unit.note) unit.note.style.setProperty("--x", unit.rows[unit.rows.length - 1].offset + "px");
  drawTrail(unit);
}

// Builds an SVG path through the centers of rows "from" to "to", with smooth S-curves between them.
function getTrailShape(unit, from, to) {
  const point = (index) => ({ x: unit.width / 2 + unit.rows[index].offset, y: PATH_TOP_PAD + index * PATH_ROW + PATH_ROW / 2 });
  let shape = "";
  for (let index = from; index <= to; index += 1) {
    const here = point(index);
    if (index === from) { shape = "M" + here.x + " " + here.y; continue; }
    const before = point(index - 1);
    const bend = PATH_ROW * 0.5;
    shape += " C" + before.x + " " + (before.y + bend) + " " + here.x + " " + (here.y - bend) + " " + here.x + " " + here.y;
  }
  return shape;
}

// Redraws one unit's dotted trail and the gold part you've walked so far.
function drawTrail(unit) {
  if (!unit.width) return;   // not laid out yet
  const height = PATH_TOP_PAD + unit.rows.length * PATH_ROW;
  unit.svg.setAttribute("viewBox", "0 0 " + unit.width + " " + height);
  unit.svg.setAttribute("width", String(unit.width));
  unit.svg.setAttribute("height", String(height));
  unit.base.setAttribute("d", getTrailShape(unit, 0, unit.rows.length - 1));
  const reached = getReachedRow(unit);
  unit.walked.setAttribute("d", reached > 0 ? getTrailShape(unit, 0, reached) : "");
}

// The last row the gold trail reaches: the current node, or the last finished one.
function getReachedRow(unit) {
  let reached = -1;
  unit.rows.forEach((row, index) => {
    const status = getStepStatus(row.step);
    if (status === "done" || status === "open" || status === "current") reached = index;
  });
  return reached;
}

// Places every unit again (after a resize or a change).
function layoutAllUnits() {
  pathPage.units.forEach(layoutUnit);
  placeEmber();
  placePopover();
  fitStickySide();
}

// The side column sticks under the header. If it's taller than the window, it scrolls
// with the page until its bottom shows, then sticks there instead.
function fitStickySide() {
  const side = document.querySelector(".lp-side");
  if (!side) return;
  side.style.top = "";
  const style = getComputedStyle(side);
  if (style.position !== "sticky") return;
  const below = (parseFloat(style.getPropertyValue("--app-top")) || 0) + 16;   // the app shell's top bar, if any
  if (side.offsetHeight > window.innerHeight - below - 16) side.style.top = (window.innerHeight - side.offsetHeight - 16) + "px";
  else side.style.top = below + "px";
}

/* ---------- Building the page ---------- */

// Adds the "Take the tour" button beside the page title.
function renderTourButton() {
  const top = document.querySelector(".lp-top");
  if (!top || top.querySelector(".lp-tour-button")) return;
  top.append(makeButton("button button-quiet button-small lp-tour-button", "Take the tour", () => startPathTour()));
}

// Fills in the title line under "Your path": the lesson that's up next.
function renderLead(state) {
  const lead = document.getElementById("lp-lead");
  if (!lead) return;
  const step = pathPage.steps.get(pathPage.currentKey);
  if (!step) { lead.textContent = "You've finished every unit. Ember is a Phoenix."; return; }
  const name = step.kind === "lesson" ? "Lesson " + step.number + ", " + step.title : step.title;
  lead.replaceChildren(document.createTextNode("Up next: " + name + ". "));
  const jump = makeButton("text-button lp-jump", "Go to it", () => focusStep(pathPage.currentKey, true));
  lead.append(jump);
}

// Draws the seven unit banners and their trails.
function renderUnits(state) {
  const holder = document.getElementById("lp-units");
  holder.replaceChildren();
  pathPage.units.forEach((unit, index) => {
    holder.append(buildUnit(state, unit, index));
  });
  holder.append(buildFinale(state));
}

// One unit: the coloured banner, then the trail of nodes.
function buildUnit(state, unit, index) {
  const module = unit.module;
  const section = makeElement("section", "lp-unit");
  section.style.setProperty("--unit", "var(--module-" + module.number + ")");
  section.setAttribute("aria-labelledby", "unit-title-" + module.id);
  section.append(buildBanner(state, module, index === 0));

  const trail = makeElement("div", "lp-trail");
  unit.svg = document.createElementNS(PATH_SVG, "svg");
  unit.svg.setAttribute("class", "lp-trail-line");
  unit.svg.setAttribute("aria-hidden", "true");
  unit.base = document.createElementNS(PATH_SVG, "path");
  unit.base.setAttribute("class", "lp-trail-base");
  unit.walked = document.createElementNS(PATH_SVG, "path");
  unit.walked.setAttribute("class", "lp-trail-walked");
  unit.svg.append(unit.base, unit.walked);

  unit.list = makeElement("ol", "lp-steps");
  unit.list.setAttribute("aria-label", "Unit " + module.number + " steps");
  unit.rows = unit.steps.map((step, rowIndex) => buildRow(step, rowIndex));
  unit.rows.forEach((row) => unit.list.append(row.element));

  unit.note = buildFeatherNote(state, module);
  trail.append(unit.svg, unit.list, unit.note);
  section.append(trail);
  unit.element = section;
  return section;
}

// The coloured banner: "Unit 1", the title, the tagline, progress and an Overview button.
function buildBanner(state, module, isFirst) {
  const banner = makeElement("header", "lp-banner");
  if (isFirst) banner.dataset.tour = "unit";
  const text = makeElement("div", "lp-banner-text");
  const title = makeElement("h3", "lp-banner-title", module.title);
  title.id = "unit-title-" + module.id;
  text.append(makeElement("p", "lp-banner-kicker", "Unit " + module.number), title, makeElement("p", "lp-banner-tagline", module.tagline));

  const side = makeElement("div", "lp-banner-side");
  const done = getModuleStepsDone(state, module);
  const total = getStepsInModule(module);
  side.append(
    makeElement("p", "lp-banner-count", done + " of " + total + " steps"),
    makeMeter("meter lp-banner-meter", "Unit " + module.number + " progress", done, total),
    makeButton("lp-banner-button", "Overview", () => openOverview(module))
  );
  banner.append(text, side);
  return banner;
}

// One row of the trail: the round button for one step.
function buildRow(step, rowIndex) {
  const element = makeElement("li", "lp-row");
  element.style.setProperty("--i", String(rowIndex));
  const node = makeElement("button", "path-node");
  node.type = "button";
  node.dataset.kind = step.kind;
  node.dataset.key = step.key;
  node.setAttribute("aria-controls", "lp-popover");
  node.setAttribute("aria-expanded", "false");
  node.addEventListener("click", () => togglePopover(step.key));
  if (step.kind === "chest" && step.module === MODULES[0]) node.dataset.tour = "chest";   // the tour points at the first chest
  if (step.kind === "chest") node.append(buildChestArt());
  else node.append(makeElement("span", "path-node-face"));
  element.append(node);
  const row = { step, element, node, offset: 0 };
  pathPage.steps.get(step.key).row = row;
  return row;
}

// The chest: a box and a lid drawn in CSS, with a glow that shows when it opens.
function buildChestArt() {
  const chest = makeElement("span", "lp-chest");
  chest.append(makeElement("span", "lp-chest-glow"), makeElement("span", "lp-chest-base"), makeElement("span", "lp-chest-lid"));
  chest.setAttribute("aria-hidden", "true");
  return chest;
}

// The line under each quiz: which feather passing it earns.
function buildFeatherNote(state, module) {
  const note = makeElement("p", "lp-feather-note");
  const earned = isModuleComplete(state, module);
  note.dataset.earned = String(earned);
  note.append(makePathIcon("feather", "lp-feather-icon"),
    makeElement("span", "", earned ? module.badge.name + " feather earned" : "Finish the unit to earn the " + module.badge.name + " feather"));
  return note;
}

// The end of the path: Ember fully grown, and what it takes to get there.
function buildFinale(state) {
  const finale = makeElement("section", "lp-finale");
  finale.setAttribute("aria-labelledby", "lp-finale-title");
  const done = hasFinalBadge(state);
  finale.dataset.done = String(done);
  const art = makeElement("div", "lp-finale-ember");
  if (typeof createEmber === "function") art.append(createEmber(5));
  const title = makeElement("h3", "lp-finale-title", done ? "Phoenix Rising" : "The end of the path");
  title.id = "lp-finale-title";
  finale.append(art, title, makeElement("p", "lp-finale-text", done
    ? "Every unit is finished and Ember is a Phoenix. You earned the " + FINAL_BADGE.name + " badge."
    : "Finish all 7 units to earn the " + FINAL_BADGE.name + " badge and see Ember fully grown."));
  return finale;
}

/* ---------- Node states ---------- */

// Describes a step for screen readers, like "Lesson 1.2, Reading, then coaching. Up next."
function describeStep(step, status, state) {
  const words = { done: "Finished.", current: "Up next.", ahead: "Not started yet.", open: "Open. Press to read the key ideas.", locked: "Locked until the unit's lessons are finished." };
  let name = step.title;
  if (step.kind === "lesson") name = "Lesson " + step.number + ", " + step.title;
  if (step.kind === "activity") name = "Activity, " + step.title;
  if (step.kind === "chest") name = "Unit " + step.module.number + " key idea chest";
  let extra = "";
  if (step.kind === "quiz" && state.quizBest[step.module.id] !== undefined) extra = " Best score " + state.quizBest[step.module.id] + " of 5.";
  return name + ". " + words[status] + extra;
}

// Draws one node in its status: its colour, its icon and its label.
function paintNode(step, state) {
  const row = step.row;
  if (!row) return;
  const status = getStepStatus(step);
  row.node.dataset.status = status;
  row.element.dataset.status = status;
  row.node.setAttribute("aria-label", describeStep(step, status, state));
  if (step.kind === "chest") return;
  if (status === "current") row.node.dataset.tour = "next";
  else delete row.node.dataset.tour;
  const face = row.node.querySelector(".path-node-face");
  const icon = status === "done" ? "check" : { lesson: "book", activity: "flask", quiz: "trophy" }[step.kind];
  if (face.dataset.icon !== icon) {
    face.dataset.icon = icon;
    face.replaceChildren(makePathIcon(icon));
  }
  updateStartTab(row, status === "current");
}

// Shows or removes the bouncing "Start" tab above the current node.
function updateStartTab(row, isCurrent) {
  const existing = row.element.querySelector(".lp-start");
  if (!isCurrent) { if (existing) existing.remove(); return; }
  if (existing) return;
  const step = row.step;
  const tab = makeElement("span", "lp-start", step.kind === "quiz" ? "Quiz" : "Start");
  tab.setAttribute("aria-hidden", "true");
  row.element.append(tab);
}

// Draws every node, the trails and the unit progress in their current statuses.
function paintAllNodes(state) {
  pathPage.steps.forEach((step) => paintNode(step, state));
  pathPage.units.forEach(drawTrail);
}

/* ---------- Ember on the path ---------- */

// Makes the perch that holds Ember and her "Up next" bubble.
function buildEmberPerch() {
  const perch = makeElement("div", "lp-ember");
  perch.dataset.tour = "ember";
  const bubble = makeElement("div", "lp-ember-bubble");
  bubble.append(makeElement("p", "lp-ember-bubble-kicker", "Up next"), makeElement("p", "lp-ember-bubble-title", ""));
  const spot = makeElement("div", "lp-ember-art");
  if (typeof createEmber === "function") {
    const ember = createEmber();
    spot.append(ember);
    if (typeof attachEmberInteractions === "function") attachEmberInteractions(ember);
  }
  perch.append(bubble, spot);
  return perch;
}

// Writes Ember's bubble for the current step.
function fillEmberBubble() {
  const perch = pathPage.ember;
  const step = pathPage.steps.get(pathPage.currentKey);
  if (!perch || !step) return;
  const title = perch.querySelector(".lp-ember-bubble-title");
  title.textContent = step.kind === "lesson" ? step.number + " " + step.title : step.title;
}

// Size of Ember and her bubble, smaller on phones.
function getEmberSizes(width) {
  return width < 480 ? { ember: 64, bubble: 128, gap: 12 } : { ember: 88, bubble: 176, gap: 20 };
}

// True if two boxes ({left, top, right, bottom}) overlap.
function pathBoxesOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

// Works out a place for Ember beside the current node (and her bubble above or below her)
// that stays inside the trail and never covers another node or the "Start" tab.
function chooseEmberPlace(unit, rowIndex, bubbleHeight) {
  const sizes = getEmberSizes(unit.width);
  const offset = unit.rows[rowIndex].offset;
  const centerX = unit.width / 2 + offset;
  const centerY = PATH_ROW / 2;
  const half = PATH_NODE / 2;
  const blockers = [{ left: centerX - 44, right: centerX + 44, top: centerY - half - 46, bottom: centerY - half - 4 }];
  unit.rows.forEach((row, index) => {
    if (index === rowIndex) return;
    const x = unit.width / 2 + row.offset;
    const y = centerY + (index - rowIndex) * PATH_ROW;
    blockers.push({ left: x - half - 6, right: x + half + 6, top: y - half - 8, bottom: y + half + 8 });
  });
  const firstSide = offset > 0 ? -1 : 1;
  const topLimit = -(PATH_TOP_PAD + rowIndex * PATH_ROW) + 4;
  const bottomLimit = (unit.rows.length - rowIndex) * PATH_ROW + 40;
  const fits = (box) => box.left >= 6 && box.right <= unit.width - 6 && box.top >= topLimit && box.bottom <= bottomLimit
    && !blockers.some((blocker) => pathBoxesOverlap(box, blocker));
  for (const bubbleSpot of ["above", "below", "none"]) {
    for (const side of [firstSide, -firstSide]) {
      const left = side > 0 ? centerX + half + sizes.gap : centerX - half - sizes.gap - sizes.ember;
      const ember = { left, right: left + sizes.ember, top: centerY + half - sizes.ember, bottom: centerY + half };
      const bubbleLeft = side > 0 ? left : left + sizes.ember - sizes.bubble;
      const bubbleTop = bubbleSpot === "above" ? ember.top - 10 - bubbleHeight : ember.bottom + 8;
      const bubble = { left: bubbleLeft, right: bubbleLeft + sizes.bubble, top: bubbleTop, bottom: bubbleTop + bubbleHeight };
      if (fits(ember) && (bubbleSpot === "none" || fits(bubble))) return { side, bubbleSpot, ember, bubble, sizes };
    }
  }
  const left = centerX + half + sizes.gap;
  return { side: 1, bubbleSpot: "none", ember: { left, top: centerY + half - sizes.ember }, bubble: null, sizes };
}

// Moves Ember's perch into the current node's row and places her and her bubble.
function placeEmber() {
  const perch = pathPage.ember;
  const step = pathPage.steps.get(pathPage.currentKey);
  if (!perch) return;
  if (!step || !step.row) { perch.hidden = true; return; }
  perch.hidden = false;
  const unit = pathPage.units.find((item) => item.module === step.module);
  const rowIndex = unit.rows.indexOf(step.row);
  if (perch.parentElement !== step.row.element) step.row.element.append(perch);
  const bubble = perch.querySelector(".lp-ember-bubble");
  const sizes = getEmberSizes(unit.width);
  bubble.style.width = sizes.bubble + "px";
  const place = chooseEmberPlace(unit, rowIndex, bubble.offsetHeight || 64);
  perch.style.setProperty("--ember-size", place.sizes.ember + "px");
  const art = perch.querySelector(".lp-ember-art");
  art.style.left = place.ember.left + "px";
  art.style.top = place.ember.top + "px";
  perch.dataset.side = place.side > 0 ? "right" : "left";
  bubble.hidden = place.bubbleSpot === "none";
  if (place.bubble) {
    bubble.dataset.spot = place.bubbleSpot;
    bubble.style.left = place.bubble.left + "px";
    bubble.style.top = place.bubble.top + "px";
  }
}

// Ember hops from where she is to her new place, so the move reads as one motion.
function hopEmber() {
  const art = pathPage.ember && pathPage.ember.querySelector(".lp-ember-art");
  const before = art ? art.getBoundingClientRect() : null;
  placeEmber();
  fillEmberBubble();
  if (!art || !before || !pathMotionAllowed() || typeof art.animate !== "function") return;
  const after = art.getBoundingClientRect();
  const dx = before.left - after.left;
  const dy = before.top - after.top;
  art.animate([
    { transform: "translate(" + dx + "px, " + dy + "px)" },
    { transform: "translate(" + dx / 2 + "px, " + (dy / 2 - 46) + "px)", offset: 0.5 },
    { transform: "translate(0, 0)" }
  ], { duration: 720, easing: "cubic-bezier(0.65, 0, 0.35, 1)" });
}

/* ---------- The popover for one node ---------- */

// Builds the one popover the page reuses for every node.
function buildPopover() {
  const popover = makeElement("div", "lp-popover");
  popover.id = "lp-popover";
  popover.setAttribute("role", "dialog");
  popover.setAttribute("aria-labelledby", "lp-popover-title");
  popover.hidden = true;
  return popover;
}

// The popover's words and button for one step.
function fillPopover(step, state) {
  const popover = pathPage.popover;
  const status = getStepStatus(step);
  popover.dataset.status = status;
  popover.replaceChildren(makeElement("span", "lp-popover-arrow"));
  const kicker = makeElement("p", "lp-popover-kicker", getPopoverKicker(step));
  const title = makeElement("h3", "lp-popover-title", step.kind === "chest" ? "Key idea chest" : step.title);
  title.id = "lp-popover-title";
  popover.append(kicker, title, makeElement("p", "lp-popover-meta", getPopoverMeta(step, state)));
  popover.append(makeElement("p", "lp-popover-note", getPopoverNote(step, status, state)));
  const action = buildPopoverAction(step, status);
  if (action) popover.append(action);
}

// The small line above the popover title, like "Lesson 2 of 3".
function getPopoverKicker(step) {
  if (step.kind === "lesson") return "Lesson " + step.position + " of " + step.module.lessons.length + " in unit " + step.module.number;
  if (step.kind === "activity") return "Activity in unit " + step.module.number;
  if (step.kind === "quiz") return "Unit " + step.module.number + " quiz";
  return "Unit " + step.module.number + " reward";
}

// The time and reward line, like "12 min, +10 XP".
function getPopoverMeta(step, state) {
  if (step.kind === "chest") return step.module.lessons.length + " key idea cards inside";
  if (step.kind === "quiz") {
    const best = state.quizBest[step.module.id];
    return "5 questions, pass with 4. +" + step.xp + " XP" + (best !== undefined ? ". Best so far: " + best + " of 5" : "");
  }
  return (step.minutes ? step.minutes + " min, " : "") + "+" + step.xp + " XP";
}

// One sentence on what this step's status means.
function getPopoverNote(step, status, state) {
  if (step.kind === "chest") {
    const done = countLessonsDone(state, step.module);
    return status === "open" ? "You opened this chest by finishing the unit's lessons." : "Finish this unit's lessons to open it. " + done + " of " + step.module.lessons.length + " done.";
  }
  if (status === "done") return step.kind === "quiz" ? "Passed. Retake it any time to beat your best." : "Finished. Come back to review it any time.";
  if (status === "current") return "This is your next step. Ember will be right beside you.";
  return "You can jump ahead. Earlier lessons make this one easier.";
}

// The popover's main button: Start, Review or Jump ahead (or Read the key ideas).
function buildPopoverAction(step, status) {
  if (step.kind === "chest") {
    if (status !== "open") return null;
    return makeButton("button button-primary button-small lp-popover-action", "Read the key ideas", () => { closePopover(false); openKeyIdeas(step.module); });
  }
  const labels = { done: "Review", current: "Start", ahead: "Jump ahead" };
  const nouns = { lesson: "lesson", activity: "activity", quiz: "quiz" };
  let text = labels[status] + " " + nouns[step.kind];
  if (step.kind === "quiz" && status === "done") text = "Retake quiz";
  const link = makeElement("a", "button button-small lp-popover-action " + (status === "ahead" ? "button-quiet" : "button-primary"), text);
  link.href = getStepAddress(step.module.id, step.stepId);
  return link;
}

// Opens a node's popover, or closes it if it's already open.
function togglePopover(key) {
  if (pathPage.openKey === key) { closePopover(true); return; }
  openPopover(key);
}

// Opens the popover under one node and moves focus to its button.
function openPopover(key) {
  const step = pathPage.steps.get(key);
  if (!step || !step.row) return;
  closePopover(false);
  pathPage.openKey = key;
  fillPopover(step, loadState());
  step.row.element.append(pathPage.popover);
  step.row.element.dataset.open = "true";
  step.row.node.setAttribute("aria-expanded", "true");
  pathPage.popover.hidden = false;
  placePopover();
  const action = pathPage.popover.querySelector(".lp-popover-action");
  (action || step.row.node).focus({ preventScroll: true });
  ensurePopoverVisible();
}

// Closes the popover. With returnFocus, focus goes back to the node that opened it.
function closePopover(returnFocus) {
  const step = pathPage.steps.get(pathPage.openKey);
  pathPage.openKey = "";
  if (!pathPage.popover || pathPage.popover.hidden) return;
  pathPage.popover.hidden = true;
  if (step && step.row) {
    delete step.row.element.dataset.open;
    step.row.node.setAttribute("aria-expanded", "false");
    if (returnFocus) step.row.node.focus({ preventScroll: true });
  }
}

// Places the open popover under its node, kept inside the trail, with its arrow on the node.
function placePopover() {
  const step = pathPage.steps.get(pathPage.openKey);
  if (!step || !pathPage.popover || pathPage.popover.hidden) return;
  const unit = pathPage.units.find((item) => item.module === step.module);
  const width = Math.min(300, unit.width - 16);
  const center = unit.width / 2 + step.row.offset;
  const left = Math.max(8, Math.min(center - width / 2, unit.width - width - 8));
  const popover = pathPage.popover;
  popover.style.width = width + "px";
  popover.style.left = left + "px";
  popover.style.top = (PATH_ROW / 2 + PATH_NODE / 2 + 16) + "px";
  popover.style.setProperty("--arrow-x", (center - left) + "px");
}

// How much of the window's bottom edge the app shell covers (its tab bar on narrow screens).
function getBottomInset() {
  const shell = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--app-bottom"));
  if (shell) return shell + 16;
  return window.innerWidth < 1024 ? 80 : 16;
}

// Scrolls a little if the open popover would be cut off at the bottom of the window.
function ensurePopoverVisible() {
  const box = pathPage.popover.getBoundingClientRect();
  const overflow = box.bottom - (window.innerHeight - getBottomInset());
  if (overflow > 0) window.scrollBy({ top: overflow, behavior: pathMotionAllowed() ? "smooth" : "auto" });
}

// Closes the popover when the student presses somewhere else on the page.
function closePopoverOnOutsidePress(event) {
  if (!pathPage.openKey) return;
  const step = pathPage.steps.get(pathPage.openKey);
  if (pathPage.popover.contains(event.target) || (step && step.row.node.contains(event.target))) return;
  closePopover(false);
}

// Escape closes the popover and puts focus back on its node.
function closePopoverOnEscape(event) {
  if (event.key === "Escape" && pathPage.openKey && !document.querySelector("dialog[open]")) closePopover(true);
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
  dialog.style.setProperty("--unit", "var(--module-" + module.number + ")");
  dialog.append(makeElement("p", "lp-dialog-lead", module.objective));
  const list = makeElement("ol", "lp-overview-steps");
  getUnitSteps(module).filter((step) => step.kind !== "chest").forEach((step) => {
    const item = makeElement("li", "lp-overview-step");
    const done = isPathStepDone(state, step);
    item.dataset.done = String(done);
    const link = makeElement("a", "", step.kind === "lesson" ? step.number + " " + step.title : step.title);
    link.href = getStepAddress(module.id, step.stepId);
    const facts = (step.minutes ? step.minutes + " min, " : "") + "+" + step.xp + " XP" + (done ? ", finished" : "");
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

// Shows the unit's key idea cards: one per lesson, face up once that lesson is finished.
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
      makeElement("p", "lp-idea-line", card.earned ? card.lesson.aha : "Finish this lesson to turn the card over."));
    list.append(item);
  });
  dialog.append(list);
  dialog.showModal();
}

// Lets the student change their daily XP goal.
function openGoalPicker() {
  const state = loadState();
  const dialog = makePathDialog("lp-goal-picker", "Pick a daily goal");
  dialog.append(makeElement("p", "lp-dialog-lead", "Your goal only sets today's target. You can change it any time."));
  const group = makeElement("div", "lp-goal-options");
  group.setAttribute("role", "radiogroup");
  group.setAttribute("aria-label", "Daily goal");
  ONBOARDING_GOALS.forEach((goal) => {
    const option = makeButton("lp-goal-option", "", () => {
      updateProfile({ dailyGoal: goal.xp });
      dialog.close();
      renderRail(loadState());
      renderStats(loadState(), getXP(loadState()));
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

/* ---------- The stats row ---------- */

// One stat chip: an icon (or a tiny Ember), a value and a short label.
function buildStat(kind, icon, value, label, fullLabel) {
  const item = makeElement("li", "lp-stat");
  item.dataset.kind = kind;
  const iconBox = makeElement("span", "lp-stat-icon");
  if (typeof icon === "string") iconBox.append(makePathIcon(icon));
  else iconBox.append(icon);
  const text = makeElement("span", "lp-stat-text");
  const valueText = makeElement("strong", "lp-stat-value", value);
  valueText.setAttribute("aria-hidden", "true");
  const labelText = makeElement("span", "lp-stat-label", label);
  labelText.setAttribute("aria-hidden", "true");
  text.append(valueText, labelText, makeElement("span", "visually-hidden", fullLabel));
  item.append(iconBox, text);
  return item;
}

// Fills the stats row: streak, today's XP, total XP, feathers and Ember's stage.
function renderStats(state, shownXP) {
  const list = document.getElementById("lp-stats");
  if (!list) return;
  const streak = getStreak(state);
  const today = getTodayXP(state);
  const goal = getDailyGoal(state);
  const feathers = getModuleBadges(state).filter((badge) => badge.earned).length;
  const stage = getStage(state);
  const tiny = makeElement("span", "lp-stat-ember");
  if (typeof createEmber === "function") tiny.append(createEmber(stage.number));
  list.replaceChildren(
    buildStat("streak", "flame", String(streak), "streak", streak + " day streak"),
    buildStat("today", "bolt", today + "/" + goal, "today", today + " of " + goal + " XP today"),
    buildStat("xp", "spark", String(shownXP), "total XP", getXP(state) + " XP in total"),
    buildStat("feathers", "feather", feathers + "/" + MODULES.length, "feathers", feathers + " of " + MODULES.length + " feathers"),
    buildStat("stage", tiny, stage.name, "stage", "Ember is a " + stage.name)
  );
  list.querySelector('[data-kind="streak"]').dataset.active = String(streak > 0);
}

/* ---------- The side rail ---------- */

// Builds the progress ring for the daily goal.
function buildGoalRing(today, goal) {
  const ring = makeElement("div", "lp-ring");
  const svg = document.createElementNS(PATH_SVG, "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("aria-hidden", "true");
  const track = document.createElementNS(PATH_SVG, "circle");
  const fill = document.createElementNS(PATH_SVG, "circle");
  [track, fill].forEach((circle) => {
    circle.setAttribute("cx", "50");
    circle.setAttribute("cy", "50");
    circle.setAttribute("r", "42");
    circle.setAttribute("pathLength", "100");
  });
  track.setAttribute("class", "lp-ring-track");
  fill.setAttribute("class", "lp-ring-fill");
  fill.style.setProperty("--ring", String(Math.min(100, Math.round((today / goal) * 100))));
  fill.setAttribute("data-empty", String(today === 0));   // a 0 ring would still show a round dot
  svg.append(track, fill);
  const center = makeElement("span", "lp-ring-center");
  center.append(makeElement("strong", "", String(today)), makeElement("span", "", "of " + goal + " XP"));
  ring.append(svg, center);
  ring.setAttribute("role", "img");
  ring.setAttribute("aria-label", today + " of " + goal + " XP today");
  return ring;
}

// The Today card: the daily goal ring with how much is left, then the three daily quests.
function buildTodayCard(state) {
  const today = getTodayXP(state);
  const goal = getDailyGoal(state);
  const card = makeElement("section", "lp-card lp-today");
  card.dataset.tour = "goals";
  card.setAttribute("aria-labelledby", "lp-today-title");
  const head = makeElement("div", "lp-card-head");
  const title = makeElement("h2", "lp-card-title", "Today");
  title.id = "lp-today-title";
  head.append(title, makeButton("text-button lp-card-link", "Change goal", openGoalPicker));
  const left = Math.max(0, goal - today);
  const lessons = Math.ceil(left / XP_PER_LESSON);
  const line = left === 0 ? "Goal met. Ember is glowing." : left + " XP to go, about " + lessons + (lessons === 1 ? " lesson." : " lessons.");
  const name = (ONBOARDING_GOALS.find((item) => item.xp === goal) || { name: "Your goal" }).name;
  const text = makeElement("div", "lp-goal-text");
  text.append(makeElement("p", "lp-goal-name", name + " goal, " + goal + " XP a day"), makeElement("p", "lp-goal-line", line));
  const body = makeElement("div", "lp-goal-body");
  body.dataset.met = String(left === 0);
  body.append(buildGoalRing(today, goal), text);
  card.append(head, body, makeElement("h3", "lp-card-subhead", "Daily quests"), buildQuestList(state));
  return card;
}

// The three daily quests, each with a bar. They reset at midnight, the student's time.
function buildQuestList(state) {
  const list = makeElement("ul", "lp-quest-list");
  getDailyQuests(state).forEach((quest) => {
    const item = makeElement("li", "lp-quest");
    item.dataset.done = String(quest.done);
    const mark = makeElement("span", "lp-quest-mark");
    mark.append(makePathIcon(quest.done ? "check" : quest.id === "xp" ? "bolt" : quest.id === "lesson" ? "book" : "trophy"));
    const text = makeElement("div", "lp-quest-text");
    const meter = makeMeter("meter lp-quest-meter", quest.title, quest.current, quest.target);
    meter.setAttribute("aria-valuetext", quest.current + " of " + quest.target + (quest.done ? ", done" : ""));
    text.append(makeElement("p", "lp-quest-title", quest.title), meter);
    item.append(mark, text, makeElement("span", "lp-quest-count", quest.current + "/" + quest.target));
    list.append(item);
  });
  return list;
}

// The streak card: days in a row, and the last seven days as dots.
function buildStreakCard(state) {
  const streak = getStreak(state);
  const card = makeElement("section", "lp-card lp-streak");
  card.setAttribute("aria-labelledby", "lp-streak-title");
  card.dataset.active = String(streak > 0);
  const head = makeElement("div", "lp-streak-head");
  const flame = makeElement("span", "lp-streak-flame");
  flame.append(makePathIcon("flame"));
  const title = makeElement("h2", "lp-card-title", streak > 0 ? streak + " day streak" : "No streak yet");
  title.id = "lp-streak-title";
  let note = "Finish a lesson to start one.";
  if (streak > 0) note = getTodayXP(state) > 0 ? "You kept it going today." : "Earn any XP today to keep it.";
  const words = makeElement("div", "lp-streak-words");
  words.append(title, makeElement("p", "lp-streak-note", note));
  head.append(flame, words);
  const week = makeElement("ol", "lp-week");
  week.setAttribute("aria-label", "The last 7 days");
  getWeekDays(state).forEach((day) => {
    const item = makeElement("li", "lp-day");
    item.dataset.done = String(day.done);
    if (day.isToday) item.dataset.today = "true";
    const dot = makeElement("span", "lp-day-dot");
    if (day.done) dot.append(makePathIcon("check"));
    item.append(dot, makeElement("span", "lp-day-letter", day.letter));
    item.append(makeElement("span", "visually-hidden", (day.isToday ? "Today, " : day.name + ", ") + (day.done ? "practiced" : "no practice")));
    week.append(item);
  });
  card.append(head, week);
  return card;
}

// Ember's growth card: her stage now, the XP to the next one, and all five stages.
function buildGrowthCard(state) {
  const stage = getStage(state);
  const next = getNextStage(state);
  const xp = getXP(state);
  const card = makeElement("section", "lp-card lp-growth");
  card.dataset.tour = "growth";
  card.setAttribute("aria-labelledby", "lp-growth-title");
  const art = makeElement("div", "lp-growth-ember");
  if (typeof createEmber === "function") art.append(createEmber(stage.number));
  const title = makeElement("h2", "lp-card-title");
  title.id = "lp-growth-title";
  title.append(document.createTextNode("Ember is a "), makeElement("strong", "", stage.name));
  const from = getStageMinXP(stage);
  const to = next ? getStageMinXP(next) : from;
  const meter = next ? makeMeter("meter lp-growth-meter", "XP toward " + next.name, xp - from, to - from) : makeMeter("meter lp-growth-meter", "Ember is fully grown", 1, 1);
  const top = makeElement("div", "lp-growth-top");
  const words = makeElement("div", "lp-growth-words");
  words.append(title, makeElement("p", "lp-growth-next", next ? (to - xp) + " XP until " + next.name : "Fully grown"), meter);
  top.append(art, words);
  card.append(top, buildStageLadder(stage, xp));
  return card;
}

// The five stages in a row, each marked reached or not.
function buildStageLadder(stage, xp) {
  const ladder = makeElement("ol", "lp-ladder");
  ladder.setAttribute("aria-label", "Ember's five stages");
  STAGES.forEach((item) => {
    const step = makeElement("li", "lp-ladder-step");
    const reached = xp >= getStageMinXP(item);
    step.dataset.reached = String(reached);
    if (item.number === stage.number) step.dataset.current = "true";
    step.append(makeElement("span", "lp-ladder-dot"), makeElement("span", "lp-ladder-name", item.name), makeElement("span", "lp-ladder-xp", getStageMinXP(item) + " XP"));
    ladder.append(step);
  });
  return ladder;
}

// Fills the side rail: today's goal and quests, the streak, Ember's growth and the tour.
function renderRail(state) {
  const rail = document.getElementById("lp-rail");
  if (!rail) return;
  rail.replaceChildren(buildTodayCard(state), buildStreakCard(state), buildGrowthCard(state));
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

// Fills newly finished steps one at a time, counts up the XP, then moves Ember on.
async function playNewProgress(state, newKeys, fromXP) {
  await pathWait(650);
  for (const key of newKeys) {
    const step = pathPage.steps.get(key);
    pathPage.shownDone.add(key);
    if (step.row) scrollRowIntoView(step.row, true);
    await pathWait(260);
    paintNode(step, state);
    if (step.row) {
      step.row.element.classList.add("is-filling");
      setTimeout(() => step.row.element.classList.remove("is-filling"), 900);
      if (step.xp) floatXP(step.row, step.xp);
    }
    pathPage.units.forEach(drawTrail);
    await pathWait(520);
  }
  const xpValue = document.querySelector('.lp-stat[data-kind="xp"] .lp-stat-value');
  if (xpValue) countPathNumber(xpValue, fromXP, getXP(state), 900);
  pathPage.currentKey = findCurrentKey(pathPage.shownDone);
  paintAllNodes(state);
  hopEmber();
  if (typeof setPhoenixState === "function") setPhoenixState("lessonComplete");
  const next = pathPage.steps.get(pathPage.currentKey);
  if (next && next.row) { await pathWait(300); scrollRowIntoView(next.row, true); }
  pathAnnounce(newKeys.length + (newKeys.length === 1 ? " step" : " steps") + " finished. " + (next ? "Up next: " + next.title + "." : "Every unit is finished."));
}

// Shows "+10 XP" rising from a node that just filled.
function floatXP(row, xp) {
  if (!pathMotionAllowed()) return;
  const float = makeElement("span", "lp-xp-float", "+" + xp + " XP");
  float.setAttribute("aria-hidden", "true");
  row.element.append(float);
  setTimeout(() => float.remove(), 1300);
}

// Scrolls so a row sits in the middle of the window.
function scrollRowIntoView(row, smooth) {
  const box = row.node.getBoundingClientRect();
  const target = window.scrollY + box.top - window.innerHeight * 0.45;
  window.scrollTo({ top: Math.max(0, target), behavior: smooth && pathMotionAllowed() ? "smooth" : "auto" });
}

// Scrolls to a step's node and gives it focus (for "Go to it").
function focusStep(key, smooth) {
  const step = pathPage.steps.get(key);
  if (!step || !step.row) return;
  scrollRowIntoView(step.row, smooth);
  step.row.node.focus({ preventScroll: true });
}

/* ---------- The tour ---------- */

// Starts the walkthrough of this page, if js/walkthrough.js is loaded.
function startPathTour() {
  closePopover(false);
  if (typeof startWalkthrough !== "function") {
    showToast("The tour isn't available right now.");
    return;
  }
  const current = pathPage.steps.get(pathPage.currentKey);
  if (current && current.row) scrollRowIntoView(current.row, false);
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
    state.quizBest = { foundations: 5 };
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
  pathPage.units = MODULES.map((module, index) => ({ module, steps: getUnitSteps(module), direction: index % 2 === 0 ? 1 : -1 }));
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
  pathPage.shownXP = newKeys.length ? Math.min(snapshot.xp, getXP(state)) : getXP(state);

  renderStats(state, pathPage.shownXP);
  renderRail(state);
  renderUnits(state);
  pathPage.popover = buildPopover();
  document.getElementById("lp-units").append(pathPage.popover);   // hidden until a node opens it
  pathPage.ember = buildEmberPerch();
  paintAllNodes(state);
  layoutAllUnits();
  fillEmberBubble();
  placeEmber();
  renderLead(state);
  renderTourButton();
  markFocusUnit();
  watchPathEvents();

  const current = pathPage.steps.get(pathPage.currentKey);
  if (current && current.row && !location.hash) scrollRowIntoView(current.row, false);
  requestAnimationFrame(() => {
    main.dataset.ready = "true";
    main.dataset.intro = "play";   // the focus unit's nodes pop in once, then the attribute goes
    setTimeout(() => { delete main.dataset.intro; }, 2400);
  });
  savePathSnapshot(state);
  if (newKeys.length) playNewProgress(state, newKeys, pathPage.shownXP);
  maybeStartOnboarding(state);
}

// Marks the unit with the current step, so its nodes are the ones that pop in on load.
function markFocusUnit() {
  const step = pathPage.steps.get(pathPage.currentKey) || pathPage.steps.values().next().value;
  pathPage.units.forEach((unit) => { unit.element.dataset.focus = String(unit.module === step.module); });
}

// Listens for resizes, outside presses and Escape.
function watchPathEvents() {
  let frame = 0;
  window.addEventListener("resize", () => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; layoutAllUnits(); });
  });
  document.addEventListener("pointerdown", closePopoverOnOutsidePress);
  document.addEventListener("keydown", closePopoverOnEscape);
}

// Opens first-visit setup for a brand-new student (js/onboarding.js).
function maybeStartOnboarding(state) {
  if (typeof startOnboarding !== "function") return;
  const forced = typeof getForcedOnboardingStep === "function" ? getForcedOnboardingStep() : 0;
  if (!forced && !shouldOnboard(state)) return;
  startOnboarding({
    startAt: forced || 1,
    onDone(choice) {
      renderStats(loadState(), getXP(loadState()));
      renderRail(loadState());
      if (choice === "tour") startPathTour();
      else focusStep(pathPage.currentKey, true);
    }
  });
}

document.addEventListener("DOMContentLoaded", startLearnPage);
