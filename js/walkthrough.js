// walkthrough.js: the guided tour. Everything but one part of the page dims a little,
// a soft light sits on that part, and a paper caption card beside it, with Ember, explains
// it ("1 of 6", Back, Next and Skip). The light and the card glide from stop to stop.
// Ember sits in the card: at each stop he turns toward the lit part, plays a reaction and
// says one line, often built from the student's first-visit answers. Press him and he answers.
// The first tour of Your path is required (no Skip) and ends with Ember's suggestion of
// which units to start with, based on those same answers.
// Owner: Member A.
//
// Start one:   startWalkthrough("path", { onFinish(completed) { ... } })
// Tours live in WALKTHROUGH_TOURS. Each stop names a CSS selector; a stop whose
// part isn't on the page is skipped. Nothing here is saved: the page that starts
// a tour decides whether to remember that it was seen.
// Testing: add ?walkthrough=path (and &walkthroughStep=3) to a page's address.

// DRAFT: rewrite the tour text in our own words.
const WALKTHROUGH_TOURS = {
  path: [
    {
      target: '[data-tour="stats"]',
      title: "Your streak and XP",
      text: "The flame counts the days in a row you learned something, and the ring fills toward today’s goal. A lesson earns 10 XP, an activity 20 and a first quiz pass 50, plus 2 for each quick check right on the first try.",
      ember: "hop",
      say: sayGoalLine
    },
    {
      target: '[data-tour="unit"]',
      title: "Each unit is one module",
      text: "Its heading says what it covers, and the bar shows how many of its steps you’ve finished.",
      ember: "wave",
      say: sayReasonLine
    },
    {
      target: '[data-tour="next"]',
      title: "Your next step",
      text: "The ringed step is where you left off. Press it to start. Finished steps get a tick, and you can open any step early.",
      ember: "happy",
      say: sayExperienceLine
    },
    {
      target: '[data-tour="chest"]',
      title: "Key ideas",
      text: "Finish a unit’s lessons to open its key idea cards. They’re yours to review any time.",
      ember: "amazed",
      say: sayChestLine
    },
    {
      target: '[data-tour="goals"]',
      title: "Today’s goal",
      text: "Pick how much XP to earn each day. It starts fresh every day, and missing it costs you nothing.",
      ember: "happy",
      say: () => "Busy week? Pick a smaller goal here. Your XP never goes down."
    },
    {
      target: '[data-tour="growth"]',
      title: "Ember’s growth",
      text: "Your XP grows Ember through five stages: Spark at 0, Hatchling at 120, Fledgling at 240, Firebird at 410 and Phoenix at 590, the whole course. Ember is scripted by our team, not a chatbot.",
      ember: "hop",
      sparks: true,
      say: sayGrowthLine
    }
  ],
  lesson: [
    {
      target: "#focus-top",
      title: "Your lesson, start to finish",
      text: "The bar fills as you go, one card at a time. The X takes you back to your path, and Outline lists every card. Your streak and XP sit on the right.",
      ember: "wave",
      say: () => "Let’s look around before you start."
    },
    {
      target: ".lesson-card:not([hidden])",
      title: "One idea at a time",
      text: "Each card holds one thing: your goal, your guess, a short part with a diagram, a quick check or the Try it. Read it, then move on.",
      ember: "happy",
      say: () => "Take your time. Nothing in a lesson is timed."
    },
    {
      target: "#focus-primary",
      title: "Check, then Continue",
      text: "On a quick check, pick an answer and press Check. If it’s not quite right, you see why and can try again. Enter presses it too.",
      ember: "hop",
      say: () => "A wrong answer here is just a clue. Try again."
    },
    {
      target: "#focus-ember",
      title: "Ember, your guide",
      text: "Ember stays beside you for the whole lesson. He points out what to notice and explains why every answer is right or not quite. Our team wrote every line; Ember is not a chatbot.",
      ember: "amazed",
      say: () => "That’s me! Press me any time to say hi."
    },
    {
      target: "#focus-outline-button",
      title: "Jump to any card",
      text: "Open the outline to jump back to a card or to another step in this unit. Finish the lesson for 10 XP, plus a bonus for every quick check you get right on the first try.",
      ember: "happy",
      say: () => "Bonus XP needs the first try, so read each check closely."
    }
  ]
};

const TOUR_MOVE_MS = 480;           // how long the light and the card take to glide to the next part
const TOUR_LEAVE_MS = 180;          // how long the tour takes to fade away at the end
const TOUR_MARGIN = 24;             // space kept between the tour's pieces and the screen edge
const TOUR_GAP = 24;                // space between the lit part and the caption card
const TOUR_SPOT_PAD = 10;           // how far the light reaches past the part's edges
const TOUR_TAP_REST_MS = 2800;      // how long Ember's answer to a press stays before his stop line comes back
const TOUR_LEANS = { right: "left", left: "right", below: "up", above: "down" };   // card side: the way Ember turns

// What Ember says when pressed during a tour. DRAFT: rewrite in our own words.
const TOUR_TAP_LINES = [
  "Hehe, that tickles! Next is on the right.",
  "I’ll be in every lesson too, right beside you.",
  "Our team wrote all my lines. I just point at things.",
  "Ready when you are."
];

let activeTour = null;              // the tour on screen, or null

