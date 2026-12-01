# Phoenix AI redesign plan (2026-11-29, night)

> **Note (30 Nov 2026):** `js/intro.js`, `js/hub.js`, `js/backdrop.js`, `css/hub.css` and `css/intro.css` were removed because no page loaded them. Mentions of them below are history.

Decisions from the team: redesign tonight; stay plain HTML/CSS/JS; Ember becomes a layered 2.5D plush rig; a detailed "serious" phoenix flies through the intro, then plush Ember emerges. Lessons become one clear, well-organized page each, modeled on Claude Academy's lesson layout, and teach the full AI Fluency course plus prompt and context engineering, discernment and iteration (the most important skill), diligence, and a Frontier module.

Everything that already works stays: the five Try-it engines (`js/tryit.js`), quiz (`js/quiz.js`), Training Lab (`js/activities.js`), saving (`js/storage.js`), XP (`js/progress.js`), Ember's state machine (`js/phoenix.js`). The look, the lesson page and the content are replaced.

## Course outline: 7 modules, 22 lessons

Module ids are fixed (URLs use them). Each module has 12 quiz questions, at least one per lesson (a quiz draws 10).

| # | id | Title | Track | Competency | Badge | Lessons (focus) | Try-it engine |
|---|---|---|---|---|---|---|---|
| 1 | foundations | How AI Works | A | none | AI Explorer | 1.1 The world's best guesser: AI vs machine learning vs generative AI, LLMs, tokens, next-token prediction; chatbots generate, they don't look things up | pick-reveal (keep the next-word game and creativity round) |
| | | | | | | 1.2 Reading, then coaching: pre-training on huge text, fine-tuning and human feedback make an assistant; transformer + data + compute; your chats don't retrain it on the spot | compare (base model vs coached assistant) |
| | | | | | | 1.3 Confident isn't correct: strengths and limits: knowledge cutoff, hallucinations, context window, different answers to the same prompt, reasoning slips, bias from data | tap-sentence (keep) |
| | | | | | | Activity: Training Lab (keep data exactly) | |
| 2 | framework | The AI Fluency Framework | A | all four | Framework Finder | 2.1 Fluency, not tricks: AI fluency = working with AI effectively, efficiently, ethically and safely; skills outlast tricks, tools and model versions | sort (trick that breaks vs skill that lasts) |
| | | | | | | 2.2 Three ways to work with AI: Automation, Augmentation, Agency, with school examples | sort (3 bins) |
| | | | | | | 2.3 The 4Ds: Delegation, Description, Discernment, Diligence; how they connect; the Description–Discernment loop; why the framework still works as models get stronger | pick-reveal (which D is this?) |
| 3 | delegation | Delegation | B | delegation | Thoughtful Delegator | 3.1 Problem awareness: know your goal and what "good" looks like first; finishing vs learning | sort (keep) |
| | | | | | | 3.2 Platform awareness: tool types, what each is good and bad at, privacy and age rules | pick-reveal |
| | | | | | | 3.3 Task delegation: human-led, AI-assisted, or not appropriate under the stated rules | sort (3 bins) |
| 4 | description | Description: Prompts and Context | B | description | Prompt Navigator | 4.1 AI can't read your mind: product, process and performance description; task, audience, context, constraints, format | build (keep) |
| | | | | | | 4.2 Six techniques that work: context, examples, constraints and format, steps, think first, role and tone (a role is not expertise); let AI ask you questions | compare |
| | | | | | | 4.3 Context is everything: context engineering; the context window as working memory; what to include and leave out; long chats drift; start fresh; more isn't always better | pick-reveal |
| 5 | discernment | Discernment: Checking Quality | C | discernment | Truth Seeker | 5.1 Product discernment: accurate, relevant, complete, appropriate; a citation is a claim too | tap-sentence (keep) |
| | | | | | | 5.2 Process discernment: judge the reasoning: skipped steps, hidden assumptions; ask it to show its work | compare |
| | | | | | | 5.3 Performance discernment: is it behaving as asked: tone, flattery, overconfidence | sort |
| | | | | | | 5.4 The loop: describe, inspect, refine, inspect again; when to stop; the most important habit in the course | pick-reveal (improving rounds) |
| 6 | diligence | Diligence: Safety and Ethics | C | diligence | Responsible Creator | 6.1 Creation diligence: choosing tools, privacy, consent, least access | sort, permission look (keep) |
| | | | | | | 6.2 Transparency diligence: honesty about AI's role, school rules, AI-use notes | sort (help or cheat) |
| | | | | | | 6.3 Deployment diligence: own what you share: verify, bias, deepfakes, labels aren't proof | pick-reveal |
| 7 | frontier | Frontier: Where AI Is Going | D | none | Frontier Scout | 7.1 Open-book AI (RAG): retrieve, then generate; fewer (not zero) made-up facts; still check what it retrieved | compare |
| | | | | | | 7.2 Workflows and agents: fixed chained steps vs a model choosing steps and using tools in a loop; human checkpoints | sort (chat, workflow or agent) |
| | | | | | | 7.3 Big ideas on the horizon: ambient intelligence, generative interfaces, collaborative intelligence (AI teams), expertise compression (AI tutors), simulation intelligence; the 4Ds still apply to each | pick-reveal |

