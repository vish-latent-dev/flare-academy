// home.js: the landing page (home.html). Six scenes, each with one thing that moves:
// a fire stage where sparks scatter from your pointer and a prompt card types a real
// question; a pinned walkthrough of lesson 1.1 (Predict, Test, Explain, Earn); layers
// that open as a message falls through them; four skills to try; Ember growing from a
// spark into a phoenix as you scroll; and a closing wordmark rising out of the fire.
// Everything comes from the course data, so the counts stay true. Owner: Member B.

// The hero's ask card: Ember matches what you type to the unit that covers it.
// The words are checked in this order; the first match wins. DRAFT: rewrite in our own words.
const ASK_ROUTES = [
  { words: /cheat|allowed|rule|privacy|private|share|safe|data|credit|cite|honest/, module: "diligence", reply: "That's a Diligence question: using AI in a way you can stand behind. Unit 6 covers privacy, honesty and credit." },
  { words: /true|fact|source|real|check|wrong|lie|made up|hallucinat|trust/, module: "discernment", reply: "That's Discernment: checking whether an answer is any good. Unit 5 shows you how to test what AI tells you." },
  { words: /prompt|better answer|ask better|explain to|tell it|instructions|context/, module: "description", reply: "That's Description: telling AI exactly what you need. Unit 4 has six techniques that work." },
  { words: /essay|write|homework|paragraph|story|report|project|study|test prep|math/, module: "delegation", reply: "Before AI writes or solves anything for you, decide what it should do and what you should. That's Delegation, Unit 3." },
  { words: /future|job|career|next|robot|agent/, module: "frontier", reply: "Unit 7 looks at where AI is going, and how the skills from this course help you keep up." }
];
const ASK_DEFAULT = { module: "foundations", reply: "Good place to start: how a chatbot really writes an answer. It's lesson 1.1, about twelve minutes." };
// Real questions the card types by itself, one after another, until you type your own.
// The short label is the chip under the card. DRAFT.
const ASK_EXAMPLES = [
  { label: "Write my essay?", question: "Can AI write my history essay for me?" },
  { label: "Is this fact true?", question: "Is this fact my chatbot gave me actually true?" },
  { label: "Get better answers", question: "How do I get better answers from a chatbot?" }
];
const ASK_HINT = "Ember will point you to the lesson that fits.";

// The four steps of the walkthrough. Each one zooms into one part of the lesson. DRAFT.
const TOUR_STEPS = [
  { key: "bet", label: "Predict", title: "Make a bet first", text: "Every lesson starts with a guess. You pick what you think will happen before you see it.", pose: "thinking" },
  { key: "try", label: "Test", title: "Then try it for real", text: "The Try it shows what really happens. Here, the odds of each next word, the way a chatbot weighs them.", pose: "guide" },
  { key: "idea", label: "Explain", title: "See the key idea", text: "Your guess sits next to what really happened, and the wrong belief gets crossed out.", pose: "correct" },
  { key: "earn", label: "Earn", title: "Earn XP and feed the flame", text: "Finishing the lesson earns XP. XP is Ember's fuel, and a day with XP keeps your streak alight.", pose: "lessonComplete" }
];
const TOUR_INTRO = 0.1;          // the share of the walkthrough's scroll spent on the overview

// The four skill demos. DRAFT: rewrite in our own words.
const DELEGATION_TASKS = [
  { text: "Brainstorm 10 title ideas for my poster", best: "ai", why: "Quick, low-stakes ideas are a good job to hand off. You still pick the one you like." },
  { text: "Write my personal reflection", best: "me", why: "A reflection is your own thinking, so it has to come from you." },
  { text: "Check the facts in my essay", best: "together", why: "AI can point out claims worth checking. You confirm them with real sources." }
];
const DELEGATION_CHOICES = [{ key: "me", label: "Me" }, { key: "ai", label: "AI" }, { key: "together", label: "Together" }];
const PROMPT_PARTS = [
  { key: "format", label: "Format" },
  { key: "audience", label: "Audience" },
  { key: "length", label: "Length" }
];
const CLARITY_WORDS = ["Vague", "Better", "Clear", "Sharp"];
const DISCERN_CLAIMS = [
  { text: "Octopuses have three hearts.", wrong: false, why: "True. Two pump blood through the gills and one through the body." },
  { text: "The Great Wall of China is easy to see from space with your own eyes.", wrong: true, why: "That's the made-up one. Astronauts say it's very hard to spot without help. It sounds true because it's repeated so often." },
  { text: "Honey can stay edible for a very long time if it's sealed.", wrong: false, why: "True. Its low water and high sugar make it hard for germs to grow." }
];

const scrollScenes = [];          // functions that redraw a scene from the scroll position
let tour = null;                  // the walkthrough's parts and current step
let growth = null;                // Ember's growth scene
let askDemo = { stopped: false, timer: 0, index: 0 };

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

// Eases a 0 to 1 value so it starts and ends gently.
function smoothUnit(value) {
  const t = clampUnit(value);
  return t * t * (3 - 2 * t);
}

// Turns a number into a word for small counts ("Seven"), so headings read naturally.
function countWord(number, capital) {
  const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const word = words[number] || String(number);
  return capital ? word.charAt(0).toUpperCase() + word.slice(1) : word;
}

// How far the page has scrolled through a pinned section: 0 when it reaches the top of
// the screen, 1 when its end does.
function getPinProgress(section) {
  const box = section.getBoundingClientRect();
  const range = box.height - window.innerHeight;
  return range > 0 ? clampUnit(-box.top / range) : 0;
}

