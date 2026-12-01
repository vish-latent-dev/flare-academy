// phoenix-intro.js: the first moment of the site. Ember, our plush phoenix, flies up into the
// middle of a warm night sky and hovers there, flapping, while small flames flicker off the
// tips of his crest and tail. Then the sky burns open behind him onto the page, and he flies
// over to his spot in the hero, where the page's own Ember takes over.
// It plays only when you arrive from outside the site, never when motion is reduced or
// turned off. Clicks and taps don't cut it short (it lasts about 3.5 s); Escape still skips it.
// Ember is built by js/ember-art.js (the same layered pictures as everywhere else);
// css/phoenix-intro.css moves him, and this file draws the flames on a canvas.
// The burn-open uses the same ring colours and radius maths as js/ripple-transition.js.
// This file loads in index.html's <head> without "defer", so it can cover the page before it
// is first drawn; it builds the scene once the page and js/ember-art.js have loaded. Owner: Member B.

const INTRO_PICTURES = ["tail", "left-wing", "right-wing", "body", "head-no-eyes", "eye", "head-happy"]; // fetched early
const INTRO_WAIT_MS = 1500;    // the longest we wait for Ember's pictures before playing anyway
const INTRO_HOVER_MS = 2200;   // how long he hovers before the page opens (css/phoenix-intro.css times the beats to this)
const INTRO_FLIGHT_MS = 850;   // his flight to the hero, and the burn-open behind him
const INTRO_SAFETY_MS = 7000;  // if anything stalls, the page still appears
// The flame tips on Ember, in percent of the part's box: [left, top, flames per second, size]
const INTRO_FLAME_TIPS = {
  head: [[59, 3, 34, 1.3], [33, 24, 18, 1], [16, 41, 12, 0.8], [85, 41, 12, 0.8]],
  tail: [[55, 3, 20, 1.1], [80, 25, 18, 1], [94, 54, 14, 0.9]]
};
// How each kind of particle moves: life in seconds, lift (negative rises), air drag per second, and the most at once
const INTRO_KINDS = {
  flame: { life: [0.32, 0.6], gravity: -70, drag: 0.6, most: 180 },
  spark: { life: [0.8, 1.4], gravity: -30, drag: 0.3, most: 40 }
};
// The soft glows the flames are drawn with, from white-hot at the base to red at the tip, then a spark's gold
const INTRO_FLAME_STOPS = [
  [[0, "rgba(255, 248, 220, 0.95)"], [0.4, "rgba(255, 206, 110, 0.55)"], [1, "rgba(255, 150, 40, 0)"]],
  [[0, "rgba(255, 196, 96, 0.8)"], [0.45, "rgba(250, 132, 44, 0.4)"], [1, "rgba(220, 80, 24, 0)"]],
  [[0, "rgba(236, 110, 44, 0.55)"], [0.5, "rgba(190, 56, 24, 0.22)"], [1, "rgba(120, 30, 14, 0)"]]
];
const INTRO_SPARK_STOPS = [[0, "rgba(255, 236, 190, 1)"], [0.35, "rgba(255, 196, 100, 0.45)"], [1, "rgba(255, 160, 60, 0)"]];

let introSceneFrame = 0; // the flame drawing loop
let introFrame = 0;      // the burn-open's animation frame, so a skip can stop it
let introTimer = 0;      // the safety timer
let introEnded = false;  // so the "intro ended" news goes out once

/* ---------- Should it play? ---------- */

// True when the student switched Animations off in Settings (js/launch.js reads this later too).
function introMotionSaidOff() {
  try {
    const saved = JSON.parse(localStorage.getItem("phoenixAI.v1") || "null");
    return Boolean(saved && saved.settings && saved.settings.motion === false);
  } catch (error) {
    return false;
  }
}

// True when the intro should play: motion is on, it wasn't turned off with ?no-intro,
// and the visitor came from outside the site (not from another page of it).
function introShouldPlay() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || introMotionSaidOff() || document.documentElement.dataset.motion === "off") return false;
  if (new URLSearchParams(location.search).has("no-intro")) return false;
  try {
    return !document.referrer || new URL(document.referrer).origin !== location.origin;
  } catch (error) {
    return true;
  }
}

/* ---------- Ember and the scene ---------- */

// Makes an empty box with a class.
function makeIntroBox(className) {
  const box = document.createElement("div");
  box.className = className;
  return box;
}

// Starts fetching Ember's pictures straight away (the same files js/ember-art.js uses), so he is ready sooner.
function preloadIntroPictures() {
  INTRO_PICTURES.forEach((name) => {
    const picture = new Image();
    picture.src = "assets/ember/" + name + ".webp";
  });
}

