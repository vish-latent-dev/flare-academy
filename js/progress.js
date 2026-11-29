// progress.js: works out XP, badges and Ember's growth stage from finished work.
// Owner: Member B. No total is ever stored. Every number is recalculated from
// the saved lists, which is why finishing something twice can't count twice.

const XP_PER_LESSON = 10;
const XP_PER_ACTIVITY = 20;
const XP_PER_QUIZ_PASS = 50;
const PASSING_SCORE = 4;      // out of 5
const MAX_XP = 500;
const STEPS_PER_MODULE = 5;   // 3 lessons, 1 activity, 1 quiz

const STAGES = [
  { number: 1, name: "Spark", minXP: 0, change: "A glowing ember with eyes and a tiny flame crest" },
  { number: 2, name: "Hatchling", minXP: 100, change: "A round body, stubby wings and a small crest" },
  { number: 3, name: "Fledgling", minXP: 200, change: "Longer wings and two tail feathers" },
  { number: 4, name: "Firebird", minXP: 350, change: "A full flame crest, three tail feathers and gold highlights" },
  { number: 5, name: "Phoenix", minXP: 500, change: "A full phoenix with a long flame tail" }
];

// True if the lesson is in the saved list of finished lessons.
function isLessonDone(state, moduleId, lessonId) {
  return state.completedLessons.includes(moduleId + "/" + lessonId);
}

// True if the module's activity is in the saved list of finished activities.
function isActivityDone(state, module) {
  return state.completedActivities.includes(module.id + "/" + module.activity.id);
}

// True if the module's best quiz score is a pass (4 or 5 out of 5).
function hasPassedQuiz(state, moduleId) {
  return (state.quizBest[moduleId] || 0) >= PASSING_SCORE;
}

// Counts how many of a module's lessons are finished.
function countLessonsDone(state, module) {
  return module.lessons.filter((lesson) => isLessonDone(state, module.id, lesson.id)).length;
}

// Counts a module's finished steps, out of 5.
function getModuleStepsDone(state, module) {
  return countLessonsDone(state, module)
    + (isActivityDone(state, module) ? 1 : 0)
    + (hasPassedQuiz(state, module.id) ? 1 : 0);
}

// A module is complete when its 3 lessons, its activity and a passing quiz are all recorded.
function isModuleComplete(state, module) {
  return getModuleStepsDone(state, module) === STEPS_PER_MODULE;
}

// XP = 10 per finished lesson + 20 per finished activity + 50 per module with a passing quiz.
function getXP(state) {
  let xp = 0;
  MODULES.forEach((module) => {
    xp += countLessonsDone(state, module) * XP_PER_LESSON;
    if (isActivityDone(state, module)) xp += XP_PER_ACTIVITY;
    if (hasPassedQuiz(state, module.id)) xp += XP_PER_QUIZ_PASS;
  });
  return xp;
}

// Lists the five module badges (Ember's feathers), each marked earned or not.
function getModuleBadges(state) {
  return MODULES.map((module) => ({
    id: module.badge.id,
    name: module.badge.name,
    module: module,
    earned: isModuleComplete(state, module)
  }));
}

// True once all five module badges are earned, which unlocks Phoenix Rising.
function hasFinalBadge(state) {
  return getModuleBadges(state).every((badge) => badge.earned);
}

// Ember's growth stage for the student's XP.
function getStage(state) {
  const xp = getXP(state);
  return STAGES.filter((stage) => xp >= stage.minXP).pop();
}

// The stage after the current one, or null when Ember is fully grown.
function getNextStage(state) {
  const current = getStage(state);
  return STAGES.find((stage) => stage.number === current.number + 1) || null;
}

// How far the student is from the current stage to the next, from 0 to 100.
function getStagePercent(state) {
  const next = getNextStage(state);
  if (!next) return 100;
  const current = getStage(state);
  return Math.round(((getXP(state) - current.minXP) / (next.minXP - current.minXP)) * 100);
}

// Lists all 15 Aha cards. A card is earned when its lesson is finished.
function getAhaCards(state) {
  const cards = [];
  MODULES.forEach((module) => {
    module.lessons.forEach((lesson, index) => {
      cards.push({
        module: module,
        lesson: lesson,
        number: module.number + "." + (index + 1),
        earned: isLessonDone(state, module.id, lesson.id)
      });
    });
  });
  return cards;
}

// Builds the address of one step, like "module.html?id=foundations&step=quiz".
function getStepAddress(moduleId, stepId) {
  return "module.html?id=" + encodeURIComponent(moduleId) + "&step=" + encodeURIComponent(stepId);
}

// Finds the first unfinished step in one module, or null if the module is complete.
function getOpenStepInModule(state, module) {
  for (let index = 0; index < module.lessons.length; index += 1) {
    const lesson = module.lessons[index];
    if (!isLessonDone(state, module.id, lesson.id)) {
      return { module, stepId: lesson.id, kind: "lesson", label: "lesson " + module.number + "." + (index + 1) };
    }
  }
  if (!isActivityDone(state, module)) {
    return { module, stepId: "activity", kind: "activity", label: "the " + module.activity.title };
  }
  if (!hasPassedQuiz(state, module.id)) {
    return { module, stepId: "quiz", kind: "quiz", label: "the Module " + module.number + " quiz" };
  }
  return null;
}

// Finds the first unfinished step in the whole course, or null when everything is done.
function getNextStep(state) {
  for (const module of MODULES) {
    const openStep = getOpenStepInModule(state, module);
    if (openStep) return openStep;
  }
  return null;
}
