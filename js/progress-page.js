// progress-page.js: draws the Progress page (progress.html) as Ember's profile: how grown
// Ember is, your numbers, this week's streak, the feathers in Ember's tail and the key
// ideas you have collected. Every number comes from progress.js, the same place the
// header reads, so the two always agree. Owner: Member B.

const RING_RADIUS = 46;                                  // the stage ring around Ember, in SVG units
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;           // the ring's full outline length
const SVG_NS = "http://www.w3.org/2000/svg";

// True when the student allows animation (device setting and our Animations switch).
function profileMotionAllowed() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// Writes "1 day" or "3 days", depending on the number.
function profilePlural(number, word) {
  return number + " " + word + (number === 1 ? "" : "s");
}

// Makes one SVG element with the given attributes.
function makeSvgPart(tag, attributes) {
  const part = document.createElementNS(SVG_NS, tag);
  Object.entries(attributes).forEach(([name, value]) => part.setAttribute(name, value));
  return part;
}

// Draws a small flame icon. Lit flames are filled with fire; unlit ones are an outline.
function makeFlameIcon(className) {
  const svg = makeSvgPart("svg", { viewBox: "0 0 24 32", class: className, "aria-hidden": "true", focusable: "false" });
  svg.append(
    makeSvgPart("path", { class: "flame-body", d: "M12 1C14 7 21 10.5 21 19.5C21 26 17 31 12 31C7 31 3 26 3 19.5C3 14 6.5 11.5 8 7.5C9.5 11 10.5 12.5 12 13C12 9 11 5 12 1Z" }),
    makeSvgPart("path", { class: "flame-core", d: "M12 15C13.5 18.5 16.5 20 16.5 24C16.5 27 14.5 29 12 29C9.5 29 7.5 27 7.5 24C7.5 21.5 9 20 10 18C10.8 19.5 11.4 20 12 20.2C12 18.4 11.6 16.8 12 15Z" })
  );
  return svg;
}

/* ---------- The profile at the top ---------- */

// Describes the next real step: its button words, its title and the XP it gives.
function describeNextStep(nextStep) {
  const module = nextStep.module;
  const href = getStepAddress(module.id, nextStep.stepId);
  if (nextStep.kind === "lesson") {
    const index = module.lessons.findIndex((lesson) => lesson.id === nextStep.stepId);
    const number = module.number + "." + (index + 1);
    return { action: "Start lesson " + number, title: module.lessons[index].title, xp: XP_PER_LESSON, href };
  }
  if (nextStep.kind === "activity") {
    return { action: "Start the " + module.activity.title, title: "Module " + module.number + " activity", xp: XP_PER_ACTIVITY, href };
  }
  return { action: "Take the Module " + module.number + " quiz", title: "Pass with 4 of 5", xp: XP_PER_QUIZ_PASS, href };
}

// Draws the ring around Ember: a faint track and a fire-coloured arc that fills to the next stage.
function buildStageRing(percent) {
  const svg = makeSvgPart("svg", { viewBox: "0 0 100 100", class: "stage-ring", "aria-hidden": "true", focusable: "false" });
  const fill = makeSvgPart("circle", { class: "stage-ring-fill", cx: "50", cy: "50", r: String(RING_RADIUS) });
  fill.style.setProperty("--ring-length", RING_LENGTH.toFixed(2));
  fill.style.setProperty("--ring-gap", (RING_LENGTH * (1 - percent / 100)).toFixed(2));
  svg.append(makeSvgPart("circle", { class: "stage-ring-track", cx: "50", cy: "50", r: String(RING_RADIUS) }), fill);
  return svg;
}

// Puts a live Ember inside the stage ring, standing on a glowing hearth, and lets it look around.
function renderProfileEmber(state) {
  const box = document.getElementById("profile-ember");
  if (!box) return;
  const ember = makeEmberImage("profile-ember-art", 260);
  box.replaceChildren(buildStageRing(getStagePercent(state)), makeElement("span", "profile-hearth"), ember);
  if (typeof attachEmberInteractions === "function") attachEmberInteractions(ember);
  if (typeof startAmbientEmbers === "function" && profileMotionAllowed()) startAmbientEmbers(document.querySelector(".profile-hero"));
}

// Writes the heading and the line under it from Ember's stage and the XP still to go.
function renderProfileWords(state) {
  const stage = getStage(state);
  const next = getNextStage(state);
  document.getElementById("page-title").textContent = "Ember is a " + stage.name;
  const lead = document.getElementById("profile-lead");
  if (!next) lead.textContent = "Fully grown and wrapped in fire. Every lesson is still here to review.";
  else if (getXP(state) === 0) lead.textContent = "Every lesson you finish feeds Ember's fire. " + getStageMinXP(next) + " XP grows Ember into a " + next.name + ".";
  else lead.textContent = (getStageMinXP(next) - getXP(state)) + " more XP and Ember becomes a " + next.name + ": " + next.change.charAt(0).toLowerCase() + next.change.slice(1) + ".";
}

