// intro.js: the home page intro, played once per browser-tab visit.
// Owner: Member A. Art: assets/intro/ (AI-generated with ChatGPT by our team).
//
// What happens (3.3 seconds in all; Ember's pop ends by 3.4 s):
//   0.0 s  The screen goes dark. One huge, detailed fire wing fills it and beats,
//          shedding embers.
//   0.8 s  The camera pulls back to show the whole phoenix: body and both wings
//          beating in 3D (each wing turns at its shoulder, with perspective).
//   1.7 s  The phoenix flies toward the camera and over it.
//   2.6 s  A burst of embers, the dark screen dissolves, and plush Ember pops
//          into the hero spot.
//
// Rules: only on the home page; once per tab (sessionStorage "phoenixAI.introSeen");
// never with reduced motion; skipped if the pictures don't load in time. A
// "Skip intro" button, a click anywhere, or Escape ends it at once. It never moves
// or traps keyboard focus.
// Testing: index.html?intro=play plays it again; add &introAt=1.2 to freeze at 1.2 s.

const INTRO_SEEN_KEY = "phoenixAI.introSeen";
const INTRO_ART = {
  body: "assets/intro/body.webp",
  left: "assets/intro/left-wing.webp",
  right: "assets/intro/right-wing.webp"
};
const INTRO_LOAD_LIMIT_MS = 1800;   // slower than this and the student is already reading
const INTRO_LENGTH = 3.3;           // seconds
const INTRO_EMERGE_AT = 2.8;        // when Ember pops into the hero (its pop takes 0.6 s)

// The phoenix in "bird units": the body picture is 1000 units tall, top at y = 0,
// centered on x = 0. Shoulders and wing joints are fractions of each picture.
const INTRO_RIG = {
  leftShoulder: { x: 0.15, y: 0.264 },
  rightShoulder: { x: 0.869, y: 0.264 },
  leftJoint: { x: 0.944, y: 0.506 },
  rightJoint: { x: 0.058, y: 0.55 },
  wingWidth: 822,
  center: { x: 0, y: 405 },          // middle of the whole bird, wings raised
  span: { width: 1811, height: 1190 },
  perspective: 1700,
  // Feather tips on the left wing picture, where embers peel off (mirrored for the right)
  tips: [[0.13, 0.07], [0.3, 0.03], [0.04, 0.22], [0.02, 0.38], [0.03, 0.53], [0.06, 0.66],
    [0.16, 0.77], [0.3, 0.86], [0.45, 0.93], [0.6, 0.97], [0.72, 0.92]]
};

let introRunning = false;


/* ==========================================================================
   Small math helpers for the timeline
   ========================================================================== */

// Keeps a number between 0 and 1.
function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

// How far (0 to 1) time t is through the stretch from start to end.
function introProgress(t, start, end) {
  return clamp01((t - start) / (end - start));
}

// Blends from a to b by amount (0 to 1).
function mix(a, b, amount) {
  return a + (b - a) * amount;
}

// Easing curves: slow-fast-slow, speeding up, and slowing down.
function easeInOutCubic(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
function easeInCubic(x) { return x * x * x; }
function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }
function easeInOutSine(x) { return -(Math.cos(Math.PI * x) - 1) / 2; }