// True when the student allows animation (device setting and our Animations switch).
function tourMotionAllowed() {
  if (typeof fxMotionAllowed === "function") return fxMotionAllowed();
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// Makes an element with an optional class and text (text always goes in as textContent).
function tourElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

// Makes a button with a class, a label and a click action.
function tourButton(className, text, onClick) {
  const button = tourElement("button", className, text);
  button.type = "button";
  button.addEventListener("click", onClick);
  return button;
}

// Keeps a number between a low and a high limit.
function tourClamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}

// Finds a stop's part on the page, or null when it's missing or hidden.
function findTourTarget(step) {
  const target = document.querySelector(step.target);
  if (!target) return null;
  const box = target.getBoundingClientRect();
  if (box.width < 1 || box.height < 1) return null;
  return getComputedStyle(target).visibility === "hidden" ? null : target;
}

// True when the part, or a box around it, is pinned to the screen (so zooming the page can't move it).
function isPinnedToScreen(element, root) {
  for (let node = element; node && node !== root && node !== document.body; node = node.parentElement) {
    if (getComputedStyle(node).position === "fixed") return true;
  }
  return false;
}

// Reads the zoom box's current scale and shift, even halfway through a move.
function readCamera(root) {
  const matrix = getComputedStyle(root).transform;
  if (!matrix || matrix === "none") return { scale: 1, x: 0, y: 0 };
  const numbers = matrix.slice(matrix.indexOf("(") + 1, -1).split(",").map(Number);
  return { scale: numbers[0] || 1, x: numbers[4] || 0, y: numbers[5] || 0 };
}

// Measures a part inside the zoom box as if the page weren't zoomed at all.
function measureInRoot(target, root) {
  const camera = readCamera(root);
  const box = target.getBoundingClientRect();
  const rootBox = root.getBoundingClientRect();
  return {
    x: (box.left - rootBox.left) / camera.scale,
    y: (box.top - rootBox.top) / camera.scale,
    w: box.width / camera.scale,
    h: box.height / camera.scale,
    rootLeft: rootBox.left - camera.x,     // where the zoom box sits on screen when it isn't zoomed
    rootTop: rootBox.top - camera.y,
    rootWidth: root.offsetWidth,
    rootHeight: root.offsetHeight
  };
}

// Measures the screen and the caption card.
function measureTourScreen(tour) {
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight;
  return {
    width,
    height,
    floor: height - 16,                              // nothing lit or placed goes below this line
    cardWidth: tour.ui.card.offsetWidth,
    cardHeight: tour.ui.card.offsetHeight,
    topInset: getTourTopInset(tour),
    wide: width >= 860
  };
}

// Finds how far down the page's own pinned header reaches, so the light never sits under it.
function getTourTopInset(tour) {
  const header = document.querySelector(".site-header");
  if (!header || (tour.root && tour.root.contains(header))) return TOUR_MARGIN;
  const position = getComputedStyle(header).position;
  if (position !== "sticky" && position !== "fixed") return TOUR_MARGIN;
  return Math.max(TOUR_MARGIN, Math.round(header.getBoundingClientRect().bottom) + 12);
}

// Picks where the lit part should sit on screen, leaving room for the caption card.
function planTourRegion(screen, size, naturalCenterX) {
  const top = screen.topInset || TOUR_MARGIN;
  if (screen.wide) {
    const regionWidth = screen.width - screen.cardWidth - TOUR_GAP - TOUR_MARGIN * 2;
    const regionHeight = screen.floor - top - TOUR_MARGIN;
    if (size.w <= regionWidth && size.h <= regionHeight) {
      const cardSide = naturalCenterX > screen.width / 2 ? "left" : "right";
      const left = cardSide === "right" ? TOUR_MARGIN : screen.width - TOUR_MARGIN - regionWidth;
      return { left, top, width: regionWidth, height: regionHeight, cardSide };
    }
  }
  const regionHeight = Math.max(160, screen.floor - screen.cardHeight - TOUR_GAP - top);
  return { left: TOUR_MARGIN, top, width: screen.width - TOUR_MARGIN * 2, height: regionHeight, cardSide: "below" };
}

// Works out the camera move that brings the part into its region, zoomed in a little.
// The page is never pulled so far that an empty edge shows.
function planCamera(tour, part, screen, step) {
  const pad = TOUR_SPOT_PAD;
  const naturalCenterX = part.rootLeft + part.x + part.w / 2;
  const region = planTourRegion(screen, { w: part.w + pad * 2, h: part.h + pad * 2 }, naturalCenterX);
  const maxZoom = step.zoom || (screen.width < 640 ? 1.12 : tour.options.maxZoom);
  const fit = Math.min((region.width * 0.94) / (part.w + pad * 2), (region.height * 0.9) / (part.h + pad * 2));
  const scale = tourClamp(fit, 1, maxZoom);

  const focusX = region.left + region.width / 2;
  const tall = part.h * scale + pad * 2 > region.height;
  let x = focusX - part.rootLeft - scale * (part.x + part.w / 2);
  let y = tall
    ? region.top + pad - part.rootTop - scale * part.y                      // a tall part shows from its top
    : region.top + region.height / 2 - part.rootTop - scale * (part.y + part.h / 2);

  // The page may slide sideways a little past its edge (the shade hides the gap), but never far.
  const slack = screen.width * 0.3;
  const scaledWidth = part.rootWidth * scale;
  const scaledHeight = part.rootHeight * scale;
  const xLimits = [Math.min(screen.width, part.rootLeft + part.rootWidth) - part.rootLeft - scaledWidth - slack, Math.max(0, -part.rootLeft) + slack];
  const yLimits = [Math.min(screen.height, part.rootTop + part.rootHeight) - part.rootTop - scaledHeight, Math.max(0, -part.rootTop)];
  x = tourClamp(x, Math.min(...xLimits), Math.max(...xLimits));
  y = tourClamp(y, Math.min(...yLimits), Math.max(...yLimits));

  const spot = {
    left: part.rootLeft + x + scale * part.x - pad,
    top: part.rootTop + y + scale * part.y - pad,
    width: part.w * scale + pad * 2,
    height: part.h * scale + pad * 2
  };
  return { camera: { scale, x, y }, spot, cardSide: region.cardSide };
}

