// ember-art.js: builds Ember, our plush phoenix, out of layered pictures, and lets
// one Ember respond to the student. Owner: Member A.
//
// How the drawing works:
// - Ember is a stack of transparent WebP pictures in assets/ember/ (AI-generated
//   plush art our team made with ChatGPT, then cut into parts). Back to front:
//   tail, left wing, right wing, body, head. The head is a face with no eyes plus
//   two eye pictures on top, so the eyes can move on their own.
// - Five mood heads (happy, amazed, calm, encouraging, sleepy) sit on top of the
//   face, hidden. css/phoenix.css shows one of them for a pose or a press.
// - At rest Ember stands still, with only its eyes following the pointer and an
//   occasional blink. A pose or a press plays one gentle movement. An interactive Ember
//   can also be picked up, petted and tapped, like a desk pet (see the end of this file).
// - Each part sits in its own box so css/phoenix.css can turn it around the right
//   joint (wings turn at the shoulder, the tail at its base).
// - Everything is built with document.createElement, never innerHTML.

const EMBER_ART_PATH = "assets/ember/";
const EMBER_MOODS = ["happy", "amazed", "calm", "encouraging", "sleepy"];   // stacked in this order
const EMBER_REACTIONS = ["hop", "happy", "amazed", "wave"];                  // played in turn on each press
const EMBER_REACTION_MS = 900;                                               // the longest reaction in css/phoenix.css

// What Ember says when pressed. Short, friendly, no guilt and never a quiz answer.
const EMBER_CLICK_LINES = [
  "Hi there! I’m Ember.",
  "Hehe, that tickles!",
  "Oh! You surprised me.",
  "Every lesson you finish helps me grow.",
  "Our team wrote everything I say. I’m not a chatbot.",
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

// Builds one layered Ember: tail, left wing, right wing, body and head.
// The ember-react box plays click reactions; the ember-pose box plays poses.
function createEmberArt() {
  const pose = makeEmberBox("ember-pose", [
    makeEmberBox("ember-tail", [makeEmberPicture("ember-part", "tail")]),
    makeEmberBox("ember-wing ember-wing-left", [makeEmberPicture("ember-part", "left-wing")]),
    makeEmberBox("ember-wing ember-wing-right", [makeEmberPicture("ember-part", "right-wing")]),
    makeEmberBox("ember-body", [makeEmberPicture("ember-part", "body")]),
    makeEmberHead()
  ]);
  return makeEmberBox("ember-art", [makeEmberBox("ember-react", [pose])]);
}

// js/phoenix.js still calls createEmberSvg(), so it gets the same layered Ember.
const createEmberSvg = createEmberArt;


/* ==========================================================================
   Making an Ember interactive: eyes follow the pointer; a press gets a reaction
   ========================================================================== */

const lookingEmbers = new Set();    // the interactive Embers on this page
const reactionTimers = new WeakMap();
let emberPointer = null;            // the last pointer position, or null before it moves
let emberLookFrame = 0;             // the waiting animation frame, so we update once per frame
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
  if (!emberLookFrame) emberLookFrame = requestAnimationFrame(updateEmberLook);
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

  burstEmberFx(ember, "spark", 8);
  sayEmberLine(ember, EMBER_CLICK_LINES[emberLineCount % EMBER_CLICK_LINES.length]);
  emberLineCount += 1;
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

  emberEl.addEventListener("click", () => {
    if (emberEl.dataset.justDragged === "true") return;   // a drag ends in a click; it isn't a tap
    playEmberReaction(emberEl);
  });
  emberEl.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();          // Space would otherwise scroll the page
    if (!event.repeat) playEmberReaction(emberEl);
  });

  lookingEmbers.add(emberEl);
  attachEmberPlay(emberEl);
  if (lookingEmbers.size === 1) {
    document.addEventListener("pointermove", trackEmberPointer, { passive: true });
    document.addEventListener("pointerdown", trackEmberPointer, { passive: true });   // a tap on a phone
    document.addEventListener("pointermove", noteEmberActivity, { passive: true });
    document.addEventListener("keydown", noteEmberActivity);
    noteEmberActivity();
    scheduleEmberBlink();
  }
}


/* ==========================================================================
   Playing with Ember, like a desk pet
   - Pick him up: press and drag. He follows your finger, tilts with how fast you
     move, stretches like a rubber band the further you pull, and springs back home
     with the speed you let go at. He never stays over anything, so he can't cover a control.
   - Pet him: stroke the pointer back and forth over him. He gets happy and hearts float up.
   - Tap him: one of four reactions, a little burst of sparks and a short line.
   - He blinks now and then, and dozes off when nobody has moved for a while.
   With reduced motion he only changes faces and says his lines; nothing moves.
   ========================================================================== */

