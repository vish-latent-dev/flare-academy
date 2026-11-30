// walkthrough.js: the guided tour. The page zooms toward one part at a time,
// everything else dims, and Ember explains that part on a caption card. A bar at
// the bottom lists every stop, with "Skip the walkthrough" at its end.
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
      target: '[data-tour="stats"]', tab: "Stats", label: "Your stats", pose: "welcome",
      title: "Your XP and your streak",
      text: "You earn XP as you go: 10 for a lesson, 20 for an activity and 50 the first time you pass a module quiz. Your streak counts the days in a row you've learned something."
    },
    {
      target: '[data-tour="unit"]', tab: "Units", label: "Units", pose: "guide",
      title: "Each unit is one module",
      text: "The banner says what the unit covers. Its colour runs down the path below it, so you always know which unit you're in."
    },
    {
      target: '[data-tour="next"]', tab: "Up next", label: "Up next", pose: "guide",
      title: "Your next step glows",
      text: "Press the glowing circle to pick up where you left off. Finished steps turn gold, and the path shows what comes after."
    },
    {
      target: '[data-tour="ember"]', tab: "Ember", label: "Ember", pose: "correct",
      title: "This is Ember, your guide",
      text: "Ember walks the path with you and cheers each step. Ember is scripted by our team, not a chatbot."
    },
    {
      target: '[data-tour="chest"]', tab: "Chests", label: "Chests", pose: "guide",
      title: "Chests hold your key ideas",
      text: "Finish the lessons before a chest to open it. Inside are the key idea cards from those lessons, ready to review any time."
    },
    {
      target: '[data-tour="goals"]', tab: "Daily goals", label: "Daily goals", pose: "guide",
      title: "Small goals for today",
      text: "Pick how much XP you want to earn each day and tick off today's goals. They start fresh every day, and missing one costs you nothing."
    },
    {
      target: '[data-tour="growth"]', tab: "Growth", label: "Ember's growth", pose: "lessonComplete",
      title: "Help Ember grow",
      text: "Your XP grows Ember through five stages: Spark at 0, Hatchling at 120, Fledgling at 240, Firebird at 410 and Phoenix at 590, the whole course."
    }
  ],
  lesson: [
    {
      target: "#focus-top", tab: "Top bar", label: "The top bar", pose: "welcome",
      title: "Your lesson, start to finish",
      text: "The bar fills as you go, one card at a time. The X takes you back to your path, and Outline lists every card. Your streak and XP sit on the right."
    },
    {
      target: ".lesson-card:not([hidden])", tab: "The card", label: "One card", pose: "guide",
      title: "One idea at a time",
      text: "Each card holds one thing: your goal, your guess, a short part with a diagram, a quick check or the Try it. Read it, then move on."
    },
    {
      target: "#focus-primary", tab: "Check", label: "The big button", pose: "guide",
      title: "Check, then Continue",
      text: "On a quick check, pick an answer and press Check. Green means right; amber shows why, and you can try again. Enter presses it too."
    },
    {
      target: "#focus-ember", tab: "Ember", label: "Ember", pose: "correct",
      title: "Ember explains each card",
      text: "Ember says what to notice on every card and reacts when you answer. Ember is scripted by our team, not a chatbot."
    },
    {
      target: "#focus-outline-button", tab: "Outline", label: "Outline", pose: "lessonComplete",
      title: "Jump to any card",
      text: "Open the outline to jump back to a card or to another step in this module. Finish the lesson for 10 XP, plus a bonus for every quick check you get right on the first try."
    }
  ]
};

const TOUR_MOVE_MS = 700;           // how long the camera takes to fly to the next part
const TOUR_LEAVE_MS = 520;          // how long the tour takes to fade away at the end
const TOUR_MARGIN = 24;             // space kept between the tour's pieces and the screen edge
const TOUR_GAP = 28;                // space between the lit part and the caption card
const TOUR_SPOT_PAD = 12;           // how far the light reaches past the part's edges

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

