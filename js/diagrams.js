// diagrams.js: turns a lesson's "visual" data into a teaching figure, drawn with page
// elements and inline SVG (no pictures, no innerHTML). Each kind has its own shape,
// because each one teaches a different relationship:
//   nested    rings around one center: what belongs inside what
//   cycle     stations on one loop track, with a Step through control
//   flow      a pipeline of stages joined by pipes, with a Step through control
//   columns   side-by-side panels, with matching rows when the rows pair up
//   grid      competency tiles, drawn as a map, groups, a hub, a checklist or an anatomy
//   spectrum  a real scale with labeled marks and a key
//   stack     exploded layers, each plate labeled to its right, with a Step through control
// Positions are measured from the real page after every width change. Each figure plays
// its entrance once when it scrolls into view, then rests. Without motion (the device
// setting or our Animations switch) everything is shown complete at once.
// Ember's guide uses focusDiagramPart() and getDiagramParts() to point at parts.
// Owner: Member A (look) and Member B (logic).

const DIAGRAM_SVG_NS = "http://www.w3.org/2000/svg";
const DIAGRAM_XLINK_NS = "http://www.w3.org/1999/xlink";

const DIAGRAM_BUILDERS = {
  nested: buildNestedDiagram,
  cycle: buildCycleDiagram,
  flow: buildFlowDiagram,
  columns: buildColumnsDiagram,
  grid: buildGridDiagram,
  spectrum: buildSpectrumDiagram,
  stack: buildStackDiagram
};

// What the token example shows at each station of the Read, Score, Pick, Add loop.
const TOKEN_SHELF_STAGES = ["read", "score", "pick", "add"];

const diagramStates = new WeakMap();   // each figure's drawing record, found again by the focus API
let diagramWatcher = null;             // one IntersectionObserver plays each entrance once
let diagramResizer = null;             // one ResizeObserver redraws a figure when its width changes
let diagramCount = 0;                  // gives every figure its own SVG ids

// ==========================================================================
// The public functions
// ==========================================================================

// Builds the figure for one visual: the drawing, any step controls, then its caption.
// Returns null for an unknown type.
function renderVisual(visual) {
  const build = visual && DIAGRAM_BUILDERS[visual.type];
  if (!build) return null;
  diagramCount += 1;
  const figure = makeElement("figure", "diagram diagram-" + visual.type);
  figure.dataset.type = visual.type;
  const probe = makeElement("div", "diagram-probe");
  probe.setAttribute("aria-hidden", "true");
  const drawing = makeElement("div", "diagram-drawing");
  drawing.setAttribute("role", "img");
  drawing.setAttribute("aria-label", visual.alt || visual.caption || "Diagram");
  figure.append(probe, drawing);
  const state = makeDiagramState(figure, drawing, probe, visual);
  build(state);
  if (state.steps && state.steps.length) figure.append(buildDiagramControls(state));
  if (visual.caption) figure.append(makeElement("figcaption", "diagram-caption", visual.caption));
  watchDiagram(state);
  return figure;
}

// Brings one part of a diagram forward: a gold outline, a slight lift and its note.
// Pass null to restore the whole view. Returns true when the part (or figure) was found.
function focusDiagramPart(figure, key) {
  const state = findDiagramState(figure);
  if (!state) return false;
  showDiagramNow(state);
  if (key === null || key === undefined || key === "") {
    if (state.steps) setDiagramStep(state, -1, false);
    else markActivePart(state, null);
    return true;
  }
  const part = findDiagramPart(state, key);
  if (!part) return false;
  const stepIndex = state.steps ? state.steps.findIndex((step) => step.key === part.key) : -1;
  if (stepIndex >= 0) setDiagramStep(state, stepIndex, false);
  else markActivePart(state, part.key);
  return true;
}

// Lists a diagram's labeled parts in reading order, as { key, label, element }.
function getDiagramParts(figure) {
  const state = findDiagramState(figure);
  if (!state) return [];
  return state.parts.map((part) => ({ key: part.key, label: part.label, element: part.element }));
}

// Turns a label into its key: lowercase, with every character that isn't a letter changed to "-".
// For example "Large language models" becomes "large-language-models".
function diagramKey(label) {
  const text = label === undefined || label === null ? "" : String(label);
  return text.toLowerCase().replace(/[^a-z]/g, "-");
}

// ==========================================================================
// Shared helpers: the figure's record, parts, SVG and measuring
// ==========================================================================

// Creates the record that remembers a figure's parts, layout and current step.
function makeDiagramState(figure, drawing, probe, visual) {
  const state = {
    id: "dg" + diagramCount, figure: figure, drawing: drawing, probe: probe, visual: visual,
    parts: [], active: null, width: 0, svg: null, steps: null, stepIndex: -1,
    draw: null, afterDraw: null, onStep: null, onActive: null, onReveal: null,
    frame: 0, timers: [], controls: null
  };
  diagramStates.set(figure, state);
  return state;
}

// Squeezes a key for matching, so "what-s-the-goal-" and "what-s-the-goal" find the same part.
function looseDiagramKey(key) {
  return diagramKey(key).replace(/-+/g, "-").replace(/^-|-$/g, "");
}

// Keeps a number between a low and a high limit.
function clampDiagram(value, low, high) {
  return Math.min(high, Math.max(low, value));
}

// Rounds a coordinate to one decimal place so SVG attributes stay short.
function roundDiagram(value) {
  return Math.round(value * 10) / 10;
}

