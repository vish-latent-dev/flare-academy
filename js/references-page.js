// references-page.js: draws the References page (references.html): a few facts at the top,
// every cited source as a clean row (grouped by module, with search and module filters),
// and how the quiz questions were made. Reads sources.js, the content files and their
// quiz questions. Owner: Member C.

const QUESTION_ORIGINS = [
  { id: "original-source-aligned", label: "Written by our team and backed by a source we opened" },
  { id: "adapted", label: "Adapted from a licensed source" },
  { id: "imported", label: "Imported from a licensed source" }
];

let refsFilter = "all";   // "all", "shared" or a module number as text
let refsQuery = "";       // what the student typed in the search box

// Finds the modules whose lessons or quiz questions cite each source.
function findCitingModules() {
  const citing = {};
  const add = (sourceId, moduleNumber) => {
    citing[sourceId] = citing[sourceId] || new Set();
    citing[sourceId].add(moduleNumber);
  };
  MODULES.forEach((module) => {
    module.lessons.forEach((lesson) => (lesson.sources || []).forEach((id) => add(id, module.number)));
  });
  QUESTIONS.forEach((question) => {
    const module = MODULES.find((item) => item.id === question.module);
    if (module && question.source) add(question.source.id, module.number);
  });
  return citing;
}

// Lists the sources the site really cites, each with the module numbers that cite it.
function getCitedSources() {
  const citing = findCitingModules();
  return SOURCES
    .filter((source) => citing[source.id])
    .map((source) => ({ source, modules: Array.from(citing[source.id]).sort((a, b) => a - b) }))
    .sort((a, b) => a.source.lead.localeCompare(b.source.lead));
}

// Gets a source's website name, like "anthropic.com", for the Open link.
function getSourceSite(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch (error) {
    return "";
  }
}

// Writes the full APA citation as plain text, for the Copy button.
function getCitationText(source) {
  return source.lead + " " + source.title + source.tail + (source.url ? " " + source.url : "");
}

/* ---------- The facts at the top ---------- */

// Fills the short facts row: how many sources, how many quiz questions, and no live AI.
function renderFacts(cited) {
  const list = document.getElementById("refs-facts");
  if (!list) return;
  const facts = [
    [String(cited.length), "sources cited"],
    [String(QUESTIONS.length), "quiz questions, each with a source"],
    ["0", "live AI on this site"]
  ];
  list.replaceChildren(...facts.map(([number, words]) => {
    const item = makeElement("li", "refs-fact");
    item.append(makeElement("span", "refs-fact-number", number), makeElement("span", "refs-fact-words", words));
    return item;
  }));
}

// Says once, at the top of the list, how many sources a teammate still has to check.
function renderStatus(cited) {
  const status = document.getElementById("refs-status");
  if (!status) return;
  const waiting = cited.filter((entry) => !entry.source.checked).length;
  status.hidden = waiting === 0;
  status.textContent = waiting === cited.length
    ? "Every source below is still being checked by a teammate against the lessons that cite it."
    : waiting + " of " + cited.length + " sources are still being checked by a teammate. Checked ones show a tick.";
}

/* ---------- One source ---------- */

// Builds one source row: the module colours that cite it, its title, authors, the APA
// citation in small type, and Open and Copy citation buttons.
function buildSourceRow(entry) {
  const source = entry.source;
  const row = makeElement("li", "source-row");
  row.dataset.search = (source.lead + " " + source.title + " " + source.tail + " " + source.url).toLowerCase();
  row.dataset.modules = entry.modules.join(" ");

  const dots = makeElement("span", "source-dots");
  dots.setAttribute("aria-hidden", "true");
  entry.modules.forEach((number) => {
    const dot = makeElement("span", "source-dot");
    dot.style.setProperty("--dot-color", "var(--module-" + number + ")");
    dots.append(dot);
  });

  const words = makeElement("div", "source-words");
  const title = makeElement("p", "source-title", source.title);
  if (source.checked) title.append(makeElement("span", "source-checked", " Checked"));
  const apa = makeElement("p", "source-apa");
  apa.append(buildCitation(source));
  words.append(title, makeElement("p", "source-by", source.lead.replace(/\.$/, "")), apa,
    makeElement("p", "visually-hidden", "Cited in module " + entry.modules.join(", ") + "."));

  row.append(dots, words, buildSourceActions(source));
  return row;
}

// Builds a source's two buttons: Open (to the website) and Copy citation.
function buildSourceActions(source) {
  const actions = makeElement("div", "source-actions");
  if (/^https?:\/\//.test(source.url)) {
    const open = makeElement("a", "source-open", "Open");
    open.href = source.url;
    open.rel = "noopener";
    open.target = "_blank";
    open.append(makeElement("span", "source-site", getSourceSite(source.url)), makeElement("span", "visually-hidden", " (opens in a new tab)"));
    actions.append(open);
  }
  const copy = makeElement("button", "source-copy", "Copy citation");
  copy.type = "button";
  copy.addEventListener("click", () => copyCitation(source, copy));
  actions.append(copy);
  return actions;
}

// Copies the APA citation and says so on the button for a moment.
function copyCitation(source, button) {
  const done = () => {
    button.textContent = "Copied";
    button.dataset.copied = "true";
    setTimeout(() => { button.textContent = "Copy citation"; delete button.dataset.copied; }, 1600);
  };
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(getCitationText(source)).then(done, () => { button.textContent = "Select and copy the text instead"; });
  } else {
    button.textContent = "Select and copy the text instead";
  }
}

