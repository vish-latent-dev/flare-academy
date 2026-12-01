// layers.js: the layer stack that shows how a chatbot answers. Five thin paper plates
// float one above another in a three-quarter view, inside a soft panel. Only the top
// plate shows a picture (your prompt); the others show their number. A label sits
// beside each plate, joined to it by one straight line. The current layer lifts a
// few pixels and its number turns orange; nothing else changes. Owner: Member C.
//
// Use: renderExplodedLayers(container, "send")
//      renderExplodedLayers(container, "fourd", { headingLevel: 2 })
//      renderExplodedLayers(container, "send", { heading: false, scrub: true })
// In scrub mode the page picks the current layer with setProgress(0 to 1) as the
// student scrolls. Pointing at, focusing or pressing a label makes that layer current.
// The picture is decorative; the ordered list of labels carries every word, so the
// component works fully by keyboard and with a screen reader.

// DRAFT: rewrite in our own words.
const LAYER_SETS = {
  send: {
    title: "What happens when you press send",
    intro: "Five layers sit between your question and the answer on your screen.",
    layers: [
      { title: "Your prompt", text: "You type a question and press send.", art: "prompt" },
      { title: "Tokens", text: "Your text is split into small pieces called tokens." },
      { title: "Patterns from training", text: "From lots of text, it learned what usually follows what." },
      { title: "Next-word prediction", text: "It picks a likely next piece, then repeats." },
      { title: "The answer you check", text: "Fluent is not the same as true. Check it." }
    ]
  },
  fourd: {
    title: "The four skills",
    intro: "Four skills for using AI well (Dakan et al., 2025).",
    layers: [
      { competency: "delegation", title: "Delegation", text: "Should AI help with this, and how?" },
      { competency: "description", title: "Description", text: "How do I tell AI what I need?" },
      { competency: "discernment", title: "Discernment", text: "Is what AI gave me any good?" },
      { competency: "diligence", title: "Diligence", text: "Am I using and sharing this responsibly?" }
    ]
  }
};

/* ---------- Small builders ---------- */

// Makes an element with an optional class and text (text always goes in as textContent).
function layerElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

// Keeps a number between 0 and 1.
function layerClamp(value) {
  return Math.min(1, Math.max(0, value));
}

// Writes a layer's number as two digits, like "01", the way the diagram labels it.
function layerNumber(index) {
  return String(index + 1).padStart(2, "0");
}