## File layout for content

One file per module in `js/content/`, named `m1-foundations.js` … `m7-frontier.js`. Each calls:

```js
// DRAFT: rewrite in our own words
registerModule({
  module: { /* module object */ },
  questions: [ /* 12 questions (a quiz draws 10) */ ],
  sources: [ /* new sources not already in js/sources.js (same shape) */ ]
});
```

Questions use the existing schema in `scratchpad/old-content/questions.js` (id, module, lesson, objective, competency, difficulty, type, text, choices with explanations, answer, source with section, origin, license, review). Sources use the shape in `js/sources.js` (id, lead, title, tail, url, modules, checked: false).

## Module object

```js
{
  id: "discernment", number: 5, track: "C",
  competency: "discernment",            // or null; "framework" uses null and mentions all four
  title: "Discernment: Checking Quality",
  tagline: "One sentence on why this module matters.",
  objective: "By the end of this module, you can ...",
  badge: { id: "truth-seeker", name: "Truth Seeker" },
  lessons: [ /* lesson objects, ids lesson-1, lesson-2, ... in order */ ],
  activity: null                         // only foundations keeps the Training Lab object
}
```

## Lesson object (version 3: one organized page)

```js
{
  id: "lesson-1",
  title: "A citation is a claim too",
  topic: "Product discernment",            // the plain subtitle
  minutes: 8,
  competency: "discernment",               // or null
  objectives: ["...", "...", "..."],        // 3 or 4: "By the end, you'll be able to ..."
  belief: "If it cites a source, it's true.", // the wrong idea this lesson breaks
  bet: { question: "...", choices: ["...", "...", "..."], result: "What actually happened, one sentence." },
  sections: [                              // 2 to 4, in teaching order
    {
      heading: "...",
      body: ["paragraph", "paragraph"],     // 1 to 3 short paragraphs, each 90 words or fewer
      visual: { type: "flow", caption: "...", alt: "...", steps: [ { label: "...", note: "..." } ] }, // optional
      callout: { kind: "example", text: "..." },   // optional: example | tip | watch
      check: { question: "...", choices: [ { text: "...", why: "..." } ], answer: 0 }   // optional; at least 2 per lesson
    }
  ],
  tryIt: { /* one of the five engine shapes, unchanged; see the old curriculum */ },
  aha: "12 words or fewer.",
  takeaways: ["...", "...", "..."],         // 3 to 5
  exercise: {
    title: "...", time: "5–10 min",
    intro: "...",
    steps: ["...", "..."],                 // 2 to 5
    prompt: "A copyable prompt (optional)"
  },
  reflection: ["...", "..."],              // 2 or 3 questions
  sources: ["src-..."],                    // 1 to 4 ids
  ember: { start: "...", aha: "..." }
}
```

Exercises always say to use an AI tool the student's school allows and never to share personal information. No account may be required to finish a lesson.

## Visual types (drawn by `js/diagrams.js`; every visual has caption and alt)

