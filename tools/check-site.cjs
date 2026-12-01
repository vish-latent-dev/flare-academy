#!/usr/bin/env node
// check-site.cjs: a self-check for Flare Academy that the team runs before every submission.
// Run it from the project folder with:  node tools/check-site.cjs
// It needs only Node.js (no packages, no internet). It never changes a file.
// It checks five things and prints FAIL, WARN or OK for each:
//   1. The course data: modules, lessons, quick checks, quiz questions and sources,
//      plus the quiz settings (10 questions a try, pass with 8, banks of at least 10).
//   2. Links: every local href, src and module address points to something real.
//   3. Safety: no innerHTML, eval, outside scripts, fonts or trackers.
//   4. Saving and XP: storage.js and progress.js run against tricky saved records.
//   5. Honesty counters: how many DRAFT markers, unchecked sources and draft questions remain.
// The site itself never loads this file; it's a tool for the team, like a spell checker.

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const results = { fail: 0, warn: 0, ok: 0 };

// Prints one result line and counts it.
function report(level, message) {
  results[level.toLowerCase()] += 1;
  console.log(level.padEnd(4) + "  " + message);
}

// Reads a project file as text.
function read(relativePath) {
  return fs.readFileSync(path.join(ROOT, relativePath), "utf8");
}

// Lists every file under a folder, as paths relative to the project.
function listFiles(folder) {
  const start = path.join(ROOT, folder);
  if (!fs.existsSync(start)) return [];
  const found = [];
  (function walk(dir) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else found.push(path.relative(ROOT, full));
    });
  })(start);
  return found;
}

// Reads a whole-number constant, like QUIZ_LENGTH, from a script without running the script.
function readConstant(relativePath, name) {
  const match = read(relativePath).match(new RegExp("const " + name + "\\s*=\\s*(\\d+)"));
  return match ? Number(match[1]) : NaN;
}

const QUIZ_LENGTH = readConstant("js/quiz.js", "QUIZ_LENGTH");          // questions per try
const PASSING_SCORE = readConstant("js/progress.js", "PASSING_SCORE");  // the pass mark
const QUIZ_OUT_OF = readConstant("js/storage.js", "QUIZ_OUT_OF");       // what saved scores count out of
const MIN_BANK = 10;   // every module's bank needs at least this many questions

const htmlPages = fs.readdirSync(ROOT).filter((name) => name.endsWith(".html"));
const jsFiles = listFiles("js").filter((name) => name.endsWith(".js"));
const cssFiles = listFiles("css").filter((name) => name.endsWith(".css"));

/* ---------- Load the course data the way a page does ---------- */

// Runs the data files in one sandbox, in page order, and returns its globals.
function loadCourse() {
  const sandbox = { console, Date, Math, JSON, Object, Array, Number, String, Boolean, Set, Map };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  const files = ["js/config.js", "js/curriculum.js", "js/sources.js"]
    .concat(listFiles("js/content").filter((name) => name.endsWith(".js")).sort());
  // const and let at the top of a script stay private to the sandbox, so the names
  // the checks need are copied onto the sandbox object at the end.
  const exportNames = "MODULES QUESTIONS SOURCES FINAL_BADGE SITE_CONFIG WARMUP_CARDS WORKFLOWS".split(" ");
  const source = files.map((file) => read(file)).join("\n;\n")
    + "\n;" + exportNames.map((name) => "try { this." + name + " = " + name + "; } catch (e) {}").join("\n");
  vm.runInContext(source, sandbox, { filename: "course-data" });
  return sandbox;
}

let course;
try {
  course = loadCourse();
  report("OK", "Course data files load without errors");
} catch (error) {
  report("FAIL", "Course data files didn't load: " + error.message);
  process.exit(1);
}

const { MODULES, QUESTIONS, SOURCES } = course;
const sourceIds = new Set(SOURCES.map((source) => source.id));

/* ---------- 1. Course data ---------- */

