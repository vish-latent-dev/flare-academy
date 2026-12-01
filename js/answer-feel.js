// answer-feel.js: how answering feels in a lesson, a Try it or a quiz (module.html).
// 1. Ember explains every checked answer. On wide screens he is the guide standing in the
//    right margin the whole time (module.html's #companion-ember, filled by phoenix.js), so
//    this file copies each quiz verdict into his speech bubble; lessons tell him directly
//    through js/guide.js. On narrow screens there's no margin, so a second Ember waits in
//    the lesson's bottom bar and beside the quiz explanation. Only one of the two is ever on
//    screen (css/answer-feel.css). On every FRESH answer (never a card you come back to),
//    whichever Ember is showing plays one big moment, always in the same order: he springs
//    up and grows, his bubble opens from him, the verdict lands, the reason reveals line by
//    line, and a right answer sends out a fixed ring of sparks.
// 2. A soft light follows the pointer across an answer before you pick it.
// This file never grades, saves or gives XP. Owner: Member A.

const COACH_FRESH_MS = 1700;     // how long the whole moment lasts, as in answer-feel.css
const COACH_SPARKS = 8;          // sparks in the ring for a right answer, always at the same angles

// True when the student allows motion (the site setting and the system setting).
function answerMotionAllowed() {
  if (typeof fxMotionAllowed === "function") return fxMotionAllowed();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

/* ---------- 1. Ember explains every answer ---------- */

// Builds one narrow-screen spot for Ember: a live Ember that poses with the others.
function makeCoachSpot(place) {
  const spot = makeElement("div", "coach-spot coach-spot-" + place);
  spot.setAttribute("aria-hidden", "true");
  const ember = makeEmberImage("coach-ember", 96);
  spot.append(ember);
  watchCoachPose(spot, ember);
  return spot;
}

// When phoenix.js poses this Ember for a fresh answer, plays the moment once. (phoenix.js
// only sets these poses when an answer is really checked, so a revisited card stays calm.)
function watchCoachPose(spot, ember) {
  if (!ember.classList.contains("ember")) return;   // the plain fallback picture has no poses
  new MutationObserver(() => {
    if (ember.dataset.pose === "correct" || ember.dataset.pose === "retry") playCoachMoment(spot, ember.dataset.pose === "correct");
  }).observe(ember, { attributes: true, attributeFilter: ["data-pose"] });
}

// Restarts a "fresh" mark on an element so its CSS moment plays from the beginning.
function restartFresh(element, value) {
  if (!element) return;
  clearTimeout(Number(element.dataset.freshTimer || 0));
  delete element.dataset.fresh;
  void element.offsetWidth;   // lets the moment start again for a second answer in a row
  element.dataset.fresh = value;
  element.dataset.freshTimer = String(setTimeout(() => { delete element.dataset.fresh; }, COACH_FRESH_MS));
}

// Plays the whole moment on one Ember's spot (and his bubble), with sparks for a right answer.
function playCoachMoment(spot, isRight) {
  if (!answerMotionAllowed()) return;
  restartFresh(spot, isRight ? "right" : "wrong");
  if (spot.id === "companion-ember") restartFresh(document.getElementById("ember-bubble"), isRight ? "right" : "wrong");
  if (isRight) burstCoachSparks(spot);
}

// Sends a fixed ring of small sparks out from behind Ember, then clears them.
function burstCoachSparks(spot) {
  let layer = spot.querySelector(".coach-sparks");
  if (!layer) {
    layer = makeElement("span", "coach-sparks");
    spot.append(layer);
  }
  const sparks = [];
  for (let index = 0; index < COACH_SPARKS; index += 1) {
    const spark = makeElement("i", "coach-spark");
    spark.style.setProperty("--spark-turn", (index * 360 / COACH_SPARKS) + "deg");
    sparks.push(spark);
  }
  layer.replaceChildren(...sparks);
  setTimeout(() => layer.replaceChildren(), 1000);
}

// Watches the margin Ember as well; phoenix.js puts him in his spot after the page loads.
function watchCompanion() {
  const spot = document.getElementById("companion-ember");
  if (!spot) return;
  const hookUp = () => {
    const ember = spot.querySelector(".ember");
    if (!ember || ember.dataset.watched) return;
    ember.dataset.watched = "true";
    watchCoachPose(spot, ember);
    // The margin Ember can be touched like the others: drag, pet or tap him (js/ember-art.js)
    if (typeof attachEmberInteractions === "function") attachEmberInteractions(ember);
  };
  hookUp();
  new MutationObserver(hookUp).observe(spot, { childList: true });
}

// Puts the narrow-screen Ember in the lesson's bottom bar, just before the explanation.
function placeBarCoach() {
  const feedback = document.getElementById("focus-feedback");
  if (!feedback || !feedback.parentElement || feedback.parentElement.querySelector(".coach-spot")) return;
  feedback.parentElement.insertBefore(makeCoachSpot("bar"), feedback);
}

// Puts the narrow-screen Ember beside each quiz explanation that doesn't have him yet.
function placeQuizCoach(area) {
  area.querySelectorAll(".quiz-feedback").forEach((panel) => {
    if (!panel.querySelector(".coach-spot")) panel.prepend(makeCoachSpot("quiz"));
  });
}

// Copies a checked quiz answer into the margin Ember's speech bubble, or clears it for a new question.
function mirrorQuizFeedback(panel) {
  if (typeof setGuideLine !== "function" || document.body.dataset.step !== "quiz") return;
  const kind = panel.dataset.kind;
  if (kind !== "correct" && kind !== "incorrect") {
    setGuideLine("", "", "");
    return;
  }
  const parts = [".quiz-bubble-text", ".quiz-bubble-more"].map((selector) => panel.querySelector(selector))
    .filter((part) => part && !part.hidden && part.textContent.trim()).map((part) => part.textContent.trim());
  setGuideLine(kind === "correct" ? "Correct" : "Not quite yet", parts.join(" "), kind === "correct" ? "correct" : "retry");
}

// Quizzes are built after the page loads, so this watches the step area for new ones and new verdicts.
function watchForQuizzes() {
  const area = document.getElementById("step-area");
  if (!area) return;
  placeQuizCoach(area);
  new MutationObserver((changes) => {
    placeQuizCoach(area);
    changes.forEach((change) => {
      const panel = change.target.closest && change.target.closest(".quiz-feedback");
      if (panel && change.type === "attributes") mirrorQuizFeedback(panel);
    });
  }).observe(area, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-kind"] });
}

/* ---------- 2. A soft light on answers ---------- */

// Moves the light inside an answer to where the pointer is.
function trackAnswerLight(event) {
  const choice = event.target.closest ? event.target.closest(".choice, .quiz-choice") : null;
  if (!choice) return;
  const box = choice.getBoundingClientRect();
  choice.style.setProperty("--light-x", Math.round(event.clientX - box.left) + "px");
  choice.style.setProperty("--light-y", Math.round(event.clientY - box.top) + "px");
}

/* ---------- Start ---------- */

// Places the narrow-screen Embers, follows quiz verdicts and, with a real pointer, turns on the light.
function startAnswerFeel() {
  placeBarCoach();
  watchCompanion();
  watchForQuizzes();
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.addEventListener("pointermove", trackAnswerLight, { passive: true });
  }
}

startAnswerFeel();
