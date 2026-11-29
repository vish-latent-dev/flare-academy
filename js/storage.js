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
    reflections: {}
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

// Fills in any settings or fields an older record is missing, using the defaults.
function fillMissingFields(record) {
  const empty = createEmptyState();
  return {
    ...empty,
    ...record,
    seen: { ...empty.seen, ...record.seen },
    settings: { ...empty.settings, ...record.settings }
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

// Records a finished lesson. Returns true the first time, false if it was already done.
function recordLessonComplete(moduleId, lessonId) {
  const state = loadState();
  const isNew = addOnce(state.completedLessons, moduleId + "/" + lessonId);
  if (isNew) saveState(state);
  return isNew;
}

// Records a finished activity. Returns true the first time, false if it was already done.
function recordActivityComplete(moduleId, activityId) {
  const state = loadState();
  const isNew = addOnce(state.completedActivities, moduleId + "/" + activityId);
  if (isNew) saveState(state);
  return isNew;
}

// Keeps the best quiz score for a module. A lower retake never replaces it.
function recordQuizScore(moduleId, score) {
  const state = loadState();
  const best = state.quizBest[moduleId] || 0;
  if (score > best) {
    state.quizBest[moduleId] = score;
    saveState(state);
  }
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
