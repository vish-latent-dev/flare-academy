// info-pages.js: fills the Toolkit and References pages from the data files,
// so a workflow or a source is changed in one place. Owners: Member B (code)
// and Member C (content).

/* ---------- Toolkit ---------- */
// The Toolkit page has two halves: workflow cards you can filter by the four Ds, and five small
// tools. The words for both live in curriculum.js (WORKFLOWS and TOOLKIT_TOOLS). The tools only
// rearrange what you type: nothing is saved, nothing is sent, and no AI is involved.

// The four Ds in course order, each with the icon its own unit uses (js/icons.js).
const D_ORDER = ["delegation", "description", "discernment", "diligence"];
const D_ICONS = { delegation: "people", description: "pencil", discernment: "search", diligence: "shield" };

// Copies text to the clipboard; if the browser blocks that, selects it and says how to copy.
function copyText(text, target, status, doneMessage) {
  status.textContent = "";
  const fallback = () => {
    const range = document.createRange();
    range.selectNodeContents(target);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = "Selected. Press Ctrl+C or Cmd+C to copy.";
  };
  if (!navigator.clipboard || !navigator.clipboard.writeText) { fallback(); return; }
  navigator.clipboard.writeText(text).then(() => { status.textContent = doneMessage || "Copied."; }, fallback);
}

// Copies a citation with its italics, for documents that keep them, and as plain text for the rest.
function copyRichText(text, target, status, doneMessage) {
  if (!navigator.clipboard || !navigator.clipboard.write || typeof ClipboardItem !== "function") { copyText(text, target, status, doneMessage); return; }
  status.textContent = "";
  const item = new ClipboardItem({
    "text/html": new Blob([target.outerHTML], { type: "text/html" }),
    "text/plain": new Blob([text], { type: "text/plain" })
  });
  navigator.clipboard.write([item]).then(() => { status.textContent = doneMessage || "Copied."; }, () => copyText(text, target, status, doneMessage));
}

// Makes a small Copy button; screen readers also hear what it copies, like "Copy: Prompt builder".
function makeCopyButton(words, what, onClick) {
  const button = makeButton("button button-quiet button-small copy-button", "", onClick);
  if (typeof makeIcon === "function") button.append(makeIcon("copy", "copy-icon"));
  button.append(document.createTextNode(words), makeElement("span", "visually-hidden", ": " + what));
  return button;
}

// Makes a D's small tile: its unit's colour pair with its icon. Screen readers skip it, since the D's name is always beside it.
function makeDTile(d) {
  const tile = makeElement("span", "d-tile");
  tile.dataset.d = d;
  tile.setAttribute("aria-hidden", "true");
  if (typeof makeIcon === "function") tile.append(makeIcon(D_ICONS[d] || "sparkle", "d-tile-icon"));
  return tile;
}

// Makes a card's title row: the D's tile, then the title with the D's name under it, like "Delegation".
function makeTitleRow(d, title) {
  const row = makeElement("div", "card-title-row");
  const words = makeElement("div", "card-title-words");
  words.append(title, makeElement("p", "d-name", COMPETENCIES[d] ? COMPETENCIES[d].name : d));
  const tile = makeDTile(d);
  tile.classList.add("d-tile-large");
  row.append(tile, words);
  return row;
}

/* Workflows */

