// app.js: builds the parts every page shares (the navigation with the progress
// display, the settings dialog and the footer). Each page's own script then
// fills in that page's content. Owner: Member B.

const NAV_LINKS = [
  { page: "home", label: "Home", href: "index.html" },
  { page: "learn", label: "Learn", href: "learn.html" },
  { page: "toolkit", label: "Toolkit", href: "toolkit.html" },
  { page: "progress", label: "Progress", href: "progress.html" },
  { page: "references", label: "References", href: "references.html" },
  { page: "help", label: "Help", href: "help.html" }
];

const EMBER_IMAGE = "assets/phoenix.svg";  // a still Ember, used only if js/ember-art.js fails to load

const SETTINGS_LIST = [
  { name: "tips", label: "Ember's tips", help: "Ember offers at most one tip per page." },
  { name: "motion", label: "Animations", help: "Turn off to stop Ember's movement and page animations. Your device's reduced-motion setting does this too." },
  { name: "emberMinimized", label: "Minimize Ember", help: "Keeps Ember small and out of the way." }
];

// Makes an element with an optional class and text. Text always goes in as
// textContent, so nothing stored or typed can ever run as code.
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

// Makes a decorative Ember that screen readers skip. Uses the live Ember from
// phoenix.js when it's loaded; otherwise the placeholder picture.
// A class sets the size through CSS; without one, size sets it directly.
function makeEmberImage(className, size, fixedStage) {
  if (typeof createEmber === "function") {
    const ember = createEmber(fixedStage);
    if (className) ember.classList.add(className);
    else ember.style.width = size + "px";
    return ember;
  }
  const image = makeElement("img", className);
  image.src = EMBER_IMAGE;
  image.alt = "";
  image.width = size;
  image.height = size;
  return image;
}

// Builds a status line: icon, word and detail, so color is never the only clue.
function buildStatusLine(status) {
  const line = makeElement("p", "status status-" + status.kind);
  const icon = makeElement("span", "status-icon", status.icon);
  icon.setAttribute("aria-hidden", "true");
  line.append(icon, makeElement("span", "", status.word));
  if (status.detail) line.append(makeElement("span", "status-detail", "(" + status.detail + ")"));
  return line;
}

// Builds a progress bar that screen readers read as "now of max", like 2 of 5 steps.
function makeMeter(className, label, now, max) {
  const meter = makeElement("span", className);
  meter.setAttribute("role", "progressbar");
  meter.setAttribute("aria-label", label);
  meter.setAttribute("aria-valuemin", "0");
  meter.setAttribute("aria-valuemax", String(max));
  meter.setAttribute("aria-valuenow", String(now));
  const fill = makeElement("span", "meter-fill");
  fill.style.width = (max ? (now / max) * 100 : 0) + "%";
  meter.append(fill);
  return meter;
}

// Makes a button with a class, text and click action.
function makeButton(className, text, onClick) {
  const button = makeElement("button", className, text);
  button.type = "button";
  if (onClick) button.addEventListener("click", onClick);
  return button;
}

// Finds a source by its id in SOURCES (from sources.js), or null if it isn't there.
function findSource(sourceId) {
  if (typeof SOURCES === "undefined") return null;
  return SOURCES.find((source) => source.id === sourceId) || null;
}

// Builds one APA citation: the title in italics and the link at the end.
function buildCitation(source) {
  const citation = makeElement("span", "citation");
  citation.append(document.createTextNode(source.lead + " "), makeElement("i", "", source.title), document.createTextNode(source.tail + " "));
  if (/^https?:\/\//.test(source.url)) {
    const link = makeElement("a", "", source.url);
    link.href = source.url;
    link.rel = "noopener";
    citation.append(link);
  }
  return citation;
}

