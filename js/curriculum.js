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
    why: "Myth. A chatbot writes by predicting likely next words from patterns it learned. It only looks things up when it’s connected to search.",
    lesson: "1.1"
  },
  {
    statement: "Nobody typed the answers into a chatbot. It learned patterns from huge amounts of text.",
    isFact: true,
    why: "Fact. It learned patterns from text during pre-training. Then people coached it to follow instructions.",
    lesson: "1.2"
  },
  {
    statement: "If an AI sounds confident, it’s probably right.",
    isFact: false,
    why: "Myth. AI can sound completely sure and still be wrong. These confident mistakes are called hallucinations.",
    lesson: "1.3"
  },
  {
    statement: "The secret to a good prompt is a magic phrase like \"you are a genius.\"",
    isFact: false,
    why: "Myth. Good prompts give clear information: the task, who it’s for, the context, the limits and the format.",
    lesson: "4.1"
  },
  {
    statement: "A study-planner app doesn’t need permission to send emails as you.",
    isFact: true,
    why: "Fact. Planning needs your schedule and due dates. Sending emails in your name goes far beyond the job.",
    lesson: "6.1"
  }
];

// Toolkit workflow cards, grouped by the four Ds of the AI Fluency Framework (Dakan, Feller
// and Anthropic, 2025). "d" is the D each card practices (a key of COMPETENCIES above), and
// "lesson" points to the related lesson as a module id and step id.
// DRAFT: rewrite in our own words
const WORKFLOWS = [
  {
    id: "practice-questions",
    d: "delegation",
    title: "Make practice questions",
    whenUseful: "You have a test coming up and want to practice remembering, not just rereading.",
    example: "I have a test on [topic] on [day]. Quiz me with 5 questions, one at a time. Wait for my answer before you reply. Then tell me what I got right and what to review.",
    yourJob: "Answer each question on your own before looking anything up. Keep a list of what you missed, and review it.",
    limits: "AI questions may not match what your teacher will ask, and its answer key can be wrong. Your class notes are the final word.",
    lesson: { module: "delegation", step: "lesson-1" }
  },
  // DRAFT: our words, written with AI help. The team rewrites every new card below.
  {
    id: "brainstorm-ideas",
    d: "delegation",
    title: "Brainstorm without handing off the thinking",
    whenUseful: "You need a topic or an angle for a project, and you’re stuck.",
    example: "I’m writing a [type of assignment] about [topic] for [class]. My own ideas so far: [list 2 or 3]. Don’t write any of it for me. Ask me 3 questions that push my thinking further. Then suggest 2 angles I haven’t considered, in one sentence each.",
    yourJob: "Bring your own ideas first. Pick what to keep and develop it in your own words. If an AI idea shapes your work, say so in your AI-use note.",
    limits: "AI ideas tend to be common and safe, so they can sound like everyone else’s. Some assignments want brainstorming done on your own, so check your teacher’s rules.",
    lesson: { module: "framework", step: "lesson-2" }
  },
  // DRAFT: our words, written with AI help
  {
    id: "plan-project",
    d: "delegation",
    title: "Plan a big project",
    whenUseful: "A project is due in a few weeks and you don’t know where to start.",
    example: "I have a [project] due on [date]. Here are the instructions: [paste the assignment or rubric]. Split it into small steps with a target date for each. Label every step: I do it, AI can help, or ask my teacher. Our class rule on AI is: [rule].",
    yourJob: "Check the plan against the rubric and your real schedule. You decide who does each step, following your teacher’s rules, and you keep the plan up to date.",
    limits: "AI doesn’t know your calendar, your other classes or what your teacher expects. Treat its dates as a first guess, not a promise.",
    lesson: { module: "delegation", step: "lesson-3" }
  },
  {
    id: "explain-concept",
    d: "description",
    title: "Explain a hard concept",
    whenUseful: "You missed a class, or the textbook explanation didn’t click.",
    example: "I’m in 9th grade and I don’t understand [topic]. Explain it in 3 short paragraphs with one everyday example. Then ask me one question to check that I understood.",
    yourJob: "Say what you already know and what confuses you. Answer the check question yourself, then compare the explanation with your notes or textbook.",
    limits: "The explanation can be wrong or too simple. Check key facts in your class materials, and ask your teacher if they disagree.",
    lesson: { module: "description", step: "lesson-1" }
  },
  // DRAFT: our words, written with AI help
  {
    id: "socratic-tutor",
    d: "description",
    title: "Study with a Socratic tutor",
    whenUseful: "You want to work through a problem yourself, with questions to guide you instead of answers.",
    example: "Act as a patient tutor for [subject]. I’m working on this problem: [paste it]. Don’t give me the answer. Ask me one question at a time and wait for my reply. If I’m stuck twice in a row, give me a small hint, not the solution.",
    yourJob: "Do the reasoning yourself and answer honestly, even when the answer is “I don’t know.” When you finish, explain the solution back in your own words.",
    limits: "A tutor role changes how the AI talks, not what it knows, so its questions and hints can still be wrong. It may also give in and hand you the answer. Check tricky steps with your notes or teacher.",
    lesson: { module: "description", step: "lesson-2" }
  },
  // DRAFT: our words, written with AI help
  {
    id: "debug-code",
    d: "description",
    title: "Debug code you wrote",
    whenUseful: "Your program crashes or gives the wrong result, and you can’t see why.",
    example: "I’m learning [language] in [class]. My code should [what it should do], but it [what happens instead]. Here is my code and the full error message: [paste both]. Don’t rewrite my code. Explain what the error means, point to the line that causes it, and give me a hint for fixing it.",
    yourJob: "Give the full context: your code, the exact error and what you expected. Make the fix yourself, run the code to test it, and be ready to explain why the fix works.",
    limits: "AI can explain an error confidently and still be wrong, or suggest a fix that hides the real bug. Running your code is the real test. Follow your class rules on AI help with graded code.",
    lesson: { module: "description", step: "lesson-3" }
  },
  {
    id: "verify-claim",
    d: "discernment",
    title: "Verify a claim",
    whenUseful: "An AI answer, post or video states a fact you want to use in your work.",
    example: "Here is a claim: \"[paste the claim]\". Tell me exactly what it claims and what evidence would support it. List the kinds of trusted sources I could check. Don’t tell me if it’s true. I’ll check the sources myself.",
    yourJob: "Open at least one real source yourself and find where it says the claim. If you can’t find it, don’t use the claim.",
    limits: "AI can’t confirm facts for you, and it can invent sources that look real. Only a source you open and read counts as checked.",
    lesson: { module: "discernment", step: "lesson-1" }
  },
  // DRAFT: our words, written with AI help
  {
    id: "draft-feedback",
    d: "discernment",
    title: "Get honest feedback on your own draft",
    whenUseful: "You’ve written a draft and want to find its weak spots before you hand it in.",
    example: "Here is my draft for [assignment], written for [audience]: [paste your draft, with names removed]. Don’t rewrite it. Name the 2 biggest weaknesses. Quote the sentence each one is about and explain why it’s weak. Be direct: I want criticism, not praise.",
    yourJob: "Decide which points you agree with and make the changes in your own words. Compare the feedback with your rubric. Praise with no specifics doesn’t count as feedback.",
    limits: "AI tends to flatter you and to back down when you push back. Its opinion isn’t your teacher’s grade. Check your teacher’s rules on AI feedback before you paste a graded draft.",
    lesson: { module: "discernment", step: "lesson-3" }
  },
  // DRAFT: our words, written with AI help
  {
    id: "summarize-check",
    d: "discernment",
    title: "Summarize a reading, then check it",
    whenUseful: "You’ve read a long article or chapter and want to make sure you caught the main points.",
    example: "Here is a reading for my [class]: [paste the text]. Summarize it in 5 bullet points. After each point, quote the sentence from the reading that supports it.",
    yourJob: "Read it yourself first. Then check every point against its quoted sentence, and fix anything the summary got wrong or left out.",
    limits: "Even with the text in front of it, AI can drop key details or add things the reading never says. A summary never replaces an assigned reading. Only paste texts you’re allowed to share.",
    lesson: { module: "frontier", step: "lesson-1" }
  },
  // DRAFT: our words, written with AI help
  {
    id: "keep-private",
    d: "diligence",
    title: "Keep private information out",
    whenUseful: "You want help with something personal, or your text includes names and details about real people.",
    example: "I’d like advice about a situation. I’ve left out all names and personal details: [describe it in your own words]. What options could I think about, and what should I ask a trusted adult?",
    yourJob: "Before you paste anything, take out names, addresses, passwords, ID numbers and health details. Describe other people’s situations in your own words instead of pasting their messages. The Before you paste tool below can help.",
    limits: "Depending on the tool and your settings, chats may be stored or reviewed. Some problems need a real person, like a parent, counselor or doctor, not a chatbot.",
    lesson: { module: "diligence", step: "lesson-1" }
  },
  // DRAFT: our words, written with AI help
  {
    id: "disclose-ai",
    d: "diligence",
    title: "Tell your teacher how AI helped",
    whenUseful: "You used AI on an assignment and need to say how, or you want to quote what it wrote.",
    example: "Look back over this chat. List every way you helped me, like ideas, wording, feedback or fixes, in plain words. Don’t write my AI-use note. I’ll write it myself.",
    yourJob: "Write the note yourself: name the tool, say what it did and how you checked its work, and say the final work is yours. If you quote or paraphrase AI output, cite it too. The AI-use statement and Cite AI tools below can help.",
    limits: "The AI’s list can miss things, and it can’t see your other chats. Your teacher’s rules come first: some classes want a set format, and some don’t allow AI at all.",
    lesson: { module: "diligence", step: "lesson-2" }
  },
  // DRAFT: our words, written with AI help
  {
    id: "check-image",
    d: "diligence",
    title: "Check an image or video before you share it",
    whenUseful: "A dramatic photo or clip is spreading, and you want to know if it’s real before you pass it on.",
    example: "A [photo or video] claims to show [what it shows]. It was posted by [account] on [date]. What questions should I ask about it, and what kinds of sources could show where it first appeared? Don’t tell me whether it’s real. I’ll check the sources myself.",
    yourJob: "Leave the post and read laterally: look for the original, see what trusted news outlets say and check the date. The Claim check tool below walks you through it. If you can’t trace it, don’t share it.",
    limits: "AI can’t reliably tell real from fake, and a missing AI label proves nothing. Only sources you find and open yourself count as evidence.",
    lesson: { module: "diligence", step: "lesson-3" }
  }
];

