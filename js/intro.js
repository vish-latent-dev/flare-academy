// intro.js: the Begin cinematic on the home page. Owner: Member A.
// Art: assets/intro/ (AI-generated with ChatGPT by our team).
//
// The first time a learner presses a Begin link (any a[data-begin]) in this tab,
// the link waits while a 3.5-second fire shot plays over the landing page:
//   0.00 s  We are inside one huge fire wing. It lifts, then beats down hard, and a
//           gold shine runs out along its feathers.
//   0.55 s  The camera pulls back. The wing's outer feathers burn into sparks, and a
//           dense streak of embers sweeps past as the phoenix's head comes into view.
//   1.30 s  The whole phoenix hangs in the air, then lifts its wings (getting ready)...
//   2.08 s  ...beats down once and flies off to the left, banking, while its tail and
//           feather tips break apart into sparks that trail off to the right.
//   2.90 s  The embers thin out as the screen settles to page ivory, and the browser
//           goes to the link's address.
// It plays once per tab (sessionStorage "flareAcademy.introSeen"). Every other time,
// and with reduced motion, the Animations switch off, slow or broken pictures, no
// canvas or blocked storage, the Begin link just works as a normal link. "Skip intro"
// (always on screen) and Escape go straight to the link's address.
// Everything is drawn on one canvas, driven by the time since the shot started.
//
// Testing: index.html?intro=play plays it at once (then goes to learn.html).
// Add &introAt=1.2 to freeze at 1.2 s, &introSpeed=0.5 for half speed, and
// &introFx=off (no glow, sparks or burning) or &introFx=shine (shine only).

const INTRO_SEEN_KEY = "flareAcademy.introSeen";
const INTRO_ARRIVED_KEY = "flareAcademy.arrived";
const INTRO_ART = {
  body: "assets/intro/body.webp",
  left: "assets/intro/left-wing.webp",
  right: "assets/intro/right-wing.webp"
};
const INTRO_ART_WAIT_MS = 700;     // slower than this and the learner just goes to the page
const INTRO_TEST_WAIT_MS = 8000;   // the ?intro=play test may wait longer
const INTRO_GO_AT = 3.45;          // seconds: the screen is ivory, go to the link
const INTRO_STEP = 1 / 60;         // sparks move in fixed steps so a frozen frame matches playback
const INTRO_WARMUP = 0.4;          // sparks start this long before frame one, so the wing is already burning

// Measured from the art: the box around each picture's visible pixels [x, y, width,
// height], and a coarse map of where it is solid (#), partly solid (+) or empty (.).
// The map lets the bird burn away from its real outline even when the browser
// won't let a page read a picture's pixels (opening the site as a local file).
const INTRO_SHAPES = {
  body: {
    box: [7, 7, 511, 1467],
    map: [
      "......+.....", "....++#+....", "...+####+...", "...+####+...", "...+####+...", "....####....",
      "....####....", "..+######+..", ".+########+.", ".+########+.", "..########..", "...######...",
      "...######...", "...######+..", "..########..", ".+########+.", ".##########.", ".+########+.",
      ".##########.", "+###########", "+##########+", ".+########+.", ".+########+.", ".+########+.",
      ".++#####+#..", "...+####++..", "...++##+....", "....+##+....", "....+##+....", ".....##.....",
      ".....++.....", ".....+......"
    ]
  },
  left: {
    box: [8, 8, 1486, 1463],
    map: [
      ".......+....................", "......#+....................", "...+.+##....................",
      "..#..###....................", "..#++###....................", "..##+###....................",
      "..#######.#.................", "+.##########................", "+#+##########+..............",
      ".################+..........", ".###################........", "+.##################+.......",
      "##+##################+......", "+#######################+##+", ".+##########################",
      "+.+#########################", "+###########################", ".##########################+",
      "..+########################.", ".##########################.", "..+#######################+.",
      ".....+####################..", "....+####################+..", ".....+++################+...",
      ".......+##++###########+....", "..........+##########++.....", "..........+.+##.#+##+.......",
      "...............++.+........."
    ]
  },
  right: {
    box: [8, 7, 1485, 1473],
    map: [
      "....................+#......", ".....................##.....", ".....................##+.++.",
      ".....................###..#.", ".....................###++#.", "....................+###+##+",
      ".................+.+####+##.", "................+#+########.", "..............+###########++",
      "............+############+##", "........+###################", ".......+###################.",
      "......+###################++", ".....+###################+##", ".##########################+",
      "###########################.", "#########################+..", "###########################+",
      "+#########################+.", "+#######################+...", ".#########################+.",
      ".#######################+...", ".+####################+.....", "..#####################+....",
      "..+#############+###........", "....#######+####+...........", ".....++##+#+.#+++...........",
      ".........+.+................"
    ]
  }
};

// How the three pictures fit together, as fractions of each visible box. The body is
// 1000 "bird units" tall; each wing is about 0.54 of that wide (checked on a still).
const INTRO_RIG = {
  bodyHeight: 1000,
  wingWidth: 540,
  leftShoulder: [0.19, 0.28],
  rightShoulder: [0.81, 0.28],
  leftRoot: [0.93, 0.57],
  rightRoot: [0.07, 0.57],
  wingStrips: 11,          // each wing bends as 11 overlapping strips
  bodyStrips: 9,           // the body as 9 strips, so the tail can trail behind
  tailStart: 0.42,         // the tail starts this far down the body
  macroRidge: [0.4, 0.55], // the middle-feather ridges the first shot looks at (left wing)
  head: [0.5, 0.1],
  tail: [0.5, 0.8]
};

// The flap: [seconds, wing angle in degrees] at each top and bottom of a beat (up is
// positive). Upstrokes are slow and soft, downstrokes quick, with a small settle.
const INTRO_FLAP = [
  [-0.6, 4], [-0.18, -9], [0.2, 9], [0.5, -9], [0.64, -6], [1.2, 7], [1.5, -2], [1.85, 2],
  [2.1, 22], [2.4, -30], [2.72, 12], [2.98, -22], [3.3, 6]
];

let introState = null;        // the cinematic that is playing (or loading), or null
let introArtPromise = null;   // the three decoded pictures, loaded once


/* ==========================================================================
   Small math helpers
   ========================================================================== */

// Keeps a number between 0 and 1.
function introClamp(value) {
  return Math.max(0, Math.min(1, value));
}

// How far (0 to 1) time t is through the stretch from start to end.
function introProgress(t, start, end) {
  return introClamp((t - start) / (end - start));
}

// Blends from a to b by amount (0 to 1).
function introMix(a, b, amount) {
  return a + (b - a) * amount;
}

