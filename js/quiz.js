// quiz.js: the module quiz, one calm question at a time. Each try draws 10 questions
// from the module's bank: one from each lesson, then more at random. The learner picks
// an answer and presses Check answer, which locks only that answer; a short explanation
// appears right under the choices. Finish quiz saves the try and shows the result.
// Pass with 8 of 10. The best score is kept, and retakes are unlimited. No timer.
// A hint can rule out one wrong answer per question; the score stays the same, but that
// question no longer counts toward "in a row". The result lists every question in a recap.
// Once the quiz is passed, an optional challenge round offers 3 harder questions: each one
// right on its first try ever earns 5 XP, and they never change the quiz score.
// Ember stays out of the quiz (see documentation/look-and-motion.md). Owner: Member B.

const QUIZ_LENGTH = 10;   // keep QUIZ_OUT_OF in storage.js the same number
const QUIZ_ATTEMPT_VERSION = 3;   // 3 added hints; attempts saved by versions 1 and 2 still load
const QUIZ_NUDGE_LINE = "Pick one answer first, then press Check answer.";
const QUIZ_HINT_COST = "Your score stays the same, but this question won’t count toward your streak.";

let quiz = null;   // the quiz on screen: its area, module, step, attempt, the parts of its card and any challenge round

/* ---------- The question bank ---------- */

