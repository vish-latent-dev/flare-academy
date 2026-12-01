# Look and motion spec

One set of rules for every page, so the launch page, the home page, the path, the lessons and the quizzes feel like one calm product. Drafted by Claude Code (AI) for the team on 30 November 2026. **Member A** owns it and should rewrite it in the team's words.

**The direction.** Minimal, native and effortless. We studied two sites the team likes: Linear for its precision, and Almanac for its warmth. Like them, type and space do the work, there is one accent colour, and motion answers what the student does. We copy no art, words or layout from either.

## Pages

| Page | Job |
|---|---|
| `index.html` | The opening: the name, one sentence, **Enter Flare Academy** |
| `home.html` | What the course is, how a chatbot answers (the layer stack), the four skills, the path |
| `learn.html` | Your path: units and lessons, what's next, today's goal |
| `module.html` | One lesson, activity or quiz |
| `progress.html` | Ember's growth, feathers, key ideas |
| `toolkit.html`, `references.html`, `help.html` | Reading pages |

## Colour: the golden-hour sky, glass, and one colour per unit

| Role | Token | Hex | Use |
|---|---|---|---|
| Sky | `--sky-image` | golden hour: dusky blue #8EA7D2 overhead, lavender, peach, pale gold #F7DDB9 at the horizon, with thin warm-lit clouds | Behind every page, fixed, drawn in code |
| Glass | `--glass-strong` | warm white at 80 % with a 26 px blur | Panels, cards, the sidebar, top bars |
| Paper | `--page` | #F8F4EE | Only where a surface must be solid |
| Card | `--raised` | #FFFCF8 | Solid cards, menus, dialogs |
| Panel | `--tint` | #F3ECE3 | Quiet panels, chips, hover |
| Ink | `--ink` | #1C1917 | Headings, body text, primary buttons (16:1 on paper; 7.2:1 even on the sky's bluest part) |
| Muted ink | `--ink-muted` | #675D54 | Secondary text **inside panels only** (6.3:1 on white, 5.5:1 on tint) |
| Sky text | `--ink-on-sky` | #2B211C | Secondary text straight on the sky (6.4:1 on its bluest part, 12:1 at the horizon) |
| Accent | `--action` | #C2410C | Ember's orange: links, progress, the current item (5.1:1 on white; white on it is 5.1:1) |
| Accent wash | `--accent-wash` | #FFEDE2 | A selected or current surface (accent text on it is 4.6:1) |
| Input line | `--control-line` | #8A7F74 | Outlines that mark an input (3.8:1 on white, 3.3:1 on tint) |
| Hairline | `--hairline` | #E8DED2 | Dividers |
| Right / wrong | `--good`, `--bad` with their washes | | Only with an icon and a word |

