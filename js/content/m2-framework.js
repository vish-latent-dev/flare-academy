// m2-framework.js: Module 2, The AI Fluency Framework. Three lessons on what
// AI fluency is, the three ways to work with AI (Automation, Augmentation and
// Agency), and the 4Ds with their 12 parts, plus the module's 8 quiz questions.
// Loads after js/curriculum.js and js/sources.js (see the load order there).
// DRAFT: rewrite in our own words
registerModule({
  module: {
    id: "framework",
    number: 2,
    track: "A",
    competency: null,
    title: "The AI Fluency Framework",
    tagline: "AI tools keep changing, but the skills to use them well don't.",
    objective: "By the end of this module, you can explain AI fluency, its three modes and its 4Ds.",
    badge: { id: "framework-finder", name: "Framework Finder" },
    lessons: [
      {
        id: "lesson-1",
        title: "Fluency, not tricks",
        topic: "What AI fluency means",
        minutes: 10,
        competency: null,
        objectives: [
          "Define AI fluency in your own words.",
          "Explain what effective, efficient, ethical and safe mean for AI use at school.",
          "Tell a short-lived trick from a skill that lasts.",
          "Name the four skills of the AI Fluency Framework."
        ],
        belief: "Being good with AI means knowing the best prompt tricks.",
        bet: {
          question: "A brand-new AI model comes out next month. Which of these will still help you most?",
          choices: ["A secret phrase that worked on the old model", "Knowing what you need and checking what you get", "Knowing where the old app kept its buttons"],
          result: "Only the skill carries over to any tool. Tricks and button knowledge belong to one version, so they can stop working when it changes."
        },
        sections: [
          {
            heading: "What AI fluency means",
            body: [
              "AI fluency means working with AI well in four ways at once: effectively, efficiently, ethically and safely. It blends what you can do, what you know, what you notice and what you value. That mix helps you keep up as AI tools change.",
              "Notice the word \"with.\" Fluency isn't pressing a button and taking whatever comes out. It's working alongside AI while you stay in charge of the goal, the judgment and the result."
            ],
            visual: {
              type: "grid",
              caption: "Four tests of fluent AI use",
              layout: "checks",
              alt: "Four tiles. Effective: the result actually meets your goal. Efficient: it saves real time and effort. Ethical: it's honest and follows your class rules. Safe: it protects you and others from harm.",
              tiles: [
                { label: "Effective", note: "The result actually meets your goal" },
                { label: "Efficient", note: "It saves real time and effort, not just clicks" },
                { label: "Ethical", note: "It's honest and follows your class rules" },
                { label: "Safe", note: "It protects you and others from harm" }
              ]
            },
            check: {
              question: "You use AI to make flashcards in five minutes, but half the definitions are wrong. Which test of fluency failed most clearly?",
              choices: [
                { text: "Efficient", why: "It was fast, so speed wasn't the main problem. Fast and wrong still misses the goal." },
                { text: "Effective", why: "Wrong flashcards don't meet your goal of studying correct facts. Speed doesn't matter if the result fails." },
                { text: "Safe", why: "Nobody was put at risk. The problem is that the flashcards don't do their job." }
              ],
              answer: 1
            }
          },
          {
            heading: "Tricks expire. Skills transfer.",
            body: [
              "You've probably seen tips like \"start every prompt with this magic phrase.\" Some tricks work for a while. But they're tied to one tool or one model version. When the tool updates, the trick may stop working or stop mattering.",
              "Skills are different. Knowing your goal, explaining what you need, checking the answer and owning the result work in any tool. They worked before chatbots, too. A good partner on a group project uses the very same skills.",
              "That's why the AI Fluency course teaches a framework, not a list of hacks. Tools and models will keep changing. The habits of thinking underneath them stay useful."
            ],
            visual: {
              type: "columns",
              caption: "What changes and what lasts",
              alt: "Two columns. Breaks when tools change: magic phrases for one model, where one app keeps its buttons, and facts about one model version. Lasts across tools: knowing your goal, describing what you need, checking what you get, and taking responsibility for what you share.",
              columns: [
                { label: "Breaks when tools change", points: ["Magic phrases for one model", "Where one app keeps its buttons", "Facts about one model version that go out of date"] },
                { label: "Lasts across tools", points: ["Knowing your goal before you start", "Describing what you need clearly", "Checking what you get", "Taking responsibility for what you share"] }
              ]
            },
            check: {
              question: "A video promises that one secret phrase makes any AI write perfect essays. What's the fluent response?",
              choices: [
                { text: "Use the phrase on every assignment from now on.", why: "Even if it helps today, it's tied to one tool. It also skips the real work: your goal, clear details and checking." },
                { text: "Give up on AI, since tricks don't work.", why: "The point isn't that AI is useless. It's that skills matter more than tricks." },
                { text: "Test it if you like, but rely on clear instructions and checking the result.", why: "A phrase can't replace knowing what you need and judging what you get. Those skills work with any tool." }
              ],
              answer: 2
            }
          },
          {
            heading: "You stay in charge",
            body: [
              "AI is changing fast, and it's showing up in school, jobs and everyday apps. A fluent user doesn't just get answers faster. They decide when AI should help, and when to do the work themselves.",
              "The AI Fluency Framework names four skills for this, called the 4Ds: Delegation, Description, Discernment and Diligence. Lesson 2.3 explores each one. For now, notice that each one is a question you ask yourself."
            ],
            visual: {
              type: "grid",
              caption: "The four skills of AI fluency, as questions",
              alt: "Four colored tiles. Delegation: should AI help with this, and how? Description: how do I tell AI what I need? Discernment: is what AI gave me any good? Diligence: am I using and sharing this responsibly?",
              tiles: [
                { label: "Delegation", note: "Should AI help with this, and how?", tone: "delegation" },
                { label: "Description", note: "How do I tell AI what I need?", tone: "description" },
                { label: "Discernment", note: "Is what AI gave me any good?", tone: "discernment" },
                { label: "Diligence", note: "Am I using and sharing this responsibly?", tone: "diligence" }
              ]
            },
            callout: {
              kind: "tip",
              text: "Fluency works like a language. A phrasebook gets you through one conversation. Fluency lets you handle conversations you've never had before."
            }
          }
        ],
        tryIt: {
          engine: "sort",
          title: "Breaks or lasts?",
          instructions: "Sort each tip. Does it break when tools change, or does it last across tools?",
          label: "",
          look: "cards",
          bins: [
            { id: "breaks", label: "Breaks when tools change" },
            { id: "lasts", label: "Lasts across tools" }
          ],
          cards: [
            { text: "Typing \"you are a genius\" at the start of every prompt", bin: "breaks", why: "It adds no real information. Whatever it did for one model may do nothing for the next." },
            { text: "Saying who the answer is for and what format you need", bin: "lasts", why: "Any helper, human or AI, does better when it knows the audience and format." },
            { text: "Memorizing where one chatbot hides its settings menu", bin: "breaks", why: "Useful today, but app layouts change with updates. It doesn't carry over to other tools." },
            { text: "Checking a key fact in a source you can open", bin: "lasts", why: "Any AI can be wrong, so checking works on every tool and every version." },
            { text: "Deciding if a task is for learning or just for finishing", bin: "lasts", why: "This choice comes before any tool. It decides whether AI should help at all." },
            { text: "Copying a viral \"perfect essay\" prompt from social media", bin: "breaks", why: "It skips knowing your own goal and checking the result. It may also break your class rules." },
            { text: "Knowing that one model version is bad at math", bin: "breaks", why: "Facts about one version go out of date when the next one arrives. Checking the math yourself is what lasts." },
            { text: "Telling your teacher how you used AI on an assignment", bin: "lasts", why: "Honesty about AI's role matters no matter which tool you used." }
          ],
          summary: "Everything that lasted was a way of thinking: knowing your goal, describing, checking and being honest. Everything that broke was tied to one tool or version. That's the difference between tricks and fluency."
        },
        aha: "Tricks break when tools change. Skills come with you.",
        takeaways: [
          "AI fluency means working with AI effectively, efficiently, ethically and safely.",
          "Tricks are tied to one tool or version, so they expire.",
          "Skills like knowing your goal and checking results work with any tool.",
          "The framework's four skills are Delegation, Description, Discernment and Diligence."
        ],
        exercise: {
          title: "Put a prompt tip to the test",
          time: "10 min",
          intro: "Find out whether a popular tip is a trick or a skill. Use an AI tool your school allows, and never share personal information.",
          steps: [
            "Send Prompt A from below in a new chat. It uses only a \"magic\" opener.",
            "Send Prompt B in a different new chat. It gives clear information instead.",
            "Compare the two answers. Which one fits a 9th grader's quiz prep better, and why?",
            "Write one sentence: was the magic opener a trick or a skill?"
          ],
          prompt: "Prompt A: You are the world's greatest genius. Explain the water cycle.\n\nPrompt B: I'm in 9th grade and have a quiz on the water cycle on Friday. Explain it in four short steps, with one everyday example for each step. Then ask me one question to check my understanding."
        },
        reflection: [
          "Think of a prompt tip you've heard. Would it still work on a different AI tool?",
          "Which test of fluency (effective, efficient, ethical or safe) do you think students skip most often?"
        ],
        sources: ["src-aif-terms", "src-aif-course", "src-aif-students"],
        ember: {
          start: "Some tips break when tools change. Some last. Let's sort them!",
          aha: "Tricks fade. Skills fly with you!"
        }
      },
      {
        id: "lesson-2",
        title: "Three ways to work with AI",
        topic: "Automation, Augmentation and Agency",
        minutes: 12,
        competency: null,
        objectives: [
          "Define Automation, Augmentation and Agency.",
          "Sort school tasks into the mode that fits them.",
          "Explain why more AI independence needs more setup and checking.",
          "Show how one project can use all three modes."
        ],
        belief: "Using AI just means asking it to do the task for you.",
        bet: {
          question: "You and an AI trade ideas back and forth to find a science fair question. Who's doing the work?",
          choices: ["The AI", "Me", "Both of us, together"],
          result: "Both of you. That's augmentation: thinking together. Handing a task over is only one of three ways to work with AI."
        },
        sections: [
          {
            heading: "Three modes: who does what?",
            body: [
              "The AI Fluency Framework describes three ways people and AI work together. They differ in who decides what happens, and how much the AI does on its own. Knowing which mode you're in tells you what your job is.",
              "The modes aren't levels where one is better. Each fits different tasks. A fluent user picks the mode on purpose, task by task."
            ],
            visual: {
              type: "columns",
              caption: "The three modes side by side",
              pairing: "contrast",
              alt: "Three columns. Automation: you define the task exactly, AI carries it out, you check the result. Augmentation: you and AI think together, ideas go back and forth, both shape the result. Agency: you set up AI's knowledge and rules, AI acts on its own later, you check in and stay responsible.",
              columns: [
                { label: "Automation", points: ["You define the task exactly", "AI carries it out", "You check the result"] },
                { label: "Augmentation", points: ["You and AI think together", "Ideas go back and forth", "Both of you shape the result"] },
                { label: "Agency", points: ["You set up AI's knowledge and rules", "AI acts on its own, later", "You check in and stay responsible"] }
              ]
            }
          },
          {
            heading: "Automation and augmentation",
            body: [
              "In automation, you tell the AI exactly what to do, and it does it. Turn these notes into a bulleted list. Convert this recipe to grams. Fix the spelling in my paragraph. The task is clear, and you can easily check the result.",
              "In augmentation, you and AI work as thinking partners. You brainstorm, it pushes back, and you refine. There's back-and-forth, and both of you contribute to the outcome.",
              "For learning, augmentation usually matters most. The point of schoolwork is to grow your own skills. When AI thinks with you instead of for you, the learning stays yours."
            ],
            callout: {
              kind: "example",
              text: "Automation: \"Make my notes into a table.\" Augmentation: \"Ask me questions about my essay's argument, one at a time, and point out weak spots.\""
            },
            check: {
              question: "AI quizzes you on vocabulary. Then you talk through the words you missed and invent memory tricks together. Which mode is this?",
              choices: [
                { text: "Automation", why: "It's more than one handed-off task. You're going back and forth, and both of you shape the result." },
                { text: "Augmentation", why: "You and AI are working together in back-and-forth turns. That's a thinking partnership." },
                { text: "Agency", why: "You didn't set the AI up to act on its own later. You're working with it live." }
              ],
              answer: 1
            }
          },
          {
            heading: "Agency: setting AI up to act for you",
            body: [
              "In agency, you set AI up ahead of time to do future work for you on its own. Instead of giving exact steps, you shape its knowledge and how it should behave. Then it handles tasks by itself, sometimes dealing with other people or other AI.",
              "Picture a club that sets up an AI helper to answer new members' questions. The club gives it facts and rules. After that, it replies by itself, to people the club never sees.",
              "More independence means more setup and more checking. Give it only the information and access it needs. Test it before it goes live. Plan when a human checks in, because you're still responsible for what it does."
            ],
            visual: {
              type: "spectrum",
              caption: "Our team's picture of how independently AI acts in each mode",
              alt: "A line from \"You direct each step\" on the left to \"AI acts on its own\" on the right. Automation sits near the left, augmentation in the middle, and agency near the right.",
              left: "You direct each step",
              right: "AI acts on its own",
              marks: [
                { label: "Automation", at: 15 },
                { label: "Augmentation", at: 50 },
                { label: "Agency", at: 85 }
              ]
            },
            check: {
              question: "A teacher sets up an AI study helper with the unit's notes and rules. Each night, it quizzes students while the teacher is away. What should the teacher do first?",
              choices: [
                { text: "Test it with sample questions and plan regular check-ins.", why: "More independence needs more checking. Testing first and checking in later catches problems early." },
                { text: "Nothing. Once it's set up, the AI is responsible.", why: "In agency, the person who set it up stays responsible. Letting it run alone doesn't hand that off." },
                { text: "Give it access to students' grades, just in case.", why: "Extra access adds risk without helping the job. Give only what the task needs." }
              ],
              answer: 0
            }
          },
          {
            heading: "One project, all three modes",
            body: [
              "Modes describe tasks, not people. One project can use all three. In a science fair project, you might brainstorm your question with AI as a partner. You might have it format your bibliography. Your team might set up a helper that drafts deadline reminders.",
              "Every mode still needs the same four skills. You decide what to hand off, describe it clearly, check the result and take responsibility. The modes change how you use those skills, not whether you need them."
            ],
            visual: {
              type: "flow",
              caption: "A science fair project that uses all three modes",
              alt: "Four steps from left to right. Brainstorm the question: augmentation, thinking it through together. Run the experiment: you, because the learning is in doing it. Format the bibliography: automation, a clear and checkable task. Deadline reminders: agency, set up once and checked weekly.",
              steps: [
                { label: "Brainstorm the question", note: "Augmentation: think it through together" },
                { label: "Run the experiment", note: "You: the learning is in doing it" },
                { label: "Format the bibliography", note: "Automation: a clear, checkable task" },
                { label: "Deadline reminders", note: "Agency: set it up once, check it weekly" }
              ]
            }
          }
        ],
        tryIt: {
          engine: "sort",
          title: "Which mode is it?",
          instructions: "Sort each school situation into the mode it shows.",
          label: "",
          look: "cards",
          bins: [
            { id: "automation", label: "Automation" },
            { id: "augmentation", label: "Augmentation" },
            { id: "agency", label: "Agency" }
          ],
          cards: [
            { text: "You ask AI to turn your typed notes into a bulleted list.", bin: "automation", why: "You defined the task, and AI carried it out. Your job is to check the list." },
            { text: "You and AI trade ideas to narrow down a science fair question.", bin: "augmentation", why: "You're thinking together, and both of you shape the final question." },
            { text: "You debate your essay's argument with AI, and it pushes back as you revise.", bin: "augmentation", why: "Back-and-forth where both sides contribute. You stay the author." },
            { text: "Your club sets up an AI helper with facts and rules. It answers new members' questions on its own.", bin: "agency", why: "You configured it once. Now it acts on your behalf, even with people you never see." },
            { text: "You ask AI to convert a recipe from cups to grams.", bin: "automation", why: "A clear, specific instruction with a result you can check." },
            { text: "You work through a confusing chemistry idea with AI, one question at a time.", bin: "augmentation", why: "You and AI build understanding together. The learning stays yours." },
            { text: "You set up an assistant that checks your team calendar each week and drafts reminders for you to approve.", bin: "agency", why: "It works on its own each week, based on rules you set. Your approval is the human check-in." },
            { text: "You ask AI to fix the spelling in a paragraph you wrote.", bin: "automation", why: "One defined task, carried out as instructed." },
            { text: "A teacher sets up a practice tutor with unit notes and rules. It helps students each night by itself.", bin: "agency", why: "The teacher shaped its knowledge and behavior. Now it works with students independently." }
          ],
          summary: "Automation: AI carries out a task you define. Augmentation: you think together. Agency: you set AI up to act on its own. The more independently AI acts, the more setup and checking it needs."
        },
        aha: "AI can do it, help you do it, or act for you.",
        takeaways: [
          "Automation: you define a task and AI carries it out.",
          "Augmentation: you and AI think together, and both shape the result.",
          "Agency: you set up AI's knowledge and rules so it can act on its own.",
          "For learning, augmentation usually helps most, because you still do the thinking.",
          "The more AI acts on its own, the more setup and checking it needs."
        ],
        exercise: {
          title: "Map your week",
          time: "10 min",
          intro: "Spot the three modes in your own schoolwork. Use an AI tool your school allows, follow your teachers' AI rules, and never share personal information.",
          steps: [
            "List three school tasks you have this week.",
            "For each one, write the mode that fits: automation, augmentation, agency, or no AI at all. Add one reason.",
            "Pick one task where AI is allowed and augmentation fits. Paste the prompt below and fill in your task.",
            "After a few turns, ask yourself who did the thinking. Write one sentence about it."
          ],
          prompt: "I'm working on [describe your task]. Don't do it for me. Act as a thinking partner: ask me one question at a time to help me sharpen my ideas, and point out when my reasoning is weak."
        },
        reflection: [
          "Which mode do you use most right now? Is it the best fit for learning?",
          "If you set up an AI helper for a club, what rules would you give it, and how would you check on it?"
        ],
        sources: ["src-aif-terms", "src-aif-framework", "src-aif-course", "src-aif-students"],
        ember: {
          start: "Do it, think together, or act for you? Let's sort some tasks.",
          aha: "Three ways to work with AI. You pick the right one!"
        }
      },
      {
        id: "lesson-3",
        title: "The 4Ds",
        topic: "Delegation, Description, Discernment and Diligence",
        minutes: 18,
        competency: null,
        objectives: [
          "Explain what each of the 4Ds means and the question it asks.",
          "Name and explain the three parts of each D.",
          "Use the Description–Discernment loop to improve an AI result.",
          "Explain why the 4Ds stay useful as AI models improve."
        ],
        belief: "Being good with AI just means writing good prompts.",
        bet: {
          question: "Your AI-assisted lab summary had a wrong number in it, and you turned it in. Where did things go wrong?",
          choices: ["The prompt wasn't good enough", "Nobody checked the answer before it was shared", "It could be any step: deciding, describing, checking or owning it"],
          result: "A better prompt might have helped. But the number got through because nobody checked it or stood behind it. Prompting is only one of four skills."
        },
        sections: [
          {
            heading: "Four skills, four questions",
            body: [
              "The AI Fluency Framework names four competencies, called the 4Ds. Each one blends things you can do, know and care about. They connect, and they apply in all three modes: automation, augmentation and agency.",
              "Delegation means choosing your goal, then deciding if, when and how AI should help. Description means clearly telling AI what you need. Discernment means judging whether what AI gives you is actually useful. Diligence means being responsible for how you use AI and what you do with its work.",
              "Prompting is just one part of Description. The other three Ds happen before, after and around the prompt. That's why great prompts alone don't make someone fluent."
            ],
            visual: {
              type: "grid",
              caption: "The 4Ds at a glance",
              alt: "Four colored tiles. Delegation: decide whether, when and how AI should help. Description: tell AI clearly what you need. Discernment: judge whether the output and behavior are any good. Diligence: take responsibility for how you use and share AI work.",
              tiles: [
                { label: "Delegation", note: "Decide whether, when and how AI should help", tone: "delegation" },
                { label: "Description", note: "Tell AI clearly what you need", tone: "description" },
                { label: "Discernment", note: "Judge whether the output and behavior are any good", tone: "discernment" },
                { label: "Diligence", note: "Take responsibility for how you use and share AI work", tone: "diligence" }
              ]
            },
            check: {
              question: "You check whether an AI's summary of a news article left out anything important. Which D are you using?",
              choices: [
                { text: "Delegation", why: "Delegation is deciding whether and how to use AI. Here, you're judging something it already produced." },
                { text: "Diligence", why: "Diligence is about responsibility for using and sharing AI work. Judging the quality itself is Discernment." },
                { text: "Discernment", why: "Judging whether an output is accurate and complete is Discernment." }
              ],
              answer: 2
            }
          },
          {
            heading: "Delegation and Description: before and while you ask",
            body: [
              "Delegation has three parts. Problem awareness: understand your goal and what \"good\" looks like before you bring AI in. Platform awareness: know what different AI tools can and can't do. Task delegation: split the work so you and AI each do what you do best.",
              "Description has three parts too. Product description: the result you're after, like its format, who it's for and its style. Process description: the way you want the AI to work, like steps in order. Performance description: how it should behave while you work together, like short or thorough, tough or gentle.",
              "AI can't read your mind. Each part you leave out is something it has to guess."
            ],
            visual: {
              type: "grid",
              caption: "The three parts of Delegation and of Description",
              alt: "Six tiles. Three in the Delegation color: problem awareness, platform awareness and task delegation. Three in the Description color: product description, process description and performance description. Each tile shows the question that part asks.",
              tiles: [
                { label: "Problem awareness", note: "What's my goal, and what does good look like?", tone: "delegation" },
                { label: "Platform awareness", note: "Which tool fits, and what are its limits?", tone: "delegation" },
                { label: "Task delegation", note: "Which parts do I do, and which does AI?", tone: "delegation" },
                { label: "Product description", note: "What should the result be: format, audience, style?", tone: "description" },
                { label: "Process description", note: "How should the AI approach it, step by step?", tone: "description" },
                { label: "Performance description", note: "How should it act with me: brief or detailed, tough or kind?", tone: "description" }
              ]
            },
            callout: {
              kind: "example",
              text: "One request, all three parts of Description. Product: \"Make 10 flashcards on cell parts for 9th grade.\" Process: \"Start with the easiest term.\" Performance: \"Quiz me one at a time, and be honest when I'm wrong.\""
            },
            check: {
              question: "Before a history project, you check whether your school's allowed AI tool can read the PDF your teacher shared. Which part of Delegation is this?",
              choices: [
                { text: "Problem awareness", why: "Problem awareness is about understanding your goal. Here, you're checking what a tool can do." },
                { text: "Task delegation", why: "Task delegation splits the work between you and AI. This step is about the tool's abilities." },
                { text: "Platform awareness", why: "Knowing what a specific AI tool can and can't do is platform awareness." }
              ],
              answer: 2
            }
          },
          {
            heading: "Discernment and Diligence: after and around",
            body: [
              "Discernment mirrors Description. Product discernment: is the output accurate, fitting, logical and on topic? Process discernment: did the AI reason well, or did it skip steps and make logic errors? Performance discernment: did it behave the way you needed during the conversation?",
              "Diligence has three parts as well. Creation diligence: choose AI tools, and how you use them, with care. Transparency diligence: tell the people who should know how AI helped. Deployment diligence: check and stand behind anything you use or share.",
              "The first three Ds mostly make AI work well. Diligence makes sure it's also ethical and safe. Expectations differ between classes, clubs and jobs, so learn the rules of each setting."
            ],
            visual: {
              type: "grid",
              caption: "The three parts of Discernment and of Diligence",
              alt: "Six tiles. Three in the Discernment color: product, process and performance discernment. Three in the Diligence color: creation, transparency and deployment diligence. Each tile shows the question that part asks.",
              tiles: [
                { label: "Product discernment", note: "Is the result accurate, relevant and on target?", tone: "discernment" },
                { label: "Process discernment", note: "Did it reason well, or skip steps and assume?", tone: "discernment" },
                { label: "Performance discernment", note: "Did it act the way I needed?", tone: "discernment" },
                { label: "Creation diligence", note: "Did I choose the tool and my inputs with care?", tone: "diligence" },
                { label: "Transparency diligence", note: "Am I honest about AI's role?", tone: "diligence" },
                { label: "Deployment diligence", note: "Did I check what I share, and will I stand behind it?", tone: "diligence" }
              ]
            },
            callout: {
              kind: "tip",
              text: "A diligence statement is a short note on your work. It names the AI tool and what it helped with. It also says you checked the result and take responsibility for it."
            },
            check: {
              question: "You asked an AI for tough feedback on your essay. Instead, it praises every line and calls the essay perfect. Which kind of Discernment should kick in?",
              choices: [
                { text: "Performance discernment", why: "You asked for tough feedback and got flattery. Judging whether its behavior fits your needs is performance discernment." },
                { text: "Product discernment", why: "You could question its claim that the essay is perfect. But the bigger problem is behavior: it isn't acting the way you asked." },
                { text: "Process discernment", why: "Process is about its reasoning steps. Here, its style of feedback is what fails your needs." }
              ],
              answer: 0
            }
          },
          {
            heading: "How the four connect",
            body: [
              "The 4Ds aren't a checklist you run once. Delegation comes first: it sets your goal and decides AI's role. Then Description and Discernment form a loop. You describe, judge what comes back, refine your description, and judge again.",
              "Each kind of Description pairs with a kind of Discernment: product with product, process with process, performance with performance. When the result is good enough, you add your own judgment and decide what to keep. Diligence surrounds the whole thing, from the tool you pick to what you share.",
              "Why does this keep working as AI improves? Better models change how much you must spell out and which mistakes they make. But someone still has to choose the goal, explain it, judge the result and own it. That someone is you."
            ],
            visual: {
              type: "cycle",
              caption: "The Description–Discernment loop",
              alt: "A loop of four steps. Describe the product, process and performance you want. Discern the output, the reasoning and the behavior. Refine by giving feedback and adjusting your description. Integrate by adding your own judgment, then go around again or finish.",
              steps: [
                { label: "Describe", note: "Product, process and performance you want" },
                { label: "Discern", note: "Check the output, the reasoning and the behavior" },
                { label: "Refine", note: "Give feedback and adjust your description" },
                { label: "Integrate", note: "Add your judgment; loop again or finish" }
              ]
            },
            callout: {
              kind: "watch",
              text: "Even very advanced AI needs human judgment. The more polished an answer looks, the easier it is to skip checking it."
            },
            check: {
              question: "Your first AI draft of a class speech is too formal for 9th graders. What does the Description–Discernment loop say to do next?",
              choices: [
                { text: "Accept it, because first drafts are final.", why: "The loop expects a first try to need work. Judging it is the start, not the end." },
                { text: "Start over with a different AI tool.", why: "Switching tools skips the fix. Tell this one what was wrong and what you need instead." },
                { text: "Say what was off, refine your description, then check the new draft.", why: "You spotted a product problem. Refine the matching description, like audience and tone, then judge the new draft." }
              ],
              answer: 2
            }
          }
        ],
        tryIt: {
          engine: "pick-reveal",
          title: "Which D is this?",
          instructions: "Read each situation and pick the D it shows. In the last four rounds, pick which part of a D it shows.",
          label: "",
          rounds: [
            {
              prompt: "Before you open a chatbot, you decide to write your essay's thesis yourself and only ask AI to quiz you on key dates.",
              options: [
                { text: "Delegation", why: "You set your goal and decided which parts AI should and shouldn't do. That's Delegation, specifically task delegation." },
                { text: "Description", why: "You haven't told the AI anything yet. Deciding who does what comes first, and that's Delegation." },
                { text: "Discernment", why: "There's no AI output to judge yet. Splitting the work before you start is Delegation." },
                { text: "Diligence", why: "Responsibility matters, but this choice is about who does which part. That's Delegation." }
              ],
              best: 0,
              creativity: false
            },
            {
              prompt: "You type: \"Make 10 flashcards for 9th-grade biology. Start with the easiest term. Be encouraging, but tell me when I'm wrong.\"",
              options: [
                { text: "Delegation", why: "You already decided to use AI. Now you're telling it what you need, which is Description." },
                { text: "Description", why: "You described the product (10 flashcards), the process (easiest first) and the performance (encouraging but honest)." },
                { text: "Discernment", why: "Nothing has come back yet to judge. Telling AI what you want is Description." },
                { text: "Diligence", why: "This is about communicating your needs clearly. That's Description." }
              ],
              best: 1,
              creativity: false
            },
            {
              prompt: "The AI's summary of your science article sounds great. You compare it with the article and find a number it changed.",
              options: [
                { text: "Delegation", why: "You're past deciding. Comparing the output with the original to judge it is Discernment." },
                { text: "Description", why: "You're not giving instructions here. You're checking the result, which is Discernment." },
                { text: "Discernment", why: "Comparing the output with the original and catching an error is product discernment." },
                { text: "Diligence", why: "Fixing it before you share is diligent. But the act of checking quality is Discernment." }
              ],
              best: 2,
              creativity: false
            },
            {
              prompt: "At the end of your project, you add a note: \"I used an AI tool to brainstorm titles. I wrote and checked everything else.\"",
              options: [
                { text: "Delegation", why: "The work is already done. Being honest about AI's role is Diligence." },
                { text: "Description", why: "The note is for your teacher, not the AI. Honesty about AI's role is Diligence." },
                { text: "Discernment", why: "You're not judging an output here. You're being open about how you used AI, which is Diligence." },
                { text: "Diligence", why: "Being honest about AI's role with the people who need to know is transparency diligence." }
              ],
              best: 3,
              creativity: false
            },
            {
              prompt: "Which part of Delegation? Before asking AI for help with your science fair, you write down your goal and what a great project would look like.",
              options: [
                { text: "Problem awareness", why: "Understanding your goal and what good looks like, before involving AI, is problem awareness." },
                { text: "Platform awareness", why: "Platform awareness is knowing what AI tools can do. Here, you're defining your own goal." },
                { text: "Task delegation", why: "Task delegation splits the work. That comes after you know what the goal is." }
              ],
              best: 0,
              creativity: false
            },
            {
              prompt: "Which part of Discernment? The AI's math answer is correct, but you notice it skipped a step and assumed something the problem never said.",
              options: [
                { text: "Product discernment", why: "The final answer was right, so the product looks fine. The problem is how it got there." },
                { text: "Process discernment", why: "Judging how the AI reached its answer, including skipped steps and false assumptions, is process discernment." },
                { text: "Performance discernment", why: "Performance is about how it behaves with you, like its tone. Here, the reasoning steps are the problem." }
              ],
              best: 1,
              creativity: false
            },
            {
              prompt: "Which part of Description? You ask the AI to be blunt and to argue against your idea before it agrees with anything.",
              options: [
                { text: "Product description", why: "Product description is about the result, like format or length. This is about how the AI acts with you." },
                { text: "Process description", why: "Process description is the steps it should follow. Being blunt and challenging is about its behavior." },
                { text: "Performance description", why: "Asking it to be blunt and challenging sets how it behaves with you. That's performance description." }
              ],
              best: 2,
              creativity: false
            },
            {
              prompt: "Which part of Diligence? Before pasting your notes into a chatbot, you remove your friends' names and check the tool's privacy settings.",
              options: [
                { text: "Creation diligence", why: "Choosing a tool, and what you put into it, with care is creation diligence." },
                { text: "Transparency diligence", why: "Transparency is being honest about AI's role in your work. This step is about choosing the tool and your inputs." },
                { text: "Deployment diligence", why: "Deployment is about checking and standing behind what you share. You haven't made anything to share yet." }
              ],
              best: 0,
              creativity: false
            }
          ],
          summary: "You matched each situation to a D, then to one of its parts. Delegation decides, Description explains, Discernment judges and Diligence owns the work. Fluent users move through all four, every time."
        },
        aha: "Prompting is one D. Fluency takes all four.",
        takeaways: [
          "Delegation: decide whether, when and how AI should help, using problem, platform and task awareness.",
          "Description: tell AI the product, process and performance you want.",
          "Discernment: judge the product, process and performance you get back.",
          "Diligence: choose tools with care, be open about AI's role, and stand behind what you share.",
          "Describe, discern, refine: this loop works on any model, old or new."
        ],
        exercise: {
          title: "Run all 4Ds on one real task",
          time: "15–20 min",
          intro: "Practice the whole framework once, start to finish. Use an AI tool your school allows, follow your teacher's AI rules, and never share personal information.",
          steps: [
            "Delegation: pick a small school task where AI is allowed, like a study guide. Write your goal and which parts you'll do yourself.",
            "Description: fill in the prompt below with the product, process and performance you want. Then send it.",
            "Discernment: check the result three ways. Is it accurate? Did it reason well? Did it act the way you asked?",
            "Refine once: tell the AI exactly what to fix, then check the new version.",
            "Diligence: write a one-sentence note saying how you used AI and that you checked the result."
          ],
          prompt: "Product: I need [what you want] for [who it's for], in [format and length].\nProcess: First [step one], then [step two].\nPerformance: Be [brief or detailed], and [challenge my ideas or encourage me]. Ask me questions if anything is unclear."
        },
        reflection: [
          "Which D do you already do well, and which one do you skip most often?",
          "Why might a stronger AI model make Discernment more important, not less?",
          "Who needs to know how you used AI in your schoolwork, and why?"
        ],
        sources: ["src-aif-terms", "src-aif-framework", "src-aif-course", "src-aif-students"],
        ember: {
          start: "Four Ds, twelve parts. Let's find each one in action!",
          aha: "Not just prompts. All four Ds, every time!"
        }
      }
    ],
    activity: null
  },
  questions: [
    {
      id: "Q-FRM-01",
      module: "framework",
      lesson: "lesson-1",
      objective: "Apply the four parts of the AI fluency definition",
      competency: null,
      difficulty: "medium",
      type: "scenario",
      text: "A student gets a polished essay from AI in two minutes and turns it in as their own, against the class rules. Which part of AI fluency is most clearly missing?",
      choices: [
        { id: "a", text: "Efficient", explanation: "Not quite. It was certainly fast, so speed isn't the problem here." },
        { id: "b", text: "Ethical", explanation: "Correct. Breaking class rules and hiding AI's role isn't ethical, however fast or polished the result." },
        { id: "c", text: "Effective", explanation: "Not quite. The essay may look polished. The deeper problem is honesty, not quality." },
        { id: "d", text: "None. Getting a good result fast is fluency.", explanation: "Not quite. Fluency means effective, efficient, ethical and safe, all four at once." }
      ],
      answer: "b",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: AI Fluency" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRM-02",
      module: "framework",
      lesson: "lesson-1",
      objective: "Explain why the framework teaches skills instead of tricks",
      competency: null,
      difficulty: "medium",
      type: "concept",
      text: "Why does the AI Fluency course teach a framework of skills instead of a list of prompt tricks?",
      choices: [
        { id: "a", text: "Because prompt tricks are against school rules", explanation: "Not quite. Tricks aren't banned. They just don't last." },
        { id: "b", text: "Because AI models will stop changing soon", explanation: "Not quite. It's the opposite: AI keeps changing, which is why lasting skills matter." },
        { id: "c", text: "Because the skills keep working as tools and models change", explanation: "Correct. The course aims for lasting habits, like deciding, describing, judging and taking responsibility, that outlive any one tool." },
        { id: "d", text: "Because skills make AI answers always correct", explanation: "Not quite. No skill makes AI always right. Skills help you get better results and catch problems." }
      ],
      answer: "c",
      source: { id: "src-aif-course", section: "Introduction to AI Fluency; Conclusion" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRM-03",
      module: "framework",
      lesson: "lesson-2",
      objective: "Recognize augmentation",
      competency: null,
      difficulty: "easy",
      type: "scenario",
      text: "Which of these is an example of augmentation?",
      choices: [
        { id: "a", text: "You and AI trade ideas back and forth to shape your debate argument", explanation: "Correct. Augmentation means thinking together, with back-and-forth where both of you contribute." },
        { id: "b", text: "AI turns your list of dates into a timeline table", explanation: "Not quite. That's automation: a defined task that AI carries out." },
        { id: "c", text: "Your club sets up an AI helper that answers visitors' questions on its own", explanation: "Not quite. That's agency: AI set up to act independently on your behalf." },
        { id: "d", text: "You write the argument with no AI at all", explanation: "Not quite. That's working without AI, which is sometimes the right choice." }
      ],
      answer: "a",
      source: { id: "src-aif-terms", section: "Human-AI Interaction Modes: Augmentation" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRM-04",
      module: "framework",
      lesson: "lesson-2",
      objective: "Explain the human's role in agency",
      competency: null,
      difficulty: "hard",
      type: "concept",
      text: "In the Agency mode, what does the human mainly do?",
      choices: [
        { id: "a", text: "Give exact instructions for one task, then check it", explanation: "Not quite. That describes automation." },
        { id: "b", text: "Think alongside the AI in a back-and-forth", explanation: "Not quite. That describes augmentation." },
        { id: "c", text: "Nothing, because the AI sets its own goals", explanation: "Not quite. People set up the AI and stay responsible for what it does." },
        { id: "d", text: "Set up the AI's knowledge and behavior so it can act independently later", explanation: "Correct. In agency, the human shapes how the AI behaves instead of directing each action." }
      ],
      answer: "d",
      source: { id: "src-aif-terms", section: "Human-AI Interaction Modes: Agency" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRM-05",
      module: "framework",
      lesson: "lesson-3",
      objective: "Recognize problem awareness",
      competency: "delegation",
      difficulty: "medium",
      type: "scenario",
      text: "Before using AI for a group project, you write down the project's goal and what a great final product would look like. Which part of the 4Ds is this?",
      choices: [
        { id: "a", text: "Platform awareness", explanation: "Not quite. Platform awareness is knowing what different AI tools can and can't do." },
        { id: "b", text: "Problem awareness", explanation: "Correct. Problem awareness means knowing your goal, and the kind of work it takes, before AI gets involved." },
        { id: "c", text: "Task delegation", explanation: "Not quite. Task delegation splits the work between you and AI. That comes after you know the goal." },
        { id: "d", text: "Product description", explanation: "Not quite. Product description tells the AI what you want. You haven't involved the AI yet." }
      ],
      answer: "b",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Delegation (Problem Awareness)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRM-06",
      module: "framework",
      lesson: "lesson-3",
      objective: "Recognize process discernment",
      competency: "discernment",
      difficulty: "hard",
      type: "scenario",
      text: "An AI's answer to a math word problem ends with the right number, but it used a rule that doesn't fit the problem. Which kind of Discernment catches this?",
      choices: [
        { id: "a", text: "Product discernment", explanation: "Not quite. The final product looks right. The problem is how the AI got there." },
        { id: "b", text: "Performance discernment", explanation: "Not quite. Performance is about how the AI behaves with you, like its tone." },
        { id: "c", text: "Process discernment", explanation: "Correct. Process discernment looks at how the AI got its answer. It catches faulty logic even when the result looks right." },
        { id: "d", text: "Deployment diligence", explanation: "Not quite. That's about standing behind what you share. Spotting faulty reasoning is Discernment." }
      ],
      answer: "c",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Discernment (Process Discernment)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRM-07",
      module: "framework",
      lesson: "lesson-3",
      objective: "Tell the three kinds of Diligence apart",
      competency: "diligence",
      difficulty: "medium",
      type: "scenario",
      text: "You plan to share an AI-made infographic with your class. Which action is deployment diligence?",
      choices: [
        { id: "a", text: "Checking every fact on it and being ready to stand behind it", explanation: "Correct. Deployment diligence means checking the work yourself and standing behind it when you share it." },
        { id: "b", text: "Adding a note that AI helped make it", explanation: "Not quite. Being open about AI's role is transparency diligence." },
        { id: "c", text: "Choosing an AI tool with strong privacy settings", explanation: "Not quite. Choosing tools with care is creation diligence." },
        { id: "d", text: "Asking the AI to rate its own accuracy", explanation: "Not quite. The AI's self-rating isn't evidence, and it isn't you taking responsibility." }
      ],
      answer: "a",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Diligence (Deployment Diligence)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRM-08",
      module: "framework",
      lesson: "lesson-3",
      objective: "Use the Description–Discernment loop",
      competency: null,
      difficulty: "medium",
      type: "scenario",
      text: "While checking an AI's study plan, you notice it skipped steps and assumed things you never said. In the Description–Discernment loop, what should you refine next?",
      choices: [
        { id: "a", text: "Your product description, by asking for a longer plan", explanation: "Not quite. Length isn't the problem. What you found is about how the AI worked." },
        { id: "b", text: "Nothing. Discernment is the last step.", explanation: "Not quite. In the loop, what you notice feeds the next round of description." },
        { id: "c", text: "Your diligence statement", explanation: "Not quite. That comes when you share the work. Right now you're improving the result." },
        { id: "d", text: "Your process description, by spelling out the steps it should follow", explanation: "Correct. Each kind of Discernment pairs with a kind of Description. A process problem calls for a clearer process description." }
      ],
      answer: "d",
      source: { id: "src-aif-course", section: "The Description-Discernment loop" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    }
  ],
  sources: []
});