- `nested`: `layers: [{ label, note }]`, outermost first (AI ⊃ ML ⊃ GenAI)
- `flow`: `steps: [{ label, note }]`, 2–6 steps left to right (a pipeline)
- `cycle`: `steps: [{ label, note }]`, 3–5 steps in a loop (describe → inspect → refine)
- `columns`: `columns: [{ label, points: ["..."] }]`, 2–4 columns (compare ideas)
- `grid`: `tiles: [{ label, note, tone }]`, 2–6 tiles; tone is a competency key or omitted (the 4Ds)
- `spectrum`: `left`, `right`, `marks: [{ label, at }]` with `at` 0–100 (human-led ↔ AI-led)
- `stack`: `layers: [{ label, note }]`, top to bottom (what's inside a context window)

## Writing rules

- Voice: "you", sentences under 20 words, 9th-grade reading level, school examples. Teach real substance: every section should leave the student able to explain the idea to a friend.
- Paraphrase every source; never copy course text. AI Fluency material is CC BY-NC-SA 4.0: adapt with credit.
- Label every made-up AI answer "Practice example written by our team, not a live AI."
- No invented statistics, studies or quotes as fact. Don't use the unverified 70%/27% teen statistic.
- No school, place or student names. No mention of Duolingo.
- Plain JS data: double-quoted strings, no template literals, no functions other than the registerModule call.
- Mark every module file `// DRAFT: rewrite in our own words`.

## Look and feel (dark, like Claude Academy, lit by fire)

- Colors: ash `#120E0C` (page), coal `#1C1613` (cards), cinder `#2A211C` (raised), line `rgba(255,236,220,0.10)`, bone `#F3EAE2` (text), smoke `#B9A99C` (secondary text), ember `#FF7A1A`, flame `#E5482B`, gold `#FFC24B`. Competency colors: delegation `#4FD1C5`, description `#FFC24B`, discernment `#7AA2FF`, diligence `#F07FA6`.
- Type: system serif (`ui-serif, "New York", Charter, Georgia, serif`) for headings; system sans for body.
- Cinematic effects only on the home page and celebrations; lessons stay calm and readable.

## Ember and the intro (art helper)

- Raw art: `scratchpad/art-raw/ember/*.png` (1024 px) and `scratchpad/art-raw/intro/*.png` (2048 px), all transparent. Compress to WebP in `assets/ember/` and `assets/intro/`.
- `js/ember-art.js` exposes `createEmberArt()` (a layered plush rig: tail, wings, body, head, two eyes, five mood heads) and `attachEmberInteractions(emberElement)` (eyes follow the pointer, click or Enter reactions with a sparkle burst and a speech line through `emberSay` when it exists). `css/phoenix.css` styles poses from `data-pose`, growth from `data-stage` (1–5) and moods.
- `js/fx.js`: ambient rising embers and `emberBurst(x, y)`.
- `js/intro.js` and `css/intro.css`: on the home page, once per session: a huge flaming wing fills the screen and flaps, pulls back to the detailed phoenix, which flies out; plush Ember emerges in the hero. 3.5 seconds or less, Skip button, Escape skips, skipped entirely with reduced motion.

## Who owns what tonight

| Files | Owner |
|---|---|
| `js/content/m1-foundations.js`, `m2-framework.js` | Content helper 1 |
| `js/content/m3-delegation.js`, `m4-description.js` | Content helper 2 |
| `js/content/m5-discernment.js`, `m6-diligence.js` | Content helper 3 |
| `js/content/m7-frontier.js` | Content helper 4 |
| `assets/ember/`, `assets/intro/`, `js/ember-art.js`, `css/phoenix.css`, `js/fx.js`, `js/intro.js`, `css/intro.css` | Art helper |
| Everything else (pages, `styles.css`, `lesson.css`, `diagrams.js`, lesson page, progress math, integration) | Main session |

The helpers worked from a private scratch folder outside the repository (old content and the raw art); nothing there is published.

## Main session to-do (status as of the helpers' launch)

Done: `js/curriculum.js` is now the registry (TRACKS, COMPETENCIES, MODULES, QUESTIONS, registerModule, WARMUP_CARDS, WORKFLOWS). `js/questions.js` is obsolete (questions now come from the content files).

Done since: items 1 and 2 below (progress.js now has getMaxXP, getStageMinXP, getStepsInModule and getLessonCount; hub.js, progress-page.js, app.js and quiz.js use them).

Still to do, in order:
1. (done) `js/progress.js`: make it work for any number of modules and lessons. Steps per module = lessons + (activity ? 1 : 0) + 1; MAX_XP is computed; stage thresholds scale with MAX_XP (0, 20%, 40%, 70%, 100%, rounded to 10); counts like "of 15" and "of 5" come from MODULES.
2. `js/quiz.js`: drawQuiz takes one question from each of the module's lessons (any count), then fills to 5.
3. `js/lesson-player.js`: replace the 8-card Aha Arc with the version 3 one-page lesson. Breadcrumbs, title, chips (lesson n of N, minutes, competency), then:
   - "In this lesson": "By the end, you'll be able to"
   - the bet
   - the sections (body, diagram, callout, quick check)
   - Try it
   - the aha callout
   - key takeaways
   - the exercise (with a copy button)
   - reflection
   - sources
   - what's next and Complete lesson, enabled once the Try it is done
   - A right rail holds the module outline and this lesson's section list, with scroll spy. STEP_IDS come from the module's lessons.
4. `js/diagrams.js`: renderVisual(visual) for nested, flow, cycle, columns, grid, spectrum and stack. Built with DOM nodes (no innerHTML), revealed when scrolled into view, static under reduced motion.
5. Dark redesign of `css/styles.css` and `css/lesson.css` with the tokens above; Claude Academy-style hub (a "What's next?" heading, the next-step card, module cards with competency colors and progress).
6. All pages: load `js/sources.js` and the seven `js/content/*.js` files after `curriculum.js`; drop `js/questions.js`. Add the art helper's script and link tags. Update the help text and the counts on the home page.
7. Test every page (desktop and phone, reduced motion, console), update the code guide, AI-use log #6 and the project log, then commit.
