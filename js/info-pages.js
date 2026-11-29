// info-pages.js: fills the Toolkit and References pages from the data files,
// so a workflow or a source is changed in one place. Owners: Member B (code)
// and Member C (content).

/* ---------- Toolkit ---------- */

// Copies text to the clipboard; if the browser blocks that, selects it and says how to copy.
function copyText(text, target, status) {
  const fallback = () => {
    const range = document.createRange();
    range.selectNodeContents(target);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = "Selected. Press Ctrl+C or Cmd+C to copy.";
  };
  if (!navigator.clipboard) { fallback(); return; }
  navigator.clipboard.writeText(text).then(() => { status.textContent = "Copied."; }, fallback);
}

// Builds one workflow card: when it helps, an example to copy, your job and the limits.
function buildWorkflowCard(workflow) {
  const card = makeElement("article", "workflow-card");
  card.dataset.category = workflow.category;
  card.append(makeElement("p", "workflow-category", workflow.category), makeElement("h3", "", workflow.title), makeElement("p", "", workflow.whenUseful));

  const example = makeElement("div", "workflow-example");
  const exampleText = makeElement("p", "workflow-example-text", workflow.example);
  const status = makeElement("p", "copy-status");
  status.setAttribute("aria-live", "polite");
  example.append(makeElement("p", "finish-label", "Example prompt"), exampleText, makeButton("button button-quiet", "Copy example", () => copyText(workflow.example, exampleText, status)), status);

  const details = makeElement("dl", "workflow-details");
  details.append(makeElement("dt", "", "Your job"), makeElement("dd", "", workflow.yourJob), makeElement("dt", "", "Limits"), makeElement("dd", "", workflow.limits));

  const lessonModule = MODULES.find((module) => module.id === workflow.lesson.module);
  const lessonLink = makeElement("a", "", "Open the related lesson");
  lessonLink.href = getStepAddress(workflow.lesson.module, workflow.lesson.step);
  if (lessonModule) lessonLink.textContent = "Open the related lesson (Module " + lessonModule.number + ")";

  card.append(example, details, lessonLink);
  return card;
}

// Shows only the workflows in one category, or all of them.
function filterWorkflows(category, buttons, list) {
  buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.category === category)));
  list.querySelectorAll(".workflow-card").forEach((card) => {
    card.hidden = category !== "All" && card.dataset.category !== category;
  });
}

// Fills the Toolkit page: category filters, then one card per workflow.
function startToolkitPage() {
  const container = document.getElementById("workflows");
  if (!container || typeof WORKFLOWS === "undefined") return;
  const categories = ["All"].concat(Array.from(new Set(WORKFLOWS.map((workflow) => workflow.category))));
  const filters = makeElement("div", "filters");
  filters.setAttribute("aria-label", "Filter workflows by category");
  filters.setAttribute("role", "group");
  const list = makeElement("div", "workflow-list");
  WORKFLOWS.forEach((workflow) => list.append(buildWorkflowCard(workflow)));
  const buttons = categories.map((category) => {
    const button = makeButton("filter-button", category, () => filterWorkflows(category, buttons, list));
    button.dataset.category = category;
    filters.append(button);
    return button;
  });
  filterWorkflows("All", buttons, list);
  container.replaceChildren(filters, list);
}

/* ---------- References ---------- */

// Builds a list of APA citations, marking any source a teammate hasn't checked yet.
function buildSourceList(sources) {
  const list = makeElement("ul", "source-list");
  sources.forEach((source) => {
    const item = makeElement("li");
    item.append(buildCitation(source));
    if (!source.checked) item.append(makeElement("span", "source-checking", " (being checked)"));
    list.append(item);
  });
  return list;
}

// Finds the modules whose lessons or quiz questions cite each source.
function getCitingModules() {
  const citing = {};
  const add = (sourceId, moduleNumber) => {
    citing[sourceId] = citing[sourceId] || new Set();
    citing[sourceId].add(moduleNumber);
  };
  MODULES.forEach((module) => {
    module.lessons.forEach((lesson) => (lesson.sources || []).forEach((id) => add(id, module.number)));
  });
  if (typeof QUESTIONS !== "undefined") {
    QUESTIONS.forEach((question) => {
      const module = MODULES.find((item) => item.id === question.module);
      if (module && question.source) add(question.source.id, module.number);
    });
  }
  return citing;
}

// Lists only the sources the site actually cites: course-wide ones first, then each module's own.
function renderSourcesByModule(container) {
  if (!container || typeof SOURCES === "undefined") return;
  const citing = getCitingModules();
  const used = SOURCES.filter((source) => citing[source.id]);
  const byAuthor = (a, b) => a.lead.localeCompare(b.lead);
  const shared = used.filter((source) => citing[source.id].size >= 2).sort(byAuthor);
  const parts = [];
  if (shared.length) parts.push(makeElement("h3", "", "Used in more than one module"), buildSourceList(shared));
  MODULES.forEach((module) => {
    const own = used.filter((source) => citing[source.id].size < 2 && citing[source.id].has(module.number)).sort(byAuthor);
    if (!own.length) return;
    parts.push(makeElement("h3", "", "Module " + module.number + ": " + module.title), buildSourceList(own));
  });
  const unchecked = used.filter((source) => !source.checked).length;
  if (unchecked) parts.unshift(makeElement("p", "card-note", unchecked + " of " + used.length + " sources are still being checked by a teammate against the lessons that cite them."));
  container.replaceChildren(...parts);
}

// Counts how the quiz questions were made: imported, adapted or original.
function renderQuestionTotals(container) {
  if (!container || typeof QUESTIONS === "undefined") return;
  const count = (origin) => QUESTIONS.filter((question) => question.origin === origin).length;
  const reviewed = QUESTIONS.filter((question) => question.review === "reviewed-2").length;
  const list = makeElement("ul");
  list.append(
    makeElement("li", "", "Written by our team and backed by a source we opened: " + count("original-source-aligned")),
    makeElement("li", "", "Adapted from a licensed source: " + count("adapted")),
    makeElement("li", "", "Imported from a licensed source: " + count("imported")),
    makeElement("li", "", "Reviewed by two teammates so far: " + reviewed + " of " + QUESTIONS.length)
  );
  container.replaceChildren(list);
}

// Fills the References page from sources.js and questions.js.
function startReferencesPage() {
  renderSourcesByModule(document.getElementById("source-groups"));
  renderQuestionTotals(document.getElementById("question-totals"));
}

if (document.body.dataset.page === "toolkit") startToolkitPage();
if (document.body.dataset.page === "references") startReferencesPage();
