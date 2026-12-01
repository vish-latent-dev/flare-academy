# Phoenix AI: Lesson Experience (the Key Idea Arc)

Team direction as of 2026-11-29. This file decides how every lesson looks and works, and how Ember shows progress. It replaces the lesson template in the PRD and Context Document. The official TSA rules still win over everything.

## The one rule: every lesson is built around one aha moment

An aha moment is the second a student's wrong belief breaks in their own hands. We never explain the idea first. The student bets on what they believe, tries it, watches the belief fail, and only then gets the explanation.

Every lesson is designed backward from five parts:

| Part | The question it answers | Example (lesson 1.3) |
|---|---|---|
| **Belief** | What do students wrongly think? | "If it sounds sure, it's right." |
| **Bet** | How do we make them commit to that belief? | "Which of these three sentences sounds most trustworthy?" |
| **Break** | What hands-on moment proves it wrong? | They hunt for the false sentence, and the most precise-sounding one is the fake |
| **Key idea line** | The one sentence they keep (12 words or fewer) | "The most convincing sentence was the fake one." |
| **Lock-in** | How does it stick? | Two quick checks, then the key idea card goes into their deck |

If a lesson has no belief to break, it isn't ready to build.

## The Key Idea Arc: one lesson, 8 cards, about 5 minutes

A lesson is a short stack of cards with one idea per screen. It borrows three proven patterns: the lesson navigator with check marks from Claude Academy, the progress bar across the top from Duolingo, and learning by doing before reading from interactive courses like Brilliant.

| # | Card | What happens | Student does |
|---|---|---|---|
| 1 | **Bet** | A hook question with 2 to 4 answers. Nothing is right or wrong yet | 1 tap |
| 2 | **Try it** | The hands-on moment, using one of the five engines below | 30 to 90 seconds |
| 3 | **Key idea** | Their bet appears next to what actually happened, the belief is crossed out, the Key idea line slides in, Ember reacts, and the lesson's key idea card is added to their deck | Continue |
| 4 | **Explain 1** | One idea in 60 words or fewer, one original diagram, one quick check | 1 tap |
| 5 | **Explain 2** | Same shape as Explain 1 | 1 tap |
| 6 | **Takeaways** | Three bullets, plus a Myth vs. Fact card that flips | Flip |
| 7 | **Use it today** | One thing to try in your next class; an optional reflection that is not saved unless the student turns saving on | Optional |
| 8 | **Finish** | Complete Lesson. Under the next step, one quiet line, "Sources for this lesson (4)", opens the References page showing only this lesson's sources in APA, with Show all sources to see the rest. (The full sources card at the end of the lesson was replaced by this link at the team's request on 30 Nov 2026; the unit's Overview lists the sources too.) | 1 tap |

The lesson-complete screen follows card 8.

**Card rules**

- The first interaction comes within 10 seconds of opening any lesson.
- One job per card. No card over 80 words.
- Continue sits in the same place on every card (a bottom bar, in thumb reach on phones), and Enter presses it. Until the card's interaction is done it stays disabled and says why, for example "Make your guess to continue."
- Quick checks: every choice has its own "why." A wrong answer says "Not quite," shows why, and allows another try. Nothing is lost for a wrong answer.
- Complete Lesson only appears on card 8, so lesson XP requires doing the Try it. This replaces the old "Mark Lesson Complete" button.
- A "See the whole lesson" switch shows every card on one scrolling page. It serves review, quick skimming by judges, printing, and anyone who prefers it.
- The address stays `module.html?id=foundations&step=lesson-2`. The current card number lives in the tab's session storage, so a refresh returns to the same card, and the browser's Back button still moves between steps.

## The five Try-it engines

Every Try it uses one of five engines, filled with data from `curriculum.js`. Member B builds each engine once in `js/tryit.js`, and every lesson reuses it, so 15 lessons get 15 real interactions from 5 functions. All engines work by click, tap and keyboard (never drag-only), give instant and specific feedback, show a summary when finished, and offer Try Again. Any AI-style text carries the label "Practice example written by our team, not a live AI." Anything a student types is shown with `textContent`.

| Engine | How it plays | Lessons |
|---|---|---|
| **pick-reveal** | Choose an option, then reveal the odds or the best answer, with why for each choice. Can include a slider | 1.1, 2.2, 3.3, 5.3 |
| **compare** | Two versions side by side. Pick which is better, or which is which, then see why | 1.2, 3.2, 4.3 |
| **tap-sentence** | A short passage. Tap the sentence that is false or unsupported | 1.3, 4.1, Training Lab part B |
| **sort** | Cards go into 2 or 3 bins by tapping the bin's button | 2.1, 2.3, 4.2, 5.1, 5.2 |
| **build** | Pick one block per slot. The prompt assembles itself, and something on screen visibly reacts as it gets more complete | 3.1 |

