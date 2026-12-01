// rewards.js: the reward moment after a real completion (a lesson, the Training Lab or a
// quiz). It compares the saved record before and after the completion and shows only
// what truly changed: +N XP, a meter that fills to the saved total, Ember growing, a new
// feather, and the real next step. It never awards XP itself, so a refresh, a second
// click or a repeat can never count twice. Owner: Member B.
//
// The moment is calm on purpose: paper, Ember at a modest size, one short line, the XP
// as a clear number and one ink button. Its one motion is the XP counting up while the
// meter fills and Ember reacts once; with reduced motion the final state shows at once.
//
// How to use it (see documentation/flare-plan.md):
//   const before = takeProgressSnapshot();          // 1. just before saving
//   recordLessonComplete(moduleId, lessonId);       // 2. save the completion
//   box.append(buildRewardPanel(before, {           // 3. show what changed
//     heading: "Lesson complete", detail: "...", next: { label: "Next: Lesson 1.2", href: "..." }
//   }));
// Optional extras: headingLevel (2 to 4, default 3), emberSays (Ember's line),
// extra (an element shown under the detail), actions (more buttons or links) and stats
// ({ correctFirstTry, totalChecks, seconds } from a lesson, for the stat cards) and bonusXP
// (what recordLessonBonus() returned; it is already counted in the XP gained).

const REWARD_FILL_MS = 600;          // how long the meter and the XP count take (the same in rewards.css)
const REWARD_WAIT_MS = 10000;        // a snapshot older than this no longer holds back Ember's dialog

let rewardSnapshotTime = 0;          // when the last snapshot was taken, until its panel is built
let rewardPanelCount = 0;            // gives each panel's heading its own id

// True when the device asks for less motion or the site's Animations switch is off.
function rewardMotionOff() {
  if (document.documentElement.dataset.motion === "off") return true;
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Reads the XP, Ember's stage and the earned feathers from a saved record.
function readRewardFacts(state) {
  return {
    xp: getXP(state),
    stageNumber: getStage(state).number,
    badgeIds: getModuleBadges(state).filter((badge) => badge.earned).map((badge) => badge.id)
  };
}

// Notes the learner's XP, stage and feathers right now, before a completion is saved.
function takeProgressSnapshot() {
  rewardSnapshotTime = Date.now();
  return readRewardFacts(loadState());
}

// True while a reward panel is about to show (or is showing) new progress, so Ember's
// pop-up dialog and toasts in phoenix.js stay out of the way.
function isRewardMomentOpen() {
  if (rewardSnapshotTime && Date.now() - rewardSnapshotTime < REWARD_WAIT_MS) return true;
  return Boolean(document.querySelector(".reward-panel"));
}

// Finds the stage range Ember is in: where it starts, where the next stage starts, and its name.
function getRewardStageRange(stageNumber) {
  const stage = STAGES.find((item) => item.number === stageNumber) || STAGES[0];
  const next = STAGES.find((item) => item.number === stage.number + 1) || null;
  return { stage, next, from: getStageMinXP(stage), to: next ? getStageMinXP(next) : getStageMinXP(stage) };
}

// Works out how full the meter is (0 to 100) for some XP inside a stage range.
function getRewardPercent(range, xp) {
  if (!range.next) return 100;
  const share = (xp - range.from) / (range.to - range.from);
  const most = isFinalStage(range.next) ? 0.99 : 1;   // Phoenix needs the whole course, so the bar never fills early
  return Math.round(Math.min(most, Math.max(0, share)) * 100);
}

// Lists the feathers earned but never celebrated, with the module that earned each.
function findNewFeathers(state, after) {
  return getModuleBadges(state).filter((badge) => after.badgeIds.includes(badge.id) && !state.seen.badges.includes(badge.id));
}

// Works out whether Ember grew past the last stage the learner saw celebrated.
function findStageChange(state, before, after) {
  const seenStage = state.seen.stage || 1;
  if (after.stageNumber <= seenStage) return null;
  const fromNumber = Math.min(before.stageNumber, seenStage);
  return {
    from: STAGES.find((stage) => stage.number === fromNumber) || STAGES[0],
    to: STAGES.find((stage) => stage.number === after.stageNumber)
  };
}

// Picks Ember's reaction for what changed: growing beats a feather, a feather beats XP.
function pickRewardPose(gained, growth, feathers) {
  if (growth) return "evolve";
  if (feathers.length) return "badgeEarned";
  if (gained > 0) return "lessonComplete";
  return "";
}

// Draws one feather in a module's color. Earned feathers are filled; the rest are outlines.
function makeFeatherIcon(moduleNumber, earned) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 32 64");
  svg.setAttribute("class", "feather-icon");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.dataset.earned = String(Boolean(earned));
  if (moduleNumber) svg.style.setProperty("--feather-color", "var(--module-" + moduleNumber + ")");
  const parts = [
    ["feather-vane", "M16 3C25 12 27 28 21 42C19 47 17.5 52 16 58C14.5 52 13 47 11 42C5 28 7 12 16 3Z"],
    ["feather-tip", "M16 3C19.4 6.4 20.8 9.6 21 12.6C18.6 11 17 10.6 16 10.6C15 10.6 13.4 11 11 12.6C11.2 9.6 12.6 6.4 16 3Z"],
    ["feather-barbs", "M21.6 21.5L16.6 25.5M10.6 29L15.4 32.6M22 33L17 36.4M11.6 40.5L15.4 43"],
    ["feather-quill", "M16 11V62"]
  ];
  parts.forEach(([className, shape]) => {
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("class", className);
    path.setAttribute("d", shape);
    svg.append(path);
  });
  return svg;
}