// Moves the zoom box (the page's main content) to a camera position.
function applyCamera(tour, camera) {
  const root = tour.root;
  if (!root) return;
  const still = camera.scale === 1 && camera.x === 0 && camera.y === 0;
  root.style.transform = still ? "translate(0px, 0px) scale(1)" : "translate(" + camera.x.toFixed(1) + "px, " + camera.y.toFixed(1) + "px) scale(" + camera.scale.toFixed(4) + ")";
  tour.camera = camera;
}

// Scrolls the page until the part sits inside the space the tour leaves free, then calls back.
function scrollPartIntoView(tour, target, screen, done) {
  const box = target.getBoundingClientRect();
  const top = screen.topInset || TOUR_MARGIN;
  const floor = screen.wide ? screen.floor : screen.floor - screen.cardHeight - TOUR_GAP;
  const fits = box.top >= top && box.bottom <= floor;
  if (fits) { done(); return; }
  const space = floor - top;
  const shift = box.height > space ? box.top - top - TOUR_SPOT_PAD : box.top + box.height / 2 - (top + space / 2);
  const smooth = tourMotionAllowed() && !tour.instant;
  window.scrollTo({ top: window.scrollY + shift, behavior: smooth ? "smooth" : "auto" });
  if (!smooth) { done(); return; }

  let settle = 0;
  const finish = () => {
    window.removeEventListener("scroll", wait);
    clearTimeout(settle);
    clearTimeout(limit);
    done();
  };
  const wait = () => { clearTimeout(settle); settle = setTimeout(finish, 110); };
  const limit = setTimeout(finish, 1400);   // long scrolls; followTourScroll fixes anything later
  window.addEventListener("scroll", wait, { passive: true });
  settle = setTimeout(finish, 160);
}

// Reads a part's spot on screen as it is (no camera move).
function spotFromTarget(target) {
  const box = target.getBoundingClientRect();
  return {
    left: box.left - TOUR_SPOT_PAD,
    top: box.top - TOUR_SPOT_PAD,
    width: box.width + TOUR_SPOT_PAD * 2,
    height: box.height + TOUR_SPOT_PAD * 2
  };
}

// True when two boxes overlap.
function tourBoxesOverlap(a, b) {
  return a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;
}

// Places the caption card beside the lit part (right, left, below or above), never on top of it if it can help it.
function placeTourCard(tour, spot, screen, preferredSide) {
  const card = tour.ui.card;
  const w = screen.cardWidth;
  const h = screen.cardHeight;
  const floor = screen.floor;
  const midY = tourClamp(spot.top + spot.height / 2 - h / 2, TOUR_MARGIN, floor - h);
  const midX = tourClamp(spot.left + spot.width / 2 - w / 2, TOUR_MARGIN, screen.width - w - TOUR_MARGIN);
  const options = {
    right: { left: spot.left + spot.width + TOUR_GAP, top: midY },
    left: { left: spot.left - TOUR_GAP - w, top: midY },
    below: { left: midX, top: spot.top + spot.height + TOUR_GAP },
    above: { left: midX, top: spot.top - TOUR_GAP - h }
  };
  const fitsOnScreen = (place) => place.left >= TOUR_MARGIN - 1 && place.left + w <= screen.width - TOUR_MARGIN + 1
    && place.top >= TOUR_MARGIN - 1 && place.top + h <= floor + 1;

  const order = [preferredSide, "right", "left", "below", "above"].filter(Boolean);
  let side = order.find((name) => options[name] && fitsOnScreen(options[name]));
  let place = side ? options[side] : null;
  if (!place) {                                        // no free side: dock the card above the bar, away from the light
    side = "dock";
    const dockTop = floor - h;
    const dockLeft = spot.left + spot.width / 2 > screen.width / 2 ? TOUR_MARGIN : screen.width - w - TOUR_MARGIN;
    place = { left: screen.wide ? dockLeft : TOUR_MARGIN, top: dockTop };
    const dockBox = { left: place.left, top: place.top, width: w, height: h };
    if (tourBoxesOverlap(dockBox, spot) && spot.top > h + TOUR_MARGIN * 2) place.top = TOUR_MARGIN;
  }

  card.style.transform = "translate(" + Math.round(place.left) + "px, " + Math.round(place.top) + "px)";   // moved by transform, never left/top
  card.dataset.side = side;
  return place;
}

