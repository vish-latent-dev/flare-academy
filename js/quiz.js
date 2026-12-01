// quiz.js: the module quiz, one calm question at a time. Each try draws 10 questions
// from the module's bank: one from each lesson, then more at random. The learner picks
// an answer and presses Check answer, which locks only that answer; a short explanation
// appears right under the choices. Finish quiz saves the try and shows the result.
// Pass with 8 of 10. The best score is kept, and retakes are unlimited. No timer.
// Ember stays out of the quiz (see documentation/look-and-motion.md). Owner: Member B.

const QUIZ_LENGTH = 10;   // keep QUIZ_OUT_OF in storage.js the same number
const QUIZ_ATTEMPT_VERSION = 2;
const QUIZ_NUDGE_LINE = "Pick one answer first, then press Check answer.";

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

// Makes a fresh attempt: QUIZ_LENGTH new questions, nothing picked or checked yet.
function createAttempt(moduleId) {
  return { version: QUIZ_ATTEMPT_VERSION, ids: drawQuiz(moduleId), index: 0, selected: {}, checked: {}, finished: false };
}

// Turns a saved attempt (new or older shape) into the current shape, or null if it's damaged.
// Older attempts saved { ids, answers, index }: their picked answers come back unchecked.
// An attempt from the old 5-question quiz has the wrong length, so it starts fresh.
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

// The start screen, as one card tinted in the unit's colour: the unit's tile and title, four
// facts (questions, the pass mark, your best, the XP), what it covers and how checking works
// side by side, then one button.
function showQuizStart() {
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
  else if (passed) actions.append(makeNextQuietLink(getQuizNextAction()));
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

// Builds the question screen once: status, question, the explanation panel and the actions.
// Moving between questions refills these parts, so the screen itself stays put.
function buildQuestionScreen() {
  const screen = makeElement("section", "quiz-card quiz-asking");
  screen.setAttribute("aria-labelledby", "quiz-question-title");

  const status = makeElement("div", "quiz-status");
  const count = makeElement("p", "quiz-count");
  const steps = makeElement("ol", "quiz-steps");
  steps.setAttribute("aria-label", "Quiz progress");
  for (let index = 0; index < QUIZ_LENGTH; index += 1) steps.append(makeElement("li", "quiz-step"));
  const streak = makeElement("p", "quiz-streak");
  streak.hidden = true;
  if (typeof makeIcon === "function") streak.append(makeIcon("fire", "quiz-streak-icon"));
  streak.append(makeElement("span", "quiz-streak-number", "0"), makeElement("span", "", " in a row"));
  const top = makeElement("div", "quiz-status-top");
  top.append(count, streak);
  status.append(top, steps);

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
  feedback.append(bubble);

  const actions = makeElement("div", "quiz-actions");
  const previous = makeButton("button button-quiet quiz-previous", "Previous", goToPreviousQuestion);
  const primary = makeElement("button", "button button-primary quiz-primary", "Check answer");
  primary.type = "submit";
  actions.append(previous, primary);
  form.append(group, feedback, actions);

  const announcer = makeElement("p", "visually-hidden");
  announcer.setAttribute("aria-live", "polite");
  screen.append(status, form, announcer);
  quiz.parts = { screen, count, streak, steps, group, feedback, bubble, bubbleTitle, bubbleText, bubbleMore, previous, primary, announcer };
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

  parts.count.textContent = "Question " + (index + 1) + " of " + attempt.ids.length;
  fillQuestionGroup(question, checkedId);
  playQuestionEntry(options && options.direction);
  if (checkedId) showFeedback(buildQuizFeedback(question, checkedId), false);
  else showWaiting();
  updateQuizSteps();
  updateQuizActions();
  updateQuizStreak(false);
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
function countRightInARow(attempt) {
  let streak = 0;
  for (let index = attempt.index; index >= 0; index -= 1) {
    const question = findQuestion(attempt.ids[index]);
    const picked = question && attempt.checked[question.id];
    if (!picked) { if (index === attempt.index) continue; break; }
    if (picked !== question.answer) break;
    streak += 1;
  }
  return streak;
}

// Shows "3 in a row" beside the question count once two or more are right in a row; it pops
// once when the streak grows on a fresh check.
function updateQuizStreak(fresh) {
  const chip = quiz.parts.streak;
  const streak = countRightInARow(quiz.attempt);
  chip.hidden = streak < 2;
  chip.querySelector(".quiz-streak-number").textContent = String(streak);
  if (fresh && streak >= 2 && quizMotionAllowed()) {
    delete chip.dataset.pop;
    void chip.offsetWidth;   // lets the pop play again for the next one in a row
    chip.dataset.pop = "true";
  }
}

// Builds one full-width answer tile around a native radio button. After checking, the
// tile says in words whether your pick was right ("Correct") or not ("Not quite").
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
  return row;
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
    item.replaceChildren(makeElement("span", "visually-hidden", "Question " + (index + 1) + ": " + words[result] + (index === attempt.index ? ", on screen" : "")));
  });
}

