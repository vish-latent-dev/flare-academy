// fx.js: the site's two small motion helpers. Owner: Member A.
// fxMotionAllowed() tells every script whether movement is allowed, and
// fxCountUp() counts a number up once, so new XP feels earned.
// Nothing here loops, and with reduced motion (the device setting or the
// site's Animations switch) the final number simply shows at once.
// (This file used to draw drifting embers and spark bursts; the calm design removed them.)

const FX_COUNT_MS = 600;          // how long a count-up takes
const FX_WAIT_FRAMES = 240;       // about 4 seconds of waiting for the number to reach the page

// True when the student allows animation.
function fxMotionAllowed() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// Counts an element's number from one value to another, once, easing out like a soft landing.
// options: prefix (like "+"), delay in milliseconds, duration in milliseconds.
// It waits until the element is on the page, so a panel built off-screen still counts when shown.
function fxCountUp(element, from, to, options) {
  if (!element) return;
  const settings = options || {};
  const prefix = settings.prefix || "";
  const length = settings.duration || FX_COUNT_MS;
  const show = (value) => { element.textContent = prefix + String(value); };
  if (from === to || !fxMotionAllowed()) {
    show(to);
    return;
  }
  show(from);
  let startTime = 0;
  let framesWaited = 0;
  // Moves the number one frame closer to the target, once the element is on the page.
  function step(now) {
    if (!element.isConnected) {
      framesWaited += 1;
      if (framesWaited > FX_WAIT_FRAMES) show(to);
      else window.requestAnimationFrame(step);
      return;
    }
    if (!startTime) startTime = now + (settings.delay || 0);
    const share = Math.min(1, Math.max(0, (now - startTime) / length));
    const eased = 1 - Math.pow(1 - share, 3);
    show(Math.round(from + (to - from) * eased));
    if (share < 1) window.requestAnimationFrame(step);
  }
  window.requestAnimationFrame(step);
}
