// backdrop.js: the molten backdrop. Two broad curves of bronze light flow slowly
// across a near-black field, like reflections sliding over blackened metal, with
// fine far-off sparks on their own layer. It sits behind the home hero, the
// Learning Hub header (one quieter curve) and the Begin cinematic, which paints
// the same curves through makeMoltenPainter(). Owner: Member A.
//
// startMoltenBackdrop(container, options) -> { stop(), flare(amount) }
//   options.quiet = true draws one softer curve (the Learning Hub header).
//   options.ribbons = your own curves (the home hero bends them around Ember).
// A still frame is painted at once. The motion pauses when the container is off
// screen or the tab is hidden, and stays still with reduced motion or the site's
// Animations switch off.

const MOLTEN_CURVE_DETAIL = 0.5;      // the curves canvas has half the pixels: soft light needs no more
const MOLTEN_FRAME_GAP_MS = 32;       // about 30 frames a second is plenty for slow light
const MOLTEN_STILL_SECONDS = 4.2;     // the moment painted when motion is off
const MOLTEN_SAMPLES = 44;            // points measured along each curve

// Colors come from the design tokens in css/styles.css. These copies are only
// used if that stylesheet did not load.
const MOLTEN_TOKEN_FALLBACKS = {
  "--stage": "#140C0A",
  "--stage-burgundy": "#391511",
  "--action": "#A52A20",
  "--red": "#C93026",
  "--orange": "#E3612A",
  "--gold": "#ECB03E",
  "--spark-core": "#FFF2CF",
  "--page": "#F9F4F0"
};

// The two light curves. Each has four control points (fractions of the width and
// height), the side its wide glowing body spreads to (+1 or -1), how many seconds
// one slow sway takes, and how bright it is. The first arcs behind the upper left,
// the second sweeps across the lower right, and the middle stays dark.
const MOLTEN_RIBBONS = [
  { points: [[-0.22, 0.86], [-0.02, 0.12], [0.30, -0.06], [0.78, -0.16]], side: -1, period: 13, phase: 0.4, strength: 1 },
  { points: [[0.24, 1.22], [0.54, 0.82], [0.86, 0.72], [1.24, 0.30]], side: 1, period: 11, phase: 2.1, strength: 0.88 }
];

// The quiet version: one softer curve rising across a wide, short header.
const MOLTEN_QUIET_RIBBONS = [
  { points: [[0.02, 1.35], [0.36, 0.66], [0.70, 0.40], [1.18, 0.10]], side: 1, period: 14, phase: 1.1, strength: 0.62 }
];

// The layers of one curve, from the broad shadow out to the thin gold trace.
// inner and outer are distances from the curve's edge line (a fraction of the
// picture's size; positive is the side the body spreads to). "along" says where
// the layer is bright along the curve: everywhere, at the moving peak, or the tail.
const MOLTEN_LAYERS = [
  { color: "shadow", inner: -0.06, outer: 0.62, alpha: 0.5, blend: "source-over", along: "all" },
  { color: "copper", inner: -0.03, outer: 0.46, alpha: 0.09, blend: "lighter", along: "all" },
  { color: "copper", inner: -0.02, outer: 0.30, alpha: 0.1, blend: "lighter", along: "all" },
  { color: "copper", inner: -0.01, outer: 0.18, alpha: 0.12, blend: "lighter", along: "all" },
  { color: "red", inner: 0, outer: 0.085, alpha: 0.13, blend: "lighter", along: "all" },
  { color: "edge", inner: -0.016, outer: 0.03, alpha: 0.2, blend: "lighter", along: "all", flares: true },
  { color: "edge", inner: -0.0045, outer: 0.0075, alpha: 0.6, blend: "lighter", along: "all", flares: true },
  { color: "gold", inner: -0.008, outer: 0.05, alpha: 0.16, blend: "lighter", along: "tail" },
  { color: "gold", inner: -0.002, outer: 0.0032, alpha: 0.55, blend: "lighter", along: "peak", flares: true }
];

