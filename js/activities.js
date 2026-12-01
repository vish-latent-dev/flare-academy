// activities.js: each module's main activity. Monday: the Training Lab (Module 1),
// a simple keyword counter that shows how training examples shape what an AI
// "knows." It is labeled as a simulation, not a real language model.
// Owners: Member B (logic) and Member C (the announcements).

// Common words the sorter ignores, so it learns from words that carry meaning.
const STOP_WORDS = ["the", "and", "for", "are", "with", "our", "you", "your", "this", "that", "will", "from", "all", "any", "who", "can", "has", "have", "but", "not", "its", "into", "out", "join", "come", "new", "get", "after", "before", "room", "meet", "meets", "week", "next", "today", "need", "needs", "bring", "sign", "welcome", "everyone", "school", "club", "students", "at", "on", "in", "of", "to", "a", "is", "be", "we", "us", "by", "or", "if", "an", "up"];

let lab = null;   // the Training Lab on screen: its data, picks, trained sorter and progress

// Draws a module's activity. Modules without activity data show the step placeholder instead.
function renderActivity(area, module, step) {
  if (!module.activity || !module.activity.pool) {
    renderStepPlaceholder(area, module, step);
    return;
  }
  renderTrainingLab(area, module, step);
}

// Splits text into lowercase words, skipping short and common ones.
function tokenize(text) {
  return text.toLowerCase().split(/[^a-z]+/).filter((word) => word.length > 2 && !STOP_WORDS.includes(word));
}

// "Trains" the sorter: counts how often each word appears in each category's examples.
function trainSorter(examples, categories) {
  const counts = {};
  categories.forEach((category) => { counts[category.id] = {}; });
  examples.forEach((example) => {
    tokenize(example.text).forEach((word) => {
      counts[example.category][word] = (counts[example.category][word] || 0) + 1;
    });
  });
  return counts;
}

// Labels new text with the category whose training words it matches most. No matches means "unsure".
function classify(counts, categories, text) {
  const words = tokenize(text);
  let bestId = "unsure";
  let bestScore = 0;
  let tie = false;
  categories.forEach((category) => {
    const score = words.reduce((sum, word) => sum + (counts[category.id][word] || 0), 0);
    if (score > bestScore) { bestId = category.id; bestScore = score; tie = false; }
    else if (score === bestScore && score > 0) tie = true;
  });
  return tie ? "unsure" : bestId;
}

// Finds a category's display name, like "STEM".
function categoryLabel(categoryId) {
  if (categoryId === "unsure") return "Not sure";
  const category = lab.data.categories.find((item) => item.id === categoryId);
  return category ? category.label : categoryId;
}

// Draws the Training Lab: Part A trains and tests the sorter; Part B finds an unsupported claim.
function renderTrainingLab(area, module, step) {
  const data = module.activity;
  lab = { area, module, step, data, picked: [], counts: null, partADone: false, partBDone: false, parts: {} };

  const card = makeElement("section", "activity-card");
  const heading = makeElement("h2", "", data.title);
  card.append(heading);
  if (data.objective) card.append(makeElement("p", "", data.objective));
  if (data.label) card.append(makeElement("p", "practice-label", data.label));

  const partA = makeElement("section", "activity-part");
  partA.append(makeElement("h3", "", "Part A: Train it, then test it"));
  if (data.instructions) partA.append(makeElement("p", "", data.instructions));
  const counter = makeElement("p", "pick-counter");
  counter.setAttribute("aria-live", "polite");
  const pool = makeElement("ul", "training-pool");
  data.pool.forEach((item) => pool.append(buildPoolItem(item)));
  const trainButton = makeButton("button button-primary", "Train the sorter", showTraining);
  const results = makeElement("div", "training-results");
  partA.append(counter, pool, trainButton, results);

  const partB = makeElement("section", "activity-part");
  partB.append(makeElement("h3", "", "Part B: Spot the unsupported claim"));
  const partBHolder = makeElement("div");
  partB.append(partBHolder);

  const done = makeElement("div", "activity-done");
  card.append(partA, partB, done);
  area.replaceChildren(card, buildStepButtons(module, step));

  lab.parts = { counter, pool, trainButton, results, done };
  updatePickCounter();
  renderTryIt(partBHolder, {
    engine: "tap-sentence",
    title: "Spot the unsupported claim",
    instructions: data.partB.instructions,
    label: data.partB.label,
    passages: [data.partB.passage],
    summary: ""
  }, {
    onAnswer: (isCorrect) => setPhoenixState(isCorrect ? "correct" : "retry"),
    onComplete: () => { lab.partBDone = true; checkLabDone(); }
  });
}

// Builds one announcement the student can pick for training.
function buildPoolItem(item) {
  const row = makeElement("li");
  const button = makeButton("pool-item");
  button.setAttribute("aria-pressed", "false");
  button.append(makeElement("span", "pool-text", item.text), makeElement("span", "pool-tag", categoryLabel(item.category)));
  button.addEventListener("click", () => togglePick(item, button));
  row.append(button);
  return row;
}

