// onboarding.js: first-visit setup on the path page (learn.html). Owner: Member B.
// One paper dialog, five short steps: hello from Ember, why you're here, how much you've
// used AI, a daily goal, and "your path is ready". Ember says hello at the top of the first
// step, then stands beside his speech bubble under the questions for the rest: he looks at
// the card you move to, reacts to each pick in his own way, and says what that pick changes
// (the unit he'll suggest after the tour, or the minutes a goal takes). Every line is
// scripted. The answers come from fixed lists, so nothing here can identify the student.
// They are saved with updateProfile() in storage.js.

const ONBOARDING_STEPS = ["hello", "reason", "experience", "goal", "ready"];
const ONBOARDING_SVG = "http://www.w3.org/2000/svg";

// DRAFT: rewrite in our own words
const ONBOARDING_REASONS = [
  { id: "school", icon: "backpack", title: "School and homework", detail: "Use AI on assignments without skipping the learning.", mood: "happy", reply: "Smart. AI should help you learn, not skip the learning." },
  { id: "curious", icon: "lens", title: "Curious how AI works", detail: "Find out what really happens when a chatbot answers.", mood: "amazed", reply: "Me too! Let’s open up the machine." },
  { id: "results", icon: "spark", title: "Get better results from AI", detail: "For projects, clubs, a job or a hobby.", mood: "hop", reply: "Good prompts and good checks. We’ll build both." },
  { id: "teach", icon: "people", title: "Help others use AI well", detail: "Friends, family or younger students.", mood: "wave", reply: "Teaching is the best way to learn." }
];

// DRAFT: rewrite in our own words
const ONBOARDING_LEVELS = [
  { id: "new", bars: 1, title: "Hardly ever", detail: "I’ve barely tried a chatbot.", mood: "wave", reply: "Perfect place to start. No experience needed." },
  { id: "some", bars: 2, title: "Now and then", detail: "I’ve asked a chatbot a few things.", mood: "happy", reply: "Then you’ve probably seen it be confidently wrong." },
  { id: "often", bars: 3, title: "All the time", detail: "I use AI most weeks.", mood: "amazed", reply: "Great. You’ll find out where it fails, and how to catch it." }
];

// DRAFT: rewrite in our own words
const ONBOARDING_GOALS = [
  { xp: 10, name: "Casual", detail: "About one lesson a day", mood: "happy", sparks: 0, cheer: "Little and often works." },
  { xp: 20, name: "Steady", detail: "Two lessons, or one activity", mood: "hop", sparks: 0, cheer: "Nice and steady." },
  { xp: 30, name: "Serious", detail: "Three lessons a day", mood: "hop", sparks: 6, cheer: "Ooh, serious!" },
  { xp: 50, name: "Intense", detail: "Five lessons, or a quiz pass", mood: "amazed", sparks: 10, cheer: "Intense! I can feel the heat." }
];

// What Ember says when pressed during setup, in his bubble. DRAFT: rewrite in our own words.
const ONBOARDING_TAP_LINES = [
  "Hehe! There’s no wrong answer.",
  "Nothing you pick leaves this browser.",
  "You can change all of this later.",
  "I’m listening… well, reading."
];
const ONBOARDING_TAP_REST_MS = 2800;   // how long a tap's answer stays before his last line comes back

// Small 24 by 24 icons for the choice cards.
// Which Pika icon (js/icons.js) each choice and button uses.
const ONBOARDING_ICON_NAMES = { backpack: "pencil", lens: "search", spark: "sparkle", people: "people", back: "arrowLeft" };

// Everything setup keeps track of while it's open.
const onboarding = {
  dialog: null,
  index: 0,                 // which step is showing, from 0
  answers: { reason: "", experience: "", dailyGoal: 20 },
  onDone: null,
  busy: false,              // true while a step is sliding in
  line: "",                 // what Ember last said, so a tap's answer can hand back to it
  taps: 0,
  tapTimer: 0
};

/* ---------- Small helpers ---------- */

// True when the student allows animation (device setting and our Animations switch).
function onboardingMotionAllowed() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// Makes one icon for setup, from the shared Pika icon set.
function makeOnboardingIcon(name) {
  return makeIcon(ONBOARDING_ICON_NAMES[name] || name, "onb-icon");
}

