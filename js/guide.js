// guide.js: Ember's cue for each lesson card. Owner: Member B.
//
// A lesson shows one card at a time (js/lesson-player.js). Ember sits beside the card
// (on phones, just above the Check bar) and says one short cue for it: the lesson's own
// goal, the guess, the first sentence of a part, what to notice in a diagram, the Try
// it's first step, and so on. When the student answers, Ember reacts with the lesson's
// own explanation. Ember is scripted from the lesson text, never a chatbot.
//
// Uses, always checked with typeof first: isTryDone and getNextDestination
// (lesson-player.js), setPhoenixState (phoenix.js), focusDiagramPart and
// getDiagramParts (diagrams.js) and GUIDE_CUES (guide-cues.js).
// Provides showCardCue, guideReact, makeReactionLine and showStepGuide.

const GUIDE_BEAT_MS = 1100;   // the pause between diagram parts when a cue names two

// What kind of card it is, in the words above Ember's cue.
const GUIDE_KIND_LABELS = {
  goal: "Your goal", guess: "Your guess", part: "Read", check: "Quick check", try: "Try it",
  aha: "Key idea", takeaways: "Takeaways", exercise: "Exercise", reflect: "Reflect",
  sources: "Sources", finish: "Finish"
};

// Short opening words for reactions, used in turn so Ember doesn't repeat himself.
const GUIDE_OPENERS = {
  correct: ["Nice work.", "That's it.", "Exactly right."],
  retry: ["Good try.", "Close.", "Not quite yet."]
};

const GUIDE_NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

let guideOpenerCount = 0;   // which opening phrase comes next
let guideBeatTimers = [];   // waiting diagram highlights, cancelled when the card changes
let guideFocusFigure = null; // the diagram Ember is pointing into, if any


/* ---------- Small helpers ---------- */

// True when the student allows animation (the device setting and our Animations switch).
function guideMotionAllowed() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
}

// Gives back the first sentence of some text (or all of it when it's one sentence).
function firstSentence(text) {
  const match = String(text || "").match(/^.*?[.!?](?=\s|$)/);
  return match ? match[0] : String(text || "");
}

// Starts a verb phrase with a small letter ("Tell them apart" becomes "tell them apart"); acronyms stay as they are.
function lowerFirst(text) {
  const words = String(text || "");
  return /^[A-Z][a-z]/.test(words) ? words.charAt(0).toLowerCase() + words.slice(1) : words;
}

// Drops a final period so a phrase can sit inside a longer sentence.
function dropPeriod(text) {
  return String(text || "").replace(/\.$/, "");
}

// Joins names into a list a person would say: "A", "A and B", "A, B and C".
function joinNames(names) {
  if (names.length < 2) return names.join("");
  return names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
}

// Writes a small count as a word ("Three"), or as digits when it's big.
function countWord(count) {
  return GUIDE_NUMBER_WORDS[count] || String(count);
}

// Finds Ember's panel and its parts in module.html.
function getGuideParts() {
  return {
    panel: document.getElementById("focus-ember"),
    bubble: document.getElementById("ember-bubble"),
    kicker: document.getElementById("guide-kicker"),
    text: document.getElementById("ember-bubble-text"),
    announcer: document.getElementById("ember-announcer")
  };
}

// Says a line in the polite live region. Only for things the student asked for or did.
function announceGuide(text) {
  const announcer = getGuideParts().announcer;
  if (!announcer) return;
  announcer.textContent = "";
  setTimeout(() => { announcer.textContent = text; }, 60);
}

// Writes Ember's kicker and cue, and colours the bubble for a reaction ("" for a plain cue).
function setGuideLine(kicker, text, tone) {
  const parts = getGuideParts();
  if (!parts.text) return;
  if (parts.kicker) parts.kicker.textContent = kicker;
  parts.text.textContent = text;
  if (parts.bubble) {
    parts.bubble.dataset.open = "true";
    parts.bubble.dataset.tone = tone || "";
  }
}


/* ---------- Cues made from the lesson's own words ---------- */

// Looks up a cue written for this card in guide-cues.js, as { text, focus }.
function getCueEntry(player, key) {
  if (typeof GUIDE_CUES === "undefined" || !player) return null;
  const raw = GUIDE_CUES[player.module.id + "/" + player.lesson.id + "/" + key];
  if (!raw) return null;
  return typeof raw === "string" ? { text: raw } : raw;
}

// The written cue for a card: a part tries its diagram, example and plain keys in turn.
function getWrittenCue(player, card) {
  if (card.kind === "goal") return getCueEntry(player, "intro");
  if (card.kind === "guess") return getCueEntry(player, "intro/guess");
  if (card.kind === "part") {
    const key = "part-" + (card.data.index + 1);
    return getCueEntry(player, key + "/visual") || getCueEntry(player, key + "/example") || getCueEntry(player, key);
  }
  if (card.kind === "check") return getCueEntry(player, "part-" + (card.data.index + 1) + "/check");
  if (card.kind === "finish") return getCueEntry(player, "whats-next");
  return getCueEntry(player, card.key);
}