// A repeatable random-number maker, so a frozen test frame always looks the same.
function makeIntroRandom(seed) {
  let state = seed;
  return function nextRandom() {
    state = (state + 0x6D2B79F5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}


/* ==========================================================================
   The flight: wingbeats and camera, worked out from the time t (seconds)
   ========================================================================== */

// Wingbeats per second: slow and heavy up close, faster as the bird picks up speed.
function beatRate(t) {
  if (t < 0.9) return 1.05;
  if (t < 1.7) return mix(1.05, 1.75, introProgress(t, 0.9, 1.7));
  return mix(1.75, 2.3, introProgress(t, 1.7, 2.7));
}

// Where in its wingbeat the bird is at time t (adds up the beat rate over time).
function beatPhase(t) {
  const step = 1 / 240;
  let phase = 0.06;
  for (let time = 0; time < t; time += step) phase += beatRate(time) * Math.min(step, t - time);
  return phase % 1;
}

// How big the wingbeat is: gentler in the close-up so the wing stays in frame.
function beatSize(t) {
  return mix(0.6, 1, easeInOutCubic(introProgress(t, 0.7, 1.5)));
}

// The left wing's angles at one point of the beat: z lifts and lowers it, y swings
// the tips toward the camera on the downstroke and back on the upstroke.
function wingAngles(phase, size) {
  const down = 0.42;   // the downstroke is the quick, strong part of a beat
  const top = 7;
  const bottom = -6 - 44 * size;
  if (phase < down) {
    const part = phase / down;
    return { z: mix(top, bottom, easeInOutSine(part)), y: 26 * size * Math.sin(Math.PI * part) };
  }
  const part = (phase - down) / (1 - down);
  return { z: mix(bottom, top, easeInOutSine(part)), y: -12 * size * Math.sin(Math.PI * part) };
}

// The bird rises a little on every downstroke and sinks on the upstroke.
function bodyLift(phase, size) {
  return -26 * size * Math.sin(Math.PI * 2 * (phase - 0.12));
}

// The camera: zoom (scale), the bird point it looks at (x, y) and a gentle bank.
function cameraAt(t, layout) {
  const push = easeOutCubic(introProgress(t, 0, 0.95));
  const pull = easeInOutCubic(introProgress(t, 0.78, 1.72));
  const fly = easeInCubic(introProgress(t, 1.7, 2.8));
  let logScale = mix(Math.log(layout.closeScale), Math.log(layout.closeScale * 0.88), push);
  logScale = mix(logScale, 0, pull);
  logScale = mix(logScale, Math.log(8.5), fly);
  return {
    scale: Math.exp(logScale),
    x: mix(mix(layout.focus.x, layout.focus.x + 40, push), INTRO_RIG.center.x, pull) - 70 * fly,
    y: mix(mix(layout.focus.y, layout.focus.y + 20, push), INTRO_RIG.center.y, pull) + 560 * fly,
    bank: 2.5 * Math.sin(t * 2.2) * (1 - fly) - 7 * fly
  };
}

// Turns a point on the bird (bird units) into a point on the screen (pixels).
function birdToScreen(x, y, camera, layout) {
  const size = camera.scale * layout.unit;
  const dx = (x - camera.x) * size;
  const dy = (y - camera.y) * size;
  const turn = camera.bank * Math.PI / 180;
  return {
    x: layout.centerX + dx * Math.cos(turn) - dy * Math.sin(turn),
    y: layout.centerY + dx * Math.sin(turn) + dy * Math.cos(turn)
  };
}

// Finds where a spot on a wing picture is on screen, after the wing's 3D turn.
function wingSpotToScreen(wing, spotX, spotY, angles, lift, camera, layout) {
  const localX = (spotX - wing.jointX) * wing.width;
  const localY = (spotY - wing.jointY) * wing.height;
  const turnY = angles.y * wing.sign * Math.PI / 180;
  const turnZ = angles.z * wing.sign * Math.PI / 180;
  const x1 = localX * Math.cos(turnY);
  const depth = -localX * Math.sin(turnY);
  const x2 = x1 * Math.cos(turnZ) - localY * Math.sin(turnZ);
  const y2 = x1 * Math.sin(turnZ) + localY * Math.cos(turnZ);
  const near = INTRO_RIG.perspective / (INTRO_RIG.perspective - depth);
  const birdX = INTRO_RIG.center.x + (wing.shoulderX + x2 - INTRO_RIG.center.x) * near;
  const birdY = INTRO_RIG.center.y + (wing.shoulderY + y2 - INTRO_RIG.center.y) * near + lift;
  return birdToScreen(birdX, birdY, camera, layout);
}


/* ==========================================================================
   Building the scene
   ========================================================================== */

// Makes an element with a class name.
function makeIntroElement(tag, className) {
  const element = document.createElement(tag);
  element.className = className;
  return element;
}

// Makes a wing (or its motion-blur ghost): a box that turns at the shoulder joint.
// The real wing uses the already-decoded picture, so it shows on the very first frame.
function makeIntroWing(image, side, ghost) {
  const wing = makeIntroElement("div", "intro-wing intro-wing-" + side + (ghost ? " intro-ghost" : ""));
  const picture = ghost ? image.cloneNode() : image;
  picture.alt = "";
  wing.append(picture);
  return wing;
}

// Works out sizes for this screen: bird units to pixels, and the close-up zoom.
function measureIntro(images) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const unit = Math.min(0.86 * width / INTRO_RIG.span.width, 0.7 * height / INTRO_RIG.span.height);
  const bodyWidth = 1000 * images.body.naturalWidth / images.body.naturalHeight;
  const leftHeight = INTRO_RIG.wingWidth * images.left.naturalHeight / images.left.naturalWidth;
  const rightWidth = INTRO_RIG.wingWidth * 1.008;
  const rightHeight = rightWidth * images.right.naturalHeight / images.right.naturalWidth;
  const closeScale = Math.min(5, Math.max(1.12 * width / (INTRO_RIG.wingWidth * unit), 0.8 * height / (leftHeight * unit)));
  const focus = width < height ? { x: -430, y: 285 } : { x: -560, y: 270 };   // the close-up's spot on the left wing
  const body = { left: -bodyWidth / 2, width: bodyWidth };
  const wings = {
    left: {
      sign: 1, width: INTRO_RIG.wingWidth, height: leftHeight,
      jointX: INTRO_RIG.leftJoint.x, jointY: INTRO_RIG.leftJoint.y,
      shoulderX: body.left + INTRO_RIG.leftShoulder.x * bodyWidth, shoulderY: INTRO_RIG.leftShoulder.y * 1000
    },
    right: {
      sign: -1, width: rightWidth, height: rightHeight,
      jointX: INTRO_RIG.rightJoint.x, jointY: INTRO_RIG.rightJoint.y,
      shoulderX: body.left + INTRO_RIG.rightShoulder.x * bodyWidth, shoulderY: INTRO_RIG.rightShoulder.y * 1000
    }
  };
  return { width, height, unit, closeScale, focus, body, wings, centerX: width / 2, centerY: height * 0.47 };
}

// Places a wing box so its joint sits on the shoulder, and sets its turning point.
function placeIntroWing(element, wing, unit) {
  element.style.left = ((wing.shoulderX - wing.jointX * wing.width) * unit) + "px";
  element.style.top = ((wing.shoulderY - wing.jointY * wing.height) * unit) + "px";
  element.style.width = (wing.width * unit) + "px";
  element.style.height = (wing.height * unit) + "px";
  element.style.transformOrigin = (wing.jointX * 100) + "% " + (wing.jointY * 100) + "%";
}

// Builds the overlay: dark sky, glow, the phoenix, embers, flash and the Skip button.
function buildIntroScene(images, layout) {
  const root = makeIntroElement("div", "intro-root");
  const stage = makeIntroElement("div", "intro-stage");
  stage.setAttribute("aria-hidden", "true");
  const glow = makeIntroElement("div", "intro-glow");
  const camera = makeIntroElement("div", "intro-camera");
  const bird = makeIntroElement("div", "intro-bird");
  const parts = {
    leftGhost: makeIntroWing(images.left, "left", true),
    rightGhost: makeIntroWing(images.right, "right", true),
    left: makeIntroWing(images.left, "left", false),
    right: makeIntroWing(images.right, "right", false)
  };
  const body = makeIntroElement("div", "intro-body");
  images.body.alt = "";
  body.append(images.body);

  const unit = layout.unit;
  placeIntroWing(parts.left, layout.wings.left, unit);
  placeIntroWing(parts.leftGhost, layout.wings.left, unit);
  placeIntroWing(parts.right, layout.wings.right, unit);
  placeIntroWing(parts.rightGhost, layout.wings.right, unit);
  body.style.left = (layout.body.left * unit) + "px";
  body.style.top = "0px";
  body.style.width = (layout.body.width * unit) + "px";
  body.style.height = (1000 * unit) + "px";
  bird.style.perspective = (INTRO_RIG.perspective * unit) + "px";
  bird.style.perspectiveOrigin = (INTRO_RIG.center.x * unit) + "px " + (INTRO_RIG.center.y * unit) + "px";

  bird.append(parts.leftGhost, parts.rightGhost, parts.left, parts.right, body);
  camera.append(bird);
  const sparks = makeIntroElement("canvas", "intro-sparks");
  const flash = makeIntroElement("div", "intro-flash");
  const vignette = makeIntroElement("div", "intro-vignette");
  stage.append(glow, camera, vignette, sparks, flash);

  const skip = makeIntroElement("button", "intro-skip");
  skip.type = "button";
  skip.textContent = "Skip intro";
  root.append(stage, skip);
  return { root, stage, glow, camera, bird, parts, sparks, flash, skip };
}


/* ==========================================================================
   Embers in the intro (their own canvas, drawn in fixed steps so a frozen
   test frame matches real playback)
   ========================================================================== */

// Sets up the intro's ember canvas and returns functions to advance and draw it.
function makeIntroSparks(canvas, layout) {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(layout.width * ratio);
  canvas.height = Math.round(layout.height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const sprites = typeof getFxSprites === "function" ? getFxSprites() : null;
  const random = makeIntroRandom(2027);
  const sparks = [];
  const owed = { tips: 0, inside: 0, rush: 0, bokeh: 0 };
  let simTime = 0;
  let burstDone = false;

  // Adds one ember. A streak is a speed line; a soft one is a blurry ember near the camera.
  function addSpark(x, y, vx, vy, size, life, streak, soft) {
    if (sparks.length < 700) sparks.push({ x, y, vx, vy, size, life, age: 0, streak, soft, heat: random() });
  }

  // True if a point is on the screen (with a small margin).
  function onScreen(point) {
    return point.x > -20 && point.x < layout.width + 20 && point.y > -20 && point.y < layout.height + 20;
  }

  // Sheds embers from the wings' feather tips and feathers for one time step.
  function shedFromWings(t, step, flight) {
    const closeUp = 1 - introProgress(t, 0.8, 1.6);
    const tipRate = mix(80, 150, closeUp) * (1 - introProgress(t, 2.3, 2.6));
    const insideRate = 170 * closeUp + 20;
    const sizeScale = Math.min(3, Math.max(0.8, Math.pow(flight.camera.scale, 0.6)));
    owed.tips += tipRate * step;
    owed.inside += insideRate * step;
    owed.bokeh += 7 * closeUp * step;
    while (owed.bokeh >= 1) {
      owed.bokeh -= 1;   // big, soft, out-of-focus embers drifting close to the camera
      addSpark(random() * layout.width, layout.height * (0.3 + random() * 0.8), (random() - 0.5) * 160, -60 - random() * 90,
        14 + random() * 16, 1 + random() * 0.8, false, true);
    }
    let tries = 0;
    while ((owed.tips >= 1 || owed.inside >= 1) && tries < 400) {
      tries += 1;
      const fromTip = owed.tips >= 1;
      const side = random() < (closeUp > 0.5 ? 0.85 : 0.5) ? "left" : "right";
      const wing = flight.layout.wings[side];
      let spotX;
      let spotY;
      if (fromTip) {
        const tip = INTRO_RIG.tips[Math.floor(random() * INTRO_RIG.tips.length)];
        spotX = side === "left" ? tip[0] : 1 - tip[0];
        spotY = tip[1];
      } else {
        spotX = 0.1 + random() * 0.75;
        spotY = 0.2 + random() * 0.7;
        if (side === "right") spotX = 1 - spotX;
      }
      const now = wingSpotToScreen(wing, spotX, spotY, flight.angles, flight.lift, flight.camera, flight.layout);
      if (!onScreen(now) && tries < 300) continue;   // only shed where it can be seen
      if (fromTip) owed.tips -= 1; else owed.inside -= 1;
      const before = wingSpotToScreen(wing, spotX, spotY, flight.anglesBefore, flight.liftBefore, flight.cameraBefore, flight.layout);
      const vx = (now.x - before.x) * 60 * 0.28 + (random() - 0.5) * 90;
      const vy = (now.y - before.y) * 60 * 0.28 - 30 - random() * 50;
      addSpark(now.x, now.y, vx, vy, (1.5 + random() * 3.5) * sizeScale, 0.7 + random() * 0.9, false);
    }
  }

  // While the bird rushes at the camera, embers stream past like speed lines.
  function rushPast(t, step) {
    const rate = 160 * introProgress(t, 1.85, 2.15) * (1 - introProgress(t, 2.6, 2.75));
    owed.rush += rate * step;
    while (owed.rush >= 1) {
      owed.rush -= 1;
      const angle = random() * Math.PI * 2;
      const start = Math.min(layout.width, layout.height) * (0.04 + random() * 0.16);
      const speed = 260 + random() * 620;
      addSpark(layout.centerX + Math.cos(angle) * start, layout.centerY + Math.sin(angle) * start,
        Math.cos(angle) * speed, Math.sin(angle) * speed, 1.2 + random() * 2.4, 0.5 + random() * 0.5, true);
    }
  }

  // The big burst as the phoenix passes the camera.
  function passBurst() {
    for (let i = 0; i < 220; i += 1) {
      const angle = random() * Math.PI * 2;
      const speed = 150 + random() * 1100;
      addSpark(layout.centerX, layout.centerY * 0.9, Math.cos(angle) * speed, Math.sin(angle) * speed - 60,
        2 + random() * 5, 0.6 + random() * 0.8, random() < 0.4);
    }
  }

  // Moves every ember forward by one time step.
  function moveSparks(step) {
    const drag = Math.pow(0.18, step);
    for (let i = sparks.length - 1; i >= 0; i -= 1) {
      const spark = sparks[i];
      spark.age += step;
      if (spark.age >= spark.life) { sparks.splice(i, 1); continue; }
      if (spark.streak) {
        spark.vx *= 1 + 1.6 * step;    // speed lines speed up as they fly out
        spark.vy *= 1 + 1.6 * step;
      } else {
        spark.vx *= drag;
        spark.vy = spark.vy * drag - 70 * step;   // embers float upward
        spark.vx += Math.sin((spark.age + spark.heat) * 9) * 40 * step;
      }
      spark.x += spark.vx * step;
      spark.y += spark.vy * step;
    }
  }

  // Runs the ember simulation up to time t in fixed 1/60 s steps.
  function advance(t, flightAt) {
    const step = 1 / 60;
    let steps = 0;
    while (simTime + step <= t && steps < 240) {
      simTime += step;
      steps += 1;
      if (simTime < 2.6) shedFromWings(simTime, step, flightAt(simTime));
      rushPast(simTime, step);
      if (!burstDone && simTime >= 2.6) { burstDone = true; passBurst(); }
      moveSparks(step);
    }
  }

  // Draws every ember: hot white-gold when new, cooling to deep red.
  function draw() {
    ctx.clearRect(0, 0, layout.width, layout.height);
    if (!sprites) return;
    ctx.globalCompositeOperation = "lighter";
    sparks.forEach((spark) => {
      const progress = spark.age / spark.life;
      const alpha = Math.min(1, progress * 8) * Math.pow(1 - progress, 1.1) * (spark.soft ? 0.22 : 1);
      const sprite = progress < 0.3 ? sprites.hot : (progress < 0.65 || spark.heat > 0.6 ? sprites.warm : sprites.deep);
      const size = spark.size * (1 - progress * 0.35);
      if (spark.streak) {
        ctx.globalAlpha = alpha * 0.55;
        ctx.strokeStyle = "rgba(255,190,110,1)";
        ctx.lineWidth = size * 0.7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(spark.x - spark.vx * 0.035, spark.y - spark.vy * 0.035);
        ctx.lineTo(spark.x, spark.y);
        ctx.stroke();
      }
      ctx.globalAlpha = alpha;
      ctx.drawImage(sprite, spark.x - size * 2, spark.y - size * 2, size * 4, size * 4);
    });
    ctx.globalAlpha = 1;
  }

  return { advance, draw };
}


/* ==========================================================================
   Playing the intro
   ========================================================================== */

// True when the student allows animation (device setting and our Animations switch).
function introMotionAllowed() {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (document.documentElement.dataset.motion === "off") return false;
  if (typeof loadState === "function" && loadState().settings && loadState().settings.motion === false) return false;
  return true;
}

// True if the intro already played in this tab (or the browser blocks remembering it).
function introAlreadySeen() {
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
  } catch (error) {
    return true;   // can't remember it, so don't risk replaying it on every visit
  }
}

// Remembers that the intro played in this tab.
function rememberIntroSeen() {
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, "1");
  } catch (error) {
    // Saving isn't allowed; introAlreadySeen() already treats that as seen.
  }
}