// Builds one workflow card: the name with its D, when it helps, an example to copy, your job
// and the limits, and the lesson it comes from.
function buildWorkflowCard(workflow) {
  const card = makeElement("article", "workflow-card");
  card.dataset.d = workflow.d;
  const title = makeElement("h3", "", workflow.title);
  title.id = "workflow-" + workflow.id;
  card.setAttribute("aria-labelledby", title.id);
  const when = makeElement("p", "workflow-when");
  when.append(makeElement("strong", "", "When it helps: "), document.createTextNode(workflow.whenUseful));
  const head = makeElement("div", "workflow-head");
  head.append(makeTitleRow(workflow.d, title), when);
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
  top.append(label, makeCopyButton("Copy", workflow.title, () => copyText(workflow.example, exampleText, status)));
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

// Shows only the workflows for one D (or all of them), marks the pressed chip and says how many show.
function filterWorkflows(d, buttons, list, status) {
  buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.d === d)));
  let shown = 0;
  list.querySelectorAll(".workflow-card").forEach((card) => {
    card.hidden = d !== "all" && card.dataset.d !== d;
    if (!card.hidden) shown += 1;
  });
  status.replaceChildren(...describeFilter(d, shown));
}

// The words under the chips: how many workflows show, and the question the chosen D asks.
function describeFilter(d, shown) {
  const count = makeElement("strong", "", shown + (shown === 1 ? " workflow" : " workflows"));
  if (d === "all" || !COMPETENCIES[d]) return [count, document.createTextNode(" across the four Ds.")];
  return [count, document.createTextNode(". " + COMPETENCIES[d].name + " asks: " + COMPETENCIES[d].question)];
}

// Builds the filter chips (All, then one per D with its count) and the live line under them.
function buildWorkflowFilters(list) {
  const bar = makeElement("div", "toolkit-filters");
  const group = makeElement("div", "filters");
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "Show workflows for");
  const status = makeElement("p", "filter-status");
  status.setAttribute("aria-live", "polite");
  const buttons = ["all"].concat(D_ORDER).map((d) => {
    const button = makeButton("filter-button", "", () => filterWorkflows(d, buttons, list, status));
    button.dataset.d = d;
    const total = WORKFLOWS.filter((workflow) => d === "all" || workflow.d === d).length;
    if (d !== "all") button.append(makeDTile(d));
    button.append(makeElement("span", "", d === "all" ? "All" : COMPETENCIES[d].name), makeElement("span", "filter-count", String(total)));
    group.append(button);
    return button;
  });
  filterWorkflows("all", buttons, list, status);
  bar.append(group, status);
  return bar;
}

/* Tools: shared pieces */

let toolFieldCount = 0;   // numbers every field, so each label and hint gets its own id

// Makes a labelled field: the label, an optional hint the control is described by, then the control.
function makeField(spec, control, holder) {
  toolFieldCount += 1;
  control.id = "tool-field-" + toolFieldCount;
  const field = makeElement("div", "tool-field");
  const label = makeElement("label", "tool-label", spec.label);
  label.htmlFor = control.id;
  field.append(label);
  if (spec.hint) {
    const hint = makeElement("p", "tool-hint", spec.hint);
    hint.id = control.id + "-hint";
    control.setAttribute("aria-describedby", hint.id);
    field.append(hint);
  }
  field.append(holder || control);
  return field;
}

// Makes a one-line box (text, date or web address) that the browser won't remember.
function makeTextInput(name, spec, type) {
  const input = makeElement("input", "tool-input");
  input.type = type || "text";
  input.name = name;
  input.autocomplete = "off";
  input.spellcheck = type !== "url";
  if (spec && spec.placeholder) input.placeholder = "e.g. " + spec.placeholder;
  return input;
}

// Makes a box for a few lines of text.
function makeTextArea(name, spec, rows) {
  const box = makeElement("textarea", "tool-input tool-textarea");
  box.name = name;
  box.rows = rows;
  box.autocomplete = "off";
  if (spec && spec.placeholder) box.placeholder = "e.g. " + spec.placeholder;
  return box;
}

// Makes a drop-down list from a list of words; each option's value is its place in the list.
function makeSelect(name, options) {
  const select = makeElement("select", "tool-input tool-select-box");
  select.name = name;
  options.forEach((words, index) => {
    const option = makeElement("option", "", words);
    option.value = String(index);
    select.append(option);
  });
  return select;
}