// Lights the part: the soft shade covers everything else and a thin paper ring traces the light.
function placeTourSpot(tour, spot, radius) {
  const ring = tour.ui.spot;
  ring.style.transform = "translate(" + Math.round(spot.left) + "px, " + Math.round(spot.top) + "px)";
  ring.style.width = Math.round(spot.width) + "px";
  ring.style.height = Math.round(spot.height) + "px";
  ring.style.borderRadius = radius;
}

// Reads the part's corner rounding so the light has the same shape (plus the padding).
function getSpotRadius(target, scale) {
  const radius = parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0;
  return Math.round(Math.min(40, radius * scale + TOUR_SPOT_PAD)) + "px";
}

// Fills the caption card for the stop being shown: "2 of 6", the title, the words and the buttons.
function fillTourCard(tour, index) {
  const step = tour.steps[index];
  const last = index === tour.steps.length - 1;
  const ui = tour.ui;
  const line = getTourLine(step);
  ui.count.textContent = (index + 1) + " of " + tour.steps.length;
  ui.title.textContent = step.title;
  ui.text.textContent = step.text;
  showTourLine(tour, line);
  ui.back.disabled = index === 0;
  ui.next.textContent = last ? tour.options.finishLabel : "Next";
  ui.live.textContent = "Step " + (index + 1) + " of " + tour.steps.length + ". " + step.title + ". " + step.text + (line ? " Ember says: " + line : "");
}

// Shows one stop: fills the card, then flies the camera (or scrolls) to the part and lights it.
function showTourStep(tour, index, direction) {
  let next = index;
  while (tour.steps[next] && !findTourTarget(tour.steps[next])) next += direction || 1;
  if (!tour.steps[next]) {
    if (direction === -1) return;                          // nothing earlier to go back to
    endWalkthrough(true);
    return;
  }
  tour.index = next;
  const step = tour.steps[next];
  const target = findTourTarget(step);
  fillTourCard(tour, next);
  const screen = measureTourScreen(tour);

  const canFly = tour.zoom && tour.root && tour.root.contains(target) && !isPinnedToScreen(target, tour.root);
  if (canFly) {
    const plan = planCamera(tour, measureInRoot(target, tour.root), screen, step);
    applyCamera(tour, plan.camera);
    placeTourSpot(tour, plan.spot, getSpotRadius(target, plan.camera.scale));
    placeTourCard(tour, plan.spot, screen, plan.cardSide);
    cueTourEmber(tour, plan.spot, step);
    return;
  }

  if (tour.camera.scale !== 1 || tour.camera.x || tour.camera.y) applyCamera(tour, { scale: 1, x: 0, y: 0 });
  const token = (tour.moveToken = (tour.moveToken || 0) + 1);
  const light = () => {
    if (activeTour !== tour || tour.moveToken !== token) return;   // a newer stop took over
    const spot = spotFromTarget(target);
    placeTourSpot(tour, spot, getSpotRadius(target, 1));
    placeTourCard(tour, spot, measureTourScreen(tour), screen.wide ? null : "below");
    cueTourEmber(tour, spot, step);
  };
  if (tour.camera.scale !== 1) setTimeout(() => scrollPartIntoView(tour, target, screen, light), tour.instant ? 0 : TOUR_MOVE_MS);
  else scrollPartIntoView(tour, target, screen, light);
}

// Builds the caption card: "1 of 6" and Skip on top, then the title, the words, Back and Next.
function buildTourCard(tour) {
  const card = tourElement("div", "tour-card");
  const top = tourElement("div", "tour-card-top");
  const count = tourElement("p", "tour-count");
  const skip = tourButton("tour-skip", "Skip tour", () => endWalkthrough(false));
  top.append(count, skip);

  const title = tourElement("h2", "tour-title");
  title.id = "tour-title";
  const says = tourElement("p", "tour-says");
  const words = tourElement("div", "tour-head-words");
  words.append(title, says);
  const ember = makeTourEmber(true);
  const head = tourElement("div", "tour-head");
  head.append(ember, words);
  const text = tourElement("p", "tour-text");

  const actions = tourElement("div", "tour-actions");
  const back = tourButton("tour-button tour-button-quiet", "Back", () => showTourStep(tour, tour.index - 1, -1));
  const next = tourButton("tour-button tour-button-primary", "Next", () => showTourStep(tour, tour.index + 1, 1));
  actions.append(back, next);
  card.append(top, head, text, actions);
  listenForTourTaps(tour, ember);
  return { card, count, skip, title, says, ember, text, back, next };
}

// Builds the whole tour layer: the light, the caption card and the screen-reader line.
function buildTourOverlay(tour) {
  const overlay = tourElement("div", "tour");
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "tour-title");
  overlay.dataset.motion = tourMotionAllowed() ? "on" : "off";
  const spot = tourElement("div", "tour-spot");
  spot.setAttribute("aria-hidden", "true");
  const cardParts = buildTourCard(tour);
  const live = tourElement("p", "tour-sr");
  live.setAttribute("aria-live", "polite");
  overlay.append(spot, cardParts.card, live);
  tour.ui = Object.assign({ overlay, spot, live }, cardParts);
}