// Scrolls to a share of the way through a pinned section.
function scrollToPin(section, share) {
  const top = section.getBoundingClientRect().top + window.scrollY;
  const range = section.offsetHeight - window.innerHeight;
  window.scrollTo({ top: Math.round(top + range * share), behavior: homeMotionAllowed() ? "smooth" : "auto" });
}

// Redraws every scroll-driven scene at most once per frame while the page scrolls or resizes.
function startScrollScenes() {
  let waiting = false;
  const draw = () => { waiting = false; scrollScenes.forEach((scene) => scene()); };
  const request = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(draw);
  };
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", () => { if (tour) layoutTour(); request(); });
  draw();
}

// Writes the real module and lesson counts into the page.
function fillCounts() {
  document.querySelectorAll('[data-count="modules"]').forEach((el) => { el.textContent = countWord(MODULES.length, true); });
  document.querySelectorAll('[data-count="lessons"]').forEach((el) => { el.textContent = String(getLessonCount()); });
}

// Points the start buttons at the right place: the saved lesson for a returning student,
// the learning path for a new one.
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

/* ---------- Sparks that drift up and scatter from the pointer ---------- */

// Paints one soft glowing dot on a small hidden canvas, so each spark is a quick copy.
function makeSparkSprite(core, middle) {
  const sprite = document.createElement("canvas");
  sprite.width = 32;
  sprite.height = 32;
  const paint = sprite.getContext("2d");
  const glow = paint.createRadialGradient(16, 16, 0, 16, 16, 16);
  glow.addColorStop(0, core);
  glow.addColorStop(0.28, middle);
  glow.addColorStop(1, "rgba(227, 97, 42, 0)");
  paint.fillStyle = glow;
  paint.fillRect(0, 0, 32, 32);
  return sprite;
}

// Makes one spark: anywhere on screen for the first fill, otherwise just below the bottom edge.
function makeSpark(field, anywhere) {
  const life = 5 + Math.random() * 7;
  return {
    x: Math.random() * field.width,
    y: anywhere ? Math.random() * field.height : field.height + Math.random() * 30,
    vx: 0,
    vy: 0,
    rise: -(16 + Math.random() * 44),
    size: 3 + Math.random() * 7,
    heat: Math.random(),
    life,
    age: anywhere ? Math.random() * life : 0,
    phase: Math.random() * Math.PI * 2
  };
}

// Sizes the spark canvas to its section (sharper on high-density screens, up to 2x) and refills it.
function sizeSparkField(field) {
  field.ratio = Math.min(2, window.devicePixelRatio || 1);
  field.width = field.host.clientWidth;
  field.height = field.host.clientHeight;
  field.canvas.width = Math.round(field.width * field.ratio);
  field.canvas.height = Math.round(field.height * field.ratio);
  field.context.setTransform(field.ratio, 0, 0, field.ratio, 0, 0);
  const count = Math.max(36, Math.min(field.max, Math.round((field.width * field.height) / 8500)));
  field.sparks = Array.from({ length: count }, () => makeSpark(field, true));
}

// Moves every spark one step: it rises, sways, and is pushed away from the pointer.
function moveSparks(field, seconds) {
  const reach = field.reach;
  field.sparks.forEach((spark, index) => {
    if (field.pointer) {
      const dx = spark.x - field.pointer.x;
      const dy = spark.y - field.pointer.y;
      const distance = Math.hypot(dx, dy) || 1;
      if (distance < reach) {
        const push = Math.pow(1 - distance / reach, 2) * 1400 * seconds;
        spark.vx += (dx / distance) * push;
        spark.vy += (dy / distance) * push;
      }
    }
    spark.vx += -spark.vx * Math.min(1, 1.4 * seconds);
    spark.vy += (spark.rise - spark.vy) * Math.min(1, 1.4 * seconds);
    const sway = Math.sin(spark.age * 1.2 + spark.phase) * 12;
    spark.x += (spark.vx + sway) * seconds;
    spark.y += spark.vy * seconds;
    spark.age += seconds;
    const gone = spark.y < -20 || spark.age > spark.life || spark.x < -40 || spark.x > field.width + 40;
    if (gone) field.sparks[index] = makeSpark(field, false);
  });
}

// Draws every spark, brighter where they overlap, fading in and out over its life.
function drawSparks(field) {
  const paint = field.context;
  paint.clearRect(0, 0, field.width, field.height);
  paint.globalCompositeOperation = "lighter";
  field.sparks.forEach((spark) => {
    const fade = Math.sin(Math.PI * clampUnit(spark.age / spark.life));
    paint.globalAlpha = fade * (0.3 + spark.heat * 0.6);
    const sprite = field.sprites[spark.heat > 0.66 ? 0 : spark.heat > 0.33 ? 1 : 2];
    const size = spark.size * (0.7 + spark.heat * 0.5);
    paint.drawImage(sprite, spark.x - size, spark.y - size, size * 2, size * 2);
  });
  paint.globalAlpha = 1;
  paint.globalCompositeOperation = "source-over";
}

// Runs the spark animation one frame at a time while its section is on screen.
function runSparkFrame(field, now) {
  field.frame = 0;
  if (!field.visible || document.hidden || !homeMotionAllowed()) { field.running = false; return; }
  const seconds = Math.min(0.05, (now - (field.last || now)) / 1000);
  field.last = now;
  moveSparks(field, seconds);
  drawSparks(field);
  field.frame = requestAnimationFrame((time) => runSparkFrame(field, time));
}