const EMBER_DRAG_START_PX = 6;                  // how far a press moves before it counts as a drag
const EMBER_TETHER_PX = 150;                    // the furthest the rubber band lets him go
const EMBER_SPRING = { response: 0.42, damping: 0.62 };   // a springy trip home: a throw deserves a bounce
const EMBER_PET_TURNS = 4;                      // back-and-forth strokes that count as petting
const EMBER_DOZE_MS = 45000;                    // quiet time before he dozes off
const EMBER_LINE_MS = 2400;                     // how long a line stays above his head
const EMBER_PLAY_LINES = {
  carried: ["Wheee!", "Whoa, I can see the whole page from up here!", "Flying lessons? I’m in."],
  landed: ["Home again.", "Safe and sound.", "That was fun!"],
  petted: ["That feels nice.", "Aww, thank you!", "Hehe, my feathers are fluffy."]
};
const emberPlayState = new WeakMap();           // each Ember's drag and petting state
const emberLineIndex = {};
let emberLastActive = 0;
let emberBlinkTimer = 0;
let emberDozeTimer = 0;

// Finds (or makes) the state that remembers where one Ember is being dragged to.
function getEmberPlay(ember) {
  if (!emberPlayState.has(ember)) emberPlayState.set(ember, { x: 0, y: 0, frame: 0, press: null, stroke: null, lastPetted: 0 });
  return emberPlayState.get(ember);
}

// Adds the layer for sparks, hearts and lines, and the drag and petting listeners.
function attachEmberPlay(ember) {
  const layer = document.createElement("div");
  layer.className = "ember-fx";
  layer.setAttribute("aria-hidden", "true");
  ember.append(layer);
  ember.addEventListener("pointerdown", startEmberPress);
  ember.addEventListener("pointermove", moveEmberPress);
  ember.addEventListener("pointerup", endEmberPress);
  ember.addEventListener("pointercancel", endEmberPress);
  ember.addEventListener("pointermove", strokeEmber);
  ember.addEventListener("pointerleave", () => { getEmberPlay(ember).stroke = null; });
}

// Shows a short line in a bubble above his head for a moment. Each word is its own span
// (so css/phoenix.css can bring them in one after another); screen readers get the whole
// line once, from a hidden copy.
function sayEmberLine(ember, text) {
  const layer = ember.querySelector(".ember-fx");
  if (!layer || !text) return;
  const old = layer.querySelector(".ember-say");
  if (old) old.remove();
  const bubble = document.createElement("span");
  bubble.className = "ember-say";
  const spoken = document.createElement("span");
  spoken.className = "visually-hidden";
  spoken.textContent = text;
  const shown = document.createElement("span");
  shown.setAttribute("aria-hidden", "true");
  text.split(" ").forEach((word, index) => {
    const piece = document.createElement("span");
    piece.className = "ember-say-word";
    piece.style.setProperty("--word", String(index));
    piece.textContent = word;
    if (index) shown.append(" ");
    shown.append(piece);
  });
  bubble.append(spoken, shown);
  layer.append(bubble);
  setTimeout(() => bubble.remove(), EMBER_LINE_MS);
}

// Says the next line from one set ("carried", "landed" or "petted").
function sayEmberPlayLine(ember, kind) {
  const lines = EMBER_PLAY_LINES[kind];
  emberLineIndex[kind] = (emberLineIndex[kind] || 0) + 1;
  sayEmberLine(ember, lines[emberLineIndex[kind] % lines.length]);
}

// Sends a few sparks or hearts out from him, then clears them away.
function burstEmberFx(ember, kind, count) {
  const layer = ember.querySelector(".ember-fx");
  if (!layer || !emberMotionAllowed()) return;
  for (let index = 0; index < count; index += 1) {
    const piece = document.createElement("span");
    piece.className = "ember-" + kind;
    piece.style.setProperty("--fx-turn", (index / count + Math.random() * 0.05).toFixed(3) + "turn");
    piece.style.setProperty("--fx-delay", (index * 45) + "ms");
    const side = count > 1 ? index / (count - 1) - 0.5 : 0;   // -0.5 (left) to 0.5 (right)
    piece.style.setProperty("--fx-x", Math.round(side * 70) + "px");
    piece.style.setProperty("--fx-tilt", Math.round(side * 30) + "deg");
    if (kind === "heart" && typeof makeIcon === "function") piece.append(makeIcon("heart", "ember-heart-icon"));
    layer.append(piece);
    setTimeout(() => piece.remove(), 1400);
  }
}