- **The sky, everywhere.** One fixed sky sits behind every page (`body` in `styles.css`): a golden-hour gradient, like a real evening (dusky blue overhead, lavender, peach, pale gold at the horizon, with a low sun glow), and thin clouds stretched sideways and lit warm from below, made by the browser from fractal noise in an SVG (no image file). Sections never paint their own background; content floats over the sky on glass.
- **The sunset deepens as Ember grows.** `html[data-stage="1"]` to `"5"` set `--sky-warmth` (rose-gold light rising from the horizon) and `--sky-sun` (the low sun's glow), from a soft golden hour at Spark to a full sunset at Phoenix.
- **Glass.** Panels, cards, the sidebar, both top bars and the lesson's bottom bar are warm white at 80 % with a 26 px blur, a bright edge and a soft warm shadow (`--shadow-glass`). The reading pages (Help, References) are one big glass sheet.
- **Unit colours and icons.** Seven colour pairs, `--unit-1-a/b` to `--unit-7-a/b`, and `--module-N` points at each. `makeUnitIcon(module)` in `app.js` draws a unit's glossy tile with its white symbol (`.unit-icon`, 28 % corner radius, a soft gloss on the top half, a shadow in its own colour). Lessons set `--unit` on the page, so their card tiles and number tiles take the unit's colour.
- **The accent is rare.** Ember's orange marks where you are and what to do next. Never orange text straight on the sky (2.1:1 at worst).
- **Gradients and gloss belong to icons and steps only:** unit icons, path steps and the lesson card tiles. Buttons, cards and text stay flat.

## Surfaces and depth

- Page, then cards (`--raised`, a 1 px `--hairline`, radius 14 px). Never a card inside a card: inside a card, use a `--tint` panel or plain space.
- **No ledges.** Never a hard shadow with no blur, like `0 4px 0`. The only gloss is on unit icons and path steps.
- **Elevation:** cards get a soft `--shadow-card` so they lift off the sky. Things that float (the header, menus, dialogs, toasts, the demo window, the layer stack's plates) get the stronger `--shadow-float`.
- Radius: controls 10 px, cards 14 px, the lesson stage 20 px, pills 999 px. One radius per nesting level.

## Type

System fonts only (SF Pro on Apple devices, Segoe UI on Windows). One family. Hierarchy comes from size, weight and space together.

| Role | Size | Weight | Tracking | Leading |
|---|---|---|---|---|
| Hero | `--text-hero` (44 to 76 px) | 600 | -0.035em | 1.04 |
| Page title (h1) | `--text-h1` (34 to 48 px) | 600 | -0.03em | 1.08 |
| Section title (h2) | `--text-h2` (26 to 34 px) | 600 | -0.024em | 1.12 |
| Card title (h3) | 19 px | 600 | -0.012em | 1.3 |
| Body | 17 px | 400 | 0 | 1.6 |
| Small | 14 px | 500 | 0 | 1.45 |

- Sentence case everywhere. No all-caps labels and no eyebrow labels above headings.
- A two-tone headline is allowed when whole sentences are toned (the first in ink, the next in muted ink), never single words.
- Numbers in diagrams are plain text ("01"), in tabular figures.

## Layout

- One container: 1120 px wide, centred, with the gutters growing on wide screens.
- 8 px spacing steps. Sections are separated by space (about 80 px on desktop, 56 px on phones), and at most a hairline. Keep empty space purposeful: no section should feel like a blank gap.
- Headings are left-aligned. Only the home hero and the opening page are centred.
- One idea per section, and at most three columns.
- Every grid lines up: equal gaps, equal card heights in a row, text starting on the same line.

## Components

- **Primary button** `.button-primary`: an ink pill with white text, 48 px tall. One per screen.
- **Interactive hover on every primary and secondary button**, after the "interactive hover button" pattern the team liked:
  - At rest a button is just its label: no dot or icon.
  - On hover or keyboard focus a fill sweeps in from the left edge: burnt orange on primary buttons, ink on secondary ones.
  - On links and primary buttons the label slides aside and an arrow slides in. Small buttons get the fill only.
  - It's plain CSS in `styles.css` section 6, plus `wrapButtonLabel` in `app.js`, which wraps each label in `.button-label`. The original is a React and Tailwind component; we used none of its code.
- **Secondary button** `.button-quiet`: paper with a hairline ring.
- **Text link**: accent text, underlined on hover.
- **Chip**: a `--tint` pill, ink text, 14 px.
- **Input**: paper, a 1 px `--control-line` outline, radius 10 px.
- **Progress bar**: a 4 px hairline track with an accent fill.
- **Answer tile**: paper with a hairline ring. Picked: a 1.5 px accent ring on the accent wash. Right: the green wash, a tick and the word "Correct". Wrong: the brown wash, a cross and "Not quite".
- **Icons**: Pika Icons only, 20 px, muted ink.

## Ember

Ember is the face of the course, so he's big and always near:
- **Home:** about 380 px in the hero with a speech bubble, a medium Ember reacting in the demo, a still one at the foot of the "Not sure where to start?" card under What's next, and a large one in the closing.
- **Lessons and quizzes:** on wide screens he stands about 200 px tall in the right margin for the whole lesson or quiz (`#companion-ember` in `module.html`, styled in `css/guide.css`). He arrives once, then stays put. His bubble under him says what to notice on each card.
- **Other moments:** when a lesson is finished, at a level-up, on the Progress page, beside each walkthrough caption, and on the "Where to start" card.

Ember is never inside diagrams and never covers a control. Ember is scripted and never a chatbot.

**Every answer (the user asked for this):** Ember explains every checked answer in a lesson, a Try it or a quiz, right or wrong (`js/answer-feel.js`, `css/answer-feel.css`). On wide screens the margin Ember does it. On narrow screens a 96 px Ember appears beside the explanation in the bottom bar. A fresh answer plays one moment, always in this order:
1. A soft glow blooms under him.
2. He springs up 28 px and grows by 16%, then settles.
3. His bubble opens from him.
4. "Correct" or "Not quite yet" lands.
5. The reason reveals line by line.
6. A right answer adds a fixed ring of eight sparks.

It's triggered only by a real check (his correct or retry pose), so nothing appears at random. A card you come back to shows him standing still. He never covers the answers or the Check and Continue buttons, even at 390 px.

**Playing with Ember, like a desk pet** (`js/ember-art.js`, "Playing with Ember"; `css/phoenix.css` section 6b). Every interactive Ember (the ones that are buttons) can be:
- **Picked up:** press and drag. He follows your finger with a tilt and a rubber-band stretch (at most about 150 px), then springs home at the speed you let go. The spring is underdamped (damping 0.62, response 0.42 s) because a throw deserves a bounce. He always returns to his spot, so he can't end up covering a control.
- **Petted:** stroke the pointer back and forth over him four times. He squishes happily and five hearts float up.
- **Tapped:** one of four reactions (hop, happy, amazed, wave), a burst of sparks, and a scripted line in a bubble above his head. Enter and Space do the same.
- **His bubble:** paper with a warm gold-to-orange ring and a small tail pointing down at him. It springs out of the point over his head with a slight tilt, the words arrive one after another, and it shrinks back into that point when he's done. Screen readers hear the whole line once.
- **On the opening page only:** the big Ember never stands frozen. He floats slowly while his floor shadow shrinks and fades as he rises. He breathes, his head rides the breath, his tail sways, and every few seconds he gives his wings two quick flaps. He also leans a little toward your pointer. Each loop has its own length, so the motion never falls into a visible pattern. Any press, pet or carry takes over while it plays. Reduced motion shows him still.

He also blinks every few seconds and dozes (sleepy face, soft z's) after 45 seconds with no movement, waking on any movement. Only two things loop: his wings while you hold him up, and the z's while he dozes. With reduced motion he only changes faces and says his lines. The sidebar's Ember card is a link, so its Ember stays a picture (a button inside a link would break keyboard use).

## XP that feels earned

- **Your path is a trail** (`js/path.js`, `css/path.css`). Each unit is a coloured banner (title, one sentence, a progress bar, Overview) over a winding trail of big round step buttons with a pressable bottom rim: lessons, key ideas, the activity and the quiz, ending in the unit's feather. Finished steps are filled with a tick. Key ideas turn gold once open. There's no text around the circles: press one and its card opens underneath (only one at a time; Escape or a press elsewhere closes it), with what it is, where it sits, how long it takes and a Start +XP link. Ember hops over beside the open card, and every other unit has its own touchable Ember beside its trail, a stage bigger as the units go on.
- **Up next:** the current step is bigger and ringed, with a card underneath: what it is, "Step 2 of 4 in Unit 2, about 12 min", how far it takes today's goal, and a **Start +10 XP** button. It's all inside the step's one link (`fillCallout`). Ember stands beside the card. He's touchable, and on arrival says once what's next.
- **Jump ahead:** each later unit you haven't started has a "Jump ahead to Unit N" bubble pointing at its first step. Only the first one carries the note that Units 1 and 2 explain ideas the others build on.
- **Step preview window:** at the top of the side column, pinned while you scroll. It shows the step you point at or focus (unit, name, status, minutes, XP, what you'll be able to do, the myth the lesson busts, and your key idea once it's finished), and returns to "Up next" when you move away. On screens below 1140 px it's hidden, because the step's card already says this.
- **The entrance, in one order:** the banners rise, the steps pop in down the trail, the ring draws round "up next", its card drops in, then Ember hops in. Nothing loops. With reduced motion the finished page shows at once.
- **Ember's growth on Progress:** XP toward the next stage as a big number and a thick warm bar, with the next stage's Ember waiting at its end. Below it are five stage tiles: passed stages get a tick, the current one is ringed and says "You're here", and later ones are locked. Last comes how XP is earned, using the same constants the saving code uses.
- **Achievements on Progress:** Steady flame (best streak 3, 7 and 14 days), Ember's fuel (100, 250 and 500 XP), Sharp eye (5, 15 and 30 first-try checks) and Feather keeper (1, 4 and 7 feathers). Each has three levels, a coloured badge tile and a bar to the next level. The streak achievement counts your best run of days, so a level never disappears.

## Opening flight (index.html)

On arrival from outside the site, Ember himself opens the site (`js/phoenix-intro.js`, `css/phoenix-intro.css`):

1. **Hover.** A warm night sky covers the page. Ember (built by `js/ember-art.js`, the same pictures as everywhere else) rises a little into the middle. He hovers in place for seven wing beats, bobbing up on each downstroke. He blinks, smiles, and blinks again.
2. **Slight flames.** Small flames flicker off the tips of his crest and tail, and now and then a spark drifts up. The flames are drawn on a canvas, from invisible markers pinned to those tips, so they follow every beat. There is no glitter spray and no wall of fire.
3. **Hand-off.** At 2.2 s the sky burns open from behind him with the page ripple's ring of light. He flies to his spot in the hero, landing just as his wings come to rest, and the page's own Ember takes over there. The page's Ember then waves and says hello.

About 3.5 s in all. One clock (the glow's CSS animation) keeps the flames and the leaving in step with the beats. Clicks and taps don't cut it short; Escape skips it for keyboard users. It never plays with reduced motion, with Animations off in Settings, or with `?no-intro`. It uses no storage.

## First visit (required)

A brand-new student goes through three steps, in order, with no Skip:

1. **Setup:** three quick questions (why you're here, how much you've used AI, a daily goal), then **Show me the units**.
2. **The path tour:** Ember explains each part of Your path. On the first visit there's no Skip, and Escape doesn't close it. Later, "Take the tour" replays it with Skip.
3. **Where to start:** Ember suggests two units from the answers, one for experience and one for the reason, each linking to its first lesson. It's a suggestion: every unit stays open.

**Ember through all three.** He waves hello at the top of setup. From the second question on, he stands under the choices beside a speech bubble in his voice (the gold-to-orange ring his lines wear everywhere). Each answer gets its own reaction (for example amazed for "Curious how AI works", a hop for "Get better results", sparks for the bigger daily goals), and his line says what the answer changes: the unit he'll suggest, or the minutes a goal takes. His eyes follow the card you point at or tab to. In the tour he stands in the caption card, leans toward the lit part, looks at it and reacts when the card lands, and says one line per stop, built from your answers (your goal in lessons, the unit that fits why you came, how many lessons until your first key idea cards, the XP to his next stage). Pressing him gets a short answer in the same bubble, so nothing pops up over the buttons. With reduced motion or Animations off he doesn't lean, hop or spark, and his words appear at once; the lines stay.

**What the answers change, and what they don't.** The daily goal sets the ring at the top of the page and the Today card. Why you're here and how much you've used AI choose the two units in Where to start, and Ember's tour lines. Nothing else: no unit is locked or hidden, and quizzes are the same for everyone (10 of the unit's 12 questions, 8 to pass).

The code is in `js/onboarding.js` (`getChoiceReply`, `setOnboardingLine`, `answerOnboardingTap`) and `js/walkthrough.js` (`cueTourEmber`, `getTourLine`, the `say…Line` functions, `getStartRecommendation`, `showStartRecommendation`, `requireFirstPathTour`).

## Motion (after Apple's "Designing Fluid Interfaces")

| Token | Value | Use |
|---|---|---|
| `--ease-out` | cubic-bezier(0.23, 1, 0.32, 1) | Entering and pressing: starts at once, lands softly |
| `--ease-in-out` | cubic-bezier(0.77, 0, 0.175, 1) | Things that travel across the screen |
| `--duration-press` | 100 ms | Press feedback |
| `--duration-quick` | 150 ms | Hover and colour changes |
| `--duration-base` | 220 ms | State changes |
| `--duration-exit` | 180 ms | Leaving: shorter than arriving |

1. **Respond on press.** Every button and card scales to 0.97 the instant it is pressed, not when it is released.
2. **Interruptible.** We use CSS transitions, not keyframes, for anything a student can trigger twice, so motion always starts from where it is now.
3. **No bounce** in ordinary UI. Springs are critically damped.
4. **Leave the way you came.** A panel that slides in from the right leaves to the right. Menus grow from their button.
5. **Only `transform` and `opacity`**, plus colour and shadow changes. Never `transition: all`. Never animate width, height, top or left.
6. **Nothing loops.** No floating particles, pulsing badges or drifting backgrounds.
7. **Reduced motion.** With the device setting, or the site's Animations switch off, everything becomes an instant change or a short fade.

### The named motion pieces

- **Ripple transition** (`js/ripple-transition.js`). Opening any unit, lesson, activity or quiz grows the next page out of the spot you pressed: a widening circle with a thin ring of light at its edge, 560 ms. This is our own plain-JavaScript take on the "Ripple Transition" component from the Componentry library, which needs React and WebGL. Ours uses the browser's View Transitions, and browsers without them get the same ripple drawn over the old page.
- **Find my start** (home page, `launchFindMyStart` in `js/home.js`). The button stays pressed and its arrow slides away, Ember crouches and takes off, and the evening sky blooms out of the press over the whole screen with the ripple's ring of light on its edge (560 ms). The sky is the page's own, so Your path opens onto the same sky, straight into Ember's questions. With reduced motion or Animations off it's a plain link to the same place.
- **Scroll choreography** (`js/scroll-choreography.js`), our own take on Componentry's "Scroll Choreography" (React and Framer Motion):
  - **Reveals**: an element with `data-reveal-on-scroll` rises 14 px and sharpens from a 4 px blur the first time it scrolls into view. Elements inside one `data-reveal-group` arrive 70 ms apart. Use reveals on at most one group per section, never on every paragraph.
  - **The gather scene**: a section with `data-choreography="gather"` pins to the screen. Its four corner cards drift, then gather into one stack, and its hero card grows to fill the frame. A critically damped spring follows the scroll, so it never jumps and reverses the moment you scroll back. It is off on phones and for reduced motion, where the cards are a plain grid.
  - **Where they're used:** the home page's four skills use the gather scene. No page uses reveals right now (the team chose that nothing should fade in as you scroll).
- **Page transitions**: other page changes fade the old page back in 180 ms, and the new page rises 10 px in 420 ms. The header keeps its place.

## Words

Plain names only: "Key idea", "Your path", "Daily goal", "Streak", "Ember's growth". Buttons say what happens: "Start lesson 1.1", "Enter Flare Academy".
