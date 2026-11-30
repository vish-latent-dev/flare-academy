// fx.js: fire effects drawn on a <canvas>: warm embers drifting up behind a
// section, and a short sparkle burst for celebrations and Ember's reactions.
// Owner: Member A. Both stay off when the student asks for reduced motion
// (the device setting or the site's Animations switch).

const FX_MAX_PIXEL_RATIO = 2;   // sharper than this only costs battery

// True when the student allows animation.
function fxMotionAllowed() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// Draws one soft glowing dot on a small canvas, so each ember is a cheap copy of it.
function makeGlowSprite(core, middle, edge) {
  const sprite = document.createElement("canvas");
  sprite.width = 64;
  sprite.height = 64;
  const ctx = sprite.getContext("2d");
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, core);
  glow.addColorStop(0.25, middle);
  glow.addColorStop(1, edge);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  return sprite;
}

// Draws a four-point twinkle star on a small canvas, for sparkle bursts.
function makeStarSprite() {
  const sprite = document.createElement("canvas");
  sprite.width = 64;
  sprite.height = 64;
  const ctx = sprite.getContext("2d");
  ctx.drawImage(makeGlowSprite("rgba(255,245,215,0.9)", "rgba(255,194,75,0.35)", "rgba(255,122,26,0)"), 0, 0);
  ctx.fillStyle = "rgba(255,250,235,1)";
  ctx.beginPath();
  ctx.moveTo(32, 2); ctx.quadraticCurveTo(35, 29, 62, 32); ctx.quadraticCurveTo(35, 35, 32, 62);
  ctx.quadraticCurveTo(29, 35, 2, 32); ctx.quadraticCurveTo(29, 29, 32, 2);
  ctx.fill();
  return sprite;
}

let fxSprites = null;

// Makes the shared sprites the first time an effect needs them.
function getFxSprites() {
  if (!fxSprites) {
    fxSprites = {
      hot: makeGlowSprite("rgba(255,248,225,1)", "rgba(255,194,75,0.6)", "rgba(255,122,26,0)"),
      warm: makeGlowSprite("rgba(255,214,140,1)", "rgba(255,122,26,0.5)", "rgba(229,72,43,0)"),
      deep: makeGlowSprite("rgba(255,150,80,0.9)", "rgba(229,72,43,0.45)", "rgba(229,72,43,0)"),
      star: makeStarSprite()
    };
  }
  return fxSprites;
}

// Picks a random number between low and high.
function fxRandom(low, high) {
  return low + Math.random() * (high - low);
}


/* ==========================================================================
   Ambient embers: a quiet canvas behind a section's content
   ========================================================================== */

// Puts the ember canvas first in the section, but just above a molten backdrop
// (js/backdrop.js) if there is one, so the embers always float over the light.
function placeAmbientCanvas(container, canvas) {
  const backdrop = container.querySelector(":scope > .molten-backdrop");
  if (backdrop) backdrop.after(canvas);
  else container.prepend(canvas);
}