// Eases motion in and out, so moving things start and stop gently.
function easeDiagram(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Wraps a distance onto a loop of the given length (so -5 on a 100 loop is 95).
function wrapDiagram(value, length) {
  return length ? ((value % length) + length) % length : 0;
}

// Ends a note with a period when it has no closing punctuation, for the status line.
function finishDiagramSentence(text) {
  if (!text) return "";
  return /[.!?"”]$/.test(text) ? text : text + ".";
}

// Writes a part's label and its optional note into an element.
function appendPartText(element, label, note) {
  element.append(makeElement("span", "diagram-label", label));
  if (note) element.append(makeElement("span", "diagram-note", note));
}

// Records a labeled part: its element gets data-key, and it joins the list in reading order.
function addDiagramPart(state, element, label, note, extra) {
  const part = { key: diagramKey(label), label: String(label), note: note || "", element: element, index: state.parts.length };
  Object.assign(part, extra || {});
  element.setAttribute("data-key", part.key);
  state.parts.push(part);
  return part;
}

// Ties an extra drawn piece (a ring, a pin, a pipe) to the part it belongs to.
function linkToPart(element, key) {
  element.setAttribute("data-part", key);
  return element;
}

// Finds a part by its key, its label, or a looser form of either.
function findDiagramPart(state, key) {
  const wanted = looseDiagramKey(key);
  return state.parts.find((part) => part.key === key)
    || state.parts.find((part) => looseDiagramKey(part.key) === wanted)
    || null;
}

// Finds the drawing record for a figure, or for any element inside one.
function findDiagramState(element) {
  if (!element || typeof element.closest !== "function") return null;
  const figure = element.closest(".diagram");
  return figure ? diagramStates.get(figure) || null : null;
}

// Gives an element its place in the entrance, so parts appear one after another.
function setRevealOrder(element, order) {
  element.style.setProperty("--i", String(order));
  return element;
}

// Makes an SVG element with a class and attributes.
function makeSvgPart(tag, attributes, className) {
  const element = document.createElementNS(DIAGRAM_SVG_NS, tag);
  if (className) element.setAttribute("class", className);
  Object.keys(attributes || {}).forEach((name) => element.setAttribute(name, String(attributes[name])));
  return element;
}

// Makes an SVG text element holding plain text.
function makeSvgText(text, attributes, className) {
  const element = makeSvgPart("text", attributes, className);
  element.textContent = text;
  return element;
}

// Marks an SVG line to be drawn on during the entrance (its length counts as 1).
function drawOnReveal(element, order) {
  element.setAttribute("pathLength", "1");
  element.classList.add("diagram-draw");
  return setRevealOrder(element, order);
}

// Marks an SVG piece to fade in during the entrance.
function fadeOnReveal(element, order) {
  element.classList.add("diagram-fade");
  return setRevealOrder(element, order);
}

// Adds the drawing layer that sits behind a diagram's words. Screen readers skip it.
function addDiagramLayer(state) {
  const svg = makeSvgPart("svg", { "aria-hidden": "true", focusable: "false" }, "diagram-svg");
  state.svg = svg;
  state.drawing.append(svg);
  return svg;
}

// Sizes the drawing layer to the drawing and clears it, ready to draw again.
function clearDiagramLayer(state, width, height) {
  const svg = state.svg;
  const h = Math.max(1, Math.ceil(height));
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(h));
  svg.setAttribute("viewBox", "0 0 " + width + " " + h);
  svg.style.width = width + "px";
  svg.style.height = h + "px";
  svg.replaceChildren();
  return svg;
}

// Finds where an element sits inside the drawing, ignoring lift and scale effects.
function boxIn(element, drawing) {
  let x = 0;
  let y = 0;
  let node = element;
  while (node && node !== drawing) {
    x += node.offsetLeft;
    y += node.offsetTop;
    const parent = node.offsetParent;
    if (parent && parent !== drawing) { x += parent.clientLeft; y += parent.clientTop; }
    node = parent;
  }
  if (node !== drawing) return rectIn(element, drawing);
  const w = element.offsetWidth;
  const h = element.offsetHeight;
  return { x: x, y: y, w: w, h: h, right: x + w, bottom: y + h, cx: x + w / 2, cy: y + h / 2 };
}

// Finds an element's on-screen box relative to the drawing (used for words inside a sentence).
function rectIn(element, drawing, rect) {
  const outer = drawing.getBoundingClientRect();
  const box = rect || element.getBoundingClientRect();
  const x = box.left - outer.left;
  const y = box.top - outer.top;
  return { x: x, y: y, w: box.width, h: box.height, right: x + box.width, bottom: y + box.height, cx: x + box.width / 2, cy: y + box.height / 2 };
}

// Finds the middle of an element's first line of text, where a leader line should land.
function firstLineMiddle(element, drawing) {
  const box = boxIn(element, drawing);
  return box.y + Math.min(box.h, 22) / 2;
}

// Builds SVG path data for a circle that starts at the top and runs clockwise.
function circlePath(cx, cy, r) {
  const top = roundDiagram(cy - r);
  const bottom = roundDiagram(cy + r);
  const x = roundDiagram(cx);
  const radius = roundDiagram(r);
  return "M " + x + " " + top + " A " + radius + " " + radius + " 0 1 1 " + x + " " + bottom + " A " + radius + " " + radius + " 0 1 1 " + x + " " + top;
}

// Builds SVG path data through a list of points, rounding each corner by up to the radius.
function roundedPolyline(points, radius) {
  let d = "M " + roundDiagram(points[0][0]) + " " + roundDiagram(points[0][1]);
  for (let i = 1; i < points.length - 1; i += 1) {
    const prev = points[i - 1];
    const here = points[i];
    const next = points[i + 1];
    const inLength = Math.hypot(here[0] - prev[0], here[1] - prev[1]) || 1;
    const outLength = Math.hypot(next[0] - here[0], next[1] - here[1]) || 1;
    const cut = Math.min(radius, inLength / 2, outLength / 2);
    const ax = here[0] - (here[0] - prev[0]) / inLength * cut;
    const ay = here[1] - (here[1] - prev[1]) / inLength * cut;
    const bx = here[0] + (next[0] - here[0]) / outLength * cut;
    const by = here[1] + (next[1] - here[1]) / outLength * cut;
    d += " L " + roundDiagram(ax) + " " + roundDiagram(ay) + " Q " + roundDiagram(here[0]) + " " + roundDiagram(here[1]) + " " + roundDiagram(bx) + " " + roundDiagram(by);
  }
  const last = points[points.length - 1];
  return d + " L " + roundDiagram(last[0]) + " " + roundDiagram(last[1]);
}

// Builds a small open arrowhead with its tip at (x, y), pointing along the angle.
function arrowPath(x, y, angle, size) {
  const back = angle + Math.PI;
  const left = [x + Math.cos(back - 0.55) * size, y + Math.sin(back - 0.55) * size];
  const right = [x + Math.cos(back + 0.55) * size, y + Math.sin(back + 0.55) * size];
  return "M " + roundDiagram(left[0]) + " " + roundDiagram(left[1]) + " L " + roundDiagram(x) + " " + roundDiagram(y) + " L " + roundDiagram(right[0]) + " " + roundDiagram(right[1]);
}

// Builds a smooth curve from one point to another, leaving and arriving along given directions.
function curvePath(from, to, fromPull, toPull) {
  return "M " + roundDiagram(from[0]) + " " + roundDiagram(from[1])
    + " C " + roundDiagram(from[0] + fromPull[0]) + " " + roundDiagram(from[1] + fromPull[1])
    + " " + roundDiagram(to[0] + toPull[0]) + " " + roundDiagram(to[1] + toPull[1])
    + " " + roundDiagram(to[0]) + " " + roundDiagram(to[1]);
}

// Spreads a number of points evenly between two positions (one point sits in the middle).
function spreadDiagramPoints(count, from, to) {
  if (count <= 0) return [];
  if (count === 1) return [(from + to) / 2];
  return Array.from({ length: count }, (unused, index) => from + (to - from) * index / (count - 1));
}

// Finds the tallest of some parts' elements.
function tallestPart(parts) {
  return parts.reduce((most, part) => Math.max(most, part.element.offsetHeight), 0);
}

// Turns a list of points into the text an SVG polygon wants.
function polygonPoints(points) {
  return points.map((point) => roundDiagram(point[0]) + "," + roundDiagram(point[1])).join(" ");
}

// ==========================================================================
// Active part, steps and the Step through controls
// ==========================================================================

// Marks one part, and every piece drawn for it, as active; the figure quiets the rest.
function markActivePart(state, key, quiet) {
  state.active = key || null;
  if (state.active) state.figure.dataset.focus = state.active;
  else delete state.figure.dataset.focus;
  state.figure.querySelectorAll("[data-key], [data-part]").forEach((element) => {
    const own = element.getAttribute("data-key") || element.getAttribute("data-part");
    if (state.active && own === state.active) element.setAttribute("data-active", "true");
    else element.removeAttribute("data-active");
  });
  if (!quiet && state.onActive) state.onActive(state, state.active);
}

// Marks every part before the given step, and the pieces drawn for them, as passed.
function markPassedParts(state, stepIndex) {
  const passed = new Set(state.parts.filter((part) => part.index < stepIndex).map((part) => part.key));
  state.figure.querySelectorAll("[data-key], [data-part]").forEach((element) => {
    const own = element.getAttribute("data-key") || element.getAttribute("data-part");
    if (passed.has(own)) element.setAttribute("data-passed", "true");
    else element.removeAttribute("data-passed");
  });
}

// Adds the Previous part and Step through buttons and the status line under a diagram with steps.
// (Different words from the guide's Back and Next step, which move through the lesson.)
function buildDiagramControls(state) {
  const bar = makeElement("div", "diagram-controls");
  const back = makeButton("diagram-button diagram-back", "Previous part", () => stepDiagram(state, -1));
  const next = makeButton("diagram-button diagram-next", "Step through", () => stepDiagram(state, 1));
  const status = makeElement("p", "diagram-status");
  status.setAttribute("aria-live", "off");
  bar.append(back, next, status);
  state.controls = { back: back, next: next, status: status };
  updateDiagramControls(state, false);
  return bar;
}

// Moves the diagram one step forward or back; after the last step it starts over.
function stepDiagram(state, delta) {
  if (delta < 0 && state.stepIndex < 0) return;
  let index = state.stepIndex + delta;
  if (index >= state.steps.length) index = 0;
  setDiagramStep(state, Math.max(-1, index), true);
}

// Shows one step (or the whole view for -1): its part lights up, the drawing reacts,
// and the status line says where the learner is.
function setDiagramStep(state, index, byLearner) {
  showDiagramNow(state);
  const previous = state.stepIndex;
  state.stepIndex = index;
  const step = state.steps[index] || null;
  markActivePart(state, step ? step.key : null, true);
  if (state.onStep) state.onStep(state, step, index, previous);
  updateDiagramControls(state, byLearner);
}

// Updates the buttons and the status line to match the current step. Only the
// learner's own presses are announced; Ember's pointing changes the words quietly.
function updateDiagramControls(state, announce) {
  const controls = state.controls;
  if (!controls) return;
  const index = state.stepIndex;
  const last = state.steps.length - 1;
  controls.back.setAttribute("aria-disabled", String(index < 0));
  controls.next.textContent = index < 0 ? "Step through" : (index >= last ? "Start over" : "Next part");
  controls.status.setAttribute("aria-live", announce ? "polite" : "off");
  controls.status.textContent = describeDiagramStep(state, state.steps[index] || null);
}

// Says in words where the learner is: which step, its name and its note.
function describeDiagramStep(state, step) {
  const type = state.visual.type;
  const total = state.parts.length;
  if (!step) {
    if (type === "cycle") return total + " stations on one loop. Press Step through to go around it.";
    return total + (type === "stack" ? " layers" : " stages") + ". Press Step through to follow them in order.";
  }
  const part = findDiagramPart(state, step.key);
  if (!part) return "";
  if (step.again) return step.text;
  const noun = type === "stack" ? "Layer" : (type === "cycle" ? "Station" : "Stage");
  const extra = step.stage && state.tokenShelf ? " " + describeTokenStage(state, step.stage) : "";
  return noun + " " + (part.index + 1) + " of " + total + ": " + part.label + ". " + finishDiagramSentence(part.note) + extra;
}

// ==========================================================================
// Drawing, redrawing and the one-time entrance
// ==========================================================================

// True when animation is allowed (the device setting and our Animations switch).
function diagramMotionAllowed() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// Starts watching a figure: drawn once it has a width, redrawn when the width changes,
// and revealed once when it scrolls into view.
function watchDiagram(state) {
  if (typeof ResizeObserver === "function") {
    if (!diagramResizer) diagramResizer = new ResizeObserver(handleDiagramResize);
    diagramResizer.observe(state.probe);
  } else {
    window.addEventListener("resize", () => layoutDiagram(state));
    requestAnimationFrame(() => layoutDiagram(state));
  }
  if (!diagramMotionAllowed() || typeof IntersectionObserver !== "function") {
    state.figure.dataset.shown = "true";
    return;
  }
  state.figure.dataset.shown = "false";
  if (!diagramWatcher) diagramWatcher = new IntersectionObserver(handleDiagramVisible, { threshold: 0.3 });
  diagramWatcher.observe(state.figure);
}

// Redraws each figure whose width changed (the probe is a zero-height strip as wide as the figure).
function handleDiagramResize(entries) {
  entries.forEach((entry) => {
    const state = findDiagramState(entry.target);
    if (!state) return;
    if (!entry.target.isConnected) { diagramResizer.unobserve(entry.target); return; }
    layoutDiagram(state);
  });
}

// Plays the entrance of each figure that has scrolled into view.
function handleDiagramVisible(entries) {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const state = findDiagramState(entry.target);
    if (state) revealDiagram(state);
  });
}

// Measures the drawing and redraws it for its current width (skipped when nothing changed).
function layoutDiagram(state, force) {
  const width = Math.floor(state.drawing.clientWidth);
  if (!width || (!force && width === state.width)) return;
  state.width = width;
  state.draw(state, width);
  markActivePart(state, state.active, true);
  if (state.afterDraw) state.afterDraw(state);
}

// Plays a figure's one-time entrance, then lets it rest.
function revealDiagram(state) {
  if (diagramWatcher) diagramWatcher.unobserve(state.figure);
  if (state.figure.dataset.shown !== "false") return;
  layoutDiagram(state);
  void state.figure.offsetHeight;   // settle the hidden look first, so the entrance can play
  state.figure.dataset.shown = "true";
  if (state.onReveal && diagramMotionAllowed()) state.onReveal(state);
}

// Shows a figure complete at once, skipping the slow entrance (used when Ember points at it).
function showDiagramNow(state) {
  if (state.figure.dataset.shown !== "false") return;
  if (diagramWatcher) diagramWatcher.unobserve(state.figure);
  state.figure.dataset.instant = "true";
  state.figure.dataset.shown = "true";
}

// Runs a short animation, calling onFrame with eased progress from 0 to 1.
// Without motion it jumps straight to the end.
function animateDiagram(state, duration, onFrame) {
  if (state.frame) cancelAnimationFrame(state.frame);
  state.frame = 0;
  if (!diagramMotionAllowed() || duration <= 0) { onFrame(1); return; }
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / duration);
    onFrame(easeDiagram(t));
    state.frame = t < 1 ? requestAnimationFrame(tick) : 0;
  };
  state.frame = requestAnimationFrame(tick);
}

// Stops any waiting timers (like the loop's first lap) when the learner takes over.
function clearDiagramTimers(state) {
  state.timers.forEach((timer) => clearTimeout(timer));
  state.timers = [];
}

// ==========================================================================
// nested: rings around one center (AI holds machine learning, which holds ...)
// ==========================================================================

// Builds the nested diagram: rings on the drawing layer, the core's name inside it,
// and a note for every ring beside the rings.
function buildNestedDiagram(state) {
  const layers = state.visual.layers || [];
  addDiagramLayer(state);
  const stage = makeElement("div", "nested-stage");
  const notes = makeElement("ol", "nested-notes");
  layers.forEach((layer, depth) => {
    const note = makeElement("li", "diagram-part nested-note");
    const text = makeElement("span", "nested-note-text");
    appendPartText(text, layer.label, layer.note);
    note.append(makeNestedGlyph(depth, layers.length), text);
    setRevealOrder(note, layers.length + depth);
    addDiagramPart(state, note, layer.label, layer.note, { depth: depth });
    notes.append(note);
  });
  const core = makeElement("p", "nested-core", layers.length ? layers[layers.length - 1].label : "");
  if (layers.length) linkToPart(core, state.parts[layers.length - 1].key);
  setRevealOrder(core, Math.max(0, layers.length - 1));
  stage.append(core);
  state.drawing.append(stage, notes);
  state.stage = stage;
  state.core = core;
  state.draw = drawNestedDiagram;
}

// Draws a tiny set of rings with one ring darkened, so a note shows which ring it means without color.
function makeNestedGlyph(depth, count) {
  const glyph = makeSvgPart("svg", { viewBox: "0 0 28 28", width: 28, height: 28, "aria-hidden": "true", focusable: "false" }, "nested-glyph");
  for (let ring = 0; ring < count; ring += 1) {
    const radius = 13 - ring * (9 / Math.max(1, count - 1));
    const className = ring === depth ? "nested-glyph-on" : (ring < depth ? "nested-glyph-around" : "nested-glyph-off");
    glyph.append(makeSvgPart("circle", { cx: 14, cy: 14, r: roundDiagram(radius) }, className));
  }
  return glyph;
}

