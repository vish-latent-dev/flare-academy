// launch.js: the launch page (index.html). Owner: Member A.
// Scrolling moves the story along: the camera flies from chapter to chapter, the text
// panels swing in when the camera arrives, and Enter Flare Academy leaves for home.html.
// js/launch-gl.js draws the 3D scene; this file decides what it should show.
//
// Test hooks for screenshots:
//   index.html?chapter=3   opens at chapter 3 (0 is the opening, 5 the last screen)
//   index.html?freeze=8    stops the animation clock at 8 seconds
//   index.html?no3d        shows the still poster instead of the 3D scene

// Where each chapter's shape sits in the world and how the camera looks at it.
// shift moves the shape sideways on screen (away from the text panel);
// narrowShift and narrowZoom are used on phones, where the shape sits above the panel.
const LAUNCH_CHAPTERS = [
  { station: [0, 0, 0], look: [0, -0.35, 0], yaw: 0.05, pitch: 0.04, distance: 13, shift: [0.27, 0.05], narrowShift: [0, 0.3], sway: 0.16, scale: 0.92 },
  { station: [16, 2.5, -18], yaw: -0.2, pitch: 0.05, distance: 11.5, shift: [0.29, 0], narrowShift: [0, 0.34], narrowZoom: 1.45, sway: 0.1 },
  { station: [-4, -1.5, -38], yaw: 0.35, pitch: 0.36, distance: 12, shift: [-0.3, 0], narrowShift: [0, 0.32], faceCamera: false, spin: 0.14 },
  { station: [14, 3, -56], yaw: -0.3, pitch: 0.5, distance: 12, shift: [0.3, 0], narrowShift: [0, 0.32], turnOffset: 0.55, sway: 0.14 },
  { station: [-2, 0.5, -76], yaw: 0.25, pitch: 0.1, distance: 12, shift: [-0.3, 0.02], narrowShift: [0, 0.32], faceCamera: false, spin: 0.22, scale: 0.74 },
  { station: [0, 2, -98], look: [0, -0.35, 0], yaw: 0, pitch: 0.07, distance: 19.5, shift: [0, 0.31], narrowShift: [0, 0.36], narrowZoom: 0.82, sway: 0.1, scale: 0.8 }
];

const LAUNCH_STAGE_SECONDS = 2.2;   // how long each stage shows when Ember's chapter plays by itself

const launch = {
  scene: null,
  running: false,
  frame: 0,
  startedAt: 0,
  frozenTime: null,
  skipAssembly: false,
  morph: 0,
  pointer: { x: 0, y: 0, targetX: 0, targetY: 0 },
  centres: [],
  sections: [],
  railLinks: [],
  labels: [],
  lastPanelValues: [],
  exitStartedAt: -1,
  stage: 1,
  stagePickedByUser: false,
  stageClockStart: -1,
  lastTime: 0
};


/* ---------- Settings and test hooks ---------- */

// True when movement is allowed: the device setting and the site's own Animations switch.
function launchMotionAllowed() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return false;
  try {
    const saved = JSON.parse(localStorage.getItem("phoenixAI.v1") || "null");
    if (saved && saved.settings && saved.settings.motion === false) return false;
  } catch (error) {
    // Saved progress can't be read here; the device setting alone decides.
  }
  return true;
}

// Reads ?chapter=, ?freeze= and ?no3d from the address.
function readLaunchHooks() {
  const params = new URLSearchParams(window.location.search);
  const chapter = Number(params.get("chapter"));
  const freeze = Number(params.get("freeze"));
  return {
    chapter: params.has("chapter") && Number.isFinite(chapter) ? launchClamp(Math.round(chapter), 0, LAUNCH_CHAPTERS.length - 1) : null,
    freeze: params.has("freeze") && Number.isFinite(freeze) ? freeze : null,
    no3d: params.has("no3d")
  };
}

// Picks how many sparks this device should draw: fewer on phones and slower computers.
function chooseSparkCount() {
  if (window.innerWidth < 760) return 12000;
  const slow = (window.devicePixelRatio || 1) < 1.25 && (navigator.hardwareConcurrency || 8) <= 4;
  return slow ? 18000 : 30000;
}


/* ---------- Words and numbers from the course files ---------- */