// Eases slow-fast-slow, strongly.
function introEaseInOut(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

// Eases slow-fast-slow, gently.
function introEaseSine(x) {
  return (1 - Math.cos(Math.PI * x)) / 2;
}

// Starts slow and speeds up.
function introEaseIn(x) {
  return x * x;
}

// Starts fast and slows down.
function introEaseOut(x) {
  return 1 - Math.pow(1 - x, 3);
}

// A soft bump: 1 at center, falling to 0 at center plus or minus width.
function introBump(t, center, width) {
  const d = (t - center) / width;
  return d * d >= 1 ? 0 : Math.pow(1 - d * d, 2);
}

// A repeatable random-number maker, so a frozen test frame always looks the same.
function makeIntroRandom(seed) {
  let state = seed | 0;
  return function nextRandom() {
    state = (state + 0x6D2B79F5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}


/* ==========================================================================
   Moving, turning and stretching (2D matrices, as six numbers in canvas order)
   ========================================================================== */

// Joins two matrices: the result does n first, then m.
function introMatJoin(m, n) {
  return [
    m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]
  ];
}

// Joins any number of matrices, left to right (the last one happens first).
function introMatChain(...matrices) {
  return matrices.reduce((joined, next) => introMatJoin(joined, next));
}

// A matrix that moves by x, y.
function introMove(x, y) {
  return [1, 0, 0, 1, x, y];
}

// A matrix that turns by degrees (clockwise on screen).
function introTurn(degrees) {
  const angle = (degrees * Math.PI) / 180;
  return [Math.cos(angle), Math.sin(angle), -Math.sin(angle), Math.cos(angle), 0, 0];
}

// A matrix that stretches by x across and y down.
function introStretch(x, y) {
  return [x, 0, 0, y, 0, 0];
}

// Finds where the point x, y lands after a matrix.
function introApply(m, x, y) {
  return { x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] };
}


/* ==========================================================================
   The shot: wingbeat, camera and flight, all worked out from the time t
   ========================================================================== */

// The wing angle at time t, eased so each beat slows at its top and bottom.
function introFlapAngle(t) {
  if (t <= INTRO_FLAP[0][0]) return INTRO_FLAP[0][1];
  for (let i = 1; i < INTRO_FLAP.length; i += 1) {
    if (t <= INTRO_FLAP[i][0]) {
      const amount = introEaseSine(introProgress(t, INTRO_FLAP[i - 1][0], INTRO_FLAP[i][0]));
      return introMix(INTRO_FLAP[i - 1][1], INTRO_FLAP[i][1], amount);
    }
  }
  return INTRO_FLAP[INTRO_FLAP.length - 1][1];
}

// How fast the wing angle is changing, in degrees per second (negative going down).
function introFlapSpeed(t) {
  return (introFlapAngle(t + 0.01) - introFlapAngle(t - 0.01)) / 0.02;
}

// How far the wing rolls toward the camera (degrees): most on a fast downstroke.
function introRoll(t) {
  return Math.max(-10, Math.min(30, -introFlapSpeed(t) * 0.3));
}

// Where the gold shine sits on the feathers (0 = shoulder, 1 = tips) and how bright
// it is. It peaks during a downstroke and slides outward as the tips come down.
function introShine(t) {
  for (let i = 1; i < INTRO_FLAP.length; i += 1) {
    if (t <= INTRO_FLAP[i][0]) {
      const before = INTRO_FLAP[i - 1];
      const after = INTRO_FLAP[i];
      const part = introProgress(t, before[0], after[0]);
      const size = Math.min(1, Math.abs(after[1] - before[1]) / 16);
      if (after[1] < before[1]) {
        return { reach: introMix(0.22, 1.02, introEaseSine(part)), strength: 0.22 + 0.78 * size * Math.pow(Math.sin(Math.PI * part), 0.8) };
      }
      return { reach: introMix(1.02, 0.22, part), strength: 0.22 };
    }
  }
  return { reach: 0.5, strength: 0.22 };
}

// The camera at time t: how far it zooms (pixels per bird unit), the bird point it
// looks at, where that point sits on screen, and a slight hand-held roll.
function introCamera(t, layout, rig) {
  const pull = introEaseInOut(introProgress(t, 0.55, 1.72));
  const aim = introEaseInOut(introProgress(t, 0.62, 1.72));
  const settle = introEaseOut(introProgress(t, 0, 0.62));
  const leave = introEaseIn(introProgress(t, 2.15, 3.1));
  const close = layout.macroScale * (1 + 0.05 * settle);
  const scale = Math.exp(introMix(Math.log(close), Math.log(layout.wideScale), pull)) * (1 + 0.04 * leave);
  const ridge = { x: rig.ridge.x + 16 * settle, y: rig.ridge.y - 8 * settle };
  const target = { x: introMix(ridge.x, rig.center.x, aim), y: introMix(ridge.y, rig.center.y, aim) };
  const anchor = {
    x: introMix(layout.width * 0.5, layout.wideAnchor.x, pull) - layout.width * 0.035 * leave,
    y: introMix(layout.height * 0.5, layout.wideAnchor.y, pull)
  };
  const bank = 2.2 * Math.sin(t * 2.1 + 0.3) * (1 - pull);
  return {
    scale, anchor, pull,
    matrix: introMatChain(introMove(anchor.x, anchor.y), introTurn(bank), introStretch(scale, scale), introMove(-target.x, -target.y))
  };
}

// The bird's own movement at time t (in bird units): the bob from each beat, a small
// lift before the dash, the dash to the left, the bank and the growth toward us.
function introBirdMotion(t, layout, rig) {
  const go = introProgress(t, 2.12, 3.05);
  const ready = introEaseSine(introProgress(t, 1.82, 2.1)) * (1 - introEaseSine(introProgress(t, 2.1, 2.36)));
  const across = introEaseIn(go);
  const rise = introEaseSine(go);
  const dx = ((layout.exit.x - layout.wideAnchor.x) * across + layout.width * 0.018 * ready) / layout.wideScale;
  const dy = ((layout.exit.y - layout.wideAnchor.y) * rise - layout.height * 0.012 * ready) / layout.wideScale;
  const bank = -16 * introEaseSine(introProgress(t, 1.95, 2.62));
  const grow = 1 + 0.15 * introEaseIn(go);
  const bob = 0.45 * introFlapAngle(t - 0.06);
  const c = rig.center;
  return {
    matrix: introMatChain(introMove(c.x + dx, c.y + dy), introTurn(bank), introStretch(grow, grow), introMove(-c.x, -c.y + bob))
  };
}

// How one wing moves at time t: how late its tips follow the shoulder, how much further
// they swing, and how squeezed it looks. In the bank the far (left) wing turns away
// and narrows; the near (right) wing's tips lag further behind.
function introWingStyle(name, t) {
  const bank = introEaseSine(introProgress(t, 1.98, 2.6));
  if (name === "left") return { lag: 0.075, gain: 0.32, squeeze: 1 - 0.38 * bank };
  return { lag: 0.075 + 0.07 * bank, gain: 0.32 + 0.15 * bank, squeeze: 1 + 0.05 * bank };
}

// How far the tail bends (degrees; positive trails to the right): a gentle sway
// with each beat, then streaming out behind the dash.
function introTailBend(t) {
  return 2.4 * Math.sin((t - 0.1) * 5.2) * (1 - introProgress(t, 2.0, 2.3)) + 14 * introEaseSine(introProgress(t, 2.1, 2.7));
}

// How much of a picture has burned away at time t (0 = none, 1 = all). Up close
// the left wing's outer tips smolder away and grow back; from 2.5 s the tips and
// tail burn first, then everything.
function introBurnLevel(name, t) {
  const leave = name === "body"
    ? introEaseSine(introProgress(t, 2.52, 3.12))
    : introEaseSine(introProgress(t, 2.48, 3.06));
  const fringe = name === "left"
    ? 0.02 + 0.14 * introEaseSine(introProgress(t, 0.5, 1.05)) * (1 - introEaseSine(introProgress(t, 1.22, 1.6)))
    : 0;
  return Math.max(leave, fringe);
}

// Works out a matrix for every strip of one wing. The shoulder turns the whole wing;
// each strip further out turns a little more and a moment later, so the wing bends,
// and rolls narrower on a fast downstroke.
function introWingStrips(wing, base, t, style) {
  const count = wing.pivots.length;
  const strips = new Array(count);
  let matrix = base;
  let lastAngle = 0;
  let lastWidth = 1;
  for (let k = 0; k < count; k += 1) {
    const along = k / (count - 1);
    const late = t - style.lag * Math.pow(along, 1.2);
    const angle = wing.sign * introFlapAngle(late) * (1 + style.gain * Math.pow(along, 1.5));
    const roll = (introRoll(late) * (0.25 + 0.75 * along) * Math.PI) / 180;
    const width = style.squeeze * Math.cos(roll);
    const pivot = wing.pivots[k];
    matrix = introMatChain(matrix, introMove(pivot.x, pivot.y), introTurn(angle - lastAngle),
      introStretch(width / lastWidth, 1), introMove(-pivot.x, -pivot.y));
    strips[k] = matrix;
    lastAngle = angle;
    lastWidth = width;
  }
  return strips;
}

// Works out a matrix for every strip of the body. The head and chest stay still;
// each tail strip bends a little more, so the tail streams behind.
function introBodyStrips(body, base, bend) {
  const count = body.pivots.length;
  const strips = new Array(count);
  const tailCount = count - body.firstTail;
  let matrix = base;
  for (let k = 0; k < count; k += 1) {
    if (k >= body.firstTail) {
      const pivot = body.pivots[k];
      matrix = introMatChain(matrix, introMove(pivot.x, pivot.y), introTurn(-bend / tailCount), introMove(-pivot.x, -pivot.y));
    }
    strips[k] = matrix;
  }
  return strips;
}

// Works out where everything is at time t: the camera, the bird and every strip.
// flapDelay (optional) shows the wings a moment earlier in their beat, for motion blur.
function introPoseAt(t, scene, flapDelay) {
  const camera = introCamera(t, scene.layout, scene.rig);
  const bird = introBirdMotion(t, scene.layout, scene.rig);
  const view = introMatJoin(camera.matrix, bird.matrix);
  const beat = t - (flapDelay || 0);
  const strips = {};
  scene.parts.forEach((part) => {
    const base = introMatJoin(view, part.rest);
    strips[part.name] = part.kind === "wing"
      ? introWingStrips(part, base, beat, introWingStyle(part.name, t))
      : introBodyStrips(part, base, introTailBend(t));
  });
  return { t, camera, view, strips };
}

// Finds where a point on a picture (in picture pixels) is on screen in a pose.
function introPartPoint(part, pose, x, y) {
  const strips = pose.strips[part.name];
  const along = part.kind === "wing"
    ? (part.sign > 0 ? part.box.x + part.box.w - x : x - part.box.x) / part.box.w
    : (y - part.box.y) / part.box.h;
  const k = Math.max(0, Math.min(strips.length - 1, Math.floor(along * strips.length)));
  return introApply(strips[k], x, y);
}


/* ==========================================================================
   Fitting the three pictures together (the rig) and to this screen (the layout)
   ========================================================================== */

// Places one wing so its root sits on the body's shoulder, and splits it into
// strips from the shoulder out to the tips.
function makeIntroWingRig(name, bodyRest) {
  const box = INTRO_SHAPES[name].box;
  const bodyBox = INTRO_SHAPES.body.box;
  const left = name === "left";
  const root = left ? INTRO_RIG.leftRoot : INTRO_RIG.rightRoot;
  const shoulder = left ? INTRO_RIG.leftShoulder : INTRO_RIG.rightShoulder;
  const rootPoint = { x: box[0] + root[0] * box[2], y: box[1] + root[1] * box[3] };
  const joint = introApply(bodyRest, bodyBox[0] + shoulder[0] * bodyBox[2], bodyBox[1] + shoulder[1] * bodyBox[3]);
  const size = INTRO_RIG.wingWidth / box[2];
  const stripWidth = box[2] / INTRO_RIG.wingStrips;
  const pivots = [];
  const strips = [];
  for (let k = 0; k < INTRO_RIG.wingStrips; k += 1) {
    const near = left ? box[0] + box[2] - k * stripWidth : box[0] + k * stripWidth;
    const far = left ? near - stripWidth : near + stripWidth;
    pivots.push(k === 0 ? rootPoint : { x: near, y: rootPoint.y });
    strips.push({ from: Math.min(near, far), to: Math.max(near, far) });
  }
  return {
    name, kind: "wing", sign: left ? 1 : -1, root: rootPoint, pivots, strips,
    box: { x: box[0], y: box[1], w: box[2], h: box[3] },
    rest: introMatChain(introMove(joint.x, joint.y), introStretch(size, size), introMove(-rootPoint.x, -rootPoint.y))
  };
}

// Places the body (1000 units tall, centered on x = 0) and splits it into strips
// from the head down to the tail.
function makeIntroBodyRig() {
  const box = INTRO_SHAPES.body.box;
  const size = INTRO_RIG.bodyHeight / box[3];
  const rest = introMatChain(introMove((-box[2] * size) / 2, 0), introStretch(size, size), introMove(-box[0], -box[1]));
  const stripHeight = box[3] / INTRO_RIG.bodyStrips;
  const pivots = [];
  const strips = [];
  let firstTail = INTRO_RIG.bodyStrips;
  for (let k = 0; k < INTRO_RIG.bodyStrips; k += 1) {
    const top = box[1] + k * stripHeight;
    pivots.push({ x: box[0] + box[2] / 2, y: top });
    strips.push({ from: top, to: top + stripHeight });
    if (firstTail === INTRO_RIG.bodyStrips && top >= box[1] + INTRO_RIG.tailStart * box[3]) firstTail = k;
  }
  return { name: "body", kind: "body", sign: 0, pivots, strips, firstTail, rest, box: { x: box[0], y: box[1], w: box[2], h: box[3] } };
}

// Builds the whole bird: where each picture sits, plus the bird points the camera uses.
function buildIntroRig() {
  const body = makeIntroBodyRig();
  const left = makeIntroWingRig("left", body.rest);
  const right = makeIntroWingRig("right", body.rest);
  const corners = [];
  [left, right].forEach((wing) => {
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach((corner) => {
      corners.push(introApply(wing.rest, wing.box.x + corner[0] * wing.box.w, wing.box.y + corner[1] * wing.box.h));
    });
  });
  const leftBox = left.box;
  const bodyBox = body.box;
  return {
    parts: [left, right, body],    // drawn in this order: far wing, near wing, then the body over the joins
    center: { x: 0, y: INTRO_RIG.bodyHeight / 2 },
    ridge: introApply(left.rest, leftBox.x + INTRO_RIG.macroRidge[0] * leftBox.w, leftBox.y + INTRO_RIG.macroRidge[1] * leftBox.h),
    head: introApply(body.rest, bodyBox.x + INTRO_RIG.head[0] * bodyBox.w, bodyBox.y + INTRO_RIG.head[1] * bodyBox.h),
    tail: introApply(body.rest, bodyBox.x + INTRO_RIG.tail[0] * bodyBox.w, bodyBox.y + INTRO_RIG.tail[1] * bodyBox.h),
    span: Math.max(...corners.map((point) => Math.abs(point.x))) * 2,
    wingSize: { w: INTRO_RIG.wingWidth, h: (INTRO_RIG.wingWidth * leftBox.h) / leftBox.w }
  };
}

// Works out sizes for this screen: the close-up zoom (the wing well past two edges),
// the wide zoom, where the bird hangs after the pullback, and where it flies to.
function measureIntroLayout(width, height, rig) {
  const phone = Math.min(width, height) < 600;
  const wideScale = Math.min((0.45 * height) / INTRO_RIG.bodyHeight, (0.75 * width) / rig.span);
  const wideX = Math.min(0.73 * width, width - (rig.span * wideScale) / 2 - 0.04 * width);
  const macroScale = Math.max((1.32 * width) / rig.wingSize.w, (1.25 * height) / rig.wingSize.h);
  return {
    width, height, phone, wideScale, macroScale,
    ratio: Math.min(phone ? 1.25 : 1.5, window.devicePixelRatio || 1),
    cap: phone ? 100 : 240,
    wideAnchor: { x: wideX, y: 0.53 * height },
    exit: { x: -0.25 * width, y: 0.36 * height }
  };
}


/* ==========================================================================
   Getting the pictures ready: buffers, shine, glow and the burn map
   ========================================================================== */

// Makes a canvas that is not on the page, for drawing in the background.
function makeIntroCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

// Makes a soft round dot in one color: a sharp bright middle and a gentle glow.
function makeIntroDot(rgb, softness) {
  const canvas = makeIntroCanvas(32, 32);
  const ctx = canvas.getContext("2d");
  const glow = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  glow.addColorStop(0, moltenRgba(rgb, 1));
  glow.addColorStop(softness ? 0.25 : 0.12, moltenRgba(rgb, softness ? 0.7 : 1));
  glow.addColorStop(softness ? 0.55 : 0.3, moltenRgba(rgb, softness ? 0.25 : 0.4));
  glow.addColorStop(1, moltenRgba(rgb, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 32, 32);
  return canvas;
}

// Makes a thin, curved feather sliver that drifts off the burning edge.
function makeIntroSliver(rgb) {
  const canvas = makeIntroCanvas(48, 12);
  const ctx = canvas.getContext("2d");
  const shade = ctx.createLinearGradient(0, 0, 48, 0);
  shade.addColorStop(0, moltenRgba(rgb, 0));
  shade.addColorStop(0.35, moltenRgba(rgb, 0.85));
  shade.addColorStop(1, moltenRgba(rgb, 0.4));
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(1, 7);
  ctx.quadraticCurveTo(22, 0, 47, 4);
  ctx.quadraticCurveTo(24, 9, 1, 7);
  ctx.fill();
  return canvas;
}

// Makes the soft, uneven brush shapes that burn holes in the art, plus the gold
// brush that heats the edge just ahead of the burn, plus every spark's picture.
function makeIntroStamps(random) {
  const colors = getMoltenColors();
  const erase = [];
  for (let n = 0; n < 4; n += 1) {
    const canvas = makeIntroCanvas(64, 64);
    const ctx = canvas.getContext("2d");
    const core = ctx.createRadialGradient(32, 32, 0, 32, 32, 18);
    core.addColorStop(0, "rgba(0,0,0,1)");
    core.addColorStop(0.6, "rgba(0,0,0,0.9)");
    core.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = core;
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = "rgba(0,0,0,0.9)";
    for (let i = 0; i < 70; i += 1) {   // a grainy, ragged rim, so the edge breaks up into specks
      const angle = random() * Math.PI * 2;
      const reach = 10 + Math.pow(random(), 0.7) * 20;
      ctx.beginPath();
      ctx.arc(32 + Math.cos(angle) * reach, 32 + Math.sin(angle) * reach, 0.8 + random() * (3.6 - reach / 12), 0, Math.PI * 2);
      ctx.fill();
    }
    erase.push(canvas);
  }
  const paleGold = [243, 213, 156];
  return {
    erase,
    gold: makeIntroDot(colors.gold, true),
    dots: {
      core: makeIntroDot(colors.core, false),
      paleGold: makeIntroDot(paleGold, false),
      gold: makeIntroDot(colors.gold, false),
      orange: makeIntroDot(colors.edge, false),
      red: makeIntroDot(colors.red, false),
      copper: makeIntroDot(colors.copper, false),
      soft: makeIntroDot(colors.edge, true),
      softGold: makeIntroDot(paleGold, true)
    },
    slivers: { orange: makeIntroSliver(colors.edge), red: makeIntroSliver(colors.red) }
  };
}

// Makes a quarter-size copy of a picture (to keep the shine inside the feathers) and a
// small, blurred orange copy of its outline with a margin around it (stretched up,
// it becomes a soft glow). The blur is made once, by stacking shifted copies.
function makeIntroGlowCopies(image, box) {
  const quarter = makeIntroCanvas(box.w / 4, box.h / 4);
  quarter.getContext("2d").drawImage(image, box.x, box.y, box.w, box.h, 0, 0, quarter.width, quarter.height);
  const margin = 6;   // halo pixels of room for the blur, each 8 picture pixels
  const halo = makeIntroCanvas(box.w / 8 + margin * 2, box.h / 8 + margin * 2);
  const ctx = halo.getContext("2d");
  ctx.globalAlpha = 0.16;
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    const reach = i % 2 ? 2.6 : 1.3;
    ctx.drawImage(quarter, margin + Math.cos(angle) * reach, margin + Math.sin(angle) * reach, box.w / 8, box.h / 8);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = moltenRgba(getMoltenColors().edge, 1);
  ctx.fillRect(0, 0, halo.width, halo.height);
  return { quarter, halo, haloBox: { x: box.x - margin * 8, y: box.y - margin * 8, w: box.w + margin * 16, h: box.h + margin * 16 } };
}

// Spreads overlapping soft spots over the solid parts of a picture's outline map.
// Each spot gets a burn level: lower burns first. Wings burn from the tips toward the
// shoulder; the body burns from the tail up and from its edges in. Cells on the
// outline are kept too, as places the feathers smolder from.
function makeIntroBurnMap(part, random) {
  const map = INTRO_SHAPES[part.name].map;
  const rows = map.length;
  const cols = map[0].length;
  const box = part.box;
  const cellW = box.w / cols;
  const cellH = box.h / rows;
  const rootU = part.kind === "wing" ? (part.root.x - box.x) / box.w : 0.5;
  const rootV = part.kind === "wing" ? (part.root.y - box.y) / box.h : 0;
  const cells = [];
  let farthest = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (map[r][c] === ".") continue;
      const u = (c + 0.5) / cols;
      const v = (r + 0.5) / rows;
      const order = part.kind === "wing"
        ? Math.hypot((u - rootU) * box.w, (v - rootV) * box.h)
        : 0.75 * v + 0.25 * Math.abs(u - 0.5) * 2;
      const edge = [[0, 1], [0, -1], [1, 0], [-1, 0]].some((step) => {
        const row = map[r + step[0]];
        return !row || row[c + step[1]] === undefined || row[c + step[1]] === ".";
      });
      farthest = Math.max(farthest, order);
      cells.push({ r, c, order, solid: map[r][c] === "#", edge });
    }
  }
  const spots = [];
  const edges = [];
  cells.forEach((cell) => {
    const count = cell.solid ? 3 : 2;
    for (let i = 0; i < count; i += 1) {
      spots.push({
        x: box.x + (cell.c + 0.5 + (random() - 0.5) * 1.2) * cellW,
        y: box.y + (cell.r + 0.5 + (random() - 0.5) * 1.2) * cellH,
        radius: (0.42 + random() * 0.45) * Math.max(cellW, cellH),
        level: 1 - cell.order / farthest + (random() - 0.5) * 0.09,
        stamp: Math.floor(random() * 4)
      });
    }
    if (cell.edge) edges.push({ x: box.x + (cell.c + 0.5) * cellW, y: box.y + (cell.r + 0.5) * cellH, level: 1 - cell.order / farthest });
  });
  const lowest = Math.min(...spots.map((spot) => spot.level));
  const highest = Math.max(...spots.map((spot) => spot.level));
  spots.forEach((spot) => { spot.level = ((spot.level - lowest) / (highest - lowest)) * 0.97; });
  edges.forEach((spot) => { spot.level = Math.max(0, (spot.level - lowest) / (highest - lowest)) * 0.97; });
  spots.sort((a, b) => a.level - b.level);
  return { spots, edges, cellW, cellH };
}