// Draws the rings for the current width: beside their notes when wide, above a list on phones.
function drawNestedDiagram(state, width) {
  const count = state.parts.length;
  const wide = width >= 600;
  state.figure.dataset.layout = wide ? "wide" : "narrow";
  const size = Math.round(wide ? clampDiagram(width * 0.58, 320, 470) : Math.min(width, 380));
  state.stage.style.width = size + "px";
  state.stage.style.height = size + "px";
  const stage = boxIn(state.stage, state.drawing);
  const svg = clearDiagramLayer(state, width, state.drawing.offsetHeight);
  if (!count) return;
  const radii = nestedRadii(size, count);
  const defs = makeSvgPart("defs", {});
  defs.append(makeNestedCoreGlow(state));
  svg.append(defs);
  state.parts.forEach((part, depth) => svg.append(drawNestedRing(state, defs, part, depth, stage.cx, stage.cy, radii)));
  fitNestedLabels(svg);
  state.core.style.setProperty("--core-width", Math.round(radii[count - 1] * 1.62) + "px");
  if (wide) state.parts.forEach((part, depth) => svg.append(drawNestedLeader(state, part, depth, stage.cx, stage.cy, radii[depth])));
}

// Works out each ring's radius: the outer ring fills the space and the core stays big enough for its name.
function nestedRadii(size, count) {
  const outer = size / 2 - 8;
  const core = Math.max(size * 0.16, 46);
  const step = count > 1 ? (outer - core) / (count - 1) : 0;
  return Array.from({ length: count }, (unused, depth) => outer - step * depth);
}

// Makes the soft golden glow that fills the innermost ring.
function makeNestedCoreGlow(state) {
  const glow = makeSvgPart("radialGradient", { id: state.id + "-core", cx: "50%", cy: "45%", r: "60%" });
  glow.append(makeSvgPart("stop", { offset: "0%" }, "nested-glow-hot"), makeSvgPart("stop", { offset: "100%" }, "nested-glow-edge"));
  return glow;
}

// Draws one ring: its fill, its edge and (for every ring but the core) its name along the top of its band.
function drawNestedRing(state, defs, part, depth, cx, cy, radii) {
  const radius = radii[depth];
  const isCore = depth === radii.length - 1;
  const ring = linkToPart(makeSvgPart("g", {}, "nested-ring nested-depth-" + Math.min(depth, 4) + (isCore ? " nested-is-core" : "")), part.key);
  fadeOnReveal(ring, depth);
  const fill = makeSvgPart("path", { d: circlePath(cx, cy, radius) }, "nested-fill");
  if (isCore) fill.style.fill = "url(#" + state.id + "-core)";
  ring.append(fill, drawOnReveal(makeSvgPart("path", { d: circlePath(cx, cy, radius) }, "nested-edge"), depth));
  if (!isCore) ring.append(makeRingLabel(state, defs, part, depth, cx, cy, radius, radii[depth + 1]));
  return ring;
}

// Writes a ring's name along the top of its own band, so each ring is labeled on its boundary.
function makeRingLabel(state, defs, part, depth, cx, cy, outer, inner) {
  const fontSize = roundDiagram(clampDiagram((outer - inner) * 0.3, 11, 14));
  const baseline = roundDiagram((outer + inner) / 2 - fontSize * 0.36);
  const id = state.id + "-arc-" + depth;
  defs.append(makeSvgPart("path", { id: id, d: "M " + roundDiagram(cx - baseline) + " " + roundDiagram(cy) + " A " + baseline + " " + baseline + " 0 0 1 " + roundDiagram(cx + baseline) + " " + roundDiagram(cy) }));
  const text = makeSvgPart("text", { "font-size": fontSize, "text-anchor": "middle", "data-room": roundDiagram(Math.PI * baseline * 0.8) }, "nested-ring-label");
  const along = makeSvgPart("textPath", { href: "#" + id, startOffset: "50%" });
  along.setAttributeNS(DIAGRAM_XLINK_NS, "xlink:href", "#" + id);
  along.textContent = part.label;
  text.append(along);
  return text;
}

// Shrinks any ring name that is too long for the top of its band.
function fitNestedLabels(svg) {
  svg.querySelectorAll(".nested-ring-label").forEach((text) => {
    const room = Number(text.getAttribute("data-room"));
    const length = typeof text.getComputedTextLength === "function" ? text.getComputedTextLength() : 0;
    if (length > room && room > 0) text.setAttribute("font-size", String(roundDiagram(Number(text.getAttribute("font-size")) * room / length)));
  });
}

// Draws a leader from a note to the real edge of its ring, ending in a dot on that boundary.
function drawNestedLeader(state, part, depth, cx, cy, radius) {
  const note = boxIn(part.element, state.drawing);
  const startX = note.x + 6;
  const startY = firstLineMiddle(part.element.querySelector(".diagram-label"), state.drawing);
  const dy = clampDiagram(startY - cy, -radius * 0.7, radius * 0.7);
  const endX = cx + Math.sqrt(radius * radius - dy * dy);
  const endY = cy + dy;
  const order = state.parts.length + depth;
  const group = fadeOnReveal(linkToPart(makeSvgPart("g", {}, "nested-leader"), part.key), order);
  const elbow = Math.max(endX + 12, startX - 30);
  const line = makeSvgPart("path", { d: "M " + roundDiagram(startX) + " " + roundDiagram(startY) + " H " + roundDiagram(elbow) + " L " + roundDiagram(endX) + " " + roundDiagram(endY) }, "nested-leader-line");
  group.append(drawOnReveal(line, order),
    makeSvgPart("circle", { cx: roundDiagram(endX), cy: roundDiagram(endY), r: 9 }, "nested-leader-halo"),
    makeSvgPart("circle", { cx: roundDiagram(endX), cy: roundDiagram(endY), r: 3.4 }, "nested-leader-dot"));
  return group;
}

// ==========================================================================
// cycle: stations on one unbroken loop track
// ==========================================================================

// Builds the cycle: one loop track with numbered stations, a card for each,
// and what sits inside the loop (the token example, or the active station written large).
function buildCycleDiagram(state) {
  const steps = state.visual.steps || [];
  addDiagramLayer(state);
  const cards = makeElement("ol", "cycle-cards");
  steps.forEach((step, index) => {
    const card = makeElement("li", "diagram-part cycle-card");
    appendPartText(card, step.label, step.note);
    setRevealOrder(card, index + 2);
    addDiagramPart(state, card, step.label, step.note, { index: index });
    cards.append(card);
  });
  const example = state.visual.example;
  const hasExample = Boolean(example && example.tokens && example.options && steps.length === TOKEN_SHELF_STAGES.length);
  state.inside = hasExample ? buildTokenShelf(state, example) : buildCycleCenter(state);
  state.inside.classList.add("cycle-inside", "diagram-reveal");
  setRevealOrder(state.inside, steps.length + 2);
  state.drawing.append(cards, state.inside);
  state.steps = state.parts.map((part, index) => ({ key: part.key, stage: hasExample ? TOKEN_SHELF_STAGES[index] : "" }));
  if (state.parts.length) state.steps.push({ key: state.parts[0].key, again: true, stage: hasExample ? "reread" : "", text: describeCycleReturn(state, hasExample) });
  state.draw = drawCycleDiagram;
  state.afterDraw = restCycleDot;
  state.onStep = showCycleStep;
  state.onReveal = startCycleLap;
  if (!hasExample) showCycleCenter(state, null);
}

// Says what happens when the loop comes back around to its first station.
function describeCycleReturn(state, hasExample) {
  const first = state.parts[0].label;
  if (!hasExample) return "Back to " + first + ": the loop starts again here.";
  const example = state.visual.example;
  const picked = (example.options[example.pick || 0] || {}).text || "";
  return "Back to " + first + ": the next pass reads “" + example.tokens.join(" ") + " " + picked + ",” the new token included.";
}

// Builds the token example inside the loop: the sentence so far, an open slot, and the scored next tokens.
function buildTokenShelf(state, example) {
  const shelf = makeElement("div", "token-shelf");
  shelf.dataset.stage = "idle";
  const sentence = makeElement("ol", "token-sentence");
  example.tokens.forEach((token, index) => {
    const chip = makeElement("li", "token", token);
    chip.style.setProperty("--t", String(index));
    sentence.append(chip);
  });
  const options = example.options;
  const pickIndex = clampDiagram(Number(example.pick) || 0, 0, options.length - 1);
  const slot = makeElement("li", "token token-slot");
  slot.style.setProperty("--t", String(example.tokens.length));
  const word = makeElement("span", "token-word", options[pickIndex] ? options[pickIndex].text : "");
  slot.append(makeElement("span", "token-blank", "?"), word);
  sentence.append(slot);
  const list = makeElement("ol", "token-options");
  let pickedText = null;
  options.forEach((option, index) => {
    const row = makeElement("li", "token-option");
    const text = makeElement("span", "token-option-text", option.text);
    const bar = makeElement("span", "token-bar");
    const fill = makeElement("span", "token-bar-fill");
    fill.style.setProperty("--odds", String(Number(option.odds) || 0));
    bar.append(fill);
    row.append(text, bar, makeElement("span", "token-odds", (Number(option.odds) || 0) + "%"));
    if (index === pickIndex) { row.dataset.picked = "true"; pickedText = text; }
    list.append(row);
  });
  shelf.append(makeElement("p", "token-shelf-title", "Example sentence"), sentence, list);
  if (example.label) shelf.append(makeElement("p", "token-shelf-note", example.label));
  state.tokenShelf = { root: shelf, word: word, pickedText: pickedText };
  return shelf;
}

// Describes what the token example shows at a station, for the status line.
function describeTokenStage(state, stage) {
  const example = state.visual.example;
  const picked = (example.options[example.pick || 0] || {}).text || "";
  const sentence = example.tokens.join(" ");
  if (stage === "read") return "In the example, it reads “" + sentence + "” so far.";
  if (stage === "score") return "In the example: " + example.options.map((option) => option.text + " " + option.odds + "%").join(", ") + ".";
  if (stage === "pick") return "In the example, it picks “" + picked + ".”";
  if (stage === "add") return "The sentence is now “" + sentence + " " + picked + ".”";
  return "";
}

// Builds the middle of a loop with no example: the active station's name and note, written large.
function buildCycleCenter(state) {
  const box = makeElement("div", "cycle-center");
  state.centerTitle = makeElement("p", "cycle-center-title");
  state.centerText = makeElement("p", "cycle-center-text");
  box.append(state.centerTitle, state.centerText);
  state.centerBox = box;
  return box;
}

// Writes the middle of a plain loop: how the loop repeats, or the station the learner is on.
function showCycleCenter(state, step) {
  if (!state.centerTitle) return;
  const part = step ? findDiagramPart(state, step.key) : null;
  if (!part) {
    const parts = state.parts;
    state.centerTitle.textContent = state.visual.center || "Repeat";
    state.centerText.textContent = parts.length ? "After " + parts[parts.length - 1].label + ", back to " + parts[0].label + "." : "";
    state.centerBox.removeAttribute("data-active");
    return;
  }
  state.centerTitle.textContent = step.again ? "Again: " + part.label : part.label;
  state.centerText.textContent = step.again ? "The loop starts again here." : part.note;
  state.centerBox.setAttribute("data-active", "true");
}

// Draws the loop for the current width: a wide racetrack, or a tall loop with cards beside it on phones.
function drawCycleDiagram(state, width) {
  const wide = width >= 560;
  state.figure.dataset.layout = wide ? "wide" : "narrow";
  const loop = wide ? placeCycleWide(state, width) : placeCycleNarrow(state, width);
  state.drawing.style.height = Math.ceil(loop.height) + "px";
  const svg = clearDiagramLayer(state, width, loop.height);
  state.loop = loop;
  drawCycleTrack(state, svg, loop);
}