// Plays a short reaction by name, the same way a tap does.
function playEmberMood(ember, reaction, length) {
  delete ember.dataset.react;
  void ember.offsetWidth;
  ember.dataset.react = reaction;
  clearTimeout(reactionTimers.get(ember));
  reactionTimers.set(ember, setTimeout(() => { delete ember.dataset.react; }, length || EMBER_REACTION_MS));
}

/* ---------- Pick him up ---------- */

// Stretches a pull so it gets harder the further it goes, like a rubber band.
function emberRubberband(distance) {
  const reach = EMBER_TETHER_PX;
  return (distance * reach * 0.55) / (reach + 0.55 * Math.abs(distance));
}

// Undoes the rubber band, so grabbing him mid-flight picks him up right where he is.
function emberUnstretch(shown) {
  const reach = EMBER_TETHER_PX;
  const limited = Math.max(-reach * 0.99, Math.min(reach * 0.99, shown));
  return (limited * reach) / (0.55 * (reach - Math.abs(limited)));
}

// Moves the picture (the button stays put) and tilts it.
function placeEmberArt(ember, x, y, tilt) {
  const art = ember.querySelector(".ember-art");
  if (!art) return;
  art.style.translate = x.toFixed(1) + "px " + y.toFixed(1) + "px";
  art.style.rotate = tilt.toFixed(2) + "deg";
}

// Works out the pointer's speed in pixels per second from the last few moves.
function getEmberSpeed(samples) {
  const last = samples[samples.length - 1];
  const first = samples.find((sample) => last.t - sample.t < 90) || samples[0];
  const seconds = Math.max(16, last.t - first.t) / 1000;
  return { x: (last.x - first.x) / seconds, y: (last.y - first.y) / seconds };
}

// Starts a press: remembers where it began, and where he is if he's still springing home.
function startEmberPress(event) {
  if (event.button !== 0 || !emberMotionAllowed()) return;
  const ember = event.currentTarget;
  const play = getEmberPlay(ember);
  cancelAnimationFrame(play.frame);
  play.frame = 0;
  const rawX = emberUnstretch(play.x);
  const rawY = emberUnstretch(play.y);
  play.press = { id: event.pointerId, startX: event.clientX, startY: event.clientY, rawX, rawY, dragging: false,
    samples: [{ t: performance.now(), x: event.clientX, y: event.clientY }] };
  // Keep every move of this press coming to Ember, even if the first one is already outside him.
  // A plain tap still ends in a click on him, so tapping works the same.
  try { ember.setPointerCapture(event.pointerId); } catch (error) { /* no capture: the drag still works over him */ }
}

// Follows the finger once the press has moved far enough to be a drag.
function moveEmberPress(event) {
  const ember = event.currentTarget;
  const play = getEmberPlay(ember);
  const press = play.press;
  if (!press || event.pointerId !== press.id) return;
  const dx = event.clientX - press.startX;
  const dy = event.clientY - press.startY;
  if (!press.dragging) {
    if (Math.hypot(dx, dy) < EMBER_DRAG_START_PX) return;
    press.dragging = true;
    ember.setPointerCapture(event.pointerId);
    ember.dataset.carried = "true";
    sayEmberPlayLine(ember, "carried");
  }
  press.samples.push({ t: performance.now(), x: event.clientX, y: event.clientY });
  if (press.samples.length > 6) press.samples.shift();
  const speed = getEmberSpeed(press.samples);
  play.x = emberRubberband(press.rawX + dx);
  play.y = emberRubberband(press.rawY + dy);
  placeEmberArt(ember, play.x, play.y, Math.max(-16, Math.min(16, speed.x * 0.014)));
}

// Lets go: a plain tap is left to the click; a drag springs home with the speed of the throw.
function endEmberPress(event) {
  const ember = event.currentTarget;
  const play = getEmberPlay(ember);
  const press = play.press;
  if (!press || event.pointerId !== press.id) return;
  play.press = null;
  if (!press.dragging) {
    const dx = event.clientX - press.startX;
    const dy = event.clientY - press.startY;
    if (Math.hypot(dx, dy) < EMBER_DRAG_START_PX) return;   // a plain tap: the click plays the reaction
    play.x = emberRubberband(press.rawX + dx);               // a quick flick with no moves in between
    play.y = emberRubberband(press.rawY + dy);
    press.samples.push({ t: performance.now(), x: event.clientX, y: event.clientY });
  }
  delete ember.dataset.carried;
  ember.dataset.justDragged = "true";
  setTimeout(() => { delete ember.dataset.justDragged; }, 0);
  const speed = getEmberSpeed(press.samples);
  springEmberHome(ember, play, { x: Math.max(-1600, Math.min(1600, speed.x)), y: Math.max(-1600, Math.min(1600, speed.y)) });
}

