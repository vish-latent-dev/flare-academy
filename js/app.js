// app.js: builds the parts every page shares: the landing page's top nav, the course
// frame (a sidebar or tab bar, and the streak, daily goal and XP at the top), the
// settings dialog and the footer. Lessons get no frame at all. Each page's own script
// then fills in that page's content. Owner: Member B.

// The course navigation (sidebar on computers, tab bar on phones). More holds the rest.
const APP_LINKS = [
  { page: "learn", label: "Path", href: "learn.html", icon: "path" },
  { page: "toolkit", label: "Toolkit", href: "toolkit.html", icon: "toolkit" },
  { page: "progress", label: "Progress", href: "progress.html", icon: "progress" }
];

// The landing page's few links: two jumps down the page, the learning path, and the two
// pages judges and teachers look for first (About and References).
const LANDING_LINKS = [
  { label: "How it works", href: "#how-it-works", jump: true },
  { label: "Skills", href: "#skills", jump: true },
  { label: "Your path", href: "learn.html" },
  { label: "About", href: "about.html" },
  { label: "References", href: "references.html" }
];


// The Resources menu: support pages that don't need a spot in the main row.
const RESOURCE_LINKS = [
  { page: "about", label: "About Flare", href: "about.html", note: "Who it’s for and how it works", icon: "info" },
  { page: "references", label: "References", href: "references.html", note: "Sources, credits and licenses", icon: "file" },
  { page: "help", label: "Help", href: "help.html", note: "How lessons, XP and saving work", icon: "question" },
  { page: "project-log", label: "Project log", href: "project-log.html", note: "How the site was built, by date", icon: "calendar" },
  { page: "privacy", label: "Privacy", href: "privacy.html", note: "What’s saved, and what never is", icon: "shield" },
  { page: "accessibility", label: "Accessibility", href: "accessibility.html", note: "How it works for every student", icon: "people" }
];

// The footer's three groups of links.
const FOOTER_GROUPS = [
  { title: "Learn", links: [{ label: "Your path", href: "learn.html" }, { label: "Toolkit", href: "toolkit.html" }, { label: "Progress", href: "progress.html" }, { label: "Help", href: "help.html" }] },
  { title: "Company", links: [{ label: "About Flare", href: "about.html" }, { label: "Project log", href: "project-log.html" }, { label: "Privacy", href: "privacy.html" }, { label: "Accessibility", href: "accessibility.html" }] },
  { title: "Sources", links: [{ label: "References", href: "references.html" }, { label: "Licenses", href: "references.html#licenses-title" }, { label: "How we used AI", href: "references.html#ai-title" }] }
];

const EMBER_IMAGE = "assets/phoenix.svg";  // a still Ember, used only if js/ember-art.js fails to load

// Each unit's symbol for its app-style icon (from js/icons.js). Its colour comes from the
// unit's number: --unit-N-a and --unit-N-b in css/styles.css.
const UNIT_SYMBOLS = { foundations: "chat", framework: "layers", delegation: "people", description: "pencil", discernment: "search", diligence: "shield", frontier: "trend" };