// Shuffles a copy of a list into random order.
function shuffle(list) {
  const copy = list.slice();
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

// Lists a module's quiz questions from the bank (QUESTIONS, filled by the js/content files).
// Challenge questions are left out, so a quiz never draws them.
function getModuleQuestions(moduleId) {
  if (typeof QUESTIONS === "undefined") return [];
  return QUESTIONS.filter((question) => question.module === moduleId && !question.challenge);
}

// Lists a module's challenge questions (challenge: true), in the order the bank gives them.
function getChallengeQuestions(moduleId) {
  if (typeof QUESTIONS === "undefined") return [];
  return QUESTIONS.filter((question) => question.module === moduleId && question.challenge === true);
}

// Finds one question by its id.
function findQuestion(questionId) {
  return QUESTIONS.find((question) => question.id === questionId) || null;
}

// Finds one choice of a question by its id.
function findChoice(question, choiceId) {
  return question.choices.find((choice) => choice.id === choiceId) || null;
}

// Draws QUIZ_LENGTH question ids: one from each lesson, then more from the rest, in random order.
function drawQuiz(moduleId) {
  const bank = getModuleQuestions(moduleId);
  const picked = [];
  const module = MODULES.find((item) => item.id === moduleId);
  (module ? module.lessons.map((lesson) => lesson.id) : []).forEach((lessonId) => {
    const fromLesson = shuffle(bank.filter((question) => question.lesson === lessonId));
    if (fromLesson.length && picked.length < QUIZ_LENGTH) picked.push(fromLesson[0]);
  });
  shuffle(bank.filter((question) => !picked.includes(question)))
    .slice(0, QUIZ_LENGTH - picked.length)
    .forEach((question) => picked.push(question));
  return shuffle(picked).map((question) => question.id);
}

/* ---------- The attempt in progress (kept for this tab only) ---------- */

// The session-storage key for a module's quiz attempt.
function quizKey(moduleId) {
  return SESSION_PREFIX + "quiz." + moduleId;
}

// Makes a fresh attempt: QUIZ_LENGTH new questions, nothing picked, checked or hinted yet.
// hints maps a question id to the wrong choice its hint ruled out.
function createAttempt(moduleId) {
  return { version: QUIZ_ATTEMPT_VERSION, ids: drawQuiz(moduleId), index: 0, selected: {}, checked: {}, hints: {}, finished: false };
}

// True for a plain { key: value } object (not null and not a list).
function isQuizRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

// Turns a saved attempt (new or older shape) into the current shape, or null if it's damaged.
// Older attempts saved { ids, answers, index }: their picked answers come back unchecked.
// Attempts saved before hints existed (version 2) come back with no hints used.
// An attempt from the old 5-question quiz has the wrong length, so it starts fresh.
function normalizeAttempt(saved) {
  if (!saved || !Array.isArray(saved.ids) || saved.ids.length !== QUIZ_LENGTH) return null;
  if (!saved.ids.every((id) => findQuestion(id) && !findQuestion(id).challenge)) return null;
  const attempt = { version: QUIZ_ATTEMPT_VERSION, ids: saved.ids.slice(), index: 0, selected: {}, checked: {}, hints: {}, finished: Boolean(saved.finished) };
  const picks = isQuizRecord(saved.selected) ? saved.selected : (isQuizRecord(saved.answers) ? saved.answers : {});
  const hints = isQuizRecord(saved.hints) ? saved.hints : {};
  saved.ids.forEach((id) => {
    const question = findQuestion(id);
    if (picks[id] && findChoice(question, picks[id])) attempt.selected[id] = picks[id];
    if (isQuizRecord(saved.checked) && saved.checked[id] && findChoice(question, saved.checked[id])) {
      attempt.checked[id] = saved.checked[id];
      attempt.selected[id] = saved.checked[id];
    }
    const ruledOut = hints[id];
    if (ruledOut && ruledOut !== question.answer && ruledOut !== attempt.checked[id] && findChoice(question, ruledOut)) {
      attempt.hints[id] = ruledOut;
      if (attempt.selected[id] === ruledOut) delete attempt.selected[id];   // a ruled-out answer can't stay picked
    }
  });
  const savedIndex = Number.isInteger(saved.index) ? Math.min(Math.max(saved.index, 0), QUIZ_LENGTH - 1) : 0;
  attempt.index = Math.min(savedIndex, firstUncheckedIndex(attempt));
  return attempt.finished ? null : attempt;
}

// Loads the attempt in progress, so a refresh keeps the same questions and checked answers.
function loadAttempt(moduleId) {
  try {
    return normalizeAttempt(JSON.parse(sessionStorage.getItem(quizKey(moduleId))));
  } catch (error) {
    return null;   // nothing saved, or session storage is blocked
  }
}

// Saves the attempt in progress for this tab. A challenge round isn't kept: each of its
// first tries is saved for good the moment it's checked (recordChallengeAnswer).
function saveAttempt() {
  if (!quiz.attempt || quiz.attempt.challenge) return;
  try {
    sessionStorage.setItem(quizKey(quiz.module.id), JSON.stringify(quiz.attempt));
  } catch (error) {
    // Session storage is blocked; the quiz still works until the page is refreshed.
  }
}

// Clears the attempt once it's finished.
function clearAttempt() {
  try {
    sessionStorage.removeItem(quizKey(quiz.module.id));
  } catch (error) {
    // Nothing to clear.
  }
}

// Counts the questions whose answers are checked and locked.
function countChecked(attempt) {
  return attempt.ids.filter((id) => attempt.checked[id]).length;
}

// Finds the first question not checked yet (or the last one when all are checked).
function firstUncheckedIndex(attempt) {
  const index = attempt.ids.findIndex((id) => !attempt.checked[id]);
  return index === -1 ? attempt.ids.length - 1 : index;
}

// Counts the checked answers that were right.
function countRight(attempt) {
  return attempt.ids.filter((id) => attempt.checked[id] === findQuestion(id).answer).length;
}

/* ---------- Starting the quiz ---------- */

// Starts the quiz step (lesson-player.js calls this): shows the start screen.
function renderQuiz(area, module, step) {
  quiz = { area, module, step, attempt: loadAttempt(module.id), parts: null, finishing: false, challenge: null };
  showQuizStart();
}

// Puts one screen into the quiz area and moves focus to its heading.
function showQuizScreen(screen, heading) {
  quiz.area.replaceChildren(screen);
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  if (screen.getBoundingClientRect().top < 0) screen.scrollIntoView({ block: "start" });
}

// The start screen, as one card tinted in the unit's colour: the unit's tile and title, four
// facts (questions, the pass mark, your best, the XP), what it covers and how checking works
// side by side, then one button.
function showQuizStart() {
  setResultGuide("", "", "");   // back at the start: no verdict left over from a question
  const state = loadState();
  const module = quiz.module;
  const best = state.quizBest[module.id];
  const passed = hasPassedQuiz(state, module.id);
  const attempt = quiz.attempt;

  const screen = makeElement("section", "quiz-card quiz-start");
  screen.style.setProperty("--quiz-a", "var(--unit-" + module.number + "-a)");
  const heading = makeElement("h2", "quiz-start-title");
  heading.append(makeElement("span", "quiz-start-kicker", "Unit " + module.number + " quiz"), makeElement("span", "", module.title));
  heading.id = "quiz-start-title";
  screen.setAttribute("aria-labelledby", heading.id);
  const top = makeElement("div", "quiz-start-top");
  if (typeof makeUnitIcon === "function") top.append(makeUnitIcon(module, "unit-icon-lg"));
  top.append(heading);
  // DRAFT: rewrite in our own words
  const lead = makeElement("p", "quiz-start-lead", "There’s no timer, and you can retake it as often as you like.");
  const facts = makeElement("div", "quiz-start-facts");
  facts.append(buildQuizCovers(module), buildQuizHow(module));
  screen.append(top, lead, buildQuizSpecs(best, passed), facts);

  const actions = makeElement("div", "quiz-start-actions");
  actions.append(makeButton("button button-primary", attempt ? "Resume quiz" : (passed ? "Retake quiz" : "Start quiz"), attempt ? resumeAttempt : startAttempt));
  if (attempt) actions.append(makeElement("p", "quiz-resume-note", "Saved on question " + (attempt.index + 1) + " of " + QUIZ_LENGTH + ", with " + countChecked(attempt) + " checked."));
  else if (passed) {
    actions.append(makeNextQuietLink(getQuizNextAction()));
    if (getChallengeQuestions(module.id).length) actions.append(makeButton("button button-quiet", getChallengeButtonLabel(state, module.id), startChallenge));
  }
  screen.append(actions);

  showQuizScreen(screen, heading);
  if (typeof setPhoenixState === "function") setPhoenixState("idle");
}

// Makes one fact tile: a big value over a small label.
function makeQuizSpec(value, label, kind) {
  const item = makeElement("li", "quiz-spec");
  if (kind) item.dataset.kind = kind;
  item.append(makeElement("strong", "quiz-spec-value", value), makeElement("span", "quiz-spec-label", label));
  return item;
}

// The "your best" fact: "None yet" before a first try, then the best score (green once passed).
function makeBestSpec(best, passed) {
  if (best === undefined) return makeQuizSpec("None yet", "your best", "empty");
  return makeQuizSpec(best + "/" + QUIZ_LENGTH, "your best", passed ? "passed" : "");
}

// The four facts: how many questions, the pass mark, your best score so far, and the XP the
// first pass earns (or "Passed" once you have).
function buildQuizSpecs(best, passed) {
  const list = makeElement("ul", "quiz-specs");
  list.setAttribute("aria-label", "This quiz at a glance");
  list.append(
    makeQuizSpec(String(QUIZ_LENGTH), "questions"),
    makeQuizSpec(String(PASSING_SCORE), "right to pass"),
    makeBestSpec(best, passed),
    passed ? makeQuizSpec("Passed", "XP earned", "passed") : makeQuizSpec("+" + XP_PER_QUIZ_PASS + " XP", "first pass", "xp")
  );
  return list;
}

// What the quiz covers: the module's lessons as soft rows, numbered like the path ("1.2").
function buildQuizCovers(module) {
  const box = makeElement("div", "quiz-start-box");
  const list = makeElement("ul", "quiz-start-list");
  module.lessons.forEach((lesson, index) => {
    const item = makeElement("li");
    item.append(makeElement("span", "quiz-start-number", module.number + "." + (index + 1)), makeElement("span", "", lesson.title));
    list.append(item);
  });
  box.append(makeElement("h3", "quiz-start-subhead", "What it covers"), list);
  return box;
}

// How checking works, in three steps, and where the questions come from.
function buildQuizHow(module) {
  const box = makeElement("div", "quiz-start-box");
  const list = makeElement("ol", "quiz-start-steps");
  // DRAFT: rewrite in our own words
  ["Pick the answer you think is right.", "Press Check answer. Your choice locks.", "Read why, then go on."].forEach((text) => list.append(makeElement("li", "", text)));
  const bank = makeElement("p", "quiz-start-bank", "Each try draws " + QUIZ_LENGTH + " of this unit’s " + getModuleQuestions(module.id).length + " questions.");
  box.append(makeElement("h3", "quiz-start-subhead", "How it works"), list, bank);
  return box;
}

// Draws a fresh set of questions and shows the first one.
function startAttempt() {
  quiz.attempt = createAttempt(quiz.module.id);
  quiz.finishing = false;
  saveAttempt();
  buildQuestionScreen();
  showQuestion(0, { focus: true });
}

// Picks up the saved attempt at its saved question, with its checked answers and feedback.
function resumeAttempt() {
  quiz.finishing = false;
  buildQuestionScreen();
  showQuestion(quiz.attempt.index, { focus: true });
}

/* ---------- One question at a time ---------- */

// Builds the question screen once: status, question, the hint, the explanation panel and the
// actions. Moving between questions refills these parts, so the screen itself stays put.
// A challenge round uses the same screen with its own chip in place of the streak and no hint.
function buildQuestionScreen() {
  const screen = makeElement("section", "quiz-card quiz-asking");
  screen.setAttribute("aria-labelledby", "quiz-question-title");
  const isChallenge = Boolean(quiz.attempt.challenge);
  if (isChallenge) screen.dataset.round = "challenge";

  const status = makeElement("div", "quiz-status");
  const count = makeElement("p", "quiz-count");
  const steps = makeElement("ol", "quiz-steps");
  steps.setAttribute("aria-label", isChallenge ? "Challenge progress" : "Quiz progress");
  quiz.attempt.ids.forEach(() => steps.append(makeElement("li", "quiz-step")));
  const streak = makeElement("p", "quiz-streak");
  streak.hidden = true;
  if (typeof makeIcon === "function") streak.append(makeIcon("fire", "quiz-streak-icon"));
  streak.append(makeElement("span", "quiz-streak-number", "0"), makeElement("span", "", " in a row"));
  const chip = makeElement("p", "quiz-streak quiz-challenge-chip");
  chip.hidden = !isChallenge;
  if (typeof makeIcon === "function") chip.append(makeIcon("bolt", "quiz-challenge-chip-icon"));
  chip.append(makeElement("span", "quiz-challenge-chip-text"));
  const top = makeElement("div", "quiz-status-top");
  top.append(count, streak, chip);
  status.append(top, steps);

  const form = makeElement("form", "quiz-form");
  form.noValidate = true;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    runPrimaryAction();
  });
  const group = makeElement("fieldset", "quiz-question");

  // The hint: a quiet button, and once used a note in its place, with what it costs underneath
  const hintRow = makeElement("div", "quiz-hint-row");
  const hintButton = makeButton("button button-quiet button-small quiz-hint", "Hint: rule out one", useHint);
  const hintCost = makeElement("p", "quiz-hint-cost", QUIZ_HINT_COST);
  hintCost.id = "quiz-hint-cost";
  hintButton.setAttribute("aria-describedby", hintCost.id);
  const hintNote = makeElement("p", "quiz-hint-note");
  hintRow.append(hintButton, hintNote, hintCost);
  hintRow.hidden = isChallenge;

  const feedback = makeElement("div", "quiz-feedback");
  feedback.dataset.kind = "waiting";
  const bubble = makeElement("div", "quiz-bubble");
  const bubbleTitle = makeElement("p", "quiz-bubble-title");
  const bubbleText = makeElement("p", "quiz-bubble-text");
  const bubbleMore = makeElement("p", "quiz-bubble-more");
  bubble.append(bubbleTitle, bubbleText, bubbleMore);
  feedback.append(bubble);

  const actions = makeElement("div", "quiz-actions");
  const previous = makeButton("button button-quiet quiz-previous", "Previous", goToPreviousQuestion);
  const primary = makeElement("button", "button button-primary quiz-primary", "Check answer");
  primary.type = "submit";
  actions.append(previous, primary);
  form.append(group, hintRow, feedback, actions);

  const announcer = makeElement("p", "visually-hidden");
  announcer.setAttribute("aria-live", "polite");
  screen.append(status, form, announcer);
  quiz.parts = { screen, count, streak, chip, steps, group, hintRow, hintButton, hintNote, hintCost, feedback, bubble, bubbleTitle, bubbleText, bubbleMore, previous, primary, announcer };
}

