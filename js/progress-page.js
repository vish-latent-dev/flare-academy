// progress-page.js: draws the Progress page (progress.html): how grown Ember is, your
// numbers, the next step, Ember's five stages, this week's streak, the feathers and the
// key ideas you have collected. Every number comes from progress.js, the same place the
// header reads, so the two always agree. Owner: Member B.
//
// The look is quiet on purpose: Ember appears once, the numbers sit in a row of hairline
// cells, and the only motion is the numbers counting up and the stage line filling, once.

// True when the student allows animation (device setting and our Animations switch).
function profileMotionAllowed() {
  if (typeof fxMotionAllowed === "function") return fxMotionAllowed();
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// Writes "1 day" or "3 days", depending on the number.
function profilePlural(number, word) {
  return number + " " + word + (number === 1 ? "" : "s");
}


/* ---------- The header: Ember, the title, the next step ---------- */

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
    return { action: "Start the " + module.activity.title, title: "Unit " + module.number + " activity", xp: XP_PER_ACTIVITY, href };
  }
  return { action: "Take the Unit " + module.number + " quiz", title: "Pass with " + PASSING_SCORE + " of " + QUIZ_OUT_OF, xp: XP_PER_QUIZ_PASS, href };
}

// Puts Ember on the page once, at a modest size. Pressing Ember plays one small reaction.
function renderProfileEmber() {
  const box = document.getElementById("profile-ember");
  if (!box) return;
  const ember = makeEmberImage("profile-ember-art", 144);
  box.replaceChildren(ember);
  if (typeof attachEmberInteractions === "function") attachEmberInteractions(ember);
}

// Writes the heading and the line under it from Ember's stage and the XP still to go.
function renderProfileWords(state) {
  const stage = getStage(state);
  const next = getNextStage(state);
  document.getElementById("page-title").textContent = "Ember is a " + stage.name;
  const lead = document.getElementById("profile-lead");
  const change = next ? next.change.charAt(0).toLowerCase() + next.change.slice(1) : "";
  if (!next) lead.textContent = "Fully grown. Every lesson is still here to review.";
  else if (getXP(state) === 0) lead.textContent = "Every lesson you finish helps Ember grow. " + getStageMinXP(next) + " XP grows Ember into a " + next.name + ".";
  else if (isFinalStage(next)) lead.textContent = "Finish every unit and Ember becomes a " + next.name + ": " + change + ".";
  else lead.textContent = (getStageMinXP(next) - getXP(state)) + " more XP and Ember becomes a " + next.name + ": " + change + ".";
}

// Shows the one next step as the page's one ink button, or a quiet link when everything is done.
function renderProfileNext(state) {
  const box = document.getElementById("profile-next");
  if (!box) return;
  const nextStep = getNextStep(state);
  if (!nextStep) {
    const review = makeElement("a", "button button-quiet", "Review any lesson");
    review.href = "learn.html";
    box.replaceChildren(review);
    return;
  }
  const info = describeNextStep(nextStep);
  const button = makeElement("a", "button button-primary", info.action);
  button.href = info.href;
  const note = makeElement("p", "profile-next-note");
  note.append(makeElement("span", "", info.title), makeElement("span", "profile-next-xp", "+" + info.xp + " XP"));
  box.replaceChildren(button, note);
}


/* ---------- Your numbers: four counts the top bar doesn't show ---------- */

// Builds one number cell: the number, then what it counts in small muted type.
function buildStatTile(kind, value, label) {
  const tile = makeElement("li", "pstat-tile pstat-" + kind);
  const number = makeElement("span", "pstat-number", String(value));
  if (typeof value === "number") number.dataset.countTo = String(value);
  tile.append(number, makeElement("span", "pstat-label", label));
  return tile;
}

