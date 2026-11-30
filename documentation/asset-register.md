# Asset register

Every image, icon, diagram and animation on the site: who made it, with what tool, whether AI was involved, and its license. Anything AI helped make is also logged in `ai-use-log.md` and named in the AI Reflection.

| Asset | File | Made by | Tool | AI involved? | License | Status |
|---|---|---|---|---|---|---|
| Flare Academy brand: flame mark, wordmark (ink, ivory and paper versions), favicon | `assets/brand/*` | Member C made the mark and wordmark art (tool to confirm); Claude Code cropped them to their ink, recolored the wordmark and exported WebP and PNG | Image generation (to confirm), ffmpeg, cwebp | Yes: AI-generated art; Member C to confirm the tool for the AI Reflection | Our own AI-assisted art | Draft |
| Ember, the plush pet: layered parts (body, head, eyes, five mood faces, wings, tail) | `assets/ember/*.webp` | Member C generated the character art, already split into parts, with ChatGPT image generation; Claude Code compressed the parts to WebP | ChatGPT (image generation), cwebp | Yes: AI-generated art. Member C to confirm the tool name and prompt for the AI Reflection | Our own AI-assisted art (no copyrighted character) | Draft |
| The detailed intro phoenix (body and two wings) | `assets/intro/*.webp` | Member C generated it with ChatGPT image generation; Claude Code compressed it to WebP | ChatGPT (image generation), cwebp | Yes: AI-generated art | Our own AI-assisted art | Draft |
| Ember's rig, poses, growth stages and press reactions | `js/ember-art.js`, `css/phoenix.css` | Claude Code (a helper agent), in a session run by Member C | Hand-written JS and CSS | Yes: drafted by Claude Code; team review pending | Our own (MIT with the code) | Draft |
| Home intro animation and drifting embers | `js/intro.js`, `css/intro.css`, `js/fx.js` | Claude Code (a helper agent), in a session run by Member C | Hand-written JS, CSS and canvas | Yes: drafted by Claude Code; team review pending | Our own (MIT with the code) | Draft |
| Lesson diagrams (nested, flow, cycle, columns, grid, spectrum, stack) | `js/diagrams.js`, `css/lesson.css`; the words are in `js/content/` | Claude Code, in a session run by Member C | Built from page elements and CSS, no pictures | Yes: drafted by Claude Code; team review pending | Our own (CC BY-NC-SA 4.0 with the lessons) | Draft |
| Favicon and fallback still Ember | `assets/phoenix.svg` | Claude Code, in a session run by Member C | Hand-written SVG | Yes | Our own (MIT) | Draft |
| Old lesson 1.1 diagram (no longer shown) | `assets/diagrams/ai-family.svg` | Claude Code, in a session run by Member C | Hand-written SVG | Yes | Our own | Unused: delete or reuse |
| Old placeholder Ember (no longer shown) | `assets/ember-placeholder.svg` | Claude Code, in a session run by Member C | Hand-written SVG | Yes | Our own (MIT) | Unused: delete |

**Rules:** no TSA or school logo; nothing traced from any logo or from Duolingo's character; no stock photos. Fill in "Made by" with member letters, and "AI involved?" honestly, for example "Claude Code drafted the SVG; Member A redrew the wings and chose the colors."