// True once this lesson's Try it is finished (asks lesson-player.js).
function guideTryDone() {
  return typeof isTryDone === "function" ? isTryDone() : false;
}

// Gives a cue that follows what the student already did: a guess made, a check answered, the Try it or lesson done.
function getStateCue(player, card) {
  if (card.kind === "guess" && player.memory.bet) return "Locked in: \"" + player.memory.bet + ".\" The Try it will show you what really happens.";
  if (card.kind === "check" && player.memory.checks[card.data.name]) return "You got this one. " + card.data.check.choices[card.data.check.answer].why;
  if (card.kind === "try" && guideTryDone()) return "Try it: done. The key idea is next, so you can compare it with your guess.";
  if (card.kind === "aha") return getAhaCue(player);
  if (card.kind === "finish") return getFinishCue(player);
  return "";
}

// The key idea cue: locked until the Try it is done, then it ties the guess to what really happens.
function getAhaCue(player) {
  if (!guideTryDone()) return "This opens when you finish the Try it. Then you can compare it with your guess.";
  const guessed = player.memory.bet ? "You guessed \"" + player.memory.bet + ".\" " : "";
  return guessed + (player.lesson.bet ? player.lesson.bet.result : player.lesson.aha);
}

// The cue at the end: what's needed to finish, or where to go next.
function getFinishCue(player) {
  const next = typeof getNextDestination === "function" ? getNextDestination(player.module, player.step) : null;
  const where = next ? (next.href === "learn.html" ? "Head back to your path." : "Up next: " + next.label + ", " + next.title + ".") : "";
  const xp = typeof XP_PER_LESSON === "number" ? XP_PER_LESSON + " XP" : "XP";
  const done = typeof isLessonDone === "function" && isLessonDone(loadState(), player.module.id, player.lesson.id);
  if (done) return "Lesson complete. " + where;
  if (!guideTryDone()) return "Finish the Try it first. Then Complete lesson saves your progress and earns " + xp + ".";
  return "You're ready. Press Complete lesson to save it and earn " + xp + ", plus a bonus for every quick check you got right first try.";
}

// Makes a goal cue from the lesson's first objective.
function cueForGoal(player) {
  const goals = player.lesson.objectives || [];
  if (!goals.length) return "";
  const more = goals.length > 1 ? " " + countWord(goals.length - 1) + " more " + (goals.length > 2 ? "goals are" : "goal is") + " listed here." : "";
  return "By the end, you'll be able to " + lowerFirst(dropPeriod(goals[0])) + "." + more;
}

// Makes the guess cue from the lesson's own question.
function cueForGuess(player) {
  const bet = player.lesson.bet;
  return bet ? bet.question + " Pick one now. There's no wrong answer yet." : "";
}

// Makes a cue for a part: what to notice in its diagram, or its first sentence.
function cueForPart(player, card) {
  const part = card.data.part;
  if (part.visual) {
    const described = describeVisual(part.visual).text;
    if (described) return described;
  }
  if (part.callout) {
    const lead = { example: "Look at the example: ", tip: "A tip worth keeping: ", watch: "Watch out: " }[part.callout.kind] || "";
    return lead + firstSentence(part.callout.text);
  }
  return part.body && part.body.length ? firstSentence(part.body[0]) : part.heading;
}

// Gives the one next action for a quick check. Ember reacts only after the student answers.
function cueForCheck() {
  return "Pick the answer that fits best, then press Check. If it's not right, you'll see why and can try again.";
}

// Gives the Try it's first action from its own instructions (two sentences when the first is only a setup).
function cueForTry(player) {
  const tryIt = player.lesson.tryIt;
  if (!tryIt || !tryIt.instructions) return "Start with the first choice.";
  const first = firstSentence(tryIt.instructions);
  if (first.length >= 50) return first;
  const rest = tryIt.instructions.slice(tryIt.instructions.indexOf(first) + first.length);
  return (first + " " + firstSentence(rest)).trim();
}

// Makes the takeaways cue.
function cueForTakeaways(player) {
  const count = (player.lesson.takeaways || []).length;
  return "Keep these " + countWord(count).toLowerCase() + " ideas. Could you explain each one to a friend without looking?";
}

// Makes the exercise cue from its first real step.
function cueForExercise(player) {
  const steps = (player.lesson.exercise && player.lesson.exercise.steps) || [];
  if (steps.length && steps[0].length <= 150) return "Step 1: " + steps[0];
  return "Follow the steps in order, with an AI tool your school allows.";
}

