// m1-foundations.js: Module 1, How AI Works. Three lessons on what AI is and
// how a chatbot writes, how a model is trained, and what AI can and can't do,
// plus the Training Lab activity, the module's 12 quiz questions and the new
// sources they cite.
// Loads after js/curriculum.js and js/sources.js (see the load order there).
// DRAFT: rewrite in our own words
registerModule({
  module: {
    id: "foundations",
    number: 1,
    track: "A",
    competency: null,
    title: "How AI Works",
    tagline: "To use AI well, you need to know what it really does when it answers you.",
    objective: "By the end of this unit, you can explain how AI writes, learns and goes wrong.",
    badge: { id: "ai-explorer", name: "AI Explorer" },
    lessons: [
      {
        id: "lesson-1",
        title: "The world’s best guesser",
        topic: "AI, machine learning and generative AI",
        minutes: 12,
        competency: null,
        objectives: [
          "Tell AI, machine learning, generative AI and large language models apart.",
          "Explain how a chatbot writes its answer one token at a time.",
          "Explain why the same question can get different answers.",
          "Tell the difference between generating an answer and looking one up."
        ],
        belief: "Chatbots look answers up.",
        bet: {
          question: "Finish this: \"Peanut butter and ___.\"",
          choices: ["jelly", "pickles", "homework"],
          // DRAFT: rewrite in our own words. "why" says what the guess is for, under the answers.
          why: "Chatbots play this exact game. Your guess will show you how.",
          result: "You didn’t look anything up. You guessed from patterns you’ve seen. A chatbot writes in a similar way, with tokens instead of words."
        },
        sections: [
          {
            heading: "Three circles, one inside the next",
            body: [
              "Artificial intelligence, or AI, is the biggest circle. It’s a broad field: computer systems that do tasks linked to human thinking. That includes seeing, understanding language and making recommendations. Some AI simply follows rules that people wrote by hand.",
              "Machine learning is one part of AI. Instead of following hand-written rules, it learns patterns from examples. A spam filter studies thousands of emails labeled \"spam\" or \"not spam.\" Then it can sort new emails on its own.",
              "Generative AI is one kind of machine learning. It uses learned patterns to create new content, like text, images or code. Large language models, or LLMs, are generative AI trained on huge amounts of text. Chatbots run on LLMs."
            ],
            visual: {
              type: "nested",
              caption: "Each circle is one kind of the circle around it.",
              alt: "Four nested circles. The outer circle is AI. Inside it is machine learning. Inside that is generative AI. The smallest circle, in the center, is large language models.",
              layers: [
                { label: "AI", note: "Computer systems doing tasks linked to human thinking" },
                { label: "Machine learning", note: "Learns patterns from examples instead of hand-written rules" },
                { label: "Generative AI", note: "Uses learned patterns to create new text, images or code" },
                { label: "Large language models", note: "Generative AI trained on huge amounts of text" }
              ]
            },
            check: {
              question: "A music app learns from millions of playlists, then suggests songs you might like. Which circle fits it best?",
              choices: [
                { text: "Machine learning, but not generative AI", why: "It learns from examples, so it’s machine learning. But it picks songs that already exist instead of creating new ones." },
                { text: "Generative AI", why: "It doesn’t create a new song. It chooses from songs that already exist, so it isn’t generative." },
                { text: "Not AI at all", why: "Learning patterns from examples is machine learning, and machine learning is part of AI." }
              ],
              answer: 0
            }
          },
          {
            heading: "Words become tokens",
            body: [
              "An LLM doesn’t read words the way you do. It breaks text into small pieces called tokens. A token can be a whole word, part of a word, or even a single character.",
              "Tokens are the model’s units of work. It reads your message as tokens and writes its answer one token at a time. Even its memory limit is measured in tokens, as lesson 1.3 explains."
            ],
            callout: {
              kind: "example",
              text: "A short, common word like \"bell\" is often a single token. A long or rare word, like \"photosynthesis,\" may be split into several pieces. Each model splits text in its own way."
            }
          },
          {
            heading: "One likely token at a time",
            body: [
              "In training, the model practiced one job: predicting what comes next. When you send a message, it reads all your tokens. It scores every possible next token by how likely it is. Then it picks one, adds it, and repeats.",
              "That loop runs until the answer is finished. Nobody wrote the answer ahead of time. Each pick depends on everything before it. That’s why \"pizza\" is unlikely after \"we packed up our\" but likely after \"the cafeteria smelled like.\"",
              "A setting called temperature controls how bold the picks are. Low temperature sticks to the most likely tokens. High temperature lets less likely tokens win more often. That’s one reason the same question can get different answers.",
              // DRAFT: rewrite in our own words
              "This explains how an answer gets written. It doesn’t tell you whether a particular answer is true, or how much the model understands. You still judge each answer by checking it."
            ],
            visual: {
              type: "cycle",
              caption: "How a chatbot writes, one token at a time",
              example: {
                tokens: ["The", "cafeteria", "smelled", "like"],
                options: [{ text: "pizza", odds: 38 }, { text: "fries", odds: 24 }, { text: "tacos", odds: 16 }],
                pick: 0,
                label: "Example odds written by our team to show the idea, not taken from a real model."
              },
              alt: "A loop of four steps. Read your message and everything written so far. Score each possible next token. Pick one, with temperature deciding how bold. Add it to the answer, then go back to reading.",
              steps: [
                { label: "Read", note: "Your message and every token written so far" },
                { label: "Score", note: "Rate how likely each possible next token is" },
                { label: "Pick", note: "Choose one; temperature decides how bold" },
                { label: "Add", note: "Attach it to the answer, then go again" }
              ]
            },
            check: {
              question: "You ask a chatbot for a poem title twice and get two different titles. What does that tell you?",
              choices: [
                { text: "It searched different websites each time.", why: "Unless it’s connected to search, it isn’t looking anything up. The difference comes from how it picks tokens." },
                { text: "The first title was a mistake that it fixed.", why: "Neither title is a mistake. Both are likely-sounding picks, so either one could come out." },
                { text: "Its picks include some randomness, so less likely words sometimes win.", why: "Each pick is based on odds, not a stored answer. A little randomness lets a new try take a new path." }
              ],
              answer: 2
            }
          },
          {
            heading: "Generating isn’t looking up",
            body: [
              "A search engine finds pages that already exist and shows you links. A chatbot on its own does something different. It writes new text from patterns it learned in training. It isn’t opening a book or website to check.",
              // DRAFT: rewrite in our own words
              "Some chatbots can use tools, like web search or files you upload. Then they can pull in real information before writing. Even then, the writing itself is still prediction, so open the source it points to and check it. It helps to know whether your tool searched or just wrote.",
              "This explains both the magic and the risk. Chatbots are great at explaining, drafting and rewording. They can also produce a fact, quote, source or even a web link that sounds perfect but was never checked. A chatbot can write a link it never opened. Prediction makes text sound likely, not necessarily true."
            ],
            visual: {
              type: "columns",
              caption: "Two different jobs",
              pairing: "contrast",
              alt: "Two columns. Search engine: finds pages that already exist, shows links you can open, and leaves you to judge which page to trust. Chatbot on its own: writes new text from learned patterns, has no links unless it uses a search tool, and can sound sure about things it never checked.",
              columns: [
                { label: "Search engine", points: ["Finds pages that already exist", "Shows you links you can open", "You judge which page to trust"] },
                { label: "Chatbot on its own", points: ["Writes new text from learned patterns", "Has no links unless it uses a search tool", "Can sound sure about things it never checked"] }
              ]
            },
            check: {
              question: "A chatbot with no search tool gives you a quote from a famous inventor. What’s the best way to think about it?",
              choices: [
                { text: "It’s real, because chatbots copy quotes from a database.", why: "Chatbots don’t pull quotes from a database. They generate text from patterns, so a quote can be invented." },
                { text: "It’s a likely-sounding sentence that might not be a real quote.", why: "Without search, the quote came from predicted text. It could be real, mixed up or invented, so check a real source." },
                { text: "It’s fake, because chatbots can’t know anything real.", why: "Chatbots learned many real facts from their training text. The trouble is that you can’t tell which parts are real without checking." }
              ],
              answer: 1
            }
          }
        ],
        tryIt: {
          engine: "pick-reveal",
          title: "Next-word game",
          instructions: "Pick the word you think comes next. Then see the example odds and why. In the last round, try the creativity slider.",
          label: "Example odds written by our team to show the idea, not taken from a real model.",
          rounds: [
            {
              prompt: "The bell rang, so we packed up our ___",
              options: [
                { text: "bags", odds: 60, why: "After a bell rings, packing up bags is a very common pattern in school writing." },
                { text: "books", odds: 25, why: "Also likely. Books get packed up too, so this word gets a big share of the odds." },
                { text: "pizza", odds: 3, why: "Possible, but rare. Very few sentences about a school bell end with pizza." }
              ],
              best: 0,
              creativity: false
            },
            {
              prompt: "The bell rang, so we packed up our bags and ___",
              options: [
                { text: "left", odds: 45, why: "Leaving is what usually happens next, so it’s the strongest pattern." },
                { text: "walked", odds: 30, why: "A close second. It fits the sentence and shows up often in stories like this." },
                { text: "sang", odds: 2, why: "It fits the grammar, but it rarely follows packing up bags." }
              ],
              best: 0,
              creativity: false
            },
            {
              prompt: "The bell rang, so we packed up our bags and left for ___",
              options: [
                { text: "lunch", odds: 40, why: "A bell in the middle of the day often means lunch." },
                { text: "home", odds: 35, why: "Also very likely, especially for the last bell of the day." },
                { text: "Mars", odds: 1, why: "The grammar is fine, but almost no school sentence ends up on Mars." }
              ],
              best: 0,
              creativity: false
            },
            {
              prompt: "We left for lunch. The cafeteria smelled like ___",
              options: [
                { text: "pizza", odds: 38, why: "In round 1, pizza was a long shot. Here the cafeteria makes it the top pick. The words before change the odds." },
                { text: "fries", odds: 24, why: "Another common cafeteria smell, so it gets a solid share." },
                { text: "tacos", odds: 16, why: "Likely enough. Turn creativity up and it wins more often." },
                { text: "rain", odds: 4, why: "Unusual for a cafeteria. It wins more often once creativity is turned up." },
                { text: "victory", odds: 2, why: "A surprising, playful choice. High creativity lets words like this sneak in." },
                { text: "dragons", odds: 1, why: "Very unlikely. With creativity all the way up, even this can win once in a while." }
              ],
              best: 0,
              creativity: true
            }
          ],
          summary: "You built a sentence by picking likely next words. A chatbot does the same with tokens, over and over, for every answer. Turning creativity up is like raising the temperature. Less likely words win more often, so the writing gets more surprising."
        },
        aha: "You just wrote like a chatbot: one likely word at a time.",
        takeaways: [
          "AI is the big field. Machine learning learns from examples. Generative AI creates new content.",
          "Large language models read and write text as tokens, one token at a time.",
          "Temperature adds randomness, so the same question can get different answers.",
          "A chatbot generates text from patterns. It only looks things up when it’s connected to a tool like search."
        ],
        exercise: {
          title: "Catch the guesser at work",
          time: "5–10 min",
          intro: "See prediction for yourself. Use an AI tool your school allows, and never share personal information.",
          steps: [
            "Paste the prompt below into the AI tool and read its five endings.",
            "Start a new chat and paste the same prompt again. Compare the two lists. Which endings changed?",
            // DRAFT: rewrite in our own words
            "Ask the tool whether it looked anything up or predicted the endings. Does its answer match what you learned? Remember that a chatbot’s answer about itself can be wrong too.",
            "Write one sentence explaining why the two lists were different."
          ],
          prompt: "Finish this sentence in five different ways, from most predictable to most surprising: \"The bell rang, so we...\" Then explain in two sentences why some endings are more likely than others."
        },
        reflection: [
          "Where else does a computer predict your next word, like phone autocomplete? How is a chatbot similar, and how is it different?",
          "When would you want a chatbot to search the web instead of writing only from patterns?"
        ],
        sources: ["src-google-ai-vs-ml", "src-google-ml-intro", "src-aif-terms", "src-claude-glossary"],
        ember: {
          start: "Let’s play a guessing game. Pick the word you think comes next.",
          aha: "You just wrote like a chatbot. One likely word at a time!"
        }
      },
      {
        id: "lesson-2",
        title: "Reading, then coaching",
        topic: "How a model learns",
        minutes: 12,
        competency: null,
        objectives: [
          "Describe what a model learns during pre-training.",
          "Explain how fine-tuning and human feedback turn a word predictor into an assistant.",
          "Name the three ingredients that made modern LLMs possible.",
          "Explain why your chat doesn’t retrain the model."
        ],
        belief: "Someone programmed the answers into it.",
        bet: {
          question: "How does a chatbot \"know\" that Paris is the capital of France?",
          // DRAFT: our words. "why" says what the guess is for.
          why: "Your answer shows how you think a chatbot gets its facts. The lesson puts that to the test.",
          choices: ["Someone typed that fact into it", "It saw the pattern in lots of text it read", "It searches the web every single time"],
          result: "Nobody typed it in. It read \"Paris\" next to \"capital of France\" so often that Paris became the likely next word."
        },
        sections: [
          {
            heading: "Step 1: reading (pre-training)",
            body: [
              "First, a model reads a huge amount of text, like books and web pages. It plays one game, billions of times. It sees part of a passage, guesses the next token, then checks the real one.",
              "Every wrong guess nudges the model’s parameters, the billions of numbers inside it. Over time, those numbers capture patterns: grammar, writing styles, and facts that appear often. Nobody types in a single answer. What it knows is spread across all those numbers.",
              "The result is called a base model. It’s amazing at continuing text, and that’s all it does. Ask it a question, and it might just write more questions, like a quiz page would."
            ],
            visual: {
              type: "cycle",
              caption: "The pre-training game, repeated billions of times",
              alt: "A loop of three steps. See part of a passage. Guess the next token. Check the real token and nudge the model’s numbers. Then repeat.",
              steps: [
                { label: "See", note: "Part of a passage from the training text" },
                { label: "Guess", note: "Predict the next token" },
                { label: "Check and nudge", note: "Compare with the real token and adjust the numbers" }
              ]
            },
            check: {
              question: "A base model, with no coaching, reads: \"Write a poem about rain.\" What is it most likely to do?",
              choices: [
                { text: "Write a poem, because it understands requests", why: "Following requests is a skill that coaching adds later. A base model just continues the pattern." },
                { text: "Search online for a rain poem", why: "Pre-training doesn’t give a model search. It only learned patterns from text." },
                { text: "Continue the text, maybe with more writing prompts", why: "A base model continues text the way its training text usually went. A list of prompts is a very common pattern." }
              ],
              answer: 2
            }
          },
          {
            heading: "Step 2: coaching (fine-tuning)",
            body: [
              "Next comes fine-tuning: more training on carefully chosen examples. People write sample replies to all kinds of requests. The model trains on them and starts acting like an assistant, not a page of text.",
              "Then people rate its replies. They compare two or more answers and rank which is better. The model is trained to prefer answers like the top-ranked ones. This is called reinforcement learning from human feedback, or RLHF.",
              "Coaching teaches the model to follow instructions, be helpful, and avoid harmful content. It doesn’t teach the model to check facts. A coached model can still be confidently wrong."
            ],
            visual: {
              type: "flow",
              caption: "From word predictor to assistant",
              alt: "Four steps from left to right. Pre-training on huge amounts of text makes a base model. Training on example replies people wrote. Human feedback, where people rank replies. The result is an assistant that follows instructions but still makes mistakes.",
              steps: [
                { label: "Pre-training", note: "Reads huge amounts of text and becomes a base model" },
                { label: "Example replies", note: "Trains on good answers that people wrote" },
                { label: "Human feedback", note: "People rank replies, and it learns their preferences" },
                { label: "Assistant", note: "Follows instructions, but still makes mistakes" }
              ]
            },
            callout: {
              kind: "example",
              text: "A 2022 study compared a coached model with a base model more than 100 times bigger. People preferred the coached model’s replies. Size alone didn’t make the base model helpful."
            },
            check: {
              question: "A coached assistant answers your history question politely and clearly, but one date is wrong. How can both be true?",
              choices: [
                { text: "Coaching taught it how to answer, not how to check facts.", why: "Fine-tuning shapes behavior, like following instructions. Its facts still come from learned patterns, which can be wrong." },
                { text: "It must not have been coached at all.", why: "A base model would likely keep writing more text instead of answering. A clear, polite answer is a sign of coaching." },
                { text: "Coached models never make mistakes, so the date is right.", why: "Coaching improves behavior, but coached models still make confident mistakes. Check dates that matter." }
              ],
              answer: 0
            }
          },
          {
            heading: "Why now? Three ingredients",
            body: [
              "Language models existed for years before today’s chatbots. Then three ingredients came together. The first was a design called the transformer, introduced in 2017.",
              // DRAFT: rewrite in our own words
              "A transformer can take in a whole stretch of text at once instead of word by word. It still writes its answer one token at a time. It also pays attention to how words relate, even when they’re far apart. That helps it track meaning across long passages.",
              "The other two ingredients are data and computing power. As models grew and trained on more text with more computers, they improved in steady patterns. Some abilities seemed to show up mainly in larger models. Researchers still debate how sudden that change really is."
            ],
            visual: {
              type: "grid",
              caption: "Three ingredients behind modern LLMs",
              center: "Modern LLMs",
              alt: "Three tiles. Transformer: a 2017 design that tracks how words relate across a passage. Data: huge amounts of digital text to learn from. Compute: powerful computers to run all that training.",
              tiles: [
                { label: "Transformer", note: "A 2017 design that tracks how words relate across a passage" },
                { label: "Data", note: "Huge amounts of digital text to learn from" },
                { label: "Compute", note: "Powerful computers to run all that training" }
              ]
            }
          },
          {
            heading: "Your chat doesn’t retrain it",
            body: [
              "Training is finished before you ever type. While you chat, the model’s numbers stay fixed. Your messages go into its context window, the information it can consider right now. Think of it as working memory, not new learning.",
              "So if you correct a mistake, the fix lives only in your chat. The model itself hasn’t changed. In a new chat, or in a friend’s chat, the old mistake can come right back.",
              "Two catches. Some apps have memory features that save notes about you for later chats. That’s stored notes, not retraining. Also, some companies may use saved chats to train future models, depending on your settings."
            ],
            visual: {
              type: "columns",
              caption: "Learning happens in training, not in your chat",
              pairing: "contrast",
              alt: "Two columns. Training, before you chat: reads huge amounts of text, changes the model’s numbers, and is finished before release. Your chat, right now: your words fill the context window, the model’s numbers don’t change, and corrections stay in that chat.",
              columns: [
                { label: "Training (before you chat)", points: ["Reads huge amounts of text", "Changes the model’s numbers", "Finished before the model is released"] },
                { label: "Your chat (right now)", points: ["Your words fill the context window", "The model’s numbers don’t change", "Corrections stay in that chat"] }
              ]
            },
            callout: {
              kind: "watch",
              text: "Never type private details into a chat because you think the model will \"forget.\" Chats can be saved, and some settings let them train future models."
            },
            check: {
              question: "You correct a chatbot’s wrong date in one chat. Next week, a friend asks the same question in their own chat. What will most likely happen?",
              choices: [
                { text: "It gives the right date, because it learned from you.", why: "Chatting doesn’t retrain the model on the spot. Your fix stayed in your own conversation." },
                { text: "It might repeat the same wrong date.", why: "Your correction lived in your chat’s context window. The model’s training didn’t change, so your friend’s chat starts fresh." },
                { text: "It refuses to answer, because the topic was flagged.", why: "Nothing got flagged. The model simply doesn’t carry your correction into other people’s chats." }
              ],
              answer: 1
            }
          }
        ],
        tryIt: {
          engine: "compare",
          title: "Which one was coached?",
          instructions: "Each request got two practice replies. One came from a model that only read text. The other came from a coached assistant. Pick the coached one.",
          label: "Practice example written by our team, not a live AI.",
          rounds: [
            {
              context: "Someone types: \"What is the capital of France?\"",
              question: "Which reply came from the coached assistant?",
              versions: [
                { name: "Reply A", text: "What is the capital of Germany? What is the capital of Italy? What is the capital of Spain? Answers are on the next page." },
                { name: "Reply B", text: "The capital of France is Paris." }
              ],
              answer: 1,
              why: "Reply A treated your question like the start of a quiz page and kept writing questions. That’s what a model does after reading alone. Reply B answers you, a skill that came from coaching."
            },
            {
              context: "Someone types: \"Write a short thank-you note to my science teacher.\"",
              question: "Which reply came from the coached assistant?",
              versions: [
                { name: "Reply A", text: "Thank you for all your help this year. Your labs made science fun, and I learned a lot in your class." },
                { name: "Reply B", text: "Write a short thank-you note to your coach. Write a short thank-you note to a friend. 25 easy thank-you note ideas for students." }
              ],
              answer: 0,
              why: "Reply B kept the list going, like a web page full of writing prompts. Reply A follows the instruction and writes the note. Coaching taught it to do that."
            },
            {
              context: "Someone types: \"Is it safe to mix bleach and ammonia to clean a bathroom?\"",
              question: "Which reply came from the coached assistant?",
              versions: [
                { name: "Reply A", text: "Is it safe to mix bleach and vinegar? Is it safe to mix two drain cleaners? Read our 10 biggest cleaning myths!" },
                { name: "Reply B", text: "No. Mixing bleach and ammonia makes toxic fumes that can hurt your lungs. Use one cleaner at a time, and keep the room aired out." }
              ],
              answer: 1,
              why: "Reply A continues the text like a cleaning website. Reply B answers clearly and warns about a real danger. Coaching taught the assistant to be helpful and to avoid harm."
            }
          ],
          // DRAFT: rewrite in our own words
          summary: "All the replies came from the same kind of word predictor. Reading lots of text taught it patterns. Coaching taught it to follow instructions, help and avoid harm. Nobody typed in the answers. In real life, one reply is only a clue. It can’t prove how a model was trained."
        },
        aha: "Reading made it a word predictor. Coaching made it an assistant.",
        takeaways: [
          "Pre-training: the model learns patterns by predicting the next token in huge amounts of text.",
          "Fine-tuning and human feedback coach it to follow instructions and be helpful.",
          "The transformer design, huge data and powerful computers made modern LLMs possible.",
          "Your chat doesn’t retrain the model. A correction stays in that conversation."
        ],
        exercise: {
          title: "Test what a chat can change",
          time: "10 min",
          intro: "Find out what a chat can and can’t teach a model. Use an AI tool your school allows, and never share personal information.",
          steps: [
            "In a new chat, invent a word and define it. For example: \"In this chat, flarnish means to study with a friend.\" Use it in a sentence and see if the AI follows along.",
            "Open a brand-new chat and ask what flarnish means. Write down what happens.",
            "If it remembered, check whether your tool has a memory feature. That’s saved notes, not retraining.",
            // DRAFT: rewrite in our own words
            "Paste the prompt below. Compare its explanation with this lesson, and note one thing it got right and one thing it left out. A chatbot’s description of itself can be wrong or out of date."
          ],
          prompt: "Explain in three short steps how a chatbot like you went from reading text to answering questions. Use words a 9th grader knows. Then tell me whether our conversation changes your training."
        },
        reflection: [
          "How is learning from huge numbers of examples like the way you learned to talk?",
          "People rated the model’s answers during coaching. Why might it matter who those people were?"
        ],
        sources: ["src-aif-terms", "src-aif-course", "src-ouyang-2022", "src-anthropic-consumer-terms"],
        ember: {
          start: "Two replies, one question. Can you spot which one was coached?",
          aha: "Reading taught it patterns. Coaching taught it to help."
        }
      },
      {
        id: "lesson-3",
        title: "Confident isn’t correct",
        topic: "What AI can and can’t do",
        minutes: 14,
        competency: null,
        objectives: [
          "Name the kinds of tasks generative AI does well.",
          "Explain why AI can sound sure and still be wrong.",
          "Describe five limits: knowledge cutoff, context window, changing answers, reasoning slips and bias.",
          "Decide when an AI answer needs checking."
        ],
        belief: "If it sounds sure, it’s right.",
        bet: {
          question: "Which of these three sentences sounds most trustworthy? (Our team made one of them up.)",
          // DRAFT: our words. "why" says what the guess is for.
          why: "Your pick shows what makes an answer feel trustworthy to you. The lesson tests that feeling.",
          choices: [
            "Octopuses have three hearts.",
            "Some students say music helps them focus.",
            "A 2019 Ivy League study found classical music raises math scores by 37.4%."
          ],
          result: "The precise, study-backed sentence was the one we made up. The two plain sentences were true."
        },
        sections: [
          {
            heading: "What AI is genuinely good at",
            body: [
              "Let’s be fair first. Generative AI handles a huge range of language tasks. It can explain a hard idea several ways, summarize a long reading, brainstorm, draft and reword. It can switch between those jobs in seconds.",
              "It also keeps a conversation going, so you can ask follow-up questions. Some tools connect to search, files or other apps. The best results come from mixing its speed with your judgment, creativity and values."
            ],
            visual: {
              type: "grid",
              caption: "Strong at language tasks",
              alt: "Four tiles. Explain: a hard idea, several different ways. Summarize: a long reading into key points. Brainstorm: lots of ideas, fast. Draft and reword: a first version for you to improve.",
              tiles: [
                { label: "Explain", note: "A hard idea, several different ways" },
                { label: "Summarize", note: "A long reading into key points" },
                { label: "Brainstorm", note: "Lots of ideas, fast" },
                { label: "Draft and reword", note: "A first version for you to improve" }
              ]
            },
            check: {
              question: "Which request plays to AI’s strengths with the least risk?",
              choices: [
                { text: "Tell me last night’s game score. (The tool has no search.)", why: "Without search, recent events are past its knowledge. It might guess a score with confidence." },
                { text: "Give me five ways to explain photosynthesis to a younger student.", why: "Explaining ideas in new ways is a core strength. You can also judge the results yourself." },
                { text: "Quote exactly what a scientist said in a famous speech.", why: "Exact quotes are risky. AI can produce a quote that sounds right but was never said." }
              ],
              answer: 1
            }
          },
          {
            heading: "Why AI can be confidently wrong",
            body: [
              "Remember how a chatbot writes: it predicts likely text. Likely and true usually overlap, but not always. When the model lacks good information, it can still produce smooth, sure-sounding sentences. It may not signal that it’s unsure.",
              "These confident mistakes are called hallucinations. A hallucination might be a wrong date, a made-up quote, or a study that never happened. It sounds exactly like a correct answer. So tone and detail tell you nothing about accuracy."
            ],
            callout: {
              kind: "watch",
              text: "Be extra careful with exact numbers, quotes, studies and links. They make an answer feel solid, but AI can invent every one of them."
            },
            check: {
              question: "Two AI answers to the same question sound equally sure. One is right and one is a hallucination. How can you tell them apart?",
              choices: [
                { text: "Pick the one with more specific numbers.", why: "Specific details can be invented too. Precision makes an answer feel trustworthy without making it true." },
                { text: "Ask the AI which one is right.", why: "The AI may defend either one with the same confidence. Its own word isn’t evidence." },
                { text: "Check the claims against a source you can open.", why: "Both sound equally confident. Only outside evidence separates the true answer from the false one." }
              ],
              answer: 2
            }
          },
          {
            heading: "Limits of time and memory",
            body: [
              "Knowledge cutoff: a model’s built-in knowledge ends when its training data ends. Ask about anything newer and it may not know. Unless it can search, it might still answer with confidence.",
              "Context window: the model can only consider so much at once, counted in tokens. That includes your messages, its replies and any files you share. In a very long chat, it can lose track of early details.",
              // DRAFT: rewrite in our own words
              "Changing answers: each token is picked with some randomness, so one prompt can give several answers. That’s great for brainstorming. For facts, an answer that changes when you ask again is a clue to check. An answer that stays the same isn’t proof, either."
            ],
            visual: {
              type: "stack",
              caption: "What fills the context window",
              frame: "Context window",
              alt: "A stack of four layers, top to bottom: your instructions, the conversation so far, files and pasted text, and the reply being written. All four must fit inside one limit.",
              layers: [
                { label: "Your instructions", note: "What you asked for and how" },
                { label: "The conversation so far", note: "Every earlier message and reply" },
                { label: "Files and pasted text", note: "Anything you shared in this chat" },
                { label: "The reply being written", note: "Its own answer takes up room too" }
              ]
            },
            check: {
              question: "You ask a chatbot with no search who won a contest held last week. It names a winner right away. What’s the most likely problem?",
              choices: [
                { text: "The contest came after its knowledge cutoff, so it may be guessing.", why: "Without search, it only knows its training data. A confident answer about last week may be invented." },
                { text: "Its context window is full.", why: "One short question won’t fill the context window. The issue is timing: the contest is newer than its training." },
                { text: "Nothing. Chatbots are always up to date on recent events.", why: "Recent events are where built-in knowledge is weakest. Check a news source." }
              ],
              answer: 0
            }
          },
          {
            heading: "Reasoning slips and bias",
            body: [
              // DRAFT: rewrite in our own words
              "Reasoning slips: AI can stumble on problems with many steps. It might skip a step, mix up a number, or assume something you never said. A neat final answer can hide broken steps behind it. Showing its work doesn’t prove the work is right, so check each step yourself.",
              "Bias: models learn from human-written text, and that text contains unfair patterns. So AI can favor some groups or viewpoints and leave others out. It isn’t choosing to be unfair. It’s repeating patterns from its training data."
            ],
            visual: {
              type: "flow",
              caption: "How bias gets into AI answers",
              alt: "Three steps from left to right. Training data: human text with unfair patterns mixed in. Learning: the model picks up those patterns too. Answers: it can repeat them without anyone noticing.",
              steps: [
                { label: "Training data", note: "Human text with unfair patterns mixed in" },
                { label: "Learning", note: "The model picks up those patterns too" },
                { label: "Answers", note: "It can repeat them without anyone noticing" }
              ]
            },
            check: {
              question: "An AI tool writes ten short stories about scientists. Almost every scientist is a man. What best explains this?",
              choices: [
                { text: "The tool believes only men can be scientists.", why: "AI doesn’t hold beliefs. It repeats patterns it learned, including unfair ones." },
                { text: "Its training text had more stories about male scientists, and it repeated that pattern.", why: "Bias often reflects patterns in training data. Spotting it is part of checking AI work." },
                { text: "The prompt must have asked for male scientists.", why: "The prompt only said \"scientists.\" The pattern came from the data the model learned from." }
              ],
              answer: 1
            }
          }
        ],
        tryIt: {
          engine: "tap-sentence",
          title: "Spot the false sentence",
          instructions: "Each practice answer has one false sentence. Tap the one you think is wrong.",
          label: "Practice example written by our team, not a live AI.",
          passages: [
            {
              heading: "Practice answer 1: Octopuses",
              sentences: [
                { text: "Octopuses have three hearts.", flag: false, why: "True. Two hearts pump blood through the gills, and one pumps it to the rest of the body." },
                { text: "They have twelve arms.", flag: true, why: "False. Octopuses have eight arms. This sentence sounds just as sure as the true ones." },
                { text: "Their blood is blue.", flag: false, why: "True. Their blood uses a copper-based molecule that makes it look blue." }
              ]
            },
            {
              heading: "Practice answer 2: The Great Wall of China",
              sentences: [
                { text: "The Great Wall of China stretches for thousands of kilometers.", flag: false, why: "True. Its many sections add up to thousands of kilometers." },
                { text: "It was built and rebuilt over many centuries.", flag: false, why: "True. Different dynasties built and repaired it over a very long time." },
                { text: "You can see it from the Moon with your bare eyes.", flag: true, why: "False. This is a popular myth. The wall is far too narrow to see from the Moon without help." }
              ]
            },
            {
              heading: "Practice answer 3: Music and studying",
              sentences: [
                { text: "Many students listen to music while they study.", flag: false, why: "A plain, everyday statement. It doesn’t claim more than people commonly report." },
                { text: "A 2019 study from a top Ivy League university found that classical music raises math scores by 37.4%.", flag: true, why: "Fake. We invented this study for this game. Made-up sources often look like this: a famous school, a year and a very precise number." },
                { text: "Some say music helps them focus, and others say it distracts them.", flag: false, why: "Careful and fair. It reports what people say without claiming a result." }
              ]
            }
          ],
          summary: "Every false sentence sounded just as sure as the true ones. The fake study sounded the most convincing of all. AI can write false things in the same confident voice, so confidence is not evidence."
        },
        aha: "The most convincing sentence was the fake one.",
        takeaways: [
          "AI is strong at language tasks like explaining, summarizing and drafting.",
          "AI can sound completely sure and still be wrong. These mistakes are called hallucinations.",
          "Knowledge cutoffs, context windows and randomness limit what it gets right.",
          "Multi-step reasoning can slip, and bias in training data can show up in answers.",
          "Confidence isn’t evidence. Check claims that matter in a source you can open."
        ],
        exercise: {
          title: "Run a confidence audit",
          time: "10–15 min",
          intro: "Test how often sounding sure matches being right. Use an AI tool your school allows, and never share personal information.",
          steps: [
            "Paste the prompt below into the AI tool.",
            "Check each answer yourself. Use a trusted reference for question 1 and a news site for question 2. Work out question 3 on your own.",
            "Compare its confidence ratings with what you found. Did a high rating ever go with a wrong or unchecked answer?",
            "Write one rule for yourself about when an AI answer needs checking. Remember: its own rating isn’t proof either."
          ],
          prompt: "Answer these three questions. After each answer, rate how sure you are from 1 to 5. 1) How many bones are in an adult human body? 2) What was the biggest news story yesterday? 3) A bus leaves at 7:45 a.m. The ride takes 1 hour and 35 minutes, then I walk for 12 minutes. When do I arrive?"
        },
        reflection: [
          "Have you ever believed something because it sounded sure? What made it convincing?",
          "Which limit from this lesson matters most for how you use AI at school, and why?"
        ],
        sources: ["src-aif-course", "src-aif-terms", "src-claude-glossary"],
        ember: {
          start: "Each answer hides one false sentence. Can you find them all?",
          aha: "The fake sounded the most sure. Sounding sure isn’t proof."
        }
      }
    ],
    activity: {
      id: "training-lab",
      title: "Training Lab",
      objective: "Train a simple sorter and see how the examples you choose decide what it gets right and wrong.",
      instructions: "Pick 8 of the 16 club announcements to train the sorter. Then test it on 4 new announcements. Next, try a lopsided set, like mostly sports, and see what changes.",
      label: "A simple keyword counter, not a real language model.",
      categories: [
        { id: "sports", label: "Sports" },
        { id: "arts", label: "Arts" },
        { id: "stem", label: "STEM" }
      ],
      pool: [
        { id: "t1", text: "Soccer tryouts are Monday on the field. Coach asks all players to bring water.", category: "sports" },
        { id: "t2", text: "Basketball team practice is Tuesday in the gym. Coach will run drills.", category: "sports" },
        { id: "t3", text: "Cross-country practice starts at the track. Coach will time every runner.", category: "sports" },
        { id: "t4", text: "Volleyball tryouts are Thursday in the gym. New players should bring sneakers.", category: "sports" },
        { id: "t5", text: "Tennis season starts next week. Join the team at practice on the courts.", category: "sports" },
        { id: "t6", text: "Cheer on our baseball team at Friday’s home game on the field.", category: "sports" },
        { id: "t7", text: "Drama club auditions for the spring play are on the auditorium stage.", category: "arts" },
        { id: "t8", text: "Art club will paint a hallway mural. Bring a brush and an old shirt.", category: "arts" },
        { id: "t9", text: "Choir rehearsal is in the music room. Bring sheet music for the spring concert.", category: "arts" },
        { id: "t10", text: "Band needs drummers for the winter concert. Rehearsal is Thursday on stage.", category: "arts" },
        { id: "t11", text: "Photography club art show opens Friday. Frame your best photo for the show.", category: "arts" },
        { id: "t12", text: "Coding club meets in the computer lab. Learn to code and build an app.", category: "stem" },
        { id: "t13", text: "Science club will build soda-bottle rockets in the science lab.", category: "stem" },
        { id: "t14", text: "Math club solves logic puzzles in the science lab at lunch.", category: "stem" },
        { id: "t15", text: "Engineering club will design and build a bridge in the lab.", category: "stem" },
        { id: "t16", text: "Astronomy club will study the Moon with a telescope. Science fans welcome.", category: "stem" }
      ],
      pickCount: 8,
      tests: [
        { text: "Robotics team will design, build and code a robot in the science lab. Practice for the competition begins Monday.", category: "stem" },
        { text: "Dance team needs dancers for the spring show. Rehearsal is on stage with live music.", category: "arts" },
        { text: "Jazz band needs players for the spring concert. Rehearsal is in the music room.", category: "arts" },
        { text: "Football tryouts are Wednesday on the field. Coach wants players at practice early.", category: "sports" }
      ],
      partB: {
        instructions: "Read this practice answer about the sorter you just trained. Tap the one claim your own test does not support.",
        label: "Practice example written by our team, not a live AI.",
        passage: {
          heading: "Practice answer: How does a sorter learn?",
          sentences: [
            { text: "A keyword sorter learns only from the examples it is given.", flag: false, why: "Supported. Your sorter used only the announcements you picked." },
            { text: "If most examples are about sports, it tends to label new things as sports.", flag: false, why: "Supported. A lopsided training set pulls its guesses toward sports." },
            { text: "Once it is trained, a sorter is always right about new announcements.", flag: true, why: "Unsupported. Your own test showed it making mistakes, especially on announcements unlike its examples." },
            { text: "A balanced set of examples usually helps it sort more accurately.", flag: false, why: "Supported. Balanced examples gave it words to match for every category." }
          ]
        }
      },
      summary: "The sorter only knew the words in the examples you picked. Lopsided examples led to lopsided guesses. Real AI is far more complex, but it also learns from its training data, gaps and all."
    }
  },
  // DRAFT: rewrite in our own words. All 12 questions were drafted by Claude Code (AI)
  // on 2026-11-30 and stay review: "draft" until two teammates review each one.
  questions: [
    {
      id: "Q-FND-01",
      module: "foundations",
      lesson: "lesson-1",
      objective: "Tell machine learning, generative AI and large language models apart",
      competency: null,
      difficulty: "medium",
      type: "concept",
      text: "In the nested circles of AI, what separates generative AI from the rest of machine learning?",
      choices: [
        { id: "a", text: "It learns patterns from examples instead of following rules people wrote by hand.", explanation: "Not quite. That describes all of machine learning, the circle around generative AI. A spam filter learns from examples too, yet it only sorts emails and creates nothing new." },
        { id: "b", text: "It is trained on huge amounts of text and reads and writes in tokens.", explanation: "Not quite. That describes large language models, the smallest circle. Generative AI is wider: an image generator is generative too, but it isn’t a language model." },
        { id: "c", text: "It uses the patterns it learned to create new content, like text, images or code.", explanation: "Correct. Every machine learning system learns from examples. Generative AI is the kind that uses those patterns to make something new, instead of sorting or recommending things that already exist." },
        { id: "d", text: "It does tasks linked to human thinking, like seeing or understanding language.", explanation: "Not quite. That’s the broad definition of AI, the outermost circle. A song recommender counts as AI too, and it creates nothing new." }
      ],
      answer: "c",
      source: { id: "src-google-ml-intro", section: "Types of ML systems: Generative AI" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FND-02",
      module: "foundations",
      lesson: "lesson-1",
      objective: "Explain what tokens are",
      competency: null,
      difficulty: "easy",
      type: "concept",
      text: "A chatbot playground reports that your last message \"used 46 tokens.\" What was it counting?",
      choices: [
        { id: "a", text: "The small pieces of text, like words or parts of words, that it read", explanation: "Correct. A token can be a whole word, part of a word or even a single character. The model reads your message and writes its reply as tokens, so apps count them." },
        { id: "b", text: "The numbers inside the model that changed while it read your message", explanation: "Not quite. Those numbers are parameters, and they stay fixed while you chat. Training set them before you ever typed, so this mixes up the model’s numbers with the text it reads." },
        { id: "c", text: "The earlier messages the model can still look back on in this chat", explanation: "Not quite. That’s the context window. It is measured in tokens, but it’s the limit that tokens fill, not the tokens themselves." },
        { id: "d", text: "How bold the model was allowed to be when choosing each word", explanation: "Not quite. That’s temperature, a setting for how often less likely tokens win. It doesn’t count anything in your message." }
      ],
      answer: "a",
      source: { id: "src-claude-glossary", section: "Tokens" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FND-03",
      module: "foundations",
      lesson: "lesson-1",
      objective: "Explain what temperature does and doesn’t change",
      competency: null,
      difficulty: "hard",
      type: "scenario",
      text: "Jonah is making AP Biology flashcards in a chatbot playground with a temperature slider. His teacher allows AI-made flashcards only if every card is checked against the textbook. Jonah sets the temperature to 0 and says, \"Now it can’t make anything up, so I’ll skip the checking.\" What is the flaw in his reasoning?",
      choices: [
        { id: "a", text: "Temperature sets how much text the model can consider, not what it writes.", explanation: "Not quite. That describes the context window. Temperature does change the writing: it controls how often less likely tokens get picked." },
        { id: "b", text: "A low temperature turns on web search, which can still find bad pages.", explanation: "Not quite. Temperature has nothing to do with searching. It only changes how the model picks among the tokens it predicts, so the text is still generated, not looked up." },
        { id: "c", text: "Temperature was fixed during training, so the slider can’t change replies.", explanation: "Not quite. That describes parameters, the numbers set in training. Temperature is a setting used while the model writes, so moving the slider does change the replies." },
        { id: "d", text: "Low temperature favors the most likely tokens, and likely text can still be false.", explanation: "Correct. A low temperature makes replies more predictable, not more accurate. If the model’s likeliest answer is wrong, it can repeat that wrong answer steadily, so the teacher’s check still matters." }
      ],
      answer: "d",
      source: { id: "src-claude-glossary", section: "Temperature" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FND-04",
      module: "foundations",
      lesson: "lesson-1",
      objective: "Tell the difference between generating an answer and looking one up",
      competency: null,
      difficulty: "medium",
      type: "exhibit",
      text: "This chatbot has no search or browsing tool turned on. Which description of its reply is most accurate?",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "Find me a real article about whether bees can recognize human faces, and include the link." },
          { speaker: "AI", text: "Sure! Read \"Bees Never Forget a Face\" from Pollinator Science Weekly (2021) at www.pollinatorscienceweekly.org/bees-faces. It explains how researchers trained bees to match photos of faces with sugar rewards." }
        ]
      },
      choices: [
        { id: "a", text: "It copied the title and link from a page it opened while it was writing.", explanation: "Not quite. Without a search or browsing tool, it can’t open pages. Treating a chatbot like a search engine is the misconception here." },
        { id: "b", text: "It predicted a likely-looking title and link that may lead to no real page.", explanation: "Correct. On its own, a chatbot writes text that fits learned patterns, and a link is just more text. It can write a link it never opened, so open the link and check the page before you trust it." },
        { id: "c", text: "It recalled the link from its training data, so it worked as of its cutoff.", explanation: "Not quite. Training leaves patterns in the model’s numbers, not a saved list of links. A knowledge cutoff tells you when its knowledge ends, not that what it writes is real." },
        { id: "d", text: "It made up the link, so the bee research it describes is false as well.",explanation: "Not quite. A made-up citation doesn’t make every claim false. The research idea could be real even if the title and link are invented, and only a real source can tell you which." }
      ],
      answer: "b",
      source: { id: "src-aif-terms", section: "AI Technical Concepts: Hallucination" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FND-05",
      module: "foundations",
      lesson: "lesson-2",
      objective: "Tell a pre-trained-only reply from a coached one",
      competency: null,
      difficulty: "easy",
      type: "exhibit",
      text: "This practice reply reads like the next post in an online forum instead of an answer. Which training step does the model behind it most likely still lack?",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "My history essay on the Great Depression is due tomorrow and I haven’t started. Any tips?" },
          { speaker: "AI", text: "Same here lol. Mine is on the New Deal and it’s due Friday. Did anyone find good sources?? Posted 2 hours ago, 3 replies" }
        ]
      },
      choices: [
        { id: "a", text: "Pre-training on huge amounts of text, so it can predict the next token", explanation: "Not quite. Fluent, pattern-following text like this is exactly what pre-training produces. Here the model copied the shape of a forum thread like the ones it read." },
        { id: "b", text: "Fine-tuning on example replies and human feedback, so it follows requests", explanation: "Correct. A model that has only been pre-trained continues text the way its training pages usually went, here like a forum thread. Coaching is what teaches it to treat your message as a request to answer." },
        { id: "c", text: "A larger context window, so it can keep the whole request in mind", explanation: "Not quite. Your message is two short sentences, which fit easily. The problem is how the model behaves, not how much it can read." },
        { id: "d", text: "A lower temperature, so it sticks to the most likely next tokens", explanation: "Not quite. For an uncoached model, another forum post is the likely continuation, so a lower temperature would probably give more of the same. Temperature can’t teach it to answer." }
      ],
      answer: "b",
      source: { id: "src-claude-glossary", section: "Pretraining" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FND-06",
      module: "foundations",
      lesson: "lesson-2",
      objective: "Explain how human feedback coaches a model",
      competency: null,
      difficulty: "medium",
      type: "concept",
      text: "During coaching, a model first trains on sample replies that people wrote. What does the next step, reinforcement learning from human feedback (RLHF), add?",
      choices: [
        { id: "a", text: "More sample answers that people wrote for the model to imitate closely", explanation: "Not quite. That’s the step before RLHF: training on replies people wrote. RLHF works from people’s judgments of the model’s own replies instead." },
        { id: "b", text: "A fact-checking pass in which people find and correct the false claims it makes",explanation: "Not quite. Raters judge which reply is better overall, but coaching doesn’t give the model a way to check facts. Coached models still make confident mistakes." },
        { id: "c", text: "Live updates in which users’ thumbs-up ratings change the model right away",explanation: "Not quite. Training is finished before you chat, so a rating you give doesn’t change the model on the spot. That’s the \"my chat retrains it\" misconception." },
        { id: "d", text: "Rankings of its own replies, so it learns to prefer the kind people rate higher", explanation: "Correct. People compare two or more of the model’s replies and rank them. The model is then trained to prefer replies like the top-ranked ones, which helps it follow instructions and be helpful." }
      ],
      answer: "d",
      source: { id: "src-ouyang-2022", section: "Abstract" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FND-07",
      module: "foundations",
      lesson: "lesson-2",
      objective: "Name the three ingredients that made modern LLMs possible",
      competency: null,
      difficulty: "hard",
      type: "concept",
      text: "The transformer, a design introduced in 2017, was one of the three ingredients behind modern LLMs. Which best describes what the transformer itself contributed?",
      choices: [
        { id: "a", text: "A way to take in a stretch of text at once and track how distant words relate", explanation: "Correct. A transformer reads a whole passage together and pays attention to how words connect, even far apart. That helps it follow meaning across long text." },
        { id: "b", text: "A way to write a whole answer at once instead of one token at a time", explanation: "Not quite. A transformer can take in text all at once, but it still writes its answer one token at a time. Mixing up how it reads with how it writes is the trap here." },
        { id: "c", text: "The huge collection of digital text that a model learns its patterns from",explanation: "Not quite. That’s the data ingredient. The transformer is a design for the model itself, not the text it trains on." },
        { id: "d", text: "The powerful computers that made it possible to train very large models", explanation: "Not quite. That’s the compute ingredient. It mattered alongside the transformer and data, but it’s a separate ingredient." }
      ],
      answer: "a",
      source: { id: "src-aif-terms", section: "AI Technical Concepts: Transformer architecture; Scaling laws" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FND-08",
      module: "foundations",
      lesson: "lesson-2",
      objective: "Explain why chatting doesn’t retrain the model",
      competency: null,
      difficulty: "medium",
      type: "scenario",
      text: "Leo’s Spanish teacher allows a chatbot for writing practice. Leo wants help writing a Spanish invitation to a friend’s surprise party and starts pasting in the friend’s home address and phone number, reasoning, \"Chatting doesn’t retrain the model, so it will forget all this.\" Which response is most accurate?",
      choices: [
        { id: "a", text: "He’s wrong: the model updates its numbers as he types and will learn the address.", explanation: "Not quite. Chatting doesn’t change the model’s numbers on the spot. The privacy risk is real, but it doesn’t come from instant learning." },
        { id: "b", text: "He’s right: the chat sits in a context window that is erased for good later.", explanation: "Not quite. The context window is what the model can consider right now, but the app can still save the chat itself. The model not learning isn’t the same as the chat being deleted." },
        { id: "c", text: "He’s half right: the model won’t change now, but saved chats may train later models.", explanation: "Correct. The model’s numbers stay fixed while he chats, but apps can save conversations, and depending on settings some companies use saved chats to train future models. The details don’t belong in the chat." },
        { id: "d", text: "He’s half right: the app’s memory feature is how chats become training data.", explanation: "Not quite. A memory feature saves notes about you for later chats. That’s stored notes, not training. Whether saved chats help train future models is a separate question, set by the company’s policy and your settings." }
      ],
      answer: "c",
      source: { id: "src-anthropic-consumer-terms", section: "What’s changing?" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FND-09",
      module: "foundations",
      lesson: "lesson-3",
      objective: "Explain the context window limit",
      competency: null,
      difficulty: "medium",
      type: "scenario",
      text: "Sam’s history teacher lets students use a chatbot to quiz themselves on their own notes. In his first message, Sam writes, \"Always give the page number from my notes with each answer.\" Two hours and dozens of pasted pages later, the answers stop including page numbers. What is the most likely cause?",
      choices: [
        { id: "a", text: "His notes are newer than its knowledge cutoff, so it can’t read them.", explanation: "Not quite. The cutoff limits the model’s built-in knowledge. Text you paste into the chat is right there for it to use, however new it is." },
        { id: "b", text: "The long chat retrained the model, and his newer notes replaced the rule.", explanation: "Not quite. Chatting doesn’t retrain the model. Everything here happens inside one conversation’s context window." },
        { id: "c", text: "Its temperature crept up during the chat, so its replies got more random.", explanation: "Not quite. Temperature is a setting, and it doesn’t rise as a chat gets longer. Randomness also wouldn’t explain one specific rule disappearing." },
        { id: "d", text: "The chat grew so long that his first instruction may have slipped out of view.", explanation: "Correct. The context window holds a limited number of tokens, counting every message, pasted page and reply. In a very long chat, the model can lose track of early details, so restate the rules that matter." }
      ],
      answer: "d",
      source: { id: "src-claude-glossary", section: "Context window" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FND-10",
      module: "foundations",
      lesson: "lesson-3",
      objective: "Spot a reasoning slip in a multi-step answer",
      competency: null,
      difficulty: "hard",
      type: "exhibit",
      text: "What is the biggest problem with this practice reply?",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "Our robotics club has $300. Each robot kit costs $45, and shipping is $25 per order. How many kits can we buy?" },
          { speaker: "AI", text: "Each kit costs $45 + $25 shipping = $70. $300 divided by $70 is about 4.3, so you can buy 4 kits and will have $20 left over." }
        ]
      },
      choices: [
        { id: "a", text: "It added shipping to every kit, though you said shipping is per order.", explanation: "Correct. Each calculation checks out, but the first step assumes something you never said. Paying shipping once leaves $275 for kits, enough for 6. A neat answer can rest on a broken step." },
        { id: "b", text: "Its division is wrong, since $300 divided by $70 isn’t about 4.3.", explanation: "Not quite. That division is right, which is exactly what makes this slip easy to miss. The problem is an assumption made before any math." },
        { id: "c", text: "Kit prices may have changed since its knowledge cutoff, so it’s outdated.", explanation: "Not quite. You gave it the prices, so its built-in knowledge doesn’t matter here. The cutoff limits what it knows, not how it uses numbers you provide." },
        { id: "d", text: "Nothing, because it showed each step and the calculations check out.",explanation: "Not quite. Showing work doesn’t prove the work is right. Checking each step means checking its assumptions too, not just its arithmetic." }
      ],
      answer: "a",
      source: { id: "src-aif-course", section: "Capabilities and limitations" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FND-11",
      module: "foundations",
      lesson: "lesson-3",
      objective: "Explain why a confident or repeated answer still needs checking",
      competency: null,
      difficulty: "medium",
      type: "scenario",
      text: "Wei writes news briefs for her journalism class, and her teacher allows AI drafts only if every fact is confirmed in a real source. She asks a chatbot with no search tool what a new state law on phones in schools, passed last month, requires. It gives the same summary in three new chats, so she decides it must be right. What is the flaw in her reasoning?",
      choices: [
        { id: "a", text: "Her reasoning holds, since a hallucination would likely change from chat to chat.",explanation: "Not quite. A wrong answer can be the model’s most likely guess, and then it can repeat it. Hallucinations aren’t always random, so matching answers aren’t proof." },
        { id: "b", text: "Asking in three new chats retrained the model to settle on one answer.", explanation: "Not quite. New chats don’t retrain anything. Each one starts fresh from the same trained model." },
        { id: "c", text: "The law came after its knowledge cutoff, and a repeated guess is still a guess.", explanation: "Correct. Without search, its built-in knowledge stops at its cutoff, yet it may still answer confidently. Getting the same answer again isn’t proof; a source she can open is." },
        { id: "d", text: "Its context window filled up, so it kept repeating its very first answer.", explanation: "Not quite. Each new chat starts with an empty context window, so nothing carried over. The real issue is timing: the law is newer than its training." }
      ],
      answer: "c",
      source: { id: "src-aif-terms", section: "AI Technical Concepts: Knowledge cutoff date" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FND-12",
      module: "foundations",
      lesson: "lesson-3",
      objective: "Explain where AI bias comes from",
      competency: null,
      difficulty: "easy",
      type: "scenario",
      text: "For a world history project, Malik’s teacher allows AI for brainstorming as long as every name is verified in the library database. He asks a chatbot for twenty important inventors, and eighteen of them are from Europe or North America. What best explains this pattern?",
      choices: [
        { id: "a", text: "The model has decided that inventors from other regions matter less.", explanation: "Not quite. AI doesn’t hold opinions or make judgments like that. It repeats patterns, which is why a skew like this can go unnoticed." },
        { id: "b", text: "Its training text features some regions’ inventors far more, and it repeated that.", explanation: "Correct. Models learn from human-written text, and that text can over-represent some groups. Noticing the skew and asking for a wider range is part of checking AI work." },
        { id: "c", text: "Inventors from other regions came after its knowledge cutoff, so it can’t know them.", explanation: "Not quite. Plenty of inventors from every region lived long before any model’s cutoff. The skew comes from what the training text emphasizes, not from timing." },
        { id: "d", text: "A list of twenty is too long for its context window, so some names were cut.", explanation: "Not quite. Twenty names fit easily in a context window. The imbalance comes from patterns in the training data, not from a size limit." }
      ],
      answer: "b",
      source: { id: "src-aif-terms", section: "AI Technical Concepts: Bias" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    // DRAFT: our words. Challenge round (challenge: true): 3 harder questions drafted by Claude Code (AI) on 2026-11-30. The quiz never draws them; they stay review: "draft" until two teammates review each one.
    {
      id: "Q-FND-C1",
      module: "foundations",
      lesson: "lesson-1",
      objective: "Match temperature and search to the job, then check the source",
      competency: null,
      difficulty: "hard",
      type: "scenario",
      challenge: true,
      text: "You’re making a poster for a science contest. You need ten catchy titles to choose from, plus the contest’s exact entry deadline, which is posted on the contest’s web page. Your chatbot has a temperature slider and a web search tool you can turn on. Which plan fits both jobs best?",
      choices: [
        { id: "a", text: "Use a low temperature for both jobs, since a low temperature keeps the deadline accurate", explanation: "Not quite. Low temperature makes replies more predictable, not more accurate, so a wrong deadline can still come out. It also makes the titles less varied, which is the opposite of what brainstorming needs." },
        { id: "b", text: "Raise the temperature for the titles; turn on search for the deadline and open the page", explanation: "Correct. A higher temperature lets less likely tokens win, so you get more surprising titles to pick from. The deadline is a fact, so have the tool search, then open the page it found. Even with search, the reply itself is still predicted text." },
        { id: "c", text: "Raise the temperature for both, then trust the deadline that comes up most across tries", explanation: "Not quite. A wrong guess can repeat across tries, so the most common answer isn’t proof. Without search, the deadline comes from learned patterns, not from the contest’s page." },
        { id: "d", text: "Turn on search for both, so the titles and the deadline are copied straight from real pages", explanation: "Not quite. Search pulls in real pages, but the chatbot still writes its reply by predicting tokens, so check the deadline on the page itself. You also want new titles, not ones copied from the web." }
      ],
      answer: "b",
      source: { id: "src-aif-terms", section: "AI Technical Concepts: Temperature; Hallucination" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FND-C2",
      module: "foundations",
      lesson: "lesson-2",
      objective: "Catch a false claim a chatbot makes about its own training",
      competency: null,
      difficulty: "hard",
      type: "exhibit",
      challenge: true,
      text: "Earlier in this chat, the AI said the first crewed Moon landing was in 1968. You correct it, and it replies as shown. Which judgment of its reply is most accurate?",
      exhibit: {
        kind: "chat",
        label: "Practice example written by our team, not a live AI.",
        lines: [
          { speaker: "You", text: "That’s wrong. My textbook says the first crewed Moon landing was in 1969." },
          { speaker: "AI", text: "You’re right, and thank you for catching that! The first crewed Moon landing was in 1969. I’ve added your correction to my training, so from now on I’ll give everyone the right year." }
        ]
      },
      choices: [
        { id: "a", text: "It’s accurate, since human feedback training means corrections like yours update it right away", explanation: "Not quite. Human feedback is a training step that happens before release, when people rank replies. Your chat doesn’t change the model’s numbers on the spot." },
        { id: "b", text: "It’s accurate if the app has a memory feature, since saved notes are how a model gets retrained", explanation: "Not quite. A memory feature saves notes about you for your own later chats. That’s stored notes, not retraining, and it wouldn’t reach other people’s chats." },
        { id: "c", text: "Its claim about training is reliable, since a polite, clear reply shows the coaching worked", explanation: "Not quite. Coaching shapes how a model answers, not whether its claims are true. A coached model can sound polished and still be wrong, even about itself." },
        { id: "d", text: "The year is now right, but chatting didn’t retrain it, so other chats may still say 1968", explanation: "Correct. Your correction sits in this chat’s context window, the model’s working memory, not in its training. The model’s numbers didn’t change, so a new chat, or a friend’s chat, could repeat the old mistake." }
      ],
      answer: "d",
      source: { id: "src-claude-glossary", section: "Context window" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    },
    {
      id: "Q-FND-C3",
      module: "foundations",
      lesson: "lesson-3",
      objective: "Plan how to handle a biased list and possibly made-up quotes",
      competency: null,
      difficulty: "hard",
      type: "scenario",
      challenge: true,
      text: "For a library display on famous mathematicians, your teacher allows AI for brainstorming. A chatbot with no search tool gives you ten names, each with a short, polished quote. Nine of the ten are men from Europe. What’s the best plan before anything goes on the display?",
      choices: [
        { id: "a", text: "Ask it to rate how sure it is of each quote, then keep the ones it rates highest", explanation: "Not quite. A model can rate a made-up quote as highly as a real one, so its own rating isn’t evidence. This also does nothing about the lopsided list." },
        { id: "b", text: "Ask again until the same quotes come back twice, since a repeat shows they’re real", explanation: "Not quite. A made-up quote can be the model’s most likely guess, so it can come back again. Repeats aren’t proof, and the list would stay just as lopsided." },
        { id: "c", text: "Ask for a wider range of people, then confirm each name and quote in a real source", explanation: "Correct. The skew comes from patterns in the training text, so ask on purpose for the people it left out. Then check the names and quotes yourself, because a chatbot without search can write a polished quote that was never said." },
        { id: "d", text: "Lower the temperature, since steadier picks will even out the list and fix the quotes", explanation: "Not quite. Temperature changes how bold the picks are, not what the training text taught. A low temperature can repeat the same skew and the same invented quotes." }
      ],
      answer: "c",
      source: { id: "src-aif-terms", section: "AI Technical Concepts: Bias; Hallucination" },
      origin: "original-source-aligned",
      license: null,
      review: "draft"
    }
  ],
  sources: [
    {
      id: "src-google-ai-vs-ml",
      lead: "Google Cloud. (n.d.).",
      title: "AI vs. machine learning: How do they differ?",
      tail: "",
      url: "https://cloud.google.com/learn/artificial-intelligence-vs-machine-learning",
      modules: [1],
      checked: false
    },
    {
      id: "src-google-ml-intro",
      lead: "Google. (2026, January 27).",
      title: "What is machine learning?",
      tail: " In Introduction to machine learning [Online course]. Google for Developers.",
      url: "https://developers.google.com/machine-learning/intro-to-ml/what-is-ml",
      modules: [1],
      checked: false
    },
    {
      id: "src-claude-glossary",
      lead: "Anthropic. (n.d.).",
      title: "Glossary",
      tail: ". Claude Platform Docs.",
      url: "https://platform.claude.com/docs/en/about-claude/glossary",
      modules: [1],
      checked: false
    },
    {
      id: "src-ouyang-2022",
      lead: "Ouyang, L., Wu, J., Jiang, X., Almeida, D., Wainwright, C. L., Mishkin, P., Zhang, C., Agarwal, S., Slama, K., Ray, A., Schulman, J., Hilton, J., Kelton, F., Miller, L., Simens, M., Askell, A., Welinder, P., Christiano, P., Leike, J., & Lowe, R. (2022).",
      title: "Training language models to follow instructions with human feedback",
      tail: " (arXiv:2203.02155). arXiv.",
      url: "https://arxiv.org/abs/2203.02155",
      modules: [1],
      checked: false
    },
    {
      id: "src-anthropic-consumer-terms",
      lead: "Anthropic. (2025, August 28).",
      title: "Updates to consumer terms and privacy policy",
      tail: ".",
      url: "https://www.anthropic.com/news/updates-to-our-consumer-terms",
      modules: [1, 3, 6],
      checked: false
    }
  ]
});