// Pins invisible markers on the flame tips of one part, so the flames follow it as it moves.
function addFlameTips(part, tips) {
  tips.forEach(([left, top, rate, size]) => {
    const tip = makeIntroBox("intro-tip");
    tip.style.left = left + "%";
    tip.style.top = top + "%";
    tip.dataset.rate = String(rate);
    tip.dataset.size = String(size);
    part.append(tip);
  });
}

// Builds Ember for the intro with js/ember-art.js, the same size as the hero's Ember, still
// (no pointer tracking), with markers on his flame tips. Returns null if ember-art.js did not load.
function buildIntroEmber() {
  if (typeof createEmberArt !== "function") return null;
  const ember = makeIntroBox("ember intro-ember");
  ember.dataset.stage = "4";
  ember.dataset.fixed = "true";
  ember.append(createEmberArt());
  addFlameTips(ember.querySelector(".ember-head"), INTRO_FLAME_TIPS.head);
  addFlameTips(ember.querySelector(".ember-tail"), INTRO_FLAME_TIPS.tail);
  return ember;
}

// Builds the whole intro: the night sky (which the burn opens), its ring of light, Ember, and the flame canvas.
function buildIntro(ember) {
  const intro = makeIntroBox("phoenix-intro");
  intro.setAttribute("aria-hidden", "true");
  const paper = makeIntroBox("intro-paper");
  paper.append(makeIntroBox("intro-glow"));
  const flames = document.createElement("canvas");
  flames.className = "intro-flames";
  intro.append(paper, makeIntroBox("intro-ring"), ember, flames);
  return intro;
}

// Waits until Ember's pictures are decoded and ready (or a short time has passed), then calls back once.
function whenIntroReady(ember, callback) {
  let started = false;
  const go = () => {
    if (started) return;
    started = true;
    callback();
  };
  const pictures = Array.from(ember.querySelectorAll("img"));
  Promise.all(pictures.map((picture) => (picture.decode ? picture.decode().catch(() => null) : null))).then(go);
  setTimeout(go, INTRO_WAIT_MS);
}

/* ---------- Leaving: the burn-open and the flight home ---------- */

// Burns a growing hole in the night sky from a point, with the ring of light on its edge.
function runIntroRipple(intro, point) {
  const paper = intro.querySelector(".intro-paper");
  const ring = intro.querySelector(".intro-ring");
  const radius = typeof getRippleRadius === "function" ? getRippleRadius(point) : Math.hypot(window.innerWidth, window.innerHeight);
  const reach = radius + 40;
  paper.style.setProperty("--intro-x", point.x + "px");
  paper.style.setProperty("--intro-y", point.y + "px");
  ring.style.left = point.x + "px";
  ring.style.top = point.y + "px";
  ring.style.width = reach * 2 + "px";
  ring.style.height = reach * 2 + "px";
  const start = performance.now();
  // Grows the hole and the ring one frame along an easing curve.
  function step(now) {
    const share = Math.min(1, (now - start) / INTRO_FLIGHT_MS);
    const eased = 1 - Math.pow(1 - share, 3);
    paper.style.setProperty("--intro-hole", (eased * reach).toFixed(1) + "px");
    ring.style.transform = "translate(-50%, -50%) scale(" + eased.toFixed(4) + ")";
    ring.style.opacity = String(1 - share * share);
    if (share < 1) introFrame = requestAnimationFrame(step);
  }
  introFrame = requestAnimationFrame(step);
}

// The flight's three steps: where he hovers, a small lift halfway, and his spot in the hero.
function getFlightFrames(from, to) {
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const scale = to.width / from.width;
  return [
    { transform: "translate(0px, 0px) scale(1)" },
    { transform: "translate(" + (dx * 0.5).toFixed(1) + "px, " + (dy * 0.5 - from.height * 0.1).toFixed(1) + "px) scale(" + ((1 + scale) / 2).toFixed(3) + ")", offset: 0.5 },
    { transform: "translate(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px) scale(" + scale.toFixed(3) + ")" }
  ];
}

// Flies Ember to his spot in the hero, so the page's own Ember takes over exactly where he
// lands; if that spot is off screen, he fades where he is instead. Calls back when he is done.
function flyIntroEmberHome(ember, done) {
  const home = document.querySelector(".launch-ember");
  const from = ember.getBoundingClientRect();
  const to = home ? home.getBoundingClientRect() : null;
  const seen = to && to.width > 0 && to.bottom > 0 && to.top < window.innerHeight;
  const frames = seen ? getFlightFrames(from, to) : [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.92)" }];
  if (!ember.animate) {
    done();
    return;
  }
  const flight = ember.animate(frames, { duration: INTRO_FLIGHT_MS, easing: "cubic-bezier(0.45, 0, 0.2, 1)", fill: "forwards" });
  flight.onfinish = done;
}