// Draws 1 to 3 filled bars out of 3, for the experience choices.
function makeLevelBars(filled) {
  const bars = makeElement("span", "onb-bars");
  bars.setAttribute("aria-hidden", "true");
  for (let index = 1; index <= 3; index += 1) {
    const bar = makeElement("span", "onb-bar");
    bar.dataset.on = String(index <= filled);
    bars.append(bar);
  }
  return bars;
}

// About how many minutes a day a goal means, from the course's average lesson length.
function getGoalMinutes(xp) {
  const lessons = MODULES.flatMap((module) => module.lessons);
  const average = lessons.reduce((sum, lesson) => sum + (lesson.minutes || 12), 0) / Math.max(1, lessons.length);
  return Math.round(((xp / XP_PER_LESSON) * average) / 5) * 5;
}

/* ---------- Who sees setup ---------- */

// True for a brand-new student: setup not done yet and no XP earned.
function shouldOnboard(state) {
  return !(state.profile && state.profile.onboarded) && getXP(state) === 0;
}

// Testing only, and only on localhost: learn.html?onboard=3 opens setup at step 3.
function getForcedOnboardingStep() {
  if (!["localhost", "127.0.0.1"].includes(location.hostname)) return 0;
  const step = Number(new URLSearchParams(location.search).get("onboard"));
  return step >= 1 && step <= ONBOARDING_STEPS.length ? step : 0;
}

/* ---------- Ember's side ---------- */

// Writes a line into Ember's bubble, one word at a time where js/walkthrough.js can do that.
function writeOnboardingLine(text) {
  const line = onboarding.dialog.querySelector(".onb-line");
  if (typeof writeSpokenLine === "function") writeSpokenLine(line, text);
  else line.textContent = text;
}

// The Ember that's speaking: the big one on the hello step, the one beside the bubble after that.
function getSpeakingEmber() {
  const spot = onboarding.dialog.dataset.step === "hello" ? ".onb-ember .ember" : ".onb-buddy .ember";
  return onboarding.dialog.querySelector(spot);
}

// Has Ember say a line in his bubble and play a reaction, with a few sparks for big moments.
function setOnboardingLine(text, reaction, sparks) {
  onboarding.line = text;
  clearTimeout(onboarding.tapTimer);
  writeOnboardingLine(text);
  const ember = getSpeakingEmber();
  if (!ember || !reaction || !onboardingMotionAllowed()) return;
  if (typeof playEmberMood === "function") playEmberMood(ember, reaction);
  if (sparks && typeof burstEmberFx === "function") burstEmberFx(ember, "spark", sparks);
}

// A tap on Ember gets a short answer in his bubble; then his last line comes back.
function answerOnboardingTap(ember) {
  if (!onboarding.dialog || ember.dataset.justDragged === "true") return;   // the end of a drag isn't a tap
  writeOnboardingLine(ONBOARDING_TAP_LINES[onboarding.taps % ONBOARDING_TAP_LINES.length]);
  onboarding.taps += 1;
  clearTimeout(onboarding.tapTimer);
  onboarding.tapTimer = setTimeout(() => { if (onboarding.dialog) writeOnboardingLine(onboarding.line); }, ONBOARDING_TAP_REST_MS);
}

// Turns Ember's eyes toward a card when it gets keyboard focus (the pointer already moves them).
function lookAtChoice(card) {
  if (!card.classList.contains("onb-choice") || typeof trackEmberPointer !== "function") return;
  const box = card.getBoundingClientRect();
  trackEmberPointer({ clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 });
}

// Ember's answer to a pick, plus what the pick changes: the unit he'll suggest after the tour
// (from js/walkthrough.js), or how many minutes a goal takes.
function getChoiceReply(field, choice) {
  if (field === "dailyGoal") return choice.cheer + " That’s about " + getGoalMinutes(choice.value) + " minutes a day.";
  const lists = {
    reason: typeof START_BY_REASON !== "undefined" ? START_BY_REASON : null,
    experience: typeof START_BY_EXPERIENCE !== "undefined" ? START_BY_EXPERIENCE : null
  };
  const pick = lists[field] && lists[field][choice.value];
  const module = pick && MODULES.find((item) => item.id === pick.module);
  return module ? choice.reply + " I’ll suggest Unit " + module.number + ", " + module.title + "." : choice.reply;
}

