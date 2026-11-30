// launch-gl.js: the launch page's 3D scene, drawn with plain WebGL (no libraries).
// Owner: Member A. js/launch.js decides which chapter the reader is on and calls
// scene.render() once per frame; this file only draws.
//
// What it draws, back to front:
//   1. a molten background: dark stage, a burgundy glow and slow copper light ribbons
//   2. dust: dim sparks spread along the whole flight path, so moving feels like moving
//   3. the sparks: one cloud of glowing points that is a phoenix in the first and last
//      chapters, and re-forms into one shape per chapter in between
//
// Every spark keeps the same identity in every shape, so when the reader scrolls, each
// spark flies from its spot in one shape to its spot in the next one.

/* ==========================================================================
   1. Small helpers: random numbers, easing and 3D math
   ========================================================================== */

const LAUNCH_TAU = Math.PI * 2;

// Makes a random-number function that gives the same numbers every visit (seeded).
function makeLaunchRandom(seed) {
  let value = seed >>> 0;
  return function nextRandom() {
    value = (value + 0x6D2B79F5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Keeps a number between low and high.
function launchClamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}

// Blends two numbers: amount 0 gives a, 1 gives b.
function launchMix(a, b, amount) {
  return a + (b - a) * amount;
}

// A smooth 0-to-1 curve between two edges (slow start, slow finish).
function launchSmoothstep(edge0, edge1, value) {
  const t = launchClamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// Picks a random point on the surface of a ball of radius 1.
function randomOnBall(random) {
  const up = random() * 2 - 1;
  const turn = random() * LAUNCH_TAU;
  const ring = Math.sqrt(1 - up * up);
  return [ring * Math.cos(turn), up, ring * Math.sin(turn)];
}

// Turns a point around the vertical axis by an angle, the same way the shader does.
function turnAroundY(point, angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [c * point[0] + s * point[2], point[1], -s * point[0] + c * point[2]];
}

// Builds the camera lens matrix: how wide it sees and how near and far.
function makePerspective(fieldOfView, aspect, near, far) {
  const f = 1 / Math.tan(fieldOfView / 2);
  const depth = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * depth, -1,
    0, 0, 2 * far * near * depth, 0
  ]);
}

// Builds the camera position matrix: standing at eye, looking at target, tilted by roll.
function makeLookAt(eye, target, roll) {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  const zLength = Math.hypot(zx, zy, zz) || 1;
  zx /= zLength; zy /= zLength; zz /= zLength;

  // The camera's right-hand direction: world up crossed with the viewing direction.
  let xx = zz;
  let xy = 0;
  let xz = -zx;
  const xLength = Math.hypot(xx, xy, xz) || 1;
  xx /= xLength; xz /= xLength;

  // The camera's up direction.
  let yx = zy * xz - zz * xy;
  let yy = zz * xx - zx * xz;
  let yz = zx * xy - zy * xx;

  // Tilts right and up around the viewing direction to bank the camera.
  const c = Math.cos(roll);
  const s = Math.sin(roll);
  const rx = [xx * c + yx * s, xy * c + yy * s, xz * c + yz * s];
  const ux = [-xx * s + yx * c, -xy * s + yy * c, -xz * s + yz * c];
  [xx, xy, xz] = rx;
  [yx, yy, yz] = ux;

  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1
  ]);
}

// Multiplies a 4x4 matrix by a point [x, y, z, w].
function transformPoint(matrix, point) {
  const out = [0, 0, 0, 0];
  for (let row = 0; row < 4; row += 1) {
    out[row] = matrix[row] * point[0] + matrix[4 + row] * point[1]
      + matrix[8 + row] * point[2] + matrix[12 + row] * point[3];
  }
  return out;
}


/* ==========================================================================
   2. The shapes. Each one fills a list of sparks: x, y, z and a "temperature"
      (0 is white-hot gold, 1 is deep red). The last tenth of every list is a
      loose cloud of drifting embers around the shape.
   ========================================================================== */

const LAUNCH_HALO_SHARE = 0.1;

// A list of sparks that is filled one spark at a time.
function makeSparkList(count) {
  return { data: new Float32Array(count * 4), meta: new Float32Array(count * 4), size: 0, count: count };
}

// Adds one spark (and, for the phoenix, how it moves) if the list has room.
function addSpark(list, x, y, z, temperature, side, flap, tail) {
  if (list.size >= list.count) return;
  const at = list.size * 4;
  list.data[at] = x;
  list.data[at + 1] = y;
  list.data[at + 2] = z;
  list.data[at + 3] = launchClamp(temperature, 0, 1);
  list.meta[at] = side || 0;
  list.meta[at + 1] = flap || 0;
  list.meta[at + 2] = tail || 0;
  list.meta[at + 3] = 0;
  list.size += 1;
}

// Fills the rest of a list with the drifting ember cloud and marks those sparks.
function addHaloCloud(list, random, spread) {
  const start = list.size;
  while (list.size < list.count) {
    const direction = randomOnBall(random);
    const reach = 0.45 + Math.sqrt(random()) * 0.55;
    addSpark(list,
      direction[0] * reach * spread[0],
      direction[1] * reach * spread[1],
      direction[2] * reach * spread[2],
      0.15 + random() * 0.75);
  }
  for (let index = start; index < list.count; index += 1) list.meta[index * 4 + 3] = 1;
}

// A point on the wing's front edge, from the shoulder (0) to the wing tip (1).
function wingEdgePoint(along) {
  const shoulder = [0.3, 0.85, 0];
  const bend = [1.5, 2.6, -0.2];
  const tip = [3.3, 3.05, -0.6];
  const a = (1 - along) * (1 - along);
  const b = 2 * (1 - along) * along;
  const c = along * along;
  return [
    a * shoulder[0] + b * bend[0] + c * tip[0],
    a * shoulder[1] + b * bend[1] + c * tip[1],
    a * shoulder[2] + b * bend[2] + c * tip[2]
  ];
}

// Picks how far across a feather or flame a spark sits, crowding the edges a little
// so each feather has a crisp outline.
function featherOffset(random) {
  if (random() < 0.3) return (random() - 0.5) * 0.18;
  return (random() < 0.5 ? -1 : 1) * Math.pow(random(), 0.3);
}

// The phoenix's body: an egg shape, rounder at the chest and narrower toward the tail.
function addPhoenixBody(list, random, total) {
  for (let i = 0; i < total; i += 1) {
    const d = randomOnBall(random);
    const shell = random() < 0.72 ? 1 - random() * 0.06 : Math.sqrt(random()) * 0.9;
    const taper = 1 - 0.35 * Math.max(0, -d[1]);
    let z = d[2] * 0.4 * shell * taper;
    if (z > 0) z *= 1.25;
    const y = 0.1 + d[1] * 1.0 * shell;
    addSpark(list, d[0] * 0.46 * shell * taper, y, z, 0.06 + 0.26 * (1.1 - y) / 2.2 + random() * 0.06);
  }
}