// Loads and decodes the three pictures, or gives up after waitMs milliseconds.
function loadIntroArt(waitMs) {
  const load = (src) => {
    const image = new Image();
    image.decoding = "async";
    image.src = src;
    return image.decode().then(() => image);
  };
  const pictures = Promise.all([load(INTRO_ART.body), load(INTRO_ART.left), load(INTRO_ART.right)])
    .then(([body, left, right]) => ({ body, left, right }));
  const timeout = new Promise((resolve, reject) => setTimeout(() => reject(new Error("Intro art was too slow")), waitMs));
  return Promise.race([pictures, timeout]);
}

// Works out the whole flight (wings, lift, camera) at time t.
function flightAt(t, layout) {
  const phase = beatPhase(t);
  const size = beatSize(t);
  const earlier = Math.max(0, t - 1 / 60);
  const earlierPhase = beatPhase(earlier);
  return {
    layout,
    angles: wingAngles(phase, size),
    lift: bodyLift(phase, size),
    camera: cameraAt(t, layout),
    anglesBefore: wingAngles(earlierPhase, beatSize(earlier)),
    liftBefore: bodyLift(earlierPhase, beatSize(earlier)),
    cameraBefore: cameraAt(earlier, layout)
  };
}

// Sets one wing's 3D turn. sign mirrors the right wing.
function turnIntroWing(element, angles, sign) {
  element.style.transform = "rotate(" + (angles.z * sign).toFixed(2) + "deg) rotateY(" + (angles.y * sign).toFixed(2) + "deg)";
}