// Builds one number tile: an icon, the number and what it counts.
function buildStatTile(kind, value, label) {
  const tile = makeElement("li", "pstat-tile pstat-" + kind);
  const number = makeElement("span", "pstat-number", String(value));
  if (typeof value === "number") number.dataset.countTo = String(value);
  tile.append(makeStatIcon(kind), number, makeElement("span", "pstat-label", label));
  return tile;
}

// Picks the icon for a number tile: a flame for the streak, a spark for XP, a feather for feathers.
function makeStatIcon(kind) {
  if (kind === "streak") return makeFlameIcon("pstat-icon");
  if (kind === "feathers") {
    const feather = makeFeatherIcon(0, true);
    feather.classList.add("pstat-icon");
    return feather;
  }
  const svg = makeSvgPart("svg", { viewBox: "0 0 24 24", class: "pstat-icon", "aria-hidden": "true", focusable: "false" });
  const shape = kind === "today"
    ? makeSvgPart("circle", { cx: "12", cy: "12", r: "8.5", class: "pstat-icon-ring" })
    : makeSvgPart("path", { d: "M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4Z", class: "pstat-icon-spark" });
  svg.append(shape);
  return svg;
}

// Fills the four number tiles: day streak, total XP, today's XP against the goal, and feathers.
function renderProfileStats(state) {
  const list = document.getElementById("profile-stats");
  if (!list) return;
  const badges = getModuleBadges(state);
  const today = getTodayXP(state);
  const goal = getDailyGoal(state);
  list.replaceChildren(
    buildStatTile("streak", getStreak(state), "day streak"),
    buildStatTile("xp", getXP(state), "total XP"),
    buildStatTile("today", Math.min(today, goal) + "/" + goal, today >= goal ? "daily goal met" : "XP today"),
    buildStatTile("feathers", badges.filter((badge) => badge.earned).length + "/" + badges.length, "feathers")
  );
}

// Shows the one next step as a big button, or a calm note when everything is done.
function renderProfileNext(state) {
  const box = document.getElementById("profile-next");
  if (!box) return;
  const nextStep = getNextStep(state);
  if (!nextStep) {
    const review = makeElement("a", "button button-glass", "Review any lesson");
    review.href = "learn.html";
    box.replaceChildren(review);
    return;
  }
  const info = describeNextStep(nextStep);
  const button = makeElement("a", "button button-gold button-large", info.action);
  button.href = info.href;
  const note = makeElement("p", "profile-next-note");
  note.append(makeElement("span", "", info.title), makeElement("span", "profile-next-xp", "+" + info.xp + " XP"));
  box.replaceChildren(button, note);
}

// Draws all five stages as Embers that grow left to right, lit up to where Ember is now.
function renderStageTrack(state) {
  const track = document.getElementById("stage-track");
  if (!track) return;
  const xp = getXP(state);
  const current = getStage(state);
  track.style.setProperty("--track-fill", String((current.number - 1) / (STAGES.length - 1)));
  track.replaceChildren(...STAGES.map((stage) => {
    const reached = xp >= getStageMinXP(stage);
    const item = makeElement("li", "stage-stop");
    item.dataset.reached = String(reached);
    if (stage.number === current.number) item.setAttribute("aria-current", "step");
    const art = makeElement("span", "stage-stop-art");
    art.append(makeEmberImage("stage-stop-ember", 72, stage.number));
    item.append(art, makeElement("span", "stage-stop-name", stage.name),
      makeElement("span", "stage-stop-xp", getStageMinXP(stage) + " XP"),
      makeElement("span", "visually-hidden", stage.number === current.number ? ", Ember is here" : reached ? ", reached" : ", not yet"));
    return item;
  }));
}

/* ---------- This week ---------- */

// Draws this week as seven flames, lit on days with XP, plus today's goal ring.
function renderWeek(state) {
  const body = document.getElementById("week-body");
  const note = document.getElementById("week-note");
  if (!body) return;
  const streak = getStreak(state);
  if (note) note.textContent = streak ? profilePlural(streak, "day") + " in a row" : "No streak yet";

  const days = makeElement("ol", "week-days");
  days.setAttribute("aria-label", "The last seven days");
  getWeekDays(state).forEach((day, index) => {
    const item = makeElement("li", "week-day");
    item.dataset.done = String(day.done);
    item.dataset.today = String(day.isToday);
    item.style.setProperty("--day-index", String(index));
    item.append(makeFlameIcon("week-flame"), makeElement("span", "week-letter", day.letter),
      makeElement("span", "visually-hidden", (day.isToday ? "Today, " : day.name + ", ") + (day.done ? "XP earned" : "no XP")));
    days.append(item);
  });

  body.replaceChildren(buildStreakWords(state, streak), days, buildGoalRing(state));
}