// Sets the actions: Previous (after question 1) and one primary button that reads
// Check answer, Next question, or Finish quiz once every answer is checked.
function updateQuizActions() {
  const attempt = quiz.attempt;
  const parts = quiz.parts;
  const id = attempt.ids[attempt.index];
  parts.previous.hidden = attempt.index === 0;
  let label = "Check answer";
  if (attempt.checked[id]) {
    if (attempt.index < attempt.ids.length - 1) label = "Next question";
    else if (countChecked(attempt) === attempt.ids.length) label = "Finish quiz";
    else label = "Go to question " + (firstUncheckedIndex(attempt) + 1);
  }
  parts.primary.textContent = label;
  parts.primary.dataset.action = label === "Check answer" ? "check" : label === "Finish quiz" ? "finish" : "next";
}

// Runs whatever the primary button says: check, next question or finish.
function runPrimaryAction() {
  const action = quiz.parts.primary.dataset.action;
  if (action === "check") checkAnswer();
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

  const feedback = buildQuizFeedback(question, picked);
  fillQuestionGroup(question, picked);
  quiz.parts.group.dataset.justChecked = "true";   // only a fresh check lets the explanation rise in
  showFeedback(feedback, true);
  updateQuizSteps();
  updateQuizActions();
  updateQuizStreak(true);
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
function buildQuizScore(result, words) {
  const block = makeElement("div", "quiz-score");
  const number = makeElement("p", "quiz-score-number");
  number.append(makeElement("span", "visually-hidden", "Score: "), document.createTextNode(String(result.score)),
    makeElement("span", "quiz-score-of", " of " + QUIZ_LENGTH));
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
  return { label: "Back to your path", href: "learn.html" };
}

// Finds the lesson a missed question comes from, with its number and title.
function findQuizLesson(lessonId) {
  const index = quiz.module.lessons.findIndex((lesson) => lesson.id === lessonId);
  if (index < 0) return null;
  return { id: lessonId, number: quiz.module.number + "." + (index + 1), title: quiz.module.lessons[index].title };
}

// Shows the result: the reward panel leads (pass or not, the score, best score and real XP),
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
    extra: buildQuizScore(result, words),
    next: result.passed ? next : null,
    actions: result.passed ? actions : (next ? actions.concat(makeNextQuietLink(next)) : actions)
  };

  const screen = makeElement("div", "quiz-result");
  const panel = before && typeof buildRewardPanel === "function" ? buildRewardPanel(before, options) : buildPlainResult(options);
  markResultHeading(panel.querySelector("h2"), result.passed);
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
  card.append(makeElement("h2", "", options.heading), options.extra, actions);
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
  review.append(heading, makeElement("p", "quiz-review-intro", "Every choice, why it’s right or not, and where the idea comes from."), list);
  return review;
}

// Builds one reviewed question: right or missed, each choice with its explanation, and the source.
function buildReviewItem(question, chosenId, index) {
  const item = makeElement("li", "review-item");
  const wasRight = chosenId === question.answer;
  item.dataset.result = wasRight ? "right" : "missed";
  const status = makeElement("p", "review-status");
  const icon = makeElement("span", "review-status-icon");
  icon.setAttribute("aria-hidden", "true");
  if (typeof makeIcon === "function") icon.append(makeIcon(wasRight ? "tick" : "cross"));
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
    if (tags.length) top.append(makeElement("span", "review-choice-tags", tags.join(", ")));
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