// Starts the frame loop if it isn't running already.
function wakeSparkField(field) {
  if (field.running || !homeMotionAllowed()) return;
  field.running = true;
  field.last = 0;
  field.frame = requestAnimationFrame((time) => runSparkFrame(field, time));
}

// Remembers where the pointer is over the section, so sparks can move out of its way.
function trackSparkPointer(field, event) {
  const box = field.host.getBoundingClientRect();
  const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
  field.pointer = inside ? { x: event.clientX - box.left, y: event.clientY - box.top } : null;
}

// Fills a section with a canvas of sparks. Paused off screen and while the tab is hidden;
// with motion off it draws one still frame.
function startSparkField(host, max) {
  const canvas = document.createElement("canvas");
  canvas.className = "spark-field";
  canvas.setAttribute("aria-hidden", "true");
  host.prepend(canvas);
  const context = canvas.getContext("2d");
  if (!context) return null;
  const field = {
    host, canvas, context, max: max || 150, reach: 150, sparks: [], pointer: null,
    width: 0, height: 0, ratio: 1, visible: true, running: false, frame: 0, last: 0,
    sprites: [makeSparkSprite("rgba(255, 246, 220, 1)", "rgba(255, 196, 92, 0.85)"), makeSparkSprite("rgba(255, 226, 170, 1)", "rgba(240, 130, 50, 0.8)"), makeSparkSprite("rgba(255, 190, 140, 0.9)", "rgba(201, 48, 38, 0.7)")]
  };
  sizeSparkField(field);
  drawSparks(field);
  window.addEventListener("resize", () => { sizeSparkField(field); drawSparks(field); });
  window.addEventListener("pointermove", (event) => trackSparkPointer(field, event), { passive: true });
  window.addEventListener("pointerdown", (event) => trackSparkPointer(field, event), { passive: true });
  document.addEventListener("pointerleave", () => { field.pointer = null; });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) wakeSparkField(field); });
  if (typeof IntersectionObserver === "function") {
    new IntersectionObserver((entries) => {
      field.visible = entries[0].isIntersecting;
      if (field.visible) wakeSparkField(field);
    }).observe(host);
  }
  wakeSparkField(field);
  return field;
}

/* ---------- Hero: Ember leans toward the pointer, the prompt card types ---------- */

// Has the big Ember lean and turn a little toward the pointer, eased so it never snaps.
function followPointerWithEmber() {
  const holder = document.getElementById("hero-ember");
  if (!holder || !homeMotionAllowed()) return;
  const lean = { x: 0, y: 0, goalX: 0, goalY: 0, frame: 0 };
  const step = () => {
    lean.frame = 0;
    lean.x += (lean.goalX - lean.x) * 0.08;
    lean.y += (lean.goalY - lean.y) * 0.08;
    holder.style.setProperty("--lean-x", lean.x.toFixed(3));
    holder.style.setProperty("--lean-y", lean.y.toFixed(3));
    if (Math.abs(lean.goalX - lean.x) > 0.002 || Math.abs(lean.goalY - lean.y) > 0.002) lean.frame = requestAnimationFrame(step);
  };
  window.addEventListener("pointermove", (event) => {
    const box = holder.getBoundingClientRect();
    if (box.bottom < 0) return;
    lean.goalX = Math.max(-1, Math.min(1, (event.clientX - (box.left + box.width / 2)) / (window.innerWidth * 0.5)));
    lean.goalY = Math.max(-1, Math.min(1, (event.clientY - (box.top + box.height / 2)) / (window.innerHeight * 0.6)));
    if (!lean.frame) lean.frame = requestAnimationFrame(step);
  }, { passive: true });
}

// Adds the example chips under the ask card. Pressing one types it and asks Ember.
function renderAskChips() {
  const list = document.getElementById("ask-chips");
  const input = document.getElementById("ask-input");
  if (!list || !input) return;
  ASK_EXAMPLES.forEach((example) => {
    const item = makeElement("li");
    item.append(makeButton("ask-chip", example.label, () => {
      stopAskDemo();
      input.value = example.question;
      answerAsk(false);
    }));
    list.append(item);
  });
}

// Finds the unit that fits what the student typed, using ASK_ROUTES.
function findAskRoute(text) {
  const words = text.toLowerCase();
  return ASK_ROUTES.find((route) => route.words.test(words)) || ASK_DEFAULT;
}

// Shows Ember's scripted reply in the ask card, with a link to the first lesson of the
// matching unit. Replies the card makes by itself aren't announced to screen readers.
function answerAsk(byItself) {
  const input = document.getElementById("ask-input");
  const reply = document.getElementById("ask-reply");
  if (!input || !reply) return;
  reply.setAttribute("aria-live", byItself ? "off" : "polite");
  const text = input.value.trim();
  if (!text) {
    showAskHint("Type what you'd use AI for, or pick a question below.");
    input.focus();
    return;
  }
  const route = findAskRoute(text);
  const module = MODULES.find((item) => item.id === route.module) || MODULES[0];
  const words = makeElement("div", "ask-reply-words");
  const link = makeElement("a", "button button-gold button-small", "Start unit " + module.number + ": " + module.lessons[0].title);
  link.href = getStepAddress(module.id, module.lessons[0].id);
  words.append(makeElement("p", "ask-reply-text", route.reply), link);
  reply.replaceChildren(makeAskFace(), words);
  reply.dataset.open = "true";
  if (!byItself && typeof setPhoenixState === "function") setPhoenixState("guide");
}

