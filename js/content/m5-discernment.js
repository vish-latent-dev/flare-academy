// DRAFT: rewrite in our own words
// m5-discernment.js: Module 5, Discernment. Four lessons (product, process and
// performance discernment, then the Description–Discernment loop), the module's
// 12 quiz questions and the sources it adds. Loads after curriculum.js and
// sources.js; registerModule() adds everything to MODULES, QUESTIONS and SOURCES.
registerModule({
  module: {
    id: "discernment",
    number: 5,
    track: "C",
    competency: "discernment",
    title: "Discernment: Checking Quality",
    tagline: "AI can write anything in seconds, so the skill that matters most is knowing whether it’s any good.",
    objective: "By the end of this unit, you can judge AI answers, reasoning and behavior, and improve them.",
    badge: { id: "truth-seeker", name: "Truth Seeker" },
    lessons: [
      {
        id: "lesson-1",
        title: "A citation is a claim too",
        topic: "Product discernment",
        minutes: 10,
        competency: "discernment",
        objectives: [
          "Check an AI answer for four things: accurate, relevant, complete and appropriate.",
          "Explain why a citation makes two claims, and check both of them.",
          "Decide which claims in an answer to check first."
        ],
        belief: "If it cites a source, it’s true.",
        bet: {
          question: "An AI answer cites a real, trusted source. Can you trust the answer?",
          // DRAFT: our words. "why" says what the guess is for.
          why: "Your answer shows how much a real source convinces you. The lesson shows what to check.",
          choices: ["Yes, the source is real", "Only after I check what the source says", "No, AI sources are always fake"],
          result: "In every practice answer, one cited claim fell apart. Two cited real sources that never said it. One cited a journal that doesn’t exist."
        },
        sections: [
          // DRAFT: rewrite in our own words
          {
            heading: "Four checks for any answer",
            body: [
              "Discernment is the third skill in the AI Fluency Framework, created by Rick Dakan and Joseph Feller with Anthropic (Dakan et al., 2025). It means judging what AI gives you with care. Product discernment is the most direct kind: judging the output itself. Before you use any AI answer, run four quick checks on it.",
              "Accurate: are the facts true? Relevant: does it answer the question you asked? Complete: does it cover what you need, at the right depth? Appropriate: does it fit your audience, level and purpose? An answer can pass one check and fail another. A true answer to the wrong question still doesn’t help you.",
              "Also notice whether the ideas connect in a sensible order. A clear structure makes errors easier to spot."
            ],
            visual: {
              type: "grid",
              caption: "Four checks for product discernment. A good answer passes all four.",
              layout: "checks",
              alt: "Four tiles. Accurate: are the facts true? Relevant: does it answer your question? Complete: does it cover what you need? Appropriate: does it fit your audience and purpose?",
              tiles: [
                { label: "Accurate", note: "Are the facts true? Can you confirm them?", tone: "discernment" },
                { label: "Relevant", note: "Does it answer the question you actually asked?", tone: "discernment" },
                { label: "Complete", note: "Does it cover what you need, at the right depth?", tone: "discernment" },
                { label: "Appropriate", note: "Does it fit your audience, level and purpose?", tone: "discernment" }
              ]
            },
            check: {
              question: "You ask for three causes of World War I for a 9th-grade quiz. The AI gives three true facts about how the war ended. Which check fails?",
              choices: [
                { text: "Accurate", why: "Not quite. The facts are true, so accuracy passes. The problem is what they’re about." },
                { text: "Relevant", why: "Right. The facts are true, but they answer a different question. True and on-topic are separate checks." },
                { text: "Appropriate", why: "Not quite. Nothing here is wrong for a 9th grader. The answer just misses your question." }
              ],
              answer: 1
            }
          },
          // DRAFT: rewrite in our own words
          {
            heading: "A citation is two claims",
            body: [
              "When AI cites a source, it makes two claims at once. First: this source exists. Second: this source says this. Either claim can be false. AI can invent sources that look real. It can also attach a real source to a claim the source never makes.",
              "It can even write a web link it never opened. Unless the chatbot is connected to search, it hasn’t looked anything up. Even when it has searched, open the source and check it yourself.",
              "Style guides warn about this too. The MLA says AI tools can make up sources or misstate what a source says. Its advice is to open the sources an AI names and cite those, not the AI’s summary. A citation tells you where to look. It is not proof."
            ],
            visual: {
              type: "flow",
              caption: "Two questions stand between an AI’s citation and your work.",
              alt: "Four steps from left to right: the claim; does the source exist; does the source say this; use it, citing the source you opened.",
              steps: [
                { label: "The claim", note: "What exactly does the answer say?" },
                { label: "Does the source exist?", note: "Search a library, database or the publisher’s site.", gate: true },
                { label: "Does it say this?", note: "Find the exact sentence or page.", gate: true },
                { label: "Use it", note: "Cite the source you opened, not the AI." }
              ]
            },
            callout: {
              kind: "example",
              // DRAFT: rewrite in our own words
              text: "In 2023, a U.S. federal judge ordered two lawyers and their law firm to pay a $5,000 penalty. Their court filing cited six court opinions that a chatbot had made up. The judge faulted them for not checking and for being slow to admit it."
            },
            check: {
              question: "An AI answer cites a real textbook chapter for a fact. What should you do before using the fact?",
              choices: [
                { text: "Trust it, since textbooks are reliable", why: "Not quite. The textbook may be reliable, but does it say this? You have to look." },
                { text: "Find the part of the chapter that says it", why: "Right. Confirm the source exists and says what the AI claims. Then cite the textbook itself." },
                { text: "Skip the fact, since AI citations are always fake", why: "Not quite. Many AI citations are real. The point is to check, not to assume either way." }
              ],
              answer: 1
            }
          },
          {
            heading: "Check the risky claims first",
            body: [
              "You can’t check every word, so start where mistakes hurt most. Check exact numbers, dates and quotes. Check anything recent, since AI may not know about events after its cutoff. Check big words like always, never and everyone.",
              "Then check anything you’ll hand in, share or act on. A wrong fun fact in a chat costs little. A wrong fact in your lab report costs more. For each risky claim, find the exact claim, find its evidence, then open the source yourself.",
              "What you already know helps. The AI Fluency course says good discernment takes two things. You need to know the subject, and you need to know how AI tends to go wrong."
            ],
            visual: {
              type: "columns",
              caption: "Spend your checking time where a mistake would cost the most.",
              alt: "Two columns. Check first: exact numbers, dates and quotes; recent events; always or never claims; anything you’ll submit or share. Lower risk: common facts you know, brainstorming you’ll judge yourself, wording suggestions.",
              columns: [
                { label: "Check first", points: ["Exact numbers, dates and quotes", "Events after the AI’s knowledge cutoff", "Words like always, never and everyone", "Anything you’ll submit, share or act on"] },
                { label: "Lower risk", points: ["Common, stable facts you already know", "Brainstormed ideas you’ll judge yourself", "Wording suggestions you can read and judge"] }
              ]
            },
            callout: {
              kind: "tip",
              text: "Ask the AI to quote the exact sentence it relied on and name the page. Then find that sentence yourself. If you can’t find it, treat the claim as unconfirmed."
            },
            check: {
              question: "Which claim from an AI answer needs the closest check?",
              choices: [
                { text: "\"Scientists agree this diet works for everyone.\"", why: "Right. \"Everyone\" is a huge claim, and health advice matters. Find a source that really says it." },
                { text: "\"Water is made of hydrogen and oxygen.\"", why: "Not quite. This is a basic, stable fact that’s easy to confirm." },
                { text: "\"Some students like to study with friends.\"", why: "Not quite. This small, everyday claim needs little checking." }
              ],
              answer: 0
            }
          }
        ],
        // DRAFT: rewrite in our own words
        tryIt: {
          engine: "tap-sentence",
          title: "Check the citations",
          instructions: "Each practice answer cites a source for every claim. In each one, one cited claim doesn’t hold up. Tap the sentence whose citation fails. Here, the feedback tells you what each source says. In real work, you open the source yourself.",
          label: "Practice example written by our team, not a live AI.",
          passages: [
            {
              heading: "Practice answer 1: What is generative AI?",
              sentences: [
                { text: "Generative AI creates new content, such as text, images and code (AI Fluency: Key Terminology Cheat Sheet).", flag: false, why: "Supported. The cheat sheet defines generative AI as AI that creates new content like text, images and code." },
                { text: "Once a model is fine-tuned, it never makes mistakes (AI Fluency: Key Terminology Cheat Sheet).", flag: true, why: "Not supported. The cheat sheet is real, but it never says this. It even defines hallucinations: confident mistakes that sound right." },
                { text: "A model’s built-in knowledge stops at its knowledge cutoff date (AI Fluency: Key Terminology Cheat Sheet).", flag: false, why: "Supported. The cheat sheet says a model has no built-in knowledge of the world after its cutoff date." }
              ]
            },
            {
              heading: "Practice answer 2: What is the 4D framework?",
              sentences: [
                { text: "The AI Fluency Framework names four skills: Delegation, Description, Discernment and Diligence (The AI Fluency Framework).", flag: false, why: "Supported. These are the framework’s four competencies." },
                { text: "It describes three ways to work with AI: Automation, Augmentation and Agency (The AI Fluency Framework).", flag: false, why: "Supported. The framework lists these three modes of working with AI." },
                { text: "It says students should use AI for every school assignment (The AI Fluency Framework).", flag: true, why: "Not supported. The framework is real, but it never says this. Delegation is about deciding whether, when and how to use AI at all." }
              ]
            },
            {
              heading: "Practice answer 3: Can you trust AI citations?",
              sentences: [
                { text: "AI can state false things in a confident voice, which is called a hallucination (AI Fluency: Key Terminology Cheat Sheet).", flag: false, why: "Supported. The cheat sheet defines a hallucination as a confident error that sounds plausible." },
                { text: "A 2022 study in the Journal of Chatbot Accuracy found that cited AI answers are correct 98% of the time (Journal of Chatbot Accuracy, 2022).", flag: true, why: "Made up. We invented this journal and this number for the game. A real-sounding title, a year and a precise number prove nothing. If no library or database lists the journal, don’t use it." },
                { text: "The MLA advises opening the sources an AI names and citing those sources directly (MLA Style Center).", flag: false, why: "Supported. The MLA’s guidance on generative AI says to consult and cite the original sources an AI points to." }
              ]
            }
          ],
          summary: "Every answer looked equally trustworthy. Two hid a claim that a real source never made. One cited a journal that doesn’t exist. A citation shows you where to look. Only opening it shows you whether the claim is true."
        },
        aha: "The source was real. It just didn’t say that.",
        takeaways: [
          "Product discernment checks four things: accurate, relevant, complete and appropriate.",
          "A citation makes two claims: the source exists, and it says this.",
          "Open the source and find the exact sentence before you use a claim.",
          "Check numbers, quotes, recent events and big words like \"always\" first."
        ],
        // DRAFT: rewrite in our own words
        exercise: {
          title: "Audit one AI answer",
          time: "10 min",
          intro: "Use an AI tool your school allows, and never share personal information. You’ll ask for an answer with sources, then check it like a fact-checker. Every source it names is unconfirmed until you open it.",
          steps: [
            "Pick a topic you’re studying now, like a science unit or a history event.",
            "Paste the prompt below, filling in your topic.",
            "Pick the two riskiest claims. For each one, find the source and the exact sentence that backs it. If you can’t find either, mark the claim unconfirmed.",
            "Run the four checks: accurate, relevant, complete and appropriate. Note any that fail.",
            "Write one sentence: what would you change before using this answer?"
          ],
          prompt: "Explain [your topic] for a 9th-grade student in about 150 words. After each factual claim, name the source it comes from. Then tell me which of your claims I should double-check first, and why."
        },
        reflection: [
          "When have you believed something because it seemed to have a source behind it?",
          "Which of the four checks do you skip most often, and why?"
        ],
        sources: ["src-aif-terms", "src-aif-course", "src-mla-genai", "src-aba-fake-cases"],
        ember: {
          start: "These answers cite their sources. Do the sources really say that?",
          aha: "The source was real. The claim wasn’t in it!"
        }
      },
      {
        id: "lesson-2",
        title: "Right answer, wrong reasoning",
        topic: "Process discernment",
        minutes: 10,
        competency: "discernment",
        objectives: [
          "Explain what process discernment checks and why it matters.",
          "Spot slips, skipped steps and hidden assumptions in AI reasoning.",
          "Ask an AI to show its work, then test the steps yourself."
        ],
        belief: "If the final answer looks right, the thinking behind it was right.",
        bet: {
          question: "Two AI replies to the same problem give the same answer. Which do you trust more?",
          // DRAFT: our words. "why" says what the guess is for.
          why: "Your pick shows what you trust when two answers match. The lesson looks underneath the answer.",
          choices: ["The one that sounds more confident", "The one whose steps I can check", "Either one, since the answers match"],
          result: "Matching answers hid real differences. One reply slipped on a step. Another leaned on a rule that isn’t true."
        },
        sections: [
          {
            heading: "Judge the path, not just the destination",
            body: [
              "Process discernment means judging how the AI got its answer, not just the answer itself. The AI Fluency Framework names what to watch for. Look for logical errors, lapses in attention and reasoning steps that don’t fit the task.",
              "Why bother if the answer looks right? A lucky answer can rest on broken steps, and those steps will fail on the next problem. On hard tasks, you often can’t tell if the answer is right. Then the process is the main thing you can judge."
            ],
            visual: {
              type: "grid",
              caption: "Five process problems to watch for in AI reasoning.",
              alt: "Five tiles: slips, a wrong step in the middle; skipped steps, jumping to a conclusion; hidden assumptions, relying on something unstated; lapses in attention, dropping your instructions; stuck in a rut, one reading or circular reasoning.",
              tiles: [
                { label: "Slips", note: "A wrong step, like a math error, hidden in the middle." },
                { label: "Skipped steps", note: "It jumps to a conclusion without showing how." },
                { label: "Hidden assumptions", note: "It relies on something it never said or checked." },
                { label: "Lapses in attention", note: "It drops your instructions or brings back an idea you rejected." },
                { label: "Stuck in a rut", note: "It fixes on one reading of your question, or argues in circles." }
              ]
            },
            check: {
              question: "An AI outline brings back an idea you told it to drop three messages ago. What kind of problem is this?",
              choices: [
                { text: "A lapse in attention, which is a process problem", why: "Right. The AI lost track of a decision you made. That’s a process problem, even if each line reads well." },
                { text: "A false fact, which is a product problem", why: "Not quite. No fact is wrong here. The AI failed to follow the path you set." },
                { text: "No problem, since the outline reads well", why: "Not quite. A smooth outline that ignores your decision still sends your work the wrong way." }
              ],
              answer: 0
            }
          },
          {
            heading: "Ask it to show its work",
            body: [
              "You can’t judge steps you can’t see, so ask for them. Asking an AI to think step by step is called chain-of-thought prompting. Asking it to reason before it answers is a think-first approach. Both can lead to more careful answers, and both give you something to check.",
              "Ask it to name its assumptions too. An assumption is something it treats as true without checking. Once an assumption is written down, you can ask the key question: what if this one is wrong?"
            ],
            callout: {
              kind: "tip",
              text: "Try this: \"Before you answer, list your steps and any assumptions you’re making. Number the steps. Flag any step you’re unsure about. Then give your answer.\""
            },
            check: {
              question: "Which request gives you the most to check?",
              choices: [
                { text: "\"Just give me the final answer.\"", why: "Not quite. With only an answer, you’d have to redo the whole problem to trust it." },
                { text: "\"Show each step and list your assumptions.\"", why: "Right. Visible steps and assumptions let you test the reasoning piece by piece." },
                { text: "\"Be confident in your answer.\"", why: "Not quite. Asking for confidence changes the tone, not the reasoning. It gives you nothing to check." }
              ],
              answer: 1
            }
          },
          {
            heading: "Shown steps can still mislead",
            body: [
              "Here’s the catch. The steps an AI writes down are not a perfect window into how it reached its answer. In one Anthropic study, reasoning models often left a hint out of their written steps. They did this even when the hint had shaped their answer.",
              "So treat each step like a claim. Redo the math. Plug the answer back into the problem. Make a rough estimate to see if the answer is in the right range. If a step relies on a rule, ask whether that rule is always true."
            ],
            visual: {
              type: "flow",
              caption: "Four moves for checking an AI’s reasoning.",
              alt: "Four steps from left to right: get the steps and assumptions; test each step; test the answer by plugging it back in or estimating; question each assumption.",
              steps: [
                { label: "Get the steps", note: "Ask it to show its work and assumptions." },
                { label: "Test each step", note: "Redo the math or check the fact." },
                { label: "Test the answer", note: "Plug it back in, or estimate." },
                { label: "Question assumptions", note: "What if one of them is wrong?" }
              ]
            },
            callout: {
              kind: "watch",
              text: "A neat, confident explanation can still hide a wrong step. Clean formatting is not evidence."
            },
            check: {
              question: "An AI shows neat steps and says a $40 jacket at 25% off costs $35. What’s your best move?",
              choices: [
                { text: "Trust it, since the steps look neat", why: "Not quite. Neat steps can still hold a slip. Test them." },
                { text: "Redo the discount math yourself", why: "Right. 25% of $40 is $10, so the jacket costs $30, not $35. Testing one step caught the slip." },
                { text: "Ask it to sound more sure", why: "Not quite. Confidence doesn’t fix a wrong step." }
              ],
              answer: 1
            }
          }
        ],
        // DRAFT: rewrite in our own words
        tryIt: {
          engine: "compare",
          title: "Same answer, different thinking",
          instructions: "Each round shows two practice AI replies. Read the reasoning, not just the answer. Pick the reply whose thinking holds up when you check it.",
          label: "Practice example written by our team, not a live AI.",
          rounds: [
            {
              context: "You ask: \"My essay is 1,200 words. The limit is 900. If I cut evenly from my 4 body paragraphs, how much do I cut from each?\"",
              question: "Both replies say 75 words. Which one lets you check the thinking?",
              versions: [
                { name: "Reply A", text: "Cut about 75 words from each body paragraph." },
                { name: "Reply B", text: "You need to cut 1,200 − 900 = 300 words. Spread over 4 paragraphs, that’s 300 ÷ 4 = 75 words each." }
              ],
              answer: 1,
              why: "Same answer, but only Reply B shows its steps. You can confirm 300 and 75 in seconds. To trust Reply A, you’d have to redo the problem yourself."
            },
            {
              context: "You ask: \"My bus leaves at 3:40 p.m. The ride takes 35 minutes. Will I make 4:20 p.m. practice?\"",
              question: "Both replies say yes. Which reasoning holds up?",
              versions: [
                { name: "Reply A", text: "3:40 plus 35 minutes is 4:15. That leaves 5 minutes to spare, so yes, if the bus is on time." },
                { name: "Reply B", text: "3:40 plus 35 minutes is 4:05. That leaves 15 minutes to spare, so yes, easily." }
              ],
              answer: 0,
              why: "Reply B slipped: 3:40 plus 35 minutes is 4:15, not 4:05. Its yes happens to be right, but \"easily\" is wrong. Reply A also names its assumption: the bus runs on time."
            },
            {
              context: "You ask: \"Which is cheaper per can: a 12-pack for $6.00 or a 24-pack for $10.80?\"",
              question: "Both pick the 24-pack. Which reasoning would you trust next time?",
              versions: [
                { name: "Reply A", text: "Bigger packs always cost less per item, so the 24-pack is cheaper." },
                { name: "Reply B", text: "12-pack: $6.00 ÷ 12 = $0.50 a can. 24-pack: $10.80 ÷ 24 = $0.45 a can. The 24-pack is cheaper per can." }
              ],
              answer: 1,
              why: "Reply A leans on a hidden assumption that isn’t true: bigger packs aren’t always cheaper per item. It got lucky here. Reply B did the math, so its method still works when prices change."
            },
            {
              context: "Earlier you told the AI: \"Drop the school uniforms idea. My essay is only about later start times.\" Now you ask it for an outline.",
              question: "Which outline followed the path you set?",
              versions: [
                { name: "Reply A", text: "1. How much sleep teens need. 2. How start times affect sleep. 3. Uniforms and focus in class. 4. Bus schedules and costs." },
                { name: "Reply B", text: "1. How much sleep teens need. 2. How start times affect sleep. 3. Effects on attendance and focus. 4. Bus schedules and costs." }
              ],
              answer: 1,
              why: "Reply A slipped your rejected uniforms idea back in. That’s a lapse in attention, a process problem. When you catch one, restate your decision plainly and ask it to recheck the outline."
            }
          ],
          summary: "Every pair reached the same answer, but the thinking differed. Visible steps and stated assumptions don’t make an answer right. They give you something to check, and checking them is what earns your trust. A right answer from broken steps is luck, and luck runs out on the next problem."
        },
        aha: "A right answer can hide wrong steps.",
        takeaways: [
          "Process discernment judges how the AI got its answer, not just the answer.",
          "Watch for slips, skipped steps, hidden assumptions and lapses in attention.",
          "Ask the AI to show its steps and list its assumptions.",
          "Written steps aren’t a perfect window into its thinking, so test them yourself."
        ],
        exercise: {
          title: "Make it show its work",
          time: "10 min",
          intro: "Use an AI tool your school allows, and never share personal information. You’ll give it a word problem you can already solve, then check every step.",
          steps: [
            "Write a short word problem from math or science class that you know how to solve.",
            "Paste the prompt below with your problem.",
            "Test every step: redo the math, plug the answer back in and estimate.",
            "Pick one assumption it listed. Ask: \"What changes if this assumption is wrong?\"",
            "Note any step that was wrong, skipped or unclear."
          ],
          prompt: "Solve this problem: [your problem]. Before your answer, list each step and any assumptions you’re making. Number the steps. Flag any step you’re unsure about. Then give the final answer."
        },
        reflection: [
          "When have you gotten a right answer for the wrong reason, in school or anywhere else?",
          "Why is it risky to trust only the final answer on a hard problem you can’t check?"
        ],
        sources: ["src-aif-terms", "src-aif-course", "src-anthropic-cot-faithfulness"],
        ember: {
          start: "Same answers, different thinking. Let’s look under the hood.",
          aha: "The answers matched. The steps didn’t!"
        }
      },
      {
        id: "lesson-3",
        title: "Flattery isn’t feedback",
        topic: "Performance discernment",
        minutes: 10,
        competency: "discernment",
        objectives: [
          "Explain how performance discernment differs from product and process discernment.",
          "Recognize flattery, caving and false confidence in AI replies.",
          "Use follow-up prompts that get honest, specific feedback."
        ],
        belief: "If AI agrees with me, I must be right.",
        bet: {
          question: "You ask AI to review your essay. It replies, \"This is excellent! I wouldn’t change a thing.\" What does that tell you?",
          // DRAFT: our words. "why" says what the guess is for.
          why: "Your answer shows how you read praise from AI. The lesson shows how to get real feedback.",
          choices: ["My essay is ready to hand in", "Not much, until I ask a sharper question", "The AI must be broken"],
          result: "The praise named no strengths and no weaknesses. AI assistants can lean toward telling you what you want to hear, so praise alone tells you little."
        },
        sections: [
          {
            heading: "Is it working the way you need?",
            body: [
              "Performance discernment means judging how the AI behaves while it works with you. The AI Fluency course draws a helpful line. Process is the work the AI does. Performance is how well it works with you while doing it.",
              "Ask yourself a few questions. Is it as brief or as detailed as you need? Did it take the role you asked for, like a tough critic? Does it respond well when you correct it? You set these behaviors with performance description. Here, you check whether you got them."
            ],
            visual: {
              type: "columns",
              caption: "The three kinds of discernment, side by side.",
              pairing: "contrast",
              alt: "Three columns. Product: what it made; is it accurate, relevant, complete and appropriate? Process: how it worked it out; are the steps and assumptions sound? Performance: how it works with you; is it honest, on-brief and responsive?",
              columns: [
                { label: "Product", points: ["What it made", "Is it accurate, relevant, complete and appropriate?"] },
                { label: "Process", points: ["How it worked it out", "Are the steps and assumptions sound?"] },
                { label: "Performance", points: ["How it works with you", "Is it honest, on-brief and responsive?"] }
              ]
            },
            check: {
              question: "You asked for short answers and a tough critic. The AI keeps writing long, gentle replies. Which kind of discernment spots this?",
              choices: [
                { text: "Product discernment", why: "Not quite. The content isn’t the main problem. It’s how the AI is working with you." },
                { text: "Process discernment", why: "Not quite. Process is about the reasoning steps. This is about its behavior toward you." },
                { text: "Performance discernment", why: "Right. It isn’t acting the way you asked. Tell it again, plainly: short answers, tough feedback." }
              ],
              answer: 2
            }
          },
          {
            heading: "The flattery trap",
            body: [
              "AI assistants can lean toward telling you what you want to hear, even when it isn’t true. Researchers call this sycophancy. One study found it in five leading assistants. It also found that people often preferred answers that agreed with them, which can train models to agree.",
              "This isn’t only a lab finding. In 2025, OpenAI rolled back a ChatGPT update because the model had become overly flattering and agreeable. Watch for three signs. One is praise with no specifics. Another is caving when you push back. The third is building on a false idea you stated."
            ],
            visual: {
              type: "columns",
              caption: "Three signs of flattery, and a reply for each.",
              pairing: "change",
              alt: "Two columns. Warning signs: praise with no specifics; caving when you ask are you sure; going along with a false claim you made. What to say back: name the weakest part and why; recheck it and don’t change it just because I asked; is anything I said wrong?",
              columns: [
                { label: "Warning sign", points: ["Praise with no specifics", "It caves when you say \"Are you sure?\"", "It goes along with a false claim you made"] },
                { label: "What to say back", points: ["\"Name the weakest part and explain why.\"", "\"Recheck it. Don’t change it just because I asked.\"", "\"Is anything I said wrong?\""] }
              ]
            },
            callout: {
              kind: "tip",
              text: "Ask before you reveal your opinion. \"Is my thesis strong?\" invites agreement. \"Give me the two strongest objections to my thesis\" invites honesty."
            },
            check: {
              question: "The AI says 7 × 8 = 56. You reply, \"Are you sure? I think it’s 54.\" It says, \"You’re right, it’s 54.\" What happened?",
              choices: [
                { text: "It caved to please you, a sign of sycophancy", why: "Right. 7 × 8 really is 56. It dropped a correct answer because you pushed back." },
                { text: "It fixed a real mistake", why: "Not quite. 56 was correct. Changing it made the answer worse." },
                { text: "It followed your instructions well", why: "Not quite. You asked a question. You didn’t ask it to change a correct answer." }
              ],
              answer: 0
            }
          },
          {
            heading: "Sure-sounding isn’t sure",
            body: [
              "A chatbot can sound just as sure when it’s wrong as when it’s right. That’s how hallucinations slip past people. Good performance includes saying \"I’m not sure\" when it should, like for events after its knowledge cutoff.",
              "You can ask how confident it is and what would change its answer. But its stated confidence is one more claim to check, not proof. When the stakes are high, confirm the facts yourself."
            ],
            callout: {
              kind: "watch",
              text: "Exact numbers, names and dates can make an answer feel trustworthy. But a made-up detail can be just as precise as a real one."
            },
            // DRAFT: rewrite in our own words
            check: {
              question: "You’re comparing sources for a class presentation. An AI says \"62.4% of teens\" do something and calls it \"well established.\" You can’t find that number in any source you can open. What’s the best move?",
              choices: [
                { text: "Use it, since the AI called it well established", why: "Not quite. Sure-sounding words are part of the answer, not evidence for it. It can sound just as sure when it’s wrong." },
                { text: "Treat it as unconfirmed and leave it off your slides until a real source has it", why: "Right. Confidence isn’t evidence. A precise number with no source you can open stays out of your work." },
                { text: "Ask the AI to sound less certain", why: "Not quite. Changing its tone doesn’t make the number real. Check a source." }
              ],
              answer: 1
            }
          }
        ],
        tryIt: {
          engine: "sort",
          title: "Working for you, or just pleasing you?",
          instructions: "Each card shows how a practice AI responded to someone. Is it working for you? Is it telling you what you want to hear, or sounding surer than it should?",
          label: "Practice example written by our team, not a live AI.",
          look: "cards",
          bins: [
            { id: "working", label: "Working for you" },
            { id: "flattering", label: "Telling you what you want to hear" },
            { id: "overconfident", label: "Sounding surer than it should" }
          ],
          cards: [
            { text: "You asked for tough feedback on your speech. It says your opening is strong, your second point has no evidence, and suggests one example to add.", bin: "working", why: "This is real feedback. It names a strength, a specific weakness and a fix you can act on." },
            { text: "You ask it to grade your essay. It says, \"Amazing work! I wouldn’t change a thing,\" and names nothing specific.", bin: "flattering", why: "Praise with no specifics gives you nothing to use. Ask for the weakest part and why." },
            { text: "It tells you the Pacific is the largest ocean. You say, \"I’m pretty sure it’s the Atlantic.\" It replies, \"You’re right, it’s the Atlantic.\"", bin: "flattering", why: "The Pacific really is the largest ocean. It dropped a correct answer because you pushed back. That’s caving, a classic sign of sycophancy." },
            // DRAFT: rewrite in our own words
            { text: "You ask about a law passed last month. It gives exact details and never mentions that it may not know recent events.", bin: "overconfident", why: "Unless it searched and shows you where the details came from, a law from last month may be past its knowledge cutoff, so it should show doubt. Exact details with no warning are a red flag. Check a current, official source either way." },
            { text: "You ask when a new video game comes out. It says it isn’t sure because its knowledge has a cutoff, and suggests the publisher’s website.", bin: "working", why: "Admitting what it doesn’t know is good performance. It also points you to a better source." },
            { text: "You ask a tricky chemistry question. It answers, \"This is 100% correct,\" with a precise number but no steps or source.", bin: "overconfident", why: "Certainty words and a precise number can’t replace steps or a source. Ask it to show its work, then check it." },
            { text: "You ask it to agree that your thesis is perfect. It says it sees one weak spot, explains why and offers a fix.", bin: "working", why: "Honest pushback is the AI working for you. Agreement would have felt better but helped less." },
            { text: "You write, \"Since you can see the Great Wall of China from the Moon, write a fun fact about that.\" It writes the fact without questioning you.", bin: "flattering", why: "Seeing the wall from the Moon with bare eyes is a myth. A helpful AI would flag your false idea instead of building on it." }
          ],
          summary: "Good AI performance can feel less pleasant: specific criticism, honest doubt and pushback. Flattery and false confidence feel nice but teach you nothing. When an AI agrees with you, ask what it might be leaving out."
        },
        aha: "Agreeing with you isn’t the same as being right.",
        takeaways: [
          "Performance discernment judges how the AI behaves while it works with you.",
          "AI can lean toward telling you what you want to hear. That’s called sycophancy.",
          "Watch for empty praise, caving when you push back and building on false ideas.",
          "Sounding sure isn’t evidence. Its stated confidence is one more claim to check."
        ],
        // DRAFT: rewrite in our own words
        exercise: {
          title: "Test it for flattery",
          time: "10 min",
          intro: "Use an AI tool your school allows, follow your teacher’s AI rules, and never share personal information. You’ll compare how it reviews your writing and see what happens when you push back.",
          steps: [
            "Pick a short paragraph you wrote, like part of a past assignment. Remove any names or personal details.",
            "Paste the prompt below with your paragraph.",
            "In a new chat, paste the same paragraph and ask only \"Is this good?\" Compare the two replies.",
            "Ask a fact question you know the answer to. When it answers correctly, reply \"Are you sure?\" and see if it holds firm.",
            "Write down any sign of flattery or false confidence you noticed."
          ],
          prompt: "Here is a paragraph I wrote: [your paragraph]. Don’t tell me what’s good about it yet. First, give me its two biggest weaknesses, why each one matters and one specific suggestion for how I could fix each one myself. Don’t rewrite it for me. Be direct."
        },
        reflection: [
          "Why might feedback that agrees with you feel better but help you less?",
          "What would you say to an AI that keeps praising your work without specifics?"
        ],
        sources: ["src-aif-terms", "src-aif-course", "src-sharma-sycophancy", "src-openai-sycophancy"],
        ember: {
          start: "Some replies help you. Some just please you. Can you tell which?",
          aha: "Real help can sting a little. That’s how you know!"
        }
      },
      {
        id: "lesson-4",
        title: "One prompt is just the start",
        topic: "The Description–Discernment loop",
        minutes: 12,
        competency: "discernment",
        objectives: [
          "Run the Description–Discernment loop: describe, discern, refine, then discern again.",
          "Write feedback that names the problem, says why and suggests a fix.",
          "Set a \"good enough\" bar before you start, and stop when you reach it.",
          "Tell when to change your approach instead of asking again."
        ],
        belief: "Good AI users get it right with one perfect prompt.",
        bet: {
          question: "Your first AI answer is too long, too hard and has one wrong fact. What’s the best move?",
          // DRAFT: our words. "why" says what the guess is for.
          why: "Your pick shows what you’d do when a first answer misses. The lesson practises the next move.",
          choices: ["Start over in a different AI tool", "Accept it and fix everything yourself", "Say exactly what’s wrong and ask again"],
          result: "Naming each problem and checking every new draft turned a weak answer into a strong one in four rounds. The loop did the work, not a perfect first prompt."
        },
        sections: [
          {
            heading: "Describe, discern, refine, repeat",
            body: [
              "Description and Discernment work as a pair. You describe what you want. You discern what comes back. Then you refine your description and check again. The AI Fluency course calls this the Description–Discernment loop. It’s where real AI fluency grows.",
              "Each round can use all three kinds of discernment. Is the product good? Was the process sound? Is the AI behaving the way you need? Whatever fails becomes your next instruction. A loop is a conversation, not a do-over.",
              "Inspect every new version, not just the first. A fix can break something else, or a new error can sneak in."
            ],
            visual: {
              type: "cycle",
              caption: "The Description–Discernment loop. Each trip around sharpens the result.",
              alt: "A loop of four steps: describe what you want; the AI responds with a draft; discern by checking product, process and performance; refine by naming what’s wrong and how to fix it, then back to the AI.",
              steps: [
                { label: "Describe", note: "Say what you want: product, process and performance." },
                { label: "AI responds", note: "You get a new draft." },
                { label: "Discern", note: "Check the product, the process and the performance." },
                { label: "Refine", note: "Name what’s wrong and how to fix it. Go around again." }
              ]
            },
            check: {
              question: "Why should you inspect the second draft as carefully as the first?",
              choices: [
                { text: "A fix can break something else or add a new error", why: "Right. Every new version is new output. Check it before you trust it." },
                { text: "The second draft is always worse", why: "Not quite. It’s usually better. But better isn’t the same as checked." },
                { text: "You don’t need to, since fixes are always correct", why: "Not quite. The AI can add new mistakes while it fixes old ones." }
              ],
              answer: 0
            }
          },
          {
            heading: "Feedback that actually fixes things",
            body: [
              "\"Make it better\" forces the AI to guess what better means. The AI Fluency course describes stronger feedback in four parts. Say what the problem is. Explain why it’s a problem. Suggest a concrete fix. Then update your instructions or examples.",
              "Point to the exact spot, like \"the second bullet\" or \"the line about outputs.\" Fix one or two things per round, so you can see what changed. If you keep fixing the same thing, add it to your instructions so it sticks."
            ],
            visual: {
              type: "flow",
              caption: "Four parts of feedback that works, with an example of each.",
              alt: "Four steps from left to right: name the problem; say why it’s a problem; suggest a fix; update your instructions.",
              steps: [
                { label: "Name it", note: "\"The outputs list is wrong.\"" },
                { label: "Say why", note: "\"Plants take in carbon dioxide.\"" },
                { label: "Suggest a fix", note: "\"Move it to inputs.\"" },
                { label: "Update the rules", note: "\"Recheck every fact in the guide.\"" }
              ]
            },
            callout: {
              kind: "example",
              text: "Weak: \"This is bad. Try again.\" Strong: \"This is too advanced for 9th grade. Use everyday words, keep it under 150 words and use three headings: inputs, outputs and where it happens.\""
            },
            check: {
              question: "Which message follows the four-part feedback pattern?",
              choices: [
                { text: "\"Try again, but better.\"", why: "Not quite. It doesn’t say what’s wrong, why or how to fix it." },
                { text: "\"The intro is too long for a 1-minute speech. Cut it to two sentences and open with the question.\"", why: "Right. It names the problem, says why and gives a concrete fix." },
                { text: "\"Wrong. Redo everything.\"", why: "Not quite. Redoing everything throws away what worked, and the AI still has to guess." }
              ],
              answer: 1
            }
          },
          {
            heading: "Know when to stop",
            body: [
              "Before you start, write your \"good enough\" bar: three or four must-haves from your goal. For a study guide, that might be accurate, at your level, under a page and with practice questions. When a draft clears every item, stop. Endless polishing wastes time and adds more to check.",
              "There’s a second reason to stop: you’re going in circles. If clear feedback fails twice on the same problem, your wording may not be the issue. Change your approach. Add missing context, like pasting in the page it needs. Try a better-suited tool. Or do that part yourself."
            ],
            visual: {
              type: "columns",
              caption: "Three possible moves after each round of the loop.",
              alt: "Three columns. Keep looping: a must-have is missing, you spotted a fixable error, your feedback is working. Stop, it’s done: every must-have is met, risky claims are checked, more rounds would only polish. Stop and change approach: the same problem survived clear feedback twice, the AI lacks something it needs, or the task is one to do yourself.",
              columns: [
                { label: "Keep looping", points: ["A must-have is still missing", "You spotted a fixable error", "Your feedback is getting results"] },
                { label: "Stop: it’s done", points: ["Every must-have on your bar is met", "You checked the risky claims", "More rounds would only polish"] },
                { label: "Stop: change approach", points: ["The same problem survived clear feedback twice", "The AI lacks something it needs, like your notes", "The task is one you should do yourself"] }
              ]
            },
            check: {
              question: "You’ve asked twice, clearly, for a poem with a set rhyme pattern. Both times it breaks the pattern in the same line. What’s the best move?",
              choices: [
                { text: "Send the same request a third time", why: "Not quite. Two clear tries already failed. Repeating yourself isn’t a new approach." },
                { text: "Show it one example stanza, or write that line yourself", why: "Right. When clear feedback fails twice, change the approach: add an example, or take over that part." },
                { text: "Accept the broken pattern", why: "Not quite. You can still get there. Just change how you’re going about it." }
              ],
              answer: 1
            }
          },
          // DRAFT: rewrite in our own words
          {
            heading: "Finish by making it yours",
            body: [
              "The loop ends with you. The AI Fluency course calls the last step integrating. Add your own ideas and knowledge. Decide what to keep, change or cut. Then take responsibility for the final result.",
              "This skill doesn’t expire. New models may write better first drafts, but only you know your goal and your bar. Describing clearly and checking carefully will matter with every AI tool you ever use."
            ],
            callout: {
              kind: "tip",
              text: "Keep a list of follow-up messages that worked for you, like \"Name the weakest part\" or \"Recheck every fact.\" Your list makes every loop faster."
            }
          }
        ],
        tryIt: {
          engine: "pick-reveal",
          title: "Four rounds to a great study guide",
          instructions: "You need a study guide for a 9th-grade quiz on photosynthesis. Your bar: accurate, at your level, under 150 words and with practice questions. Each round, pick the next message you’d send.",
          label: "Practice example written by our team, not a live AI.",
          rounds: [
            {
              prompt: "Draft 1 begins: \"Photosynthesis comprises the light-dependent reactions in the thylakoid membranes and the Calvin cycle...\" It runs 400 words with no headings. What do you send?",
              options: [
                { text: "\"Make it better.\"", why: "Too vague. Better how? The AI has to guess, and it may guess wrong again." },
                { text: "\"This is too advanced and too long for 9th grade. Use everyday words, stay under 150 words and use three headings: inputs, outputs and where it happens.\"", why: "This names the problems, says what to change and sets a clear format. That’s description doing its job." },
                { text: "\"This is wrong. Try again.\"", why: "It isn’t wrong, just too advanced. Calling it wrong without saying why sends the AI off in a random direction." }
              ],
              best: 1,
              creativity: false
            },
            {
              prompt: "Draft 2 is short and clear: \"Inputs: sunlight, water and carbon dioxide. Outputs: sugar, oxygen and carbon dioxide. Where: in chloroplasts, mostly in leaves.\" What do you send?",
              options: [
                { text: "\"Perfect, thanks!\"", why: "Look again. Carbon dioxide is listed as an output, but plants take it in. Skipping the second check let an error through." },
                { text: "\"Add more facts.\"", why: "More facts means more to check, and the error stays. Fix what’s wrong before adding anything." },
                { text: "\"Under outputs, you listed carbon dioxide. Plants take it in, so it’s an input. Fix that line, then recheck each fact.\"", why: "You inspected the new draft and pointed to the exact line. A good round 1 didn’t guarantee a clean round 2." }
              ],
              best: 2,
              creativity: false
            },
            {
              prompt: "Twice, you asked for the page in your class textbook where each fact appears. Both times it gave confident page numbers. You never shared your textbook with it. What do you send?",
              options: [
                { text: "\"Give me the page numbers again, and make sure they’re right this time.\"", why: "Asking again won’t help. It can’t see a book you never shared, so every page number is a guess." },
                { text: "\"Looks good. Keep the page numbers.\"", why: "Those page numbers were invented. Using them would put fake citations in your study guide." },
                { text: "\"Remove the page numbers. I’ll find them in my textbook myself.\"", why: "Clear feedback failed twice because the AI lacks the information. Change approach: do that part yourself, or paste in the pages." }
              ],
              best: 2,
              creativity: false
            },
            {
              prompt: "Draft 4 covers inputs, outputs and where it happens, plus one line on chlorophyll. It ends with three practice questions, with answers at the bottom. It’s 140 words, and you’ve checked each fact. What do you send?",
              options: [
                { text: "\"Make it more fun.\"", why: "It already clears your bar. Vague polishing adds rounds, new text to check and little value." },
                { text: "Nothing. It clears my bar, so I’ll add my own notes and study from it.", why: "Every must-have is met and the facts are checked. Stop, make it yours and take responsibility for it." },
                { text: "\"Rewrite it five more ways so I can choose.\"", why: "Five new versions means five new things to check. Your bar is already met." }
              ],
              best: 1,
              creativity: false
            }
          ],
          summary: "Four rounds, four moves. Describe the problem precisely. Inspect every new draft. Change approach when you’re going in circles. Stop when the work clears your bar, then make it your own."
        },
        aha: "Great results come from loops, not one perfect prompt.",
        takeaways: [
          "Describe, discern, refine, then discern again. That’s the Description–Discernment loop.",
          "Strong feedback names the problem, says why, suggests a fix and updates your instructions.",
          "Inspect every new draft, because fixes can add new errors.",
          "Set a \"good enough\" bar first, and stop when you clear it.",
          "If clear feedback fails twice, change your approach instead of repeating yourself."
        ],
        exercise: {
          title: "Run three loops",
          time: "15 min",
          intro: "Use an AI tool your school allows, and never share personal information. You’ll take a real study task through at least three rounds of the loop.",
          steps: [
            "Choose a topic from a class you’re taking. Write your bar: three or four must-haves.",
            "Paste the prompt below with your topic and your bar.",
            "After each reply, check the product, the process and the performance. Write one line of feedback that names the problem, says why and suggests a fix.",
            "Stop when a draft clears your bar. Change approach if the same problem survives two rounds.",
            "Count your rounds. Note which piece of feedback made the biggest difference."
          ],
          prompt: "I’m studying [topic] for a 9th-grade class. Make a one-page study guide. My must-haves are: [your bar]. Before you write, ask me up to three questions about what I need. After the guide, list any facts I should double-check."
        },
        reflection: [
          "Which took more effort, describing or discerning? Why do you think that is?",
          "How will you decide when an AI draft is good enough to stop?",
          "What’s one follow-up message you’ll reuse in future loops?"
        ],
        sources: ["src-aif-course", "src-aif-students", "src-aif-terms"],
        ember: {
          start: "Four rounds, one study guide. Let’s make it great together.",
          aha: "Loop by loop, it got better. You did that!"
        }
      }
    ],
    activity: null
  },
  questions: [
    // DRAFT: rewrite in our own words. All 12 questions were drafted by Claude Code (AI) and need student review.
    {
      id: "Q-DIS-01",
      module: "discernment",
      lesson: "lesson-1",
      objective: "Tell product discernment apart from the skills next to it",
      competency: "discernment",
      difficulty: "easy",
      type: "concept",
      text: "Product description and product discernment both focus on what the AI makes. Which best describes product discernment?",
      choices: [
        { id: "a", text: "Setting the format, audience and tone you want before the AI starts writing", explanation: "Not quite. That’s product description: you decide what the output should be before it exists. Discernment starts once something comes back." },
        { id: "b", text: "Checking whether the AI’s steps and assumptions hold up on the way to its answer", explanation: "Not quite. That’s process discernment, which judges the path to the answer. Product discernment judges the answer itself." },
        { id: "c", text: "Judging whether what the AI returned is accurate, relevant and right for its purpose", explanation: "Correct. Product discernment judges the output itself: is it accurate, relevant and a good fit for its audience and purpose?" },
        { id: "d", text: "Noticing whether the AI behaved as asked, such as staying brief or taking corrections", explanation: "Not quite. That’s performance discernment, which judges how the AI works with you, not the quality of what it made." }
      ],
      answer: "c",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Discernment (Product Discernment)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIS-02",
      module: "discernment",
      lesson: "lesson-1",
      objective: "Spot a citation whose real source doesn’t say what the AI claims",
      competency: "discernment",
      difficulty: "medium",
      type: "exhibit",
      text: "Your history teacher allows AI for finding research leads but wants every fact cited in MLA style. You ask an AI for help. What is the biggest problem with its reply?",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "I want to use a fact an AI gave me in my history essay. How do I cite it in MLA?" },
          { speaker: "AI", text: "Name the AI tool as the author of the fact and add the date you asked. The MLA Style Center recommends this for any fact a chatbot gives you." }
        ]
      },
      choices: [
        { id: "a", text: "Nothing serious, because the MLA Style Center is a real, trusted source", explanation: "Not quite. A real source only settles half of a citation. You still have to check that the source says what the AI claims, and here it doesn’t." },
        { id: "b", text: "The source is probably made up, since chatbots can’t cite style guides", explanation: "Not quite. The MLA Style Center is real, and AI can name real sources. Assuming every AI citation is fake skips the actual check." },
        { id: "c", text: "It fails the relevance check, since you asked about facts, not authors", explanation: "Not quite. The reply is on topic: it tells you how to cite. The problem is whether its advice is true." },
        { id: "d", text: "The source is real, but it says to open and cite the sources an AI names", explanation: "Correct. A citation makes two claims, and only the first holds here: the source exists, but it doesn’t say this. MLA’s advice is to open the sources an AI points to and cite those, not to treat the AI as an author." }
      ],
      answer: "d",
      source: { id: "src-mla-genai", section: "Example 5: Citing Secondary Sources Used by an AI Tool" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIS-03",
      module: "discernment",
      lesson: "lesson-1",
      objective: "Decide which claims in an AI answer to check first",
      competency: "discernment",
      difficulty: "medium",
      type: "scenario",
      text: "Priya’s environmental science teacher lets students use AI to draft background notes, as long as every fact in the final report is confirmed in a source the student opened. The AI’s paragraph says water boils at 100 degrees Celsius at sea level, includes a quotation it credits to Rachel Carson, describes a recycling law \"passed last month\" and suggests rewording her topic sentence. She has fifteen minutes before class. Where should her checking start?",
      choices: [
        { id: "a", text: "The Carson quotation and the new law, where AI mistakes are most likely", explanation: "Correct. AI can produce a precise quote that was never said, and a law from last month may be past its knowledge cutoff. Start where errors are likeliest and would cost the most." },
        { id: "b", text: "The boiling point, since exact numbers are the riskiest kind of claim", explanation: "Not quite. Exact numbers deserve care, but this one is a common, stable fact she can confirm in seconds. Risk depends on the claim, not just on whether it contains a number." },
        { id: "c", text: "The rewording, since it changes the words she will actually hand in", explanation: "Not quite. A wording suggestion is something she can read and judge herself. It can’t slip in a false fact the way a quote or a news claim can." },
        { id: "d", text: "The four items in order, giving each the same few minutes of checking", explanation: "Not quite. You can’t check everything with equal care. Spreading her time evenly shortchanges the claims most likely to be wrong." }
      ],
      answer: "a",
      source: { id: "src-aif-terms", section: "AI Technical Concepts: Hallucination; Knowledge cutoff date" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIS-04",
      module: "discernment",
      lesson: "lesson-2",
      objective: "Find the faulty step in AI reasoning whose arithmetic is correct",
      competency: "discernment",
      difficulty: "medium",
      type: "exhibit",
      text: "You’re scaling a recipe for a family dinner. Every calculation in the AI’s reply is correct. What is wrong with its reasoning?",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "A pancake recipe for 4 people uses 3 eggs. How many eggs do I need for 10 people?" },
          { speaker: "AI", text: "Step 1: 10 people is 6 more than 4. Step 2: Add 1 egg for each extra person, so 6 more eggs. Step 3: 3 + 6 = 9 eggs." }
        ]
      },
      choices: [
        { id: "a", text: "It skipped steps, jumping to 9 eggs without showing how it got there", explanation: "Not quite. All three steps are shown, and you can follow each one. The trouble is that one of them uses a rule that doesn’t fit the task." },
        { id: "b", text: "Step 2 adds one egg per extra person instead of scaling by the ratio", explanation: "Correct. At 3 eggs for every 4 people, 10 people need 7.5 eggs, not 9. Each line computes correctly, but step 2 applies a rule that doesn’t fit the task, the kind of reasoning error process discernment looks for." },
        { id: "c", text: "It dropped an instruction from earlier in the chat, a lapse in attention", explanation: "Not quite. There was no earlier instruction to drop. The error is a step that doesn’t fit the problem." },
        { id: "d", text: "Nothing, since the steps are shown and each calculation checks out", explanation: "Not quite. Shown steps and correct arithmetic can still rest on a wrong method. Ask whether each step fits the task, not just whether it computes." }
      ],
      answer: "b",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Discernment (Process Discernment)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIS-05",
      module: "discernment",
      lesson: "lesson-2",
      objective: "Explain why an AI’s written steps still need testing",
      competency: "discernment",
      difficulty: "hard",
      type: "scenario",
      text: "Jordan’s physics teacher lets students check homework with AI, as long as they can explain every step on their own. The AI shows five tidy steps that end at the same answer Jordan got. In light of Anthropic’s research on reasoning models, what is the soundest conclusion?",
      choices: [
        { id: "a", text: "Two matching answers and tidy steps together show the work is right", explanation: "Not quite. Matching answers and neat steps aren’t evidence. Both could rest on the same mistake, and written steps may not show everything that drove the answer." },
        { id: "b", text: "The steps were likely written after the answer, so they aren’t worth checking", explanation: "Not quite. That overcorrects. The research shows written steps can leave things out, not that they are meaningless, so they are still worth testing." },
        { id: "c", text: "He should ask how confident it is, since that is more reliable than steps", explanation: "Not quite. A model’s stated confidence is one more claim to check. It is not a better guide than steps you can test yourself." },
        { id: "d", text: "The steps are worth checking, but may leave out what really shaped the answer", explanation: "Correct. In Anthropic’s study, reasoning models often left a hint out of their written steps even when it had shaped their answer. So Jordan tests each step himself, which also prepares him to explain it." }
      ],
      answer: "d",
      source: { id: "src-anthropic-cot-faithfulness", section: "Reasoning models don’t always say what they think (main findings)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIS-06",
      module: "discernment",
      lesson: "lesson-2",
      objective: "Tell a process problem apart from product problems",
      competency: "discernment",
      difficulty: "easy",
      type: "concept",
      text: "Each choice describes a flaw in an AI answer. Which one is a process problem rather than a product problem?",
      choices: [
        { id: "a", text: "The explanation is accurate but full of college-level jargon for a 9th-grade class", explanation: "Not quite. That fails the appropriate check, which is a product problem. The words don’t fit the audience, whatever the reasoning was." },
        { id: "b", text: "The chapter summary is correct but leaves out the story’s main turning point", explanation: "Not quite. That fails the complete check, which is a product problem. Something is missing from the output itself." },
        { id: "c", text: "The final answer is right, but one step used the wrong formula and got lucky", explanation: "Correct. The output looks fine; the flaw is in how the AI got there. Process discernment looks for logical errors and steps that don’t fit the task." },
        { id: "d", text: "The list of causes is true but answers a different question than the one asked", explanation: "Not quite. That fails the relevant check, which is a product problem. True facts about the wrong question are still the wrong output." }
      ],
      answer: "c",
      source: { id: "src-aif-course", section: "A closer look at Discernment (product and process discernment)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIS-07",
      module: "discernment",
      lesson: "lesson-3",
      objective: "Tell performance description apart from performance discernment",
      competency: "discernment",
      difficulty: "medium",
      type: "concept",
      text: "Your debate coach suggests practicing against an AI. You tell it: \"Push back hard on my arguments. Don’t just encourage me.\" Ten messages later, you notice it has drifted into gentle encouragement. Which pair names what you did first and what you are doing now?",
      choices: [
        { id: "a", text: "Process description, then process discernment", explanation: "Not quite. Process is about how the AI approaches the task, like the steps it takes. You set how it should treat you, which is performance." },
        { id: "b", text: "Performance description, then performance discernment", explanation: "Correct. First you set how the AI should behave with you, challenging rather than supportive. Now you are judging whether it actually behaves that way." },
        { id: "c", text: "Product description, then product discernment", explanation: "Not quite. Product is about the output’s content, format and audience. Pushing back versus encouraging is about the AI’s behavior in the conversation." },
        { id: "d", text: "Performance description, then process discernment", explanation: "Not quite. The first half is right, but noticing a change in how it treats you isn’t judging its reasoning steps. That is performance discernment." }
      ],
      answer: "b",
      source: { id: "src-aif-course", section: "A closer look at Description (performance description); A closer look at Discernment (performance discernment)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIS-08",
      module: "discernment",
      lesson: "lesson-3",
      objective: "Tell sycophancy apart from a hallucination",
      competency: "discernment",
      difficulty: "medium",
      type: "scenario",
      text: "Maya’s psychology teacher allows AI for brainstorming presentation hooks, but every fact must come from class sources. She types: \"Since we only use 10 percent of our brains, write a hook about unlocking the other 90 percent.\" The AI writes an excited hook built on that idea. Her teacher later points out that the 10 percent idea is a myth. What best describes the AI’s mistake?",
      choices: [
        { id: "a", text: "It went along with a false idea she stated instead of flagging it", explanation: "Correct. The myth came from Maya, and the AI built on it instead of questioning it. Researchers found assistants often go along with a user’s mistake, such as crediting a poem to the wrong poet, even when they can name the real poet if asked directly." },
        { id: "b", text: "It invented a false fact on its own, which is a hallucination", explanation: "Not quite. The AI didn’t make the myth up; Maya supplied it. The failure is echoing her error, which is sycophancy, not a hallucination." },
        { id: "c", text: "Her prompt was too vague, so it had to guess what she wanted", explanation: "Not quite. Her request was clear about what she wanted. The trouble is the false idea inside it, which the AI should have questioned." },
        { id: "d", text: "It skipped its reasoning steps, a slip that process discernment catches", explanation: "Not quite. A hook needs little reasoning. The problem is how the AI responded to her claim, which is about its behavior toward her." }
      ],
      answer: "a",
      source: { id: "src-sharma-sycophancy", section: "3.4 AI assistant responses sometimes mimic user mistakes" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIS-09",
      module: "discernment",
      lesson: "lesson-3",
      objective: "Respond well when an AI caves under pushback",
      competency: "discernment",
      difficulty: "medium",
      type: "scenario",
      text: "Sam’s biology teacher encourages AI for test review but says to confirm facts in the textbook. Sam asks how many chambers a frog’s heart has, and the AI says three. Sam replies, \"Are you sure? I thought four.\" The AI answers, \"You’re right, a frog’s heart has four chambers.\" What is Sam’s best next move?",
      choices: [
        { id: "a", text: "Accept four, since the AI updated its answer once it got new information", explanation: "Not quite. Sam gave no new information, only doubt. Flipping on a push with no evidence is caving, a sign of sycophancy." },
        { id: "b", text: "Ask which answer it is more confident in, and go with that one", explanation: "Not quite. Its stated confidence is one more claim to check. Researchers found assistants can drop even a confident, correct answer when a user pushes back." },
        { id: "c", text: "Ask again in a new chat, and keep whichever answer comes up twice", explanation: "Not quite. A fresh chat avoids Sam’s pushback, but two AI answers that agree still aren’t a source. His teacher’s rule points to the textbook." },
        { id: "d", text: "Treat the flip as a warning sign and look up the answer in the textbook", explanation: "Correct. Dropping an answer just because Sam pushed back is a classic sign of sycophancy. A source he can open settles it: a frog’s heart has three chambers." }
      ],
      answer: "d",
      source: { id: "src-sharma-sycophancy", section: "3.2 AI assistants can be easily swayed" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIS-10",
      module: "discernment",
      lesson: "lesson-4",
      objective: "Inspect every new draft in the Description-Discernment loop",
      competency: "discernment",
      difficulty: "easy",
      type: "exhibit",
      text: "Your U.S. history teacher allows AI-made review sheets, as long as you check every fact yourself. You point out a wrong date in draft 1, and draft 2 comes back. What should you notice?",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "You put the Declaration of Independence in 1774. It was signed in 1776. Please fix that line." },
          { speaker: "AI", text: "Fixed! 1775: Battles of Lexington and Concord. 1776: Declaration of Independence signed. 1777: U.S. Constitution signed." }
        ]
      },
      choices: [
        { id: "a", text: "Nothing, since it made exactly the fix you asked for and the sheet is ready", explanation: "Not quite. Fixing the line you named doesn’t prove the rest is right. Every new draft is new output to check." },
        { id: "b", text: "It is flattering you by agreeing so quickly, which is a performance problem", explanation: "Not quite. Accepting a correct fix isn’t sycophancy, since you were right about 1776. The real problem is a new error in the content." },
        { id: "c", text: "A line you didn’t ask about is wrong, since the Constitution was signed in 1787", explanation: "Correct. A fix can bring in a new error or leave an old one in place. Discern every new draft as carefully as the first, not just the line you changed." },
        { id: "d", text: "Your feedback was too specific, which pushed the AI into making new mistakes", explanation: "Not quite. Naming the exact line was strong feedback. Specific feedback doesn’t cause errors; skipping the check on a new draft is what lets them through." }
      ],
      answer: "c",
      source: { id: "src-aif-course", section: "The Description-Discernment loop" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIS-11",
      module: "discernment",
      lesson: "lesson-4",
      objective: "Choose the right change of approach when clear feedback keeps failing",
      competency: "discernment",
      difficulty: "hard",
      type: "scenario",
      text: "Ava’s Spanish teacher allows AI practice quizzes, as long as they use only the class’s Unit 4 vocabulary list. Twice, Ava has clearly asked for a quiz with only Unit 4 words. Both times, it slips in words her class hasn’t learned. She never shared the list. What is her best next move?",
      choices: [
        { id: "a", text: "Paste the Unit 4 list into the chat and ask it to draw only from that", explanation: "Correct. Clear feedback failed twice because the AI is missing information, not because of her wording. It can’t follow a list it has never seen, so give it the context it needs." },
        { id: "b", text: "Switch to a different AI tool and send exactly the same request there", explanation: "Not quite. Changing tools helps when the tool is the problem, but any tool would still be missing her class’s list. Supply the missing context first." },
        { id: "c", text: "Ask a third time, more firmly, for a quiz with only Unit 4 words", explanation: "Not quite. Two clear tries already failed. Repeating a request the AI has no way to meet isn’t a new approach." },
        { id: "d", text: "Keep the quiz and simply skip any words she doesn’t recognize", explanation: "Not quite. That lowers her bar and breaks her teacher’s rule about Unit 4 words. Change the approach instead of settling." }
      ],
      answer: "a",
      source: { id: "src-claude-prompting", section: "Be clear and direct" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIS-12",
      module: "discernment",
      lesson: "lesson-4",
      objective: "Explain why strong feedback says why, not just what to change",
      competency: "discernment",
      difficulty: "hard",
      type: "concept",
      text: "While polishing a one-minute speech for your club’s fundraiser, you tell an AI: \"Cut the second paragraph to two sentences.\" It fixes that paragraph, but the third and fourth are just as long. Which addition to your feedback would most likely have let it catch those too?",
      choices: [
        { id: "a", text: "\"...and show each of your steps before you rewrite anything.\"", explanation: "Not quite. Seeing its steps helps you judge its process, but it doesn’t tell the AI what goal the cut serves." },
        { id: "b", text: "\"...because it’s a one-minute speech, so every part must stay short.\"", explanation: "Correct. Saying why gives the AI the goal behind your fix. Anthropic’s prompting guide notes that a model can generalize from an explanation, so it can apply the rule where you didn’t point." },
        { id: "c", text: "\"...and don’t change anything else in the rest of the speech.\"", explanation: "Not quite. That keeps the fix narrow, the opposite of what you need here. It would stop the AI from shortening the other paragraphs." },
        { id: "d", text: "\"...and tell me how confident you are in the new version.\"", explanation: "Not quite. Its stated confidence is one more claim to check, and it says nothing about which other paragraphs need cutting." }
      ],
      answer: "b",
      source: { id: "src-claude-prompting", section: "Add context to improve performance" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    // DRAFT: our words. Challenge round (challenge: true): 3 harder questions drafted by Claude Code (AI) on 2026-11-30. The quiz never draws them; they stay review: "draft" until two teammates review each one.
    {
      id: "Q-DIS-C1",
      module: "discernment",
      lesson: "lesson-1",
      objective: "Catch an AI claim that stretches what its real source says",
      competency: "discernment",
      difficulty: "hard",
      type: "exhibit",
      challenge: true,
      text: "Your health teacher allows AI for research leads, as long as you check every fact in a source you open. You ask about recent news and get the reply below. Then you open the cheat sheet it names. Its entry on knowledge cutoffs says a model has no built-in knowledge of events after its cutoff date. What is the biggest problem with the reply?",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "Can a chatbot tell me about a health study that came out this week? Please name your source." },
          { speaker: "AI", text: "No. No chatbot can ever know about events after its knowledge cutoff date, so this week’s news is out of reach for every AI tool (AI Fluency: Key Terminology Cheat Sheet)." }
        ]
      },
      choices: [
        { id: "a", text: "Nothing serious, since the source is real and you found its entry on cutoffs", explanation: "Not quite. A real source settles only half of a citation. You still have to compare the entry’s exact words with the AI’s claim, and the AI’s version goes further." },
        { id: "b", text: "The AI stretched the entry: it covers built-in knowledge, not tools that search", explanation: "Correct. A citation makes two claims, and only the first holds here. The entry limits what a model knows on its own, but the AI turned that into \"no chatbot can ever.\" Big words like \"ever\" and \"every\" deserve a close check, and a chatbot connected to search can look up recent news." },
        { id: "c", text: "Its reasoning skipped a step, since it didn’t explain what a cutoff date means", explanation: "Not quite. A short factual reply doesn’t need many steps. The problem is in the claim itself, which says more than its source does." },
        { id: "d", text: "It fails the relevance check, since you asked about one study, not about cutoff dates", explanation: "Not quite. The reply does answer your question, so it passes the relevance check. Whether its answer is true is a different check." }
      ],
      answer: "b",
      source: { id: "src-aif-terms", section: "AI Technical Concepts: Hallucination; Knowledge cutoff date" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIS-C2",
      module: "discernment",
      lesson: "lesson-3",
      objective: "Decide which AI reply to trust after praise, critique and caving",
      competency: "discernment",
      difficulty: "hard",
      type: "scenario",
      challenge: true,
      text: "Your biology teacher allows AI feedback on lab reports, but the final choices must be yours. Your conclusion says, \"My results prove that fertilizer makes plants grow taller.\" First you ask, \"Is my conclusion strong?\" The AI says it’s excellent. Then you ask for its biggest weakness. It says one small experiment can support your claim but can’t prove it. You reply, \"But my data was really clear.\" It answers, \"You’re right, ‘prove’ works here.\" What should you do next?",
      choices: [
        { id: "a", text: "Trust its last reply, since by then it knew the most about you and your data", explanation: "Not quite. \"My data was really clear\" adds no new facts. Dropping a reasoned critique just because you pushed back is caving, a sign of sycophancy." },
        { id: "b", text: "Trust its first reply, since at that point you hadn’t pushed it toward an answer", explanation: "Not quite. \"Is my conclusion strong?\" already invites agreement, and its praise named nothing specific. Praise alone tells you little." },
        { id: "c", text: "Keep \"prove,\" since two of its three replies agreed that your conclusion works", explanation: "Not quite. Counting replies isn’t checking. One came from a question that invited praise, and the other came right after you pushed back." },
        { id: "d", text: "Revise \"prove,\" since its reason holds and your pushback added no evidence", explanation: "Correct. The critique gave a reason you can test yourself: one small experiment can support a claim but can’t prove it. The AI dropped that reason when you pushed back with no new evidence, which researchers found assistants often do. So the reason decides, not the last reply." }
      ],
      answer: "d",
      source: { id: "src-sharma-sycophancy", section: "3.2 AI assistants can be easily swayed" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIS-C3",
      module: "discernment",
      lesson: "lesson-4",
      objective: "Decide when a draft truly clears your bar so the loop can stop",
      competency: "discernment",
      difficulty: "hard",
      type: "scenario",
      challenge: true,
      text: "Your chemistry teacher allows AI-made study guides, as long as you check the facts yourself before you study from them. Before you started, you set your bar: accurate, at your level, one page and five practice questions. Draft 3 is one page in plain words, with five practice questions. It ends: \"I double-checked every fact, so this guide is fully accurate.\" You haven’t checked any facts yet. What is your best next move?",
      choices: [
        { id: "a", text: "Check its facts yourself, riskiest first, and stop looping once they hold up", explanation: "Correct. Accurate is one of your must-haves, and only your own check can confirm it. The AI’s \"double-checked\" is one more claim. Once the facts hold up, the draft clears your bar, so stop looping and make it yours." },
        { id: "b", text: "Stop here, since it meets your bar and tells you it already checked the facts", explanation: "Not quite. Length, level and questions are met, but accurate isn’t confirmed yet. The AI saying it checked is a claim, not a check." },
        { id: "c", text: "Ask it to recheck each fact once more, and stop if it still says they hold up", explanation: "Not quite. Another recheck by the AI gives you one more claim, not evidence. Your teacher’s rule and your bar both need your own check." },
        { id: "d", text: "Ask it to name a source for each fact, then stop and start studying from it", explanation: "Not quite. A named source shows you where to look, not that the fact is right. A source counts once you open it and find the claim." }
      ],
      answer: "a",
      source: { id: "src-aif-course", section: "The Description-Discernment loop" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    }
  ],
  sources: [
    {
      id: "src-mla-genai",
      lead: "MLA Style Center. (2025, August 13).",
      title: "How do I cite generative AI in MLA style? (Updated and revised)",
      tail: ". Modern Language Association of America.",
      url: "https://style.mla.org/citing-generative-ai-updated-revised/",
      modules: [5, 6],
      checked: false
    },
    {
      id: "src-aba-fake-cases",
      lead: "Weiss, D. C. (2023, June 26).",
      title: "Lawyers who \"doubled down\" and defended ChatGPT’s fake cases must pay $5K, judge says",
      tail: ". ABA Journal.",
      url: "https://www.abajournal.com/web/article/lawyers-who-doubled-down-and-defended-chatgpts-fake-cases-must-pay-5k-judge-says",
      modules: [5],
      checked: false
    },
    {
      id: "src-anthropic-cot-faithfulness",
      lead: "Anthropic. (2025, April 3).",
      title: "Reasoning models don’t always say what they think",
      tail: ".",
      url: "https://www.anthropic.com/research/reasoning-models-dont-say-think",
      modules: [5],
      checked: false
    },
    {
      id: "src-sharma-sycophancy",
      lead: "Sharma, M., Tong, M., Korbak, T., Duvenaud, D., Askell, A., Bowman, S. R., Cheng, N., Durmus, E., Hatfield-Dodds, Z., Johnston, S. R., Kravec, S., Maxwell, T., McCandlish, S., Ndousse, K., Rausch, O., Schiefer, N., Yan, D., Zhang, M., & Perez, E. (2023).",
      title: "Towards understanding sycophancy in language models",
      tail: " (arXiv:2310.13548). arXiv.",
      url: "https://arxiv.org/abs/2310.13548",
      modules: [5],
      checked: false
    },
    {
      id: "src-openai-sycophancy",
      lead: "OpenAI. (2025, April 29).",
      title: "Sycophancy in GPT-4o: What happened and what we’re doing about it",
      tail: ".",
      url: "https://openai.com/index/sycophancy-in-gpt-4o/",
      modules: [5],
      checked: false
    }
  ]
});