// Draws the scene at time t: camera, wingbeats, motion-blur ghosts, glow and fades.
function drawIntroFrame(scene, layout, sparks, t) {
  const flight = flightAt(t, layout);
  const camera = flight.camera;
  const size = camera.scale * layout.unit;
  scene.camera.style.transform =
    "translate(" + layout.centerX.toFixed(1) + "px," + layout.centerY.toFixed(1) + "px) rotate(" + camera.bank.toFixed(2) + "deg) " +
    "scale(" + camera.scale.toFixed(4) + ") translate(" + (-camera.x * layout.unit).toFixed(1) + "px," + (-camera.y * layout.unit).toFixed(1) + "px)";
  scene.bird.style.transform = "translateY(" + (flight.lift * layout.unit).toFixed(2) + "px)";
  turnIntroWing(scene.parts.left, flight.angles, 1);
  turnIntroWing(scene.parts.right, flight.angles, -1);

  // Motion blur: a faint copy of each wing trails a few frames behind on fast strokes.
  const trailTime = Math.max(0, t - 0.05);
  const trail = wingAngles(beatPhase(trailTime), beatSize(trailTime));
  const blur = Math.min(0.42, Math.abs(trail.z - flight.angles.z) / 26);
  turnIntroWing(scene.parts.leftGhost, trail, 1);
  turnIntroWing(scene.parts.rightGhost, trail, -1);
  scene.parts.leftGhost.style.opacity = blur.toFixed(3);
  scene.parts.rightGhost.style.opacity = blur.toFixed(3);

  const passing = introProgress(t, 2.52, 2.8);
  scene.bird.style.opacity = (1 - passing).toFixed(3);
  scene.glow.style.opacity = (mix(0.45, 1, introProgress(t, 0.8, 1.7)) * (1 - introProgress(t, 2.6, 3))).toFixed(3);
  scene.glow.style.transform = "scale(" + Math.min(2.2, 0.6 + size * 0.9).toFixed(3) + ")";
  const flashUp = introProgress(t, 2.45, 2.62);
  const flashDown = introProgress(t, 2.62, 3.05);
  scene.flash.style.opacity = (0.9 * flashUp * (1 - flashDown)).toFixed(3);
  scene.stage.style.opacity = (Math.min(1, t / 0.12) * (1 - easeInOutSine(introProgress(t, 2.65, 3.15)))).toFixed(3);
  scene.skip.style.opacity = (1 - introProgress(t, 2.6, 3)).toFixed(3);

  sparks.advance(t, (time) => flightAt(time, layout));
  sparks.draw();
}