// Makes the small Ember that sits beside every reply.
function makeAskFace() {
  const face = makeElement("div", "ask-reply-ember");
  face.append(makeEmberImage("ask-reply-art", 44));
  return face;
}

// Shows a quiet line where Ember's reply will go. The space is always kept, so a reply
// never pushes the rest of the page down.
function showAskHint(text) {
  const reply = document.getElementById("ask-reply");
  if (!reply) return;
  reply.replaceChildren(makeAskFace(), makeElement("p", "ask-reply-text", text || ASK_HINT));
  reply.dataset.open = "false";
}

// Types one example question into the card letter by letter, then has Ember answer,
// then moves on to the next example after a pause.
function typeAskExample() {
  const input = document.getElementById("ask-input");
  if (!input || askDemo.stopped) return;
  const question = ASK_EXAMPLES[askDemo.index % ASK_EXAMPLES.length].question;
  let letters = 0;
  input.value = "";
  showAskHint();
  const typeLetter = () => {
    if (askDemo.stopped) return;
    letters += 1;
    input.value = question.slice(0, letters);
    if (letters < question.length) {
      askDemo.timer = setTimeout(typeLetter, 34 + Math.random() * 46);
      return;
    }
    askDemo.timer = setTimeout(() => {
      if (askDemo.stopped) return;
      answerAsk(true);
      askDemo.index += 1;
      askDemo.timer = setTimeout(typeAskExample, 5200);
    }, 420);
  };
  askDemo.timer = setTimeout(typeLetter, 500);
}

// Stops the typing demo for good, once the student starts typing or picks a chip.
function stopAskDemo() {
  askDemo.stopped = true;
  clearTimeout(askDemo.timer);
}

// Connects the ask card: Enter or the round button asks; Shift+Enter makes a new line.
// The card types real questions by itself until the student uses it.
function setupAskCard() {
  const form = document.getElementById("ask-card");
  const input = document.getElementById("ask-input");
  if (!form || !input) return;
  form.addEventListener("submit", (event) => { event.preventDefault(); stopAskDemo(); answerAsk(false); });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); stopAskDemo(); answerAsk(false); }
  });
  input.addEventListener("focus", () => {
    if (askDemo.stopped) return;
    stopAskDemo();
    input.value = "";
  });
  renderAskChips();
  showAskHint();
  if (!homeMotionAllowed()) {
    input.value = ASK_EXAMPLES[0].question;
    answerAsk(true);
    return;
  }
  askDemo.timer = setTimeout(typeAskExample, 1400);   // after the hero has risen into place
}

/* ---------- The pinned walkthrough: one real lesson, four steps ---------- */

// Finds lesson 1.1, the lesson the walkthrough shows.
function getTourLesson() {
  const module = MODULES.find((item) => item.id === "foundations") || MODULES[0];
  return { module, lesson: module.lessons[0] };
}

// Makes one region of the lesson mock: a card with a small heading and its content.
function makeTourRegion(key, kicker) {
  const region = makeElement("div", "tc-region");
  region.dataset.region = key;
  region.append(makeElement("p", "tc-kicker", kicker));
  return region;
}

// The bet: the lesson's real question and its three choices.
function buildBetRegion(lesson) {
  const region = makeTourRegion("bet", "Make a guess first");
  const chips = makeElement("div", "tc-chips");
  lesson.bet.choices.forEach((choice, index) => {
    const chip = makeElement("span", "tc-chip", choice);
    if (index === 0) chip.dataset.pick = "true";
    chips.append(chip);
  });
  region.append(makeElement("p", "tc-question", lesson.bet.question), chips, makeElement("p", "tc-foot", "There's no wrong answer yet. Just pick one."));
  return region;
}

// The Try it: the first round of the next-word game, with its example odds.
function buildTryRegion(lesson) {
  const round = lesson.tryIt.rounds[0];
  const region = makeTourRegion("try", "Try it: " + lesson.tryIt.title);
  const bars = makeElement("ul", "tc-bars");
  round.options.forEach((option, index) => {
    const row = makeElement("li", "tc-bar");
    row.style.setProperty("--odds", String(option.odds));
    row.style.setProperty("--i", String(index));
    row.append(makeElement("span", "tc-bar-word", option.text), makeElement("span", "tc-bar-track"), makeElement("span", "tc-bar-odds", option.odds + "%"));
    bars.append(row);
  });
  region.append(makeElement("p", "tc-question", round.prompt), bars, makeElement("p", "tc-foot", lesson.tryIt.label));
  return region;
}

// The key idea: the guess next to what really happens, and the belief crossed out.
function buildIdeaRegion(lesson) {
  const region = makeTourRegion("idea", "Key idea");
  const belief = makeElement("p", "tc-belief");
  belief.append(makeElement("s", "", lesson.belief));
  const compare = makeElement("div", "tc-compare");
  const guess = makeElement("div", "tc-box");
  guess.append(makeElement("p", "tc-box-label", "You guessed"), makeElement("p", "tc-box-text", lesson.bet.choices[0]));
  const real = makeElement("div", "tc-box tc-box-real");
  real.append(makeElement("p", "tc-box-label", "What really happens"), makeElement("p", "tc-box-text", lesson.bet.result));
  compare.append(guess, real);
  region.append(belief, compare, makeElement("p", "tc-idea", lesson.aha));
  return region;
}