// Places the cards above and below a wide racetrack and works out the track's shape.
function placeCycleWide(state, width) {
  const parts = state.parts;
  const topCount = Math.ceil(parts.length / 2);
  const margin = 22;
  const cardWidth = Math.round(Math.min(250, width * 0.4));
  parts.forEach((part) => { part.element.style.width = cardWidth + "px"; });
  const insideWidth = Math.round(Math.min(width - 2 * margin - 96, 480));
  state.inside.style.width = insideWidth + "px";
  const topHeight = tallestPart(parts.slice(0, topCount));
  const bottomHeight = tallestPart(parts.slice(topCount));
  const insideHeight = state.inside.offsetHeight;
  const top = topHeight + 34;
  const trackHeight = Math.max(176, insideHeight + 76);
  const bottom = top + trackHeight;
  const left = margin;
  const right = width - margin;
  const radius = Math.min(trackHeight / 2, 96);
  const topXs = spreadDiagramPoints(topCount, left + radius + 24, right - radius - 24);
  const bottomXs = spreadDiagramPoints(parts.length - topCount, left + radius + 24, right - radius - 24).reverse();
  const stations = topXs.map((x) => ({ x: x, y: top, side: "top" })).concat(bottomXs.map((x) => ({ x: x, y: bottom, side: "bottom" })));
  stations.forEach((station, index) => placeCycleCard(parts[index].element, station, cardWidth, width));
  state.inside.style.left = Math.round((width - insideWidth) / 2) + "px";
  state.inside.style.top = Math.round(top + (trackHeight - insideHeight) / 2) + "px";
  const x0 = stations.length ? stations[0].x : left + radius;
  const path = ["M", x0, top, "H", right - radius, "A", radius, radius, 0, 0, 1, right, top + radius, "V", bottom - radius,
    "A", radius, radius, 0, 0, 1, right - radius, bottom, "H", left + radius, "A", radius, radius, 0, 0, 1, left, bottom - radius,
    "V", top + radius, "A", radius, radius, 0, 0, 1, left + radius, top, "H", x0].map((value) => (typeof value === "number" ? roundDiagram(value) : value)).join(" ");
  const topRun = right - radius - x0;
  const side = trackHeight - 2 * radius;
  const distances = stations.map((station) => (station.side === "top" ? station.x - x0 : topRun + Math.PI * radius + side + (right - radius - station.x)));
  return { path: path, stations: stations, distances: distances, height: bottom + 30 + bottomHeight + 8 };
}

// Puts one card just above or below its station, kept inside the figure.
function placeCycleCard(card, station, cardWidth, width) {
  card.style.left = Math.round(clampDiagram(station.x - cardWidth / 2, 0, width - cardWidth)) + "px";
  card.style.top = Math.round(station.side === "top" ? station.y - 30 - card.offsetHeight : station.y + 30) + "px";
}

// Places the cards in a column beside a tall loop, with the example (or center text) below it.
function placeCycleNarrow(state, width) {
  const parts = state.parts;
  const left = 10;
  const right = 54;
  const radius = (right - left) / 2;
  const cardX = right + 22;
  const cardWidth = width - cardX;
  let y = 40;
  const stations = parts.map((part) => {
    const card = part.element;
    card.style.width = cardWidth + "px";
    card.style.left = cardX + "px";
    card.style.top = y + "px";
    const station = { x: right, y: y + 14, side: "right" };
    y += card.offsetHeight + 22;
    return station;
  });
  const y0 = stations.length ? stations[0].y : 40;
  const top = y0 - 38;
  const bottom = (stations.length ? stations[stations.length - 1].y : 60) + 38;
  state.inside.style.width = width + "px";
  state.inside.style.left = "0px";
  state.inside.style.top = Math.round(bottom + 28) + "px";
  const path = ["M", right, y0, "V", bottom - radius, "A", radius, radius, 0, 0, 1, left, bottom - radius, "V", top + radius,
    "A", radius, radius, 0, 0, 1, right, top + radius, "V", y0].map((value) => (typeof value === "number" ? roundDiagram(value) : value)).join(" ");
  const distances = stations.map((station) => station.y - y0);
  return { path: path, stations: stations, distances: distances, height: bottom + 28 + state.inside.offsetHeight + 4 };
}

// Draws the loop: a soft bed, the unbroken track, direction arrows, the numbered stations and the ember dot.
function drawCycleTrack(state, svg, loop) {
  const bed = fadeOnReveal(makeSvgPart("path", { d: loop.path }, "cycle-bed"), 0);
  const track = drawOnReveal(makeSvgPart("path", { d: loop.path }, "cycle-track"), 0);
  const lit = makeSvgPart("path", { d: loop.path }, "cycle-lit");
  svg.append(bed, track, lit);
  loop.measure = lit;
  loop.lit = lit;
  loop.length = lit.getTotalLength();
  lightCycleSegment(state, 0, 0);
  drawCycleArrows(svg, loop, state.parts.length + 3);
  loop.trail = [0, 1, 2, 3].map(() => makeSvgPart("circle", { r: 4 }, "cycle-trail"));
  loop.glow = makeSvgPart("circle", { r: 13 }, "cycle-ember-glow");
  loop.dot = makeSvgPart("circle", { r: 6.5 }, "cycle-ember");
  const ember = fadeOnReveal(makeSvgPart("g", {}, "cycle-ember-group"), state.parts.length + 2);
  ember.append(...loop.trail, loop.glow, loop.dot);
  svg.append(ember);
  // The stations sit above the dot, so it slips under a station as it arrives and the number stays readable.
  loop.stations.forEach((station, index) => svg.append(drawCycleStation(state, station, index)));
}

// Adds small arrowheads halfway between stations, so the loop's direction is clear without color.
function drawCycleArrows(svg, loop, order) {
  const count = loop.distances.length;
  loop.distances.forEach((from, index) => {
    const to = index + 1 < count ? loop.distances[index + 1] : loop.length;
    const middle = (from + to) / 2;
    const a = loop.measure.getPointAtLength(wrapDiagram(middle - 3, loop.length));
    const b = loop.measure.getPointAtLength(wrapDiagram(middle + 3, loop.length));
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const tip = loop.measure.getPointAtLength(wrapDiagram(middle + 4, loop.length));
    svg.append(fadeOnReveal(makeSvgPart("path", { d: arrowPath(tip.x, tip.y, angle, 6.5) }, "cycle-arrow"), order));
  });
}

// Draws one station on the track: a numbered disc tied to its card.
function drawCycleStation(state, station, index) {
  const part = state.parts[index];
  const group = fadeOnReveal(linkToPart(makeSvgPart("g", {}, "cycle-station"), part.key), index + 1);
  const x = roundDiagram(station.x);
  const y = roundDiagram(station.y);
  group.append(makeSvgPart("circle", { cx: x, cy: y, r: 21 }, "cycle-station-halo"),
    makeSvgPart("circle", { cx: x, cy: y, r: 15 }, "cycle-station-disc"),
    makeSvgText(String(index + 1), { x: x, y: y, "text-anchor": "middle", "dominant-baseline": "central" }, "cycle-station-number"));
  return group;
}

// Puts the ember dot (and, while it moves, a fading trail) at a distance along the loop.
function setCycleDot(state, distance, moving) {
  const loop = state.loop;
  if (!loop || !loop.dot) return;
  const at = wrapDiagram(distance, loop.length);
  const point = loop.measure.getPointAtLength(at);
  [loop.dot, loop.glow].forEach((circle) => { circle.setAttribute("cx", String(roundDiagram(point.x))); circle.setAttribute("cy", String(roundDiagram(point.y))); });
  loop.trail.forEach((circle, k) => {
    const behind = loop.measure.getPointAtLength(wrapDiagram(at - (k + 1) * 9, loop.length));
    circle.setAttribute("cx", String(roundDiagram(behind.x)));
    circle.setAttribute("cy", String(roundDiagram(behind.y)));
    circle.style.opacity = moving ? String(0.55 - k * 0.12) : "0";
  });
  state.dotDistance = at;
}

// Lights the stretch of track the dot traveled, from one distance to another.
function lightCycleSegment(state, from, to) {
  const loop = state.loop;
  if (!loop || !loop.lit) return;
  const length = Math.max(0, to - from);
  loop.lit.style.strokeDasharray = length < 1 ? "0 " + Math.ceil(loop.length + 2) : roundDiagram(length) + " " + Math.ceil(loop.length + 2);
  loop.lit.style.strokeDashoffset = String(roundDiagram(-from));
}

// Moves the ember dot to the step's station, lights the track it traveled, and updates the inside of the loop.
function showCycleStep(state, step, index, previous) {
  clearDiagramTimers(state);
  const stationIndex = step ? findDiagramPart(state, step.key).index : 0;
  if (state.tokenShelf) setTokenShelfStage(state, step ? step.stage : "idle");
  else showCycleCenter(state, step);
  state.dotStation = stationIndex;
  const loop = state.loop;
  if (!loop) return;
  const from = state.dotDistance || 0;
  const target = loop.distances[stationIndex];
  const isNext = index >= 0 && (index === previous + 1 || (index === 0 && previous === state.steps.length - 1));
  let to = target;
  if (isNext) {
    while (to < from - 0.5) to += loop.length;
  } else {
    const ahead = wrapDiagram(target - from, loop.length);
    to = ahead <= loop.length / 2 ? from + ahead : from - (loop.length - ahead);
  }
  if (!isNext || index < 0) lightCycleSegment(state, 0, 0);
  animateDiagram(state, clampDiagram(Math.abs(to - from) * 2.2, 0, 1300), (progress) => {
    const distance = from + (to - from) * progress;
    setCycleDot(state, distance, progress < 1);
    if (isNext && to > from) lightCycleSegment(state, from, distance);
  });
}

// After a redraw, puts the dot back on its station and relights the stretch it last traveled.
function restCycleDot(state) {
  const loop = state.loop;
  if (!loop) return;
  const station = state.dotStation || 0;
  setCycleDot(state, loop.distances[station] || 0, false);
  const step = state.steps[state.stepIndex];
  if (!step || station === 0 && !step.again) return;
  const from = step.again ? loop.distances[loop.distances.length - 1] : loop.distances[station - 1];
  lightCycleSegment(state, from, step.again ? loop.length : loop.distances[station]);
}

// On first view, sends the ember dot once around the loop so its direction is clear, then rests at station 1.
function startCycleLap(state) {
  const timer = setTimeout(() => {
    if (state.stepIndex !== -1 || !state.loop) return;
    const length = state.loop.length;
    animateDiagram(state, 2600, (progress) => setCycleDot(state, length * progress, progress < 1));
  }, 1100);
  state.timers.push(timer);
}

// Shows what the example sentence looks like at a station: reading, scoring, picking or adding.
function setTokenShelfStage(state, stage) {
  const shelf = state.tokenShelf;
  if (!shelf) return;
  const before = shelf.root.dataset.stage;
  const flying = stage === "add" && before !== "add" && before !== "reread" && shelf.pickedText;
  const start = flying ? shelf.pickedText.getBoundingClientRect() : null;
  shelf.root.dataset.stage = stage || "idle";
  if (start && diagramMotionAllowed()) flyToken(shelf.word, start);
}

// Slides the picked token from the candidate list into its new place at the end of the sentence.
function flyToken(word, start) {
  const end = word.getBoundingClientRect();
  word.style.transition = "none";
  word.style.transform = "translate(" + roundDiagram(start.left - end.left) + "px, " + roundDiagram(start.top - end.top) + "px)";
  void word.offsetWidth;
  word.style.transition = "";
  word.style.transform = "";
}

