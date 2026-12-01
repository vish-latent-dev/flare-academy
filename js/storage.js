// storage.js: saves and loads the student's progress in this browser.
// Owner: Member B. Everything lives in one localStorage record, so nothing
// ever leaves the student's device.

const STORAGE_KEY = "phoenixAI.v1";   // the one record we save
const STORAGE_VERSION = 1;            // raise this if the record's shape ever changes
const SESSION_PREFIX = "phoenixAI.";  // quiz attempts and lesson cards use session storage
const QUIZ_OUT_OF = 10;               // quizBest scores count out of 10, the same as QUIZ_LENGTH in quiz.js

let fallbackState = null;  // holds progress in memory when the browser blocks saving
let storageMessage = "";   // a warning for app.js to show once

// Makes a fresh record with nothing finished yet.
function createEmptyState() {
  return {
    version: STORAGE_VERSION,
    completedLessons: [],     // like "foundations/lesson-1"
    completedActivities: [],  // like "foundations/training-lab"
    quizBest: {},             // like { foundations: 8 }, out of quizOutOf
    quizOutOf: QUIZ_OUT_OF,   // records saved before this field existed scored quizzes out of 5
    lastLocation: "",         // like "module.html?id=foundations&step=lesson-2"
    seen: { badges: [], stage: 1 },
    settings: { tips: true, motion: true, emberMinimized: false, saveReflections: false },
    reflections: {},
    // Choices from the first-visit setup. Fixed lists only: nothing here names the student.
    profile: { onboarded: false, reason: "", experience: "", dailyGoal: 20, tourSeen: false },
    days: {},                 // like { "2026-11-29": { xp: 30, lessons: 1, activities: 1, quizzes: 0 } }
    bonus: {},                // first-try answers per lesson, like { "foundations/lesson-1": 3 }
    challenge: {}             // each challenge question's first try: true if right, like { "Q-FND-C1": true, "Q-FND-C2": false }
  };
}

// Checks that a loaded record is one of ours (an object with our version number).
// Its fields are repaired one by one in fillMissingFields, so one bad field can't wipe the rest.
function isValidState(record) {
  return isPlainRecord(record) && record.version === STORAGE_VERSION;
}

// True for a plain { key: value } object (not null and not a list).
function isPlainRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

// Keeps only the text items of a saved list, so a stray number or null can't break a page.
function keepTextItems(list) {
  return Array.isArray(list) ? list.filter((item) => typeof item === "string") : [];
}

// Keeps only the entries of a { key: number } record whose number is 0 or more.
function keepCounts(record) {
  const kept = {};
  if (!isPlainRecord(record)) return kept;
  Object.keys(record).forEach((key) => {
    const count = Number(record[key]);
    if (Number.isFinite(count) && count >= 0) kept[key] = count;
  });
  return kept;
}

// Keeps only the entries of a { key: true or false } record, so a stray value can't add XP.
function keepFlags(record) {
  const kept = {};
  if (!isPlainRecord(record)) return kept;
  Object.keys(record).forEach((key) => {
    if (typeof record[key] === "boolean") kept[key] = record[key];
  });
  return kept;
}

// True when a record's quiz scores already count out of 10, so they need no upgrade.
function hasCurrentQuizScale(record) {
  return Number(record.quizOutOf) === QUIZ_OUT_OF;
}

// Doubles quiz scores saved out of 5 (capped at 10) so a 4 of 5 pass stays a pass as 8 of 10.
// Scores already out of 10 come back unchanged, so running it again never doubles twice.
function upgradeQuizScores(quizBest, record) {
  if (hasCurrentQuizScale(record)) return quizBest;
  const upgraded = {};
  Object.keys(quizBest).forEach((moduleId) => {
    upgraded[moduleId] = Math.min(quizBest[moduleId] * 2, QUIZ_OUT_OF);
  });
  return upgraded;
}