// Writes a stop number with two digits, like 01.
function tourNumber(index) {
  return String(index + 1).padStart(2, "0");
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

// Measures the screen, the caption card and the bottom bar.
function measureTourScreen(tour) {
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight;
  const barTop = tour.ui.bar.getBoundingClientRect().top || height;
  return {
    width,
    height,
    floor: Math.min(height, barTop) - 12,            // nothing lit or placed goes below the bar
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
  const limit = setTimeout(finish, 900);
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

  card.style.left = Math.round(place.left) + "px";
  card.style.top = Math.round(place.top) + "px";
  card.dataset.side = side;

  // Ember peeks over the card's top edge only when nothing lit is just above it.
  const roomAbove = { left: place.left, top: place.top - 56, width: w, height: 56 };
  card.dataset.perch = place.top > 70 && !tourBoxesOverlap(roomAbove, spot) ? "edge" : "inside";
  return place;
}

// Lights the part: the shade covers everything else and a gold ring traces the light.
function placeTourSpot(tour, spot, radius) {
  const ring = tour.ui.spot;
  ring.style.left = Math.round(spot.left) + "px";
  ring.style.top = Math.round(spot.top) + "px";
  ring.style.width = Math.round(spot.width) + "px";
  ring.style.height = Math.round(spot.height) + "px";
  ring.style.borderRadius = radius;
}

// Reads the part's corner rounding so the light has the same shape (plus the padding).
function getSpotRadius(target, scale) {
  const radius = parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0;
  return Math.round(Math.min(40, radius * scale + TOUR_SPOT_PAD)) + "px";
}

// Plays one of Ember's poses on the tour's Ember and turns its eyes toward the lit part.
function cueTourEmber(tour, step, spot) {
  const ember = tour.ui.ember;
  if (!ember) return;
  delete ember.dataset.pose;
  void ember.offsetWidth;                                   // lets the same pose play again
  ember.dataset.pose = tourMotionAllowed() ? (step.pose || "guide") : "idle";
  if (typeof setEmberLook !== "function") return;
  const face = ember.getBoundingClientRect();
  const dx = spot.left + spot.width / 2 - (face.left + face.width / 2);
  const dy = spot.top + spot.height / 2 - (face.top + face.height / 2);
  const distance = Math.hypot(dx, dy) || 1;
  setEmberLook(ember, dx / distance, dy / distance);
}

// Fills the caption card and the bar for the stop being shown.
function fillTourCard(tour, index) {
  const step = tour.steps[index];
  const last = index === tour.steps.length - 1;
  const ui = tour.ui;
  ui.label.textContent = tourNumber(index) + " · " + step.label;
  ui.title.textContent = step.title;
  ui.text.textContent = step.text;
  ui.back.disabled = index === 0;
  ui.next.textContent = last ? tour.options.finishLabel : "Next";
  ui.card.dataset.swap = String((Number(ui.card.dataset.swap) || 0) % 2 + 1);   // replays the text's arrival

  ui.tabs.forEach((tab, tabIndex) => {
    tab.dataset.state = tabIndex < index ? "done" : tabIndex === index ? "current" : "upcoming";
    if (tabIndex === index) tab.setAttribute("aria-current", "step");
    else tab.removeAttribute("aria-current");
  });
  const current = ui.tabs[index];
  if (current && ui.tabList.scrollWidth > ui.tabList.clientWidth) {
    ui.tabList.scrollTo({ left: current.offsetLeft - ui.tabList.clientWidth / 2 + current.offsetWidth / 2, behavior: tour.instant ? "auto" : "smooth" });
  }
  ui.live.textContent = "Step " + (index + 1) + " of " + tour.steps.length + ". " + step.title + ". " + step.text;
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
    cueTourEmber(tour, step, plan.spot);
    return;
  }

  if (tour.camera.scale !== 1 || tour.camera.x || tour.camera.y) applyCamera(tour, { scale: 1, x: 0, y: 0 });
  const token = (tour.moveToken = (tour.moveToken || 0) + 1);
  const light = () => {
    if (activeTour !== tour || tour.moveToken !== token) return;   // a newer stop took over
    const spot = spotFromTarget(target);
    placeTourSpot(tour, spot, getSpotRadius(target, 1));
    placeTourCard(tour, spot, measureTourScreen(tour), screen.wide ? null : "below");
    cueTourEmber(tour, step, spot);
  };
  if (tour.camera.scale !== 1) setTimeout(() => scrollPartIntoView(tour, target, screen, light), tour.instant ? 0 : TOUR_MOVE_MS);
  else scrollPartIntoView(tour, target, screen, light);
}

// Builds the bottom bar: one tab per stop (with a line that fills), then Skip.
function buildTourBar(tour) {
  const bar = tourElement("nav", "tour-bar");
  bar.setAttribute("aria-label", "Walkthrough stops");
  const list = tourElement("ol", "tour-tabs");
  const tabs = tour.steps.map((step, index) => {
    const item = tourElement("li", "tour-tab-item");
    const tab = tourButton("tour-tab", "", () => showTourStep(tour, index, index < tour.index ? -1 : 1));
    tab.append(
      tourElement("span", "tour-tab-number", tourNumber(index)),
      tourElement("span", "tour-tab-name", step.tab || step.label),
      tourElement("span", "tour-tab-line")
    );
    tab.setAttribute("aria-label", "Stop " + (index + 1) + ": " + (step.tab || step.label));
    item.append(tab);
    list.append(item);
    return tab;
  });
  const skip = tourButton("tour-skip", "Skip the walkthrough", () => endWalkthrough(false));
  bar.append(list, skip);
  return { bar, list, tabs, skip };
}

// Builds the caption card: Ember, the numbered label, the title, the words, Back and Next.
function buildTourCard(tour) {
  const card = tourElement("div", "tour-card");
  const head = tourElement("div", "tour-card-head");
  const perch = tourElement("div", "tour-ember-perch");
  let ember = null;
  try {
    if (typeof createEmber === "function") ember = createEmber();
    else if (typeof createEmberArt === "function") {
      ember = tourElement("div", "ember");
      ember.setAttribute("aria-hidden", "true");
      ember.dataset.pose = "idle";
      ember.dataset.stage = "3";
      ember.append(createEmberArt());
    }
  } catch (error) {
    ember = null;                                           // the tour still works without Ember
  }
  if (ember) {
    ember.classList.add("tour-ember");
    perch.append(ember);
    head.append(perch);
  } else {
    card.dataset.ember = "none";
  }

  const words = tourElement("div", "tour-card-words");
  const label = tourElement("p", "tour-label");
  const title = tourElement("h2", "tour-title");
  title.id = "tour-title";
  const text = tourElement("p", "tour-text");
  words.append(label, title, text);
  head.append(words);

  const actions = tourElement("div", "tour-actions");
  const back = tourButton("tour-button tour-button-quiet", "Back", () => showTourStep(tour, tour.index - 1, -1));
  const next = tourButton("tour-button tour-button-primary", "Next", () => showTourStep(tour, tour.index + 1, 1));
  actions.append(back, next);
  card.append(head, actions);
  return { card, ember, label, title, text, back, next };
}

// Builds the whole tour layer: the light, the caption card, the bar and the screen-reader line.
function buildTourOverlay(tour) {
  const overlay = tourElement("div", "tour");
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "tour-title");
  overlay.dataset.motion = tourMotionAllowed() ? "on" : "off";
  const spot = tourElement("div", "tour-spot");
  spot.setAttribute("aria-hidden", "true");
  const cardParts = buildTourCard(tour);
  const barParts = buildTourBar(tour);
  const live = tourElement("p", "tour-sr");
  live.setAttribute("aria-live", "polite");
  overlay.append(spot, cardParts.card, barParts.bar, live);
  tour.ui = {
    overlay, spot, live,
    card: cardParts.card, ember: cardParts.ember, label: cardParts.label, title: cardParts.title,
    text: cardParts.text, back: cardParts.back, next: cardParts.next,
    bar: barParts.bar, tabList: barParts.list, tabs: barParts.tabs, skip: barParts.skip
  };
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
  return Array.from(tour.ui.overlay.querySelectorAll("button")).filter((button) => !button.disabled);
}