// Wraps a drop-down so CSS can draw its arrow.
function wrapSelect(select) {
  const holder = makeElement("span", "tool-select");
  holder.append(select);
  return holder;
}

// Makes one tick box or radio button with its words (and an optional hint) as a single clickable row.
function makeOption(type, name, value, labelText, hintText, checked) {
  const row = makeElement("label", "tool-check");
  const box = makeElement("input", "tool-check-box");
  box.type = type;
  box.name = name;
  box.value = value;
  box.checked = Boolean(checked);
  box.defaultChecked = Boolean(checked);
  const words = makeElement("span", "tool-check-words");
  words.append(makeElement("span", "tool-check-label", labelText));
  if (hintText) words.append(makeElement("span", "tool-check-hint", hintText));
  row.append(box, words);
  return row;
}

// Makes one row with a switch (the same switch as in Settings), for yes-or-no questions.
function makeSwitchRow(name, value, labelText) {
  const row = makeElement("label", "tool-switch");
  const box = makeElement("input", "setting-switch");
  box.type = "checkbox";
  box.name = name;
  box.value = value;
  row.append(makeElement("span", "tool-switch-label", labelText), box);
  return row;
}

// Groups tick boxes, switches or radio buttons under one heading (a fieldset and legend), with an optional hint.
function makeChoiceGroup(legendText, listClass, rows, hintText) {
  const group = makeElement("fieldset", "tool-group");
  const list = makeElement("div", "tool-options " + listClass);
  list.append(...rows);
  group.append(makeElement("legend", "tool-label", legendText));
  if (hintText) {
    toolFieldCount += 1;
    const hint = makeElement("p", "tool-hint", hintText);
    hint.id = "tool-group-hint-" + toolFieldCount;
    group.setAttribute("aria-describedby", hint.id);
    group.append(hint);
  }
  group.append(list);
  return group;
}

// Makes a tool's form: it never submits or reloads the page, and it calls update after every change.
function makeToolForm(update) {
  const form = makeElement("form", "tool-form");
  form.noValidate = true;
  form.setAttribute("autocomplete", "off");
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("input", () => update());
  form.addEventListener("change", () => update());
  return form;
}

// Makes the row of buttons under a form: "Try an example" (when the tool has one) and "Start over".
function makeToolActions(form, update, example) {
  const actions = makeElement("div", "tool-actions");
  if (example) actions.append(makeButton("button button-quiet button-small", "Try an example", () => fillExample(form, example, update)));
  actions.append(makeButton("button button-quiet button-small", "Start over", () => { form.reset(); update(); }));
  return actions;
}

// Fills a form with a tool's example from curriculum.js, then rebuilds the result.
function fillExample(form, example, update) {
  Object.entries(example).forEach(([name, value]) => {
    if (Array.isArray(value)) {
      form.querySelectorAll("input[name='" + name + "']").forEach((box) => { box.checked = value.includes(box.value); });
      return;
    }
    const control = form.elements.namedItem(name);
    if (control) control.value = value;
  });
  update();
}

// Builds one labelled result with a place for a Copy button and a status line that says "Copied."
function buildOutputBlock(labelText) {
  const block = makeElement("div", "tool-output-block");
  const top = makeElement("div", "tool-result-top");
  const label = makeElement("p", "tool-result-label", labelText);
  const output = makeElement("div", "tool-output");
  const status = makeElement("p", "tool-status");
  status.setAttribute("aria-live", "polite");
  top.append(label);
  block.append(top, output, status);
  return { block, top, label, output, status };
}

// Makes a quiet note under a result; it hides itself when empty.
function makeToolNote(text) {
  return makeElement("p", "tool-note", text || "");
}