// Makes the reflection cue from its first question.
function cueForReflect(player) {
  const questions = player.lesson.reflection || [];
  if (questions.length && questions[0].length <= 150) return "Start with this one: " + questions[0];
  return "Pick one question and talk it through, or write a few lines in your notebook.";
}

// Makes the sources cue.
function cueForSources(player) {
  const count = (player.lesson.sources || []).length;
  if (!count) return "Every lesson lists where its ideas come from.";
  return count === 1 ? "One source backs up this lesson. Open it to see where the ideas came from." : countWord(count) + " sources back up this lesson. Open one to see where an idea came from.";
}

// Cue makers for each kind of card (the state-based ones are handled in getStateCue).
const GUIDE_CUE_MAKERS = {
  goal: cueForGoal, guess: cueForGuess, part: cueForPart, check: cueForCheck, try: cueForTry,
  takeaways: cueForTakeaways, exercise: cueForExercise, reflect: cueForReflect, sources: cueForSources
};

// Picks a card's cue: what the student already did comes first, then a written cue, then one made from the lesson.
function getCardCue(player, card) {
  const stateCue = getStateCue(player, card);
  if (stateCue) return stateCue;
  const entry = getWrittenCue(player, card);
  if (entry && entry.text) return entry.text;
  const maker = GUIDE_CUE_MAKERS[card.kind];
  return (maker && maker(player, card)) || card.label;
}


/* ---------- Diagram cues: what to notice, and which parts Ember names ---------- */

// Lists a visual's labels in order, whatever kind of diagram it is.
function getVisualLabels(visual) {
  const items = visual.layers || visual.steps || visual.columns || visual.tiles || visual.marks || [];
  return items.map((item) => item.label).filter(Boolean);
}

// Adds a diagram's caption to a cue when the caption is a full sentence.
function withCaption(text, visual) {
  const caption = String(visual.caption || "").trim();
  return /[.!?]$/.test(caption) && text.length < 120 ? text + " " + caption : text;
}

// Diagram describers for each kind of visual in js/diagrams.js. Each gives { text, focus }.
const GUIDE_VISUAL_DESCRIBERS = {
  nested: (visual, labels) => ({ text: withCaption("Start at the outer ring, \"" + labels[0] + ".\" Then find \"" + labels[labels.length - 1] + "\" in the center.", visual), focus: [labels[0], labels[labels.length - 1]] }),
  cycle: (visual, labels) => ({ text: "Follow the loop: " + joinNames(labels) + ", then back to " + labels[0] + ".", focus: [labels[0]] }),
  flow: (visual, labels) => ({ text: withCaption("Read it in order, from \"" + labels[0] + "\" to \"" + labels[labels.length - 1] + ".\"", visual), focus: [labels[0], labels[labels.length - 1]] }),
  columns: (visual, labels) => ({ text: "Compare " + joinNames(labels.map((label) => "\"" + label + "\"")) + ". Read across, one point at a time.", focus: labels.slice(0, 2) }),
  grid: (visual, labels) => ({ text: withCaption(countWord(labels.length) + " pieces: " + joinNames(labels) + ".", visual), focus: [labels[0]] }),
  stack: (visual, labels) => ({ text: withCaption("Read the layers from the top, \"" + labels[0] + ",\" down to \"" + labels[labels.length - 1] + ".\"", visual), focus: [labels[0], labels[labels.length - 1]] }),
  spectrum: describeSpectrum
};

// Describes a spectrum: read from one end to the other and find the middle mark.
function describeSpectrum(visual) {
  const marks = (visual.marks || []).slice().sort((a, b) => Math.abs(a.at - 50) - Math.abs(b.at - 50));
  const middle = marks.length ? marks[0].label : "";
  const ends = visual.left && visual.right ? "Read the line from \"" + dropPeriod(visual.left) + "\" to \"" + dropPeriod(visual.right) + ".\" " : "";
  return { text: ends + (middle ? "Find where \"" + middle + "\" sits." : ""), focus: middle ? [middle] : [] };
}

// Describes any visual as { text, focus }, falling back to its caption.
function describeVisual(visual) {
  const labels = getVisualLabels(visual);
  const describe = GUIDE_VISUAL_DESCRIBERS[visual.type];
  if (!describe || (!labels.length && visual.type !== "spectrum")) return { text: visual.caption || "", focus: [] };
  return describe(visual, labels);
}

// Turns a label into a part key the way diagrams.js does: lowercase, anything that isn't a letter becomes "-".
function makePartKey(label) {
  return String(label).toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-+|-+$/g, "");
}

