// quiz.js: the module quiz, as a conversation with Ember. Each try draws 5 questions
// from the module's bank: one from each lesson, then more at random. The learner picks
// an answer and presses Check answer, which locks only that answer; Ember explains it
// at once, right under the choices. Finish quiz saves the try and shows the reward.
// Pass with 4 of 5. The best score is kept, and retakes are unlimited. No timer.
// Owner: Member B.

const QUIZ_LENGTH = 5;
const QUIZ_ATTEMPT_VERSION = 2;
const QUIZ_WAITING_LINE = "Take your time. Pick the answer that fits.";
const QUIZ_NUDGE_LINE = "Pick one answer first, then press Check answer.";
const QUIZ_OPENERS = {
  correct: ["Nice work.", "You got it.", "Exactly.", "Spot on.", "Yes, that's it."],
  incorrect: ["Good try.", "Close, but not this one.", "Not this time.", "Good thinking, but no.", "Almost."]
};
const QUIZ_NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five"];

let quiz = null;   // the quiz on screen: its area, module, step, attempt and the parts of its card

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

// Lists a module's questions from the bank (QUESTIONS, filled by the js/content files).
function getModuleQuestions(moduleId) {
  if (typeof QUESTIONS === "undefined") return [];
  return QUESTIONS.filter((question) => question.module === moduleId);
}

// Finds one question by its id.
function findQuestion(questionId) {
  return QUESTIONS.find((question) => question.id === questionId) || null;
}

// Finds one choice of a question by its id.
function findChoice(question, choiceId) {
  return question.choices.find((choice) => choice.id === choiceId) || null;
}

// Draws 5 question ids: one from each lesson, then more from the rest, in random order.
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

// Makes a fresh attempt: 5 new questions, nothing picked or checked yet.
function createAttempt(moduleId) {
  return { version: QUIZ_ATTEMPT_VERSION, ids: drawQuiz(moduleId), index: 0, selected: {}, checked: {}, finished: false };
}