// The reward: XP counting up, the flame meter toward the next stage, and the streak.
function buildEarnRegion() {
  const region = makeTourRegion("earn", "Lesson complete");
  const xp = makeElement("p", "tc-xp", "+0 XP");
  xp.dataset.target = String(XP_PER_LESSON);
  const meter = makeElement("span", "tc-meter");
  meter.append(makeElement("i"));
  const streak = makeElement("p", "tc-streak");
  streak.append(makeElement("span", "tc-flame"), document.createTextNode("Streak lit for today"));
  region.append(xp);
  if (typeof XP_PER_FIRST_TRY === "number") region.append(makeElement("p", "tc-bonus", "+" + XP_PER_FIRST_TRY + " bonus XP for each quick check right the first time"));
  region.append(meter, makeElement("p", "tc-meter-label", "Fuel toward Hatchling at " + getStageMinXP(STAGES[1]) + " XP"), streak);
  return region;
}

// Builds the lesson mock inside the window: its header and the four regions.
function buildTourCanvas(canvas) {
  const { module, lesson } = getTourLesson();
  const head = makeElement("div", "tc-head");
  const progress = makeElement("span", "tc-progress");
  progress.append(makeElement("i"));
  head.append(makeElement("p", "tc-crumbs", "Unit " + module.number + ": " + module.title), makeElement("p", "tc-title", lesson.title), progress);
  canvas.append(head, buildBetRegion(lesson), buildTryRegion(lesson), buildIdeaRegion(lesson), buildEarnRegion());
  const address = document.getElementById("tour-address");
  if (address) address.textContent = "Lesson " + module.number + ".1: " + lesson.title;
  const open = document.getElementById("tour-open");
  if (open) open.href = getStepAddress(module.id, lesson.id);
}

// Builds the stage bar: one pressable tab per step with a line that fills, then Skip.
function buildTourBar(bar, section) {
  const tabs = makeElement("ol", "tour-tabs");
  TOUR_STEPS.forEach((step, index) => {
    const item = makeElement("li");
    const tab = makeElement("button", "tour-tab");
    tab.type = "button";
    tab.append(makeElement("span", "tour-tab-number", "0" + (index + 1)), makeElement("span", "tour-tab-label", step.label), makeElement("span", "tour-tab-line"));
    tab.addEventListener("click", () => scrollToPin(section, TOUR_INTRO + ((index + 0.4) / TOUR_STEPS.length) * (1 - TOUR_INTRO)));
    item.append(tab);
    tabs.append(item);
  });
  const skip = makeButton("tour-skip", "Skip the walkthrough", () => {
    const next = section.nextElementSibling;
    if (next) window.scrollTo({ top: next.getBoundingClientRect().top + window.scrollY, behavior: homeMotionAllowed() ? "smooth" : "auto" });
  });
  bar.append(tabs, skip);
}

// Writes the four steps as a plain list too: hidden while the walkthrough plays, shown
// as the whole walkthrough when motion is off.
function buildTourStepList(list) {
  TOUR_STEPS.forEach((step, index) => {
    const item = makeElement("li", "tour-step-text");
    item.append(makeElement("span", "tour-step-number", "0" + (index + 1) + " · " + step.label), makeElement("strong", "", step.title), makeElement("span", "", step.text));
    list.append(item);
  });
}

// Measures the window and every region, so the camera knows where to zoom.
function layoutTour() {
  if (!tour) return;
  tour.view = { width: tour.viewport.clientWidth, height: tour.viewport.clientHeight };
  tour.size = { width: tour.canvas.offsetWidth, height: tour.canvas.offsetHeight };
  tour.wide = window.matchMedia("(min-width: 900px)").matches;
  tour.regions = TOUR_STEPS.map((step) => {
    const region = tour.canvas.querySelector('[data-region="' + step.key + '"]');
    return { element: region, x: region.offsetLeft, y: region.offsetTop, w: region.offsetWidth, h: region.offsetHeight };
  });
  aimTourCamera(tour.index, true);
}

// Points the camera at one step's region (or at the whole lesson for -1), and moves
// the soft spotlight with it. The CSS transition makes the move smooth.
function aimTourCamera(index, instant) {
  const view = tour.view;
  const fit = Math.min(view.width / tour.size.width, view.height / tour.size.height) * 0.94;
  let scale = fit;
  let centreX = view.width / 2;
  const centreY = view.height / 2;
  let target = { x: 0, y: 0, w: tour.size.width, h: tour.size.height };
  if (index >= 0) {
    target = tour.regions[index];
    const room = tour.wide ? 0.54 : 0.92;
    scale = Math.min(fit * 2.4, (view.width * room) / target.w, (view.height * 0.82) / target.h);
    centreX = tour.wide ? view.width * 0.35 : view.width / 2;
  }
  const moveX = centreX - (target.x + target.w / 2) * scale;
  const moveY = centreY - (target.y + target.h / 2) * scale;
  tour.canvas.style.transitionDuration = instant ? "0ms" : "";
  tour.canvas.style.transform = "translate(" + moveX.toFixed(1) + "px, " + moveY.toFixed(1) + "px) scale(" + scale.toFixed(4) + ")";
  const stage = tour.viewport;
  stage.style.setProperty("--spot-x", centreX.toFixed(1) + "px");
  stage.style.setProperty("--spot-y", centreY.toFixed(1) + "px");
  stage.style.setProperty("--spot-w", (target.w * scale * 0.95 + 40).toFixed(1) + "px");
  stage.style.setProperty("--spot-h", (target.h * scale * 1.0 + 40).toFixed(1) + "px");
  stage.dataset.dim = index >= 0 ? "on" : "off";
}

