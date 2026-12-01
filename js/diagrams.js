// diagrams.js: turns a lesson's "visual" data into a teaching figure, drawn with page
// elements and inline SVG (no pictures, no innerHTML). Each kind has its own shape,
// because each one teaches a different relationship:
//   nested    rings around one center: what belongs inside what
//   cycle     stations on one loop track, with a Step through control
//   flow      numbered stages joined by arrows, with a Step through control
//   columns   side-by-side columns, with matching rows when the rows pair up
//   grid      tiles, drawn as the 4Ds map, two groups, a hub, a checklist, an anatomy or a sheet
//   spectrum  each mark on its own short scale between the same two ends
//   stack     exploded layers, each blank plate tied to its label, with a Step through control
// The look is quiet on purpose: paper plates, thin grey lines, plain "01" numbers, and the
// one accent color only for the current part. Positions are measured from the real page
// after every width change. Each figure fades in once when it scrolls into view, then rests.
// Without motion (the device setting or our Animations switch) everything shows at once.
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

// A flow's stages sit in one row only when each can be at least this wide; otherwise they stack.
const FLOW_STAGE_MIN = 168;
const FLOW_GAP = 40;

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

// Brings one part of a diagram forward: a small lift and its number in the accent color.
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
    draw: null, afterDraw: null, onStep: null, onActive: null, controls: null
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

// Wraps a distance onto a loop of the given length (so -5 on a 100 loop is 95).
function wrapDiagram(value, length) {
  return length ? ((value % length) + length) % length : 0;
}

