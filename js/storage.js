// storage.js: saves and loads the student's progress in this browser.
// Owner: Member B. Everything lives in one localStorage record, so nothing
// ever leaves the student's device.

const STORAGE_KEY = "phoenixAI.v1";   // the one record we save
const STORAGE_VERSION = 1;            // raise this if the record's shape ever changes
const SESSION_PREFIX = "phoenixAI.";  // quiz attempts and lesson cards use session storage

let fallbackState = null;  // holds progress in memory when the browser blocks saving
let storageMessage = "";   // a warning for app.js to show once

// Makes a fresh record with nothing finished yet.
function createEmptyState() {
  return {
    version: STORAGE_VERSION,
    completedLessons: [],     // like "foundations/lesson-1"
    completedActivities: [],  // like "foundations/training-lab"
    quizBest: {},             // like { foundations: 4 }
    lastLocation: "",         // like "module.html?id=foundations&step=lesson-2"
    seen: { badges: [], stage: 1 },
    settings: { tips: true, motion: true, emberMinimized: false, saveReflections: false },
    reflections: {},
    // Choices from the first-visit setup. Fixed lists only: nothing here names the student.
    profile: { onboarded: false, reason: "", experience: "", dailyGoal: 20, tourSeen: false },
    days: {},                 // like { "2026-11-29": { xp: 30, lessons: 1, activities: 1, quizzes: 0 } }
    bonus: {}                 // first-try answers per lesson, like { "foundations/lesson-1": 3 }
  };
}

// Checks that a loaded record has the shape we expect, so a damaged one can't crash a page.
function isValidState(record) {
  return Boolean(record)
    && record.version === STORAGE_VERSION
    && Array.isArray(record.completedLessons)
    && Array.isArray(record.completedActivities)
    && typeof record.quizBest === "object"
    && record.quizBest !== null;
}

// True for a plain { key: value } object (not null and not a list).
function isPlainRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

// Fills in any settings or fields an older record is missing, using the defaults.
function fillMissingFields(record) {
  const empty = createEmptyState();
  return {
    ...empty,
    ...record,
    seen: { ...empty.seen, ...record.seen },
    settings: { ...empty.settings, ...record.settings },
    profile: { ...empty.profile, ...record.profile },
    days: isPlainRecord(record.days) ? record.days : {},
    bonus: isPlainRecord(record.bonus) ? record.bonus : {}
  };
}

// Reads the saved record, or starts fresh if it's missing, outdated or damaged.
function loadState() {
  if (fallbackState) return fallbackState;  // saving already failed during this visit

  let saved;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    storageMessage = "Progress won't be saved in this browser.";
    fallbackState = createEmptyState();
    return fallbackState;
  }

  if (saved === null) return createEmptyState();

  try {
    const record = JSON.parse(saved);
    if (isValidState(record)) return fillMissingFields(record);
  } catch (error) {
    // The record isn't valid JSON; we start fresh below.
  }

  storageMessage = "We couldn't read your saved progress, so you're starting fresh.";
  const freshState = createEmptyState();
  saveState(freshState);
  return freshState;
}

// Saves the record. If the browser blocks saving, keeps it in memory for this visit.
function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    storageMessage = "Progress won't be saved in this browser.";
    fallbackState = state;
  }
}

// Adds an item to a list only if it isn't there yet. Returns true if it was added.
function addOnce(list, item) {
  if (list.includes(item)) return false;
  list.push(item);
  return true;
}

/* ---------- Days: what was earned on each date, for the streak and daily goals ---------- */

const DAYS_KEPT = 60;   // older days are dropped so the record stays small

// Writes a date as "YYYY-MM-DD" in the student's own time zone, like "2026-11-29".
function formatDayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

// Removes days older than DAYS_KEPT. The keys sort as text, so a string compare is enough.
function trimOldDays(state) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - (DAYS_KEPT - 1));
  const cutoffKey = formatDayKey(cutoff);
  Object.keys(state.days).forEach((key) => {
    if (key < cutoffKey) delete state.days[key];
  });
}