// Cuts a picture's glow into overlapping pieces, one per strip. Each piece fades out
// toward its neighbors, so together they add up to one smooth glow with no seams,
// even while the strips bend.
function makeIntroHaloPieces(part) {
  const halo = part.halo;
  const area = part.haloBox;
  const across = part.kind === "wing";
  const scale = across ? halo.width / area.w : halo.height / area.h;
  const length = across ? halo.width : halo.height;
  const origin = across ? area.x : area.y;
  const low = across ? part.box.x : part.box.y;
  const high = across ? part.box.x + part.box.w : part.box.y + part.box.h;
  const step = ((high - low) / part.strips.length) * scale;
  return part.strips.map((range) => {
    const middle = ((range.from + range.to) / 2 - origin) * scale;
    const first = range.from <= low + 0.5;
    const last = range.to >= high - 0.5;
    const start = first ? 0 : Math.max(0, Math.floor(middle - step));
    const end = last ? length : Math.min(length, Math.ceil(middle + step));
    const piece = makeIntroCanvas(across ? end - start : halo.width, across ? halo.height : end - start);
    const ctx = piece.getContext("2d");
    if (across) ctx.drawImage(halo, -start, 0);
    else ctx.drawImage(halo, 0, -start);
    const size = end - start;
    const fade = across ? ctx.createLinearGradient(0, 0, size, 0) : ctx.createLinearGradient(0, 0, 0, size);
    fade.addColorStop(0, first ? "rgba(0,0,0,1)" : "rgba(0,0,0,0)");
    fade.addColorStop(introClamp((middle - start) / size), "rgba(0,0,0,1)");
    fade.addColorStop(1, last ? "rgba(0,0,0,1)" : "rgba(0,0,0,0)");
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, piece.width, piece.height);
    return { canvas: piece, from: origin + start / scale, to: origin + end / scale, place: middle / length };
  });
}

