/* scroll-choreography.js: motion that follows the student's own scrolling.

   Our own plain-JavaScript take on the "Scroll Choreography" component from the
   Componentry library (that one is React and Framer Motion). Two pieces:

   1. Reveals. Give any element data-reveal-on-scroll and it rises into place the first
      time it scrolls into view. Elements inside one data-reveal-group arrive one after
      another. Content is visible if this script never runs.
   2. The gather scene. A section with data-choreography="gather" pins to the screen while
      you scroll through it. Its four data-choreo-item cards ("tl", "tr", "bl", "br") start
      in the four corners with a slight tilt, drift, then gather one after another into a
      gently fanned stack in the middle, straightening as they come; the stack then folds
      into the data-choreo-item="hero" card as it grows to fill the frame. The phases
      overlap, so something is always moving, and every phase eases in and out with no
      sudden start or stop. A soft spring follows the scroll, so the motion never jumps
      and reverses the moment you scroll back. The scene also sets --choreo (0 to 1) so
      CSS can move things in depth with it.

   Both switch off for reduced motion; the gather scene also switches off on small screens,
   where the cards simply stack. Needs nothing else on the page. */

const CHOREO_SMALL = "(max-width: 759px)";

// True unless the device asks for less motion or the student turned animations off.
function choreoMotionIsOn() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

/* ---------- 1. Reveals ---------- */

// Numbers the elements inside each reveal group, so CSS can stagger them.
function numberRevealGroups() {
  document.querySelectorAll("[data-reveal-group]").forEach((group) => {
    group.querySelectorAll("[data-reveal-on-scroll]").forEach((item, index) => item.style.setProperty("--reveal-index", String(Math.min(index, 8))));
  });
}

// Watches every reveal element and marks it revealed the first time it is in view.
function watchReveals() {
  const items = document.querySelectorAll("[data-reveal-on-scroll]");
  if (!items.length || typeof IntersectionObserver !== "function") return;
  const watcher = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.dataset.revealed = "true";
      watcher.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
  items.forEach((item) => watcher.observe(item));
  document.documentElement.classList.add("reveals-ready");
}

/* ---------- 2. The gather scene ---------- */

// A critically damped spring (Apple's default: no bounce). It chases a target smoothly.
function makeSpring(response) {
  const stiffness = Math.pow((2 * Math.PI) / response, 2);
  const damping = 2 * Math.sqrt(stiffness);   // damping ratio 1.0
  return { value: 0, velocity: 0, stiffness, damping };
}

// Moves the spring one frame toward its target.
function stepSpring(spring, target, seconds) {
  const force = -spring.stiffness * (spring.value - target) - spring.damping * spring.velocity;
  spring.velocity += force * seconds;
  spring.value += spring.velocity * seconds;
}

// How far the student has scrolled through the scene, from 0 to 1.
function getSceneProgress(scene) {
  const box = scene.getBoundingClientRect();
  const travel = box.height - innerHeight;
  if (travel <= 0) return 0;
  return Math.min(1, Math.max(0, -box.top / travel));
}

// Turns overall progress into progress through one phase, from 0 to 1.
function phase(progress, start, end) {
  return Math.min(1, Math.max(0, (progress - start) / (end - start)));
}

// Smooth in-and-out easing for each phase (smootherstep): it starts and ends with no speed
// at all, so a card never starts or stops abruptly, even where two phases overlap.
function easeInOut(t) {
  return t * t * t * (t * (6 * t - 15) + 10);
}

// Where each corner card starts, as shares of the window (x, y) from the middle
const CHOREO_PATHS = {
  tl: { from: [-0.22, -0.17] },
  tr: { from: [0.22, -0.17] },
  bl: { from: [-0.22, 0.17] },
  br: { from: [0.22, 0.17] }
};

// Each corner card's starting tilt, in degrees; it straightens as the card gathers
const CHOREO_TILT = { tl: -7, tr: 6, bl: 5, br: -6 };

// How far the four cards turn around the middle, in degrees: a little while they drift,
// the rest as they spiral in, so the whole move reads as one continuous swirl
const CHOREO_TURN = { drift: 9, gather: 14 };