// Builds the "+50 XP" number (with any first-try bonus noted under it), or a quiet note when nothing changed.
function buildRewardGain(gained, bonusXP) {
  if (gained <= 0) {
    return makeElement("p", "reward-gain reward-gain-none", "No new XP this time");
  }
  const gain = makeElement("p", "reward-gain");
  const number = makeElement("span", "reward-gain-number", "+" + gained);
  number.dataset.countTo = String(gained);
  gain.append(number, makeElement("span", "reward-gain-unit", " XP"));
  if (bonusXP > 0) gain.append(makeElement("span", "reward-gain-note", "Includes a " + bonusXP + " XP first-try bonus"));
  return gain;
}

// Builds Ember's growth meter: the total XP, a thin bar that fills from before to after,
// and under it Ember's stage and how far it is to the next one.
function buildRewardMeter(before, after) {
  const range = getRewardStageRange(after.stageNumber);
  const startPercent = getRewardPercent(range, before.xp);
  const endPercent = getRewardPercent(range, after.xp);
  const toGo = range.next ? getNextStageText(loadState()) : "Ember is fully grown";

  const box = makeElement("div", "reward-meter-box");
  const top = makeElement("div", "reward-meter-top");
  const total = makeElement("p", "reward-total");
  const number = makeElement("span", "reward-total-number", String(after.xp));
  total.append(number, makeElement("span", "reward-total-unit", " XP"));
  top.append(makeElement("p", "reward-meter-label", "Ember’s growth"), total);

  const label = range.next ? "XP toward " + range.next.name : "Ember is fully grown";
  const meter = range.next
    ? makeMeter("reward-meter", label, after.xp - range.from, range.to - range.from)
    : makeMeter("reward-meter", label, 1, 1);
  meter.setAttribute("aria-valuetext", after.xp + " XP. " + toGo + ".");
  const fill = meter.querySelector(".meter-fill");
  if (fill) {
    fill.style.width = "100%";   // full width; the scale below shows how far it really is
    fill.style.setProperty("--reward-from-n", String(startPercent / 100));   // the bar grows by transform, never width
    fill.style.setProperty("--reward-to-n", String(endPercent / 100));
  }

  const ends = makeElement("div", "reward-meter-ends");
  ends.setAttribute("aria-hidden", "true");
  ends.append(makeElement("span", "", range.stage.name), makeElement("span", "", toGo));
  box.append(top, meter, ends);
  return box;
}

