// references-page.js: draws the References page (references.html): a few facts at the top,
// every cited source as a clean row (grouped by module, with search and module filters),
// and how the quiz questions were made. Reads sources.js, the content files and their
// quiz questions. Owner: Member C.

const QUESTION_ORIGINS = [
  { id: "original-source-aligned", label: "Drafted with Claude Code (AI) for our team from a cited source, not copied from a question bank" },
  { id: "adapted", label: "Adapted from a licensed source" },
  { id: "imported", label: "Imported from a licensed source" }
];

let refsFilter = "all";   // "all", "shared" or a module number as text
let refsQuery = "";       // what the student typed in the search box
let refsLesson = null;    // { label, ids } when a lesson's "Sources for this lesson" link opened the page
let refsUses = {};        // where each source is used: { "src-id": { lessons: ["1.1"], questions: 3 } }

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

// Lists the sources the Toolkit's tools are based on, like { "src-apa-genai": ["Cite AI"] }.
function findToolkitSources() {
  const used = {};
  if (typeof TOOLKIT_TOOLS === "undefined") return used;
  Object.values(TOOLKIT_TOOLS).forEach((tool) => {
    [tool.source].concat(tool.sources || []).filter(Boolean).forEach((id) => {
      used[id] = used[id] || [];
      if (!used[id].includes(tool.title)) used[id].push(tool.title);
    });
  });
  return used;
}

// Finds where each source is used: the lessons that list it, how many quiz questions rest on it,
// and the Toolkit tools based on it.
function findSourceUses() {
  const uses = {};
  const useOf = (id) => (uses[id] = uses[id] || { lessons: [], questions: 0 });
  MODULES.forEach((module) => {
    module.lessons.forEach((lesson, index) => (lesson.sources || []).forEach((id) => {
      const number = module.number + "." + (index + 1);
      if (!useOf(id).lessons.includes(number)) useOf(id).lessons.push(number);
    }));
  });
  QUESTIONS.forEach((question) => { if (question.source) useOf(question.source.id).questions += 1; });
  Object.entries(findToolkitSources()).forEach(([id, tools]) => { useOf(id).tools = tools; });
  return uses;
}

// Joins words the way people write them: "1.1", "1.1 and 1.3", "1.1, 1.2 and 1.3".
function joinWords(items) {
  if (items.length < 2) return items.join("");
  return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
}

// Says where a source is used, like "Used in lessons 1.1 and 1.3, and 4 quiz questions."
// With all three kinds: "Used in lessons 5.1 and 6.2, 2 quiz questions and the Toolkit's Cite AI tool."
function describeSourceUse(use) {
  if (!use) return "";
  const parts = [];
  if (use.lessons.length) parts.push((use.lessons.length === 1 ? "lesson " : "lessons ") + joinWords(use.lessons));
  if (use.questions) parts.push(use.questions + (use.questions === 1 ? " quiz question" : " quiz questions"));
  if (use.tools && use.tools.length) parts.push("the Toolkit’s " + joinWords(use.tools) + (use.tools.length === 1 ? " tool" : " tools"));
  if (!parts.length) return "";
  return "Used in " + (parts.length < 3 ? parts.join(", and ") : joinWords(parts)) + ".";
}