// Gets one picture ready to draw: a buffer it burns away in (detail = how sharp),
// its glow copies and its burn map.
function prepareIntroPart(part, image, detail, random) {
  const box = part.box;
  const copies = makeIntroGlowCopies(image, box);
  part.image = image;
  part.detail = detail;
  part.buffer = makeIntroCanvas(box.w * detail, box.h * detail);
  part.bufferCtx = part.buffer.getContext("2d");
  part.quarter = copies.quarter;
  part.halo = copies.halo;
  part.haloBox = copies.haloBox;
  part.haloPieces = makeIntroHaloPieces(part);
  if (part.kind === "wing") {
    part.shine = makeIntroCanvas(copies.quarter.width, copies.quarter.height);
    part.shineCtx = part.shine.getContext("2d");
  }
  part.burn = makeIntroBurnMap(part, random);
  part.cursor = 0;
  part.owed = 0;
  return part;
}


/* ==========================================================================
   Drawing the bird
   ========================================================================== */

// Lays a ring of pale-gold light across a wing's feathers, centered on the shoulder,
// kept inside the feathers and added as light (so the red feathers show through).
function addIntroShine(part, shine) {
  const ctx = part.shineCtx;
  const width = part.shine.width;
  const height = part.shine.height;
  const k = width / part.box.w;
  const x = (part.root.x - part.box.x) * k;
  const y = (part.root.y - part.box.y) * k;
  const rootU = (part.root.x - part.box.x) / part.box.w;
  const rootV = (part.root.y - part.box.y) / part.box.h;
  const reachMax = Math.hypot(Math.max(rootU, 1 - rootU) * width, Math.max(rootV, 1 - rootV) * height);
  const ring = shine.reach * reachMax;
  const band = 0.17 * reachMax;
  const end = ring + band * 0.6;
  const stop = (distance) => introClamp(distance / end);
  const colors = getMoltenColors();
  const light = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, end));
  light.addColorStop(0, moltenRgba(colors.edge, 0));
  light.addColorStop(stop(ring - band), moltenRgba(colors.edge, 0));
  light.addColorStop(stop(ring - band * 0.45), moltenRgba(colors.edge, 0.3 * shine.strength));
  light.addColorStop(stop(ring), moltenRgba([243, 213, 156], 0.62 * shine.strength));
  light.addColorStop(1, moltenRgba(colors.gold, 0));
  ctx.globalCompositeOperation = "copy";
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(part.quarter, 0, 0);
  part.bufferCtx.globalCompositeOperation = "lighter";
  part.bufferCtx.drawImage(part.shine, 0, 0, part.buffer.width, part.buffer.height);
  part.bufferCtx.globalCompositeOperation = "source-over";
}

// Burns holes in a picture's buffer: first a hot gold edge just ahead of the burn,
// then soft uneven spots erased with destination-out (only on this buffer).
function burnIntroPart(part, level, stamps) {
  const ctx = part.bufferCtx;
  const spots = part.burn.spots;
  const box = part.box;
  const detail = part.detail;
  let first = 0;
  while (first < spots.length && spots[first].level <= level) first += 1;
  ctx.globalCompositeOperation = "source-atop";
  for (let i = first; i < spots.length && spots[i].level < level + 0.05; i += 1) {
    const spot = spots[i];
    const radius = spot.radius * detail * 1.1;
    ctx.globalAlpha = 0.8 * (1 - (spot.level - level) / 0.05);
    ctx.drawImage(stamps.gold, (spot.x - box.x) * detail - radius, (spot.y - box.y) * detail - radius, radius * 2, radius * 2);
  }
  ctx.globalCompositeOperation = "destination-out";
  for (let i = 0; i < first; i += 1) {
    const spot = spots[i];
    const radius = spot.radius * detail;
    ctx.globalAlpha = Math.min(1, (level - spot.level) / 0.02);
    ctx.drawImage(stamps.erase[spot.stamp], (spot.x - box.x) * detail - radius, (spot.y - box.y) * detail - radius, radius * 2, radius * 2);
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
}

// Repaints a picture's buffer for this frame: the art, the moving gold shine,
// then the burn.
function refreshIntroPart(part, t, scene) {
  const ctx = part.bufferCtx;
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, part.buffer.width, part.buffer.height);
  ctx.drawImage(part.image, part.box.x, part.box.y, part.box.w, part.box.h, 0, 0, part.buffer.width, part.buffer.height);
  if (part.shine && scene.flags.shine) addIntroShine(part, introShine(t));
  const level = introBurnLevel(part.name, t);
  if (level > 0.0005 && scene.flags.burn) burnIntroPart(part, level, scene.stamps);
}

// Sets the canvas to draw through matrix m (in screen pixels) at the canvas's sharpness.
function setIntroMatrix(ctx, m, ratio) {
  ctx.setTransform(m[0] * ratio, m[1] * ratio, m[2] * ratio, m[3] * ratio, m[4] * ratio, m[5] * ratio);
}

// Draws a picture strip by strip, each through its own matrix. Outer strips go
// first, so the strips nearer the shoulder (or the head) cover the joins.
function drawIntroStrips(ctx, part, strips, ratio, alpha) {
  const box = part.box;
  const detail = part.detail;
  const pad = part.kind === "wing" ? box.w * 0.012 : box.h * 0.01;
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = alpha;
  for (let k = strips.length - 1; k >= 0; k -= 1) {
    setIntroMatrix(ctx, strips[k], ratio);
    const range = part.strips[k];
    if (part.kind === "wing") {
      const from = Math.max(box.x, range.from - pad);
      const to = Math.min(box.x + box.w, range.to + pad);
      ctx.drawImage(part.buffer, (from - box.x) * detail, 0, (to - from) * detail, part.buffer.height, from, box.y, to - from, box.h);
    } else {
      const from = Math.max(box.y, range.from - pad);
      const to = Math.min(box.y + box.h, range.to + pad);
      ctx.drawImage(part.buffer, 0, (from - box.y) * detail, part.buffer.width, (to - from) * detail, box.x, from, box.w, to - from);
    }
  }
}