const moltenControllers = new WeakMap();
let moltenColors = null;


/* ==========================================================================
   Colors and small helpers
   ========================================================================== */

// Turns "#A52A20" into [165, 42, 32].
function moltenHexToRgb(hex) {
  const clean = String(hex).trim().replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((part) => part + part).join("") : clean;
  const value = parseInt(full, 16);
  if (full.length !== 6 || isNaN(value)) return null;
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

// Reads one color token from the page's stylesheet (or its fallback) as [r, g, b].
function readMoltenToken(styles, name) {
  return moltenHexToRgb(styles.getPropertyValue(name)) || moltenHexToRgb(MOLTEN_TOKEN_FALLBACKS[name]);
}

// Reads the stage colors once and keeps them for every backdrop on the page.
function getMoltenColors() {
  if (moltenColors) return moltenColors;
  const styles = getComputedStyle(document.documentElement);
  moltenColors = {
    base: readMoltenToken(styles, "--stage"),
    shadow: readMoltenToken(styles, "--stage-burgundy"),
    copper: readMoltenToken(styles, "--action"),
    red: readMoltenToken(styles, "--red"),
    edge: readMoltenToken(styles, "--orange"),
    gold: readMoltenToken(styles, "--gold"),
    core: readMoltenToken(styles, "--spark-core"),
    page: readMoltenToken(styles, "--page")
  };
  return moltenColors;
}

// Writes a color with see-through amount alpha, the way canvas expects it.
function moltenRgba(rgb, alpha) {
  return "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + Math.max(0, Math.min(1, alpha)).toFixed(3) + ")";
}