// Fills in the unit, lesson and XP numbers from the course data, so they never go stale.
function fillLaunchCounts() {
  if (typeof MODULES !== "undefined" && MODULES.length) {
    const lessons = MODULES.reduce((sum, module) => sum + module.lessons.length, 0);
    document.querySelectorAll("[data-count='units']").forEach((item) => { item.textContent = String(MODULES.length); });
    document.querySelectorAll("[data-count='lessons']").forEach((item) => { item.textContent = String(lessons); });
  }
  const xp = {
    lesson: typeof XP_PER_LESSON !== "undefined" ? XP_PER_LESSON : null,
    activity: typeof XP_PER_ACTIVITY !== "undefined" ? XP_PER_ACTIVITY : null,
    quiz: typeof XP_PER_QUIZ_PASS !== "undefined" ? XP_PER_QUIZ_PASS : null
  };
  document.querySelectorAll("[data-xp]").forEach((item) => {
    const value = xp[item.dataset.xp];
    if (value !== null && value !== undefined) item.textContent = String(value);
  });
  const team = document.getElementById("launch-team");
  if (team && typeof SITE_CONFIG !== "undefined" && SITE_CONFIG.teamId) team.textContent = "Team " + SITE_CONFIG.teamId;
}

// Lists Ember's five stages with the XP each one needs (from progress.js when it loaded).
function getLaunchStages() {
  const fallback = ["Spark", "Hatchling", "Fledgling", "Firebird", "Phoenix"];
  if (typeof STAGES === "undefined") return fallback.map((name, index) => ({ number: index + 1, name: name, xp: null, change: "" }));
  return STAGES.map((stage) => ({
    number: stage.number,
    name: stage.name,
    xp: typeof getStageMinXP === "function" && typeof MODULES !== "undefined" && MODULES.length ? getStageMinXP(stage) : null,
    change: stage.change || ""
  }));
}


/* ---------- Ember's chapter: the real Ember and the five stages ---------- */

// Puts the real, layered Ember in chapter 4 with a button for each growth stage.
function buildEmberDemo() {
  const perch = document.getElementById("launch-ember-perch");
  const picker = document.getElementById("launch-stages");
  if (!perch || !picker) return;

  if (typeof createEmberArt === "function") {
    const ember = document.createElement("div");
    ember.className = "ember launch-ember";
    ember.dataset.stage = "1";
    ember.dataset.feathers = "0";
    ember.dataset.pose = "idle";
    ember.setAttribute("aria-hidden", "true");
    ember.append(createEmberArt());
    perch.append(ember);
    if (typeof attachEmberInteractions === "function") attachEmberInteractions(ember);
  }

  getLaunchStages().forEach((stage) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "launch-stage";
    button.dataset.stage = String(stage.number);
    button.setAttribute("aria-pressed", stage.number === 1 ? "true" : "false");
    const name = document.createElement("span");
    name.className = "launch-stage-name";
    name.textContent = stage.name;
    button.append(name);
    if (stage.xp !== null) {
      const xp = document.createElement("span");
      xp.className = "launch-stage-xp";
      xp.textContent = stage.xp + " XP";
      button.append(xp);
    }
    button.addEventListener("click", () => {
      launch.stagePickedByUser = true;
      showEmberStage(stage.number);
    });
    picker.append(button);
  });
  showEmberStage(1, true);
}

// Shows Ember at one growth stage: the art, the pressed button and the line about it.
function showEmberStage(stageNumber, quietly) {
  launch.stage = stageNumber;
  const stages = getLaunchStages();
  const ember = document.querySelector(".launch-ember");
  if (ember && ember.dataset.stage !== String(stageNumber)) {
    ember.dataset.stage = String(stageNumber);
    if (!quietly && launchMotionAllowed()) {
      ember.dataset.pose = "evolve";
      clearTimeout(showEmberStage.timer);
      showEmberStage.timer = setTimeout(() => { ember.dataset.pose = "idle"; }, 1500);
    }
  }
  document.querySelectorAll(".launch-stage").forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.stage === String(stageNumber) ? "true" : "false");
  });
  const stage = stages[stageNumber - 1];
  const line = document.getElementById("launch-stage-change");
  if (line && stage) {
    const xp = stage.xp !== null ? " at " + stage.xp + " XP" : "";
    line.textContent = stage.name + xp + (stage.change ? ": " + stage.change.charAt(0).toLowerCase() + stage.change.slice(1) + "." : ".");
  }
}