// Builds a tool's glass card: its name with its D and its purpose, then its form beside its result.
function buildToolCard(tool, form, result, extra) {
  const card = makeElement("article", "tool-card");
  card.id = tool.id;
  card.dataset.d = tool.d;
  const title = makeElement("h3", "", tool.title);
  title.id = tool.id + "-title";
  card.setAttribute("aria-labelledby", title.id);
  const head = makeElement("div", "tool-head");
  head.append(makeTitleRow(tool.d, title), makeElement("p", "tool-purpose", tool.purpose));
  const body = makeElement("div", "tool-body");
  body.append(form, result);
  card.append(head, body);
  if (extra) card.append(extra);
  return card;
}

// Makes the "Based on" line under a tool, citing the sources its advice follows.
function buildToolSources(ids) {
  const sources = ids.map((id) => findSource(id)).filter(Boolean);
  if (!sources.length) return null;
  const line = makeElement("p", "tool-source");
  line.append(document.createTextNode("Based on "));
  sources.forEach((source, index) => {
    if (index) line.append(document.createTextNode(" and "));
    line.append(buildCitation(source));
  });
  return line;
}

// Makes one piece of a result: what was typed, or a named blank when it's still empty.
function fillOrBlank(value, blankText) {
  const text = String(value || "").trim();
  return text ? { text } : { text: blankText, blank: true };
}

// Shows a result's pieces: blanks look unfinished, and titles in citations are set in italics.
function renderParts(output, parts) {
  output.replaceChildren(...parts.map((part) => {
    if (part.blank) return makeElement("span", "tool-blank", "[" + part.text + "]");
    if (part.italic) return makeElement("i", "", part.text);
    return document.createTextNode(part.text);
  }));
}

// Joins a result's pieces into the plain text that Copy puts on the clipboard.
function partsToText(parts) {
  return parts.map((part) => (part.blank ? "[" + part.text + "]" : part.text)).join("");
}

// Copies a result and says so, with a reminder when some blanks in brackets are still empty.
function copyParts(parts, block, rich) {
  const text = partsToText(parts);
  const done = parts.some((part) => part.blank) ? "Copied. Some parts in brackets are still blank." : "Copied.";
  if (rich) copyRichText(text, block.output, block.status, done);
  else copyText(text, block.output, block.status, done);
}