// A repeatable random-number maker, so the same sparks appear every time.
function makeMoltenRandom(seed) {
  let state = seed | 0;
  return function nextRandom() {
    state = (state + 0x6D2B79F5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// True when the learner allows animation (device setting and the Animations switch).
function moltenMotionAllowed() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}


/* ==========================================================================
   Painting the curves (shared with the cinematic in js/intro.js)
   ========================================================================== */

// Finds the point and direction on a curve with four control points, at fraction s.
function moltenCurvePoint(points, s) {
  const r = 1 - s;
  const a = r * r * r;
  const b = 3 * r * r * s;
  const c = 3 * r * s * s;
  const d = s * s * s;
  const x = a * points[0].x + b * points[1].x + c * points[2].x + d * points[3].x;
  const y = a * points[0].y + b * points[1].y + c * points[2].y + d * points[3].y;
  const dx = 3 * r * r * (points[1].x - points[0].x) + 6 * r * s * (points[2].x - points[1].x) + 3 * s * s * (points[3].x - points[2].x);
  const dy = 3 * r * r * (points[1].y - points[0].y) + 6 * r * s * (points[2].y - points[1].y) + 3 * s * s * (points[3].y - points[2].y);
  const length = Math.hypot(dx, dy) || 1;
  return { x, y, nx: -dy / length, ny: dx / length };
}

// Moves a curve's control points along small slow loops, so the light bends over time.
function swayMoltenPoints(ribbon, width, height, unit, seconds) {
  const turn = (Math.PI * 2 * seconds) / ribbon.period + ribbon.phase;
  return ribbon.points.map((point, index) => ({
    x: point[0] * width + Math.sin(turn + index * 1.3) * unit * 0.035,
    y: point[1] * height + Math.cos(turn * 0.79 + index * 0.7) * unit * 0.03
  }));
}

// Builds the see-through colors along a curve: bright at the moving peak, softer
// further away, or only bright near the end (the gold tail).
function makeMoltenAlong(ctx, start, end, rgb, alpha, along, peak) {
  const gradient = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
  if (along === "peak") {
    gradient.addColorStop(0, moltenRgba(rgb, 0));
    gradient.addColorStop(Math.max(0, peak - 0.1), moltenRgba(rgb, 0));
    gradient.addColorStop(peak, moltenRgba(rgb, alpha));
    gradient.addColorStop(Math.min(1, peak + 0.1), moltenRgba(rgb, 0));
    gradient.addColorStop(1, moltenRgba(rgb, 0));
  } else if (along === "tail") {
    gradient.addColorStop(0, moltenRgba(rgb, 0));
    gradient.addColorStop(0.55, moltenRgba(rgb, 0));
    gradient.addColorStop(0.84, moltenRgba(rgb, alpha));
    gradient.addColorStop(1, moltenRgba(rgb, alpha * 0.3));
  } else {
    gradient.addColorStop(0, moltenRgba(rgb, alpha * 0.2));
    gradient.addColorStop(Math.max(0.02, peak - 0.32), moltenRgba(rgb, alpha * 0.6));
    gradient.addColorStop(peak, moltenRgba(rgb, alpha));
    gradient.addColorStop(Math.min(0.98, peak + 0.32), moltenRgba(rgb, alpha * 0.6));
    gradient.addColorStop(1, moltenRgba(rgb, alpha * 0.2));
  }
  return gradient;
}

// Fills one layer of a curve: a band between two distances from its edge line,
// thickest in the middle and thinner toward the ends.
function fillMoltenBand(ctx, samples, inner, outer, unit) {
  ctx.beginPath();
  for (let i = 0; i < samples.length; i += 1) {
    const point = samples[i];
    const x = point.x + point.nx * inner * unit * point.taper;
    const y = point.y + point.ny * inner * unit * point.taper;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  for (let i = samples.length - 1; i >= 0; i -= 1) {
    const point = samples[i];
    ctx.lineTo(point.x + point.nx * outer * unit * point.taper, point.y + point.ny * outer * unit * point.taper);
  }
  ctx.closePath();
  ctx.fill();
}

// Paints one curve of light: shadow, copper body, orange edge, gold tail and trace.
function paintMoltenRibbon(ctx, ribbon, width, height, seconds, flare, colors, samples) {
  const unit = Math.sqrt(width * height);
  const points = swayMoltenPoints(ribbon, width, height, unit, seconds);
  for (let i = 0; i < MOLTEN_SAMPLES; i += 1) {
    const s = i / (MOLTEN_SAMPLES - 1);
    const point = moltenCurvePoint(points, s);
    point.nx *= ribbon.side;
    point.ny *= ribbon.side;
    point.taper = 0.35 + 0.65 * Math.pow(Math.sin(Math.PI * s), 0.7);
    samples[i] = point;
  }
  const peak = 0.5 + 0.3 * Math.sin((Math.PI * 2 * seconds) / (ribbon.period * 1.17) + ribbon.phase * 2);
  const start = samples[0];
  const end = samples[MOLTEN_SAMPLES - 1];
  MOLTEN_LAYERS.forEach((layer) => {
    const boost = layer.flares ? 1 + 1.6 * flare : 1;
    ctx.globalCompositeOperation = layer.blend;
    ctx.fillStyle = makeMoltenAlong(ctx, start, end, colors[layer.color], layer.alpha * ribbon.strength * boost, layer.along, peak);
    fillMoltenBand(ctx, samples, layer.inner, layer.outer, unit);
  });
}

// Makes a painter that draws the molten field on any canvas. look (optional) can
// shift and zoom the field and flare the first curve: { offsetX, offsetY, scale, flare }.
// options.ribbons (optional) swaps in other curves in the same shape as MOLTEN_RIBBONS.
function makeMoltenPainter(options) {
  const ribbons = options && options.ribbons ? options.ribbons : (options && options.quiet ? MOLTEN_QUIET_RIBBONS : MOLTEN_RIBBONS);
  const samples = new Array(MOLTEN_SAMPLES);
  return {
    // Paints the dark field and the curves at a moment (seconds) onto a width x height canvas.
    paint(ctx, width, height, seconds, look) {
      const view = look || {};
      const colors = getMoltenColors();
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = moltenRgba(colors.base, 1);
      ctx.fillRect(0, 0, width, height);
      const zoom = view.scale || 1;
      ctx.translate(width / 2 + (view.offsetX || 0), height / 2 + (view.offsetY || 0));
      ctx.scale(zoom, zoom);
      ctx.translate(-width / 2, -height / 2);
      ribbons.forEach((ribbon, index) => {
        paintMoltenRibbon(ctx, ribbon, width, height, seconds, index === 0 ? (view.flare || 0) : 0, colors, samples);
      });
      ctx.restore();
    }
  };
}


/* ==========================================================================
   Far-off sparks (their own layer, sharp and small)
   ========================================================================== */

// Makes a fixed set of far-off sparks: where each starts, how deep it is and how it twinkles.
function makeFarSparks(count, seed) {
  const random = makeMoltenRandom(seed);
  const sparks = [];
  for (let i = 0; i < count; i += 1) {
    const depth = 0.25 + 0.75 * random() * random();
    sparks.push({
      x: random(),
      y: random(),
      depth,
      rise: (0.006 + 0.018 * random()) * depth,
      twinkle: 1.5 + random() * 3,
      phase: random() * Math.PI * 2,
      tone: random()
    });
  }
  return sparks;
}

// Draws the far sparks at a moment in time. Deeper sparks are smaller, dimmer and
// slower. look.offsetX/offsetY shift them a little for depth.
function drawFarSparks(ctx, sparks, width, height, seconds, look) {
  const colors = getMoltenColors();
  const view = look || {};
  const fade = view.alpha === undefined ? 1 : view.alpha;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  sparks.forEach((spark) => {
    const y = ((spark.y - spark.rise * seconds) % 1 + 1) % 1;
    const x = spark.x * width + Math.sin(seconds * 0.35 + spark.phase) * 6 * spark.depth + (view.offsetX || 0) * spark.depth;
    const top = y * height + (view.offsetY || 0) * spark.depth;
    const size = 0.6 + 1.5 * spark.depth;
    const glow = (0.25 + 0.55 * spark.depth) * (0.6 + 0.4 * Math.sin(seconds * spark.twinkle + spark.phase)) * fade;
    const rgb = spark.tone < 0.15 ? colors.core : (spark.tone < 0.6 ? colors.gold : colors.edge);
    if (spark.depth > 0.75) {
      ctx.fillStyle = moltenRgba(rgb, glow * 0.18);
      ctx.beginPath();
      ctx.arc(x, top, size * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = moltenRgba(rgb, glow);
    ctx.fillRect(x - size / 2, top - size / 2, size, size);
  });
  ctx.restore();
}


/* ==========================================================================
   The backdrop behind a section
   ========================================================================== */

// Makes the layer that holds the two canvases, behind everything in the container.
function makeMoltenLayer(container) {
  const layer = document.createElement("div");
  layer.className = "molten-backdrop";
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none;border-radius:inherit;";
  const curves = document.createElement("canvas");
  const sparks = document.createElement("canvas");
  curves.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";
  sparks.style.cssText = curves.style.cssText;
  layer.append(curves, sparks);
  if (getComputedStyle(container).position === "static") container.style.position = "relative";
  container.style.isolation = "isolate";   // keeps the layer above the section's own background, below its content
  container.prepend(layer);
  return { layer, curves, sparks };
}

// Starts the molten backdrop behind everything inside container.
// Returns { stop(), flare(amount) }; flare(0 to 1) briefly brightens the first curve's edge.
function startMoltenBackdrop(container, options) {
  const settings = options || {};
  const idle = { stop() {}, flare() {} };
  if (!container) return idle;
  if (moltenControllers.has(container)) return moltenControllers.get(container);
  const test = document.createElement("canvas");
  if (!test.getContext || !test.getContext("2d")) return idle;

  const parts = makeMoltenLayer(container);
  const curvesCtx = parts.curves.getContext("2d");
  const sparksCtx = parts.sparks.getContext("2d");
  const painter = makeMoltenPainter(settings);
  let sparks = [];
  let width = 0;
  let height = 0;
  let ratio = 1;
  let clock = 2;            // seconds of motion shown so far
  let flareLevel = 0;
  let frame = 0;
  let lastTime = 0;
  let onScreen = true;

  // Matches both canvases to the container's size and picks how many sparks fit.
  function measure() {
    const box = container.getBoundingClientRect();
    width = Math.max(1, box.width);
    height = Math.max(1, box.height);
    ratio = Math.min(Math.min(window.innerWidth, window.innerHeight) < 600 ? 1.25 : 1.5, window.devicePixelRatio || 1);
    parts.curves.width = Math.max(1, Math.round(width * MOLTEN_CURVE_DETAIL));
    parts.curves.height = Math.max(1, Math.round(height * MOLTEN_CURVE_DETAIL));
    parts.sparks.width = Math.max(1, Math.round(width * ratio));
    parts.sparks.height = Math.max(1, Math.round(height * ratio));
    const wanted = Math.round(Math.max(14, Math.min(54, (width * height) / 26000)) * (settings.quiet ? 0.5 : 1));
    if (sparks.length !== wanted) sparks = makeFarSparks(wanted, 31);
  }

  // Paints the curves and the sparks at one moment.
  function paint(seconds) {
    painter.paint(curvesCtx, parts.curves.width, parts.curves.height, seconds, { flare: flareLevel });
    sparksCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
    sparksCtx.clearRect(0, 0, width, height);
    drawFarSparks(sparksCtx, sparks, width, height, seconds);
  }

  // Draws one frame of motion (about 30 a second), then asks for the next.
  function drawFrame(now) {
    frame = requestAnimationFrame(drawFrame);
    if (now - lastTime < MOLTEN_FRAME_GAP_MS) return;
    const step = Math.min(0.1, (now - lastTime) / 1000 || 0);
    lastTime = now;
    clock += step;
    flareLevel = Math.max(0, flareLevel - step * 1.6);
    paint(clock);
  }

  // Runs or pauses the motion to match visibility and the motion settings.
  function refresh() {
    const moving = moltenMotionAllowed();
    const shouldRun = moving && onScreen && !document.hidden;
    if (shouldRun && !frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(drawFrame);
    } else if (!shouldRun && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (!moving) {
      flareLevel = 0;
      paint(MOLTEN_STILL_SECONDS);
    }
  }

  // Resizes the canvases and repaints straight away, so the picture never stretches.
  function onResize() {
    measure();
    paint(moltenMotionAllowed() ? clock : MOLTEN_STILL_SECONDS);
  }

  const resizeWatch = window.ResizeObserver ? new ResizeObserver(onResize) : null;
  const screenWatch = window.IntersectionObserver
    ? new IntersectionObserver((entries) => { onScreen = entries[entries.length - 1].isIntersecting; refresh(); })
    : null;
  const motionWatch = new MutationObserver(refresh);
  const reducedQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  measure();
  paint(moltenMotionAllowed() ? clock : MOLTEN_STILL_SECONDS);   // a still frame at once
  if (resizeWatch) resizeWatch.observe(container);
  else window.addEventListener("resize", onResize);
  if (screenWatch) screenWatch.observe(container);
  motionWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
  if (reducedQuery && reducedQuery.addEventListener) reducedQuery.addEventListener("change", refresh);
  document.addEventListener("visibilitychange", refresh);
  refresh();

  const controller = {
    // Stops the motion and removes the backdrop.
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (resizeWatch) resizeWatch.disconnect();
      else window.removeEventListener("resize", onResize);
      if (screenWatch) screenWatch.disconnect();
      motionWatch.disconnect();
      if (reducedQuery && reducedQuery.removeEventListener) reducedQuery.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
      parts.layer.remove();
      moltenControllers.delete(container);
    },
    // Briefly brightens the first curve's edge (amount 0 to 1). Does nothing while still.
    flare(amount) {
      if (!frame) return;
      flareLevel = Math.max(flareLevel, Math.max(0, Math.min(1, Number(amount) || 0)));
    }
  };
  moltenControllers.set(container, controller);
  return controller;
}