// Stops the page scrolling under the tour, keeping the scrollbar's space so nothing shifts.
function lockTourScroll(tour) {
  const html = document.documentElement;
  const scrollbar = window.innerWidth - html.clientWidth;
  tour.saved.overflow = html.style.overflow;
  tour.saved.paddingRight = document.body.style.paddingRight;
  html.style.overflow = "hidden";
  if (scrollbar > 0) document.body.style.paddingRight = scrollbar + "px";
}

// Lets the page scroll again.
function unlockTourScroll(tour) {
  document.documentElement.style.overflow = tour.saved.overflow || "";
  document.body.style.paddingRight = tour.saved.paddingRight || "";
}

// Makes the rest of the page unreachable by keyboard and screen readers while the tour is open.
function setPageInert(tour, on) {
  if (on) {
    tour.inerted = Array.from(document.body.children).filter((child) => child !== tour.ui.overlay && !child.inert);
    tour.inerted.forEach((child) => { child.inert = true; });
  } else {
    (tour.inerted || []).forEach((child) => { child.inert = false; });
    tour.inerted = [];
  }
}

// Hides anything pinned to the screen inside the zoom box, since zooming would knock it out of place.
function hidePinnedInRoot(tour) {
  tour.hidden = [];
  if (!tour.root) return;
  tour.root.querySelectorAll("*").forEach((node) => {
    if (getComputedStyle(node).position !== "fixed") return;
    tour.hidden.push({ node, visibility: node.style.visibility });
    node.style.visibility = "hidden";
  });
}

// Puts the pinned pieces back.
function restorePinnedInRoot(tour) {
  (tour.hidden || []).forEach((entry) => { entry.node.style.visibility = entry.visibility; });
  tour.hidden = [];
}

// Lists the buttons inside the tour that can take focus, in order.
function getTourFocusables(tour) {
  return Array.from(tour.ui.overlay.querySelectorAll("button, [role=\"button\"][tabindex=\"0\"]")).filter((control) => !control.disabled && !control.hidden);
}

// Arrow keys move between stops, Escape skips, and Tab stays inside the tour.
function handleTourKeys(event) {
  const tour = activeTour;
  if (!tour) return;
  if (event.key === "Escape") { event.preventDefault(); if (!tour.required) endWalkthrough(false); return; }
  if (event.key === "ArrowRight") { event.preventDefault(); showTourStep(tour, tour.index + 1, 1); return; }
  if (event.key === "ArrowLeft") { event.preventDefault(); if (tour.index > 0) showTourStep(tour, tour.index - 1, -1); return; }
  if (event.key !== "Tab") return;
  const focusables = getTourFocusables(tour);
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const inside = tour.ui.overlay.contains(document.activeElement);
  if (event.shiftKey && (document.activeElement === first || !inside)) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && (document.activeElement === last || !inside)) { event.preventDefault(); first.focus(); }
}

// Re-measures everything after the window changes size, with no animation so it keeps up.
function handleTourResize() {
  const tour = activeTour;
  if (!tour) return;
  clearTimeout(tour.resizeTimer);
  tour.resizeTimer = setTimeout(() => {
    setTourInstant(tour, true);
    showTourStep(tour, tour.index, 1);
    requestAnimationFrame(() => requestAnimationFrame(() => setTourInstant(tour, false)));
  }, 120);
}

// Puts the light and the caption card back on the current stop's part, without scrolling.
// A long smooth scroll (say from deep in the path back up to the side cards) can still be
// moving after scrollPartIntoView stops waiting; this catches the page where it ends up.
function relightTourStep(tour) {
  if (tour.camera.scale !== 1 || tour.camera.x || tour.camera.y) return;   // the zooming camera places its own light
  const step = tour.steps[tour.index];
  const target = step && findTourTarget(step);
  if (!target) return;
  const screen = measureTourScreen(tour);
  const spot = spotFromTarget(target);
  placeTourSpot(tour, spot, getSpotRadius(target, 1));
  placeTourCard(tour, spot, screen, screen.wide ? null : "below");
}

// Waits until the page stops scrolling, then puts the light back on its part.
function followTourScroll() {
  const tour = activeTour;
  if (!tour) return;
  clearTimeout(tour.followTimer);
  tour.followTimer = setTimeout(() => { if (activeTour === tour) relightTourStep(tour); }, 120);
}

// Turns the tour's movement off for a moment (used while resizing and at the start).
function setTourInstant(tour, on) {
  tour.instant = on;
  tour.ui.overlay.dataset.instant = String(on);
  if (tour.root && tour.zoom) tour.root.style.transition = on ? "none" : "transform " + TOUR_MOVE_MS + "ms cubic-bezier(0.77, 0, 0.175, 1)";
}

