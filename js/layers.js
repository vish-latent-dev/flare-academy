// layers.js: an exploded stack of layers. Thin plates sit one on top of another;
// when the stack scrolls into view (or you press Pull apart) they lift apart, and
// a label card beside each plate says what that layer is. Hover or focus a card
// (or a plate) to lift that layer. Owner: Member C.
//
// Use: renderExplodedLayers(container, "send")
//      renderExplodedLayers(container, "fourd", { headingLevel: 2 })
//      renderExplodedLayers(container, "send", { heading: false, scrub: true })
// In scrub mode the page drives the stack with setProgress(0 to 1): the layers open
// one by one as a glowing message travels down through them, and it runs backwards
// when you scroll back up.
// The picture is decorative; the ordered list of cards carries every word, so the
// component works fully by keyboard and with a screen reader.

// DRAFT: rewrite in our own words.
const LAYER_SETS = {
  send: {
    title: "What happens when you press send",
    intro: "Five layers sit between your question and the answer on your screen.",
    layers: [
      { title: "Your prompt", text: "You type a question or a request and press send.", tone: "#C98A12", art: "prompt" },
      { title: "Tokens", text: "The text is split into small pieces called tokens.", tone: "#E3612A", art: "tokens" },
      { title: "Patterns from training", text: "The model has learned which pieces tend to follow which, from huge amounts of text.", tone: "#C93026", art: "patterns" },
      { title: "Next-word prediction", text: "It picks a likely next piece, adds it, and repeats, one piece at a time.", tone: "#8A5A00", art: "predict" },
      { title: "The answer you check", text: "The reply reads smoothly, but fluent is not the same as true. Checking it is your job.", tone: "#22563D", art: "answer" }
    ]
  },
  fourd: {
    title: "The four skills",
    intro: "Four skills for using AI well (Dakan et al., 2025).",
    layers: [
      { competency: "delegation", title: "Delegation", text: "Should AI help with this, and how?", tone: "#0E6F66", art: "delegation" },
      { competency: "description", title: "Description", text: "How do I tell AI what I need?", tone: "#8A5A00", art: "description" },
      { competency: "discernment", title: "Discernment", text: "Is what AI gave me any good?", tone: "#2D55C2", art: "discernment" },
      { competency: "diligence", title: "Diligence", text: "Am I using and sharing this responsibly?", tone: "#A8285B", art: "diligence" }
    ]
  }
};

const LAYER_TILT = "rotateX(58deg) rotateZ(-42deg)";   // the stack's three-quarter view
const LAYER_RISE = Math.sin((58 * Math.PI) / 180);        // how much of each gap shows as height on screen
const LAYER_LIFT = 26;                                     // how far a highlighted plate rises (px)
const LAYER_EASE = 0.14;                                   // how quickly the plates catch up each frame

/* ---------- Small builders ---------- */

// Makes an element with an optional class and text (text always goes in as textContent).
function layerElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

// Makes an SVG element with the given attributes.
function layerSvg(tag, attributes) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.keys(attributes || {}).forEach((name) => element.setAttribute(name, attributes[name]));
  return element;
}

// Makes an SVG drawing box of a given size.
function layerDrawing(width, height, className) {
  const svg = layerSvg("svg", { viewBox: "0 0 " + width + " " + height, class: className || "layer-art-svg", focusable: "false" });
  svg.setAttribute("aria-hidden", "true");
  return svg;
}

// Keeps a number between 0 and 1.
function layerClamp(value) {
  return Math.min(1, Math.max(0, value));
}

// Eases a 0 to 1 value so it starts and ends gently.
function layerSmooth(value) {
  return value * value * (3 - 2 * value);
}