// The neck, head, beak and two bright eyes.
function addPhoenixHead(list, random, total) {
  for (let i = 0; i < total; i += 1) {
    const pick = random();
    if (pick < 0.3) {                                   // the neck
      const along = random();
      const turn = random() * LAUNCH_TAU;
      const radius = 0.24 - 0.07 * along;
      addSpark(list, Math.cos(turn) * radius, launchMix(1.0, 1.55, along), launchMix(0.05, 0.22, along) + Math.sin(turn) * radius * 0.9, 0.12);
    } else if (pick < 0.75) {                           // the head
      const d = randomOnBall(random);
      addSpark(list, d[0] * 0.27, 1.72 + d[1] * 0.26, 0.27 + d[2] * 0.27, 0.06 + random() * 0.08);
    } else if (pick < 0.9) {                            // the beak
      const along = random();
      const turn = random() * LAUNCH_TAU;
      const radius = 0.1 * (1 - along);
      addSpark(list, Math.cos(turn) * radius, launchMix(1.7, 1.62, along) + Math.sin(turn) * radius, launchMix(0.48, 0.85, along), 0.0);
    } else {                                            // the eyes
      const side = random() < 0.5 ? -1 : 1;
      addSpark(list, side * 0.15 + (random() - 0.5) * 0.05, 1.79 + (random() - 0.5) * 0.05, 0.44 + (random() - 0.5) * 0.04, 0.0);
    }
  }
}

// Five plumes that sweep up and back from the top of the head.
function addPhoenixCrest(list, random, total) {
  for (let i = 0; i < total; i += 1) {
    const plume = Math.floor(random() * 5);
    const spread = (plume - 2) * 0.12;
    const along = random();
    const width = 0.07 * (1 - along * 0.8);
    addSpark(list,
      spread * 0.5 + spread * along * 1.6 + (random() - 0.5) * 2 * width,
      1.95 + along * 1.0 - along * along * 0.35 + (random() - 0.5) * width,
      0.2 - along * 1.15 + 0.25 * along * along,
      0.08 + 0.7 * along, 0, 0, along * 0.35);
  }
}

// Two wings, each a fan of curved feathers hanging from one front edge.
function addPhoenixWings(list, random, total) {
  const featherCount = 17;
  for (let i = 0; i < total; i += 1) {
    const side = i % 2 === 0 ? 1 : -1;
    const kind = random();
    let x;
    let y;
    let z;
    let temperature;

    if (kind < 0.1) {                                   // the bright front edge
      const along = random();
      const edge = wingEdgePoint(along);
      x = edge[0] + (random() - 0.5) * 0.06;
      y = edge[1] + (random() - 0.5) * 0.06;
      z = edge[2] + (random() - 0.5) * 0.06;
      temperature = 0.06 + 0.2 * along;
    } else {                                            // a feather (short coverts or long flight feathers)
      const covert = kind < 0.3;
      const along = Math.min(1, Math.floor(random() * featherCount) / (featherCount - 1) + (random() - 0.5) * 0.02);
      const root = wingEdgePoint(along);
      const length = (1.0 + 1.35 * Math.pow(along, 0.85) - 0.45 * launchSmoothstep(0.88, 1, along)) * (covert ? 0.5 : 1);
      const angle = -1.66 + 2.18 * Math.pow(along, 1.15);
      const t = random();
      const middleAngle = angle - 0.28 * t * t / 3;
      const bendAngle = angle - 0.28 * t * t;
      const width = length * 0.12 * Math.pow(Math.sin(Math.PI * Math.min(t * 1.05, 1)), 0.6) + 0.015;
      const across = featherOffset(random) * width;
      x = root[0] + Math.cos(middleAngle) * length * t - Math.sin(bendAngle) * across;
      y = root[1] + Math.sin(middleAngle) * length * t + Math.cos(bendAngle) * across;
      z = root[2] - 0.25 * t * along - 0.06 * t + (random() - 0.5) * 0.04 + (covert ? 0.12 : 0);
      temperature = 0.1 + 0.3 * t + 0.4 * along * t + (covert ? -0.05 : 0);
    }

    x *= side;
    const fromShoulder = Math.hypot(x - 0.3 * side, y - 0.85, z);
    addSpark(list, x, y, z, temperature, side, launchClamp(fromShoulder / 4.2, 0, 1), 0);
  }
}

// The tail: seven long flame streamers plus thin wisps that break into sparks at the ends.
function addPhoenixTail(list, random, total) {
  for (let i = 0; i < total; i += 1) {
    const streamer = Math.floor(random() * 9);
    const isWisp = streamer >= 7;
    const angle = isWisp ? (random() - 0.5) * 1.4 : launchMix(-0.55, 0.55, streamer / 6);
    const length = isWisp ? 2.4 + random() * 1.4 : 4.2 - 1.3 * Math.abs(angle) / 0.55;
    const t = Math.pow(random(), 0.85);
    const sway = 0.4 * t * Math.sin(t * 4.2 + streamer * 1.9);
    const width = (0.05 + 0.32 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 1.4))
      * (isWisp ? 0.3 : 1) * (1 - 0.35 * Math.abs(angle));
    const across = featherOffset(random) * width;

    let x = Math.sin(angle) * length * t * 0.85 + sway * Math.cos(angle) + Math.cos(angle) * across;
    let y = -0.75 - Math.cos(angle) * length * t + 0.15 * t * t + Math.sin(angle) * across;
    let z = -0.15 - 0.7 * t + 0.35 * t * Math.cos(t * 3.1 + streamer) + (random() - 0.5) * width * 0.5;
    if (t > 0.82) {                                     // the ends break up into loose sparks
      const loose = (t - 0.82) / 0.18;
      x += (random() - 0.5) * loose * 0.7;
      y += (random() - 0.5) * loose * 0.5;
      z += (random() - 0.5) * loose * 0.5;
    }
    addSpark(list, x, y, z, 0.22 + 0.78 * Math.pow(t, 0.9), 0, 0, t);
  }
}

// Builds the whole phoenix: body, head, crest, wings, tail, then the ember cloud.
function buildPhoenixShape(count, random) {
  const list = makeSparkList(count);
  const main = Math.round(count * (1 - LAUNCH_HALO_SHARE));
  addPhoenixBody(list, random, Math.round(main * 0.13));
  addPhoenixHead(list, random, Math.round(main * 0.06));
  addPhoenixCrest(list, random, Math.round(main * 0.035));
  addPhoenixWings(list, random, Math.round(main * 0.475));
  addPhoenixTail(list, random, main - list.size);
  addHaloCloud(list, random, [5.2, 4.8, 3]);
  return list;
}

// Draws a picture on a hidden canvas and returns the spots it covered. The picture's
// red channel stores each spot's temperature and its green channel stores its depth,
// so one drawing describes the whole 3D shape.
function sampleDrawing(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  draw(context);
  const pixels = context.getImageData(0, 0, width, height).data;
  const spots = [];
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const at = (y * width + x) * 4;
      if (pixels[at + 3] > 140) spots.push(x, y, pixels[at] / 255, (pixels[at + 1] - 128) / 128);
    }
  }
  return spots;
}