// After he has hovered, the sky burns open from behind him and he flies to his spot in the hero.
function leaveIntro(intro, scene) {
  scene.leftAt = performance.now();
  intro.classList.add("is-leaving");
  const box = scene.ember.getBoundingClientRect();
  runIntroRipple(intro, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
  flyIntroEmberHome(scene.ember, () => finishIntro(intro));
}

/* ---------- The flames, drawn on a canvas ---------- */

// A random number between low and high.
function introRandom(low, high) {
  return low + Math.random() * (high - low);
}

// How many particles to add this frame for a rate per second (the leftover fraction is rolled for).
function countFor(rate, dt) {
  const exact = rate * dt;
  return Math.floor(exact) + (Math.random() < exact % 1 ? 1 : 0);
}

// Makes one soft round glow on a small canvas, so each particle is a single quick drawImage.
function makeIntroSprite(stops) {
  const sprite = document.createElement("canvas");
  sprite.width = 64;
  sprite.height = 64;
  const ctx = sprite.getContext("2d");
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  stops.forEach(([at, color]) => gradient.addColorStop(at, color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return sprite;
}

// Adds one particle at a point, unless that kind is already at its limit.
function addIntroParticle(scene, kind, point, size, vx, vy) {
  const rules = INTRO_KINDS[kind];
  if (scene.counts[kind] >= rules.most) return;
  scene.counts[kind] += 1;
  scene.particles.push({ kind, x: point.x, y: point.y, size, vx, vy, life: 0, span: introRandom(rules.life[0], rules.life[1]), seed: Math.random() * Math.PI * 2 });
}

// Adds this frame's flames: each tip of his crest and tail gives off small tongues of fire
// at its own rate, and now and then a spark drifts up. They stop as soon as he leaves.
function emitIntroFlames(scene, dt) {
  if (scene.leftAt) return;
  const grow = scene.scale;
  scene.tips.forEach((tip, index) => {
    const point = scene.tipPoints[index];
    for (let i = countFor(Number(tip.dataset.rate), dt); i > 0; i -= 1) {
      const size = introRandom(11, 20) * Number(tip.dataset.size) * grow;
      addIntroParticle(scene, "flame", point, size, introRandom(-8, 8) * grow, -introRandom(30, 70) * grow);
    }
    if (Math.random() < 1.2 * dt) addIntroParticle(scene, "spark", point, introRandom(1, 2), introRandom(-20, 20), -introRandom(40, 90));
  });
}

// Moves one particle a frame: its own speed, the lift of hot air, a little drag, and a flicker for flames.
function moveIntroParticle(p, dt) {
  const rules = INTRO_KINDS[p.kind];
  p.life += dt;
  p.vy += rules.gravity * dt;
  p.vx *= 1 - rules.drag * dt;
  p.vy *= 1 - rules.drag * dt;
  const sway = p.kind === "flame" ? Math.sin(p.seed + p.life * 11) * p.size * 0.5 : 0;
  p.x += (p.vx + sway) * dt;
  p.y += p.vy * dt;
}

// Draws a flame: a small tall tongue that thins and cools from white-hot to red as it rises.
function drawIntroFlame(ctx, sprites, p, age) {
  const sprite = sprites[Math.min(sprites.length - 1, Math.floor(age * sprites.length))];
  const width = p.size * (1 - age * 0.6);
  const height = width * 2.1;
  ctx.globalAlpha = Math.min(1, age * 8) * (1 - age) * 0.9;
  ctx.drawImage(sprite, p.x - width / 2, p.y - height * 0.7, width, height);
}

// Draws a spark: a tiny bright dot in a small halo, twinkling as it drifts up.
function drawIntroSpark(ctx, sprite, p, age) {
  const halo = p.size * 4;
  ctx.globalAlpha = (1 - age) * (0.5 + 0.5 * Math.abs(Math.sin(p.seed + p.life * 12)));
  ctx.drawImage(sprite, p.x - halo, p.y - halo, halo * 2, halo * 2);
}

// Moves every particle, drops the ones that have burned out, and draws the rest glowing
// (the "lighter" mode adds colours together, the way light does). Once he leaves, the last
// flames burn out three times as fast, so none are left hanging over him as he flies.
function drawIntroFlames(scene, dt) {
  const { ctx, particles } = scene;
  const burn = scene.leftAt ? dt * 3 : dt;
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, scene.width, scene.height);
  ctx.globalCompositeOperation = "lighter";
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const p = particles[i];
    moveIntroParticle(p, burn);
    if (p.life >= p.span) {
      scene.counts[p.kind] -= 1;
      particles[i] = particles[particles.length - 1];
      particles.pop();
    } else if (p.kind === "flame") {
      drawIntroFlame(ctx, scene.sprites.flame, p, p.life / p.span);
    } else {
      drawIntroSpark(ctx, scene.sprites.spark, p, p.life / p.span);
    }
  }
}

/* ---------- The clock that runs it all ---------- */

// Gathers what the scene needs: the canvas, Ember and his flame tips, the glow sprites and an empty particle list.
function makeIntroScene(intro) {
  const canvas = intro.querySelector(".intro-flames");
  const ctx = canvas.getContext("2d");
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  if (ctx) ctx.scale(ratio, ratio);
  const glow = intro.querySelector(".intro-glow");
  return {
    ctx, width, height, particles: [], counts: { flame: 0, spark: 0 }, leftAt: 0, start: performance.now(),
    clock: glow.getAnimations ? glow.getAnimations()[0] : null,
    ember: intro.querySelector(".intro-ember"),
    art: intro.querySelector(".intro-ember .ember-art"),
    tips: Array.from(intro.querySelectorAll(".intro-tip")),
    sprites: ctx ? { flame: INTRO_FLAME_STOPS.map(makeIntroSprite), spark: makeIntroSprite(INTRO_SPARK_STOPS) } : null
  };
}

// Reads where each flame tip is on screen this frame (the browser does the maths for every
// flap and bob) and how big Ember is now, so the flames grow with him as he flies.
function measureIntroEmber(scene) {
  scene.scale = scene.art.getBoundingClientRect().width / 400;
  scene.tipPoints = scene.tips.map((tip) => {
    const box = tip.getBoundingClientRect();
    return { x: box.left, y: box.top };
  });
}

// Reads how far the hover has got, in ms, from the glow's own CSS animation when it can,
// so the flames and the leaving always line up with css/phoenix-intro.css.
function readIntroClock(scene, now) {
  const time = scene.clock ? scene.clock.currentTime : null;
  return typeof time === "number" ? time : now - scene.start;
}

// Runs the scene a frame at a time: measure Ember, add and draw flames, and leave on time.
function runIntroScene(intro) {
  const scene = makeIntroScene(intro);
  let last = performance.now();
  // One frame of the scene.
  function step(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    measureIntroEmber(scene);
    if (!scene.leftAt && readIntroClock(scene, now) >= INTRO_HOVER_MS) leaveIntro(intro, scene);
    if (scene.ctx) {
      emitIntroFlames(scene, dt);
      drawIntroFlames(scene, dt);
    }
    introSceneFrame = requestAnimationFrame(step);
  }
  introSceneFrame = requestAnimationFrame(step);
}

/* ---------- Start and finish ---------- */

// Takes the intro away, gives the page back its scrolling, and tells the page (js/launch.js) once.
function finishIntro(intro) {
  cancelAnimationFrame(introFrame);
  cancelAnimationFrame(introSceneFrame);
  clearTimeout(introTimer);
  document.removeEventListener("keydown", skipIntro, true);
  document.documentElement.classList.remove("intro-playing", "intro-waiting");
  if (intro && intro.isConnected) intro.remove();
  if (introEnded) return;
  introEnded = true;
  document.dispatchEvent(new Event("phoenix-intro-end"));
}

// Escape skips straight to the page (for keyboard users); clicks and other keys let it play.
function skipIntro(event) {
  if (event.key !== "Escape") return;
  finishIntro(document.querySelector(".phoenix-intro"));
}

// Puts the intro on the page, waits for Ember's pictures, then starts the hover and the flames.
function mountIntro() {
  const ember = buildIntroEmber();
  if (!ember) {
    finishIntro(null);
    return;
  }
  const intro = buildIntro(ember);
  document.body.append(intro);
  document.documentElement.classList.remove("intro-waiting");
  document.addEventListener("keydown", skipIntro, true);
  introTimer = setTimeout(() => finishIntro(intro), INTRO_SAFETY_MS);
  whenIntroReady(ember, () => {
    if (!intro.isConnected) return;
    intro.classList.add("is-flying");
    runIntroScene(intro);
  });
}

// Plays the intro once, if it should. Until the page has loaded, a plain night-sky cover
// (html.intro-waiting in phoenix-intro.css) keeps the page from flashing up first.
function startIntro() {
  if (!introShouldPlay()) return;
  document.documentElement.classList.add("intro-playing", "intro-waiting");
  preloadIntroPictures();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountIntro, { once: true });
  else mountIntro();
}

startIntro();