// Ends a sentence with a full stop unless it already ends with punctuation.
function finishSentence(text) {
  const trimmed = String(text || "").trim();
  return !trimmed || /[.!?…"”’)]$/.test(trimmed) ? trimmed : trimmed + ".";
}

// Joins a list the way the site writes it: "a", "a and b", "a, b and c".
function joinList(items) {
  if (items.length < 2) return items.join("");
  return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
}

// Shows a verdict line with an icon and words, so its meaning never rests on colour alone.
function setVerdict(line, tone, text) {
  const icons = { none: "info", some: "clock", good: "check", bad: "alert" };
  line.dataset.tone = tone;
  const parts = [];
  if (typeof makeIcon === "function") parts.push(makeIcon(icons[tone] || "info", "tool-verdict-icon"));
  parts.push(makeElement("span", "", text));
  line.replaceChildren(...parts);
}

/* Tool 1: Prompt builder */

// Builds the Prompt builder: five fields, and the prompt growing beside them as you type.
function buildPromptBuilder(tool) {
  const f = tool.fields;
  const form = makeToolForm(() => update());
  const who = makeTextInput("who", f.who);
  const goal = makeTextArea("goal", f.goal, 2);
  const context = makeTextArea("context", f.context, 3);
  const format = makeSelect("format", tool.formats);
  const checks = tool.checks.map((words, index) => makeOption("radio", "check", String(index), words, "", index === 0));
  form.append(makeField(f.who, who), makeField(f.goal, goal), makeField(f.context, context),
    makeField(f.format, format, wrapSelect(format)), makeChoiceGroup(f.check.label, "tool-options-list", checks, f.check.hint), makeToolActions(form, () => update(), tool.example));
  const prompt = buildOutputBlock(tool.resultLabel);
  const note = makeToolNote();
  const result = makeElement("div", "tool-result");
  result.append(prompt.block, note);
  let parts = [];
  const update = () => {
    parts = assemblePrompt(tool, { who: who.value, goal: goal.value, context: context.value, format: tool.formats[format.value], check: tool.checks[form.elements.namedItem("check").value] });
    renderParts(prompt.output, parts);
    note.textContent = parts.some((part) => part.blank) ? tool.resultNote : "";
  };
  prompt.top.append(makeCopyButton("Copy", tool.title, () => copyParts(parts, prompt, false)));
  update();
  return buildToolCard(tool, form, result);
}

// Puts the prompt together: one labelled line per part, with blanks for anything still empty.
function assemblePrompt(tool, values) {
  const line = (name, value, blankText) => {
    const text = String(value || "").trim();
    return [{ text: tool.lines[name] + ": " }, text ? { text: finishSentence(text) } : { text: blankText, blank: true }, { text: "\n" }];
  };
  return [].concat(
    line("who", values.who, tool.fields.who.blank),
    line("goal", values.goal, tool.fields.goal.blank),
    line("context", values.context, tool.fields.context.blank),
    line("format", values.format, ""),
    [{ text: values.check || "" }]
  );
}

/* Tool 2: Claim check */

// Builds the Claim check: the claim, four checks to tick, a "something didn't match" box and a verdict.
function buildClaimCheck(tool) {
  const form = makeToolForm(() => update());
  const claim = makeTextArea("claim", tool.claim, 2);
  const steps = tool.steps.map((step) => makeOption("checkbox", "steps", step.id, step.label, step.hint));
  const problem = makeOption("checkbox", "problem", "yes", tool.problem.label, tool.problem.hint);
  problem.classList.add("tool-check-problem");
  form.append(makeField(tool.claim, claim), makeChoiceGroup(tool.stepsLabel, "tool-options-list", steps.concat(problem)), makeToolActions(form, () => update()));
  const block = buildOutputBlock("Verdict");
  const quote = makeElement("p", "tool-claim");
  const verdict = makeElement("p", "tool-verdict");
  verdict.setAttribute("role", "status");
  block.output.append(quote, verdict);
  const result = makeElement("div", "tool-result");
  result.append(block.block);
  const update = () => {
    const done = Array.from(form.querySelectorAll("input[name='steps']:checked")).map((box) => box.value);
    const failed = form.querySelector("input[name='problem']").checked;
    const judged = judgeClaim(tool, done, failed);
    quote.textContent = claim.value.trim() ? "“" + claim.value.trim() + "”" : "";
    setVerdict(verdict, judged.tone, judged.text);
  };
  update();
  return buildToolCard(tool, form, result, buildToolSources([tool.source]));
}

// Decides the claim's verdict from the checks you ticked: not started, keep going, checked, or failed.
function judgeClaim(tool, done, failed) {
  if (failed) return { tone: "bad", text: tool.verdicts.problem };
  if (!done.length) return { tone: "none", text: tool.verdicts.none };
  const next = tool.steps.find((step) => !done.includes(step.id));
  if (!next) return { tone: "good", text: tool.verdicts.all };
  const text = tool.verdicts.some.replace("{done}", String(done.length)).replace("{total}", String(tool.steps.length)).replace("{next}", next.todo);
  return { tone: "some", text };
}

/* Tool 3: Before you paste */

// Builds Before you paste: a switch for each kind of private information, and what to take out.
function buildPasteCheck(tool) {
  const form = makeToolForm(() => update());
  const rows = tool.items.map((item) => makeSwitchRow("items", item.id, item.label));
  form.append(makeChoiceGroup(tool.itemsLabel, "tool-options-list", rows), makeToolActions(form, () => update()));
  const block = buildOutputBlock(tool.resultLabel);
  const verdict = makeElement("p", "tool-verdict");
  verdict.setAttribute("role", "status");
  const list = makeElement("ul", "paste-list");
  block.output.append(verdict, list);
  const result = makeElement("div", "tool-result");
  result.append(block.block);
  const update = () => {
    const on = Array.from(form.querySelectorAll("input[name='items']:checked")).map((box) => box.value);
    const removals = tool.items.filter((item) => on.includes(item.id));
    const count = removals.length + (removals.length === 1 ? " thing" : " things");
    setVerdict(verdict, removals.length ? "bad" : "none", removals.length ? tool.some.replace("{count}", count) : tool.none);
    list.replaceChildren(...removals.map(buildRemovalRow));
  };
  update();
  return buildToolCard(tool, form, result);
}

// Makes one line of the "take out" list: the kind of information, then what to do with it.
function buildRemovalRow(item) {
  const row = makeElement("li");
  if (typeof makeIcon === "function") row.append(makeIcon("cross", "paste-icon"));
  const words = makeElement("span", "paste-words");
  words.append(makeElement("strong", "", item.label), makeElement("span", "paste-fix", item.fix));
  row.append(words);
  return row;
}

/* Tool 4: AI-use statement maker */

// Builds the AI-use statement maker: what AI helped with, the tool's name and what you did yourself.
function buildUseStatement(tool) {
  const form = makeToolForm(() => update());
  const helps = tool.helps.map((help) => makeOption("checkbox", "helps", help.id, help.label));
  const toolName = makeTextInput("tool", tool.tool);
  const own = makeTextArea("own", tool.own, 3);
  form.append(makeChoiceGroup(tool.helpsLabel, "tool-options-grid", helps), makeField(tool.tool, toolName), makeField(tool.own, own), makeToolActions(form, () => update(), tool.example));
  const statement = buildOutputBlock(tool.resultLabel);
  const result = makeElement("div", "tool-result");
  result.append(statement.block, makeToolNote(tool.resultNote));
  let parts = [];
  const update = () => {
    const ticked = Array.from(form.querySelectorAll("input[name='helps']:checked")).map((box) => box.value);
    parts = writeUseStatement(tool, { helps: ticked, tool: toolName.value, own: own.value });
    renderParts(statement.output, parts);
  };
  statement.top.append(makeCopyButton("Copy", tool.title, () => copyParts(parts, statement, false)));
  update();
  return buildToolCard(tool, form, result);
}

// Writes the statement: "I used [tool] to [what it did]. [What you did yourself.] The final work is mine."
function writeUseStatement(tool, values) {
  const phrases = tool.helps.filter((help) => values.helps.includes(help.id)).map((help) => help.phrase);
  const own = String(values.own || "").trim();
  return [
    { text: "I used " }, fillOrBlank(values.tool, tool.tool.blank), { text: " to " },
    phrases.length ? { text: joinList(phrases) } : { text: tool.noHelps, blank: true }, { text: ". " },
    own ? { text: finishSentence(own) } : { text: tool.own.blank, blank: true }, { text: " " + tool.closing }
  ];
}

/* Tool 5: Cite AI */

const MLA_MONTHS = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
const APA_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Reads a date box's value (like 2026-11-30) as a year, month and day, or null when it's empty.
function readDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  return match ? { year: Number(match[1]), month: Number(match[2]) - 1, day: Number(match[3]) } : null;
}