// Draws the soft orange glow around a picture, strip by strip, a little larger than
// the art and wobbling, so the edge seems to shimmer with heat.
function drawIntroHalo(ctx, part, strips, ratio, t, alpha) {
  const area = part.haloBox;
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = alpha;
  part.haloPieces.forEach((piece, k) => {
    setIntroMatrix(ctx, strips[k], ratio);
    const wobble = Math.sin(t * 7.3 + piece.place * 9) * 0.006;
    const grow = 0.018 + 0.01 * Math.sin(t * 5.1 + piece.place * 7);
    if (part.kind === "wing") {
      ctx.drawImage(piece.canvas, piece.from, area.y + (wobble - grow) * area.h, piece.to - piece.from, area.h * (1 + grow * 2));
    } else {
      ctx.drawImage(piece.canvas, area.x + (wobble - grow * 2) * area.w, piece.from, area.w * (1 + grow * 4), piece.to - piece.from);
    }
  });
}

// True if any part of a picture could be on screen in this pose (checks its corners).
function introPartOnScreen(part, pose, layout) {
  const strips = pose.strips[part.name];
  const box = part.box;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  [strips[0], strips[strips.length - 1]].forEach((matrix) => {
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach((corner) => {
      const point = introApply(matrix, box.x + corner[0] * box.w, box.y + corner[1] * box.h);
      minX = Math.min(minX, point.x);
      maxX = Math.max(maxX, point.x);
      minY = Math.min(minY, point.y);
      maxY = Math.max(maxY, point.y);
    });
  });
  const marginX = (maxX - minX) * 0.15;
  const marginY = (maxY - minY) * 0.15;
  return maxX + marginX > 0 && minX - marginX < layout.width && maxY + marginY > 0 && minY - marginY < layout.height;
}

// Draws the bird: glows first, then the far wing, the near wing and the body. On a
// fast downstroke a faint copy of the glow trails a moment behind, like motion blur.
function drawIntroBird(scene, pose, t) {
  const ctx = scene.ctx;
  const ratio = scene.layout.ratio;
  const fade = 1 - introProgress(t, 2.95, 3.16);
  if (fade <= 0) return;
  const shown = scene.parts.filter((part) => introPartOnScreen(part, pose, scene.layout));
  shown.forEach((part) => refreshIntroPart(part, t, scene));
  if (scene.flags.glow) {
    const blur = Math.min(0.34, Math.max(0, -introFlapSpeed(t)) / 380);   // downstrokes only
    if (blur > 0.05) {
      const earlier = introPoseAt(t, scene, 0.05);
      shown.forEach((part) => {
        if (part.kind === "wing") drawIntroHalo(ctx, part, earlier.strips[part.name], ratio, t, blur * fade);
      });
    }
    shown.forEach((part) => {
      const left = 1 - introBurnLevel(part.name, t);   // the glow burns away with the art
      drawIntroHalo(ctx, part, pose.strips[part.name], ratio, t, 0.42 * fade * left * left);
    });
  }
  shown.forEach((part) => drawIntroStrips(ctx, part, pose.strips[part.name], ratio, fade));
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}


/* ==========================================================================
   Sparks: a fixed pool moved in fixed steps
   ========================================================================== */

// Makes the spark pool: room for cap sparks, reused as they fade.
function makeIntroEmbers(cap, random) {
  const pool = [];
  for (let i = 0; i < cap; i += 1) pool.push({ alive: false });
  let alive = 0;
  let next = 0;
  return {
    pool,
    // Adds one spark if there is room; kind is glitter, core, streak, sliver, glint or fore.
    add(kind, x, y, vx, vy, size, life) {
      if (alive >= cap) return;
      while (pool[next].alive) next = (next + 1) % cap;
      const spark = pool[next];
      spark.alive = true;
      spark.kind = kind;
      spark.x = x;
      spark.y = y;
      spark.vx = vx;
      spark.vy = vy;
      spark.size = size;
      spark.life = life;
      spark.age = 0;
      spark.seed = random();
      spark.angle = Math.atan2(vy, vx);
      spark.spin = (random() - 0.5) * 5;
      alive += 1;
    },
    // Counts the sparks of one kind (used to keep glints rare).
    countKind(kind) {
      return pool.reduce((total, spark) => total + (spark.alive && spark.kind === kind ? 1 : 0), 0);
    },
    // Moves every spark one step: it slows, drifts up, shimmers sideways and ages.
    step(dt) {
      const drag = Math.pow(0.16, dt);
      pool.forEach((spark) => {
        if (!spark.alive) return;
        spark.age += dt;
        if (spark.age >= spark.life) {
          spark.alive = false;
          alive -= 1;
          return;
        }
        const keep = spark.kind === "fore" || spark.kind === "glint" ? Math.pow(0.6, dt) : drag;
        spark.vx = spark.vx * keep + Math.sin(spark.age * 9 + spark.seed * 6) * 40 * dt;
        spark.vy = spark.vy * keep - 70 * dt;
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        spark.angle += spark.spin * dt;
      });
    }
  };
}

// How big sparks are at this camera distance: bigger up close to the wing.
function introDepth(pose, layout) {
  return Math.max(0.85, Math.min(2.3, Math.sqrt(pose.camera.scale / layout.wideScale) * 0.62));
}

// True if a point is on screen (with a small margin).
function introOnScreen(point, layout) {
  return point.x > -30 && point.x < layout.width + 30 && point.y > -30 && point.y < layout.height + 30;
}

// Sends a small wave of sparks from one burning point: tiny gold points, sometimes
// an orange streak following the feather's motion, a feather sliver or a hot core.
function emitIntroWave(scene, at, velocity, depth, amount) {
  const random = scene.random;
  const embers = scene.embers;
  const spread = () => (random() - 0.5) * 2;
  const glitter = Math.max(1, Math.round(amount));
  for (let i = 0; i < glitter; i += 1) {
    const keep = 0.45 + random() * 0.5;   // some stay with the feather a moment, some fall behind
    embers.add("glitter", at.x + spread() * 4 * depth, at.y + spread() * 4 * depth,
      velocity.x * keep + spread() * 90 * depth, velocity.y * keep + spread() * 90 * depth - 30,
      (1.1 + random() * 1.6) * depth, 0.22 + random() * 0.36);
  }
  if (random() < 0.4 * amount) {
    embers.add("streak", at.x, at.y, velocity.x * 0.55 + spread() * 150 * depth, velocity.y * 0.55 + spread() * 150 * depth - 50,
      (1.2 + random() * 1.3) * depth, 0.3 + random() * 0.32);
  }
  if (random() < 0.12 * amount) {
    embers.add("sliver", at.x, at.y, velocity.x * 0.35 + spread() * 60, velocity.y * 0.35 + spread() * 60 - 20,
      (7 + random() * 8) * depth, 0.45 + random() * 0.3);
  }
  if (random() < 0.1 * amount) {
    embers.add("core", at.x, at.y, velocity.x * 0.3, velocity.y * 0.3, 0.9 * depth, 0.12 + random() * 0.14);
  }
}

// Sends sparks from every spot of a picture that burned away during this step.
function emitFromBurn(scene, part, before, pose, depth) {
  const level = introBurnLevel(part.name, pose.t);
  const spots = part.burn.spots;
  const chance = level > 0.2 ? 0.34 : 0.85;
  while (part.cursor > 0 && spots[part.cursor - 1].level > level) part.cursor -= 1;   // the burn grew back
  while (part.cursor < spots.length && spots[part.cursor].level <= level) {
    const spot = spots[part.cursor];
    part.cursor += 1;
    if (scene.random() > chance) continue;
    const at = introPartPoint(part, pose, spot.x, spot.y);
    if (!introOnScreen(at, scene.layout)) continue;
    const was = introPartPoint(part, before, spot.x, spot.y);
    emitIntroWave(scene, at, { x: (at.x - was.x) / INTRO_STEP, y: (at.y - was.y) / INTRO_STEP }, depth, 1);
  }
}

// How many smoldering sparks a picture gives off per second at time t.
function introSmolderRate(name, t) {
  const close = 1 - introProgress(t, 0.7, 1.4);
  const fading = 1 - introProgress(t, 2.6, 2.9);
  if (name === "left") return (40 + 110 * close) * fading;
  return 22 * introProgress(t, 0.8, 1.3) * fading;
}

// Keeps the feathers smoldering: a steady trickle of sparks from the outline and,
// up close, from the feathers themselves.
function emitSmolder(scene, part, before, pose, depth) {
  const random = scene.random;
  const burn = part.burn;
  const level = introBurnLevel(part.name, pose.t);
  part.owed += introSmolderRate(part.name, pose.t) * INTRO_STEP;
  let tries = 0;
  while (part.owed >= 1 && tries < 12) {
    tries += 1;
    const fromEdge = random() < 0.65;
    const list = fromEdge ? burn.edges : burn.spots;
    const source = list[Math.floor(random() * list.length)];
    if (source.level <= level) continue;
    const x = source.x + (random() - 0.5) * burn.cellW;
    const y = source.y + (random() - 0.5) * burn.cellH;
    const at = introPartPoint(part, pose, x, y);
    if (!introOnScreen(at, scene.layout)) continue;
    part.owed -= 1;
    const was = introPartPoint(part, before, x, y);
    emitIntroWave(scene, at, { x: (at.x - was.x) / INTRO_STEP, y: (at.y - was.y) / INTRO_STEP }, depth, 0.6);
  }
  part.owed = Math.min(part.owed, 3);
}

