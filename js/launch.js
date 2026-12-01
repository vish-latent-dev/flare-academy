// launch.js: the opening page (index.html). Owner: Member A.
// The page is one warm screen: the app icon and wordmark, the motto, one sentence,
// Enter Flare Academy with the course at a glance, and Ember floating big beside them
// (touch him: drag, pet or tap). There is no footer here; every page inside has one.
// This file builds Ember, fills in the real course numbers and leaves a note so
// home.html fades in when the student arrives from here.
//
// The page used to draw a 3D scene with js/launch-gl.js. That file is no longer
// loaded; index.html?no3d still works and simply shows the same page.

// Turns the entrance off when the student switched Animations off in Settings
// (styles.css stops every animation under html[data-motion="off"]).
function applySavedMotionSetting() {
  try {
    const saved = JSON.parse(localStorage.getItem("phoenixAI.v1") || "null");
    if (saved && saved.settings && saved.settings.motion === false) document.documentElement.dataset.motion = "off";
  } catch (error) {
    // Saved progress can't be read here; the device setting alone decides.
  }
}

// Fills in the unit and lesson counts from the course files, so they never go stale.
function fillLaunchCounts() {
  if (typeof MODULES === "undefined" || !MODULES.length) return;
  const lessons = MODULES.reduce((sum, module) => sum + module.lessons.length, 0);
  document.querySelectorAll("[data-count='units']").forEach((item) => { item.textContent = String(MODULES.length); });
  document.querySelectorAll("[data-count='lessons']").forEach((item) => { item.textContent = String(lessons); });
}

// Leaves a note for home.html (read by app.js) so home fades in and Ember says hello.
function markLaunchArrival() {
  try { sessionStorage.setItem("flareAcademy.arrived", "1"); } catch (error) { /* storage is blocked; home just opens normally */ }
}

// Builds a big, touchable Ember from js/ember-art.js (this page loads no other Ember code),
// waves once on arrival and says hello.
function buildLaunchEmber() {
  const box = document.getElementById("launch-ember");
  if (!box || typeof createEmberArt !== "function") return;
  const ember = document.createElement("div");
  ember.className = "ember launch-ember";
  ember.dataset.stage = "4";
  ember.dataset.pose = "idle";
  ember.append(createEmberArt());
  box.append(ember);
  if (typeof attachEmberInteractions === "function") attachEmberInteractions(ember);
  greetWhenShown(ember);
}

// Waves and says hello once Ember can be seen: soon after the page opens, or just after the
// opening flight (js/phoenix-intro.js) lands him here.
function greetWhenShown(ember) {
  const greet = (wait) => setTimeout(() => {
    ember.dataset.pose = "welcome";
    if (typeof sayEmberLine === "function") sayEmberLine(ember, "Hi, I’m Ember! Tap me, pet me, or pick me up.");
    setTimeout(() => { ember.dataset.pose = "idle"; }, 1400);
  }, wait);
  if (document.documentElement.classList.contains("intro-playing")) document.addEventListener("phoenix-intro-end", () => greet(250), { once: true });
  else greet(900);
}

// Sets up the page: Ember, the real numbers, and the arrival note on Enter.
function initLaunch() {
  buildLaunchEmber();
  fillLaunchCounts();
  const enter = document.getElementById("enter-link");
  if (enter) enter.addEventListener("click", markLaunchArrival);
}

applySavedMotionSetting();
document.addEventListener("DOMContentLoaded", initLaunch);
