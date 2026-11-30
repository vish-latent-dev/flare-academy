// onboarding.js: first-visit setup on the path page (learn.html). Owner: Member B.
// Five short steps with Ember: hello, why you're here, how much you've used AI, a daily
// goal, and "your path is ready". The answers are picked from fixed lists, so nothing
// here can identify the student. They are saved with updateProfile() in storage.js.

const ONBOARDING_STEPS = ["hello", "reason", "experience", "goal", "ready"];
const ONBOARDING_SVG = "http://www.w3.org/2000/svg";

// DRAFT: rewrite in our own words
const ONBOARDING_REASONS = [
  { id: "school", icon: "backpack", title: "School and homework", detail: "Use AI on assignments without skipping the learning.", reply: "Smart. We'll practice using AI so it helps you learn, not skip the learning." },
  { id: "curious", icon: "lens", title: "Curious how AI works", detail: "Find out what really happens when a chatbot answers.", reply: "Me too! Unit 1 opens up the machine." },
  { id: "results", icon: "spark", title: "Get better results from AI", detail: "For projects, clubs, a job or a hobby.", reply: "Good prompts and good checks. We'll build both." },
  { id: "teach", icon: "people", title: "Help others use AI well", detail: "Friends, family or younger students.", reply: "Teaching is the best way to learn. You'll have plenty to share." }
];

// DRAFT: rewrite in our own words
const ONBOARDING_LEVELS = [
  { id: "new", bars: 1, title: "Hardly ever", detail: "I've barely tried a chatbot.", reply: "Perfect place to start. No experience needed." },
  { id: "some", bars: 2, title: "Now and then", detail: "I've asked a chatbot a few things.", reply: "Then you've probably seen it be confidently wrong. We'll learn to spot that." },
  { id: "often", bars: 3, title: "All the time", detail: "I use AI most weeks.", reply: "Great. You'll find out where it fails, and how to catch it." }
];

// DRAFT: rewrite in our own words
const ONBOARDING_GOALS = [
  { xp: 10, name: "Casual", detail: "About one lesson a day" },
  { xp: 20, name: "Steady", detail: "Two lessons, or one activity" },
  { xp: 30, name: "Serious", detail: "Three lessons a day" },
  { xp: 50, name: "Intense", detail: "Five lessons, or a quiz pass" }
];