// Shows one question. Moving to another question plays the old one out and the new one in
// (options.direction: 1 for Continue, -1 for Previous); the first one simply appears.
function showQuestion(index, options) {
  const parts = quiz.parts;
  const direction = options && options.direction;
  if (quiz.leaving) quiz.leaving.finish();   // a fast second press skips straight to the next question
  if (direction && parts.screen.isConnected && quizMotionAllowed() && parts.group.animate) {
    quiz.leaving = parts.group.animate([
      { opacity: 1, transform: "none", filter: "blur(0)" },
      { opacity: 0, transform: "translateX(" + (direction > 0 ? -20 : 20) + "px)", filter: "blur(3px)" }
    ], { duration: 140, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "forwards" });
    const swap = () => { clearTimeout(fallback); quiz.leaving = null; fillQuestion(index, options); };
    const fallback = setTimeout(() => { if (quiz.leaving) quiz.leaving.finish(); }, 400);   // if the page's clock is paused, swap anyway
    quiz.leaving.onfinish = swap;
    return;
  }
  fillQuestion(index, options);
}

// True unless the device asks for reduced motion or the student turned animations off.
function quizMotionAllowed() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// Puts one question on the card. A checked question comes back locked with its original
// feedback, and nothing is replayed: no pose, no announcement.
function fillQuestion(index, options) {
  const attempt = quiz.attempt;
  const parts = quiz.parts;
  attempt.index = index;
  saveAttempt();
  const question = findQuestion(attempt.ids[index]);
  const checkedId = attempt.checked[question.id];

  parts.count.textContent = (attempt.challenge ? "Challenge question " : "Question ") + (index + 1) + " of " + attempt.ids.length;
  fillQuestionGroup(question, checkedId);
  playQuestionEntry(options && options.direction);
  if (checkedId) showFeedback(addChallengeNote(buildQuizFeedback(question, checkedId), question.id), false);
  else showWaiting();
  updateQuizHint(question);
  updateQuizSteps();
  updateQuizActions();
  updateQuizStreak(false);
  updateChallengeChip(question);
  if (!parts.screen.isConnected) quiz.area.replaceChildren(parts.screen);
  if (options && options.focus) focusQuestionHeading();
  if (typeof setPhoenixState === "function") setPhoenixState(checkedId ? "idle" : "thinking");
}

// Slides the new question in from the side you're moving toward, with its answers following in turn.
function playQuestionEntry(direction) {
  const group = quiz.parts.group;
  group.getAnimations().forEach((animation) => animation.cancel());   // clears the finished exit
  delete group.dataset.enter;
  delete group.dataset.justChecked;
  if (!direction) return;
  group.querySelectorAll(".quiz-choice").forEach((row, order) => row.style.setProperty("--i", String(order)));
  void group.offsetWidth;   // lets the entrance play again
  group.dataset.enter = direction > 0 ? "forward" : "back";
}

// Fills the answer group: the question as its heading, then one row per choice.
function fillQuestionGroup(question, checkedId) {
  const group = quiz.parts.group;
  const legend = makeElement("legend", "quiz-legend");
  const heading = makeElement("h2", "quiz-question-title", question.text);
  heading.id = "quiz-question-title";
  heading.tabIndex = -1;
  legend.append(heading);
  const choices = makeElement("div", "quiz-choices");
  question.choices.forEach((choice) => choices.append(buildChoiceRow(question, choice, checkedId)));
  const exhibit = buildQuizExhibit(question);
  group.replaceChildren(...(exhibit ? [legend, exhibit, choices] : [legend, choices]));
  group.disabled = Boolean(checkedId);
  group.dataset.locked = String(Boolean(checkedId));
}

// Builds the exhibit some questions show above their answers: a short practice prompt or AI
// reply to judge, drawn like a chat, under the label every made-up AI answer carries.
// Returns null when the question has no exhibit.
function buildQuizExhibit(question) {
  const exhibit = question.exhibit;
  if (!exhibit || !Array.isArray(exhibit.lines) || !exhibit.lines.length) return null;
  const figure = makeElement("figure", "quiz-exhibit");
  figure.dataset.kind = exhibit.kind || "chat";
  const caption = makeElement("figcaption", "quiz-exhibit-label", exhibit.label || "Practice example written by our team, not a live AI.");
  const lines = makeElement("div", "quiz-exhibit-lines");
  exhibit.lines.forEach((line) => {
    const row = makeElement("div", "quiz-exhibit-line");
    row.dataset.speaker = line.speaker === "AI" ? "ai" : "you";
    row.append(makeElement("span", "quiz-exhibit-who", line.speaker === "AI" ? "AI" : "You"), makeElement("p", "quiz-exhibit-text", line.text));
    lines.append(row);
  });
  figure.append(caption, lines);
  return figure;
}