// Fills the caption card for one step: its number, name, title and words, with Ember beside it.
function showTourCaption(index) {
  const caption = tour.caption;
  if (index < 0) {
    caption.dataset.open = "false";
    return;
  }
  const step = TOUR_STEPS[index];
  const words = makeElement("div", "tour-caption-words");
  words.append(makeElement("p", "tour-caption-number", "0" + (index + 1) + " · " + step.label), makeElement("p", "tour-caption-title", step.title), makeElement("p", "tour-caption-text", step.text));
  const perch = makeElement("div", "tour-caption-ember");
  perch.append(tour.ember);
  caption.replaceChildren(perch, words);
  caption.dataset.open = "true";
  tour.ember.dataset.pose = "idle";
  requestAnimationFrame(() => requestAnimationFrame(() => { tour.ember.dataset.pose = step.pose; }));
}

// Plays what each region does when the camera arrives: the pick, the odds, the reward.
function playTourRegion(index) {
  tour.regions.forEach((region, regionIndex) => { region.element.dataset.active = String(regionIndex === index); });
  tour.canvas.dataset.step = index >= 0 ? TOUR_STEPS[index].key : "overview";
  tour.canvas.style.setProperty("--lesson-done", String(index < 0 ? 0 : (index + 1) / TOUR_STEPS.length));
  if (index >= 0 && TOUR_STEPS[index].key === "earn") {
    const xp = tour.canvas.querySelector(".tc-xp");
    countUp(xp, Number(xp.dataset.target), 900, (value) => "+" + value + " XP");
  }
}

// Moves the walkthrough to one step: camera, spotlight, caption, region and tabs.
function goToTourStep(index) {
  if (index === tour.index) return;
  tour.index = index;
  aimTourCamera(index, false);
  showTourCaption(index);
  playTourRegion(index);
  tour.bar.querySelectorAll(".tour-tab").forEach((tab, tabIndex) => {
    if (tabIndex === index) tab.setAttribute("aria-current", "step");
    else tab.removeAttribute("aria-current");
  });
}

// Reads the scroll position inside the walkthrough: which step, and how far through it
// (for the stage bar's filling lines).
function updateTourFromScroll() {
  const progress = getPinProgress(tour.section);
  const steps = TOUR_STEPS.length;
  const through = ((progress - TOUR_INTRO) / (1 - TOUR_INTRO)) * steps;
  const index = progress < TOUR_INTRO ? -1 : Math.min(steps - 1, Math.floor(through));
  goToTourStep(index);
  tour.bar.querySelectorAll(".tour-tab").forEach((tab, tabIndex) => {
    tab.style.setProperty("--fill", clampUnit(through - tabIndex).toFixed(3));
  });
}

