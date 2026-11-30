// ember-art.js: builds Ember, our plush phoenix, out of layered pictures, and lets
// one Ember respond to the student. Owner: Member A.
//
// How the drawing works:
// - Ember is a stack of transparent WebP pictures in assets/ember/ (AI-generated
//   plush art our team made with ChatGPT, then cut into parts). Back to front:
//   tail, left wing, right wing, body, head. The head is a face with no eyes plus
//   two eye pictures on top, so the eyes can move on their own.
// - Five mood heads (happy, amazed, calm, encouraging, sleepy) sit on top of the
//   face, hidden. css/phoenix.css shows one of them for a pose, and flashes the
//   sleepy head for a moment to make Ember blink.
// - Each part sits in its own box so css/phoenix.css can turn it around the right
//   joint (wings turn at the shoulder, the tail at its base).
// - Everything is built with document.createElement, never innerHTML.

const EMBER_ART_PATH = "assets/ember/";
const EMBER_MOODS = ["happy", "amazed", "calm", "encouraging", "sleepy"];   // stacked in this order
const EMBER_REACTIONS = ["happy", "amazed", "spin", "wave"];                 // played in turn on each press
const EMBER_REACTION_MS = 1100;                                              // the longest reaction in css/phoenix.css

// What Ember says when pressed. Short, friendly, no guilt and never a quiz answer.
const EMBER_CLICK_LINES = [
  "Hi there! I'm Ember.",
  "Hehe, that tickles!",
  "Whoa, sparkles! Did you see that?",
  "Every lesson you finish helps me grow.",
  "Our team wrote everything I say. I'm not a chatbot.",
  "Ready when you are. One step at a time.",
  "A phoenix always gets another try.",
  "Curious minds ask good questions."
];

// Makes one picture of a part. The alt text is empty because Ember is decorative.
function makeEmberPicture(className, fileName) {
  const picture = document.createElement("img");
  picture.className = className;
  picture.src = EMBER_ART_PATH + fileName + ".webp";
  picture.alt = "";
  picture.decoding = "async";
  picture.draggable = false;
  return picture;
}

// Makes a box (a div) with a class name and puts the given parts inside it.
function makeEmberBox(className, children) {
  const box = document.createElement("div");
  box.className = className;
  box.append(...children);
  return box;
}

// Builds the head: the face, two eyes, then the five mood faces stacked on top.
function makeEmberHead() {
  const moods = EMBER_MOODS.map((mood) => makeEmberPicture("ember-mood ember-mood-" + mood, "head-" + mood));
  const look = makeEmberBox("ember-head-look", [
    makeEmberPicture("ember-face", "head-no-eyes"),
    makeEmberPicture("ember-eye ember-eye-left", "eye"),
    makeEmberPicture("ember-eye ember-eye-right", "eye"),
    ...moods
  ]);
  return makeEmberBox("ember-head", [look]);
}

// Builds one layered Ember: glow, then tail, left wing, right wing, body and head.
// The ember-react box plays click reactions; the ember-pose box plays poses.
function createEmberArt() {
  const pose = makeEmberBox("ember-pose", [
    makeEmberBox("ember-tail", [makeEmberPicture("ember-part", "tail")]),
    makeEmberBox("ember-wing ember-wing-left", [makeEmberPicture("ember-part", "left-wing")]),
    makeEmberBox("ember-wing ember-wing-right", [makeEmberPicture("ember-part", "right-wing")]),
    makeEmberBox("ember-body", [makeEmberPicture("ember-part", "body")]),
    makeEmberHead()
  ]);
  return makeEmberBox("ember-art", [makeEmberBox("ember-aura", []), makeEmberBox("ember-react", [pose])]);
}

// js/phoenix.js still calls createEmberSvg(), so it gets the same layered Ember.
const createEmberSvg = createEmberArt;


/* ==========================================================================
   Making an Ember interactive: eyes follow the pointer; a press gets a reaction
   ========================================================================== */

const lookingEmbers = new Set();    // the interactive Embers on this page
const reactionTimers = new WeakMap();
let emberPointer = null;            // the last pointer position, or null before it moves
let emberPointerTime = 0;           // when the pointer last moved
let emberLookFrame = 0;             // the waiting animation frame, so we update once per frame
let emberGlanceTimer = 0;
let emberReactionCount = 0;
let emberLineCount = 0;

