# Rubric-to-evidence checklist

For each line of the official rating form, this lists where a judge would find the evidence on our site, and its honest status today. Claude Code (AI) drafted this list for the team on 30 November 2026. "Done" means the evidence exists in the site. It doesn't mean a judge will agree. Every "Team" item can only be done by a student.

## Which rules we checked, and when

| Document | Version | Where we read it | What it says that matters here |
|---|---|---|---|
| HS Webmaster event guide | 2027 & 2028 National TSA Conferences guide, pp. 397–402 | The PDF in our private team kit, read 30 Nov 2026 | Reference page needs 4 items (listed below). Works in the latest Edge, Firefox and Chrome. No website builders or CMS. Any framework must be named on the reference page. Must be reachable 24/7 with no login. 10-minute interview. |
| Webmaster rating form | Same guide, pp. 399–401 | Same | 150 points for the website, 50 for the interview. A rules violation costs 20%. |
| HS General Rules | The version in our team kit; tsaweb.org lists "HS General Rules (Updated: 9/28/2026)" | The PDF, plus the TSA Competition Updates page, read 30 Nov 2026 | GenAI is allowed with the Resources and AI Reflection form. The 9/28/2026 update changed only the display size (to 15" x 2.5' x 4'). The Competition Updates page lists no Webmaster changes. |
| 2027 Webmaster theme | TSA Themes & Problems page, read 30 Nov 2026 | tsaweb.org | An "Artificial Intelligence (AI) learning portal" for high school students (grades 9–12), to "demystify AI". It needs at least three learning sections (fundamental concepts, practical tools and techniques, ethical use) and gamification and progress tracking. |
| Intraschool requirements | The PDF in our team kit | Read 30 Nov 2026 | **Webmaster isn't listed in this PDF, and the PDF gives no dates.** |

**Deadlines.** The national entry is due "by 11:59pm ET on a designated date mid-May" (guide, p. 397). The exact day isn't in the guide. **We couldn't verify the intraschool deadline** (30 November 2026, as the team was told) from any official document we have. Confirm it with the chapter advisor.

**Not checked:** the 2027 & 2028 Forms Appendix itself (we have copies of the two forms in the team kit, but not the appendix page), any state-level rules, and our school's own rules.

## Go / No-Go

| Requirement | Evidence | Status |
|---|---|---|
| A URL that is accessible and functional | GitHub Pages: `index.html` at the root | **Team:** push the current version, then open the live URL on a phone over cellular data |
| No login or password | The site has no accounts at all | Done |

## Preliminary website (150 points)

| Criterion | Where a judge sees it | Status |
|---|---|---|
| **Theme (×2):** an AI learning portal for grades 9–12 | `home.html` hero and course: 7 units, 22 lessons, all on AI | Done |
| **Theme Challenges (×3):** at least three sections covering fundamentals, tools and techniques, and ethics, plus gamification and progress tracking | Fundamentals: Unit 1, How AI Works. Tools and techniques: Units 2–4 (the framework, Delegation, Description). Ethics: Units 5–6 (Discernment, Diligence). Gamification: XP, streak, daily goals, feathers, Ember's five stages (`learn.html`, `progress.html`). Extras: Toolkit, Try-it engines | Built. Content still marked DRAFT (**Team:** rewrite) |
| **Content (×2):** original, matches the purpose | Lessons drafted by AI from cited sources, each marked DRAFT | **Team:** rewrite in your own words and remove every DRAFT marker (`node tools/check-site.cjs` counts them) |
| **Layout and Navigation (×2)** | App sidebar (desktop) and tab bar (phone); "Up next" on the path; Outline inside lessons | Done (Chrome only). **Team:** test with students using `user-test-script.md` |
| **Graphics and Color (×2)** | Ember art, path nodes, diagrams, solid colour tokens | Done. **Team:** confirm the image tool and license for Ember and the logo in `asset-register.md` |
| **Function and Compatibility (×1):** no broken links or images; works in major browsers and on mobile | `tools/check-site.cjs` link check (0 broken local links); Chrome sweep at 1280 and 390 px with no errors | Chrome only. **Team:** run tests T1–T16 in Edge, Firefox, Safari and on a phone, and log them in `test-log.md` |
| **Spelling and Grammar (×1)** | All pages | **Team:** proofread after the rewrite |
| **Reference Page (×1):** all 4 items | `references.html` | 1. Sources list: done (45 in `sources.js`, none checked yet by a student). 2. Written permission for copyrighted material: the page says we use none. **Team:** confirm that's true, especially for the Ember art. 3. Student Copyright Checklist PDF (1 page max): **Team:** not done. 4. Resources and AI Reflection PDF (4 pages max): **Team:** not done |
| **Resources and AI Reflection (×1)** | The official form, written by students from `ai-use-log.md` | **Team:** not done. Use the official form only; never a made-up replacement |
| **Framework disclosure (rule G)** | `references.html`, Technology used: "No frameworks" | Done |
| **No CMS or builder (rule H)** | Hand-written HTML, CSS and JS | Done |

## Semifinal interview (50 points)

| Criterion | How to prepare | Status |
|---|---|---|
| Knowledge (×2) | Each member explains their files using `code-guide.md` and `student-code-guide.md`. Be honest about what Claude Code drafted | **Team** |
| Articulation (×1) | Practise the design process story: research, plan, build, test, change | **Team:** `interview-practice.md` |
| Delivery (×1) | Timed 10-minute run-throughs | **Team** |
| Engagement (×1) | Every member answers at least two kinds of question | **Team** |

## Honesty checks before submitting

- [ ] `node tools/check-site.cjs` shows 0 FAIL and 0 DRAFT markers.
- [ ] Every source with `checked: true` was opened by a student, with the date in `source-register.md`.
- [ ] Every quiz question with `review: "approved"` was reviewed by two students.
- [ ] Nothing says students wrote code that Claude Code drafted. The AI-use log and the Reflection say what AI did.
- [ ] Only the team ID appears: no names, school, county, city, state or school logo.
- [ ] Both official forms are filled in, signed where the form asks, and linked as PDFs from the References page.