// Turns a saved attempt (new or older shape) into the current shape, or null if it's damaged.
// Older attempts saved { ids, answers, index }: their picked answers come back unchecked.
function normalizeAttempt(saved) {
  if (!saved || !Array.isArray(saved.ids) || saved.ids.length !== QUIZ_LENGTH) return null;
  if (!saved.ids.every((id) => findQuestion(id))) return null;
  const attempt = { version: QUIZ_ATTEMPT_VERSION, ids: saved.ids.slice(), index: 0, selected: {}, checked: {}, finished: Boolean(saved.finished) };
  const picks = saved.selected || saved.answers || {};
  saved.ids.forEach((id) => {
    const question = findQuestion(id);
    if (picks[id] && findChoice(question, picks[id])) attempt.selected[id] = picks[id];
    if (saved.checked && saved.checked[id] && findChoice(question, saved.checked[id])) {
      attempt.checked[id] = saved.checked[id];
      attempt.selected[id] = saved.checked[id];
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

// Saves the attempt in progress for this tab.
function saveAttempt() {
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
  quiz = { area, module, step, attempt: loadAttempt(module.id), parts: null, finishing: false };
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

// Makes Ember for the quiz: a small live Ember that takes the quiz's poses.
function makeQuizEmber() {
  const holder = makeElement("div", "quiz-ember");
  holder.append(makeEmberImage("quiz-ember-art", 72));
  return holder;
}

// The start screen: the module, "5 questions · Pass with 4", how checking works, and one button.
function showQuizStart() {
  const state = loadState();
  const module = quiz.module;
  const best = state.quizBest[module.id];
  const passed = hasPassedQuiz(state, module.id);
  const attempt = quiz.attempt;

  const screen = makeElement("section", "quiz-card quiz-start");
  const main = makeElement("div", "quiz-start-main");
  const heading = makeElement("h2", "quiz-start-title", module.title);
  heading.id = "quiz-start-title";
  screen.setAttribute("aria-labelledby", heading.id);
  const meta = makeElement("p", "quiz-start-meta");
  meta.append(makeElement("span", "", QUIZ_LENGTH + " questions"), makeElement("span", "quiz-dot", " · "), makeElement("span", "", "Pass with " + PASSING_SCORE));
  main.append(makeElement("p", "quiz-eyebrow", "Module " + module.number + " quiz"), heading, meta,
    makeElement("p", "quiz-start-how", "Pick an answer, then press Check answer. That locks your choice, and Ember explains it right away."));
  if (!passed) main.append(makeElement("p", "quiz-xp-note", "First pass earns " + XP_PER_QUIZ_PASS + " XP"));
  if (attempt) {
    main.append(makeElement("p", "quiz-resume-note", "Saved in this tab: question " + (attempt.index + 1) + " of " + QUIZ_LENGTH + ", with " + countChecked(attempt) + " checked."));
  }

  const actions = makeElement("div", "quiz-start-actions");
  actions.append(makeButton("button button-primary", attempt ? "Resume quiz" : (passed ? "Retake quiz" : "Start quiz"), attempt ? resumeAttempt : startAttempt));
  if (passed && !attempt) actions.append(makeNextQuietLink(getQuizNextAction()));
  main.append(actions);
  if (best !== undefined) {
    main.append(makeElement("p", "quiz-best", (passed ? "Passed. " : "") + "Best score so far: " + best + " of " + QUIZ_LENGTH + "."));
  }

  const side = makeElement("div", "quiz-start-side");
  side.setAttribute("aria-hidden", "true");
  side.append(makeQuizEmber(), makeElement("p", "quiz-start-say", attempt ? "Welcome back. Your checked answers are still here." : "One question at a time. I'll react after each answer you check."));
  screen.append(main, side);
  showQuizScreen(screen, heading);
  if (typeof setPhoenixState === "function") setPhoenixState("idle");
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

// Builds the question screen once: status, question, Ember's feedback and the actions.
// Moving between questions refills these parts, so Ember and the card stay put.
function buildQuestionScreen() {
  const screen = makeElement("section", "quiz-card quiz-asking");
  screen.setAttribute("aria-labelledby", "quiz-question-title");

  const status = makeElement("div", "quiz-status");
  const count = makeElement("p", "quiz-count");
  const steps = makeElement("ol", "quiz-steps");
  steps.setAttribute("aria-label", "Quiz progress");
  for (let index = 0; index < QUIZ_LENGTH; index += 1) steps.append(makeElement("li", "quiz-step"));
  status.append(count, steps);

  const form = makeElement("form", "quiz-form");
  form.noValidate = true;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    runPrimaryAction();
  });
  const group = makeElement("fieldset", "quiz-question");

  const feedback = makeElement("div", "quiz-feedback");
  feedback.dataset.kind = "waiting";
  const bubble = makeElement("div", "quiz-bubble");
  const bubbleTitle = makeElement("p", "quiz-bubble-title");
  const bubbleText = makeElement("p", "quiz-bubble-text");
  const bubbleMore = makeElement("p", "quiz-bubble-more");
  bubble.append(bubbleTitle, bubbleText, bubbleMore);
  feedback.append(makeQuizEmber(), bubble);

  const actions = makeElement("div", "quiz-actions");
  const previous = makeButton("button button-quiet quiz-previous", "Previous", goToPreviousQuestion);
  const primary = makeElement("button", "button button-primary quiz-primary", "Check answer");
  primary.type = "submit";
  actions.append(previous, primary);
  form.append(group, feedback, actions);

  const announcer = makeElement("p", "visually-hidden");
  announcer.setAttribute("aria-live", "polite");
  screen.append(status, form, announcer);
  quiz.parts = { screen, count, steps, group, feedback, bubble, bubbleTitle, bubbleText, bubbleMore, previous, primary, announcer };
}

// Shows one question. A checked question comes back locked with its original feedback,
// and nothing is replayed: no pose, no announcement.
function showQuestion(index, options) {
  const attempt = quiz.attempt;
  const parts = quiz.parts;
  attempt.index = index;
  saveAttempt();
  const question = findQuestion(attempt.ids[index]);
  const checkedId = attempt.checked[question.id];

  parts.count.textContent = "Question " + (index + 1) + " of " + attempt.ids.length;
  fillQuestionGroup(question, checkedId);
  if (checkedId) showFeedback(buildQuizFeedback(question, checkedId, index), false);
  else showWaiting(QUIZ_WAITING_LINE);
  updateQuizSteps();
  updateQuizActions();
  if (!parts.screen.isConnected) quiz.area.replaceChildren(parts.screen);
  if (options && options.focus) focusQuestionHeading();
  if (typeof setPhoenixState === "function") setPhoenixState(checkedId ? "idle" : "thinking");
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
  group.replaceChildren(legend, choices);
  group.disabled = Boolean(checkedId);
  group.dataset.locked = String(Boolean(checkedId));
}

// Builds one full-width choice row around a native radio button. After checking, the row
// says in words whether it was your answer and whether it was right.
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
    const tagText = isAnswer ? (isPick ? "✓ Your answer, correct" : "✓ Correct answer") : (isPick ? "✗ Your answer" : "");
    if (tagText) row.append(makeElement("span", "quiz-choice-tag", tagText));
  }
  return row;
}

// Remembers the picked choice (not checked yet), so a refresh or Previous keeps it.
function rememberPick(questionId, choiceId) {
  if (quiz.attempt.checked[questionId]) return;
  quiz.attempt.selected[questionId] = choiceId;
  saveAttempt();
  if (quiz.parts.feedback.dataset.kind === "waiting") showWaiting(QUIZ_WAITING_LINE);
}

// Moves focus to the question heading, so keyboard and screen reader users start there.
function focusQuestionHeading() {
  const heading = document.getElementById("quiz-question-title");
  if (!heading) return;
  if (quiz.parts.screen.getBoundingClientRect().top < 0) quiz.parts.screen.scrollIntoView({ block: "start" });
  heading.focus({ preventScroll: true });
}

// Marks the five progress segments: right, missed, current or still open, and fills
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
    item.replaceChildren(makeElement("span", "visually-hidden", "Question " + (index + 1) + ": " + words[result] + (index === attempt.index ? ", on screen" : "")));
  });
}