// Fills the four cells with what the top bar doesn't already show (it has the streak, today's
// goal and total XP): lessons finished, unit quizzes passed, quick checks right on the first
// try, and feathers.
function renderProfileStats(state) {
  const list = document.getElementById("profile-stats");
  if (!list) return;
  const badges = getModuleBadges(state);
  const lessonsDone = MODULES.reduce((sum, module) => sum + countLessonsDone(state, module), 0);
  const quizzesPassed = MODULES.filter((module) => hasPassedQuiz(state, module.id)).length;
  list.replaceChildren(
    buildStatTile("lessons", lessonsDone + "/" + getLessonCount(), "lessons finished"),
    buildStatTile("quizzes", quizzesPassed + "/" + MODULES.length, "unit quizzes passed"),
    buildStatTile("first-tries", countFirstTries(state), "checks right first try"),
    buildStatTile("feathers", badges.filter((badge) => badge.earned).length + "/" + badges.length, "feathers")
  );
}


/* ---------- Ember's growth: your XP, the five stages, how XP is earned ---------- */

// Fills the top of the growth card (and the stage you're on, beside the band's title): your XP
// and what the next stage needs, in one line.
function renderGrowthHead(state) {
  const head = document.getElementById("growth-head");
  const note = document.getElementById("growth-note");
  if (!head) return;
  const current = getStage(state);
  const next = getNextStage(state);
  const xp = getXP(state);
  if (note) note.textContent = "Stage " + current.number + " of " + STAGES.length + ": " + current.name;

  const numbers = makeElement("p", "growth-numbers");
  const goal = next ? "/ " + getStageMinXP(next) + " XP to " + next.name : "XP";
  numbers.append(makeElement("span", "growth-xp", String(xp)), makeElement("span", "growth-of", goal));
  // The XP still to go is already in the page's opening line, so the card only adds a line when
  // the last stage needs the whole course, or when Ember is fully grown.
  const parts = [numbers];
  if (!next) parts.push(makeElement("p", "growth-words", "Fully grown. Every lesson is still here to review."));
  else if (isFinalStage(next)) parts.push(makeElement("p", "growth-words", "Finish every unit and Ember becomes a " + next.name + "."));
  head.replaceChildren(...parts);
}

// Makes a stage's round badge with that stage's Ember inside. The stage you're working toward
// gets a ring that fills with your XP (the one meter screen readers hear).
function makeStageMedal(state, stage, isNext) {
  const medal = makeElement("span", "stage-medal");
  const art = makeEmberImage("stage-tile-ember", 64, stage.number);
  art.setAttribute("aria-hidden", "true");
  medal.append(art);
  if (isNext) {
    const percent = getStagePercent(state);
    const ring = makeMeter("stage-ring", "XP toward " + stage.name, percent, 100);
    ring.style.setProperty("--ring-share", String(percent / 100));
    medal.append(ring);
  }
  return medal;
}

// The words a screen reader hears after a stage's name, for its state.
function getStageWords(state) {
  if (state === "here") return ", Ember is here";
  if (state === "reached") return ", reached";
  return ", not yet";
}

// Names a stage's state for its badge: where Ember is, reached, the next one, or still locked.
function getStageState(isHere, reached, isNext) {
  if (isHere) return "here";
  if (reached) return "reached";
  if (isNext) return "next";
  return "locked";
}

// Builds one stage: its round badge, its name and what it needs ("You're here" on the stage
// Ember is at, and the XP still to go on the next one).
function buildStageTile(state, stage, current, next) {
  const reached = hasReachedStage(state, stage);
  const isHere = stage.number === current.number;
  const isNext = Boolean(next) && stage.number === next.number;
  const item = makeElement("li", "stage-tile");
  item.dataset.state = getStageState(isHere, reached, isNext);
  if (isHere) item.setAttribute("aria-current", "step");
  let note = getStageGoalText(stage);
  if (isHere) note = "You’re here";
  else if (isNext && !isFinalStage(stage)) note = Math.max(0, getStageMinXP(stage) - getXP(state)) + " XP to go";
  item.append(makeStageMedal(state, stage, isNext), makeElement("span", "stage-tile-name", stage.name),
    makeElement("span", "stage-tile-xp", note),
    makeElement("span", "visually-hidden", getStageWords(item.dataset.state)));
  return item;
}

// Draws the five stages side by side, each with that stage's Ember.
function renderStageTrack(state) {
  const track = document.getElementById("stage-track");
  if (!track) return;
  const current = getStage(state);
  const next = getNextStage(state);
  track.replaceChildren(...STAGES.map((stage) => buildStageTile(state, stage, current, next)));
}

