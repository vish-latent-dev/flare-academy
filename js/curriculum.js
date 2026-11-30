// curriculum.js: the course map. Each module lives in its own file in js/content/
// and adds itself here with registerModule(), so a teammate can edit one module
// without touching the others. Owner: Member C.
//
// Load order on every page: config.js, curriculum.js, sources.js, then the
// js/content/ files (in module order), then everything else.

const TRACKS = {
  A: "Understand AI",
  B: "Work well with AI",
  C: "Check and use AI responsibly",
  D: "Look ahead"
};

// The four AI Fluency competencies (Dakan, Feller and Anthropic, 2025).
const COMPETENCIES = {
  delegation: { name: "Delegation", question: "Should AI help with this, and how?" },
  description: { name: "Description", question: "How do I tell AI what I need?" },
  discernment: { name: "Discernment", question: "Is what AI gave me any good?" },
  diligence: { name: "Diligence", question: "Am I using and sharing this responsibly?" }
};

const FINAL_BADGE = { id: "phoenix-rising", name: "Phoenix Rising" };

const MODULES = [];     // filled by the js/content/ files
const QUESTIONS = [];   // each module's quiz bank, added by registerModule

// Adds one module, its quiz questions and any new sources to the course.
function registerModule(pack) {
  MODULES.push(pack.module);
  MODULES.sort((a, b) => a.number - b.number);
  (pack.questions || []).forEach((question) => QUESTIONS.push(question));
  (pack.sources || []).forEach((source) => {
    if (!SOURCES.some((existing) => existing.id === source.id)) SOURCES.push(source);
  });
}

// The Home page's Myth or Fact warm-up: 5 quick cards, not saved, 0 XP.
// "lesson" names the lesson that covers each card.
// DRAFT: rewrite in our own words
const WARMUP_CARDS = [
  {
    statement: "Chatbots look up every answer in a giant database.",
    isFact: false,
    why: "Myth. A chatbot writes by predicting likely next words from patterns it learned. It only looks things up when it's connected to search.",
    lesson: "1.1"
  },
  {
    statement: "Nobody typed the answers into a chatbot. It learned patterns from huge amounts of text.",
    isFact: true,
    why: "Fact. It learned patterns from text during pre-training. Then people coached it to follow instructions.",
    lesson: "1.2"
  },
  {
    statement: "If an AI sounds confident, it's probably right.",
    isFact: false,
    why: "Myth. AI can sound completely sure and still be wrong. These confident mistakes are called hallucinations.",
    lesson: "1.3"
  },
  {
    statement: "The secret to a good prompt is a magic phrase like \"you are a genius.\"",
    isFact: false,
    why: "Myth. Good prompts give clear information: the task, who it's for, the context, the limits and the format.",
    lesson: "4.1"
  },
  {
    statement: "A study-planner app doesn't need permission to send emails as you.",
    isFact: true,
    why: "Fact. Planning needs your schedule and due dates. Sending emails in your name goes far beyond the job.",
    lesson: "6.1"
  }
];

// Toolkit workflow cards. "lesson" points to the related lesson as a module id and step id.
// DRAFT: rewrite in our own words
const WORKFLOWS = [
  {
    id: "explain-concept",
    title: "Explain a hard concept",
    category: "Learn",
    whenUseful: "You missed a class, or the textbook explanation didn't click.",
    example: "I'm in 9th grade and I don't understand [topic]. Explain it in 3 short paragraphs with one everyday example. Then ask me one question to check that I understood.",
    yourJob: "Say what you already know and what confuses you. Answer the check question yourself, then compare the explanation with your notes or textbook.",
    limits: "The explanation can be wrong or too simple. Check key facts in your class materials, and ask your teacher if they disagree.",
    lesson: { module: "description", step: "lesson-1" }
  },
  {
    id: "practice-questions",
    title: "Make practice questions",
    category: "Practice",
    whenUseful: "You have a test coming up and want to practice remembering, not just rereading.",
    example: "I have a test on [topic] on [day]. Quiz me with 5 questions, one at a time. Wait for my answer before you reply. Then tell me what I got right and what to review.",
    yourJob: "Answer each question on your own before looking anything up. Keep a list of what you missed, and review it.",
    limits: "AI questions may not match what your teacher will ask, and its answer key can be wrong. Your class notes are the final word.",
    lesson: { module: "delegation", step: "lesson-1" }
  },
  {
    id: "verify-claim",
    title: "Verify a claim",
    category: "Check",
    whenUseful: "An AI answer, post or video states a fact you want to use in your work.",
    example: "Here is a claim: \"[paste the claim]\". Tell me exactly what it claims and what evidence would support it. List the kinds of trusted sources I could check. Don't tell me if it's true. I'll check the sources myself.",
    yourJob: "Open at least one real source yourself and find where it says the claim. If you can't find it, don't use the claim.",
    limits: "AI can't confirm facts for you, and it can invent sources that look real. Only a source you open and read counts as checked.",
    lesson: { module: "discernment", step: "lesson-1" }
  }
];
