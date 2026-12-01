// company.js: small helpers for the company pages (privacy.html, accessibility.html,
// project-log.html). Owner: Member C. It puts each "short version" point's icon in place,
// and on the project log page it reads documentation/project-log.md (the team's one real
// log) and shows its table, so the page and the file can never disagree. Everything is
// drawn with textContent.

const PROJECT_LOG_FILE = "documentation/project-log.md";

// Puts an icon into every element that names one with data-icon.
function fillCompanyIcons() {
  if (typeof makeIcon !== "function") return;
  document.querySelectorAll("[data-icon]").forEach((holder) => {
    if (!holder.firstChild) holder.append(makeIcon(holder.dataset.icon, "point-icon"));
  });
}

// Splits one markdown table row ("| a | b |") into its trimmed cells.
function splitLogRow(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
}

// Reads the log's entry rows from the markdown (every table row after the header and its rule).
function readLogEntries(markdown) {
  const rows = markdown.split("\n").filter((line) => line.trim().startsWith("|"));
  return rows.slice(2).map(splitLogRow).filter((cells) => cells.length >= 4 && cells[0]);
}

// Writes a log date like "2026-11-29" as "November 29, 2026"; other text stays as it is.
function formatLogDate(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return text;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

// Removes markdown marks (bold, code) from a cell, so only its words show.
function plainLogText(text) {
  return text.replace(/\*\*/g, "").replace(/`/g, "");
}

// Builds one log row: the date, who (as a small tag), what was done, and the AI note.
function buildLogRow(cells) {
  const row = makeElement("tr");
  const whoCell = makeElement("td");
  whoCell.append(makeElement("span", "log-who", plainLogText(cells[1])));
  row.append(makeElement("td", "", formatLogDate(cells[0])), whoCell,
    makeElement("td", "", plainLogText(cells[2])), makeElement("td", "log-ai", plainLogText(cells[3])));
  return row;
}

// Builds the whole log table from its entries, newest first.
function buildLogTable(entries) {
  const wrap = makeElement("div", "log-table-wrap");
  const table = makeElement("table", "log-table");
  const head = makeElement("thead");
  const headRow = makeElement("tr");
  ["Date", "Who", "What we did", "AI help"].forEach((title) => {
    const cell = makeElement("th", "", title);
    cell.scope = "col";
    headRow.append(cell);
  });
  head.append(headRow);
  const body = makeElement("tbody");
  entries.slice().reverse().forEach((cells) => body.append(buildLogRow(cells)));
  table.append(head, body);
  wrap.append(table);
  return wrap;
}

// Says where the log lives when it can't be shown here (for example, a page opened from a folder).
function showLogFallback(holder) {
  const line = makeElement("p", "log-status", "The log couldn’t load here. ");
  const link = makeElement("a", "", "Open the project log file");
  link.href = PROJECT_LOG_FILE;
  line.append(link, document.createTextNode(" instead."));
  holder.replaceChildren(line);
}

// Shows the newest entry's date as the page's "Last updated" line.
function showLogUpdated(entries) {
  const line = document.getElementById("log-updated");
  const newest = entries[entries.length - 1][0];
  if (line && /^\d{4}-\d{2}-\d{2}$/.test(newest)) line.textContent = "Last updated " + formatLogDate(newest);
}

// The lattice loader's orbit: each dot's turn in the loop (null is the empty centre).
const LATTICE_ORBIT = [0, 1, 2, 7, null, 3, 6, 5, 4];

// Makes a small loading mark: a 3 x 3 grid of dots lit in a loop around the edge, and a label.
// It's only used while something really loads; screen readers hear the label once.
function makeLatticeLoader(label) {
  const loader = makeElement("span", "lattice");
  loader.setAttribute("role", "status");
  const grid = makeElement("span", "lattice-grid");
  grid.setAttribute("aria-hidden", "true");
  LATTICE_ORBIT.forEach((turn) => {
    const dot = makeElement("span", "lattice-dot");
    if (turn === null) dot.dataset.hole = "true";
    else dot.style.animationDelay = Math.round(turn * 108) + "ms";
    grid.append(dot);
  });
  loader.append(grid, makeElement("span", "lattice-label", label));
  return loader;
}

// Fills the project log page: fetches the team's log file and shows its table.
function renderProjectLog() {
  const holder = document.getElementById("log-table");
  if (!holder) return;
  if (location.protocol === "file:" || typeof fetch !== "function") { showLogFallback(holder); return; }
  holder.replaceChildren(makeLatticeLoader("Loading the log"));
  fetch(PROJECT_LOG_FILE, { cache: "no-cache" })
    .then((response) => (response.ok ? response.text() : Promise.reject(new Error("Not found"))))
    .then((markdown) => {
      const entries = readLogEntries(markdown);
      if (!entries.length) { showLogFallback(holder); return; }
      holder.replaceChildren(buildLogTable(entries));
      showLogUpdated(entries);
    })
    .catch(() => showLogFallback(holder));
}

// Starts the company page helpers once the page and the shared scripts are ready.
function startCompanyPage() {
  fillCompanyIcons();
  renderProjectLog();
}

startCompanyPage();
