// m7-frontier.js: Module 7, Frontier: Where AI Is Going. Three lessons on
// open-book AI (RAG), workflows and agents, and big ideas to watch, plus the
// module's 12 quiz questions and the new sources they cite.
// Loads after js/curriculum.js and js/sources.js (see the load order there).
// DRAFT: rewrite in our own words
registerModule({
  module: {
    id: "frontier",
    number: 7,
    track: "D",
    competency: null,
    title: "Frontier: Where AI Is Going",
    tagline: "AI keeps changing fast, and the skills from this course are how you keep up.",
    objective: "By the end of this unit, you can explain how open-book AI and AI agents work, judge where people must stay in the loop, and use the 4Ds to size up new ideas in AI.",
    badge: { id: "frontier-scout", name: "Frontier Scout" },
    lessons: [
      // DRAFT: rewrite in our own words
      {
        id: "lesson-1",
        title: "Open-book AI",
        topic: "Retrieval-augmented generation (RAG)",
        minutes: 9,
        competency: "discernment",
        objectives: [
          "Explain the difference between AI answering from memory and answering from documents",
          "Describe the two steps of retrieval-augmented generation: retrieve, then generate",
          "Explain why open-book AI can make up fewer facts, but not zero",
          "Check an open-book answer against the passage it used"
        ],
        belief: "Once AI looks it up, it can’t make things up.",
        bet: {
          question: "A study helper searches your class notes before it answers. Can it still get a fact wrong?",
          // DRAFT: our words. "why" says what the guess is for.
          why: "Your answer shows how much you trust an AI that looks things up first. The lesson tests it.",
          choices: ["No, it’s reading my notes", "Yes, it can still slip", "Only if my notes are wrong"],
          result: "It can still slip: it might grab the wrong page, or add something the page never said."
        },
        sections: [
          // DRAFT: rewrite in our own words
          {
            heading: "Closed book or open book?",
            body: [
              "Unless it’s connected to search or your files, a chatbot answers from memory. It writes from patterns it learned in training, like a student taking a closed-book test. That memory stops at a cutoff date. It also never included your class notes, your club’s schedule or last week’s news.",
              "Open-book AI adds a step. Before it writes, it searches a set of documents for passages that match your question. Then it writes its answer from those passages. A 2020 research paper called this recipe retrieval-augmented generation, or RAG. The authors’ system searched Wikipedia. It wrote more specific, factual answers than a model working from memory alone."
            ],
            visual: {
              type: "columns",
              caption: "Two ways an AI can answer",
              pairing: "contrast",
              alt: "Two columns. From memory: writes from patterns learned in training, knows nothing after its cutoff date, and never saw your notes. Open book: searches chosen documents first, can use newer or local material, and can point to the passage it used.",
              columns: [
                { label: "From memory (closed book)", points: ["Writes from patterns learned in training", "Knows nothing after its cutoff date", "Never saw your notes or handouts"] },
                { label: "From documents (open book)", points: ["Searches chosen documents first", "Can use newer or local material", "Can point to the passage it used"] }
              ]
            },
            check: {
              question: "Your coach posted a new practice schedule this morning. Which AI could answer \"When is practice?\" correctly?",
              choices: [
                { text: "One that searches the posted schedule first", why: "Right. The schedule is brand new and local, so only an open-book AI can read it." },
                { text: "Any chatbot, answering from memory", why: "Not quite. The schedule came out after training, so memory alone can only guess." },
                { text: "Neither, because AI can’t read schedules", why: "Not quite. An AI that retrieves the schedule can read it and answer from it." }
              ],
              answer: 0
            }
          },
          // DRAFT: rewrite in our own words
          {
            heading: "Retrieve, then generate",
            body: [
              "Here is what happens behind the scenes. First, the documents are split into short passages and stored so they can be searched. When you ask a question, a search step finds the passages that best match it. Those passages are added to the prompt, inside the AI’s context window. Then the model writes its answer from them.",
              "You have probably used this idea already. Chat tools that search the web or your files work the same open-book way. The AI is still a word predictor. It just has the right pages open while it writes. Without a search step, a chatbot can still write a link that looks real but that it never opened. Searched or not, open the source yourself."
            ],
            visual: {
              type: "flow",
              caption: "The retrieval pipeline: retrieve first, then generate",
              alt: "Five steps from left to right. You ask a question. A search step looks through the stored documents. The few best passages are picked. They are added to the prompt. The AI writes an answer based on them and points to them.",
              steps: [
                { label: "You ask", note: "\"When does the robotics club meet?\"" },
                { label: "Search", note: "Look through the stored documents" },
                { label: "Pick passages", note: "Keep the few best matches" },
                { label: "Add to prompt", note: "Passages go into the context window" },
                { label: "Write the answer", note: "Based on the passages, pointing to them" }
              ]
            },
            callout: { kind: "tip", text: "Ask open-book tools to quote the exact sentence they used. A quote is much easier to check than a summary." },
            check: {
              question: "In RAG, what happens before the AI writes its answer?",
              choices: [
                { text: "It retrains itself on your documents", why: "Not quite. The model isn’t retrained. The passages are simply added to its prompt." },
                { text: "It searches documents for passages that match your question", why: "Right. Retrieve first, then generate. That’s the whole recipe." },
                { text: "It asks a person to look up the answer", why: "Not quite. The search step is automatic. No person looks anything up." }
              ],
              answer: 1
            }
          },
          {
            heading: "Fewer made-up facts, not zero",
            body: [
              "A 2024 study tested legal research tools whose makers said RAG kept them from making things up. One even promised \"hallucination-free\" citations. The tools did make fewer mistakes than a general chatbot. Even so, they made things up on about 17 to 33 percent of the test questions.",
              "Why? Every step can slip. The search can miss the best passage. It can grab one that looks related but doesn’t apply, like an old rule. The model can misread a passage. It can also cite a real source that doesn’t back up its claim. The study counted that last one as a made-up answer too.",
              "So your job changes, but it doesn’t go away. Open the passage the AI used. Check that it’s the right document, that it’s current, and that it really says what the answer claims."
            ],
            visual: {
              type: "grid",
              caption: "Four places an open-book answer can still go wrong",
              alt: "Four tiles. Missed it: the search didn’t find the best passage. Doesn’t apply: the passage looks related but is old or about a different case. Misread: the model got the passage wrong. Unsupported: a real source is cited for a claim it never makes.",
              tiles: [
                { label: "Missed it", note: "The search didn’t find the best passage" },
                { label: "Doesn’t apply", note: "Looks related, but it’s old or about a different case" },
                { label: "Misread", note: "The model got the passage wrong" },
                { label: "Unsupported", note: "A real source cited for a claim it never makes" }
              ]
            },
            callout: { kind: "watch", text: "Be wary of any tool sold as \"hallucination-free.\" In the 2024 study, tools with promises like that still made things up." },
            check: {
              question: "An open-book AI says the field trip form is due Monday. It cites the class handout. What’s the best check?",
              choices: [
                { text: "Trust it, because it used the handout", why: "Not quite. It may have pulled an old handout or misread this one." },
                { text: "Ask the AI again and see if it repeats Monday", why: "Not quite. A repeated answer isn’t evidence. The handout is." },
                { text: "Open the handout and find the sentence about the due date", why: "Right. Make sure it’s the current handout and that it really says Monday." }
              ],
              answer: 2
            }
          }
        ],
        tryIt: {
          engine: "compare",
          title: "Memory or the page?",
          instructions: "Each round shows a question, what the document says, and two practice answers. Pick the better answer, then see why.",
          label: "Practice example written by our team, not a live AI.",
          rounds: [
            {
              context: "Question: \"When does the robotics club meet this month?\" The club handout says: \"This month, robotics meets Tuesdays at 3:15 in Room 12.\"",
              question: "Which answer can you trust more?",
              versions: [
                { name: "Answer A (from memory)", text: "The robotics club meets on Thursdays at 3:30 in the library. Bring a laptop!" },
                { name: "Answer B (open book)", text: "According to the club handout, robotics meets Tuesdays at 3:15 in Room 12 this month." }
              ],
              answer: 1,
              why: "Answer A sounds sure, but it guessed. Your club’s schedule was never in its training. Answer B read the handout and tells you where its answer came from."
            },
            {
              context: "Question: \"How many absences does the coding club allow?\" The search found two handouts. The fall handout says three. The newer spring handout says two.",
              question: "Which answer retrieved the right page?",
              versions: [
                { name: "Answer A", text: "The coding club allows three absences per semester. (Source: fall club handout)" },
                { name: "Answer B", text: "The coding club allows two absences per semester. (Source: spring club handout, updated in January)" }
              ],
              answer: 1,
              why: "Both answers used a real handout, but Answer A pulled the old one. The search can grab a page that looks right but is out of date. Check which document it used."
            },
            {
              context: "Question: \"What should I bring to the science fair setup?\" The flyer says: \"Bring your poster and any materials for your display. Tables are provided.\"",
              question: "Which answer stays inside its source?",
              versions: [
                { name: "Answer A", text: "Bring your poster and your display materials. Tables are provided, so you don’t need one." },
                { name: "Answer B", text: "Bring your poster, your display materials and a power strip. Tables and outlets are provided at every spot." }
              ],
              answer: 0,
              why: "Answer B used the flyer, then added a power strip and outlets. The flyer says nothing about either. Open-book answers can still slip in extra claims, so match each claim to the page."
            },
            {
              context: "Question: \"Can families come to the science fair?\" The same flyer doesn’t mention families or guests at all.",
              question: "Which answer handles the gap better?",
              versions: [
                { name: "Answer A", text: "Yes! Families are welcome, and the fair is open to the public from 6 to 8 p.m." },
                { name: "Answer B", text: "The flyer doesn’t say whether families can come. You could ask the fair organizer." }
              ],
              answer: 1,
              why: "When the page doesn’t have the answer, the honest move is to say so. Answer A filled the gap with confident guesses."
            }
          ],
          summary: "Answering from the page beat answering from memory. But open-book answers still slipped: an old handout, an extra claim, a confident guess to fill a gap. Retrieval cuts mistakes. Checking the page catches the rest."
        },
        aha: "Looking it up cuts mistakes. Checking the page catches the rest.",
        takeaways: [
          "RAG means retrieve, then generate: find matching passages first, then write from them.",
          "Open-book AI can use new or local information that was never in its training.",
          "Retrieval can reduce made-up facts. It doesn’t remove them.",
          "Check the passage: the right document, still current, and really saying the claim."
        ],
        exercise: {
          title: "Give it the page",
          time: "5–10 min",
          intro: "Test open-book AI with your own class notes. Use an AI tool your school allows, and never share personal information.",
          steps: [
            "Pick a short passage from your own notes or textbook. Remove any names or personal details.",
            "Paste the prompt below into the AI tool. Add your passage and two questions: one the passage answers and one it doesn’t.",
            "For each answer, find the quoted sentence in your passage. Does it really say that?",
            "Did the AI admit when the passage didn’t have the answer? Write one sentence about what you saw.",
            "No AI tool? Do it with a partner. One person plays the AI and may answer only from the passage."
          ],
          prompt: "Answer my questions using only the passage below. For each answer, quote the exact sentence you used. If the passage doesn’t answer a question, say \"The passage doesn’t say\" instead of guessing. Passage: [paste your passage] Questions: 1. [a question the passage answers] 2. [a question the passage doesn’t answer]"
        },
        reflection: [
          "Where would open-book AI help you most: class notes, a club handbook or something else?",
          "Why might an AI tool that searches the web still give you an out-of-date answer?",
          "How is checking an open-book answer like checking a classmate’s citation?"
        ],
        sources: ["src-lewis-rag", "src-magesh-legal", "src-aif-terms"],
        ember: {
          start: "Closed book or open book? Let’s see which answer you can trust.",
          aha: "Looking it up helps. Checking the page seals it!"
        }
      },
      // DRAFT: rewrite in our own words
      {
        id: "lesson-2",
        title: "Who picks the next step?",
        topic: "Workflows and agents",
        minutes: 10,
        competency: "delegation",
        objectives: [
          "Tell a single chat, a workflow and an agent apart",
          "Describe the loop an agent runs: plan, act with a tool, check the result, repeat",
          "Choose where a human checkpoint belongs before an AI acts",
          "Explain why more freedom for AI means more checking for you"
        ],
        belief: "If AI can do the whole job by itself, I can stop watching.",
        bet: {
          question: "An AI agent reports: \"Done! I booked the study room and emailed your group.\" What do you do?",
          // DRAFT: our words. "why" says what the guess is for.
          why: "Your pick shows what you’d do when an AI agent says it’s finished. The lesson shows what to check.",
          choices: ["Nothing. It said it’s done.", "Open the booking and the sent email", "Ask the agent if it’s sure"],
          result: "Asking again only gets another confident reply, so opening the booking and the sent email is the real check."
        },
        sections: [
          {
            heading: "A workflow follows a recipe",
            body: [
              "Some AI tools run a fixed recipe. A person plans the steps ahead of time, and the AI fills in each one. Builders call this a workflow. One common kind is prompt chaining: each step’s output becomes the next step’s input.",
              "Picture a club notes tool. Step 1 summarizes the meeting notes. Step 2 checks that the summary is short enough. Step 3 translates it into Spanish. The AI writes each piece, but it never decides what comes next. The recipe does. That makes workflows predictable and easy to check.",
              "Another kind is routing. A help desk tool sorts each question, like grades or tech help. Then it sends the question to the prompt built for that kind."
            ],
            visual: {
              type: "flow",
              caption: "A workflow runs the same steps every time",
              alt: "Five steps from left to right. This week’s meeting notes go in. The AI writes a short summary. A check makes sure the summary is short enough, or it tries again. The AI translates it into Spanish. The result is posted to the club page.",
              steps: [
                { label: "Notes in", note: "This week’s meeting notes" },
                { label: "Summarize", note: "AI writes a short summary" },
                { label: "Check", note: "Short enough? If not, try again", gate: true, retry: "Summarize" },
                { label: "Translate", note: "AI turns it into Spanish" },
                { label: "Post", note: "Shared on the club page" }
              ]
            },
            check: {
              question: "Which one is a workflow?",
              choices: [
                { text: "You ask a chatbot one question and read the reply", why: "Not quite. That’s a single chat. There are no chained steps." },
                { text: "Every Monday, an app turns your schedule into a to-do list, then emails it to you", why: "Right. The same steps run in the same order every time. A person set the recipe." },
                { text: "An assistant decides by itself which websites to search next", why: "Not quite. Choosing its own next step makes that an agent." }
              ],
              answer: 1
            }
          },
          // DRAFT: rewrite in our own words
          {
            heading: "An agent picks its own next step",
            body: [
              "An agent is different. You give it a goal, and the model decides the steps. It works in a loop. It plans, uses a tool like web search or a calculator, and looks at the result. Then it picks the next move. It keeps going until the job is done or it hits a limit.",
              "Results from its tools can keep it on track, though a tool can also hand back bad information. A coding agent can run its code and see the error. A research agent can notice a missing fact and search again. The AI Fluency Framework, created by Rick Dakan and Joseph Feller with Anthropic (Dakan et al., 2025), calls setting up AI to work on your behalf like this Agency."
            ],
            visual: {
              type: "cycle",
              caption: "An agent’s loop",
              alt: "A loop of four steps. Plan: pick the next step toward the goal. Act: use a tool, like search, running code or opening a file. Observe: look at what the tool returned. Decide: is the goal met, is it stuck, or what comes next? Then it plans again.",
              steps: [
                { label: "Plan", note: "Pick the next step toward the goal" },
                { label: "Act", note: "Use a tool: search, run code, open a file" },
                { label: "Observe", note: "Look at what the tool returned" },
                { label: "Decide", note: "Done? Stuck? Or plan the next step" }
              ]
            },
            callout: { kind: "example", text: "Agents can also work as a team. In one research system, a lead agent plans the search. It sends helper agents to explore different angles at the same time, then combines their findings. Human testers still caught a problem: the agents sometimes chose low-quality websites over trusted ones." },
            check: {
              question: "What makes an AI tool an agent instead of a workflow?",
              choices: [
                { text: "It uses a very large model", why: "Not quite. Model size doesn’t decide it. Who chooses the steps does." },
                { text: "It writes longer answers", why: "Not quite. Length has nothing to do with it." },
                { text: "It chooses its own steps and tools as it goes", why: "Right. In a workflow, a person set the steps. An agent decides them in a loop." }
              ],
              answer: 2
            }
          },
          // DRAFT: rewrite in our own words
          {
            heading: "Where you stay in the loop",
            body: [
              "Freedom has a cost. An agent takes many steps, so a small early mistake can build on itself. It also costs more time and computing. Builders test agents in safe practice spaces called sandboxes. They also set limits, like a maximum number of steps.",
              "The most important limit is a human checkpoint. A good agent pauses for you before anything hard to undo, like sending, buying, posting or deleting. It also stops to ask when it’s stuck. When it says \"Done,\" treat that as a claim. Open the result yourself.",
              "Builders also advise starting simple. Often one clear prompt with the right documents does the job. An agent makes the most sense when the steps can’t be planned ahead."
            ],
            visual: {
              type: "spectrum",
              caption: "More freedom for AI means more checking for you",
              alt: "A line from \"You pick every step\" on the left to \"AI picks every step\" on the right. From left to right, the marks are: just a chat, a workflow, an agent with checkpoints, and an agent with no checkpoints.",
              left: "You pick every step",
              right: "AI picks every step",
              marks: [
                { label: "Just a chat", at: 10 },
                { label: "Workflow", at: 35 },
                { label: "Agent with checkpoints", at: 65 },
                { label: "Agent, no checkpoints", at: 92 }
              ]
            },
            callout: { kind: "watch", text: "\"Done!\" is a claim, not proof. Check the sent email, the booking or the saved file yourself." },
            check: {
              question: "A club agent will find three fundraiser ideas, write a summary and email it to your club advisor. Where does a checkpoint matter most?",
              choices: [
                { text: "Before it emails your club advisor", why: "Right. Sending can’t be undone. Review the summary and the ideas first." },
                { text: "Before it opens a search engine", why: "Not quite. Searching is low-risk and easy to redo." },
                { text: "Nowhere, since it’s only a club task", why: "Not quite. It’s acting in your name, so see the work before it’s sent." }
              ],
              answer: 0
            }
          }
        ],
        tryIt: {
          engine: "sort",
          title: "Chat, workflow or agent?",
          instructions: "Read each situation. Is it just a chat, a workflow with fixed steps, or an agent choosing its own steps?",
          label: "",
          look: "cards",
          bins: [
            { id: "chat", label: "Just a chat" },
            { id: "workflow", label: "A workflow" },
            { id: "agent", label: "An agent" }
          ],
          cards: [
            { text: "You ask a chatbot to explain photosynthesis, then ask one follow-up question.", bin: "chat", why: "One message, one reply, one turn at a time. You decide every next message." },
            { text: "Every Friday, an app summarizes your club’s notes, then translates the summary. Same steps, same order.", bin: "workflow", why: "A person set the recipe ahead of time. The AI fills in each step but never picks the next one." },
            { text: "You give an assistant a research question. It picks websites, reads them, notices a gap and searches again.", bin: "agent", why: "It decides its own next step based on what it finds. That loop makes it an agent." },
            { text: "A help desk tool sorts each question into grades, schedules or tech help. Then it sends it to a matching prompt.", bin: "workflow", why: "This is routing: sort first, then follow a set path. The paths were planned in advance." },
            { text: "A coding assistant is told \"make the tests pass.\" It edits files, runs the tests, reads the errors and tries again.", bin: "agent", why: "It uses tools in a loop and checks the results to decide what to do next." },
            { text: "You paste a paragraph from your essay and ask for three possible titles.", bin: "chat", why: "A single request and a single reply. Nothing runs on its own." },
            { text: "An app drafts a cover letter. A second AI step grades it with a checklist, and the draft is revised until it passes.", bin: "workflow", why: "It loops, but people built the loop in advance: write, grade, revise. The AI never invents a new kind of step." }
          ],
          summary: "A chat waits for you every turn. A workflow follows steps a person planned. An agent picks its own steps in a loop. The more steps the AI picks, the more checkpoints you need."
        },
        aha: "The more steps AI picks, the more checkpoints you need.",
        takeaways: [
          "A workflow runs steps a person planned. An agent chooses its own steps.",
          "Agents loop: plan, use a tool, check the result, repeat.",
          "Small mistakes can pile up over many steps, so agents need limits.",
          "Put a human checkpoint before anything hard to undo.",
          "Start simple. Save agents for jobs whose steps can’t be planned ahead."
        ],
        exercise: {
          title: "Be the checkpoint",
          time: "10 min",
          intro: "Run a tiny workflow by hand, and act as its human checkpoint. Use an AI tool your school allows, and never share personal information.",
          steps: [
            "Pick a topic you’re studying. Have your notes ready, with no names or personal details.",
            "Paste the prompt below with your notes. It asks for step 1 only, then waits.",
            "Check step 1 against your notes. Fix anything wrong before you type \"Next.\"",
            "Repeat for each step. Then write one sentence: where would a mistake have spread if you hadn’t checked?",
            "No AI tool? Write the three steps on paper and mark where you would check."
          ],
          prompt: "Let’s work in steps. Stop after each one so I can check it. Step 1: list the 5 most important ideas in my notes below. Step 2: write one practice question for each idea. Step 3: after I answer, tell me which answers to review. Do only Step 1 now, then wait for me to type \"Next.\" Notes: [paste your notes]"
        },
        reflection: [
          "What’s one task you’d happily hand to an agent, and one you never would? Why?",
          "Where else in life do people use a checkpoint before something can’t be undone?"
        ],
        sources: ["src-anthropic-agents", "src-anthropic-multiagent", "src-aif-terms"],
        ember: {
          start: "Who’s choosing the next step: you, a recipe or the AI?",
          aha: "More steps for AI, more checkpoints for you!"
        }
      },
      // DRAFT: rewrite in our own words
      {
        id: "lesson-3",
        title: "Big ideas on the horizon",
        topic: "Concepts to watch, and the skills that carry you",
        minutes: 10,
        competency: null,
        objectives: [
          "Explain five big ideas people are watching in AI, in plain words",
          "Tell a concept to watch apart from a promise about the future",
          "Match each idea to the 4D skill it depends on most",
          "Explain why the 4Ds still work as AI models get stronger"
        ],
        belief: "As AI gets smarter, I’ll need these skills less.",
        bet: {
          question: "Imagine AI is far more capable by the time you graduate. Which skill will matter less then?",
          // DRAFT: our words. "why" says what the guess is for.
          why: "Your pick shows which skills you think AI will make less important. The lesson looks ahead.",
          choices: ["Checking its work", "Explaining what I need", "Deciding what to hand off", "None of them"],
          result: "None of them: every big idea in this lesson leaned on at least one of the 4Ds."
        },
        sections: [
          {
            heading: "AI all around you",
            body: [
              // DRAFT: rewrite in our own words
              "In 1991, computer scientist Mark Weiser argued that the most powerful technologies disappear into everyday life. Writing is everywhere, yet you barely notice it. He pictured computers fading into the background the same way. In this lesson, we use the label ambient intelligence for an AI version of this idea: help built into the things around you, not just an app you open. It’s our name for a possible trend.",
              "A related idea is generative interfaces. Today, every app has fixed screens. With generative interfaces, the AI builds the screen you need on the spot. Google researchers showed models creating a custom page, game or tool for each request. Explaining the microbiome to a five-year-old should look different from explaining it to an adult.",
              "These are concepts to watch, not promises. Weiser warned early that devices sensing people everywhere put privacy at risk. That calls for Diligence. A generated screen is only as good as your request, and the researchers note it can contain mistakes. That calls for Description and Discernment."
            ],
            visual: {
              type: "columns",
              caption: "Three ways AI might show up",
              alt: "Three columns. Today: you open an app with fixed screens and type a request. Ambient intelligence: help is built into things around you, and the big question is who is being sensed. Generative interfaces: the AI builds a screen that fits your request, but it can take time and contain mistakes.",
              columns: [
                { label: "Today", points: ["You open an app", "Fixed screens, the same for everyone", "You type, it replies"] },
                { label: "Ambient intelligence", points: ["Built into things around you", "Offers help when the moment fits", "Big question: who is being sensed?"] },
                { label: "Generative interfaces", points: ["The AI builds the screen you need", "Fits your level and your task", "Can take time and contain mistakes"] }
              ]
            },
            check: {
              question: "Future smart glasses could record everything people say near you. Which skill matters most before you turn that on?",
              choices: [
                { text: "Description: tell the glasses exactly what to remember", why: "Not quite. A clear request helps, but it doesn’t solve the consent problem." },
                { text: "Diligence: the people around you never agreed to be recorded", why: "Right. Privacy and consent come first when AI senses other people." },
                { text: "None, because it all happens automatically", why: "Not quite. Automatic is exactly when you need to think about who’s affected." }
              ],
              answer: 1
            }
          },
          // DRAFT: rewrite in our own words
          {
            heading: "An expert tutor for everyone?",
            body: [
              // DRAFT: rewrite in our own words
              "We call the next possible trend expertise compression: expert-level help becoming cheap and open to anyone. That’s our own label. Picture a patient tutor for every student, any time. That could be huge. But a tutor only helps if you still do the thinking.",
              "A 2025 study of nearly 1,000 high school math students tested this. Students who practiced with an ordinary chatbot did better on practice problems. Then the chatbot was taken away. On the test, they did worse than students who never had it. A tutor version, built with safeguards for learning, largely avoided that harm.",
              "So the key skill here is Delegation. Decide whether your goal is to finish or to learn. To learn, ask the tutor for hints, questions and feedback, not finished answers."
            ],
            visual: {
              type: "spectrum",
              caption: "What kind of help is it?",
              alt: "A line from \"Hands you the answer\" on the left to \"Makes you do the thinking\" on the right. From left to right, the marks are: writes the answer, shows a worked example, gives a hint, and asks you a question.",
              left: "Hands you the answer",
              right: "Makes you do the thinking",
              marks: [
                { label: "Writes the answer", at: 8 },
                { label: "Shows a worked example", at: 45 },
                { label: "Gives a hint", at: 72 },
                { label: "Asks you a question", at: 92 }
              ]
            },
            check: {
              question: "Your math test is Friday. Which way of using an AI tutor matches what the study found?",
              choices: [
                { text: "Have it solve every practice problem for you", why: "Not quite. That’s the crutch pattern. Practice looked better, but test scores dropped." },
                { text: "Skip practice, since AI can always help later", why: "Not quite. On the test, the AI won’t be there." },
                { text: "Ask for a hint when you’re stuck, then solve it yourself", why: "Right. You still do the thinking, so the skill is yours on test day." }
              ],
              answer: 2
            }
          },
          // DRAFT: rewrite in our own words
          {
            heading: "Practice worlds and AI teams",
            body: [
              // DRAFT: rewrite in our own words
              "What we call simulation intelligence, our own label, uses AI to model how people or systems might behave. In a 2023 study, researchers filled a small virtual town with 25 AI characters. They gave one character the idea to host a Valentine’s Day party. Over two virtual days, the characters spread invitations, made new friends and showed up together.",
              "Simulations like this could let you rehearse a hard conversation or test an idea safely. But the researchers measured how believable the characters seemed. Believable isn’t the same as true to life. A simulation is a model, so Discernment is the skill. Compare it with the real world before you trust it.",
              "You met another big idea in lesson 7.2: AI teams, which we call collaborative intelligence. Many agents split up a job, like a group project. More workers means more output to check and more places for a mistake to hide."
            ],
            visual: {
              type: "cycle",
              caption: "How a practice world works",
              alt: "A loop of four steps. Set up: build the world and its characters. Run: let the AI characters act. Watch: see what they do. Compare: check it against the real world, then adjust and run it again.",
              steps: [
                { label: "Set up", note: "Build the world and its characters" },
                { label: "Run", note: "Let the AI characters act" },
                { label: "Watch", note: "See what they do" },
                { label: "Compare", note: "Check it against the real world" }
              ]
            },
            check: {
              question: "A history app lets you interview a simulated historical figure. It sounds very real. What should you do with what it says?",
              choices: [
                { text: "Check key claims in real historical sources", why: "Right. Believable isn’t accurate. The simulation is a model, not the person." },
                { text: "Quote it in your essay as the person’s own words", why: "Not quite. The person never said those words. The AI wrote them." },
                { text: "Trust it, since it’s based on real history", why: "Not quite. It can be based on history and still get details wrong." }
              ],
              answer: 0
            }
          },
          // DRAFT: rewrite in our own words
          {
            heading: "Why the 4Ds still carry you",
            body: [
              "Models will keep changing. New tools will have new buttons, new names and new powers. The 4Ds, from the AI Fluency Framework (Dakan et al., 2025), don’t depend on any of that. They’re about your decisions. What do you hand off, and how do you explain what you need? Is the result good, and are you using it responsibly?",
              "Look back at this lesson. Ambient AI raised Diligence questions. Generated screens needed Description and Discernment. AI tutors came down to Delegation. Simulations and AI teams needed Discernment. Stronger AI doesn’t remove these questions. It raises the stakes, because it can do more before you look.",
              "So when the next big idea arrives, ask the four questions. Should AI help with this, and how? How do I tell it what I need? Is what it gave me any good? Am I using and sharing this responsibly?"
            ],
            visual: {
              type: "grid",
              caption: "The four questions that travel with you",
              alt: "Four tiles, one per skill. Delegation: should AI help, and how? Seen with AI tutors. Description: how do I say what I need? Seen with generated screens. Discernment: is it any good? Seen with simulations and AI teams. Diligence: am I using it responsibly? Seen with ambient AI.",
              tiles: [
                { label: "Delegation", note: "Should AI help, and how? (AI tutors)", tone: "delegation" },
                { label: "Description", note: "How do I say what I need? (generated screens)", tone: "description" },
                { label: "Discernment", note: "Is it any good? (simulations and AI teams)", tone: "discernment" },
                { label: "Diligence", note: "Am I using it responsibly? (ambient AI)", tone: "diligence" }
              ]
            },
            callout: { kind: "tip", text: "Hype check for any AI headline: Is this happening now, or is it a guess? Who says so, and what do they gain? Which of the 4Ds would I need?" }
          }
        ],
        tryIt: {
          engine: "pick-reveal",
          title: "Which D matters most?",
          instructions: "Each round shows a near-future situation. Pick the skill that matters most there, then see why.",
          label: "Practice scenarios written by our team. They show concepts to watch, not predictions.",
          rounds: [
            {
              prompt: "Your future smart glasses offer to record and summarize every conversation around you. Your friends haven’t been asked.",
              options: [
                { text: "Delegation", why: "Whether summaries are worth handing off matters a little. The bigger problem is the people being recorded." },
                { text: "Description", why: "Clear instructions won’t fix this. Your friends never agreed." },
                { text: "Discernment", why: "Checking the summaries comes later. First comes whether recording is OK at all." },
                { text: "Diligence", why: "Privacy and consent come first when AI senses other people. Ask before you record." }
              ],
              best: 3,
              creativity: false
            },
            {
              prompt: "You ask an AI to build an interactive page about the water cycle. It makes a cartoon game for young kids, but you need it for a 10th-grade lab report.",
              options: [
                { text: "Delegation", why: "Using AI here can be fine. The problem is what it was told." },
                { text: "Description", why: "A generated screen is built from your request. Say your grade, your goal and what the page should include." },
                { text: "Discernment", why: "You already spotted the problem. Now fix the request that caused it." },
                { text: "Diligence", why: "Nothing unsafe happened. The page just doesn’t fit your need." }
              ],
              best: 1,
              creativity: false
            },
            {
              prompt: "An AI tutor app has two buttons: \"Show me the answer\" and \"Coach me with hints.\" Your math test is Friday.",
              options: [
                { text: "Delegation", why: "Decide what the task is for. Practice is for learning, so take the hints and do the work." },
                { text: "Description", why: "A clear request helps, but the big choice is which button you press." },
                { text: "Discernment", why: "Checking answers matters, but first decide whether AI should solve them at all." },
                { text: "Diligence", why: "Honesty matters, but the core choice here is about your own learning." }
              ],
              best: 0,
              creativity: false
            },
            {
              prompt: "A history app lets you interview a simulated scientist from the 1800s. The answers sound vivid and real.",
              options: [
                { text: "Delegation", why: "Using it to explore is fine. The question is how much to believe." },
                { text: "Description", why: "Better questions help, but they won’t make the answers true." },
                { text: "Discernment", why: "A simulation is a model, not the person. Check key claims in real sources." },
                { text: "Diligence", why: "If you share it, label it. But first judge whether it’s accurate." }
              ],
              best: 2,
              creativity: false
            },
            // DRAFT: rewrite in our own words
            {
              prompt: "A team of AI agents researches your science fair topic. In five minutes, it hands you a 20-page report with 40 sources.",
              options: [
                { text: "Delegation", why: "Handing off research can be OK if your teacher allows it. Now you have to judge what came back." },
                { text: "Description", why: "The request is done. The report is what needs your attention now." },
                { text: "Discernment", why: "More agents means more output to check. A listed source isn’t evidence until you open it and find the claim. Watch for low-quality sites too." },
                { text: "Diligence", why: "You’ll vouch for anything you use, and that starts with checking it." }
              ],
              best: 2,
              creativity: false
            }
          ],
          summary: "Every future idea still needed the 4Ds. Ambient AI raised consent. Generated screens needed a clear request. Tutors came down to finish or learn. Simulations and AI teams needed checking. New tools, same four questions."
        },
        aha: "New tools change the buttons, not the four questions.",
        takeaways: [
          "Ambient intelligence means AI built into things around you. Watch privacy and consent.",
          "Generative interfaces build the screen you need. Describe clearly, then check it.",
          "AI tutors help you learn only if you still do the thinking.",
          "Simulations are models. Believable isn’t the same as true.",
          "Whatever comes next, the 4Ds still ask the right questions."
        ],
        exercise: {
          title: "Scout report",
          time: "10 min",
          intro: "Act as a frontier scout. Pick one big idea from this lesson and test what an AI says about it. Use an AI tool your school allows, and never share personal information.",
          steps: [
            "Choose one idea: ambient intelligence, generative interfaces, AI tutors, simulations or AI teams.",
            "Paste the prompt below and fill in your idea.",
            "Underline each sentence that guesses about the future. Circle each one that says something is already happening.",
            "Check one circled claim in a real source you can open. Did it hold up?",
            "Finish with one line: which D matters most for this idea, and why?"
          ],
          prompt: "Explain [your chosen idea] in AI to a high school student in under 150 words. Give one realistic way it could help students and one real risk. Label each sentence \"happening now\" or \"guess about the future.\" Don’t exaggerate."
        },
        reflection: [
          "Which of these ideas would you most want to exist, and which worries you most?",
          "Think of an AI tool you used this year. Which of the 4Ds did it test the most?",
          "What’s one question you’ll ask the next time you see a big AI headline?"
        ],
        sources: ["src-weiser-ubicomp", "src-google-genui", "src-bastani-guardrails", "src-park-generative-agents", "src-aif-framework"],
        ember: {
          start: "Let’s scout the frontier. Which skill does each big idea need?",
          aha: "New tools, same four questions. You’re ready!"
        }
      }
    ],
    activity: null
  },

  // DRAFT: rewrite in our own words
  questions: [
    // Lesson 7.1, Open-book AI
    {
      id: "Q-FRO-01",
      module: "frontier",
      lesson: "lesson-1",
      objective: "Explain how open-book AI can use new information without retraining the model",
      competency: null,
      difficulty: "medium",
      type: "scenario",
      text: "Your school’s open-book help bot searches the student handbook before it answers. In January, a new handbook replaces the old one and changes the late-work rule for every class. What is the most direct way to get the bot answering from the new rule?",
      choices: [
        { id: "a", text: "Retrain the model on the new handbook so the rule is stored in its memory", explanation: "Not quite. That mixes up open-book AI with retraining. The bot doesn’t need the rule in its memory, because it looks the rule up each time it answers." },
        { id: "b", text: "Swap the new handbook into the collection the bot searches, with no retraining", explanation: "Correct. An open-book answer comes from whatever the search step finds, so changing the documents changes the answers. The 2020 RAG paper showed this: replacing the searchable documents updated what the system knew without retraining it." },
        { id: "c", text: "Wait for the model’s next knowledge cutoff, when it will learn the new rule", explanation: "Not quite. A knowledge cutoff limits what a model remembers from training, and a school handbook was never in its training anyway. The fix is in what the bot can search, not in what it remembers." },
        { id: "d", text: "Tell the bot to \"use the newest rules\" in its instructions so it updates", explanation: "Not quite. An instruction can’t make the bot use a page it can’t find. If only the old handbook is in its collection, the search still hands it the old rule." }
      ],
      answer: "b",
      source: { id: "src-lewis-rag", section: "Section 4.5, Index hot-swapping" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRO-02",
      module: "frontier",
      lesson: "lesson-1",
      objective: "Write an open-book prompt whose answer you can check against the page",
      competency: "description",
      difficulty: "easy",
      type: "exhibit",
      text: "Ava’s chemistry teacher lets the class study with the school’s AI tool, as long as they check its answers against the lab safety guide. Ava sends the prompt below. Which change would most help her check the answer against the guide?",
      exhibit: {
        kind: "prompt",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "Here is our lab safety guide: [guide pasted here]. If I spill acid on the bench, what should I do first, and do I have to tell the teacher? Be accurate and don’t make anything up." }
        ]
      },
      choices: [
        { id: "a", text: "Add \"double-check your answer before you reply\" so it reviews itself", explanation: "Not quite. A model reviewing its own answer is still only the model’s word. Asking it again isn’t evidence; the guide is." },
        { id: "b", text: "Remove the guide so the AI can draw on everything it learned in training", explanation: "Not quite. That turns an open-book answer into a closed-book guess. The AI never saw this lab’s rules, and Ava would have no page to check against." },
        { id: "c", text: "Ask it to explain its reasoning step by step before it gives the answer", explanation: "Not quite. Step-by-step reasoning can help with hard problems, but it’s still the AI’s own words. It doesn’t show which sentence in the guide the answer came from." },
        { id: "d", text: "Ask it to quote the sentence it used, and say so if the guide has no answer", explanation: "Correct. A quoted sentence can be found in the guide in seconds, and permission to say \"the guide doesn’t say\" gives the AI an honest option instead of a guess. Anthropic’s prompting guide also suggests asking for the relevant quotes first." }
      ],
      answer: "d",
      source: { id: "src-claude-prompting", section: "Long context prompting (ground responses in quotes)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRO-03",
      module: "frontier",
      lesson: "lesson-1",
      objective: "Find where in the retrieve-then-generate pipeline an open-book answer went wrong",
      competency: "discernment",
      difficulty: "medium",
      type: "scenario",
      text: "Mateo’s biology teacher set up a study bot that searches only the class readings, and students may use it for review. Mateo asks what the readings say about how vaccines train the immune system. The bot replies, \"The readings don’t cover that,\" but Reading 6 has a full page on it. What is the most likely cause?",
      choices: [
        { id: "a", text: "The search step didn’t pull that page into the prompt, so the model never saw it", explanation: "Correct. An open-book model writes only from the passages the search hands it, so a missed page looks like a missing topic. The 2024 legal research study calls this kind of failure naive retrieval." },
        { id: "b", text: "The readings came out after the model’s knowledge cutoff, so it can’t know them", explanation: "Not quite. A cutoff limits what a model remembers from training. An open-book bot doesn’t need to remember the reading, only to find it." },
        { id: "c", text: "The model wasn’t retrained on the readings, so it’s guessing about what they say", explanation: "Not quite. Open-book AI isn’t meant to be retrained on the readings. It looks them up when you ask, so the step that failed is finding the page." },
        { id: "d", text: "The model saw Reading 6 but misread it as being about a different topic", explanation: "Not quite. Misreading is a real failure, but it usually twists what a passage says. A model holding a full page on the exact topic is unlikely to say the topic isn’t covered at all." }
      ],
      answer: "a",
      source: { id: "src-magesh-legal", section: "Section 6.3, A typology of legal RAG errors (naive retrieval)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRO-04",
      module: "frontier",
      lesson: "lesson-1",
      objective: "Explain what the 2024 legal research study counted as a made-up answer",
      competency: "discernment",
      difficulty: "hard",
      type: "concept",
      text: "A 2024 study of legal research tools sorted their answers into accurate, incomplete and made-up (hallucinated). Which answer would it count as made-up, even if every fact in it is true?",
      choices: [
        { id: "a", text: "One that says it found no relevant sources and declines to answer", explanation: "Not quite. The study counted a refusal as incomplete, not made-up. Saying it can’t find an answer makes no false claim." },
        { id: "b", text: "One that states the right rule but doesn’t cite any source for it", explanation: "Not quite. The study counted a correct answer with no citation as incomplete. It isn’t backed up, but it doesn’t falsely claim that a source backs it." },
        { id: "c", text: "One that states the right rule and cites a real case that doesn’t say it", explanation: "Correct. The study counted a false claim that a source supports an answer as a hallucination, which it called misgrounded. A real citation makes the answer look checked when it isn’t." },
        { id: "d", text: "One that states the right rule, cites a case that says it, and sounds very sure", explanation: "Not quite. Confidence wasn’t part of the test. A correct answer backed by a source that really supports it counted as accurate." }
      ],
      answer: "c",
      source: { id: "src-magesh-legal", section: "Sections 4.1–4.4 (correctness, groundedness and hallucination)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    // Lesson 7.2, Who picks the next step?
    {
      id: "Q-FRO-05",
      module: "frontier",
      lesson: "lesson-2",
      objective: "Tell an agent apart from workflows that also chain, branch or loop",
      competency: null,
      difficulty: "hard",
      type: "concept",
      text: "Each of these AI systems takes more than one step. Which feature, on its own, makes a system an agent rather than a workflow?",
      choices: [
        { id: "a", text: "It loops, revising a draft until a second AI step says it passes a checklist", explanation: "Not quite. A write, grade and revise loop that people designed in advance is still a workflow. Looping isn’t the test; who picks the steps is." },
        { id: "b", text: "It sorts each request by type, then sends it to a prompt built for that type", explanation: "Not quite. That’s routing, a workflow. The paths were planned ahead of time, so the AI never chooses a new kind of step." },
        { id: "c", text: "It decides its next step and which tool to use from what the last result showed", explanation: "Correct. Anthropic’s guide defines agents as systems where the model directs its own process and tool use. Workflows follow paths set in advance, even when they branch or loop." },
        { id: "d", text: "It passes each step’s output to the next step, with a check in between", explanation: "Not quite. That’s prompt chaining with a check, or gate, between steps. People fixed both the steps and the checks ahead of time." }
      ],
      answer: "c",
      source: { id: "src-anthropic-agents", section: "What are agents?; Building blocks, workflows, and agents" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRO-06",
      module: "frontier",
      lesson: "lesson-2",
      objective: "Match each agent safeguard to the job it does",
      competency: "delegation",
      difficulty: "easy",
      type: "concept",
      text: "Agent builders combine several safeguards. Which of these describes the job of a maximum step limit?",
      choices: [
        { id: "a", text: "It ends a run that keeps going, even when no single step looks risky", explanation: "Correct. Anthropic’s guide suggests stopping conditions, such as a maximum number of steps, to keep control of an agent. It catches an agent that loops or searches on and on." },
        { id: "b", text: "It pauses before sending or buying so that a person can approve it", explanation: "Not quite. That’s a human checkpoint. It guards actions that are hard to undo, not runs that drag on." },
        { id: "c", text: "It lets the agent practice where its actions can’t cause real harm", explanation: "Not quite. That’s a sandbox, a safe practice space for testing. A step limit also works during real use." },
        { id: "d", text: "It fixes the steps in advance so that the AI doesn’t pick its own", explanation: "Not quite. That would turn the agent into a workflow. With a step limit, the agent still chooses its steps; there’s just a cap on how many." }
      ],
      answer: "a",
      source: { id: "src-anthropic-agents", section: "Building blocks, workflows, and agents: Agents" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRO-07",
      module: "frontier",
      lesson: "lesson-2",
      objective: "Place a human checkpoint where it stops an early mistake from compounding",
      competency: "delegation",
      difficulty: "medium",
      type: "scenario",
      text: "Priya’s environmental science teacher allows AI to find sources, as long as students read every source they cite. Priya asks a research agent for \"sources on mercury\" for her project on toxic metals. In step 1 it plans a search about the planet Mercury, then spends 20 steps gathering space articles before it reports \"Done.\" Which safeguard would have caught this soonest?",
      choices: [
        { id: "a", text: "Raise its step limit so it has more time to notice the mistake", explanation: "Not quite. More steps on a wrong plan only pile more work on the mistake. Step limits exist to stop long runs, not to stretch them." },
        { id: "b", text: "Ask it at the end whether it’s sure the sources are right", explanation: "Not quite. That check comes after all 20 wasted steps. Another confident reply from the agent isn’t evidence either." },
        { id: "c", text: "Use a team of agents that search different angles at once", explanation: "Not quite. More agents would chase the same wrong plan in parallel. That means more output to check and more places for the mistake to hide." },
        { id: "d", text: "Have it pause after step 1 so Priya can approve its plan", explanation: "Correct. Small early mistakes build on each other over many steps. Anthropic’s guide notes that agents can pause for human feedback at checkpoints, and a quick look at the plan stops this one before 20 steps rest on it." }
      ],
      answer: "d",
      source: { id: "src-anthropic-agents", section: "Building blocks, workflows, and agents: Agents" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRO-08",
      module: "frontier",
      lesson: "lesson-2",
      objective: "Spot when an agent should have stopped to ask instead of guessing",
      competency: "delegation",
      difficulty: "medium",
      type: "exhibit",
      text: "Your school lets students use an AI agent to book library study rooms. You send it the request below, and it replies with a log of what it did. What is the biggest problem with how it worked?",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "Find a time this week when all four of us are free, and set up our physics study session." },
          { speaker: "AI", text: "Step 1: Checked the group’s calendars. Step 2: Two calendars were private, so I assumed those two people are free after school. Step 3: Booked Library Room B for Thursday at 4 p.m. Step 4: Sent invites to all four of you. Done!" }
        ]
      },
      choices: [
        { id: "a", text: "It took four steps, so the job needed a fixed workflow instead of an agent", explanation: "Not quite. The number of steps doesn’t decide whether a job needs a workflow. The trouble is what the agent did when it got stuck." },
        { id: "b", text: "It hit missing information, guessed, then booked and sent based on the guess", explanation: "Correct. Anthropic’s guide says agents can pause for human feedback when they hit a blocker. Here, a guess in step 2 flowed into two actions that affect other people and are hard to undo." },
        { id: "c", text: "It worked with real calendars instead of practicing in a sandbox first", explanation: "Not quite. Sandboxes are where builders test an agent before people use it. Reading calendars it was given is a normal, low-risk step." },
        { id: "d", text: "It reported \"Done!\" before it had reached its maximum step limit", explanation: "Not quite. A step limit is a ceiling, not a target, so finishing early is fine. Finishing on a guess is the problem." }
      ],
      answer: "b",
      source: { id: "src-anthropic-agents", section: "Building blocks, workflows, and agents: Agents" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    // Lesson 7.3, Big ideas on the horizon
    {
      id: "Q-FRO-09",
      module: "frontier",
      lesson: "lesson-3",
      objective: "Tell the big ideas in this unit apart",
      competency: null,
      difficulty: "easy",
      type: "concept",
      text: "This unit names several big ideas to watch in AI. Which of these best describes a generative interface?",
      choices: [
        { id: "a", text: "AI built into the rooms and objects around you, helping without an app", explanation: "Not quite. That’s ambient intelligence, this unit’s label for an AI version of Weiser’s picture of computers fading into everyday life." },
        { id: "b", text: "AI that models how people or systems might act, so you can test ideas", explanation: "Not quite. That’s what this unit calls simulation intelligence, like the virtual town of 25 AI characters." },
        { id: "c", text: "Expert-level help, like a patient tutor, becoming cheap and open to anyone", explanation: "Not quite. That’s what this unit calls expertise compression, the AI tutor idea." },
        { id: "d", text: "AI that builds a custom screen, page or tool for each request you make", explanation: "Correct. Google researchers describe a model creating a whole interactive experience shaped to each prompt, instead of the same fixed screens for everyone. Because it’s generated, it can take time and can contain mistakes." }
      ],
      answer: "d",
      source: { id: "src-google-genui", section: "Opening paragraphs; Opportunities ahead" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRO-10",
      module: "frontier",
      lesson: "lesson-3",
      objective: "Explain what the 2025 study found about AI tutors with and without safeguards",
      competency: "delegation",
      difficulty: "hard",
      type: "scenario",
      text: "Ms. Ortiz lets her algebra class use AI for homework practice, but not on tests. Sam uses an ordinary chatbot that shows full solutions, and Lina uses a tutor that only gives hints. Both of their homework scores go up. Based on the 2025 study of nearly 1,000 high school math students, which conclusion is best supported?",
      choices: [
        { id: "a", text: "Students like Sam will test best, because their practice went so smoothly", explanation: "Not quite. Better practice scores didn’t carry over. Once the chatbot was taken away, students who had leaned on it did worse than students who never had it." },
        { id: "b", text: "Students like Sam may test below no-AI students; students like Lina mostly won’t", explanation: "Correct. In the study, students who practiced with an ordinary chatbot did worse than students without AI once it was taken away. A tutor version with learning safeguards largely avoided that harm." },
        { id: "c", text: "Students like Lina will far outscore no-AI students, because hints lead to big gains", explanation: "Not quite. That overstates the study. The safeguarded tutor largely avoided harm; the study didn’t find it lifting test scores far above students who never had AI." },
        { id: "d", text: "Both kinds of students will test the same, because both had AI help in practice", explanation: "Not quite. How students used AI made the difference. The ordinary chatbot let students lean on it, while the tutor’s safeguards were built to protect learning." }
      ],
      answer: "b",
      source: { id: "src-bastani-guardrails", section: "Abstract" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRO-11",
      module: "frontier",
      lesson: "lesson-3",
      objective: "Judge what a simulation study can and can’t show",
      competency: "discernment",
      difficulty: "medium",
      type: "exhibit",
      text: "Noah’s computer science teacher allows AI summaries for review, as long as students check them against the studies they cite. Noah gets the reply below. Which claim in it goes further than its study showed?",
      exhibit: {
        kind: "reply",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "AI", text: "Here’s where the research stands. Google researchers showed AI building a custom page or game for a single request. In a 2023 study, 25 AI characters in a virtual town spread invitations and showed up to a party together, which proves simulations can now predict how real people will act. A 2025 study found that students who practiced math with an ordinary chatbot later did worse on a test than students who never had it." }
        ]
      },
      choices: [
        { id: "a", text: "That Google researchers showed AI building a custom page for one request", explanation: "Not quite. That’s what the generative UI research showed: a page, game or tool built for a single prompt." },
        { id: "b", text: "That students who practiced with a chatbot later tested below those without it", explanation: "Not quite. That matches the 2025 study. Once the chatbot was gone, those students did worse than students who never had it." },
        { id: "c", text: "That the virtual-town study proves simulations can predict real people", explanation: "Correct. The researchers measured how believable the characters’ behavior seemed, not whether it matched real people. Believable isn’t the same as true to life, so a simulation still has to be checked against the real world." },
        { id: "d", text: "That AI characters in the virtual town spread invitations to a party", explanation: "Not quite. The study really reported this. From one character’s party idea, others spread invitations and showed up together." }
      ],
      answer: "c",
      source: { id: "src-park-generative-agents", section: "Abstract" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRO-12",
      module: "frontier",
      lesson: "lesson-3",
      objective: "Pick the 4D question that matters most when AI is built into everyday spaces",
      competency: "diligence",
      difficulty: "medium",
      type: "scenario",
      text: "Mr. Reyes is weighing a pilot for his history class: microphones would record each lesson, and an AI would write summaries for absent students. His rule is that the class talks through any new AI tool before it’s used. In a demo, the class compared summaries of sample lessons with their own notes and found them accurate. Which question most needs an answer before the pilot starts?",
      choices: [
        { id: "a", text: "Has everyone who will be recorded agreed, and who can hear the recordings?", explanation: "Correct. That’s Diligence. Weiser warned that computers able to sense the people near them put privacy at risk, and accurate summaries don’t settle consent." },
        { id: "b", text: "How should the summary request be worded so it fits students’ reading level?", explanation: "Not quite. That’s Description. Better wording improves the summaries, but it doesn’t touch the people being recorded." },
        { id: "c", text: "How will the class keep checking that the summaries stay accurate over time?", explanation: "Not quite. That’s Discernment, and the class has already started on it. Accuracy doesn’t answer whether recording people is OK." },
        { id: "d", text: "Should absent students use the summaries instead of a classmate’s notes?", explanation: "Not quite. That’s Delegation, a fair question about how to use the summaries. It comes after deciding whether recording people is OK at all." }
      ],
      answer: "a",
      source: { id: "src-weiser-ubicomp", section: "p. 104 (social issues and privacy)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    // DRAFT: our words. Challenge round (challenge: true): 3 harder questions drafted by Claude Code (AI) on 2026-11-30. The quiz never draws them; they stay review: "draft" until two teammates review each one.
    {
      id: "Q-FRO-C1",
      module: "frontier",
      lesson: "lesson-1",
      objective: "Check that an open-book answer’s quote backs up every claim in it",
      competency: "discernment",
      difficulty: "hard",
      type: "exhibit",
      challenge: true,
      text: "Your teacher’s study bot searches only the current course syllabus, and students may use it to check class rules. You ask about retakes and get the reply below. What is the biggest problem with it?",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "Using the syllabus, can I retake the unit 3 test?" },
          { speaker: "AI", text: "Yes! You can retake the unit 3 test for full credit within one week of getting it back. Source: \"Students may retake one unit test per semester, within one week of getting it back.\" (Syllabus, page 2)" }
        ]
      },
      choices: [
        { id: "a", text: "It should have answered from memory too, so it could add what most schools allow", explanation: "Not quite. Memory never held your class’s rules, so it could only add guesses. The fix is to stay with the page and check each claim against it." },
        { id: "b", text: "It says \"for full credit,\" but the sentence it quotes says nothing about credit", explanation: "Correct. The quote backs a retake within one week, but not full credit. The 2024 legal research study counted a real source cited for a claim it doesn’t make as a made-up answer. Open the syllabus to check, and notice the quote’s one-test-per-semester limit too." },
        { id: "c", text: "It should have said \"the syllabus doesn’t say\" rather than answer the question", explanation: "Not quite. The syllabus does say whether you can retake a test. The honest move is to answer from what the page says, not to hide a real answer." },
        { id: "d", text: "The bot should be retrained on the syllabus so the rule is stored in its memory", explanation: "Not quite. Open-book AI looks the rule up each time instead of storing it. Retraining wouldn’t stop it from adding a claim the page never makes." }
      ],
      answer: "b",
      source: { id: "src-magesh-legal", section: "Sections 4.1–4.4 (correctness, groundedness and hallucination)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRO-C2",
      module: "frontier",
      lesson: "lesson-2",
      objective: "Match each job to a workflow or an agent, and place the human checkpoint",
      competency: "delegation",
      difficulty: "hard",
      type: "scenario",
      challenge: true,
      text: "Your club advisor allows AI tools if a student approves anything posted in the club’s name. The club wants help with two jobs. Job 1: each week, summarize the meeting notes, check the length and post the summary on the club page. Job 2: find out which competition rules changed this year, where each search depends on what the last one turned up. Which setup best fits this unit’s advice?",
      choices: [
        { id: "a", text: "Job 1 and Job 2 both as agents with checkpoints, since an agent can also do fixed steps", explanation: "Not quite. Builders advise starting simple. Job 1’s steps can be planned ahead, so a workflow does it more predictably, and with less time and computing, than an agent." },
        { id: "b", text: "Job 1 as a workflow that posts on its own each week; Job 2 as an agent with a step limit", explanation: "Not quite. The split is right, but posting in the club’s name is hard to undo, and the advisor’s rule needs a student to approve it. Put the checkpoint before the post." },
        { id: "c", text: "Job 1 and Job 2 both as workflows, with a student planning Job 2’s searches in advance", explanation: "Not quite. Each search in Job 2 depends on what the last one found, so no one can plan its steps ahead. That’s the kind of job agents are for." },
        { id: "d", text: "Job 1 as a workflow that waits for a student’s OK; Job 2 as an agent with a step limit", explanation: "Correct. Job 1’s steps are fixed, so a workflow fits, with a checkpoint before anything goes out in the club’s name. Job 2’s steps can’t be planned ahead, so an agent fits, and a step limit keeps it from running on and on." }
      ],
      answer: "d",
      source: { id: "src-anthropic-agents", section: "When (and when not) to use agents; Building blocks, workflows, and agents: Agents" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FRO-C3",
      module: "frontier",
      lesson: "lesson-3",
      objective: "Tell a research finding apart from a prediction about the future",
      competency: "discernment",
      difficulty: "hard",
      type: "exhibit",
      challenge: true,
      text: "Your teacher allows AI for the scout report, as long as you check its claims against a real source. You ask for a short explanation of generative interfaces, with each sentence labeled. Which label is wrong?",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "Explain generative interfaces in four sentences. Label each one \"happening now\" or \"guess about the future.\"" },
          { speaker: "AI", text: "1. Researchers have shown AI building a custom page, game or tool for a single request. (happening now) 2. These generated pages can take a minute or more to build and can contain mistakes. (happening now) 3. Within five years, generated screens will replace fixed apps for most students. (happening now) 4. Someday, a textbook might rebuild its pages to fit each reader. (guess about the future)" }
        ]
      },
      choices: [
        { id: "a", text: "Sentence 1, since a research demo counts as a guess until most people can use it", explanation: "Not quite. Researchers really built and tested these pages, so it’s happening now in research. Not being everywhere yet doesn’t make it a guess." },
        { id: "b", text: "Sentence 2, since slow pages and mistakes are guesses about future versions", explanation: "Not quite. The researchers report these limits in today’s system: pages can take a minute or more, and they can contain mistakes." },
        { id: "c", text: "Sentence 3, since it states a prediction about the next five years as a fact", explanation: "Correct. No one has shown what screens will look like in five years, so that sentence is a guess. Labeling it \"happening now\" makes hype sound like a finding. The Google researchers call their work a first step and give no timeline." },
        { id: "d", text: "Sentence 4, since the research behind sentence 1 makes it happening now", explanation: "Not quite. The research shows custom pages, not textbooks that rebuild themselves. \"Might\" signals a guess, so that label is right." }
      ],
      answer: "c",
      source: { id: "src-google-genui", section: "Opening paragraphs; Opportunities ahead" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    }
  ],

  // New sources for this module. "checked" stays false until a teammate opens
  // each one and confirms it says what the lessons claim.
  // DRAFT: rewrite in our own words
  sources: [
    {
      id: "src-lewis-rag",
      lead: "Lewis, P., Perez, E., Piktus, A., Petroni, F., Karpukhin, V., Goyal, N., Küttler, H., Lewis, M., Yih, W.-t., Rocktäschel, T., Riedel, S., & Kiela, D. (2020).",
      title: "Retrieval-augmented generation for knowledge-intensive NLP tasks",
      tail: " [Preprint]. arXiv.",
      url: "https://doi.org/10.48550/arXiv.2005.11401",
      modules: [7],
      checked: false
    },
    {
      id: "src-magesh-legal",
      lead: "Magesh, V., Surani, F., Dahl, M., Suzgun, M., Manning, C. D., & Ho, D. E. (2024).",
      title: "Hallucination-free? Assessing the reliability of leading AI legal research tools",
      tail: " [Preprint]. arXiv.",
      url: "https://doi.org/10.48550/arXiv.2405.20362",
      modules: [7],
      checked: false
    },
    {
      id: "src-anthropic-agents",
      lead: "Schluntz, E., & Zhang, B. (2024, December 19).",
      title: "Building effective agents",
      tail: ". Anthropic.",
      url: "https://www.anthropic.com/research/building-effective-agents",
      modules: [7],
      checked: false
    },
    {
      id: "src-anthropic-multiagent",
      lead: "Hadfield, J., Zhang, B., Lien, K., Scholz, F., Fox, J., & Ford, D. (2025, June 13).",
      title: "How we built our multi-agent research system",
      tail: ". Anthropic.",
      url: "https://www.anthropic.com/research/multi-agent-research-system",
      modules: [7],
      checked: false
    },
    {
      id: "src-weiser-ubicomp",
      lead: "Weiser, M. (1991). The computer for the 21st century.",
      title: "Scientific American, 265",
      tail: "(3), 94–104.",
      url: "https://www.scientificamerican.com/article/the-computer-for-the-21st-century/",
      modules: [7],
      checked: false
    },
    {
      id: "src-google-genui",
      lead: "Leviathan, Y., Valevski, D., Natchu, V., & Matias, Y. (2025, November 18).",
      title: "Generative UI: A rich, custom, visual interactive user experience for any prompt",
      tail: ". Google Research.",
      url: "https://research.google/blog/generative-ui-a-rich-custom-visual-interactive-user-experience-for-any-prompt/",
      modules: [7],
      checked: false
    },
    {
      id: "src-bastani-guardrails",
      lead: "Bastani, H., Bastani, O., Sungu, A., Ge, H., Kabakcı, Ö., & Mariman, R. (2025). Generative AI without guardrails can harm learning: Evidence from high school mathematics.",
      title: "Proceedings of the National Academy of Sciences, 122",
      tail: "(26), Article e2422633122.",
      url: "https://doi.org/10.1073/pnas.2422633122",
      modules: [7],
      checked: false
    },
    {
      id: "src-park-generative-agents",
      lead: "Park, J. S., O’Brien, J. C., Cai, C. J., Morris, M. R., Liang, P., & Bernstein, M. S. (2023).",
      title: "Generative agents: Interactive simulacra of human behavior",
      tail: " [Preprint]. arXiv.",
      url: "https://doi.org/10.48550/arXiv.2304.03442",
      modules: [7],
      checked: false
    }
  ]
});