// Springs him back to his spot, starting at the speed he was thrown (a damped spring, one step per frame).
function springEmberHome(ember, play, speed) {
  const stiffness = Math.pow((2 * Math.PI) / EMBER_SPRING.response, 2);
  const friction = (4 * Math.PI * EMBER_SPRING.damping) / EMBER_SPRING.response;
  let vx = speed.x;
  let vy = speed.y;
  let last = performance.now();
  // One frame: pull toward home, lose a little speed, move.
  function step(now) {
    const dt = Math.min(0.032, (now - last) / 1000);
    last = now;
    vx += (-stiffness * play.x - friction * vx) * dt;
    vy += (-stiffness * play.y - friction * vy) * dt;
    play.x += vx * dt;
    play.y += vy * dt;
    placeEmberArt(ember, play.x, play.y, Math.max(-12, Math.min(12, vx * 0.01)));
    if (Math.abs(play.x) + Math.abs(play.y) < 0.5 && Math.abs(vx) + Math.abs(vy) < 10) {
      play.x = 0;
      play.y = 0;
      play.frame = 0;
      placeEmberArt(ember, 0, 0, 0);
      playEmberMood(ember, "hop", 700);
      sayEmberPlayLine(ember, "landed");
      return;
    }
    play.frame = requestAnimationFrame(step);
  }
  play.frame = requestAnimationFrame(step);
}

/* ---------- Pet him ---------- */

// Counts strokes: each time a hovering pointer changes direction after a real stroke.
// Four strokes within two seconds is petting.
function strokeEmber(event) {
  if (event.buttons || event.pointerType === "touch") return;
  const ember = event.currentTarget;
  const play = getEmberPlay(ember);
  const now = performance.now();
  if (!play.stroke || now - play.stroke.start > 2000) play.stroke = { start: now, lastX: event.clientX, direction: 0, run: 0, turns: 0 };
  const stroke = play.stroke;
  const dx = event.clientX - stroke.lastX;
  stroke.lastX = event.clientX;
  if (!dx) return;
  const direction = Math.sign(dx);
  if (direction === stroke.direction) {
    stroke.run += Math.abs(dx);
    return;
  }
  if (stroke.direction && stroke.run > 12) stroke.turns += 1;
  stroke.direction = direction;
  stroke.run = Math.abs(dx);
  if (stroke.turns >= EMBER_PET_TURNS && now - play.lastPetted > 2500) {
    play.lastPetted = now;
    play.stroke = null;
    playEmberMood(ember, "petted", 900);
    burstEmberFx(ember, "heart", 5);
    sayEmberPlayLine(ember, "petted");
  }
}

/* ---------- Blinking and dozing ---------- */

// Blinks every interactive Ember once, then plans the next blink a few seconds away.
function scheduleEmberBlink() {
  clearTimeout(emberBlinkTimer);
  emberBlinkTimer = setTimeout(() => {
    if (emberMotionAllowed() && !document.hidden) {
      lookingEmbers.forEach((ember) => {
        if (ember.dataset.dozing === "true" || !ember.isConnected) return;
        ember.dataset.blink = "true";
        setTimeout(() => { delete ember.dataset.blink; }, 160);
      });
    }
    scheduleEmberBlink();
  }, 2600 + Math.random() * 3600);
}

// Wakes a dozing Ember on any movement, and restarts the quiet-time clock (at most once a second).
function noteEmberActivity() {
  const now = Date.now();
  lookingEmbers.forEach((ember) => {
    if (ember.dataset.dozing !== "true") return;
    delete ember.dataset.dozing;
    playEmberMood(ember, "happy", 700);
  });
  if (now - emberLastActive < 1000) return;
  emberLastActive = now;
  clearTimeout(emberDozeTimer);
  emberDozeTimer = setTimeout(dozeEmbers, EMBER_DOZE_MS);
}

// Lets every interactive Ember doze off after a quiet while.
function dozeEmbers() {
  if (!emberMotionAllowed()) return;
  lookingEmbers.forEach((ember) => {
    if (ember.isConnected && !ember.dataset.react && !ember.dataset.carried) ember.dataset.dozing = "true";
  });
}
