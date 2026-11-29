// curriculum.js: every module and lesson in Phoenix AI, stored as data.
// Owner: Member C. Pages read this list to draw the learning path, the step
// list, the lesson cards, the Aha deck, the Home warm-up and the Toolkit, so
// wording can change here without touching HTML or logic.
//
// What is in this file:
// - TRACKS and FINAL_BADGE: the three tracks and the final achievement.
// - MODULES: 5 modules. The 7 Monday lessons (all of Module 1, plus lesson 1
//   of Modules 2 to 5) hold the full Aha Arc content from
//   documentation/lesson-experience.md (version 2 lesson data model).
//   The other 8 lessons hold only id, title, topic and aha until State.
// - The Training Lab activity data, on Module 1's activity object.
// - WARMUP_CARDS: the Home page's Myth or Fact warm-up.
// - WORKFLOWS: the 3 Monday Toolkit workflow cards.
//
// Every block marked DRAFT was first written with Claude Code. Rewrite it in
// our own words before submitting; a search for "DRAFT" must find nothing.

const TRACKS = {
  A: "Understand AI",
  B: "Work effectively with AI",
  C: "Evaluate and use AI responsibly"
};

const FINAL_BADGE = { id: "phoenix-rising", name: "Phoenix Rising" };

// DRAFT: rewrite in our own words
const MODULES = [
  {
    id: "foundations",
    number: 1,
    track: "A",
    title: "AI Foundations",
    objective: "Explain how generative AI learns and why it can be confidently wrong.",
    badge: { id: "ai-explorer", name: "AI Explorer" },
    lessons: [
      // DRAFT: rewrite in our own words
      {
        id: "lesson-1",
        title: "The world's best guesser",
        topic: "AI, machine learning and generative AI",
        aha: "You just wrote like a chatbot: one likely word at a time.",
        minutes: 5,
        objective: "By the end, you can tell AI, machine learning and generative AI apart, and explain how a chatbot writes.",
        belief: "A chatbot looks up the answer for me.",
        bet: {
          question: "Finish this: \"Peanut butter and ___.\"",
          choices: ["jelly", "pickles", "homework"],
          result: "You didn't look anything up. You guessed from patterns you've seen, and that's how a chatbot writes too."
        },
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
                { text: "pizza", odds: 3, why: "Possible, but rare. Very few sentences about a bell end with pizza." }
              ],
              best: 0,
              creativity: false
            },
            {
              prompt: "The bell rang, so we packed up our bags and ___",
              options: [
                { text: "left", odds: 45, why: "Leaving is what usually happens next, so it is the strongest pattern." },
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
                { text: "Mars", odds: 1, why: "Grammatically fine, but almost no school sentence goes to Mars." }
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
                { text: "rain", odds: 4, why: "Unusual for a cafeteria. It only wins once creativity is turned up." },
                { text: "victory", odds: 2, why: "A surprising, playful choice. High creativity lets words like this sneak in." },
                { text: "dragons", odds: 1, why: "Very unlikely. With creativity all the way up, even this can win once in a while." }
              ],
              best: 0,
              creativity: true
            }
          ],
          summary: "You built a sentence by picking likely next words. A chatbot does this for every word it writes. Turning creativity up lets less likely words win more often, so the writing gets more surprising."
        },
        explain: [
          {
            heading: "Three circles, one inside the next",
            text: "AI is the big circle: computer systems that do tasks that usually need human thinking. Machine learning sits inside it: systems that learn patterns from examples instead of following hand-written rules. Generative AI sits inside that: systems that use learned patterns to create new text, images or code.",
            visual: "assets/diagrams/ai-family.svg",
            visualAlt: "Three nested circles. The largest circle is labeled AI. Inside it is a circle labeled machine learning. Inside that is the smallest circle, labeled generative AI.",
            check: {
              question: "A spam filter learns from thousands of example emails, then labels new ones. Which circle is it in?",
              choices: [
                { text: "Machine learning, but not generative AI", why: "Right. It learns from examples, but it sorts emails instead of creating new content." },
                { text: "Generative AI", why: "Not quite. It doesn't create anything new. It only labels emails as spam or not spam." },
                { text: "Not AI at all", why: "Not quite. Learning patterns from examples is machine learning, and machine learning is part of AI." }
              ],
              answer: 0
            }
          },
          {
            heading: "One likely word at a time",
            text: "A chatbot writes by predicting what comes next. It looks at your words and everything it has written so far. Then it picks a likely next word, adds it, and repeats. A setting called temperature controls how often it picks less likely words. That's what the creativity slider showed.",
            check: {
              question: "Why can a chatbot give a different answer to the same question twice?",
              choices: [
                { text: "It looked up a different website each time.", why: "Not quite. Unless it is connected to search, it isn't looking anything up." },
                { text: "It changed its mind about the facts.", why: "Not quite. It has no opinions to change. Its word choices are partly random." },
                { text: "It picks words using odds, so less likely words sometimes win.", why: "Right. With some randomness in each pick, the same question can lead to different words." }
              ],
              answer: 2
            }
          }
        ],
        takeaways: [
          "AI is the big field. Machine learning learns from examples. Generative AI creates new content.",
          "A chatbot writes by predicting one likely word after another.",
          "Unless it is connected to search or your files, a chatbot isn't looking anything up."
        ],
        myth: {
          myth: "A chatbot looks up its answers in a giant database.",
          fact: "It writes from patterns it learned in training. It only looks things up when it is connected to a search tool or your files."
        },
        useToday: "Next time a chatbot answers you, ask yourself: is this a checked fact, or a likely-sounding guess?",
        reflection: "Where else have you seen a computer predict your next word, like autocomplete on a phone?",
        sources: ["src-aif-course", "src-aif-terms"],
        ember: {
          start: "Let's play a guessing game. Pick the word you think comes next.",
          aha: "You just wrote like a chatbot. One likely word at a time!"
        }
      },
      // DRAFT: rewrite in our own words
      {
        id: "lesson-2",
        title: "Reading, then coaching",
        topic: "How a model learns",
        aha: "Reading made it a word predictor. Coaching made it an assistant.",
        minutes: 5,
        objective: "By the end, you can explain the two steps that turn a word predictor into a helpful assistant.",
        belief: "Someone programmed the answers into it.",
        bet: {
          question: "How does a chatbot \"know\" that Paris is the capital of France?",
          choices: ["Someone typed that fact into it", "It saw the pattern in lots of text it read", "It searches the web every single time"],
          result: "Nobody typed it in. It read \"Paris\" next to \"capital of France\" so often that Paris became the likely next word."
        },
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
              why: "Reply A treated your question like the start of a quiz page and kept writing more questions. That's what a model does after reading alone. Reply B answers you, a skill that came from coaching."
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
            }
          ],
          summary: "Both replies came from the same kind of word predictor. Reading lots of text taught it patterns. Coaching taught it to follow instructions and help. Nobody typed in the answers."
        },
        explain: [
          {
            heading: "Step 1: reading (pre-training)",
            text: "First, a model reads a huge amount of text. Over and over, it practices guessing the next word and adjusts itself when it guesses wrong. It gets very good at patterns, including facts that show up often. But it only continues text. Ask it a question and it may just write more questions.",
            check: {
              question: "After pre-training only, what is a model good at?",
              choices: [
                { text: "Following your instructions politely", why: "Not quite. Following instructions comes later, from coaching." },
                { text: "Continuing text so it sounds like what it read", why: "Right. Reading teaches patterns, so it continues text well, but it doesn't follow instructions yet." },
                { text: "Knowing which facts are true", why: "Not quite. It learns which words often go together. That isn't the same as checking facts." }
              ],
              answer: 1
            }
          },
          {
            heading: "Step 2: coaching (fine-tuning)",
            text: "Next, people train the model further with examples of good answers and feedback on its replies. This step is called fine-tuning. It teaches the model to follow instructions, give helpful answers and avoid harmful ones. All of this became possible thanks to a design called the transformer, huge amounts of text and powerful computers.",
            check: {
              question: "Which step turned a word predictor into an assistant that answers questions?",
              choices: [
                { text: "Fine-tuning, the coaching step", why: "Right. Coaching taught it to follow instructions and be helpful." },
                { text: "Pre-training, the reading step", why: "Not quite. Reading made it good at patterns, but it still just continued text." },
                { text: "Programmers typing in every answer", why: "Not quite. Nobody types in the answers. The model learns patterns during training." }
              ],
              answer: 0
            }
          }
        ],
        takeaways: [
          "Pre-training: the model reads huge amounts of text and learns patterns.",
          "Fine-tuning: people coach it to follow instructions and to be helpful and safe.",
          "Nobody types in the answers. They come from learned patterns."
        ],
        myth: {
          myth: "Programmers typed every answer into the chatbot.",
          fact: "Nobody wrote its answers. It learned patterns from text, then coaching taught it to follow instructions."
        },
        useToday: "When a chatbot gets a fact right, remember it's repeating a learned pattern. Check the facts that matter.",
        reflection: "How is learning from lots of examples like the way you learned to talk or write?",
        sources: ["src-aif-course", "src-aif-terms"],
        ember: {
          start: "Two replies, one question. Can you spot which one was coached?",
          aha: "Reading taught it patterns. Coaching taught it to help."
        }
      },
      // DRAFT: rewrite in our own words
      {
        id: "lesson-3",
        title: "Confident isn't correct",
        topic: "What AI can and can't do",
        aha: "The most convincing sentence was the fake one.",
        minutes: 5,
        objective: "By the end, you can name four limits of AI and explain why confident answers can be wrong.",
        belief: "If it sounds sure, it's right.",
        bet: {
          question: "Which of these three sentences sounds most trustworthy? (Our team made one of them up.)",
          choices: [
            "Octopuses have three hearts.",
            "Some students say music helps them focus.",
            "A 2019 Ivy League study found classical music raises math scores by 37.4%."
          ],
          result: "The precise, study-backed sentence was the one we made up. The two plain sentences were true."
        },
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
                { text: "Many students listen to music while they study.", flag: false, why: "A plain, everyday statement. It doesn't claim more than people commonly report." },
                { text: "A 2019 study from a top Ivy League university found that classical music raises math scores by 37.4%.", flag: true, why: "Fake. We invented this study for this game. Made-up sources often look like this: a famous school, a year and a very precise number." },
                { text: "Some say music helps them focus, and others say it distracts them.", flag: false, why: "Careful and fair. It reports what people say without claiming a result." }
              ]
            }
          ],
          summary: "Every false sentence sounded just as sure as the true ones. The fake study sounded the most convincing of all. AI can write false things in the same confident voice, so confidence is not evidence."
        },
        explain: [
          {
            heading: "Why AI can be confidently wrong",
            text: "A chatbot is built to produce likely-sounding text, not to check facts. When it lacks good information, it can still write a smooth, sure answer. These confident mistakes are called hallucinations. They can include fake quotes, fake studies and fake sources that look real.",
            check: {
              question: "What is an AI hallucination?",
              choices: [
                { text: "Any picture made by an AI tool", why: "Not quite. The word means a confident error, not an image." },
                { text: "A confident answer that sounds right but is false", why: "Right. Hallucinations sound believable, which is why they're easy to miss." },
                { text: "An answer that takes a long time to appear", why: "Not quite. Speed has nothing to do with it. A hallucination is a false answer that sounds sure." }
              ],
              answer: 1
            }
          },
          {
            heading: "Four more limits to know",
            text: "AI has a knowledge cutoff, so it may not know recent events unless it searches. It can only hold so much of a chat or file at once, called its context window. It can slip on multi-step reasoning. And it can repeat unfair patterns, called bias, from its training data.",
            check: {
              question: "You ask a chatbot with no web search about last night's game. What's the most likely problem?",
              choices: [
                { text: "It doesn't know, because of its knowledge cutoff.", why: "Right. Without search, it only knows its training data, which stops at a cutoff date." },
                { text: "It will refuse, because sports topics are banned.", why: "Not quite. Sports aren't banned. The game simply happened after its training." },
                { text: "It will always say it doesn't know.", why: "Not quite. It might admit it, or it might make up a confident score. Check a real source." }
              ],
              answer: 0
            }
          }
        ],
        takeaways: [
          "AI can sound completely sure and still be wrong.",
          "Hallucinations can include made-up studies and sources that look real.",
          "Knowledge cutoffs, context windows, reasoning slips and bias are limits too."
        ],
        myth: {
          myth: "If AI gives a source or a precise number, the answer must be true.",
          fact: "AI can invent sources and numbers that look real. Open the source and check that it says the same thing."
        },
        useToday: "Before an AI fact goes into your homework, find it in one real source you can open.",
        reflection: "Have you ever believed something because it sounded sure? What made it convincing?",
        sources: ["src-aif-course", "src-aif-terms"],
        ember: {
          start: "Each answer hides one false sentence. Can you find them all?",
          aha: "The fake sounded the most sure. Sounding sure isn't proof."
        }
      }
    ],
    // DRAFT: rewrite in our own words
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
        { id: "t6", text: "Cheer on our baseball team at Friday's home game on the field.", category: "sports" },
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
  {
    id: "delegation",
    number: 2,
    track: "B",
    title: "Delegation",
    objective: "Decide which parts of a task to do yourself and where AI can help.",
    badge: { id: "thoughtful-delegator", name: "Thoughtful Delegator" },
    lessons: [
      // DRAFT: rewrite in our own words
      {
        id: "lesson-1",
        title: "Don't skip the workout",
        topic: "Know your goal",
        aha: "If the task is the workout, don't hand off the reps.",
        minutes: 5,
        objective: "By the end, you can tell if a task is for finishing or learning, and use AI to match.",
        belief: "Using AI is always the smart move.",
        bet: {
          question: "AI writes your practice essay. Did you get better at writing?",
          choices: ["Yes, I saw a good example", "No, I skipped the practice", "Only if I read it closely"],
          result: "Reading a good essay can help a little, but your writing grows when you do the writing yourself."
        },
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
            { text: "Writing a practice essay for English class", bin: "learn", why: "The essay exists to train your writing. If AI writes it, you skip the workout." },
            { text: "Making a sign-up sheet for your club's bake sale", bin: "finish", why: "The goal is a working sign-up sheet. Getting it done is the whole point." },
            { text: "Solving practice problems before a math test", bin: "learn", why: "Solving them is the practice. Ask AI for a hint or to check your steps, not for the answers." },
            { text: "Writing a reminder email about your club's meeting time", bin: "finish", why: "The goal is a clear reminder. Help with the wording is fine if you check it." },
            { text: "Practicing Spanish vocabulary before a quiz", bin: "learn", why: "Your brain has to do the remembering. AI can quiz you, but it can't memorize for you." },
            { text: "Turning your test dates into a weekly study schedule", bin: "finish", why: "The schedule is a tool, not the lesson. Help here frees up time for the studying itself." }
          ],
          summary: "When the point is to finish, AI help can save time. When the point is to learn, the effort is the learning. There, use AI as a coach: quizzes, hints and feedback."
        },
        explain: [
          {
            heading: "Know your goal",
            text: "Delegation means deciding what you do, what AI does and how you split the work. It starts with knowing your goal before you open a chatbot. Ask one question first. Is the point of this task to get it done, or to learn by doing it?",
            check: {
              question: "Your teacher assigns 20 practice problems before a test. What's the goal?",
              choices: [
                { text: "To finish 20 problems as fast as possible", why: "Not quite. Your teacher doesn't need the answers. You need the practice." },
                { text: "To build the skill you'll need on the test", why: "Right. The problems are the workout, so doing them yourself is the point." },
                { text: "To show that you can use AI", why: "Not quite. The task is about the math, not the tool." }
              ],
              answer: 1
            }
          },
          {
            heading: "Split the work",
            text: "You don't have to choose all or nothing. Keep the parts that are the learning, like your argument or your problem-solving. Hand AI the support jobs, like quizzing you, explaining a step another way or giving feedback. Always follow your teacher's rules for AI.",
            check: {
              question: "You're studying for a biology test. Which use of AI keeps the learning yours?",
              choices: [
                { text: "Ask it to answer the practice test for you", why: "Not quite. Then the practice test can't show what you still need to learn." },
                { text: "Ask it to write a study guide you'll skim", why: "Not quite. Skimming someone else's guide skips the work that helps you remember." },
                { text: "Ask it to quiz you and explain what you missed", why: "Right. You still do the thinking, and AI acts like a coach." }
              ],
              answer: 2
            }
          }
        ],
        takeaways: [
          "Before using AI, ask: is the point to finish this or to learn from it?",
          "If the task is practice, do the reps yourself.",
          "Let AI coach you with quizzes, hints and feedback."
        ],
        myth: {
          myth: "The smart move is to let AI do as much as possible.",
          fact: "The smart move is the best split between you and AI. Sometimes that means not using AI at all."
        },
        useToday: "Before your next assignment, finish this line: \"AI can help me with ___, and I'll do ___ myself.\"",
        reflection: "Which school task this week was a workout you should do yourself?",
        sources: ["src-aif-course", "src-aif-framework", "src-aif-students"],
        ember: {
          start: "Some tasks are for finishing. Some are for learning. Let's sort them.",
          aha: "If it's the workout, you do the reps!"
        }
      },
      // DRAFT: rewrite in our own words
      { id: "lesson-2", title: "The right tool for the job", topic: "AI Tool Tour", aha: "Pick the tool for the job, not the job for the tool." },
      // DRAFT: rewrite in our own words
      { id: "lesson-3", title: "More power, more checking", topic: "Automation, Augmentation and Agency", aha: "The more AI does on its own, the more you check first." }
    ],
    activity: { id: "who-should-do-this", title: "Who Should Do This?" }
  },
  {
    id: "description",
    number: 3,
    track: "B",
    title: "Description and Prompting",
    objective: "Write requests that give AI the information it needs to help you.",
    badge: { id: "prompt-navigator", name: "Prompt Navigator" },
    lessons: [
      // DRAFT: rewrite in our own words
      {
        id: "lesson-1",
        title: "AI can't read your mind",
        topic: "Parts of a strong request",
        aha: "Weak prompts aren't missing magic words. They're missing information.",
        minutes: 5,
        objective: "By the end, you can turn a vague request into one with a task, audience, context, constraints and format.",
        belief: "Good prompts use secret magic words.",
        bet: {
          question: "\"Help me with history.\" How many things does the AI have to guess?",
          choices: ["None, it's clear", "One or two", "Five or more"],
          result: "It had to guess at least five things: the topic, your level, your situation, the limits and the format."
        },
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
        explain: [
          {
            heading: "AI only has what you give it",
            text: "A vague prompt forces AI to guess, and guesses often miss. Think of it as a smart helper who just walked in and knows nothing about your class. Tell it the task, who it's for, the background, the limits and the format you want. The more precise you are, the better it can help.",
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
            heading: "Product, process and performance",
            text: "The AI Fluency Framework splits Description into three parts. Product is what you want, like the format, audience and style. Process is how the AI should work, like going step by step. Performance is how it should act with you, like being brief or pushing back on your ideas.",
            check: {
              question: "\"Be tough on me and point out the weak spots in my argument.\" Which part of Description is this?",
              choices: [
                { text: "Product", why: "Not quite. Product is the result you want, like the format or length." },
                { text: "Process", why: "Not quite. Process is the steps the AI should follow." },
                { text: "Performance", why: "Right. Performance is how the AI behaves with you, like challenging or supportive." }
              ],
              answer: 2
            }
          }
        ],
        takeaways: [
          "AI can't read your mind. It only has what you tell it.",
          "Strong prompts include a task, audience, context, constraints and format.",
          "Clear information beats magic words every time."
        ],
        myth: {
          myth: "Good prompting means knowing secret magic words.",
          fact: "Good prompting is clear communication. Give the same details a helpful person would need."
        },
        useToday: "Rewrite one prompt you used this week so it names the task, audience, context, limits and format.",
        reflection: "What's one detail you usually leave out when you ask someone for help?",
        sources: ["src-aif-course", "src-aif-terms", "src-claude-prompting"],
        ember: {
          start: "This prompt is covered in guesses. Let's peel them off!",
          aha: "No magic words. Just the details it needed."
        }
      },
      // DRAFT: rewrite in our own words
      { id: "lesson-2", title: "Show, don't just tell", topic: "Examples, steps and questions", aha: "One example beats a paragraph of instructions." },
      // DRAFT: rewrite in our own words
      { id: "lesson-3", title: "The second prompt", topic: "Improve after you review", aha: "Prompting is a conversation: describe, check, refine." }
    ],
    activity: { id: "prompt-studio", title: "Prompt Studio" }
  },
  {
    id: "discernment",
    number: 4,
    track: "C",
    title: "Discernment",
    objective: "Check whether an AI answer is accurate, on topic and honest.",
    badge: { id: "truth-seeker", name: "Truth Seeker" },
    lessons: [
      // DRAFT: rewrite in our own words
      {
        id: "lesson-1",
        title: "A citation is a claim too",
        topic: "Check claims and evidence",
        aha: "The source was real. It just didn't say that.",
        minutes: 5,
        objective: "By the end, you can check whether a cited source really says what an AI answer claims.",
        belief: "If it cites a source, it's true.",
        bet: {
          question: "An AI answer cites a real, trusted source. Can you trust the answer?",
          choices: ["Yes, the source is real", "Only after I check what the source says", "No, AI sources are always fake"],
          result: "Every source was real, but one claim in each answer wasn't in its source. Only checking shows that."
        },
        tryIt: {
          engine: "tap-sentence",
          title: "Check the citations",
          instructions: "Each practice answer cites real sources. In each one, a single claim is not in its source. Tap the sentence whose citation doesn't back it up.",
          label: "Practice example written by our team, not a live AI.",
          passages: [
            {
              heading: "Practice answer 1: What is generative AI?",
              sentences: [
                { text: "Generative AI creates new content, such as text, images and code (AI Fluency: Key Terminology Cheat Sheet).", flag: false, why: "Supported. The cheat sheet defines generative AI as AI that creates new content like text, images and code." },
                { text: "Once a model is fine-tuned, it never makes mistakes (AI Fluency: Key Terminology Cheat Sheet).", flag: true, why: "Not supported. The cheat sheet is real, but it never says this. It even defines hallucinations, the confident mistakes AI makes." },
                { text: "A model's built-in knowledge stops at its knowledge cutoff date (AI Fluency: Key Terminology Cheat Sheet).", flag: false, why: "Supported. The cheat sheet describes the knowledge cutoff as the point after which a model has no built-in knowledge." }
              ]
            },
            {
              heading: "Practice answer 2: What is the 4D framework?",
              sentences: [
                { text: "The AI Fluency Framework names four skills: Delegation, Description, Discernment and Diligence (The AI Fluency Framework).", flag: false, why: "Supported. These are the framework's four competencies." },
                { text: "It describes three ways to work with AI: Automation, Augmentation and Agency (The AI Fluency Framework).", flag: false, why: "Supported. The framework lists these as its three modes of working with AI." },
                { text: "It says students should use AI for every school assignment (The AI Fluency Framework).", flag: true, why: "Not supported. The framework is real, but it never says this. Delegation is about deciding whether, when and how to use AI at all." }
              ]
            }
          ],
          summary: "Every source here was real. Each answer still slipped in one claim its source never made. A citation shows you where to look. It doesn't prove the claim."
        },
        explain: [
          {
            heading: "A citation is two claims",
            text: "When AI cites a source, it makes two claims: this source exists, and it says this. Either one can be wrong. AI can invent sources that look real. It can also attach a real source to a claim the source never makes. So a citation is something to check, not proof.",
            check: {
              question: "An AI answer cites a real textbook for a fact. What should you do?",
              choices: [
                { text: "Trust it, because textbooks are reliable", why: "Not quite. The textbook may be reliable, but does it say this? You have to look." },
                { text: "Find the part of the textbook that says it", why: "Right. Check that the source exists and says what the AI claims." },
                { text: "Ignore the fact, because AI is always wrong", why: "Not quite. AI is often right. The point is to check before you rely on it." }
              ],
              answer: 1
            }
          },
          {
            heading: "Claim, evidence, source",
            text: "Discernment means judging AI's work with care. For any fact that matters, take three steps. Find the exact claim. Find the evidence the AI gives for it. Then open the source and look for that claim yourself. Be extra careful with big words like always, never and every.",
            check: {
              question: "Which claim from an AI answer needs the closest check?",
              choices: [
                { text: "\"Scientists agree this diet works for everyone.\"", why: "Right. \"Everyone\" is a huge claim. Check that a source really says it." },
                { text: "\"Water is made of hydrogen and oxygen.\"", why: "Not quite. This is a basic, stable fact you can confirm easily." },
                { text: "\"Some students like to study with friends.\"", why: "Not quite. This is a small, everyday claim that needs little checking." }
              ],
              answer: 0
            }
          }
        ],
        takeaways: [
          "A citation is a claim. Check that the source exists and says it.",
          "Real sources can be attached to claims they never make.",
          "Find the claim, find the evidence, then open the source."
        ],
        myth: {
          myth: "If an AI answer cites a source, the answer must be true.",
          fact: "AI can cite sources that don't exist, or real ones that never said that. Open the source and check."
        },
        useToday: "Next time AI gives you a source, open it and find the exact sentence that backs up the claim.",
        reflection: "When have you believed something because it seemed to have a source behind it?",
        sources: ["src-aif-course", "src-aif-framework", "src-aif-terms"],
        ember: {
          start: "These answers cite real sources. Do the sources really say that?",
          aha: "The source was real. The claim wasn't in it!"
        }
      },
      // DRAFT: rewrite in our own words
      { id: "lesson-2", title: "True isn't the same as good", topic: "Judge the whole answer", aha: "True, on-topic and honest are three different checks." },
      // DRAFT: rewrite in our own words
      { id: "lesson-3", title: "Open-book beats memory", topic: "Close the loop", aha: "Give AI the right pages, then check what it used." }
    ],
    activity: { id: "evidence-detective", title: "Evidence Detective" }
  },
  {
    id: "diligence",
    number: 5,
    track: "C",
    title: "Diligence",
    objective: "Use and share AI-assisted work honestly, safely and fairly.",
    badge: { id: "responsible-creator", name: "Responsible Creator" },
    lessons: [
      // DRAFT: rewrite in our own words
      {
        id: "lesson-1",
        title: "Every \"Allow\" is a choice",
        topic: "Tool choice, privacy and consent",
        aha: "Give only the access the job needs.",
        minutes: 5,
        objective: "By the end, you can decide which permissions an AI app needs and what to keep private.",
        belief: "Popular apps are safe to connect to everything.",
        bet: {
          question: "A study planner asks to read your email. Allow?",
          choices: ["Allow, it's a popular app", "Don't allow, unless the job really needs it", "Allow, or I can't use the app"],
          result: "A study planner needs your schedule, not your inbox. Allowing it would share far more than the job needs."
        },
        tryIt: {
          engine: "sort",
          title: "Grant or deny",
          instructions: "A study-planner agent asks for five permissions. Allow only what it needs to plan your studying.",
          label: "Practice example written by our team, not a real app.",
          look: "permission",
          bins: [
            { id: "allow", label: "Allow" },
            { id: "deny", label: "Don't allow" }
          ],
          cards: [
            { text: "Study Planner wants to see your class calendar.", bin: "allow", why: "It needs your class times and test dates to plan study sessions." },
            { text: "Study Planner wants to send emails as you.", bin: "deny", why: "A planner doesn't need to speak for you. It could message teachers or friends without asking you." },
            { text: "Study Planner wants to read your assignment list.", bin: "allow", why: "Due dates are what a study plan is built around." },
            { text: "Study Planner wants to see your saved passwords.", bin: "deny", why: "No study planner needs your passwords. Anyone who got them could get into your accounts." },
            { text: "Study Planner wants to post on your social media.", bin: "deny", why: "Posting has nothing to do with planning. It could share things in your name." }
          ],
          summary: "A study planner needs your schedule and due dates, not your voice, passwords or posts. Before you tap Allow, ask: does the job need this? You can often remove access later in settings."
        },
        explain: [
          {
            heading: "Give the least access",
            text: "When an app or AI agent asks for access, each Allow is a choice. Give only the access the job needs, and remove it when you're done. An agent that can post as you could misuse that power by mistake. It could even be tricked into it.",
            check: {
              question: "A homework helper app asks to see all your photos. What's the best first question?",
              choices: [
                { text: "Does the job need my photos?", why: "Right. Match the access to the job. If it doesn't need it, say no." },
                { text: "Is the app popular?", why: "Not quite. Popular apps still get whatever you allow." },
                { text: "Does the app look cool?", why: "Not quite. How it looks says nothing about what it does with your data." }
              ],
              answer: 0
            }
          },
          {
            heading: "Keep private things private",
            text: "Diligence means taking responsibility for how you use AI. Part of that is choosing tools with care. Never paste passwords, ID numbers, your address or health details into a chatbot. Don't share a friend's private messages or photos. Check your chatbot's settings for chat history and training.",
            check: {
              question: "Which is safe to paste into a chatbot for feedback?",
              choices: [
                { text: "Your school account password", why: "Not quite. Never share a password with any chatbot." },
                { text: "A friend's private text messages", why: "Not quite. Those belong to your friend, so they're not yours to share." },
                { text: "A paragraph from your own essay draft", why: "Right, as long as it holds no private details. It's your own work to share." }
              ],
              answer: 2
            }
          }
        ],
        takeaways: [
          "Every Allow is a choice. Give only the access the job needs.",
          "Never paste passwords, ID numbers, addresses or health details into AI.",
          "Remove access you no longer need."
        ],
        myth: {
          myth: "If an app is popular, it's safe to connect it to everything.",
          fact: "Popular apps still get whatever you allow. You decide how much."
        },
        useToday: "Open one app's settings and remove any access it doesn't need.",
        reflection: "Which app on your phone has more access than its job needs?",
        sources: ["src-aif-course", "src-aif-framework", "src-aif-terms"],
        ember: {
          start: "A study planner wants five things. Which ones does it really need?",
          aha: "Only what the job needs. Smart choices!"
        }
      },
      // DRAFT: rewrite in our own words
      { id: "lesson-2", title: "Rewording isn't writing", topic: "Honesty and transparency", aha: "Ideas and effort make it yours. Rewording doesn't." },
      // DRAFT: rewrite in our own words
      { id: "lesson-3", title: "No label isn't proof", topic: "Own what you share", aha: "A missing label proves nothing. Check who posted it first." }
    ],
    activity: { id: "responsible-use", title: "Responsible Use Decisions" }
  }
];