// Starts embers rising behind everything inside container. They pause when the
// section is off-screen or the tab is hidden, and never run with reduced motion.
// Returns { stop } to remove them again.
function startAmbientEmbers(container) {
  if (!container || container.querySelector(":scope > canvas.fx-ambient")) return null;

  const canvas = document.createElement("canvas");
  canvas.className = "fx-ambient";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1;";
  if (getComputedStyle(container).position === "static") container.style.position = "relative";
  container.style.isolation = "isolate";   // keeps the canvas above the section's background, below its content
  placeAmbientCanvas(container, canvas);

  const ctx = canvas.getContext("2d");
  const sprites = getFxSprites();
  const embers = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let lastTime = 0;
  let onScreen = true;

  // Matches the canvas to the section's size and picks how many embers fit.
  function resize() {
    const box = container.getBoundingClientRect();
    const ratio = Math.min(FX_MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const wanted = Math.max(10, Math.min(60, Math.round((width * height) / 12000)));
    while (embers.length < wanted) embers.push(placeEmber({}, true));
    embers.length = wanted;
  }

  // Puts one ember at the bottom (or anywhere, when the effect first starts).
  function placeEmber(ember, anywhere) {
    ember.x = Math.random() * width;
    ember.y = anywhere ? Math.random() * height : height + 8;
    ember.size = fxRandom(2, 7);
    ember.rise = fxRandom(14, 42);         // pixels per second
    ember.drift = fxRandom(-8, 8);
    ember.sway = fxRandom(0, Math.PI * 2);
    ember.swaySpeed = fxRandom(0.6, 1.6);
    ember.glow = fxRandom(0.35, 0.9);
    ember.sprite = Math.random() < 0.3 ? sprites.hot : (Math.random() < 0.6 ? sprites.warm : sprites.deep);
    return ember;
  }

  // Moves and draws every ember for one frame.
  function drawFrame(now) {
    frame = requestAnimationFrame(drawFrame);
    const seconds = Math.min(0.05, (now - lastTime) / 1000 || 0);
    lastTime = now;
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";
    embers.forEach((ember) => {
      ember.sway += ember.swaySpeed * seconds;
      ember.y -= ember.rise * seconds;
      ember.x += (ember.drift + Math.sin(ember.sway) * 10) * seconds;
      if (ember.y < -10) placeEmber(ember, false);
      const height01 = Math.max(0, Math.min(1, ember.y / height));
      const twinkle = 0.75 + 0.25 * Math.sin(ember.sway * 3.1);
      ctx.globalAlpha = ember.glow * twinkle * Math.min(1, height01 * 1.6) * Math.min(1, (1 - height01) * 6);
      ctx.drawImage(ember.sprite, ember.x - ember.size, ember.y - ember.size, ember.size * 2, ember.size * 2);
    });
    ctx.globalAlpha = 1;
  }

  // Runs or pauses the embers to match visibility and the motion settings.
  function refresh() {
    const shouldRun = onScreen && !document.hidden && fxMotionAllowed();
    if (shouldRun && !frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(drawFrame);
    } else if (!shouldRun && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (!fxMotionAllowed()) ctx.clearRect(0, 0, width, height);
  }

  const resizeWatch = window.ResizeObserver ? new ResizeObserver(resize) : null;
  const screenWatch = window.IntersectionObserver
    ? new IntersectionObserver((entries) => { onScreen = entries[entries.length - 1].isIntersecting; refresh(); })
    : null;
  const motionWatch = new MutationObserver(refresh);
  const reducedQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  resize();
  if (resizeWatch) resizeWatch.observe(container);
  if (screenWatch) screenWatch.observe(container);
  motionWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
  if (reducedQuery && reducedQuery.addEventListener) reducedQuery.addEventListener("change", refresh);
  document.addEventListener("visibilitychange", refresh);
  refresh();

  return {
    // Stops the embers and removes their canvas.
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (resizeWatch) resizeWatch.disconnect();
      if (screenWatch) screenWatch.disconnect();
      motionWatch.disconnect();
      if (reducedQuery && reducedQuery.removeEventListener) reducedQuery.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
      canvas.remove();
    }
  };
}


/* ==========================================================================
   Sparkle burst: a quick pop of sparks at a point on the screen
   ========================================================================== */

let burstCanvas = null;
let burstContext = null;
let burstSparks = [];
let burstFrame = 0;
let burstLastTime = 0;

// Makes (once) the see-through canvas that covers the window for bursts.
function getBurstCanvas() {
  if (!burstCanvas) {
    burstCanvas = document.createElement("canvas");
    burstCanvas.className = "fx-burst";
    burstCanvas.setAttribute("aria-hidden", "true");
    burstCanvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000;";
    burstContext = burstCanvas.getContext("2d");
  }
  if (!burstCanvas.isConnected) document.body.append(burstCanvas);
  const ratio = Math.min(FX_MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
  const width = Math.round(window.innerWidth * ratio);
  const height = Math.round(window.innerHeight * ratio);
  if (burstCanvas.width !== width || burstCanvas.height !== height) {
    burstCanvas.width = width;
    burstCanvas.height = height;
  }
  burstContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  return burstCanvas;
}

// Moves and draws the burst's sparks; stops (and removes the canvas) when they fade.
function drawBurstFrame(now) {
  const seconds = Math.min(0.05, (now - burstLastTime) / 1000 || 0);
  burstLastTime = now;
  const ctx = burstContext;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.globalCompositeOperation = "lighter";
  burstSparks = burstSparks.filter((spark) => {
    spark.age += seconds;
    if (spark.age >= spark.life) return false;
    const drag = Math.pow(0.04, seconds);   // sparks slow down quickly
    spark.vx *= drag;
    spark.vy = spark.vy * drag - 60 * seconds;   // then float up like embers
    spark.x += spark.vx * seconds;
    spark.y += spark.vy * seconds;
    const progress = spark.age / spark.life;
    const size = spark.size * (spark.star ? 1 - progress * 0.6 : 1 - progress * 0.4);
    ctx.globalAlpha = Math.min(1, (1 - progress) * 1.8);
    ctx.drawImage(spark.sprite, spark.x - size, spark.y - size, size * 2, size * 2);
    return true;
  });
  ctx.globalAlpha = 1;
  if (burstSparks.length) {
    burstFrame = requestAnimationFrame(drawBurstFrame);
  } else {
    burstFrame = 0;
    burstCanvas.remove();
  }
}

// Bursts sparkles out from a point in the window (clientX/clientY coordinates).
// power (optional, default 1) makes a bigger or smaller burst. Does nothing with reduced motion.
function emberBurst(x, y, power) {
  if (!fxMotionAllowed() || !document.body) return;
  const strength = power || 1;
  const sprites = getFxSprites();
  getBurstCanvas();
  const count = Math.round(26 * strength);
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = fxRandom(140, 460) * Math.sqrt(strength);
    const star = Math.random() < 0.35;
    burstSparks.push({
      x: x,
      y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      age: 0,
      life: fxRandom(0.55, 1.05),
      size: star ? fxRandom(7, 13) : fxRandom(3, 7),
      star: star,
      sprite: star ? sprites.star : (Math.random() < 0.5 ? sprites.hot : sprites.warm)
    });
  }
  if (!burstFrame) {
    burstLastTime = performance.now();
    burstFrame = requestAnimationFrame(drawBurstFrame);
  }
}