// Adds or removes an announcement from the training set, up to the limit.
function togglePick(item, button) {
  const index = lab.picked.indexOf(item);
  if (index >= 0) {
    lab.picked.splice(index, 1);
    button.setAttribute("aria-pressed", "false");
  } else if (lab.picked.length < lab.data.pickCount) {
    lab.picked.push(item);
    button.setAttribute("aria-pressed", "true");
  } else {
    lab.parts.counter.textContent = "You’ve picked " + lab.data.pickCount + ". Unpick one to swap it.";
    return;
  }
  updatePickCounter();
}

// Shows how many are picked, how they split by category, and turns Train on at the limit.
function updatePickCounter() {
  const split = lab.data.categories.map((category) => lab.picked.filter((item) => item.category === category.id).length + " " + category.label);
  lab.parts.counter.textContent = "Picked " + lab.picked.length + " of " + lab.data.pickCount + " (" + split.join(", ") + ").";
  lab.parts.trainButton.disabled = lab.picked.length !== lab.data.pickCount;
}

// Trains the sorter on the picked examples and shows the words it learned for each category.
function showTraining() {
  lab.counts = trainSorter(lab.picked, lab.data.categories);
  const learned = makeElement("div", "learned");
  learned.append(makeElement("p", "finish-label", "What the sorter learned: the words it saw most in each category"));
  lab.data.categories.forEach((category) => {
    const top = Object.entries(lab.counts[category.id]).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const examples = lab.picked.filter((item) => item.category === category.id).length;
    const text = top.length ? top.map(([word, count]) => word + " (" + count + ")").join(", ") : "nothing: no examples";
    learned.append(makeElement("p", "learned-row", category.label + ", from " + examples + " example" + (examples === 1 ? "" : "s") + ": " + text));
  });
  const testButton = makeButton("button button-primary", "Test it on " + lab.data.tests.length + " new announcements", showTestResults);
  lab.parts.results.replaceChildren(learned, testButton);
  testButton.focus();
}

// Tests the sorter on new announcements and explains the result.
function showTestResults() {
  const list = makeElement("ul", "test-results");
  let right = 0;
  lab.data.tests.forEach((test) => {
    const guess = classify(lab.counts, lab.data.categories, test.text);
    const isRight = guess === test.category;
    if (isRight) right += 1;
    const row = makeElement("li");
    row.dataset.right = String(isRight);
    row.append(
      makeElement("p", "test-text", test.text),
      makeElement("p", "test-verdict", (isRight ? "Right: " : "Wrong: ") + "the sorter said " + categoryLabel(guess) + "; it’s really " + categoryLabel(test.category) + ".")
    );
    if (typeof makeIcon === "function") row.lastChild.prepend(makeIcon(isRight ? "tick" : "cross", "verdict-icon"));
    list.append(row);
  });

  const summary = makeElement("p", "test-summary");
  if (right < lab.data.tests.length) {
    summary.append(makeElement("strong", "", "It only knows what you showed it. "), makeElement("span", "", "The sorter got " + right + " of " + lab.data.tests.length + ". Look at which categories had few examples: that’s where it went wrong."));
    setPhoenixState("guide");
  } else {
    summary.append(makeElement("strong", "", "All " + right + " right. "), makeElement("span", "", "Now pick a lopsided set, like mostly one category, and test again. Watch what breaks."));
    setPhoenixState("correct");
  }
  const again = makeButton("button button-quiet", "Pick a new training set", resetPicks);
  lab.parts.results.replaceChildren(list, summary, again);
  summary.tabIndex = -1;
  summary.focus();
  lab.partADone = true;
  checkLabDone();
}

// Clears the picks so the student can train the sorter again.
function resetPicks() {
  lab.picked = [];
  lab.parts.pool.querySelectorAll("button").forEach((button) => button.setAttribute("aria-pressed", "false"));
  lab.parts.results.replaceChildren();
  updatePickCounter();
  lab.parts.pool.querySelector("button").focus();
}

// When both parts are done: record the activity (XP only the first time), then show the
// reward panel beside the result: +20 XP the first time, Ember's meter and the next step.
function checkLabDone() {
  if (!lab.partADone || !lab.partBDone || lab.parts.done.childElementCount) return;
  const before = typeof takeProgressSnapshot === "function" ? takeProgressSnapshot() : null;
  const isNew = recordActivityComplete(lab.module.id, lab.data.id);
  refreshStepNavigator();
  const nextLink = buildNextLink(lab.module, lab.step, "button button-primary");
  const summary = lab.data.summary || "Both parts are done.";
  if (before && typeof buildRewardPanel === "function") {
    lab.parts.done.append(buildRewardPanel(before, {
      heading: "Training Lab: done",
      detail: summary,
      emberSays: isNew ? "" : "You’ve finished this lab before, so your XP stays the same.",
      next: { label: nextLink.textContent, href: nextLink.getAttribute("href") }
    }));
  } else {
    if (isNew) {
      showToast("+" + XP_PER_ACTIVITY + " XP");
      refreshProgressHud();
    }
    setPhoenixState("lessonComplete");
    lab.parts.done.append(makeElement("p", "tryit-done-title", "Training Lab: done"), makeElement("p", "", summary), nextLink);
  }
  celebrateNewProgress();
}