// True when the student allows animation (device setting and our Animations switch).
function layersMotionAllowed() {
  if (typeof fxMotionAllowed === "function") return fxMotionAllowed();
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

/* ---------- The one picture: the prompt on the top plate ---------- */

// The student's message as a small chip: who sent it, and the question.
function drawPromptArt() {
  const art = layerElement("div", "art-prompt");
  const chip = layerElement("p", "art-prompt-chip");
  chip.append(layerElement("span", "art-prompt-who", "You"), layerElement("span", "art-prompt-text", "Explain photosynthesis in one line"));
  art.append(chip);
  return art;
}

const LAYER_ART = { prompt: drawPromptArt };

/* ---------- Building the component ---------- */

// Reads a layer's words, using the course's own competency questions when they're loaded.
function getLayerWords(layer) {
  const competency = layer.competency && typeof COMPETENCIES !== "undefined" ? COMPETENCIES[layer.competency] : null;
  return {
    title: competency ? competency.name : layer.title,
    text: competency ? competency.question : layer.text
  };
}

// Builds one plate: a sand-coloured side for thickness, and the paper face on top,
// which shows the picture (top plate) or just the layer's number.
function buildLayerPlate(view, layer, index) {
  const plate = layerElement("div", "layer-plate");
  plate.dataset.index = String(index);
  plate.style.setProperty("--i", String(index));
  const face = layerElement("div", "plate-face");
  const draw = LAYER_ART[layer.art];
  face.append(draw ? draw() : layerElement("span", "plate-number", layerNumber(index)));
  plate.append(layerElement("div", "plate-side"), face);
  face.addEventListener("pointerenter", () => setLayerHover(view, index));
  face.addEventListener("pointerleave", () => setLayerHover(view, null));
  return plate;
}

// Builds one label: a button (so it can be reached and pressed by keyboard) with the
// number, title and one line of text, plus the straight line that joins it to its plate.
function buildLayerCard(view, layer, index) {
  const words = getLayerWords(layer);
  const item = layerElement("li", "layer-card-item");
  item.dataset.side = index % 2 === 0 ? "left" : "right";
  item.style.setProperty("--row", String(index + 1));
  const card = layerElement("button", "layer-card");
  card.type = "button";
  card.setAttribute("aria-pressed", "false");
  const head = layerElement("span", "layer-card-head");
  head.append(layerElement("span", "layer-card-number", layerNumber(index)), layerElement("span", "layer-card-title", words.title));
  card.append(head, layerElement("span", "layer-card-text", words.text));
  card.addEventListener("click", () => selectLayer(view, view.selected === index ? null : index));
  card.addEventListener("pointerenter", () => setLayerHover(view, index));
  card.addEventListener("pointerleave", () => setLayerHover(view, null));
  card.addEventListener("focus", () => { view.focused = index; updateLayerHighlight(view); });
  card.addEventListener("blur", () => { if (view.focused === index) view.focused = null; updateLayerHighlight(view); });
  const line = layerElement("span", "layer-card-line");
  line.setAttribute("aria-hidden", "true");
  item.append(card, line);
  return { item, card };
}

/* ---------- Which layer is current ---------- */

// Marks the current layer: pointed at first, then focused, then pressed, then the one
// the page's scrolling reached. Its plate lifts and its numbers turn orange (in CSS).
function updateLayerHighlight(view) {
  const picks = [view.hover, view.focused, view.selected, view.scrolled];
  const current = picks.find((pick) => pick !== null && pick !== undefined);
  view.current = current === undefined ? -1 : current;
  view.plates.forEach((plate, index) => { plate.dataset.current = String(index === view.current); });
  view.items.forEach((item, index) => { item.dataset.current = String(index === view.current); });
}

// Remembers which layer the pointer is over (or null), then updates the highlight.
function setLayerHover(view, index) {
  view.hover = index;
  updateLayerHighlight(view);
}

// Picks a layer to keep current (or null to clear it), and says so on its button.
function selectLayer(view, index) {
  view.selected = index;
  view.cards.forEach((card, cardIndex) => card.setAttribute("aria-pressed", String(cardIndex === index)));
  updateLayerHighlight(view);
}

// Turns a scroll share from 0 to 1 into the layer it has reached.
function setLayerProgress(view, value) {
  const share = layerClamp(Number(value) || 0);
  const index = Math.min(view.layers.length - 1, Math.floor(share * view.layers.length));
  if (index === view.scrolled) return;
  view.scrolled = index;
  updateLayerHighlight(view);
}

// Builds the optional heading: a title and a short introduction.
function buildLayerHeading(data, settings) {
  const head = layerElement("figcaption", "layers-head");
  const level = Math.min(4, Math.max(2, Number(settings.headingLevel) || 3));
  head.append(layerElement("h" + level, "layers-title", data.title));
  if (settings.showIntro && data.intro) head.append(layerElement("p", "layers-intro", data.intro));
  return head;
}

// Draws a layer stack into a container. set is a LAYER_SETS name or a set object.
// Options: heading (false skips the title and intro, for a section that has its own),
// headingLevel (2 to 4, default 3), showIntro (default true), scrub (true: the page
// picks the current layer with setProgress as the student scrolls).
// Returns { select(index), setProgress(value), destroy() }.
function renderExplodedLayers(container, set, options) {
  const data = typeof set === "string" ? LAYER_SETS[set] : set;
  if (!container || !data || !data.layers || !data.layers.length) return null;
  const settings = Object.assign({ heading: true, headingLevel: 3, showIntro: true, scrub: false }, options || {});

  const figure = layerElement("figure", "layers");
  if (typeof set === "string") figure.dataset.set = set;
  if (settings.heading) figure.append(buildLayerHeading(data, settings));
  else figure.setAttribute("aria-label", data.title);
  if (settings.scrub) figure.dataset.mode = "scrub";

  const panel = layerElement("div", "layers-panel");
  panel.style.setProperty("--count", String(data.layers.length));
  const stack = layerElement("div", "layers-stack");
  stack.setAttribute("aria-hidden", "true");
  const list = layerElement("ol", "layers-list");
  panel.append(stack, list);
  figure.append(panel);

  const view = {
    layers: data.layers, plates: [], cards: [], items: [],
    hover: null, focused: null, selected: null, scrolled: null, current: -1
  };
  data.layers.forEach((layer, index) => {
    const plate = buildLayerPlate(view, layer, index);
    stack.append(plate);
    view.plates.push(plate);
    const parts = buildLayerCard(view, layer, index);
    list.append(parts.item);
    view.cards.push(parts.card);
    view.items.push(parts.item);
  });

  container.replaceChildren(figure);
  updateLayerHighlight(view);

  return {
    select(index) { selectLayer(view, index === null || index === undefined ? null : index); },
    setProgress(value) { if (settings.scrub && layersMotionAllowed()) setLayerProgress(view, value); },
    destroy() { figure.remove(); }
  };
}
