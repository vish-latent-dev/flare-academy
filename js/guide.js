// guide.js: the quiet note beside each lesson card. Owner: Member B.
//
// A lesson shows one card at a time (js/lesson-player.js). Beside a reading card the
// note says what to notice in its diagram, and it points at those diagram parts one
// after another. It also confirms the guess you locked in, says the line the lesson
// wants you to keep when the Try it is done, and asks one question on the takeaways.
// On cards that already explain themselves (the goal, quick checks, the exercise and
// the rest) the note stays hidden, so nothing is said twice. Every word comes from the
// lesson text or guide-cues.js: scripted by our team, never a chatbot. Ember himself
// appears only when the lesson is finished (js/rewards.js).
//
// Uses, always checked with typeof first: setPhoenixState (phoenix.js), focusDiagramPart
// and getDiagramParts (diagrams.js) and GUIDE_CUES (guide-cues.js).
// Provides showCardCue, guideReact, makeReactionLine and showStepGuide.

const GUIDE_BEAT_MS = 1100;   // the pause between diagram parts when a cue names two

// The kinds of card that get a note: the ones where the note adds something the card doesn't say.
const GUIDE_NOTE_KINDS = ["guess", "part", "takeaways"];

// The note's small heading for each kind of card, and for reactions.
const GUIDE_KIND_LABELS = { guess: "Your guess", part: "What to notice", takeaways: "Before you move on", try: "The idea to keep", info: "Your guess" };

// Short opening words for reactions, used in turn so the lines don't repeat.
const GUIDE_OPENERS = {
  correct: ["Nice work.", "That’s it.", "Exactly right."],
  retry: ["Good try.", "Close.", "Not quite yet."]
};

const GUIDE_NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

let guideOpenerCount = 0;   // which opening phrase comes next
let guideBeatTimers = [];   // waiting diagram highlights, cancelled when the card changes
let guideFocusFigure = null; // the diagram the note is pointing into, if any


/* ---------- Small helpers ---------- */

// True when the student allows animation (the device setting and our Animations switch).
function guideMotionAllowed() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && document.documentElement.dataset.motion !== "off";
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

// Finds the note and its parts in module.html.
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

// Writes Ember's speech bubble: its heading and words. Ember himself always stays; only the
// bubble hides when there's nothing to say. New words fade up from Ember, once.
function setGuideLine(kicker, text, tone) {
  const parts = getGuideParts();
  if (!parts.text) return;
  const changed = parts.text.textContent !== (text || "") || (parts.kicker && parts.kicker.textContent !== kicker);
  if (parts.kicker) parts.kicker.textContent = kicker;
  parts.text.textContent = text || "";
  if (!parts.bubble) return;
  parts.bubble.hidden = !text;
  parts.bubble.dataset.open = "true";
  parts.bubble.dataset.tone = tone || "";
  // Card notes fade in here; answers get the bigger moment from js/answer-feel.js instead
  if (text && changed && !tone && guideMotionAllowed() && typeof parts.bubble.animate === "function") {
    parts.bubble.animate(
      [{ opacity: 0, transform: "translateY(6px) scale(0.98)" }, { opacity: 1, transform: "none" }],
      { duration: 260, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
    );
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
  if (card.kind === "guess") return getCueEntry(player, "intro/guess");
  if (card.kind === "part") {
    const key = "part-" + (card.data.index + 1);
    return getCueEntry(player, key + "/visual") || getCueEntry(player, key + "/example") || getCueEntry(player, key);
  }
  return getCueEntry(player, card.key);
}

// Gives a cue that follows what the student already did: the guess they locked in.
function getStateCue(player, card) {
  if (card.kind === "guess" && player.memory.bet) return "Locked in: \"" + player.memory.bet + ".\" The Try it will show you what really happens.";
  return "";
}

// Makes a cue for a part: what to notice in its diagram. A part with no diagram needs no note.
function cueForPart(player, card) {
  const part = card.data.part;
  return part.visual ? describeVisual(part.visual).text : "";
}

// Makes the takeaways cue: one question to test yourself with.
function cueForTakeaways(player) {
  const count = (player.lesson.takeaways || []).length;
  return "Could you explain " + (count === 1 ? "this idea" : "all " + countWord(count).toLowerCase() + " ideas") + " to a friend without looking?";
}

// Cue makers for each kind of card that gets a note.
const GUIDE_CUE_MAKERS = { part: cueForPart, takeaways: cueForTakeaways };

// Picks a card's cue: what the student already did comes first, then a written cue, then one made from the lesson.
function getCardCue(player, card) {
  const stateCue = getStateCue(player, card);
  if (stateCue) return stateCue;
  const entry = getWrittenCue(player, card);
  if (entry && entry.text) return entry.text;
  const maker = GUIDE_CUE_MAKERS[card.kind];
  return maker ? maker(player, card) : "";
}


/* ---------- Diagram cues: what to notice, and which parts the note names ---------- */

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

// Shows the note for the card on screen (or hides it when the card explains itself) and points into its diagram.
function showCardCue(player, card) {
  if (!player || !card) return;
  const text = GUIDE_NOTE_KINDS.includes(card.kind) ? getCardCue(player, card) : "";
  delete document.body.dataset.emberSays;   // a new card: Ember is back to pointing things out
  setGuideLine(GUIDE_KIND_LABELS[card.kind] || "Note", text, "");
  focusCardDiagram(player, card);
}

// Writes a reaction line: a short opening that changes each time, then the lesson's own explanation.
function makeReactionLine(kind, why, nextStep) {
  const openers = GUIDE_OPENERS[kind];
  const opener = openers ? openers[guideOpenerCount++ % openers.length] + " " : "";
  return opener + String(why || "").trim() + (nextStep ? " " + nextStep : "");
}

// Reacts to a real answer or finish: Ember's pose for the reward screen, the note, and (when asked) a spoken line.
// kind: "correct", "retry", "complete" or "info". options: { announce, pose }
// (pose: false when something else, like the reward screen, already chose his pose).
// The note shows only news: a reaction the Check bar or the Try it already shows (announce: false) stays off it.
function guideReact(kind, text, options) {
  const settings = options || {};
  const poses = { correct: "correct", retry: "retry", complete: "lessonComplete" };
  if (settings.pose !== false && poses[kind] && typeof setPhoenixState === "function") setPhoenixState(poses[kind]);
  if (!text) return;
  // Every checked answer: Ember says why in his bubble (the Check bar keeps the same words for
  // screen readers and narrow screens, so his bubble never announces them a second time)
  if (kind === "correct" || kind === "retry") {
    setGuideLine(kind === "correct" ? "Correct" : "Not quite yet", text, kind);
    document.body.dataset.emberSays = "answer";
    if (settings.announce) announceGuide(text);
    return;
  }
  if (settings.announce === false && kind !== "info") return;
  const kickers = { correct: GUIDE_KIND_LABELS.try, info: GUIDE_KIND_LABELS.info, complete: "Lesson complete" };
  setGuideLine(kickers[kind] || "Note", text, kind);
  if (settings.announce !== false) announceGuide(text);
}

// A quiz, an activity or a step still being built explains itself, so the note stays hidden there.
function showStepGuide() {
  releaseDiagramFocus();
  setGuideLine("", "", "");
}
