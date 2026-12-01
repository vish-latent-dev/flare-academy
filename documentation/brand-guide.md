# Flare Academy brand guide

How Flare Academy looks, sounds and behaves, on one page. The full visual spec is in `look-and-motion.md`; the colour tokens live in `css/styles.css`. Drafted by Claude Code (AI) for the team; **Member A** owns it and should rewrite it in the team's words.

## Name and promise

- **Name:** Flare Academy (two words, both capitalized). Never "FlareAcademy" or "Flare AI".
- **Tagline:** "Learn AI. Think critically. Take responsibility." (from `js/config.js`).
- **Promise:** a free course that shows high school students how AI really works, how to ask it for what they need, how to check what it gives back, and how to use it responsibly.
- **Who it's for:** students in grades 9–12. Teachers and judges are secondary readers.

## Identity rules (TSA)

- Only the team ID identifies us. Never a school, county, city, state, student name or school logo, anywhere that gets published.
- No TSA logo, and no logos or characters from other products. Ember is our own character.
- Credit the AI Fluency Framework to Rick Dakan and Joseph Feller with Anthropic (2025). We teach their four skills; we didn't invent them.

## Logo and mark

- **Wordmark:** `assets/brand/wordmark-ink.webp` on light pages, and `wordmark-ivory.webp` on the dark stage. Keep clear space around it at least as tall as the letter "F". Don't stretch it, recolour it or add effects.
- **Flame mark:** `assets/brand/flame-mark.webp`. Use it for the favicon, the app icon and small spaces only.
- **Origin:** record which tool made each image, and its license, in `asset-register.md`. Ember and the logo still need this (**Team**).

## Colour

One golden-hour theme: a warm evening sky behind every page, content on frosted glass, ink text and Ember's orange as the one accent. Each unit also has its own colour for its icon. Contrast figures were calculated on 30 Nov 2026 with the WCAG formula, not with a checker tool.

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

**The sunset deepens as Ember grows.** The page knows Ember's stage (`data-stage` on `<html>`, set by `app.js`). At Spark it's a soft golden hour; each stage adds more rose-gold light along the horizon and a stronger low sun (`--sky-warmth`, `--sky-sun`), so at Phoenix the whole site glows like a sunset. Your progress colours the site.

**One colour per unit.** Each unit has an app-style icon: a glossy rounded tile in its colour with a white symbol (`makeUnitIcon` in `app.js`). The same colour follows the unit everywhere: its path steps, its banner, home, lessons, quizzes and its feather.

| Unit | Colour pair (`--unit-N-a` to `--unit-N-b`) | Symbol |
|---|---|---|
| 1 How AI Works | coral #FF9466 to #E8542A | chat |
| 2 The AI Fluency Framework | amber #FFC85C to #E9900F | layers |
| 3 Delegation | teal #3FD8C4 to #0E9A95 | people |
| 4 Description | violet #B49BFF to #7446E8 | pencil |
| 5 Discernment | blue #6BB4FF to #2A62E0 | search |
| 6 Diligence | green #6BDE93 to #1C9E4C | shield |
| 7 Frontier | rose #FF86BE to #D9437F | trend |

- **Ember's glow means "you are here".** The step that's up next and the place to start wear a warm orange glow (`--glow-ember`) instead of a grey ring.
- **Text on the sky** is ink or warm near-black (`--ink-on-sky`), never grey or orange. Grey and orange text belong inside panels.
- Primary buttons are ink pills. Other buttons are white with a thin ring. Text never sits on a unit colour, because white on the lighter ones (amber, teal, green) would fail contrast.
- Right and wrong always come with an icon and a word, never colour alone.

## Type

System fonts only, with no web fonts: SF Pro on Apple devices, Segoe UI on Windows. Headings are weight 600 with tracking that tightens as they grow. Sentence case everywhere. No all-caps labels and no eyebrow labels. The full scale and motion rules are in `look-and-motion.md`.

## Voice

- Plain, warm and direct, like a good older student explaining something. Short sentences.
- Say what a button does: "Start lesson 1.1", "Copy my plan". Never "Get started" or "Submit".
- Be honest about limits. "This page only checks that each part is filled in." Never claim the site grades thinking it can't grade.
- Every made-up AI answer says: "Practice example written by our team, not a live AI."
- No hype ("revolutionary", "unlock your potential"), no emoji and no invented numbers.

## Ember

- Ember is a scripted guide and never a chatbot. Every line Ember says is written in advance.
- **Five stages:** Spark, Hatchling, Fledgling, Firebird and Phoenix. Phoenix means the whole course is finished.
- Ember encourages and never shames. A wrong answer gets a calm nod and a hint.
- Ember never covers a control, a question or an answer.
- Ember appears only at key moments: the home hero, a finished lesson, a level-up and the Progress page.

## Motion

Motion answers the student: a press, an unlock, an XP gain. With reduced motion on, everything shows its final state. See `look-and-motion.md`.