// Lists how XP is earned, from the same numbers the saving code uses: each way gets a glossy
// tile in its own colour, the XP in large type and what earns it underneath. A way with a unit
// number takes that unit's colour for its tile; the others get theirs from journey.css.
function renderXpWays() {
  const list = document.getElementById("xp-ways");
  if (!list) return;
  const ways = [
    ["lesson", "lesson", "+" + XP_PER_LESSON + " XP", "per lesson"],
    ["activity", "activity", "+" + XP_PER_ACTIVITY + " XP", "per activity"],
    ["quiz", "quiz", "+" + XP_PER_QUIZ_PASS + " XP", "per quiz passed"],
    ["first", "goal", "+" + XP_PER_FIRST_TRY + " XP", "per first-try check"]
  ];
  if (typeof XP_PER_CHALLENGE === "number") ways.push(["challenge", "bolt", "+" + XP_PER_CHALLENGE + " XP", "per challenge question", 7]);
  // All the ways sit in one row when the band is wide enough, and two by two when it isn't
  // (journey.css lays out four); the row fits again whenever the band changes width.
  const fitColumns = () => list.style.setProperty("grid-template-columns", list.clientWidth >= 680 ? "repeat(" + list.children.length + ", minmax(0, 1fr))" : "repeat(2, minmax(0, 1fr))");
  if (!list.dataset.fitted && typeof ResizeObserver === "function") {
    list.dataset.fitted = "true";
    new ResizeObserver(fitColumns).observe(list);
  }
  list.replaceChildren(...ways.map(([kind, icon, amount, label, unit]) => {
    const item = makeElement("li", "xp-way");
    item.dataset.kind = kind;
    if (unit) {
      item.style.setProperty("--way-a", "var(--unit-" + unit + "-a)");
      item.style.setProperty("--way-b", "var(--unit-" + unit + "-b)");
    }
    const tile = makeElement("span", "xp-way-tile");
    tile.setAttribute("aria-hidden", "true");
    if (typeof makeIcon === "function") tile.append(makeIcon(icon, "xp-way-icon"));
    const words = makeElement("span", "xp-way-words");
    words.append(makeElement("strong", "xp-way-amount", amount), makeElement("span", "xp-way-name", label));
    item.append(tile, words);
    return item;
  }));
  fitColumns();
}


/* ---------- This week ---------- */

// Draws this week: the streak, seven day tiles (lit on days with XP) and today's goal as a ring.
function renderWeek(state) {
  const body = document.getElementById("week-body");
  const note = document.getElementById("week-note");
  if (!body) return;
  const streak = getStreak(state);
  const week = getWeekDays(state);
  const litDays = week.filter((day) => day.done).length;
  if (note) note.textContent = litDays + " of 7 days with XP";

  const days = makeElement("ol", "week-days");
  days.setAttribute("aria-label", "The last seven days");
  week.forEach((day) => {
    const item = makeElement("li", "week-day");
    item.dataset.done = String(day.done);
    item.dataset.today = String(day.isToday);
    const tile = makeElement("span", "week-tile");
    tile.setAttribute("aria-hidden", "true");
    tile.append(makeIcon("fire", "week-flame"));
    item.append(tile, makeElement("span", "week-letter", day.letter),
      makeElement("span", "visually-hidden", (day.isToday ? "Today, " : day.name + ", ") + (day.done ? "XP earned" : "no XP")));
    days.append(item);
  });

  body.replaceChildren(buildStreakWords(state, streak), days, buildGoalBar(state));
}

// Shows the streak: a flame tile (lit while the streak runs), the number of days and what it
// means today: keep it going, or light the first flame.
function buildStreakWords(state, streak) {
  const box = makeElement("div", "streak-words");
  const medal = makeElement("span", "streak-medal");
  medal.dataset.lit = String(streak > 0);
  medal.setAttribute("aria-hidden", "true");
  medal.append(makeIcon("fire", "streak-medal-icon"));
  const words = makeElement("div", "streak-text");
  const big = makeElement("p", "streak-number");
  big.append(makeElement("span", "streak-count", String(streak)), makeElement("span", "streak-unit", streak === 1 ? " day in a row" : " days in a row"));
  let line = "Finish one lesson today to light your first flame.";
  if (streak && getTodayXP(state) > 0) line = "Today’s flame is lit. Come back tomorrow to keep it going.";
  else if (streak) line = "Earn any XP today to keep the streak alive.";
  words.append(big, makeElement("p", "streak-line", line));
  box.append(medal, words);
  return box;
}

