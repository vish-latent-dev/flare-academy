// curriculum.js: every module and lesson in Phoenix AI, stored as data.
// Owner: Member C. Pages read this list to draw the learning path, the step
// list and the Aha deck, so a lesson can be renamed here without touching HTML.
//
// DRAFT: the titles, objectives and aha lines below are first drafts from
// documentation/lesson-experience.md. Rewrite them in our own words before
// submitting. Each lesson's full content (bet, Try it, explanations, checks)
// is added in Stage 2.

const TRACKS = {
  A: "Understand AI",
  B: "Work effectively with AI",
  C: "Evaluate and use AI responsibly"
};

const FINAL_BADGE = { id: "phoenix-rising", name: "Phoenix Rising" };

const MODULES = [
  {
    id: "foundations",
    number: 1,
    track: "A",
    title: "AI Foundations",
    objective: "Explain how generative AI learns and why it can be confidently wrong.",
    badge: { id: "ai-explorer", name: "AI Explorer" },
    lessons: [
      { id: "lesson-1", title: "The world's best guesser", topic: "AI, machine learning and generative AI", aha: "You just wrote like a chatbot: one likely word at a time." },
      { id: "lesson-2", title: "Reading, then coaching", topic: "How a model learns", aha: "Reading made it a word predictor. Coaching made it an assistant." },
      { id: "lesson-3", title: "Confident isn't correct", topic: "What AI can and can't do", aha: "The most convincing sentence was the fake one." }
    ],
    activity: { id: "training-lab", title: "Training Lab" }
  },
  {
    id: "delegation",
    number: 2,
    track: "B",
    title: "Delegation",
    objective: "Decide which parts of a task to do yourself and where AI can help.",
    badge: { id: "thoughtful-delegator", name: "Thoughtful Delegator" },
    lessons: [
      { id: "lesson-1", title: "Don't skip the workout", topic: "Know your goal", aha: "If the task is the workout, don't hand off the reps." },
      { id: "lesson-2", title: "The right tool for the job", topic: "AI Tool Tour", aha: "Pick the tool for the job, not the job for the tool." },
      { id: "lesson-3", title: "More power, more checking", topic: "Automation, Augmentation and Agency", aha: "The more AI does on its own, the more you check first." }
    ],
    activity: { id: "who-should-do-this", title: "Who Should Do This?" }
  },
  {
    id: "description",
    number: 3,
    track: "B",
    title: "Description and Prompting",
    objective: "Write requests that give AI the information it needs to help you.",
    badge: { id: "prompt-navigator", name: "Prompt Navigator" },
    lessons: [
      { id: "lesson-1", title: "AI can't read your mind", topic: "Parts of a strong request", aha: "Weak prompts aren't missing magic words. They're missing information." },
      { id: "lesson-2", title: "Show, don't just tell", topic: "Examples, steps and questions", aha: "One example beats a paragraph of instructions." },
      { id: "lesson-3", title: "The second prompt", topic: "Improve after you review", aha: "Prompting is a conversation: describe, check, refine." }
    ],
    activity: { id: "prompt-studio", title: "Prompt Studio" }
  },
  {
    id: "discernment",
    number: 4,
    track: "C",
    title: "Discernment",
    objective: "Check whether an AI answer is accurate, on topic and honest.",
    badge: { id: "truth-seeker", name: "Truth Seeker" },
    lessons: [
      { id: "lesson-1", title: "A citation is a claim too", topic: "Check claims and evidence", aha: "The source was real. It just didn't say that." },
      { id: "lesson-2", title: "True isn't the same as good", topic: "Judge the whole answer", aha: "True, on-topic and honest are three different checks." },
      { id: "lesson-3", title: "Open-book beats memory", topic: "Close the loop", aha: "Give AI the right pages, then check what it used." }
    ],
    activity: { id: "evidence-detective", title: "Evidence Detective" }
  },
  {
    id: "diligence",
    number: 5,
    track: "C",
    title: "Diligence",
    objective: "Use and share AI-assisted work honestly, safely and fairly.",
    badge: { id: "responsible-creator", name: "Responsible Creator" },
    lessons: [
      { id: "lesson-1", title: "Every \"Allow\" is a choice", topic: "Tool choice, privacy and consent", aha: "Give only the access the job needs." },
      { id: "lesson-2", title: "Rewording isn't writing", topic: "Honesty and transparency", aha: "Ideas and effort make it yours. Rewording doesn't." },
      { id: "lesson-3", title: "No label isn't proof", topic: "Own what you share", aha: "A missing label proves nothing. Check who posted it first." }
    ],
    activity: { id: "responsible-use", title: "Responsible Use Decisions" }
  }
];