// Now and then sends a big, soft glint drifting past close to the camera.
function emitGlints(scene, t) {
  const random = scene.random;
  const layout = scene.layout;
  const rate = (t < 1.45 ? 2.2 : 0) + (t > 2.2 && t < 2.95 ? 2.6 : 0);
  scene.sim.glintsOwed += rate * INTRO_STEP;
  while (scene.sim.glintsOwed >= 1) {
    scene.sim.glintsOwed -= 1;
    if (scene.embers.countKind("glint") >= 3) continue;
    scene.embers.add("glint", layout.width * (0.15 + random() * 0.8), layout.height * (0.25 + random() * 0.7),
      -(260 + random() * 360), -(110 + random() * 170), 7 + random() * 9, 0.45 + random() * 0.3);
  }
}

// Sends sparks flying along with the dense streak while it sweeps past.
function emitStreakSparks(scene, t) {
  const head = introStreakReach(t);
  if (head < 0 || head > 1.05) return;
  const random = scene.random;
  scene.sim.streakOwed += 150 * INTRO_STEP;
  while (scene.sim.streakOwed >= 1) {
    scene.sim.streakOwed -= 1;
    const point = introStreakPoint(scene.streak, Math.max(0, Math.min(1, head - random() * 0.1)));
    const speed = 900 + random() * 700;
    scene.embers.add("fore", point.x + (random() - 0.5) * 30, point.y + (random() - 0.5) * 30,
      point.dx * speed + (random() - 0.5) * 160, point.dy * speed + (random() - 0.5) * 160,
      (2.2 + random() * 2.2) * 1.3, 0.2 + random() * 0.2);
  }
}

// Leaves slow embers hanging along the wake after the bird has gone, so they can
// thin out while the screen settles to ivory.
function emitDrift(scene, t) {
  if (t < 2.7 || t > 3.25) return;
  const random = scene.random;
  const rig = scene.rig;
  scene.sim.driftOwed += 150 * INTRO_STEP;
  while (scene.sim.driftOwed >= 1) {
    scene.sim.driftOwed -= 1;
    const then = 2.45 + random() * (Math.min(t, 3.0) - 2.45);
    const view = introMatJoin(introCamera(then, scene.layout, rig).matrix, introBirdMotion(then, scene.layout, rig).matrix);
    const point = introApply(view, rig.tail.x + (random() - 0.5) * 360, rig.tail.y - 160 + (random() - 0.5) * 420);
    if (!introOnScreen(point, scene.layout)) continue;
    scene.embers.add(random() < 0.3 ? "streak" : "glitter", point.x, point.y,
      60 + random() * 140, (random() - 0.5) * 90 - 25, 1.6 + random() * 1.8, 0.5 + random() * 0.25);
  }
}

// Runs the sparks forward to time t in fixed 1/60 s steps (so a frozen test frame
// matches real playback), sending new ones out from wherever the bird is burning.
function advanceIntroSparks(scene, t, catchUp) {
  const sim = scene.sim;
  let steps = 0;
  while (sim.time + INTRO_STEP <= t) {
    if (!catchUp && steps >= 24) {   // the tab fell far behind: skip ahead instead of stalling
      sim.time = t - INTRO_STEP;
      sim.lastPose = introPoseAt(sim.time, scene);
      break;
    }
    steps += 1;
    const now = sim.time + INTRO_STEP;
    const pose = introPoseAt(now, scene);
    if (scene.flags.particles) {
      const depth = introDepth(pose, scene.layout);
      scene.parts.forEach((part) => {
        if (scene.flags.burn) emitFromBurn(scene, part, sim.lastPose, pose, depth);
        emitSmolder(scene, part, sim.lastPose, pose, depth);
      });
      emitGlints(scene, now);
      emitStreakSparks(scene, now);
      emitDrift(scene, now);
    }
    scene.embers.step(INTRO_STEP);
    sim.lastPose = pose;
    sim.time = now;
  }
}


/* ==========================================================================
   The streak, the wake and the sparks on screen
   ========================================================================== */

// Plans the dense ember streak's path: in from the lower right, through the spot where
// the head first appears, and off past the upper left.
function makeIntroStreakPath(scene) {
  const layout = scene.layout;
  const pose = introPoseAt(1.1, scene);
  const head = introApply(pose.view, scene.rig.head.x, scene.rig.head.y);
  const start = { x: layout.width * 1.12, y: layout.height * 0.86 };
  const end = { x: -layout.width * 0.15, y: layout.height * 0.06 };
  const bend = { x: 2 * head.x - (start.x + end.x) / 2, y: 2 * head.y - (start.y + end.y) / 2 };
  const points = [];
  for (let i = 0; i <= 40; i += 1) {
    const s = i / 40;
    const r = 1 - s;
    const dx = 2 * r * (bend.x - start.x) + 2 * s * (end.x - bend.x);
    const dy = 2 * r * (bend.y - start.y) + 2 * s * (end.y - bend.y);
    const length = Math.hypot(dx, dy) || 1;
    points.push({
      x: r * r * start.x + 2 * r * s * bend.x + s * s * end.x,
      y: r * r * start.y + 2 * r * s * bend.y + s * s * end.y,
      dx: dx / length,
      dy: dy / length
    });
  }
  return points;
}

// How far along its path the streak's head is at time t (0 to about 1.3), or -1 when it is not showing.
function introStreakReach(t) {
  if (t < 0.9 || t > 1.36) return -1;
  return introEaseSine(introProgress(t, 0.9, 1.36)) * 1.32;
}

// Finds a point (and direction) a fraction s along the streak's path.
function introStreakPoint(path, s) {
  const index = Math.max(0, Math.min(path.length - 1, Math.round(s * (path.length - 1))));
  return path[index];
}

// Draws the dense streak: a run of soft glowing stamps, brightest and widest at its head.
function drawIntroStreak(scene, t) {
  const head = introStreakReach(t);
  if (head < 0) return;
  const ctx = scene.ctx;
  const dots = scene.stamps.dots;
  const strength = introBump(t, 1.1, 0.28);
  const width = Math.max(scene.layout.width, scene.layout.height) * 0.045;
  const ratio = scene.layout.ratio;
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 40; i += 1) {
    const back = i / 39;
    const s = head - back * 0.4;
    if (s < 0 || s > 1) continue;
    const point = introStreakPoint(scene.streak, s);
    const size = width * (1 - back * 0.75);
    ctx.globalAlpha = strength * Math.pow(1 - back, 1.3) * 0.34;
    const dot = back < 0.2 ? dots.softGold : (back < 0.6 ? dots.soft : dots.red);
    const along = introMatJoin(introMove(point.x, point.y), introTurn((Math.atan2(point.dy, point.dx) * 180) / Math.PI));
    setIntroMatrix(ctx, along, ratio);
    ctx.drawImage(dot, -size * 3, -size, size * 6, size * 2);   // stretched along the path, like a fast smear
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.globalAlpha = 1;
}

// Draws the red-orange wake that stretches back to the right of the leaving bird.
function drawIntroWake(scene, t) {
  const strength = introProgress(t, 2.25, 2.5) * (1 - introProgress(t, 3.0, 3.4));
  if (strength <= 0) return;
  const ctx = scene.ctx;
  const dots = scene.stamps.dots;
  const size = scene.layout.wideScale * INTRO_RIG.bodyHeight * 0.14;
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 40; i += 1) {
    const back = i / 39;
    const then = t - back * 0.45;
    if (then < 2.15) continue;
    const view = introMatJoin(introCamera(then, scene.layout, scene.rig).matrix, introBirdMotion(then, scene.layout, scene.rig).matrix);
    const point = introApply(view, scene.rig.tail.x, scene.rig.tail.y - 120);
    const radius = size * (1 - back * 0.55);
    ctx.globalAlpha = strength * Math.pow(1 - back, 1.5) * 0.16;
    ctx.drawImage(back < 0.25 ? dots.soft : dots.red, point.x - radius, point.y - radius, radius * 2, radius * 2);
  }
  ctx.globalAlpha = 1;
}

// Picks a spark's color as it ages: gold when new, cooling to orange, then vermilion.
// On the ivory field the colors stay darker so they still show.
function introSparkDot(dots, spark, onLight) {
  const age = spark.age / spark.life;
  if (onLight) return age < 0.45 ? dots.orange : (age < 0.75 ? dots.red : dots.copper);
  if (spark.kind === "core") return dots.core;
  if (spark.kind === "glint") return dots.soft;
  return age < 0.22 ? dots.gold : (age < 0.55 ? dots.orange : dots.red);
}