/* ---------- Building the dialog ---------- */

// Builds the paper dialog: a top row (Back and "1 of 5"), the step panel,
// Ember's short line and the footer buttons.
function buildOnboardingDialog() {
  const dialog = makeElement("dialog", "onb");
  dialog.setAttribute("aria-labelledby", "onb-heading");
  dialog.addEventListener("cancel", (event) => event.preventDefault());   // Escape doesn't skip setup by accident

  const top = makeElement("div", "onb-top");
  const back = makeButton("onb-back", "", goBackOnboarding);
  back.setAttribute("aria-label", "Back");
  back.append(makeOnboardingIcon("back"));
  const progress = makeElement("p", "onb-progress");
  top.append(back, progress);   // no Skip: every new student answers the three questions, then takes the tour

  const panel = makeElement("div", "onb-panel");
  const line = makeElement("p", "onb-line");
  line.setAttribute("aria-live", "polite");
  const companion = makeElement("div", "onb-companion");
  companion.append(buildOnboardingEmber("onb-buddy"), line);
  const foot = makeElement("div", "onb-foot");
  const body = makeElement("div", "onb-body");
  body.append(panel, companion);
  dialog.append(top, body, foot);
  return dialog;
}

// One interactive Ember: the big hello Ember ("onb-ember") or the one beside the bubble ("onb-buddy").
function buildOnboardingEmber(className) {
  const spot = makeElement("div", className);
  if (typeof createEmber !== "function") return spot;
  const ember = createEmber();
  spot.append(ember);
  if (typeof attachEmberInteractions === "function") attachEmberInteractions(ember);
  if (className === "onb-buddy") {
    ember.addEventListener("click", () => answerOnboardingTap(ember));
    ember.addEventListener("keydown", (event) => { if ((event.key === "Enter" || event.key === " ") && !event.repeat) answerOnboardingTap(ember); });
  }
  return spot;
}

// Builds one step's content (heading, words and choices) and its footer buttons.
function buildOnboardingStep(name) {
  const step = makeElement("div", "onb-step");
  step.dataset.step = name;
  const builders = { hello: buildHelloStep, reason: buildReasonStep, experience: buildExperienceStep, goal: buildGoalStep, ready: buildReadyStep };
  builders[name](step);
  return step;
}

// A step's heading. It takes focus when the step appears, so screen readers start there.
function makeOnboardingHeading(text) {
  const heading = makeElement("h2", "onb-heading", text);
  heading.id = "onb-heading";
  heading.tabIndex = -1;
  return heading;
}

// Step 1: hello.
function buildHelloStep(step) {
  // DRAFT: rewrite in our own words
  step.append(
    buildOnboardingEmber("onb-ember"),
    makeOnboardingHeading("Hi, I’m Ember."),
    makeElement("p", "onb-lead", "Flare Academy is " + getLessonCount() + " short lessons on using AI well, and on catching it when it’s wrong."),
    makeElement("p", "onb-note", "Three quick questions and your path is ready. Nothing you pick leaves this browser.")
  );
}

// Step 2: why are you here?
function buildReasonStep(step) {
  step.append(makeOnboardingHeading("What brings you here?"), makeElement("p", "onb-lead", "Pick the one that fits best."));
  step.append(buildChoiceGroup("reason", ONBOARDING_REASONS.map((reason) => ({
    value: reason.id, title: reason.title, detail: reason.detail, reply: reason.reply, mood: reason.mood, art: makeOnboardingIcon(reason.icon)
  })), "onb-choices-grid"));
}

// Step 3: how much have you used AI?
function buildExperienceStep(step) {
  step.append(makeOnboardingHeading("How much have you used AI?"), makeElement("p", "onb-lead", "Chatbots, homework helpers, image makers: they all count."));
  step.append(buildChoiceGroup("experience", ONBOARDING_LEVELS.map((level) => ({
    value: level.id, title: level.title, detail: level.detail, reply: level.reply, mood: level.mood, art: makeLevelBars(level.bars)
  })), "onb-choices-list"));
}