// Lists the sources the site really cites, each with the module numbers that cite it.
function getCitedSources() {
  const citing = findCitingModules();
  const toolkit = findToolkitSources();
  return SOURCES
    .filter((source) => citing[source.id] || toolkit[source.id])
    .map((source) => ({ source, modules: citing[source.id] ? Array.from(citing[source.id]).sort((a, b) => a - b) : [] }))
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

// Writes the facts as one sentence: how many sources, how many quiz questions, and no live AI.
function renderFacts(cited) {
  const line = document.getElementById("refs-facts");
  if (!line) return;
  line.replaceChildren(
    "Built on ", makeElement("strong", "", String(cited.length) + " cited sources"),
    ". All ", makeElement("strong", "", String(QUESTIONS.length) + " quiz and challenge questions"),
    " name the source they rest on, and there’s no live AI anywhere on the site."
  );
}

// Says once, at the top of the list, how many sources no teammate has checked yet.
function renderStatus(cited) {
  const status = document.getElementById("refs-status");
  if (!status) return;
  const waiting = cited.filter((entry) => !entry.source.checked).length;
  status.hidden = waiting === 0;
  status.textContent = waiting === cited.length
    ? "No teammate has checked these sources against our lessons yet. That check happens before we submit."
    : waiting + " of " + cited.length + " sources haven’t been checked by a teammate yet. Checked ones show a tick.";
}

/* ---------- One source ---------- */


// Builds one source row, set like an APA reference list: the full citation with its link,
// then one small muted line (the website, the modules when it is shared, and "Checked"
// once a teammate has checked it), and a Copy citation button.
function buildSourceRow(entry) {
  const source = entry.source;
  const row = makeElement("li", "source-row");
  row.dataset.source = source.id;
  row.dataset.search = (source.lead + " " + source.title + " " + source.tail + " " + source.url).toLowerCase();
  row.dataset.modules = entry.modules.join(" ");

  const tile = makeElement("span", "source-tile", (getSourceSite(source.url) || source.lead || "?").charAt(0).toUpperCase());
  tile.setAttribute("aria-hidden", "true");   // the website's first letter, so rows from one site are easy to spot
  const words = makeElement("div", "source-words");
  const apa = makeElement("p", "source-apa");
  apa.append(buildCitation(source));
  const meta = makeElement("p", "source-meta");
  const site = getSourceSite(source.url);
  if (site) meta.append(makeElement("span", "", site));
  if (source.checked) meta.append(buildCheckedMark());
  words.append(apa);
  const use = describeSourceUse(refsUses[source.id]);
  if (use) words.append(makeElement("p", "source-use", use));   // where we use it, worked out from the lessons and questions
  words.append(meta);

  row.append(tile, words, buildSourceActions(source));
  return row;
}

// Makes the small "Checked" mark, with a tick, for a source a teammate has checked.
function buildCheckedMark() {
  const mark = makeElement("span", "source-checked", "Checked");
  if (typeof makeIcon === "function") mark.prepend(makeIcon("tick", "tag-icon"));
  return mark;
}

// Builds a source's one button, Copy citation. (The citation itself links to the website.)
function buildSourceActions(source) {
  const actions = makeElement("div", "source-actions");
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

// Builds one group: the unit's tile (for a unit's own sources), a heading with how many sources
// it holds, then its source rows.
function buildSourceGroup(key, heading, entries) {
  const group = makeElement("section", "source-group");
  group.dataset.group = key;
  const head = makeElement("h3", "source-group-title");
  const module = MODULES.find((item) => String(item.number) === key);
  if (module && typeof makeUnitIcon === "function") {
    const icon = makeUnitIcon(module);
    icon.setAttribute("aria-hidden", "true");
    head.append(icon);
  }
  head.append(makeElement("span", "", heading), makeElement("span", "source-group-count", String(entries.length)));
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
  if (shared.length) groups.push(buildSourceGroup("shared", "Used in more than one unit", shared));
  MODULES.forEach((module) => {
    const own = cited.filter((entry) => entry.modules.length < 2 && entry.modules[0] === module.number);
    if (own.length) groups.push(buildSourceGroup(String(module.number), "Unit " + module.number + ": " + module.title, own));
  });
  const toolOnly = cited.filter((entry) => !entry.modules.length);
  if (toolOnly.length) groups.push(buildSourceGroup("toolkit", "Used in the Toolkit", toolOnly));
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
    choices.push([key, key === "shared" ? "Shared" : key === "toolkit" ? "Toolkit" : "Unit " + key]);
  });
  box.replaceChildren(...choices.map(([key, label]) => {
    const button = makeElement("button", "refs-filter", label);
    button.type = "button";
    button.dataset.filter = key;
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
      const inLesson = !refsLesson || refsLesson.ids.includes(row.dataset.source);
      const visible = groupMatches && inLesson && (!refsQuery || row.dataset.search.includes(refsQuery));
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

/* ---------- Opened from a lesson ---------- */

// Reads ?module= and &lesson= from the address and finds that lesson's sources, or null.
function readLessonFilter() {
  const params = new URLSearchParams(window.location.search);
  const module = MODULES.find((item) => item.id === params.get("module"));
  if (!module) return null;
  const index = module.lessons.findIndex((item) => item.id === params.get("lesson"));
  const lesson = module.lessons[index];
  if (!lesson || !(lesson.sources || []).length) return null;
  return { label: "Lesson " + module.number + "." + (index + 1) + ", " + lesson.title, ids: lesson.sources };
}

// Shows one line above the list, "Showing the 4 sources for Lesson 1.1, …", with a button that shows them all again.
function renderLessonNote() {
  const status = document.getElementById("refs-status");
  if (!refsLesson || !status) return;
  const note = makeElement("p", "refs-lesson-note");
  const count = refsLesson.ids.length;
  note.append((count === 1 ? "Showing the source for " : "Showing the " + count + " sources for ") + refsLesson.label + ". ");
  const all = makeButton("text-button", "Show all sources", () => {
    refsLesson = null;
    note.remove();
    applySourceView();
  });
  note.append(all);
  status.after(note);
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

/* ---------- On this page ---------- */

// Lights the "On this page" link for the section you're reading as you scroll.
function watchSectionInView() {
  const links = Array.from(document.querySelectorAll(".refs-jump a"));
  if (!links.length || typeof IntersectionObserver !== "function") return;
  const linkFor = new Map(links.map((link) => [link.getAttribute("href").slice(1), link]));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => link.removeAttribute("aria-current"));
      linkFor.get(entry.target.id).setAttribute("aria-current", "location");
    });
  }, { rootMargin: "-15% 0px -70% 0px" });
  linkFor.forEach((link, id) => {
    const heading = document.getElementById(id);
    if (heading) observer.observe(heading);
  });
}

/* ---------- The page ---------- */

// Fills the References page from sources.js and the quiz questions.
function startReferences() {
  if (typeof SOURCES === "undefined" || typeof QUESTIONS === "undefined") return;
  const cited = getCitedSources();
  refsUses = findSourceUses();
  renderFacts(cited);
  document.querySelectorAll('[data-refs="source-count"]').forEach((count) => { count.textContent = String(cited.length); });
  renderStatus(cited);
  renderSourceGroups(cited);
  renderFilters();
  setupSearch();
  refsLesson = readLessonFilter();
  renderLessonNote();
  applySourceView();
  renderQuestionOrigins();
  watchSectionInView();
}

startReferences();
