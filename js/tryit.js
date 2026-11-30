// tryit.js: the five Try-it engines. Each lesson's Try it is data in its js/content/ file,
// and one of these functions turns that data into something to do. Every engine
// works by click, tap and keyboard, and never needs dragging. Owner: Member B.

const ENGINES = {
  "pick-reveal": renderPickReveal,
  compare: renderCompare,
  "tap-sentence": renderTapSentence,
  sort: renderSort,
  build: renderBuild
};

// Draws a Try it. hooks.onAnswer(isCorrect, isFirstTry) runs after each answer;
// hooks.onComplete(result) runs once, when the student finishes.
function renderTryIt(container, tryIt, hooks) {
  const engine = ENGINES[tryIt && tryIt.engine];
  if (!engine) {
    container.replaceChildren(makeInDevelopmentNote("This Try it is being built."));
    return;
  }
  const frame = buildEngineFrame(tryIt);
  container.replaceChildren(frame.root);
  engine(frame, tryIt, makeSafeHooks(hooks));
}

// Fills in missing hooks and makes sure onComplete runs only once.
function makeSafeHooks(hooks) {
  let finished = false;
  return {
    onAnswer: (hooks && hooks.onAnswer) || function () {},
    onComplete(result) {
      if (finished) return;
      finished = true;
      if (hooks && hooks.onComplete) hooks.onComplete(result);
    }
  };
}

// Makes the honest "In development" note used for anything not built yet.
function makeInDevelopmentNote(text) {
  const note = makeElement("p", "in-development");
  note.append(makeElement("strong", "", "In development"), makeElement("span", "", text));
  return note;
}

// Builds the parts every engine shares: title, instructions, label, work area and feedback.
function buildEngineFrame(tryIt) {
  const root = makeElement("div", "tryit");
  root.dataset.engine = tryIt.engine;
  if (tryIt.label) root.append(makeElement("p", "practice-label", tryIt.label));
  if (tryIt.instructions) root.append(makeElement("p", "tryit-instructions", tryIt.instructions));
  const progress = makeElement("p", "tryit-progress");
  const body = makeElement("div", "tryit-body");
  const feedback = makeElement("p", "tryit-feedback");
  feedback.setAttribute("aria-live", "polite");
  const actions = makeElement("div", "tryit-actions");
  root.append(progress, body, feedback, actions);
  return { root, progress, body, feedback, actions };
}

// Shows feedback with a word first ("Right." or "Not quite."), so color is never the only clue.
function setFeedback(frame, kind, word, text) {
  frame.feedback.dataset.kind = kind || "";
  frame.feedback.replaceChildren();
  if (word) frame.feedback.append(makeElement("strong", "", word + " "));
  if (text) frame.feedback.append(makeElement("span", "", text));
}

// Shows one button in the actions row, like "Next round" or "Finish".
function setAction(frame, label, onClick) {
  frame.actions.replaceChildren(makeButton("button button-primary", label, onClick));
}

// Shows the closing summary and tells the lesson the Try it is done.
function finishEngine(frame, tryIt, hooks, result) {
  frame.progress.textContent = "";
  frame.actions.replaceChildren();
  setFeedback(frame, "", "", "");
  const done = makeElement("div", "tryit-done");
  done.append(makeElement("p", "tryit-done-title", "Try it: done"));
  if (result.total) done.append(makeElement("p", "", "Right on the first try: " + result.firstTry + " of " + result.total + "."));
  if (tryIt.summary) done.append(makeElement("p", "", tryIt.summary));
  frame.root.append(done);
  hooks.onComplete(result);
}

// Marks every button in a group as finished so it can't be pressed again.
function lockButtons(container, selector) {
  container.querySelectorAll(selector).forEach((button) => { button.disabled = true; });
}

/* ---------- pick-reveal: choose, then see the odds or the best answer ---------- */