// Places one corner card for the current progress: the four cards turn slowly around the
// middle, then spiral into a gently fanned stack (each a moment after the one before), and
// finally shrink and fade as the stack folds into the panel. No card crosses another.
function placeCornerCard(card, path, progress, stackIndex) {
  const drift = easeInOut(phase(progress, 0, 0.42));
  const gather = easeInOut(phase(progress, 0.24 + stackIndex * 0.03, 0.62 + stackIndex * 0.02));
  const fold = easeInOut(phase(progress, 0.62, 0.8));
  const turn = (CHOREO_TURN.drift * drift + CHOREO_TURN.gather * gather) * Math.PI / 180;
  const reach = (1 - 0.1 * drift) * (1 - gather);   // how far from the middle, 1 = the corner
  const baseX = path.from[0] * innerWidth * reach;
  const baseY = path.from[1] * innerHeight * reach;
  const x = baseX * Math.cos(turn) - baseY * Math.sin(turn);
  const y = baseX * Math.sin(turn) + baseY * Math.cos(turn) + stackIndex * 10 * gather;   // a small offset, so the stack reads as a pile
  const fan = (stackIndex - 1.5) * 1.6 * gather * (1 - fold);   // the stack fans out a little, then closes
  const tilt = (CHOREO_TILT[card.dataset.choreoItem] || 0) * (1 - gather) + fan;
  const scale = 1 - 0.06 * gather - 0.14 * fold;
  card.style.transform = "translate(-50%, -50%) translate(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px) rotate(" + tilt.toFixed(2) + "deg) scale(" + scale.toFixed(4) + ")";
  card.style.opacity = String((1 - fold).toFixed(3));
}

// Grows the hero card from card size to the full frame, while the stack folds into it.
function placeHeroCard(card, progress) {
  const grow = easeInOut(phase(progress, 0.64, 0.94));
  const start = Number(card.dataset.startScale || 0.4);
  const scale = start + (1 - start) * grow;
  const rise = (1 - grow) * 24;   // it rises a little as it grows, so it arrives rather than appears
  card.style.transform = "translate(-50%, -50%) translateY(" + rise.toFixed(1) + "px) scale(" + scale.toFixed(4) + ")";
  card.style.opacity = String(easeInOut(phase(progress, 0.6, 0.76)).toFixed(3));
  card.dataset.grown = String(grow > 0.98);
}

// Draws the whole scene for one progress value.
function drawScene(scene, progress) {
  scene.style.setProperty("--choreo", progress.toFixed(4));
  let stackIndex = 0;
  scene.querySelectorAll("[data-choreo-item]").forEach((card) => {
    const key = card.dataset.choreoItem;
    if (key === "hero") placeHeroCard(card, progress);
    else if (CHOREO_PATHS[key]) placeCornerCard(card, CHOREO_PATHS[key], progress, stackIndex++);
  });
}

// Runs one gather scene: a spring follows the scroll, and the scene redraws each frame.
function runGatherScene(scene) {
  const spring = makeSpring(0.5);   // a soft follow: fluid, but never far behind your scroll
  let last = 0;
  let running = false;
  // One animation frame: step the spring, draw, and keep going until it settles.
  function frame(time) {
    const seconds = Math.min(0.032, last ? (time - last) / 1000 : 0.016);
    last = time;
    const target = getSceneProgress(scene);
    stepSpring(spring, target, seconds);
    drawScene(scene, spring.value);
    const settled = Math.abs(spring.value - target) < 0.0005 && Math.abs(spring.velocity) < 0.001;
    if (settled) { running = false; last = 0; return; }
    requestAnimationFrame(frame);
  }
  // Starts the frame loop when the student scrolls, if it isn't already running.
  function wake() {
    if (running) return;
    running = true;
    requestAnimationFrame(frame);
  }
  spring.value = getSceneProgress(scene);
  drawScene(scene, spring.value);
  scene.dataset.choreoReady = "true";
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", wake);
}

// Starts every gather scene on the page, unless motion is off or the screen is small.
function setupGatherScenes() {
  if (window.matchMedia(CHOREO_SMALL).matches) return;
  document.querySelectorAll('[data-choreography="gather"]').forEach(runGatherScene);
}

// Starts both pieces once the page is ready.
function setupScrollChoreography() {
  if (!choreoMotionIsOn()) return;
  numberRevealGroups();
  watchReveals();
  setupGatherScenes();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupScrollChoreography);
else setupScrollChoreography();