// Counts the right answers in a row up to the question on screen, for the streak chip.
// A question answered with a hint doesn't count, so it ends the run like a miss.
function countRightInARow(attempt) {
  let streak = 0;
  for (let index = attempt.index; index >= 0; index -= 1) {
    const question = findQuestion(attempt.ids[index]);
    const picked = question && attempt.checked[question.id];
    if (!picked) { if (index === attempt.index) continue; break; }
    if (picked !== question.answer || attempt.hints[question.id]) break;
    streak += 1;
  }
  return streak;
}

// Shows "3 in a row" beside the question count once two or more are right in a row; it pops
// once when the streak grows on a fresh check. A challenge round shows its XP chip instead.
function updateQuizStreak(fresh) {
  const chip = quiz.parts.streak;
  const streak = countRightInARow(quiz.attempt);
  chip.hidden = streak < 2 || Boolean(quiz.attempt.challenge);
  chip.querySelector(".quiz-streak-number").textContent = String(streak);
  if (fresh && streak >= 2 && quizMotionAllowed()) {
    delete chip.dataset.pop;
    void chip.offsetWidth;   // lets the pop play again for the next one in a row
    chip.dataset.pop = "true";
  }
}

// Builds one full-width answer tile around a native radio button. After checking, the
// tile says in words whether your pick was right ("Correct") or not ("Not quite").
// The answer a hint ruled out stays dimmed and can't be picked.
function buildChoiceRow(question, choice, checkedId) {
  const row = makeElement("label", "quiz-choice");
  const input = makeElement("input");
  input.type = "radio";
  input.name = "quiz-" + question.id;
  input.value = choice.id;
  input.checked = (checkedId || quiz.attempt.selected[question.id]) === choice.id;
  input.addEventListener("change", () => rememberPick(question.id, choice.id));
  row.append(input, makeElement("span", "quiz-choice-text", choice.text));

  if (checkedId) {
    const isAnswer = choice.id === question.answer;
    const isPick = choice.id === checkedId;
    row.dataset.result = isAnswer ? (isPick ? "right-pick" : "right") : (isPick ? "wrong-pick" : "other");
    const tagText = isAnswer ? (isPick ? "Correct" : "Correct answer") : (isPick ? "Not quite" : "");
    if (tagText) {
      const tag = makeElement("span", "quiz-choice-tag", tagText);
      if (typeof makeIcon === "function") tag.prepend(makeIcon(isAnswer ? "tick" : "cross", "tag-icon"));
      row.append(tag);
    }
  }
  if (quiz.attempt.hints[question.id] === choice.id) markRuledOut(row);
  return row;
}

// Marks the answer a hint ruled out: dimmed, crossed through, unpickable, and tagged
// "Ruled out" in words, which screen readers hear as part of the answer.
function markRuledOut(row) {
  const input = row.querySelector("input");
  row.dataset.ruledOut = "true";
  input.checked = false;
  input.disabled = true;
  row.append(makeElement("span", "quiz-choice-tag quiz-ruled-tag", "Ruled out"));
}

/* ---------- The hint: rule out one wrong answer ---------- */

// Picks one wrong answer for the hint to rule out: never the right one, and never the one
// you've picked, so the hint doesn't tell you whether your pick is right.
function pickHintChoice(question, pickedId) {
  const wrong = question.choices.filter((choice) => choice.id !== question.answer && choice.id !== pickedId);
  return wrong.length ? wrong[Math.floor(Math.random() * wrong.length)].id : null;
}

// Hint: rules out one wrong answer on the question on screen, once, and saves that in the
// attempt so a refresh keeps it. The score doesn't change; the streak and the recap note it.
function useHint() {
  const attempt = quiz.attempt;
  const question = findQuestion(attempt.ids[attempt.index]);
  if (attempt.challenge || attempt.checked[question.id] || attempt.hints[question.id]) return;
  const ruledOut = pickHintChoice(question, attempt.selected[question.id]);
  if (!ruledOut) return;
  attempt.hints[question.id] = ruledOut;
  saveAttempt();
  const input = quiz.parts.group.querySelector('input[value="' + ruledOut + '"]');
  if (input) markRuledOut(input.closest(".quiz-choice"));
  updateQuizHint(question);
  updateQuizSteps();
  focusFirstChoice();
  announceQuiz("Hint used. Ruled out: " + endSentence(findChoice(question, ruledOut).text) + " " + QUIZ_HINT_COST);
}

// Moves focus into the answers (your pick, or the first answer still open), so the next key press picks one.
function focusFirstChoice() {
  const inputs = Array.from(quiz.parts.group.querySelectorAll(".quiz-choice input")).filter((input) => !input.disabled);
  const target = inputs.find((input) => input.checked) || inputs[0];
  if (target) target.focus({ preventScroll: true });
}

// Shows the hint button on a question still open with no hint used, a note once a hint is
// used, and nothing on a checked question that had no hint. The challenge round has no hint.
function updateQuizHint(question) {
  const parts = quiz.parts;
  const attempt = quiz.attempt;
  const ruledOut = attempt.hints[question.id];
  const isOpen = !attempt.checked[question.id];
  parts.hintRow.hidden = Boolean(attempt.challenge) || (!isOpen && !ruledOut);
  parts.hintButton.hidden = Boolean(ruledOut) || !isOpen;
  parts.hintCost.hidden = !isOpen;
  parts.hintNote.hidden = !ruledOut;
  parts.hintRow.dataset.used = String(Boolean(ruledOut));
  parts.hintNote.textContent = ruledOut ? "Hint used: one wrong answer is ruled out." : "";
}

// Remembers the picked choice (not checked yet), so a refresh or Previous keeps it.
function rememberPick(questionId, choiceId) {
  if (quiz.attempt.checked[questionId]) return;
  quiz.attempt.selected[questionId] = choiceId;
  saveAttempt();
  if (quiz.parts.feedback.dataset.kind === "nudge") showWaiting();
}

// Moves focus to the question heading, so keyboard and screen reader users start there.
function focusQuestionHeading() {
  const heading = document.getElementById("quiz-question-title");
  if (!heading) return;
  if (quiz.parts.screen.getBoundingClientRect().top < 0) quiz.parts.screen.scrollIntoView({ block: "start" });
  heading.focus({ preventScroll: true });
}

// Marks the progress segments, one per question: right, missed, current or still open, and fills
// the top bar's progress (lesson-player.js) by how many answers are checked.
function updateQuizSteps() {
  const attempt = quiz.attempt;
  if (typeof setFocusProgress === "function") setFocusProgress(countChecked(attempt), attempt.ids.length);
  quiz.parts.steps.querySelectorAll(".quiz-step").forEach((item, index) => {
    const id = attempt.ids[index];
    const checkedId = attempt.checked[id];
    const result = checkedId ? (checkedId === findQuestion(id).answer ? "right" : "missed") : "open";
    item.dataset.result = result;
    if (index === attempt.index) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
    const words = { right: "checked, right", missed: "checked, missed", open: "not checked yet" };
    const hinted = attempt.hints[id] ? ", hint used" : "";
    item.replaceChildren(makeElement("span", "visually-hidden", "Question " + (index + 1) + ": " + words[result] + hinted + (index === attempt.index ? ", on screen" : "")));
  });
}