// Ends a note with a period when it has no closing punctuation, for the status line.
function finishDiagramSentence(text) {
  if (!text) return "";
  return /[.!?"”]$/.test(text) ? text : text + ".";
}

// Writes a number the way every diagram shows it: two digits, like "01".
function diagramNumber(value) {
  return String(value).padStart(2, "0");
}

// Makes the small plain number ("01") that shows a part's place in its diagram.
function makeDiagramNumber(value, className) {
  return makeElement("span", "diagram-number" + (className ? " " + className : ""), diagramNumber(value));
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

// Ties an extra drawn piece (a ring, an arrow, a frame) to the part it belongs to.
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

// Finds an element's on-screen box relative to the drawing (the fallback for boxIn).
function rectIn(element, drawing) {
  const outer = drawing.getBoundingClientRect();
  const box = element.getBoundingClientRect();
  const x = box.left - outer.left;
  const y = box.top - outer.top;
  return { x: x, y: y, w: box.width, h: box.height, right: x + box.width, bottom: y + box.height, cx: x + box.width / 2, cy: y + box.height / 2 };
}

// Builds SVG path data for a circle that starts at the top and runs clockwise.
function circlePath(cx, cy, r) {
  const top = roundDiagram(cy - r);
  const bottom = roundDiagram(cy + r);
  const x = roundDiagram(cx);
  const radius = roundDiagram(r);
  return "M " + x + " " + top + " A " + radius + " " + radius + " 0 1 1 " + x + " " + bottom + " A " + radius + " " + radius + " 0 1 1 " + x + " " + top;
}

// Builds SVG path data for one straight line between two points.
function linePath(from, to) {
  return "M " + roundDiagram(from[0]) + " " + roundDiagram(from[1]) + " L " + roundDiagram(to[0]) + " " + roundDiagram(to[1]);
}

// Builds SVG path data through a list of points, rounding each square corner by up to the radius.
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
  const left = [x + Math.cos(back - 0.6) * size, y + Math.sin(back - 0.6) * size];
  const right = [x + Math.cos(back + 0.6) * size, y + Math.sin(back + 0.6) * size];
  return "M " + roundDiagram(left[0]) + " " + roundDiagram(left[1]) + " L " + roundDiagram(x) + " " + roundDiagram(y) + " L " + roundDiagram(right[0]) + " " + roundDiagram(right[1]);
}

// Draws a thin line that ends in an arrowhead, as one group tied to the part it points into.
// Through points it turns square corners; the arrow points along the last stretch.
function drawArrowLine(points, key, order, className) {
  const group = fadeOnReveal(makeSvgPart("g", {}, "diagram-link" + (className ? " " + className : "")), order);
  if (key) linkToPart(group, key);
  const end = points[points.length - 1];
  const before = points[points.length - 2];
  const angle = Math.atan2(end[1] - before[1], end[0] - before[0]);
  const d = points.length > 2 ? roundedPolyline(points, 6) : linePath(points[0], end);
  group.append(makeSvgPart("path", { d: d }, "diagram-line"), makeSvgPart("path", { d: arrowPath(end[0], end[1], angle, 5) }, "diagram-arrow"));
  return group;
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

// Marks one part, and every piece drawn for it, as active.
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

// Adds the Previous part and Step through buttons and the status line under a diagram with steps.
// (Different words from the guide's Back and Next step, which move through the lesson.)
function buildDiagramControls(state) {
  const bar = makeElement("div", "diagram-controls");
  const back = makeButton("button button-quiet button-small diagram-button diagram-back", "Previous part", () => stepDiagram(state, -1));
  const next = makeButton("button button-quiet button-small diagram-button diagram-next", "Step through", () => stepDiagram(state, 1));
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

// Shows one step (or the whole view for -1): its part lifts, the drawing reacts,
// and the status line says where the learner is.
function setDiagramStep(state, index, byLearner) {
  showDiagramNow(state);
  state.stepIndex = index;
  const step = state.steps[index] || null;
  markActivePart(state, step ? step.key : null, true);
  if (state.onStep) state.onStep(state, step);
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

// Plays a figure's one-time entrance (a short fade and rise), then lets it rest.
function revealDiagram(state) {
  if (diagramWatcher) diagramWatcher.unobserve(state.figure);
  if (state.figure.dataset.shown !== "false") return;
  layoutDiagram(state);
  void state.figure.offsetHeight;   // settle the hidden look first, so the entrance can play
  state.figure.dataset.shown = "true";
}

// Shows a figure complete at once, skipping the entrance (used when Ember points at it).
function showDiagramNow(state) {
  if (state.figure.dataset.shown !== "false") return;
  if (diagramWatcher) diagramWatcher.unobserve(state.figure);
  state.figure.dataset.instant = "true";
  state.figure.dataset.shown = "true";
}

// ==========================================================================
// nested: rings around one center (AI holds machine learning, which holds ...)
// ==========================================================================

// Builds the nested diagram: rings on the drawing layer, the core's name inside it,
// and a numbered note for every ring beside the rings.
function buildNestedDiagram(state) {
  const layers = state.visual.layers || [];
  addDiagramLayer(state);
  const stage = makeElement("div", "nested-stage");
  const notes = makeElement("ol", "nested-notes");
  layers.forEach((layer, depth) => {
    const note = makeElement("li", "diagram-part nested-note");
    const text = makeElement("span", "nested-note-text");
    appendPartText(text, layer.label, layer.note);
    note.append(makeDiagramNumber(depth + 1), text);
    setRevealOrder(note, depth + 1);
    addDiagramPart(state, note, layer.label, layer.note, { depth: depth });
    notes.append(note);
  });
  const core = makeElement("p", "nested-core", layers.length ? layers[layers.length - 1].label : "");
  if (layers.length) linkToPart(core, state.parts[layers.length - 1].key);
  setRevealOrder(core, 0);
  stage.append(core);
  state.drawing.append(stage, notes);
  state.stage = stage;
  state.core = core;
  state.draw = drawNestedDiagram;
}

// Draws the rings for the current width: beside their notes when wide, above them on phones.
function drawNestedDiagram(state, width) {
  const count = state.parts.length;
  const wide = width >= 560;
  state.figure.dataset.layout = wide ? "wide" : "narrow";
  const size = Math.round(wide ? clampDiagram(width * 0.46, 260, 380) : Math.min(width - 16, 300));
  state.stage.style.width = size + "px";
  state.stage.style.height = size + "px";
  const stage = boxIn(state.stage, state.drawing);
  const svg = clearDiagramLayer(state, width, state.drawing.offsetHeight);
  if (!count) return;
  const radii = nestedRadii(size, count);
  const defs = makeSvgPart("defs", {});
  svg.append(defs);
  state.parts.forEach((part, depth) => svg.append(drawNestedRing(state, defs, part, depth, stage.cx, stage.cy, radii)));
  fitNestedLabels(svg);
  state.core.style.setProperty("--core-width", Math.round(radii[count - 1] * 1.62) + "px");
}

// Works out each ring's radius: the outer ring fills the space and the core stays big enough for its name.
function nestedRadii(size, count) {
  const outer = size / 2 - 2;
  const core = Math.max(size * 0.17, 48);
  const step = count > 1 ? (outer - core) / (count - 1) : 0;
  return Array.from({ length: count }, (unused, depth) => outer - step * depth);
}

// Draws one ring: a paper disc with a thin edge and (for every ring but the core) its name along the top of its band.
function drawNestedRing(state, defs, part, depth, cx, cy, radii) {
  const radius = radii[depth];
  const isCore = depth === radii.length - 1;
  const ring = fadeOnReveal(linkToPart(makeSvgPart("g", {}, "nested-ring"), part.key), depth);
  ring.append(makeSvgPart("path", { d: circlePath(cx, cy, radius) }, "nested-fill"),
    makeSvgPart("path", { d: circlePath(cx, cy, radius) }, "nested-edge"));
  if (!isCore) ring.append(makeRingLabel(state, defs, part, depth, cx, cy, radius, radii[depth + 1]));
  return ring;
}

// Writes a ring's name along the top of its own band, so each ring is labeled on its boundary.
function makeRingLabel(state, defs, part, depth, cx, cy, outer, inner) {
  const fontSize = roundDiagram(clampDiagram((outer - inner) * 0.3, 12, 14));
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

// ==========================================================================
// cycle: stations on one unbroken loop track
// ==========================================================================

// Builds the cycle: one loop track with a small node per station, a numbered card for each,
// and what sits inside the loop (the token example, or the current station written large).
function buildCycleDiagram(state) {
  const steps = state.visual.steps || [];
  addDiagramLayer(state);
  const cards = makeElement("ol", "cycle-cards");
  steps.forEach((step, index) => {
    const card = makeElement("li", "diagram-part cycle-card");
    card.append(makeDiagramNumber(index + 1));
    appendPartText(card, step.label, step.note);
    setRevealOrder(card, index + 1);
    addDiagramPart(state, card, step.label, step.note, { index: index });
    cards.append(card);
  });
  const example = state.visual.example;
  const hasExample = Boolean(example && example.tokens && example.options && steps.length === TOKEN_SHELF_STAGES.length);
  state.inside = hasExample ? buildTokenShelf(state, example) : buildCycleCenter(state);
  state.inside.classList.add("cycle-inside", "diagram-reveal");
  setRevealOrder(state.inside, steps.length + 1);
  state.drawing.append(cards, state.inside);
  state.steps = state.parts.map((part, index) => ({ key: part.key, stage: hasExample ? TOKEN_SHELF_STAGES[index] : "" }));
  if (state.parts.length) state.steps.push({ key: state.parts[0].key, again: true, stage: hasExample ? "reread" : "", text: describeCycleReturn(state, hasExample) });
  state.draw = drawCycleDiagram;
  state.afterDraw = lightCycleStep;
  state.onStep = showCycleStep;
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

// Builds the middle of a loop with no example: the current station's name and note, written large.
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
    return;
  }
  state.centerTitle.textContent = step.again ? "Again: " + part.label : part.label;
  state.centerText.textContent = step.again ? "The loop starts again here." : part.note;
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
  const margin = 12;
  const cardWidth = Math.round(Math.min(240, width * 0.38));
  parts.forEach((part) => { part.element.style.width = cardWidth + "px"; });
  const insideWidth = Math.round(Math.min(width - 2 * margin - 96, 440));
  state.inside.style.width = insideWidth + "px";
  const topHeight = tallestPart(parts.slice(0, topCount));
  const bottomHeight = tallestPart(parts.slice(topCount));
  const insideHeight = state.inside.offsetHeight;
  const top = topHeight + 20;
  const trackHeight = Math.max(168, insideHeight + 72);
  const bottom = top + trackHeight;
  const left = margin;
  const right = width - margin;
  const radius = Math.min(trackHeight / 2, 88);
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
  return { path: path, stations: stations, distances: distances, height: bottom + 18 + bottomHeight + 4 };
}

// Puts one card just above or below its station, kept inside the figure.
function placeCycleCard(card, station, cardWidth, width) {
  card.style.left = Math.round(clampDiagram(station.x - cardWidth / 2, 0, width - cardWidth)) + "px";
  card.style.top = Math.round(station.side === "top" ? station.y - 18 - card.offsetHeight : station.y + 18) + "px";
}

// Places the cards in a column beside a tall loop, with the example (or middle text) below it.
function placeCycleNarrow(state, width) {
  const parts = state.parts;
  const left = 8;
  const right = 44;
  const radius = (right - left) / 2;
  const cardX = right + 20;
  const cardWidth = width - cardX;
  let y = 32;
  const stations = parts.map((part) => {
    const card = part.element;
    card.style.width = cardWidth + "px";
    card.style.left = cardX + "px";
    card.style.top = y + "px";
    const station = { x: right, y: y + 10, side: "right" };
    y += card.offsetHeight + 24;
    return station;
  });
  const y0 = stations.length ? stations[0].y : 40;
  const top = y0 - 30;
  const bottom = (stations.length ? stations[stations.length - 1].y : 60) + 30;
  const below = Math.max(bottom, y - 24) + 28;
  state.inside.style.width = width + "px";
  state.inside.style.left = "0px";
  state.inside.style.top = Math.round(below) + "px";
  const path = ["M", right, y0, "V", bottom - radius, "A", radius, radius, 0, 0, 1, left, bottom - radius, "V", top + radius,
    "A", radius, radius, 0, 0, 1, right, top + radius, "V", y0].map((value) => (typeof value === "number" ? roundDiagram(value) : value)).join(" ");
  const distances = stations.map((station) => station.y - y0);
  return { path: path, stations: stations, distances: distances, height: below + state.inside.offsetHeight + 4 };
}

// Draws the loop: one thin track, the lit stretch, small direction arrows and a node per station.
function drawCycleTrack(state, svg, loop) {
  const track = fadeOnReveal(makeSvgPart("path", { d: loop.path }, "cycle-track"), 0);
  const lit = makeSvgPart("path", { d: loop.path }, "cycle-lit");
  svg.append(track, lit);
  loop.measure = lit;
  loop.lit = lit;
  loop.length = lit.getTotalLength();
  lightCycleSegment(state, 0, 0);
  drawCycleArrows(svg, loop, 1);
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
    svg.append(fadeOnReveal(makeSvgPart("path", { d: arrowPath(tip.x, tip.y, angle, 5) }, "diagram-arrow"), order));
  });
}

// Draws one station on the track: a small paper node tied to its card.
function drawCycleStation(state, station, index) {
  const part = state.parts[index];
  const group = fadeOnReveal(linkToPart(makeSvgPart("g", {}, "cycle-station"), part.key), index + 1);
  group.append(makeSvgPart("circle", { cx: roundDiagram(station.x), cy: roundDiagram(station.y), r: 4.5 }, "cycle-station-node"));
  return group;
}

// Lights the stretch of track from one distance to another (nothing when they are equal).
function lightCycleSegment(state, from, to) {
  const loop = state.loop;
  if (!loop || !loop.lit) return;
  const length = Math.max(0, to - from);
  loop.lit.style.strokeDasharray = length < 1 ? "0 " + Math.ceil(loop.length + 2) : roundDiagram(length) + " " + Math.ceil(loop.length + 2);
  loop.lit.style.strokeDashoffset = String(roundDiagram(-from));
}

// Shows a step on the loop: the inside of the loop changes, and the track into the station lights up.
function showCycleStep(state, step) {
  if (state.tokenShelf) setTokenShelfStage(state, step ? step.stage : "idle");
  else showCycleCenter(state, step);
  lightCycleStep(state);
}

// Lights the stretch of track that leads into the current station (none before the first step).
function lightCycleStep(state) {
  const loop = state.loop;
  const step = state.steps[state.stepIndex];
  if (!loop) return;
  const part = step ? findDiagramPart(state, step.key) : null;
  const station = part ? part.index : 0;
  const last = loop.distances.length - 1;
  if (step && step.again) lightCycleSegment(state, loop.distances[last], loop.length);
  else if (step && station > 0) lightCycleSegment(state, loop.distances[station - 1], loop.distances[station]);
  else lightCycleSegment(state, 0, 0);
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
// flow: numbered stages joined by arrows
// ==========================================================================

// Builds the flow: numbered stage plates joined by arrows, in a row or (when crowded) a column.
function buildFlowDiagram(state) {
  const steps = state.visual.steps || [];
  addDiagramLayer(state);
  const list = makeElement("ol", "flow-stages");
  steps.forEach((step, index) => {
    const item = makeElement("li", "diagram-part flow-stage");
    const node = makeDiagramNumber(index + 1, "flow-node");
    const text = makeElement("span", "flow-text");
    appendPartText(text, step.label, step.note);
    item.append(node, text);
    if (step.gate) item.dataset.gate = "true";
    setRevealOrder(item, index);
    addDiagramPart(state, item, step.label, step.note, { node: node, index: index, retry: step.retry || "" });
    list.append(item);
  });
  if (steps.some((step) => step.retry)) list.dataset.retry = "true";
  state.drawing.append(list);
  state.list = list;
  state.steps = state.parts.map((part) => ({ key: part.key }));
  state.draw = drawFlowDiagram;
}

// Draws the flow for the current width: one row when every stage has room, otherwise one column
// (where a wide column sets each stage's name and note side by side, like a table).
function drawFlowDiagram(state, width) {
  const count = state.parts.length;
  const row = count > 0 && count * FLOW_STAGE_MIN + (count - 1) * FLOW_GAP <= width;
  state.figure.dataset.layout = row ? "row" : "spine";
  state.list.toggleAttribute("data-split", !row && width >= 520);
  state.list.style.setProperty("--stages", String(Math.max(1, count)));
  const svg = clearDiagramLayer(state, width, state.drawing.offsetHeight);
  const boxes = state.parts.map((part) => ({ node: boxIn(part.node, state.drawing), item: boxIn(part.element, state.drawing) }));
  for (let index = 1; index < count; index += 1) svg.append(drawFlowLink(state, boxes, index, row));
  state.parts.forEach((part, index) => {
    const target = part.retry ? findDiagramPart(state, part.retry) : null;
    if (target) svg.append(drawFlowRetry(boxes[index], boxes[target.index], row, count + index));
  });
}

// Draws the arrow into one stage from the stage before it: across a row, or down a column.
function drawFlowLink(state, boxes, index, row) {
  const a = boxes[index - 1];
  const b = boxes[index];
  const points = row ? [[a.item.right + 8, a.item.cy], [b.item.x - 8, b.item.cy]] : [[a.node.cx, a.item.bottom + 6], [a.node.cx, b.item.y - 6]];
  return drawArrowLine(points, state.parts[index].key, index, "flow-link");
}

// Draws a dashed path from a check back to an earlier stage, for a step that says "if not, try again".
// It runs straight, with square turns, in the space above the row or beside the column.
function drawFlowRetry(from, to, row, order) {
  let points;
  if (row) {
    const lane = Math.min(from.item.y, to.item.y) - 18;
    points = [[from.item.cx, from.item.y - 4], [from.item.cx, lane], [to.item.cx, lane], [to.item.cx, to.item.y - 6]];
  } else {
    const lane = Math.min(from.item.x, to.item.x) - 16;
    points = [[from.item.x - 4, from.item.cy], [lane, from.item.cy], [lane, to.item.cy], [to.item.x - 6, to.item.cy]];
  }
  return drawArrowLine(points, "", order, "flow-retry");
}

// ==========================================================================
// columns: side-by-side columns, with matching rows when the rows pair up
// ==========================================================================

// Builds a comparison. When the visual says its rows pair up, each row lines up across
// the columns (with an arrow for a "change"); otherwise each column keeps its own list.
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

// Builds paired columns: one paper plate per column, with a header and one lined-up cell per row.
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
    head.append(makeElement("span", "diagram-label", column.label));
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
  setRevealOrder(row, columns.length + r);
  columns.forEach((column, c) => {
    const cell = makeElement("div", "compare-cell");
    cell.dataset.col = String(c);
    cell.dataset.row = String(r);
    cell.style.setProperty("--col", String(comparisonTrack(c, change)));
    cell.append(makeElement("span", "compare-tag", column.label));
    appendComparisonText(cell, column.points[r], change && c === 1 ? columns[0].points[r] : null);
    row.append(cell);
    if (change && c === 0) row.append(makeElement("span", "compare-arrow"));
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

// Builds unpaired columns: one paper plate per column, each with its header and its own list.
function buildSheetColumns(state, columns) {
  const sheet = makeElement("div", "compare-sheet");
  sheet.style.setProperty("--cols", String(columns.length));
  columns.forEach((column, c) => {
    const panel = makeElement("div", "diagram-part compare-panel");
    const head = makeElement("p", "compare-head");
    head.append(makeElement("span", "diagram-label", column.label));
    const list = makeElement("ul", "compare-points");
    (column.points || []).forEach((point) => list.append(makeElement("li", "compare-point", point)));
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

// Marks the cells of the active column or row, so a whole line of the comparison stands out.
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
// grid: tiles, drawn by the relationship the data supports
// ==========================================================================

// Builds a grid of tiles in the shape that fits its data: the 4Ds map, groups, a hub,
// a checklist, a request's anatomy, or one sheet of numbered tiles.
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

// Makes one tile: its label and note, after a small mark when one is given (a number, or "" for a tick).
function makeGridTile(state, tile, className, order, markText) {
  const element = makeElement("div", "diagram-part grid-tile " + className);
  if (tile.tone) element.dataset.tone = tile.tone;
  let mark = null;
  if (markText !== undefined) {
    mark = makeElement("span", "grid-mark diagram-number", markText);
    element.append(mark);
  }
  const text = makeElement("span", "grid-text");
  appendPartText(text, tile.label, tile.note);
  element.append(text);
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
    map.append(makeGridTile(state, tile, index === 3 ? "map4d-around" : "map4d-node", index === 3 ? 0 : index + 1));
  });
  state.drawing.append(map);
  state.map = map;
  state.draw = drawGridMap;
}

// Draws the 4Ds map's lines: the Diligence frame, the arrow out of Delegation, and the two-way loop.
function drawGridMap(state, width) {
  const wide = width >= 720;
  state.figure.dataset.layout = wide ? "wide" : "narrow";
  const around = state.parts[3] ? state.parts[3].element : null;
  if (around) state.map.style.setProperty("--map-top", Math.round(around.offsetHeight + 24) + "px");
  const height = state.drawing.offsetHeight;
  const svg = clearDiagramLayer(state, width, height);
  if (state.parts.length < 4) return;
  const boxes = state.parts.map((part) => boxIn(part.element, state.drawing));
  const frameTop = boxes[3].cy;
  const frame = makeSvgPart("rect", { x: 0.5, y: roundDiagram(frameTop), width: width - 1, height: roundDiagram(height - frameTop - 0.5), rx: 12 }, "map4d-frame");
  svg.append(fadeOnReveal(linkToPart(frame, state.parts[3].key), 0));
  mapLines(boxes, wide).forEach((line, index) => svg.append(drawArrowLine(line.points, state.parts[line.part].key, index + 1, "map4d-line")));
}

// Works out the map's three straight arrows: Delegation into Description, then one each way
// between Description and Discernment (the loop). Along the row when wide, down the column on phones.
function mapLines(boxes, wide) {
  const [delegation, description, discernment] = boxes;
  if (wide) {
    const y = description.cy;
    return [
      { points: [[delegation.right + 8, y], [description.x - 8, y]], part: 1 },
      { points: [[description.right + 8, y - 7], [discernment.x - 8, y - 7]], part: 2 },
      { points: [[discernment.x - 8, y + 7], [description.right + 8, y + 7]], part: 1 }
    ];
  }
  const x = description.cx;
  return [
    { points: [[x, delegation.bottom + 6], [x, description.y - 6]], part: 1 },
    { points: [[x - 7, description.bottom + 6], [x - 7, discernment.y - 6]], part: 2 },
    { points: [[x + 7, discernment.y - 6], [x + 7, description.bottom + 6]], part: 1 }
  ];
}

// Builds tiles grouped by competency: two paper plates, each with its competency's name and its parts.
function buildGridGroups(state, tiles) {
  const wrap = makeElement("div", "grid-groups");
  const tones = tiles.map((tile) => tile.tone).filter((tone, index, all) => all.indexOf(tone) === index);
  tones.forEach((tone, g) => {
    const group = makeElement("div", "grid-group");
    group.dataset.tone = tone;
    const head = makeElement("p", "grid-group-head diagram-reveal", toneName(tone));
    setRevealOrder(head, g * 4);
    group.append(head);
    tiles.filter((tile) => tile.tone === tone).forEach((tile, i) => group.append(makeGridTile(state, tile, "grid-branch", g * 4 + i + 1)));
    wrap.append(group);
  });
  state.drawing.append(wrap);
  state.draw = drawGridGroups;
}

// Sets the two groups side by side, or one above the other on phones.
function drawGridGroups(state, width) {
  state.figure.dataset.layout = width >= 560 ? "wide" : "narrow";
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

// Places the hub's tiles for the width (a row above the center, and one below when there are
// more than three), then draws a line from each tile into the center.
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
  });
  state.hubCenter.style.setProperty("--row", String(wide ? 2 : count + 1));
  const svg = clearDiagramLayer(state, width, state.drawing.offsetHeight);
  const center = boxIn(state.hubCenter, state.drawing);
  state.parts.forEach((part) => svg.append(drawHubSpoke(part, boxIn(part.element, state.drawing), center, wide)));
}

// Draws one spoke into the hub's center, with square turns only. Wide: down (or up) from the tile,
// along a shared lane, then into the center. Phones: across to a line down the left, then into the center.
function drawHubSpoke(part, tile, center, wide) {
  let points;
  if (wide && tile.cy < center.cy) {
    const lane = center.y - 24;
    points = [[tile.cx, tile.bottom + 6], [tile.cx, lane], [center.cx, lane], [center.cx, center.y - 6]];
  } else if (wide) {
    const lane = center.bottom + 24;
    points = [[tile.cx, tile.y - 6], [tile.cx, lane], [center.cx, lane], [center.cx, center.bottom + 6]];
  } else {
    const trunk = 8;
    points = [[tile.x - 6, tile.cy], [trunk, tile.cy], [trunk, center.cy], [center.x - 6, center.cy]];
  }
  return drawArrowLine(points, part.key, part.index + 1, "grid-spoke-line");
}

// Builds plain tiles as one paper sheet with fine rules between cells. A checklist's tiles get a tick each.
function buildGridSheet(state, tiles, checks) {
  const sheet = makeElement("div", "grid-sheet");
  sheet.dataset.count = String(tiles.length);
  if (checks) sheet.dataset.checks = "true";
  tiles.forEach((tile, index) => sheet.append(makeGridTile(state, tile, "grid-cell", index, checks ? "" : diagramNumber(index + 1))));
  state.drawing.append(sheet);
  state.sheet = sheet;
  state.draw = drawGridSheet;
}

// Sets how many tiles sit in each row of the sheet (fewer when a cell would get too narrow to read),
// and marks the first row and column for the rules. A last tile left alone in its row spans the row.
function drawGridSheet(state, width) {
  const count = state.parts.length;
  const narrowest = count <= 3 ? 180 : 230;
  let columns = count === 4 ? 2 : Math.min(count, 3);
  if (width >= 880 && count === 4) columns = 4;
  while (columns > 1 && width / columns < narrowest) columns -= 1;
  if (width < 520) columns = 1;
  state.figure.dataset.layout = columns === 1 ? "narrow" : "wide";
  state.sheet.style.setProperty("--sheet-cols", String(columns));
  state.parts.forEach((part, index) => {
    part.element.toggleAttribute("data-first-col", index % columns === 0);
    part.element.toggleAttribute("data-first-row", index < columns);
    part.element.toggleAttribute("data-span", columns > 1 && index === count - 1 && count % columns === 1);
  });
}

// Builds the anatomy of a request: the lesson's own example, with the words for each part
// underlined and numbered, and the numbered labels in two tidy columns below it.
function buildGridAnatomy(state, tiles) {
  const example = state.visual.example;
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
  labels.style.setProperty("--label-rows", String(Math.max(1, Math.ceil(tiles.length / 2))));
  tiles.forEach((tile, index) => labels.append(makeGridTile(state, tile, "anatomy-label", index + 2, "")));
  request.append(makeElement("span", "anatomy-tag", "After"));
  writeAnatomyRequest(state, request, example);
  numberAnatomyLabels(state);
  wrap.append(request, labels);
  state.drawing.append(wrap);
  state.draw = drawGridAnatomy;
}

// Writes the example request, wrapping each part's words in an underlined span with its number after it.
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
    const number = linkToPart(makeElement("span", "anatomy-number", diagramNumber(state.phrases.length + 1)), part.key);
    body.append(span, number);
    part.rank = state.phrases.length;
    state.phrases.push({ part: part, span: span });
    cursor = item.at + item.phrase.text.length;
  });
  body.append(document.createTextNode(text.slice(cursor)));
  request.append(body);
}

// Numbers the labels in the order their words appear in the request, and lines them up in that
// order, so number 01 is the first words you read. (The reading order for Ember stays the lesson's order.)
function numberAnatomyLabels(state) {
  let next = state.phrases.length;
  state.parts.forEach((part) => {
    if (part.rank === undefined) { part.rank = next; next += 1; }
    part.mark.textContent = diagramNumber(part.rank + 1);
    part.element.style.order = String(part.rank);
  });
}

// Sets the labels in two columns, or one on phones.
function drawGridAnatomy(state, width) {
  state.figure.dataset.layout = width >= 560 ? "wide" : "narrow";
}

// ==========================================================================
// spectrum: each mark on its own short scale between the same two ends
// ==========================================================================

// Builds the spectrum: a key naming both ends, then one row per mark (in order along the scale),
// each with its own scale and a dot where the mark sits, so labels never crowd each other.
function buildSpectrumDiagram(state) {
  const marks = (state.visual.marks || []).slice().sort((a, b) => a.at - b.at);
  const key = makeElement("div", "spectrum-key diagram-reveal");
  setRevealOrder(key, 0);
  key.append(makeSpectrumEnd("left", state.visual.left), makeSpectrumEnd("right", state.visual.right));
  const rows = makeElement("ol", "spectrum-rows");
  marks.forEach((mark, index) => {
    const at = clampDiagram(Number(mark.at) || 0, 0, 100);
    const row = makeElement("li", "diagram-part spectrum-row");
    const text = makeElement("span", "spectrum-text");
    appendPartText(text, mark.label, mark.note);
    row.append(text, makeSpectrumScale(at));
    setRevealOrder(row, index + 1);
    addDiagramPart(state, row, mark.label, mark.note, { at: at });
    rows.append(row);
  });
  state.drawing.append(key, rows);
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

// Makes one row's scale: a thin line with a tick at each end and the middle, and a dot at the mark (0 to 100).
function makeSpectrumScale(at) {
  const scale = makeElement("span", "spectrum-scale");
  const dot = makeElement("span", "spectrum-dot diagram-mark");
  dot.style.setProperty("--at", String(at));
  scale.append(dot);
  return scale;
}

// Lays the rows out for the width: each label beside its scale, or above it on phones.
function drawSpectrumDiagram(state, width) {
  state.figure.dataset.layout = width >= 520 ? "wide" : "narrow";
}

// ==========================================================================
// stack: exploded layers, each blank plate tied to its label
// ==========================================================================

// Builds the stack: one numbered label per layer down the right; the plates are drawn to their left.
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
    const number = makeDiagramNumber(index + 1, "stack-number");
    const text = makeElement("span", "stack-text");
    appendPartText(text, layer.label, layer.note);
    item.append(number, text);
    setRevealOrder(item, index + 1);
    addDiagramPart(state, item, layer.label, layer.note, { number: number, index: index });
    list.append(item);
  });
  state.drawing.append(list);
  state.list = list;
  state.steps = state.parts.map((part) => ({ key: part.key }));
  state.draw = drawStackDiagram;
}

