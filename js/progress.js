// progress.js: works out XP, badges and Ember's growth stage from finished work.
// Owner: Member B. No total is ever stored. Every number is recalculated from
// the saved lists, which is why finishing something twice can't count twice.

const XP_PER_LESSON = 10;
const XP_PER_ACTIVITY = 20;
const XP_PER_QUIZ_PASS = 50;
const XP_PER_FIRST_TRY = 2;   // bonus per question a lesson's student gets right on the first try
const XP_PER_CHALLENGE = 5;   // per challenge question right on its first try (quiz.js), once ever
const PASSING_SCORE = 8;      // out of 10 (QUIZ_LENGTH in quiz.js)

// Ember's growth stages. "share" is the part of all possible XP needed to reach each one,
// so the stages still fit if lessons are added or removed.
const STAGES = [
  { number: 1, name: "Spark", share: 0, change: "A small chick with a short tail" },
  { number: 2, name: "Hatchling", share: 0.2, change: "A bigger body and a longer tail" },
  { number: 3, name: "Fledgling", share: 0.4, change: "Bigger again, with a fuller tail" },
  { number: 4, name: "Firebird", share: 0.7, change: "Nearly full size, with a long tail" },
  { number: 5, name: "Phoenix", share: 1, change: "Fully grown, with its longest tail" }
];

// The most XP the whole course can give: every lesson, every activity and every quiz.
function getMaxXP() {
  return MODULES.reduce((sum, module) => sum
    + module.lessons.length * XP_PER_LESSON
    + (module.activity ? XP_PER_ACTIVITY : 0)
    + XP_PER_QUIZ_PASS, 0);
}

// The XP needed to reach a stage, rounded to the nearest 10.
function getStageMinXP(stage) {
  return Math.round((getMaxXP() * stage.share) / 10) * 10;
}

// How many steps a module has: its lessons, its activity if it has one, and its quiz.
function getStepsInModule(module) {
  return module.lessons.length + (module.activity ? 1 : 0) + 1;
}

// How many lessons the whole course has.
function getLessonCount() {
  return MODULES.reduce((sum, module) => sum + module.lessons.length, 0);
}

// True if the lesson is in the saved list of finished lessons.
function isLessonDone(state, moduleId, lessonId) {
  return state.completedLessons.includes(moduleId + "/" + lessonId);
}

// True if the module's activity is in the saved list of finished activities.
function isActivityDone(state, module) {
  return Boolean(module.activity) && state.completedActivities.includes(module.id + "/" + module.activity.id);
}

// True if the module's best quiz score is a pass (8, 9 or 10 out of 10).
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

// A module is complete when all its lessons, its activity (if any) and a passing quiz are recorded.
function isModuleComplete(state, module) {
  return getModuleStepsDone(state, module) === getStepsInModule(module);
}

// XP = 10 per finished lesson + 20 per finished activity + 50 per module with a passing quiz,
// plus the first-try bonus and the challenge XP. Ember's stages still use the base total
// (getMaxXP), so the extras only get her there a little sooner.
function getXP(state) {
  let xp = 0;
  MODULES.forEach((module) => {
    xp += countLessonsDone(state, module) * XP_PER_LESSON;
    if (isActivityDone(state, module)) xp += XP_PER_ACTIVITY;
    if (hasPassedQuiz(state, module.id)) xp += XP_PER_QUIZ_PASS;
  });
  return xp + getBonusXP(state) + getChallengeXP(state);
}

// The first-try bonus XP: 2 for every question answered right on the first try, saved once per lesson.
function getBonusXP(state) {
  const bonus = state.bonus || {};
  return Object.keys(bonus).reduce((sum, key) => sum + (Number(bonus[key]) || 0) * XP_PER_FIRST_TRY, 0);
}

// The challenge XP: 5 for every challenge question answered right on its first try.
function getChallengeXP(state) {
  const challenge = state.challenge || {};
  return Object.keys(challenge).filter((id) => challenge[id] === true).length * XP_PER_CHALLENGE;
}

// Lists the module badges (Ember's feathers, one per module), each marked earned or not.
function getModuleBadges(state) {
  return MODULES.map((module) => ({
    id: module.badge.id,
    name: module.badge.name,
    module: module,
    earned: isModuleComplete(state, module)
  }));
}

// True once every module badge is earned, which unlocks Phoenix Rising.
function hasFinalBadge(state) {
  return getModuleBadges(state).every((badge) => badge.earned);
}

// True for the last stage, Phoenix, which needs the whole course rather than an XP total.
function isFinalStage(stage) {
  return stage.number === STAGES[STAGES.length - 1].number;
}