## The 15 aha moments

New lesson titles lead with the key idea; the plain topic becomes the subtitle. Every bet, try-it and key idea line below is a proposal for the team to sharpen in their own words.

### Module 1: AI Foundations (Track A)

| Lesson | Belief we break | The bet | The hands-on moment | Key idea line |
|---|---|---|---|---|
| **1.1 The world's best guesser** · AI, machine learning and generative AI | "Chatbots look answers up." | "Finish this: 'Peanut butter and ___.'" | Build a sentence one word at a time from example odds, then slide "creativity" up and watch unlikely words start to win (pick-reveal) | "You just wrote like a chatbot: one likely word at a time." |
| **1.2 Reading, then coaching** · how a model learns | "Someone programmed in the answers." | "How does a chatbot 'know' Paris is the capital of France?" | Two practice replies to the same question: one answers it, the other just keeps writing more quiz questions. Which one was coached? (compare) | "Reading made it a word predictor. Coaching made it an assistant." |
| **1.3 Confident isn't correct** · what AI can and can't do | "If it sounds sure, it's right." | "Which of these three sentences sounds most trustworthy?" | Find the one false sentence in each of 3 practice answers. The made-up study with a famous school and a precise number is the fake (tap-sentence) | "The most convincing sentence was the fake one." |

### Module 2: Delegation (Track B)

| Lesson | Belief we break | The bet | The hands-on moment | Key idea line |
|---|---|---|---|---|
| **2.1 Don't skip the workout** · know your goal | "Using AI is always the smart move." | "AI writes your practice essay. Did you get better at writing?" | Sort 6 tasks into "the point is to finish it" or "the point is to learn from it." A skill meter shows what you actually practiced (sort) | "If the task is the workout, don't hand off the reps." |
| **2.2 The right tool for the job** · AI Tool Tour | "One chatbot can do everything." | "You need last night's game score. Ask a chatbot with no web search?" | Match 6 school jobs to a tool type (chatbot, study mode, research tool, image tool, coding agent, connector), with what each is good and bad at (pick-reveal) | "Pick the tool for the job, not the job for the tool." |
| **2.3 More power, more checking** · Automation, Augmentation and Agency | "AI either does the task or it doesn't." | "An AI agent says 'Email sent!' Is the job done?" | Sort 6 requests into the three ways of working. Then an agent asks to send an email; approving without opening it sends it to the wrong teacher (sort) | "The more AI does on its own, the more you check first." |

### Module 3: Description and prompting (Track B)

| Lesson | Belief we break | The bet | The hands-on moment | Key idea line |
|---|---|---|---|---|
| **3.1 AI can't read your mind** · parts of a strong request | "Good prompts use magic words." | "'Help me with history.' How many things does the AI have to guess?" | Sticky notes showing the AI's guesses cover the screen. Each part you add (task, audience, context, limits, format) peels one off (build) | "Weak prompts aren't missing magic words. They're missing information." |
| **3.2 Show, don't just tell** · examples, steps and questions | "Calling it an expert makes it an expert." | "Which prompt gets flashcards in the format you want?" | Practice outputs side by side: a prompt that says "you are a world-class teacher" versus one that includes a single example card (compare) | "One example beats a paragraph of instructions." |
| **3.3 The second prompt** · improve after you review | "If the first answer is bad, AI can't help." | "The answer was too long and too hard. Best next move?" | Pick follow-up messages and watch the practice reply improve each round (pick-reveal) | "Prompting is a conversation: describe, check, refine." |

### Module 4: Discernment (Track C)

| Lesson | Belief we break | The bet | The hands-on moment | Key idea line |
|---|---|---|---|---|
| **4.1 A citation is a claim too** · check claims and evidence | "If it cites a source, it's true." | "This answer cites a journal article. Trust it?" | Open the cited sources: one doesn't exist, and one exists but doesn't say that (tap-sentence) | "The source was real. It just didn't say that." |
| **4.2 True isn't the same as good** · judge the whole answer | "If it's accurate, it's a good answer." | "AI says your essay 'has no weaknesses.' Good news?" | Sort 5 answers into Trust, Check it or Wrong, including one that is true but off-topic and one that only flatters (sort) | "True, on-topic and honest are three different checks." |
| **4.3 Open-book beats memory** · close the loop | "Checking is one step at the end." | "Open-book test or from memory: which do you ace?" | The same question answered "from memory" (wrong) and "from our lesson notes," with the passages it used highlighted (compare) | "Give AI the right pages, then check what it used." |

### Module 5: Diligence (Track C)