// Arrow keys move between stops, Escape skips, and Tab stays inside the tour.
function handleTourKeys(event) {
  const tour = activeTour;
  if (!tour) return;
  if (event.key === "Escape") { event.preventDefault(); endWalkthrough(false); return; }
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

// Turns the tour's movement off for a moment (used while resizing and at the start).
function setTourInstant(tour, on) {
  tour.instant = on;
  tour.ui.overlay.dataset.instant = String(on);
  if (tour.root) tour.root.style.transition = on || !tour.zoom ? "none" : "transform " + TOUR_MOVE_MS + "ms cubic-bezier(0.65, 0, 0.35, 1)";
}

// Lights the whole screen, so the light can shrink onto the first part as the tour opens.
function spotWholeScreen(tour) {
  placeTourSpot(tour, { left: -TOUR_SPOT_PAD, top: -TOUR_SPOT_PAD, width: window.innerWidth + TOUR_SPOT_PAD * 2, height: window.innerHeight + TOUR_SPOT_PAD * 2 }, "0px");
}

// Starts a tour by name (or from a list of stops). Options:
//   onFinish(completed)  called when the tour closes: true after the last stop, false when skipped
//   startAt              the stop to open on (0 is the first)
//   zoomRoot             the part of the page that zooms (default "main")
//   maxZoom              how far the camera may zoom in (default 1.3)
//   finishLabel          the last stop's Next label (default "Done")
// Returns a small controller { next(), back(), goTo(index), end() }, or null when no stop is on the page.
function startWalkthrough(tourId, options) {
  if (activeTour) endWalkthrough(false, true);
  const settings = Object.assign({ onFinish: null, startAt: 0, zoomRoot: "main", maxZoom: 1.3, finishLabel: "Done" }, options || {});
  const steps = (Array.isArray(tourId) ? tourId : WALKTHROUGH_TOURS[tourId] || []).filter((step) => findTourTarget(step));
  if (!steps.length) {
    if (typeof settings.onFinish === "function") settings.onFinish(false);
    return null;
  }

  const tour = {
    id: tourId, steps, options: settings, index: 0, saved: {}, camera: { scale: 1, x: 0, y: 0 },
    root: document.querySelector(settings.zoomRoot), zoom: tourMotionAllowed(),
    previousFocus: document.activeElement
  };
  buildTourOverlay(tour);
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
  spotWholeScreen(tour);
  setPageInert(tour, true);
  document.addEventListener("keydown", handleTourKeys, true);
  window.addEventListener("resize", handleTourResize);

  const startIndex = tourClamp(Number(settings.startAt) || 0, 0, steps.length - 1);
  void tour.ui.overlay.offsetWidth;                         // draws the starting look once, so the moves below animate from it
  tour.ui.overlay.dataset.open = "true";                    // fades the shade in
  setTourInstant(tour, false);
  showTourStep(tour, startIndex, 1);
  tour.ui.next.focus({ preventScroll: true });

  return {
    next: () => showTourStep(tour, tour.index + 1, 1),
    back: () => showTourStep(tour, tour.index - 1, -1),
    goTo: (index) => showTourStep(tour, index, index < tour.index ? -1 : 1),
    end: () => endWalkthrough(false)
  };
}

// Closes the tour: the camera flies back, the light opens out, and the page is handed back.
// completed is true when the student reached the end, false when they skipped.
function endWalkthrough(completed, immediately) {
  const tour = activeTour;
  if (!tour) return;
  activeTour = null;
  document.removeEventListener("keydown", handleTourKeys, true);
  window.removeEventListener("resize", handleTourResize);
  clearTimeout(tour.resizeTimer);

  const animate = tourMotionAllowed() && !immediately;
  if (tour.root && tour.zoom) applyCamera(tour, { scale: 1, x: 0, y: 0 });
  spotWholeScreen(tour);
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
  };
  if (animate) setTimeout(cleanUp, Math.max(TOUR_LEAVE_MS, tour.camera.scale !== 1 ? TOUR_MOVE_MS : 0));
  else cleanUp();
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