// Builds the site header: logo, progress display, page links and buttons.
function renderSiteHeader() {
  const header = document.getElementById("site-header");
  if (!header) return;

  const brand = makeElement("a", "brand");
  brand.href = "index.html";
  const flame = makeElement("span", "brand-flame");
  flame.setAttribute("aria-hidden", "true");
  brand.append(flame, makeElement("span", "", SITE_CONFIG.siteName));

  const tools = makeElement("div", "header-tools");
  const settingsButton = makeElement("button", "header-button settings-button", "Settings");
  settingsButton.type = "button";
  settingsButton.addEventListener("click", openSettings);
  const menuButton = makeElement("button", "header-button menu-button", "Menu");
  menuButton.type = "button";
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-controls", "site-nav");
  menuButton.addEventListener("click", toggleMenu);
  tools.append(settingsButton, menuButton);

  header.replaceChildren(brand, buildProgressHud(), buildSiteNav(), tools);
  header.addEventListener("keydown", closeMenuOnEscape);
}

// Builds the list of page links and marks the page you're on.
function buildSiteNav() {
  const nav = makeElement("nav", "site-nav");
  nav.id = "site-nav";
  nav.setAttribute("aria-label", "Main");
  const list = makeElement("ul");
  const currentPage = document.body.dataset.page;

  NAV_LINKS.forEach((link) => {
    const item = makeElement("li");
    const anchor = makeElement("a", "nav-link", link.label);
    anchor.href = link.href;
    if (link.page === currentPage) anchor.setAttribute("aria-current", "page");
    if (currentPage === "module" && link.page === "learn") anchor.setAttribute("aria-current", "true");
    item.append(anchor);
    list.append(item);
  });

  // On phones the header has no room for Settings, so it also lives at the end of the menu.
  const settingsItem = makeElement("li", "nav-settings");
  const settingsButton = makeElement("button", "nav-link", "Settings");
  settingsButton.type = "button";
  settingsButton.addEventListener("click", openSettings);
  settingsItem.append(settingsButton);
  list.append(settingsItem);

  nav.append(list);
  return nav;
}

// Builds the progress display: mini Ember, stage, XP bar, feathers and Aha cards.
function buildProgressHud() {
  const state = loadState();
  const stage = getStage(state);
  const nextStage = getNextStage(state);
  const feathers = getModuleBadges(state).filter((badge) => badge.earned).length;
  const ahaCards = getAhaCards(state).filter((card) => card.earned).length;

  const hud = makeElement("a", "hud");
  hud.id = "progress-hud";
  hud.href = "progress.html";
  hud.setAttribute("aria-label", "Your progress: Ember is a " + stage.name + ", " + getXP(state) + " XP, " + feathers + " of " + MODULES.length + " feathers, " + ahaCards + " of " + getLessonCount() + " Aha cards");

  const text = makeElement("span", "hud-text");
  const stageLine = makeElement("span", "hud-stage");
  stageLine.append(makeElement("span", "hud-stage-name", stage.name + " "), makeElement("span", "hud-xp", getXP(state) + " XP"));

  const meterLabel = nextStage ? "XP toward " + nextStage.name : "Ember is fully grown";
  const meter = makeMeter("meter", meterLabel, getStagePercent(state), 100);

  const counts = makeElement("span", "hud-counts", feathers + " of " + MODULES.length + " feathers, " + ahaCards + " of " + getLessonCount() + " Aha cards");
  text.append(stageLine, meter, counts);
  hud.append(makeEmberImage("hud-ember", 40), text);
  return hud;
}

// Redraws the progress display, the sky and every Ember after the student earns something.
function refreshProgressHud() {
  const oldHud = document.getElementById("progress-hud");
  if (oldHud) oldHud.replaceWith(buildProgressHud());
  applyStage();
  if (typeof updateEmbers === "function") updateEmbers();
}

// Opens or closes the page links on phones.
function toggleMenu() {
  const header = document.getElementById("site-header");
  const button = header.querySelector(".menu-button");
  const isOpen = header.dataset.menuOpen === "true";
  header.dataset.menuOpen = String(!isOpen);
  button.setAttribute("aria-expanded", String(!isOpen));
}