// Gives today's date in the form a date box uses, like 2026-11-30.
function todayForDateBox() {
  const now = new Date();
  return now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
}

// Tidies a prompt for a citation: no quotation marks around it and no full stop at the end.
function cleanPrompt(text) {
  return String(text || "").trim().replace(/^["“'‘]+|["”'’]+$/g, "").replace(/\.+$/, "").trim();
}

// Builds Cite AI: MLA or APA, the tool's details, and the citation with its in-text version.
function buildCiteTool(tool) {
  const f = tool.fields;
  const form = makeToolForm(() => update());
  const styles = tool.styles.map((style, index) => makeOption("radio", "style", style.id, style.label, "", index === 0));
  styles.forEach((row) => row.classList.add("tool-segment"));
  const styleGroup = makeChoiceGroup(tool.styleLabel, "tool-segments", styles);
  const kindGroup = makeChoiceGroup(tool.kindLabel, "tool-options-list", tool.kinds.map((kind, index) => makeOption("radio", "kind", kind.id, kind.label, kind.hint, index === 0)));
  const inputs = { tool: makeTextInput("tool", f.tool), company: makeTextInput("company", f.company), model: makeTextInput("model", f.model), date: makeTextInput("date", f.date, "date"), prompt: makeTextArea("prompt", f.prompt, 2), link: makeTextInput("link", f.link, "url") };
  inputs.date.setAttribute("value", todayForDateBox());
  form.append(styleGroup, kindGroup, ...Object.keys(inputs).map((name) => makeField(f[name], inputs[name])), makeToolActions(form, () => update(), tool.example));
  const entry = buildOutputBlock(tool.resultLabels.mla);
  const inText = buildOutputBlock(tool.resultLabels.inText);
  const note = makeToolNote();
  const result = makeElement("div", "tool-result");
  result.append(entry.block, inText.block, note);
  let entryParts = [];
  let inTextParts = [];
  const update = () => {
    const values = { style: form.elements.namedItem("style").value, kind: form.elements.namedItem("kind").value };
    Object.keys(inputs).forEach((name) => { values[name] = inputs[name].value; });
    const isApa = values.style === "apa";
    kindGroup.hidden = !isApa;
    entry.label.textContent = isApa ? tool.resultLabels.apa : tool.resultLabels.mla;
    entryParts = isApa ? buildApaCitation(values, f) : buildMlaCitation(values, f);
    inTextParts = isApa ? buildApaInText(values, f) : buildMlaInText(values, f);
    renderParts(entry.output, entryParts);
    renderParts(inText.output, inTextParts);
    note.textContent = describeCiteNote(tool, values);
  };
  entry.top.append(makeCopyButton("Copy", "citation", () => copyParts(entryParts, entry, true)));
  inText.top.append(makeCopyButton("Copy", "in-text citation", () => copyParts(inTextParts, inText, false)));
  update();
  return buildToolCard(tool, form, result, buildToolSources(tool.sources));
}

// Builds an MLA works-cited entry for AI output (MLA Style Center, 2025):
// "Prompt" prompt. Tool, model, Company, date, link.
function buildMlaCitation(values, f) {
  const date = readDate(values.date);
  const model = values.model.trim();
  const tool = values.tool.trim();
  const link = values.link.trim().replace(/^https?:\/\//i, "");
  const parts = [{ text: "“" }, fillOrBlank(cleanPrompt(values.prompt), f.prompt.blank), { text: "” prompt. " }];
  parts.push(tool ? { text: tool, italic: true } : { text: f.tool.blank, blank: true });
  if (model) parts.push({ text: ", " + (/^(model|version)\b/i.test(model) ? model : "model " + model) });
  parts.push({ text: ", " }, fillOrBlank(values.company, f.company.blank), { text: ", " });
  parts.push(date ? { text: date.day + " " + MLA_MONTHS[date.month] + " " + date.year } : { text: f.date.blank, blank: true });
  parts.push({ text: ", " }, fillOrBlank(link, f.link.blank), { text: "." });
  return parts;
}

// Builds MLA's in-text citation: the first few words of the prompt, in quotation marks.
function buildMlaInText(values, f) {
  const words = cleanPrompt(values.prompt).split(/\s+/).filter(Boolean).slice(0, 3).join(" ").replace(/[,.;:!?]+$/, "");
  return [{ text: "(“" }, words ? { text: words } : { text: f.prompt.blank, blank: true }, { text: "”)" }];
}

// Builds an APA reference (APA Style, 2025): one shared chat, or the tool in general.
function buildApaCitation(values, f) {
  const date = readDate(values.date);
  const tool = values.tool.trim();
  const parts = [fillOrBlank(values.company, f.company.blank), { text: ". (" }];
  if (values.kind === "chat") {
    parts.push(date ? { text: date.year + ", " + APA_MONTHS[date.month] + " " + date.day } : { text: f.date.blank, blank: true }, { text: "). " });
    const title = cleanPrompt(values.prompt);
    parts.push(title ? { text: title, italic: true } : { text: f.prompt.blank, blank: true }, { text: " [Generative AI chat]. " });
    parts.push(fillOrBlank(tool, f.tool.blank), { text: ". " });
  } else {
    parts.push(date ? { text: String(date.year) } : { text: "year", blank: true }, { text: "). " });
    parts.push(tool ? { text: tool, italic: true } : { text: f.tool.blank, blank: true }, { text: " [Large language model]. " });
  }
  parts.push(fillOrBlank(values.link, f.link.blank));
  return parts;
}

// Builds APA's in-text citation: the company and the year, like (OpenAI, 2026).
function buildApaInText(values, f) {
  const date = readDate(values.date);
  return [{ text: "(" }, fillOrBlank(values.company, f.company.blank), { text: ", " }, date ? { text: String(date.year) } : { text: "year", blank: true }, { text: ")" }];
}

// Picks the tip under the citation for the chosen style, filling in the tool, company and year.
function describeCiteNote(tool, values) {
  if (values.style !== "apa") return tool.notes.mla;
  if (values.kind === "chat") return tool.notes.apaChat;
  const date = readDate(values.date);
  return tool.notes.apaTool
    .replace("{tool}", values.tool.trim() || "[AI tool]")
    .replace("{company}", values.company.trim() || "[Company]")
    .replace("{year}", date ? String(date.year) : "[year]");
}

/* The whole Toolkit page */

// Which function builds each tool in TOOLKIT_TOOLS (curriculum.js); the page shows them in that order.
const TOOL_BUILDERS = { promptBuilder: buildPromptBuilder, claimCheck: buildClaimCheck, pasteCheck: buildPasteCheck, useStatement: buildUseStatement, citeAi: buildCiteTool };

// Builds the row of links that jump to each tool, each with its D's tile.
function buildToolJumps(tools) {
  const nav = makeElement("nav", "tool-jumps");
  nav.setAttribute("aria-label", "Jump to a tool");
  const list = makeElement("ul", "chip-list");
  tools.forEach((tool) => {
    const link = makeElement("a", "jump-link");
    link.href = "#" + tool.id;
    link.append(makeDTile(tool.d), makeElement("span", "", tool.title));
    const item = makeElement("li");
    item.append(link);
    list.append(item);
  });
  nav.append(list);
  return nav;
}

// Builds the five tools, in the order TOOLKIT_TOOLS lists them, with the jump links above them.
function startToolkitTools(container) {
  if (!container || typeof TOOLKIT_TOOLS === "undefined") return;
  const keys = Object.keys(TOOLKIT_TOOLS).filter((key) => TOOL_BUILDERS[key]);
  const cards = keys.map((key) => TOOL_BUILDERS[key](TOOLKIT_TOOLS[key]));
  container.replaceChildren(buildToolJumps(keys.map((key) => TOOLKIT_TOOLS[key])), ...cards);
}

// Fills the Toolkit page: the D filters and workflow cards, then the tools.
function startToolkitPage() {
  const container = document.getElementById("workflows");
  if (container && typeof WORKFLOWS !== "undefined") {
    const list = makeElement("div", "workflow-list");
    WORKFLOWS.forEach((workflow) => list.append(buildWorkflowCard(workflow)));
    container.replaceChildren(buildWorkflowFilters(list), list);
  }
  startToolkitTools(document.getElementById("toolkit-tools"));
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
