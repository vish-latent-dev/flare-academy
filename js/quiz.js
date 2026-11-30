// quiz.js: the module quiz. Each try draws 5 questions from the module's bank of 10:
// one from each lesson, then 2 more at random. Pass with 4 of 5; the best score is kept.
// No timer, and no hints before submitting. Owner: Member B.

const QUIZ_LENGTH = 5;

let quiz = null;   // the quiz on screen: its area, module, step and current attempt

// Shuffles a copy of a list into random order.
function shuffle(list) {
  const copy = list.slice();
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

// Lists a module's questions from the bank in questions.js.
function getModuleQuestions(moduleId) {
  if (typeof QUESTIONS === "undefined") return [];
  return QUESTIONS.filter((question) => question.module === moduleId);
}

// Finds one question by its id.
function findQuestion(questionId) {
  return QUESTIONS.find((question) => question.id === questionId) || null;
}

// Draws 5 question ids: one from each lesson, then 2 more from the rest, in random order.
function drawQuiz(moduleId) {
  const bank = getModuleQuestions(moduleId);
  const picked = [];
  const module = MODULES.find((item) => item.id === moduleId);
  (module ? module.lessons.map((lesson) => lesson.id) : []).forEach((lessonId) => {
    const fromLesson = shuffle(bank.filter((question) => question.lesson === lessonId));
    if (fromLesson.length) picked.push(fromLesson[0]);
  });
  shuffle(bank.filter((question) => !picked.includes(question)))
    .slice(0, QUIZ_LENGTH - picked.length)
    .forEach((question) => picked.push(question));
  return shuffle(picked).map((question) => question.id);
}

// The session-storage key for a module's quiz attempt.
function quizKey(moduleId) {
  return SESSION_PREFIX + "quiz." + moduleId;
}

// Loads the attempt in progress, so a refresh keeps the same questions and answers.
function loadAttempt(moduleId) {
  try {
    const attempt = JSON.parse(sessionStorage.getItem(quizKey(moduleId)));
    if (attempt && attempt.ids.every((id) => findQuestion(id))) return attempt;
  } catch (error) {
    // No attempt saved, or session storage is blocked.
  }
  return null;
}

// Saves the attempt in progress for this tab.
function saveAttempt() {
  try {
    sessionStorage.setItem(quizKey(quiz.module.id), JSON.stringify(quiz.attempt));
  } catch (error) {
    // Session storage is blocked; the quiz still works until the page is refreshed.
  }
}

// Clears the attempt once it's submitted.
function clearAttempt() {
  try {
    sessionStorage.removeItem(quizKey(quiz.module.id));
  } catch (error) {
    // Nothing to clear.
  }
}

// Starts the quiz step: picks up an attempt in progress, or shows the start screen.
function renderQuiz(area, module, step) {
  quiz = { area, module, step, attempt: loadAttempt(module.id) };
  if (quiz.attempt) showQuestion(quiz.attempt.index);
  else showQuizStart();
}

// Replaces the quiz area with a card and moves focus to its heading.
function showQuizCard(card) {
  quiz.area.replaceChildren(card);
  const heading = card.querySelector("h2");
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

// The start screen: how the quiz works, the best score so far, and Start Quiz.
function showQuizStart() {
  const best = loadState().quizBest[quiz.module.id];
  const card = makeElement("section", "quiz-card");
  const rules = makeElement("ul");
  ["5 questions drawn from a bank of " + getModuleQuestions(quiz.module.id).length + ", so every try is different.",
    "No timer. Answer all 5, then submit.",
    "Pass with 4 of 5. Retake it as often as you like; your best score is kept."].forEach((rule) => rules.append(makeElement("li", "", rule)));
  card.append(makeElement("h2", "", "Module " + quiz.module.number + " quiz"), rules);
  if (best !== undefined) card.append(makeElement("p", "card-note", "Your best score so far: " + best + " of 5."));
  const actions = makeElement("div", "actions");
  actions.append(makeButton("button button-primary", "Start quiz", startAttempt));
  card.append(actions);
  showQuizCard(card);
}

// Draws a fresh set of questions and shows the first one.
function startAttempt() {
  quiz.attempt = { ids: drawQuiz(quiz.module.id), answers: {}, index: 0 };
  saveAttempt();
  showQuestion(0);
}

// Shows one question as a group of radio buttons, with Previous, Next and Submit.
function showQuestion(index) {
  const attempt = quiz.attempt;
  attempt.index = index;
  saveAttempt();
  const question = findQuestion(attempt.ids[index]);
  const card = makeElement("section", "quiz-card");
  card.append(makeElement("p", "step-number", "Question " + (index + 1) + " of " + attempt.ids.length));

  const group = makeElement("fieldset", "quiz-question");
  const legend = makeElement("legend");
  legend.append(makeElement("h2", "", question.text));
  group.append(legend);
  question.choices.forEach((choice) => {
    const inputId = "quiz-" + question.id + "-" + choice.id;
    const row = makeElement("div", "quiz-choice");
    const input = makeElement("input");
    input.type = "radio";
    input.name = "quiz-" + question.id;
    input.id = inputId;
    input.value = choice.id;
    input.checked = attempt.answers[question.id] === choice.id;
    input.addEventListener("change", () => {
      attempt.answers[question.id] = choice.id;
      saveAttempt();
      status.textContent = "Answered " + Object.keys(attempt.answers).length + " of " + attempt.ids.length + ".";
      message.textContent = "";
    });
    const label = makeElement("label", "", choice.text);
    label.htmlFor = inputId;
    row.append(input, label);
    group.append(row);
  });

  const status = makeElement("p", "card-note", "Answered " + Object.keys(attempt.answers).length + " of " + attempt.ids.length + ".");
  const message = makeElement("p", "quiz-message");
  message.setAttribute("aria-live", "polite");

  const nav = makeElement("div", "quiz-nav");
  if (index > 0) nav.append(makeButton("button button-quiet", "Previous question", () => showQuestion(index - 1)));
  if (index < attempt.ids.length - 1) nav.append(makeButton("button button-primary", "Next question", () => showQuestion(index + 1)));
  nav.append(makeButton(index === attempt.ids.length - 1 ? "button button-primary" : "button button-quiet", "Submit quiz", () => submitQuiz(message)));

  card.append(group, status, message, nav);
  showQuizCard(card);
}

// Scores the quiz if every question is answered; otherwise names the ones still open.
function submitQuiz(message) {
  const attempt = quiz.attempt;
  const missing = attempt.ids.map((id, index) => (attempt.answers[id] ? null : index + 1)).filter(Boolean);
  if (missing.length) {
    message.textContent = "Answer question" + (missing.length > 1 ? "s " : " ") + missing.join(" and ") + " before submitting.";
    return;
  }
  const score = attempt.ids.filter((id) => attempt.answers[id] === findQuestion(id).answer).length;
  const passedBefore = hasPassedQuiz(loadState(), quiz.module.id);
  recordQuizScore(quiz.module.id, score);
  const passedNow = hasPassedQuiz(loadState(), quiz.module.id);
  clearAttempt();

  if (passedNow && !passedBefore) {
    showToast("+" + XP_PER_QUIZ_PASS + " XP");
    refreshProgressHud();
  }
  setPhoenixState(score >= PASSING_SCORE ? "correct" : "retry");
  if (passedNow && !passedBefore) celebrateNewProgress();
  refreshStepNavigator();
  showResults(score, attempt);
}

// Shows the score, then every question with an explanation for each choice and its source.
function showResults(score, attempt) {
  const passed = score >= PASSING_SCORE;
  const best = loadState().quizBest[quiz.module.id];
  const card = makeElement("section", "quiz-card");
  card.append(
    makeElement("h2", "", "You scored " + score + " of " + attempt.ids.length),
    buildStatusLine(passed ? { kind: "done", icon: "✓", word: "Passed", detail: "" } : { kind: "todo", icon: "○", word: "Not passed yet", detail: "pass with 4" }),
    makeElement("p", "card-note", "Best score: " + best + " of 5." + (passed ? "" : " Each retry draws a new set of questions."))
  );

  const actions = makeElement("div", "actions");
  const lessonsLink = makeElement("a", "button button-quiet", "Review the lessons");
  lessonsLink.href = getStepAddress(quiz.module.id, "lesson-1");
  actions.append(makeButton("button button-quiet", "Retry quiz", startAttempt), lessonsLink, buildNextLink(quiz.module, quiz.step, "button button-primary"));

  const review = makeElement("details", "quiz-review");
  review.append(makeElement("summary", "", "Review your answers"));
  attempt.ids.forEach((id, index) => review.append(buildReviewItem(findQuestion(id), attempt.answers[id], index)));

  card.append(actions, review);
  showQuizCard(card);
}

// Builds one reviewed question: your answer, the right one, why for every choice, and the source.
function buildReviewItem(question, chosenId, index) {
  const item = makeElement("div", "review-item");
  const wasRight = chosenId === question.answer;
  item.append(
    makeElement("p", "review-question", (index + 1) + ". " + question.text),
    buildStatusLine(wasRight ? { kind: "done", icon: "✓", word: "Right", detail: "" } : { kind: "current", icon: "✗", word: "Not right", detail: "" })
  );
  const list = makeElement("ul", "review-choices");
  question.choices.forEach((choice) => {
    const row = makeElement("li");
    const tags = [];
    if (choice.id === question.answer) tags.push("correct answer");
    if (choice.id === chosenId) tags.push("your answer");
    if (choice.id === question.answer) row.dataset.correct = "true";
    row.append(makeElement("strong", "", choice.text + (tags.length ? " (" + tags.join(", ") + ")" : "")), makeElement("span", "", " " + choice.explanation));
    list.append(row);
  });
  item.append(list);
  const source = findSource(question.source && question.source.id);
  if (source) {
    const line = makeElement("p", "review-source", "Source: ");
    line.append(buildCitation(source));
    if (question.source.section) line.append(document.createTextNode(" (" + question.source.section + ")"));
    item.append(line);
  }
  return item;
}