// Step 4: pick a daily goal.
function buildGoalStep(step) {
  step.append(makeOnboardingHeading("Pick a daily goal"), makeElement("p", "onb-lead", "XP comes from lessons (" + XP_PER_LESSON + "), activities (" + XP_PER_ACTIVITY + ") and passing a unit quiz (" + XP_PER_QUIZ_PASS + ")."));
  step.append(buildChoiceGroup("dailyGoal", ONBOARDING_GOALS.map((goal) => {
    const art = makeElement("span", "onb-goal-xp");
    art.append(makeElement("strong", "", String(goal.xp)), makeElement("span", "", "XP"));
    return { value: goal.xp, title: goal.name, detail: goal.detail, cheer: goal.cheer, mood: goal.mood, sparks: goal.sparks, art };
  }), "onb-choices-list onb-choices-goals"));
}

// Step 5: your path is ready, with a summary of the choices.
function buildReadyStep(step) {
  const first = MODULES[0];
  const lesson = first.lessons[0];
  const reason = ONBOARDING_REASONS.find((item) => item.id === onboarding.answers.reason);
  const level = ONBOARDING_LEVELS.find((item) => item.id === onboarding.answers.experience);
  const goal = ONBOARDING_GOALS.find((item) => item.xp === onboarding.answers.dailyGoal) || ONBOARDING_GOALS[1];
  const summary = makeElement("dl", "onb-summary");
  [
    ["You’re here for", reason ? reason.title : ""],
    ["You’ve used AI", level ? level.title.toLowerCase() : ""],
    ["Daily goal", goal.name + ", " + goal.xp + " XP a day"],
    ["First lesson", "1.1 " + lesson.title + ", " + lesson.minutes + " min"]
  ].filter(([, value]) => value).forEach(([term, value]) => {
    const row = makeElement("div", "onb-summary-row");
    row.append(makeElement("dt", "", term), makeElement("dd", "", value));
    summary.append(row);
  });
  step.append(makeOnboardingHeading("Your path is ready"), makeElement("p", "onb-lead", "Next, Ember shows you around the units and suggests where to start. Unit 1, " + first.title + ", opens with a game: guess the next word the way a chatbot does."), summary);
}

// A group of radio-style choice cards. Arrow keys move between them; picking one saves the answer.
function buildChoiceGroup(field, choices, className) {
  const group = makeElement("div", "onb-choices " + className);
  group.setAttribute("role", "radiogroup");
  group.setAttribute("aria-labelledby", "onb-heading");
  const buttons = choices.map((choice) => {
    const button = makeElement("button", "onb-choice");
    button.type = "button";
    button.setAttribute("role", "radio");
    button.dataset.value = String(choice.value);
    const art = makeElement("span", "onb-choice-art");
    art.append(choice.art);
    const text = makeElement("span", "onb-choice-text");
    text.append(makeElement("span", "onb-choice-title", choice.title), makeElement("span", "onb-choice-detail", choice.detail));
    button.append(art, text, makeElement("span", "onb-choice-check"));
    button.addEventListener("click", () => pickChoice(group, field, choice, button));
    return button;
  });
  buttons.forEach((button) => group.append(button));
  group.addEventListener("keydown", (event) => moveChoiceFocus(event, group, field, choices));
  group.addEventListener("focusin", (event) => lookAtChoice(event.target));
  markChoices(group, String(onboarding.answers[field]));
  return group;
}

// Saves one picked answer, marks it, and lets Ember react to it in his own way.
function pickChoice(group, field, choice, button) {
  onboarding.answers[field] = choice.value;
  markChoices(group, String(choice.value));
  button.focus();
  setOnboardingLine(getChoiceReply(field, choice), choice.mood || "happy", choice.sparks);
  updateOnboardingFoot();
}