// Sets a canvas colour that carries a temperature (red) and a depth (green).
function setSpotColour(context, temperature, depth) {
  const red = Math.round(launchClamp(temperature, 0, 1) * 255);
  const green = Math.round(128 + launchClamp(depth, -1, 1) * 127);
  context.fillStyle = "rgb(" + red + "," + green + ",0)";
  context.strokeStyle = context.fillStyle;
}

// Draws a rounded rectangle path on the hidden canvas.
function roundedRectPath(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

// Chapter 1: "The sky is" and the three words a chatbot might pick next, with odds.
function drawNextWordPicture(context) {
  const font = "700 78px 'Avenir Next', 'Helvetica Neue', Arial, sans-serif";
  context.font = font;
  context.textBaseline = "middle";
  context.lineJoin = "round";
  context.lineCap = "round";

  let x = 40;
  const rowY = 350;
  ["The", "sky", "is"].forEach((word) => {
    const width = context.measureText(word).width + 64;
    setSpotColour(context, 0.34, 0);
    context.lineWidth = 7;
    roundedRectPath(context, x, rowY - 62, width, 124, 62);
    context.stroke();
    context.fillText(word, x + 32, rowY + 4);
    x += width + 22;
  });

  const choices = [
    { word: "blue", odds: "72%", y: 130, temperature: 0.02, depth: 0.35, line: 10 },
    { word: "clear", odds: "18%", y: 350, temperature: 0.42, depth: 0, line: 6 },
    { word: "falling", odds: "4%", y: 570, temperature: 0.78, depth: -0.55, line: 4 }
  ];
  const branchStart = x - 4;
  const choiceX = branchStart + 150;
  choices.forEach((choice) => {
    setSpotColour(context, 0.5, choice.depth * 0.5);
    context.lineWidth = choice.line;
    context.beginPath();
    context.moveTo(branchStart, rowY);
    context.bezierCurveTo(branchStart + 80, rowY, choiceX - 90, choice.y, choiceX - 14, choice.y);
    context.stroke();

    context.font = font;
    const width = context.measureText(choice.word).width + 64;
    setSpotColour(context, choice.temperature, choice.depth);
    roundedRectPath(context, choiceX, choice.y - 60, width, 120, 60);
    if (choice.word === "blue") {                       // the likeliest word glows solid, with its letters cut out
      context.fill();
      context.globalCompositeOperation = "destination-out";
      context.fillText(choice.word, choiceX + 32, choice.y + 4);
      context.globalCompositeOperation = "source-over";
    } else {
      context.lineWidth = 6;
      context.stroke();
      context.fillText(choice.word, choiceX + 32, choice.y + 4);
    }
    context.font = "600 56px 'Avenir Next', 'Helvetica Neue', Arial, sans-serif";
    context.fillText(choice.odds, choiceX + width + 26, choice.y + 4);
  });
}

// Turns sampled drawing spots into sparks, centred and scaled to worldWidth.
function addDrawingSparks(list, random, spots, picture, total, worldWidth) {
  const spotCount = spots.length / 4;
  if (spotCount === 0) return;
  const scale = worldWidth / picture.width;
  for (let i = 0; i < total; i += 1) {
    const at = Math.floor(random() * spotCount) * 4;
    const x = (spots[at] + random() * 2 - picture.width / 2) * scale;
    const y = (picture.height / 2 - spots[at + 1] - random() * 2) * scale;
    const z = spots[at + 3] * 1.1 - 0.12 * x * x / 10 + (random() - 0.5) * 0.08;
    addSpark(list, x, y, z, spots[at + 2] + (random() - 0.5) * 0.08);
  }
}

// Builds chapter 1's shape: the next-word picture in glowing sparks.
function buildNextWordShape(count, random) {
  const list = makeSparkList(count);
  const picture = { width: 1400, height: 700 };
  const spots = sampleDrawing(picture.width, picture.height, drawNextWordPicture);
  addDrawingSparks(list, random, spots, picture, Math.round(count * (1 - LAUNCH_HALO_SHARE)), 7.6);
  addHaloCloud(list, random, [5.5, 3.2, 2.2]);
  return { list: list, anchors: [] };
}

// Adds sparks on the surface of a ball, with a few bright rings like lines of latitude.
function addGlowingBall(list, random, total, centre, radius, temperature) {
  for (let i = 0; i < total; i += 1) {
    const pick = random();
    let point;
    if (pick < 0.3) {                                   // a ring of latitude
      const ring = Math.floor(random() * 5);
      const up = -0.66 + ring * 0.33;
      const turn = random() * LAUNCH_TAU;
      const width = Math.sqrt(1 - up * up);
      point = [width * Math.cos(turn), up, width * Math.sin(turn)];
    } else if (pick < 0.88) {                           // the surface
      point = randomOnBall(random);
    } else {                                            // a soft glow inside
      const d = randomOnBall(random);
      const reach = Math.sqrt(random()) * 0.7;
      point = [d[0] * reach, d[1] * reach, d[2] * reach];
    }
    addSpark(list,
      centre[0] + point[0] * radius,
      centre[1] + point[1] * radius,
      centre[2] + point[2] * radius,
      temperature + (random() - 0.5) * 0.12);
  }
}

// Builds chapter 2's shape: four glowing worlds (the four skills) on one orbit around a core.
function buildFourSkillsShape(count, random) {
  const list = makeSparkList(count);
  const main = Math.round(count * (1 - LAUNCH_HALO_SHARE));
  const orbit = 2.7;
  const temperatures = [0.08, 0.3, 0.16, 0.42];
  const anchors = [];
  const centres = [0, 1, 2, 3].map((index) => {
    const angle = index * Math.PI / 2 + Math.PI / 4;
    return [Math.cos(angle) * orbit, 0, Math.sin(angle) * orbit];
  });
  centres.forEach((centre, index) => {
    addGlowingBall(list, random, Math.round(main * 0.155), centre, 0.78, temperatures[index]);
    anchors.push([centre[0], centre[1] + 1.0, centre[2]]);
  });
  addGlowingBall(list, random, Math.round(main * 0.08), [0, 0, 0], 0.34, 0.0);   // the bright core
  const ringTotal = Math.round(main * 0.22);
  for (let i = 0; i < ringTotal; i += 1) {             // the orbit
    const turn = random() * LAUNCH_TAU;
    const wobble = (random() - 0.5) * 0.05;
    addSpark(list, Math.cos(turn) * (orbit + wobble), wobble, Math.sin(turn) * (orbit + wobble), 0.35 + random() * 0.1);
  }
  while (list.size < main) {                            // thin spokes from the core to each world
    const spoke = centres[Math.floor(random() * 4)];
    const along = 0.18 + random() * 0.55;
    addSpark(list, spoke[0] * along, (random() - 0.5) * 0.03, spoke[2] * along, 0.5 + random() * 0.2);
  }
  addHaloCloud(list, random, [5.5, 3.5, 4.5]);
  return { list: list, anchors: anchors };
}

// Draws three icons side by side: a play arrow (Try it), a tick (Quick check), a star (Quiz).
function drawPracticeIcons(context) {
  context.lineJoin = "round";
  context.lineCap = "round";
  setSpotColour(context, 0.04, -0.6);                   // plate 1 (top)
  context.beginPath();
  context.moveTo(92, 66); context.lineTo(196, 128); context.lineTo(92, 190);
  context.closePath();
  context.fill();

  setSpotColour(context, 0.04, 0);                      // plate 2 (middle)
  context.lineWidth = 30;
  context.beginPath();
  context.moveTo(256 + 64, 132); context.lineTo(256 + 112, 182); context.lineTo(256 + 196, 78);
  context.stroke();

  setSpotColour(context, 0.04, 0.6);                    // plate 3 (bottom)
  context.beginPath();
  for (let point = 0; point < 10; point += 1) {
    const angle = -Math.PI / 2 + point * Math.PI / 5;
    const reach = point % 2 === 0 ? 92 : 38;
    const px = 512 + 128 + Math.cos(angle) * reach;
    const py = 136 + Math.sin(angle) * reach;
    if (point === 0) context.moveTo(px, py); else context.lineTo(px, py);
  }
  context.closePath();
  context.fill();
}

// Picks a point on the outline of a rounded rectangle, walking a share of the way round.
function pointOnRoundedOutline(share, halfWidth, halfDepth, radius) {
  const straightX = 2 * (halfWidth - radius);
  const straightZ = 2 * (halfDepth - radius);
  const corner = Math.PI * radius / 2;
  const total = 2 * straightX + 2 * straightZ + 4 * corner;
  let walk = share * total;
  const pieces = [
    ["line", straightX, [-halfWidth + radius, -halfDepth], [1, 0]],
    ["arc", corner, [halfWidth - radius, -halfDepth + radius], -Math.PI / 2],
    ["line", straightZ, [halfWidth, -halfDepth + radius], [0, 1]],
    ["arc", corner, [halfWidth - radius, halfDepth - radius], 0],
    ["line", straightX, [halfWidth - radius, halfDepth], [-1, 0]],
    ["arc", corner, [-halfWidth + radius, halfDepth - radius], Math.PI / 2],
    ["line", straightZ, [-halfWidth, halfDepth - radius], [0, -1]],
    ["arc", corner, [-halfWidth + radius, -halfDepth + radius], Math.PI]
  ];
  for (let i = 0; i < pieces.length; i += 1) {
    const piece = pieces[i];
    if (walk <= piece[1] || i === pieces.length - 1) {
      if (piece[0] === "line") return [piece[2][0] + piece[3][0] * walk, piece[2][1] + piece[3][1] * walk];
      const angle = piece[3] + walk / radius;
      return [piece[2][0] + Math.cos(angle) * radius, piece[2][1] + Math.sin(angle) * radius];
    }
    walk -= piece[1];
  }
  return [0, 0];
}

// Builds chapter 3's shape: three stacked plates (Try it, Quick check, Quiz), each with its icon.
function buildPracticeShape(count, random) {
  const list = makeSparkList(count);
  const main = Math.round(count * (1 - LAUNCH_HALO_SHARE));
  const levels = [1.35, 0, -1.35];
  const halfWidth = 2.3;
  const halfDepth = 1.5;
  const iconSpots = sampleDrawing(768, 256, drawPracticeIcons);
  const iconCount = iconSpots.length / 4;
  const anchors = levels.map((level) => [halfWidth + 0.45, level + 0.05, 0.4]);

  for (let i = 0; i < main; i += 1) {
    const pick = random();
    if (pick < 0.36) {                                  // the glowing rims (a top and bottom edge for thickness)
      const level = levels[Math.floor(random() * 3)];
      const rim = pointOnRoundedOutline(random(), halfWidth, halfDepth, 0.5);
      addSpark(list, rim[0], level + (random() < 0.5 ? 0.07 : -0.07), rim[1], 0.22 + random() * 0.1);
    } else if (pick < 0.7) {                            // a faint dot grid on each plate
      const level = levels[Math.floor(random() * 3)];
      const gx = Math.round((random() * 2 - 1) * (halfWidth - 0.35) / 0.28) * 0.28;
      const gz = Math.round((random() * 2 - 1) * (halfDepth - 0.35) / 0.28) * 0.28;
      addSpark(list, gx + (random() - 0.5) * 0.03, level, gz + (random() - 0.5) * 0.03, 0.62 + random() * 0.12);
    } else if (iconCount === 0) {                       // no icons could be drawn: more rim instead
      const rim = pointOnRoundedOutline(random(), halfWidth, halfDepth, 0.5);
      addSpark(list, rim[0], levels[Math.floor(random() * 3)], rim[1], 0.2);
    } else {                                            // the icon floating just above each plate
      const at = Math.floor(random() * iconCount) * 4;
      const plate = Math.round(iconSpots[at + 3] / 0.6) + 1;          // depth channel stores the plate
      const level = levels[launchClamp(plate, 0, 2)];
      const localX = ((iconSpots[at] % 256) - 128) / 256 * 1.7;
      const localZ = (iconSpots[at + 1] - 128) / 256 * 1.7;
      addSpark(list, localX, level + 0.16, localZ, iconSpots[at + 2]);
    }
  }
  addHaloCloud(list, random, [5.5, 3.8, 3.5]);
  return { list: list, anchors: anchors };
}

// Where each of Ember's five growth stages sits on the rising spiral.
function growthNodeCentre(stage) {
  const angle = stage * 1.35 - 2.7;
  return [Math.cos(angle) * 1.9, -2.6 + stage * 1.3, Math.sin(angle) * 1.9];
}

// Builds chapter 4's shape: a rising spiral with five glowing stops, Spark to Phoenix.
function buildGrowthShape(count, random) {
  const list = makeSparkList(count);
  const main = Math.round(count * (1 - LAUNCH_HALO_SHARE));
  const anchors = [];
  for (let stage = 0; stage < 5; stage += 1) {
    const centre = growthNodeCentre(stage);
    const radius = 0.2 + 0.11 * stage;
    addGlowingBall(list, random, Math.round(main * (0.035 + 0.02 * stage)), centre, radius, 0.7 - stage * 0.17);
    anchors.push([centre[0], centre[1] + radius + 0.32, centre[2]]);
  }
  while (list.size < main) {                            // two spiral strands joining the stops
    const inner = random() < 0.3;
    const y = -3.2 + random() * 6.6;
    const angle = (y + 2.6) / 1.3 * 1.35 - 2.7 + (inner ? Math.PI : 0);
    const radius = inner ? 1.45 : 1.9;
    const width = inner ? 0.03 : 0.07;
    addSpark(list,
      Math.cos(angle) * radius + (random() - 0.5) * width,
      y + (random() - 0.5) * width,
      Math.sin(angle) * radius + (random() - 0.5) * width,
      launchMix(0.85, 0.08, (y + 3.2) / 6.6) + (inner ? 0.12 : 0));
  }
  addHaloCloud(list, random, [4.5, 4.5, 4.5]);
  return { list: list, anchors: anchors };
}


/* ==========================================================================
   3. Shaders: the small programs the graphics card runs for every spark and pixel
   ========================================================================== */

const LAUNCH_SPARK_VERTEX = [
  "precision highp float;",
  "attribute vec4 aPhoenix; attribute vec4 aShape1; attribute vec4 aShape2;",
  "attribute vec4 aShape3; attribute vec4 aShape4; attribute vec4 aSeed; attribute vec4 aMeta;",
  "uniform mat4 uProjection; uniform mat4 uView; uniform vec2 uShift;",
  "uniform float uTime; uniform float uMorph; uniform float uAssemble; uniform float uExit;",
  "uniform float uPointScale; uniform float uMaxPoint;",
  "uniform vec3 uStation[6]; uniform vec2 uTurn[6];",
  "uniform vec3 uEye; uniform vec3 uHighlight; uniform float uHighlightAmount;",
  "varying float vTemperature; varying float vAlpha;",

  // Turns a point around the vertical axis.
  "vec3 turnY(vec3 p, float a) { float c = cos(a); float s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }",

  // The phoenix with its wings beating, its body bobbing and its tail flickering.
  "vec4 livePhoenix() {",
  "  vec3 p = aPhoenix.xyz; float side = aMeta.x; float flap = aMeta.y; float tail = aMeta.z;",
  "  float beat = sin(uTime * 2.1);",
  "  if (abs(side) > 0.5) {",
  "    vec3 shoulder = vec3(0.3 * side, 0.85, 0.0); vec3 d = p - shoulder;",
  "    float a = side * (0.42 * beat + 0.06 * sin(uTime * 4.2 + 1.0)) * (0.25 + 0.75 * flap);",
  "    float c = cos(a); float s = sin(a);",
  "    d = vec3(c * d.x - s * d.y, s * d.x + c * d.y, d.z - 0.35 * flap * flap * cos(uTime * 2.1));",
  "    p = shoulder + d;",
  "  }",
  "  p.y -= 0.12 * beat;",
  "  float k = tail * tail;",
  "  p.x += sin(uTime * 2.6 + tail * 7.0 + aSeed.y * 6.28) * 0.22 * k;",
  "  p.z += cos(uTime * 2.0 + tail * 5.0 + aSeed.z * 6.28) * 0.18 * k;",
  "  p.y += sin(uTime * 3.3 + tail * 9.0) * 0.08 * k;",
  "  return vec4(p, aPhoenix.w);",
  "}",

  // The shape for a chapter, in the shape's own space.
  "vec4 shapeFor(float k, vec4 phoenix) {",
  "  if (k < 0.5) return phoenix; if (k < 1.5) return aShape1; if (k < 2.5) return aShape2;",
  "  if (k < 3.5) return aShape3; if (k < 4.5) return aShape4; return phoenix;",
  "}",
  "vec3 stationFor(float k) {",
  "  if (k < 0.5) return uStation[0]; if (k < 1.5) return uStation[1]; if (k < 2.5) return uStation[2];",
  "  if (k < 3.5) return uStation[3]; if (k < 4.5) return uStation[4]; return uStation[5];",
  "}",
  "vec2 turnFor(float k) {",
  "  if (k < 0.5) return uTurn[0]; if (k < 1.5) return uTurn[1]; if (k < 2.5) return uTurn[2];",
  "  if (k < 3.5) return uTurn[3]; if (k < 4.5) return uTurn[4]; return uTurn[5];",
  "}",

  // Embers in the loose cloud drift upward and start again at the bottom.
  "vec3 drift(vec3 p) {",
  "  if (aMeta.w < 0.5) return p;",
  "  p.y = mod(p.y + 4.5 + uTime * (0.3 + aSeed.y * 0.45), 9.0) - 4.5;",
  "  p.x += sin(uTime * 0.7 + aSeed.z * 20.0) * 0.3;",
  "  return p;",
  "}",

  // Places a shape's spark in the world: turned, sized and moved to its chapter's spot.
  "vec3 placeInWorld(float k, vec4 local) {",
  "  vec2 turn = turnFor(k); vec3 p = local.xyz;",
  "  if (k > 2.5 && k < 3.5) p.y *= 1.0 + 0.16 * sin(uTime * 0.9);",   // the plates breathe apart
  "  return stationFor(k) + turnY(drift(p) * turn.y, turn.x);",
  "}",

  "void main() {",
  "  vec4 phoenix = livePhoenix();",
  "  float c = clamp(uMorph, 0.0, 5.0); float from = min(floor(c), 4.0); float f = c - from;",
  "  float t = clamp((f - aSeed.x * 0.4) / 0.6, 0.0, 1.0); t = t * t * (3.0 - 2.0 * t);",
  "  vec4 a = shapeFor(from, phoenix); vec4 b = shapeFor(from + 1.0, phoenix);",
  "  float arc = sin(3.14159 * t);",
  "  vec3 swirl = vec3(sin(aSeed.y * 31.0 + uTime * 0.6), cos(aSeed.z * 17.0 + uTime * 0.5) * 0.7 + 0.4, sin(aSeed.w * 23.0)) * arc * (1.2 + aSeed.y * 2.4);",
  "  vec3 world = mix(placeInWorld(from, a), placeInWorld(from + 1.0, b), t) + swirl;",
  "  float heat = mix(a.w, b.w, t) - arc * 0.25;",
  "  float glow = 1.0;",

  // Ember's growth stops: the chosen stage glows brighter.
  "  float onGrowth = from > 3.5 ? 1.0 - t : (from > 2.5 ? t : 0.0);",
  "  float lit = onGrowth * uHighlightAmount * (1.0 - smoothstep(0.25, 0.75, distance(aShape4.xyz, uHighlight)));",
  "  glow += lit * 1.6; heat -= lit * 0.35;",

  // The opening: sparks rise from below and gather into the phoenix.
  "  if (uAssemble < 1.0) {",
  "    vec3 start = uStation[0] + vec3((aSeed.y - 0.5) * 18.0, -8.0 - aSeed.z * 8.0, (aSeed.w - 0.5) * 10.0);",
  "    float g = clamp((uAssemble - aSeed.x * 0.55) / 0.45, 0.0, 1.0); g = 1.0 - pow(1.0 - g, 3.0);",
  "    vec3 rising = start + vec3(sin(uTime * 1.3 + aSeed.y * 40.0) * 0.6, uAssemble * 6.0, 0.0);",
  "    world = mix(rising, world, g);",
  "    heat = mix(0.25 + aSeed.z * 0.5, heat, g);",
  "    glow *= mix(0.25 + 0.75 * smoothstep(0.0, 0.2, uAssemble), 1.0, g);",
  "  }",

  // Leaving: every spark rushes past the camera.
  "  if (uExit > 0.0) {",
  "    float e = uExit * uExit;",
  "    world += (uEye - world) * e * (0.55 + aSeed.x * 0.5);",
  "    glow *= 1.0 + e * 1.5;",
  "  }",

  "  vec4 view = uView * vec4(world, 1.0);",
  "  vec4 clip = uProjection * view; clip.xy += uShift * clip.w; gl_Position = clip;",
  "  float depth = max(-view.z, 0.1);",
  "  gl_PointSize = clamp(uPointScale * (0.55 + aSeed.w * 0.9) * (1.0 + lit * 0.6) / depth, 1.0, uMaxPoint);",
  "  vTemperature = clamp(heat, 0.0, 1.0);",
  "  vAlpha = glow * (0.72 + 0.28 * sin(uTime * (2.0 + aSeed.y * 3.0) + aSeed.z * 50.0));",
  "}"
].join("\n");

const LAUNCH_SPARK_FRAGMENT = [
  "precision mediump float;",
  "uniform float uIntensity;",
  "varying float vTemperature; varying float vAlpha;",
  // White-hot gold, then gold, orange and deep red as a spark cools.
  "vec3 fireColour(float t) {",
  "  vec3 core = vec3(1.0, 0.949, 0.812); vec3 gold = vec3(0.925, 0.69, 0.243);",
  "  vec3 orange = vec3(0.89, 0.38, 0.165); vec3 red = vec3(0.788, 0.188, 0.149);",
  "  if (t < 0.33) return mix(core, gold, t / 0.33);",
  "  if (t < 0.66) return mix(gold, orange, (t - 0.33) / 0.33);",
  "  return mix(orange, red, (t - 0.66) / 0.34);",
  "}",
  "void main() {",
  "  float r = length(gl_PointCoord - 0.5) * 2.0;",
  "  if (r > 1.0) discard;",
  "  float soft = exp(-r * r * 5.0); float centre = exp(-r * r * 18.0);",
  "  vec3 colour = fireColour(vTemperature) * soft + vec3(1.0, 0.95, 0.86) * centre * (1.0 - vTemperature) * 0.55;",
  "  gl_FragColor = vec4(colour * vAlpha * uIntensity, 1.0);",
  "}"
].join("\n");

const LAUNCH_DUST_VERTEX = [
  "precision highp float;",
  "attribute vec4 aDust;",
  "uniform mat4 uProjection; uniform mat4 uView; uniform vec2 uShift; uniform float uTime; uniform float uPointScale;",
  "varying float vAlpha;",
  "void main() {",
  "  vec3 p = aDust.xyz;",
  "  p.y = mod(p.y + uTime * (0.12 + aDust.w * 0.22) + 10.0, 20.0) - 10.0;",
  "  p.x += sin(uTime * 0.3 + aDust.w * 30.0) * 0.4;",
  "  vec4 view = uView * vec4(p, 1.0); vec4 clip = uProjection * view; clip.xy += uShift * clip.w; gl_Position = clip;",
  "  float depth = max(-view.z, 0.1);",
  "  gl_PointSize = clamp(uPointScale * (0.5 + aDust.w) / depth, 1.0, 9.0);",
  "  vAlpha = (0.2 + 0.5 * aDust.w) * smoothstep(70.0, 22.0, depth) * smoothstep(0.6, 3.0, depth);",
  "}"
].join("\n");

const LAUNCH_DUST_FRAGMENT = [
  "precision mediump float;",
  "varying float vAlpha;",
  "void main() {",
  "  float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard;",
  "  gl_FragColor = vec4(vec3(0.93, 0.56, 0.24) * exp(-r * r * 4.0) * vAlpha, 1.0);",
  "}"
].join("\n");

const LAUNCH_BACKDROP_VERTEX = [
  "attribute vec2 aCorner;",
  "void main() { gl_Position = vec4(aCorner, 0.0, 1.0); }"
].join("\n");

const LAUNCH_BACKDROP_FRAGMENT = [
  "precision mediump float;",
  "uniform vec2 uResolution; uniform float uTime; uniform vec2 uDrift; uniform vec2 uGlowAt; uniform float uBrightness;",
  "float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
  "vec2 turn(vec2 p, float a) { float c = cos(a); float s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }",
  // How close a pixel is to one flowing ribbon: a thin bright thread inside a wide soft glow.
  "vec2 ribbon(vec2 p, float angle, float offset, float size, float speed, float phase) {",
  "  vec2 q = turn(p, angle);",
  "  float y = offset + size * sin(q.x * 2.1 + uTime * speed + phase) + size * 0.45 * sin(q.x * 4.7 - uTime * speed * 0.8 + phase * 1.7);",
  "  float d = abs(q.y - y);",
  "  return vec2(exp(-d * d / 0.00004), exp(-d * d / 0.006));",
  "}",
  "void main() {",
  "  vec2 uv = gl_FragCoord.xy / uResolution;",
  "  vec2 p = vec2((uv.x - 0.5) * uResolution.x / uResolution.y, uv.y - 0.5);",
  "  vec3 stage = vec3(0.078, 0.047, 0.039); vec3 burgundy = vec3(0.224, 0.082, 0.067);",
  "  vec2 g = p - uGlowAt; float pool = exp(-dot(g, g) * 2.4);",
  "  vec3 colour = mix(stage, burgundy, pool * 0.9);",
  "  vec3 copper = vec3(0.89, 0.42, 0.17); vec3 gold = vec3(0.93, 0.69, 0.24);",
  "  vec2 p1 = p + vec2(uDrift.x, 0.0);",
  "  for (int i = 0; i < 4; i++) {",              // a silky bundle of threads in the main ribbon
  "    float fi = float(i);",
  "    vec2 r = ribbon(p1, -0.42, -0.06 + fi * 0.013, 0.13, 0.16, uDrift.y + fi * 0.35);",
  "    colour += mix(copper, gold, uv.x) * (r.x * (0.24 - fi * 0.045) + r.y * 0.032);",
  "  }",
  "  vec2 r2 = ribbon(p1, 0.55, 0.12, 0.16, -0.11, 1.3 + uDrift.y * 0.7);",
  "  colour += copper * (r2.x * 0.12 + r2.y * 0.04);",
  "  vec2 r3 = ribbon(p1 * vec2(0.6, 1.0), 0.05, -0.36, 0.04, 0.08, 2.0 + uDrift.y);",
  "  colour += copper * r3.y * 0.09;",
  "  float edge = dot(p * vec2(0.62, 1.0), p * vec2(0.62, 1.0));",
  "  colour *= 1.0 - 0.6 * edge;",
  "  colour += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * 0.012;",
  "  gl_FragColor = vec4(colour * uBrightness, 1.0);",
  "}"
].join("\n");


/* ==========================================================================
   4. Setting up WebGL
   ========================================================================== */

// Tells whether this browser can draw WebGL at all.
function launchWebGLSupported() {
  try {
    const test = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (test.getContext("webgl") || test.getContext("experimental-webgl")));
  } catch (error) {
    return false;
  }
}

