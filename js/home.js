// home.js: the home page (home.html), top to bottom: the hero with a big live Ember and a
// playable slice of lesson 1.1 in a floating window; what happens when you press send
// (the layer stack from layers.js, which follows your scrolling); the four skills (the
// gather scene from scroll-choreography.js); five ways in under "What's next?"; the units of
// the path; and a last invitation. Everything comes from the course data, so the counts stay true.
// Ember is scripted, never a chatbot. Each Ember's pose is set here, one pose per action,
// so the same action always gets the same pose. The hero Ember's blink (css/home.css) is
// the only thing that repeats. Owner: Member B.

// The five ways in under "What's next?": the first, for students who aren't sure, is the panel
// (it opens Your path, where setup and Ember's suggestion run); the other four each open a unit's first lesson. icon names come from js/icons.js. DRAFT: our words.
const NEXT_CARDS = [
  { icon: "question", title: "Not sure where to start?", text: "Answer three quick questions and Ember suggests two units.", href: "learn.html?start=questions", cta: "Find my start" },
  { icon: "sparkle", title: "How AI works", text: "See how a chatbot writes, one likely word at a time.", module: "foundations" },
  { icon: "people", title: "AI for schoolwork", text: "Decide what AI should do, and what stays your job.", module: "delegation" },
  { icon: "search", title: "Check what AI says", text: "Test an answer before you trust it or turn it in.", module: "discernment" },
  { icon: "shield", title: "Use AI safely", text: "Privacy, honesty and credit, so you can stand behind your work.", module: "diligence" }
];

// The demo's four steps, in order. "idea" is shown inside the Try view, once you pick.
const DEMO_STEPS = ["guess", "try", "idea", "xp"];
// The demo's own words. DRAFT: rewrite in our own words.
const DEMO_GUESS_HINT = "Pick the word you’d say. Chatbots play this exact game. There’s no wrong answer yet.";
const DEMO_SAVED_NOTE = "Nothing in this demo was saved.";

// Ember's pose for each demo step you move to, and for picks: the most likely word gets
// "correct" (a happy lift), any other pick gets "thinking" (a calm head tilt).
const DEMO_STAGE_POSES = { guess: "returning", try: "guide", xp: "lessonComplete" };
const HERO_ENTRANCE_MS = 600;   // how long the hero Ember takes to rise in (css/home.css)

let demo = null;      // the demo's parts and the student's picks, once it's built

/* ---------- Small helpers ---------- */

// True when the student allows animation (the device setting and our Animations switch).
function homeMotionAllowed() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// Keeps a number between 0 and 1.
function clampUnit(value) {
  return Math.min(1, Math.max(0, value));
}

// Turns a number into a word for small counts ("Seven"), so headings read naturally.
function countWord(number, capital) {
  const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const word = words[number] || String(number);
  return capital ? word.charAt(0).toUpperCase() + word.slice(1) : word;
}

// Writes the real counts into the page: units, lessons, and the first lesson's minutes.
function fillCounts() {
  const first = MODULES[0] && MODULES[0].lessons[0];
  document.querySelectorAll('[data-count="modules"]').forEach((el) => { el.textContent = countWord(MODULES.length, true); });
  document.querySelectorAll('[data-count="lessons"]').forEach((el) => { el.textContent = String(getLessonCount()); });
  if (first && first.minutes) document.querySelectorAll('[data-count="first-minutes"]').forEach((el) => { el.textContent = String(first.minutes); });
}

// Points the start buttons at the right place, with the words from getLearningAction():
// the saved lesson for a returning student, the modules for a new one.
function setBeginLinks() {
  if (typeof getLearningAction !== "function") return;
  const action = getLearningAction();
  ["start-link", "closing-link"].forEach((id) => {
    const link = document.getElementById(id);
    if (!link) return;
    link.href = action.href;
    link.textContent = action.label;
  });
}

// The number of Ember's stage for this student, so every Ember on the page matches.
function getEmberStageNumber() {
  return typeof getStage === "function" ? getStage(loadState()).number : 1;
}

// Puts an Ember at the student's stage into a holder and returns it. It is made with a
// fixed stage (createEmber in js/phoenix.js), so only this file decides its poses.
function mountHomeEmber(holderId, className, size) {
  const holder = document.getElementById(holderId);
  if (!holder || typeof makeEmberImage !== "function") return null;
  const ember = makeEmberImage(className, size, getEmberStageNumber());
  holder.replaceChildren(ember);
  return ember;
}

// Plays one pose on one Ember (css/phoenix.css draws it). The pose stays until the next
// action, so with motion off Ember simply shows that pose's face, standing still.
function setEmberPose(ember, pose) {
  if (!ember || !ember.dataset || !pose) return;
  ember.dataset.pose = "idle";
  void ember.offsetWidth;   // lets the same pose play again
  ember.dataset.pose = pose;
}

// The hero's big Ember: its eyes follow the pointer and a press plays a reaction
// (js/ember-art.js). Once it has risen in, it waves hello one time.
function renderHeroEmber() {
  const ember = mountHomeEmber("hero-ember", "hero-ember-art", 380);
  if (!ember) return;
  if (typeof attachEmberInteractions === "function") attachEmberInteractions(ember);
  if (homeMotionAllowed()) setTimeout(() => setEmberPose(ember, "welcome"), HERO_ENTRANCE_MS);
}