// Pops plush Ember into the hero spot with a sparkle burst, and replays its hello.
function emergeEmber(greeting) {
  document.documentElement.classList.remove("intro-on");
  const spot = document.querySelector('[data-ember-spot="hero"]');
  if (!spot) return;
  spot.classList.add("intro-emerge");
  setTimeout(() => spot.classList.remove("intro-emerge"), 800);
  const box = spot.getBoundingClientRect();
  if (box.bottom > 0 && box.top < window.innerHeight && typeof emberBurst === "function") {
    emberBurst(box.left + box.width / 2, box.top + box.height * 0.45, 1.6);
  }
  if (typeof setPhoenixState === "function") setPhoenixState(greeting);
}

// Shows the intro with decoded pictures. With freezeAt (seconds) it draws that one moment and stays.
function startIntro(images, freezeAt) {
  const layout = measureIntro(images);
  const scene = buildIntroScene(images, layout);
  const sparks = makeIntroSparks(scene.sparks, layout);
  const heroEmber = document.querySelector('[data-ember-spot="hero"] .ember');
  const greeting = heroEmber && heroEmber.dataset.pose === "returning" ? "returning" : "welcome";
  let frame = 0;
  let startTime = 0;
  let emerged = false;
  let finished = false;

  document.documentElement.classList.add("intro-on");
  document.body.prepend(scene.root);   // first in the page, so Tab reaches "Skip intro" first

  // Ends the intro: removes the overlay (fading it if skipped), gives focus back
  // to the page, and shows Ember.
  function finish(skipped) {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(frame);
    document.removeEventListener("keydown", onKey, true);
    const hadFocus = scene.root.contains(document.activeElement);
    if (!emerged) { emerged = true; emergeEmber(greeting); }
    if (skipped) {
      scene.root.classList.add("intro-leaving");
      setTimeout(() => scene.root.remove(), 260);
    } else {
      scene.root.remove();   // already faded out by the timeline
    }
    if (hadFocus) {
      const main = document.getElementById("main");
      if (main) main.focus({ preventScroll: true });
    }
    document.documentElement.classList.remove("intro-on");
    introRunning = false;
  }

  // Escape skips the intro.
  function onKey(event) {
    if (event.key === "Escape") finish(true);
  }

  // Draws one frame of real playback.
  function tick(now) {
    if (!startTime) startTime = now;
    const t = (now - startTime) / 1000;
    if (!introMotionAllowed()) { finish(true); return; }
    drawIntroFrame(scene, layout, sparks, Math.min(t, INTRO_LENGTH));
    if (!emerged && t >= INTRO_EMERGE_AT) { emerged = true; emergeEmber(greeting); }
    if (t >= INTRO_LENGTH) { finish(false); return; }
    frame = requestAnimationFrame(tick);
  }

  if (!isNaN(freezeAt)) {
    drawIntroFrame(scene, layout, sparks, Math.min(freezeAt, INTRO_LENGTH));
    if (freezeAt >= INTRO_EMERGE_AT) { emerged = true; emergeEmber(greeting); }
    return;
  }
  scene.skip.addEventListener("click", () => finish(true));
  scene.stage.addEventListener("click", () => finish(true));
  document.addEventListener("keydown", onKey, true);
  frame = requestAnimationFrame(tick);
}

// Plays the intro if this is the home page, it hasn't played in this tab, and
// the student allows motion. Safe to call more than once.
function playIntro() {
  if (!document.body || document.body.dataset.page !== "home" || introRunning) return;
  const params = new URLSearchParams(window.location.search);
  const forced = params.get("intro") === "play";
  const freezeAt = forced ? parseFloat(params.get("introAt")) : NaN;
  if (!introMotionAllowed()) return;
  if (!forced && introAlreadySeen()) return;

  introRunning = true;
  loadIntroArt(forced ? 15000 : INTRO_LOAD_LIMIT_MS)
    .then((images) => {
      if (!introMotionAllowed()) { introRunning = false; return; }
      rememberIntroSeen();
      startIntro(images, freezeAt);
    })
    .catch(() => { introRunning = false; });   // art failed or was slow: no intro this time
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", playIntro);
else playIntro();