/* ---------- Groups, filters and search ---------- */

// Builds one group: a heading in the module's colour and its source rows.
function buildSourceGroup(key, heading, color, entries) {
  const group = makeElement("section", "source-group");
  group.dataset.group = key;
  group.style.setProperty("--group-color", color);
  const head = makeElement("h3", "source-group-title", heading);
  head.append(makeElement("span", "source-group-count", String(entries.length)));
  const list = makeElement("ul", "source-rows");
  list.append(...entries.map(buildSourceRow));
  group.append(head, list);
  return group;
}

// Draws every group: sources used in more than one module first, then each module's own.
function renderSourceGroups(cited) {
  const container = document.getElementById("source-groups");
  if (!container) return;
  const groups = [];
  const shared = cited.filter((entry) => entry.modules.length >= 2);
  if (shared.length) groups.push(buildSourceGroup("shared", "Used in more than one module", "var(--ink)", shared));
  MODULES.forEach((module) => {
    const own = cited.filter((entry) => entry.modules.length < 2 && entry.modules[0] === module.number);
    if (own.length) groups.push(buildSourceGroup(String(module.number), "Module " + module.number + ": " + module.title, "var(--module-" + module.number + ")", own));
  });
  container.replaceChildren(...groups);
}

// Builds the filter buttons: All, Shared, then one per module that has its own sources.
function renderFilters() {
  const box = document.getElementById("refs-filters");
  const container = document.getElementById("source-groups");
  if (!box || !container) return;
  const choices = [["all", "All"]];
  container.querySelectorAll(".source-group").forEach((group) => {
    const key = group.dataset.group;
    choices.push([key, key === "shared" ? "Shared" : "Module " + key]);
  });
  box.replaceChildren(...choices.map(([key, label]) => {
    const button = makeElement("button", "refs-filter", label);
    button.type = "button";
    button.dataset.filter = key;
    if (key !== "all" && key !== "shared") button.style.setProperty("--dot-color", "var(--module-" + key + ")");
    button.setAttribute("aria-pressed", String(key === refsFilter));
    button.addEventListener("click", () => {
      refsFilter = key;
      box.querySelectorAll(".refs-filter").forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
      applySourceView();
    });
    return button;
  }));
}

// Shows only the groups and rows that match the chosen filter and the search words.
function applySourceView() {
  let shown = 0;
  document.querySelectorAll(".source-group").forEach((group) => {
    const groupMatches = refsFilter === "all" || group.dataset.group === refsFilter;
    let rowsShown = 0;
    group.querySelectorAll(".source-row").forEach((row) => {
      const visible = groupMatches && (!refsQuery || row.dataset.search.includes(refsQuery));
      row.hidden = !visible;
      if (visible) rowsShown += 1;
    });
    group.hidden = rowsShown === 0;
    shown += rowsShown;
  });
  const empty = document.getElementById("refs-empty");
  if (empty) empty.hidden = shown > 0;
  const announcer = document.getElementById("refs-announcer");
  if (announcer) announcer.textContent = shown === 1 ? "1 source shown" : shown + " sources shown";
}

// Filters the rows as the student types in the search box.
function setupSearch() {
  const input = document.getElementById("refs-search");
  if (!input) return;
  input.addEventListener("input", () => {
    refsQuery = input.value.trim().toLowerCase();
    applySourceView();
  });
}

/* ---------- How the quiz questions were made ---------- */

// Draws how the quiz questions were made as one bar split by origin, plus how many are reviewed.
function renderQuestionOrigins() {
  const box = document.getElementById("question-totals");
  if (!box) return;
  const total = QUESTIONS.length;
  const bar = makeElement("div", "origin-bar");
  bar.setAttribute("aria-hidden", "true");
  const legend = makeElement("ul", "origin-legend");
  QUESTION_ORIGINS.forEach((origin, index) => {
    const count = QUESTIONS.filter((question) => question.origin === origin.id).length;
    const part = makeElement("span", "origin-part origin-part-" + (index + 1));
    part.style.flexGrow = String(count);
    if (count) bar.append(part);
    const item = makeElement("li", "origin-item origin-item-" + (index + 1));
    item.append(makeElement("span", "origin-count", String(count)), makeElement("span", "origin-label", origin.label));
    legend.append(item);
  });
  const reviewed = QUESTIONS.filter((question) => question.review === "reviewed-2").length;
  const review = makeElement("div", "origin-review");
  review.append(makeElement("p", "origin-review-words", "Reviewed by two teammates so far: " + reviewed + " of " + total),
    makeMeter("origin-review-bar", "Questions reviewed by two teammates", reviewed, total));
  box.replaceChildren(bar, legend, review);
}

/* ---------- The page ---------- */

// Fills the References page from sources.js and the quiz questions.
function startReferences() {
  if (typeof SOURCES === "undefined" || typeof QUESTIONS === "undefined") return;
  const cited = getCitedSources();
  renderFacts(cited);
  renderStatus(cited);
  renderSourceGroups(cited);
  renderFilters();
  setupSearch();
  applySourceView();
  renderQuestionOrigins();
}

startReferences();