// ==========================================================================
// flow: a pipeline of stages joined by pipes
// ==========================================================================

// Builds the flow: numbered stages joined by pipes, read left to right (top to bottom on phones).
function buildFlowDiagram(state) {
  const steps = state.visual.steps || [];
  addDiagramLayer(state);
  const list = makeElement("ol", "flow-stages");
  steps.forEach((step, index) => {
    const item = makeElement("li", "diagram-part flow-stage");
    const node = makeElement("span", "flow-node", String(index + 1));
    const text = makeElement("span", "flow-text");
    appendPartText(text, step.label, step.note);
    item.append(node, text);
    if (step.gate) item.dataset.gate = "true";
    setRevealOrder(item, index * 2);
    addDiagramPart(state, item, step.label, step.note, { node: node, index: index, retry: step.retry || "" });
    list.append(item);
  });
  if (steps.some((step) => step.retry)) list.dataset.retry = "true";
  state.drawing.append(list);
  state.list = list;
  state.steps = state.parts.map((part) => ({ key: part.key }));
  state.draw = drawFlowDiagram;
  state.afterDraw = (record) => markPassedParts(record, record.stepIndex);
  state.onStep = showFlowStep;
}

// Draws the flow for the current width: rows of stages (wrapping like text), or one column on phones.
function drawFlowDiagram(state, width) {
  const count = state.parts.length;
  const spine = width < 520;
  let perRow = count;
  let rows = 1;
  if (!spine) {
    const most = Math.max(2, Math.floor((width + 20) / 150));
    rows = Math.ceil(count / most);
    perRow = Math.ceil(count / rows);
  }
  state.figure.dataset.layout = spine ? "spine" : "row";
  state.list.style.setProperty("--per-row", String(perRow));
  state.list.dataset.rows = String(spine ? count : rows);
  const svg = clearDiagramLayer(state, width, state.drawing.offsetHeight);
  const boxes = state.parts.map((part) => ({ node: boxIn(part.node, state.drawing), item: boxIn(part.element, state.drawing) }));
  for (let index = 1; index < count; index += 1) svg.append(drawFlowPipe(state, boxes, index, width, spine));
  state.parts.forEach((part, index) => {
    const target = part.retry ? findDiagramPart(state, part.retry) : null;
    if (target) svg.append(drawFlowRetry(part, boxes[index].node, boxes[target.index].node, spine, count + index));
  });
}

// Draws a dashed loop from a check back to an earlier stage, for a step that says "if not, try again".
function drawFlowRetry(part, from, to, spine, order) {
  const group = fadeOnReveal(linkToPart(makeSvgPart("g", {}, "flow-retry"), part.key), order);
  let d;
  let tip;
  let angle;
  if (spine) {
    d = curvePath([from.x - 2, from.cy], [to.x - 2, to.cy + 6], [-34, 0], [-34, 0]);
    tip = [to.x, to.cy + 6];
    angle = 0;
  } else {
    const lift = -Math.max(34, Math.abs(from.cx - to.cx) * 0.22);
    d = curvePath([from.cx, from.y - 4], [to.cx + 6, to.y - 6], [0, lift], [0, lift]);
    tip = [to.cx + 6, to.y - 3];
    angle = Math.PI / 2;
  }
  group.append(makeSvgPart("path", { d: d }, "flow-retry-line"), makeSvgPart("path", { d: arrowPath(tip[0], tip[1], angle, 6) }, "flow-retry-arrow"));
  return group;
}

// Finds the corners of the pipe into one stage, from where the two stages really sit.
function flowPipePoints(boxes, index, width, spine) {
  const a = boxes[index - 1];
  const b = boxes[index];
  if (spine) return [[a.node.cx, a.node.bottom + 6], [b.node.cx, b.node.y - 12]];
  if (Math.abs(a.node.cy - b.node.cy) < 4) return [[a.node.right + 8, a.node.cy], [b.node.x - 12, b.node.cy]];
  const rowBottom = boxes.filter((box) => Math.abs(box.node.cy - a.node.cy) < 4).reduce((most, box) => Math.max(most, box.item.bottom), 0);
  const turnX = Math.min(width - 6, a.item.right + 4);
  const laneY = (rowBottom + b.node.y) / 2;
  return [[a.node.right + 8, a.node.cy], [turnX, a.node.cy], [turnX, laneY], [b.node.cx, laneY], [b.node.cx, b.node.y - 12]];
}

// Draws the pipe into one stage: a tube with a gold flow inside that fills once the stage is reached.
function drawFlowPipe(state, boxes, index, width, spine) {
  const points = flowPipePoints(boxes, index, width, spine);
  const d = roundedPolyline(points, 16);
  const end = points[points.length - 1];
  const before = points[points.length - 2];
  const angle = Math.atan2(end[1] - before[1], end[0] - before[0]);
  const order = index * 2 - 1;
  const group = fadeOnReveal(linkToPart(makeSvgPart("g", {}, "flow-pipe"), state.parts[index].key), order);
  const flow = makeSvgPart("path", { d: d, pathLength: 1 }, "flow-pipe-flow");
  group.append(makeSvgPart("path", { d: d }, "flow-pipe-wall"),
    drawOnReveal(makeSvgPart("path", { d: d }, "flow-pipe-core"), order),
    flow,
    makeSvgPart("path", { d: arrowPath(end[0] + Math.cos(angle) * 5, end[1] + Math.sin(angle) * 5, angle, 6.5) }, "flow-pipe-arrow"));
  return group;
}

// Marks the stages before the current one as passed and sends a glint along the pipe into it.
function showFlowStep(state, step, index) {
  markPassedParts(state, index);
  if (step && index > 0) runFlowGlint(state, step.key);
}

// Sends a small glint along the pipe into a stage.
function runFlowGlint(state, key) {
  const pipe = state.svg.querySelector('.flow-pipe[data-part="' + key + '"] .flow-pipe-wall');
  if (!pipe || !diagramMotionAllowed()) return;
  let glint = state.svg.querySelector(".flow-glint");
  if (!glint) { glint = makeSvgPart("circle", { r: 4.5 }, "flow-glint"); state.svg.append(glint); }
  const length = pipe.getTotalLength();
  animateDiagram(state, 560, (progress) => {
    const point = pipe.getPointAtLength(length * progress);
    glint.setAttribute("cx", String(roundDiagram(point.x)));
    glint.setAttribute("cy", String(roundDiagram(point.y)));
    glint.style.opacity = progress < 1 ? "1" : "0";
  });
}

// ==========================================================================
// columns: side-by-side panels, with matching rows when the rows pair up
// ==========================================================================

// Builds a comparison. When the visual says its rows pair up, each row lines up across
// the columns (with an arrow for a "change"); otherwise the columns share one sheet.
function buildColumnsDiagram(state) {
  const columns = state.visual.columns || [];
  const paired = isPairedComparison(state.visual);
  state.figure.dataset.pairing = paired ? state.visual.pairing : "none";
  if (paired) buildPairedColumns(state, columns);
  else buildSheetColumns(state, columns);
  state.draw = drawColumnsDiagram;
  state.onActive = lightComparisonCells;
}

// True when the visual asks for matching rows and every column has the same number of points.
function isPairedComparison(visual) {
  const columns = visual.columns || [];
  if (visual.pairing !== "change" && visual.pairing !== "contrast") return false;
  if (columns.length < 2) return false;
  const rows = (columns[0].points || []).length;
  return rows > 0 && columns.every((column) => (column.points || []).length === rows);
}

// Makes a small shape that tells the columns apart without color: ring, dot, diamond or square.
function makeComparisonGlyph(index) {
  const glyph = makeElement("span", "compare-glyph");
  glyph.dataset.shape = String(index % 4);
  glyph.setAttribute("aria-hidden", "true");
  return glyph;
}

// Builds paired columns: a header row, then one row per pair, each lined up across the columns.
function buildPairedColumns(state, columns) {
  const change = state.visual.pairing === "change" && columns.length === 2;
  const grid = makeElement("div", "compare-grid");
  grid.dataset.change = String(change);
  grid.style.setProperty("--cols", String(columns.length));
  const rows = columns[0].points.length;
  grid.style.setProperty("--rows", String(rows + 1));
  const heads = makeElement("div", "compare-row compare-heads");
  columns.forEach((column, c) => {
    const frame = linkToPart(makeElement("div", "compare-frame"), diagramKey(column.label));
    frame.style.setProperty("--col", String(comparisonTrack(c, change)));
    grid.append(frame);
    const head = makeElement("div", "diagram-part compare-head");
    head.style.setProperty("--col", String(comparisonTrack(c, change)));
    head.append(makeComparisonGlyph(c), makeElement("span", "diagram-label", column.label));
    setRevealOrder(head, c);
    addDiagramPart(state, head, column.label, "", { column: c });
    heads.append(head);
    if (change && c === 0) heads.append(makeElement("span", "compare-gutter"));
  });
  grid.append(heads);
  for (let r = 0; r < rows; r += 1) grid.append(buildComparisonRow(state, columns, r, change));
  state.drawing.append(grid);
}

// Finds which grid track a column sits in (a "change" comparison keeps a gutter for the arrows).
function comparisonTrack(column, change) {
  return change && column > 0 ? column + 2 : column + 1;
}

// Builds one matching row: a cell per column, lined up, with an arrow between them for a change.
function buildComparisonRow(state, columns, r, change) {
  const row = makeElement("div", "diagram-part compare-row");
  row.style.setProperty("--row", String(r + 2));
  row.dataset.stripe = String(r % 2);
  setRevealOrder(row, columns.length + r);
  columns.forEach((column, c) => {
    const cell = makeElement("div", "compare-cell");
    cell.dataset.col = String(c);
    cell.dataset.row = String(r);
    cell.style.setProperty("--col", String(comparisonTrack(c, change)));
    cell.append(makeElement("span", "compare-tag", column.label));
    appendComparisonText(cell, column.points[r], change && c === 1 ? columns[0].points[r] : null);
    setRevealOrder(cell, columns.length + r * 2 + c);
    row.append(cell);
    if (change && c === 0) row.append(setRevealOrder(makeElement("span", "compare-arrow"), columns.length + r * 2 + 0.5));
  });
  addDiagramPart(state, row, columns[0].points[r], columns.slice(1).map((column) => column.points[r]).join(" / "), { row: r });
  return row;
}

// Writes a cell's words. In a "change" row, the words the second column adds are marked.
function appendComparisonText(cell, text, before) {
  const words = makeElement("span", "compare-text");
  const change = before ? findAddedPhrase(before, text) : null;
  if (!change) {
    words.textContent = text;
  } else {
    const mark = makeElement("mark", "compare-added", change.added);
    words.append(document.createTextNode(change.lead), mark, document.createTextNode(change.tail));
  }
  cell.append(words);
}