// Marks which card is picked, and keeps exactly one card in the Tab order.
function markChoices(group, value) {
  const buttons = Array.from(group.querySelectorAll(".onb-choice"));
  const hasPick = buttons.some((button) => button.dataset.value === value);
  buttons.forEach((button, index) => {
    const picked = button.dataset.value === value;
    button.setAttribute("aria-checked", String(picked));
    button.tabIndex = picked || (!hasPick && index === 0) ? 0 : -1;
  });
}

// Arrow keys move to the next or previous card and pick it; Enter on a picked card continues.
function moveChoiceFocus(event, group, field, choices) {
  const buttons = Array.from(group.querySelectorAll(".onb-choice"));
  const index = buttons.indexOf(document.activeElement);
  if (index < 0) return;
  let next = -1;
  if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % buttons.length;
  if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index - 1 + buttons.length) % buttons.length;
  if (event.key === "Home") next = 0;
  if (event.key === "End") next = buttons.length - 1;
  if (event.key === "Enter" && buttons[index].getAttribute("aria-checked") === "true") {
    event.preventDefault();
    goNextOnboarding();
    return;
  }
  if (next < 0) return;
  event.preventDefault();
  pickChoice(group, field, choices[next], buttons[next]);
}

/* ---------- Moving between steps ---------- */

// The answer a step needs before Continue works, or "" if it needs none.
function getStepField(name) {
  return { reason: "reason", experience: "experience", goal: "dailyGoal" }[name] || "";
}

// Redraws the footer buttons for the step that's showing.
function updateOnboardingFoot() {
  const foot = onboarding.dialog.querySelector(".onb-foot");
  const name = ONBOARDING_STEPS[onboarding.index];
  if (name === "ready") {
    // One way on: the tour of the modules, which ends with Ember's suggestion of where to start
    const tour = makeButton("button button-primary onb-tour", "Show me the units", () => finishOnboarding("tour"));
    foot.replaceChildren(tour);
    return;
  }
  const field = getStepField(name);
  const ready = !field || Boolean(onboarding.answers[field]);
  const next = makeButton("button button-primary onb-next", name === "hello" ? "Let’s go" : "Continue", goNextOnboarding);
  next.setAttribute("aria-disabled", String(!ready));
  const old = foot.querySelector(".onb-next");
  const hadFocus = old && document.activeElement === old;
  foot.replaceChildren(next);
  if (hadFocus) next.focus();
}

// Ember's line when a step opens, before you pick. It says how the answer will be used.
function getStepLine(name) {
  // DRAFT: rewrite in our own words
  const lines = {
    hello: "",
    reason: "Pick the closest one. It helps me suggest where to start.",
    experience: "Be honest! This only changes where I suggest you start.",
    goal: "Small goals are fine. Showing up is what keeps the streak.",
    ready: "All set! Press Show me the units and I’ll show you around."
  };
  return lines[name];
}

// Ember's reaction when a step opens: a wave hello, a hop when the path is ready, calm otherwise.
function getStepReaction(name) {
  return { hello: "wave", ready: "hop" }[name] || "";
}

// Shows one step: slides the old one out and the new one in, then moves focus to its heading.
function showOnboardingStep(index, direction) {
  onboarding.index = index;
  const name = ONBOARDING_STEPS[index];
  const panel = onboarding.dialog.querySelector(".onb-panel");
  const oldStep = panel.querySelector(".onb-step");
  const newStep = buildOnboardingStep(name);
  onboarding.dialog.dataset.step = name;
  onboarding.dialog.querySelector(".onb-back").hidden = index === 0;
  onboarding.dialog.querySelector(".onb-progress").textContent = (index + 1) + " of " + ONBOARDING_STEPS.length;
  panel.append(newStep);
  updateOnboardingFoot();
  setOnboardingLine(getStepLine(name), getStepReaction(name), name === "ready" ? 8 : 0);
  slideSteps(oldStep, newStep, direction);
  newStep.querySelector(".onb-heading").focus({ preventScroll: true });
}