| Lesson | Belief we break | The bet | The hands-on moment | Key idea line |
|---|---|---|---|---|
| **5.1 Every "Allow" is a choice** · tool choice, privacy and consent | "Popular apps are safe to connect to everything." | "A study planner asks to read your email. Allow?" | Five permission pop-ups from a study-planner agent. Grant or deny each, then see what each permission could do (sort) | "Give only the access the job needs." |
| **5.2 Rewording isn't writing** · honesty and transparency | "Change enough words and it's mine." | "You change a third of the words in an AI essay. Whose work is it?" | Sort 5 situations into Help or Cheat, then fill in a one-line AI-use note (sort) | "Ideas and effort make it yours. Rewording doesn't." |
| **5.3 No label isn't proof** · own what you share | "No AI label means it's real." | "A shocking photo has no AI label. Real?" | Four posts: share, check first, or don't share. Each reveal shows how you could check (pick-reveal) | "A missing label proves nothing. Check who posted it first." |

### The five activities

| Activity | The hands-on moment | Key idea line |
|---|---|---|
| **Training Lab** (Module 1) | Choose 8 of 16 school club announcements to train a simple keyword sorter, watch its keyword bars grow, then test it on 4 new announcements. Train it lopsided and it labels the robotics club "Sports." Part B: tap the unsupported claim in a practice answer. Labeled "A simple keyword counter, not a real language model." | "It only knows what you showed it." |
| **Who Should Do This?** (Module 2) | 8 scenario cards with their conditions stated; choose Human-led, AI-assisted or Not appropriate | "The right answer depends on the task's rules." |
| **Prompt Studio** (Module 3) | Each part of the prompt lights up in its own color as it's filled in, and the review checklist fills with it | "A strong prompt has no blank parts." |
| **Evidence Detective** (Module 4) | Tag each sentence of a practice answer against 4 evidence cards | "Every sentence needs its own evidence." |
| **Responsible Use Decisions** (Module 5) | 5 school scenarios, then the student builds a personal AI-use checklist | "You write your rules, then you keep them." |

## Ember is the progress system

The theme asks for gamification that visibly tracks module completion. We don't bolt a progress bar onto the site: the pet is the tracker. Every mechanic feeds Ember.

| Mechanic | What students see | Rule | Phase |
|---|---|---|---|
| **Ember rides the lesson bar** | Ember hops along the top progress bar as cards are finished, leaving a flame trail | With motion off, Ember sits still at the fill point | Monday |
| **Progress in the navigation** | On every page: a mini Ember, XP toward the next stage, feathers earned and key idea cards collected | Built from `getXP` and `getStage`, never from stored totals | Monday |
| **Feathers are badges** | Each module badge is a tail feather in that module's color; 5 feathers complete Phoenix Rising | The Ember SVG has feather parts 1 to 5 | Monday (first feather) |
| **The sky dawns** | The header and hero background warm from night navy at Spark to sunrise gold at Phoenix | One CSS variable per stage; text contrast checked on every stage | Monday |
| **Ember watches** | Ember's eyes glance toward the pointer and toward the next button | Moves 2 pixels at most; off with reduced motion | Monday |
| **Evolution scene** | The page dims, Ember glows, and the new stage appears with its name and what changed | 3 seconds or less, plays once per stage, focus lands on Continue. Finishing Module 1 is exactly 100 XP, which reaches Hatchling | Monday |
| **Lesson-complete screen** | XP counts up, quick checks right on the first try, best flame combo, and the new key idea card | Ember plays lessonComplete | Monday |
| **Flame combo** | Three or more first-try correct checks in a row shows "On fire ×3" | Breaks silently; worth 0 XP | Monday |
| **key idea card deck** | The Progress page holds 15 cards, one per lesson, flipped face up when earned; tap any card to review it | Worth 0 XP | Monday |
| **Myth or Fact warm-up** | The Home page's interactive preview: 5 quick cards before starting, ending with "Module 1 busts the ones you missed" | Not saved; worth 0 XP | Monday |
| **Spark onboarding** | First visit: tap the spark three times to wake Ember | Skippable; never asks for personal data | State |
| **Flight-path map** | The Learning Hub path rises into the sky, and Ember perches on your current step | | State |
| **Practice your mistakes** | A short review built from missed quiz questions | Stores question IDs only | State |
| **How sure were you?** | After quiz answers: Sure, Kinda or Guessing. Sure-but-wrong gets "That's exactly what AI does." | | State |
| **Ember forgets** | A context-window demo: Ember forgets your name once it scrolls out of her memory window | Labeled simulation | State |
| **Choose-your-prompt chat** | A scripted chat that offers 3 prompt choices per turn | Labeled practice example | State |

XP rules are unchanged from the PRD: 10 per lesson, 20 per activity, 50 for the first passing quiz in each module, 500 in total.

