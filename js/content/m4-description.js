// DRAFT: rewrite in our own words
// m4-description.js: Module 4, Description: Prompts and Context. Three lessons
// (the parts of a request, six prompting techniques, context engineering), the
// module's 12 quiz questions and the sources it adds. Loads after curriculum.js
// and sources.js; registerModule() adds everything to MODULES, QUESTIONS and SOURCES.
registerModule({
  module: {
    id: "description",
    number: 4,
    track: "B",
    competency: "description",
    title: "Description: Prompts and Context",
    tagline: "AI only knows what you tell it. Learn to tell it well.",
    objective: "By the end of this unit, you can write clear prompts and give AI the right context.",
    badge: { id: "prompt-navigator", name: "Prompt Navigator" },
    lessons: [
      {
        id: "lesson-1",
        title: "AI can’t read your mind",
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
          // DRAFT: our words. "why" says what the guess is for.
          why: "Your guess shows how much you think a short prompt leaves open. The Try it counts it.",
          choices: ["None, it’s clear", "One or two", "Five or more"],
          result: "At least five: the topic, your level, your situation, the limits and the shape of the answer."
        },
        sections: [
          // DRAFT: rewrite in our own words
          {
            heading: "AI only has what you give it",
            body: [
              "Description is the second skill in the AI Fluency Framework, created by Rick Dakan and Joseph Feller with Anthropic (Dakan et al., 2025). It means communicating clearly with AI. That covers what you want, how it should work and how it should act with you. It’s less about clever wording and more about missing information.",
              "Picture a brilliant helper who just walked into your class. They know a lot about the world, but nothing about your teacher, your assignment or your level. That’s AI in a new chat. Anything you don’t say, it has to guess, and guesses often miss.",
              "Try the colleague test from Anthropic’s prompting guide. Imagine handing your prompt to a classmate who missed the last week of school. If they’d need to ask questions first, the AI is guessing those answers."
            ],
            visual: {
              type: "columns",
              caption: "Anything in the left column that you don’t type, the AI has to guess.",
              alt: "Two columns. What you know: your assignment and rubric, your teacher’s expectations, what you already understand, and when it’s due. What the AI knows: only the words in this chat, plus anything you share, plus general patterns from training.",
              columns: [
                { label: "What you know", points: ["Your assignment and rubric", "Your teacher’s expectations", "What you already understand", "When it’s due"] },
                { label: "What the AI knows", points: ["Only the words in this chat", "Plus anything you share", "Plus general patterns from training"] }
              ]
            },
            check: {
              question: "Which prompt gives the AI the most to work with?",
              choices: [
                { text: "\"Tell me what’s unclear in my 9th-grade essay’s thesis. Don’t rewrite it. Give me two questions to help me fix it myself.\"", why: "Right. It names the task, the level and what you want back, and it keeps the writing yours." },
                { text: "\"Make it better.\"", why: "Not quite. Better how? The AI has to guess everything." },
                { text: "\"Fix my essay, please, thank you so much.\"", why: "Not quite. Being polite is nice, but it adds no information." }
              ],
              answer: 0
            }
          },
          // DRAFT: rewrite in our own words
          {
            heading: "The anatomy of a request",
            body: [
              "Most strong requests answer five questions. Task: what should the AI do, and what’s your goal? Audience: who is it for, and at what level? Context: what background does it need? Constraints: what limits should it follow? Format: what should the answer look like?",
              "You don’t need all five every time. A quick question might need only a task. But when an answer misses, one of these five is usually the gap. Run through them like a checklist before you press send. Then read the reply, fix what your prompt left out and try again. A first prompt is a first draft."
            ],
            visual: {
              type: "grid",
              caption: "The five parts of a strong request.",
              layout: "anatomy",
              example: {
                before: "Help me with history.",
                request: "Quiz me on the causes of World War I. I’m in 10th grade, and my test is Friday. I keep mixing up the alliances. Ask one question at a time and wait for my answer.",
                phrases: [
                  { label: "Task", text: "Quiz me on the causes of World War I." },
                  { label: "Audience", text: "I’m in 10th grade" },
                  { label: "Context", text: "my test is Friday. I keep mixing up the alliances." },
                  { label: "Constraints", text: "wait for my answer" },
                  { label: "Format", text: "Ask one question at a time" }
                ]
              },
              alt: "Five tiles. Task: explain, quiz me, compare or give feedback. Audience: who it’s for and their level. Context: background, purpose and what you’ve tried. Constraints: length, reading level and what to avoid. Format: list, table, steps or one question at a time.",
              tiles: [
                { label: "Task", note: "Explain, quiz me, compare, give feedback", tone: "description" },
                { label: "Audience", note: "Who it’s for and their level", tone: "description" },
                { label: "Context", note: "Background, purpose, what you’ve tried", tone: "description" },
                { label: "Constraints", note: "Length, reading level, what to avoid", tone: "description" },
                { label: "Format", note: "List, table, steps, one question at a time", tone: "description" }
              ]
            },
            callout: {
              kind: "example",
              text: "Before: \"Help me with history.\" After: \"Quiz me on the causes of World War I. I’m in 10th grade, and my test is Friday. I keep mixing up the alliances. Ask one question at a time and wait for my answer.\""
            },
            check: {
              question: "A prompt says: \"Explain photosynthesis in a table for my 7th-grade brother.\" What’s missing?",
              choices: [
                { text: "The task", why: "Not quite. \"Explain photosynthesis\" is the task." },
                { text: "Context and constraints, like why he needs it and how long it should be", why: "Right. It doesn’t say what he already knows, why he needs it or how long it should be." },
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
        // DRAFT: rewrite in our own words
        tryIt: {
          engine: "build",
          title: "Peel off the guesses",
          instructions: "Each sticky note is something the AI would have to guess. Pick one block for each part to peel its note off. This game only checks that every part has a block. It can’t tell whether your blocks fit together well.",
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
                "I’m in 10th grade, so keep it at that level.",
                "Explain it like I’m new to the topic.",
                "I’m in 9th grade and still learning English, so use simple words."
              ]
            },
            {
              id: "context",
              label: "Context",
              guess: "What do you already know, and why do you need this?",
              options: [
                "I have a test on Friday, and I keep mixing up the alliances.",
                "We just started this unit, and I missed Monday’s class.",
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
                "Don’t give me answers to my homework questions."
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
          summary: "Your prompt grew from four words into a full request. Each part answered a question the AI would otherwise guess. No magic words needed, just the details a helpful person would ask for. A complete prompt still isn’t a guaranteed good answer. Read the reply, revise your prompt if something’s off, and check any facts you’ll use."
        },
        aha: "Weak prompts aren’t missing magic words. They’re missing information.",
        takeaways: [
          "AI can’t read your mind. It only has what you tell it, plus general patterns.",
          "Strong requests cover the task, audience, context, constraints and format.",
          "Product is what you want, process is how, and performance is how it acts with you.",
          "Use the colleague test: would a classmate with no context understand your prompt?"
        ],
        exercise: {
          title: "Prompt makeover",
          time: "10 min",
          intro: "Use an AI tool your school allows, and never share personal information. No AI tool? Swap prompts with a partner, and have them list everything they’d have to guess.",
          steps: [
            "Find a short prompt you’ve used, or use \"Help me study for science.\"",
            "Paste the prompt below, with your weak prompt in the brackets.",
            "Answer the AI’s questions, then rewrite your prompt using the five parts.",
            "Add one process line and one performance line.",
            "Compare the answers to your old and new prompts. Which part made the biggest difference?"
          ],
          prompt: "Here is a prompt I wrote: \"[your prompt]\". Don’t answer it yet. First, list everything you’d have to guess to answer it well, as short questions for me. Then wait for my answers."
        },
        reflection: [
          "Which of the five parts do you leave out most often?",
          "Think of an AI answer that disappointed you. What was missing from your request?"
        ],
        sources: ["src-aif-course", "src-aif-terms", "src-claude-prompting"],
        ember: {
          start: "This prompt is covered in guesses. Let’s peel them off!",
          aha: "No magic words. Just the details it needed."
        }
      },
      {
        id: "lesson-2",
        title: "Six techniques that help",
        topic: "Prompting techniques",
        minutes: 13,
        competency: "description",
        objectives: [
          "Use context, examples, constraints and format to shape an answer.",
          "Break a big task into steps and ask AI to reason before it answers.",
          "Explain what a role changes, and what it doesn’t.",
          "Ask AI to question you when you’re not sure what you need."
        ],
        belief: "Calling it an expert makes it an expert.",
        bet: {
          question: "Which prompt gets flashcards in the exact format you want?",
          // DRAFT: our words. "why" says what the guess is for.
          why: "Your pick shows what you think makes a prompt work. The lesson tests six techniques.",
          choices: [
            "\"You are a world-class biology teacher. Make flashcards.\"",
            "\"Make flashcards that match this example card: ...\"",
            "Both work the same"
          ],
          result: "The example is the better bet. An expert title can change the tone, but it doesn’t show the format or add to what the AI knows."
        },
        sections: [
          {
            heading: "Technique 1: Give context and a reason",
            body: [
              "Context is the background the AI can’t see: what you’re working on, why, and what you’ve tried. It’s the biggest upgrade for most prompts, because it replaces guesses with facts.",
              "Give reasons, not just rules. \"Keep it short\" is a rule. \"Keep it short, since I’ll read it aloud in 2 minutes\" adds the reason. Anthropic’s prompting guide says explaining why helps. The AI can apply your reason to choices you never mentioned."
            ],
            visual: {
              type: "columns",
              caption: "A reason lets the AI handle cases your rule didn’t cover.",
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
                { text: "\"Write the best recycling speech ever written.\"", why: "Not quite. Hype isn’t information." },
                { text: "\"Write a 2-minute speech for our 9th-grade assembly. We just got compost bins, and few students use them.\"", why: "Right. It gives the audience, the length and the real problem to solve." }
              ],
              answer: 2
            }
          },
          {
            heading: "Techniques 2 and 3: Show an example, then set limits",
            body: [
              "A good example is among the surest ways to shape an answer’s format, tone and structure. One sample card can teach a format better than a paragraph of description. If you give several, make them different from each other, or the AI may copy details you didn’t mean. Label them clearly so they don’t blend into your instructions.",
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
              question: "You want AI to write practice questions in your teacher’s style. What helps most?",
              choices: [
                { text: "Paste two or three of your teacher’s old questions as examples", why: "Right. Examples show the style directly. Make sure your teacher is fine with you sharing them." },
                { text: "Tell it to act as a famous quiz writer", why: "Not quite. A title doesn’t show it your teacher’s style." },
                { text: "Ask it for \"good questions\"", why: "Not quite. Good by whose standard? Examples answer that." }
              ],
              answer: 0
            }
          },
          // DRAFT: rewrite in our own words
          {
            heading: "Techniques 4 and 5: Use steps, and let it think",
            body: [
              "Big tasks go better in steps. Number the steps when the order matters. Or split the work across several messages: draft it, review it against a checklist, then fix it. Each step gives you a chance to check before mistakes pile up.",
              "Asking AI to think first means asking it to work through its reasoning before its final answer. This tends to give more careful answers on problems with several steps. It also shows you steps you can check.",
              "Many newer tools can reason on their own before they answer. Phrases like \"think step by step\" are nudges, not magic switches. And neat steps aren’t proof. A written step can still be wrong, so test each one yourself, or work the problem on your own and compare."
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
            // DRAFT: rewrite in our own words
            check: {
              question: "An AI gives a wrong answer to a multi-step math problem from your homework. Which follow-up helps you most?",
              choices: [
                { text: "\"Just give me the right number.\"", why: "Not quite. You’d get another number with no way to check it." },
                { text: "\"Work through it step by step and show each step.\"", why: "Right. You get steps you can test one by one, and the AI gets room to catch its slip. The steps can still be wrong, so check them." },
                { text: "\"You are a math genius. Try again.\"", why: "Not quite. A title doesn’t add skill, and you still can’t see its steps." }
              ],
              answer: 1
            }
          },
          {
            heading: "Technique 6: Role and tone, plus questions back",
            body: [
              "A role tells the AI what part to play. Examples: \"act as a debate coach\" or \"explain it like a patient tutor.\" Roles are useful for setting focus and tone. But a role isn’t expertise. Calling it a world-class historian doesn’t give it any new facts.",
              "Researchers tested personas on more than 2,000 factual questions across several AI models. Adding a persona generally didn’t make the answers more accurate. So use roles to shape how the AI talks to you, and still check the facts.",
              "Finally, let the AI ask you questions. When you’re unsure what you need, say \"interview me first.\" Or say \"ask me up to five questions before you start.\" You can also ask it to improve your prompt. Its questions often reveal the context you forgot."
            ],
            visual: {
              type: "columns",
              caption: "A role sets the voice, not the knowledge.",
              alt: "Two columns. A role can change: tone, such as friendly, formal or tough; focus, meaning what it pays attention to; and style, meaning how it explains. A role can’t change: what the AI actually knows, whether its facts are right, and your job to check the answer.",
              columns: [
                { label: "A role can change", points: ["Tone: friendly, formal or tough", "Focus: what it pays attention to", "Style: how it explains"] },
                { label: "A role can’t change", points: ["What the AI actually knows", "Whether its facts are right", "Your job to check the answer"] }
              ]
            },
            callout: {
              kind: "tip",
              text: "Stuck on how to start? Try: \"I want help with [goal]. Ask me questions one at a time until you understand what I need. Then suggest a plan.\""
            },
            check: {
              question: "Why might \"You are a Nobel Prize-winning scientist\" fail to make an answer more accurate?",
              choices: [
                { text: "The AI gets nervous under pressure", why: "Not quite. AI doesn’t feel pressure. A role is just more text in the prompt." },
                { text: "Roles always make answers worse", why: "Not quite. Roles can help with tone and focus. They just don’t guarantee accuracy." },
                { text: "A role shapes tone and focus, but it doesn’t add knowledge", why: "Right. Research found personas generally didn’t improve accuracy on factual questions." }
              ],
              answer: 2
            }
          }
        ],
        // DRAFT: rewrite in our own words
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
                { name: "Prompt B", text: "Prompt: \"Write a 2-minute speech for our 9th-grade assembly. We just got compost bins, and most students ignore them. The goal is to get them to try once this week.\" Practice reply: \"Raise your hand if you’ve walked past the green bins by the cafeteria...\"" }
              ],
              answer: 1,
              why: "Technique 1: context. Prompt B named the audience, the length, the real problem and the goal. Prompt A left the AI to guess, so it wrote for nobody in particular."
            },
            {
              context: "You want flashcards on cell parts in one set format.",
              question: "Which prompt got the format you wanted?",
              versions: [
                { name: "Prompt A", text: "Prompt: \"Make 5 flashcards on cell parts. Match this example. Front: Mitochondria. Back: Turns food into energy the cell can use.\" Practice reply: \"Front: Nucleus. Back: Holds the cell’s DNA.\" Four more cards follow in the same format." },
                { name: "Prompt B", text: "Prompt: \"You are a world-class biology teacher. Make flashcards on cell parts.\" Practice reply: Five long paragraphs of different lengths, with no clear front or back." }
              ],
              answer: 0,
              why: "Technique 2: examples. One sample card showed the exact format. The expert title in Prompt B changed the tone, but it couldn’t show what you wanted."
            },
            {
              context: "You’re reviewing the causes of World War I.",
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
                { name: "Prompt A", text: "Prompt: \"Let’s plan in steps. 1. Ask me about our budget, timeline and team size. 2. Suggest 3 ideas that fit. 3. After I pick one, make a week-by-week checklist.\" Practice reply: \"Great. First, what’s your budget, and how many members can help?\"" },
                { name: "Prompt B", text: "Prompt: \"Plan our fundraiser.\" Practice reply: A generic list of a car wash, a bake sale and a raffle, with no dates, budget or jobs." }
              ],
              answer: 0,
              why: "Technique 4: steps. Prompt A broke the job into stages you can check one at a time. It also had the AI gather facts before planning."
            },
            // DRAFT: rewrite in our own words
            {
              context: "A shirt costs $20 after a 20% discount. What was the original price?",
              question: "Which reply gives you something you can check?",
              versions: [
                { name: "Prompt A", text: "Prompt: \"Answer with just the number.\" Practice reply: \"$24\"" },
                { name: "Prompt B", text: "Prompt: \"Work through it step by step, then give the answer.\" Practice reply: \"After a 20% discount, you pay 80% of the price. 80% of the price is $20. So the price is $20 ÷ 0.8 = $25.\"" }
              ],
              answer: 1,
              why: "Technique 5: think first. Reply A added 20% to $20, a common slip, and gave you nothing to check. Prompt B showed its steps. Shown steps aren’t proof, but you can test them: 80% of $25 is $20, so $25 holds up."
            },
            // DRAFT: rewrite in our own words
            {
              context: "You’re asking about the printing press for a history project.",
              question: "Which prompt handled the facts better?",
              versions: [
                { name: "Prompt A", text: "Prompt: \"Explain to a 9th grader how the printing press changed Europe. Use a friendly tone. If you’re unsure of a date, say so.\" Practice reply: \"Around the 1440s, Johannes Gutenberg built a press with movable metal type...\"" },
                { name: "Prompt B", text: "Prompt: \"You are the world’s greatest historian. When did the printing press reach Europe?\" Practice reply: \"As every expert knows, Gutenberg built it in exactly 1397.\" It sounds sure, and the date is wrong." }
              ],
              answer: 0,
              why: "Technique 6: role and tone. The \"greatest historian\" title didn’t make Reply B right. It sounds sure, and the date is still wrong. Prompt A set the audience and tone, and asked it to say when it’s unsure. That helps, but it’s no guarantee, so check dates in a real source."
            },
            {
              context: "You want a study schedule for finals.",
              question: "Which prompt is more likely to fit your real week?",
              versions: [
                { name: "Prompt A", text: "Prompt: \"Help me plan a study schedule for finals. Before you make anything, ask me up to 5 questions about my tests and free time.\" Practice reply: \"Happy to help. First, which classes have finals, and on what dates?\"" },
                { name: "Prompt B", text: "Prompt: \"Make me a study schedule for finals.\" Practice reply: A schedule that puts study sessions during your practices and spends a whole day on a class with no final." }
              ],
              answer: 0,
              why: "Letting the AI ask you questions. It can’t know your test dates or your practice times. Prompt A let it ask instead of guess."
            }
          ],
          summary: "Every winning prompt gave the AI something it couldn’t guess. That was context, an example, limits, steps, room to think or your answers to its questions. The expert title never fixed the facts. Even the better replies still need checking before you use them."
        },
        aha: "One good example beats calling it an expert.",
        takeaways: [
          "Give context and the reason behind your instructions.",
          "Show an example, then set the length, level and format.",
          "Break big jobs into steps, and ask to see the reasoning so you can check it.",
          "A role shapes tone and focus. It doesn’t add knowledge.",
          "When you’re unsure what you need, ask the AI to interview you."
        ],
        exercise: {
          title: "Prompt upgrade lab",
          time: "15 min",
          intro: "Use an AI tool your school allows, and never share personal information. No AI tool? Write both prompts on paper and have a partner predict both answers.",
          steps: [
            "Pick a real school task, like reviewing for a quiz.",
            "Write a plain one-line prompt, and save the answer you get.",
            "Fill in the template below, using at least three of the six techniques.",
            "Compare the two answers side by side. Which technique made the biggest difference? What would you change for a third try?",
            "Check one fact from the better answer in your notes or textbook."
          ],
          prompt: "I’m a 9th grader studying [topic] for [class], and I need this because [reason]. Here’s an example of the format I want: [example]. Keep it under [length], using words I’d know. Before you start, ask me up to 3 questions if anything is unclear. Then work through it step by step, and put the final version at the end."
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
          "Explain the context window as the AI’s working memory.",
          "Choose what to put in the context and what to leave out.",
          "Explain why more context isn’t always better, and where to put your question.",
          "Restart a drifting chat with a short brief."
        ],
        belief: "The more you paste in, the better the answer.",
        bet: {
          question: "You’re stuck on one chemistry question. What do you paste into the chat?",
          // DRAFT: our words. "why" says what the guess is for.
          why: "Your pick shows how much you’d give AI to work with. The lesson finds the right amount.",
          choices: ["The whole 300-page textbook", "The one section it’s about, plus your question", "Just the question"],
          result: "The focused section usually wins. Extra pages compete for the AI’s attention and can bury the part that matters."
        },
        sections: [
          {
            heading: "The context window is working memory",
            body: [
              "The context window is everything an AI can consider at one time. That includes your messages, its replies, any files you share and instructions set by the app. Anthropic’s docs describe it as the model’s working memory. It’s separate from what the model learned in training.",
              "Here’s the surprise: each time you send a message, the whole conversation so far goes in again. Every turn piles on top of the last. The window also has a size limit. When a chat gets very long, some apps drop or summarize the oldest messages.",
              "Context engineering is the skill of choosing what goes into that memory. Prompt engineering is about writing a good instruction. Context engineering covers everything else the AI sees while it works."
            ],
            visual: {
              type: "stack",
              caption: "What fills an AI’s context window, from the start of the chat down to the newest reply.",
              frame: "Context window",
              alt: "A stack of six layers, top to bottom: instructions set by the app and by you; documents you shared; examples; earlier turns, meaning every message and reply so far; your newest message; and the reply being written.",
              layers: [
                { label: "Instructions", note: "Rules set by the app, plus your own standing instructions" },
                { label: "Documents you shared", note: "Your rubric, notes or a reading passage" },
                { label: "Examples", note: "Samples of what a good answer looks like" },
                { label: "Earlier turns", note: "Every message and reply so far" },
                { label: "Your newest message", note: "The question you just asked" },
                { label: "The reply", note: "It takes up room too, as it’s written" }
              ]
            },
            check: {
              question: "Which of these is NOT in the AI’s context window during your chat?",
              choices: [
                { text: "The essay you pasted three messages ago", why: "Not quite. Earlier messages stay in the window, unless the chat gets very long." },
                { text: "Its own earlier replies", why: "Not quite. Its replies are part of the conversation that goes in again each turn." },
                { text: "A different chat you had with it last week", why: "Right. A separate chat isn’t in this window, unless the app has a memory feature that adds it." }
              ],
              answer: 2
            }
          },
          {
            heading: "What belongs in it, and what doesn’t",
            body: [
              "Good context is like packing for a trip. Bring what this job needs: clear instructions, the relevant pages, a few examples and the decisions you’ve already made. Leave out what doesn’t help, like unrelated tasks, abandoned drafts and \"just in case\" files.",
              "Some things never go in, however useful they seem. Passwords, home addresses, ID numbers, health details and other people’s private messages stay out. Use a placeholder like [my town] instead.",
              "When you share the source, the AI can work from it instead of from memory. For a question about a short story, paste the passage. For feedback, include the rubric. Then ask it to point to the lines it used, so you can check them."
            ],
            visual: {
              type: "columns",
              caption: "Pack the context for this job, and nothing else.",
              alt: "Two columns. Bring in: clear instructions and your goal, the relevant pages or passage, your rubric or checklist, one or two examples, and decisions already made. Leave out: unrelated tasks, old drafts you’ve dropped, whole books just in case, passwords and personal details, and other people’s private messages.",
              columns: [
                { label: "Bring in", points: ["Clear instructions and your goal", "The relevant pages or passage", "Your rubric or checklist", "One or two examples", "Decisions already made"] },
                { label: "Leave out", points: ["Unrelated tasks", "Old drafts you’ve dropped", "Whole books \"just in case\"", "Passwords and personal details", "Other people’s private messages"] }
              ]
            },
            check: {
              question: "You want feedback on the conclusion of your essay. What’s the best context to share?",
              choices: [
                { text: "The essay, the rubric’s part on conclusions and a request for feedback on the conclusion only", why: "Right. That’s everything it needs and nothing it doesn’t." },
                { text: "Only the conclusion, with \"make it better\"", why: "Not quite. Without the essay and rubric, it can’t tell whether the conclusion fits." },
                { text: "Every essay you wrote this year, for background", why: "Not quite. Extra essays bury the one that matters." }
              ],
              answer: 0
            }
          },
          {
            heading: "Why more isn’t always better",
            body: [
              // DRAFT: rewrite in our own words
              "A bigger window doesn’t mean the AI uses all of it well. As the amount of text grows, models get worse at finding and recalling details. Some engineers call this context rot. Anthropic’s engineers compare the window to human working memory: attention spreads thinner as more piles in.",
              "Position matters too. A well-known study found that models used information best near the start or end of a long input. Details buried in the middle were more likely to be missed. Anthropic’s prompting guide gives related advice: paste long documents first, and put your question at the end.",
              "Aim for the smallest set of information that gets the job done. That’s the core idea of context engineering."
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
            // DRAFT: rewrite in our own words
            callout: {
              kind: "tip",
              text: "With long documents, paste them first and put your question last. Then ask the AI to quote the lines it used before it answers, and find those lines in the document yourself."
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
              "In a long chat, everything stays in the window: old topics, dead ends and corrections. The AI keeps rereading all of it. That’s why a long chat can drift. It mixes old ideas with new ones, or repeats a mistake you already fixed.",
              "Use a fresh chat for each new task. If you’ve corrected the same thing twice and it’s still wrong, stop. Start a new chat with a better prompt that includes what you learned. Anthropic gives this same advice for its coding assistant.",
              "Before you switch, ask the AI for a short brief. It should cover your goal, the decisions made, what’s done and what’s next. Read it and fix anything wrong. Then paste it into the new chat. AI agents use the same trick, keeping notes outside the window."
            ],
            visual: {
              type: "cycle",
              caption: "The fresh-start loop for long projects.",
              alt: "A loop of four steps. Focus: one task per chat. Notice drift: mix-ups or repeated mistakes. Brief: goal, decisions and what’s next. Fresh start: a new chat with the brief pasted in. Then back to focus.",
              steps: [
                { label: "Focus", note: "One task per chat" },
                { label: "Notice drift", note: "Mix-ups or repeated mistakes" },
                { label: "Brief", note: "Goal, decisions, what’s next" },
                { label: "Fresh start", note: "New chat, paste the brief" }
              ]
            },
            check: {
              question: "You’ve corrected the AI twice about your project’s topic, and it still mixes in the old one. What’s the best next move?",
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
              prompt: "You’re asking about a short story for English. The AI’s answers don’t match the story. What’s the best fix?",
              options: [
                { text: "Paste the passage you’re asking about", why: "Best move. Now it can work from the actual text, not a fuzzy memory. You can also check what it used." },
                { text: "Tell it, \"You are an English professor\"", why: "Not the best. A title doesn’t give it the story’s words." },
                { text: "Ask the same question again", why: "Not the best. Same context, same guessing. Change what it can see." }
              ],
              best: 0
            },
            {
              prompt: "You want feedback on your essay’s conclusion. What do you share?",
              options: [
                { text: "Just the conclusion and \"make it better\"", why: "Not the best. It can’t tell whether the conclusion fits an essay it hasn’t seen." },
                { text: "All five essays you wrote this year", why: "Not the best. Four extra essays compete for attention with the one that matters." },
                { text: "Your essay, the rubric’s part on conclusions and what you want", why: "Best move. It has the whole argument, the standard and the exact job." }
              ],
              best: 2
            },
            {
              prompt: "You’re pasting 40 pages of lab notes and asking one question. Where should the question go?",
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
                { text: "Your assignment’s rubric", why: "Keep this. It tells the AI what \"good\" means for this task." },
                { text: "An example of the format you want", why: "Keep this. Examples are one of the best ways to steer an answer." },
                { text: "Your full name, address and student ID", why: "Leave this out. The job doesn’t need it, and it’s private. Use a placeholder instead." }
              ],
              best: 2
            },
            {
              prompt: "Your history project chat is 60 messages long, and the AI keeps mixing your old topic with your new one. Best move?",
              options: [
                { text: "Keep correcting it in the same chat", why: "Not the best. Every correction adds more clutter for it to reread." },
                { text: "Start fresh with a short brief of your decisions so far", why: "Best move. A clean window with only what matters stops the mix-ups." },
                { text: "Type your message in all capital letters", why: "Not the best. Shouting doesn’t clear the old topic out of its working memory." }
              ],
              best: 1
            },
            {
              prompt: "You’re starting a new chat to continue your science fair project. What should you bring?",
              options: [
                { text: "Nothing, since it remembers everything", why: "Not the best. A new chat usually starts empty. Some apps have memory features, but don’t count on them." },
                { text: "A copy of the entire old chat", why: "Not the best. That brings back all the clutter you were escaping." },
                { text: "A short brief: goal, decisions, what’s done, what’s next", why: "Best move. It gives the new chat exactly what matters, and you checked it first." }
              ],
              best: 2
            }
          ],
          summary: "The best moves weren’t about pasting more. They put the right things in the right place and left out the rest. And when a chat got cluttered, they started fresh."
        },
        aha: "The right context beats more context.",
        takeaways: [
          "The context window is the AI’s working memory: everything it can consider at once.",
          "Bring in what the job needs. Leave out clutter and anything private.",
          "More context can make answers worse. Put long documents first and your question last.",
          "Use one chat per task, and start fresh with a brief when a chat drifts."
        ],
        exercise: {
          title: "Write a fresh-start brief",
          time: "10 min",
          intro: "Use an AI tool your school allows, and never share personal information. No long chat yet? Write a brief by hand for any project you’re working on.",
          steps: [
            "Pick a long chat, or a project with several steps.",
            "Paste the prompt below at the end of that chat.",
            "Read the brief closely. Fix anything wrong or missing, and remove anything personal.",
            "Start a new chat, paste the brief, and ask your next question.",
            "Compare: did the fresh chat stay more focused?"
          ],
          prompt: "We’ve been working on [project] in this chat. Write a short brief I can paste into a new chat. Include my goal, the decisions we’ve made, what’s done, what’s left, and any rules I gave you. Keep it under 150 words, and leave out anything personal."
        },
        reflection: [
          "Think of a chat that went off track. What was cluttering its context?",
          "What would you put in a brief for your biggest project right now?"
        ],
        sources: ["src-claude-context-windows", "src-context-engineering", "src-liu-lost-middle", "src-claude-prompting", "src-claude-code-practices"],
        ember: {
          start: "My memory window only holds so much. Let’s pack it well!",
          aha: "The right pages, not every page. Nicely packed!"
        }
      }
    ],
    activity: null
  },

  questions: [
    // DRAFT: rewrite in our own words. All 12 questions were drafted by Claude Code (AI)
    // on 2026-11-30 from the cited sources and still need two students to review them.
    {
      id: "Q-DES-01",
      module: "description",
      lesson: "lesson-1",
      objective: "Tell product, process and performance description apart",
      competency: "description",
      difficulty: "medium",
      type: "concept",
      text: "Which best describes Process Description within the Description competency?",
      choices: [
        { id: "a", text: "Defining the output you want, including its format, audience and style", explanation: "Not quite. That’s Product Description: what you want back. Process Description is about how the AI gets there." },
        { id: "b", text: "Guiding how the AI should approach the task, such as the steps it should follow", explanation: "Correct. Process Description shapes the AI’s method, with lines like \"ask me questions first\" or \"use only my notes.\"" },
        { id: "c", text: "Setting how the AI should act with you, such as brief, encouraging or tough", explanation: "Not quite. That’s Performance Description: how the AI behaves toward you during the chat, not the method it uses on the task." },
        { id: "d", text: "Judging whether the AI’s reasoning and problem-solving approach actually worked", explanation: "Not quite. That’s Process Discernment, which evaluates the approach afterward. You describe when you ask, and you discern when you judge what came back." }
      ],
      answer: "b",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Description (Process Description)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-02",
      module: "description",
      lesson: "lesson-1",
      objective: "Use the colleague test to spot what your prompt is missing",
      competency: "description",
      difficulty: "easy",
      type: "scenario",
      text: "Marcus’s chemistry teacher allows AI for study help but not for writing lab reports. Before sending \"Make me a review sheet for the lab practical,\" Marcus shows the prompt to Ana, who missed last week. She asks, \"Which lab? The titration one? What do we have to do at each station?\" What do Ana’s questions tell Marcus?",
      choices: [
        { id: "a", text: "His prompt needs an expert role so the AI acts like a chemistry teacher", explanation: "Not quite. A role shapes tone and focus, but it can’t tell the AI which lab it is or what the practical tests. Those facts have to come from Marcus." },
        { id: "b", text: "Ana isn’t the AI, so her questions say little about how it will read the prompt", explanation: "Not quite. That’s the whole point of the colleague test: if a person with no context would be confused, the AI will be too." },
        { id: "c", text: "His prompt is too short, so a longer prompt will get him a better review sheet", explanation: "Not quite. Length isn’t the fix. \"Please make it really good\" adds words, but it answers none of Ana’s questions." },
        { id: "d", text: "The AI would have to guess those same answers, so they belong in his prompt", explanation: "Correct. The colleague test treats a classmate’s questions as a list of the AI’s guesses. Answering them in the prompt replaces guesses with facts." }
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
      lesson: "lesson-1",
      objective: "Build a request with a task, audience, context, constraints and format",
      competency: "description",
      difficulty: "easy",
      type: "exhibit",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "Make a one-page study guide on cell transport for 9th-grade biology, as a bulleted list." },
          { speaker: "AI", text: "Cell Transport Study Guide. Passive transport: diffusion, osmosis, facilitated diffusion. Active transport: protein pumps, endocytosis, exocytosis. Key terms: concentration gradient, ATP, selectively permeable membrane..." }
        ]
      },
      text: "Your biology teacher allows AI study guides. Your quiz tomorrow covers only osmosis, and you keep mixing up hypertonic and hypotonic. The reply is accurate but not much help. Which of the five parts did the prompt leave out?",
      choices: [
        { id: "a", text: "Context: what the quiz covers and what you keep getting wrong", explanation: "Correct. Context is the background the AI can’t see. Without it, the AI spread one page evenly across every topic instead of your weak spot." },
        { id: "b", text: "Audience: who the guide is for and at what level", explanation: "Not quite. \"9th-grade biology\" already names the audience. The reply’s level was fine; its focus was the problem." },
        { id: "c", text: "Format: what shape or layout the answer should take", explanation: "Not quite. \"A bulleted list\" already sets the format, and the reply followed it." },
        { id: "d", text: "Constraints: limits, like length, that the answer should follow", explanation: "Not quite. \"One-page\" is a constraint, and the reply kept to it. A tighter limit still wouldn’t tell the AI what to focus on." }
      ],
      answer: "a",
      source: { id: "src-claude-prompting", section: "Be clear and direct" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-04",
      module: "description",
      lesson: "lesson-1",
      objective: "Tell product, process and performance description apart",
      competency: "description",
      difficulty: "medium",
      type: "scenario",
      text: "Ms. Reyes allows AI feedback on English drafts but not AI-written sentences. Jalen asks for \"five bullet points of feedback on the argument in my 10th-grade persuasive essay.\" The reply follows that exactly, but every bullet opens with praise and softens each problem until it barely registers. Which added line best fixes this?",
      choices: [
        { id: "a", text: "\"Give me ten bullet points so you cover more of my argument.\"", explanation: "Not quite. That’s more Product Description, the size of the output. Ten gentle bullets would still bury the problems." },
        { id: "b", text: "\"Before you start, ask me what my thesis is supposed to be.\"", explanation: "Not quite. That’s Process Description, a change to how the AI works on the task. It can help, but it doesn’t change the soft manner that caused the miss." },
        { id: "c", text: "\"Be blunt, and push back on weak points instead of praising me.\"", explanation: "Correct. That’s Performance Description: how the AI should act with you. Jalen described only the product, so the AI picked its own gentle style." },
        { id: "d", text: "\"Rewrite my weakest paragraph so I can see a stronger version.\"", explanation: "Not quite. That asks for AI-written sentences, which Ms. Reyes doesn’t allow, and it swaps feedback for the AI’s own writing." }
      ],
      answer: "c",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Description (Performance Description)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-05",
      module: "description",
      lesson: "lesson-2",
      objective: "Break a big task into steps and ask AI to reason before it answers",
      competency: "description",
      difficulty: "easy",
      type: "concept",
      text: "Which best describes the think-first approach to prompting?",
      choices: [
        { id: "a", text: "Splitting a big job into stages, like draft, review and fix, that you check one at a time", explanation: "Not quite. That’s breaking a task into steps. You split the work across stages, while think-first is about the AI reasoning inside one answer." },
        { id: "b", text: "Asking the AI to question you about your goal before it starts working", explanation: "Not quite. That’s letting the AI interview you. It gathers context from you instead of reasoning through the problem." },
        { id: "c", text: "Giving the AI an expert role so it treats the problem more carefully", explanation: "Not quite. A role shapes tone and focus. It doesn’t add reasoning or knowledge." },
        { id: "d", text: "Asking the AI to work through its reasoning before it gives a final answer", explanation: "Correct. Think-first gives the AI room to reason through problems with several steps, and it shows you steps you can check. The steps can still be wrong, so test them." }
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
      lesson: "lesson-2",
      objective: "Use context, examples, constraints and format to shape an answer",
      competency: "description",
      difficulty: "hard",
      type: "exhibit",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "Make 8 flashcards on causes of the Civil War, like these. Front: Missouri Compromise. Back: It banned slavery north of a set line. Front: Fugitive Slave Act. Back: It made free states return people who escaped slavery. Front: Kansas-Nebraska Act. Back: It let settlers vote on slavery." },
          { speaker: "AI", text: "Front: Compromise of 1850. Back: It made California a free state. Front: Tariff of 1828. Back: It raised taxes on imports. Six more cards follow, all laws, and every back starts with \"It.\"" }
        ]
      },
      text: "Kayla’s history teacher allows AI-made flashcards for studying. She wanted a mix of laws, court cases and events, like the Dred Scott decision and John Brown’s raid. What most likely went wrong?",
      choices: [
        { id: "a", text: "Her examples weren’t marked off, so the AI mistook them for instructions", explanation: "Not quite. Labeling examples helps the AI tell them apart from instructions, but this AI clearly treated them as samples. The trouble is what the samples had in common." },
        { id: "b", text: "Her examples were too alike, so the AI copied patterns she never meant", explanation: "Correct. Anthropic’s guide says to vary examples so the AI doesn’t pick up unintended patterns. Three laws with \"It\" backs taught \"laws only, start with It.\" A law, a court case and an event would have shown the mix." },
        { id: "c", text: "She gave too few examples, so the AI ignored them and guessed a format", explanation: "Not quite. The AI followed her format closely. More examples that were just as alike would teach the same accidental pattern even harder." },
        { id: "d", text: "She left out a role, so the AI didn’t know to act like a history teacher", explanation: "Not quite. A role can shape tone, but it wouldn’t undo a pattern her examples taught." }
      ],
      answer: "b",
      source: { id: "src-claude-prompting", section: "Use examples effectively" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-07",
      module: "description",
      lesson: "lesson-2",
      objective: "Explain what a role changes, and what it doesn’t",
      competency: "description",
      difficulty: "medium",
      type: "scenario",
      text: "In AP Government, Mr. Okafor allows AI for brainstorming as long as every fact is checked in the textbook. Dev wants fewer factual slips about landmark court cases, so he starts his prompt with \"You are a Supreme Court historian.\" Based on the persona research in this unit, what should Dev expect?",
      choices: [
        { id: "a", text: "No reliable gain in accuracy, so he still checks each case in the textbook", explanation: "Correct. Researchers tested personas on more than 2,000 factual questions and found that adding one generally didn’t improve accuracy. A role is more text, not more knowledge." },
        { id: "b", text: "More accurate answers, because the role matches the subject he’s asking about", explanation: "Not quite. The study found a persona’s effect was largely unpredictable, and picking the right one in advance often worked no better than chance." },
        { id: "c", text: "Up-to-date case details, because the role gives the AI access to court records", explanation: "Not quite. A role doesn’t connect the AI to new sources. Only tools like search, or text you paste in, add information." },
        { id: "d", text: "Less accurate answers, because the role distracts the model from the facts", explanation: "Not quite. The research found no reliable gain, not a reliable loss. Roles can still help set tone and focus." }
      ],
      answer: "a",
      source: { id: "src-zheng-personas", section: "Abstract" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-08",
      module: "description",
      lesson: "lesson-2",
      objective: "Use context, examples, constraints and format to shape an answer",
      competency: "description",
      difficulty: "medium",
      type: "scenario",
      text: "Lena’s Spanish teacher lets students use AI to turn their own notes into slides. A classmate will hear the slides through a screen reader, so Lena’s prompt says, \"No abbreviations.\" The AI drops \"etc.\" but still uses \"&,\" arrows and emoji, which the screen reader reads aloud oddly. Which revision best follows this unit’s advice?",
      choices: [
        { id: "a", text: "\"NO ABBREVIATIONS AT ALL. This is really, truly important!\"", explanation: "Not quite. Capital letters add pressure, not information. The AI still wouldn’t know that symbols and emoji cause the same problem." },
        { id: "b", text: "\"No abbreviations, symbols, arrows, slashes or emoji of any kind.\"", explanation: "Not quite. A longer list of rules patches the cases you thought of. The next surprise, like a number range or a math sign, can still slip through." },
        { id: "c", text: "\"A screen reader will read these aloud, so use only words it can say.\"", explanation: "Correct. The reason tells the AI your goal. Anthropic’s guide notes that the AI can generalize from an explanation, so it can handle cases your rule never named." },
        { id: "d", text: "\"You are an accessibility expert. Use no abbreviations at all.\"", explanation: "Not quite. A role may shift the tone, but it doesn’t tell the AI who will hear the slides or why the rule exists." }
      ],
      answer: "c",
      source: { id: "src-claude-prompting", section: "Add context to improve performance" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-09",
      module: "description",
      lesson: "lesson-3",
      objective: "Choose what to put in the context and what to leave out",
      competency: "description",
      difficulty: "medium",
      type: "concept",
      text: "What separates context engineering from prompt engineering?",
      choices: [
        { id: "a", text: "Prompt engineering writes the instruction; context engineering curates everything else the AI sees", explanation: "Correct. Anthropic’s engineers describe context engineering as curating all the information in the window, like documents, examples and earlier turns, not just the instruction." },
        { id: "b", text: "Context engineering means adding as much background as you possibly can to each prompt you send", explanation: "Not quite. That’s the trap this unit warns about. Context engineering aims for the smallest set of information that gets the job done." },
        { id: "c", text: "Prompt engineering happens in a chat; context engineering means retraining the model on new data", explanation: "Not quite. Retraining changes what the model learned. Context engineering works only with what’s in the window right now." },
        { id: "d", text: "Context engineering is the app’s memory feature, which saves facts from your earlier chats for you", explanation: "Not quite. A memory feature is one way text can enter the window. Context engineering is the skill of deciding what goes in." }
      ],
      answer: "a",
      source: { id: "src-context-engineering", section: "Context engineering vs. prompt engineering" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-10",
      module: "description",
      lesson: "lesson-3",
      objective: "Explain why more context isn’t always better, and where to put your question",
      competency: "description",
      difficulty: "hard",
      type: "concept",
      text: "Which best describes the \"lost in the middle\" finding about long inputs?",
      choices: [
        { id: "a", text: "As the total amount of text grows, a model’s recall gets worse across the whole window", explanation: "Not quite. That’s context rot, a related idea about how much text there is. Lost in the middle is about where the information sits." },
        { id: "b", text: "Models used information best at the start or end of a long input, worst in the middle", explanation: "Correct. Liu and colleagues found this pattern even in models built for long inputs, so a detail buried mid-document is the easiest to miss." },
        { id: "c", text: "When a chat gets too long, the app drops or summarizes the oldest messages first", explanation: "Not quite. That’s how some apps manage a full window. It’s about what gets removed, not how well the model uses the text that stays." },
        { id: "d", text: "Putting long documents first and your question last makes the answers better", explanation: "Not quite. That’s related advice from Anthropic’s prompting guide. The study measured where models found relevant information in a long input, not where to put your question." }
      ],
      answer: "b",
      source: { id: "src-liu-lost-middle", section: "Abstract" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-11",
      module: "description",
      lesson: "lesson-3",
      objective: "Restart a drifting chat with a short brief",
      competency: "description",
      difficulty: "medium",
      type: "scenario",
      text: "Priya’s teacher allows AI for planning history projects, not for writing them. Thirty messages into one chat, Priya switched her topic from the Dust Bowl to the Harlem Renaissance. She has corrected the AI twice, yet it keeps suggesting Dust Bowl sources. What is the most likely cause?",
      choices: [
        { id: "a", text: "The AI saved the Dust Bowl into its training, so it can’t unlearn the topic", explanation: "Not quite. Chatting doesn’t retrain the model. The old topic lives in this conversation, not in what the model learned." },
        { id: "b", text: "The window filled up, so her newest messages about the new topic were dropped", explanation: "Not quite. When apps trim a long chat, they drop or summarize the oldest messages, not the newest. Her corrections are still there." },
        { id: "c", text: "Her corrections weren’t forceful enough, so one in capital letters will fix it", explanation: "Not quite. Each correction is one more message in a chat already full of the old topic and failed fixes. Anthropic’s advice is to stop after two." },
        { id: "d", text: "Every earlier Dust Bowl message is still in context and is reread every turn", explanation: "Correct. The whole chat goes back in with every message, so the old topic keeps competing. A fresh chat with a short brief of the new topic clears it out." }
      ],
      answer: "d",
      source: { id: "src-claude-code-practices", section: "Steer the session" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-12",
      module: "description",
      lesson: "lesson-3",
      objective: "Explain why more context isn’t always better, and where to put your question",
      competency: "description",
      difficulty: "hard",
      type: "exhibit",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "What does the author say caused the mill town’s decline? [About 30 pages of a report on the town are pasted here, after the question.]" },
          { speaker: "AI", text: "The author argues that the decline came mainly from automation, which replaced most of the mill jobs during the 1980s." }
        ]
      },
      text: "Mateo’s English teacher allows AI for studying a reading, but every claim in his essay must be backed by a line from the text. The reply sounds sure, but Mateo can’t find automation mentioned anywhere he looks. Which change to his prompt would help most?",
      choices: [
        { id: "a", text: "Paste two related articles as well, so the AI has more evidence to draw from", explanation: "Not quite. More text spreads the AI’s attention thinner and gives it more places to mix up sources. Grounding is the problem, not too little material." },
        { id: "b", text: "Move the question into the middle of the report, right beside the part about jobs", explanation: "Not quite. Details in the middle of a long input are the most likely to be missed, so a question buried there is easier to lose." },
        { id: "c", text: "Put the report first and the question last, and ask for quotes before the answer", explanation: "Correct. Anthropic’s guide advises long documents first, the question last and quotes before the answer. Then Mateo can find each quote in the report himself." },
        { id: "d", text: "Start with \"You are an English professor who has read this report closely\"", explanation: "Not quite. Saying it read closely doesn’t make it so. A role shapes tone and focus, but it can’t point Mateo to the lines behind the answer." }
      ],
      answer: "c",
      source: { id: "src-claude-prompting", section: "Long context prompting" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    // DRAFT: our words. Challenge round (challenge: true): 3 harder questions drafted by Claude Code (AI) on 2026-11-30. The quiz never draws them; they stay review: "draft" until two teammates review each one.
    {
      id: "Q-DES-C1",
      module: "description",
      lesson: "lesson-1",
      objective: "Use the colleague test to find gaps a five-part checklist can miss",
      competency: "description",
      difficulty: "hard",
      type: "exhibit",
      challenge: true,
      text: "Your chemistry teacher allows AI review sheets for studying. You check this prompt against the five parts of a request, and each one seems to be there. Then you try the colleague test. What is the real problem?",
      exhibit: {
        kind: "prompt",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "Make a review sheet for our chemistry quiz, for the students in my class. Focus on what we did in lab on Tuesday, since that’s what I keep getting wrong. Keep it the same length as the last one, and use the format my teacher likes." }
        ]
      },
      choices: [
        { id: "a", text: "It names each of the five parts, so if the reply is weak, the AI is at fault, not the prompt", explanation: "Not quite. Naming a part isn’t the same as filling it in. A checklist can look complete while the facts behind it are still missing." },
        { id: "b", text: "It leaves out process and performance, so adding \"go step by step\" and \"be brief\" fixes it", explanation: "Not quite. Those lines change how the AI works and talks with you. It still couldn’t see Tuesday’s lab, the last review sheet or the format your teacher likes." },
        { id: "c", text: "Its context, length and format point to things the AI can’t see, so it would have to guess", explanation: "Correct. A classmate who missed the week would ask: What did you do on Tuesday? How long was the last sheet? What format? Even \"students in my class\" hides the level. Spell each one out, or paste it in." },
        { id: "d", text: "Its parts aren’t labeled, so adding headings like \"Task:\" and \"Format:\" would make them clear", explanation: "Not quite. Labels organize what’s already there, but they add no new facts. The AI still wouldn’t know what happened in Tuesday’s lab." }
      ],
      answer: "c",
      source: { id: "src-claude-prompting", section: "Be clear and direct" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-C2",
      module: "description",
      lesson: "lesson-2",
      objective: "Match the fix to the cause when a role and think-first miss the format",
      competency: "description",
      difficulty: "hard",
      type: "scenario",
      challenge: true,
      text: "Your history teacher lets students use AI to make practice questions for studying. The real tests use short questions about a quoted source. Try 1: \"You are an award-winning history teacher. Write 5 practice questions on the New Deal.\" You get five long essay prompts. Try 2 adds \"Think step by step before you write.\" You get five more essay prompts. What should try 3 change?",
      choices: [
        { id: "a", text: "Paste in one of your class’s short source questions, labeled as an example of the format you want", explanation: "Correct. Neither try showed the AI what your teacher’s questions look like. A role sets tone, and thinking first helps with reasoning, but an example shows the format directly." },
        { id: "b", text: "Make the role sharper, like \"a teacher with 30 years of New Deal experience,\" so it knows the style", explanation: "Not quite. A role shapes tone and focus, not format. A longer title still doesn’t show the AI what a short source question looks like." },
        { id: "c", text: "Ask it to think even harder, since a second round of careful reasoning can catch what the first missed", explanation: "Not quite. Thinking first helps on problems with several steps. The AI was never shown the format, so more thinking just gives you more careful essay prompts." },
        { id: "d", text: "Add a limit like \"under 20 words per question,\" since the length of the questions is what went wrong", explanation: "Not quite. A limit would make the questions shorter, but they still wouldn’t work from a quoted source. An example shows both the length and the shape." }
      ],
      answer: "a",
      source: { id: "src-claude-prompting", section: "Use examples effectively" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DES-C3",
      module: "description",
      lesson: "lesson-3",
      objective: "Check a fresh-start brief before you paste it into a new chat",
      competency: "description",
      difficulty: "hard",
      type: "exhibit",
      challenge: true,
      text: "Your science teacher allows AI for planning a science fair project, not for writing the report. Forty messages in, you switched from three plant groups to two, because you have just 10 pots. The chat has started to drift, so you ask for a brief. What should you do next?",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "Write a short brief I can paste into a new chat. Include my goal, the decisions we made, what’s done and what’s next." },
          { speaker: "AI", text: "Goal: test whether music changes how fast bean plants grow. Decisions: 3 groups of 5 plants (classical, rock and no music), measured every 2 days. Done: seeds planted, speaker set up. Next: write the hypothesis and build the data table." }
        ]
      },
      choices: [
        { id: "a", text: "Paste it as is, then correct the group count in the new chat if the AI brings it up later", explanation: "Not quite. The new chat will treat the brief as true and plan around three groups. Fixing it first keeps the old decision from coming back." },
        { id: "b", text: "Paste the whole old chat instead, so the new chat can see when and why you changed the plan", explanation: "Not quite. That brings back the clutter you were escaping, and the switch would sit in the middle of 40 messages, where details are easiest to miss." },
        { id: "c", text: "Stay in the old chat, since a brief with a mistake shows that starting fresh won’t stop the drift", explanation: "Not quite. The brief is a draft for you to check, not proof that a fresh start fails. One fix makes it ready to use." },
        { id: "d", text: "Fix the brief to say two groups of 5, then paste it, since the new chat works from what it says", explanation: "Correct. A summary can keep the wrong details or drop the right ones, so read it before you use it. A new chat usually starts with just what you give it, so the brief needs to be right." }
      ],
      answer: "d",
      source: { id: "src-context-engineering", section: "Context engineering for long-horizon tasks: Compaction" },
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
      url: "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents",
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