// Closes the phone menu when Escape is pressed and puts focus back on the Menu button.
function closeMenuOnEscape(event) {
  const header = document.getElementById("site-header");
  if (event.key !== "Escape" || header.dataset.menuOpen !== "true") return;
  toggleMenu();
  header.querySelector(".menu-button").focus();
}

// Builds the footer: site name, team ID, disclaimer and licenses.
function renderFooter() {
  const footer = document.getElementById("site-footer");
  if (!footer) return;
  const teamId = SITE_CONFIG.teamId ? "Team ID " + SITE_CONFIG.teamId : "Team ID pending";

  const licenseLine = makeElement("p", "", "Lesson content: CC BY-NC-SA 4.0. Code: MIT License. ");
  const licenseLink = makeElement("a", "", "Sources and licenses");
  licenseLink.href = "references.html";
  licenseLine.append(licenseLink);

  footer.replaceChildren(
    makeElement("p", "", SITE_CONFIG.siteName + ". " + teamId + "."),
    makeElement("p", "", "A student project for the TSA Webmaster event, not endorsed by TSA, any school or any AI company named on this site."),
    licenseLine
  );
}

// Applies saved settings to the whole page: motion on or off, Ember shown or minimized.
function applySettings() {
  const settings = loadState().settings;
  document.documentElement.dataset.motion = settings.motion ? "on" : "off";
  document.documentElement.dataset.ember = settings.emberMinimized ? "minimized" : "shown";
}

// Sets the sky for Ember's current stage: night at Spark, sunrise at Phoenix.
function applyStage() {
  document.documentElement.dataset.stage = String(getStage(loadState()).number);
}

// Builds the settings dialog: one switch per setting, saved as soon as it changes.
function buildSettingsDialog() {
  const dialog = makeElement("dialog");
  dialog.id = "settings-dialog";
  dialog.setAttribute("aria-labelledby", "settings-title");

  const title = makeElement("h2", "", "Settings");
  title.id = "settings-title";
  dialog.append(title, makeElement("p", "", "Saved in this browser."));

  SETTINGS_LIST.forEach((setting) => {
    const row = makeElement("div", "setting");
    const input = makeElement("input");
    input.type = "checkbox";
    input.id = "setting-" + setting.name;
    input.dataset.setting = setting.name;
    input.addEventListener("change", () => {
      updateSetting(setting.name, input.checked);
      applySettings();
    });
    const label = makeElement("label", "", setting.label);
    label.htmlFor = input.id;
    row.append(label, makeElement("p", "", setting.help), input);
    dialog.append(row);
  });

  const actions = makeElement("div", "dialog-actions");
  const doneButton = makeElement("button", "button button-primary", "Done");
  doneButton.type = "button";
  doneButton.addEventListener("click", () => dialog.close());
  actions.append(doneButton);
  dialog.append(actions);
  return dialog;
}

// Opens the settings dialog, building it the first time and showing the saved choices.
function openSettings() {
  let dialog = document.getElementById("settings-dialog");
  if (!dialog) {
    dialog = buildSettingsDialog();
    document.body.append(dialog);
  }
  const settings = loadState().settings;
  dialog.querySelectorAll("input[data-setting]").forEach((input) => {
    input.checked = Boolean(settings[input.dataset.setting]);
  });
  dialog.showModal();
}

// Shows a short message, like "+10 XP", that screen readers announce politely.
function showToast(message) {
  const region = document.getElementById("toast-region");
  if (!region) return;
  const toast = makeElement("p", "toast", message);
  region.append(toast);
  setTimeout(() => toast.remove(), 3200);
}

// Shows a warning at the top of the page if saving failed or a save was damaged.
function showStorageMessage() {
  const message = takeStorageMessage();
  const main = document.getElementById("main");
  if (!message || !main) return;
  const notice = makeElement("p", "notice", message);
  notice.setAttribute("role", "status");
  main.prepend(notice);
}

// Builds everything every page shares, in order.
function startSharedLayout() {
  applySettings();
  applyStage();
  renderSiteHeader();
  renderFooter();
  showStorageMessage();
  if (typeof startEmber === "function") startEmber();
}

startSharedLayout();