// Starts a tour by name (or from a list of stops). Options:
//   onFinish(completed)  called when the tour closes: true after the last stop, false when skipped
//   startAt              the stop to open on (0 is the first)
//   zoomRoot             the part of the page that zooms, if zooming is on (default "main")
//   maxZoom              how far the page may zoom in; 1 (the default) keeps it still and only scrolls
//   finishLabel          the last stop's Next label (default "Done")
// Returns a small controller { next(), back(), goTo(index), end() }, or null when no stop is on the page.
function startWalkthrough(tourId, options) {
  if (activeTour) endWalkthrough(false, true);
  const settings = Object.assign({ onFinish: null, startAt: 0, zoomRoot: "main", maxZoom: 1, finishLabel: "Done" }, options || {});
  const steps = (Array.isArray(tourId) ? tourId : WALKTHROUGH_TOURS[tourId] || []).filter((step) => findTourTarget(step));
  if (!steps.length) {
    if (typeof settings.onFinish === "function") settings.onFinish(false);
    return null;
  }

  const tour = {
    id: tourId, steps, options: settings, index: 0, saved: {}, camera: { scale: 1, x: 0, y: 0 },
    required: settings.required === undefined ? isFirstPathTour(tourId) : Boolean(settings.required),
    root: document.querySelector(settings.zoomRoot), zoom: tourMotionAllowed() && settings.maxZoom > 1,
    previousFocus: document.activeElement
  };
  buildTourOverlay(tour);
  tour.ui.skip.hidden = tour.required;                     // the first tour of the path can't be skipped
  activeTour = tour;
  document.body.append(tour.ui.overlay);
  document.documentElement.dataset.tour = "open";

  lockTourScroll(tour);
  if (tour.root && tour.zoom) {
    hidePinnedInRoot(tour);
    tour.root.style.transformOrigin = "0 0";
    tour.root.style.willChange = "transform";
  }
  setTourInstant(tour, true);
  setPageInert(tour, true);
  document.addEventListener("keydown", handleTourKeys, true);
  window.addEventListener("resize", handleTourResize);
  window.addEventListener("scroll", followTourScroll, { passive: true });

  const startIndex = tourClamp(Number(settings.startAt) || 0, 0, steps.length - 1);
  showTourStep(tour, startIndex, 1);                        // the first stop is placed at once, still invisible
  void tour.ui.overlay.offsetWidth;                         // draws that look once, so the fade below starts from it
  tour.ui.overlay.dataset.open = "true";                    // the shade and the card fade in where they are
  requestAnimationFrame(() => requestAnimationFrame(() => { if (activeTour === tour) setTourInstant(tour, false); }));
  tour.ui.next.focus({ preventScroll: true });

  return {
    next: () => showTourStep(tour, tour.index + 1, 1),
    back: () => showTourStep(tour, tour.index - 1, -1),
    goTo: (index) => showTourStep(tour, index, index < tour.index ? -1 : 1),
    end: () => endWalkthrough(false)
  };
}

// Closes the tour the way it came: the shade and the card fade out where they are, and the
// page is handed back. completed is true when the student reached the end, false when they skipped.
function endWalkthrough(completed, immediately) {
  const tour = activeTour;
  if (!tour) return;
  activeTour = null;
  document.removeEventListener("keydown", handleTourKeys, true);
  window.removeEventListener("resize", handleTourResize);
  window.removeEventListener("scroll", followTourScroll);
  clearTimeout(tour.followTimer);
  clearTimeout(tour.resizeTimer);
  clearTimeout(tour.emberTimer);
  clearTimeout(tour.tapTimer);

  const animate = tourMotionAllowed() && !immediately;
  if (tour.root && tour.zoom) applyCamera(tour, { scale: 1, x: 0, y: 0 });
  tour.ui.overlay.dataset.open = "false";

  const cleanUp = () => {
    tour.ui.overlay.remove();
    if (tour.root) {
      tour.root.style.transform = "";
      tour.root.style.transition = "";
      tour.root.style.transformOrigin = "";
      tour.root.style.willChange = "";
    }
    restorePinnedInRoot(tour);
    setPageInert(tour, false);
    unlockTourScroll(tour);
    delete document.documentElement.dataset.tour;
    const back = tour.previousFocus;
    if (back && back.isConnected && typeof back.focus === "function") back.focus({ preventScroll: true });
    if (typeof tour.options.onFinish === "function") tour.options.onFinish(Boolean(completed));
    if (completed && tour.id === "path") showStartRecommendation();
  };
  if (animate) setTimeout(cleanUp, Math.max(TOUR_LEAVE_MS, tour.camera.scale !== 1 ? TOUR_MOVE_MS : 0));
  else cleanUp();
}

/* ---------- Ember in the caption, and the first tour ---------- */

// Makes the Ember that stands beside each caption's title (js/phoenix.js), or an empty spot.
// An interactive one can be pressed, petted and picked up, like Ember everywhere else.
function makeTourEmber(interactive) {
  const spot = tourElement("div", "tour-ember");
  if (typeof createEmber !== "function") return spot;
  const ember = createEmber();
  spot.append(ember);
  if (interactive && typeof attachEmberInteractions === "function") attachEmberInteractions(ember);
  return spot;
}

/* ---------- Ember's part in the tour: turning, reacting and talking ---------- */

// Writes Ember's line into an element one word at a time (css/walkthrough.css brings the
// words in one after another). Plain text, so screen readers read the whole line.
function writeSpokenLine(element, text) {
  element.replaceChildren();
  (text || "").split(" ").filter(Boolean).forEach((word, index) => {
    if (index) element.append(" ");
    const piece = tourElement("span", "spoken-word", word);
    piece.style.setProperty("--word", String(index));
    element.append(piece);
  });
}

