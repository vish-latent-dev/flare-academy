// guide-cues.js: optional short cues for Ember's lesson walkthrough (js/guide.js).
// Owner: Member C.
//
// Most of Ember's cues are made from the lesson's own words: its goals, the guess,
// diagram labels and captions, Try-it instructions and quick-check explanations.
// Add a cue here only when a stop needs something more specific.
//
// Each key is "moduleId/lessonId/stopKey". Stop keys: intro, intro/guess, part-1,
// part-1/visual, part-1/example, part-1/check (and the same for part-2 and so on),
// try-it, aha, takeaways, exercise, reflect, sources, whats-next.
// A cue is one or two short sentences, or { text, focus } where focus lists the
// diagram labels Ember points at, in order (he ends on the last one).
// Keep every cue true to the lesson text. Ember is scripted, never a chatbot.
// DRAFT: rewrite in our own words

const GUIDE_CUES = {
  // Foundations 1.1, the reference walkthrough
  "foundations/lesson-1/intro/guess": "Look at \"Peanut butter and ___.\" Pick the word that pops into your head first. There’s no wrong answer yet.",
  "foundations/lesson-1/part-1/visual": {
    text: "Start at the outer ring: AI, the whole field. Now find the center ring, large language models. It sits inside generative AI, which sits inside machine learning.",
    focus: ["AI", "Large language models"]
  },
  "foundations/lesson-1/part-2/example": "Compare \"bell\" with \"photosynthesis.\" The short word is one token. The long word gets split into several pieces.",
  "foundations/lesson-1/part-3/visual": {
    text: "Find Pick. That’s where one token wins, and temperature decides how bold. On the next pass, Read includes the token that was just added.",
    focus: ["Pick"]
  },
  "foundations/lesson-1/try-it": "Press the word you think comes next. I’ll react once you’ve picked."
};