// While Ember's chapter is on screen, steps through the stages by itself until the reader picks one.
function playEmberStages(time) {
  const active = Math.abs(launch.morph - 4) < 0.3;
  if (!active || launch.stagePickedByUser || !launchMotionAllowed()) {
    launch.stageClockStart = -1;
    return;
  }
  if (launch.stageClockStart < 0) launch.stageClockStart = time;
  const stage = 1 + Math.floor((time - launch.stageClockStart) / LAUNCH_STAGE_SECONDS) % 5;
  if (stage !== launch.stage) showEmberStage(stage);
}


/* ---------- Floating labels on the 3D shapes ---------- */

// Makes the small labels that float beside the four skills, the three plates and Ember's stages.
function buildLaunchLabels() {
  const holder = document.getElementById("launch-labels");
  if (!holder) return;
  const sets = {
    2: ["Delegation", "Description", "Discernment", "Diligence"].map((name) => ({ name: name })),
    3: [{ name: "Try it" }, { name: "Quick check" }, { name: "Quiz" }],
    4: getLaunchStages().map((stage) => ({ name: stage.name, detail: stage.xp !== null ? stage.xp + " XP" : "" }))
  };
  Object.keys(sets).forEach((chapter) => {
    sets[chapter].forEach((item, index) => {
      const label = document.createElement("span");
      label.className = "launch-label";
      const name = document.createElement("span");
      name.textContent = item.name;
      label.append(name);
      if (item.detail) {
        const detail = document.createElement("span");
        detail.className = "launch-label-detail";
        detail.textContent = item.detail;
        label.append(detail);
      }
      holder.append(label);
      launch.labels.push({ element: label, chapter: Number(chapter), index: index });
    });
  });
}

// Moves each label to its point on the 3D shape and fades it with its chapter.
function placeLaunchLabels() {
  const positions = {};
  launch.labels.forEach((label) => {
    const visibility = launch.lastPanelValues[label.chapter] || 0;
    if (visibility < 0.02) {
      if (label.element.style.opacity !== "0") label.element.style.opacity = "0";
      return;
    }
    if (!positions[label.chapter]) positions[label.chapter] = launch.scene.projectAnchors(label.chapter);
    const spot = positions[label.chapter][label.index];
    if (!spot) return;
    let opacity = visibility * (0.25 + 0.75 * spot.front);
    if (label.chapter === 4 && label.index === launch.stage - 1) opacity = Math.min(1, opacity * 1.4);
    if (!label.halfWidth) label.halfWidth = label.element.offsetWidth / 2;
    const x = launchClamp(spot.x, label.halfWidth + 8, window.innerWidth - label.halfWidth - 8);
    label.element.style.opacity = opacity.toFixed(3);
    label.element.style.transform = "translate3d(" + x.toFixed(1) + "px," + spot.y.toFixed(1) + "px,0) translate(-50%,-100%)";
    label.element.classList.toggle("is-current", label.chapter === 4 && label.index === launch.stage - 1);
  });
}


/* ---------- Scrolling: which chapter the camera is at ---------- */

// Finds the middle of every chapter on the page, measured from the top.
function measureLaunchChapters() {
  const viewport = window.innerHeight;
  const reachable = document.documentElement.scrollHeight - viewport / 2;
  launch.centres = launch.sections.map((section) => {
    const top = section.getBoundingClientRect().top + window.scrollY;
    return Math.min(top + section.offsetHeight / 2, reachable);
  });
  launch.centres[0] = viewport / 2;     // the opening screen is centred before any scrolling
}

// Turns the scroll position into a story position: 0 is the opening, 5 the last screen.
// The camera rests while a chapter is in the middle of the screen, then flies to the next.
function morphForScroll() {
  const middle = window.scrollY + window.innerHeight / 2;
  const centres = launch.centres;
  if (!centres.length || middle <= centres[0]) return 0;
  for (let index = 0; index < centres.length - 1; index += 1) {
    if (middle < centres[index + 1]) {
      const share = (middle - centres[index]) / Math.max(1, centres[index + 1] - centres[index]);
      return index + launchSmoothstep(0.18, 0.82, share);
    }
  }
  return centres.length - 1;
}

