// phoenix.js: Ember's behavior. Ember has named poses; one function,
// setPhoenixState(name), decides which pose plays, using simple priority rules.
// Ember is scripted, never a chatbot. Owners: Member B (logic) and Member A (look).

const EMBER_STATES = ["idle", "welcome", "returning", "guide", "thinking", "correct", "retry", "lessonComplete", "badgeEarned", "evolve", "resting"];
const FEEDBACK_STATES = ["correct", "retry"];
const CELEBRATION_STATES = ["lessonComplete", "badgeEarned", "evolve"];
const HELD_STATES = ["idle", "resting", "thinking"];   // these stay until something else happens
const POSE_LENGTH_MS = { welcome: 1400, returning: 1500, guide: 1200, correct: 1200, retry: 1200, lessonComplete: 1400, badgeEarned: 1500, evolve: 1500 };
const FEATHERS_AT_STAGE = [0, 1, 2, 3, 5];             // for the growth gallery's fixed Embers

let currentPose = "idle";
let celebrationQueue = [];
let poseTimer = null;
let lastRequest = { name: "", time: 0 };
let unaskedTipShown = false;

// Counts the feathers (module badges) the student has earned.
function countFeathers(state) {
  return getModuleBadges(state).filter((badge) => badge.earned).length;
}

// Makes one Ember. With a stage number it's a fixed picture of that stage (for the gallery).
function createEmber(fixedStage) {
  const state = loadState();
  const wrapper = document.createElement("div");
  wrapper.className = "ember";
  wrapper.setAttribute("aria-hidden", "true");
  wrapper.dataset.pose = fixedStage ? "idle" : currentPose;
  wrapper.dataset.stage = String(fixedStage || getStage(state).number);
  wrapper.dataset.feathers = String(fixedStage ? FEATHERS_AT_STAGE[fixedStage - 1] : countFeathers(state));
  if (fixedStage) wrapper.dataset.fixed = "true";

  if (typeof createEmberSvg === "function") {
    wrapper.append(createEmberSvg());
  } else {
    const image = document.createElement("img");   // a still Ember, used only if js/ember-art.js fails to load
    image.src = "assets/phoenix.svg";
    image.alt = "";
    wrapper.append(image);
  }
  return wrapper;
}

// Puts a live Ember into every spot on the page marked data-ember-spot.
function mountEmbers() {
  document.querySelectorAll("[data-ember-spot]").forEach((spot) => spot.replaceChildren(createEmber()));
}

// Makes the big Embers (home hero, lesson guide) respond to the pointer and to presses.
function makeEmbersInteractive() {
  if (typeof attachEmberInteractions !== "function") return;
  document.querySelectorAll('[data-ember-spot="hero"] .ember, [data-ember-spot="guide"] .ember').forEach(attachEmberInteractions);
}

// Lists the Embers that react to the student (not the fixed gallery pictures).
function getLiveEmbers() {
  return document.querySelectorAll(".ember:not([data-fixed])");
}

// Shows one pose on every live Ember, restarting its animation.
function showPose(name) {
  currentPose = name;
  getLiveEmbers().forEach((ember) => {
    ember.dataset.pose = "idle";
    void ember.offsetWidth;   // lets the browser restart the animation even for the same pose
    ember.dataset.pose = name;
  });
}

// Plays a pose; short poses end by themselves and hand over to the next celebration or idle.
function playPose(name) {
  clearTimeout(poseTimer);
  showPose(name);
  if (HELD_STATES.includes(name)) return;
  poseTimer = setTimeout(finishPose, POSE_LENGTH_MS[name] || 1200);
}

// Ends a pose: plays the next waiting celebration, or goes back to idle.
function finishPose() {
  if (celebrationQueue.length) playPose(celebrationQueue.shift());
  else showPose("idle");
}

// Asks Ember to show a state. Feedback cuts in at once; celebrations wait in line
// and play once each; context poses never interrupt feedback or celebrations.
function setPhoenixState(name) {
  if (!EMBER_STATES.includes(name)) {
    console.warn("Ember doesn’t know the state \"" + name + "\", so the pose stays the same.");
    return;
  }
  const now = Date.now();
  if (name === lastRequest.name && now - lastRequest.time < 1000) return;   // the same request twice in a second plays once
  lastRequest = { name, time: now };

  const isBusy = !HELD_STATES.includes(currentPose);
  if (FEEDBACK_STATES.includes(name)) { playPose(name); return; }
  if (CELEBRATION_STATES.includes(name)) {
    if (isBusy) celebrationQueue.push(name);
    else playPose(name);
    return;
  }
  if (isBusy && (FEEDBACK_STATES.includes(currentPose) || CELEBRATION_STATES.includes(currentPose))) return;
  playPose(name);
}