// Draws the exploded stack for the width: blank plates down the left, each tied by a thin line to its label.
function drawStackDiagram(state, width) {
  const count = state.parts.length;
  const wide = width >= 480;
  state.figure.dataset.layout = wide ? "wide" : "narrow";
  const framed = Boolean(state.frameLabel);
  const area = Math.round(wide ? clampDiagram(width * 0.38, 200, 270) : clampDiagram(width * 0.32, 92, 130));
  state.drawing.style.setProperty("--plate-area", area + "px");
  state.list.style.paddingTop = "0px";
  state.list.style.paddingBottom = "0px";
  if (!count) { clearDiagramLayer(state, width, 1); return; }
  let anchors = state.parts.map((part) => boxIn(part.number, state.drawing));
  const gap = count > 1 ? (anchors[count - 1].cy - anchors[0].cy) / (count - 1) : 64;
  const left = framed ? 22 : 4;
  const plateWidth = area - left - 4;
  const plateHeight = Math.min(plateWidth * 0.42, gap * 1.1, 104);
  const thickness = wide ? 6 : 4;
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

// Draws one plate as a blank, angled paper card with a thin edge. It starts gathered in the middle
// for the entrance, and lifts a few pixels when it's the current layer.
function drawStackPlate(state, index, plate) {
  const part = state.parts[index];
  const holder = fadeOnReveal(makeSvgPart("g", {}, "stack-plate"), index);
  holder.style.setProperty("--gather", roundDiagram(plate.middle - plate.cy) + "px");
  const body = linkToPart(makeSvgPart("g", {}, "stack-plate-body"), part.key);
  const top = [plate.cx, plate.cy - plate.h / 2];
  const right = [plate.cx + plate.w / 2, plate.cy];
  const bottom = [plate.cx, plate.cy + plate.h / 2];
  const left = [plate.cx - plate.w / 2, plate.cy];
  const down = (point) => [point[0], point[1] + plate.t];
  body.append(makeSvgPart("polygon", { points: polygonPoints([left, bottom, right, down(right), down(bottom), down(left)]) }, "stack-side"),
    makeSvgPart("polygon", { points: polygonPoints([top, right, bottom, left]) }, "stack-face"));
  holder.append(body);
  return holder;
}

// Draws the thin straight line from a plate's right corner to its label's number.
function drawStackConnector(state, part, x, anchor) {
  const group = fadeOnReveal(linkToPart(makeSvgPart("g", {}, "stack-connector"), part.key), state.parts.length + part.index);
  group.append(makeSvgPart("path", { d: linePath([x + 6, anchor.cy], [anchor.x - 10, anchor.cy]) }, "diagram-line"));
  return group;
}

// Draws a bracket down the left of the stack, under the frame's name (for example "Context window").
function drawStackFrame(anchors, plateHeight, thickness) {
  const top = anchors[0].cy - plateHeight / 2 - 6;
  const bottom = anchors[anchors.length - 1].cy + plateHeight / 2 + thickness + 4;
  return fadeOnReveal(makeSvgPart("path", { d: "M 12 " + roundDiagram(top) + " H 4 V " + roundDiagram(bottom) + " H 12" }, "stack-bracket"), 0);
}