// Finds the words a "change" row adds to the first column's version, so they can be marked.
// For "Keep it short." and "Keep it short, since I have 2 minutes." it finds "since I have 2 minutes".
function findAddedPhrase(before, after) {
  const core = before.replace(/[\s"“”'.!?]+$/, "");
  if (core.length < 4 || !after.startsWith(core)) return null;
  const rest = after.slice(core.length);
  const match = rest.match(/^([\s,;:—-]*)(.*?)([\s"“”'.!?]*)$/);
  if (!match || !match[2]) return null;
  return { lead: core + match[1], added: match[2], tail: match[3] };
}

// Builds unpaired columns as one sheet split by fine rules, each column with its own list.
function buildSheetColumns(state, columns) {
  const sheet = makeElement("div", "compare-sheet");
  sheet.style.setProperty("--cols", String(columns.length));
  columns.forEach((column, c) => {
    const panel = makeElement("div", "diagram-part compare-panel");
    const head = makeElement("p", "compare-head");
    head.append(makeComparisonGlyph(c), makeElement("span", "diagram-label", column.label));
    const list = makeElement("ul", "compare-points");
    (column.points || []).forEach((point, p) => {
      const item = makeElement("li", "compare-point diagram-reveal");
      item.append(makeComparisonGlyph(c), makeElement("span", "compare-text", point));
      setRevealOrder(item, c + p + 1);
      list.append(item);
    });
    panel.append(head, list);
    setRevealOrder(panel, c);
    addDiagramPart(state, panel, column.label, "", { column: c });
    sheet.append(panel);
  });
  state.drawing.append(sheet);
}

// Names the comparison's layout for the current width: side by side, or stacked on phones.
function drawColumnsDiagram(state, width) {
  const count = (state.visual.columns || []).length;
  state.figure.dataset.layout = width < Math.max(520, count * 190) ? "narrow" : "wide";
}

// Lights the cells of the active column or row, so a whole line of the comparison stands out.
function lightComparisonCells(state, key) {
  const part = key ? findDiagramPart(state, key) : null;
  state.drawing.querySelectorAll(".compare-cell").forEach((cell) => {
    const inColumn = part && part.column !== undefined && Number(cell.dataset.col) === part.column;
    const inRow = part && part.row !== undefined && Number(cell.dataset.row) === part.row;
    if (inColumn || inRow) cell.setAttribute("data-lit", "true");
    else cell.removeAttribute("data-lit");
  });
}

// ==========================================================================
// grid: competency tiles, drawn by the relationship the data supports
// ==========================================================================

// Builds a grid of tiles in the shape that fits its data: the 4Ds map, groups, a hub,
// a checklist, a request's anatomy, or one sheet of tiles.
function buildGridDiagram(state) {
  const tiles = state.visual.tiles || [];
  const layout = chooseGridLayout(state.visual);
  state.figure.dataset.grid = layout;
  if (layout === "map") buildGridMap(state, tiles);
  else if (layout === "groups") buildGridGroups(state, tiles);
  else if (layout === "hub") buildGridHub(state, tiles);
  else if (layout === "anatomy") buildGridAnatomy(state, tiles);
  else buildGridSheet(state, tiles, layout === "checks");
}

// Picks the grid's shape: an explicit layout, a hub around a center, the 4Ds map, two groups, or a sheet.
function chooseGridLayout(visual) {
  const tiles = visual.tiles || [];
  if (visual.layout === "anatomy" && visual.example && visual.example.request) return "anatomy";
  if (visual.layout === "checks") return "checks";
  if (visual.center) return "hub";
  if (tiles.map((tile) => tile.tone || "").join(",") === "delegation,description,discernment,diligence") return "map";
  const tones = tiles.map((tile) => tile.tone).filter(Boolean);
  if (tones.length === tiles.length && tiles.length >= 4 && new Set(tones).size === 2) return "groups";
  return "sheet";
}

// Makes one tile: a small mark (in its competency color when it has one), its label and its note.
function makeGridTile(state, tile, className, order) {
  const element = makeElement("div", "diagram-part grid-tile " + className);
  if (tile.tone) element.dataset.tone = tile.tone;
  const mark = makeElement("span", "grid-mark");
  mark.setAttribute("aria-hidden", "true");
  const text = makeElement("span", "grid-text");
  appendPartText(text, tile.label, tile.note);
  element.append(mark, text);
  setRevealOrder(element, order);
  addDiagramPart(state, element, tile.label, tile.note, { mark: mark });
  return element;
}

// Turns a tone name into its competency's name, like "delegation" into "Delegation".
function toneName(tone) {
  return tone ? tone.charAt(0).toUpperCase() + tone.slice(1) : "";
}

// Builds the 4Ds map: Delegation leads into a Description and Discernment loop,
// and Diligence is the frame around all of it.
function buildGridMap(state, tiles) {
  addDiagramLayer(state);
  const map = makeElement("div", "map4d");
  tiles.forEach((tile, index) => {
    const element = makeGridTile(state, tile, index === 3 ? "map4d-around" : "map4d-node", index === 3 ? 0 : index + 1);
    map.append(element);
  });
  state.drawing.append(map);
  state.map = map;
  state.draw = drawGridMap;
}

// Draws the 4Ds map's lines: the Diligence frame, the arrow out of Delegation, and the two-way loop.
function drawGridMap(state, width) {
  const wide = width >= 600;
  state.figure.dataset.layout = wide ? "wide" : "narrow";
  const around = state.parts[3] ? state.parts[3].element : null;
  if (around) state.map.style.setProperty("--map-top", Math.round(around.offsetHeight + (wide ? 44 : 36)) + "px");
  const height = state.drawing.offsetHeight;
  const svg = clearDiagramLayer(state, width, height);
  if (state.parts.length < 4) return;
  const boxes = state.parts.map((part) => boxIn(part.element, state.drawing));
  const marks = state.parts.map((part) => boxIn(part.mark, state.drawing));
  const frameTop = boxes[3].cy;
  const frame = makeSvgPart("rect", { x: 4, y: roundDiagram(frameTop), width: width - 8, height: roundDiagram(height - frameTop - 4), rx: 22 }, "map4d-frame");
  svg.append(fadeOnReveal(linkToPart(frame, state.parts[3].key), 0));
  const [delegation, description, discernment] = boxes;
  const lines = wide ? mapLinesWide(delegation, description, discernment, marks) : mapLinesNarrow(delegation, description, discernment, marks);
  lines.forEach((line, index) => svg.append(drawMapLine(line, state.parts[line.part].key, index + 2)));
}

// Works out the map's lines when wide: an arrow along the row, then a loop over and under the pair.
function mapLinesWide(delegation, description, discernment, marks) {
  const y = marks[1].cy;
  const lift = 42;
  return [
    { d: "M " + roundDiagram(delegation.right + 8) + " " + roundDiagram(y) + " H " + roundDiagram(description.x - 12), tip: [description.x - 8, y], angle: 0, part: 1 },
    { d: curvePath([description.right - 34, description.y - 8], [discernment.x + 34, discernment.y - 8], [16, -lift], [-16, -lift]), tip: [discernment.x + 34, discernment.y - 6], angle: Math.atan2(lift, 16), part: 2 },
    { d: curvePath([discernment.x + 34, discernment.bottom + 8], [description.right - 34, description.bottom + 8], [-16, lift], [16, lift]), tip: [description.right - 34, description.bottom + 6], angle: Math.atan2(-lift, -16), part: 1 }
  ];
}

// Works out the map's lines on phones: an arrow down, then a loop down the right and back up the left.
function mapLinesNarrow(delegation, description, discernment, marks) {
  const x = marks[0].cx;
  const reach = 24;
  return [
    { d: "M " + roundDiagram(x) + " " + roundDiagram(delegation.bottom + 6) + " V " + roundDiagram(description.y - 10), tip: [x, description.y - 6], angle: Math.PI / 2, part: 1 },
    { d: curvePath([description.right - 4, description.cy], [discernment.right - 4, discernment.cy], [reach, 0], [reach, 0]), tip: [discernment.right - 2, discernment.cy], angle: Math.PI, part: 2 },
    { d: curvePath([discernment.x + 2, discernment.cy], [description.x + 2, description.cy], [-reach, 0], [-reach, 0]), tip: [description.x + 4, description.cy], angle: 0, part: 1 }
  ];
}

// Draws one map line with its arrowhead, tied to the part it points into.
function drawMapLine(line, key, order) {
  const group = fadeOnReveal(linkToPart(makeSvgPart("g", {}, "map4d-line"), key), order);
  group.append(drawOnReveal(makeSvgPart("path", { d: line.d }, "map4d-path"), order),
    makeSvgPart("path", { d: arrowPath(line.tip[0], line.tip[1], line.angle, 7) }, "map4d-arrow"));
  return group;
}

// Builds tiles grouped by competency: each group's name with its parts hanging from it, like a small tree.
function buildGridGroups(state, tiles) {
  addDiagramLayer(state);
  const wrap = makeElement("div", "grid-groups");
  const tones = tiles.map((tile) => tile.tone).filter((tone, index, all) => all.indexOf(tone) === index);
  state.groups = tones.map((tone, g) => {
    const group = makeElement("div", "grid-group");
    group.dataset.tone = tone;
    const head = makeElement("p", "grid-group-head diagram-reveal");
    const mark = makeElement("span", "grid-group-mark");
    mark.setAttribute("aria-hidden", "true");
    head.append(mark, makeElement("span", "", toneName(tone)));
    setRevealOrder(head, g * 4);
    group.append(head);
    const members = tiles.filter((tile) => tile.tone === tone).map((tile, i) => makeGridTile(state, tile, "grid-branch", g * 4 + i + 1));
    members.forEach((member) => group.append(member));
    wrap.append(group);
    return { tone: tone, mark: mark, members: members };
  });
  state.drawing.append(wrap);
  state.draw = drawGridGroups;
}

// Draws each group's tree: a line down from its name, with a short branch to every part.
function drawGridGroups(state, width) {
  state.figure.dataset.layout = width >= 560 ? "wide" : "narrow";
  const svg = clearDiagramLayer(state, width, state.drawing.offsetHeight);
  state.groups.forEach((group, g) => {
    const root = boxIn(group.mark, state.drawing);
    const tree = fadeOnReveal(makeSvgPart("g", {}, "grid-tree"), g * 4 + 1);
    tree.dataset.tone = group.tone;
    group.members.forEach((member) => {
      const mark = boxIn(member.querySelector(".grid-mark"), state.drawing);
      const branch = roundedPolyline([[root.cx, root.bottom + 3], [root.cx, mark.cy], [mark.x - 5, mark.cy]], 10);
      tree.append(linkToPart(drawOnReveal(makeSvgPart("path", { d: branch }, "grid-tree-line"), g * 4 + 1), member.getAttribute("data-key")));
    });
    svg.append(tree);
  });
}

// Builds a hub: tiles around a center, with lines showing how each one feeds the center.
function buildGridHub(state, tiles) {
  addDiagramLayer(state);
  const hub = makeElement("div", "grid-hub");
  tiles.forEach((tile, index) => hub.append(makeGridTile(state, tile, "grid-spoke", index)));
  const center = makeElement("p", "grid-hub-center diagram-reveal", state.visual.center);
  setRevealOrder(center, tiles.length);
  hub.append(center);
  state.drawing.append(hub);
  state.hub = hub;
  state.hubCenter = center;
  state.draw = drawGridHub;
}

// Places the hub's tiles for the width, then draws a line from each tile into the center.
function drawGridHub(state, width) {
  const wide = width >= 560;
  state.figure.dataset.layout = wide ? "wide" : "narrow";
  const count = state.parts.length;
  const topCount = count <= 3 ? count : Math.ceil(count / 2);
  state.hub.style.setProperty("--hub-cols", String(wide ? topCount : 1));
  state.parts.forEach((part, index) => {
    const top = index < topCount;
    part.element.style.setProperty("--row", String(wide ? (top ? 1 : 3) : index + 1));
    part.element.style.setProperty("--col", String(wide ? (top ? index : index - topCount) + 1 : 1));
    part.element.dataset.side = wide ? (top ? "top" : "bottom") : "left";
  });
  state.hubCenter.style.setProperty("--row", String(wide ? 2 : count + 1));
  const svg = clearDiagramLayer(state, width, state.drawing.offsetHeight);
  const center = boxIn(state.hubCenter, state.drawing);
  state.parts.forEach((part, index) => svg.append(drawHubSpoke(state, part, index, center, wide, topCount)));
}

// Draws one spoke from a tile into the hub's center, ending in an arrowhead at the center.
function drawHubSpoke(state, part, index, center, wide, topCount) {
  const tile = boxIn(part.element, state.drawing);
  const group = fadeOnReveal(linkToPart(makeSvgPart("g", {}, "grid-spoke-line"), part.key), index + 1);
  let d;
  let tip;
  let angle;
  if (wide) {
    const top = index < topCount;
    const share = top ? topCount : state.parts.length - topCount;
    const slot = top ? index : index - topCount;
    const x = center.x + center.w * (slot + 1) / (share + 1);
    const from = top ? [tile.cx, tile.bottom + 6] : [tile.cx, tile.y - 6];
    const to = top ? [x, center.y - 9] : [x, center.bottom + 9];
    const pull = (to[1] - from[1]) * 0.5;
    d = curvePath(from, to, [0, pull], [0, -pull]);
    tip = top ? [x, center.y - 4] : [x, center.bottom + 4];
    angle = top ? Math.PI / 2 : -Math.PI / 2;
  } else {
    const mark = boxIn(part.mark, state.drawing);
    const trunk = 9;
    d = roundedPolyline([[mark.x - 4, mark.cy], [trunk, mark.cy], [trunk, center.cy], [center.x - 10, center.cy]], 10);
    tip = [center.x - 5, center.cy];
    angle = 0;
  }
  group.append(drawOnReveal(makeSvgPart("path", { d: d }, "grid-spoke-path"), index + 1),
    makeSvgPart("path", { d: arrowPath(tip[0], tip[1], angle, 6.5) }, "grid-spoke-arrow"));
  return group;
}

// Builds plain tiles as one sheet with fine rules between cells. A checklist's tiles get a tick each.
function buildGridSheet(state, tiles, checks) {
  const sheet = makeElement("div", "grid-sheet");
  sheet.dataset.count = String(tiles.length);
  if (checks) sheet.dataset.checks = "true";
  tiles.forEach((tile, index) => {
    const element = makeGridTile(state, tile, "grid-cell", index);
    if (!checks) element.querySelector(".grid-mark").textContent = String(index + 1).padStart(2, "0");
    sheet.append(element);
  });
  state.drawing.append(sheet);
  state.sheet = sheet;
  state.draw = drawGridSheet;
}

// Sets how many tiles sit in each row of the sheet, and marks the first row and column for the rules.
function drawGridSheet(state, width) {
  const count = state.parts.length;
  let columns = count === 4 ? 2 : Math.min(count, 3);
  if (width < 520) columns = 1;
  else if (width >= 880 && count === 4) columns = 4;
  state.figure.dataset.layout = columns === 1 ? "narrow" : "wide";
  state.sheet.style.setProperty("--sheet-cols", String(columns));
  state.parts.forEach((part, index) => {
    part.element.toggleAttribute("data-first-col", index % columns === 0);
    part.element.toggleAttribute("data-first-row", index < columns);
  });
}

// Builds the anatomy of a request: the lesson's own example, with the words for each part marked,
// numbered and tied to that part's label.
function buildGridAnatomy(state, tiles) {
  const example = state.visual.example;
  addDiagramLayer(state);
  const wrap = makeElement("div", "anatomy");
  if (example.before) {
    const before = makeElement("p", "anatomy-before diagram-reveal");
    before.append(makeElement("span", "anatomy-tag", "Before"), makeElement("span", "anatomy-before-text", example.before));
    setRevealOrder(before, 0);
    wrap.append(before);
  }
  const request = makeElement("p", "anatomy-request diagram-reveal");
  setRevealOrder(request, 1);
  const labels = makeElement("div", "anatomy-labels");
  tiles.forEach((tile, index) => labels.append(makeGridTile(state, tile, "anatomy-label", index + 2)));
  request.append(makeElement("span", "anatomy-tag", "After"));
  writeAnatomyRequest(state, request, example);
  numberAnatomyLabels(state);
  wrap.append(request, labels);
  state.drawing.append(wrap);
  state.draw = drawGridAnatomy;
}

// Writes the example request, wrapping each part's words in a marked, numbered span.
function writeAnatomyRequest(state, request, example) {
  const text = example.request;
  const found = (example.phrases || []).map((phrase) => ({ phrase: phrase, at: text.indexOf(phrase.text) }))
    .filter((item) => item.at >= 0).sort((a, b) => a.at - b.at);
  const body = makeElement("span", "anatomy-request-text");
  let cursor = 0;
  state.phrases = [];
  found.forEach((item) => {
    if (item.at < cursor) return;
    const part = findDiagramPart(state, item.phrase.label);
    if (!part) return;
    body.append(document.createTextNode(text.slice(cursor, item.at)));
    const span = linkToPart(makeElement("span", "anatomy-phrase", item.phrase.text), part.key);
    const number = makeElement("span", "anatomy-number", String(state.phrases.length + 1));
    body.append(span, number);
    part.rank = state.phrases.length;
    state.phrases.push({ part: part, span: span });
    cursor = item.at + item.phrase.text.length;
  });
  body.append(document.createTextNode(text.slice(cursor)));
  request.append(body);
}

// Numbers the labels in the order their words appear in the request, and lines them up in that
// order, so the leaders don't cross. (The reading order for Ember stays the lesson's order.)
function numberAnatomyLabels(state) {
  let next = state.phrases.length;
  state.parts.forEach((part) => {
    if (part.rank === undefined) { part.rank = next; next += 1; }
    part.mark.textContent = String(part.rank + 1);
    part.element.style.order = String(part.rank);
  });
}

// Draws a leader from each label up to the words it names in the request (wide screens only).
function drawGridAnatomy(state, width) {
  const wide = width >= 600;
  state.figure.dataset.layout = wide ? "wide" : "narrow";
  const svg = clearDiagramLayer(state, width, state.drawing.offsetHeight);
  if (!wide) return;
  state.phrases.forEach((item, index) => {
    const rects = item.span.getClientRects();
    if (!rects.length) return;
    const words = rectIn(item.span, state.drawing, rects[0]);
    const mark = boxIn(item.part.mark, state.drawing);
    const from = [mark.cx, mark.y - 6];
    const to = [words.cx, words.bottom + 5];
    const pull = Math.max(24, (from[1] - to[1]) * 0.45);
    const group = fadeOnReveal(linkToPart(makeSvgPart("g", {}, "anatomy-leader"), item.part.key), index + 3);
    group.append(drawOnReveal(makeSvgPart("path", { d: curvePath(from, to, [0, -pull], [0, pull]) }, "anatomy-leader-line"), index + 3),
      makeSvgPart("circle", { cx: roundDiagram(to[0]), cy: roundDiagram(to[1]), r: 3 }, "anatomy-leader-dot"));
    svg.append(group);
  });
}

// ==========================================================================
// spectrum: a real scale between two ends, with labeled marks and a key
// ==========================================================================

// Builds the spectrum: labels for the marks (placed by measuring), and a key naming both ends.
function buildSpectrumDiagram(state) {
  const marks = (state.visual.marks || []).slice().sort((a, b) => a.at - b.at);
  addDiagramLayer(state);
  const labels = makeElement("ol", "spectrum-labels");
  marks.forEach((mark, index) => {
    const item = makeElement("li", "diagram-part spectrum-label");
    appendPartText(item, mark.label, mark.note);
    setRevealOrder(item, index + 3);
    addDiagramPart(state, item, mark.label, mark.note, { at: clampDiagram(Number(mark.at) || 0, 0, 100) });
    labels.append(item);
  });
  const key = makeElement("div", "spectrum-key diagram-reveal");
  setRevealOrder(key, 1);
  key.append(makeSpectrumEnd("left", state.visual.left), makeSpectrumEnd("right", state.visual.right));
  state.drawing.append(labels, key);
  state.draw = drawSpectrumDiagram;
}

// Makes one end of the key: an arrow pointing that way and the end's meaning.
function makeSpectrumEnd(side, text) {
  const end = makeElement("p", "spectrum-end");
  end.dataset.side = side;
  const arrow = makeElement("span", "spectrum-end-arrow");
  arrow.setAttribute("aria-hidden", "true");
  end.append(arrow, makeElement("span", "spectrum-end-text", text || ""));
  return end;
}

// Draws the scale for the width: across with labels above and below, or down the left on phones.
function drawSpectrumDiagram(state, width) {
  const wide = width >= 520;
  state.figure.dataset.layout = wide ? "wide" : "narrow";
  const scale = wide ? placeSpectrumAcross(state, width) : placeSpectrumDown(state, width);
  state.drawing.style.setProperty("--scale-height", Math.ceil(scale.height) + "px");
  const svg = clearDiagramLayer(state, width, scale.height);
  const defs = makeSvgPart("defs", {});
  const band = makeSvgPart("linearGradient", { id: state.id + "-band", x1: "0", y1: "0", x2: wide ? "1" : "0", y2: wide ? "0" : "1" });
  band.append(makeSvgPart("stop", { offset: "0%" }, "spectrum-band-start"), makeSvgPart("stop", { offset: "100%" }, "spectrum-band-end"));
  defs.append(band);
  svg.append(defs);
  drawSpectrumScale(state, svg, scale, wide);
  scale.placed.forEach((item, index) => svg.append(drawSpectrumPin(state, item, scale, wide, index)));
}

// Places the labels across a wide scale, alternating above and below and stacking a second row only when needed.
function placeSpectrumAcross(state, width) {
  const x0 = 30;
  const x1 = width - 30;
  const lastRight = [-Infinity, -Infinity, -Infinity, -Infinity];
  let preferBelow = false;
  const placed = state.parts.map((part) => {
    const element = part.element;
    element.style.width = "";
    element.style.left = "0px";
    element.style.top = "0px";
    const w = element.offsetWidth;
    const h = element.offsetHeight;
    const x = x0 + (x1 - x0) * part.at / 100;
    const left = clampDiagram(x - w / 2, 0, width - w);
    const order = preferBelow ? [1, 0, 3, 2] : [0, 1, 2, 3];
    let tier = order.find((t) => lastRight[t] + 14 <= left);
    if (tier === undefined) tier = order.reduce((best, t) => (lastRight[t] < lastRight[best] ? t : best), order[0]);
    lastRight[tier] = left + w;
    preferBelow = tier % 2 === 0;
    return { part: part, x: x, w: w, h: h, left: left, tier: tier };
  });
  const tierHeight = [0, 1, 2, 3].map((t) => placed.filter((item) => item.tier === t).reduce((most, item) => Math.max(most, item.h), 0));
  const reach = 34;
  const axisY = (tierHeight[2] ? tierHeight[2] + 12 : 0) + tierHeight[0] + reach + 6;
  placed.forEach((item) => {
    if (item.tier === 0) item.top = axisY - reach - item.h;
    else if (item.tier === 2) item.top = axisY - reach - tierHeight[0] - 12 - item.h;
    else if (item.tier === 1) item.top = axisY + reach;
    else item.top = axisY + reach + tierHeight[1] + 12;
    item.part.element.style.left = Math.round(item.left) + "px";
    item.part.element.style.top = Math.round(item.top) + "px";
  });
  const below = tierHeight[1] ? reach + tierHeight[1] + (tierHeight[3] ? 12 + tierHeight[3] : 0) : 26;
  return { x0: x0, x1: x1, axisY: axisY, placed: placed, height: axisY + below + 14 };
}

// Places the labels down the right of a tall scale, each as close to its mark as the labels above allow.
function placeSpectrumDown(state, width) {
  const axisX = 20;
  const labelX = 52;
  const top = 26;
  state.parts.forEach((part) => {
    part.element.style.left = labelX + "px";
    part.element.style.width = (width - labelX) + "px";
  });
  const heights = state.parts.map((part) => part.element.offsetHeight);
  const length = Math.max(240, heights.reduce((sum, h) => sum + h + 12, 0));
  let cursor = top;
  const placed = state.parts.map((part, index) => {
    const pinY = top + 12 + (length - 24) * part.at / 100;
    const labelTop = Math.max(cursor, pinY - heights[index] / 2);
    cursor = labelTop + heights[index] + 12;
    part.element.style.top = Math.round(labelTop) + "px";
    return { part: part, pinY: pinY, top: labelTop, h: heights[index] };
  });
  return { axisX: axisX, labelX: labelX, y0: top, y1: top + length, placed: placed, height: Math.max(top + length + 24, cursor + 8) };
}

// Draws the scale itself: a shaded band, a two-headed axis and fine tick marks every 5 percent.
function drawSpectrumScale(state, svg, scale, wide) {
  const group = fadeOnReveal(makeSvgPart("g", {}, "spectrum-scale"), 0);
  if (wide) {
    group.append(makeSvgPart("rect", { x: scale.x0, y: roundDiagram(scale.axisY - 5), width: roundDiagram(scale.x1 - scale.x0), height: 10, rx: 5, fill: "url(#" + state.id + "-band)" }, "spectrum-band"));
    group.append(drawOnReveal(makeSvgPart("path", { d: "M " + (scale.x0 - 16) + " " + roundDiagram(scale.axisY) + " H " + (scale.x1 + 16) }, "spectrum-axis"), 0));
    group.append(makeSvgPart("path", { d: arrowPath(scale.x0 - 18, scale.axisY, Math.PI, 7) }, "spectrum-axis-end"), makeSvgPart("path", { d: arrowPath(scale.x1 + 18, scale.axisY, 0, 7) }, "spectrum-axis-end"));
    for (let tick = 0; tick <= 100; tick += 5) {
      const x = roundDiagram(scale.x0 + (scale.x1 - scale.x0) * tick / 100);
      const major = tick % 25 === 0;
      group.append(makeSvgPart("path", { d: "M " + x + " " + roundDiagram(scale.axisY + 8) + " V " + roundDiagram(scale.axisY + (major ? 17 : 12)) }, major ? "spectrum-tick spectrum-tick-major" : "spectrum-tick"));
    }
  } else {
    group.append(makeSvgPart("rect", { x: scale.axisX - 5, y: scale.y0, width: 10, height: roundDiagram(scale.y1 - scale.y0), rx: 5, fill: "url(#" + state.id + "-band)" }, "spectrum-band spectrum-band-tall"));
    group.append(drawOnReveal(makeSvgPart("path", { d: "M " + scale.axisX + " " + (scale.y0 - 14) + " V " + roundDiagram(scale.y1 + 14) }, "spectrum-axis"), 0));
    group.append(makeSvgPart("path", { d: arrowPath(scale.axisX, scale.y0 - 16, -Math.PI / 2, 7) }, "spectrum-axis-end"), makeSvgPart("path", { d: arrowPath(scale.axisX, scale.y1 + 16, Math.PI / 2, 7) }, "spectrum-axis-end"));
  }
  svg.append(group);
}

// Draws one mark: a pin on the scale and a leader up, down or across to its label.
function drawSpectrumPin(state, item, scale, wide, index) {
  const group = fadeOnReveal(linkToPart(makeSvgPart("g", {}, "spectrum-pin"), item.part.key), index + 2);
  let pin;
  let leader;
  if (wide) {
    const above = item.tier % 2 === 0;
    pin = [item.x, scale.axisY];
    const end = [item.left + item.w / 2, above ? item.top + item.h + 3 : item.top - 3];
    leader = "M " + roundDiagram(pin[0]) + " " + roundDiagram(pin[1] + (above ? -9 : 9)) + " L " + roundDiagram(end[0]) + " " + roundDiagram(end[1]);
  } else {
    pin = [scale.axisX, item.pinY];
    const labelY = item.top + Math.min(item.h, 24) / 2;
    leader = roundedPolyline([[pin[0] + 9, pin[1]], [scale.labelX - 16, pin[1]], [scale.labelX - 6, labelY]], 6);
  }
  group.append(drawOnReveal(makeSvgPart("path", { d: leader }, "spectrum-leader"), index + 2),
    makeSvgPart("circle", { cx: roundDiagram(pin[0]), cy: roundDiagram(pin[1]), r: 7.5 }, "spectrum-pin-head"),
    makeSvgPart("circle", { cx: roundDiagram(pin[0]), cy: roundDiagram(pin[1]), r: 2.6 }, "spectrum-pin-core"));
  return group;
}

// ==========================================================================
// stack: exploded layers, each plate labeled to its right
// ==========================================================================

// Builds the stack: one label per layer down the right; the plates are drawn on the layer to their left.
function buildStackDiagram(state) {
  const layers = state.visual.layers || [];
  addDiagramLayer(state);
  if (state.visual.frame) {
    state.frameLabel = makeElement("p", "stack-frame diagram-reveal", state.visual.frame);
    setRevealOrder(state.frameLabel, 0);
    state.drawing.append(state.frameLabel);
  }
  const list = makeElement("ol", "stack-labels");
  layers.forEach((layer, index) => {
    const item = makeElement("li", "diagram-part stack-label");
    const number = makeElement("span", "stack-number", String(index + 1));
    const text = makeElement("span", "stack-text");
    appendPartText(text, layer.label, layer.note);
    item.append(number, text);
    setRevealOrder(item, layers.length + index);
    addDiagramPart(state, item, layer.label, layer.note, { number: number, index: index });
    list.append(item);
  });
  state.drawing.append(list);
  state.list = list;
  state.steps = state.parts.map((part) => ({ key: part.key }));
  state.draw = drawStackDiagram;
}

// Draws the exploded stack for the width: plates spread down the left, tied by short connectors to their labels.
function drawStackDiagram(state, width) {
  const count = state.parts.length;
  const wide = width >= 480;
  state.figure.dataset.layout = wide ? "wide" : "narrow";
  const framed = Boolean(state.frameLabel);
  const area = Math.round(wide ? clampDiagram(width * 0.4, 210, 290) : clampDiagram(width * 0.34, 96, 140));
  state.drawing.style.setProperty("--plate-area", area + "px");
  state.list.style.paddingTop = "0px";
  state.list.style.paddingBottom = "0px";
  if (!count) { clearDiagramLayer(state, width, 1); return; }
  let anchors = state.parts.map((part) => boxIn(part.number, state.drawing));
  const gap = count > 1 ? (anchors[count - 1].cy - anchors[0].cy) / (count - 1) : 64;
  const left = framed ? 24 : 6;
  const plateWidth = area - left - 6;
  const plateHeight = Math.min(plateWidth * 0.42, gap * 1.7, 124);
  const thickness = wide ? 9 : 6;
  const lead = plateHeight / 2 + 4 + (framed ? 30 : 0);
  const listBox = boxIn(state.list, state.drawing);
  state.list.style.paddingTop = Math.max(0, Math.round(lead - (anchors[0].cy - listBox.y))) + "px";
  state.list.style.paddingBottom = Math.max(0, Math.round(anchors[count - 1].cy + plateHeight / 2 + thickness + 8 - listBox.bottom)) + "px";
  anchors = state.parts.map((part) => boxIn(part.number, state.drawing));
  const svg = clearDiagramLayer(state, width, state.drawing.offsetHeight);
  const cx = left + plateWidth / 2;
  const middle = (anchors[0].cy + anchors[count - 1].cy) / 2;
  if (framed) svg.append(drawStackFrame(anchors, plateHeight, thickness));
  for (let index = count - 1; index >= 0; index -= 1) {
    svg.append(drawStackPlate(state, index, { cx: cx, cy: anchors[index].cy, w: plateWidth, h: plateHeight, t: thickness, middle: middle }));
  }
  state.parts.forEach((part, index) => svg.append(drawStackConnector(state, part, cx + plateWidth / 2, anchors[index])));
}

// Draws one plate as an angled card with a little thickness. It starts gathered in the middle
// for the entrance, and lifts a few pixels when it's the active layer.
function drawStackPlate(state, index, plate) {
  const part = state.parts[index];
  const holder = fadeOnReveal(makeSvgPart("g", {}, "stack-plate"), index);
  holder.style.setProperty("--gather", roundDiagram(plate.middle - plate.cy) + "px");
  const body = linkToPart(makeSvgPart("g", {}, "stack-plate-body stack-tone-" + (index % 2)), part.key);
  const top = [plate.cx, plate.cy - plate.h / 2];
  const right = [plate.cx + plate.w / 2, plate.cy];
  const bottom = [plate.cx, plate.cy + plate.h / 2];
  const left = [plate.cx - plate.w / 2, plate.cy];
  const down = (point) => [point[0], point[1] + plate.t];
  body.append(makeSvgPart("polygon", { points: polygonPoints([left, bottom, down(bottom), down(left)]) }, "stack-side stack-side-left"),
    makeSvgPart("polygon", { points: polygonPoints([bottom, right, down(right), down(bottom)]) }, "stack-side stack-side-right"),
    makeSvgPart("polygon", { points: polygonPoints([top, right, bottom, left]) }, "stack-face"));
  [0.3, 0.45, 0.6].forEach((share, line) => body.append(drawPlateLine(plate, share, line, index)));
  holder.append(body);
  return holder;
}

// Draws one faint line of "content" lying flat on a plate's face.
function drawPlateLine(plate, share, line, index) {
  const startX = plate.cx - plate.w / 2 + plate.w / 2 * share;
  const startY = plate.cy + plate.h / 2 * share;
  const lengths = [0.62, 0.5, index % 2 ? 0.3 : 0.4];
  const endX = startX + plate.w / 2 * lengths[line];
  const endY = startY - plate.h / 2 * lengths[line];
  return makeSvgPart("path", { d: "M " + roundDiagram(startX) + " " + roundDiagram(startY) + " L " + roundDiagram(endX) + " " + roundDiagram(endY) }, "stack-face-line");
}

// Draws the short connector from a plate's right corner to its label's number.
function drawStackConnector(state, part, x, anchor) {
  const order = state.parts.length + part.index;
  const group = fadeOnReveal(linkToPart(makeSvgPart("g", {}, "stack-connector"), part.key), order);
  group.append(drawOnReveal(makeSvgPart("path", { d: "M " + roundDiagram(x + 4) + " " + roundDiagram(anchor.cy) + " H " + roundDiagram(anchor.x - 7) }, "stack-connector-line"), order),
    makeSvgPart("circle", { cx: roundDiagram(x + 1), cy: roundDiagram(anchor.cy), r: 3.2 }, "stack-connector-dot"));
  return group;
}

// Draws a bracket down the left of the stack, under the frame's name (for example "Context window").
function drawStackFrame(anchors, plateHeight, thickness) {
  const top = anchors[0].cy - plateHeight / 2 - 6;
  const bottom = anchors[anchors.length - 1].cy + plateHeight / 2 + thickness + 4;
  const bracket = makeSvgPart("path", { d: "M 14 " + roundDiagram(top) + " H 6 V " + roundDiagram(bottom) + " H 14" }, "stack-bracket");
  return drawOnReveal(bracket, 0);
}
