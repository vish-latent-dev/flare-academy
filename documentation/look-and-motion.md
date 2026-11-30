# Look and motion spec

One spec for every page, so the launch page, the landing page, the learning path and the lessons feel like one product. Measured from the reference sites the team studied (light mascot-led product pages, glossy pill buttons, dark molten 3D stages). Nothing here copies another site's art, words or characters.

## Pages and how they connect

| Page | Job | Feel |
|---|---|---|
| `index.html` | Launch: a scroll-driven 3D phoenix that introduces the course, ends with **Enter Flare Academy** | Dark molten stage, WebGL particles, huge type |
| `home.html` | Landing: what the course is, a live demo, the four skills, the path | Light ivory, mascot-led, product windows |
| `learn.html` | Your path: units, a winding path of lesson nodes, XP, streak, daily goals, Ember's growth | Light, playful, chunky 3D buttons |
| `module.html` | A lesson, an activity or a quiz | Light reading surface |
| `progress.html` | Your journey: Ember, stages, feathers, key idea cards | Light |

Every page change uses the same transition (see Motion). No page ever pops in unstyled: content is rendered, then revealed.

## Colour

The `:root` tokens in `css/styles.css` stay the source of truth. Roles:

- **Paper** `--page #F9F4F0`, cards `--raised #FFFDF9`, panels `--tint #F4EBE3`, lines `--hairline #E6D6CB`.
- **Ink** `--ink #17110F`, secondary `--ink-muted #695148`.
- **Action** `--action #A52A20` (primary buttons, links), hover `--action-hover #861F19`.
- **Fire** `--orange #E3612A`, `--red #C93026`, `--gold #ECB03E`, `--pale-gold #F3D59C`, `--spark-core #FFF2CF`.
- **Stage** `--stage #140C0A`, `--stage-burgundy #391511`, text `--on-stage #F9F4F0`, `--on-stage-muted #DFC3AF`.
- **Modules** `--module-1` to `--module-7` colour each unit banner and its path nodes.

## Type

System fonts only (no web fonts). Display: `--font-display` (Avenir Next, SF Pro Display). Body: `--font-body`.

| Role | Size | Weight | Tracking |
|---|---|---|---|
| Launch display | clamp(4rem, 11vw, 10rem) | 300 to 500 | -0.05em |
| Page hero | clamp(2.6rem, 5vw, 4.4rem), line-height 1.02 | 800 | -0.045em |
| Section title | clamp(1.9rem, 3vw, 2.8rem) | 750 | -0.035em |
| Card title | 1.25rem | 700 | -0.01em |
| Body | 1.0625rem, line-height 1.6 | 400 | 0 |
| Small label | 0.85rem | 600 | 0 (sentence case, no ALL CAPS) |

## Buttons (one system everywhere)

Pill buttons with a glossy top light, an inner ring and a warm drop shadow. Heights 40 / 48 / 56 px (`.button-small`, default, `.button-large`).

- **Primary** `.button-primary`: vermilion gradient (`#C2392B` to `#A52A20` to `#8E2219`), white text, inner ring `rgb(94 22 17 / 0.6)`, top highlight `inset 0 1px 0 rgb(255 255 255 / 0.28)`, shadow `0 6px 16px -6px rgb(165 42 32 / 0.55)`.
- **Secondary** `.button-quiet`: ivory gradient (`#FFFFFF` to `#F4EBE3`), ink text, inner ring `--hairline`, soft shadow.
- **Gold** `.button-gold`: for the dark stage only. Gold gradient (`#FFE7AE` to `#ECB03E` to `#D98A22`), ink text, glow `0 10px 30px -10px rgb(236 176 62 / 0.7)`.
- **Glass** `.button-glass`: on the dark stage. `rgb(255 255 255 / 0.08)`, ring `rgb(255 255 255 / 0.16)`, blur 12px.
- **Path node** `.path-node`: the chunky round 3D button on the learning path. A 6px darker bottom edge that flattens on press.
- Press: `translateY(1px) scale(0.98)` in 100ms `cubic-bezier(0.25, 1, 0.5, 1)`. Hover: lift 1px and brighten. Focus: the two-tone ring from `styles.css`.

## Motion

Easing tokens: `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)` for arrivals, `cubic-bezier(0.25, 1, 0.5, 1)` for presses, `cubic-bezier(0.65, 0, 0.35, 1)` for camera moves.

1. **Page transitions.** Cross-document View Transitions (`@view-transition { navigation: auto; }`). The old page sinks back (scale 0.985, fade, blur 6px, 260ms); the new page rises (translateY 14px to 0, fade, 420ms). The header and Ember's HUD keep their place (`view-transition-name`). Browsers without cross-document transitions get a 200ms fade out on link press, then the new page's arrival fade.
2. **One load sequence per page.** The hero rises (translateY 34px and blur 10px to 0, 1.1s, staggered 0.12s per line). Nothing else on the page animates on load.
3. **Scroll moments, not scroll fades.** Sections do not fade up one by one. Movement is tied to meaning: a product window that scales up as you scroll to it, a step list whose progress line fills, layers that pull apart.
4. **Answers to the user.** Every press, unlock, XP gain and level-up answers with motion that shows what changed (a node fills with gold, XP counts up, Ember reacts).
5. **Reduced motion.** With `prefers-reduced-motion` or the site's motion setting off, time-based motion stops, transitions become plain fades of 120ms or less, and every scripted sequence shows its final state.

## 3D (launch page)

Hand-written WebGL, no libraries. The camera flies through chapters as you scroll, dwells at each one (smoothstep), banks about 0.12 rad and widens its field of view mid-flight, then pulls back at the end. A particle phoenix assembles from rising sparks, beats its wings, and re-forms into one shape per chapter. Bright cores stack with additive blending so only the fire glows. Falls back to a still poster and plain text when WebGL is missing, the page is opened with `?no3d`, or motion is reduced.

## The pet

Ember (the layered art in `assets/ember/`) appears on every page that teaches: on the path beside your next lesson, in the walkthrough beside each caption, in lessons as the guide. Ember is scripted and never a chatbot.

## Words

Plain names only: "Key idea" (not "aha"), "Your path", "Daily goals", "Streak", "Ember's growth". Sentence case. Buttons say what happens: "Start lesson 1.1", "Enter Flare Academy", "Skip the walkthrough".