// Sets each chapter's --p (1 when the camera is there, 0 halfway to the next) and the rail.
function updateLaunchPanels(morph) {
  launch.sections.forEach((section, index) => {
    const value = 1 - launchSmoothstep(0.06, 0.5, Math.abs(morph - index));
    if (Math.abs((launch.lastPanelValues[index] || 0) - value) > 0.002 || launch.lastPanelValues[index] === undefined) {
      section.style.setProperty("--p", value.toFixed(3));
      launch.lastPanelValues[index] = value;
    }
  });
  const current = Math.round(morph);
  launch.railLinks.forEach((link) => {
    if (Number(link.dataset.chapter) === current) link.setAttribute("aria-current", "step");
    else link.removeAttribute("aria-current");
  });
  const fill = document.getElementById("launch-progress-fill");
  if (fill) fill.style.transform = "scaleX(" + (morph / (LAUNCH_CHAPTERS.length - 1)).toFixed(4) + ")";
  document.body.dataset.chapter = String(current);
}


/* ---------- The frame loop ---------- */

// The scene's clock in seconds (stopped when ?freeze= is used).
function launchClock(now) {
  if (launch.frozenTime !== null) return launch.frozenTime;
  return (now - launch.startedAt) / 1000;
}

// Draws one frame: eases the camera toward the scroll position, then draws and updates the page.
function launchFrame(now) {
  launch.frame = 0;
  if (!launch.running) return;
  const time = launchClock(now);
  const realSeconds = Math.min(0.1, Math.max(0, (now - (launch.lastTime || now)) / 1000));
  launch.lastTime = now;

  const target = morphForScroll();
  launch.morph += (target - launch.morph) * (1 - Math.exp(-realSeconds * 4.2));
  if (Math.abs(target - launch.morph) < 0.0005) launch.morph = target;
  launch.pointer.x += (launch.pointer.targetX - launch.pointer.x) * (1 - Math.exp(-realSeconds * 2.5));
  launch.pointer.y += (launch.pointer.targetY - launch.pointer.y) * (1 - Math.exp(-realSeconds * 2.5));

  const assemble = launch.skipAssembly ? 1 : launchClamp((time - 0.25) / 3.4, 0, 1);
  const exit = launch.exitStartedAt < 0 ? 0 : launchClamp((now - launch.exitStartedAt) / 700, 0, 1);

  try {
    playEmberStages(time);
    launch.scene.render({
      time: time,
      morph: launch.morph,
      pointerX: launch.pointer.x,
      pointerY: launch.pointer.y,
      assemble: assemble,
      exit: exit,
      highlight: launch.stage - 1,
      highlightAmount: 1 - launchSmoothstep(0.1, 0.5, Math.abs(launch.morph - 4))
    });
    updateLaunchPanels(launch.morph);
    placeLaunchLabels();
  } catch (error) {
    console.error("The 3D scene stopped, so the still version is showing instead.", error);
    showLaunchPoster();
    return;
  }

  if (!document.body.classList.contains("is-live")) document.body.classList.add("is-live");
  launch.frame = requestAnimationFrame(launchFrame);
}

// Starts the frame loop if it isn't already running.
function startLaunchLoop() {
  if (launch.frame || !launch.scene || document.hidden) return;
  launch.running = true;
  launch.lastTime = 0;
  launch.frame = requestAnimationFrame(launchFrame);
}

// Pauses the frame loop (used while the tab is hidden).
function stopLaunchLoop() {
  if (launch.frame) cancelAnimationFrame(launch.frame);
  launch.frame = 0;
}


/* ---------- Starting, the still fallback and leaving ---------- */

// Shows the still poster with all the text, for no WebGL, reduced motion or an error.
function showLaunchPoster() {
  launch.running = false;
  stopLaunchLoop();
  launch.scene = null;
  document.body.classList.add("no-3d");
  document.body.classList.remove("is-live");
  launch.sections.forEach((section) => section.style.setProperty("--p", "1"));
  launch.lastPanelValues = launch.sections.map(() => 1);
}