// Says what the streak means today: keep it going, or light the first flame.
function buildStreakWords(state, streak) {
  const box = makeElement("div", "streak-words");
  const big = makeElement("p", "streak-number");
  big.append(makeElement("span", "streak-count", String(streak)), makeElement("span", "streak-unit", streak === 1 ? " day" : " days"));
  let line = "Finish one lesson today to light your first flame.";
  if (streak && getTodayXP(state) > 0) line = "Today's flame is lit. Come back tomorrow to keep it burning.";
  else if (streak) line = "Earn any XP today to keep the streak alive.";
  box.append(big, makeElement("p", "streak-line", line));
  return box;
}

// Draws today's goal as a ring that fills with the XP earned today.
function buildGoalRing(state) {
  const goal = getDailyGoal(state);
  const today = Math.min(getTodayXP(state), goal);
  const box = makeElement("div", "today-ring");
  box.setAttribute("role", "progressbar");
  box.setAttribute("aria-label", "Today's goal");
  box.setAttribute("aria-valuemin", "0");
  box.setAttribute("aria-valuemax", String(goal));
  box.setAttribute("aria-valuenow", String(today));
  box.setAttribute("aria-valuetext", today + " of " + goal + " XP today");
  box.style.setProperty("--goal-share", String(today / goal));
  const middle = makeElement("span", "today-ring-middle");
  middle.append(makeElement("span", "today-ring-number", String(today)), makeElement("span", "today-ring-of", "of " + goal + " XP"));
  box.append(middle);
  return box;
}

/* ---------- Ember's tail ---------- */

// Draws all seven feathers fanned out like Ember's tail; earned ones glow in their module's colour.
function makeTailFan(badges) {
  const fan = makeSvgPart("svg", { viewBox: "-46 -8 124 80", class: "tail-fan", "aria-hidden": "true", focusable: "false" });
  badges.forEach((badge, index) => {
    const group = makeSvgPart("g", { class: "tail-feather", transform: "rotate(" + (-60 + index * 20) + " 16 62)" });
    group.dataset.earned = String(badge.earned);
    group.style.setProperty("--feather-color", "var(--module-" + badge.module.number + ")");
    group.style.setProperty("--feather-index", String(index));
    const feather = makeFeatherIcon(badge.module.number, badge.earned);
    group.append(...Array.from(feather.childNodes));
    fan.append(group);
  });
  return fan;
}

// Builds one module's row: its feather, title, a slim bar of steps done and a link to carry on.
function buildFeatherRow(state, badge) {
  const module = badge.module;
  const done = getModuleStepsDone(state, module);
  const total = getStepsInModule(module);
  const row = makeElement("li", "feather-row");
  row.dataset.earned = String(badge.earned);
  row.style.setProperty("--feather-color", "var(--module-" + module.number + ")");

  const words = makeElement("div", "feather-row-words");
  words.append(makeElement("p", "feather-row-title", module.title),
    makeElement("p", "feather-row-meta", badge.earned ? badge.name + " feather earned" : "Module " + module.number + ", " + done + " of " + total + " steps"));
  const bar = makeMeter("feather-row-bar", "Module " + module.number + " steps done", done, total);

  const open = getOpenStepInModule(state, module);
  const link = makeElement("a", "feather-row-link", open ? (done ? "Continue" : "Start") : "Review");
  link.href = getStepAddress(module.id, open ? open.stepId : module.lessons[0].id);
  link.append(makeElement("span", "visually-hidden", " module " + module.number + ", " + module.title));

  row.append(makeFeatherIcon(module.number, badge.earned), words, bar, link);
  return row;
}

// Fills Ember's tail: the fan of feathers beside one row per module.
function renderTail(state) {
  const body = document.getElementById("tail-body");
  const note = document.getElementById("tail-note");
  if (!body) return;
  const badges = getModuleBadges(state);
  const earned = badges.filter((badge) => badge.earned).length;
  if (note) note.textContent = earned + " of " + badges.length + " feathers";

  const stage = makeElement("div", "tail-stage");
  stage.append(makeTailFan(badges), makeElement("p", "tail-caption", hasFinalBadge(state)
    ? FINAL_BADGE.name + ": Ember's tail is complete."
    : "Finish every step in a module to add its feather. All seven earn " + FINAL_BADGE.name + "."));
  const rows = makeElement("ol", "feather-rows");
  rows.append(...badges.map((badge) => buildFeatherRow(state, badge)));
  body.replaceChildren(stage, rows, makeElement("p", "tail-honesty", "Feathers are achievements on this website, not certificates."));
}