// Repairs a saved record field by field: valid progress is kept, and only the damaged
// parts go back to their defaults. Older records get any fields they're missing.
function fillMissingFields(record) {
  const empty = createEmptyState();
  const seen = isPlainRecord(record.seen) ? record.seen : {};
  return {
    ...empty,
    ...record,
    completedLessons: keepTextItems(record.completedLessons),
    completedActivities: keepTextItems(record.completedActivities),
    quizBest: upgradeQuizScores(keepCounts(record.quizBest), record),
    quizOutOf: QUIZ_OUT_OF,
    lastLocation: typeof record.lastLocation === "string" ? record.lastLocation : "",
    seen: { badges: keepTextItems(seen.badges), stage: Number(seen.stage) >= 1 ? Number(seen.stage) : 1 },
    settings: { ...empty.settings, ...(isPlainRecord(record.settings) ? record.settings : {}) },
    profile: { ...empty.profile, ...(isPlainRecord(record.profile) ? record.profile : {}) },
    reflections: isPlainRecord(record.reflections) ? record.reflections : {},
    days: isPlainRecord(record.days) ? record.days : {},
    bonus: keepCounts(record.bonus),
    challenge: keepFlags(record.challenge)   // records saved before the challenge round get {}
  };
}

// Keeps a copy of a record we couldn't read, in one backup slot, before starting fresh,
// so a teacher could still recover it. A later damaged record replaces the older copy.
function keepDamagedCopy(text) {
  try {
    localStorage.setItem(STORAGE_KEY + ".damaged", text);
  } catch (error) {
    // No room or saving is blocked: we still start fresh.
  }
}

// Repairs a loaded record. If its quiz scores were just upgraded to count out of 10,
// saves it right away, so the one-time upgrade is stored and never runs again.
function repairRecord(record) {
  const state = fillMissingFields(record);
  if (!hasCurrentQuizScale(record)) saveState(state);
  return state;
}

// Reads the saved record, or starts fresh if it's missing, outdated or damaged.
function loadState() {
  if (fallbackState) return fallbackState;  // saving already failed during this visit

  let saved;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    storageMessage = "Progress won’t be saved in this browser.";
    fallbackState = createEmptyState();
    return fallbackState;
  }

  if (saved === null) return createEmptyState();

  try {
    const record = JSON.parse(saved);
    if (isValidState(record)) return repairRecord(record);
  } catch (error) {
    // The record isn't valid JSON; we start fresh below.
  }

  storageMessage = "We couldn’t read your saved progress, so you’re starting fresh.";
  keepDamagedCopy(saved);
  const freshState = createEmptyState();
  saveState(freshState);
  return freshState;
}

// Saves the record. If the browser blocks saving, keeps it in memory for this visit.
function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    storageMessage = "Progress won’t be saved in this browser.";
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
    const passMark = typeof PASSING_SCORE === "number" ? PASSING_SCORE : 8;   // 8 of 10
    const firstPass = score >= passMark && best < passMark;
    state.quizBest[moduleId] = score;
    logToday(state, "quizzes", firstPass ? (typeof XP_PER_QUIZ_PASS === "number" ? XP_PER_QUIZ_PASS : 50) : 0);
    saveState(state);
  }
}

// Saves the first try at one challenge question: true if it was right. Only the first try
// ever counts, so a replay can't earn the XP again. Returns the XP added (5, or 0 if it was
// wrong or already tried).
function recordChallengeAnswer(questionId, isRight) {
  const state = loadState();
  if (state.challenge[questionId] !== undefined) return 0;
  state.challenge[questionId] = Boolean(isRight);
  const xp = isRight ? (typeof XP_PER_CHALLENGE === "number" ? XP_PER_CHALLENGE : 5) : 0;
  if (xp > 0) logToday(state, null, xp);
  saveState(state);
  return xp;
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

// Clears this site's saved data (and any damaged copy) and nothing else on the device.
function resetProgress() {
  fallbackState = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY + ".damaged");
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
