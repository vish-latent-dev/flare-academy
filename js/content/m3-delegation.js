// DRAFT: rewrite in our own words
// m3-delegation.js: Module 3, Delegation. Three lessons (problem awareness,
// platform awareness, task delegation), the module's 8 quiz questions and the
// sources it adds. Loads after curriculum.js and sources.js; registerModule()
// adds everything to MODULES, QUESTIONS and SOURCES.
registerModule({
  module: {
    id: "delegation",
    number: 3,
    track: "B",
    competency: "delegation",
    title: "Delegation",
    tagline: "Strong AI users decide what to hand off before they type a single word.",
    objective: "By the end of this module, you can set a goal, pick the right tool and split the work.",
    badge: { id: "thoughtful-delegator", name: "Thoughtful Delegator" },
    lessons: [
      {
        id: "lesson-1",
        title: "Don't skip the workout",
        topic: "Problem awareness",
        minutes: 9,
        competency: "delegation",
        objectives: [
          "Explain what Delegation means and name its three parts.",
          "Describe your goal and what a good result looks like before you open an AI tool.",
          "Tell whether a task's point is to finish it or to learn from it.",
          "Split a learning task so the thinking stays yours."
        ],
        belief: "Using AI is always the smart move.",
        bet: {
          question: "AI writes your practice essay. Did you get better at writing?",
          choices: ["Yes, I saw a good example", "No, I skipped the practice", "Only if I study it closely"],
          result: "Reading a strong essay helps a little. Your writing grows when you do the writing yourself."
        },
        sections: [
          {
            heading: "Delegation starts before the chat",
            body: [
              "Delegation is the first skill in the AI Fluency Framework. It means deciding what work you do, what work AI does, and how you split it. It also means deciding whether to use AI at all.",
              "The framework breaks Delegation into three parts. Problem awareness means knowing your goal and the work involved before AI enters the picture. Platform awareness means knowing what different AI tools can and can't do. Task delegation means dividing the work so you and AI each do what you're good at. This module gives each part its own lesson, starting with your goal."
            ],
            visual: {
              type: "flow",
              caption: "The three parts of Delegation, in the order you use them.",
              alt: "A flow diagram with three steps from left to right: problem awareness, know your goal; platform awareness, know your tools; task delegation, split the work.",
              steps: [
                { label: "Problem awareness", note: "Know your goal and what good looks like" },
                { label: "Platform awareness", note: "Know what each tool can and can't do" },
                { label: "Task delegation", note: "Decide who does which part" }
              ]
            },
            check: {
              question: "You open a chatbot before deciding what you're trying to do. Which part of Delegation did you skip?",
              choices: [
                { text: "Problem awareness", why: "Right. Knowing your goal comes first. Without it, you can't tell whether AI's help is any good." },
                { text: "Platform awareness", why: "Not quite. Platform awareness is about the tool. The missing piece here is your goal." },
                { text: "Task delegation", why: "Not quite. You can't split a task well until you know what the task is for." }
              ],
              answer: 0
            }
          },
          {
            heading: "Picture a good result first",
            body: [
              "Problem awareness starts with two questions. What am I actually trying to do? What would a good result look like? Answer both before you type a word. If you can't answer them, the AI can't either.",
              "A clear picture of \"good\" does two jobs. It helps you write a better request, which you'll practice in Module 4. It also gives you a yardstick for judging what AI hands back. Without a yardstick, any confident answer can look finished.",
              "Write your picture down as two or three short points. Say who it's for, what it must include and which rules it must follow."
            ],
            visual: {
              type: "grid",
              caption: "Answer these three questions before you open any AI tool.",
              layout: "checks",
              alt: "Three tiles. What's the goal: finish a product or build a skill. What does good look like: who it's for, what it must include and how long it is. What are the rules: your teacher's AI policy and the tool's terms.",
              tiles: [
                { label: "What's the goal?", note: "Finish a product, or build a skill?", tone: "delegation" },
                { label: "What does good look like?", note: "Who it's for, what it must include, how long", tone: "delegation" },
                { label: "What are the rules?", note: "Your teacher's AI policy and the tool's terms", tone: "delegation" }
              ]
            },
            callout: {
              kind: "example",
              text: "Vague goal: \"Do something for the history project.\" Clear goal: \"A 3-minute class talk on how the printing press spread ideas. I'll use two sources I've read myself.\""
            },
            check: {
              question: "Which goal gives you the best yardstick for judging AI's help?",
              choices: [
                { text: "\"Make my science poster good.\"", why: "Not quite. \"Good\" isn't defined, so almost any result could pass." },
                { text: "\"Make it look like an A+ poster.\"", why: "Not quite. A grade isn't a description. What would an A+ poster actually include?" },
                { text: "\"A poster for 9th graders that explains one experiment, with a labeled diagram and a clear conclusion.\"", why: "Right. It names the audience and what must be included, so you can check the result against it." }
              ],
              answer: 2
            }
          },
          {
            heading: "Finish it or learn from it?",
            body: [
              "Here is the question that matters most for students. Is the point of this task to get it done, or to learn by doing it? A bake-sale sign-up sheet exists to be finished. A practice essay exists to make you a better writer.",
              "When the point is learning, the effort is the product. Your teacher doesn't need another essay about the novel. You need the practice of writing one. If AI does the reps, you might get the grade but skip the workout. Then the skill isn't there on test day.",
              "The AI Fluency for Students course puts it simply. AI should be your coach or tutor, not a player who takes your place. Whatever you hand in, you should be able to explain it on your own."
            ],
            visual: {
              type: "spectrum",
              caption: "Most schoolwork sits near the learning end. That's where AI should coach, not do.",
              alt: "A line from 'the point is to finish it' on the left to 'the point is to learn from it' on the right. Near the left: bake-sale sign-up sheet, club meeting reminder and weekly study schedule. Near the right: lab report, Spanish vocabulary practice and practice essay.",
              left: "The point is to finish it",
              right: "The point is to learn from it",
              marks: [
                { label: "Bake-sale sign-up sheet", at: 8 },
                { label: "Club meeting reminder", at: 18 },
                { label: "Weekly study schedule", at: 30 },
                { label: "Lab report", at: 70 },
                { label: "Spanish vocab practice", at: 84 },
                { label: "Practice essay", at: 94 }
              ]
            },
            check: {
              question: "Your teacher assigns 20 practice problems before a test. What's the point?",
              choices: [
                { text: "To finish 20 problems as fast as possible", why: "Not quite. Your teacher doesn't need the answers. You need the practice." },
                { text: "To build the skill you'll need on the test", why: "Right. The problems are the workout, so doing them yourself is the point." },
                { text: "To show that you can use AI", why: "Not quite. The task is about the math, not the tool." }
              ],
              answer: 1
            }
          },
          {
            heading: "Split the work, keep the thinking",
            body: [
              "You rarely have to choose all or nothing. Keep the parts that are the learning: your argument, your problem-solving and your own words. Hand AI the support jobs. It can quiz you, explain a step another way, give hints or point out weak spots in your draft.",
              "Some tools are built for this. Study and learning modes ask you guiding questions instead of handing over answers. You can also ask any assistant to act as a coach. Either way, your teacher's AI rules come first."
            ],
            visual: {
              type: "columns",
              caption: "On a learning task, you keep the thinking and AI plays coach.",
              alt: "Two columns. You keep: your ideas and argument, solving the problems, writing in your own words, and deciding what's true. AI can support: quizzing you before a test, explaining a step another way, giving hints instead of answers, and feedback on a draft you wrote.",
              columns: [
                { label: "You keep", points: ["Your ideas and argument", "Solving the problems", "Writing in your own words", "Deciding what's true"] },
                { label: "AI can support", points: ["Quizzing you before a test", "Explaining a step another way", "Giving hints, not answers", "Feedback on a draft you wrote"] }
              ]
            },
            callout: {
              kind: "tip",
              text: "Try the coach test. If AI vanished tomorrow, could you still do this kind of task? If not, change how you're using it."
            },
            check: {
              question: "You're studying for a biology test. Which use of AI keeps the learning yours?",
              choices: [
                { text: "Ask it to quiz you and explain what you missed", why: "Right. You still do the thinking, and AI acts like a coach." },
                { text: "Ask it to answer the practice test for you", why: "Not quite. Then the practice test can't show what you still need to learn." },
                { text: "Ask it to write a study guide you'll skim", why: "Not quite. Skimming someone else's guide skips the work that helps you remember." }
              ],
              answer: 0
            }
          }
        ],
        tryIt: {
          engine: "sort",
          title: "Finish it or learn from it?",
          instructions: "Sort each task. Is the point to get it done, or to learn by doing it?",
          label: "",
          look: "cards",
          bins: [
            { id: "finish", label: "The point is to finish it" },
            { id: "learn", label: "The point is to learn from it" }
          ],
          cards: [
            { text: "Writing a practice essay for English class", bin: "learn", why: "The essay exists to train your writing. If AI writes it, you skip the workout. Ask for feedback on your own draft instead." },
            { text: "Making a sign-up sheet for your club's bake sale", bin: "finish", why: "The goal is a sign-up sheet that works. AI can draft it fast. Check the dates and times yourself." },
            { text: "Solving practice problems before a math test", bin: "learn", why: "Solving them is the practice. Ask AI for a hint or to check your steps, not for the answers." },
            { text: "Writing a reminder message about your club's meeting time", bin: "finish", why: "The goal is a clear reminder. Help with the wording is fine, as long as the details are right." },
            { text: "Practicing Spanish vocabulary before a quiz", bin: "learn", why: "Your brain has to do the remembering. AI can quiz you, but it can't memorize for you." },
            { text: "Turning your test dates into a weekly study schedule", bin: "finish", why: "The schedule is a tool, not the lesson. Getting help here frees up time for the studying itself." },
            { text: "Reading an assigned chapter before Friday's class discussion", bin: "learn", why: "The discussion depends on your own reading. A summary would skip the thinking you need to join in." },
            { text: "Making a packing list for a class field trip", bin: "finish", why: "Nobody grades a packing list. Let AI start it, then add what you know you'll need." }
          ],
          summary: "When the point is to finish, AI help can save time, as long as you check the details. When the point is to learn, the effort is the learning. There, use AI as a coach: quizzes, hints and feedback."
        },
        aha: "If the task is the workout, don't hand off the reps.",
        takeaways: [
          "Delegation means deciding what you do, what AI does and how you split it.",
          "Know your goal and what a good result looks like before you open an AI tool.",
          "Ask first: is the point to finish this, or to learn from it?",
          "On learning tasks, keep the thinking and let AI coach you."
        ],
        exercise: {
          title: "Write a goal card",
          time: "5–10 min",
          intro: "Use an AI tool your school allows, and never share personal information. No AI tool? Do steps 1 to 3 on paper, and have a friend play the coach.",
          steps: [
            "Pick one assignment that's due this week.",
            "Write one line: is the point to finish it, or to learn from it?",
            "Write two or three points that describe a good result, plus your teacher's AI rule.",
            "If it's a learning task and AI is allowed, paste the prompt below and work through it.",
            "Afterward, ask yourself: did I do the thinking, or did the AI?"
          ],
          prompt: "I'm working on [assignment] for [class]. The point is for me to learn [skill], so don't do it for me. Act as a coach. First, ask me what I already know. Then ask me one question at a time, give hints only when I'm stuck, and point out mistakes without fixing them for me."
        },
        reflection: [
          "Which school task this week was a workout you should do yourself?",
          "When has a shortcut cost you later, like on a test?",
          "How will you know when AI help has turned into AI doing your learning?"
        ],
        sources: ["src-aif-course", "src-aif-terms", "src-aif-students", "src-claude-education"],
        ember: {
          start: "Some tasks are for finishing. Some are for learning. Let's sort them!",
          aha: "If it's the workout, you do the reps!"
        }
      },
      {
        id: "lesson-2",
        title: "The right tool for the job",
        topic: "Platform awareness",
        minutes: 10,
        competency: "delegation",
        objectives: [
          "Name six common types of AI tools and what each is good at.",
          "Explain where a tool's answers come from: its training, the web or your files.",
          "Check the age, privacy and access rules before you use a new tool."
        ],
        belief: "One chatbot can do everything.",
        bet: {
          question: "You need last night's game score. Should you ask a chatbot with no web search?",
          choices: ["Yes, it knows everything", "No, it may not know about last night", "Only if I ask politely"],
          result: "Without search, a chatbot only knows its training data, which stops at a cutoff date. It might still guess a score that sounds sure."
        },
        sections: [
          {
            heading: "A toolbox, not one tool",
            body: [
              "Platform awareness means knowing what different AI tools can and can't do. \"AI\" isn't one thing. It's a toolbox, and each tool is built for a different job. Picking the wrong one is like using a hammer on a screw.",
              "Most AI tools students meet fall into six types. Many apps mix several types in one place. A chat assistant might also search the web, make images or run code. So ask what the tool is doing right now, not just which app it is."
            ],
            visual: {
              type: "grid",
              caption: "Six common types of AI tools. Many apps combine several of them.",
              alt: "Six tiles. Chat assistant: explains, brainstorms and drafts from what it learned in training. Search and research: looks things up on the web and links its sources. Study mode: asks guiding questions instead of handing over answers. Image generator: makes pictures from a text description. Coding assistant: writes, explains and fixes code. AI inside other apps: works with your email, documents or calendar if you allow it.",
              tiles: [
                { label: "Chat assistant", note: "Explains, brainstorms and drafts from what it learned in training" },
                { label: "Search and research", note: "Looks things up on the web and links its sources" },
                { label: "Study mode", note: "Asks guiding questions instead of handing over answers" },
                { label: "Image generator", note: "Makes pictures from a text description" },
                { label: "Coding assistant", note: "Writes, explains and fixes code" },
                { label: "AI inside other apps", note: "Works with your email, docs or calendar, if you allow it" }
              ]
            },
            check: {
              question: "You want to learn how to balance chemical equations, not just get answers. Which tool type fits best?",
              choices: [
                { text: "Image generator", why: "Not quite. It makes pictures. It won't walk you through the chemistry." },
                { text: "AI inside your email", why: "Not quite. It works with your inbox, which has nothing to do with this job." },
                { text: "Study mode", why: "Right. It's built to guide you with questions, so you do the thinking and the skill sticks." }
              ],
              answer: 2
            }
          },
          {
            heading: "Ask where the answer comes from",
            body: [
              "Every tool's answers come from somewhere. A chat assistant with no search writes from patterns it learned in training. Its knowledge stops at a cutoff date, and it can invent sources that look real.",
              "A search or research tool pulls in web pages and links them. That helps with recent events. But a link is a claim too, so open it and check that it says what the tool says. A tool working from your files is only as good as the files you gave it.",
              "Each type also has its own blind spot. Image tools can misspell words in pictures and make fake photos that look real. Coding assistants write code fast, but it still needs testing. Study modes are slower when all you need is a quick fact."
            ],
            visual: {
              type: "columns",
              caption: "Where a tool's answer comes from tells you what to double-check.",
              pairing: "contrast",
              alt: "Three columns. From training only: good for explaining and brainstorming, may not know recent events, can invent sources. From the web: good for current facts, gives links you can open, still check what each link says. From your files: good for your notes or rubric, only knows what you gave it, watch what you share.",
              columns: [
                { label: "From training only", points: ["Good for explaining and brainstorming", "May not know recent events", "Can invent sources that look real"] },
                { label: "From the web", points: ["Good for current facts", "Gives links you can open", "Still check what each link says"] },
                { label: "From your files", points: ["Good for your notes or rubric", "Only knows what you gave it", "Watch what you share"] }
              ]
            },
            check: {
              question: "You need three real sources for a research paper. Which plan is safest?",
              choices: [
                { text: "Use a research tool, then open and read every source it links", why: "Right. Search helps you find sources. Opening them is how you check them." },
                { text: "Ask a chat assistant with no search to list some sources", why: "Not quite. Without search, it may invent sources that look real." },
                { text: "Use the first three links without opening them", why: "Not quite. A link can lead to a page that doesn't say what the tool claims." }
              ],
              answer: 0
            }
          },
          {
            heading: "Every tool comes with rules",
            body: [
              "Every tool has terms of use, and they set rules like a minimum age. The rules differ from tool to tool. When we checked in 2026, Claude's consumer terms required users to be at least 18. OpenAI's terms allowed users aged 13 to 17 with a parent's or guardian's permission. Terms change, so always check the tool's terms and your school's rules.",
              "Privacy matters too. Some tools can use your chats to help train future models, depending on your settings. Check the privacy settings before you start. Never paste passwords, addresses, ID numbers or health details into any AI tool.",
              "Tools that connect to your email, documents or calendar can do more, but they can also see more. Give a tool only the access its job needs. Module 6 goes deeper on this."
            ],
            visual: {
              type: "flow",
              caption: "Four checks before you use a new AI tool.",
              alt: "A flow diagram with four steps. Allowed: does your school allow this tool? Old enough: check the age rule in its terms. Private: check what it keeps and learns from. Access: allow only what the job needs.",
              steps: [
                { label: "Allowed?", note: "Does your school allow this tool?" },
                { label: "Old enough?", note: "Check the age rule in its terms" },
                { label: "Private?", note: "Check what it keeps and learns from" },
                { label: "Access?", note: "Allow only what the job needs" }
              ]
            },
            callout: {
              kind: "watch",
              text: "Age rules, privacy settings and features change. Don't rely on a friend's word or an old article. Read the tool's own terms page."
            },
            check: {
              question: "A new AI app looks great, but its terms say users must be 18. You're 15. What should you do?",
              choices: [
                { text: "Use it anyway, since everyone does", why: "Not quite. The terms are the rules for using the tool, and they apply to you too." },
                { text: "Ask your teacher about a tool your school allows", why: "Right. Your school can point you to a tool you're allowed to use." },
                { text: "Sign in with an older friend's account", why: "Not quite. That breaks the terms and puts your friend's account at risk." }
              ],
              answer: 1
            }
          }
        ],
        tryIt: {
          engine: "pick-reveal",
          title: "Match the job to the tool",
          instructions: "Read each school job. Pick the tool type that fits best, then see why each option fits or doesn't.",
          label: "",
          rounds: [
            {
              prompt: "You need last night's game score for the school news.",
              options: [
                { text: "Chat assistant with no web search", why: "Not the best. Its knowledge stops at a cutoff date, so it may guess a score that sounds sure." },
                { text: "Search or research tool", why: "Best fit. It can find recent results and link the page, which you open to confirm." },
                { text: "Image generator", why: "Not a fit. It makes pictures, not facts." }
              ],
              best: 1
            },
            {
              prompt: "You keep mixing up the steps of photosynthesis and want to learn them before the test.",
              options: [
                { text: "Study mode", why: "Best fit. It asks you questions so you work out the steps yourself, which is how they stick." },
                { text: "Chat assistant that writes you a summary", why: "Not the best. A summary is quick, but reading one isn't the same as practicing." },
                { text: "Coding assistant", why: "Not a fit. There's no code to write here." }
              ],
              best: 0
            },
            {
              prompt: "Your club wants an illustration of a rocket for its poster.",
              options: [
                { text: "Search tool", why: "Not the best. It can find images, but many of them belong to other people." },
                { text: "Study mode", why: "Not a fit. Study mode helps you learn, not make art." },
                { text: "Image generator", why: "Best fit. Describe the picture you want. Then check any words in the image, since these tools can misspell them." }
              ],
              best: 2
            },
            {
              prompt: "You need three trustworthy sources for a history paper.",
              options: [
                { text: "Chat assistant with no web search", why: "Not the best. Without search, it can invent sources that look real." },
                { text: "Research tool that links its sources", why: "Best fit. It finds and links sources. Your job is to open each one and read what it really says." },
                { text: "Image generator", why: "Not a fit. Pictures aren't sources for a history paper." }
              ],
              best: 1
            },
            {
              prompt: "Your coding club needs a small script for its sign-up page, and the mentor allows AI.",
              options: [
                { text: "Coding assistant", why: "Best fit. It can write and explain the script. Test it before the club relies on it." },
                { text: "Image generator", why: "Not a fit. It can draw a page, but it can't write working code." },
                { text: "Search tool", why: "Not the best. It can find examples, but you'd still have to adapt them yourself." }
              ],
              best: 0
            },
            {
              prompt: "You want 20 fun name ideas for your club's podcast.",
              options: [
                { text: "Research tool", why: "Not the best. Searching the web is slow and not needed for fresh ideas. Do a quick search later to check that a name isn't taken." },
                { text: "Chat assistant", why: "Best fit. Brainstorming doesn't need recent facts, and a chat assistant is quick at it." },
                { text: "AI inside your email", why: "Not a fit. It doesn't need to read your inbox to brainstorm." }
              ],
              best: 1
            }
          ],
          summary: "No single tool won every round. Search helped with recent facts, study mode helped you learn, and image tools made art. Pick the tool for the job, then check its blind spot."
        },
        aha: "Pick the tool for the job, not the job for the tool.",
        takeaways: [
          "AI is a toolbox. Each tool type is built for different jobs.",
          "Ask where an answer comes from: training, the web or your files.",
          "Every tool has a blind spot, so check the part it's weakest at.",
          "Read the tool's terms and your school's rules before you start."
        ],
        exercise: {
          title: "Tool audit",
          time: "10 min",
          intro: "Use only AI tools your school allows, and never enter personal information. You can do most of this from a tool's website and terms page, without signing in.",
          steps: [
            "Pick one AI tool you use or might use.",
            "Find its terms of use. Write down its minimum age and any rules for users under 18.",
            "Find its privacy settings or policy. Does it say whether chats can be used for training?",
            "Write one job it's great for and one job it's wrong for.",
            "If you're allowed to use the tool, paste the prompt below and compare its answer with what you found."
          ],
          prompt: "I'm a high school student deciding when to use you. In a short table, list three jobs you're good at, three you're not good at, and what I should double-check in each case. Tell me whether you can search the web right now. Then tell me where to find your terms and privacy settings."
        },
        reflection: [
          "Which AI tool do you reach for out of habit? Is it the best one for most of your jobs?",
          "What surprised you in a tool's terms or privacy settings?"
        ],
        sources: ["src-aif-terms", "src-anthropic-terms", "src-openai-terms", "src-anthropic-consumer-terms"],
        ember: {
          start: "So many AI tools! Let's match each job to the right one.",
          aha: "Right tool, right job. Then check its blind spot!"
        }
      },
      {
        id: "lesson-3",
        title: "Same task, different rules",
        topic: "Task delegation",
        minutes: 10,
        competency: "delegation",
        objectives: [
          "Sort a task into human-led, AI-assisted or not appropriate, using its stated rules.",
          "Explain why the same task can land in different places under different rules.",
          "Break a project into pieces and decide who does each one."
        ],
        belief: "A task is either an AI task or it isn't.",
        bet: {
          question: "Is it okay to use AI to check your essay's grammar?",
          choices: ["Always okay", "Never okay", "It depends on the rules for that essay"],
          result: "It depends. In one class it's allowed help. On a timed in-class essay with a no-AI rule, it isn't."
        },
        sections: [
          {
            heading: "Three ways to split a task",
            body: [
              "Task delegation means dividing work between you and AI so each does what it's best at. You bring judgment, your own voice and knowledge of your class and goals. AI brings speed, patience and a huge range of patterns.",
              "Any task can land in one of three places. Human-led: you do the core work, and AI plays a small support role or none. AI-assisted: AI does a real share, while you direct it, check it and own the result. Not appropriate: the rules or the risks rule AI out."
            ],
            visual: {
              type: "columns",
              caption: "Three ways to split a task between you and AI.",
              alt: "Three columns. Human-led: you do the core thinking and making, AI might quiz you or give light feedback, best when the skill or your voice is the point. AI-assisted: AI drafts, organizes or explains, you direct, check and fix, best when the goal is a finished product. Not appropriate: a rule says no AI, private information or someone's consent is at stake, or you couldn't check or explain the result.",
              columns: [
                { label: "Human-led", points: ["You do the core thinking and making", "AI might quiz you or give light feedback", "Best when the skill or your voice is the point"] },
                { label: "AI-assisted", points: ["AI drafts, organizes or explains", "You direct, check and fix", "Best when the goal is a finished product"] },
                { label: "Not appropriate", points: ["A rule says no AI", "Private info or someone's consent is at stake", "You couldn't check or explain the result"] }
              ]
            },
            check: {
              question: "Your club needs a flyer by Friday. AI is allowed, and you'll check every detail. Which split fits?",
              choices: [
                { text: "Human-led", why: "Not quite. You could make it alone, but nothing here requires that. The goal is a finished flyer." },
                { text: "AI-assisted", why: "Right. AI can draft it fast while you direct it and check the facts." },
                { text: "Not appropriate", why: "Not quite. No rule or risk rules AI out here." }
              ],
              answer: 1
            }
          },
          {
            heading: "Read the rules before you sort",
            body: [
              "The right split depends on conditions, not just the task. Check four things. What do your teacher and school allow? Is the skill itself the point? Does it involve private information or someone else's consent? Can you check and explain whatever AI produces?",
              "Change one condition and the answer changes. Grammar help on a take-home essay might be fine. The same help on a timed essay with a no-AI rule is not. That's why every card in this lesson's Try it lists its rules."
            ],
            visual: {
              type: "flow",
              caption: "Four questions that decide how to split a task.",
              alt: "A flow diagram with five steps. Rules: do your teacher and school allow AI here? Purpose: is the skill itself the point? Privacy: is anyone's private information involved? Checkable: can you check and explain the result? Decide: human-led, AI-assisted or not appropriate.",
              steps: [
                { label: "Rules", note: "Do your teacher and school allow AI here?" },
                { label: "Purpose", note: "Is the skill itself the point?" },
                { label: "Privacy", note: "Is anyone's private info involved?" },
                { label: "Checkable", note: "Can you check and explain the result?" },
                { label: "Decide", note: "Human-led, AI-assisted or not appropriate", gate: true }
              ]
            },
            callout: {
              kind: "watch",
              text: "If the rules are unclear, ask your teacher before you use AI, not after. \"I didn't know\" is hard to prove once the work is handed in."
            },
            check: {
              question: "Same essay, two classes. Class A allows AI for grammar checks. Class B says no AI at all. What changes?",
              choices: [
                { text: "Nothing, since grammar checks are always fine", why: "Not quite. Class B's rule says no AI at all, and that includes grammar checks." },
                { text: "In class A, AI should write the essay", why: "Not quite. Class A allows grammar checks, not writing." },
                { text: "In class B, AI is not appropriate for this essay", why: "Right. Same task, different rule, different answer." }
              ],
              answer: 2
            }
          },
          {
            heading: "Break big projects into pieces",
            body: [
              "Big projects aren't one task. They're a chain of smaller ones, and each piece can land in a different place. Choosing your topic and writing your argument might be human-led. Formatting citations might be AI-assisted, as long as you check them.",
              "Make a quick plan before you start. List the pieces, label each one and note the rule behind each label. If your teacher asks how you used AI, your plan already has the answer."
            ],
            visual: {
              type: "flow",
              caption: "One history project, split piece by piece. Your teacher's rules could change any label.",
              alt: "A flow diagram with six steps. Pick a topic: human-led. Find sources: AI-assisted, search helps and you open each one. Outline: human-led. Draft: human-led. Feedback: AI-assisted, it points out weak spots. Citations: AI-assisted, it formats and you check.",
              steps: [
                { label: "Pick a topic", note: "Human-led: your interest, your choice" },
                { label: "Find sources", note: "AI-assisted: search helps, you open each one" },
                { label: "Outline", note: "Human-led: your argument" },
                { label: "Draft", note: "Human-led: your words" },
                { label: "Feedback", note: "AI-assisted: it points out weak spots" },
                { label: "Citations", note: "AI-assisted: it formats, you check" }
              ]
            },
            check: {
              question: "In a research project, which piece is the best fit for AI-assisted work?",
              choices: [
                { text: "Formatting your citation list, then checking each entry", why: "Right. Formatting is a support job, and you still check the result." },
                { text: "Writing your thesis statement", why: "Not quite. Your thesis is your argument, so it's the core of the learning." },
                { text: "Deciding which claims are true", why: "Not quite. Judging truth is your job. AI can help you find sources, but you decide." }
              ],
              answer: 0
            }
          }
        ],
        tryIt: {
          engine: "sort",
          title: "Who should do this?",
          instructions: "Each card states its rules. Read them, then decide: human-led, AI-assisted or not appropriate.",
          label: "Practice scenarios written by our team.",
          look: "cards",
          bins: [
            { id: "human", label: "Human-led" },
            { id: "assisted", label: "AI-assisted" },
            { id: "no", label: "Not appropriate" }
          ],
          cards: [
            { text: "Timed in-class essay. Rule: no devices and no AI.", bin: "no", why: "The rule settles it. Using AI here would break the rules of the assignment." },
            { text: "Bake-sale flyer for your club. No AI rules. You'll check every date and price.", bin: "assisted", why: "The goal is a finished flyer. AI can draft it while you check the facts." },
            { text: "Personal reflection for English. AI is allowed only for a final spelling check. You're graded on your own ideas.", bin: "human", why: "The ideas and voice must be yours. A spelling check at the end is the only AI role allowed." },
            { text: "Newsletter summary of a student council meeting you attended. Your adviser allows AI. You'll check it against your notes.", bin: "assisted", why: "AI can turn your notes into a draft. You were there, so you can catch anything it gets wrong." },
            { text: "Math homework graded on the work you show. AI may explain a concept but may not solve assigned problems.", bin: "human", why: "You solve the problems. AI can explain an idea you're stuck on, within the rule." },
            { text: "A friend wants you to paste another friend's private messages into a chatbot to \"decode\" them. Nobody asked that friend.", bin: "no", why: "Those messages aren't yours to share. Without your friend's consent, AI isn't appropriate here." },
            { text: "Sign-up page for the coding club. Your mentor allows AI. It must work by Friday, and you'll test it.", bin: "assisted", why: "A working page is the goal. AI can write code fast, and your testing makes it trustworthy." },
            { text: "Take-home history test. Instructions: open notes, no AI.", bin: "no", why: "Open notes doesn't mean open AI. The instructions rule it out." },
            { text: "Science fair experiment you must design yourself. Judges will ask about every choice. AI is allowed only for background questions.", bin: "human", why: "The design is yours to explain. AI can answer background questions, and nothing more." }
          ],
          summary: "Several cards looked alike but landed in different bins. The rules, the purpose and other people's privacy decided each one. Same task, different rules, different answer."
        },
        aha: "Same task, different rules, different answer.",
        takeaways: [
          "Every task lands in one of three places: human-led, AI-assisted or not appropriate.",
          "Rules, purpose, privacy and whether you can check the result decide the split.",
          "Change one condition and the right answer can change.",
          "Split big projects into pieces, and label each one.",
          "When the rules are unclear, ask before you use AI."
        ],
        exercise: {
          title: "Make a delegation plan",
          time: "10–15 min",
          intro: "Use an AI tool your school allows, and never share personal information. You can also make the whole plan on paper, without AI.",
          steps: [
            "Pick a project you're working on now, and write your teacher's AI rules at the top.",
            "List the pieces of work, from start to finish.",
            "Label each piece human-led, AI-assisted or not appropriate, and write the reason.",
            "Paste the prompt below and compare the AI's labels with yours. Where you disagree, decide who's right and why.",
            "Keep the plan. It shows how you used AI if anyone asks."
          ],
          prompt: "Help me make a delegation plan for [project]. My teacher's AI rules are: [rules]. My goal is [goal]. First, ask me what a great result looks like. Then help me list the separate pieces of work. For each piece, suggest human-led, AI-assisted or not appropriate, and explain why using my rules. Don't do any of the pieces yet."
        },
        reflection: [
          "Which piece of your current project should stay fully yours? Why?",
          "Has a rule ever surprised you by allowing or banning AI? What was the reason behind it?"
        ],
        sources: ["src-aif-course", "src-aif-terms", "src-aif-students"],
        ember: {
          start: "Every card has rules. Read them before you decide!",
          aha: "Same task, new rules, new answer. Nice sorting!"
        }
      }
    ],
    activity: null
  },

  questions: [
    {
      id: "Q-DEL-01",
      module: "delegation",
      lesson: "lesson-1",
      objective: "Define problem awareness",
      competency: "delegation",
      difficulty: "easy",
      type: "concept",
      text: "In the AI Fluency Framework, what is problem awareness?",
      choices: [
        { id: "a", text: "Knowing which AI tool is most popular", explanation: "Not quite. Knowing tools is platform awareness, and popularity isn't the point." },
        { id: "b", text: "Clearly understanding your goal and the work before involving AI", explanation: "Correct. Problem awareness comes first: know what you're trying to do and what it takes." },
        { id: "c", text: "Splitting the work between you and AI", explanation: "Not quite. That's task delegation, which comes after you know your goal." },
        { id: "d", text: "Writing a long, detailed prompt", explanation: "Not quite. That's Description. Problem awareness happens before you write anything." }
      ],
      answer: "b",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Delegation (Problem Awareness)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-02",
      module: "delegation",
      lesson: "lesson-1",
      objective: "Use AI to support learning instead of replacing it",
      competency: "delegation",
      difficulty: "medium",
      type: "scenario",
      text: "Your English teacher assigns a practice essay to build your writing. AI is allowed. Which use keeps the learning yours?",
      choices: [
        { id: "a", text: "Have AI write the essay, then read it closely", explanation: "Not quite. Reading a finished essay skips the writing practice the assignment is for." },
        { id: "b", text: "Have AI write it, then change some of the words", explanation: "Not quite. Changing words isn't writing. The practice still went to the AI." },
        { id: "c", text: "Skip it, since AI can write essays for you later", explanation: "Not quite. You'll need to explain and use the skill yourself, on tests and beyond." },
        { id: "d", text: "Write it yourself, then ask AI for feedback on your weak spots", explanation: "Correct. You do the workout, and AI acts like a coach." }
      ],
      answer: "d",
      source: { id: "src-aif-students", section: "AI as a learning partner" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-03",
      module: "delegation",
      lesson: "lesson-1",
      objective: "Set a goal before using AI",
      competency: "delegation",
      difficulty: "easy",
      type: "scenario",
      text: "Your group is about to use AI for a class project. What should you do first?",
      choices: [
        { id: "a", text: "Agree on the goal and what a good result looks like", explanation: "Correct. Delegation starts with knowing your goal, so you can judge any help you get." },
        { id: "b", text: "Ask the AI what the project should be about", explanation: "Not quite. The goal is yours to set. The AI can't know what your teacher expects." },
        { id: "c", text: "Pick the newest AI tool", explanation: "Not quite. Choosing a tool comes after you know the job." },
        { id: "d", text: "Split the work right away", explanation: "Not quite. You can't split the work well until you know what the work is." }
      ],
      answer: "a",
      source: { id: "src-aif-course", section: "A closer look at Delegation" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-04",
      module: "delegation",
      lesson: "lesson-2",
      objective: "Match a job to a tool type",
      competency: "delegation",
      difficulty: "easy",
      type: "scenario",
      text: "You need the result of a city council vote that happened yesterday. Which tool type fits best?",
      choices: [
        { id: "a", text: "A chat assistant with no web search", explanation: "Not quite. Its built-in knowledge stops at a cutoff date, so it can't know about yesterday." },
        { id: "b", text: "An image generator", explanation: "Not quite. It makes pictures, not news reports." },
        { id: "c", text: "A search tool that links its sources", explanation: "Correct. Recent events need a tool that looks things up. Then open the link to confirm." },
        { id: "d", text: "A study mode", explanation: "Not quite. Study mode helps you learn a subject. It isn't built for checking the news." }
      ],
      answer: "c",
      source: { id: "src-aif-terms", section: "AI Technical Concepts: Knowledge cutoff date" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-05",
      module: "delegation",
      lesson: "lesson-2",
      objective: "Check the sources a research tool gives",
      competency: "delegation",
      difficulty: "medium",
      type: "evidence",
      text: "A research tool answers your question and includes citations. What is still your job?",
      choices: [
        { id: "a", text: "Nothing, because citations mean the answer was checked", explanation: "Not quite. Citations show you where to look. They don't prove the claim." },
        { id: "b", text: "Open the cited sources and check that they say what the answer claims", explanation: "Correct. Research tools give citations so you can check the answer against the sources." },
        { id: "c", text: "Count the citations, since more means more accurate", explanation: "Not quite. A long list of citations can still include ones that don't support the claim." },
        { id: "d", text: "Copy the citations into your paper as they are", explanation: "Not quite. Unchecked citations can point to pages that don't say what the answer claims." }
      ],
      answer: "b",
      source: { id: "src-claude-research", section: "Research" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-06",
      module: "delegation",
      lesson: "lesson-2",
      objective: "Explain what study modes are designed to do",
      competency: "delegation",
      difficulty: "easy",
      type: "concept",
      text: "What is a study mode, like the one OpenAI added to ChatGPT, designed to do?",
      choices: [
        { id: "a", text: "Guide you with questions so you work through problems yourself", explanation: "Correct. Study mode asks guiding questions instead of handing over answers." },
        { id: "b", text: "Write your assignments faster", explanation: "Not quite. Study mode is built to help you learn, not to finish work for you." },
        { id: "c", text: "Search the web for test answers", explanation: "Not quite. It's designed to build your understanding, not to find answers for you." },
        { id: "d", text: "Make sure the AI never makes mistakes", explanation: "Not quite. OpenAI notes that study mode can be inconsistent and can make mistakes." }
      ],
      answer: "a",
      source: { id: "src-openai-study-mode", section: "Introducing study mode in ChatGPT" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-07",
      module: "delegation",
      lesson: "lesson-3",
      objective: "Define task delegation",
      competency: "delegation",
      difficulty: "easy",
      type: "concept",
      text: "What does task delegation mean?",
      choices: [
        { id: "a", text: "Letting AI do every task it can", explanation: "Not quite. The goal isn't to automate everything." },
        { id: "b", text: "Never using AI for schoolwork", explanation: "Not quite. Sometimes AI help is the right call." },
        { id: "c", text: "Dividing work between you and AI so each does what it's best at", explanation: "Correct. Task delegation uses the strengths of both you and the AI." },
        { id: "d", text: "Choosing which AI app to download", explanation: "Not quite. Knowing your tools is platform awareness." }
      ],
      answer: "c",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Delegation (Task Delegation)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-08",
      module: "delegation",
      lesson: "lesson-3",
      objective: "Apply stated rules to a delegation decision",
      competency: "delegation",
      difficulty: "medium",
      type: "scenario",
      text: "A take-home test says \"open notes, no AI.\" An AI tool could help you finish faster. How should you classify using it?",
      choices: [
        { id: "a", text: "AI-assisted, because the test is take-home", explanation: "Not quite. Taking it home doesn't change the stated rule." },
        { id: "b", text: "Human-led, with AI for just one question", explanation: "Not quite. The rule says no AI at all." },
        { id: "c", text: "Fine, as long as you reword the AI's answers", explanation: "Not quite. Rewording doesn't change who did the work, or the rule." },
        { id: "d", text: "Not appropriate, because the stated rule rules it out", explanation: "Correct. Following your school's academic rules is part of using AI responsibly." }
      ],
      answer: "d",
      source: { id: "src-aif-students", section: "AI as a learning partner" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    }
  ],

  sources: [
    {
      id: "src-claude-education",
      lead: "Anthropic. (2025, April 2).",
      title: "Introducing Claude for Education",
      tail: ".",
      url: "https://www.anthropic.com/news/introducing-claude-for-education",
      modules: [3],
      checked: false
    },
    {
      id: "src-anthropic-terms",
      lead: "Anthropic. (2025, October 8).",
      title: "Consumer terms of service",
      tail: ".",
      url: "https://www.anthropic.com/legal/consumer-terms",
      modules: [3],
      checked: false
    },
    {
      id: "src-openai-terms",
      lead: "OpenAI. (2026, January 1).",
      title: "Terms of use",
      tail: ".",
      url: "https://openai.com/policies/terms-of-use/",
      modules: [3],
      checked: false
    },
    {
      id: "src-openai-study-mode",
      lead: "OpenAI. (2025, July 29).",
      title: "Introducing study mode in ChatGPT",
      tail: ".",
      url: "https://openai.com/index/chatgpt-study-mode/",
      modules: [3],
      checked: false
    },
    {
      id: "src-claude-research",
      lead: "Anthropic. (2025, April 15).",
      title: "Claude takes research to new places",
      tail: ". Claude Blog.",
      url: "https://claude.com/blog/research",
      modules: [3],
      checked: false
    }
  ]
});
