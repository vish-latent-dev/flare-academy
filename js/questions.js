// questions.js: the quiz bank, stored as data (PRD "Data model", FR-QZ-8).
// Owner: Member C. Each module has 10 questions; a quiz attempt draws 5.
// Every field is required. "source" must name an id in sources.js, and the
// correct answer must be defensible from that source and section.
// origin: imported | adapted | original-source-aligned
// review: draft | reviewed-1 | reviewed-2 (two teammates review each question)
// Log every question in documentation/question-provenance.md.

// DRAFT: rewrite in our own words
const QUESTIONS = [
  {
    id: "Q-FND-01",
    module: "foundations",
    lesson: "lesson-1",
    objective: "Explain how a chatbot writes its answers",
    competency: null,
    difficulty: "easy",
    type: "concept",
    text: "How does a chatbot write its answers?",
    choices: [
      { id: "a", text: "It looks up each answer in a giant database", explanation: "Not quite. Unless it is connected to search or your files, a chatbot isn't looking anything up. It writes from patterns it learned." },
      { id: "b", text: "It predicts a likely next word, again and again", explanation: "Correct. A chatbot builds its answer one likely word, or piece of a word, at a time." },
      { id: "c", text: "It copies a whole answer from one website", explanation: "Not quite. It writes new text from learned patterns instead of copying a page." },
      { id: "d", text: "A person types each answer live", explanation: "Not quite. No person writes the replies. The model generates them." }
    ],
    answer: "b",
    source: { id: "src-aif-course", section: "Generative AI fundamentals" },
    origin: "original-source-aligned",
    license: null,
    review: "draft"
  },
  {
    id: "Q-FND-02",
    module: "foundations",
    lesson: "lesson-1",
    objective: "Tell AI, machine learning and generative AI apart",
    competency: null,
    difficulty: "medium",
    type: "concept",
    text: "Which list goes from the biggest idea to the smallest?",
    choices: [
      { id: "a", text: "Generative AI, then machine learning, then AI", explanation: "Not quite. This is backwards. Generative AI is the smallest circle, inside machine learning." },
      { id: "b", text: "Machine learning, then AI, then generative AI", explanation: "Not quite. AI is the biggest circle, and machine learning is one part of it." },
      { id: "c", text: "AI, then generative AI, then machine learning", explanation: "Not quite. Generative AI sits inside machine learning, not the other way around." },
      { id: "d", text: "AI, then machine learning, then generative AI", explanation: "Correct. AI is the broad field. Machine learning learns from examples. Generative AI uses learned patterns to create new content." }
    ],
    answer: "d",
    source: { id: "src-aif-course", section: "Generative AI fundamentals" },
    origin: "original-source-aligned",
    license: null,
    review: "draft"
  },
  {
    id: "Q-FND-03",
    module: "foundations",
    lesson: "lesson-1",
    objective: "Explain why the same prompt can give different answers",
    competency: null,
    difficulty: "medium",
    type: "scenario",
    text: "You ask a chatbot the same question twice and get two different answers. What is the most likely reason?",
    choices: [
      { id: "a", text: "Its word choices include some randomness, controlled by a setting called temperature", explanation: "Correct. Temperature controls how random the replies are, so less likely words sometimes win." },
      { id: "b", text: "It searched a different website each time", explanation: "Not quite. Many chatbots aren't searching at all. The difference comes from how they pick words." },
      { id: "c", text: "It changed its opinion between your questions", explanation: "Not quite. A chatbot doesn't hold opinions. It picks words using odds." },
      { id: "d", text: "Your second question used up all of its memory", explanation: "Not quite. Two short questions won't fill its context window. The answers differ because word choice is partly random." }
    ],
    answer: "a",
    source: { id: "src-aif-terms", section: "AI Technical Concepts: Temperature" },
    origin: "original-source-aligned",
    license: null,
    review: "draft"
  },
  {
    id: "Q-FND-04",
    module: "foundations",
    lesson: "lesson-2",
    objective: "Describe pre-training",
    competency: null,
    difficulty: "easy",
    type: "concept",
    text: "What happens during pre-training?",
    choices: [
      { id: "a", text: "People write the answer to every possible question", explanation: "Not quite. Nobody writes the answers. The model learns patterns from text." },
      { id: "b", text: "The model searches the internet for each answer", explanation: "Not quite. Searching is a separate tool. Pre-training is about learning patterns from text." },
      { id: "c", text: "The model learns patterns from huge amounts of text", explanation: "Correct. Pre-training is the first phase, where the model learns language patterns from vast amounts of text." },
      { id: "d", text: "People coach the model to follow instructions", explanation: "Not quite. That's fine-tuning, which comes after pre-training." }
    ],
    answer: "c",
    source: { id: "src-aif-terms", section: "AI Technical Concepts: Pre-training" },
    origin: "original-source-aligned",
    license: null,
    review: "draft"
  },
  {
    id: "Q-FND-05",
    module: "foundations",
    lesson: "lesson-2",
    objective: "Explain what fine-tuning adds after pre-training",
    competency: null,
    difficulty: "medium",
    type: "concept",
    text: "What does fine-tuning add after pre-training?",
    choices: [
      { id: "a", text: "It deletes the text the model read", explanation: "Not quite. Fine-tuning builds on what the model learned. It doesn't erase it." },
      { id: "b", text: "It gives the model a list of facts to look up", explanation: "Not quite. Fine-tuning is more training, not a lookup list of facts." },
      { id: "c", text: "It makes the model's answers always correct", explanation: "Not quite. Fine-tuned models can still make confident mistakes." },
      { id: "d", text: "It teaches the model to follow instructions and give helpful, safe answers", explanation: "Correct. Fine-tuning is extra training that turns a text predictor into a helpful assistant." }
    ],
    answer: "d",
    source: { id: "src-aif-terms", section: "AI Technical Concepts: Fine-tuning" },
    origin: "original-source-aligned",
    license: null,
    review: "draft"
  },
  {
    id: "Q-FND-06",
    module: "foundations",
    lesson: "lesson-2",
    objective: "Tell a pre-trained-only reply from a fine-tuned one",
    competency: null,
    difficulty: "hard",
    type: "scenario",
    text: "You ask, \"What is the capital of France?\" Reply A just lists more quiz questions about capitals. Reply B says Paris is the capital. Which reply most likely came from a model that was only pre-trained?",
    choices: [
      { id: "a", text: "Reply A, because it continues the text instead of answering", explanation: "Correct. A model that has only read text continues the pattern. Following instructions comes from fine-tuning." },
      { id: "b", text: "Reply B, because it gives a short answer", explanation: "Not quite. Answering the question is the skill that fine-tuning teaches." },
      { id: "c", text: "Both, because every model answers the same way", explanation: "Not quite. A pre-trained-only model and a fine-tuned one behave very differently." },
      { id: "d", text: "Neither, because pre-trained models can't write text", explanation: "Not quite. Pre-trained models write text well. They just don't follow instructions yet." }
    ],
    answer: "a",
    source: { id: "src-aif-terms", section: "AI Technical Concepts: Pre-training; Fine-tuning" },
    origin: "original-source-aligned",
    license: null,
    review: "draft"
  },
  {
    id: "Q-FND-07",
    module: "foundations",
    lesson: "lesson-3",
    objective: "Define an AI hallucination",
    competency: null,
    difficulty: "easy",
    type: "concept",
    text: "What is an AI hallucination?",
    choices: [
      { id: "a", text: "A picture made by an image tool", explanation: "Not quite. The term means a confident error, not an image." },
      { id: "b", text: "An answer that is very slow to appear", explanation: "Not quite. Speed has nothing to do with it." },
      { id: "c", text: "A computer virus inside the chatbot", explanation: "Not quite. A hallucination is an error in the answer, not a virus." },
      { id: "d", text: "A confident answer that sounds right but is false", explanation: "Correct. Hallucinations sound believable, which is why they're easy to miss." }
    ],
    answer: "d",
    source: { id: "src-aif-terms", section: "AI Technical Concepts: Hallucination" },
    origin: "original-source-aligned",
    license: null,
    review: "draft"
  },
  {
    id: "Q-FND-08",
    module: "foundations",
    lesson: "lesson-3",
    objective: "Explain the knowledge cutoff",
    competency: null,
    difficulty: "easy",
    type: "scenario",
    text: "A chatbot with no web search tells you the score of last night's game. Why should you double-check it?",
    choices: [
      { id: "a", text: "Chatbots are not allowed to talk about sports", explanation: "Not quite. Sports aren't off-limits. The problem is timing." },
      { id: "b", text: "Scores are too short for it to remember", explanation: "Not quite. Length isn't the issue. The game happened after its training." },
      { id: "c", text: "Its built-in knowledge stops at a cutoff date, so it may be guessing", explanation: "Correct. Without search, it has no knowledge of events after its training, but it may still answer confidently." },
      { id: "d", text: "It always refuses questions about the news", explanation: "Not quite. It might answer anyway, which is exactly why you check." }
    ],
    answer: "c",
    source: { id: "src-aif-terms", section: "AI Technical Concepts: Knowledge cutoff date" },
    origin: "original-source-aligned",
    license: null,
    review: "draft"
  },
  {
    id: "Q-FND-09",
    module: "foundations",
    lesson: "lesson-3",
    objective: "Decide what to do with an AI claim you can't confirm",
    competency: null,
    difficulty: "medium",
    type: "evidence",
    text: "An AI answer includes a quote from a famous scientist. You search and can't find the quote anywhere else. What is the best conclusion?",
    choices: [
      { id: "a", text: "The quote is real, because the scientist is famous", explanation: "Not quite. A famous name proves nothing. AI can attach real names to made-up quotes." },
      { id: "b", text: "It might be a hallucination, so don't use it until a real source confirms it", explanation: "Correct. AI can state false things confidently. If no real source has it, leave it out." },
      { id: "c", text: "The quote is real, because the AI sounded sure", explanation: "Not quite. AI sounds just as sure when it's wrong." },
      { id: "d", text: "Use it, but change a few of the words", explanation: "Not quite. Changing the words doesn't make an unconfirmed quote true." }
    ],
    answer: "b",
    source: { id: "src-aif-terms", section: "AI Technical Concepts: Hallucination" },
    origin: "original-source-aligned",
    license: null,
    review: "draft"
  },
  {
    id: "Q-FND-10",
    module: "foundations",
    lesson: "lesson-3",
    objective: "Explain where AI bias comes from",
    competency: null,
    difficulty: "medium",
    type: "scenario",
    text: "Suppose an image tool is asked for pictures of \"a doctor\" and shows mostly men. What is the best explanation?",
    choices: [
      { id: "a", text: "The tool has its own opinion about doctors", explanation: "Not quite. AI doesn't hold opinions. It repeats patterns." },
      { id: "b", text: "This can't happen, because computers are always fair", explanation: "Not quite. AI can be unfair when the data it learned from is unfair." },
      { id: "c", text: "It repeats patterns from its training data, including unfair ones", explanation: "Correct. Bias in AI often reflects patterns in the data it learned from." },
      { id: "d", text: "The prompt asked for men", explanation: "Not quite. The prompt only said \"a doctor.\" The pattern came from training data." }
    ],
    answer: "c",
    source: { id: "src-aif-terms", section: "AI Technical Concepts: Bias" },
    origin: "original-source-aligned",
    license: null,
    review: "draft"
  }
];
