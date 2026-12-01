// about-page.js: fills the About Flare page (about.html) from the course data, so its
// numbers are always true: the facts line, the lesson length, a unit tile for each of
// the four Ds, a small Ember for each growth stage, and an icon for each way of learning.
// Owner: Member C.

// Writes the course in numbers, like "7 units, 22 lessons, 1 hands-on activity, 84 quiz questions,
// 21 challenge questions and 38 cited sources", counted from the course data.
function describeCourse() {
  const lessons = MODULES.reduce((sum, module) => sum + module.lessons.length, 0);
  const activities = MODULES.filter((module) => module.activity).length;
  const questions = QUESTIONS.filter((question) => !question.challenge).length;
  const challenges = QUESTIONS.length - questions;
  const cited = new Set();
  MODULES.forEach((module) => module.lessons.forEach((lesson) => (lesson.sources || []).forEach((id) => cited.add(id))));
  QUESTIONS.forEach((question) => { if (question.source) cited.add(question.source.id); });
  if (typeof TOOLKIT_TOOLS !== "undefined") {
    Object.values(TOOLKIT_TOOLS).forEach((tool) => [tool.source].concat(tool.sources || []).filter(Boolean).forEach((id) => cited.add(id)));
  }
  const sources = SOURCES.filter((source) => cited.has(source.id)).length;
  const count = (number, one, many) => number + " " + (number === 1 ? one : many);
  return [count(MODULES.length, "unit", "units"), count(lessons, "lesson", "lessons"), count(activities, "hands-on activity", "hands-on activities"),
    count(questions, "quiz question", "quiz questions")].concat(challenges ? [count(challenges, "challenge question", "challenge questions")] : []).join(", ") + " and " + count(sources, "cited source", "cited sources");
}

// Fills the facts line and the typical lesson length.
function fillAboutFacts() {
  const facts = document.getElementById("about-facts");
  if (facts) facts.textContent = describeCourse() + ". Every unit, lesson and quiz is open without an account.";
  const timed = MODULES.flatMap((module) => module.lessons).filter((lesson) => lesson.minutes);
  if (!timed.length) return;
  const minutes = Math.round(timed.reduce((sum, lesson) => sum + lesson.minutes, 0) / timed.length);
  document.querySelectorAll('[data-about="minutes"]').forEach((item) => { item.textContent = String(minutes); });
}

// Puts each D's unit tile beside it and says which unit teaches it, like "Unit 3".
function fillFourDs() {
  document.querySelectorAll("#about-ds li[data-unit-id]").forEach((item) => {
    const module = MODULES.find((unit) => unit.id === item.dataset.unitId);
    if (!module) return;
    if (typeof makeUnitIcon === "function") item.prepend(makeUnitIcon(module));
    const link = makeElement("a", "about-ds-unit", "Unit " + module.number);
    link.href = "learn.html#unit-title-" + module.id;
    item.append(link);
  });
}

// Draws a small Ember above each stage name, from the smallest to the fully grown phoenix.
function fillStages() {
  if (typeof makeEmberImage !== "function") return;
  document.querySelectorAll("#about-stages li").forEach((item, index) => {
    const art = makeElement("span", "about-stage-art");
    art.setAttribute("aria-hidden", "true");
    art.append(makeEmberImage("about-stage-ember", 64, index + 1));
    item.prepend(art);
  });
}

// Puts a small icon beside each way of learning.
function fillWayIcons() {
  if (typeof makeIcon !== "function") return;
  document.querySelectorAll("#about-ways li[data-icon]").forEach((item) => {
    const tile = makeElement("span", "about-way-icon");
    tile.setAttribute("aria-hidden", "true");
    tile.append(makeIcon(item.dataset.icon));
    item.prepend(tile);
  });
}

// Fills the page once the course data has loaded.
function startAboutPage() {
  if (typeof MODULES === "undefined" || typeof QUESTIONS === "undefined" || typeof SOURCES === "undefined") return;
  fillAboutFacts();
  fillFourDs();
  fillStages();
  fillWayIcons();
}

startAboutPage();
