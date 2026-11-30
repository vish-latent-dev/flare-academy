// DRAFT: rewrite in our own words
// m4-description.js: Module 4, Description: Prompts and Context. Three lessons
// (the parts of a request, six prompting techniques, context engineering), the
// module's 8 quiz questions and the sources it adds. Loads after curriculum.js
// and sources.js; registerModule() adds everything to MODULES, QUESTIONS and SOURCES.
registerModule({
  module: {
    id: "description",
    number: 4,
    track: "B",
    competency: "description",
    title: "Description: Prompts and Context",
    tagline: "AI only knows what you tell it. Learn to tell it well.",
    objective: "By the end of this module, you can write clear prompts and give AI the right context.",
    badge: { id: "prompt-navigator", name: "Prompt Navigator" },
    lessons: [
      {
        id: "lesson-1",
        title: "AI can't read your mind",
        topic: "Product, process and performance description",
        minutes: 9,
        competency: "description",
        objectives: [
          "Explain why a vague request forces AI to guess.",
          "Build a request with a task, audience, context, constraints and format.",
          "Tell product, process and performance description apart.",
          "Use the colleague test to spot what your prompt is missing."
        ],
        belief: "Good prompts use secret magic words.",
        bet: {
          question: "\"Help me with history.\" How many things does the AI have to guess?",
          choices: ["None, it's clear", "One or two", "Five or more"],
          result: "At least five: the topic, your level, your situation, the limits and the shape of the answer."
        },
        sections: [
          {
            heading: "AI only has what you give it",
            body: [
              "Description is the second skill in the AI Fluency Framework. It means communicating clearly with AI. That covers what you want, how it should work and how it should act with you. It's less about clever wording and more about missing information.",
              "Picture a brilliant helper who just walked into your class. They know a lot about the world, but nothing about your teacher, your assignment or your level. That's AI in a new chat. Anything you don't say, it has to guess, and guesses often miss.",
              "Try the colleague test from Anthropic's prompting guide. Imagine handing your prompt to a classmate who missed the last week of school. If they'd need to ask questions first, the AI is guessing those answers."
            ],
            visual: {
              type: "columns",
              caption: "Anything in the left column that you don't type, the AI has to guess.",
              alt: "Two columns. What you know: your assignment and rubric, your teacher's expectations, what you already understand, and when it's due. What the AI knows: only the words in this chat, plus anything you share, plus general patterns from training.",
              columns: [
                { label: "What you know", points: ["Your assignment and rubric", "Your teacher's expectations", "What you already understand", "When it's due"] },
                { label: "What the AI knows", points: ["Only the words in this chat", "Plus anything you share", "Plus general patterns from training"] }
              ]
            },
            check: {
              question: "Which prompt gives the AI the most to work with?",
              choices: [
                { text: "\"Check my 9th-grade essay's thesis and suggest one clearer version.\"", why: "Right. It names the task, the level and what you want back." },
                { text: "\"Make it better.\"", why: "Not quite. Better how? The AI has to guess everything." },
                { text: "\"Fix my essay, please, thank you so much.\"", why: "Not quite. Being polite is nice, but it adds no information." }
              ],
              answer: 0
            }
          },
          {
            heading: "The anatomy of a request",
            body: [
              "Most strong requests answer five questions. Task: what should the AI do? Audience: who is it for, and at what level? Context: what background does it need? Constraints: what limits should it follow? Format: what should the answer look like?",
              "You don't need all five every time. A quick question might need only a task. But when an answer misses, one of these five is usually the gap. Run through them like a checklist before you press send."
            ],
            visual: {
              type: "grid",
              caption: "The five parts of a strong request.",
              layout: "anatomy",
              example: {
                before: "Help me with history.",
                request: "Quiz me on the causes of World War I. I'm in 10th grade, and my test is Friday. I keep mixing up the alliances. Ask one question at a time and wait for my answer.",
                phrases: [
                  { label: "Task", text: "Quiz me on the causes of World War I." },
                  { label: "Audience", text: "I'm in 10th grade" },
                  { label: "Context", text: "my test is Friday. I keep mixing up the alliances." },
                  { label: "Constraints", text: "wait for my answer" },
                  { label: "Format", text: "Ask one question at a time" }
                ]
              },
              alt: "Five tiles. Task: explain, quiz me, compare or give feedback. Audience: who it's for and their level. Context: background, purpose and what you've tried. Constraints: length, reading level and what to avoid. Format: list, table, steps or one question at a time.",
              tiles: [
                { label: "Task", note: "Explain, quiz me, compare, give feedback", tone: "description" },
                { label: "Audience", note: "Who it's for and their level", tone: "description" },
                { label: "Context", note: "Background, purpose, what you've tried", tone: "description" },
                { label: "Constraints", note: "Length, reading level, what to avoid", tone: "description" },
                { label: "Format", note: "List, table, steps, one question at a time", tone: "description" }
              ]
            },
            callout: {
              kind: "example",
              text: "Before: \"Help me with history.\" After: \"Quiz me on the causes of World War I. I'm in 10th grade, and my test is Friday. I keep mixing up the alliances. Ask one question at a time and wait for my answer.\""
            },
            check: {
              question: "A prompt says: \"Explain photosynthesis in a table for my 7th-grade brother.\" What's missing?",
              choices: [
                { text: "The task", why: "Not quite. \"Explain photosynthesis\" is the task." },
                { text: "Context and constraints, like why he needs it and how long it should be", why: "Right. It doesn't say what he already knows, why he needs it or how long it should be." },
                { text: "The audience", why: "Not quite. \"My 7th-grade brother\" is the audience." }
              ],
              answer: 1
            }
          },
          {
            heading: "Product, process and performance",
            body: [
              "The AI Fluency Framework sorts Description into three kinds. Product description is what you want: the output, its format, its audience and its style. Most of the five parts live here.",
              "Process description is how the AI should go about the task. \"Ask me questions first\" and \"go step by step\" are process. Performance description is how the AI should act with you. Should it be brief or detailed? Encouraging or tough?",
              "Many weak prompts describe only the product. Adding process and performance often fixes answers that were technically correct but not helpful."
            ],
            visual: {
              type: "columns",
              caption: "Three kinds of Description, with example phrases.",
              alt: "Three columns. Product: a one-page study guide, for a 9th grader, as a bulleted list. Process: ask me questions first, work step by step, use only my notes. Performance: be brief, push back on weak arguments, be encouraging but honest.",
              columns: [
                { label: "Product", points: ["\"A one-page study guide\"", "\"For a 9th grader\"", "\"As a bulleted list\""] },
                { label: "Process", points: ["\"Ask me questions first\"", "\"Work step by step\"", "\"Use only my notes\""] },
                { label: "Performance", points: ["\"Be brief\"", "\"Push back on weak arguments\"", "\"Be encouraging but honest\""] }
              ]
            },
            check: {
              question: "\"Be tough on me and point out the weak spots in my argument.\" Which kind of Description is this?",
              choices: [
                { text: "Product", why: "Not quite. Product is the result you want, like the format or length." },
                { text: "Process", why: "Not quite. Process is the steps the AI should follow." },
                { text: "Performance", why: "Right. Performance is how the AI behaves with you, like challenging or supportive." }
              ],
              answer: 2
            }
          }
        ],
        tryIt: {
          engine: "build",
          title: "Peel off the guesses",
          instructions: "Each sticky note is something the AI would have to guess. Pick one block for each part to peel its note off.",
          start: "Help me with history.",
          slots: [
            {
              id: "task",
              label: "Task",
              guess: "Which part of history, and what should I do with it?",
              options: [
                "Quiz me on the causes of World War I.",
                "Explain the causes of World War I.",
                "Help me review the causes of World War I."
              ]
            },
            {
              id: "audience",
              label: "Audience",
              guess: "Who is this for, and how hard should it be?",
              options: [
                "I'm in 10th grade, so keep it at that level.",
                "Explain it like I'm new to the topic.",
                "I'm in 9th grade and still learning English, so use simple words."
              ]
            },
            {
              id: "context",
              label: "Context",
              guess: "What do you already know, and why do you need this?",
              options: [
                "I have a test on Friday, and I keep mixing up the alliances.",
                "We just started this unit, and I missed Monday's class.",
                "I know the main events, but not why they happened."
              ]
            },
            {
              id: "constraints",
              label: "Constraints",
              guess: "How long should it be, and what should it avoid?",
              options: [
                "Keep it under 150 words.",
                "Keep each explanation to three sentences or fewer.",
                "Don't give me answers to my homework questions."
              ]
            },
            {
              id: "format",
              label: "Format",
              guess: "What should the answer look like?",
              options: [
                "Use a short bulleted list.",
                "Ask me one question at a time and wait for my answer.",
                "Make a table with each cause and one example."
              ]
            }
          ],
          summary: "Your prompt grew from four words into a full request. Each part answered a question the AI would otherwise guess. No magic words needed, just the details a helpful person would ask for."
        },
        aha: "Weak prompts aren't missing magic words. They're missing information.",
        takeaways: [
          "AI can't read your mind. It only has what you tell it, plus general patterns.",
          "Strong requests cover the task, audience, context, constraints and format.",
          "Product is what you want, process is how, and performance is how it acts with you.",
          "Use the colleague test: would a classmate with no context understand your prompt?"
        ],
        exercise: {
          title: "Prompt makeover",
          time: "10 min",
          intro: "Use an AI tool your school allows, and never share personal information. No AI tool? Swap prompts with a partner, and have them list everything they'd have to guess.",
          steps: [
            "Find a short prompt you've used, or use \"Help me study for science.\"",
            "Paste the prompt below, with your weak prompt in the brackets.",
            "Answer the AI's questions, then rewrite your prompt using the five parts.",
            "Add one process line and one performance line.",
            "Compare the answers to your old and new prompts. Which part made the biggest difference?"
          ],
          prompt: "Here is a prompt I wrote: \"[your prompt]\". Don't answer it yet. First, list everything you'd have to guess to answer it well, as short questions for me. Then wait for my answers."
        },
        reflection: [
          "Which of the five parts do you leave out most often?",
          "Think of an AI answer that disappointed you. What was missing from your request?"
        ],
        sources: ["src-aif-course", "src-aif-terms", "src-claude-prompting"],
        ember: {
          start: "This prompt is covered in guesses. Let's peel them off!",
          aha: "No magic words. Just the details it needed."
        }
      },
      {
        id: "lesson-2",
        title: "Six techniques that work",
        topic: "Prompting techniques",
        minutes: 13,
        competency: "description",
        objectives: [
          "Use context, examples, constraints and format to shape an answer.",
          "Break a big task into steps and ask AI to reason before it answers.",
          "Explain what a role changes, and what it doesn't.",
          "Ask AI to question you when you're not sure what you need."
        ],
        belief: "Calling it an expert makes it an expert.",
        bet: {
          question: "Which prompt gets flashcards in the exact format you want?",
          choices: [
            "\"You are a world-class biology teacher. Make flashcards.\"",
            "\"Make flashcards that match this example card: ...\"",
            "Both work the same"
          ],
          result: "The example won. The expert title changed the tone, not the format, and not what the AI knows."
        },
        sections: [
          {
            heading: "Technique 1: Give context and a reason",
            body: [
              "Context is the background the AI can't see: what you're working on, why, and what you've tried. It's the biggest upgrade for most prompts, because it replaces guesses with facts.",
              "Give reasons, not just rules. \"Keep it short\" is a rule. \"Keep it short, since I'll read it aloud in 2 minutes\" adds the reason. Anthropic's prompting guide says explaining why helps. The AI can apply your reason to choices you never mentioned."
            ],
            visual: {
              type: "columns",
              caption: "A reason lets the AI handle cases your rule didn't cover.",
              pairing: "change",
              alt: "Two columns. Rule only: no abbreviations, keep it short, make it simple. Rule plus reason: no abbreviations since a screen reader will read it aloud, keep it short since I have 2 minutes to present, make it simple since my audience is 6th graders.",
              columns: [
                { label: "Rule only", points: ["\"No abbreviations.\"", "\"Keep it short.\"", "\"Make it simple.\""] },
                { label: "Rule plus reason", points: ["\"No abbreviations, since a screen reader will read it aloud.\"", "\"Keep it short, since I have 2 minutes to present.\"", "\"Make it simple, since my audience is 6th graders.\""] }
              ]
            },
            check: {
              question: "Which prompt gives the AI the most useful context?",
              choices: [
                { text: "\"Write a speech about recycling.\"", why: "Not quite. Who is it for? How long? Why? The AI has to guess all three." },
                { text: "\"Write the best recycling speech ever written.\"", why: "Not quite. Hype isn't information." },
                { text: "\"Write a 2-minute speech for our 9th-grade assembly. We just got compost bins, and few students use them.\"", why: "Right. It gives the audience, the length and the real problem to solve." }
              ],
              answer: 2
            }
          },
          {
            heading: "Techniques 2 and 3: Show an example, then set limits",
            body: [
              "A good example is among the surest ways to shape an answer's format, tone and structure. One sample card can teach a format better than a paragraph of description. If you give several, make them different from each other, or the AI may copy details you didn't mean. Label them clearly so they don't blend into your instructions.",
              "Constraints and format build the fence. Name the length, reading level, structure and anything to avoid. Say what to do, not only what not to do. \"Write in short paragraphs\" works better than \"no bullet points.\" The look of your prompt rubs off too. A prompt full of bullet points tends to get bullet points back."
            ],
            visual: {
              type: "grid",
              caption: "Four ways to fence in an answer.",
              center: "The answer",
              alt: "Four tiles. Example: show one finished sample of what you want. Length: under 150 words or 5 cards. Level: words a 9th grader knows. Shape: table, list, steps or paragraphs.",
              tiles: [
                { label: "Example", note: "Show one finished sample of what you want" },
                { label: "Length", note: "\"Under 150 words\" or \"5 cards\"" },
                { label: "Level", note: "\"Words a 9th grader knows\"" },
                { label: "Shape", note: "Table, list, steps or paragraphs" }
              ]
            },
            callout: {
              kind: "example",
              text: "\"Make 5 flashcards on cell parts. Match this example. Front: Mitochondria. Back: Turns food into energy the cell can use. Keep every back under 10 words.\""
            },
            check: {
              question: "You want AI to write practice questions in your teacher's style. What helps most?",
              choices: [
                { text: "Paste two or three of your teacher's old questions as examples", why: "Right. Examples show the style directly. Make sure your teacher is fine with you sharing them." },
                { text: "Tell it to act as a famous quiz writer", why: "Not quite. A title doesn't show it your teacher's style." },
                { text: "Ask it for \"good questions\"", why: "Not quite. Good by whose standard? Examples answer that." }
              ],
              answer: 0
            }
          },
          {
            heading: "Techniques 4 and 5: Use steps, and let it think",
            body: [
              "Big tasks go better in steps. Number the steps when the order matters. Or split the work across several messages: draft it, review it against a checklist, then fix it. Each step gives you a chance to check before mistakes pile up.",
              "Asking AI to think first means asking it to work through its reasoning before its final answer. This tends to give more careful answers on problems with several steps. It also shows you the steps, so you can spot where it went wrong.",
              "Many newer tools can reason on their own before they answer. Phrases like \"think step by step\" are nudges, not magic switches. Asking to see the reasoning still helps, because then you can check it."
            ],
            visual: {
              type: "flow",
              caption: "Splitting a big task lets you check each step before the next.",
              alt: "A flow diagram with four steps. Plan: ask it to outline the steps first. Draft: one step or section at a time. Review: check it against your checklist. Refine: fix what the review found.",
              steps: [
                { label: "Plan", note: "Ask it to outline the steps first" },
                { label: "Draft", note: "One step or section at a time" },
                { label: "Review", note: "Check it against your checklist" },
                { label: "Refine", note: "Fix what the review found" }
              ]
            },
            check: {
              question: "An AI gives a wrong answer to a multi-step math problem. Which follow-up helps you most?",
              choices: [
                { text: "\"Just give me the right number.\"", why: "Not quite. You'd get another number with no way to check it." },
                { text: "\"Work through it step by step and show each step.\"", why: "Right. You can see where the reasoning slipped, and the AI gets room to catch it too." },
                { text: "\"You are a math genius. Try again.\"", why: "Not quite. A title doesn't add skill, and you still can't see its steps." }
              ],
              answer: 1
            }
          },
          {
            heading: "Technique 6: Role and tone, plus questions back",
            body: [
              "A role tells the AI what part to play. Examples: \"act as a debate coach\" or \"explain it like a patient tutor.\" Roles are useful for setting focus and tone. But a role isn't expertise. Calling it a world-class historian doesn't give it any new facts.",
              "Researchers tested personas on more than 2,000 factual questions across several AI models. Adding a persona generally didn't make the answers more accurate. So use roles to shape how the AI talks to you, and still check the facts.",
              "Finally, let the AI ask you questions. When you're unsure what you need, say \"interview me first.\" Or say \"ask me up to five questions before you start.\" You can also ask it to improve your prompt. Its questions often reveal the context you forgot."
            ],
            visual: {
              type: "columns",
              caption: "A role sets the voice, not the knowledge.",
              alt: "Two columns. A role can change: tone, such as friendly, formal or tough; focus, meaning what it pays attention to; and style, meaning how it explains. A role can't change: what the AI actually knows, whether its facts are right, and your job to check the answer.",
              columns: [
                { label: "A role can change", points: ["Tone: friendly, formal or tough", "Focus: what it pays attention to", "Style: how it explains"] },
                { label: "A role can't change", points: ["What the AI actually knows", "Whether its facts are right", "Your job to check the answer"] }
              ]
            },
            callout: {
              kind: "tip",
              text: "Stuck on how to start? Try: \"I want help with [goal]. Ask me questions one at a time until you understand what I need. Then suggest a plan.\""
            },
            check: {
              question: "Why might \"You are a Nobel Prize-winning scientist\" fail to make an answer more accurate?",
              choices: [
                { text: "The AI gets nervous under pressure", why: "Not quite. AI doesn't feel pressure. A role is just more text in the prompt." },
                { text: "Roles always make answers worse", why: "Not quite. Roles can help with tone and focus. They just don't guarantee accuracy." },
                { text: "A role shapes tone and focus, but it doesn't add knowledge", why: "Right. Research found personas generally didn't improve accuracy on factual questions." }
              ],
              answer: 2
            }
          }
        ],
        tryIt: {
          engine: "compare",
          title: "Spot the stronger prompt",
          instructions: "Each round shows two prompts and the practice replies they got. Pick the one that worked better, then see which technique made the difference.",
          label: "Practice example written by our team, not a live AI.",
          rounds: [
            {
              context: "You need a speech for a school assembly.",
              question: "Which prompt got a reply you could actually use?",
              versions: [
                { name: "Prompt A", text: "Prompt: \"Write a speech about recycling.\" Practice reply: \"Recycling is important for our planet. Every year, people throw away...\" It runs 600 words and is written for adults." },
                { name: "Prompt B", text: "Prompt: \"Write a 2-minute speech for our 9th-grade assembly. We just got compost bins, and most students ignore them. The goal is to get them to try once this week.\" Practice reply: \"Raise your hand if you've walked past the green bins by the cafeteria...\"" }
              ],
              answer: 1,
              why: "Technique 1: context. Prompt B named the audience, the length, the real problem and the goal. Prompt A left the AI to guess, so it wrote for nobody in particular."
            },
            {
              context: "You want flashcards on cell parts in one set format.",
              question: "Which prompt got the format you wanted?",
              versions: [
                { name: "Prompt A", text: "Prompt: \"Make 5 flashcards on cell parts. Match this example. Front: Mitochondria. Back: Turns food into energy the cell can use.\" Practice reply: \"Front: Nucleus. Back: Holds the cell's DNA.\" Four more cards follow in the same format." },
                { name: "Prompt B", text: "Prompt: \"You are a world-class biology teacher. Make flashcards on cell parts.\" Practice reply: Five long paragraphs of different lengths, with no clear front or back." }
              ],
              answer: 0,
              why: "Technique 2: examples. One sample card showed the exact format. The expert title in Prompt B changed the tone, but it couldn't show what you wanted."
            },
            {
              context: "You're reviewing the causes of World War I.",
              question: "Which prompt got the more useful study aid?",
              versions: [
                { name: "Prompt A", text: "Prompt: \"Explain the causes of World War I.\" Practice reply: Seven dense paragraphs full of terms like \"casus belli.\"" },
                { name: "Prompt B", text: "Prompt: \"Explain the causes of World War I in a table with 4 rows. Columns: cause, what it means, one example. Use words a 9th grader knows.\" Practice reply: A neat 4-row table. Row 1: \"Alliances. Countries promised to defend each other...\"" }
              ],
              answer: 1,
              why: "Technique 3: constraints and format. Prompt B set the shape, the size and the reading level. Prompt A got a wall of text."
            },
            {
              context: "Your robotics club wants to plan a fundraiser.",
              question: "Which prompt sets you up for a better plan?",
              versions: [
                { name: "Prompt A", text: "Prompt: \"Let's plan in steps. 1. Ask me about our budget, timeline and team size. 2. Suggest 3 ideas that fit. 3. After I pick one, make a week-by-week checklist.\" Practice reply: \"Great. First, what's your budget, and how many members can help?\"" },
                { name: "Prompt B", text: "Prompt: \"Plan our fundraiser.\" Practice reply: A generic list of a car wash, a bake sale and a raffle, with no dates, budget or jobs." }
              ],
              answer: 0,
              why: "Technique 4: steps. Prompt A broke the job into stages you can check one at a time. It also had the AI gather facts before planning."
            },
            {
              context: "A shirt costs $20 after a 20% discount. What was the original price?",
              question: "Which reply can you trust more?",
              versions: [
                { name: "Prompt A", text: "Prompt: \"Answer with just the number.\" Practice reply: \"$24\"" },
                { name: "Prompt B", text: "Prompt: \"Work through it step by step, then give the answer.\" Practice reply: \"After a 20% discount, you pay 80% of the price. 80% of the price is $20. So the price is $20 ÷ 0.8 = $25.\"" }
              ],
              answer: 1,
              why: "Technique 5: think first. Reply A added 20% to $20, a common slip. Prompt B gave room to reason and showed steps you can check. The original price was $25."
            },
            {
              context: "You're asking about the printing press for a history project.",
              question: "Which prompt handled the facts better?",
              versions: [
                { name: "Prompt A", text: "Prompt: \"Explain to a 9th grader how the printing press changed Europe. Use a friendly tone. If you're unsure of a date, say so.\" Practice reply: \"Around the 1440s, Johannes Gutenberg built a press with movable metal type...\"" },
                { name: "Prompt B", text: "Prompt: \"You are the world's greatest historian. When did the printing press reach Europe?\" Practice reply: \"As every expert knows, Gutenberg built it in exactly 1397.\" It sounds sure, and the date is wrong." }
              ],
              answer: 0,
              why: "Technique 6: role and tone. The \"greatest historian\" title made Reply B sound sure, not right. Prompt A set the audience and tone, and asked for honesty about doubt. Still check dates in a real source."
            },
            {
              context: "You want a study schedule for finals.",
              question: "Which prompt is more likely to fit your real week?",
              versions: [
                { name: "Prompt A", text: "Prompt: \"Help me plan a study schedule for finals. Before you make anything, ask me up to 5 questions about my tests and free time.\" Practice reply: \"Happy to help. First, which classes have finals, and on what dates?\"" },
                { name: "Prompt B", text: "Prompt: \"Make me a study schedule for finals.\" Practice reply: A schedule that puts study sessions during your practices and spends a whole day on a class with no final." }
              ],
              answer: 0,
              why: "Letting the AI ask you questions. It can't know your test dates or your practice times. Prompt A let it ask instead of guess."
            }
          ],
          summary: "Every winning prompt gave the AI something it couldn't guess. That was context, an example, limits, steps, room to think or your answers to its questions. The expert title never fixed the facts."
        },
        aha: "One good example beats calling it an expert.",
        takeaways: [
          "Give context and the reason behind your instructions.",
          "Show an example, then set the length, level and format.",
          "Break big jobs into steps, and ask to see the reasoning.",
          "A role shapes tone and focus. It doesn't add knowledge.",
          "When you're unsure what you need, ask the AI to interview you."
        ],
        exercise: {
          title: "Prompt upgrade lab",
          time: "15 min",
          intro: "Use an AI tool your school allows, and never share personal information. No AI tool? Write both prompts on paper and have a partner predict both answers.",
          steps: [
            "Pick a real school task, like reviewing for a quiz.",
            "Write a plain one-line prompt, and save the answer you get.",
            "Fill in the template below, using at least three of the six techniques.",
            "Compare the two answers side by side. Which technique made the biggest difference?",
            "Check one fact from the better answer in your notes or textbook."
          ],
          prompt: "I'm a 9th grader studying [topic] for [class], and I need this because [reason]. Here's an example of the format I want: [example]. Keep it under [length], using words I'd know. Before you start, ask me up to 3 questions if anything is unclear. Then work through it step by step, and put the final version at the end."
        },
        reflection: [
          "Which technique will you use most, and for what kind of task?",
          "When might a role or tone instruction actually help you?",
          "Why is it still your job to check facts after a well-written prompt?"
        ],
        sources: ["src-aif-course", "src-claude-prompting", "src-zheng-personas", "src-claude-code-practices"],
        ember: {
          start: "Two prompts, two replies. Which one worked better?",
          aha: "Examples beat titles. Now you know the six moves!"
        }
      },
      {
        id: "lesson-3",
        title: "Context is everything",
        topic: "Context engineering",
        minutes: 13,
        competency: "description",
        objectives: [
          "Explain the context window as the AI's working memory.",
          "Choose what to put in the context and what to leave out.",
          "Explain why more context isn't always better, and where to put your question.",
          "Restart a drifting chat with a short brief."
        ],
        belief: "The more you paste in, the better the answer.",
        bet: {
          question: "You're stuck on one chemistry question. What do you paste into the chat?",
          choices: ["The whole 300-page textbook", "The one section it's about, plus your question", "Just the question"],
          result: "The focused section usually wins. Extra pages compete for the AI's attention and can bury the part that matters."
        },
        sections: [
          {
            heading: "The context window is working memory",
            body: [
              "The context window is everything an AI can consider at one time. That includes your messages, its replies, any files you share and instructions set by the app. Anthropic's docs describe it as the model's working memory. It's separate from what the model learned in training.",
              "Here's the surprise: each time you send a message, the whole conversation so far goes in again. Every turn piles on top of the last. The window also has a size limit. When a chat gets very long, some apps drop or summarize the oldest messages.",
              "Context engineering is the skill of choosing what goes into that memory. Prompt engineering is about writing a good instruction. Context engineering covers everything else the AI sees while it works."
            ],
            visual: {
              type: "stack",
              caption: "What fills an AI's context window, from the start of the chat down to the newest reply.",
              frame: "Context window",
              alt: "A stack of six layers, top to bottom: instructions set by the app and by you; documents you shared; examples; earlier turns, meaning every message and reply so far; your newest message; and the reply being written.",
              layers: [
                { label: "Instructions", note: "Rules set by the app, plus your own standing instructions" },
                { label: "Documents you shared", note: "Your rubric, notes or a reading passage" },
                { label: "Examples", note: "Samples of what a good answer looks like" },
                { label: "Earlier turns", note: "Every message and reply so far" },
                { label: "Your newest message", note: "The question you just asked" },
                { label: "The reply", note: "It takes up room too, as it's written" }
              ]
            },
            check: {
              question: "Which of these is NOT in the AI's context window during your chat?",
              choices: [
                { text: "The essay you pasted three messages ago", why: "Not quite. Earlier messages stay in the window, unless the chat gets very long." },
                { text: "Its own earlier replies", why: "Not quite. Its replies are part of the conversation that goes in again each turn." },
                { text: "A different chat you had with it last week", why: "Right. A separate chat isn't in this window, unless the app has a memory feature that adds it." }
              ],
              answer: 2
            }
          },
          {
            heading: "What belongs in it, and what doesn't",
            body: [
              "Good context is like packing for a trip. Bring what this job needs: clear instructions, the relevant pages, a few examples and the decisions you've already made. Leave out what doesn't help, like unrelated tasks, abandoned drafts and \"just in case\" files.",
              "Some things never go in, however useful they seem. Passwords, home addresses, ID numbers, health details and other people's private messages stay out. Use a placeholder like [my town] instead.",
              "When you share the source, the AI can work from it instead of from memory. For a question about a short story, paste the passage. For feedback, include the rubric. Then ask it to point to the lines it used, so you can check them."
            ],
            visual: {
              type: "columns",
              caption: "Pack the context for this job, and nothing else.",
              alt: "Two columns. Bring in: clear instructions and your goal, the relevant pages or passage, your rubric or checklist, one or two examples, and decisions already made. Leave out: unrelated tasks, old drafts you've dropped, whole books just in case, passwords and personal details, and other people's private messages.",
              columns: [
                { label: "Bring in", points: ["Clear instructions and your goal", "The relevant pages or passage", "Your rubric or checklist", "One or two examples", "Decisions already made"] },
                { label: "Leave out", points: ["Unrelated tasks", "Old drafts you've dropped", "Whole books \"just in case\"", "Passwords and personal details", "Other people's private messages"] }
              ]
            },
            check: {
              question: "You want feedback on the conclusion of your essay. What's the best context to share?",
              choices: [
                { text: "The essay, the rubric's part on conclusions and a request for feedback on the conclusion only", why: "Right. That's everything it needs and nothing it doesn't." },
                { text: "Only the conclusion, with \"make it better\"", why: "Not quite. Without the essay and rubric, it can't tell whether the conclusion fits." },
                { text: "Every essay you wrote this year, for background", why: "Not quite. Extra essays bury the one that matters." }
              ],
              answer: 0
            }
          },
          {
            heading: "Why more isn't always better",
            body: [
              "A bigger window doesn't mean the AI uses all of it well. As the amount of text grows, models get worse at finding and recalling details. Anthropic calls this context rot. Its engineers compare the window to human working memory: attention spreads thinner as more piles in.",
              "Position matters too. A well-known study found that models used information best near the start or end of a long input. Details buried in the middle were more likely to be missed. So paste long documents first, and put your question at the end where it stands out.",
              "Aim for the smallest set of information that gets the job done. That's the core idea of context engineering."
            ],
            visual: {
              type: "spectrum",
              caption: "The best context sits in the middle: enough to stop the guessing, not so much that it gets lost.",
              alt: "A line from 'too little: it has to guess' on the left to 'too much: it gets lost' on the right. Just the question sits near the left. The question plus the right pages sits in the middle. A whole textbook plus old chats sits near the right.",
              left: "Too little: it has to guess",
              right: "Too much: it gets lost",
              marks: [
                { label: "Just the question", at: 12 },
                { label: "The question plus the right pages", at: 50 },
                { label: "Whole textbook plus old chats", at: 90 }
              ]
            },
            callout: {
              kind: "tip",
              text: "With long documents, paste them first and put your question last. Then ask the AI to quote the lines it used before it answers."
            },
            check: {
              question: "Why might pasting a whole 300-page textbook give a worse answer than pasting one chapter?",
              choices: [
                { text: "The AI refuses to read long files", why: "Not quite. Many tools accept long files. The problem is how well they use them." },
                { text: "Textbooks are always wrong", why: "Not quite. The textbook is fine. The amount is the problem, not the source." },
                { text: "Extra text spreads its attention and can bury the part that matters", why: "Right. As context grows, recall drops, and details in the middle get missed more often." }
              ],
              answer: 2
            }
          },
          {
            heading: "Long chats drift, so start fresh",
            body: [
              "In a long chat, everything stays in the window: old topics, dead ends and corrections. The AI keeps rereading all of it. That's why a long chat can drift. It mixes old ideas with new ones, or repeats a mistake you already fixed.",
              "Use a fresh chat for each new task. If you've corrected the same thing twice and it's still wrong, stop. Start a new chat with a better prompt that includes what you learned. Anthropic gives this same advice for its coding assistant.",
              "Before you switch, ask the AI for a short brief. It should cover your goal, the decisions made, what's done and what's next. Read it and fix anything wrong. Then paste it into the new chat. AI agents use the same trick, keeping notes outside the window."
            ],
            visual: {
              type: "cycle",
              caption: "The fresh-start loop for long projects.",
              alt: "A loop of four steps. Focus: one task per chat. Notice drift: mix-ups or repeated mistakes. Brief: goal, decisions and what's next. Fresh start: a new chat with the brief pasted in. Then back to focus.",
              steps: [
                { label: "Focus", note: "One task per chat" },
                { label: "Notice drift", note: "Mix-ups or repeated mistakes" },
                { label: "Brief", note: "Goal, decisions, what's next" },
                { label: "Fresh start", note: "New chat, paste the brief" }
              ]
            },
            check: {
              question: "You've corrected the AI twice about your project's topic, and it still mixes in the old one. What's the best next move?",
              choices: [
                { text: "Correct it a third time, in capital letters", why: "Not quite. A third correction adds to a chat already full of failed attempts." },
                { text: "Start a new chat with a short brief and a clearer prompt", why: "Right. A clean window plus what you learned usually works better." },
                { text: "Give up on AI for this project", why: "Not quite. The tool may be fine. The cluttered context is the problem." }
              ],
              answer: 1
            }
          }
        ],
        tryIt: {
          engine: "pick-reveal",
          title: "Pack the context",
          instructions: "Each round is a real situation. Pick the best move, then see why each option helps or hurts.",
          label: "",
          rounds: [
            {
              prompt: "You're asking about a short story for English. The AI's answers don't match the story. What's the best fix?",
              options: [
                { text: "Paste the passage you're asking about", why: "Best move. Now it can work from the actual text, not a fuzzy memory. You can also check what it used." },
                { text: "Tell it, \"You are an English professor\"", why: "Not the best. A title doesn't give it the story's words." },
                { text: "Ask the same question again", why: "Not the best. Same context, same guessing. Change what it can see." }
              ],
              best: 0
            },
            {
              prompt: "You want feedback on your essay's conclusion. What do you share?",
              options: [
                { text: "Just the conclusion and \"make it better\"", why: "Not the best. It can't tell whether the conclusion fits an essay it hasn't seen." },
                { text: "All five essays you wrote this year", why: "Not the best. Four extra essays compete for attention with the one that matters." },
                { text: "Your essay, the rubric's part on conclusions and what you want", why: "Best move. It has the whole argument, the standard and the exact job." }
              ],
              best: 2
            },
            {
              prompt: "You're pasting 40 pages of lab notes and asking one question. Where should the question go?",
              options: [
                { text: "Somewhere in the middle of the notes", why: "Not the best. Details in the middle of long inputs are the most likely to be missed." },
                { text: "After the notes, at the end", why: "Best move. Long material first and the question last keeps your question easy to find." },
                { text: "Split into pieces between the pages", why: "Not the best. A scattered question is easy to lose and hard to answer." }
              ],
              best: 1
            },
            {
              prompt: "Which of these should you leave out of the chat?",
              options: [
                { text: "Your assignment's rubric", why: "Keep this. It tells the AI what \"good\" means for this task." },
                { text: "An example of the format you want", why: "Keep this. Examples are one of the best ways to steer an answer." },
                { text: "Your full name, address and student ID", why: "Leave this out. The job doesn't need it, and it's private. Use a placeholder instead." }
              ],
              best: 2
            },
            {
              prompt: "Your history project chat is 60 messages long, and the AI keeps mixing your old topic with your new one. Best move?",
              options: [
                { text: "Keep correcting it in the same chat", why: "Not the best. Every correction adds more clutter for it to reread." },
                { text: "Start fresh with a short brief of your decisions so far", why: "Best move. A clean window with only what matters stops the mix-ups." },
                { text: "Type your message in all capital letters", why: "Not the best. Shouting doesn't clear the old topic out of its working memory." }
              ],
              best: 1
            },
            {
              prompt: "You're starting a new chat to continue your science fair project. What should you bring?",
              options: [
                { text: "Nothing, since it remembers everything", why: "Not the best. A new chat usually starts empty. Some apps have memory features, but don't count on them." },
                { text: "A copy of the entire old chat", why: "Not the best. That brings back all the clutter you were escaping." },
                { text: "A short brief: goal, decisions, what's done, what's next", why: "Best move. It gives the new chat exactly what matters, and you checked it first." }
              ],
              best: 2
            }
          ],
          summary: "The best moves weren't about pasting more. They put the right things in the right place and left out the rest. And when a chat got cluttered, they started fresh."
        },
        aha: "The right context beats more context.",
        takeaways: [
          "The context window is the AI's working memory: everything it can consider at once.",
          "Bring in what the job needs. Leave out clutter and anything private.",
          "More context can make answers worse. Put long documents first and your question last.",
          "Use one chat per task, and start fresh with a brief when a chat drifts."
        ],
        exercise: {
          title: "Write a fresh-start brief",
          time: "10 min",
          intro: "Use an AI tool your school allows, and never share personal information. No long chat yet? Write a brief by hand for any project you're working on.",
          steps: [
            "Pick a long chat, or a project with several steps.",
            "Paste the prompt below at the end of that chat.",
            "Read the brief closely. Fix anything wrong or missing, and remove anything personal.",
            "Start a new chat, paste the brief, and ask your next question.",
            "Compare: did the fresh chat stay more focused?"
          ],
          prompt: "We've been working on [project] in this chat. Write a short brief I can paste into a new chat. Include my goal, the decisions we've made, what's done, what's left, and any rules I gave you. Keep it under 150 words, and leave out anything personal."
        },
        reflection: [
          "Think of a chat that went off track. What was cluttering its context?",
          "What would you put in a brief for your biggest project right now?"
        ],
        sources: ["src-claude-context-windows", "src-context-engineering", "src-liu-lost-middle", "src-claude-code-practices"],
        ember: {
          start: "My memory window only holds so much. Let's pack it well!",
          aha: "The right pages, not every page. Nicely packed!"
        }
      }
    ],
    activity: null
  },

  questions: [
    {
      id: "Q-DES-01",
      module: "description",
      lesson: "lesson-1",
      objective: "Tell product, process and performance description apart",
      competency: "description",
      difficulty: "medium",
      type: "concept",
      text: "\"Keep your answers short, and push back if my argument is weak.\" Which kind of Description is this?",
      choices: [
        { id: "a", text: "Product description", explanation: "Not quite. Product description covers the output itself: its format, audience and style." },
        { id: "b", text: "Process description", explanation: "Not quite. Process description covers the steps the AI should follow." },
        { id: "c", text: "Performance description", explanation: "Correct. Performance description sets how the AI behaves with you, like concise or challenging." },
        { id: "d", text: "Delegation", explanation: "Not quite. Delegation is deciding who does what, not how the AI behaves." }
      ],
      answer: "c",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Description" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-02",
      module: "description",
      lesson: "lesson-1",
      objective: "Spot missing information in a prompt",
      competency: "description",
      difficulty: "easy",
      type: "scenario",
      text: "A classmate's whole prompt is \"Make a study guide.\" What is the biggest problem?",
      choices: [
        { id: "a", text: "It isn't polite enough", explanation: "Not quite. Politeness is fine, but it doesn't add information." },
        { id: "b", text: "It's missing a magic word like \"genius\"", explanation: "Not quite. There are no magic words. Information is what's missing." },
        { id: "c", text: "It's too short to count as a prompt", explanation: "Not quite. Short prompts can work when they include what matters. This one doesn't." },
        { id: "d", text: "It leaves the AI guessing the topic, level, length and format", explanation: "Correct. Clear, specific requests get better results, because the AI doesn't have to guess." }
      ],
      answer: "d",
      source: { id: "src-claude-prompting", section: "Be clear and direct" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-03",
      module: "description",
      lesson: "lesson-2",
      objective: "Explain what a role can and can't change",
      competency: "description",
      difficulty: "medium",
      type: "evidence",
      text: "A prompt begins, \"You are a world-class historian.\" What is this most likely to change?",
      choices: [
        { id: "a", text: "The tone and focus of the answer, but not how accurate its facts are", explanation: "Correct. A study of personas on factual questions found they generally didn't improve accuracy." },
        { id: "b", text: "It makes every fact in the answer correct", explanation: "Not quite. A role doesn't add knowledge, so the facts still need checking." },
        { id: "c", text: "It connects the AI to history books", explanation: "Not quite. A role is just text. It doesn't give the AI any new sources." },
        { id: "d", text: "Nothing at all, because AI ignores roles", explanation: "Not quite. Roles can shape tone and focus. They just don't guarantee accuracy." }
      ],
      answer: "a",
      source: { id: "src-zheng-personas", section: "Abstract" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-04",
      module: "description",
      lesson: "lesson-2",
      objective: "Use examples to steer the format of an answer",
      competency: "description",
      difficulty: "easy",
      type: "scenario",
      text: "You want 10 vocabulary cards in one exact layout. What is the most reliable way to get that layout?",
      choices: [
        { id: "a", text: "Describe the layout in a long paragraph", explanation: "Not quite. That can work, but a sample shows the layout more reliably." },
        { id: "b", text: "Include one or two sample cards in that layout", explanation: "Correct. A sample shows the layout directly, which is among the surest ways to shape format." },
        { id: "c", text: "Ask for \"perfect\" cards", explanation: "Not quite. \"Perfect\" doesn't say what layout you want." },
        { id: "d", text: "Tell it to act as a vocabulary expert", explanation: "Not quite. A role sets the tone. It doesn't show the layout." }
      ],
      answer: "b",
      source: { id: "src-claude-prompting", section: "Use examples effectively" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-05",
      module: "description",
      lesson: "lesson-2",
      objective: "Explain the think-first approach",
      competency: "description",
      difficulty: "medium",
      type: "concept",
      text: "Why might you ask AI to work through its reasoning before it gives a final answer?",
      choices: [
        { id: "a", text: "It always makes the answer shorter", explanation: "Not quite. Showing reasoning usually makes the reply longer, not shorter." },
        { id: "b", text: "It guarantees the answer is right", explanation: "Not quite. Reasoning can still slip. That's why seeing the steps helps." },
        { id: "c", text: "It makes the AI search the web", explanation: "Not quite. Reasoning and searching are different things." },
        { id: "d", text: "It can lead to more thorough answers and shows steps you can check", explanation: "Correct. The think-first approach gives the AI room to reason, and its steps help you spot mistakes." }
      ],
      answer: "d",
      source: { id: "src-aif-terms", section: "Prompt Engineering Concepts: Think-first approach" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-06",
      module: "description",
      lesson: "lesson-3",
      objective: "Describe the context window",
      competency: "description",
      difficulty: "medium",
      type: "concept",
      text: "Which statement about an AI's context window is true?",
      choices: [
        { id: "a", text: "It holds everything the AI learned in training", explanation: "Not quite. Training is separate. The window is what it can consider right now." },
        { id: "b", text: "It has no size limit", explanation: "Not quite. Every model's window has a maximum size." },
        { id: "c", text: "It's like working memory, and filling it with more text can make recall worse", explanation: "Correct. As the amount of text grows, accuracy and recall can drop. This is called context rot." },
        { id: "d", text: "It only holds your most recent message", explanation: "Not quite. It holds the conversation so far, plus shared files and instructions." }
      ],
      answer: "c",
      source: { id: "src-claude-context-windows", section: "How the context window works" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-07",
      module: "description",
      lesson: "lesson-3",
      objective: "Place a question well in a long prompt",
      competency: "description",
      difficulty: "medium",
      type: "scenario",
      text: "You're pasting 30 pages of notes and asking one question about them. Where does Anthropic's prompting guide suggest putting the question?",
      choices: [
        { id: "a", text: "At the very top, before the notes", explanation: "Not quite. The guide suggests putting long material first." },
        { id: "b", text: "At the end, after the notes", explanation: "Correct. The guide suggests putting long documents first and your question after them." },
        { id: "c", text: "In the middle of the notes", explanation: "Not quite. A question buried in the middle of long material is easy to miss." },
        { id: "d", text: "Spread out across several pages", explanation: "Not quite. A scattered question is easy to lose." }
      ],
      answer: "b",
      source: { id: "src-claude-prompting", section: "Long context prompting" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-08",
      module: "description",
      lesson: "lesson-3",
      objective: "Know when to start a fresh chat",
      competency: "description",
      difficulty: "medium",
      type: "scenario",
      text: "In a long chat, you've corrected the AI twice about the same mistake, and it's still wrong. What's the best next move?",
      choices: [
        { id: "a", text: "Start fresh with a better prompt that includes what you learned", explanation: "Correct. A clean start plus one improved prompt usually works better." },
        { id: "b", text: "Correct it a third time, with more emphasis", explanation: "Not quite. A third correction adds to a chat already full of failed attempts." },
        { id: "c", text: "Paste the whole chat into a new conversation", explanation: "Not quite. That carries all the failed attempts along with you." },
        { id: "d", text: "Stay in the chat and switch to a different topic", explanation: "Not quite. The old mistakes stay in the window and can still mix in." }
      ],
      answer: "a",
      source: { id: "src-claude-code-practices", section: "Steer the session" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    }
  ],

  sources: [
    {
      id: "src-context-engineering",
      lead: "Rajasekaran, P., Dixon, E., Ryan, C., & Hadfield, J. (2025, September 29).",
      title: "Effective context engineering for AI agents",
      tail: ". Anthropic.",
      url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents",
      modules: [4],
      checked: false
    },
    {
      id: "src-claude-context-windows",
      lead: "Anthropic. (n.d.).",
      title: "Context windows",
      tail: ". Claude Platform Docs.",
      url: "https://platform.claude.com/docs/en/build-with-claude/context-windows",
      modules: [4],
      checked: false
    },
    {
      id: "src-claude-code-practices",
      lead: "Anthropic. (n.d.).",
      title: "Best practices for Claude Code",
      tail: ". Claude Code Docs.",
      url: "https://code.claude.com/docs/en/best-practices",
      modules: [4],
      checked: false
    },
    {
      id: "src-zheng-personas",
      lead: "Zheng, M., Pei, J., Logeswaran, L., Lee, M., & Jurgens, D. (2024).",
      title: "When \"a helpful assistant\" is not really helpful: Personas in system prompts do not improve performances of large language models",
      tail: " (arXiv:2311.10054). arXiv.",
      url: "https://arxiv.org/abs/2311.10054",
      modules: [4],
      checked: false
    },
    {
      id: "src-liu-lost-middle",
      lead: "Liu, N. F., Lin, K., Hewitt, J., Paranjape, A., Bevilacqua, M., Petroni, F., & Liang, P. (2023).",
      title: "Lost in the middle: How language models use long contexts",
      tail: " (arXiv:2307.03172). arXiv.",
      url: "https://arxiv.org/abs/2307.03172",
      modules: [4],
      checked: false
    }
  ]
});