// Sets the actions: Previous (after question 1) and one primary button that reads
// Check answer, Continue, or Finish quiz once all five answers are checked.
function updateQuizActions() {
  const attempt = quiz.attempt;
  const parts = quiz.parts;
  const id = attempt.ids[attempt.index];
  parts.previous.hidden = attempt.index === 0;
  let label = "Check answer";
  if (attempt.checked[id]) {
    if (attempt.index < attempt.ids.length - 1) label = "Continue";
    else if (countChecked(attempt) === attempt.ids.length) label = "Finish quiz";
    else label = "Go to question " + (firstUncheckedIndex(attempt) + 1);
  }
  parts.primary.textContent = label;
  parts.primary.dataset.action = label === "Check answer" ? "check" : label === "Finish quiz" ? "finish" : "next";
}

// Runs whatever the primary button says: check, continue or finish.
function runPrimaryAction() {
  const action = quiz.parts.primary.dataset.action;
  if (action === "check") checkAnswer();
  else if (action === "finish") finishQuiz();
  else goToNextQuestion();
}

/* ---------- Checking one answer ---------- */

// Checks the picked answer: locks only this question, saves it, and Ember reacts once.
function checkAnswer() {
  const attempt = quiz.attempt;
  const index = attempt.index;
  const question = findQuestion(attempt.ids[index]);
  if (attempt.checked[question.id]) return;   // a repeated check changes nothing
  const picked = attempt.selected[question.id];
  if (!picked) {
    showWaiting(QUIZ_NUDGE_LINE);
    announceQuiz(QUIZ_NUDGE_LINE);
    return;
  }
  attempt.checked[question.id] = picked;
  saveAttempt();

  const feedback = buildQuizFeedback(question, picked, index);
  fillQuestionGroup(question, picked);
  showFeedback(feedback, true);
  updateQuizSteps();
  updateQuizActions();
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

// Builds Ember's reaction to a checked answer from that question's real explanations:
// a short opener, then why (right) or a clue from the picked choice (missed).
function buildQuizFeedback(question, pickedId, index) {
  const picked = findChoice(question, pickedId);
  const answer = findChoice(question, question.answer);
  const isRight = pickedId === question.answer;
  const openers = QUIZ_OPENERS[isRight ? "correct" : "incorrect"];
  const opener = openers[index % openers.length];
  if (isRight) {
    const why = trimExplanation(answer.explanation);
    return { kind: "correct", title: "Correct", text: opener + " " + why, more: "", announcement: "Correct. " + why };
  }
  const clue = trimExplanation(picked.explanation);
  const fits = trimExplanation(answer.explanation);
  return {
    kind: "incorrect",
    title: "Not quite",
    text: opener + " " + clue,
    more: "The right answer is marked above. " + fits,
    announcement: "Not quite. You picked: " + endSentence(picked.text) + " The right answer is: " + endSentence(answer.text) + " " + clue
  };
}

// Shows Ember's neutral line before an answer is checked. It never hints at the answer.
function showWaiting(line) {
  const parts = quiz.parts;
  parts.feedback.dataset.kind = "waiting";
  parts.bubble.removeAttribute("data-fresh");
  parts.bubbleTitle.textContent = "";
  parts.bubbleTitle.hidden = true;
  parts.bubbleText.textContent = line;
  parts.bubbleMore.textContent = "";
  parts.bubbleMore.hidden = true;
}

// Shows Ember's checked-answer bubble. Only a fresh check makes it rise into place.
function showFeedback(feedback, isFresh) {
  const parts = quiz.parts;
  parts.feedback.dataset.kind = feedback.kind;
  parts.bubbleTitle.hidden = false;
  const icon = makeElement("span", "quiz-bubble-icon", feedback.kind === "correct" ? "✓" : "✗");
  icon.setAttribute("aria-hidden", "true");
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

// Continue: shows the next question and focuses its heading.
function goToNextQuestion() {
  const attempt = quiz.attempt;
  const target = attempt.index < attempt.ids.length - 1 ? attempt.index + 1 : firstUncheckedIndex(attempt);
  showQuestion(target, { focus: true });
}

// Previous: shows the question before, locked if it was checked, without replaying anything.
function goToPreviousQuestion() {
  if (quiz.attempt.index === 0) return;
  showQuestion(quiz.attempt.index - 1, { focus: true });
}

/* ---------- Finishing ---------- */

// Saves a first score of zero, which recordQuizScore skips, so the try still shows as taken.
function recordFirstQuizAttempt(moduleId, score) {
  const state = loadState();
  if (state.quizBest[moduleId] !== undefined) return;
  state.quizBest[moduleId] = score;
  saveState(state);
}

// Finish quiz: scores the five checked answers once, saves the best score, and shows the result.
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
    attempt: { ids: attempt.ids.slice(), checked: { ...attempt.checked } },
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

// Writes a number of questions as a word at the start of a sentence, like "Three".
function quizNumberWord(number) {
  return QUIZ_NUMBER_WORDS[number] || String(number);
}

// Words the result in plain language: the heading, the detail and Ember's line.
function describeQuizResult(result) {
  const total = QUIZ_LENGTH;
  const missed = total - result.score;
  const bestLine = "Best score: " + result.best + " of " + total + ".";
  if (result.passed && !result.passedBefore) {
    return { heading: "You passed with " + result.score + " of " + total, detail: bestLine, say: "We did it! Your pass is saved, and so is the XP." };
  }
  if (result.passed) {
    const isNewBest = result.bestBefore === undefined || result.score > result.bestBefore;
    return {
      heading: "You passed again with " + result.score + " of " + total,
      detail: isNewBest ? "That's a new best score. " + bestLine : bestLine,
      say: isNewBest ? "You passed again, with a new best score." : "You passed again. Your best score stays saved."
    };
  }
  const tripped = missed === 1 ? "the one that tripped you up" : "the " + quizNumberWord(missed).toLowerCase() + " that tripped you up";
  if (result.passedBefore) {
    return {
      heading: result.score + " of " + total + " this time",
      detail: "Your best score stays " + result.best + " of " + total + ", and the quiz still counts as passed.",
      say: quizNumberWord(result.score) + " of five. Your pass is still saved. Let's look at " + tripped + "."
    };
  }
  return {
    heading: "Not passed yet: " + result.score + " of " + total,
    detail: "You need " + PASSING_SCORE + " to pass. " + bestLine + " Each retry draws a new set of questions.",
    say: quizNumberWord(result.score) + " of five. Let's look at " + tripped + "."
  };
}

// Builds five small marks, one per question, showing right or missed in order.
function buildQuizScoreMarks(attempt) {
  const list = makeElement("ol", "quiz-score-marks");
  list.setAttribute("aria-label", "Your answers in order");
  attempt.ids.forEach((id, index) => {
    const isRight = attempt.checked[id] === findQuestion(id).answer;
    const item = makeElement("li", "quiz-score-mark");
    item.dataset.result = isRight ? "right" : "missed";
    const icon = makeElement("span", "", isRight ? "✓" : "✗");
    icon.setAttribute("aria-hidden", "true");
    item.append(icon, makeElement("span", "visually-hidden", "Question " + (index + 1) + (isRight ? ": right" : ": missed")));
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
  return { label: "Back to the Learning Hub", href: "learn.html" };
}

// Finds the lesson a missed question comes from, with its number and title.
function findQuizLesson(lessonId) {
  const index = quiz.module.lessons.findIndex((lesson) => lesson.id === lessonId);
  if (index < 0) return null;
  return { id: lessonId, number: quiz.module.number + "." + (index + 1), title: quiz.module.lessons[index].title };
}

// Shows the result: the reward panel leads (result, score, best score and real XP),
// then the actions, then the full review with every explanation and its source.
function showQuizResult(result, before) {
  const words = describeQuizResult(result);
  const review = buildQuizReview(result.attempt);
  const reviewButton = makeButton(result.passed ? "button button-quiet" : "button button-primary", "Review answers", () => openQuizReview(review, reviewButton));
  reviewButton.setAttribute("aria-expanded", "false");
  reviewButton.setAttribute("aria-controls", review.id);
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
    detail: words.detail,
    emberSays: words.say,
    extra: buildQuizScoreMarks(result.attempt),
    next: result.passed ? next : null,
    actions: result.passed ? actions : (next ? actions.concat(makeNextQuietLink(next)) : actions)
  };

  const screen = makeElement("div", "quiz-result");
  const panel = before && typeof buildRewardPanel === "function" ? buildRewardPanel(before, options) : buildPlainResult(options);
  screen.append(panel, review);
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
  card.append(makeElement("h2", "", options.heading), makeElement("p", "", options.detail), options.extra, actions);
  return card;
}

// Opens or closes the full review, and moves focus to it when it opens.
function openQuizReview(review, button) {
  const willOpen = review.hidden;
  review.hidden = !willOpen;
  button.setAttribute("aria-expanded", String(willOpen));
  button.textContent = willOpen ? "Hide answers" : "Review answers";
  if (!willOpen) return;
  const heading = review.querySelector("h3");
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  review.scrollIntoView({ block: "start" });
}

/* ---------- The review ---------- */

// Builds the full review: every question, every choice with why, the lesson to revisit and the source.
function buildQuizReview(attempt) {
  const review = makeElement("section", "quiz-review");
  review.id = "quiz-review";
  review.hidden = true;
  review.setAttribute("aria-labelledby", "quiz-review-title");
  const heading = makeElement("h3", "quiz-review-title", "Your answers");
  heading.id = "quiz-review-title";
  const list = makeElement("ol", "quiz-review-list");
  attempt.ids.forEach((id, index) => list.append(buildReviewItem(findQuestion(id), attempt.checked[id], index)));
  review.append(heading, makeElement("p", "quiz-review-intro", "Every choice, why it's right or not, and where the idea comes from."), list);
  return review;
}

// Builds one reviewed question: right or missed, each choice with its explanation, and the source.
function buildReviewItem(question, chosenId, index) {
  const item = makeElement("li", "review-item");
  const wasRight = chosenId === question.answer;
  item.dataset.result = wasRight ? "right" : "missed";
  const status = makeElement("p", "review-status");
  const icon = makeElement("span", "review-status-icon", wasRight ? "✓" : "✗");
  icon.setAttribute("aria-hidden", "true");
  status.append(icon, makeElement("span", "", "Question " + (index + 1) + (wasRight ? ": right" : ": missed")));
  item.append(status, makeElement("p", "review-question", question.text));

  const choices = makeElement("ul", "review-choices");
  question.choices.forEach((choice) => {
    const row = makeElement("li", "review-choice");
    const tags = [];
    if (choice.id === question.answer) tags.push("Correct answer");
    if (choice.id === chosenId) tags.push("Your answer");
    if (choice.id === question.answer) row.dataset.correct = "true";
    if (choice.id === chosenId) row.dataset.chosen = "true";
    const top = makeElement("p", "review-choice-top");
    top.append(makeElement("span", "review-choice-text", choice.text));
    if (tags.length) top.append(makeElement("span", "review-choice-tags", tags.join(" · ")));
    row.append(top, makeElement("p", "review-why", choice.explanation));
    choices.append(row);
  });
  item.append(choices);

  const lesson = findQuizLesson(question.lesson);
  if (!wasRight && lesson) {
    const link = makeElement("a", "review-lesson", "Review Lesson " + lesson.number + ": " + lesson.title);
    link.href = getStepAddress(quiz.module.id, lesson.id);
    const line = makeElement("p", "review-lesson-line");
    line.append(link);
    item.append(line);
  }
  const source = findSource(question.source && question.source.id);
  if (source) {
    const line = makeElement("p", "review-source", "Source: ");
    line.append(buildCitation(source));
    if (question.source.section) line.append(document.createTextNode(" (" + question.source.section + ")"));
    item.append(line);
  }
  return item;
}