// Sets the actions: Previous (after question 1) and one primary button that reads
// Check answer, Next question, or Finish quiz (Finish challenge) once every answer is checked.
function updateQuizActions() {
  const attempt = quiz.attempt;
  const parts = quiz.parts;
  const id = attempt.ids[attempt.index];
  const finishLabel = attempt.challenge ? "Finish challenge" : "Finish quiz";
  parts.previous.hidden = attempt.index === 0;
  let label = "Check answer";
  if (attempt.checked[id]) {
    if (attempt.index < attempt.ids.length - 1) label = "Next question";
    else if (countChecked(attempt) === attempt.ids.length) label = finishLabel;
    else label = "Go to question " + (firstUncheckedIndex(attempt) + 1);
  }
  parts.primary.textContent = label;
  parts.primary.dataset.action = label === "Check answer" ? "check" : label === finishLabel ? "finish" : "next";
}

// Runs whatever the primary button says: check, next question or finish.
function runPrimaryAction() {
  const action = quiz.parts.primary.dataset.action;
  if (action === "check") checkAnswer();
  else if (action === "finish" && quiz.attempt.challenge) finishChallenge();
  else if (action === "finish") finishQuiz();
  else goToNextQuestion();
}

/* ---------- Checking one answer ---------- */

// Checks the picked answer: locks only this question, saves it, and shows why once.
function checkAnswer() {
  const attempt = quiz.attempt;
  const question = findQuestion(attempt.ids[attempt.index]);
  if (attempt.checked[question.id]) return;   // a repeated check changes nothing
  const picked = attempt.selected[question.id];
  if (!picked) {
    showWaiting(QUIZ_NUDGE_LINE);
    announceQuiz(QUIZ_NUDGE_LINE);
    return;
  }
  attempt.checked[question.id] = picked;
  saveAttempt();
  if (attempt.challenge) saveChallengeTry(question, picked);

  const feedback = addChallengeNote(buildQuizFeedback(question, picked), question.id);
  fillQuestionGroup(question, picked);
  quiz.parts.group.dataset.justChecked = "true";   // only a fresh check lets the explanation rise in
  showFeedback(feedback, true);
  updateQuizHint(question);
  updateQuizSteps();
  updateQuizActions();
  updateQuizStreak(true);
  updateChallengeChip(question);
  quiz.parts.feedback.scrollIntoView({ block: "nearest", behavior: quizMotionAllowed() ? "smooth" : "auto" });   // keeps the explanation clear of the bottom bar
  quiz.parts.primary.focus({ preventScroll: true });
  announceQuiz(feedback.announcement);
  if (typeof setPhoenixState === "function") setPhoenixState(feedback.kind === "correct" ? "correct" : "retry");
}

// Removes the "Correct." or "Not quite." at the start of a bank explanation.
function trimExplanation(text) {
  return String(text || "").replace(/^(Correct|Not quite)\.\s*/, "");
}