// True when the student allows animation (device setting and our Animations switch).
function layersMotionAllowed() {
  if (typeof fxMotionAllowed === "function") return fxMotionAllowed();
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

/* ---------- The little pictures drawn on each plate ---------- */

// A chat box with a typed question and a send button.
function drawPromptArt() {
  const art = layerElement("div", "art-prompt");
  const box = layerElement("div", "art-input");
  const send = layerElement("span", "art-send");
  const arrow = layerDrawing(16, 16);
  arrow.append(layerSvg("path", { d: "M8 13V3M3.5 7.5 8 3l4.5 4.5", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" }));
  send.append(arrow);
  box.append(layerElement("span", "art-input-text", "Explain photosynthesis in one line"), send);
  art.append(layerElement("span", "art-chip", "You"), box);
  return art;
}

// The same question cut into token chips.
function drawTokensArt() {
  const art = layerElement("div", "art-tokens");
  ["Ex", "plain", "photo", "syn", "thesis", "in", "one", "line"].forEach((piece, index) => {
    art.append(layerElement("span", "art-token art-token-" + (index % 3), piece));
  });
  return art;
}

// A small web of connected dots, with one well-worn route lit up.
function drawPatternsArt() {
  const svg = layerDrawing(240, 130, "layer-art-svg art-patterns");
  const columns = [[30, 65, 100], [22, 52, 82, 112], [22, 52, 82, 112], [36, 72, 108]];
  const points = columns.map((ys, column) => ys.map((y) => ({ x: 24 + column * 64, y })));
  const lit = [1, 2, 1, 1];
  for (let column = 0; column < points.length - 1; column += 1) {
    points[column].forEach((from, a) => points[column + 1].forEach((to, b) => {
      const isLit = a === lit[column] && b === lit[column + 1];
      if (!isLit && (a + b + column) % 2) return;                  // keep the web light
      svg.append(layerSvg("line", { x1: from.x, y1: from.y, x2: to.x, y2: to.y, class: isLit ? "art-edge art-edge-lit" : "art-edge" }));
    }));
  }
  points.forEach((column, c) => column.forEach((point, index) => {
    svg.append(layerSvg("circle", { cx: point.x, cy: point.y, r: index === lit[c] ? 7 : 5, class: index === lit[c] ? "art-node art-node-lit" : "art-node" }));
  }));
  return svg;
}

// Three guesses for the next word, each with how likely it is.
function drawPredictArt() {
  const art = layerElement("div", "art-predict");
  art.append(layerElement("p", "art-predict-lead", "Plants use …"));
  [["sunlight", 64], ["light", 22], ["water", 8]].forEach(([word, percent], index) => {
    const row = layerElement("div", "art-predict-row" + (index === 0 ? " is-top" : ""));
    const bar = layerElement("span", "art-bar");
    const fill = layerElement("span", "art-bar-fill");
    fill.style.width = percent + "%";
    bar.append(fill);
    row.append(layerElement("span", "art-word", word), bar, layerElement("span", "art-percent", percent + "%"));
    art.append(row);
  });
  return art;
}

// A few lines of answer and a "Check it" badge with a magnifying glass.
function drawAnswerArt() {
  const art = layerElement("div", "art-answer");
  const lines = layerElement("div", "art-lines");
  [92, 78, 54].forEach((width) => {
    const line = layerElement("span", "art-line");
    line.style.width = width + "%";
    lines.append(line);
  });
  const badge = layerElement("span", "art-badge");
  const glass = layerDrawing(16, 16);
  glass.append(
    layerSvg("circle", { cx: "7", cy: "7", r: "4.5", fill: "none", stroke: "currentColor", "stroke-width": "2" }),
    layerSvg("path", { d: "M10.5 10.5 14 14", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round" })
  );
  badge.append(glass, document.createTextNode("Check it"));
  art.append(lines, badge);
  return art;
}

// Two boxes, you and AI, with the hand-off arrow between them.
function drawDelegationArt() {
  const svg = layerDrawing(240, 120, "layer-art-svg art-skill");
  svg.append(
    layerSvg("rect", { x: "14", y: "34", width: "76", height: "52", rx: "14", class: "art-box" }),
    layerSvg("rect", { x: "150", y: "34", width: "76", height: "52", rx: "14", class: "art-box art-box-tone" }),
    layerSvg("path", { d: "M100 60h40m-10-10 10 10-10 10", class: "art-stroke" })
  );
  const you = layerSvg("text", { x: "52", y: "66", class: "art-label" });
  you.textContent = "You";
  const ai = layerSvg("text", { x: "188", y: "66", class: "art-label art-label-light" });
  ai.textContent = "AI";
  svg.append(you, ai);
  return svg;
}

// Lines of a written request with a typing cursor at the end.
function drawDescriptionArt() {
  const art = layerElement("div", "art-answer art-describe");
  const lines = layerElement("div", "art-lines");
  [84, 96, 62].forEach((width, index) => {
    const line = layerElement("span", "art-line" + (index === 2 ? " art-line-typing" : ""));
    line.style.width = width + "%";
    lines.append(line);
  });
  art.append(lines);
  return art;
}

// A magnifying glass over a line that's marked as doubtful.
function drawDiscernmentArt() {
  const svg = layerDrawing(240, 120, "layer-art-svg art-skill");
  svg.append(
    layerSvg("rect", { x: "18", y: "26", width: "150", height: "10", rx: "5", class: "art-fill-soft" }),
    layerSvg("rect", { x: "18", y: "50", width: "120", height: "10", rx: "5", class: "art-fill-tone" }),
    layerSvg("rect", { x: "18", y: "74", width: "136", height: "10", rx: "5", class: "art-fill-soft" }),
    layerSvg("circle", { cx: "170", cy: "58", r: "28", class: "art-lens" }),
    layerSvg("path", { d: "M190 78 216 104", class: "art-stroke art-stroke-thick" })
  );
  return svg;
}

// A shield with a tick in it.
function drawDiligenceArt() {
  const svg = layerDrawing(240, 120, "layer-art-svg art-skill");
  svg.append(
    layerSvg("path", { d: "M120 14 156 28v28c0 24-16 40-36 50-20-10-36-26-36-50V28Z", class: "art-shield" }),
    layerSvg("path", { d: "m104 60 11 11 22-24", class: "art-stroke art-stroke-light" })
  );
  return svg;
}

const LAYER_ART = {
  prompt: drawPromptArt,
  tokens: drawTokensArt,
  patterns: drawPatternsArt,
  predict: drawPredictArt,
  answer: drawAnswerArt,
  delegation: drawDelegationArt,
  description: drawDescriptionArt,
  discernment: drawDiscernmentArt,
  diligence: drawDiligenceArt
};

/* ---------- Building the component ---------- */

// Reads a layer's words, using the course's own competency questions when they're loaded.
function getLayerWords(layer) {
  const competency = layer.competency && typeof COMPETENCIES !== "undefined" ? COMPETENCIES[layer.competency] : null;
  return {
    title: competency ? competency.name : layer.title,
    text: competency ? competency.question : layer.text
  };
}

// Builds one plate: a coloured edge for thickness, the face with its picture, and four corner pins for the leader lines.
function buildLayerPlate(view, layer, index) {
  const plate = layerElement("div", "layer-plate");
  plate.style.setProperty("--tone", layer.tone);
  plate.dataset.index = String(index);
  const face = layerElement("div", "plate-face");
  const draw = LAYER_ART[layer.art];
  if (draw) face.append(draw());
  face.append(layerElement("span", "plate-number", String(index + 1)));
  plate.append(layerElement("div", "plate-edge"), face);
  ["top-left", "top-right", "bottom-right", "bottom-left"].forEach((corner) => {
    const pin = layerElement("span", "plate-pin");
    pin.dataset.corner = corner;
    plate.append(pin);
  });
  plate.addEventListener("pointerenter", () => setLayerHover(view, index));
  plate.addEventListener("pointerleave", () => setLayerHover(view, null));
  return plate;
}

// Builds one label card: a button so it can be reached and pressed by keyboard.
function buildLayerCard(view, layer, index) {
  const words = getLayerWords(layer);
  const item = layerElement("li", "layer-card-item");
  item.dataset.side = index % 2 === 0 ? "left" : "right";
  item.style.setProperty("--row", String(index + 1));
  const card = layerElement("button", "layer-card");
  card.type = "button";
  card.setAttribute("aria-pressed", "false");
  card.style.setProperty("--tone", layer.tone);
  card.append(
    layerElement("span", "layer-card-number", String(index + 1)),
    layerElement("span", "layer-card-title", words.title),
    layerElement("span", "layer-card-text", words.text)
  );
  card.addEventListener("click", () => selectLayer(view, view.selected === index ? null : index));
  card.addEventListener("pointerenter", () => setLayerHover(view, index));
  card.addEventListener("pointerleave", () => setLayerHover(view, null));
  card.addEventListener("focus", () => { view.focused = index; updateLayerHighlight(view); });
  card.addEventListener("blur", () => { if (view.focused === index) view.focused = null; updateLayerHighlight(view); });
  item.append(card);
  return { item, card };
}

// Reads the plate size and gaps for the current screen width.
function getLayerSizes(view) {
  const narrow = view.narrowQuery.matches;
  if (narrow) return { plateWidth: 210, plateHeight: 134, gapMin: 8, gapMax: 44 };
  if (view.scrub && window.innerHeight < 860) return { plateWidth: 260, plateHeight: 164, gapMin: 9, gapMax: 56 };
  return { plateWidth: 300, plateHeight: 190, gapMin: 10, gapMax: 70 };
}

// Sizes the scene so the stack fits even when it's fully pulled apart.
function sizeLayerScene(view) {
  const sizes = getLayerSizes(view);
  view.sizes = sizes;
  const angle = (42 * Math.PI) / 180;
  const flatHeight = (sizes.plateWidth * Math.sin(angle) + sizes.plateHeight * Math.cos(angle)) * Math.cos((58 * Math.PI) / 180);
  const height = flatHeight + (view.layers.length - 1) * sizes.gapMax * LAYER_RISE + (view.narrowQuery.matches ? 70 : 110);
  view.figure.style.setProperty("--plate-w", sizes.plateWidth + "px");
  view.figure.style.setProperty("--plate-h", sizes.plateHeight + "px");
  view.figure.style.setProperty("--scene-h", Math.round(height) + "px");
}

// Places every plate for the current spread and lift.
function applyLayerPositions(view) {
  const gap = view.sizes.gapMin + view.explode * (view.sizes.gapMax - view.sizes.gapMin);
  const middle = (view.plates.length - 1) / 2;
  view.plates.forEach((plate, index) => {
    const z = (middle - index) * gap + view.lifts[index] * LAYER_LIFT;
    plate.style.transform = "translateZ(" + z.toFixed(2) + "px)";
  });
  view.figure.style.setProperty("--explode", view.explode.toFixed(3));
}

// Finds the plate corner a card's leader line should reach: the leftmost for cards on the left, the rightmost on the right.
function findPlateCorner(plate, side) {
  let best = null;
  plate.querySelectorAll(".plate-pin").forEach((pin) => {
    const box = pin.getBoundingClientRect();
    const point = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    if (!best || (side === "left" ? point.x < best.x : point.x > best.x)) best = point;
  });
  return best;
}

// Draws the hairline leaders from each card to its plate's corner.
function drawLayerLeaders(view) {
  const svg = view.leaders;
  if (view.narrowQuery.matches) { svg.replaceChildren(); return; }
  const frame = view.body.getBoundingClientRect();
  svg.setAttribute("viewBox", "0 0 " + Math.round(frame.width) + " " + Math.round(frame.height));
  const shapes = [];
  view.cards.forEach((card, index) => {
    const side = view.items[index].dataset.side;
    const corner = findPlateCorner(view.plates[index], side);
    if (!corner) return;
    const box = card.getBoundingClientRect();
    const startX = (side === "left" ? box.right : box.left) - frame.left;
    const startY = box.top + box.height / 2 - frame.top;
    const endX = corner.x - frame.left;
    const endY = corner.y - frame.top;
    const elbowX = startX + (side === "left" ? 18 : -18);
    const state = view.plates[index].dataset.state || "";
    const group = layerSvg("g", { class: "layer-leader", "data-state": state });
    group.style.setProperty("--tone", view.layers[index].tone);
    group.append(
      layerSvg("path", { d: "M" + startX.toFixed(1) + " " + startY.toFixed(1) + "H" + elbowX.toFixed(1) + "L" + endX.toFixed(1) + " " + endY.toFixed(1), class: "layer-leader-line" }),
      layerSvg("circle", { cx: endX.toFixed(1), cy: endY.toFixed(1), r: "3.5", class: "layer-leader-dot" })
    );
    shapes.push(group);
  });
  svg.replaceChildren(...shapes);
}

/* ---------- Scrub mode: a message travels down and opens each layer ---------- */

// Builds the glowing message and the small Ember riding beside it.
function buildLayerMessage() {
  const message = layerElement("div", "layers-message");
  message.append(layerElement("span", "layers-orb"));
  if (typeof makeEmberImage === "function") {
    const rider = layerElement("span", "layers-rider");
    rider.append(makeEmberImage("layers-rider-art", 46));
    message.append(rider);
  }
  return message;
}

// Works out where every plate sits for a progress from 0 to 1: the gap under each
// layer opens as the message reaches it. Returns the heights and the message's place.
function planScrubStack(view, progress) {
  const count = view.plates.length;
  const travel = layerClamp((progress - 0.08) / 0.84) * (count - 1);   // which layer the message is at (can be between two)
  const heights = [0];
  for (let index = 0; index < count - 1; index += 1) {
    const open = layerSmooth(layerClamp(travel - index + 0.4));
    heights.push(heights[index] - (view.sizes.gapMin + open * (view.sizes.gapMax - view.sizes.gapMin)));
  }
  const middle = (heights[0] + heights[count - 1]) / 2;
  const centred = heights.map((height) => height - middle);
  const below = Math.min(count - 1, Math.floor(travel));
  const between = travel - below;
  const next = Math.min(count - 1, below + 1);
  let messageZ = centred[below] + (centred[next] - centred[below]) * between + 16;
  if (progress < 0.08) messageZ = centred[0] + 16 + (1 - progress / 0.08) * 90;   // falling in from above
  return { heights: centred, travel, messageZ, lit: progress < 0.05 ? -1 : Math.round(travel) };
}

// Places the plates and the message for the current scrub progress, and lights the layer it's passing.
function applyScrubPositions(view) {
  const plan = planScrubStack(view, view.progress);
  view.plates.forEach((plate, index) => {
    const z = plan.heights[index] + view.lifts[index] * LAYER_LIFT;
    plate.style.transform = "translateZ(" + z.toFixed(2) + "px)";
  });
  // The message travels just in front of the plates' near edge, so no plate ever hides it.
  const across = view.sizes.plateWidth * 0.16;
  const front = view.sizes.plateHeight / 2 + (view.narrowQuery.matches ? 22 : 34);
  view.message.style.transform = "translate3d(" + across.toFixed(1) + "px, " + front.toFixed(1) + "px, " + plan.messageZ.toFixed(2) + "px) rotateZ(42deg) rotateX(-58deg)";
  view.message.style.opacity = String(layerClamp(view.progress / 0.05) * (1 - layerClamp((view.progress - 0.97) / 0.03) * 0.4));
  if (plan.lit !== view.lit) {
    view.lit = plan.lit;
    updateLayerHighlight(view);
  }
  view.figure.style.setProperty("--explode", layerClamp(view.progress * 1.2).toFixed(3));
}

// Eases the scrub progress toward where the page asked for, one frame at a time.
function stepScrub(view) {
  view.frame = 0;
  const motion = layersMotionAllowed();
  const goal = motion ? view.scrubTarget : 1;
  view.progress += (goal - view.progress) * (motion ? 0.16 : 1);
  if (Math.abs(goal - view.progress) < 0.0008) view.progress = goal;
  let moving = view.progress !== goal;
  view.lifts = view.lifts.map((lift, index) => {
    const target = index === view.active ? 1 : 0;
    const next = lift + (target - lift) * (motion ? 0.2 : 1);
    if (Math.abs(target - next) < 0.002) return target;
    moving = true;
    return next;
  });
  applyScrubPositions(view);
  drawLayerLeaders(view);
  if (moving) view.frame = requestAnimationFrame(() => stepScrub(view));
}

/* ---------- Motion: the stack follows scrolling, presses and hovers ---------- */

// Works out how far apart the stack should be from where it sits on screen.
function readScrollSpread(view) {
  const box = view.scene.getBoundingClientRect();
  const screen = window.innerHeight || 1;
  return layerSmooth(layerClamp((screen * 0.92 - box.top) / (screen * 0.5)));
}

// Moves the plates one step closer to where they should be, and keeps going until they arrive.
function stepLayers(view) {
  view.frame = 0;
  const motion = layersMotionAllowed();
  const target = view.manual !== null ? view.manual : motion ? view.scrollSpread : 1;
  const ease = motion ? LAYER_EASE : 1;
  let moving = false;

  view.explode += (target - view.explode) * ease;
  if (Math.abs(target - view.explode) < 0.001) view.explode = target;
  else moving = true;

  view.lifts = view.lifts.map((lift, index) => {
    const goal = index === view.active ? 1 : 0;
    const next = lift + (goal - lift) * (motion ? 0.2 : 1);
    if (Math.abs(goal - next) < 0.002) return goal;
    moving = true;
    return next;
  });

  applyLayerPositions(view);
  drawLayerLeaders(view);
  updateLayerToggle(view, target);
  if (moving) view.frame = requestAnimationFrame(() => stepLayers(view));
}

// Asks for the next animation frame, once.
function wakeLayers(view) {
  if (view.frame) return;
  view.frame = requestAnimationFrame(() => (view.scrub ? stepScrub(view) : stepLayers(view)));
}

// Names the toggle for what it will do next: Pull apart or Stack.
function updateLayerToggle(view, target) {
  const apart = target >= 0.5;
  const label = apart ? "Stack" : "Pull apart";
  if (view.toggle.textContent !== label) view.toggle.textContent = label;
  view.figure.dataset.spread = apart ? "apart" : "stacked";
}

// Shows which layer is highlighted: that plate lifts and its card lights; the rest dim.
// In scrub mode, with nothing pointed at, the layer the message is passing is lit instead.
function updateLayerHighlight(view) {
  const active = view.hover !== null ? view.hover : view.focused !== null ? view.focused : view.selected;
  view.active = active === null || active === undefined ? -1 : active;
  view.figure.dataset.highlight = view.active >= 0 ? "on" : "off";
  const lit = view.active < 0 && view.scrub ? view.lit : -1;
  const stateFor = (index) => {
    if (view.active >= 0) return index === view.active ? "active" : "dim";
    if (lit >= 0) return index === lit ? "lit" : index < lit ? "passed" : "";
    return "";
  };
  view.plates.forEach((plate, index) => { plate.dataset.state = stateFor(index); });
  view.items.forEach((item, index) => { item.dataset.state = stateFor(index); });
  wakeLayers(view);
}

// Remembers which layer the pointer is over (or null), then updates the highlight.
function setLayerHover(view, index) {
  view.hover = index;
  updateLayerHighlight(view);
}

// Picks a layer to keep highlighted (or null to clear it).
function selectLayer(view, index) {
  view.selected = index;
  view.cards.forEach((card, cardIndex) => card.setAttribute("aria-pressed", String(cardIndex === index)));
  updateLayerHighlight(view);
}

// Starts following the page's scrolling while the stack is on screen.
function watchLayerScroll(view) {
  const onScroll = () => {
    view.scrollSpread = readScrollSpread(view);
    wakeLayers(view);
  };
  const onResize = () => {
    sizeLayerScene(view);
    onScroll();
  };
  view.onScroll = onScroll;
  view.onResize = onResize;
  if ("IntersectionObserver" in window) {
    view.watcher = new IntersectionObserver((entries) => {
      const visible = entries.some((entry) => entry.isIntersecting);
      if (visible && !view.listening) { window.addEventListener("scroll", onScroll, { passive: true }); view.listening = true; onScroll(); }
      if (!visible && view.listening) { window.removeEventListener("scroll", onScroll); view.listening = false; }
    });
    view.watcher.observe(view.figure);
  } else {
    window.addEventListener("scroll", onScroll, { passive: true });
    view.listening = true;
  }
  window.addEventListener("resize", onResize);
  if (view.narrowQuery.addEventListener) view.narrowQuery.addEventListener("change", onResize);
  onScroll();
}

// Draws an exploded-layers picture into a container. set is a LAYER_SETS name or a set object.
// Options: heading (false skips the title and intro, for a section that has its own),
// headingLevel (2 to 4, default 3), showIntro (default true), scrub (true: the page
// drives the stack with setProgress and a message travels down; no toggle button).
// Returns { pullApart(), stack(), select(index), setProgress(value), destroy() }.
function renderExplodedLayers(container, set, options) {
  const data = typeof set === "string" ? LAYER_SETS[set] : set;
  if (!container || !data || !data.layers || !data.layers.length) return null;
  const settings = Object.assign({ heading: true, headingLevel: 3, showIntro: true, scrub: false }, options || {});

  const figure = layerElement("figure", "layers");
  if (typeof set === "string") figure.dataset.set = set;
  const head = layerElement(settings.heading ? "figcaption" : "div", "layers-head");
  if (settings.heading) {
    const headWords = layerElement("div", "layers-head-words");
    const level = Math.min(4, Math.max(2, Number(settings.headingLevel) || 3));
    headWords.append(layerElement("h" + level, "layers-title", data.title));
    if (settings.showIntro && data.intro) headWords.append(layerElement("p", "layers-intro", data.intro));
    head.append(headWords);
  } else {
    figure.setAttribute("aria-label", data.title);
    head.dataset.toggleOnly = "true";
  }
  const toggle = layerElement("button", "layers-toggle", "Pull apart");
  toggle.type = "button";
  if (!settings.scrub) head.append(toggle);

  const body = layerElement("div", "layers-body");
  const scene = layerElement("div", "layers-scene");
  scene.setAttribute("aria-hidden", "true");
  const stack = layerElement("div", "layers-stack");
  stack.style.transform = LAYER_TILT;
  scene.append(stack);
  const leaders = layerSvg("svg", { class: "layers-leaders", focusable: "false" });
  leaders.setAttribute("aria-hidden", "true");
  const list = layerElement("ol", "layers-list");
  list.style.setProperty("--rows", String(data.layers.length));
  body.append(scene, leaders, list);
  if (settings.heading || !settings.scrub) figure.append(head);
  figure.append(body);
  if (settings.scrub) figure.dataset.mode = "scrub";

  const view = {
    figure, body, scene, stack, leaders, toggle, layers: data.layers,
    plates: [], cards: [], items: [], lifts: data.layers.map(() => 0),
    explode: layersMotionAllowed() ? 0 : 1, scrollSpread: 0, manual: null,
    hover: null, focused: null, selected: null, active: -1, frame: 0,
    narrowQuery: window.matchMedia("(max-width: 719px)"),
    scrub: settings.scrub, progress: 0, scrubTarget: 0, lit: -1, message: null
  };

  stack.append(layerElement("div", "layers-shadow"));
  data.layers.forEach((layer, index) => {
    const plate = buildLayerPlate(view, layer, index);
    stack.append(plate);
    view.plates.push(plate);
    const parts = buildLayerCard(view, layer, index);
    list.append(parts.item);
    view.cards.push(parts.card);
    view.items.push(parts.item);
  });

  toggle.addEventListener("click", () => {
    const current = view.manual !== null ? view.manual : layersMotionAllowed() ? view.scrollSpread : 1;
    view.manual = current >= 0.5 ? 0 : 1;
    wakeLayers(view);
  });

  container.replaceChildren(figure);
  sizeLayerScene(view);
  if (view.scrub) {
    view.message = buildLayerMessage();
    stack.append(view.message);
    if (!layersMotionAllowed()) { view.progress = 1; view.scrubTarget = 1; }
    view.onResize = () => { sizeLayerScene(view); wakeLayers(view); };
    window.addEventListener("resize", view.onResize);
    if (view.narrowQuery.addEventListener) view.narrowQuery.addEventListener("change", view.onResize);
    applyScrubPositions(view);
  } else {
    applyLayerPositions(view);
    watchLayerScroll(view);
  }
  wakeLayers(view);

  return {
    pullApart() { view.manual = 1; wakeLayers(view); },
    stack() { view.manual = 0; wakeLayers(view); },
    select(index) { selectLayer(view, index === null || index === undefined ? null : index); },
    setProgress(value) {
      view.scrubTarget = layerClamp(Number(value) || 0);
      wakeLayers(view);
    },
    destroy() {
      if (view.watcher) view.watcher.disconnect();
      if (view.onScroll) window.removeEventListener("scroll", view.onScroll);
      window.removeEventListener("resize", view.onResize);
      if (view.narrowQuery.removeEventListener) view.narrowQuery.removeEventListener("change", view.onResize);
      cancelAnimationFrame(view.frame);
      figure.remove();
    }
  };
}