// True once the student has reached a stage. Phoenix needs every unit finished, so bonus
// XP can get Ember to the earlier stages sooner but can never skip the course.
function hasReachedStage(state, stage) {
  if (isFinalStage(stage)) return hasFinalBadge(state);
  return getXP(state) >= getStageMinXP(stage);
}

// What a stage needs, in words: "240 XP", or "Whole course" for Phoenix.
function getStageGoalText(stage) {
  return isFinalStage(stage) ? "Whole course" : getStageMinXP(stage) + " XP";
}

// A short line about the next stage, like "40 XP to Fledgling" or "Finish every unit to
// become a Phoenix". Says "Fully grown" at the end.
function getNextStageText(state) {
  const next = getNextStage(state);
  if (!next) return "Fully grown";
  const gap = getStageMinXP(next) - getXP(state);
  if (isFinalStage(next) && gap <= 0) return "Finish every unit to become a Phoenix";
  return gap + " XP to " + next.name;
}

// Ember's growth stage for the student's progress.
function getStage(state) {
  return STAGES.filter((stage) => hasReachedStage(state, stage)).pop();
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
  const from = getStageMinXP(current);
  const percent = Math.round(((getXP(state) - from) / (getStageMinXP(next) - from)) * 100);
  return Math.max(0, Math.min(isFinalStage(next) ? 99 : 100, percent));   // never full before Phoenix is earned
}

// Lists every key idea card, one per lesson. A card is earned when its lesson is finished.
function getKeyIdeaCards(state) {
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

// The older name for getKeyIdeaCards, kept so pages that still call it keep working.
function getAhaCards(state) {
  return getKeyIdeaCards(state);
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
  if (module.activity && !isActivityDone(state, module)) {
    return { module, stepId: "activity", kind: "activity", label: "the " + module.activity.title };
  }
  if (!hasPassedQuiz(state, module.id)) {
    return { module, stepId: "quiz", kind: "quiz", label: "the Unit " + module.number + " quiz" };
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


/* ---------- Days: streak, today's XP and daily goals ---------- */

const DAILY_GOALS = [10, 20, 30, 50];   // the choices offered in first-visit setup
const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Today's date key, like "2026-11-29", in the student's own time zone.
function getTodayKey() {
  return formatDayKey(new Date());
}

// The date key for a day some number of days before today.
function getDayKeyBefore(daysBack) {
  const date = new Date();
  date.setDate(date.getDate() - daysBack);
  return formatDayKey(date);
}

// What was earned on one day, with zeros when nothing was.
function getDay(state, key) {
  return { xp: 0, lessons: 0, activities: 0, quizzes: 0, ...((state.days || {})[key]) };
}

// The XP earned today.
function getTodayXP(state) {
  return getDay(state, getTodayKey()).xp;
}

// The student's daily XP goal from setup, or 20 if it was never set.
function getDailyGoal(state) {
  const goal = state.profile && state.profile.dailyGoal;
  return DAILY_GOALS.includes(goal) ? goal : 20;
}

// Days in a row with some XP. Today counts once it has XP; until then the streak
// still stands if yesterday had XP, so it doesn't drop to 0 every morning.
function getStreak(state) {
  let daysBack = getTodayXP(state) > 0 ? 0 : 1;
  let streak = 0;
  while (getDay(state, getDayKeyBefore(daysBack)).xp > 0) {
    streak += 1;
    daysBack += 1;
  }
  return streak;
}

// The last 7 days, oldest first, each with a one-letter label and whether it had XP.
function getWeekDays(state) {
  const days = [];
  for (let daysBack = 6; daysBack >= 0; daysBack -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - daysBack);
    const name = WEEKDAY_NAMES[date.getDay()];
    days.push({
      key: formatDayKey(date),
      name: name,
      letter: name.charAt(0),
      isToday: daysBack === 0,
      done: getDay(state, formatDayKey(date)).xp > 0
    });
  }
  return days;
}

// Today's three goals, counted only from what was really saved today.
function getDailyQuests(state) {
  const today = getDay(state, getTodayKey());
  const goal = getDailyGoal(state);
  const quests = [
    { id: "xp", title: "Earn " + goal + " XP", current: Math.min(today.xp, goal), target: goal, unit: "XP" },
    { id: "lesson", title: "Finish a lesson", current: Math.min(today.lessons, 1), target: 1, unit: "lesson" },
    { id: "check", title: "Improve a quiz score or finish an activity", current: Math.min(today.quizzes + today.activities, 1), target: 1, unit: "" }
  ];
  quests.forEach((quest) => { quest.done = quest.current >= quest.target; });
  return quests;
}
