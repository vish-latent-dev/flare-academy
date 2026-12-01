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

// Each workflow category's icon (the tile beside the title takes the category's colour in CSS).
const WORKFLOW_ICONS = { Learn: "lesson", Practice: "goal", Check: "search" };

// Builds one workflow card: a tile and its category, the name and when it helps, an example to
// copy, your job and the limits, and the lesson it comes from.
function buildWorkflowCard(workflow) {
  const card = makeElement("article", "workflow-card");
  card.dataset.category = workflow.category;
  const head = makeElement("div", "workflow-head");
  const top = makeElement("div", "workflow-top");
  const tile = makeElement("span", "workflow-tile");
  tile.setAttribute("aria-hidden", "true");
  if (typeof makeIcon === "function") tile.append(makeIcon(WORKFLOW_ICONS[workflow.category] || "toolkit", "workflow-tile-icon"));
  top.append(tile, makeElement("p", "workflow-category", workflow.category));
  head.append(top, makeElement("h3", "", workflow.title), makeElement("p", "workflow-when", workflow.whenUseful));
  card.append(head, buildWorkflowExample(workflow), buildWorkflowDetails(workflow), buildWorkflowLink(workflow));
  return card;
}

// The example prompt on a quiet panel, with its Copy button in the panel's top row.
function buildWorkflowExample(workflow) {
  const example = makeElement("div", "workflow-example");
  const top = makeElement("div", "workflow-example-top");
  const exampleText = makeElement("p", "workflow-example-text", workflow.example);
  const status = makeElement("p", "copy-status");
  status.setAttribute("aria-live", "polite");
  const label = makeElement("p", "workflow-example-label");
  if (typeof makeIcon === "function") label.append(makeIcon("chat", "workflow-example-icon"));
  label.append(document.createTextNode("Example prompt"));
  top.append(label, makeButton("button button-quiet button-small", "Copy example", () => copyText(workflow.example, exampleText, status)));
  example.append(top, exampleText, status);
  return example;
}

// "Your job" and "Limits" as two soft blocks side by side, each with its own small icon.
function buildWorkflowDetails(workflow) {
  const details = makeElement("dl", "workflow-details");
  [["Your job", workflow.yourJob, "user"], ["Limits", workflow.limits, "alert"]].forEach(([term, text, icon]) => {
    const row = makeElement("div", "workflow-detail");
    const name = makeElement("dt");
    if (typeof makeIcon === "function") name.append(makeIcon(icon, "workflow-detail-icon"));
    name.append(document.createTextNode(term));
    row.append(name, makeElement("dd", "", text));
    details.append(row);
  });
  return details;
}

// The link to the lesson this workflow comes from, named by its number and title when known.
function buildWorkflowLink(workflow) {
  const lessonModule = MODULES.find((module) => module.id === workflow.lesson.module);
  const lessonLink = makeElement("a", "workflow-link");
  lessonLink.href = getStepAddress(workflow.lesson.module, workflow.lesson.step);
  let words = "Open the related lesson";
  if (lessonModule) {
    const index = lessonModule.lessons.findIndex((lesson) => lesson.id === workflow.lesson.step);
    words = index >= 0 ? "From lesson " + lessonModule.number + "." + (index + 1) + ": " + lessonModule.lessons[index].title : "From Unit " + lessonModule.number + ": " + lessonModule.title;
  }
  lessonLink.append(makeElement("span", "", words));
  if (typeof makeIcon === "function") lessonLink.append(makeIcon("arrowRight", "workflow-link-icon"));
  return lessonLink;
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
  if (shared.length) parts.push(makeElement("h3", "", "Used in more than one unit"), buildSourceList(shared));
  MODULES.forEach((module) => {
    const own = used.filter((source) => citing[source.id].size < 2 && citing[source.id].has(module.number)).sort(byAuthor);
    if (!own.length) return;
    parts.push(makeElement("h3", "", "Unit " + module.number + ": " + module.title), buildSourceList(own));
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