// Sets up the walkthrough. With motion off it isn't pinned: the lesson shows whole and
// the four steps are listed below it.
function renderTour() {
  const section = document.getElementById("how-it-works");
  const canvas = document.getElementById("tour-canvas");
  if (!section || !canvas) return;
  buildTourCanvas(canvas);
  const list = document.getElementById("tour-steps-text");
  buildTourStepList(list);
  tour = {
    section, canvas, list, index: -2,
    viewport: document.getElementById("tour-viewport"),
    caption: document.getElementById("tour-caption"),
    bar: document.getElementById("tour-bar"),
    ember: createEmber(getStage(loadState()).number)
  };
  if (!homeMotionAllowed()) {
    section.dataset.mode = "static";
    list.classList.remove("visually-hidden");
    layoutTour();
    goToTourStep(-1);
    tour.regions.forEach((region) => { region.element.dataset.active = "true"; });
    countUp(canvas.querySelector(".tc-xp"), XP_PER_LESSON, 0, (value) => "+" + value + " XP");
    return;
  }
  buildTourBar(tour.bar, section);
  layoutTour();
  goToTourStep(-1);
  scrollScenes.push(updateTourFromScroll);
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

/* ---------- What happens when you press send ---------- */

// Mounts the layers in scrub mode and ties them to scrolling: pinned on wide screens,
// following the section's place on screen on phones. Scrolling back up runs it backwards.
function renderSendLayers() {
  const holder = document.getElementById("send-layers");
  const section = document.getElementById("inside");
  if (!holder || !section || typeof renderExplodedLayers !== "function") return;
  const layers = renderExplodedLayers(holder, "send", { heading: false, scrub: true });
  if (!layers || !homeMotionAllowed()) return;
  const pinned = window.matchMedia("(min-width: 720px)");
  scrollScenes.push(() => {
    if (pinned.matches) {
      layers.setProgress(getPinProgress(section) * 1.08);
      return;
    }
    const box = holder.getBoundingClientRect();
    const screen = window.innerHeight;
    layers.setProgress((screen * 0.75 - box.top) / (box.height * 0.6 + screen * 0.25));
  });
}

/* ---------- The four skills: one small thing to try in each ---------- */

// Builds one skill card: its colour, name, question, the demo, and a link to its unit.
function makeSkillCard(key, demo) {
  const skill = COMPETENCIES[key];
  const module = MODULES.find((item) => item.competency === key);
  const card = makeElement("article", "skill-card");
  card.dataset.tone = key;
  const head = makeElement("div", "skill-head");
  head.append(makeElement("h3", "skill-name", skill.name), makeElement("p", "skill-question", skill.question));
  const foot = makeElement("div", "skill-foot");
  foot.append(makeElement("p", "skill-label", "Example written by our team."));
  if (module) {
    const link = makeElement("a", "skill-link", "Unit " + module.number + ": " + module.title);
    link.href = getStepAddress(module.id, module.lessons[0].id);
    foot.append(link);
  }
  card.append(head, demo, foot);
  return card;
}

// Delegation: press Me, AI or Together for each task and see the reason.
function buildDelegationDemo() {
  const demo = makeElement("div", "demo demo-sort");
  demo.append(makeElement("p", "demo-ask", "Who should do each task?"));
  DELEGATION_TASKS.forEach((task) => {
    const row = makeElement("div", "sort-task");
    const group = makeElement("div", "sort-choices");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", task.text);
    const feedback = makeElement("p", "sort-why");
    feedback.setAttribute("aria-live", "polite");
    DELEGATION_CHOICES.forEach((choice) => {
      const button = makeButton("sort-choice", choice.label, () => {
        group.querySelectorAll("button").forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
        const right = choice.key === task.best;
        const bestLabel = DELEGATION_CHOICES.find((item) => item.key === task.best).label;
        row.dataset.result = right ? "right" : "other";
        feedback.textContent = (right ? "Good call. " : "We'd say " + bestLabel + ". ") + task.why;
      });
      button.setAttribute("aria-pressed", "false");
      group.append(button);
    });
    row.append(makeElement("p", "sort-text", task.text), group, feedback);
    demo.append(row);
  });
  return demo;
}

// Description: switch on details one at a time and watch the prompt sharpen.
function buildDescriptionDemo() {
  const demo = makeElement("div", "demo demo-prompt");
  const chosen = new Set();
  const prompt = makeElement("p", "prompt-text");
  const meter = makeElement("span", "prompt-meter");
  meter.append(makeElement("i"));
  const level = makeElement("p", "prompt-level");
  level.setAttribute("aria-live", "polite");

  // Rebuilds the prompt from the chosen details, marking each added part.
  const redraw = () => {
    const parts = [["Write ", ""]];
    parts.push(chosen.has("format") ? ["3 fun facts about how dogs learn", "format"] : ["about dogs", ""]);
    if (chosen.has("audience")) parts.push([" for a 9th-grade science poster", "audience"]);
    if (chosen.has("length")) parts.push([", under 80 words", "length"]);
    parts.push([".", ""]);
    prompt.replaceChildren(...parts.map(([text, part]) => {
      if (!part) return document.createTextNode(text);
      const mark = makeElement("mark", "prompt-part", text);
      mark.dataset.part = part;
      return mark;
    }));
    demo.style.setProperty("--clarity", String((chosen.size + 1) / 4));
    level.textContent = "How clear: " + CLARITY_WORDS[chosen.size];
  };

  const chips = makeElement("div", "prompt-chips");
  PROMPT_PARTS.forEach((part) => {
    const chip = makeButton("prompt-chip", "Add " + part.label.toLowerCase(), () => {
      if (chosen.has(part.key)) chosen.delete(part.key);
      else chosen.add(part.key);
      chip.setAttribute("aria-pressed", String(chosen.has(part.key)));
      redraw();
    });
    chip.setAttribute("aria-pressed", "false");
    chip.dataset.part = part.key;
    chips.append(chip);
  });
  demo.append(makeElement("p", "demo-ask", "Add details and watch the prompt sharpen."), prompt, chips, meter, level);
  redraw();
  return demo;
}

// Discernment: three claims, one made up. Tap the one you think is wrong.
function buildDiscernmentDemo() {
  const demo = makeElement("div", "demo demo-claims");
  const feedback = makeElement("p", "claim-why");
  feedback.setAttribute("aria-live", "polite");
  const list = makeElement("div", "claim-list");
  DISCERN_CLAIMS.forEach((claim) => {
    const button = makeButton("claim", claim.text, () => {
      button.dataset.result = claim.wrong ? "found" : "true";
      feedback.textContent = claim.why;
      feedback.dataset.kind = claim.wrong ? "found" : "true";
    });
    list.append(button);
  });
  demo.append(makeElement("p", "demo-ask", "A chatbot said all three. One is wrong. Tap it."), list, feedback);
  return demo;
}

// Diligence: a switch that pastes personal details into a chat, and a warning that appears.
function buildDiligenceDemo() {
  const demo = makeElement("div", "demo demo-share");
  const bubble = makeElement("p", "share-bubble");
  const warning = makeElement("p", "share-warning");
  warning.setAttribute("aria-live", "polite");
  const toggle = makeElement("button", "share-switch");
  toggle.type = "button";
  toggle.setAttribute("role", "switch");
  toggle.setAttribute("aria-checked", "false");
  toggle.append(makeElement("span", "share-track"), makeElement("span", "share-switch-label", "Paste my full name and school into the chat"));

  // Shows the chat message with or without the personal details, and the warning.
  const redraw = (on) => {
    toggle.setAttribute("aria-checked", String(on));
    demo.dataset.shared = String(on);
    bubble.replaceChildren();
    if (on) bubble.append(makeElement("mark", "share-private", "Hi, I'm [your full name] from [your school]. "));
    bubble.append(document.createTextNode("Can you help me tighten the intro of my essay?"));
    warning.textContent = on
      ? "Stop. That's personal information. Chat tools can keep what you type, so ask without your name or school."
      : "Safe to send: you shared the question, not who you are.";
  };
  toggle.addEventListener("click", () => redraw(toggle.getAttribute("aria-checked") !== "true"));
  demo.append(makeElement("p", "demo-ask", "What goes into the chat?"), bubble, toggle, warning);
  redraw(false);
  return demo;
}

// Builds the four skill cards.
function renderSkills() {
  const grid = document.getElementById("skill-grid");
  if (!grid) return;
  grid.append(
    makeSkillCard("delegation", buildDelegationDemo()),
    makeSkillCard("description", buildDescriptionDemo()),
    makeSkillCard("discernment", buildDiscernmentDemo()),
    makeSkillCard("diligence", buildDiligenceDemo())
  );
}

/* ---------- Ember's growth: five stages as you scroll ---------- */

// Lists how XP is earned, with the bonus only if the course gives one.
function renderGrowthWays() {
  const list = document.getElementById("growth-ways");
  if (!list) return;
  const ways = [["Finish a lesson", XP_PER_LESSON], ["Finish an activity", XP_PER_ACTIVITY], ["Pass a unit quiz the first time", XP_PER_QUIZ_PASS]];
  if (typeof XP_PER_FIRST_TRY === "number") ways.push(["Get a quick check right the first time", XP_PER_FIRST_TRY]);
  ways.forEach(([label, points]) => {
    const row = makeElement("li");
    row.append(makeElement("span", "", label), makeElement("strong", "", "+" + points + " XP"));
    list.append(row);
  });
}

// Shows one stage: Ember's size and glow, its name, what changes, and the lit track.
function showGrowthStage(index) {
  if (index === growth.index) return;
  const stage = STAGES[index];
  growth.index = index;
  growth.ember.dataset.stage = String(stage.number);
  if (typeof FEATHERS_AT_STAGE !== "undefined") growth.ember.dataset.feathers = String(FEATHERS_AT_STAGE[index]);
  growth.scene.style.setProperty("--stage", String(index));
  growth.name.textContent = stage.name;
  growth.change.textContent = stage.change + ". From " + getStageMinXP(stage) + " XP.";
  growth.track.querySelectorAll(".growth-node").forEach((node, nodeIndex) => {
    node.dataset.reached = String(nodeIndex <= index);
    if (nodeIndex === index) node.setAttribute("aria-current", "step");
    else node.removeAttribute("aria-current");
  });
  if (homeMotionAllowed()) {
    growth.scene.dataset.burst = "false";
    requestAnimationFrame(() => requestAnimationFrame(() => { growth.scene.dataset.burst = "true"; }));
    growth.ember.dataset.pose = "idle";
    requestAnimationFrame(() => requestAnimationFrame(() => { growth.ember.dataset.pose = index > 0 ? "evolve" : "welcome"; }));
  }
}

// Reads the scroll position through the pinned growth scene and picks the stage.
function updateGrowthFromScroll() {
  const progress = getPinProgress(growth.section);
  growth.track.style.setProperty("--fill", clampUnit(progress * 1.25).toFixed(3));   // the line reaches each stage as Ember does
  showGrowthStage(Math.min(STAGES.length - 1, Math.floor(progress * STAGES.length * 0.999)));
}

// Sets up Ember's growth scene. With motion off it isn't pinned and shows the last stage.
function renderGrowth() {
  const section = document.getElementById("growth");
  const holder = document.getElementById("growth-ember");
  const track = document.getElementById("growth-track");
  if (!section || !holder || !track) return;
  renderGrowthWays();
  STAGES.forEach((stage) => {
    const node = makeElement("li", "growth-node");
    node.append(makeElement("span", "growth-dot"), makeElement("span", "growth-node-name", stage.name), makeElement("span", "growth-node-xp", getStageMinXP(stage) + " XP"));
    track.append(node);
  });
  const ember = createEmber(1);
  holder.append(ember);
  growth = {
    section, ember, track, index: -1,
    scene: holder.parentElement,
    name: document.getElementById("growth-name"),
    change: document.getElementById("growth-change")
  };
  if (!homeMotionAllowed()) {
    section.dataset.mode = "static";
    track.style.setProperty("--fill", "1");
    showGrowthStage(STAGES.length - 1);
    return;
  }
  showGrowthStage(0);
  scrollScenes.push(updateGrowthFromScroll);
}

/* ---------- Closing: the wordmark rises out of the fire ---------- */

// Raises the giant wordmark as the closing scene scrolls into view, and fills it with sparks.
function renderClosing() {
  const section = document.getElementById("start");
  const word = document.getElementById("closing-word");
  if (!section || !word) return;
  startSparkField(section, 110);
  if (!homeMotionAllowed()) return;
  scrollScenes.push(() => {
    const box = section.getBoundingClientRect();
    const rise = smoothUnit((window.innerHeight - box.top) / (box.height * 0.95));
    word.style.setProperty("--rise", rise.toFixed(3));
  });
}

// Sets up the landing page, top to bottom.
function startHomePage() {
  fillCounts();
  setBeginLinks();
  const hero = document.getElementById("hero");
  if (hero) startSparkField(hero, 160);
  followPointerWithEmber();
  setupAskCard();
  renderTour();
  renderSendLayers();
  renderSkills();
  renderGrowth();
  renderClosing();
  startScrollScenes();
}

if (document.body.dataset.page === "home") startHomePage();