// Small 24 by 24 icons for the choice cards.
const ONBOARDING_ICONS = {
  backpack: [{ d: "M8 6V5a4 4 0 0 1 8 0v1h.5A3.5 3.5 0 0 1 20 9.5V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9.5A3.5 3.5 0 0 1 7.5 6zm2 0h4V5a2 2 0 0 0-4 0zm-2 8v3h8v-3z", evenodd: true }],
  lens: [{ d: "M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z", stroke: 2.4 }, { d: "M15.6 15.6 20 20", stroke: 2.8 }],
  spark: [{ d: "M10 3.5c.8 4.2 2.6 6 6.8 6.8-4.2.8-6 2.6-6.8 6.8-.8-4.2-2.6-6-6.8-6.8 4.2-.8 6-2.6 6.8-6.8z" }, { d: "M18 14c.4 2 1.3 2.9 3.3 3.3-2 .4-2.9 1.3-3.3 3.3-.4-2-1.3-2.9-3.3-3.3 2-.4 2.9-1.3 3.3-3.3z" }],
  people: [{ d: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm-6.5 9c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6z" }, { d: "M17 10.5a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6zm.4 2.2c2.4.4 4.1 2.4 4.1 5.3h-4.4c-.2-2-1-3.8-2.3-5 .8-.3 1.7-.4 2.6-.3z" }],
  back: [{ d: "M14.5 5.5 8 12l6.5 6.5", stroke: 2.6 }]
};

// Everything setup keeps track of while it's open.
const onboarding = {
  dialog: null,
  index: 0,                 // which step is showing, from 0
  answers: { reason: "", experience: "", dailyGoal: 20 },
  onDone: null,
  busy: false               // true while a step is sliding in
};

/* ---------- Small helpers ---------- */

// True when the student allows animation (device setting and our Animations switch).
function onboardingMotionAllowed() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// Makes one icon from ONBOARDING_ICONS.
function makeOnboardingIcon(name) {
  const svg = document.createElementNS(ONBOARDING_SVG, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  ONBOARDING_ICONS[name].forEach((part) => {
    const shape = document.createElementNS(ONBOARDING_SVG, "path");
    shape.setAttribute("d", part.d);
    if (part.evenodd) shape.setAttribute("fill-rule", "evenodd");
    if (part.stroke) {
      shape.setAttribute("fill", "none");
      shape.setAttribute("stroke", "currentColor");
      shape.setAttribute("stroke-width", String(part.stroke));
      shape.setAttribute("stroke-linecap", "round");
      shape.setAttribute("stroke-linejoin", "round");
    } else {
      shape.setAttribute("fill", "currentColor");
    }
    svg.append(shape);
  });
  return svg;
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

// Changes what Ember says, and plays a small reaction so the change is noticed.
function setOnboardingLine(text, reaction) {
  const line = onboarding.dialog.querySelector(".onb-bubble-text");
  line.textContent = text;
  const bubble = onboarding.dialog.querySelector(".onb-bubble");
  if (onboardingMotionAllowed() && typeof bubble.animate === "function") {
    bubble.animate([{ transform: "scale(0.94)", opacity: 0.4 }, { transform: "scale(1)", opacity: 1 }], { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }
  const ember = onboarding.dialog.querySelector(".onb-ember .ember");
  if (ember && reaction && onboardingMotionAllowed()) {
    delete ember.dataset.react;
    void ember.offsetWidth;   // lets the same reaction restart
    ember.dataset.react = reaction;
    setTimeout(() => { delete ember.dataset.react; }, 1100);
  }
}

/* ---------- Building the dialog ---------- */

// Builds the full-screen dialog: top bar, Ember with her bubble, the step panel and the footer.
function buildOnboardingDialog() {
  const dialog = makeElement("dialog", "onb");
  dialog.setAttribute("aria-labelledby", "onb-heading");
  dialog.addEventListener("cancel", (event) => event.preventDefault());   // Escape doesn't skip setup by accident

  const top = makeElement("div", "onb-top");
  const back = makeButton("onb-back", "", goBackOnboarding);
  back.setAttribute("aria-label", "Back");
  back.append(makeOnboardingIcon("back"));
  const progress = makeElement("div", "onb-progress");
  progress.setAttribute("role", "progressbar");
  progress.setAttribute("aria-label", "Setup progress");
  progress.setAttribute("aria-valuemin", "1");
  progress.setAttribute("aria-valuemax", String(ONBOARDING_STEPS.length));
  progress.append(makeElement("span", "onb-progress-fill"));
  const skip = makeButton("text-button onb-skip", "Skip setup", () => finishOnboarding("skip"));
  top.append(back, progress, skip);

  const guide = makeElement("div", "onb-guide");
  const bubble = makeElement("div", "onb-bubble");
  const line = makeElement("p", "onb-bubble-text");
  line.setAttribute("aria-live", "polite");
  bubble.append(line);
  const emberSpot = makeElement("div", "onb-ember");
  if (typeof createEmber === "function") {
    const ember = createEmber();
    emberSpot.append(ember);
    if (typeof attachEmberInteractions === "function") attachEmberInteractions(ember);
  }
  guide.append(bubble, emberSpot);

  const panel = makeElement("div", "onb-panel");
  const foot = makeElement("div", "onb-foot");
  const body = makeElement("div", "onb-body");
  body.append(guide, panel);
  dialog.append(top, body, foot);
  return dialog;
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
    makeOnboardingHeading("Hi, I'm Ember."),
    makeElement("p", "onb-lead", "I'll be beside you on every step of Flare Academy: " + getLessonCount() + " short lessons on using AI well, and on catching it when it's wrong."),
    makeElement("p", "onb-note", "Three quick questions, and your path is ready. Nothing you pick here leaves this browser.")
  );
}

// Step 2: why are you here?
function buildReasonStep(step) {
  step.append(makeOnboardingHeading("What brings you here?"), makeElement("p", "onb-lead", "Pick the one that fits best."));
  step.append(buildChoiceGroup("reason", ONBOARDING_REASONS.map((reason) => ({
    value: reason.id, title: reason.title, detail: reason.detail, reply: reason.reply, art: makeOnboardingIcon(reason.icon)
  })), "onb-choices-grid"));
}

// Step 3: how much have you used AI?
function buildExperienceStep(step) {
  step.append(makeOnboardingHeading("How much have you used AI?"), makeElement("p", "onb-lead", "Chatbots, homework helpers, image makers: they all count."));
  step.append(buildChoiceGroup("experience", ONBOARDING_LEVELS.map((level) => ({
    value: level.id, title: level.title, detail: level.detail, reply: level.reply, art: makeLevelBars(level.bars)
  })), "onb-choices-list"));
}

// Step 4: pick a daily goal.
function buildGoalStep(step) {
  step.append(makeOnboardingHeading("Pick a daily goal"), makeElement("p", "onb-lead", "XP comes from lessons (10), activities (20) and passing a unit quiz (50)."));
  step.append(buildChoiceGroup("dailyGoal", ONBOARDING_GOALS.map((goal) => {
    const art = makeElement("span", "onb-goal-xp");
    art.append(makeElement("strong", "", String(goal.xp)), makeElement("span", "", "XP"));
    return { value: goal.xp, title: goal.name, detail: goal.detail, reply: "That's about " + getGoalMinutes(goal.xp) + " minutes a day. You can change it any time.", art };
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
    ["You're here for", reason ? reason.title : ""],
    ["You've used AI", level ? level.title.toLowerCase() : ""],
    ["Daily goal", goal.name + ", " + goal.xp + " XP a day"],
    ["First lesson", "1.1 " + lesson.title + ", " + lesson.minutes + " min"]
  ].filter(([, value]) => value).forEach(([term, value]) => {
    const row = makeElement("div", "onb-summary-row");
    row.append(makeElement("dt", "", term), makeElement("dd", "", value));
    summary.append(row);
  });
  step.append(makeOnboardingHeading("Your path is ready"), makeElement("p", "onb-lead", "Unit 1, " + first.title + ", starts with a game: guess the next word like a chatbot does."), summary);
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
  markChoices(group, String(onboarding.answers[field]));
  return group;
}

// Saves one picked answer, marks it, and lets Ember react to it.
function pickChoice(group, field, choice, button) {
  onboarding.answers[field] = choice.value;
  markChoices(group, String(choice.value));
  button.focus();
  setOnboardingLine(choice.reply, "happy");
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
    const start = makeElement("a", "button button-primary button-large onb-start", "Start lesson 1.1");
    start.href = getStepAddress(MODULES[0].id, MODULES[0].lessons[0].id);
    start.addEventListener("click", () => saveOnboardingAnswers());
    const tour = makeButton("button button-quiet button-large onb-tour", "Show me around", () => finishOnboarding("tour"));
    foot.replaceChildren(tour, start);
    return;
  }
  const field = getStepField(name);
  const ready = !field || Boolean(onboarding.answers[field]);
  const next = makeButton("button button-primary button-large onb-next", name === "hello" ? "Let's go" : "Continue", goNextOnboarding);
  next.setAttribute("aria-disabled", String(!ready));
  const old = foot.querySelector(".onb-next");
  const hadFocus = old && document.activeElement === old;
  foot.replaceChildren(next);
  if (hadFocus) next.focus();
}

// Ember's first line for each step.
function getStepLine(name) {
  // DRAFT: rewrite in our own words
  const lines = {
    hello: "Hi! Press me any time to say hi back.",
    reason: "Tell me a little about you. There's no wrong answer.",
    experience: "Honest answers help me give you the right tips.",
    goal: "Small steps every day beat one giant cram.",
    ready: "Let's go! I'll wait for you beside your first lesson."
  };
  return lines[name];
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
  const progress = onboarding.dialog.querySelector(".onb-progress");
  progress.setAttribute("aria-valuenow", String(index + 1));
  progress.setAttribute("aria-valuetext", "Step " + (index + 1) + " of " + ONBOARDING_STEPS.length);
  progress.style.setProperty("--done", String((index + 1) / ONBOARDING_STEPS.length));
  panel.append(newStep);
  updateOnboardingFoot();
  setOnboardingLine(getStepLine(name), name === "ready" ? "spin" : name === "hello" ? "wave" : "");
  slideSteps(oldStep, newStep, direction);
  newStep.querySelector(".onb-heading").focus({ preventScroll: true });
}

// Slides the outgoing step away and the incoming one into place (420 ms), or swaps them at once.
function slideSteps(oldStep, newStep, direction) {
  if (!oldStep) return;
  if (!onboardingMotionAllowed() || typeof newStep.animate !== "function") { oldStep.remove(); return; }
  onboarding.busy = true;
  oldStep.classList.add("is-leaving");
  const shift = 40 * direction;
  const timing = { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
  oldStep.animate([{ opacity: 1, transform: "translateX(0)" }, { opacity: 0, transform: "translateX(" + -shift + "px)" }], timing).onfinish = () => oldStep.remove();
  newStep.animate([{ opacity: 0, transform: "translateX(" + shift + "px)" }, { opacity: 1, transform: "translateX(0)" }], timing).onfinish = () => { onboarding.busy = false; };
}

// Continue: goes to the next step once the current one has its answer.
function goNextOnboarding() {
  if (onboarding.busy) return;
  const name = ONBOARDING_STEPS[onboarding.index];
  const field = getStepField(name);
  if (field && !onboarding.answers[field]) {
    setOnboardingLine("Pick one first, then continue.", "amazed");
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
  dialog.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(1.02)" }], { duration: 320, easing: "cubic-bezier(0.4, 0, 1, 1)" }).onfinish = close;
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
    onboarding.dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: "ease-out" });
  }
}