// Plays rounds where the student picks an option, then sees every option explained.
function renderPickReveal(frame, tryIt, hooks) {
  const result = { firstTry: 0, total: 0 };
  let roundIndex = 0;

  // Draws the current round's prompt and options.
  function showRound() {
    const round = tryIt.rounds[roundIndex];
    frame.progress.textContent = "Round " + (roundIndex + 1) + " of " + tryIt.rounds.length;
    setFeedback(frame, "", "", "");
    frame.actions.replaceChildren();
    const options = makeElement("div", "choice-list");
    round.options.forEach((option, index) => {
      options.append(makeButton("choice", option.text, () => reveal(index)));
    });
    frame.body.replaceChildren(makeElement("p", "pick-prompt", round.prompt), options);
  }

  // Reveals the odds and explanations after a pick.
  function reveal(pickedIndex) {
    const round = tryIt.rounds[roundIndex];
    const hasOdds = round.options.some((option) => typeof option.odds === "number");
    const isBest = pickedIndex === round.best;
    result.total += 1;
    if (isBest) result.firstTry += 1;
    hooks.onAnswer(isBest, true);

    frame.body.querySelectorAll(".choice").forEach((button, index) => {
      button.disabled = true;
      if (index === pickedIndex) button.dataset.picked = "true";
      if (index === round.best) button.dataset.best = "true";
    });
    if (hasOdds) frame.body.append(buildOddsChart(round.options, round.best, null));

    const bestText = round.options[round.best].text;
    const why = round.options[pickedIndex].why || "";
    if (isBest) setFeedback(frame, "right", hasOdds ? "Most likely." : "Right.", why);
    else setFeedback(frame, hasOdds ? "info" : "wrong", hasOdds ? "Good guess." : "Not quite.", "The best answer was \"" + bestText + "\". " + why);

    if (round.creativity) frame.body.append(buildCreativityLab(round));
    const isLast = roundIndex === tryIt.rounds.length - 1;
    setAction(frame, isLast ? "Finish" : "Next round", () => {
      if (isLast) finishEngine(frame, tryIt, hooks, result);
      else { roundIndex += 1; showRound(); }
    });
  }

  showRound();
}

// Draws a bar for each option's odds, like "jelly 82%". oddsList overrides the stored odds.
function buildOddsChart(options, bestIndex, oddsList) {
  const chart = makeElement("div", "odds-chart");
  options.forEach((option, index) => {
    const odds = oddsList ? oddsList[index] : (option.odds || 0);
    const row = makeElement("div", "odds-row");
    if (index === bestIndex) row.dataset.best = "true";
    const bar = makeElement("span", "odds-bar");
    const fill = makeElement("span", "odds-fill");
    fill.style.width = Math.max(odds, 0.5) + "%";
    bar.append(fill);
    row.append(makeElement("span", "odds-word", option.text), bar, makeElement("span", "odds-value", Math.round(odds) + "%"));
    chart.append(row);
  });
  return chart;
}

// Turns odds into new odds for a creativity setting: higher creativity flattens them.
function applyCreativity(options, creativity) {
  const weights = options.map((option) => Math.pow(Math.max(option.odds || 0, 0.1) / 100, 1 / creativity));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map((weight) => (weight / total) * 100);
}

// Picks one option at random, using the odds as chances.
function pickByOdds(options, oddsList) {
  let roll = Math.random() * 100;
  for (let index = 0; index < options.length; index += 1) {
    roll -= oddsList[index];
    if (roll <= 0) return options[index].text;
  }
  return options[options.length - 1].text;
}

// Describes a creativity setting in words.
function describeCreativity(value) {
  if (value < 0.7) return "Low: it almost always picks the top word";
  if (value <= 1.3) return "Normal";
  return "High: surprising words win more often";
}

// Builds the Creativity slider and the "Let it pick a word" button.
function buildCreativityLab(round) {
  const lab = makeElement("div", "creativity-lab");
  const sliderId = "creativity-" + Math.random().toString(36).slice(2, 8);
  const label = makeElement("label", "creativity-label", "Creativity");
  label.htmlFor = sliderId;
  const slider = makeElement("input");
  slider.type = "range";
  slider.id = sliderId;
  slider.min = "0.3";
  slider.max = "2.5";
  slider.step = "0.1";
  slider.value = "1";
  const setting = makeElement("p", "creativity-setting", describeCreativity(1));
  const chartHolder = makeElement("div");
  const picks = [];
  const picksLine = makeElement("p", "creativity-picks");
  picksLine.setAttribute("aria-live", "polite");

  // Redraws the bars for the slider's current setting.
  function redraw() {
    const value = Number(slider.value);
    setting.textContent = describeCreativity(value);
    chartHolder.replaceChildren(buildOddsChart(round.options, round.best, applyCreativity(round.options, value)));
  }

  const pickButton = makeButton("button button-quiet", "Let it pick a word", () => {
    picks.push(pickByOdds(round.options, applyCreativity(round.options, Number(slider.value))));
    picksLine.textContent = "It picked: " + picks.slice(-8).join(", ");
  });

  slider.addEventListener("input", redraw);
  lab.append(
    makeElement("p", "creativity-intro", "Real chatbots have a setting like this. Slide it, then press the button a few times."),
    label, slider, setting, chartHolder, pickButton, picksLine
  );
  redraw();
  return lab;
}

/* ---------- compare: two versions side by side ---------- */