// The Toolkit's five helpers. They run only in the browser tab: nothing typed into them is
// saved or sent anywhere, and none of them uses AI. "d" is the D each one supports, and the order here is the order on the page. Each
// helper's own words live here so a teammate can rewrite them without touching the code.
// DRAFT: our words, written with AI help. The team rewrites all of this.
const TOOLKIT_TOOLS = {
  promptBuilder: {
    id: "prompt-builder",
    d: "description",
    title: "Prompt builder",
    purpose: "Fill in the parts of a clear request. Your prompt builds itself as you type.",
    fields: {
      who: { label: "Who you are", hint: "Your grade and class.", placeholder: "a 10th grader in biology", blank: "who you are" },
      goal: { label: "Your goal", hint: "What you want to understand, practice or make.", placeholder: "understand how enzymes speed up reactions before Friday’s quiz", blank: "your goal" },
      context: { label: "Context", hint: "What you already know, what confuses you, or the text you’re working from.", placeholder: "We covered the active site. I get lost when the book talks about activation energy.", blank: "what you know and what confuses you" },
      format: { label: "Format you want" },
      check: { label: "A check at the end", hint: "A good prompt asks the AI to help you check your understanding or its answer." }
    },
    lines: { who: "About me", goal: "My goal", context: "Context", format: "Format" },
    formats: [
      "3 short paragraphs with one everyday example",
      "a bulleted list of the key points",
      "a table that compares the main ideas",
      "numbered steps",
      "5 practice questions, asked one at a time",
      "an outline I can fill in myself"
    ],
    checks: [
      "When you’re done, ask me one question to check that I understood.",
      "Before you answer, ask me up to 3 questions if anything in my request is unclear.",
      "Tell me which parts I should double-check in my notes or textbook."
    ],
    resultLabel: "Your prompt",
    resultNote: "Words in brackets are still blank. Fill them in, or delete any part you don’t need.",
    example: {
      who: "a 10th grader in biology",
      goal: "understand how enzymes speed up chemical reactions before Friday’s quiz",
      context: "We covered the active site. I get lost when the textbook talks about activation energy."
    }
  },
  claimCheck: {
    id: "claim-check",
    d: "discernment",
    title: "Claim check",
    purpose: "Before you use or share a claim, work through four checks that fact-checkers use. Tick each one only when you’ve really done it.",
    source: "src-dig-lateral-reading",
    claim: { label: "The claim (optional)", hint: "Writing it down helps you check exactly what it says.", placeholder: "A post says a new law bans phones in every school." },
    stepsLabel: "Your checks",
    steps: [
      { id: "original", todo: "find the original source", label: "I found the original source", hint: "The study, report, full video or first post the claim comes from, not a repost or a summary." },
      { id: "lateral", todo: "read laterally", label: "I read laterally", hint: "I left the page and searched what other sites say about the claim and about who posted it." },
      { id: "date", todo: "check the date", label: "I checked the date", hint: "It’s current, and it isn’t an old story or photo shared as new." },
      { id: "second", todo: "find a second source", label: "A second source agrees", hint: "A trusted source that didn’t just copy the first one reports the same thing." }
    ],
    problem: { label: "Something didn’t match", hint: "The source says something different, the date is wrong, or you couldn’t find a source at all." },
    verdicts: {
      none: "Not checked yet. Don’t use or share it.",
      some: "Keep going: {done} of {total} checks done. Next: {next}.",
      all: "Checked. You can use it. Cite the original source, not the post or the AI.",
      problem: "Don’t use it. It failed a check, so treat it as unconfirmed."
    }
  },
  pasteCheck: {
    id: "before-you-paste",
    d: "diligence",
    title: "Before you paste",
    purpose: "Switch on each kind of information that’s in the text you want to paste into a chatbot. You’ll see what to take out first.",
    itemsLabel: "What’s in your text?",
    items: [
      { id: "name", label: "Your full name", fix: "Replace it with “a student,” or leave it out." },
      { id: "address", label: "Your home address", fix: "Delete it. Write [my town] if the place matters." },
      { id: "password", label: "Passwords or login codes", fix: "Remove them completely. No chatbot ever needs your password." },
      { id: "others", label: "Other people’s private details", fix: "Take out other people’s names, messages and photos. Describe the situation in your own words instead." },
      { id: "school-id", label: "Your school ID number", fix: "Delete it. Your question doesn’t need it." },
      { id: "health", label: "Health information", fix: "Take out personal details and ask a general question. For a real health worry, talk to a doctor, nurse or trusted adult." },
      { id: "not-yours", label: "Unpublished work you don’t own", fix: "Leave out a classmate’s draft, a teacher’s test or anything shared with you privately, unless its owner says yes." }
    ],
    resultLabel: "Before you paste",
    none: "Nothing switched on. Read your text once more before you paste, and follow your school’s rules for the tool.",
    some: "Take out {count} before you paste:"
  },
  useStatement: {
    id: "ai-use-statement",
    d: "diligence",
    title: "AI-use statement maker",
    purpose: "Tick what AI helped with. It writes a short, honest note you can paste at the end of an assignment.",
    helpsLabel: "What did AI help with?",
    helps: [
      { id: "ideas", label: "Ideas", phrase: "brainstorm ideas" },
      { id: "outline", label: "Outline", phrase: "suggest an outline" },
      { id: "feedback", label: "Feedback", phrase: "give feedback on my draft" },
      { id: "grammar", label: "Grammar", phrase: "check my grammar" },
      { id: "code", label: "Code", phrase: "explain errors in my code" },
      { id: "research", label: "Research leads", phrase: "suggest sources for me to read" }
    ],
    tool: { label: "Which AI tool?", placeholder: "ChatGPT", blank: "name of the AI tool" },
    own: { label: "What you did or changed yourself", hint: "What you wrote, what you changed and how you checked the AI’s work.", placeholder: "I wrote every paragraph myself and checked each fact against my textbook.", blank: "what you wrote, changed or checked yourself" },
    noHelps: "what AI helped with",
    closing: "The final work is mine.",
    resultLabel: "Your AI-use statement",
    resultNote: "Check your teacher’s rules first. Some classes ask for a different format or more detail.",
    example: { helps: ["ideas", "grammar"], tool: "ChatGPT", own: "I wrote every paragraph myself, chose my own evidence and checked each fact against my textbook" }
  },
  citeAi: {
    id: "cite-ai",
    d: "diligence",
    title: "Cite AI",
    purpose: "If you quote or paraphrase what an AI wrote, cite it. Pick your class’s style and fill in the details.",
    sources: ["src-mla-genai", "src-apa-genai"],
    styles: [
      { id: "mla", label: "MLA" },
      { id: "apa", label: "APA" }
    ],
    styleLabel: "Citation style",
    kindLabel: "What are you citing? (APA)",
    kinds: [
      { id: "chat", label: "One shared chat", hint: "You have a share link to the chat." },
      { id: "tool", label: "The tool in general", hint: "Your tool has no share link, or you used it to edit your own work." }
    ],
    fields: {
      tool: { label: "AI tool", placeholder: "ChatGPT", blank: "AI tool" },
      company: { label: "Company that makes it", placeholder: "OpenAI", blank: "Company" },
      model: { label: "Model or version", hint: "Find it in the tool’s menu or settings.", placeholder: "GPT-4o", blank: "model" },
      date: { label: "Date you used it", blank: "date" },
      prompt: { label: "Your prompt, or the chat’s title", hint: "A short description is fine.", placeholder: "Explain the main causes of the French Revolution", blank: "your prompt" },
      link: { label: "Link", hint: "The chat’s share link if your tool has one. If not, the tool’s web address.", placeholder: "https://chatgpt.com/share/…", blank: "link" }
    },
    resultLabels: { mla: "Works-cited entry", apa: "Reference list entry", inText: "In-text citation" },
    notes: {
      mla: "Italicize the tool’s name. MLA prefers a share link to the chat. If your tool has none, give its general web address.",
      apaChat: "Italicize the chat’s title and write it in sentence case.",
      apaTool: "For the tool in general, APA uses the year the tool was last updated. Change the year if that’s different. In your writing, describe the prompt in your own words, like: I asked {tool} ({company}, {year}) to …"
    },
    example: { tool: "ChatGPT", company: "OpenAI", model: "GPT-4o", prompt: "Explain the main causes of the French Revolution", link: "https://chatgpt.com", kind: "tool" }
  }
};