// Builds the growth moment: Ember's art before and after, and "Ember grew to Hatchling".
function buildRewardGrowth(growth) {
  const box = makeElement("div", "reward-growth");
  const art = makeElement("div", "reward-growth-art");
  art.setAttribute("aria-hidden", "true");
  const fromArt = makeElement("div", "reward-growth-from");
  fromArt.append(makeEmberImage("reward-stage-ember", 88, growth.from.number), makeElement("span", "", growth.from.name));
  const toArt = makeElement("div", "reward-growth-to");
  toArt.append(makeEmberImage("reward-stage-ember", 112, growth.to.number), makeElement("span", "", growth.to.name));
  art.append(fromArt, makeElement("span", "reward-growth-arrow"), toArt);

  const words = makeElement("div", "reward-growth-words");
  words.append(
    makeElement("p", "reward-growth-title", "Ember grew to " + growth.to.name),
    makeElement("p", "reward-growth-change", "New look: " + growth.to.change + ".")
  );
  box.append(art, words);
  return box;
}

// Builds the feather moment: each new feather with the module that earned it.
function buildRewardFeathers(feathers, state) {
  const list = makeElement("ul", "reward-feathers");
  feathers.forEach((badge) => {
    const item = makeElement("li", "reward-feather");
    const words = makeElement("div", "reward-feather-words");
    words.append(
      makeElement("p", "reward-feather-title", "New feather: " + badge.name),
      makeElement("p", "reward-feather-module", "Earned by finishing Module " + badge.module.number + ": " + badge.module.title)
    );
    item.append(makeFeatherIcon(badge.module.number, true), words);
    list.append(item);
  });
  if (typeof hasFinalBadge === "function" && hasFinalBadge(state) && typeof FINAL_BADGE !== "undefined") {
    const final = makeElement("li", "reward-feather reward-feather-final");
    final.append(makeElement("p", "reward-feather-title", "All " + MODULES.length + " feathers: " + FINAL_BADGE.name + " is yours."));
    list.append(final);
  }
  return list;
}

// Picks Ember's short line for the panel when the caller didn't give one.
function pickRewardLine(gained, growth, feathers) {
  if (growth) return "Look at me! I grew into a " + growth.to.name + ".";
  if (feathers.length) return "A new feather for my tail!";
  if (gained > 0) return "That’s " + gained + " XP. I can feel myself growing.";
  return "";
}

// Builds the row of next actions: the real next step first, then any extra buttons.
function buildRewardActions(settings) {
  const row = makeElement("div", "reward-actions");
  if (settings.next && settings.next.href) {
    const link = makeElement("a", "button button-primary reward-next", settings.next.label || "Continue");
    link.href = settings.next.href;
    row.append(link);
  }
  (settings.actions || []).forEach((action) => { if (action) row.append(action); });
  return row;
}

// Counts the +XP number up from zero, once, in step with the meter. Shows the final number with motion off.
function countRewardGain(panel) {
  const number = panel.querySelector(".reward-gain-number[data-count-to]");
  if (!number || typeof fxCountUp !== "function") return;
  fxCountUp(number, 0, Number(number.dataset.countTo), { prefix: "+", delay: 120, duration: REWARD_FILL_MS });
}

// Says what changed once, politely, after the panel is on the page.
function announceReward(panel, message) {
  const region = makeElement("p", "visually-hidden reward-announcer");
  region.setAttribute("aria-live", "polite");
  panel.append(region);
  if (!message) return;
  setTimeout(() => { region.textContent = message; }, 120);
}

// Writes seconds as minutes and seconds, like "4:05".
function formatRewardTime(seconds) {
  const whole = Math.max(0, Math.round(seconds));
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
}