// Shows today's goal: a ring that fills with the XP earned today, then the numbers in words.
function buildGoalBar(state) {
  const goal = getDailyGoal(state);
  const today = Math.min(getTodayXP(state), goal);
  const box = makeElement("div", "today-goal");
  box.dataset.met = String(goal > 0 && today >= goal);
  const ring = makeMeter("today-ring", "Today’s goal", today, goal);
  ring.setAttribute("aria-valuetext", today + " of " + goal + " XP today");
  ring.style.setProperty("--goal-share", String(goal ? today / goal : 0));
  ring.append(makeIcon(today >= goal && goal > 0 ? "tick" : "goal", "today-ring-icon"));
  const words = makeElement("div", "today-goal-words");
  const title = makeElement("p", "today-goal-title");
  title.append(makeElement("span", "today-goal-number", String(today)), makeElement("span", "today-goal-of", " of " + goal + " XP today"));
  const left = goal - today;
  words.append(title, makeElement("p", "today-goal-line", left > 0 ? left + " XP to go" : "Goal met for today."));
  box.append(ring, words);
  return box;
}


/* ---------- Feathers: one row per module ---------- */

// Builds one unit's row: its app-style icon (with its feather once earned), title, a thin bar
// of steps done in the unit's colour, and a link to carry on.
function buildFeatherRow(state, badge) {
  const module = badge.module;
  const done = getModuleStepsDone(state, module);
  const total = getStepsInModule(module);
  const row = makeElement("li", "feather-row");
  row.dataset.earned = String(badge.earned);
  row.style.setProperty("--unit", "var(--module-" + module.number + ")");   // the unit's own colour

  const words = makeElement("div", "feather-row-words");
  words.append(makeElement("p", "feather-row-title", module.title),
    makeElement("p", "feather-row-meta", badge.earned ? badge.name + " feather earned" : "Unit " + module.number + ", " + done + " of " + total + " steps"));
  const bar = makeMeter("feather-row-bar", "Unit " + module.number + " steps done", done, total);

  const open = getOpenStepInModule(state, module);
  const link = makeElement("a", "feather-row-link");
  link.href = getStepAddress(module.id, open ? open.stepId : module.lessons[0].id);
  link.append(makeElement("span", "feather-row-link-label", open ? (done ? "Continue" : "Start") : "Review"),
    makeElement("span", "visually-hidden", " unit " + module.number + ", " + module.title));

  // The unit's own app-style icon, with a gold feather pinned to its corner once it's earned
  const mark = makeElement("span", "feather-row-mark");
  if (typeof makeUnitIcon === "function") mark.append(makeUnitIcon(module));
  if (badge.earned) mark.append(makeFeatherIcon(module.number, true));
  row.append(mark, words, bar, link);
  return row;
}

// Fills the feathers band: one line on how feathers are earned, the rows, and an honest note.
function renderTail(state) {
  const body = document.getElementById("tail-body");
  const note = document.getElementById("tail-note");
  if (!body) return;
  const badges = getModuleBadges(state);
  const earned = badges.filter((badge) => badge.earned).length;
  if (note) note.textContent = earned + " of " + badges.length + " earned";

  const intro = makeElement("p", "tail-caption", hasFinalBadge(state)
    ? FINAL_BADGE.name + ": every feather is earned."
    : "Finish every step in a unit to earn its feather. All seven earn " + FINAL_BADGE.name + ".");
  const rows = makeElement("ol", "feather-rows");
  rows.append(...badges.map((badge) => buildFeatherRow(state, badge)));
  body.replaceChildren(intro, rows, makeElement("p", "tail-honesty", "Feathers are achievements on this website, not certificates."));
}


/* ---------- Key ideas ---------- */