// The Home page's Myth or Fact warm-up: 5 quick cards, not saved, 0 XP.
// "lesson" names the Monday lesson that covers each card.
// DRAFT: rewrite in our own words
const WARMUP_CARDS = [
  {
    statement: "Chatbots look up every answer in a giant database.",
    isFact: false,
    why: "Myth. A chatbot writes by predicting likely next words from patterns it learned. It only looks things up when it's connected to search.",
    lesson: "1.1"
  },
  {
    statement: "Nobody typed the answers into a chatbot. It learned patterns from huge amounts of text.",
    isFact: true,
    why: "Fact. It learned patterns from text during pre-training. Then people coached it to follow instructions.",
    lesson: "1.2"
  },
  {
    statement: "If an AI sounds confident, it's probably right.",
    isFact: false,
    why: "Myth. AI can sound completely sure and still be wrong. These confident mistakes are called hallucinations.",
    lesson: "1.3"
  },
  {
    statement: "The secret to a good prompt is a magic phrase like \"you are a genius.\"",
    isFact: false,
    why: "Myth. Good prompts give clear information: the task, who it's for, the context, the limits and the format.",
    lesson: "3.1"
  },
  {
    statement: "A study-planner app doesn't need permission to send emails as you.",
    isFact: true,
    why: "Fact. Planning needs your schedule and due dates. Sending emails in your name goes far beyond the job.",
    lesson: "5.1"
  }
];

