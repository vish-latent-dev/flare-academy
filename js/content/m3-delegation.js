// DRAFT: rewrite in our own words
// m3-delegation.js: Module 3, Delegation. Three lessons (problem awareness,
// platform awareness, task delegation), the module's 12 quiz questions and the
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
    objective: "By the end of this unit, you can set a goal, pick the right tool and split the work.",
    badge: { id: "thoughtful-delegator", name: "Thoughtful Delegator" },
    lessons: [
      {
        id: "lesson-1",
        title: "Don’t skip the workout",
        topic: "Problem awareness",
        minutes: 9,
        competency: "delegation",
        objectives: [
          "Explain what Delegation means and name its three parts.",
          "Describe your goal and what a good result looks like before you open an AI tool.",
          "Tell whether a task’s point is to finish it or to learn from it.",
          "Split a learning task so the thinking stays yours."
        ],
        belief: "Using AI is always the smart move.",
        bet: {
          question: "AI writes your practice essay. Did you get better at writing?",
          // DRAFT: our words. "why" says what the guess is for.
          why: "Your answer shows how you think AI help affects your own learning. The lesson tests it on real tasks.",
          choices: ["Yes, I saw a good example", "No, I skipped the practice", "Only if I study it closely"],
          result: "Reading a strong essay helps a little. Your writing grows when you do the writing yourself."
        },
        sections: [
          // DRAFT: rewrite in our own words
          {
            heading: "Delegation starts before the chat",
            body: [
              "Delegation is the first skill in the AI Fluency Framework, created by Rick Dakan and Joseph Feller with Anthropic (Dakan et al., 2025). It means deciding what work you do, what work AI does, and how you split it. It also means deciding whether to use AI at all.",
              "The framework breaks Delegation into three parts. Problem awareness means knowing your goal and the work involved before AI enters the picture. Platform awareness means knowing what different AI tools can and can’t do. Task delegation means dividing the work so you and AI each do what you’re good at. This module gives each part its own lesson, starting with your goal."
            ],
            visual: {
              type: "flow",
              caption: "The three parts of Delegation, in the order you use them.",
              alt: "A flow diagram with three steps from left to right: problem awareness, know your goal; platform awareness, know your tools; task delegation, split the work.",
              steps: [
                { label: "Problem awareness", note: "Know your goal and what good looks like" },
                { label: "Platform awareness", note: "Know what each tool can and can’t do" },
                { label: "Task delegation", note: "Decide who does which part" }
              ]
            },
            check: {
              question: "You open a chatbot before deciding what you’re trying to do. Which part of Delegation did you skip?",
              choices: [
                { text: "Problem awareness", why: "Right. Knowing your goal comes first. Without it, you can’t tell whether AI’s help is any good." },
                { text: "Platform awareness", why: "Not quite. Platform awareness is about the tool. The missing piece here is your goal." },
                { text: "Task delegation", why: "Not quite. You can’t split a task well until you know what the task is for." }
              ],
              answer: 0
            }
          },
          {
            heading: "Picture a good result first",
            body: [
              "Problem awareness starts with two questions. What am I actually trying to do? What would a good result look like? Answer both before you type a word. If you can’t answer them, the AI can’t either.",
              "A clear picture of \"good\" does two jobs. It helps you write a better request, which you’ll practice in Unit 4. It also gives you a yardstick for judging what AI hands back. Without a yardstick, any confident answer can look finished.",
              "Write your picture down as two or three short points. Say who it’s for, what it must include and which rules it must follow."
            ],
            visual: {
              type: "grid",
              caption: "Answer these three questions before you open any AI tool.",
              layout: "checks",
              alt: "Three tiles. What’s the goal: finish a product or build a skill. What does good look like: who it’s for, what it must include and how long it is. What are the rules: your teacher’s AI policy and the tool’s terms.",
              tiles: [
                { label: "What’s the goal?", note: "Finish a product, or build a skill?", tone: "delegation" },
                { label: "What does good look like?", note: "Who it’s for, what it must include, how long", tone: "delegation" },
                { label: "What are the rules?", note: "Your teacher’s AI policy and the tool’s terms", tone: "delegation" }
              ]
            },
            callout: {
              kind: "example",
              text: "Vague goal: \"Do something for the history project.\" Clear goal: \"A 3-minute class talk on how the printing press spread ideas. I’ll use two sources I’ve read myself.\""
            },
            check: {
              question: "Which goal gives you the best yardstick for judging AI’s help?",
              choices: [
                { text: "\"Make my science poster good.\"", why: "Not quite. \"Good\" isn’t defined, so almost any result could pass." },
                { text: "\"Make it look like an A+ poster.\"", why: "Not quite. A grade isn’t a description. What would an A+ poster actually include?" },
                { text: "\"A poster for 9th graders that explains one experiment, with a labeled diagram and a clear conclusion.\"", why: "Right. It names the audience and what must be included, so you can check the result against it." }
              ],
              answer: 2
            }
          },
          // DRAFT: rewrite in our own words
          {
            heading: "Finish it or learn from it?",
            body: [
              "Here is the question that matters most for students. Is the point of this task to get it done, or to learn by doing it? A bake-sale sign-up sheet exists to be finished. A practice essay exists to make you a better writer.",
              "When the point is learning, the effort is the product. Your teacher doesn’t need another essay about the novel. You need the practice of writing one. If AI does the reps, you might get the grade but skip the workout. Then the skill isn’t there on test day.",
              "The AI Fluency for Students course makes a similar point: let AI coach or tutor you, not take your place. Whatever you hand in, you should be able to explain it on your own."
            ],
            visual: {
              type: "spectrum",
              caption: "Most schoolwork sits near the learning end. That’s where AI should coach, not do.",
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
              question: "Your teacher assigns 20 practice problems before a test. What’s the point?",
              choices: [
                { text: "To finish 20 problems as fast as possible", why: "Not quite. Your teacher doesn’t need the answers. You need the practice." },
                { text: "To build the skill you’ll need on the test", why: "Right. The problems are the workout, so doing them yourself is the point." },
                { text: "To show that you can use AI", why: "Not quite. The task is about the math, not the tool." }
              ],
              answer: 1
            }
          },
          {
            heading: "Split the work, keep the thinking",
            body: [
              "You rarely have to choose all or nothing. Keep the parts that are the learning: your argument, your problem-solving and your own words. Hand AI the support jobs. It can quiz you, explain a step another way, give hints or point out weak spots in your draft.",
              "Some tools are built for this. Study and learning modes ask you guiding questions instead of handing over answers. You can also ask any assistant to act as a coach. Either way, your teacher’s AI rules come first."
            ],
            visual: {
              type: "columns",
              caption: "On a learning task, you keep the thinking and AI plays coach.",
              alt: "Two columns. You keep: your ideas and argument, solving the problems, writing in your own words, and deciding what’s true. AI can support: quizzing you before a test, explaining a step another way, giving hints instead of answers, and feedback on a draft you wrote.",
              columns: [
                { label: "You keep", points: ["Your ideas and argument", "Solving the problems", "Writing in your own words", "Deciding what’s true"] },
                { label: "AI can support", points: ["Quizzing you before a test", "Explaining a step another way", "Giving hints, not answers", "Feedback on a draft you wrote"] }
              ]
            },
            callout: {
              kind: "tip",
              text: "Try the coach test. If AI vanished tomorrow, could you still do this kind of task? If not, change how you’re using it."
            },
            check: {
              question: "You’re studying for a biology test. Which use of AI keeps the learning yours?",
              choices: [
                { text: "Ask it to quiz you and explain what you missed", why: "Right. You still do the thinking, and AI acts like a coach." },
                { text: "Ask it to answer the practice test for you", why: "Not quite. Then the practice test can’t show what you still need to learn." },
                { text: "Ask it to write a study guide you’ll skim", why: "Not quite. Skimming someone else’s guide skips the work that helps you remember." }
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
            { text: "Making a sign-up sheet for your club’s bake sale", bin: "finish", why: "The goal is a sign-up sheet that works. AI can draft it fast. Check the dates and times yourself." },
            { text: "Solving practice problems before a math test", bin: "learn", why: "Solving them is the practice. Ask AI for a hint or to check your steps, not for the answers." },
            { text: "Writing a reminder message about your club’s meeting time", bin: "finish", why: "The goal is a clear reminder. Help with the wording is fine, as long as the details are right." },
            { text: "Practicing Spanish vocabulary before a quiz", bin: "learn", why: "Your brain has to do the remembering. AI can quiz you, but it can’t memorize for you." },
            { text: "Turning your test dates into a weekly study schedule", bin: "finish", why: "The schedule is a tool, not the lesson. Getting help here frees up time for the studying itself." },
            { text: "Reading an assigned chapter before Friday’s class discussion", bin: "learn", why: "The discussion depends on your own reading. A summary would skip the thinking you need to join in." },
            { text: "Making a packing list for a class field trip", bin: "finish", why: "Nobody grades a packing list. Let AI start it, then add what you know you’ll need." }
          ],
          summary: "When the point is to finish, AI help can save time, as long as you check the details. When the point is to learn, the effort is the learning. There, use AI as a coach: quizzes, hints and feedback."
        },
        aha: "If the task is the workout, don’t hand off the reps.",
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
            "Pick one assignment that’s due this week.",
            "Write one line: is the point to finish it, or to learn from it?",
            "Write two or three points that describe a good result, plus your teacher’s AI rule.",
            "If it’s a learning task and AI is allowed, paste the prompt below and work through it.",
            "Afterward, ask yourself: did I do the thinking, or did the AI?"
          ],
          prompt: "I’m working on [assignment] for [class]. The point is for me to learn [skill], so don’t do it for me. Act as a coach. First, ask me what I already know. Then ask me one question at a time, give hints only when I’m stuck, and point out mistakes without fixing them for me."
        },
        reflection: [
          "Which school task this week was a workout you should do yourself?",
          "When has a shortcut cost you later, like on a test?",
          "How will you know when AI help has turned into AI doing your learning?"
        ],
        sources: ["src-aif-course", "src-aif-terms", "src-aif-students", "src-claude-education"],
        ember: {
          start: "Some tasks are for finishing. Some are for learning. Let’s sort them!",
          aha: "If it’s the workout, you do the reps!"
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
          "Explain where a tool’s answers come from: its training, the web or your files.",
          "Check the age, privacy and access rules before you use a new tool."
        ],
        belief: "One chatbot can do everything.",
        bet: {
          question: "You need last night’s game score. Should you ask a chatbot with no web search?",
          // DRAFT: our words. "why" says what the guess is for.
          why: "Your pick shows what you expect a chatbot to know. The lesson compares it with other tools.",
          choices: ["Yes, it knows everything", "No, it may not know about last night", "Only if I ask politely"],
          result: "Without search, a chatbot only knows its training data, which stops at a cutoff date. It might still guess a score that sounds sure."
        },
        sections: [
          {
            heading: "A toolbox, not one tool",
            body: [
              "Platform awareness means knowing what different AI tools can and can’t do. \"AI\" isn’t one thing. It’s a toolbox, and each tool is built for a different job. Picking the wrong one is like using a hammer on a screw.",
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
                { text: "Image generator", why: "Not quite. It makes pictures. It won’t walk you through the chemistry." },
                { text: "AI inside your email", why: "Not quite. It works with your inbox, which has nothing to do with this job." },
                { text: "Study mode", why: "Right. It’s built to guide you with questions, so you do the thinking and the skill sticks." }
              ],
              answer: 2
            }
          },
          // DRAFT: rewrite in our own words
          {
            heading: "Ask where the answer comes from",
            body: [
              "Every tool’s answers come from somewhere. A chat assistant with no search writes from patterns it learned in training. Its knowledge stops at a cutoff date, and it can invent sources that look real. It can even write a web link it never opened.",
              "A search or research tool pulls in web pages and links them. That helps with recent events. But a link is a claim too, so open it and check that it says what the tool says. A tool working from your files is only as good as the files you gave it.",
              "Each type also has its own blind spot. Image tools can misspell words in pictures and make fake photos that look real. Coding assistants write code fast, but it still needs testing. Study modes are slower when all you need is a quick fact."
            ],
            visual: {
              type: "columns",
              caption: "Where a tool’s answer comes from tells you what to double-check.",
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
                { text: "Use the first three links without opening them", why: "Not quite. A link can lead to a page that doesn’t say what the tool claims." }
              ],
              answer: 0
            }
          },
          // DRAFT: rewrite in our own words
          {
            heading: "Every tool comes with rules",
            body: [
              "Every tool has terms of use, and they set rules like a minimum age. The rules differ from tool to tool. For example, the versions of the terms cited in this lesson say Claude’s consumer apps require users to be at least 18, while OpenAI allows users aged 13 to 17 with a parent’s or guardian’s permission. Terms change, so always check the tool’s current terms and your school’s rules.",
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
              text: "Age rules, privacy settings and features change. Don’t rely on a friend’s word or an old article. Read the tool’s own terms page."
            },
            check: {
              question: "A new AI app looks great, but its terms say users must be 18. You’re 15. What should you do?",
              choices: [
                { text: "Use it anyway, since everyone does", why: "Not quite. The terms are the rules for using the tool, and they apply to you too." },
                { text: "Ask your teacher about a tool your school allows", why: "Right. Your school can point you to a tool you’re allowed to use." },
                { text: "Sign in with an older friend’s account", why: "Not quite. That breaks the terms and puts your friend’s account at risk." }
              ],
              answer: 1
            }
          }
        ],
        tryIt: {
          engine: "pick-reveal",
          title: "Match the job to the tool",
          instructions: "Read each school job. Pick the tool type that fits best, then see why each option fits or doesn’t.",
          label: "",
          rounds: [
            {
              prompt: "You need last night’s game score for the school news.",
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
                { text: "Chat assistant that writes you a summary", why: "Not the best. A summary is quick, but reading one isn’t the same as practicing." },
                { text: "Coding assistant", why: "Not a fit. There’s no code to write here." }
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
                { text: "Image generator", why: "Not a fit. Pictures aren’t sources for a history paper." }
              ],
              best: 1
            },
            {
              prompt: "Your coding club needs a small script for its sign-up page, and the mentor allows AI.",
              options: [
                { text: "Coding assistant", why: "Best fit. It can write and explain the script. Test it before the club relies on it." },
                { text: "Image generator", why: "Not a fit. It can draw a page, but it can’t write working code." },
                { text: "Search tool", why: "Not the best. It can find examples, but you’d still have to adapt them yourself." }
              ],
              best: 0
            },
            {
              prompt: "You want 20 fun name ideas for your club’s podcast.",
              options: [
                { text: "Research tool", why: "Not the best. Searching the web is slow and not needed for fresh ideas. Do a quick search later to check that a name isn’t taken." },
                { text: "Chat assistant", why: "Best fit. Brainstorming doesn’t need recent facts, and a chat assistant is quick at it." },
                { text: "AI inside your email", why: "Not a fit. It doesn’t need to read your inbox to brainstorm." }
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
          "Every tool has a blind spot, so check the part it’s weakest at.",
          "Read the tool’s terms and your school’s rules before you start."
        ],
        // DRAFT: rewrite in our own words
        exercise: {
          title: "Tool audit",
          time: "10 min",
          intro: "Use only AI tools your school allows, and never enter personal information. You can do most of this from a tool’s website and terms page, without signing in.",
          steps: [
            "Pick one AI tool you use or might use.",
            "Find its terms of use. Write down its minimum age and any rules for users under 18.",
            "Find its privacy settings or policy. Does it say whether chats can be used for training?",
            "Write one job it’s great for and one job it’s wrong for.",
            "If you’re allowed to use the tool, paste the prompt below and compare its answer with what you found. Its answer about itself can be wrong, so trust the terms page over the chat."
          ],
          prompt: "I’m a high school student deciding when to use you. In a short table, list three jobs you’re good at, three you’re not good at, and what I should double-check in each case. Tell me whether you can search the web right now. Then tell me where to find your terms and privacy settings."
        },
        reflection: [
          "Which AI tool do you reach for out of habit? Is it the best one for most of your jobs?",
          "What surprised you in a tool’s terms or privacy settings?"
        ],
        sources: ["src-aif-terms", "src-anthropic-terms", "src-openai-terms", "src-anthropic-consumer-terms"],
        ember: {
          start: "So many AI tools! Let’s match each job to the right one.",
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
        belief: "A task is either an AI task or it isn’t.",
        bet: {
          question: "Is it okay to use AI to check your essay’s grammar?",
          // DRAFT: our words. "why" says what the guess is for.
          why: "Your answer shows how you’d decide when AI help is allowed. The lesson gives you a way to check.",
          choices: ["Always okay", "Never okay", "It depends on the rules for that essay"],
          result: "It depends. In one class it’s allowed help. On a timed in-class essay with a no-AI rule, it isn’t."
        },
        sections: [
          {
            heading: "Three ways to split a task",
            body: [
              "Task delegation means dividing work between you and AI so each does what it’s best at. You bring judgment, your own voice and knowledge of your class and goals. AI brings speed, patience and a huge range of patterns.",
              "Any task can land in one of three places. Human-led: you do the core work, and AI plays a small support role or none. AI-assisted: AI does a real share, while you direct it, check it and own the result. Not appropriate: the rules or the risks rule AI out."
            ],
            visual: {
              type: "columns",
              caption: "Three ways to split a task between you and AI.",
              alt: "Three columns. Human-led: you do the core thinking and making, AI might quiz you or give light feedback, best when the skill or your voice is the point. AI-assisted: AI drafts, organizes or explains, you direct, check and fix, best when the goal is a finished product. Not appropriate: a rule says no AI, private information or someone’s consent is at stake, or you couldn’t check or explain the result.",
              columns: [
                { label: "Human-led", points: ["You do the core thinking and making", "AI might quiz you or give light feedback", "Best when the skill or your voice is the point"] },
                { label: "AI-assisted", points: ["AI drafts, organizes or explains", "You direct, check and fix", "Best when the goal is a finished product"] },
                { label: "Not appropriate", points: ["A rule says no AI", "Private info or someone’s consent is at stake", "You couldn’t check or explain the result"] }
              ]
            },
            check: {
              question: "Your club needs a flyer by Friday. AI is allowed, and you’ll check every detail. Which split fits?",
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
              "The right split depends on conditions, not just the task. Check four things. What do your teacher and school allow? Is the skill itself the point? Does it involve private information or someone else’s consent? Can you check and explain whatever AI produces?",
              "Change one condition and the answer changes. Grammar help on a take-home essay might be fine. The same help on a timed essay with a no-AI rule is not. That’s why every card in this lesson’s Try it lists its rules."
            ],
            visual: {
              type: "flow",
              caption: "Four questions that decide how to split a task.",
              alt: "A flow diagram with five steps. Rules: do your teacher and school allow AI here? Purpose: is the skill itself the point? Privacy: is anyone’s private information involved? Checkable: can you check and explain the result? Decide: human-led, AI-assisted or not appropriate.",
              steps: [
                { label: "Rules", note: "Do your teacher and school allow AI here?" },
                { label: "Purpose", note: "Is the skill itself the point?" },
                { label: "Privacy", note: "Is anyone’s private info involved?" },
                { label: "Checkable", note: "Can you check and explain the result?" },
                { label: "Decide", note: "Human-led, AI-assisted or not appropriate", gate: true }
              ]
            },
            callout: {
              kind: "watch",
              text: "If the rules are unclear, ask your teacher before you use AI, not after. \"I didn’t know\" is hard to prove once the work is handed in."
            },
            check: {
              question: "Same essay, two classes. Class A allows AI for grammar checks. Class B says no AI at all. What changes?",
              choices: [
                { text: "Nothing, since grammar checks are always fine", why: "Not quite. Class B’s rule says no AI at all, and that includes grammar checks." },
                { text: "In class A, AI should write the essay", why: "Not quite. Class A allows grammar checks, not writing." },
                { text: "In class B, AI is not appropriate for this essay", why: "Right. Same task, different rule, different answer." }
              ],
              answer: 2
            }
          },
          {
            heading: "Break big projects into pieces",
            body: [
              "Big projects aren’t one task. They’re a chain of smaller ones, and each piece can land in a different place. Choosing your topic and writing your argument might be human-led. Formatting citations might be AI-assisted, as long as you check them.",
              "Make a quick plan before you start. List the pieces, label each one and note the rule behind each label. If your teacher asks how you used AI, your plan already has the answer."
            ],
            visual: {
              type: "flow",
              caption: "One history project, split piece by piece. Your teacher’s rules could change any label.",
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
                { text: "Writing your thesis statement", why: "Not quite. Your thesis is your argument, so it’s the core of the learning." },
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
            { text: "Bake-sale flyer for your club. No AI rules. You’ll check every date and price.", bin: "assisted", why: "The goal is a finished flyer. AI can draft it while you check the facts." },
            { text: "Personal reflection for English. AI is allowed only for a final spelling check. You’re graded on your own ideas.", bin: "human", why: "The ideas and voice must be yours. A spelling check at the end is the only AI role allowed." },
            { text: "Newsletter summary of a student council meeting you attended. Your adviser allows AI. You’ll check it against your notes.", bin: "assisted", why: "AI can turn your notes into a draft. You were there, so you can catch anything it gets wrong." },
            { text: "Math homework graded on the work you show. AI may explain a concept but may not solve assigned problems.", bin: "human", why: "You solve the problems. AI can explain an idea you’re stuck on, within the rule." },
            { text: "A friend wants you to paste another friend’s private messages into a chatbot to \"decode\" them. Nobody asked that friend.", bin: "no", why: "Those messages aren’t yours to share. Without your friend’s consent, AI isn’t appropriate here." },
            { text: "Sign-up page for the coding club. Your mentor allows AI. It must work by Friday, and you’ll test it.", bin: "assisted", why: "A working page is the goal. AI can write code fast, and your testing makes it trustworthy." },
            { text: "Take-home history test. Instructions: open notes, no AI.", bin: "no", why: "Open notes doesn’t mean open AI. The instructions rule it out." },
            { text: "Science fair experiment you must design yourself. Judges will ask about every choice. AI is allowed only for background questions.", bin: "human", why: "The design is yours to explain. AI can answer background questions, and nothing more." }
          ],
          summary: "Several cards looked alike but landed in different bins. The rules, the purpose and other people’s privacy decided each one. Same task, different rules, different answer."
        },
        aha: "Same task, different rules, different answer.",
        takeaways: [
          "Every task lands in one of three places: human-led, AI-assisted or not appropriate.",
          "Rules, purpose, privacy and whether you can check the result decide the split.",
          "Change one condition and the right answer can change.",
          "Split big projects into pieces, and label each one.",
          "When the rules are unclear, ask before you use AI."
        ],
        // DRAFT: rewrite in our own words
        exercise: {
          title: "Make a delegation plan",
          time: "10–15 min",
          intro: "Use an AI tool your school allows, and never share personal information. You can also make the whole plan on paper, without AI.",
          steps: [
            "Pick a project you’re working on now, and write your teacher’s AI rules at the top.",
            "List the pieces of work, from start to finish.",
            "Label each piece human-led, AI-assisted or not appropriate, and write the reason.",
            "Paste the prompt below and compare the AI’s labels with yours. Where you disagree, decide who’s right and why. Your teacher’s rules win over the AI’s suggestions.",
            "Keep the plan. It shows how you used AI if anyone asks."
          ],
          prompt: "Help me make a delegation plan for [project]. My teacher’s AI rules are: [rules]. My goal is [goal]. First, ask me what a great result looks like. Then help me list the separate pieces of work. For each piece, suggest human-led, AI-assisted or not appropriate, and explain why using my rules. Don’t do any of the pieces yet."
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
    // DRAFT: rewrite in our own words
    {
      id: "Q-DEL-01",
      module: "delegation",
      lesson: "lesson-1",
      objective: "Tell problem awareness apart from product description",
      competency: "delegation",
      difficulty: "medium",
      type: "concept",
      text: "Problem awareness and product description both involve knowing what you want. What separates the two?",
      choices: [
        { id: "a", text: "Problem awareness is knowing what each different AI tool can and can’t do well; product description is listing what the finished result needs to include", explanation: "Not quite. Knowing what tools can and can’t do is platform awareness. Problem awareness is about your goal and the work, not the tools." },
        { id: "b", text: "Problem awareness is checking what AI produced against your goal; product description is setting that goal before you even begin", explanation: "Not quite. This flips the order. Checking output against your goal is product discernment, and understanding the goal comes first." },
        { id: "c", text: "Problem awareness is understanding your goal and the work before involving AI; product description is telling AI the output and audience you want", explanation: "Correct. Problem awareness happens before any AI is involved, and product description turns that picture into a clear request. You can’t describe what you haven’t worked out." },
        { id: "d", text: "Problem awareness is splitting the work between you and AI; product description is giving AI step-by-step instructions it should follow", explanation: "Not quite. Splitting the work is task delegation, and step-by-step instructions are process description. Neither one is about understanding your goal." }
      ],
      answer: "c",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Delegation (Problem Awareness); Description (Product Description)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-02",
      module: "delegation",
      lesson: "lesson-1",
      objective: "Tell whether a task’s point is to finish it or to learn from it",
      competency: "delegation",
      difficulty: "easy",
      type: "scenario",
      text: "Jordan builds two budget spreadsheets this week. One is for the student council’s spring dance, and the adviser, who allows AI, just needs correct totals. The other is for Personal Finance, where Mr. Hale wants students to practice writing formulas and his rule allows AI for hints only. How should Jordan treat the two?",
      choices: [
        { id: "a", text: "The dance budget is a finish task AI can help with; the class budget is a learning task where formulas are the workout", explanation: "Correct. The two products look alike, but their purposes differ. The council needs working totals, which Jordan still checks, while Mr. Hale’s class needs Jordan to practice the formulas himself." },
        { id: "b", text: "Both are finish tasks, since the two spreadsheets will end up looking almost exactly the same once they’re done", explanation: "Not quite. This judges a task by what it produces. Problem awareness asks what the work is for, and the class budget exists to build a skill." },
        { id: "c", text: "Both are learning tasks, since building any spreadsheet, for any reason, will grow Jordan’s skills a little", explanation: "Not quite. Almost any task teaches something, but the council only needs correct totals. Treating every task as a workout gives up time AI could save." },
        { id: "d", text: "The class budget is a finish task because it’s graded; the dance budget is a learning task because real money is at stake", explanation: "Not quite. A grade doesn’t make something a finish task. The class budget is graded on a skill, so writing the formulas is the point." }
      ],
      answer: "a",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Delegation (Problem Awareness)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-03",
      module: "delegation",
      lesson: "lesson-1",
      objective: "Split a learning task so the thinking stays yours",
      competency: "delegation",
      difficulty: "medium",
      type: "exhibit",
      text: "Ana’s chemistry teacher allows AI for test review but not for graded homework. To get ready for Friday’s stoichiometry test, Ana writes this prompt. Which change would most improve it?",
      exhibit: {
        kind: "prompt",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "I have a stoichiometry test on Friday. Make me a complete study guide that works out every type of problem step by step, so I can read through it the night before." }
        ]
      },
      choices: [
        { id: "a", text: "Ask for even more problem types, so the guide covers more of what could be on the test", explanation: "Not quite. More worked examples means more reading, not more practice. The issue is who does the solving, not how much is covered." },
        { id: "b", text: "Ask it to cite a textbook page for each worked example, so Ana can check each answer", explanation: "Not quite. Checking accuracy is good discernment, but a perfectly accurate guide still leaves Ana reading answers instead of solving problems." },
        { id: "c", text: "Ask for the whole guide as a one-page table, so it’s quicker to review the night before", explanation: "Not quite. A tidier format makes skimming easier, but skimming is the problem. A format fix can’t solve a delegation mistake." },
        { id: "d", text: "Ask it to give her one problem at a time and offer hints only when she gets stuck", explanation: "Correct. Test review exists to build the skill, so Ana should do the reps. Turning the AI into a coach keeps the solving hers." }
      ],
      answer: "d",
      source: { id: "src-claude-education", section: "Learning mode" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-04",
      module: "delegation",
      lesson: "lesson-1",
      objective: "Use the coach test to tell AI support from AI doing your learning",
      competency: "delegation",
      difficulty: "easy",
      type: "scenario",
      text: "Ms. Park lets her geometry students use AI to explain proof steps, but not to write their proofs. Sam has asked AI to explain every proof this month, and his homework grades are up. Which sign would best tell Sam that AI has started doing his learning for him?",
      choices: [
        { id: "a", text: "His homework grades keep rising the more often he uses AI for help", explanation: "Not quite. Homework grades can rise even when the skill isn’t growing. The real test is what Sam can do without help." },
        { id: "b", text: "He can’t start a new proof on his own when AI isn’t available", explanation: "Correct. That’s the coach test: if AI vanished, could you still do this kind of task? If not, the AI has been doing the workout." },
        { id: "c", text: "A few of the AI’s explanations turn out to contain mistakes", explanation: "Not quite. Mistakes are a reason to check AI’s work, which is discernment. They don’t show whether Sam is learning." },
        { id: "d", text: "He uses AI more often than most of his classmates do", explanation: "Not quite. How often he uses AI matters less than how he uses it. Frequent coaching can still keep the thinking his." }
      ],
      answer: "b",
      source: { id: "src-aif-students", section: "AI as a learning partner" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    // DRAFT: rewrite in our own words
    {
      id: "Q-DEL-05",
      module: "delegation",
      lesson: "lesson-2",
      objective: "Define platform awareness precisely",
      competency: "delegation",
      difficulty: "hard",
      type: "concept",
      text: "Which of the following best describes platform awareness within the Delegation competency?",
      choices: [
        { id: "a", text: "Making careful, responsible choices about which AI tools you use and how you use them", explanation: "Not quite. That’s creation diligence, part of Diligence. It’s about using tools responsibly, while platform awareness is about knowing what they can do." },
        { id: "b", text: "Knowing what different AI systems are capable of and where each one falls short", explanation: "Correct. Platform awareness means knowing each system’s strengths and limits, such as whether it can search the web or only draws on its training." },
        { id: "c", text: "Judging whether an AI’s communication style suits your needs during a conversation", explanation: "Not quite. That’s performance discernment, part of Discernment. It happens during the chat, while platform awareness guides which tool you pick." },
        { id: "d", text: "Dividing the work so that you and the AI each handle what you do best", explanation: "Not quite. That’s task delegation, the next part of Delegation. You need platform awareness first to know what AI does best." }
      ],
      answer: "b",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Delegation (Platform Awareness); Diligence (Creation Diligence)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-06",
      module: "delegation",
      lesson: "lesson-2",
      objective: "Explain where a tool’s answers come from",
      competency: "delegation",
      difficulty: "medium",
      type: "scenario",
      text: "Priya missed the biology class on chapter 7. She uploads her notes on chapters 5 and 6 to an AI tool her teacher allows for review, then asks for a practice quiz on chapters 5 to 7. The chapter 7 questions don’t match what her teacher taught. What is the most likely cause?",
      choices: [
        { id: "a", text: "Chapter 7 falls after the tool’s knowledge cutoff date, so that material isn’t part of what it learned yet", explanation: "Not quite. A knowledge cutoff limits what a model knows about events after its training. A textbook chapter isn’t news, and the real gap is in Priya’s files." },
        { id: "b", text: "Her notes were too long for the tool’s context window, so it quietly dropped chapter 7", explanation: "Not quite. Chapter 7 was never in her notes, so there was nothing to drop. Running out of context isn’t the issue here." },
        { id: "c", text: "It searched the web on its own and mixed in another school’s version of chapter 7", explanation: "Not quite. Nothing suggests this tool searched the web. The clue is in what Priya uploaded: her notes stop at chapter 6." },
        { id: "d", text: "Her files had nothing on chapter 7, so for that part it fell back on general patterns from training", explanation: "Correct. A tool working from your files only knows what you gave it. Where her notes had a gap, it wrote from general training patterns, not from her class." }
      ],
      answer: "d",
      source: { id: "src-aif-terms", section: "AI Technical Concepts: Context window; Knowledge cutoff date" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-07",
      module: "delegation",
      lesson: "lesson-2",
      objective: "Predict a tool’s blind spot from where its answer comes from",
      competency: "delegation",
      difficulty: "medium",
      type: "exhibit",
      text: "Web search was turned off for this chat. What is the biggest problem with the AI’s reply?",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "Who won last night’s regional robotics final? I need it for the school news." },
          { speaker: "AI", text: "The Ironclads won last night’s regional final, 212 to 198. Source: the league’s official results page, posted right after the event." }
        ]
      },
      choices: [
        { id: "a", text: "With search off, it relies on training that ends at a cutoff, so the score and source may be made up", explanation: "Correct. Last night is past its knowledge cutoff, and a chat with no search can still name a source it never opened. Use a search tool, then open the page." },
        { id: "b", text: "It names just one results page, so it needs at least a second source before you can trust the score", explanation: "Not quite. This assumes the first source is real. With search off, the AI may have invented the page, so counting sources misses the problem." },
        { id: "c", text: "It should have shown its reasoning step by step before it gave you the final score", explanation: "Not quite. Thinking step by step can’t supply news the model never saw. The gap is in where the answer comes from, not how it’s explained." },
        { id: "d", text: "Last night’s results are too recent for AI tools in general to report them accurately", explanation: "Not quite. A search tool can find recent results and link them. The problem is this tool with search turned off, not AI in general." }
      ],
      answer: "a",
      source: { id: "src-aif-terms", section: "AI Technical Concepts: Knowledge cutoff date; Hallucination" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-08",
      module: "delegation",
      lesson: "lesson-2",
      objective: "Give a connected tool only the access its job needs",
      competency: "delegation",
      difficulty: "medium",
      type: "scenario",
      text: "Mr. Okafor lets his chemistry students use AI to plan and organize, but not to write lab reports. Maya wants an assistant to turn her lab group’s due dates into a two-week schedule. It offers to connect to her whole school account: email, documents and calendar. What is her best next move?",
      choices: [
        { id: "a", text: "Connect everything, since giving the AI more information tends to lead to better answers", explanation: "Not quite. More access isn’t free. A connected tool can see everything you open to it, and this job needs only the dates." },
        { id: "b", text: "Connect everything, but first turn off the setting that lets chats train future models", explanation: "Not quite. That handles the privacy check but skips the access check. The tool could still read every email and document." },
        { id: "c", text: "Give it only what the job needs, like pasting in the due dates or connecting just the calendar", explanation: "Correct. Tools that connect to your accounts can do more, but they can also see more. Matching access to the job keeps the rest of her account private." },
        { id: "d", text: "Skip AI for this job, since tools that connect to school accounts put students’ privacy at risk", explanation: "Not quite. Planning is allowed, and the risk comes from too much access, not from AI itself. Limiting access solves it." }
      ],
      answer: "c",
      source: { id: "src-claude-research", section: "Google Workspace" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    // DRAFT: rewrite in our own words
    {
      id: "Q-DEL-09",
      module: "delegation",
      lesson: "lesson-3",
      objective: "Tell task delegation apart from nearby framework ideas",
      competency: "delegation",
      difficulty: "easy",
      type: "concept",
      text: "Which statement best captures task delegation in the AI Fluency Framework?",
      choices: [
        { id: "a", text: "Having AI carry out a specific task exactly as a person instructed it", explanation: "Not quite. That’s automation, one of the ways people and AI interact. Task delegation is the earlier decision about who should do which part." },
        { id: "b", text: "Setting up AI to work on its own for you, using knowledge and behaviors you gave it", explanation: "Not quite. That’s agency, where AI acts on your behalf. Task delegation decides whether, and how much, work to hand over in the first place." },
        { id: "c", text: "Telling the AI, step by step, how it should approach your request", explanation: "Not quite. That’s process description, part of Description. It shapes how AI does a job after you’ve decided to give it one." },
        { id: "d", text: "Deciding how to divide the work so that you and AI each do what you’re best at", explanation: "Correct. Task delegation means distributing work between people and AI to use the strengths of each, including deciding what stays yours." }
      ],
      answer: "d",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Delegation (Task Delegation); Human-AI Interaction Modes" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-10",
      module: "delegation",
      lesson: "lesson-3",
      objective: "Tell human-led, AI-assisted and not appropriate apart",
      competency: "delegation",
      difficulty: "medium",
      type: "concept",
      text: "This unit sorts tasks into human-led, AI-assisted and not appropriate. What separates AI-assisted work from human-led work?",
      choices: [
        { id: "a", text: "In AI-assisted work, AI does a real share that you direct and check; in human-led work, AI’s role is small or none", explanation: "Correct. The line is how much of the core work AI does. Human-led work can still include light support, like a quiz or feedback on your draft." },
        { id: "b", text: "Human-led work keeps AI out, even for a quiz; AI-assisted work is any task where AI is used for even one small part", explanation: "Not quite. Human-led work can include a small AI role, like quizzing you or a final spelling check. Any AI use doesn’t make a task AI-assisted." },
        { id: "c", text: "Human-led work is any task where a rule bans AI; AI-assisted work is any task where your teacher’s rules allow it", explanation: "Not quite. When a rule bans AI, the task is not appropriate for AI. Human-led is a choice about who does the core work." },
        { id: "d", text: "AI-assisted work is anything you’re able to check yourself; human-led work is anything you aren’t able to check", explanation: "Not quite. Being able to check the result is a condition for using AI at all. If you couldn’t check or explain it, AI isn’t appropriate." }
      ],
      answer: "a",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Delegation (Task Delegation)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-11",
      module: "delegation",
      lesson: "lesson-3",
      objective: "Spot when privacy or consent rules AI out, even when a teacher allows it",
      competency: "delegation",
      difficulty: "hard",
      type: "scenario",
      text: "For psychology class, your group surveyed 40 classmates about stress, and the forms include names and personal answers. Ms. Grant allows AI for any part of the project, as long as you check its work. Which piece should your group still label not appropriate?",
      choices: [
        { id: "a", text: "Asking AI to explain the difference between a mean and a median score", explanation: "Not quite. Explaining a concept involves no one’s private information, so it’s a fair support job under Ms. Grant’s rule." },
        { id: "b", text: "Pasting the completed forms, names included, into a chatbot to find patterns", explanation: "Correct. A teacher’s permission doesn’t cover your classmates’ private answers. They never agreed to have their names and answers shared with an AI tool, so privacy and consent rule it out." },
        { id: "c", text: "Writing the conclusion that explains what your group’s results mean", explanation: "Not quite. Your group should lead the conclusion because it’s your argument, but that makes it human-led. Not appropriate means AI shouldn’t be used at all." },
        { id: "d", text: "Having AI suggest a chart for the group’s totals, with no names attached", explanation: "Not quite. Totals with no names don’t expose anyone, so this fits AI-assisted work, as long as you check the chart." }
      ],
      answer: "b",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Delegation (Task Delegation); Diligence (Creation Diligence)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-12",
      module: "delegation",
      lesson: "lesson-3",
      objective: "Check an AI’s delegation plan against the stated rules",
      competency: "delegation",
      difficulty: "hard",
      type: "exhibit",
      text: "Ms. Chen’s lab report rule: AI may format tables and citations and check grammar, but the analysis and conclusion must be your own thinking. Ravi asks an AI for a delegation plan and gets this reply. Which step breaks her rule?",
      exhibit: {
        kind: "reply",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "AI", text: "Here’s your plan. 1) Data table: AI-assisted. I format it, you check the numbers. 2) Analysis: human-led. You write it, I check the grammar. 3) Conclusion: human-led. I draft a version, you rewrite it in your words. 4) Citations: AI-assisted. I format them, you check each one." }
        ]
      },
      choices: [
        { id: "a", text: "Step 1, because the numbers in the data table are Ravi’s own lab results", explanation: "Not quite. The rule lets AI format tables, and Ravi still checks the numbers. Formatting doesn’t change his results." },
        { id: "b", text: "Step 2, because a grammar check means AI has already worked on the analysis", explanation: "Not quite. The rule allows grammar checks. A small support role like this still leaves the analysis human-led." },
        { id: "c", text: "Step 3, because an AI-drafted conclusion is AI-assisted, whatever the label says", explanation: "Correct. The work decides the split, not the label. If AI drafts the conclusion, AI did the core thinking the rule saves for Ravi, and rewording doesn’t change that." },
        { id: "d", text: "Step 4, because citations need to be formatted by hand for the lab report to count", explanation: "Not quite. The rule lets AI format citations, as long as Ravi checks each entry." }
      ],
      answer: "c",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Delegation (Task Delegation)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    // DRAFT: our words. Challenge round (challenge: true): 3 harder questions drafted by Claude Code (AI) on 2026-11-30. The quiz never draws them; they stay review: "draft" until two teammates review each one.
    {
      id: "Q-DEL-C1",
      module: "delegation",
      lesson: "lesson-1",
      objective: "Spot when a coach’s hint turns into doing the reps for you",
      competency: "delegation",
      difficulty: "hard",
      type: "exhibit",
      challenge: true,
      text: "Your algebra teacher allows AI for hints on practice problems, but not for answers. Before a test, you ask an AI to coach you through a practice set, one hint at a time. What is the real problem with this reply?",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "Problem 4: solve 3(x − 4) = 2x + 5. I distributed and got 3x − 12 = 2x + 5. What’s my next step?" },
          { speaker: "AI", text: "Nice work, your distributing is right! Hint: get the x terms on one side. Subtract 2x from both sides to get x − 12 = 5. Then add 12 to both sides, so x = 17. Ready for problem 5?" }
        ]
      },
      choices: [
        { id: "a", text: "The praise at the start, since a coach should point out mistakes instead of what you did right", explanation: "Not quite. Saying which step is right is useful feedback. It tells you what to keep, and it doesn’t do any of the work for you." },
        { id: "b", text: "The \"hint\" goes on to finish the problem, so the AI did the steps the test will ask you to do", explanation: "Correct. A hint points you to the next move and then stops. This one works the rest of the problem, so the AI did the reps. On test day, those steps are yours to do alone." },
        { id: "c", text: "The math needs checking, since a coach’s steps can be wrong even when they look neat and clear", explanation: "Not quite. Checking AI’s steps is a good habit, and these steps happen to be right. The problem is who did them, not whether they’re correct." },
        { id: "d", text: "The reply is fine, since it calls itself a hint and your teacher’s rule allows hints on practice", explanation: "Not quite. The rule is about what the AI does, not what it calls it. This reply hands over the answer, so it breaks the rule even with a hint label." }
      ],
      answer: "b",
      source: { id: "src-claude-education", section: "Learning mode" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-C2",
      module: "delegation",
      lesson: "lesson-2",
      objective: "Check each part of a reply based on where it came from",
      competency: "delegation",
      difficulty: "hard",
      type: "exhibit",
      challenge: true,
      text: "Web search was on for this chat, and you plan to print the reply in the school newsletter. Which plan checks the right things before it goes to print?",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "When is this year’s regional science fair? Also add one fun fact about science fairs for the newsletter." },
          { speaker: "AI", text: "This year’s regional science fair is on March 14, according to the fair’s official page (link). Fun fact: studies show that students who enter a science fair are twice as likely to choose a science career." }
        ]
      },
      choices: [
        { id: "a", text: "Print both parts as written, since search was on and the reply links to the fair’s official page", explanation: "Not quite. Search being on doesn’t mean each sentence came from the web. The fun fact has no link, so you can’t tell where it came from, and a chat can invent studies and numbers." },
        { id: "b", text: "Check just the fun fact, since the date came from an official page the tool linked right beside it", explanation: "Not quite. A link is a claim too. Open the page and make sure it really says March 14 before you print the date." },
        { id: "c", text: "Check just the date, since a general fact about studies is the kind of thing AI learns in training", explanation: "Not quite. A fact with no link may come from training, where AI can make up studies and numbers that sound real. That makes it the part that most needs a source." },
        { id: "d", text: "Open the fair’s page to confirm the date, and find a real source for the unlinked fun fact", explanation: "Correct. The two parts came from different places. The date has a link you can open and read. The fun fact has nothing behind it, so find a real source or cut it." }
      ],
      answer: "d",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Delegation (Platform Awareness); AI Technical Concepts: Hallucination" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DEL-C3",
      module: "delegation",
      lesson: "lesson-3",
      objective: "Check each piece of a plan against the condition in a teacher’s rule",
      competency: "delegation",
      difficulty: "hard",
      type: "scenario",
      challenge: true,
      text: "Your health class group is making a flyer for a school food drive. Your teacher’s rule: you may use AI for any piece you can check and explain. The plan has three pieces. 1) AI drafts the English text, and you check each date and time. 2) AI translates the flyer into a language no one in your group reads, and you print it as is. 3) AI suggests three layouts, and your group picks one. What does the plan need?",
      choices: [
        { id: "a", text: "Piece 2: get someone who reads that language to check the translation before you print it", explanation: "Correct. The rule allows AI for work you can check. No one in your group can check this translation, so as planned it’s not appropriate. A teacher or family member who reads the language could check it and make it AI-assisted." },
        { id: "b", text: "Piece 1: the English text is the heart of the flyer, so your group should write it without AI", explanation: "Not quite. A flyer’s goal is a finished product, and you check each date and time. That fits AI-assisted work under this rule." },
        { id: "c", text: "Piece 3: picking from AI’s layouts means the design isn’t your group’s own, which breaks the rule", explanation: "Not quite. Choosing among options is directing the work, and you can explain why you picked one. The rule allows this." },
        { id: "d", text: "Keep the plan as it is, since the teacher’s rule allows AI for any piece of this group project", explanation: "Not quite. The rule has a condition: you have to be able to check and explain the piece. Piece 2 fails it, since no one in the group can read the translation." }
      ],
      answer: "a",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Delegation (Task Delegation); Diligence (Deployment Diligence)" },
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
      url: "https://claude.com/resources/articles/research",
      modules: [3],
      checked: false
    }
  ]
});