// Adds a period to a choice's text unless it already ends a sentence.
function endSentence(text) {
  return /[.!?]["”)]?$/.test(text) ? text : text + ".";
}

// Builds the explanation for a checked answer from that question's real explanations:
// why (right), or a clue from the picked choice and then why the answer fits (missed).
function buildQuizFeedback(question, pickedId) {
  const picked = findChoice(question, pickedId);
  const answer = findChoice(question, question.answer);
  if (pickedId === question.answer) {
    const why = trimExplanation(answer.explanation);
    return { kind: "correct", title: "Correct", text: why, more: "", announcement: "Correct. " + why };
  }
  const clue = trimExplanation(picked.explanation);
  const fits = trimExplanation(answer.explanation);
  return {
    kind: "incorrect",
    title: "Not quite",
    text: clue,
    more: "The right answer is marked above. " + fits,
    announcement: "Not quite. You picked: " + endSentence(picked.text) + " The right answer is: " + endSentence(answer.text) + " " + clue
  };
}

// Empties the explanation panel before an answer is checked, or shows a nudge to pick one first.
// It never hints at the answer.
function showWaiting(nudge) {
  const parts = quiz.parts;
  parts.feedback.dataset.kind = nudge ? "nudge" : "waiting";
  parts.bubble.removeAttribute("data-fresh");
  parts.bubbleTitle.textContent = "";
  parts.bubbleTitle.hidden = true;
  parts.bubbleText.textContent = nudge || "";
  parts.bubbleMore.textContent = "";
  parts.bubbleMore.hidden = true;
}

// Shows the explanation for a checked answer. Only a fresh check makes it rise into place.
function showFeedback(feedback, isFresh) {
  const parts = quiz.parts;
  parts.feedback.dataset.kind = feedback.kind;
  parts.bubbleTitle.hidden = false;
  const icon = makeElement("span", "quiz-bubble-icon");
  icon.setAttribute("aria-hidden", "true");
  if (typeof makeIcon === "function") icon.append(makeIcon(feedback.kind === "correct" ? "tick" : "cross"));
  parts.bubbleTitle.replaceChildren(icon, makeElement("span", "", feedback.title));
  parts.bubbleText.textContent = feedback.text;
  parts.bubbleMore.textContent = feedback.more;
  parts.bubbleMore.hidden = !feedback.more;
  parts.bubble.removeAttribute("data-fresh");
  if (isFresh) {
    void parts.bubble.offsetWidth;   // lets the rise play again for the next check
    parts.bubble.dataset.fresh = "true";
  }
}

// Says one short message to screen readers, politely.
function announceQuiz(message) {
  const announcer = quiz.parts && quiz.parts.announcer;
  if (!announcer) return;
  announcer.textContent = "";
  setTimeout(() => { announcer.textContent = message; }, 60);
}

// Next question: shows the next question and focuses its heading.
function goToNextQuestion() {
  const attempt = quiz.attempt;
  const target = attempt.index < attempt.ids.length - 1 ? attempt.index + 1 : firstUncheckedIndex(attempt);
  showQuestion(target, { focus: true, direction: 1 });
}

// Previous: shows the question before, locked if it was checked, without replaying anything.
function goToPreviousQuestion() {
  if (quiz.attempt.index === 0) return;
  showQuestion(quiz.attempt.index - 1, { focus: true, direction: -1 });
}

/* ---------- Finishing ---------- */

// Saves a first score of zero, which recordQuizScore skips, so the try still shows as taken.
function recordFirstQuizAttempt(moduleId, score) {
  const state = loadState();
  if (state.quizBest[moduleId] !== undefined) return;
  state.quizBest[moduleId] = score;
  saveState(state);
}

// Copies the parts of an attempt the result needs: its questions, checked answers and hints.
function copyAttemptForResult(attempt) {
  return { ids: attempt.ids.slice(), checked: { ...attempt.checked }, hints: { ...attempt.hints } };
}

// Finish quiz: scores the checked answers once, saves the best score, and shows the result.
// A second Finish (double click, key repeat) is ignored.
function finishQuiz() {
  const attempt = quiz.attempt;
  if (quiz.finishing || attempt.finished || countChecked(attempt) < attempt.ids.length) return;
  quiz.finishing = true;
  quiz.parts.primary.disabled = true;

  const moduleId = quiz.module.id;
  const stateBefore = loadState();
  const result = {
    score: countRight(attempt),
    attempt: copyAttemptForResult(attempt),
    bestBefore: stateBefore.quizBest[moduleId],
    passedBefore: hasPassedQuiz(stateBefore, moduleId)
  };
  const before = typeof takeProgressSnapshot === "function" ? takeProgressSnapshot() : null;
  attempt.finished = true;
  saveAttempt();
  recordQuizScore(moduleId, result.score);
  recordFirstQuizAttempt(moduleId, result.score);
  clearAttempt();
  quiz.attempt = null;

  const stateAfter = loadState();
  result.best = stateAfter.quizBest[moduleId];
  result.passed = result.score >= PASSING_SCORE;
  result.passedNow = hasPassedQuiz(stateAfter, moduleId);
  if (typeof refreshStepNavigator === "function") refreshStepNavigator();
  if (typeof refreshProgressHud === "function") refreshProgressHud();
  showQuizResult(result, before);
  if (typeof celebrateNewProgress === "function") celebrateNewProgress();
}

// Words the result in plain language: a pass or not-yet heading and one line of detail.
// The score itself is shown once, as a large number (buildQuizScore).
function describeQuizResult(result) {
  const total = QUIZ_LENGTH;
  const bestLine = "Best score: " + result.best + " of " + total + ".";
  if (result.passed && !result.passedBefore) {
    return { heading: "You passed", detail: "Your pass is saved. " + bestLine };
  }
  if (result.passed) {
    const isNewBest = result.bestBefore === undefined || result.score > result.bestBefore;
    return { heading: "You passed again", detail: isNewBest ? "That’s a new best score. " + bestLine : bestLine };
  }
  if (result.passedBefore) {
    return { heading: "Not a pass this time", detail: "Your best score stays " + result.best + " of " + total + ", and the quiz still counts as passed." };
  }
  return { heading: "Not passed yet", detail: "You need " + PASSING_SCORE + " to pass. " + bestLine + " Each retry draws a new set of questions." };
}

// Builds the score block: the score as one large number, the detail line, then one mark per question.
function buildQuizScore(result, words, outOf) {
  const block = makeElement("div", "quiz-score");
  const number = makeElement("p", "quiz-score-number");
  number.append(makeElement("span", "visually-hidden", "Score: "), document.createTextNode(String(result.score)),
    makeElement("span", "quiz-score-of", " of " + (outOf || QUIZ_LENGTH)));
  block.append(number, makeElement("p", "quiz-score-detail", words.detail), buildQuizScoreMarks(result.attempt));
  return block;
}

// Puts a tick (passed) or a cross (not passed) before the result heading, so the words carry an icon.
function markResultHeading(heading, passed) {
  if (!heading || typeof makeIcon !== "function") return;
  heading.dataset.passed = String(passed);
  const icon = makeElement("span", "quiz-result-icon");
  icon.setAttribute("aria-hidden", "true");
  icon.append(makeIcon(passed ? "tick" : "cross"));
  heading.prepend(icon);
}

// Builds one small mark per question, showing right or missed in order.
function buildQuizScoreMarks(attempt) {
  const list = makeElement("ol", "quiz-score-marks");
  list.setAttribute("aria-label", "Your answers in order");
  attempt.ids.forEach((id, index) => {
    const isRight = attempt.checked[id] === findQuestion(id).answer;
    const item = makeElement("li", "quiz-score-mark");
    item.dataset.result = isRight ? "right" : "missed";
    const icon = makeElement("span", "");
    icon.setAttribute("aria-hidden", "true");
    if (typeof makeIcon === "function") icon.append(makeIcon(isRight ? "tick" : "cross"));
    const hinted = attempt.hints && attempt.hints[id] ? ", hint used" : "";
    item.append(icon, makeElement("span", "visually-hidden", "Question " + (index + 1) + (isRight ? ": right" : ": missed") + hinted));
    list.append(item);
  });
  return list;
}

// Finds the course's real next step after a pass: an unfinished step in this module first,
// then the step after the quiz (the next module, or the hub at the end).
function getQuizNextAction() {
  const state = loadState();
  const open = typeof getOpenStepInModule === "function" ? getOpenStepInModule(state, quiz.module) : null;
  if (open && open.stepId !== "quiz") {
    const label = open.kind === "lesson" ? "Next: " + open.label.charAt(0).toUpperCase() + open.label.slice(1) : "Next: " + quiz.module.activity.title;
    return { label, href: getStepAddress(quiz.module.id, open.stepId) };
  }
  if (typeof buildNextLink === "function") {
    const link = buildNextLink(quiz.module, quiz.step, "");
    return { label: link.textContent, href: link.getAttribute("href") };
  }
  return { label: "Back to your path", href: "learn.html" };
}

// Finds the lesson a question comes from (its module and lesson fields), with its number and title.
function findQuizLesson(question) {
  const module = (typeof MODULES !== "undefined" && MODULES.find((item) => item.id === question.module)) || quiz.module;
  const index = module.lessons.findIndex((lesson) => lesson.id === question.lesson);
  if (index < 0) return null;
  return { moduleId: module.id, id: question.lesson, number: module.number + "." + (index + 1), title: module.lessons[index].title };
}

// Gives Ember's margin bubble a line about the result, so it never keeps the last question's verdict.
function setResultGuide(kicker, text, tone) {
  if (typeof setGuideLine === "function") setGuideLine(kicker, text, tone);
}

// Shows the result: the reward panel leads (pass or not, the score, best score and real XP),
// then the challenge offer once the quiz is passed, then the recap of every question.
function showQuizResult(result, before) {
  const words = describeQuizResult(result);
  setResultGuide(result.passed ? "Quiz passed" : "Not passed yet", result.passed
    ? "Open any question below to see why it’s right. Each one links back to its lesson."
    : "Open the ones you missed to see why, review their lessons, then try again.", result.passed ? "correct" : "retry");
  const recap = buildQuizRecap(result.attempt, { title: "Your answers" });
  const reviewButton = makeButton(result.passed ? "button button-quiet" : "button button-primary", "Review answers", () => jumpToRecap(recap));
  reviewButton.setAttribute("aria-controls", recap.id);
  const retryButton = makeButton("button button-quiet", "Retry quiz", startAttempt);
  const firstMiss = result.attempt.ids.map(findQuestion).find((question) => result.attempt.checked[question.id] !== question.answer);
  const lessonsLink = makeElement("a", "button button-quiet", "Review lessons");
  lessonsLink.href = getStepAddress(quiz.module.id, firstMiss ? firstMiss.lesson : quiz.module.lessons[0].id);

  const next = result.passed || result.passedNow ? getQuizNextAction() : null;
  const actions = [reviewButton, retryButton];
  if (!result.passed) actions.push(lessonsLink);
  const options = {
    heading: words.heading,
    headingLevel: 2,
    extra: buildQuizScore(result, words),
    next: result.passed ? next : null,
    actions: result.passed ? actions : (next ? actions.concat(makeNextQuietLink(next)) : actions)
  };

  const screen = makeElement("div", "quiz-result");
  const panel = before && typeof buildRewardPanel === "function" ? buildRewardPanel(before, options) : buildPlainResult(options);
  markResultHeading(panel.querySelector("h2"), result.passed);
  screen.append(panel);
  if (result.passedNow && getChallengeQuestions(quiz.module.id).length) screen.append(buildChallengeOffer(quiz.module));
  screen.append(recap);
  quiz.parts = null;
  showQuizScreen(screen, panel.querySelector("h2"));
  if (!result.passed && typeof setPhoenixState === "function") setPhoenixState("retry");
}

// Makes a quiet link to the next step, for a retake that didn't pass but the quiz already is.
function makeNextQuietLink(next) {
  const link = makeElement("a", "button button-quiet", next.label);
  link.href = next.href;
  return link;
}

// A plain result card, used only if js/rewards.js didn't load.
function buildPlainResult(options) {
  const card = makeElement("section", "quiz-card quiz-plain-result");
  const actions = makeElement("div", "quiz-start-actions");
  if (options.next) actions.append(makeNextQuietLink(options.next));
  options.actions.forEach((action) => actions.append(action));
  card.append(makeElement("h2", "", options.heading), options.extra, actions);
  return card;
}

// Review answers: scrolls to the recap and moves focus to its heading.
function jumpToRecap(recap) {
  const heading = recap.querySelector("h3");
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  recap.scrollIntoView({ block: "start", behavior: quizMotionAllowed() ? "smooth" : "auto" });
}

/* ---------- The recap: every question in order ---------- */

// Builds the recap: one row per question, in order, each opening to show your answer, the
// right one when you missed, why, any hint, and the lesson to review.
function buildQuizRecap(attempt, options) {
  const recap = makeElement("section", "quiz-recap");
  recap.id = "quiz-recap";
  recap.setAttribute("aria-labelledby", "quiz-recap-title");
  const heading = makeElement("h3", "quiz-recap-title", options.title);
  heading.id = "quiz-recap-title";
  // DRAFT: rewrite in our own words
  const intro = makeElement("p", "quiz-recap-intro", "Open a question to see your answer, the right one and why.");
  const list = makeElement("ol", "quiz-recap-list");
  attempt.ids.forEach((id, index) => {
    list.append(buildRecapItem(findQuestion(id), attempt.checked[id], attempt.hints && attempt.hints[id], index));
  });
  recap.append(heading, intro, list);
  return recap;
}

// Builds one recap row: a summary that says right or missed (with an icon and a word), the
// question and "Hint used", which opens to the answers, the reason and the lesson link.
function buildRecapItem(question, chosenId, ruledOutId, index) {
  const item = makeElement("li", "recap-item");
  const wasRight = chosenId === question.answer;
  item.dataset.result = wasRight ? "right" : "missed";
  const details = makeElement("details", "recap-details");
  const summary = makeElement("summary", "recap-summary");

  const mark = makeElement("span", "recap-mark");
  mark.setAttribute("aria-hidden", "true");
  if (typeof makeIcon === "function") mark.append(makeIcon(wasRight ? "tick" : "cross"));
  const head = makeElement("span", "recap-head");
  const status = makeElement("span", "recap-status");
  status.append(makeElement("span", "recap-status-word", "Question " + (index + 1) + (wasRight ? ": right" : ": missed")));
  if (ruledOutId) status.append(makeElement("span", "recap-hint-tag", "Hint used"));
  head.append(status, makeElement("span", "recap-question", question.text));
  const chevron = makeElement("span", "recap-chevron");
  chevron.setAttribute("aria-hidden", "true");
  if (typeof makeIcon === "function") chevron.append(makeIcon("chevronDown"));
  summary.append(mark, head, chevron);

  details.append(summary, buildRecapBody(question, chosenId, ruledOutId));
  item.append(details);
  return item;
}

// Builds what an open recap row shows: your answer and why, the right answer and why when you
// missed, the answer a hint ruled out, then the lesson to review and the source.
function buildRecapBody(question, chosenId, ruledOutId) {
  const body = makeElement("div", "recap-body");
  const wasRight = chosenId === question.answer;
  body.append(buildRecapAnswer(wasRight ? "Your answer: right" : "Your answer: not right", findChoice(question, chosenId), wasRight));
  if (!wasRight) body.append(buildRecapAnswer("Right answer", findChoice(question, question.answer), true));
  if (ruledOutId) body.append(makeElement("p", "recap-hint-note", "Hint used: it ruled out “" + findChoice(question, ruledOutId).text + "”."));

  const lesson = findQuizLesson(question);
  if (lesson) {
    const link = makeElement("a", "recap-lesson", "Review Lesson " + lesson.number + ": " + lesson.title);
    link.href = getStepAddress(lesson.moduleId, lesson.id);
    const line = makeElement("p", "recap-lesson-line");
    line.append(link);
    body.append(line);
  }
  const source = findSource(question.source && question.source.id);
  if (source) {
    const line = makeElement("p", "recap-source", "Source: ");
    line.append(buildCitation(source));
    if (question.source.section) line.append(document.createTextNode(" (" + question.source.section + ")"));
    body.append(line);
  }
  return body;
}

// Builds one answer in an open recap row: its label (which says right or not in words) with a
// tick or a cross, the answer, and the short reason from that choice's explanation.
function buildRecapAnswer(label, choice, isRight) {
  const box = makeElement("div", "recap-answer");
  box.dataset.right = String(isRight);
  const top = makeElement("p", "recap-answer-label");
  const icon = makeElement("span", "recap-answer-icon");
  icon.setAttribute("aria-hidden", "true");
  if (typeof makeIcon === "function") icon.append(makeIcon(isRight ? "tick" : "cross"));
  top.append(icon, makeElement("span", "", label));
  box.append(top, makeElement("p", "recap-answer-text", choice ? choice.text : ""), makeElement("p", "recap-why", trimExplanation(choice && choice.explanation)));
  return box;
}

/* ---------- The challenge round: 3 harder questions after a pass ---------- */

// Counts this unit's challenge questions already tried, and how many of those earned XP.
function countChallengeTries(state, moduleId) {
  const tries = state.challenge || {};
  const questions = getChallengeQuestions(moduleId);
  return {
    total: questions.length,
    tried: questions.filter((question) => tries[question.id] !== undefined).length,
    earned: questions.filter((question) => tries[question.id] === true).length
  };
}

// The challenge button's words: "Try 3 challenge questions", or "Play the challenge again"
// once every one has had its first try.
function getChallengeButtonLabel(state, moduleId) {
  const counts = countChallengeTries(state, moduleId);
  return counts.tried >= counts.total ? "Play the challenge again" : "Try " + counts.total + " challenge questions";
}

// Builds the challenge offer under a passed result: what the round is, what it earns, how much
// of it you've earned already, and one quiet button.
function buildChallengeOffer(module) {
  const state = loadState();
  const counts = countChallengeTries(state, module.id);
  const card = makeElement("section", "quiz-challenge-offer");
  card.style.setProperty("--quiz-a", "var(--unit-" + module.number + "-a)");
  card.setAttribute("aria-labelledby", "quiz-challenge-title");
  const tile = makeElement("span", "quiz-challenge-tile");
  tile.setAttribute("aria-hidden", "true");
  if (typeof makeIcon === "function") tile.append(makeIcon("bolt"));
  const title = makeElement("h3", "quiz-challenge-title", "Challenge round");
  title.id = "quiz-challenge-title";
  // DRAFT: rewrite in our own words
  const lead = makeElement("p", "quiz-challenge-lead", counts.total + " harder questions. Each one you get right on your first try earns " + XP_PER_CHALLENGE + " XP. They don’t change your quiz score.");
  const status = makeElement("p", "quiz-challenge-status", counts.tried >= counts.total
    ? "You’ve tried all " + counts.total + " and earned XP on " + counts.earned + ". Replays are practice."
    : "Earned so far: " + counts.earned + " of " + counts.total + ".");
  const words = makeElement("div", "quiz-challenge-words");
  words.append(title, lead, status);
  const button = makeButton("button button-quiet", getChallengeButtonLabel(state, module.id), startChallenge);
  card.append(tile, words, button);
  return card;
}

// Starts the challenge round: this unit's challenge questions in order, one at a time, on the
// quiz's own question screen. A snapshot is taken first so the end can show the real XP gained.
function startChallenge() {
  const ids = getChallengeQuestions(quiz.module.id).map((question) => question.id);
  if (!ids.length) return;
  setResultGuide("", "", "");   // a fresh round starts with an empty bubble
  quiz.challenge = { before: typeof takeProgressSnapshot === "function" ? takeProgressSnapshot() : null, outcomes: {} };
  quiz.attempt = { challenge: true, ids, index: 0, selected: {}, checked: {}, hints: {}, finished: false };
  quiz.finishing = false;
  buildQuestionScreen();
  showQuestion(0, { focus: true });
}

// Saves a checked challenge answer. Only the question's first try ever counts: right earns
// 5 XP (shown at once in the top bar), and a replay is practice.
function saveChallengeTry(question, pickedId) {
  const triedBefore = loadState().challenge[question.id] !== undefined;
  const xp = recordChallengeAnswer(question.id, pickedId === question.answer);
  quiz.challenge.outcomes[question.id] = triedBefore ? "practice" : (xp > 0 ? "earned" : "missed");
  if (xp > 0 && typeof refreshStepNavigator === "function") refreshStepNavigator();
  if (xp > 0 && typeof refreshProgressHud === "function") refreshProgressHud();
}

// Adds a challenge answer's XP line to its explanation: earned, missed on the first try, or practice.
function addChallengeNote(feedback, questionId) {
  const outcome = quiz.challenge && quiz.attempt && quiz.attempt.challenge ? quiz.challenge.outcomes[questionId] : "";
  if (!outcome) return feedback;
  const lines = {
    earned: "+" + XP_PER_CHALLENGE + " XP for getting it right on your first try.",
    missed: "No XP this time: challenge XP counts each question’s first try.",
    practice: "Practice: this question’s first try was already counted."
  };
  const more = feedback.more ? feedback.more + " " + lines[outcome] : lines[outcome];
  return { ...feedback, more, announcement: feedback.announcement + " " + lines[outcome] };
}

// Sets the challenge chip beside the count: "+5 XP first try" on a question never tried,
// "+5 XP earned" or "No XP this time" after this round's check, and "Practice" on a replay.
function updateChallengeChip(question) {
  const chip = quiz.parts.chip;
  if (!quiz.attempt.challenge) { chip.hidden = true; return; }
  const outcome = quiz.challenge.outcomes[question.id];
  const triedBefore = !outcome && loadState().challenge[question.id] !== undefined;
  let words = "+" + XP_PER_CHALLENGE + " XP first try";
  if (outcome === "earned") words = "+" + XP_PER_CHALLENGE + " XP earned";
  else if (outcome === "missed") words = "No XP this time";
  else if (outcome === "practice" || triedBefore) words = "Practice";
  chip.dataset.outcome = outcome || (triedBefore ? "practice" : "open");
  chip.querySelector(".quiz-challenge-chip-text").textContent = words;
  chip.hidden = false;
}

// Finish challenge: shows how the round went, the XP it really earned and a recap. It never
// touches the quiz score or the pass.
function finishChallenge() {
  const attempt = quiz.attempt;
  if (quiz.finishing || countChecked(attempt) < attempt.ids.length) return;
  quiz.finishing = true;
  quiz.parts.primary.disabled = true;
  const result = { score: countRight(attempt), attempt: copyAttemptForResult(attempt), outcomes: { ...quiz.challenge.outcomes } };
  const before = quiz.challenge.before;
  quiz.attempt = loadAttempt(quiz.module.id);   // back to the quiz as it was (normally nothing in progress)
  quiz.challenge = null;
  showChallengeResult(result, before);
}

// Words the challenge result: a heading and one line on the XP this unit's challenge has earned.
function describeChallengeResult(result) {
  const counts = countChallengeTries(loadState(), quiz.module.id);
  const earnedNow = Object.keys(result.outcomes).filter((id) => result.outcomes[id] === "earned").length;
  const practice = Object.keys(result.outcomes).some((id) => result.outcomes[id] === "practice");
  let detail = "Challenge XP earned on this unit: " + counts.earned + " of " + counts.total + " questions.";
  if (!earnedNow && practice) detail += " Replays are practice, so this round earned no XP.";
  return { heading: "Challenge round done", detail };
}

// Shows the end of the challenge round: the reward panel (the real XP gained), the score out of
// 3 with its marks, then the recap of the three questions.
function showChallengeResult(result, before) {
  const words = describeChallengeResult(result);
  setResultGuide("Challenge round done", "Open any question below to see the reasoning behind it.", "");
  const recap = buildQuizRecap(result.attempt, { title: "Your challenge answers" });
  const reviewButton = makeButton("button button-quiet", "Review answers", () => jumpToRecap(recap));
  reviewButton.setAttribute("aria-controls", recap.id);
  const againButton = makeButton("button button-quiet", "Play the challenge again", startChallenge);
  const backButton = makeButton("button button-quiet", "Back to the quiz", showQuizStart);
  const options = {
    heading: words.heading,
    headingLevel: 2,
    extra: buildQuizScore(result, words, result.attempt.ids.length),
    next: getQuizNextAction(),
    actions: [reviewButton, againButton, backButton]
  };
  const screen = makeElement("div", "quiz-result quiz-challenge-result");
  const panel = before && typeof buildRewardPanel === "function" ? buildRewardPanel(before, options) : buildPlainResult(options);
  screen.append(panel, recap);
  quiz.parts = null;
  showQuizScreen(screen, panel.querySelector("h2"));
}