/* ---------- Key ideas ---------- */

// Builds one collected key idea card in its module's colour.
function buildIdeaCard(card) {
  const item = makeElement("li", "idea-card");
  item.style.setProperty("--module-color", "var(--module-" + card.module.number + ")");
  item.append(makeElement("p", "idea-card-number", "Lesson " + card.number),
    makeElement("p", "idea-card-line", card.lesson.keyIdea || card.lesson.aha),
    makeElement("p", "idea-card-from", card.lesson.title));
  return item;
}

// Builds the face-down pile: how many cards are left and which lesson gives the next one.
function buildIdeaPile(waiting) {
  const pile = makeElement("li", "idea-pile");
  const next = waiting[0];
  pile.append(makeElement("p", "idea-pile-count", String(waiting.length)),
    makeElement("p", "idea-pile-words", waiting.length === 1 ? "card left to collect" : "cards left to collect"),
    makeElement("p", "idea-pile-next", "Next: finish \"" + next.lesson.title + "\""));
  return pile;
}

// Shows the collected key idea cards face up and the rest as one pile, never as empty boxes.
function renderKeyIdeas(state) {
  const deck = document.getElementById("idea-deck");
  const note = document.getElementById("ideas-note");
  if (!deck) return;
  const cards = getKeyIdeaCards(state);
  const collected = cards.filter((card) => card.earned);
  const waiting = cards.filter((card) => !card.earned);
  if (note) note.textContent = collected.length + " of " + cards.length + " collected";
  const items = collected.map(buildIdeaCard);
  if (waiting.length) items.push(buildIdeaPile(waiting));
  deck.dataset.empty = String(!collected.length);
  deck.replaceChildren(...items);
}

/* ---------- Motion ---------- */

// Counts a tile's number up from 0, once, so a new total feels earned. Skipped with motion off.
function countUp(element) {
  const target = Number(element.dataset.countTo);
  if (!target || !profileMotionAllowed()) return;
  const start = performance.now();
  const length = 900;
  element.textContent = "0";
  function step(now) {
    const share = Math.min(1, (now - start) / length);
    element.textContent = String(Math.round(target * (1 - Math.pow(1 - share, 3))));
    if (share < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// Lights each section's moment (the week's flames, the tail's fan) when it scrolls into view.
function watchMoments() {
  const moments = document.querySelectorAll(".week, .tail, .ideas");
  if (!profileMotionAllowed() || !("IntersectionObserver" in window)) {
    moments.forEach((moment) => { moment.dataset.shown = "true"; });
    return;
  }
  const watcher = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.dataset.shown = "true";
      watcher.unobserve(entry.target);
    });
  }, { threshold: 0.35 });
  moments.forEach((moment) => watcher.observe(moment));
}

// Plays the page's one arrival: the hero rises, the ring fills and the numbers count up.
function playArrival() {
  const hero = document.querySelector(".profile-hero");
  if (!hero) return;
  requestAnimationFrame(() => { hero.dataset.arrived = "true"; });
  document.querySelectorAll(".pstat-number[data-count-to]").forEach(countUp);
}

/* ---------- The page ---------- */

// Draws every part of the Progress page from the saved record.
function renderProgressPage() {
  const state = loadState();
  renderProfileEmber(state);
  renderProfileWords(state);
  renderProfileStats(state);
  renderProfileNext(state);
  renderStageTrack(state);
  renderWeek(state);
  renderTail(state);
  renderKeyIdeas(state);
}

// Wires up Reset: the dialog lists what will be cleared, and Cancel is focused first.
function setupResetDialog() {
  const openButton = document.getElementById("reset-button");
  const dialog = document.getElementById("reset-dialog");
  if (!openButton || !dialog) return;

  openButton.addEventListener("click", () => dialog.showModal());
  document.getElementById("reset-cancel").addEventListener("click", () => dialog.close());
  document.getElementById("reset-confirm").addEventListener("click", () => {
    resetProgress();
    dialog.close();
    applySettings();
    refreshProgressHud();
    renderProgressPage();
    showToast("Progress reset. Ember is a Spark again.");
  });
}

renderProgressPage();
setupResetDialog();
watchMoments();
playArrival();