// Builds the 3D scene and starts it. Returns false if it can't run here.
function startLaunchScene(hooks) {
  const canvas = document.getElementById("launch-canvas");
  if (!canvas || typeof createLaunchScene !== "function" || !launchWebGLSupported()) return false;
  try {
    launch.scene = createLaunchScene(canvas, LAUNCH_CHAPTERS, chooseSparkCount());
  } catch (error) {
    console.error("The 3D scene couldn't start, so the still version is showing instead.", error);
    return false;
  }
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    showLaunchPoster();
  });

  launch.startedAt = performance.now();
  launch.frozenTime = hooks.freeze;
  if (hooks.chapter !== null) {
    launch.morph = hooks.chapter;
    launch.skipAssembly = hooks.freeze === null;
  }
  startLaunchLoop();
  return true;
}

// Leaves a note for home.html (read by app.js) so home fades in from ivory and Ember waves.
function markLaunchArrival() {
  try { sessionStorage.setItem("flareAcademy.arrived", "1"); } catch (error) { /* storage is blocked; home just opens normally */ }
}

// Plays the exit (sparks rush past the camera, the screen warms to ivory), then opens home.html.
function leaveForHome(event) {
  const link = event.currentTarget;
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  markLaunchArrival();
  if (!launch.scene || !launch.running || !launchMotionAllowed()) return;
  event.preventDefault();
  if (launch.exitStartedAt >= 0) return;
  launch.exitStartedAt = performance.now();
  document.body.classList.add("is-leaving");
  setTimeout(() => { window.location.href = link.href; }, 720);
}

// Tracks the pointer so the camera can drift gently toward it.
function trackLaunchPointer(event) {
  if (event.pointerType === "touch") return;
  launch.pointer.targetX = (event.clientX / window.innerWidth - 0.5) * 2;
  launch.pointer.targetY = -(event.clientY / window.innerHeight - 0.5) * 2;
}

// Jumps to a chapter for ?chapter=N once the page has its final height.
function jumpToLaunchChapter(chapter) {
  const section = launch.sections[chapter];
  if (!section) return;
  measureLaunchChapters();
  window.scrollTo({ top: Math.max(0, launch.centres[chapter] - window.innerHeight / 2), behavior: "instant" });
}

// Sets up the whole page: numbers, Ember, labels, scrolling, then the 3D scene or the poster.
function initLaunch() {
  const hooks = readLaunchHooks();
  launch.sections = Array.from(document.querySelectorAll("[data-chapter].launch-hero, [data-chapter].launch-chapter, [data-chapter].launch-finale"));
  launch.railLinks = Array.from(document.querySelectorAll(".launch-rail a[data-chapter]"));

  fillLaunchCounts();
  buildEmberDemo();
  buildLaunchLabels();
  if (hooks.chapter !== null) {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";   // keep the browser from scrolling back to the top
    jumpToLaunchChapter(hooks.chapter);
    window.addEventListener("load", () => {
      jumpToLaunchChapter(hooks.chapter);
      launch.morph = hooks.chapter;
    });
  }
  measureLaunchChapters();

  const wants3D = !hooks.no3d && launchMotionAllowed();
  if (!wants3D || !startLaunchScene(hooks)) showLaunchPoster();
  else updateLaunchPanels(launch.morph);

  window.addEventListener("resize", () => {
    measureLaunchChapters();
    launch.labels.forEach((label) => { label.halfWidth = 0; });
    if (launch.scene) launch.scene.resize();
  });
  window.addEventListener("pointermove", trackLaunchPointer, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopLaunchLoop();
    else if (launch.scene && launch.running) startLaunchLoop();
  });
  const enter = document.getElementById("enter-link");
  if (enter) enter.addEventListener("click", leaveForHome);
  document.querySelectorAll(".launch-skip, .launch-brand").forEach((link) => link.addEventListener("click", markLaunchArrival));
  window.addEventListener("pageshow", (event) => {    // coming back with the Back button: undo the exit
    if (!event.persisted) return;
    launch.exitStartedAt = -1;
    document.body.classList.remove("is-leaving");
  });
}

document.addEventListener("DOMContentLoaded", initLaunch);