// Plays rounds where the student compares two versions and picks one.
function renderCompare(frame, tryIt, hooks) {
  const result = { firstTry: 0, total: 0 };
  let roundIndex = 0;

  // Draws the current round's two versions.
  function showRound() {
    const round = tryIt.rounds[roundIndex];
    frame.progress.textContent = "Round " + (roundIndex + 1) + " of " + tryIt.rounds.length;
    setFeedback(frame, "", "", "");
    frame.actions.replaceChildren();
    const parts = [];
    if (round.context) parts.push(makeElement("p", "compare-context", round.context));
    parts.push(makeElement("p", "compare-question", round.question));
    const grid = makeElement("div", "compare-grid");
    round.versions.forEach((version, index) => {
      const panel = makeElement("div", "compare-panel");
      panel.append(
        makeElement("p", "compare-name", version.name),
        makeElement("p", "compare-text", version.text),
        makeButton("button button-quiet compare-pick", "Pick " + version.name, () => choose(index))
      );
      grid.append(panel);
    });
    parts.push(grid);
    frame.body.replaceChildren(...parts);
  }

  // Shows whether the pick was right, and why.
  function choose(pickedIndex) {
    const round = tryIt.rounds[roundIndex];
    const isRight = pickedIndex === round.answer;
    result.total += 1;
    if (isRight) result.firstTry += 1;
    hooks.onAnswer(isRight, true);
    lockButtons(frame.body, ".compare-pick");
    frame.body.querySelectorAll(".compare-panel").forEach((panel, index) => {
      if (index === pickedIndex) panel.dataset.picked = "true";
      if (index === round.answer) panel.dataset.answer = "true";
    });
    setFeedback(frame, isRight ? "right" : "wrong", isRight ? "Right." : "Not quite.", round.why);
    const isLast = roundIndex === tryIt.rounds.length - 1;
    setAction(frame, isLast ? "Finish" : "Next round", () => {
      if (isLast) finishEngine(frame, tryIt, hooks, result);
      else { roundIndex += 1; showRound(); }
    });
  }

  showRound();
}

/* ---------- tap-sentence: find the sentence that's wrong ---------- */

// Plays passages where the student taps the false or unsupported sentence.
function renderTapSentence(frame, tryIt, hooks) {
  const result = { firstTry: 0, total: 0 };
  let passageIndex = 0;

  // Draws one passage with every sentence as a button.
  function showPassage() {
    const passage = tryIt.passages[passageIndex];
    let missed = false;
    frame.progress.textContent = tryIt.passages.length > 1 ? "Passage " + (passageIndex + 1) + " of " + tryIt.passages.length : "";
    setFeedback(frame, "", "", "");
    frame.actions.replaceChildren();

    const box = makeElement("div", "tap-passage");
    if (passage.heading) box.append(makeElement("p", "tap-heading", passage.heading));
    const text = makeElement("p", "tap-text");
    passage.sentences.forEach((sentence) => {
      const button = makeButton("tap-sentence", sentence.text);
      button.addEventListener("click", () => tap(sentence, button));
      text.append(button, document.createTextNode(" "));
    });
    box.append(text);
    frame.body.replaceChildren(box);

    // Checks a tapped sentence: the flagged one ends the passage; others explain and let you keep looking.
    function tap(sentence, button) {
      if (sentence.flag) {
        result.total += 1;
        if (!missed) result.firstTry += 1;
        hooks.onAnswer(true, !missed);
        button.dataset.state = "found";
        lockButtons(text, "button");
        setFeedback(frame, "right", "Found it.", sentence.why);
        const isLast = passageIndex === tryIt.passages.length - 1;
        setAction(frame, isLast ? "Finish" : "Next passage", () => {
          if (isLast) finishEngine(frame, tryIt, hooks, result);
          else { passageIndex += 1; showPassage(); }
        });
        return;
      }
      if (!missed) hooks.onAnswer(false, true);
      missed = true;
      button.dataset.state = "fine";
      button.disabled = true;
      setFeedback(frame, "wrong", "Not this one.", sentence.why);
    }
  }

  showPassage();
}

/* ---------- sort: put each card in a bin ---------- */