// Builds one collected key idea card.
function buildIdeaCard(card) {
  const item = makeElement("li", "idea-card");
  item.append(makeElement("p", "idea-card-number", "Lesson " + card.number),
    makeElement("p", "idea-card-line", card.lesson.keyIdea || card.lesson.aha),
    makeElement("p", "idea-card-from", card.lesson.title));
  return item;
}

// Builds the folder that holds the cards still to collect. On hover its flap tips open and the
// next few lessons' names float out of it as pills. It's a picture only: the words beside it
// say the same, so screen readers skip it.
function buildIdeaFolder(waiting) {
  const folder = makeElement("span", "idea-folder");
  folder.setAttribute("aria-hidden", "true");
  const pills = makeElement("span", "idea-folder-pills");
  waiting.slice(0, 3).forEach((card, index) => {
    const pill = makeElement("span", "idea-folder-pill", card.lesson.title);
    pill.style.setProperty("--i", String(index));
    pills.append(pill);
  });
  folder.append(makeElement("span", "idea-folder-back"), makeElement("span", "idea-folder-paper"), pills, makeElement("span", "idea-folder-front", "Key ideas"));
  return folder;
}

// Builds the last cell: how many cards are left and which lesson gives the next one, with the folder.
function buildIdeaPile(waiting) {
  const pile = makeElement("li", "idea-pile has-folder");
  const next = waiting[0];
  pile.append(buildIdeaFolder(waiting), makeElement("p", "idea-pile-count", String(waiting.length)),
    makeElement("p", "idea-pile-words", waiting.length === 1 ? "card left to collect" : "cards left to collect"),
    makeElement("p", "idea-pile-next", "Next: finish “" + next.lesson.title + "”"));
  return pile;
}

// Shows the collected key idea cards, then one cell for the rest, never as empty boxes. The deck
// notes how many cards sit in the last row (for three columns and for two), so journey.css can
// stretch that cell across what's left of the row and no row ends half empty.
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
  deck.dataset.lastRowOf3 = String(collected.length % 3);
  deck.dataset.lastRowOf2 = String(collected.length % 2);
  deck.replaceChildren(...items);
}


/* ---------- Motion: one arrival ---------- */

// Plays the page's one arrival: the numbers count up and the stage line fills, once.
function playArrival() {
  const hero = document.querySelector(".profile-hero");
  if (!hero) return;
  requestAnimationFrame(() => { hero.dataset.arrived = "true"; });
  if (typeof fxCountUp !== "function") return;
  document.querySelectorAll(".pstat-number[data-count-to]").forEach((number) => {
    fxCountUp(number, 0, Number(number.dataset.countTo), { duration: 700 });
  });
}


/* ---------- Achievements: four goals, each with three levels ---------- */

// The four achievements. Each counts one thing from the saved record and has three levels.
const ACHIEVEMENTS = [
  { kind: "streak", title: "Steady flame", icon: "fire", levels: [3, 7, 14],
    goalWords: (goal) => "Practise " + goal + " days in a row", count: countBestStreak },
  { kind: "xp", title: "Ember's fuel", icon: "bolt", levels: [100, 250, 500],
    goalWords: (goal) => "Earn " + goal + " XP", count: (state) => getXP(state) },
  { kind: "aim", title: "Sharp eye", icon: "goal", levels: [5, 15, 30],
    goalWords: (goal) => "Get " + goal + " quick checks right on the first try", count: countFirstTries },
  { kind: "feathers", title: "Feather keeper", icon: "award", levels: [1, 4, 7],
    goalWords: (goal) => "Earn " + profilePlural(goal, "unit feather"), count: (state) => getModuleBadges(state).filter((badge) => badge.earned).length }
];

// Counts the longest run of days in a row with some XP, so a level you earned never goes away.
function countBestStreak(state) {
  const days = Object.keys(state.days || {}).filter((key) => (state.days[key].xp || 0) > 0).sort();
  let best = 0;
  let run = 0;
  let previous = null;
  days.forEach((key) => {
    const day = new Date(key + "T12:00:00");
    run = previous && Math.round((day - previous) / 86400000) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  });
  return Math.max(best, getStreak(state));
}

