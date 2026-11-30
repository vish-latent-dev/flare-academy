// DRAFT: rewrite in our own words
// m6-diligence.js: Module 6, Diligence. Three lessons (creation, transparency
// and deployment diligence), the module's 8 quiz questions and the sources it
// adds. Loads after curriculum.js, sources.js and m5-discernment.js (which adds
// src-mla-genai); registerModule() adds everything to MODULES, QUESTIONS and SOURCES.
registerModule({
  module: {
    id: "diligence",
    number: 6,
    track: "C",
    competency: "diligence",
    title: "Diligence: Safety and Ethics",
    tagline: "Using AI well means making choices you can stand behind, not just getting results.",
    objective: "By the end of this module, you can protect privacy, be honest about AI use and check before sharing.",
    badge: { id: "responsible-creator", name: "Responsible Creator" },
    lessons: [
      {
        id: "lesson-1",
        title: "Every \"Allow\" is a choice",
        topic: "Creation diligence",
        minutes: 10,
        competency: "diligence",
        objectives: [
          "Explain creation diligence and the questions to ask before you use an AI tool.",
          "Give an app or AI agent only the access its job needs.",
          "Decide what to keep out of a chat, including other people's information."
        ],
        belief: "Popular apps are safe to connect to everything.",
        bet: {
          question: "A study-planner app asks to read all of your email. Allow?",
          choices: ["Allow, it's a popular app", "Don't allow, unless the job truly needs it", "Allow, or I can't use the app"],
          result: "A study planner needs your schedule and due dates, not your inbox. Allowing it would share far more than the job needs."
        },
        sections: [
          {
            heading: "Choose the tool with care",
            body: [
              "Diligence means taking responsibility for what you do with AI and how you do it. It starts before you type anything. The AI Fluency course calls this creation diligence. It means being thoughtful about which AI tools you use and how you use them.",
              "Ask a few questions first. Does my school allow this tool for this task? Who can see what I type or upload? Will my chats be saved, or used to train future models? Does the tool's age rule include me? Some chatbots let you choose whether your chats help train future models. Find that setting once."
            ],
            visual: {
              type: "grid",
              caption: "Four questions to ask before you use an AI tool.",
              layout: "checks",
              alt: "Four tiles. Allowed: does your school permit this tool for this task? Who sees it: who can read what you type? Kept or trained on: are chats saved or used for training? Right for you: does its age rule include you, and is it built for this job?",
              tiles: [
                { label: "Allowed?", note: "Does your school or teacher permit this tool for this task?", tone: "diligence" },
                { label: "Who sees it?", note: "Who can read what you type or upload?", tone: "diligence" },
                { label: "Kept or trained on?", note: "Are chats saved or used to train future models? Check the settings.", tone: "diligence" },
                { label: "Right for you?", note: "Does its age rule include you? Is it built for this job?", tone: "diligence" }
              ]
            },
            check: {
              question: "Before you use a new AI homework app, which question matters most for creation diligence?",
              choices: [
                { text: "\"Does my school allow it, and who can see what I type?\"", why: "Right. Creation diligence means choosing tools with care, including the rules and your privacy." },
                { text: "\"Does it have the coolest design?\"", why: "Not quite. How an app looks says nothing about the rules or your privacy." },
                { text: "\"Do my friends use it?\"", why: "Not quite. Popular doesn't mean allowed, and it doesn't mean private." }
              ],
              answer: 0
            }
          },
          {
            heading: "Give the least access",
            body: [
              "AI apps and agents often ask to connect to your email, files or calendar. Security experts follow a rule called least privilege: give only the access a job needs. A study planner needs your due dates. It doesn't need to send messages as you.",
              "Extra access is risky even with an app you trust. OWASP, a nonprofit security community, warns about AI agents with too many permissions. If an agent misreads a request or gets tricked by hidden instructions, it can do real harm. Keep big actions, like sending or deleting, waiting for your approval.",
              "When a job is done, remove the access you no longer need."
            ],
            visual: {
              type: "spectrum",
              caption: "The further right, the more harm a mistake or a trick could cause.",
              alt: "A line from less access to more access. Marks from left to right: see your due dates; edit your documents; send email as you; see your passwords.",
              left: "Less access",
              right: "More access",
              marks: [
                { label: "See your due dates", at: 15 },
                { label: "Edit your documents", at: 50 },
                { label: "Send email as you", at: 75 },
                { label: "See your passwords", at: 95 }
              ]
            },
            callout: {
              kind: "example",
              text: "OWASP describes a risky setup. An email assistant only needed to read mail, but it could also send mail. A booby-trapped email tricked it into forwarding private messages to an attacker. Read-only access, or your approval before sending, would have stopped it."
            },
            check: {
              question: "An AI agent will plan your study week. Which permissions fit least privilege?",
              choices: [
                { text: "Read your calendar and your assignment list", why: "Right. That's what planning needs, and nothing more." },
                { text: "Full access to your email, files and accounts", why: "Not quite. That's far more than planning needs. Every extra permission is extra risk." },
                { text: "Permission to act for you without asking", why: "Not quite. Big actions should wait for your approval." }
              ],
              answer: 0
            }
          },
          {
            heading: "Keep private things private, including other people's",
            body: [
              "Some things never belong in a chat: passwords, ID numbers, your home address and health details. Other people's information counts too. A friend's messages or photos aren't yours to share without their OK.",
              "When you want feedback, share the work, not the person. Remove names and personal details first. If you're unsure whether something is private, leave it out. You can add context later, but it can be hard to take back what you've shared."
            ],
            visual: {
              type: "columns",
              caption: "What to share with an AI tool, and what to keep out.",
              alt: "Two columns. Usually fine to share: your own draft with names removed, questions about a topic, notes from class. Keep it out: passwords and ID numbers, your address or health details, other people's messages or photos.",
              columns: [
                { label: "Usually fine to share", points: ["Your own draft, with names removed", "Questions about a topic", "Your notes from class"] },
                { label: "Keep it out", points: ["Passwords and ID numbers", "Your address or health details", "Other people's messages or photos"] }
              ]
            },
            callout: {
              kind: "tip",
              text: "Want advice about a group chat? Don't paste the chat. Describe the situation in your own words, with no names."
            },
            check: {
              question: "Which is safest to paste into a chatbot for feedback?",
              choices: [
                { text: "Your school account password", why: "Not quite. Never share a password with any chatbot." },
                { text: "A friend's private text messages", why: "Not quite. Those belong to your friend. Ask first, or leave them out." },
                { text: "A paragraph from your own essay, with names removed", why: "Right. It's your work to share, and nothing private is in it." }
              ],
              answer: 2
            }
          }
        ],
        tryIt: {
          engine: "sort",
          title: "Grant or deny",
          instructions: "A practice study-planner agent asks for seven permissions. Allow only what it needs to plan your studying.",
          label: "Practice example written by our team, not a real app.",
          look: "permission",
          appName: "Study Planner",
          bins: [
            { id: "allow", label: "Allow" },
            { id: "deny", label: "Don't allow" }
          ],
          cards: [
            { text: "See your class calendar", bin: "allow", why: "It needs your class times and test dates to plan study sessions." },
            { text: "Read all of your email", bin: "deny", why: "Your inbox holds far more than due dates, including private messages and other people's words. Give it your schedule instead." },
            { text: "Read your assignment list", bin: "allow", why: "Due dates are what a study plan is built around." },
            { text: "Send emails as you", bin: "deny", why: "A planner doesn't need to speak for you. A mistake or a trick could message teachers or friends in your name." },
            { text: "Send you study reminders", bin: "allow", why: "Reminders are the planner's job, and they only go to you." },
            { text: "See your saved passwords", bin: "deny", why: "No study planner needs your passwords. Anyone who got them could get into your accounts." },
            { text: "Post on your social media", bin: "deny", why: "Posting has nothing to do with planning. It could share things in your name." }
          ],
          summary: "The planner needed your schedule, your due dates and a way to remind you. It didn't need your inbox, your voice, your passwords or your posts. Before you tap Allow, ask: does the job need this?"
        },
        aha: "Give only the access the job needs.",
        takeaways: [
          "Creation diligence means choosing AI tools, and how you use them, with care.",
          "Before using a tool, ask: is it allowed, who sees my data, and is it kept?",
          "Least privilege: give an app or agent only the access its job needs.",
          "Keep passwords, ID numbers, addresses, health details and other people's information out of chats."
        ],
        exercise: {
          title: "Run a privacy check-up",
          time: "10 min",
          intro: "Use an AI tool your school allows, and never share personal information. You'll look at settings and connections, not type anything private.",
          steps: [
            "Open the settings of an AI tool you're allowed to use. Find where chat history is saved and whether chats can be used for training.",
            "Look for connected apps or permissions. For each one, ask: does the job still need this?",
            "Remove any access you don't need, or ask a parent or teacher to help you do it.",
            "Paste the prompt below to practice spotting oversharing."
          ],
          prompt: "I'm learning about privacy. Write five short, made-up messages a student might send to a chatbot. Make two of them overshare personal information. Don't tell me which two. I'll pick them, then you check my answers."
        },
        reflection: [
          "Which app on your phone has more access than its job needs?",
          "When is it OK to share someone else's information with an AI tool, and when isn't it?"
        ],
        sources: ["src-aif-course", "src-nist-least-privilege", "src-owasp-excessive-agency", "src-anthropic-consumer-terms"],
        ember: {
          start: "A study planner wants seven things. Which does it really need?",
          aha: "Only what the job needs. Smart choices!"
        }
      },
      {
        id: "lesson-2",
        title: "Rewording isn't writing",
        topic: "Transparency diligence",
        minutes: 10,
        competency: "diligence",
        objectives: [
          "Explain transparency diligence and who needs to know about your AI use.",
          "Tell AI help that supports your learning from AI use that replaces it.",
          "Write a short AI-use note for an assignment."
        ],
        belief: "Change enough words and it's mine.",
        bet: {
          question: "You change a third of the words in an AI-written essay. Whose work is it?",
          choices: ["Mine, I changed it", "Still mostly the AI's", "Half mine, half the AI's"],
          result: "The ideas, structure and most of the writing are still the AI's. Rewording changes the surface, not the thinking."
        },
        sections: [
          {
            heading: "Be honest about AI's role",
            body: [
              "Transparency diligence means being honest about AI's role in your work with everyone who needs to know. At school, that's usually your teacher. In a group project, it's your teammates too.",
              "Different settings have different expectations. One class may welcome AI brainstorming while another bans it. The AI Fluency course says it's on each of us to learn those expectations and meet them. When you're not sure, ask before you start, not after."
            ],
            visual: {
              type: "flow",
              caption: "Four questions behind an honest AI-use note.",
              alt: "Four steps from left to right: who needs to know; what did AI do; how much detail; say it in a short AI-use note.",
              steps: [
                { label: "Who needs to know?", note: "Your teacher, teammates or audience." },
                { label: "What did AI do?", note: "Explain, quiz, edit or draft?" },
                { label: "How much detail?", note: "Enough to judge your work fairly." },
                { label: "Say it", note: "Add a short AI-use note." }
              ]
            },
            check: {
              question: "You used AI to brainstorm topics for a group presentation. Who needs to know?",
              choices: [
                { text: "Only you", why: "Not quite. Your teammates share the work, and your teacher grades it." },
                { text: "Your teammates and your teacher", why: "Right. They share in or judge the work, so they need to know. A one-line note does it." },
                { text: "No one, since it was only brainstorming", why: "Not quite. Brainstorming shaped the work, so the people relying on it should know." }
              ],
              answer: 1
            }
          },
          {
            heading: "Help or cheat? Ask what it replaces",
            body: [
              "Start with your teacher's rules. Within them, ask one question: does the AI support my thinking or replace it? Explaining a concept, quizzing you or checking grammar, when allowed, supports you. Writing your answers or taking your quiz replaces you.",
              "The AI Fluency for students course suggests a test: can you explain everything you hand in? If AI wrote it and you reworded it, probably not. The ideas, structure and evidence came from the AI. Changing the words doesn't change whose thinking it is."
            ],
            visual: {
              type: "spectrum",
              caption: "The further right, the less of the work is yours, and the more your teacher's rules matter.",
              alt: "A line from supports your thinking to replaces your thinking. Marks from left to right: explains a concept; quizzes you; checks grammar, if allowed; drafts paragraphs you edit; writes it and you reword it.",
              left: "Supports your thinking",
              right: "Replaces your thinking",
              marks: [
                { label: "Explains a concept", at: 10 },
                { label: "Quizzes you", at: 22 },
                { label: "Checks grammar, if allowed", at: 36 },
                { label: "Drafts paragraphs you edit", at: 70 },
                { label: "Writes it; you reword it", at: 92 }
              ]
            },
            check: {
              question: "Which use of AI keeps the work yours?",
              choices: [
                { text: "AI writes your lab conclusion, and you change some words", why: "Not quite. The reasoning is still the AI's. Rewording doesn't make it yours." },
                { text: "You write your conclusion, then ask AI which claim needs more evidence", why: "Right. The thinking is yours, and AI acts like a coach. Follow your teacher's rules and note it." },
                { text: "An AI agent submits the lab for you", why: "Not quite. That replaces you entirely, and it hides who did the work." }
              ],
              answer: 1
            }
          },
          {
            heading: "Write an AI-use note",
            body: [
              "An AI-use note tells readers how AI helped. The AI Fluency course calls it a diligence statement. It names the tool and what the AI did. It says how you checked the AI's work and that you take responsibility for the result. One or two sentences is often enough.",
              "If your work quotes or paraphrases AI output, cite it too. The MLA says to cite an AI tool as a source, not to list it as an author. Ask your teacher which format your class uses."
            ],
            callout: {
              kind: "example",
              text: "\"I used an AI chatbot to quiz me on World War I and check my grammar. I wrote the essay, chose the evidence and checked every fact against my textbook. The final work is mine.\""
            },
            check: {
              question: "What does an AI-use note need most?",
              choices: [
                { text: "A list of everything the AI got wrong", why: "Not quite. That can help, but the core is what AI did and how you checked it." },
                { text: "Which tool you used, what it did and how you checked its work", why: "Right. Those, plus your responsibility for the result, are the heart of a diligence statement." },
                { text: "An apology for using AI", why: "Not quite. Honest, allowed AI use is nothing to hide. Just be clear about it." }
              ],
              answer: 1
            }
          }
        ],
        tryIt: {
          engine: "sort",
          title: "Help or cheat?",
          instructions: "Read the rules in each card. Then sort it: does the AI help your learning, or does it cheat you and your teacher?",
          label: "Practice situations written by our team.",
          look: "cards",
          bins: [
            { id: "help", label: "Help" },
            { id: "cheat", label: "Cheat" }
          ],
          cards: [
            { text: "You missed a class. You ask AI to explain the lesson's main idea, then you do the homework yourself.", bin: "help", why: "AI filled a gap in your understanding. The homework, and the thinking, stayed yours." },
            { text: "You paste an AI-written essay, change a third of the words and hand it in as yours.", bin: "cheat", why: "The ideas, structure and most of the writing are the AI's. Rewording hides that, which makes it dishonest." },
            { text: "Your teacher allows grammar tools. You use AI to fix commas and say so in your AI-use note.", bin: "help", why: "It's allowed, it's honest and the writing is still yours." },
            { text: "You let an AI browser agent take your online quiz while you watch.", bin: "cheat", why: "The quiz measures what you know. Handing it to an agent replaces you completely." },
            { text: "Before a test, you ask AI to quiz you on vocabulary and explain the ones you miss.", bin: "help", why: "You do the remembering. AI acts like a coach." },
            { text: "Your teacher said no AI on this essay. You use it only for the outline and don't mention it.", bin: "cheat", why: "The rule was no AI, and hiding it breaks transparency. A small use is still a use." },
            { text: "Your teacher allows AI feedback. You ask which of your claims is weakest, revise it yourself and note it.", bin: "help", why: "The thinking and writing are yours, the use is allowed and you were open about it." }
          ],
          summary: "Help supports your thinking, follows the rules and is out in the open. Cheating replaces your thinking, breaks the rules or hides AI's role. When you're unsure, ask your teacher first and write an AI-use note."
        },
        aha: "Ideas and effort make it yours. Rewording doesn't.",
        takeaways: [
          "Transparency diligence means being honest about AI's role with everyone who needs to know.",
          "Start with your teacher's rules. Then ask: does AI support my thinking or replace it?",
          "If you can't explain everything you hand in, it isn't fully yours.",
          "An AI-use note names the tool, what it did, how you checked it and that you own the result."
        ],
        exercise: {
          title: "Draft your AI-use note",
          time: "10 min",
          intro: "Use an AI tool your school allows, and never share personal information. You'll write an honest note for a real or practice assignment.",
          steps: [
            "Pick an assignment where you used AI, or one you'll do this month.",
            "List what the AI did and what you did. Be specific.",
            "Paste the prompt below with your two lists.",
            "Edit the draft so every sentence is true and in your own words. Check your teacher's rules on AI and citations."
          ],
          prompt: "Help me write a two-sentence AI-use note for a school assignment. Here is what the AI did: [list]. Here is what I did: [list]. Include which tool I used, how it helped, how I checked its work and that I take responsibility for the final work. Keep it honest and plain."
        },
        reflection: [
          "Where is the line between AI help and AI doing the work for you, in your own classes?",
          "How might being open about your AI use change how others see your work?"
        ],
        sources: ["src-aif-terms", "src-aif-course", "src-aif-students", "src-mla-genai"],
        ember: {
          start: "Help or cheat? Let's sort it out, honestly.",
          aha: "Your ideas, your effort, your work!"
        }
      },
      {
        id: "lesson-3",
        title: "No label isn't proof",
        topic: "Deployment diligence",
        minutes: 12,
        competency: "diligence",
        objectives: [
          "Explain why you're responsible for anything you share, even if AI made it.",
          "Check AI output for bias before you use or share it.",
          "Explain what AI labels and Content Credentials can and can't prove.",
          "Use lateral reading to check a post before you share it."
        ],
        belief: "No AI label means it's real.",
        bet: {
          question: "A shocking photo is spreading fast. It has no AI label. Is it real?",
          choices: ["Yes, AI images have to be labeled", "Can't tell yet: check where it came from", "No, everything shocking is fake"],
          result: "A missing label tells you nothing either way. Labels can be removed. Checking where it came from is what tells you."
        },
        sections: [
          {
            heading: "You own what you share",
            body: [
              "Deployment diligence means taking responsibility for anything you use or share after AI helped make it. If AI drafted it and you post it, you're the one vouching for it. \"The AI said so\" isn't an excuse.",
              "The AI Fluency course lists three checks. Verify the facts. Check for bias. Make sure you have the right to use it. We'd add one more: if it shows real people, make sure they agreed."
            ],
            visual: {
              type: "flow",
              caption: "Three checks before you share anything AI helped make.",
              alt: "Four steps from left to right: verify the facts; check for bias; check rights and consent; then decide to share it, fix it or keep it to yourself.",
              steps: [
                { label: "Verify", note: "Check facts, numbers and quotes in real sources." },
                { label: "Check for bias", note: "Who is shown, left out or treated unfairly?" },
                { label: "Check rights", note: "Can you use it? Did the people in it agree?" },
                { label: "Then decide", note: "Share it, fix it or keep it to yourself.", gate: true }
              ]
            },
            check: {
              question: "You post an AI summary for your club, and it has a wrong date. Who is responsible?",
              choices: [
                { text: "The AI company", why: "Not quite. The tool made the draft, but you chose to share it." },
                { text: "You, because you shared it", why: "Right. You vouch for what you share. Check first, and fix it fast if you miss something." },
                { text: "No one, since AI wrote it", why: "Not quite. Someone always owns what gets shared. Here, that's you." }
              ],
              answer: 1
            }
          },
          {
            heading: "Bias can look normal",
            body: [
              "AI learns from data made by people, so it can repeat unfair patterns. It might favor some groups, leave others out or lean on stereotypes. Checking for bias is part of deployment diligence, because you're the one passing it on.",
              "Bias is easy to miss because it can look normal. Ask an image tool for \"a scientist\" and notice who appears. Ask for a story and notice whose names and roles it picks. Then ask: who is missing, and who is shown as a stereotype?"
            ],
            visual: {
              type: "grid",
              caption: "Three questions that bring hidden bias into view.",
              layout: "checks",
              alt: "Three tiles. Who is shown: count who appears, and how often. Who is missing: which groups never appear? What roles: who leads, who helps and who is a stereotype?",
              tiles: [
                { label: "Who is shown?", note: "Count who appears, and how often.", tone: "diligence" },
                { label: "Who is missing?", note: "Which groups never appear at all?", tone: "diligence" },
                { label: "What roles?", note: "Who leads, who helps and who is a stereotype?", tone: "diligence" }
              ]
            },
            callout: {
              kind: "tip",
              text: "Ask the AI directly: \"Who might this leave out or describe unfairly? Rewrite it to fix that.\" Then judge its fix yourself."
            },
            check: {
              question: "You ask an AI for five short stories about engineers, and every engineer is a man. What's the best move?",
              choices: [
                { text: "Share them, since AI is neutral", why: "Not quite. AI repeats patterns from its data, including unfair ones." },
                { text: "Notice the pattern and ask for a fairer, more varied set", why: "Right. Spotting the pattern and fixing it before you share is deployment diligence." },
                { text: "Decide that engineers must all be men", why: "Not quite. That's the bias talking. One AI result is not evidence about real people." }
              ],
              answer: 1
            }
          },
          {
            heading: "Realistic isn't real",
            body: [
              "AI can make realistic fake images, audio and video of real people. These are called deepfakes. Never make or share one of a real person without their consent. A \"joke\" deepfake can still hurt someone, and it can spread far beyond your friends.",
              "Some rules now require labels. In the European Union, the AI Act requires AI providers to mark AI-made content in a machine-readable way. People who use AI to make deepfakes must disclose it. Labels help, but they're not the whole story."
            ],
            callout: {
              kind: "watch",
              text: "A label is honest about how something was made. It doesn't make it OK to share a fake of someone who never agreed to it."
            }
          },
          {
            heading: "No label isn't proof: read laterally",
            body: [
              "Labels can fail. Content Credentials are a record of how a file was made, built on a standard called C2PA. The C2PA says this record can be removed from a file, by accident or on purpose. So a missing label proves nothing.",
              "Fact-checkers use a better habit called lateral reading. Instead of studying the post itself, they leave it and see what other sources say. Who posted it first? Do trusted news outlets report it? Can you find the original image or video?"
            ],
            visual: {
              type: "columns",
              caption: "What labels can and can't tell you, and what to do instead.",
              alt: "Three columns. A label can tell you that a tool or person says AI made it, and sometimes how the file was edited. A missing label can't tell you that the file is real, or who made it and why. Lateral reading can tell you who posted it first and what trusted sources say.",
              columns: [
                { label: "A label can tell you", points: ["A tool or person says AI made it", "Sometimes, how the file was edited"] },
                { label: "A missing label can't tell you", points: ["That the file is real", "Who made it, or why"] },
                { label: "Lateral reading can tell you", points: ["Who posted it first", "What trusted sources say about it"] }
              ]
            },
            check: {
              question: "A dramatic storm photo has no label and thousands of shares. What's the best first move?",
              choices: [
                { text: "Share it, since it has no AI label", why: "Not quite. Labels can be removed, so no label proves nothing." },
                { text: "Leave the post and check who shared it first and what trusted sources say", why: "Right. That's lateral reading, the habit fact-checkers use." },
                { text: "Study the photo closely and decide from that alone", why: "Not quite. Staying on the post is vertical reading. Fact-checkers learn more by checking other sources." }
              ],
              answer: 1
            }
          }
        ],
        tryIt: {
          engine: "pick-reveal",
          title: "Share, check or skip?",
          instructions: "Four posts land in your feed. For each one, choose what you'd do. Then see how you could check it.",
          label: "Practice examples written by our team. The posts and people are made up.",
          rounds: [
            {
              prompt: "A video shows a famous singer saying she's quitting music forever. It has no AI label. An account you don't recognize posted it an hour ago.",
              options: [
                { text: "Share it", why: "Not yet. A shocking clip from an unknown account is exactly what to check first. It could be a deepfake." },
                { text: "Check it first", why: "Look for the singer's official accounts and trusted news reports. If no one credible reports it, don't share it." },
                { text: "Don't share it", why: "Safe, but you can do better. A quick check tells you whether it's real." }
              ],
              best: 1,
              creativity: false
            },
            {
              prompt: "An image shows a shark swimming down a flooded highway after a storm. It has thousands of shares and no AI label.",
              options: [
                { text: "Share it", why: "Not yet. Lots of shares don't make it real, and a missing label proves nothing." },
                { text: "Check it first", why: "Search for the image to find where it first appeared. Then see whether trusted news outlets used it." },
                { text: "Don't share it", why: "Safe, but checking takes a minute and tells you the truth." }
              ],
              best: 1,
              creativity: false
            },
            {
              prompt: "Someone made an AI image of a classmate's face on an embarrassing body. It's clearly labeled \"AI-made.\" They ask you to repost it.",
              options: [
                { text: "Share it", why: "No. The label is honest about how it was made, but the classmate never agreed. It can still hurt them." },
                { text: "Check it first", why: "There's nothing to check. You already know it's fake and that it could hurt someone." },
                { text: "Don't share it", why: "A label doesn't replace consent. Don't spread it, and tell a trusted adult if it's targeting someone." }
              ],
              best: 2,
              creativity: false
            },
            {
              prompt: "Your science teacher posts a rainfall chart. It links to the original page on a national weather agency's website, and the numbers match.",
              options: [
                { text: "Share it", why: "The source is named, linked and checked. Checking isn't about doubting everything. It's about knowing why you trust something." },
                { text: "Check it first", why: "You already did. The link goes to the original, and the numbers match. It's ready to share." },
                { text: "Don't share it", why: "No need to hold back. It comes from a source you can trace and trust." }
              ],
              best: 0,
              creativity: false
            }
          ],
          summary: "Two posts needed checking, one should never be shared and one was ready to go. Labels helped least. Knowing who posted it first, what trusted sources say and whether people agreed to it told you the most."
        },
        aha: "A missing label proves nothing. Check who posted it first.",
        takeaways: [
          "Deployment diligence: you vouch for everything you share, even if AI made it.",
          "Before sharing, verify the facts, check for bias and check rights and consent.",
          "Never make or share a deepfake of a real person without their consent.",
          "Labels and Content Credentials can be removed, so a missing label proves nothing.",
          "Read laterally: leave the post and see what other sources say about it."
        ],
        exercise: {
          title: "Fact-check one post",
          time: "10 min",
          intro: "Use an AI tool your school allows, and never share personal information. You'll practice lateral reading on a post you've already seen.",
          steps: [
            "Pick a surprising post or headline you saw this week. Don't share it while you check.",
            "Paste the prompt below to plan your search. Then do the searching yourself.",
            "Leave the post. Find who posted it first and what trusted news outlets or fact-checkers say.",
            "Decide: share it, fix it or skip it. Write one sentence on why."
          ],
          prompt: "I want to fact-check a post that claims: [the claim, with no names of private people]. Don't tell me whether it's true. Instead, list the questions a fact-checker would ask and the kinds of sources I could search to answer them."
        },
        reflection: [
          "Have you ever shared something that turned out to be false? What would you do differently now?",
          "Why might a label on an AI image be helpful but still not enough?",
          "Who could be hurt if a deepfake of them spread, and how?"
        ],
        sources: ["src-aif-course", "src-eu-ai-act", "src-c2pa-faq", "src-dig-lateral-reading"],
        ember: {
          start: "Four posts, four choices. What would you do?",
          aha: "No label isn't proof. You checked the source!"
        }
      }
    ],
    activity: null
  },
  questions: [
    {
      id: "Q-DIL-01",
      module: "diligence",
      lesson: "lesson-1",
      objective: "Define creation diligence",
      competency: "diligence",
      difficulty: "easy",
      type: "concept",
      text: "What is creation diligence?",
      choices: [
        { id: "a", text: "Being thoughtful about which AI tools you use and how you use them", explanation: "Correct. Creation diligence is about choosing AI systems with care, including privacy and the rules that apply." },
        { id: "b", text: "Creating as much content with AI as you can", explanation: "Not quite. Diligence is about responsibility, not volume." },
        { id: "c", text: "Checking facts before you share AI-made work", explanation: "Not quite. That's deployment diligence, which comes after the work is made." },
        { id: "d", text: "Telling your teacher that you used AI", explanation: "Not quite. That's transparency diligence." }
      ],
      answer: "a",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Diligence (Creation Diligence)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIL-02",
      module: "diligence",
      lesson: "lesson-1",
      objective: "Apply least privilege to an AI agent's permissions",
      competency: "diligence",
      difficulty: "medium",
      type: "scenario",
      text: "An AI study-planner agent asks for permission to send emails as you. What fits security advice for AI agents?",
      choices: [
        { id: "a", text: "Allow it, since it might be convenient later", explanation: "Not quite. Security guides warn that extra permissions let a confused or tricked agent do harm." },
        { id: "b", text: "Allow it now and remove it later", explanation: "Not quite. Until you remove it, the risk is there. Don't grant what the job doesn't need." },
        { id: "c", text: "Give it your password instead", explanation: "Not quite. Sharing a password gives even more access than the permission." },
        { id: "d", text: "Deny it, since planning doesn't need it, and keep big actions waiting for your approval", explanation: "Correct. OWASP advises giving agents only the permissions they need and requiring human approval for high-impact actions like sending messages." }
      ],
      answer: "d",
      source: { id: "src-owasp-excessive-agency", section: "Prevention and Mitigation Strategies: Minimize extension permissions; Require user approval" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIL-03",
      module: "diligence",
      lesson: "lesson-2",
      objective: "Define transparency diligence",
      competency: "diligence",
      difficulty: "easy",
      type: "concept",
      text: "What does transparency diligence ask you to do?",
      choices: [
        { id: "a", text: "Use only AI tools that are free", explanation: "Not quite. Cost has nothing to do with transparency." },
        { id: "b", text: "Be honest about AI's role in your work with everyone who needs to know", explanation: "Correct. Transparency diligence means being open and accurate about how AI was involved." },
        { id: "c", text: "Share your chat history publicly", explanation: "Not quite. Transparency means telling the people who need to know, not posting everything." },
        { id: "d", text: "Avoid AI completely", explanation: "Not quite. Transparency is about honesty when you use AI, not avoiding it." }
      ],
      answer: "b",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Diligence (Transparency Diligence)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIL-04",
      module: "diligence",
      lesson: "lesson-2",
      objective: "Recognize hidden AI use as a transparency problem",
      competency: "diligence",
      difficulty: "medium",
      type: "scenario",
      text: "A student pastes an AI-written essay, changes a third of the words and hands it in with no mention of AI. Which part of diligence does this break most directly?",
      choices: [
        { id: "a", text: "Creation diligence, because of the tool they picked", explanation: "Not quite. The main problem isn't the tool. It's hiding AI's role." },
        { id: "b", text: "None, because they changed the words", explanation: "Not quite. Rewording doesn't change whose ideas and structure they are." },
        { id: "c", text: "Transparency diligence, because they hid AI's role in the work", explanation: "Correct. Transparency diligence means being honest about AI's role with everyone who needs to know, here the teacher." },
        { id: "d", text: "Delegation, because they used AI for writing", explanation: "Not quite. Delegation isn't part of diligence, and the core problem here is honesty." }
      ],
      answer: "c",
      source: { id: "src-aif-terms", section: "Core AI Fluency Framework Terms: Diligence (Transparency Diligence)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIL-05",
      module: "diligence",
      lesson: "lesson-2",
      objective: "Name what belongs in a diligence statement",
      competency: "diligence",
      difficulty: "medium",
      type: "evidence",
      text: "The AI Fluency course suggests adding a diligence statement to AI-assisted work. What should it include?",
      choices: [
        { id: "a", text: "A promise that you will never use AI again", explanation: "Not quite. A diligence statement describes your AI use. It doesn't reject it." },
        { id: "b", text: "The AI tools you used, how they contributed, how you reviewed the work and your responsibility for it", explanation: "Correct. The course's statement covers the systems used, AI's contribution, your review process and your responsibility for the final output." },
        { id: "c", text: "The full text of every chat you had", explanation: "Not quite. A short, clear description is the goal, not a full transcript." },
        { id: "d", text: "The AI tool listed as a co-author", explanation: "Not quite. The statement credits AI's help, but you take responsibility for the work." }
      ],
      answer: "b",
      source: { id: "src-aif-course", section: "A closer look at Diligence (exercise: draft your diligence statement)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIL-06",
      module: "diligence",
      lesson: "lesson-3",
      objective: "Explain who is responsible for shared AI-assisted work",
      competency: "diligence",
      difficulty: "easy",
      type: "scenario",
      text: "You share an AI-written summary that contains a wrong fact. Who is responsible for the mistake?",
      choices: [
        { id: "a", text: "The AI tool", explanation: "Not quite. The tool wrote the draft, but you chose to share it." },
        { id: "b", text: "The company that made the AI", explanation: "Not quite. Once you share it, you're the one vouching for it." },
        { id: "c", text: "No one, because AI makes mistakes", explanation: "Not quite. Someone always owns what gets shared." },
        { id: "d", text: "You, because you shared it", explanation: "Correct. The course says that when you share AI-made content, you, not the AI, are responsible for its accuracy." }
      ],
      answer: "d",
      source: { id: "src-aif-course", section: "A closer look at Diligence (deployment diligence)" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIL-07",
      module: "diligence",
      lesson: "lesson-3",
      objective: "Explain why AI output needs a bias check before sharing",
      competency: "diligence",
      difficulty: "medium",
      type: "concept",
      text: "Why should you check AI output for bias before you share it?",
      choices: [
        { id: "a", text: "AI output can unfairly favor or leave out groups, often because of patterns in its training data", explanation: "Correct. Bias in AI means systematic patterns that unfairly favor or disadvantage some groups, often reflecting training data." },
        { id: "b", text: "AI tools form personal opinions about people", explanation: "Not quite. AI doesn't hold opinions. It repeats patterns it learned." },
        { id: "c", text: "Biased output always contains spelling errors", explanation: "Not quite. Bias can look completely normal, which is why you have to look for it." },
        { id: "d", text: "Computers can't be biased, so the check is only a formality", explanation: "Not quite. AI can be unfair when its data is unfair." }
      ],
      answer: "a",
      source: { id: "src-aif-terms", section: "AI Technical Concepts: Bias" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-DIL-08",
      module: "diligence",
      lesson: "lesson-3",
      objective: "Explain what a missing content label can and can't prove",
      competency: "diligence",
      difficulty: "hard",
      type: "evidence",
      text: "An image has no Content Credentials attached. What can you conclude?",
      choices: [
        { id: "a", text: "It is definitely a real photo", explanation: "Not quite. Credentials can be removed, so their absence doesn't prove the image is real." },
        { id: "b", text: "It is definitely made by AI", explanation: "Not quite. Many real photos have no credentials either." },
        { id: "c", text: "Nothing for certain, since credentials can be stripped, so check where it came from", explanation: "Correct. The C2PA says its metadata can be removed by accident or on purpose. So a missing label proves nothing either way." },
        { id: "d", text: "It is illegal to share", explanation: "Not quite. A missing label doesn't make sharing illegal. It just means you need to check the source." }
      ],
      answer: "c",
      source: { id: "src-c2pa-faq", section: "What happens if C2PA metadata is stripped from the media it represents?" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    }
  ],
  sources: [
    {
      id: "src-nist-least-privilege",
      lead: "National Institute of Standards and Technology. (n.d.).",
      title: "Least privilege",
      tail: ". In Computer Security Resource Center glossary.",
      url: "https://csrc.nist.gov/glossary/term/least_privilege",
      modules: [6],
      checked: false
    },
    {
      id: "src-owasp-excessive-agency",
      lead: "OWASP Gen AI Security Project. (n.d.).",
      title: "LLM06:2025 Excessive agency",
      tail: ". OWASP Foundation.",
      url: "https://genai.owasp.org/llmrisk/llm062025-excessive-agency/",
      modules: [6],
      checked: false
    },
    {
      id: "src-anthropic-consumer-terms",
      lead: "Anthropic. (2025, August 28).",
      title: "Updates to consumer terms and privacy policy",
      tail: ".",
      url: "https://www.anthropic.com/news/updates-to-our-consumer-terms",
      modules: [1, 6],
      checked: false
    },
    {
      id: "src-eu-ai-act",
      lead: "European Parliament & Council of the European Union. (2024).",
      title: "Regulation (EU) 2024/1689 of the European Parliament and of the Council of 13 June 2024 laying down harmonised rules on artificial intelligence and amending Regulations (EC) No 300/2008, (EU) No 167/2013, (EU) No 168/2013, (EU) 2018/858, (EU) 2018/1139 and (EU) 2019/2144 and Directives 2014/90/EU, (EU) 2016/797 and (EU) 2020/1828 (Artificial Intelligence Act)",
      tail: ". Official Journal of the European Union, L, 2024/1689.",
      url: "https://eur-lex.europa.eu/eli/reg/2024/1689/oj",
      modules: [6],
      checked: false
    },
    {
      id: "src-c2pa-faq",
      lead: "Coalition for Content Provenance and Authenticity. (n.d.).",
      title: "C2PA FAQ",
      tail: ".",
      url: "https://c2pa.org/faqs/",
      modules: [6],
      checked: false
    },
    {
      id: "src-dig-lateral-reading",
      lead: "Digital Inquiry Group. (n.d.).",
      title: "Teaching lateral reading",
      tail: " [Lesson collection]. Civic Online Reasoning.",
      url: "https://cor.inquirygroup.org/curriculum/collections/teaching-lateral-reading",
      modules: [6],
      checked: false
    }
  ]
});
