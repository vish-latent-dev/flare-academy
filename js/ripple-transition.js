/* ripple-transition.js: opening a unit or a lesson grows the next page out of the spot
   you pressed, as a widening circle with a soft ring of light at its edge.

   Our own plain-JavaScript take on the "Ripple Transition" effect from the Componentry
   component library. That one is a React and WebGL component; this one uses the
   browser's View Transitions, which animate from one page to the next by themselves.
   Browsers without them get the same ripple drawn over the old page instead.

   This file loads without "defer" in each page's <head>, because the new page has to
   listen for its "pagereveal" event before it is first drawn. So it uses no other file. */

const RIPPLE_KEY = "flareAcademy.ripple";              // where the press happened, for the next page
const RIPPLE_LINKS = 'a[href*="module.html"]';         // units, lessons, activities and quizzes
const RIPPLE_TIME = 560;                               // milliseconds, the same in styles.css

// True unless the device asks for less motion or the student turned animations off.
function rippleMotionIsOn() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// True when this browser animates between pages by itself.
function rippleHasPageTransitions() {
  return "onpagereveal" in window && location.protocol !== "file:";
}

// Works out the ripple's centre: the pointer, or the middle of the link when Enter was pressed.
function getRipplePoint(event, link) {
  if (event.detail > 0) return { x: event.clientX, y: event.clientY };
  const box = link.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

// The radius that reaches the farthest corner of the window from the centre.
function getRippleRadius(point) {
  return Math.hypot(Math.max(point.x, innerWidth - point.x), Math.max(point.y, innerHeight - point.y));
}

// Puts the centre and radius on <html>, where the CSS ripple reads them.
function setRippleGeometry(point) {
  const root = document.documentElement.style;
  root.setProperty("--ripple-x", point.x + "px");
  root.setProperty("--ripple-y", point.y + "px");
  root.setProperty("--ripple-r", Math.ceil(getRippleRadius(point)) + "px");
}

// Adds the ring of light that rides the circle's edge, and removes it when the ripple ends.
function addRippleRing(className) {
  const ring = document.createElement("div");
  ring.className = className;
  ring.setAttribute("aria-hidden", "true");
  (document.body || document.documentElement).append(ring);
  setTimeout(() => ring.remove(), RIPPLE_TIME + 60);
  return ring;
}

// Checks that a click is a plain left click on a module link that opens another page here.
function isRippleClick(event) {
  const link = event.target.closest && event.target.closest(RIPPLE_LINKS);
  if (!link || event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === "_blank") return null;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || url.href === location.href) return null;
  return link;
}

// On the old page: remembers the press point, or plays the ripple here when the browser can't.
function startRipple(event) {
  const link = isRippleClick(event);
  if (!link || !rippleMotionIsOn()) return;
  const point = getRipplePoint(event, link);
  if (rippleHasPageTransitions()) {
    try { sessionStorage.setItem(RIPPLE_KEY, JSON.stringify(point)); } catch (error) { /* no ripple, plain page change */ }
    return;
  }
  event.preventDefault();
  setRippleGeometry(point);
  addRippleRing("ripple-cover");
  setTimeout(() => { location.href = link.href; }, RIPPLE_TIME - 120);
}

// Reads and forgets the press point the old page left behind.
function takeRipplePoint() {
  try {
    const saved = sessionStorage.getItem(RIPPLE_KEY);
    sessionStorage.removeItem(RIPPLE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    return null;
  }
}

// Marks a page change that the browser cuts short (a quick second click) as handled, so it
// never shows up as an error in the console.
function quietTransition(transition) {
  if (!transition) return;
  transition.ready.catch(() => {});
  transition.finished.catch(() => {});
}

// On the new page: turns the browser's page change into a ripple from the press point.
function revealWithRipple(event) {
  quietTransition(event.viewTransition);
  const point = takeRipplePoint();
  if (!point || !event.viewTransition || !rippleMotionIsOn()) return;
  const root = document.documentElement;
  setRippleGeometry(point);
  root.classList.add("ripple-arriving");
  addRippleRing("ripple-ring");
  // Cleans up when the change ends. It runs on success and on failure alike, so a page change
  // that's cut short (a quick second click) clears the ripple without a console error.
  const done = () => root.classList.remove("ripple-arriving");
  event.viewTransition.finished.then(done, done);
}

document.addEventListener("click", startRipple);
window.addEventListener("pagereveal", revealWithRipple);
// Coming back with the Back button: forget any press point that was never used.
window.addEventListener("pageshow", (event) => { if (event.persisted) takeRipplePoint(); });