const SETTINGS_LIST = [
  { name: "tips", label: "Ember’s tips", help: "Ember offers at most one tip per page.", icon: "chat" },
  { name: "motion", label: "Animations", help: "Turn off to stop Ember’s movement and page animations. Your device’s reduced-motion setting does this too.", icon: "play" }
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
// Makes a unit's app-style icon: a glossy rounded tile in the unit's own colour with a white
// symbol, the same everywhere the unit appears. sizeClass is "unit-icon-sm" or "unit-icon-lg".
function makeUnitIcon(module, sizeClass) {
  const tile = makeElement("span", "unit-icon" + (sizeClass ? " " + sizeClass : ""));
  tile.dataset.unit = String(module.number);
  tile.setAttribute("aria-hidden", "true");
  if (typeof makeIcon === "function") tile.append(makeIcon(UNIT_SYMBOLS[module.id] || "sparkle", "unit-icon-glyph"));
  return tile;
}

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

// Decides which frame this page gets: "landing" (home.html, a top nav with no XP),
// "focus" (a lesson, quiz or activity takes over the screen, with no header) or "app"
// (the course pages: a sidebar on computers, a tab bar on phones, stats top right).
function getShell() {
  const page = document.body.dataset.page;
  if (document.body.dataset.shell === "focus" || page === "module") return "focus";
  if (page === "home") return "landing";
  return "app";
}

// Builds the header for this page's frame, and the course navigation on course pages.
function renderSiteHeader() {
  const shell = getShell();
  document.body.dataset.shell = shell;
  const header = document.getElementById("site-header");
  if (shell === "focus") {
    if (header) header.hidden = true;
    return;
  }
  if (!header) return;
  if (shell === "landing") renderLandingHeader(header);
  else renderAppShell(header);
  header.addEventListener("keydown", closeMenuOnEscape);
  document.addEventListener("click", closeResourcesOnOutsideClick);
  watchHeaderScroll(header);
  attachDock(header.querySelector(".site-nav .nav-list"), "x", ".nav-link");
  attachDock(document.querySelector(".app-nav-list"), "y", ".app-nav-link > .app-icon");   // the sidebar sits outside the header
}

// Names where one contents link sits against the section you're reading.
function getContentsState(index, here) {
  if (index < here) return "passed";
  if (index === here) return "here";
  return "ahead";
}

// Turns each "On this page" list into a branched menu: a trunk with a curved branch to every
// section, lit from the top down to the section you're reading as you scroll (styles.css).
function setupBranchedContents() {
  document.querySelectorAll(".company-toc ol, .help-toc ol").forEach((list) => {
    const links = Array.from(list.querySelectorAll("a[href^='#']"));
    const targets = links.map((link) => document.getElementById(link.getAttribute("href").slice(1)));
    if (!links.length || targets.some((target) => !target)) return;
    list.classList.add("branch-toc");
    let frame = 0;
    // Finds the last section whose heading has passed the reading line, and lights the path to it.
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      let here = 0;
      targets.forEach((target, index) => { if (target.getBoundingClientRect().top <= line) here = index; });
      links.forEach((link, index) => {
        link.parentElement.dataset.state = getContentsState(index, here);
        if (index === here) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    };
    window.addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
    update();
  });
}

// How far the dock's pull reaches from the pointer, in px, and the most a part grows.
const DOCK_REACH = 110;
const DOCK_BOOST = { x: 0.12, y: 0.28 };

// True when the dock effect may run: a mouse or trackpad, and motion allowed.
function dockAllowed() {
  const motion = typeof fxMotionAllowed === "function" ? fxMotionAllowed() : !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return motion && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

// Gives a row of navigation a smooth, magnetic dock feel, like the Mac's Dock: the part under
// the pointer grows a little, its neighbours grow less, and everything eases back when the
// pointer leaves. "x" is a row (the landing links), "y" a column (the sidebar's icons).
function attachDock(list, axis, selector) {
  if (!list || !dockAllowed()) return;
  let pointer = null;
  let frame = 0;
  // Sets each part's size from how close its centre is to the pointer (a smooth cosine falloff).
  const paint = () => {
    frame = 0;
    list.querySelectorAll(selector).forEach((part) => {
      const box = part.getBoundingClientRect();
      const centre = axis === "x" ? box.left + box.width / 2 : box.top + box.height / 2;
      const distance = pointer === null ? Infinity : Math.abs(pointer - centre);
      const pull = distance < DOCK_REACH ? (1 + Math.cos((Math.PI * distance) / DOCK_REACH)) / 2 : 0;
      part.style.setProperty("--dock", (pull * DOCK_BOOST[axis]).toFixed(3));
    });
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
  list.classList.add("dock", "dock-" + axis);
  list.addEventListener("pointermove", (event) => { pointer = axis === "x" ? event.clientX : event.clientY; schedule(); });
  list.addEventListener("pointerleave", () => { pointer = null; schedule(); });
}

// The landing page's floating pill: the brand, a few links into the page, and Start
// learning. No XP here: progress belongs to the course itself.
function renderLandingHeader(header) {
  header.dataset.tone = "paper";
  header.classList.add("is-landing");   // styles.css draws the landing header as a floating glass pill
  const menuButton = makeElement("button", "menu-button", "Menu");
  menuButton.type = "button";
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-controls", "site-nav");
  menuButton.addEventListener("click", toggleMenu);

  const end = makeElement("div", "header-end");
  const progress = makeElement("a", "header-link", "Your progress");
  progress.href = "progress.html";
  end.append(progress);
  const action = buildHeaderAction();
  if (action) end.append(action);
  end.append(menuButton);

  const row = makeElement("div", "header-row");
  row.append(buildBrand(), buildLandingNav(), end);
  header.replaceChildren(row);
  watchHeaderTone(header);
}

// The landing page's links: two jumps down the page and the learning path.
function buildLandingNav() {
  const nav = makeElement("nav", "site-nav");
  nav.id = "site-nav";
  nav.setAttribute("aria-label", "Main");
  const list = makeElement("ul", "nav-list");
  const action = getLearningAction();
  const ctaItem = makeElement("li", "nav-cta");
  const cta = makeElement("a", "button button-primary", action.label);
  cta.href = action.href;
  ctaItem.append(cta);
  list.append(ctaItem);
  LANDING_LINKS.forEach((link) => {
    const item = makeElement("li", link.jump ? "nav-jump" : "");
    const anchor = makeElement("a", "nav-link", link.label);
    anchor.href = link.href;
    item.append(anchor);
    list.append(item);
  });
  nav.append(list);
  return nav;
}

// While the landing header sits over a dark section (the hero, Ember's growth, the
// closing), it turns dark too; over the light sections it's light.
function watchHeaderTone(header) {
  const darkSections = Array.from(document.querySelectorAll("section.on-stage"));
  if (!darkSections.length) return;
  let waiting = false;
  const update = () => {
    waiting = false;
    const line = header.offsetHeight / 2 + 8;   // the middle of the pill
    const overDark = darkSections.some((section) => {
      const box = section.getBoundingClientRect();
      return box.top <= line && box.bottom >= line;
    });
    header.dataset.tone = overDark ? "stage" : "paper";
  };
  window.addEventListener("scroll", () => {
    if (!waiting) { waiting = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener("resize", update);
  update();
}

// The course frame: a slim top bar with the brand (on phones) and the stats, plus the
// course navigation, which is a sidebar on computers and a tab bar on phones.
function renderAppShell(header) {
  header.dataset.tone = "paper";
  const row = makeElement("div", "header-row app-bar");
  row.append(buildBrand(), makeElement("span", "app-bar-space"), buildProgressHud());
  header.replaceChildren(row);
  const nav = buildAppNav();
  document.body.insertBefore(nav, header);
}

// The course navigation: the brand, Path, Toolkit, Progress and More, then Ember's card.
function buildAppNav() {
  const nav = makeElement("nav", "app-nav");
  nav.id = "app-nav";
  nav.setAttribute("aria-label", "Course");
  const currentPage = document.body.dataset.page;
  const top = makeElement("div", "app-nav-brand");
  top.append(buildBrand());
  const list = makeElement("ul", "app-nav-list");
  APP_LINKS.forEach((link) => {
    const item = makeElement("li");
    const anchor = makeElement("a", "app-nav-link");
    anchor.href = link.href;
    anchor.append(makeIcon(link.icon, "app-icon"), makeElement("span", "app-nav-label", link.label));
    if (link.page === currentPage) anchor.setAttribute("aria-current", "page");
    item.append(anchor);
    list.append(item);
  });
  list.append(buildResourcesMenu(currentPage));
  nav.append(top, list, buildEmberCard());
  return nav;
}

// Ember's small card at the bottom of the sidebar: the stage and the XP to the next one.
function buildEmberCard() {
  const state = loadState();
  const stage = getStage(state);
  const next = getNextStage(state);
  const card = makeElement("a", "app-ember-card");
  card.href = "progress.html";
  const words = makeElement("span", "app-ember-words");
  words.append(
    makeElement("span", "app-ember-stage", "Ember is a " + stage.name),
    makeElement("span", "app-ember-next", getNextStageText(state))
  );
  card.append(makeEmberImage("app-ember-art", 44), words, makeMeter("meter app-ember-meter", next ? "XP toward " + next.name : "Ember is fully grown", getStagePercent(state), 100));
  return card;
}


// Builds the brand: the flame mark on its ivory tile and the Flare Academy wordmark.
// The wordmark comes in ink for ivory and in ivory for the dark stage; CSS shows one.
function buildBrand() {
  const brand = makeElement("a", "brand");
  brand.href = "home.html";
  brand.setAttribute("aria-label", SITE_CONFIG.siteName + ", home");
  const tile = makeElement("span", "brand-tile");
  tile.append(makeBrandImage("brand-mark", "flame-mark.webp"));
  brand.append(tile, makeBrandImage("brand-word brand-word-ink", "wordmark-ink.webp"), makeBrandImage("brand-word brand-word-ivory", "wordmark-ivory.webp"));
  return brand;
}

// Makes one decorative brand picture; the link around it carries the name for screen readers.
function makeBrandImage(className, fileName) {
  const image = makeElement("img", className);
  image.src = "assets/brand/" + fileName;
  image.alt = "";
  image.decoding = "async";
  return image;
}

// Finds where a returning student should pick up: the saved step if it isn't finished,
// otherwise the next open step in that module, otherwise the next open step anywhere.
// The path's "Up next" line follows the same order.
function getResumeAddress(state) {
  const saved = typeof state.lastLocation === "string" && state.lastLocation.startsWith("module.html?") ? state.lastLocation : "";
  if (saved) {
    const params = new URLSearchParams(saved.split("?")[1]);
    const module = MODULES.find((item) => item.id === params.get("id"));
    const stepId = params.get("step") || "lesson-1";
    if (module) {
      const done = stepId === "quiz" ? hasPassedQuiz(state, module.id)
        : (stepId === "activity" ? isActivityDone(state, module) : isLessonDone(state, module.id, stepId));
      if (!done) return saved;
      const open = getOpenStepInModule(state, module);
      if (open) return getStepAddress(module.id, open.stepId);
    }
  }
  const next = getNextStep(state);
  return next ? getStepAddress(next.module.id, next.stepId) : "";
}

// Picks the header's one primary action: continue where the student left off, start
// learning, or review the course once everything is done.
function getLearningAction() {
  const state = loadState();
  const resume = getResumeAddress(state);
  if (!resume) return { label: "Review the course", href: "learn.html" };
  const started = getXP(state) > 0 || Object.keys(state.quizBest).length > 0 || Boolean(state.lastLocation);
  return started ? { label: "Continue learning", href: resume } : { label: "Start learning", href: "learn.html" };
}

// Builds the landing header's one primary action: Start or Continue learning.
function buildHeaderAction() {
  const action = getLearningAction();
  const link = makeElement("a", "button button-primary header-cta", action.label);
  link.href = action.href;
  return link;
}

// Makes the small tinted tile that holds a menu or settings row's icon.
function makeMenuTile(icon) {
  const tile = makeElement("span", "menu-tile");
  tile.setAttribute("aria-hidden", "true");
  if (icon) tile.append(makeIcon(icon, "menu-tile-icon"));
  return tile;
}

// Makes a menu row's words: its name, and a short note under it.
function makeMenuWords(label, note) {
  const words = makeElement("span", "resources-words");
  words.append(makeElement("span", "resources-label", label), makeElement("span", "resources-note", note));
  return words;
}

// Builds the More disclosure: a button that opens References, Help and Settings.
function buildResourcesMenu(currentPage) {
  const item = makeElement("li", "nav-resources");
  const button = makeElement("button", "app-nav-link resources-button");
  button.append(makeIcon("more", "app-icon"), makeElement("span", "app-nav-label", "More"));
  button.type = "button";
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", "resources-menu");
  if (RESOURCE_LINKS.some((link) => link.page === currentPage)) button.setAttribute("aria-current", "true");
  button.addEventListener("click", () => setResourcesOpen(button.getAttribute("aria-expanded") !== "true"));

  const menu = makeElement("ul", "resources-menu");
  menu.id = "resources-menu";
  RESOURCE_LINKS.forEach((link) => {
    const row = makeElement("li");
    const anchor = makeElement("a", "resources-link");
    anchor.href = link.href;
    anchor.append(makeMenuTile(link.icon), makeMenuWords(link.label, link.note));
    if (link.page === currentPage) anchor.setAttribute("aria-current", "page");
    row.append(anchor);
    menu.append(row);
  });
  const settingsRow = makeElement("li");
  const settings = makeElement("button", "resources-link");
  settings.type = "button";
  settings.append(makeMenuTile("settings"), makeMenuWords("Settings", "Animations, Ember’s tips"));
  settings.addEventListener("click", () => { setResourcesOpen(false); openSettings(); });
  settingsRow.append(settings);
  menu.append(settingsRow);

  item.append(button, menu);
  item.addEventListener("focusout", (event) => {
    if (!item.contains(event.relatedTarget)) setResourcesOpen(false);
  });
  return item;
}

// Opens or closes the Resources menu.
function setResourcesOpen(open) {
  const button = document.querySelector(".resources-button");
  if (!button) return;
  button.setAttribute("aria-expanded", String(open));
  button.closest(".nav-resources").dataset.open = String(open);
}

// Closes the Resources menu when the student clicks anywhere outside it.
function closeResourcesOnOutsideClick(event) {
  const holder = document.querySelector(".nav-resources");
  if (holder && holder.dataset.open === "true" && !holder.contains(event.target)) setResourcesOpen(false);
}

// Marks the header once the page has scrolled, so the floating pill turns more solid.
function watchHeaderScroll(header) {
  let waiting = false;
  const update = () => {
    waiting = false;
    header.dataset.scrolled = String(window.scrollY > 8);
  };
  window.addEventListener("scroll", () => {
    if (!waiting) { waiting = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}

// True when the browser animates between pages by itself (cross-document View Transitions).
function hasPageTransitions() {
  return "onpagereveal" in window && location.protocol !== "file:";
}

// Checks whether a click on a link should get our fade-out before the next page opens:
// a plain left click on a link to another page of this site.
function isPageChangeClick(event, link) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (!link || link.target === "_blank" || link.hasAttribute("download")) return false;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || url.protocol !== location.protocol) return false;
  return url.pathname !== location.pathname || url.search !== location.search;
}

// In browsers without View Transitions, fades the page out for a moment before the next one opens.
function smoothPageExits() {
  if (hasPageTransitions()) return;
  document.addEventListener("click", (event) => {
    const link = event.target.closest && event.target.closest("a[href]");
    if (!isPageChangeClick(event, link) || !motionIsOn()) return;
    event.preventDefault();
    document.documentElement.classList.add("page-leaving");
    setTimeout(() => { location.href = link.href; }, 180);
  });
  // Coming back with the Back button shows the page again instead of a faded one.
  window.addEventListener("pageshow", () => document.documentElement.classList.remove("page-leaving"));
}

// True unless the device asks for reduced motion or the student turned animations off.
function motionIsOn() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// Builds the stats at the top right of the course: the streak (keeping Ember's fire
// alight), today's goal ring (the fuel) and total XP (the flame), with Ember's stage bar.
function buildProgressHud() {
  const state = loadState();
  const stats = makeElement("ul", "app-stats");
  stats.id = "progress-hud";
  stats.dataset.tour = "stats";   // the walkthrough's first stop
  stats.setAttribute("aria-label", "Your progress");
  if (typeof getStreak === "function") stats.append(buildStreakStat(getStreak(state)));
  if (typeof getTodayXP === "function" && typeof getDailyGoal === "function") stats.append(buildGoalStat(getTodayXP(state), getDailyGoal(state)));
  stats.append(buildXpStat(state));
  return stats;
}

// The streak: a flame and the number of days in a row. Grey until today or yesterday had XP.
function buildStreakStat(streak) {
  const item = makeElement("li", "stat stat-streak");
  item.dataset.lit = String(streak > 0);
  item.title = streak ? streak + "-day streak: keep Ember’s fire lit" : "Earn XP today to light your streak";
  item.append(makeIcon("fire", "flame-icon"), makeElement("span", "stat-number", String(streak)), makeElement("span", "visually-hidden", streak === 1 ? " day in a row" : " days in a row"));
  return item;
}

// Today's goal as a ring that fills with the XP earned today.
function buildGoalStat(todayXP, goal) {
  const item = makeElement("li", "stat stat-goal");
  const share = Math.min(1, goal ? todayXP / goal : 0);
  item.dataset.done = String(share >= 1);
  item.title = "Today: " + todayXP + " of " + goal + " XP, your daily goal";
  const svgNS = "http://www.w3.org/2000/svg";
  const ring = document.createElementNS(svgNS, "svg");
  ring.setAttribute("viewBox", "0 0 24 24");
  ring.setAttribute("aria-hidden", "true");
  ring.setAttribute("class", "goal-ring");
  const track = document.createElementNS(svgNS, "circle");
  const fill = document.createElementNS(svgNS, "circle");
  [track, fill].forEach((circle) => {
    circle.setAttribute("cx", "12");
    circle.setAttribute("cy", "12");
    circle.setAttribute("r", "9");
  });
  track.setAttribute("class", "goal-ring-track");
  fill.setAttribute("class", "goal-ring-fill");
  fill.setAttribute("pathLength", "100");
  fill.style.strokeDasharray = (share * 100).toFixed(1) + " 100";
  ring.append(track, fill);
  item.append(ring, makeElement("span", "stat-number", todayXP + "/" + goal), makeElement("span", "visually-hidden", " XP today, your daily goal"));
  return item;
}

// Total XP with a small Ember and the bar to Ember's next stage. Opens Your journey.
function buildXpStat(state) {
  const stage = getStage(state);
  const nextStage = getNextStage(state);
  const xp = getXP(state);
  const feathers = getModuleBadges(state).filter((badge) => badge.earned).length;
  const item = makeElement("li", "stat stat-xp");
  const hud = makeElement("a", "hud");
  hud.href = "progress.html";
  const toNext = ", " + getNextStageText(state).toLowerCase();
  hud.setAttribute("aria-label", "Your journey: " + xp + " XP. Ember is a " + stage.name + toNext + ". " + feathers + " of " + MODULES.length + " feathers.");
  hud.title = "Ember is a " + stage.name + (nextStage ? ". Next: " + nextStage.name + " (" + getStageGoalText(nextStage).toLowerCase() + ")" : "");
  const text = makeElement("span", "hud-text");
  text.append(makeElement("span", "hud-xp", xp + " XP"), makeMeter("meter hud-meter", nextStage ? "XP toward " + nextStage.name : "Ember is fully grown", getStagePercent(state), 100));
  hud.append(makeEmberImage("hud-ember", 30), text);
  item.append(hud);
  return item;
}


// Redraws the progress display, the stage glow and every Ember after the student earns something.
function refreshProgressHud() {
  const oldHud = document.getElementById("progress-hud");
  if (oldHud) oldHud.replaceWith(buildProgressHud());
  const oldCard = document.querySelector(".app-ember-card");
  if (oldCard) oldCard.replaceWith(buildEmberCard());
  applyStage();
  if (typeof updateEmbers === "function") updateEmbers();
}

// Opens or closes the page links on phones and tablets.
function toggleMenu() {
  const header = document.getElementById("site-header");
  const button = header.querySelector(".menu-button");
  const isOpen = header.dataset.menuOpen === "true";
  header.dataset.menuOpen = String(!isOpen);
  button.setAttribute("aria-expanded", String(!isOpen));
  button.textContent = isOpen ? "Menu" : "Close";
}

// Escape closes the Resources menu or the phone menu and puts focus back on its button.
function closeMenuOnEscape(event) {
  if (event.key !== "Escape") return;
  const header = document.getElementById("site-header");
  const resources = header.querySelector(".nav-resources");
  if (resources && resources.dataset.open === "true") {
    setResourcesOpen(false);
    header.querySelector(".resources-button").focus();
    return;
  }
  if (header.dataset.menuOpen !== "true") return;
  toggleMenu();
  header.querySelector(".menu-button").focus();
}

// Builds the footer: the brand and a short promise, three groups of links, the team
// line and licenses, and the oversized engraved wordmark as the page's base.
function renderFooter() {
  const footer = document.getElementById("site-footer");
  if (!footer) return;
  if (getShell() === "focus") { footer.hidden = true; return; }
  const teamId = SITE_CONFIG.teamId ? "Team ID " + SITE_CONFIG.teamId : "Team ID pending";

  const brandBlock = makeElement("div", "footer-brand");
  brandBlock.append(
    buildBrand(),
    makeElement("p", "footer-promise", "A free course in AI fluency for grades 9 to 12. Runs in your browser, with no account and no live AI.")
  );

  const groups = makeElement("nav", "footer-groups");
  groups.setAttribute("aria-label", "Footer");
  FOOTER_GROUPS.forEach((group) => groups.append(buildFooterGroup(group.title, group.links)));
  groups.append(buildFooterGroup("Built for", [{ label: "TSA High School Webmaster" }, { label: "2027 competition" }, { label: teamId }]));

  const top = makeElement("div", "footer-top");
  top.append(brandBlock, groups);

  // The bottom row, like a product site's: copyright, the one honest line, privacy, credits
  const legal = makeElement("div", "footer-legal");
  legal.append(
    makeElement("p", "", "© " + new Date().getFullYear() + " " + SITE_CONFIG.siteName),
    makeElement("p", "", "A student project, not endorsed by TSA, any school or any AI company."),
    makeElement("p", "", "Privacy: everything stays in this browser."),
    makeElement("p", "", "Icons by Pikaicons. Lessons CC BY-NC-SA 4.0.")
  );

  // The name, huge and faded, pressed into the bottom of the page
  const word = makeElement("div", "footer-word");
  word.setAttribute("aria-hidden", "true");
  word.append(makeBrandImage("footer-word-image", "wordmark-ivory.webp"));

  const inner = makeElement("div", "footer-inner");
  inner.append(top, legal);
  footer.replaceChildren(inner, word);
}

// Builds one footer column: a heading and its links (or plain lines when an item has no link).
function buildFooterGroup(title, items) {
  const block = makeElement("div", "footer-group");
  const list = makeElement("ul");
  items.forEach((item) => {
    const row = makeElement("li");
    if (item.href) {
      const anchor = makeElement("a", "", item.label);
      anchor.href = item.href;
      row.append(anchor);
    } else {
      row.append(makeElement("span", "footer-fact", item.label));
    }
    list.append(row);
  });
  block.append(makeElement("h2", "footer-heading", title), list);
  return block;
}

// After the opening plays, the next page fades in from ivory and Ember waves hello.
function greetAfterOpening() {
  let arrived = false;
  try {
    arrived = sessionStorage.getItem("flareAcademy.arrived") === "1";
    if (arrived) sessionStorage.removeItem("flareAcademy.arrived");
  } catch (error) {
    // Session storage is blocked; there is nothing to greet.
  }
  if (!arrived) return;
  document.documentElement.classList.add("arrived");
  if (typeof setPhoenixState === "function") setTimeout(() => setPhoenixState("welcome"), 300);
}

// Applies saved settings to the whole page: motion on or off. (An older "minimize Ember"
// switch was removed; a saved value for it stays in the record and is simply ignored.)
function applySettings() {
  const settings = loadState().settings;
  document.documentElement.dataset.motion = settings.motion ? "on" : "off";
}

// Sets the sky for Ember's current stage: night at Spark, sunrise at Phoenix.
function applyStage() {
  document.documentElement.dataset.stage = String(getStage(loadState()).number);
}

// Builds one settings row: its icon, its name and what it does, and an on/off switch that
// saves as soon as it changes.
function buildSettingRow(setting) {
  const row = makeElement("div", "setting");
  const input = makeElement("input", "setting-switch");
  input.type = "checkbox";
  input.setAttribute("role", "switch");
  input.id = "setting-" + setting.name;
  input.dataset.setting = setting.name;
  input.setAttribute("aria-describedby", "setting-help-" + setting.name);
  input.addEventListener("change", () => {
    updateSetting(setting.name, input.checked);
    applySettings();
  });
  const words = makeElement("div", "setting-words");
  const label = makeElement("label", "", setting.label);
  label.htmlFor = input.id;
  const help = makeElement("p", "", setting.help);
  help.id = "setting-help-" + setting.name;
  words.append(label, help);
  row.append(makeMenuTile(setting.icon), words, input);
  return row;
}

// Builds the settings dialog: a title, then one row per setting in a soft well, then Done.
function buildSettingsDialog() {
  const dialog = makeElement("dialog", "settings-dialog");
  dialog.id = "settings-dialog";
  dialog.setAttribute("aria-labelledby", "settings-title");

  const title = makeElement("h2", "", "Settings");
  title.id = "settings-title";
  const list = makeElement("div", "settings-list");
  SETTINGS_LIST.forEach((setting) => list.append(buildSettingRow(setting)));
  dialog.append(title, makeElement("p", "settings-note", "Saved in this browser."), list);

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

// Wraps a button's words in .button-label so the hover can slide them aside (styles.css,
// section 6). Buttons that also hold an icon or another element are left as they are.
function wrapButtonLabel(button) {
  if (button.querySelector(".button-label")) return;
  const words = Array.from(button.childNodes);
  if (!words.length || words.some((node) => node.nodeType !== Node.TEXT_NODE)) return;
  const label = makeElement("span", "button-label");
  label.append(...words);
  button.append(label);
}

// Wraps every .button's words now, and again whenever a script adds a button or rewrites its words.
function setupHoverButtons() {
  document.querySelectorAll(".button").forEach(wrapButtonLabel);
  new MutationObserver((changes) => {
    changes.forEach((change) => {
      if (change.target.classList && change.target.classList.contains("button")) wrapButtonLabel(change.target);
      change.addedNodes.forEach((node) => {
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        if (node.classList.contains("button")) wrapButtonLabel(node);
        node.querySelectorAll(".button").forEach(wrapButtonLabel);
      });
    });
  }).observe(document.body, { childList: true, subtree: true });
}

// Builds everything every page shares, in order.
function startSharedLayout() {
  setupHoverButtons();
  applySettings();
  applyStage();
  renderSiteHeader();
  setupBranchedContents();
  renderFooter();
  showStorageMessage();
  if (typeof startEmber === "function") startEmber();
  greetAfterOpening();
  smoothPageExits();
}

startSharedLayout();