// Compiles one shader; throws an error that names the problem if it fails.
function compileLaunchShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error("Shader failed: " + gl.getShaderInfoLog(shader));
  }
  return shader;
}

// Joins a vertex and fragment shader into a program and looks up its uniforms.
function makeLaunchProgram(gl, vertexSource, fragmentSource, uniformNames) {
  const program = gl.createProgram();
  gl.attachShader(program, compileLaunchShader(gl, gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, compileLaunchShader(gl, gl.FRAGMENT_SHADER, fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Program failed: " + gl.getProgramInfoLog(program));
  const uniforms = {};
  uniformNames.forEach((name) => { uniforms[name] = gl.getUniformLocation(program, name); });
  return { program: program, uniforms: uniforms };
}

// Uploads one list of numbers to the graphics card and links it to a named attribute.
function makeLaunchBuffer(gl, program, name, values, size) {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
  return { buffer: buffer, location: gl.getAttribLocation(program, name), size: size };
}

// Turns on a set of attribute buffers before drawing.
function useLaunchBuffers(gl, buffers) {
  buffers.forEach((item) => {
    if (item.location < 0) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, item.buffer);
    gl.enableVertexAttribArray(item.location);
    gl.vertexAttribPointer(item.location, item.size, gl.FLOAT, false, 0, 0);
  });
}

// Turns a set of attribute buffers off again, so the next program starts clean.
function stopLaunchBuffers(gl, buffers) {
  buffers.forEach((item) => { if (item.location >= 0) gl.disableVertexAttribArray(item.location); });
}

// Makes four random numbers per spark: when it moves, how it sways, its size.
function makeSeeds(count, random) {
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < seeds.length; i += 1) seeds[i] = random();
  return seeds;
}

// Scatters dim dust along the whole flight path.
function makeDust(count, random) {
  const dust = new Float32Array(count * 4);
  for (let i = 0; i < count; i += 1) {
    dust[i * 4] = -16 + random() * 46;
    dust[i * 4 + 1] = -10 + random() * 20;
    dust[i * 4 + 2] = 16 - random() * 128;
    dust[i * 4 + 3] = random();
  }
  return dust;
}


/* ==========================================================================
   5. The scene: built once, then drawn every frame by js/launch.js
   ========================================================================== */

// Builds the scene on a canvas. chapters (from launch.js) say where each shape sits
// and how the camera looks at it. Returns the controls launch.js uses each frame.
function createLaunchScene(canvas, chapters, sparkCount) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, premultipliedAlpha: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("WebGL is not available.");

  const random = makeLaunchRandom(20261130);
  const shapes = [
    { list: buildPhoenixShape(sparkCount, random), anchors: [] },
    buildNextWordShape(sparkCount, random),
    buildFourSkillsShape(sparkCount, random),
    buildPracticeShape(sparkCount, random),
    buildGrowthShape(sparkCount, random)
  ];

  const sparkProgram = makeLaunchProgram(gl, LAUNCH_SPARK_VERTEX, LAUNCH_SPARK_FRAGMENT, [
    "uProjection", "uView", "uShift", "uTime", "uMorph", "uAssemble", "uExit", "uPointScale", "uMaxPoint",
    "uStation", "uTurn", "uEye", "uHighlight", "uHighlightAmount", "uIntensity"
  ]);
  const dustProgram = makeLaunchProgram(gl, LAUNCH_DUST_VERTEX, LAUNCH_DUST_FRAGMENT, ["uProjection", "uView", "uShift", "uTime", "uPointScale"]);
  const backdropProgram = makeLaunchProgram(gl, LAUNCH_BACKDROP_VERTEX, LAUNCH_BACKDROP_FRAGMENT, ["uResolution", "uTime", "uDrift", "uGlowAt", "uBrightness"]);

  const sparkBuffers = [
    makeLaunchBuffer(gl, sparkProgram.program, "aPhoenix", shapes[0].list.data, 4),
    makeLaunchBuffer(gl, sparkProgram.program, "aShape1", shapes[1].list.data, 4),
    makeLaunchBuffer(gl, sparkProgram.program, "aShape2", shapes[2].list.data, 4),
    makeLaunchBuffer(gl, sparkProgram.program, "aShape3", shapes[3].list.data, 4),
    makeLaunchBuffer(gl, sparkProgram.program, "aShape4", shapes[4].list.data, 4),
    makeLaunchBuffer(gl, sparkProgram.program, "aSeed", makeSeeds(sparkCount, random), 4),
    makeLaunchBuffer(gl, sparkProgram.program, "aMeta", shapes[0].list.meta, 4)
  ];
  // Only the phoenix list knows about wings and tail; the ember-cloud flag is the same in every shape.
  const dustCount = Math.round(sparkCount / 10);
  const dustBuffers = [makeLaunchBuffer(gl, dustProgram.program, "aDust", makeDust(dustCount, random), 4)];
  const backdropBuffers = [makeLaunchBuffer(gl, backdropProgram.program, "aCorner", new Float32Array([-1, -1, 3, -1, -1, 3]), 2)];

  const pointRange = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE);
  const state = {
    width: 1, height: 1, ratio: 1,
    projection: null, view: null, shift: [0, 0], eye: [0, 0, 10], turns: [], time: 0
  };

  // Matches the drawing size to the canvas's size on screen (sharper on high-density screens, capped at 2x).
  function resize() {
    const cssWidth = canvas.clientWidth || window.innerWidth;
    const cssHeight = canvas.clientHeight || window.innerHeight;
    let ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (cssWidth * cssHeight * ratio * ratio > 4200000) ratio = Math.max(1, Math.sqrt(4200000 / (cssWidth * cssHeight)));
    state.ratio = ratio;
    state.width = Math.max(1, Math.round(cssWidth * ratio));
    state.height = Math.max(1, Math.round(cssHeight * ratio));
    if (canvas.width !== state.width) canvas.width = state.width;
    if (canvas.height !== state.height) canvas.height = state.height;
    gl.viewport(0, 0, state.width, state.height);
  }

  // Works out where the camera is for a point in the story (morph, 0 to 5) and the pointer.
  function placeCamera(morph, pointerX, pointerY) {
    const aspect = state.width / state.height;
    const last = chapters.length - 1;
    const c = launchClamp(morph, 0, last);
    const from = Math.min(Math.floor(c), last - 1);
    const f = c - from;
    const a = chapters[from];
    const b = chapters[from + 1];
    const narrow = aspect < 0.9;
    const flight = Math.sin(Math.PI * f);

    const target = [0, 1, 2].map((axis) => launchMix(a.station[axis] + (a.look ? a.look[axis] : 0), b.station[axis] + (b.look ? b.look[axis] : 0), f));
    const yaw = launchMix(a.yaw, b.yaw, f) + pointerX * 0.3;
    const pitch = launchMix(a.pitch, b.pitch, f) + pointerY * 0.12;
    const distanceScale = narrow ? 1.6 * launchMix(a.narrowZoom || 1, b.narrowZoom || 1, f) : (aspect < 1.35 ? 1.18 : 1);
    const distance = (launchMix(a.distance, b.distance, f) + 3.5 * flight) * distanceScale;
    const fieldOfView = (42 + 10 * flight) * Math.PI / 180;
    const travel = b.station[0] - a.station[0];
    const roll = 0.12 * flight * (travel >= 0 ? -1 : 1);
    const shiftA = narrow ? a.narrowShift : a.shift;
    const shiftB = narrow ? b.narrowShift : b.shift;

    state.eye = [
      target[0] + Math.sin(yaw) * Math.cos(pitch) * distance,
      target[1] + Math.sin(pitch) * distance,
      target[2] + Math.cos(yaw) * Math.cos(pitch) * distance
    ];
    state.shift = [launchMix(shiftA[0], shiftB[0], f), launchMix(shiftA[1], shiftB[1], f)];
    state.projection = makePerspective(fieldOfView, aspect, 0.1, 220);
    state.view = makeLookAt(state.eye, target, roll);
  }

  // Works out each chapter's turn and size right now (some shapes slowly spin or sway).
  function turnShapes(time) {
    state.turns = chapters.map((chapter, index) => [
      chapter.yaw * (chapter.faceCamera === false ? 0 : 1) + (chapter.turnOffset || 0)
        + (chapter.sway || 0) * Math.sin(time * 0.3 + index) + (chapter.spin || 0) * time,
      chapter.scale || 1
    ]);
  }

  // Draws one frame. frame = { time, morph, pointerX, pointerY, assemble, exit, highlight, highlightAmount }.
  function render(frame) {
    state.time = frame.time;
    placeCamera(frame.morph, frame.pointerX, frame.pointerY);
    turnShapes(frame.time);

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);

    // 1. The molten background.
    gl.useProgram(backdropProgram.program);
    useLaunchBuffers(gl, backdropBuffers);
    gl.uniform2f(backdropProgram.uniforms.uResolution, state.width, state.height);
    gl.uniform1f(backdropProgram.uniforms.uTime, frame.time);
    gl.uniform2f(backdropProgram.uniforms.uDrift, state.eye[0] * 0.012, -state.eye[2] * 0.02);
    gl.uniform2f(backdropProgram.uniforms.uGlowAt, state.shift[0] * 0.8, state.shift[1] * 0.5 - 0.05);
    gl.uniform1f(backdropProgram.uniforms.uBrightness, 1 - 0.4 * (frame.exit || 0));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    stopLaunchBuffers(gl, backdropBuffers);

    // 2 and 3: dust, then sparks, added on top of each other so overlapping light glows.
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const pointScale = 3.1 * state.ratio * (state.height / state.ratio / 900) * 12;
    const maxPoint = Math.min(pointRange[1], 40 * state.ratio);

    gl.useProgram(dustProgram.program);
    useLaunchBuffers(gl, dustBuffers);
    gl.uniformMatrix4fv(dustProgram.uniforms.uProjection, false, state.projection);
    gl.uniformMatrix4fv(dustProgram.uniforms.uView, false, state.view);
    gl.uniform2f(dustProgram.uniforms.uShift, state.shift[0], state.shift[1]);
    gl.uniform1f(dustProgram.uniforms.uTime, frame.time);
    gl.uniform1f(dustProgram.uniforms.uPointScale, pointScale * 0.9);
    gl.drawArrays(gl.POINTS, 0, dustCount);
    stopLaunchBuffers(gl, dustBuffers);

    const u = sparkProgram.uniforms;
    gl.useProgram(sparkProgram.program);
    useLaunchBuffers(gl, sparkBuffers);
    gl.uniformMatrix4fv(u.uProjection, false, state.projection);
    gl.uniformMatrix4fv(u.uView, false, state.view);
    gl.uniform2f(u.uShift, state.shift[0], state.shift[1]);
    gl.uniform1f(u.uTime, frame.time);
    gl.uniform1f(u.uMorph, frame.morph);
    gl.uniform1f(u.uAssemble, frame.assemble);
    gl.uniform1f(u.uExit, frame.exit || 0);
    gl.uniform1f(u.uPointScale, pointScale);
    gl.uniform1f(u.uMaxPoint, maxPoint);
    gl.uniform3fv(u.uStation, new Float32Array([].concat(...chapters.map((chapter) => chapter.station))));
    gl.uniform2fv(u.uTurn, new Float32Array([].concat(...state.turns)));
    gl.uniform3f(u.uEye, state.eye[0], state.eye[1], state.eye[2]);
    const highlight = frame.highlight >= 0 ? growthNodeCentre(frame.highlight) : [0, 99, 0];
    gl.uniform3f(u.uHighlight, highlight[0], highlight[1], highlight[2]);
    gl.uniform1f(u.uHighlightAmount, frame.highlightAmount || 0);
    gl.uniform1f(u.uIntensity, sparkCount > 20000 ? 0.78 : 1.05);
    gl.drawArrays(gl.POINTS, 0, sparkCount);
    stopLaunchBuffers(gl, sparkBuffers);
  }

  // Finds where a chapter's labelled points are on screen right now, in CSS pixels.
  // "front" is lower for points turned away behind the shape.
  function projectAnchors(chapterIndex) {
    const chapter = chapters[chapterIndex];
    const shape = shapes[chapterIndex];
    if (!chapter || !shape || !shape.anchors.length || !state.view) return [];
    const turn = state.turns[chapterIndex];
    const centreView = transformPoint(state.view, [chapter.station[0], chapter.station[1], chapter.station[2], 1]);
    return shape.anchors.map((anchor) => {
      const turned = turnAroundY([anchor[0] * turn[1], anchor[1] * turn[1], anchor[2] * turn[1]], turn[0]);
      const world = [chapter.station[0] + turned[0], chapter.station[1] + turned[1], chapter.station[2] + turned[2], 1];
      const view = transformPoint(state.view, world);
      const clip = transformPoint(state.projection, view);
      if (clip[3] <= 0.01) return { x: -9999, y: -9999, front: 0 };
      const ndcX = clip[0] / clip[3] + state.shift[0];
      const ndcY = clip[1] / clip[3] + state.shift[1];
      return {
        x: (ndcX * 0.5 + 0.5) * (state.width / state.ratio),
        y: (0.5 - ndcY * 0.5) * (state.height / state.ratio),
        front: launchSmoothstep(-1.2, 0.6, view[2] - centreView[2])
      };
    });
  }

  resize();
  return { render: render, resize: resize, projectAnchors: projectAnchors, gl: gl };
}