// True when the student allows animation (device setting and our Animations switch).
function emberMotionAllowed() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// Points one Ember's eyes (and a little of its head) in a direction from -1 to 1.
function setEmberLook(ember, x, y) {
  ember.style.setProperty("--ember-look-x", x.toFixed(3));
  ember.style.setProperty("--ember-look-y", y.toFixed(3));
}

// Turns each interactive Ember's eyes toward the pointer. Runs at most once per frame.
function updateEmberLook() {
  emberLookFrame = 0;
  const allowed = emberMotionAllowed();
  lookingEmbers.forEach((ember) => {
    if (!ember.isConnected) { lookingEmbers.delete(ember); return; }
    if (!allowed || !emberPointer) { setEmberLook(ember, 0, 0); return; }
    const face = (ember.querySelector(".ember-head") || ember).getBoundingClientRect();
    const dx = emberPointer.x - (face.left + face.width / 2);
    const dy = emberPointer.y - (face.top + face.height * 0.7);   // the eyes sit low on the face
    const distance = Math.hypot(dx, dy) || 1;
    const reach = Math.min(1, distance / 240);                    // a pointer right on Ember barely moves the eyes
    setEmberLook(ember, (dx / distance) * reach, (dy / distance) * reach);
  });
}

// Remembers where the pointer (or a tap) is and asks for one look update on the next frame.
function trackEmberPointer(event) {
  emberPointer = { x: event.clientX, y: event.clientY };
  emberPointerTime = Date.now();
  if (!emberLookFrame) emberLookFrame = requestAnimationFrame(updateEmberLook);
}

// When the pointer has been still for a while, Ember glances around by itself.
function glanceAround() {
  emberGlanceTimer = setTimeout(glanceAround, 2200 + Math.random() * 2200);
  if (document.hidden || !emberMotionAllowed() || Date.now() - emberPointerTime < 4000) return;
  const lookAhead = Math.random() < 0.35;
  lookingEmbers.forEach((ember) => {
    if (!ember.isConnected) { lookingEmbers.delete(ember); return; }
    if (lookAhead) setEmberLook(ember, 0, 0);
    else setEmberLook(ember, Math.random() * 1.6 - 0.8, Math.random() * 1.0 - 0.5);
  });
}

// Plays the next playful reaction on one Ember and has Ember say a line.
function playEmberReaction(ember) {
  const reaction = EMBER_REACTIONS[emberReactionCount % EMBER_REACTIONS.length];
  emberReactionCount += 1;

  delete ember.dataset.react;
  void ember.offsetWidth;            // lets the same reaction restart if it's pressed again
  ember.dataset.react = reaction;
  clearTimeout(reactionTimers.get(ember));
  reactionTimers.set(ember, setTimeout(() => { delete ember.dataset.react; }, EMBER_REACTION_MS));

  if (reaction === "amazed" && typeof emberBurst === "function") {
    const face = (ember.querySelector(".ember-head") || ember).getBoundingClientRect();
    emberBurst(face.left + face.width / 2, face.top + face.height * 0.55);
  }
  if (typeof window.emberSay === "function") {
    window.emberSay(EMBER_CLICK_LINES[emberLineCount % EMBER_CLICK_LINES.length], true);
    emberLineCount += 1;
  }
}

// Makes one Ember a button: its eyes follow the pointer, and a click, Enter or
// Space plays a reaction. Safe to call twice on the same Ember.
function attachEmberInteractions(emberEl) {
  if (!emberEl || emberEl.dataset.interactive === "true") return;
  emberEl.dataset.interactive = "true";
  emberEl.removeAttribute("aria-hidden");
  emberEl.setAttribute("role", "button");
  emberEl.tabIndex = 0;
  emberEl.setAttribute("aria-label", "Ember, your guide. Press to say hi.");

  emberEl.addEventListener("click", () => playEmberReaction(emberEl));
  emberEl.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();          // Space would otherwise scroll the page
    if (!event.repeat) playEmberReaction(emberEl);
  });

  lookingEmbers.add(emberEl);
  if (lookingEmbers.size === 1) {
    document.addEventListener("pointermove", trackEmberPointer, { passive: true });
    document.addEventListener("pointerdown", trackEmberPointer, { passive: true });   // a tap on a phone
    if (!emberGlanceTimer) glanceAround();
  }
}