// Builds one stat cell: the number, then what it counts, then a short note.
function buildRewardStat(kind, label, value, note) {
  const card = makeElement("li", "reward-stat reward-stat-" + kind);
  card.append(makeElement("p", "reward-stat-value", value), makeElement("p", "reward-stat-label", label));
  if (note) card.append(makeElement("p", "reward-stat-note", note));
  return card;
}

// Builds the two stat cells beside the XP: first-try answers and time when the lesson sent
// them, or today's goal and the streak when it didn't.
function buildRewardStats(stats, state) {
  const list = makeElement("ul", "reward-stats");
  list.setAttribute("aria-label", "This session");
  if (stats && stats.totalChecks > 0) {
    const share = Math.round((stats.correctFirstTry / stats.totalChecks) * 100);
    list.append(buildRewardStat("aim", "right on the first try", share + "%", ""));
  } else if (typeof getDailyGoal === "function") {
    const goal = getDailyGoal(state);
    const today = Math.min(getTodayXP(state), goal);
    list.append(buildRewardStat("aim", "daily goal", today + "/" + goal, today >= goal ? "Goal met today" : (goal - today) + " XP to go today"));
  }

  if (stats && typeof stats.seconds === "number" && stats.seconds > 0) {
    list.append(buildRewardStat("time", "time", formatRewardTime(stats.seconds), ""));
  } else if (typeof getStreak === "function") {
    const streak = getStreak(state);
    list.append(buildRewardStat("time", streak === 1 ? "day in a row" : "days in a row", String(streak), ""));
  }
  return list;
}

/* ---------- The level-up: a full-screen moment when Ember reaches a new stage ---------- */

// Builds one Ember for the level-up scene, at a fixed stage, in its "evolve" pose.
function makeLevelUpEmber(className, stageNumber) {
  const holder = makeElement("div", className);
  holder.setAttribute("aria-hidden", "true");
  const ember = makeEmberImage("levelup-ember-art", 220, stageNumber);
  ember.dataset.pose = "evolve";
  holder.append(ember);
  return holder;
}

// Lists the five stages under the new Ember, lit up to the one Ember just reached.
function buildLevelUpStages(stageNumber) {
  const list = makeElement("ol", "levelup-stages");
  list.setAttribute("aria-label", "Ember’s five stages");
  STAGES.forEach((stage) => {
    const item = makeElement("li", "levelup-stage-name", stage.name);
    item.dataset.reached = String(stage.number <= stageNumber);
    if (stage.number === stageNumber) item.setAttribute("aria-current", "step");
    list.append(item);
  });
  return list;
}

// Builds the level-up scene on paper: the old Ember fading into the new one, the new
// stage's name and look, the five stages, and a Keep going button.
function buildLevelUpScene(growth, closeButton) {
  rewardPanelCount += 1;
  const titleId = "levelup-title-" + rewardPanelCount;
  const dialog = makeElement("dialog", "reward-levelup");
  dialog.setAttribute("aria-labelledby", titleId);
  if (rewardMotionOff()) dialog.dataset.still = "true";

  const stage = makeElement("div", "levelup-stage");
  stage.append(makeLevelUpEmber("levelup-ember-old", growth.from.number), makeLevelUpEmber("levelup-ember-new", growth.to.number));

  const title = makeElement("h2", "levelup-title", "Ember is a " + growth.to.name + " now");
  title.id = titleId;
  const words = makeElement("div", "levelup-words");
  words.append(title, makeElement("p", "levelup-change", growth.to.change + "."), buildLevelUpStages(growth.to.number), closeButton);
  dialog.append(stage, words);
  return dialog;
}

// Opens the level-up full screen and puts focus back on the reward panel when the
// student presses Keep going (or Escape).
function showLevelUp(panel, growth) {
  const closeButton = makeElement("button", "button button-primary levelup-close", "Keep going");
  closeButton.type = "button";
  const dialog = buildLevelUpScene(growth, closeButton);
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    dialog.remove();
    const heading = panel.querySelector(".reward-heading");
    if (heading && panel.isConnected) heading.focus();
  });
  document.body.append(dialog);
  dialog.showModal();
  closeButton.focus();
}