// Toolkit workflow cards (FR-TK-1). Monday ships these 3; State adds 5 more.
// "lesson" points to the related lesson as a module id and step id.
// DRAFT: rewrite in our own words
const WORKFLOWS = [
  {
    id: "explain-concept",
    title: "Explain a hard concept",
    category: "Learn",
    whenUseful: "You missed a class, or the textbook explanation didn't click.",
    example: "I'm in 9th grade and I don't understand [topic]. Explain it in 3 short paragraphs with one everyday example. Then ask me one question to check that I understood.",
    yourJob: "Say what you already know and what confuses you. Answer the check question yourself, then compare the explanation with your notes or textbook.",
    limits: "The explanation can be wrong or too simple. Check key facts in your class materials, and ask your teacher if they disagree.",
    lesson: { module: "description", step: "lesson-1" }
  },
  {
    id: "practice-questions",
    title: "Make practice questions",
    category: "Practice",
    whenUseful: "You have a test coming up and want to practice remembering, not just rereading.",
    example: "I have a test on [topic] on [day]. Quiz me with 5 questions, one at a time. Wait for my answer before you reply. Then tell me what I got right and what to review.",
    yourJob: "Answer each question on your own before looking anything up. Keep a list of what you missed, and review it.",
    limits: "AI questions may not match what your teacher will ask, and its answer key can be wrong. Your class notes are the final word.",
    lesson: { module: "delegation", step: "lesson-1" }
  },
  {
    id: "verify-claim",
    title: "Verify a claim",
    category: "Check",
    whenUseful: "An AI answer, post or video states a fact you want to use in your work.",
    example: "Here is a claim: \"[paste the claim]\". Tell me exactly what it claims and what evidence would support it. List the kinds of trusted sources I could check. Don't tell me if it's true. I'll check the sources myself.",
    yourJob: "Open at least one real source yourself and find where it says the claim. If you can't find it, don't use the claim.",
    limits: "AI can't confirm facts for you, and it can invent sources that look real. Only a source you open and read counts as checked.",
    lesson: { module: "foundations", step: "lesson-3" }
  }
];