// Plays cards one at a time; the student sorts each one into a bin.
function renderSort(frame, tryIt, hooks) {
  const result = { firstTry: 0, total: 0 };
  let cardIndex = 0;

  // Draws the current card and the bin buttons.
  function showCard() {
    const card = tryIt.cards[cardIndex];
    frame.progress.textContent = "Card " + (cardIndex + 1) + " of " + tryIt.cards.length;
    setFeedback(frame, "", "", "");
    frame.actions.replaceChildren();
    const shown = tryIt.look === "permission" ? buildPermissionCard(tryIt, card) : makeElement("p", "sort-card", card.text);
    const bins = makeElement("div", "sort-bins");
    tryIt.bins.forEach((bin) => {
      const button = makeButton("button button-quiet sort-bin", bin.label, () => choose(bin));
      button.dataset.bin = bin.id;
      bins.append(button);
    });
    frame.body.replaceChildren(shown, bins);
  }

  // Shows whether the bin was right, and why.
  function choose(bin) {
    const card = tryIt.cards[cardIndex];
    const isRight = bin.id === card.bin;
    result.total += 1;
    if (isRight) result.firstTry += 1;
    hooks.onAnswer(isRight, true);
    lockButtons(frame.body, ".sort-bin");
    frame.body.querySelectorAll(".sort-bin").forEach((button) => {
      if (button.dataset.bin === bin.id) button.dataset.picked = "true";
      if (button.dataset.bin === card.bin) button.dataset.answer = "true";
    });
    const better = tryIt.bins.find((item) => item.id === card.bin);
    setFeedback(frame, isRight ? "right" : "wrong", isRight ? "Right." : "Not quite.", (isRight ? "" : "Better: " + better.label + ". ") + card.why);
    const isLast = cardIndex === tryIt.cards.length - 1;
    setAction(frame, isLast ? "Finish" : "Next card", () => {
      if (isLast) finishEngine(frame, tryIt, hooks, result);
      else { cardIndex += 1; showCard(); }
    });
  }

  showCard();
}

// Draws a card as an app's permission request, for the privacy lesson.
function buildPermissionCard(tryIt, card) {
  const box = makeElement("div", "permission-card");
  box.append(
    makeElement("p", "permission-app", (tryIt.appName || "StudyPlanner") + " (a practice app) wants to:"),
    makeElement("p", "permission-request", card.text)
  );
  return box;
}

/* ---------- build: assemble a prompt from blocks ---------- */

// Lets the student build a prompt one part at a time; each part removes one thing the AI had to guess.
function renderBuild(frame, tryIt, hooks) {
  const chosen = {};
  const preview = makeElement("p", "build-preview-text", tryIt.start);
  const previewBox = makeElement("div", "build-preview");
  previewBox.append(makeElement("p", "build-preview-label", "Your prompt"), preview);

  const notes = makeElement("ul", "guess-notes");
  tryIt.slots.forEach((slot) => {
    const note = makeElement("li", "guess-note", slot.guess);
    note.dataset.slot = slot.id;
    notes.append(note);
  });
  const notesBox = makeElement("div", "guess-board");
  notesBox.append(makeElement("p", "guess-board-label", "What the AI would have to guess"), notes);

  const slotsBox = makeElement("div", "build-slots");
  tryIt.slots.forEach((slot) => slotsBox.append(buildSlot(slot)));

  frame.body.replaceChildren(previewBox, notesBox, slotsBox);
  updateBuild();

  // Builds one slot: a labeled group of option buttons.
  function buildSlot(slot) {
    const group = makeElement("fieldset", "build-slot");
    group.append(makeElement("legend", "", slot.label));
    slot.options.forEach((option) => {
      const button = makeButton("choice choice-small", option);
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        chosen[slot.id] = option;
        group.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
        updateBuild();
      });
      group.append(button);
    });
    return group;
  }

  // Updates the prompt preview and peels off the guesses that are now answered.
  function updateBuild() {
    const parts = tryIt.slots.filter((slot) => chosen[slot.id]).map((slot) => chosen[slot.id]);
    preview.textContent = parts.length ? parts.join(" ") : tryIt.start;
    notes.querySelectorAll(".guess-note").forEach((note) => {
      note.dataset.gone = String(Boolean(chosen[note.dataset.slot]));
    });
    const left = tryIt.slots.length - parts.length;
    frame.progress.textContent = left ? "Guesses left: " + left + " of " + tryIt.slots.length : "No guesses left";
    if (!left) {
      setFeedback(frame, "right", "No guesses left.", "Every part the AI needed is in your prompt.");
      finishEngineOnce();
    }
  }

  let finished = false;
  // Finishes the first time every slot is filled; the student can still change parts afterward.
  function finishEngineOnce() {
    if (finished) return;
    finished = true;
    const done = makeElement("div", "tryit-done");
    done.append(makeElement("p", "tryit-done-title", "Try it: done"));
    if (tryIt.summary) done.append(makeElement("p", "", tryIt.summary));
    frame.root.append(done);
    hooks.onComplete({ firstTry: 0, total: 0 });
  }
}