// Slides the outgoing step away and the incoming one in from the side you're heading (260 ms),
// or swaps them at once when motion is off.
function slideSteps(oldStep, newStep, direction) {
  if (!oldStep) return;
  if (!onboardingMotionAllowed() || typeof newStep.animate !== "function") { oldStep.remove(); return; }
  onboarding.busy = true;
  oldStep.classList.add("is-leaving");
  const shift = 24 * direction;
  const leave = { duration: 180, easing: "cubic-bezier(0.4, 0, 1, 1)" };
  const arrive = { duration: 260, easing: "cubic-bezier(0.23, 1, 0.32, 1)" };
  oldStep.animate([{ opacity: 1, transform: "translateX(0)" }, { opacity: 0, transform: "translateX(" + -shift + "px)" }], leave).onfinish = () => oldStep.remove();
  newStep.animate([{ opacity: 0, transform: "translateX(" + shift + "px)" }, { opacity: 1, transform: "translateX(0)" }], arrive).onfinish = () => { onboarding.busy = false; };
}

// The dialog's arrival (and, played backwards, its exit): it rises 8 px out of a fade.
function getOnboardingFrames() {
  return [{ opacity: 0, transform: "translateY(8px) scale(0.98)" }, { opacity: 1, transform: "translateY(0) scale(1)" }];
}

// Fades the dim behind the dialog in or out, where the browser can animate it.
function fadeOnboardingBackdrop(dialog, show, duration) {
  try {
    dialog.animate([{ opacity: show ? 0 : 1 }, { opacity: show ? 1 : 0 }], { duration, easing: "ease-out", fill: "forwards", pseudoElement: "::backdrop" });
  } catch (error) {
    // Older browsers can't animate ::backdrop; it simply appears.
  }
}

// Continue: goes to the next step once the current one has its answer.
function goNextOnboarding() {
  if (onboarding.busy) return;
  const name = ONBOARDING_STEPS[onboarding.index];
  const field = getStepField(name);
  if (field && !onboarding.answers[field]) {
    setOnboardingLine("Pick one first, then continue.", "amazed");
    const first = onboarding.dialog.querySelector(".onb-step:not(.is-leaving) .onb-choice");
    if (first) first.focus();
    return;
  }
  if (onboarding.index < ONBOARDING_STEPS.length - 1) showOnboardingStep(onboarding.index + 1, 1);
}

// Back: goes to the step before.
function goBackOnboarding() {
  if (onboarding.busy || onboarding.index === 0) return;
  showOnboardingStep(onboarding.index - 1, -1);
}

/* ---------- Finishing ---------- */

// Saves the answers so setup never shows again.
function saveOnboardingAnswers() {
  updateProfile({
    onboarded: true,
    reason: onboarding.answers.reason,
    experience: onboarding.answers.experience,
    dailyGoal: onboarding.answers.dailyGoal
  });
}

// Closes setup (fading out), saves the answers and tells the page how it ended:
// "tour", "skip" or "lesson".
function finishOnboarding(how) {
  if (!onboarding.dialog) return;
  saveOnboardingAnswers();
  const dialog = onboarding.dialog;
  const close = () => {
    dialog.close();
    dialog.remove();
    onboarding.dialog = null;
    if (onboarding.onDone) onboarding.onDone(how);
  };
  if (!onboardingMotionAllowed() || typeof dialog.animate !== "function") { close(); return; }
  fadeOnboardingBackdrop(dialog, false, 180);
  dialog.animate(getOnboardingFrames().reverse(), { duration: 180, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" }).onfinish = close;
}

// Opens setup. options.startAt picks the first step (1 to 5); options.onDone(how) runs at the end.
function startOnboarding(options) {
  const settings = options || {};
  const saved = loadState().profile || {};
  onboarding.answers = { reason: saved.reason || "", experience: saved.experience || "", dailyGoal: getDailyGoal(loadState()) };
  onboarding.onDone = settings.onDone || null;
  onboarding.dialog = buildOnboardingDialog();
  document.body.append(onboarding.dialog);
  onboarding.dialog.showModal();
  showOnboardingStep(Math.max(0, (settings.startAt || 1) - 1), 1);
  if (onboardingMotionAllowed() && typeof onboarding.dialog.animate === "function") {
    fadeOnboardingBackdrop(onboarding.dialog, true, 220);
    onboarding.dialog.animate(getOnboardingFrames(), { duration: 260, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
  }
}
