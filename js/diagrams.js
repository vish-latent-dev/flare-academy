// diagrams.js: turns a lesson's "visual" data into a diagram built from page
// elements (no pictures, no innerHTML). Seven kinds: nested, flow, cycle, columns,
// grid, spectrum and stack. Each diagram is one picture for screen readers, read
// out with its alt text, and its parts appear in order when it scrolls into view.
// Owner: Member A (look) and Member B (logic).

const DIAGRAM_BUILDERS = {
  nested: buildNestedDiagram,
  flow: buildFlowDiagram,
  cycle: buildCycleDiagram,
  columns: buildColumnsDiagram,
  grid: buildGridDiagram,
  spectrum: buildSpectrumDiagram,
  stack: buildStackDiagram
};

let diagramWatcher = null;   // one IntersectionObserver shared by every diagram on the page

// Builds the figure for one visual: the drawing, then its caption. Returns null for an unknown type.
function renderVisual(visual) {
  const build = visual && DIAGRAM_BUILDERS[visual.type];
  if (!build) return null;

  const figure = makeElement("figure", "diagram diagram-" + visual.type);
  const drawing = makeElement("div", "diagram-drawing");
  drawing.setAttribute("role", "img");
  drawing.setAttribute("aria-label", visual.alt || visual.caption || "Diagram");
  build(drawing, visual);
  numberDiagramParts(drawing);

  figure.append(drawing);
  if (visual.caption) figure.append(makeElement("figcaption", "diagram-caption", visual.caption));
  watchDiagram(figure);
  return figure;
}

// Gives every part a place in line (--i), so CSS can reveal them one after another.
function numberDiagramParts(drawing) {
  drawing.querySelectorAll(".diagram-part").forEach((part, index) => part.style.setProperty("--i", String(index)));
}

// Makes one labeled part: a bold label and an optional short note under it.
function makeDiagramPart(tag, className, label, note) {
  const part = makeElement(tag, "diagram-part " + className);
  part.append(makeElement("span", "diagram-label", label));
  if (note) part.append(makeElement("span", "diagram-note", note));
  return part;
}

// Nested: boxes inside boxes, outermost first (AI holds machine learning, which holds generative AI).
function buildNestedDiagram(drawing, visual) {
  let holder = drawing;
  (visual.layers || []).forEach((layer, index) => {
    const box = makeDiagramPart("div", "nested-layer", layer.label, layer.note);
    box.dataset.depth = String(index);
    holder.append(box);
    holder = box;
  });
}

// Flow: steps in order from left to right, joined by arrows (a pipeline).
function buildFlowDiagram(drawing, visual) {
  const list = makeElement("ol", "flow-steps");
  list.dataset.count = String((visual.steps || []).length);
  (visual.steps || []).forEach((step, index) => {
    const item = makeDiagramPart("li", "flow-step", step.label, step.note);
    item.prepend(makeElement("span", "diagram-number", String(index + 1)));
    list.append(item);
  });
  drawing.append(list);
}

// Cycle: steps around a loop that ends where it began (describe, inspect, refine).
function buildCycleDiagram(drawing, visual) {
  const steps = visual.steps || [];
  const ring = makeElement("ol", "cycle-steps");
  ring.style.setProperty("--count", String(steps.length));
  steps.forEach((step, index) => {
    const item = makeDiagramPart("li", "cycle-step", step.label, step.note);
    item.style.setProperty("--slot", String(index));
    item.prepend(makeElement("span", "diagram-number", String(index + 1)));
    ring.append(item);
  });
  const center = makeElement("p", "cycle-center", visual.center || "Repeat");
  drawing.append(ring, center);
}

// Columns: two to four ideas side by side, each with a short list of points.
function buildColumnsDiagram(drawing, visual) {
  const row = makeElement("div", "columns-row");
  row.dataset.count = String((visual.columns || []).length);
  (visual.columns || []).forEach((column) => {
    const box = makeElement("div", "diagram-part columns-column");
    const points = makeElement("ul", "columns-points");
    (column.points || []).forEach((point) => points.append(makeElement("li", "", point)));
    box.append(makeElement("span", "diagram-label", column.label), points);
    row.append(box);
  });
  drawing.append(row);
}

// Grid: two to six tiles. A tile with a tone takes that competency's color (the 4Ds).
function buildGridDiagram(drawing, visual) {
  const grid = makeElement("div", "grid-tiles");
  const tiles = visual.tiles || [];
  grid.dataset.count = String(tiles.length);
  tiles.forEach((tile) => {
    const box = makeDiagramPart("div", "grid-tile", tile.label, tile.note);
    if (tile.tone) box.dataset.tone = tile.tone;
    grid.append(box);
  });
  drawing.append(grid);
}

// Spectrum: a line from one end to the other, with numbered marks placed along it
// (0 is the left end, 100 the right), and a key that names each mark.
function buildSpectrumDiagram(drawing, visual) {
  const marks = (visual.marks || []).slice().sort((a, b) => a.at - b.at);
  const track = makeElement("div", "spectrum-track");
  const key = makeElement("ol", "spectrum-key");

  marks.forEach((mark, index) => {
    const at = Math.max(0, Math.min(100, Number(mark.at) || 0));
    const dot = makeElement("span", "diagram-part spectrum-dot", String(index + 1));
    dot.style.setProperty("--at", at + "%");
    track.append(dot);
    const item = makeElement("li", "spectrum-item");
    item.append(makeElement("span", "diagram-number", String(index + 1)), makeElement("span", "diagram-label", mark.label));
    if (mark.note) item.append(makeElement("span", "diagram-note", mark.note));
    key.append(item);
  });

  const ends = makeElement("div", "spectrum-ends");
  ends.append(makeElement("span", "spectrum-end", visual.left || ""), makeElement("span", "spectrum-end", visual.right || ""));
  drawing.append(ends, track, key);
}

// Stack: layers from top to bottom, like what's inside a context window.
function buildStackDiagram(drawing, visual) {
  const list = makeElement("ol", "stack-layers");
  (visual.layers || []).forEach((layer) => list.append(makeDiagramPart("li", "stack-layer", layer.label, layer.note)));
  drawing.append(list);
}

// True when animation is allowed (the device setting and our Animations switch).
function diagramMotionAllowed() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// Shows a diagram's parts when it scrolls into view. Without animation, or in an
// old browser, the diagram is shown complete right away.
function watchDiagram(figure) {
  if (!diagramMotionAllowed() || typeof IntersectionObserver !== "function") {
    figure.dataset.shown = "true";
    return;
  }
  figure.dataset.shown = "false";
  if (!diagramWatcher) {
    diagramWatcher = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.dataset.shown = "true";
        diagramWatcher.unobserve(entry.target);
      });
    }, { threshold: 0.25 });
  }
  diagramWatcher.observe(figure);
}