// Draws every spark: tiny sharp points, tapered streaks along their motion, feather
// slivers, and big soft glints that brighten and dim as they pass. With a settle
// circle (onLight) it only draws the sparks already over the ivory, in darker colors.
function drawIntroSparks(scene, blend, strength, onLight) {
  const ctx = scene.ctx;
  const ratio = scene.layout.ratio;
  const dots = scene.stamps.dots;
  const colors = getMoltenColors();
  ctx.globalCompositeOperation = blend;
  scene.embers.pool.forEach((spark) => {
    if (!spark.alive) return;
    if (onLight && Math.hypot(spark.x - onLight.x, spark.y - onLight.y) > onLight.radius - onLight.edge * 0.45) return;
    const age = spark.age / spark.life;
    let alpha = strength * Math.min(1, age * 10) * Math.pow(1 - age, 1.2);
    if (spark.kind === "glint") alpha = strength * Math.pow(Math.sin(Math.PI * age), 2) * 0.7;
    if (alpha <= 0.01) return;
    ctx.globalAlpha = alpha;
    const dot = introSparkDot(dots, spark, onLight);
    if (spark.kind === "streak" || spark.kind === "fore") {
      const speed = Math.hypot(spark.vx, spark.vy) || 1;
      const length = Math.min(spark.kind === "fore" ? 120 : 44, Math.max(5, speed * (spark.kind === "fore" ? 0.07 : 0.045)));
      const ux = spark.vx / speed;
      const uy = spark.vy / speed;
      const half = spark.size * 0.55;
      const rgb = onLight ? colors.red : (age < 0.4 ? colors.edge : colors.red);
      ctx.fillStyle = moltenRgba(rgb, 1);
      ctx.beginPath();
      ctx.moveTo(spark.x + uy * half, spark.y - ux * half);
      ctx.lineTo(spark.x - ux * length, spark.y - uy * length);
      ctx.lineTo(spark.x - uy * half, spark.y + ux * half);
      ctx.closePath();
      ctx.fill();
    }
    if (spark.kind === "sliver") {
      const sliver = age < 0.5 && !onLight ? scene.stamps.slivers.orange : scene.stamps.slivers.red;
      const turn = introTurn((spark.angle * 180) / Math.PI);
      setIntroMatrix(ctx, introMatJoin(introMove(spark.x, spark.y), turn), ratio);
      ctx.drawImage(sliver, -spark.size / 2, -spark.size / 8, spark.size, spark.size / 4);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      return;
    }
    const size = spark.kind === "glint" ? spark.size : spark.size * 2;
    ctx.drawImage(dot, spark.x - size, spark.y - size, size * 2, size * 2);
  });
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}


/* ==========================================================================
   One whole frame
   ========================================================================== */

// Paints the molten field (at low resolution) and the far sparks. The field drifts a
// tenth as much as the camera, and its nearest curve flares on the hard downstrokes.
function drawIntroBackdrop(scene, pose, t) {
  const layout = scene.layout;
  const backdrop = scene.backdrop;
  const shrink = backdrop.canvas.width / layout.width;
  const driftX = -0.1 * (pose.camera.anchor.x - layout.wideAnchor.x);
  const driftY = -0.1 * (pose.camera.anchor.y - layout.wideAnchor.y);
  backdrop.painter.paint(backdrop.ctx, backdrop.canvas.width, backdrop.canvas.height, t + 6, {
    scale: 1 + 0.09 * (1 - pose.camera.pull),
    offsetX: driftX * shrink,
    offsetY: driftY * shrink,
    flare: 0.55 * introBump(t, 0.36, 0.2) + introBump(t, 2.3, 0.24)
  });
  const ctx = scene.ctx;
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.drawImage(backdrop.canvas, 0, 0, layout.width, layout.height);
  drawFarSparks(ctx, backdrop.sparks, layout.width, layout.height, t + 6, { offsetX: driftX * 1.5, offsetY: driftY * 1.5 });
}

// Lays a restrained burgundy halo behind the bird (or the wing, up close).
function drawIntroHaloField(scene, pose) {
  const ctx = scene.ctx;
  const layout = scene.layout;
  const center = introApply(pose.view, scene.rig.center.x, scene.rig.center.y - 120);
  const radius = Math.max(layout.width, layout.height) * 0.3 + scene.rig.span * pose.camera.scale * 0.45;
  const glow = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, radius);
  glow.addColorStop(0, moltenRgba(getMoltenColors().shadow, 0.85));
  glow.addColorStop(1, moltenRgba(getMoltenColors().shadow, 0));
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, layout.width, layout.height);
  ctx.globalCompositeOperation = "source-over";
}

// The settle: a circle of page ivory that floods in from where the bird left the
// screen until it covers everything. Returns its center, radius and soft rim, or
// null before it starts.
function introSettleCircle(layout, t) {
  const grow = introEaseSine(introProgress(t, 2.86, 3.36));
  if (grow <= 0) return null;
  const x = -0.1 * layout.width;
  const y = 0.42 * layout.height;
  const edge = 0.3 * Math.max(layout.width, layout.height);
  const far = Math.hypot(layout.width - x, Math.max(y, layout.height - y)) + edge;
  return { x, y, radius: far * grow, edge };
}

// Paints the ivory circle with a soft edge, then adds a glowing rim of gold and orange
// just ahead of it (added as light), like light flooding in behind the last embers.
function drawIntroSettle(scene, circle) {
  const ctx = scene.ctx;
  const colors = getMoltenColors();
  const radius = Math.max(1, circle.radius);
  const at = (part) => introClamp((radius - circle.edge * part) / radius);
  const ivory = ctx.createRadialGradient(circle.x, circle.y, 0, circle.x, circle.y, radius);
  ivory.addColorStop(0, moltenRgba(colors.page, 1));
  ivory.addColorStop(at(0.42), moltenRgba(colors.page, 1));
  ivory.addColorStop(at(0.24), moltenRgba(colors.page, 0));
  ivory.addColorStop(1, moltenRgba(colors.page, 0));
  const rim = ctx.createRadialGradient(circle.x, circle.y, 0, circle.x, circle.y, radius);
  rim.addColorStop(0, moltenRgba(colors.gold, 0));
  rim.addColorStop(at(0.5), moltenRgba(colors.gold, 0));
  rim.addColorStop(at(0.3), moltenRgba(colors.gold, 0.55));
  rim.addColorStop(at(0.14), moltenRgba(colors.edge, 0.32));
  rim.addColorStop(1, moltenRgba(colors.red, 0));
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = ivory;
  ctx.fillRect(0, 0, scene.layout.width, scene.layout.height);
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, scene.layout.width, scene.layout.height);
  ctx.globalCompositeOperation = "source-over";
}