// Waits until the reward panel is on the page, then opens the level-up once.
function openLevelUpWhenShown(panel, growth) {
  let framesWaited = 0;
  // Checks once a frame whether the panel has been placed yet.
  function tryOpen() {
    if (panel.isConnected) {
      showLevelUp(panel, growth);
      return;
    }
    framesWaited += 1;
    if (framesWaited < 240) window.requestAnimationFrame(tryOpen);
  }
  window.requestAnimationFrame(tryOpen);
}

// Builds the reward panel for a completion that was just saved. It reads the record again,
// shows +N XP only when N is above zero, fills the meter to the saved total, shows a growth
// stage or new feather once (and records them as seen), and ends with the real next action.
function buildRewardPanel(before, options) {
  const settings = options || {};
  const state = loadState();
  const after = readRewardFacts(state);
  const start = before && typeof before.xp === "number" ? before : after;
  rewardSnapshotTime = 0;

  const gained = Math.max(0, after.xp - start.xp);
  const bonusXP = Math.max(0, Math.floor(Number(settings.bonusXP) || 0));   // the first-try bonus, already inside gained
  const growth = findStageChange(state, start, after);
  const feathers = findNewFeathers(state, after);
  recordSeen(after.badgeIds, Math.max(after.stageNumber, state.seen.stage || 1));

  const panel = makeElement("section", "reward-panel");
  panel.dataset.gained = String(gained > 0);
  if (rewardMotionOff()) panel.dataset.still = "true";

  const level = Math.min(4, Math.max(2, Number(settings.headingLevel) || 3));
  const heading = makeElement("h" + level, "reward-heading", settings.heading || "Saved");
  heading.tabIndex = -1;
  rewardPanelCount += 1;
  heading.id = "reward-heading-" + rewardPanelCount;
  panel.setAttribute("aria-labelledby", heading.id);

  // Ember's one reaction. The panel isn't on the page yet, so the pose is set on this Ember directly.
  const pose = pickRewardPose(gained, growth, feathers);
  const emberArt = makeEmberImage("reward-ember-art", 112);
  if (pose && emberArt.dataset) emberArt.dataset.pose = pose;
  const ember = makeElement("div", "reward-ember");
  ember.append(emberArt);
  const titleRow = makeElement("div", "reward-title-row");
  titleRow.append(heading, buildRewardGain(gained, bonusXP));
  const copy = makeElement("div", "reward-copy");
  copy.append(titleRow);
  const line = settings.emberSays || pickRewardLine(gained, growth, feathers);
  if (line) copy.append(makeElement("p", "reward-say", line));
  if (settings.detail) copy.append(makeElement("p", "reward-detail", settings.detail));
  if (settings.extra) copy.append(settings.extra);

  const top = makeElement("div", "reward-top");
  top.append(ember, copy);
  panel.append(top, buildRewardStats(settings.stats, state), buildRewardMeter(start, after));
  if (growth) panel.append(buildRewardGrowth(growth));
  if (feathers.length) panel.append(buildRewardFeathers(feathers, state));
  panel.append(buildRewardActions(settings));

  const news = [];
  if (gained > 0) news.push("Plus " + gained + " XP" + (bonusXP > 0 ? ", including a " + bonusXP + " XP first-try bonus" : "") + ". You now have " + after.xp + " XP.");
  if (growth) news.push("Ember grew to " + growth.to.name + ".");
  feathers.forEach((badge) => news.push("New feather: " + badge.name + ", from Module " + badge.module.number + "."));
  announceReward(panel, news.join(" "));

  countRewardGain(panel);
  if (growth) openLevelUpWhenShown(panel, growth);
  if (pose && typeof setPhoenixState === "function") setPhoenixState(pose);
  if (gained > 0 && typeof refreshProgressHud === "function") refreshProgressHud();
  return panel;
}