// Checks every module, lesson, quick check, quiz question and source.
function checkCourseData() {
  const lessonCount = MODULES.reduce((sum, module) => sum + module.lessons.length, 0);
  report("OK", MODULES.length + " modules, " + lessonCount + " lessons, " + QUESTIONS.length + " quiz questions, " + SOURCES.length + " sources");

  const moduleIds = new Set();
  MODULES.forEach((module) => {
    if (moduleIds.has(module.id)) report("FAIL", "Two modules share the id " + module.id);
    moduleIds.add(module.id);
    if (!module.badge || !module.badge.id) report("FAIL", module.id + " has no badge");
    const lessonIds = new Set();
    module.lessons.forEach((lesson) => {
      const where = module.id + "/" + lesson.id;
      if (lessonIds.has(lesson.id)) report("FAIL", "Two lessons share the id " + where);
      lessonIds.add(lesson.id);
      if (!lesson.title) report("FAIL", where + " has no title");
      if (!Array.isArray(lesson.objectives) || !lesson.objectives.length) report("WARN", where + " lists no objectives");
      if (typeof lesson.minutes !== "number") report("WARN", where + " has no time estimate");
      (lesson.sections || []).forEach((section, index) => checkQuickCheck(section.check, where + " part " + (index + 1)));
      (lesson.sources || []).forEach((entry) => {
        const sourceId = typeof entry === "string" ? entry : entry && entry.id;
        if (!sourceIds.has(sourceId)) report("FAIL", where + " cites a source that doesn't exist: " + sourceId);
      });
    });
    const bank = QUESTIONS.filter((question) => question.module === module.id);
    if (bank.length < MIN_BANK) report("FAIL", module.id + " has only " + bank.length + " quiz questions (each module needs at least " + MIN_BANK + ")");
    if (!(bank.length >= QUIZ_LENGTH)) report("FAIL", module.id + " has " + bank.length + " quiz questions, fewer than the " + QUIZ_LENGTH + " a quiz draws");
  });

  const questionIds = new Set();
  QUESTIONS.forEach((question) => checkQuestion(question, questionIds, moduleIds));

  const seenSources = new Set();
  SOURCES.forEach((source) => {
    if (seenSources.has(source.id)) report("FAIL", "Two sources share the id " + source.id);
    seenSources.add(source.id);
    if (!/^https:\/\//.test(source.url || "")) report("WARN", source.id + " has no https link");
    if (!source.lead || !source.title) report("FAIL", source.id + " is missing its author/date or title");
    if (typeof source.checked !== "boolean") report("WARN", source.id + " has no checked flag");
  });
}

// Checks one lesson quick check: 2+ choices, each with a reason, and a real answer.
function checkQuickCheck(check, where) {
  if (!check) return;
  const choices = check.choices || [];
  if (choices.length < 2) report("FAIL", where + ": the quick check has fewer than 2 choices");
  if (typeof check.answer !== "number" || !choices[check.answer]) report("FAIL", where + ": the quick check's answer isn't one of its choices");
  choices.forEach((choice, index) => {
    if (!choice.why) report("FAIL", where + ": choice " + (index + 1) + " has no explanation");
  });
}

// Checks one quiz question: unique id, real module, lesson and source, and an explained answer.
function checkQuestion(question, questionIds, moduleIds) {
  const where = question.id || "(a question with no id)";
  if (questionIds.has(question.id)) report("FAIL", "Two quiz questions share the id " + question.id);
  questionIds.add(question.id);
  if (!moduleIds.has(question.module)) report("FAIL", where + " names a module that doesn't exist: " + question.module);
  const module = MODULES.find((item) => item.id === question.module);
  if (module && !module.lessons.some((lesson) => lesson.id === question.lesson)) report("FAIL", where + " names a lesson that doesn't exist: " + question.lesson);
  const choices = question.choices || [];
  const choiceIds = choices.map((choice) => choice.id);
  if (choices.length < 3) report("WARN", where + " has fewer than 3 choices");
  if (new Set(choiceIds).size !== choiceIds.length) report("FAIL", where + " has two choices with the same id");
  if (!choiceIds.includes(question.answer)) report("FAIL", where + "'s answer isn't one of its choices");
  choices.forEach((choice) => {
    if (!choice.explanation) report("FAIL", where + " choice " + choice.id + " has no explanation");
  });
  const texts = choices.map((choice) => (choice.text || "").trim().toLowerCase());
  if (new Set(texts).size !== texts.length) report("FAIL", where + " has two choices with the same text");
  if (!question.source || !sourceIds.has(question.source.id)) report("FAIL", where + " cites a source that doesn't exist: " + (question.source && question.source.id));
  if (!question.review) report("WARN", where + " has no review status");
  if (question.exhibit) checkExhibit(question.exhibit, where);
}

// Checks a question's exhibit: it carries the practice-example label every made-up AI text
// must have (CLAUDE.md), and each line has a speaker (You or AI) and some words.
function checkExhibit(exhibit, where) {
  const label = "Practice example written by our team, not a live AI.";
  if (exhibit.label !== label) report("FAIL", where + "'s exhibit is missing the label \"" + label + "\"");
  const lines = Array.isArray(exhibit.lines) ? exhibit.lines : [];
  if (!lines.length) report("FAIL", where + "'s exhibit has no lines");
  lines.forEach((line, index) => {
    if (line.speaker !== "You" && line.speaker !== "AI") report("FAIL", where + "'s exhibit line " + (index + 1) + " needs the speaker You or AI");
    if (!String(line.text || "").trim()) report("FAIL", where + "'s exhibit line " + (index + 1) + " is empty");
  });
}

// Checks the quiz numbers agree: 10 questions a try, a pass mark of 8, saved scores out of 10,
// and storage.js's backup pass mark. Old wording like "4 of 5" left in a page is a warning.
function checkQuizSettings() {
  if (QUIZ_LENGTH !== 10) report("FAIL", "QUIZ_LENGTH in js/quiz.js is " + QUIZ_LENGTH + ", not 10");
  if (PASSING_SCORE !== 8) report("FAIL", "PASSING_SCORE in js/progress.js is " + PASSING_SCORE + ", not 8 (of 10)");
  if (QUIZ_OUT_OF !== QUIZ_LENGTH) report("FAIL", "QUIZ_OUT_OF in js/storage.js (" + QUIZ_OUT_OF + ") doesn't match QUIZ_LENGTH (" + QUIZ_LENGTH + ")");
  const backup = read("js/storage.js").match(/PASSING_SCORE : (\d+)/);
  if (!backup || Number(backup[1]) !== PASSING_SCORE) report("FAIL", "The backup pass mark in js/storage.js doesn't match PASSING_SCORE");
  if (!read("help.html").includes(PASSING_SCORE + " of " + QUIZ_LENGTH)) report("FAIL", "help.html doesn't state the pass mark as " + PASSING_SCORE + " of " + QUIZ_LENGTH);
  const stale = /\b4 of 5\b|Best " \+ best \+ " of 5|"5 questions|Five questions on this module|Pass with 4\b/;
  htmlPages.concat(jsFiles).forEach((file) => {
    read(file).split("\n").forEach((line, index) => {
      if (/^\s*(\/\/|\*)/.test(line)) return;  // comments may describe the old quiz
      if (stale.test(line)) report("WARN", file + ":" + (index + 1) + " still words the quiz as 5 questions or a pass with 4");
    });
  });
  report("OK", "Quiz settings: " + QUIZ_LENGTH + " questions a try, pass with " + PASSING_SCORE + ", saved scores out of " + QUIZ_OUT_OF);
}

/* ---------- 2. Links ---------- */

// True if a local address (without its ?query or #hash) points to a real file.
function localTargetExists(fromFile, address) {
  const clean = address.split("#")[0].split("?")[0];
  if (!clean) return true;
  return fs.existsSync(path.join(ROOT, path.dirname(fromFile), decodeURIComponent(clean)));
}

// True for addresses that leave the site or aren't files at all.
function isExternal(address) {
  return /^(https?:|mailto:|tel:|data:|#|javascript:|blob:)/i.test(address) || address.includes("${");
}

// Checks every href and src in the pages, every url() in the CSS and every page address in the scripts.
function checkLinks() {
  let checked = 0;
  htmlPages.forEach((page) => {
    const html = read(page);
    for (const match of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      const address = match[1].replace(/&amp;/g, "&");
      if (isExternal(address)) continue;
      checked += 1;
      if (!localTargetExists(page, address)) report("FAIL", page + " links to a missing file: " + address);
    }
    const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), (match) => match[1]);
    ids.filter((id, index) => ids.indexOf(id) !== index).forEach((id) => report("FAIL", page + " uses the id \"" + id + "\" more than once"));
  });
  cssFiles.forEach((file) => {
    for (const match of read(file).matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      if (isExternal(match[1])) continue;
      if (/^(#|%23)/.test(match[1])) continue;   // url(#id) points inside an SVG (like the paint's filters), not to a file
      checked += 1;
      if (!localTargetExists(file, match[1])) report("FAIL", file + " points to a missing file: " + match[1]);
    }
  });
  // Page and picture addresses written inside scripts, like "learn.html" or "assets/ember/body.webp".
  jsFiles.forEach((file) => {
    for (const match of read(file).matchAll(/["'`]((?:[a-z0-9-]+\.html)|(?:assets\/[^"'`\s]+\.(?:webp|png|svg|jpg)))(?:[?#][^"'`]*)?["'`]/gi)) {
      checked += 1;
      if (!fs.existsSync(path.join(ROOT, match[1]))) report("FAIL", file + " points to a missing file: " + match[1]);
    }
  });
  checkModuleAddresses();
  report("OK", checked + " local links and file references checked");
}

// Checks that every written-out module address, like module.html?id=foundations&step=lesson-2,
// names a real module and step.
function checkModuleAddresses() {
  htmlPages.concat(jsFiles).forEach((file) => {
    const text = read(file).replace(/&amp;/g, "&");
    for (const match of text.matchAll(/module\.html\?id=([a-z0-9-]+)(?:&step=([a-z0-9-]+))?/g)) {
      if (match[1] === "xyz") continue;  // the deliberate bad address in test T2
      const module = MODULES.find((item) => item.id === match[1]);
      if (!module) { report("FAIL", file + " links to a module that doesn't exist: " + match[0]); continue; }
      const step = match[2];
      if (step && step !== "quiz" && step !== "activity" && !module.lessons.some((lesson) => lesson.id === step)) {
        report("FAIL", file + " links to a step that doesn't exist: " + match[0]);
      }
    }
  });
  // Toolkit cards point to lessons by module and step id.
  (course.WORKFLOWS || []).forEach((card) => {
    const link = card.lesson;
    if (!link || typeof link !== "object") return;
    const module = MODULES.find((item) => item.id === link.module);
    const step = link.step || link.lesson;
    if (!module || (step && !["quiz", "activity"].includes(step) && !module.lessons.some((lesson) => lesson.id === step))) {
      report("FAIL", "Toolkit card " + card.id + " points to a lesson that doesn't exist");
    }
  });
}

/* ---------- 3. Safety and the hard rules ---------- */

// Looks for code and content the team's rules forbid.
function checkSafety() {
  const banned = [
    { pattern: /\.innerHTML\b|\.outerHTML\s*=|insertAdjacentHTML|document\.write\(/, why: "writes HTML from a string (use textContent)" },
    { pattern: /(^|[^.\w])eval\(|new Function\(/, why: "runs text as code" },
    { pattern: /localStorage\.clear\(/, why: "would erase other sites' data too" }
  ];
  jsFiles.forEach((file) => {
    read(file).split("\n").forEach((line, index) => {
      if (/^\s*(\/\/|\*)/.test(line)) return;  // comments may name the rule
      banned.forEach((rule) => {
        if (rule.pattern.test(line)) report("FAIL", file + ":" + (index + 1) + " " + rule.why);
      });
    });
  });
  const outside = /<script[^>]+src="https?:|<link[^>]+href="https?:\/\/[^"]+\.css|fonts\.googleapis|googletagmanager|google-analytics|@import\s+url\(["']?https?:/i;
  htmlPages.concat(cssFiles).forEach((file) => {
    if (outside.test(read(file))) report("FAIL", file + " loads a script, stylesheet, font or tracker from another site");
  });
  htmlPages.forEach((page) => {
    const html = read(page);
    if (!/<html[^>]+lang="/.test(html)) report("FAIL", page + " has no lang attribute");
    if (!/<title>[^<]+<\/title>/.test(html)) report("FAIL", page + " has no title");
    if (!/name="viewport"/.test(html)) report("WARN", page + " has no viewport tag");
    for (const match of html.matchAll(/<img\b[^>]*>/g)) {
      if (!/\salt="/.test(match[0])) report("FAIL", page + " has an image with no alt text: " + match[0].slice(0, 60));
    }
  });
  // Identity rule: no named school, district or county in anything we publish. Generic
  // phrases like "a high school student" are fine; a capitalized name before "High School" isn't.
  const identity = /[A-Z][a-z]+ (High|Middle|Elementary) School|School District|\bCounty\b|\bISD\b/;
  const allowed = /HS General|HS - /;
  const published = htmlPages.concat(jsFiles, cssFiles, listFiles("documentation"), ["README.md"]);
  published.forEach((file) => {
    if (!/\.(html|js|css|md)$/.test(file)) return;
    read(file).split("\n").forEach((line, index) => {
      if (identity.test(line) && !allowed.test(line)) {
        report("WARN", file + ":" + (index + 1) + " mentions a school or place word; check it isn't identifying");
      }
    });
  });
  report("OK", "Safety and identity scan finished");
}

/* ---------- 4. Saving and XP ---------- */

// Builds a fake browser storage that can also refuse to save.
function makeFakeStorage(options) {
  const data = new Map(Object.entries(options.start || {}));
  return {
    getItem(key) { if (options.blocked) throw new Error("blocked"); return data.has(key) ? data.get(key) : null; },
    setItem(key, value) { if (options.blocked || options.full) throw new Error("blocked"); data.set(key, String(value)); },
    removeItem(key) { if (options.blocked) throw new Error("blocked"); data.delete(key); },
    key(index) { return Array.from(data.keys())[index] || null; },
    get length() { return data.size; },
    dump() { return Object.fromEntries(data); }
  };
}

// Loads storage.js and progress.js with a fake localStorage, so their rules can be tested.
function loadSaving(start, options) {
  const sandbox = loadCourse();
  const local = makeFakeStorage({ start: start || {}, ...(options || {}) });
  sandbox.localStorage = local;
  sandbox.sessionStorage = makeFakeStorage({});
  const names = "loadState getXP getMaxXP getStage hasFinalBadge recordLessonComplete recordQuizScore recordLessonBonus takeStorageMessage resetProgress".split(" ");
  vm.runInContext(read("js/storage.js") + "\n;" + read("js/progress.js") + "\n;"
    + names.map((name) => "this." + name + " = " + name + ";").join(" "), sandbox, { filename: "saving" });
  sandbox.fakeLocal = local;
  return sandbox;
}

// Runs one saving test and reports whether it held.
function expect(name, test) {
  try {
    const outcome = test();
    if (outcome === true) report("OK", "Saving: " + name);
    else report("FAIL", "Saving: " + name + (typeof outcome === "string" ? " (" + outcome + ")" : ""));
  } catch (error) {
    report("FAIL", "Saving: " + name + " crashed: " + error.message);
  }
}

// A saved record with every lesson, activity and quiz finished.
function finishedEverything() {
  return {
    version: 1,
    completedLessons: MODULES.flatMap((module) => module.lessons.map((lesson) => module.id + "/" + lesson.id)),
    completedActivities: MODULES.filter((module) => module.activity).map((module) => module.id + "/" + module.activity.id),
    quizBest: Object.fromEntries(MODULES.map((module) => [module.id, 10])),
    quizOutOf: 10
  };
}

// A saved record from before quiz scores counted out of 10: no quizOutOf, scores out of 5.
function oldQuizRecord(moduleId, score) {
  return JSON.stringify({ version: 1, completedLessons: [], completedActivities: [], quizBest: { [moduleId]: score } });
}

// Tests the saving and XP rules against records a student's browser could really hold.
function checkSaving() {
  const key = "phoenixAI.v1";
  const firstModule = MODULES[0];
  const firstLesson = firstModule.lessons[0];
  const firstLessonKey = firstModule.id + "/" + firstLesson.id;

  expect("a lesson finished twice earns XP once", () => {
    const s = loadSaving();
    s.recordLessonComplete(firstModule.id, firstLesson.id);
    s.recordLessonComplete(firstModule.id, firstLesson.id);
    return s.getXP(s.loadState()) === 10 || "XP was " + s.getXP(s.loadState());
  });
  expect("a lower quiz retake keeps the best score and XP", () => {
    const s = loadSaving();
    s.recordQuizScore(firstModule.id, 10);
    s.recordQuizScore(firstModule.id, 6);
    const state = s.loadState();
    return (state.quizBest[firstModule.id] === 10 && s.getXP(state) === 50) || "best " + state.quizBest[firstModule.id] + ", XP " + s.getXP(state);
  });
  expect("a passed quiz (8 of 10) still earns 50 XP, and 7 of 10 earns none", () => {
    const passed = loadSaving();
    passed.recordQuizScore(firstModule.id, 8);
    const notYet = loadSaving();
    notYet.recordQuizScore(firstModule.id, 7);
    const xp = [passed.getXP(passed.loadState()), notYet.getXP(notYet.loadState())];
    return (xp[0] === 50 && xp[1] === 0) || "XP " + xp.join(" and ");
  });
  expect("a new record starts with quiz scores out of 10", () => {
    const s = loadSaving();
    return s.loadState().quizOutOf === 10 || "quizOutOf " + s.loadState().quizOutOf;
  });
  expect("an old 4 of 5 becomes 8 of 10 and still counts as passed", () => {
    const s = loadSaving({ [key]: oldQuizRecord(firstModule.id, 4) });
    const state = s.loadState();
    const ok = state.quizBest[firstModule.id] === 8 && state.quizOutOf === 10 && s.getXP(state) === 50;
    return ok || "best " + state.quizBest[firstModule.id] + ", XP " + s.getXP(state);
  });
  expect("an old 3 of 5 becomes 6 of 10 and still isn't passed", () => {
    const s = loadSaving({ [key]: oldQuizRecord(firstModule.id, 3) });
    const state = s.loadState();
    return (state.quizBest[firstModule.id] === 6 && s.getXP(state) === 0) || "best " + state.quizBest[firstModule.id] + ", XP " + s.getXP(state);
  });
  expect("an old 5 of 5 becomes 10 of 10, capped at 10", () => {
    const s = loadSaving({ [key]: JSON.stringify({ version: 1, quizBest: { [firstModule.id]: 5, [MODULES[1].id]: 9 } }) });
    const best = s.loadState().quizBest;
    return (best[firstModule.id] === 10 && best[MODULES[1].id] === 10) || JSON.stringify(best);
  });
  expect("the quiz upgrade is saved once and never doubles again", () => {
    const first = loadSaving({ [key]: oldQuizRecord(firstModule.id, 4) });
    first.loadState();
    first.loadState();   // a second load in the same visit
    const saved = first.fakeLocal.dump()[key];
    const later = loadSaving({ [key]: saved });   // a later visit reads the upgraded record
    const best = later.loadState().quizBest[firstModule.id];
    const stored = JSON.parse(later.fakeLocal.dump()[key]);
    const ok = best === 8 && stored.quizOutOf === 10 && stored.quizBest[firstModule.id] === 8;
    return ok || "best " + best + ", stored " + JSON.stringify(stored.quizBest);
  });
  expect("the first-try bonus is saved once per lesson", () => {
    const s = loadSaving();
    s.recordLessonBonus(firstModule.id, firstLesson.id, 3);
    s.recordLessonBonus(firstModule.id, firstLesson.id, 3);
    return s.getXP(s.loadState()) === 6 || "XP was " + s.getXP(s.loadState());
  });
  expect("damaged JSON starts fresh with a message and no crash", () => {
    const s = loadSaving({ [key]: "{bad" });
    const state = s.loadState();
    return (state.completedLessons.length === 0 && s.takeStorageMessage() !== "") || "no fresh start or no message";
  });
  expect("a damaged record is kept as a copy instead of being erased", () => {
    const s = loadSaving({ [key]: "{bad" });
    s.loadState();
    const kept = Object.entries(s.fakeLocal.dump()).some(([name, value]) => name !== key && value === "{bad");
    return kept || "the damaged record was overwritten with no copy kept";
  });
  expect("a record with wrong types is repaired, keeping valid progress", () => {
    const record = { version: 1, completedLessons: [firstLessonKey, 42, null], completedActivities: "oops", quizBest: { [firstModule.id]: "5", fake: 9 }, seen: "x", settings: null, profile: { dailyGoal: "lots" }, days: [], bonus: { [firstLessonKey]: -4 } };
    const s = loadSaving({ [key]: JSON.stringify(record) });
    const state = s.loadState();
    const ok = state.completedLessons.length === 1 && Array.isArray(state.completedActivities)
      && state.seen && typeof state.seen === "object" && Array.isArray(state.seen.badges)
      && s.getXP(state) === 60;   // lesson 1.1 (10) plus an old 5-of-5 pass saved as the text "5", now 10 of 10 (50)
    return ok || "XP " + s.getXP(state) + ", state " + JSON.stringify(state).slice(0, 200);
  });
  expect("unknown lesson ids from an older version earn no XP", () => {
    const s = loadSaving({ [key]: JSON.stringify({ version: 1, completedLessons: ["old-module/lesson-9"], completedActivities: [], quizBest: {} }) });
    return s.getXP(s.loadState()) === 0;
  });
  expect("blocked storage still works for the visit, with a message", () => {
    const s = loadSaving({}, { blocked: true });
    s.recordLessonComplete(firstModule.id, firstLesson.id);
    return (s.getXP(s.loadState()) === 10 && s.takeStorageMessage() !== "") || "XP " + s.getXP(s.loadState());
  });
  expect("a full storage quota keeps progress in memory", () => {
    const s = loadSaving({}, { full: true });
    s.recordLessonComplete(firstModule.id, firstLesson.id);
    return s.getXP(s.loadState()) === 10;
  });
  expect("reset clears only this site's record", () => {
    const s = loadSaving({ [key]: JSON.stringify(finishedEverything()), "another.site": "keep" });
    s.resetProgress();
    const dump = s.fakeLocal.dump();
    return (!(key in dump) && dump["another.site"] === "keep") || JSON.stringify(Object.keys(dump));
  });
  expect("finishing everything gives exactly the course maximum, before bonus", () => {
    const s = loadSaving({ [key]: JSON.stringify(finishedEverything()) });
    return s.getXP(s.loadState()) === s.getMaxXP() || s.getXP(s.loadState()) + " vs " + s.getMaxXP();
  });
  expect("Ember reaches Phoenix only when the whole course is finished", () => {
    const record = finishedEverything();
    record.completedLessons.pop();  // one lesson left, but plenty of bonus XP
    record.bonus = Object.fromEntries(record.completedLessons.map((id) => [id, 5]));
    const s = loadSaving({ [key]: JSON.stringify(record) });
    const state = s.loadState();
    return s.getStage(state).number < 5 || "Phoenix at " + s.getXP(state) + " XP with a lesson unfinished";
  });
  expect("a finished course is a Phoenix", () => {
    const s = loadSaving({ [key]: JSON.stringify(finishedEverything()) });
    return s.getStage(s.loadState()).number === 5;
  });
}

/* ---------- 5. Honesty counters ---------- */

// Counts what still needs a human: DRAFT markers, unchecked sources and draft questions.
function countOpenWork() {
  let drafts = 0;
  htmlPages.concat(jsFiles).forEach((file) => { drafts += (read(file).match(/DRAFT/g) || []).length; });
  const unchecked = SOURCES.filter((source) => !source.checked).length;
  const draftQuestions = QUESTIONS.filter((question) => question.review !== "approved").length;
  report(drafts ? "WARN" : "OK", drafts + " DRAFT markers in pages and scripts (a search for DRAFT must find nothing before submission)");
  report(unchecked ? "WARN" : "OK", unchecked + " of " + SOURCES.length + " sources not yet checked by a student");
  report(draftQuestions ? "WARN" : "OK", draftQuestions + " of " + QUESTIONS.length + " quiz questions not yet reviewed by a student");
  if (!course.SITE_CONFIG.teamId) report("WARN", "The team ID in js/config.js is still empty");
}

console.log("Flare Academy self-check\n");
checkCourseData();
checkQuizSettings();
checkLinks();
checkSafety();
checkSaving();
countOpenWork();
console.log("\n" + results.fail + " FAIL, " + results.warn + " WARN, " + results.ok + " OK");
process.exitCode = results.fail ? 1 : 0;