// Draws the whole frame at time t, back to front: molten field, far sparks, halo,
// wake, the bird, its sparks, the streak, then the settle to page ivory.
function drawIntroFrame(scene, t, catchUp) {
  advanceIntroSparks(scene, t, catchUp);
  const pose = introPoseAt(t, scene);
  const ctx = scene.ctx;
  const layout = scene.layout;
  ctx.setTransform(layout.ratio, 0, 0, layout.ratio, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  drawIntroBackdrop(scene, pose, t);
  drawIntroHaloField(scene, pose);
  drawIntroWake(scene, t);
  drawIntroBird(scene, pose, t);
  drawIntroSparks(scene, "lighter", 1, null);
  drawIntroStreak(scene, t);
  const settle = introSettleCircle(layout, t);
  if (settle) {
    drawIntroSettle(scene, settle);
    drawIntroSparks(scene, "source-over", 0.85 * (1 - introProgress(t, 3.25, 3.45)), settle);
  }
}


/* ==========================================================================
   Building and running the cinematic
   ========================================================================== */

// Makes the cover over the page: the canvas and the Skip intro button.
function buildIntroCover() {
  const root = document.createElement("div");
  root.className = "intro-root";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Opening animation");
  const canvas = document.createElement("canvas");
  canvas.className = "intro-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const skip = document.createElement("button");
  skip.type = "button";
  skip.className = "intro-skip";
  skip.textContent = "Skip intro";
  root.append(canvas, skip);
  return { root, canvas, skip };
}

// Sizes the main canvas and the low-resolution backdrop canvas to the window.
function sizeIntroCanvases(scene) {
  const layout = scene.layout;
  scene.canvas.width = Math.round(layout.width * layout.ratio);
  scene.canvas.height = Math.round(layout.height * layout.ratio);
  scene.backdrop.canvas.width = Math.max(1, Math.round(layout.width * MOLTEN_CURVE_DETAIL));
  scene.backdrop.canvas.height = Math.max(1, Math.round(layout.height * MOLTEN_CURVE_DETAIL));
}

// Sets up everything the cinematic draws with: rig, layout, buffers, sparks and backdrop.
function makeIntroScene(images, canvas, flags) {
  const random = makeIntroRandom(2027);
  const rig = buildIntroRig();
  const backdropCanvas = makeIntroCanvas(2, 2);
  const scene = {
    canvas, flags, random, rig,
    ctx: canvas.getContext("2d"),
    parts: rig.parts,
    layout: measureIntroLayout(window.innerWidth, window.innerHeight, rig),
    stamps: makeIntroStamps(random),
    backdrop: {
      canvas: backdropCanvas,
      ctx: backdropCanvas.getContext("2d"),
      painter: makeMoltenPainter(),
      sparks: makeFarSparks(window.innerWidth < 600 ? 22 : 46, 7)
    },
    sim: { time: -INTRO_WARMUP - INTRO_STEP, lastPose: null, glintsOwed: 0, streakOwed: 0, driftOwed: 0 }
  };
  prepareIntroPart(rig.parts[0], images.left, 1, random);
  prepareIntroPart(rig.parts[1], images.right, 0.7, random);
  prepareIntroPart(rig.parts[2], images.body, 1, random);
  scene.embers = makeIntroEmbers(scene.layout.cap, random);
  scene.sim.lastPose = introPoseAt(scene.sim.time, scene);
  scene.streak = makeIntroStreakPath(scene);
  sizeIntroCanvases(scene);
  return scene;
}

// Makes every part of the page behind the cover unreachable (inert) and stops
// scrolling. Returns a function that undoes exactly that.
function holdIntroPage(cover) {
  const held = [];
  Array.from(document.body.children).forEach((element) => {
    if (element === cover || element.inert) return;
    element.inert = true;
    held.push(element);
  });
  document.documentElement.classList.add("intro-on");
  return function releasePage() {
    held.forEach((element) => { element.inert = false; });
    document.documentElement.classList.remove("intro-on");
  };
}

// Remembers a flag in this tab; returns false if the browser blocks it.
function introRemember(key) {
  try {
    sessionStorage.setItem(key, "1");
    return true;
  } catch (error) {
    return false;
  }
}

// Plays the cinematic with decoded pictures, then goes to href. With freezeAt (seconds)
// it draws that one moment and stays (for testing).
function startIntro(images, href, freezeAt, options) {
  const cover = buildIntroCover();
  const flags = options.flags;
  const scene = makeIntroScene(images, cover.canvas, flags);
  const frozen = !isNaN(freezeAt);
  const speed = options.speed > 0 ? options.speed : 1;
  const frameTimes = [];
  let frame = 0;
  let startedAt = 0;
  let finished = false;
  let resized = false;
  const motionWatch = new MutationObserver(onMotionChange);

  drawIntroFrame(scene, frozen ? Math.min(freezeAt, INTRO_GO_AT) : 0, true);   // frame one is ready before the cover shows
  document.body.append(cover.root);
  const releasePage = holdIntroPage(cover.root);
  cover.skip.focus({ preventScroll: true });

  // The one cleanup path (skip, Escape, finish, hidden tab, motion off, or an error):
  // stops the animation, removes listeners, frees the page, then goes to the link.
  function finish(reason) {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(frame);
    document.removeEventListener("keydown", onKey, true);
    document.removeEventListener("visibilitychange", onHidden);
    document.removeEventListener("focusin", keepFocus);
    window.removeEventListener("resize", onResize);
    motionWatch.disconnect();
    releasePage();
    introState = null;
    if (options.report && frameTimes.length) reportIntroTiming(frameTimes);
    cover.root.classList.add("intro-settled");
    introRemember(INTRO_ARRIVED_KEY);
    window.location.assign(href);
    setTimeout(() => cover.root.remove(), 4000);   // only if the browser stays on this page
    return reason;
  }

  // Escape skips straight to the destination.
  function onKey(event) {
    if (event.key === "Escape") finish("skip");
  }

  // A hidden tab finishes the cinematic, so the learner comes back to a ready page.
  function onHidden() {
    if (document.hidden) finish("hidden");
  }

  // Keeps keyboard focus on the cover (for browsers without inert).
  function keepFocus(event) {
    if (!cover.root.contains(event.target)) cover.skip.focus({ preventScroll: true });
  }

  // Notes a window resize; the next frame re-measures.
  function onResize() {
    resized = true;
  }

  // Finishes at once if the learner turns motion off while it plays.
  function onMotionChange() {
    if (!introMotionAllowed()) finish("motion");
  }

  // Draws one frame of playback, timed by the clock, and finishes at the end.
  function tick(now) {
    if (!startedAt) startedAt = now;
    const t = ((now - startedAt) / 1000) * speed;
    try {
      if (resized) {
        resized = false;
        scene.layout = measureIntroLayout(window.innerWidth, window.innerHeight, scene.rig);
        scene.streak = makeIntroStreakPath(scene);
        sizeIntroCanvases(scene);
      }
      const drawStart = performance.now();
      drawIntroFrame(scene, Math.min(t, INTRO_GO_AT), false);
      frameTimes.push(performance.now() - drawStart);
      if (t >= INTRO_GO_AT) { finish("done"); return; }
      frame = requestAnimationFrame(tick);
    } catch (error) {
      finish("error");
    }
  }

  motionWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
  cover.skip.addEventListener("click", () => finish("skip"));
  document.addEventListener("keydown", onKey, true);
  document.addEventListener("focusin", keepFocus);
  window.addEventListener("resize", onResize);
  if (frozen) return;
  document.addEventListener("visibilitychange", onHidden);
  const reduced = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  if (reduced && reduced.addEventListener) reduced.addEventListener("change", onMotionChange, { once: true });
  frame = requestAnimationFrame(tick);
}

// Writes a one-line timing summary to the console (test mode only), so the team can
// check the frame budget.
function reportIntroTiming(times) {
  const sorted = times.slice().sort((a, b) => a - b);
  const average = times.reduce((total, time) => total + time, 0) / times.length;
  const slowest = sorted[Math.floor(sorted.length * 0.95)] || 0;
  console.info("Flare intro timing: " + times.length + " frames, average draw " + average.toFixed(1) +
    " ms, 95th percentile " + slowest.toFixed(1) + " ms");
}


/* ==========================================================================
   When to play, and the Begin links
   ========================================================================== */

// True when the learner allows motion (device setting and the Animations switch).
function introMotionAllowed() {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  return document.documentElement.dataset.motion !== "off";
}

// True if this browser can draw the cinematic (a 2D canvas and the backdrop painter).
function introCanDraw() {
  const canvas = document.createElement("canvas");
  return Boolean(canvas.getContext && canvas.getContext("2d")) &&
    typeof makeMoltenPainter === "function" && typeof drawFarSparks === "function";
}

// True if the cinematic already played in this tab. Blocked storage counts as
// played, so the Begin link just works.
function introAlreadySeen() {
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
  } catch (error) {
    return true;
  }
}

// True if a Begin press right now should play the cinematic.
function introShouldPlay() {
  return document.body.dataset.page === "home" && introMotionAllowed() && introCanDraw() && !introAlreadySeen();
}

// Loads and decodes the three pictures (once) and returns a promise of them.
function loadIntroArt() {
  if (!introArtPromise) {
    const load = (src) => new Promise((resolve, reject) => {
      const image = new Image();
      image.decoding = "async";
      image.onerror = reject;
      image.src = src;
      if (image.decode) image.decode().then(() => resolve(image), reject);
      else image.onload = () => resolve(image);
    });
    introArtPromise = Promise.all([load(INTRO_ART.body), load(INTRO_ART.left), load(INTRO_ART.right)])
      .then((images) => ({ body: images[0], left: images[1], right: images[2] }));
    introArtPromise.catch(() => {});   // a failure is handled where the art is used
  }
  return introArtPromise;
}

// Waits for the pictures, but gives up after waitMs milliseconds.
function waitForIntroArt(waitMs) {
  const tooSlow = new Promise((resolve, reject) => setTimeout(() => reject(new Error("The intro art was too slow")), waitMs));
  return Promise.race([loadIntroArt(), tooSlow]);
}

// Plays the cinematic and then goes to href, or just goes there if it can't play.
// Returns true if the cinematic is starting.
function playIntroTo(href, freezeAt, waitMs, options) {
  if (!introMotionAllowed() || !introCanDraw()) {
    window.location.assign(href);
    return false;
  }
  introState = { href };
  if (isNaN(freezeAt)) introRemember(INTRO_SEEN_KEY);
  waitForIntroArt(waitMs)
    .then((images) => {
      if (!introState || !introMotionAllowed()) throw new Error("Motion was turned off");
      startIntro(images, href, freezeAt, options);
    })
    .catch((error) => {
      introState = null;
      console.warn("Flare intro skipped: " + (error && error.message));
      window.location.assign(href);   // the cinematic can't play: just follow the link
    });
  return true;
}

// Reads the test options from the address: speed, and which effects to show.
function readIntroOptions(params) {
  const fx = params.get("introFx") || "on";
  return {
    speed: parseFloat(params.get("introSpeed")) || 1,
    report: params.get("intro") === "play",
    flags: { particles: fx === "on", glow: fx === "on", burn: fx === "on", shine: fx !== "off" }
  };
}

// The first Begin press in this tab plays the cinematic; every other press (or a
// ctrl, cmd, shift or middle click) is an ordinary link.
function onBeginClick(event) {
  const link = event.target instanceof Element ? event.target.closest("a[data-begin]") : null;
  if (!link || !link.href) return;
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (link.target && link.target !== "_self") return;
  if (introState) {
    event.preventDefault();   // already starting: ignore a second press
    return;
  }
  if (!introShouldPlay()) return;
  event.preventDefault();
  playIntroTo(link.href, NaN, INTRO_ART_WAIT_MS, readIntroOptions(new URLSearchParams("")));
}

// Starts decoding the pictures shortly after the page loads, so Begin can play at once.
function preloadIntroArt() {
  const start = () => setTimeout(() => { if (introShouldPlay()) loadIntroArt(); }, 300);
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}

// If the browser brings this page back from its back/forward cache, removes a leftover cover.
function onIntroPageShow(event) {
  if (!event.persisted) return;
  document.querySelectorAll(".intro-root").forEach((cover) => cover.remove());
  document.documentElement.classList.remove("intro-on");
  introState = null;
}

// Test hook: index.html?intro=play plays at once (then goes to learn.html);
// &introAt=1.2 freezes at 1.2 s.
function startIntroTest() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("intro") !== "play") return;
  playIntroTo("learn.html", parseFloat(params.get("introAt")), INTRO_TEST_WAIT_MS, readIntroOptions(params));
}

// Wires up the home page: Begin links, early decoding and the test hook.
function setUpIntro() {
  if (!document.body || document.body.dataset.page !== "home") return;
  document.addEventListener("click", onBeginClick);
  window.addEventListener("pageshow", onIntroPageShow);
  preloadIntroArt();
  startIntroTest();
}

window.FlareIntro = {
  // Plays the cinematic, then goes to href (learn.html if none). Returns true if it plays.
  play(href) {
    if (introState) return true;
    return playIntroTo(href || "learn.html", NaN, INTRO_ART_WAIT_MS, readIntroOptions(new URLSearchParams("")));
  },
  // True while the cinematic is loading or playing.
  isPlaying() {
    return Boolean(introState);
  }
};

setUpIntro();