// Updates every live Ember's stage and feathers after new progress.
function updateEmbers() {
  const state = loadState();
  getLiveEmbers().forEach((ember) => {
    ember.dataset.stage = String(getStage(state).number);
    ember.dataset.feathers = String(countFeathers(state));
  });
}

// Shows a short line in Ember's speech bubble. Unasked tips follow the Tips setting,
// and at most one unasked tip appears per page.
function emberSay(text, wasAsked) {
  const bubble = document.getElementById("ember-bubble");
  const bubbleText = document.getElementById("ember-bubble-text");
  const announcer = document.getElementById("ember-announcer");
  if (!text || !bubble || !bubbleText) return;
  if (!wasAsked) {
    if (!loadState().settings.tips || unaskedTipShown) return;
    unaskedTipShown = true;
  }
  bubbleText.textContent = text;
  bubble.dataset.open = "true";
  if (announcer) announcer.textContent = text;   // the one polite live region for Ember
}

// Hides Ember's speech bubble.
function closeEmberBubble() {
  const bubble = document.getElementById("ember-bubble");
  if (bubble) bubble.dataset.open = "false";
}

// Wires up the bubble's Dismiss and Minimize buttons, and Escape to dismiss.
function setupEmberBubble() {
  const dismiss = document.getElementById("ember-dismiss");
  const minimize = document.getElementById("ember-minimize");
  if (dismiss) dismiss.addEventListener("click", closeEmberBubble);
  if (minimize) {
    minimize.addEventListener("click", () => {
      updateSetting("emberMinimized", true);
      applySettings();
      closeEmberBubble();
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !document.querySelector("dialog[open]")) closeEmberBubble();
  });
}

// After new progress: celebrate feathers and growth the student hasn't seen yet, exactly once.
// When a reward panel (js/rewards.js) is showing this progress, the panel shows the growth
// and feathers itself and records them as seen, so this only updates and poses Ember.
function celebrateNewProgress() {
  const state = loadState();
  const earnedBadges = getModuleBadges(state).filter((badge) => badge.earned);
  const newBadges = earnedBadges.filter((badge) => !state.seen.badges.includes(badge.id));
  const stage = getStage(state);
  const panelShowsIt = typeof isRewardMomentOpen === "function" && isRewardMomentOpen();

  updateEmbers();
  if (newBadges.length) {
    setPhoenixState("badgeEarned");
    if (!panelShowsIt) newBadges.forEach((badge) => showToast("New feather: " + badge.name));
  }
  if (stage.number > state.seen.stage) {
    setPhoenixState("evolve");
    showEvolution(stage);
  }
  if (!panelShowsIt) recordSeen(earnedBadges.map((badge) => badge.id), Math.max(stage.number, state.seen.stage));
}

// Shows the evolution scene: the page dims and Ember appears at the new stage.
// Skipped while a reward panel shows the growth in place, so nothing covers the next action.
function showEvolution(stage) {
  if (typeof isRewardMomentOpen === "function" && isRewardMomentOpen()) return;
  let dialog = document.getElementById("evolution-dialog");
  if (!dialog) {
    dialog = makeElement("dialog", "evolution-dialog");
    dialog.id = "evolution-dialog";
    dialog.setAttribute("aria-labelledby", "evolution-title");
    document.body.append(dialog);
  }
  const art = makeElement("div", "evolution-art");
  const ember = createEmber(stage.number);
  ember.dataset.pose = "evolve";
  art.append(ember);
  const title = makeElement("h2", "", "Ember grew to " + stage.name);
  title.id = "evolution-title";
  const closeButton = makeElement("button", "button button-primary", "Keep going");
  closeButton.type = "button";
  closeButton.addEventListener("click", () => dialog.close());
  const actions = makeElement("div", "dialog-actions");
  actions.append(closeButton);
  dialog.replaceChildren(art, title, makeElement("p", "", "New: " + stage.change + "."), actions);
  if (!dialog.open) dialog.showModal();
  closeButton.focus();
}

// Starts Ember on a page: draws every Ember, then says hello on the home page.
function startEmber() {
  mountEmbers();
  setupEmberBubble();
  makeEmbersInteractive();
  if (document.body.dataset.page === "home") {
    const state = loadState();
    setPhoenixState(state.completedLessons.length || state.lastLocation ? "returning" : "welcome");
  }
}