// Adds XP, and one finished item ("lessons", "activities" or "quizzes") if a kind is given,
// to today's entry.
function logToday(state, kind, xp) {
  const key = formatDayKey(new Date());
  const today = { xp: 0, lessons: 0, activities: 0, quizzes: 0, ...state.days[key] };
  today.xp += xp;
  if (kind) today[kind] += 1;
  state.days[key] = today;
  trimOldDays(state);
}

// Records a finished lesson. Returns true the first time, false if it was already done.
function recordLessonComplete(moduleId, lessonId) {
  const state = loadState();
  const isNew = addOnce(state.completedLessons, moduleId + "/" + lessonId);
  if (isNew) {
    logToday(state, "lessons", typeof XP_PER_LESSON === "number" ? XP_PER_LESSON : 10);
    saveState(state);
  }
  return isNew;
}

// Records a finished activity. Returns true the first time, false if it was already done.
function recordActivityComplete(moduleId, activityId) {
  const state = loadState();
  const isNew = addOnce(state.completedActivities, moduleId + "/" + activityId);
  if (isNew) {
    logToday(state, "activities", typeof XP_PER_ACTIVITY === "number" ? XP_PER_ACTIVITY : 20);
    saveState(state);
  }
  return isNew;
}

// Saves a lesson's bonus: how many questions were right on the first try. Call it right
// after recordLessonComplete() returns true. A bonus already saved is kept, so reviewing a
// lesson can't earn it twice. Returns the bonus XP added (0 if it was already saved).
function recordLessonBonus(moduleId, lessonId, correctFirstTry) {
  const state = loadState();
  const key = moduleId + "/" + lessonId;
  if (state.bonus[key] !== undefined) return 0;
  const count = Math.max(0, Math.floor(Number(correctFirstTry) || 0));
  state.bonus[key] = count;
  const xp = count * (typeof XP_PER_FIRST_TRY === "number" ? XP_PER_FIRST_TRY : 2);
  if (xp > 0) logToday(state, null, xp);
  saveState(state);
  return xp;
}

// Keeps the best quiz score for a module. A lower retake never replaces it.
// A new best counts toward today's quiz goal; only the first pass earns XP.
function recordQuizScore(moduleId, score) {
  const state = loadState();
  const best = state.quizBest[moduleId] || 0;
  if (score > best) {
    const passMark = typeof PASSING_SCORE === "number" ? PASSING_SCORE : 4;
    const firstPass = score >= passMark && best < passMark;
    state.quizBest[moduleId] = score;
    logToday(state, "quizzes", firstPass ? (typeof XP_PER_QUIZ_PASS === "number" ? XP_PER_QUIZ_PASS : 50) : 0);
    saveState(state);
  }
}

// Saves first-visit setup choices, like { dailyGoal: 30 } or { onboarded: true }.
function updateProfile(fields) {
  const state = loadState();
  state.profile = { ...state.profile, ...fields };
  saveState(state);
}

// Remembers the last course page the student opened, for "Continue learning".
function recordLastLocation(address) {
  const state = loadState();
  state.lastLocation = address;
  saveState(state);
}

// Remembers which feathers and growth stage the student has already seen celebrated,
// so each celebration plays exactly once.
function recordSeen(badgeIds, stageNumber) {
  const state = loadState();
  state.seen = { badges: badgeIds.slice(), stage: stageNumber };
  saveState(state);
}

// Changes one setting: tips, motion, emberMinimized or saveReflections.
function updateSetting(name, value) {
  const state = loadState();
  state.settings[name] = value;
  saveState(state);
}

// Clears this site's saved data and nothing else on the device.
function resetProgress() {
  fallbackState = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    // Saving is blocked, so there is nothing stored to clear.
  }
  try {
    Object.keys(sessionStorage)
      .filter((key) => key.startsWith(SESSION_PREFIX))
      .forEach((key) => sessionStorage.removeItem(key));
  } catch (error) {
    // Session storage is blocked too; nothing to clear.
  }
}

// Gives app.js the waiting warning once, then forgets it.
function takeStorageMessage() {
  const message = storageMessage;
  storageMessage = "";
  return message;
}