// Counts a number up from 0 in an element, over a set time. With motion off it jumps to the end.
function countUp(element, target, duration, format) {
  if (!element) return;
  if (!homeMotionAllowed() || !duration) { element.textContent = format(target); return; }
  const start = performance.now();
  const tick = (now) => {
    const t = clampUnit((now - start) / duration);
    element.textContent = format(Math.round(target * (1 - Math.pow(1 - t, 3))));
    if (t < 1 && element.isConnected) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- The demo: a playable slice of lesson 1.1 ---------- */

// Finds lesson 1.1 and the first round of its Try it, the parts the demo plays.
function getDemoLesson() {
  const module = MODULES.find((item) => item.id === "foundations") || MODULES[0];
  const lesson = module.lessons[0];
  return { module, lesson, round: lesson.tryIt.rounds[0] };
}

// Makes one choice of a radio-like group: a real button that says whether it's picked.
function makeDemoChoice(className, index, onPick) {
  const button = makeElement("button", className);
  button.type = "button";
  button.setAttribute("role", "radio");
  button.setAttribute("aria-checked", "false");
  button.tabIndex = index === 0 ? 0 : -1;
  button.addEventListener("click", () => onPick(index));
  return button;
}

// Makes a radio-like group: one Tab stop, the arrow keys move between choices, Space or Enter picks.
function makeDemoGroup(className, label, buttons) {
  const group = makeElement("div", className);
  group.setAttribute("role", "radiogroup");
  group.setAttribute("aria-label", label);
  group.append(...buttons);
  group.addEventListener("keydown", (event) => moveDemoFocus(event, buttons));
  return group;
}

// Moves focus inside a group with the arrow keys, Home and End.
function moveDemoFocus(event, buttons) {
  const moves = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  const now = buttons.indexOf(document.activeElement);
  if (now < 0) return;
  let next = null;
  if (event.key in moves) next = (now + moves[event.key] + buttons.length) % buttons.length;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = buttons.length - 1;
  if (next === null) return;
  event.preventDefault();
  buttons.forEach((button, index) => { button.tabIndex = index === next ? 0 : -1; });
  buttons[next].focus();
}

// Marks the picked choice in a group (or none), and makes it the group's one Tab stop.
function markDemoChoice(buttons, picked) {
  const stop = picked === null ? 0 : picked;
  buttons.forEach((button, index) => {
    button.setAttribute("aria-checked", String(index === picked));
    button.tabIndex = index === stop ? 0 : -1;
  });
}

// Makes one step's view, headed by a question that can take focus when the step opens.
function makeDemoView(name, question) {
  const view = makeElement("div", "demo-view");
  view.dataset.view = name;
  view.dataset.revealed = "false";
  const heading = makeElement("h3", "demo-question", question);
  heading.tabIndex = -1;
  view.append(heading);
  return view;
}

// Makes the part of a view that appears once you pick: a line and the button to move on.
function makeDemoReveal(lineClass, line, nextText, nextStage) {
  const reveal = makeElement("div", "demo-reveal");
  reveal.append(makeElement("p", lineClass, line), makeButton("button button-quiet demo-next", nextText, () => showDemoStage(nextStage, true)));
  return reveal;
}

// The guess: the lesson's real question and its choices, then what really happened.
function buildGuessView(lesson) {
  const view = makeDemoView("guess", lesson.bet.question);
  demo.guessButtons = lesson.bet.choices.map((choice, index) => {
    const button = makeDemoChoice("demo-guess", index, pickDemoGuess);
    button.textContent = choice;
    return button;
  });
  view.append(
    makeElement("p", "demo-hint", DEMO_GUESS_HINT),
    makeDemoGroup("demo-guesses", "Your guess", demo.guessButtons),
    makeDemoReveal("demo-result", lesson.bet.result, "Try the " + lesson.tryIt.title.toLowerCase(), "try")
  );
  return view;
}

// One next-word choice: the word, a bar for its odds, the odds, and a "Your pick" mark.
function makeDemoWord(option, index) {
  const button = makeDemoChoice("demo-word", index, pickDemoWord);
  button.style.setProperty("--odds", String(option.odds / 100));
  button.style.setProperty("--i", String(index));
  const bar = makeElement("span", "demo-bar");
  bar.append(makeElement("i"));
  button.append(makeElement("span", "demo-word-text", option.text), bar, makeElement("span", "demo-odds", option.odds + "%"), makeElement("span", "demo-pick", "Your pick"));
  return button;
}

// The Try it: the first round of the next-word game, its honest label, then the key idea.
function buildTryView(lesson, round) {
  const view = makeDemoView("try", round.prompt);
  demo.wordButtons = round.options.map(makeDemoWord);
  view.append(
    makeElement("p", "demo-label", lesson.tryIt.label),
    makeDemoGroup("demo-words", "The next word", demo.wordButtons),
    makeDemoReveal("demo-idea", lesson.aha, "See what you earn", "xp")
  );
  return view;
}

// The reward: what the real lesson earns, a link to it, and Play again.
function buildXpView(module, lesson) {
  const view = makeElement("div", "demo-view");
  view.dataset.view = "xp";
  const heading = makeElement("h3", "demo-question demo-xp");
  heading.tabIndex = -1;
  demo.xpCount = makeElement("span", "demo-xp-count", "+" + XP_PER_LESSON + " XP");
  demo.xpCount.setAttribute("aria-hidden", "true");
  heading.append(demo.xpCount, makeElement("span", "visually-hidden", XP_PER_LESSON + " XP"));
  // DRAFT: rewrite in our own words
  const text = "That’s what the real lesson earns, and it takes about " + lesson.minutes + " minutes. " + DEMO_SAVED_NOTE;
  const open = makeElement("a", "button button-quiet", "Start lesson " + module.number + ".1");
  open.href = getStepAddress(module.id, lesson.id);
  const actions = makeElement("div", "demo-actions");
  actions.append(open, makeButton("demo-again", "Play again", resetDemo));
  view.append(heading, makeElement("p", "demo-result", text), actions);
  return view;
}

// Finds one of the demo's three views by name.
function getDemoView(name) {
  return demo.views.find((view) => view.dataset.view === name);
}

// Shows one step: its view appears, the step list marks where you are, and (when you
// moved on with a button) focus goes to the new step's question so you never lose your place.
function showDemoStage(stage, moveFocus) {
  demo.stage = stage;
  const viewName = stage === "idea" ? "try" : stage;
  demo.views.forEach((view) => { view.dataset.active = String(view.dataset.view === viewName); });
  updateDemoSteps(stage);
  if (moveFocus) setEmberPose(demo.ember, DEMO_STAGE_POSES[stage]);
  if (stage === "xp") {
    countUp(demo.xpCount, XP_PER_LESSON, 600, (value) => "+" + value + " XP");
    announceDemo("The real lesson earns " + XP_PER_LESSON + " XP. " + DEMO_SAVED_NOTE);
  }
  if (moveFocus) getDemoView(viewName).querySelector(".demo-question").focus();
}

// Marks each item of the step list as done, current or still to come.
function updateDemoSteps(stage) {
  const now = DEMO_STEPS.indexOf(stage);
  demo.steps.forEach((item) => {
    const index = DEMO_STEPS.indexOf(item.dataset.step);
    item.dataset.state = index < now ? "done" : index === now ? "current" : "todo";
    if (index === now) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  });
}

// Says a result out loud for screen readers, through the demo's live region.
function announceDemo(text) {
  if (demo.live) demo.live.textContent = text;
}

// The student picks a guess: it's marked, and what really happened appears.
function pickDemoGuess(index) {
  markDemoChoice(demo.guessButtons, index);
  setEmberPose(demo.ember, index === 0 ? "correct" : "thinking");   // the first choice is the usual pattern
  getDemoView("guess").dataset.revealed = "true";
  announceDemo("You picked " + demo.lesson.bet.choices[index] + ". " + demo.lesson.bet.result);
}

// The student picks a next word: the odds bars fill, the pick is marked, and the key idea appears.
function pickDemoWord(index) {
  markDemoChoice(demo.wordButtons, index);
  setEmberPose(demo.ember, index === demo.round.best ? "correct" : "thinking");
  getDemoView("try").dataset.revealed = "true";
  showDemoStage("idea", false);
  const odds = demo.round.options.map((option) => option.text + " " + option.odds + "%").join(", ");
  announceDemo("You picked " + demo.round.options[index].text + ". Example odds: " + odds + ". Key idea: " + demo.lesson.aha);
}

// Play again: clears both picks and goes back to the guess.
function resetDemo() {
  markDemoChoice(demo.guessButtons, null);
  markDemoChoice(demo.wordButtons, null);
  demo.views.forEach((view) => { view.dataset.revealed = "false"; });
  showDemoStage("guess", true);
  announceDemo("Back to the start.");
}

// Builds the demo inside the hero's window from lesson 1.1's own data.
function renderDemo() {
  const stage = document.getElementById("demo-stage");
  if (!stage || !MODULES.length) return;
  const { module, lesson, round } = getDemoLesson();
  demo = {
    lesson, round, stage: "guess",
    steps: Array.from(document.querySelectorAll("#demo-steps .demo-step-item")),
    live: document.getElementById("demo-live")
  };
  demo.views = [buildGuessView(lesson), buildTryView(lesson, round), buildXpView(module, lesson)];
  stage.replaceChildren(...demo.views);
  demo.ember = mountHomeEmber("demo-ember", "demo-ember-art", 120);
  const sub = document.getElementById("demo-sub");
  if (sub) sub.textContent = lesson.title;
  showDemoStage("guess", false);
}

/* ---------- What happens when you press send ---------- */

// How far the stack's middle has moved up the screen: 0 when it's three quarters of the
// way down, 1 when it's a quarter of the way down.
function getLayerScrollShare(element) {
  const box = element.getBoundingClientRect();
  const middle = box.top + box.height / 2;
  return clampUnit((window.innerHeight * 0.75 - middle) / (window.innerHeight * 0.5));
}

// Draws the layer stack and lets scrolling pick the current layer, once per frame.
// Scrolling back up moves it back. With motion off, nothing follows the scroll.
function renderSendLayers() {
  const holder = document.getElementById("send-layers");
  if (!holder || typeof renderExplodedLayers !== "function") return;
  const layers = renderExplodedLayers(holder, "send", { heading: false, scrub: true });
  if (!layers || !homeMotionAllowed()) return;
  let waiting = false;
  const follow = () => { waiting = false; layers.setProgress(getLayerScrollShare(holder)); };
  const request = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(follow);
  };
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  follow();
}

/* ---------- The four skills ---------- */

// Gives each skill card (and the small copies in the grown panel) its unit's app-style icon.
function renderSkillIcons() {
  if (typeof makeUnitIcon !== "function") return;
  document.querySelectorAll("#skills [data-unit-icon]").forEach((holder) => {
    const module = MODULES.find((item) => item.id === holder.dataset.unitIcon);
    if (module) holder.replaceWith(makeUnitIcon(module));
  });
}

/* ---------- What's next: five ways in ---------- */

// The three setup questions Ember asks on Your path, in order (the same headings as js/onboarding.js)
const NEXT_SETUP_STEPS = ["What brings you here?", "How much have you used AI?", "Pick a daily goal"];

// The panel for students who aren't sure: the question, one line, the three setup questions
// in order, a "Find my start" button and a big still Ember. The whole panel is one link to
// Your path, where those questions and Ember's suggestion run.
function makeNextFeature(card) {
  const link = makeElement("a", "next-feature");
  link.href = card.href;
  const steps = makeElement("span", "next-feature-steps");
  NEXT_SETUP_STEPS.forEach((step, index) => {
    const row = makeElement("span", "next-feature-step");
    row.append(makeElement("span", "next-feature-step-number", String(index + 1)), makeElement("span", "", step));
    steps.append(row);
  });
  const words = makeElement("span", "next-feature-words");
  words.append(makeElement("span", "next-feature-title", card.title), makeElement("span", "next-feature-text", card.text), steps);
  const action = makeElement("span", "next-feature-action", card.cta);
  const spot = makeElement("span", "next-feature-ember");
  if (typeof makeEmberImage === "function") spot.append(makeEmberImage("next-feature-ember-art", 176, getEmberStageNumber()));
  link.append(words, action, spot);
  link.addEventListener("click", launchFindMyStart);
  return link;
}

const START_BLOOM_TIME = 560;   // milliseconds the sky takes to fill the screen

// "Find my start": Ember crouches and takes off, the button's arrow slides away, and the
// evening sky blooms out of the spot you pressed until it fills the screen, with a ring of
// light on its edge. Then Your path opens straight into Ember's questions. Without
// animation (or with a modifier key) it's a plain link.
function launchFindMyStart(event) {
  const link = event.currentTarget;
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (!homeMotionAllowed() || typeof document.body.animate !== "function") return;
  event.preventDefault();
  if (link.dataset.launching) return;   // a second click while it's already going
  link.dataset.launching = "true";
  const point = getBloomPoint(event, link);
  const radius = Math.ceil(Math.hypot(Math.max(point.x, innerWidth - point.x), Math.max(point.y, innerHeight - point.y)));
  const sky = makeElement("div", "start-bloom");
  const ring = makeElement("div", "start-bloom-ring");
  [sky, ring].forEach((layer) => layer.setAttribute("aria-hidden", "true"));
  ring.style.left = point.x - radius + "px";
  ring.style.top = point.y - radius + "px";
  ring.style.width = ring.style.height = radius * 2 + "px";
  document.body.append(sky, ring);
  const timing = { duration: START_BLOOM_TIME, delay: 80, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "both" };
  const at = " at " + point.x + "px " + point.y + "px)";
  sky.animate([{ clipPath: "circle(0px" + at }, { clipPath: "circle(" + radius + "px" + at }], timing);
  ring.animate([{ transform: "scale(0.001)", opacity: 1 }, { opacity: 1, offset: 0.8 }, { transform: "scale(1)", opacity: 0 }], timing);
  setTimeout(() => { location.href = link.href; }, START_BLOOM_TIME + 60);
}

// Where the sky blooms from: the pointer, or the middle of the button when Enter was pressed.
function getBloomPoint(event, link) {
  if (event.detail > 0) return { x: event.clientX, y: event.clientY };
  const box = (link.querySelector(".next-feature-action") || link).getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

// Coming back with the Back button: clears the sky and lets the panel be pressed again.
function resetFindMyStart(event) {
  if (!event.persisted) return;
  document.querySelectorAll(".start-bloom, .start-bloom-ring").forEach((layer) => layer.remove());
  document.querySelectorAll(".next-feature[data-launching]").forEach((link) => delete link.dataset.launching);
}
window.addEventListener("pageshow", resetFindMyStart);

// One place to start, as a row: the unit's coloured tile with its icon, what you'll learn,
// one line, and the lesson it opens with and how long that takes. The row is one link to
// that lesson (so the page ripple plays when it opens).
function makeNextRow(card) {
  const module = MODULES.find((item) => item.id === card.module);
  if (!module) return null;
  const lesson = module.lessons[0];
  const link = makeElement("a", "next-row");
  link.href = getStepAddress(module.id, lesson.id);
  const tile = typeof makeUnitIcon === "function" ? makeUnitIcon(module) : makeElement("span", "next-row-tile");
  const start = makeElement("span", "next-row-start");
  start.append(makeElement("span", "", "Starts with " + module.number + ".1, " + lesson.title));
  if (lesson.minutes) start.append(makeElement("span", "next-row-time", lesson.minutes + " min"));
  const words = makeElement("span", "next-row-words");
  words.append(makeElement("span", "next-row-title", card.title), makeElement("span", "next-row-text", card.text), start);
  link.append(tile, words);
  if (typeof makeIcon === "function") link.append(makeIcon("chevronRight", "next-row-chevron"));
  const item = makeElement("li", "next-row-item");
  item.append(link);
  return item;
}

// Fills "What's next?": the panel for students who aren't sure, then the four places to start in one list.
function renderNextCards() {
  const holder = document.getElementById("next-grid");
  if (!holder || typeof MODULES === "undefined") return;
  const list = makeElement("ol", "next-list");
  list.setAttribute("aria-label", "Four places to start");
  NEXT_CARDS.slice(1).map(makeNextRow).filter(Boolean).forEach((item) => list.append(item));
  holder.replaceChildren(makeNextFeature(NEXT_CARDS[0]), list);
}

/* ---------- The path and the closing ---------- */

// Says how long a unit is: its lesson count, and its minutes when every lesson has them.
function describeUnitLength(module) {
  const count = module.lessons.length;
  const lessons = count + (count === 1 ? " lesson" : " lessons");
  const timed = module.lessons.every((lesson) => Number(lesson.minutes) > 0);
  const minutes = module.lessons.reduce((sum, lesson) => sum + (Number(lesson.minutes) || 0), 0);
  return timed ? lessons + ", " + minutes + " min" : lessons;
}

// Lists what a unit covers: each lesson's number and title, so the row says what's inside.
function makeUnitLessons(module) {
  const list = makeElement("span", "unit-lessons");
  module.lessons.forEach((lesson, index) => {
    const item = makeElement("span", "unit-lesson");
    item.append(makeElement("span", "unit-lesson-number", module.number + "." + (index + 1)), makeElement("span", "", lesson.title));
    list.append(item);
  });
  return list;
}

// Makes one row of the path: the unit's app-style icon, title, one-line summary, its lessons, and its number and length.
// The first unit says "Start here". The whole row opens the unit's first lesson.
function makeUnitRow(module, index) {
  const item = makeElement("li", "unit-row");
  const link = makeElement("a", "unit-link");
  link.href = getStepAddress(module.id, module.lessons[0].id);
  const title = makeElement("span", "unit-title-row");
  title.append(makeElement("span", "unit-title", module.title));
  if (index === 0) title.append(makeElement("span", "unit-start", "Start here"));
  const words = makeElement("span", "unit-words");
  words.append(title, makeElement("span", "unit-tagline", module.tagline), makeUnitLessons(module));
  const marker = typeof makeUnitIcon === "function" ? makeUnitIcon(module) : makeElement("span", "unit-number", String(module.number));
  link.append(marker, words, makeElement("span", "unit-meta", "Unit " + module.number + ", " + describeUnitLength(module)));
  if (typeof makeIcon === "function") link.append(makeIcon("chevronRight", "unit-chevron"));
  item.append(link);
  return item;
}

// Lists every unit of the course, in order.
function renderUnitList() {
  const list = document.getElementById("unit-list");
  if (!list) return;
  MODULES.forEach((module, index) => list.append(makeUnitRow(module, index)));
}

// Puts a large Ember, at the student's own stage, beside the last invitation.
function renderClosingEmber() {
  mountHomeEmber("closing-ember", "closing-ember-art", 240);
}

// Sets up the home page, top to bottom.
/* ---------- The hero's depth: every layer follows the pointer a little ---------- */

// Moves the hero's sky, horizon and Ember by the pointer's position, each by its own depth
// (css/home.css reads --px and --py). A critically damped spring (Apple's default: no
// bounce) chases the pointer, so the scene glides instead of jumping, and the loop stops
// as soon as it settles. Only with a real pointer, and never with reduced motion.
function setupSkyDepth() {
  const hero = document.getElementById("hero");
  if (!hero || !homeMotionAllowed() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const stiffness = Math.pow((2 * Math.PI) / 0.6, 2);   // a 0.6 s response
  const damping = 2 * Math.sqrt(stiffness);              // damping ratio 1.0
  const spring = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, running: false, last: 0 };
  // One frame: step both springs, write the depth, and stop once they're at rest.
  const frame = (time) => {
    const seconds = Math.min(0.032, spring.last ? (time - spring.last) / 1000 : 0.016);
    spring.last = time;
    spring.vx += (-stiffness * (spring.x - spring.tx) - damping * spring.vx) * seconds;
    spring.vy += (-stiffness * (spring.y - spring.ty) - damping * spring.vy) * seconds;
    spring.x += spring.vx * seconds;
    spring.y += spring.vy * seconds;
    hero.style.setProperty("--px", spring.x.toFixed(4));
    hero.style.setProperty("--py", spring.y.toFixed(4));
    const resting = Math.abs(spring.x - spring.tx) + Math.abs(spring.y - spring.ty) + Math.abs(spring.vx) + Math.abs(spring.vy) < 0.002;
    if (resting) { spring.running = false; spring.last = 0; return; }
    requestAnimationFrame(frame);
  };
  // Sets a new target from the pointer (or the middle, when it leaves) and wakes the loop.
  const aim = (x, y) => {
    spring.tx = x;
    spring.ty = y;
    if (!spring.running) { spring.running = true; requestAnimationFrame(frame); }
  };
  hero.addEventListener("pointermove", (event) => {
    const box = hero.getBoundingClientRect();
    aim(((event.clientX - box.left) / box.width) * 2 - 1, ((event.clientY - box.top) / box.height) * 2 - 1);
  }, { passive: true });
  hero.addEventListener("pointerleave", () => aim(0, 0));
  // Scrolling through the hero moves its layers by depth too (--sy, 0 to 1), once per frame.
  let scrollFrame = 0;
  const onScroll = () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      hero.style.setProperty("--sy", Math.min(1, Math.max(0, window.scrollY / hero.offsetHeight)).toFixed(3));
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* ---------- The path scene: the units gather onto a trail as you scroll ---------- */
// On wide screens with motion on, the units section pins while you scroll through it, like
// the four-skills scene above it. The seven units fly in and gather onto a curving trail,
// then a spotlight walks down the trail one unit at a time: the trail draws up to the unit
// in focus, that stop glows, and the glass card on the left shows its lessons. A spring
// follows the scroll, so nothing jumps, and scrolling back runs it in reverse. Each stop is
// still the real link (Tab moves the spotlight to it). Phones and reduced motion keep the list.

const PATH_SCENE_WIDE = "(min-width: 900px)";
const PATH_DWELL = 0.3;   // the share at each end of a unit's scroll where its card holds still

// True when the path scene should run: a wide screen and motion allowed.
function pathSceneAllowed() {
  return homeMotionAllowed() && window.matchMedia(PATH_SCENE_WIDE).matches;
}

// Keeps a number between 0 and 1.
function pathClamp(value) {
  return Math.min(1, Math.max(0, value));
}

// Smooth start and stop for a value from 0 to 1 (smootherstep), so nothing jolts.
function pathEase(t) {
  return t * t * t * (t * (6 * t - 15) + 10);
}

// Makes the quiet index beside the deck: each unit's tile and title, so you can see where you
// are in the seven. The cards carry every word for screen readers, so this is hidden from them.
function makePathIndex() {
  const index = makeElement("ol", "path-index");
  index.setAttribute("aria-hidden", "true");
  MODULES.forEach((module) => {
    const item = makeElement("li", "path-index-item");
    const tile = typeof makeUnitIcon === "function" ? makeUnitIcon(module) : makeElement("span", "unit-number", String(module.number));
    item.append(tile, makeElement("span", "path-index-title", module.title));
    index.append(item);
  });
  return index;
}

/* ---------- Unit illustrations: one small picture of each unit's big idea ---------- */
// Each card in the stack shows a tiny, quiet picture of what its unit teaches, drawn from page
// elements (no images, no innerHTML) in the unit's colour. They're decoration only, hidden from
// screen readers, since the card's words already say the same.
// DRAFT: our words. The labels inside the pictures are examples for the team to check.

// Unit 1, how AI works: a sentence missing its last word, and the model's guesses as bars.
function buildPredictArt() {
  const art = makeElement("div", "uart-predict");
  art.append(makeElement("p", "uart-line", "The cat sat on the ___"));
  [["mat", 78], ["sofa", 17], ["moon", 2]].forEach(([word, share]) => {
    const row = makeElement("div", "uart-bar-row");
    const bar = makeElement("span", "uart-bar");
    bar.style.setProperty("--share", share + "%");
    row.append(makeElement("span", "uart-bar-word", word), bar, makeElement("span", "uart-bar-num", share + "%"));
    art.append(row);
  });
  return art;
}

// Unit 2, the framework: the 4Ds as four tiles, each in the colour of the unit that teaches it.
function buildFourDsArt() {
  const art = makeElement("div", "uart-fourds");
  [["Delegation", 3], ["Description", 4], ["Discernment", 5], ["Diligence", 6]].forEach(([name, unit]) => {
    const tile = makeElement("span", "uart-d");
    tile.style.setProperty("--d", "var(--unit-" + unit + "-b)");
    tile.append(makeElement("b", "", "D"), makeElement("span", "", name));
    art.append(tile);
  });
  return art;
}

// Unit 3, delegation: three ways to work, each a bar split between you and the AI.
function buildDelegateArt() {
  const art = makeElement("div", "uart-delegate");
  [["Automation", 20], ["Augmentation", 55], ["Agency", 80]].forEach(([mode, you]) => {
    const row = makeElement("div", "uart-mode");
    const split = makeElement("span", "uart-split");
    split.style.setProperty("--you", you + "%");
    row.append(makeElement("span", "uart-mode-name", mode), split);
    art.append(row);
  });
  const key = makeElement("p", "uart-key");
  key.append(makeElement("span", "uart-key-you", "You"), makeElement("span", "uart-key-ai", "AI"));
  art.append(key);
  return art;
}

// Unit 4, description: one prompt with its context, task and format picked out.
function buildPromptArt() {
  const art = makeElement("div", "uart-prompt");
  const bubble = makeElement("p", "uart-bubble");
  [["Context", "I’m in 10th-grade history."], ["Task", "Quiz me on the causes of WWI,"], ["Format", "one question at a time."]].forEach(([part, words]) => {
    const piece = makeElement("span", "uart-part");
    piece.append(makeElement("span", "uart-part-label", part), makeElement("span", "uart-part-words", words));
    bubble.append(piece);
  });
  art.append(bubble);
  return art;
}

// Unit 5, discernment: an AI answer whose citation is flagged to check before trusting it.
function buildCheckArt() {
  const art = makeElement("div", "uart-check");
  const answer = makeElement("p", "uart-answer");
  answer.append(document.createTextNode("Most teens sleep under 7 hours "), makeElement("mark", "uart-cite", "(Lee, 2021)"), document.createTextNode("."));
  const flags = makeElement("div", "uart-flags");
  ["Does it exist?", "Does it say that?"].forEach((text) => flags.append(makeElement("span", "uart-flag", text)));
  art.append(makeElement("p", "uart-tag", "AI answer"), answer, flags);
  return art;
}

// Unit 6, diligence: a permission prompt, because every Allow is a choice.
function buildAllowArt() {
  const art = makeElement("div", "uart-allow");
  const box = makeElement("div", "uart-dialog");
  const buttons = makeElement("div", "uart-buttons");
  buttons.append(makeElement("span", "uart-btn", "Don’t allow"), makeElement("span", "uart-btn uart-btn-main", "Allow"));
  box.append(makeElement("p", "uart-dialog-title", "Let this app read your files?"), buttons);
  art.append(box);
  return art;
}

// Unit 7, the frontier: an agent's loop, with you approving the plan before it acts.
function buildAgentArt() {
  const art = makeElement("div", "uart-agent");
  [["Plan", "uart-node"], ["→", "uart-arrow"], ["You approve", "uart-node uart-node-you"],
   ["↑", "uart-arrow"], ["", ""], ["↓", "uart-arrow"],
   ["Check", "uart-node"], ["←", "uart-arrow"], ["Act", "uart-node"]].forEach(([text, className]) => {
    art.append(makeElement("span", className, text));
  });
  return art;
}

const UNIT_ART = [buildPredictArt, buildFourDsArt, buildDelegateArt, buildPromptArt, buildCheckArt, buildAllowArt, buildAgentArt];

// Builds the picture panel for one unit's card (nothing if that unit has no picture).
function buildUnitArt(index) {
  const builder = UNIT_ART[index];
  if (!builder) return null;
  const panel = makeElement("span", "unit-art");
  panel.setAttribute("aria-hidden", "true");
  panel.append(builder());
  return panel;
}

// Builds the stage around the list: the heading and the index on the left, and on the right the
// deck, where each unit's row (still the real link) becomes a card in a stack.
function buildPathStage(section) {
  const inner = section.querySelector(".home-inner");
  const list = document.getElementById("unit-list");
  const scene = makeElement("div", "path-scene");
  const stage = makeElement("div", "path-stage");
  const left = makeElement("div", "path-left");
  const index = makePathIndex();
  left.append(inner.querySelector(".home-head"), index);
  const deck = makeElement("div", "path-deck");
  deck.append(list);
  stage.append(left, deck);
  scene.append(stage);
  inner.append(scene);
  const rows = Array.from(list.children);
  rows.forEach((row, i) => {
    row.style.setProperty("--deck-a", "var(--unit-" + MODULES[i].number + "-a)");
    row.style.setProperty("--deck-b", "var(--unit-" + MODULES[i].number + "-b)");
    const art = buildUnitArt(i);
    const link = row.querySelector(".unit-link");
    if (art && link && !link.querySelector(".unit-art")) link.append(art);
  });
  return { section, scene, deck, rows, marks: Array.from(index.children), here: -1 };
}

// Sizes the deck for the tallest card, so every card is the same height, and works out how far
// down the next card waits: with just its top edge showing at the foot of the screen.
function layoutPathDeck(path) {
  path.deck.style.removeProperty("--deck-h");
  const tallest = Math.max(...path.rows.map((row) => row.offsetHeight));
  path.deck.style.setProperty("--deck-h", tallest + "px");
  const stage = path.deck.parentElement;
  const cardTop = (parseFloat(getComputedStyle(stage).top) || 0) + path.deck.offsetTop + path.rows[0].offsetTop;
  path.waitY = Math.max(tallest + 24, window.innerHeight - 64 - cardTop);
}

// Where the deck is for one scroll progress, as a running card number: 2.4 means card 3 is on its
// way up over card 2. Each card holds still for a moment before the next one comes.
function getDeckPosition(progress, count) {
  const raw = Math.min(count - 1, Math.max(0, progress * count - 0.5));
  const card = Math.floor(raw);
  const move = pathClamp((raw - card - PATH_DWELL) / (1 - 2 * PATH_DWELL));
  return card + pathEase(move);
}

// Names a card's place for its distance from the top of the deck: "here" on top, "passed"
// for cards already behind it, "ahead" for cards still to come.
function getDeckStop(offset) {
  if (Math.abs(offset) < 0.5) return "here";
  if (offset < 0) return "passed";
  return "ahead";
}

// Places one card for its distance from the top of the deck (0 is on top). The next card waits
// at the foot of the screen with its top edge showing, then rises over the card on top; cards
// already passed settle back behind it, a little smaller, their top edges showing above.
function placeDeckCard(row, offset, waitY) {
  let y = 0;
  let scale = 1;
  let opacity = 1;
  if (offset > 1) {
    y = waitY + Math.min(offset - 1, 1) * 160;    // cards further back wait lower, out of sight
    opacity = pathClamp((1.3 - offset) / 0.3);    // the next one shows only once the card before it is nearly up
  } else if (offset > 0) {
    y = waitY * offset;
  } else if (offset < 0) {
    const depth = Math.min(-offset, 3);
    y = -14 * depth;
    scale = 1 - 0.05 * depth;
    opacity = pathClamp(3 - depth);              // two cards show behind; deeper ones fade out
  }
  row.style.transform = "translateY(" + y.toFixed(1) + "px) scale(" + scale.toFixed(4) + ")";
  row.style.opacity = opacity.toFixed(3);
  row.dataset.stop = getDeckStop(offset);
}

// Draws the scene for one progress value: places every card, and lights the unit on top in the index.
function drawPathScene(path, progress) {
  const position = getDeckPosition(progress, path.rows.length);
  path.rows.forEach((row, i) => placeDeckCard(row, i - position, path.waitY));
  const here = Math.round(position);
  if (here === path.here) return;
  path.here = here;
  path.marks.forEach((mark, i) => { mark.dataset.stop = getDeckStop(i - here); });
}

// How far the student has scrolled through the scene, from 0 to 1.
function readPathProgress(path) {
  const box = path.scene.getBoundingClientRect();
  const travel = box.height - window.innerHeight;
  return travel > 0 ? pathClamp(-box.top / travel) : 0;
}

// Moves the page so one unit's card is on top of the deck (used when Tab reaches its link).
function scrollPathTo(path, index) {
  const box = path.scene.getBoundingClientRect();
  const travel = box.height - window.innerHeight;
  const share = (index + 0.5) / path.rows.length;
  window.scrollTo({ top: window.scrollY + box.top + travel * share, behavior: "auto" });
}

// Runs the scene: a critically damped spring (no bounce) chases the scroll, and the loop stops when it settles.
function runPathScene(path) {
  const stiffness = Math.pow((2 * Math.PI) / 0.45, 2);
  const damping = 2 * Math.sqrt(stiffness);
  const spring = { value: readPathProgress(path), velocity: 0, running: false, last: 0 };
  path.spring = spring;
  // One animation frame: step the spring toward the scroll, draw, and keep going until it settles.
  function frame(time) {
    const seconds = Math.min(0.032, spring.last ? (time - spring.last) / 1000 : 0.016);
    spring.last = time;
    const target = readPathProgress(path);
    spring.velocity += (-stiffness * (spring.value - target) - damping * spring.velocity) * seconds;
    spring.value += spring.velocity * seconds;
    drawPathScene(path, spring.value);
    if (Math.abs(spring.value - target) < 0.0005 && Math.abs(spring.velocity) < 0.001) { spring.running = false; spring.last = 0; return; }
    requestAnimationFrame(frame);
  }
  // Starts the frame loop when the student scrolls, if it isn't already running.
  path.wake = () => {
    if (spring.running) return;
    spring.running = true;
    requestAnimationFrame(frame);
  };
  drawPathScene(path, spring.value);
  window.addEventListener("scroll", path.wake, { passive: true });
}

// Puts the plain list back (the window got narrow): clears every inline place the scene set.
function stopPathScene(path) {
  window.removeEventListener("scroll", path.wake);
  delete path.section.dataset.scene;
  path.rows.forEach((row) => { row.style.transform = ""; row.style.opacity = ""; row.style.zIndex = ""; delete row.dataset.stop; });
}

// Turns the units list into the card stack on wide screens with motion; otherwise the plain list stays.
function setupPathScene() {
  const section = document.getElementById("path");
  if (!section || !document.getElementById("unit-list") || !pathSceneAllowed()) return;
  const path = buildPathStage(section);
  section.dataset.scene = "on";
  path.rows.forEach((row, i) => { row.style.zIndex = String(i + 1); });   // each card comes in over the one before
  layoutPathDeck(path);
  runPathScene(path);
  path.rows.forEach((row, index) => {
    const link = row.querySelector("a");
    if (link) link.addEventListener("focus", () => { if (link.matches(":focus-visible")) scrollPathTo(path, index); });
  });
  window.addEventListener("resize", () => {
    if (!section.dataset.scene) return;
    if (!pathSceneAllowed()) { stopPathScene(path); return; }
    layoutPathDeck(path);
    drawPathScene(path, path.spring.value);
  });
}

function startHomePage() {
  fillCounts();
  setBeginLinks();
  renderHeroEmber();
  setupSkyDepth();
  renderDemo();
  renderSendLayers();
  renderSkillIcons();
  renderNextCards();
  renderUnitList();
  setupPathScene();
  renderClosingEmber();
}

if (document.body.dataset.page === "home") startHomePage();