## What we take from Duolingo, and what we leave out

**We take:** bite-sized steps, a progress bar across the top, instant feedback, end-of-lesson stats, and a character that reacts.

**We leave out:** hearts or energy limits, streak guilt, leaderboards, nagging reminders and fake urgency.

**Interview line:** "We took Duolingo's motivation and dropped its pressure, because a site that teaches responsible tech shouldn't use manipulative design."

## The craft bar

These rules are what make it feel professional instead of like a template.

- **Motion:** 150 to 300 ms ease-out for interface changes; Ember moves with a springy ease; nothing loops except Ember's idle; every motion has a reduced-motion version.
- **Changing cards:** the new card slides in over 220 ms, focus moves to its heading, and the page scrolls to the top.
- **No layout jumps:** feedback areas reserve their space before they fill.
- **Every control has four states:** hover; pressed (the 3 px bottom shadow flattens); keyboard focus (3 px ring with a 2 px gap); and disabled with a reason.
- **Type:** 18 px body, 1.6 line height, no line longer than about 65 characters.
- **Color never works alone:** every state pairs an icon and a word, and text contrast is checked on every sky stage.
- **Touch:** targets at least 44 px; Continue within thumb reach; Ember's phone dock never covers a button.
- **Designed empty states:** at 0 XP the Progress page shows the Spark and "Your first 10 XP is one lesson away."
- **Voice:** "you" language, sentences under 20 words, no hype, no fear, no invented statistics.
- **Weight:** the Ember SVG under 30 KB and every page under 500 KB.

## Monday scope and cut order

**Monday ships:**
- the Key Idea Arc lesson player and all five engines
- Module 1's three lessons, the Training Lab and the quiz
- lesson 1 of Modules 2 to 5, which uses the sort, build, tap-sentence and sort engines
- every mechanic marked Monday above

**If time runs short, cut in this order:**
1. Ember watches
2. the flame combo
3. lesson 1 of Modules 4 and 5 (keep their objectives)
4. the dawn sky

**Never cut:** Module 1, the Training Lab, the progress display in the navigation, the References page, the PDFs or the logs.

## Data model: a lesson (version 2)

```js
{
  id: "lesson-1",
  title: "The world's best guesser",
  topic: "AI, machine learning and generative AI",
  minutes: 5,
  objective: "By the end, you can tell AI, machine learning and generative AI apart.",
  belief: "Chatbots look answers up.",                 // the wrong idea this lesson breaks
  bet: {                                              // card 1: the student commits to a guess
    question: "Finish this: \"Peanut butter and ___.\"",
    choices: ["jelly", "pickles", "homework"]
  },
  tryIt: { engine: "pick-reveal" /* plus that engine's data */ },
  aha: "You just wrote like a chatbot: one likely word at a time.",
  explain: [                                          // cards 4 and 5
    {
      text: "...",                                    // 60 words or fewer
      visual: "assets/diagrams/ai-family.svg",
      visualAlt: "...",
      check: {
        question: "...",
        choices: [{ text: "...", why: "..." }],
        answer: 0                                     // position of the correct choice
      }
    }
  ],
  takeaways: ["...", "...", "..."],
  myth: { myth: "...", fact: "..." },
  useToday: "...",
  reflection: "...",
  sources: ["src-aif-framework"],                     // ids from sources.js
  ember: { start: "...", aha: "..." }                 // Ember's lines for this lesson
}
```

## Which draft feeds which lesson

The lesson drafts were written for an older three-module plan. Every Monday lesson has a draft to start from; three State lessons need new writing.

| New lesson | Starts from |
|---|---|
| 1.1 The world's best guesser | Old 1.1 (hook and next-word game), plus new material on how AI, machine learning and generative AI nest |
| 1.2 Reading, then coaching | Old 1.1 (the training explanation) |
| 1.3 Confident isn't correct | Old 1.2, plus bias from old 3.3 |
| 2.1 Don't skip the workout | Old 2.1 |
| 2.2 The right tool for the job | Nothing yet: new research needed |
| 2.3 More power, more checking | Old 1.3, plus the "split the work" idea from old 2.1 |
| 3.1 AI can't read your mind | Old 2.2 |
| 3.2 Show, don't just tell | Part of old 2.2; mostly new |
| 3.3 The second prompt | Part of old 2.2; mostly new |
| 4.1 A citation is a claim too | Old 2.3, plus the myth about sources from old 1.2 |
| 4.2 True isn't the same as good | Old 2.3 |
| 4.3 Open-book beats memory | Old bonus module, open-book AI |
| 5.1 Every "Allow" is a choice | Old 3.2 |
| 5.2 Rewording isn't writing | Old 3.1 |
| 5.3 No label isn't proof | Old 3.3 |