// Counts the quick checks answered right on the first try, across every lesson.
function countFirstTries(state) {
  const bonus = state.bonus || {};
  return Object.keys(bonus).reduce((sum, key) => sum + (Number(bonus[key]) || 0), 0);
}

// Works out an achievement's level (0 to 3), the next goal and how close you are to it.
function readAchievement(item, state) {
  const count = item.count(state);
  const level = item.levels.filter((goal) => count >= goal).length;
  const goal = item.levels[Math.min(level, item.levels.length - 1)];
  return { count, level, goal, done: level === item.levels.length };
}

// Builds one achievement row: a coloured badge with its level, the title, the count,
// a bar to the next level and what that level asks for.
function buildAchievement(item, state) {
  const facts = readAchievement(item, state);
  const row = makeElement("li", "badge-row");
  row.dataset.kind = item.kind;
  row.dataset.level = String(facts.level);

  // The badge: a glossy tile in the goal's colour with a white symbol, and under it one pip
  // per level (three), filled for each level earned. A goal not started is a frosted tile.
  const tile = makeElement("span", "badge-tile");
  tile.setAttribute("aria-hidden", "true");
  if (typeof makeIcon === "function") tile.append(makeIcon(item.icon, "badge-icon"));
  const pips = makeElement("span", "badge-pips");
  pips.setAttribute("aria-hidden", "true");
  item.levels.forEach((goal, index) => {
    const pip = makeElement("span", "badge-pip");
    pip.dataset.on = String(index < facts.level);
    pips.append(pip);
  });
  const badge = makeElement("span", "badge-mark");
  badge.append(tile, pips);

  const words = makeElement("div", "badge-words");
  const head = makeElement("p", "badge-head");
  head.append(makeElement("span", "badge-title", item.title),
    makeElement("span", "badge-count", Math.min(facts.count, facts.goal) + "/" + facts.goal));
  const label = item.title + ": " + Math.min(facts.count, facts.goal) + " of " + facts.goal;
  const levelWords = facts.done ? "All three levels earned." : "Level " + (facts.level + 1) + " of 3: " + item.goalWords(facts.goal).charAt(0).toLowerCase() + item.goalWords(facts.goal).slice(1) + ".";
  words.append(head, makeMeter("badge-bar", label, Math.min(facts.count, facts.goal), facts.goal),
    makeElement("p", "badge-goal", levelWords));
  row.append(badge, words);
  return row;
}

// Fills the Achievements band and its note: how many of the twelve levels are earned.
function renderAchievements(state) {
  const list = document.getElementById("badge-list");
  if (!list) return;
  list.replaceChildren(...ACHIEVEMENTS.map((item) => buildAchievement(item, state)));
  const earned = ACHIEVEMENTS.reduce((sum, item) => sum + readAchievement(item, state).level, 0);
  const note = document.getElementById("badges-note");
  if (note) note.textContent = earned + " of " + ACHIEVEMENTS.length * 3 + " levels";
}


/* ---------- The page ---------- */

// Draws every part of the Progress page from the saved record.
function renderProgressPage() {
  const state = loadState();
  renderProfileEmber();
  renderProfileWords(state);
  renderProfileStats(state);
  renderProfileNext(state);
  renderGrowthHead(state);
  renderStageTrack(state);
  renderXpWays();
  renderWeek(state);
  renderAchievements(state);
  renderTail(state);
  renderKeyIdeas(state);
}

// Adds the reset dialog's icons: a warning mark at the top and one small icon per thing it clears.
function decorateResetDialog(dialog) {
  if (typeof makeIcon !== "function") return;
  const mark = document.getElementById("reset-mark");
  if (mark && !mark.firstChild) mark.append(makeIcon("alert", "reset-mark-icon"));
  dialog.querySelectorAll(".reset-list li[data-icon]").forEach((item) => {
    if (!item.querySelector("svg")) item.prepend(makeIcon(item.dataset.icon, "reset-list-icon"));
  });
}

// Wires up Reset: the dialog lists what will be cleared, and Cancel is focused first.
function setupResetDialog() {
  const openButton = document.getElementById("reset-button");
  const dialog = document.getElementById("reset-dialog");
  if (!openButton || !dialog) return;

  decorateResetDialog(dialog);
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
playArrival();