// Ember's line for one stop, from the stop's say() and the student's saved answers, or "".
function getTourLine(step) {
  if (typeof step.say !== "function" || typeof loadState !== "function") return "";
  const state = loadState();
  try {
    return step.say(state.profile || {}, state) || "";
  } catch (error) {
    return "";                       // a line that can't be built is simply left out
  }
}

// Shows Ember's line in the card (or hides his bubble when the stop has none).
function showTourLine(tour, line) {
  tour.line = line;
  clearTimeout(tour.tapTimer);
  tour.ui.says.hidden = !line;
  writeSpokenLine(tour.ui.says, line);
}

// Once the card arrives: Ember turns toward the lit part, looks at it and plays the stop's reaction.
function cueTourEmber(tour, spot, step) {
  const holder = tour.ui.ember;
  holder.dataset.lean = TOUR_LEANS[tour.ui.card.dataset.side] || "";
  clearTimeout(tour.emberTimer);
  tour.emberTimer = setTimeout(() => {
    if (activeTour !== tour) return;
    if (typeof trackEmberPointer === "function") trackEmberPointer({ clientX: spot.left + spot.width / 2, clientY: spot.top + spot.height / 2 });
    const ember = holder.querySelector(".ember");
    if (!ember || !tourMotionAllowed()) return;
    if (typeof playEmberMood === "function") playEmberMood(ember, step.ember || "happy");
    if (step.sparks && typeof burstEmberFx === "function") burstEmberFx(ember, "spark", 8);
  }, tour.instant ? 60 : TOUR_MOVE_MS);
}

// A press on Ember (click, Enter or Space) gets a short answer in his bubble; then his stop line comes back.
function listenForTourTaps(tour, holder) {
  const ember = holder.querySelector(".ember");
  if (!ember) return;
  let taps = 0;
  const answer = () => {
    if (ember.dataset.justDragged === "true") return;   // the end of a drag isn't a press
    tour.ui.says.hidden = false;
    writeSpokenLine(tour.ui.says, TOUR_TAP_LINES[taps % TOUR_TAP_LINES.length]);
    taps += 1;
    clearTimeout(tour.tapTimer);
    tour.tapTimer = setTimeout(() => { if (activeTour === tour) showTourLine(tour, tour.line); }, TOUR_TAP_REST_MS);
  };
  ember.addEventListener("click", answer);
  ember.addEventListener("keydown", (event) => { if ((event.key === "Enter" || event.key === " ") && !event.repeat) answer(); });
}

/* ---------- Ember's lines on the path tour, built from the first-visit answers. DRAFT: our words. ---------- */

// The streak stop: the daily goal the student picked, in lessons.
function sayGoalLine(profile, state) {
  const goal = getDailyGoal(state);
  const named = typeof ONBOARDING_GOALS !== "undefined" ? ONBOARDING_GOALS.find((item) => item.xp === goal) : null;
  const lessons = Math.max(1, Math.round(goal / XP_PER_LESSON));
  return "You picked " + (named ? named.name + ", " : "") + goal + " XP a day. That’s about " + lessons + (lessons === 1 ? " lesson." : " lessons.");
}

// The unit stop: why the student came, and the unit that fits it.
function sayReasonLine(profile) {
  const pick = START_BY_REASON[profile.reason];
  const module = pick && MODULES.find((item) => item.id === pick.module);
  if (!module) return "Every unit is open. Press any heading to jump in.";
  return pick.said + ", so keep an eye on Unit " + module.number + ", " + module.title + ".";
}

// The next-step stop: how much the student has used AI.
function sayExperienceLine(profile) {
  const lines = {
    new: "You’re new to AI, so take the steps in order. No experience needed.",
    some: "You’ve tried AI, so some of this will feel familiar. It still has surprises.",
    often: "You use AI a lot. Jump ahead if you like, but the early steps show why it slips up."
  };
  return lines[profile.experience] || "Start with the ringed step. It’s always where you left off.";
}

// The key idea stop: how many lessons until the first unfinished unit's cards open.
function sayChestLine(profile, state) {
  const module = MODULES.find((item) => item.lessons.some((lesson) => !isLessonDone(state, item.id, lesson.id)));
  if (!module) return "You’ve opened every card. Review them any time.";
  const left = module.lessons.filter((lesson) => !isLessonDone(state, module.id, lesson.id)).length;
  return "Unit " + module.number + "’s cards open after " + left + (left === 1 ? " more lesson." : " more lessons.");
}

// The growth stop: Ember's stage now and the XP to the next one.
function sayGrowthLine(profile, state) {
  const stage = getStage(state);
  if (!getNextStage(state)) return "I’m a " + stage.name + " now, fully grown. Thank you!";
  return "I’m a " + stage.name + " right now. " + getNextStageText(state) + ". Press me to say hi!";
}

// True for the path tour when this student has never finished it, so it can't be skipped.
function isFirstPathTour(tourId) {
  if (tourId !== "path" || typeof loadState !== "function") return false;
  const profile = loadState().profile || {};
  return !profile.tourSeen;
}

/* ---------- Where to start: Ember's suggestion after the path tour ---------- */