// Lists a diagram's labeled parts: from diagrams.js when it offers them, otherwise read from the page.
function listDiagramParts(figure) {
  if (typeof getDiagramParts === "function") {
    const parts = getDiagramParts(figure);
    if (Array.isArray(parts) && parts.length) return parts;
  }
  return Array.from(figure.querySelectorAll(".diagram-part")).map((element) => {
    const label = (element.querySelector(".diagram-label") || element).textContent.trim();
    return { key: makePartKey(label), label, element };
  });
}

// Points at one diagram part (or none) through diagrams.js, with a simple outline as a backup.
function focusPart(figure, key) {
  if (typeof focusDiagramPart === "function") {
    focusDiagramPart(figure, key);
    return;
  }
  figure.querySelectorAll("[data-guide-focus]").forEach((element) => { delete element.dataset.guideFocus; });
  const part = key ? listDiagramParts(figure).find((item) => item.key === key) : null;
  if (part) part.element.dataset.guideFocus = "true";
}

// Gives the whole diagram back and cancels any waiting highlight.
function releaseDiagramFocus() {
  guideBeatTimers.forEach(clearTimeout);
  guideBeatTimers = [];
  if (guideFocusFigure) focusPart(guideFocusFigure, null);
  guideFocusFigure = null;
}

// Points at the diagram parts a part card's cue names, one after another, ending on the last.
function focusCardDiagram(player, card) {
  releaseDiagramFocus();
  if (card.kind !== "part" || !card.data.part.visual) return;
  const figure = card.element.querySelector(".lesson-visual");
  if (!figure) return;
  const entry = getWrittenCue(player, card);
  const labels = entry && Array.isArray(entry.focus) ? entry.focus : describeVisual(card.data.part.visual).focus;
  const parts = listDiagramParts(figure);
  const keys = labels.map((label) => {
    const wanted = String(label).trim().toLowerCase();
    const part = parts.find((item) => String(item.label || "").trim().toLowerCase() === wanted || item.key === makePartKey(label) || item.key === label);
    return part ? part.key : null;
  }).filter(Boolean);
  if (!keys.length) return;
  guideFocusFigure = figure;
  if (keys.length === 1 || !guideMotionAllowed()) {
    focusPart(figure, keys[keys.length - 1]);
    return;
  }
  keys.forEach((key, beat) => {
    guideBeatTimers.push(setTimeout(() => focusPart(figure, key), 500 + beat * GUIDE_BEAT_MS));
  });
}


/* ---------- What lesson-player.js calls ---------- */

// Shows Ember's cue for the card on screen, points into its diagram, and has Ember lean in.
function showCardCue(player, card) {
  if (!player || !card) return;
  const where = card.kind === "part" ? GUIDE_KIND_LABELS.part + " · Part " + (card.data.index + 1) : GUIDE_KIND_LABELS[card.kind] || "Ember";
  setGuideLine(where, getCardCue(player, card), "");
  focusCardDiagram(player, card);
  if (typeof setPhoenixState === "function") setPhoenixState("guide");
}

// Writes Ember's reaction: a short opening that changes each time, then the lesson's own explanation.
function makeReactionLine(kind, why, nextStep) {
  const openers = GUIDE_OPENERS[kind];
  const opener = openers ? openers[guideOpenerCount++ % openers.length] + " " : "";
  return opener + String(why || "").trim() + (nextStep ? " " + nextStep : "");
}

// Ember reacts to a real answer or finish: his pose, his line, and (when asked) a spoken line.
// kind: "correct", "retry", "complete" or "info". options: { announce, pose }
// (pose: false when something else, like the reward screen, already chose his pose).
function guideReact(kind, text, options) {
  const settings = options || {};
  const poses = { correct: "correct", retry: "retry", complete: "lessonComplete" };
  if (settings.pose !== false && poses[kind] && typeof setPhoenixState === "function") setPhoenixState(poses[kind]);
  if (!text) return;
  const kickers = { correct: "Ember", retry: "Ember", complete: "Lesson complete", info: "Ember" };
  setGuideLine(kickers[kind] || "Ember", text, kind);
  if (settings.announce !== false) announceGuide(text);
}

// Shows one calm cue for a quiz, an activity or a step still being built. The quiz has its own Ember.
function showStepGuide(module, step) {
  releaseDiagramFocus();
  const cues = {
    quiz: "Five questions on this module. Pass with 4. Check locks each choice, and I'll explain it.",
    activity: "Work through each part in order. Take your time; I'll cheer when you finish.",
    lesson: "This lesson is still being written. Head back to your path to keep going."
  };
  const kicker = (step.kind === "quiz" ? "Quiz" : step.kind === "activity" ? "Activity" : "Lesson") + " · Module " + module.number;
  setGuideLine(kicker, cues[step.kind] || cues.lesson, "");
}