// Which unit suits each first-visit answer, and why, in one plain line. DRAFT: our words.
const START_BY_EXPERIENCE = {
  new: { module: "foundations", why: "You’re new to AI, so start with how a chatbot really writes an answer." },
  some: { module: "framework", why: "You’ve tried AI, so start with the four skills that make it useful." },
  often: { module: "discernment", why: "You use AI a lot, so checking its answers is the skill that matters most." }
};
const START_BY_REASON = {
  school: { module: "delegation", said: "You’re here for schoolwork", why: "For schoolwork, decide what AI may do and what stays your job." },
  curious: { module: "foundations", said: "You’re curious how AI works", why: "Curious how it works? Unit 1 opens up the machine." },
  results: { module: "description", said: "You want better results from AI", why: "For better results, learn to tell AI exactly what you need." },
  teach: { module: "diligence", said: "You want to help others use AI well", why: "To help others, learn to use AI safely, honestly and fairly." }
};

// Picks two units to start with from the saved answers: one for experience, one for the reason.
function getStartRecommendation(profile) {
  const picks = [START_BY_EXPERIENCE[profile.experience] || START_BY_EXPERIENCE.new, START_BY_REASON[profile.reason] || START_BY_REASON.curious];
  const units = [];
  picks.forEach((pick) => {
    const module = MODULES.find((item) => item.id === pick.module);
    if (module && !units.some((unit) => unit.module === module)) units.push({ module, why: pick.why });
  });
  if (units.length < 2) {
    const next = MODULES.find((item) => !units.some((unit) => unit.module === item));
    if (next) units.push({ module: next, why: "Then keep going in order: each unit builds on the one before." });
  }
  return units.slice(0, 2);
}

// Builds one suggested unit: its number and title, the reason, and a link to its first lesson.
function makeStartChoice(unit, index) {
  const lesson = unit.module.lessons[0];
  const link = tourElement("a", "start-choice");
  link.href = typeof getStepAddress === "function" ? getStepAddress(unit.module.id, lesson.id) : "module.html?id=" + unit.module.id + "&step=" + lesson.id;
  link.append(
    tourElement("span", "start-choice-number", index === 0 ? "Start here" : "Then"),
    tourElement("span", "start-choice-title", "Unit " + unit.module.number + ": " + unit.module.title),
    tourElement("span", "start-choice-why", unit.why)
  );
  return link;
}

// Opens Ember's suggestion: two units to start with, each a link, and a way to explore instead.
function showStartRecommendation() {
  if (typeof MODULES === "undefined" || typeof loadState !== "function") return;
  const units = getStartRecommendation(loadState().profile || {});
  if (!units.length) return;
  const dialog = tourElement("dialog", "start-pick");
  dialog.setAttribute("aria-labelledby", "start-pick-title");
  const head = tourElement("div", "tour-head");
  const title = tourElement("h2", "start-pick-title", "Where to start");
  title.id = "start-pick-title";
  const says = tourElement("p", "tour-says");
  writeSpokenLine(says, "From your answers, here’s where I’d start.");
  const words = tourElement("div", "tour-head-words");
  words.append(title, says);
  const ember = makeTourEmber(true);
  head.append(ember, words);
  const list = tourElement("div", "start-pick-list");
  units.forEach((unit, index) => list.append(makeStartChoice(unit, index)));
  const note = tourElement("p", "start-pick-note", "Every unit is open, so you can start anywhere.");
  const explore = tourButton("button button-quiet", "Explore the path myself", () => dialog.close());
  const actions = tourElement("div", "dialog-actions");
  actions.append(explore);
  dialog.append(head, list, note, actions);
  dialog.addEventListener("close", () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
  list.querySelector("a").focus();
  cheerStartPick(ember);
}

// Ember hops with a few sparks as his suggestion opens (only when animation is allowed).
function cheerStartPick(holder) {
  const ember = holder.querySelector(".ember");
  if (!ember || !tourMotionAllowed()) return;
  setTimeout(() => {
    if (typeof playEmberMood === "function") playEmberMood(ember, "hop");
    if (typeof burstEmberFx === "function") burstEmberFx(ember, "spark", 8);
  }, 280);
}

// A student who set up the site earlier but never finished the path tour gets it on their
// next visit to Your path (not with a test seed, and not while setup is open).
function requireFirstPathTour() {
  if (document.body.dataset.page !== "learn" || !isFirstPathTour("path")) return;
  if (new URLSearchParams(window.location.search).has("seed") || activeTour || document.querySelector("dialog[open]")) return;
  if (!(loadState().profile || {}).onboarded) return;     // brand-new students get setup first, then this tour
  if (typeof startPathTour === "function") startPathTour();
}

// Test hook: ?walkthrough=path&walkthroughStep=3 opens a tour once the page has drawn.
function startWalkthroughFromAddress() {
  const params = new URLSearchParams(window.location.search);
  const tourId = params.get("walkthrough");
  if (!tourId || !WALKTHROUGH_TOURS[tourId]) return;
  const startAt = Math.max(0, (Number(params.get("walkthroughStep")) || 1) - 1);
  setTimeout(() => startWalkthrough(tourId, { startAt }), 400);
}

if (document.readyState === "complete") startWalkthroughFromAddress();
else window.addEventListener("load", startWalkthroughFromAddress);
window.addEventListener("load", () => setTimeout(requireFirstPathTour, 600));
