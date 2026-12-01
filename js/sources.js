// sources.js: every source the lessons and quiz questions cite, in APA 7th
// edition. Owner: Member C. The References page and each lesson's Finish card
// read this list; lessons and questions point to entries by id.
//
// Each entry prints as: lead + " " + title (in italics) + tail + " " + url.
// "modules" lists the module numbers that use the source.
// "checked" stays false until a teammate opens the source and confirms it says
// what our lessons claim. Record the date and member letter in
// documentation/source-register.md, then set it to true.
// "linkCheck" records an automated test that the link loads. It is not a
// teammate check, so it never changes "checked".
// IDs match documentation/source-register.md.

// DRAFT: rewrite in our own words
const SOURCES = [
  {
    id: "src-aif-course",
    lead: "Dakan, R., Feller, J., & Anthropic. (2025).",
    title: "AI fluency: Framework and foundations",
    tail: " [Online course]. Claude Academy.",
    url: "https://academy.claude.com/courses/ai-fluency-framework-foundations",
    modules: [1, 2, 3, 4, 5, 6],
    checked: false,
    linkCheck: { status: "ok", date: "2026-11-30", by: "automated (Claude Code)" }
  },
  {
    id: "src-aif-framework",
    lead: "Dakan, R., Feller, J., & Anthropic. (2025).",
    title: "The AI fluency framework",
    tail: " [Fact sheet]. Anthropic.",
    url: "https://assets.claude.com/334975cdec18f744b4fa511dc8518bd8d119d29d.pdf",
    modules: [2, 7],
    checked: false,
    linkCheck: { status: "ok", date: "2026-11-30", by: "automated (Claude Code)", note: "The old www-cdn.anthropic.com link redirected here, so the URL was updated." }
  },
  {
    id: "src-aif-terms",
    lead: "Dakan, R., Feller, J., & Anthropic. (2025).",
    title: "AI fluency: Key terminology cheat sheet",
    tail: " [Fact sheet]. Anthropic.",
    url: "https://assets.claude.com/4286688a2f9d88c74d98f740778a9fc81fb18ba7.pdf",
    modules: [1, 2, 3, 4, 5, 6, 7],
    checked: false,
    linkCheck: { status: "ok", date: "2026-11-30", by: "automated (Claude Code)", note: "The old www-cdn.anthropic.com link redirected here, so the URL was updated." }
  },
  {
    id: "src-aif-students",
    lead: "Dakan, R., Feller, J., & Anthropic. (2025).",
    title: "AI fluency for students",
    tail: " [Online course]. Claude Academy.",
    url: "https://academy.claude.com/courses/ai-fluency-for-students",
    modules: [2, 3, 5, 6],
    checked: false,
    linkCheck: { status: "ok", date: "2026-11-30", by: "automated (Claude Code)" }
  },
  {
    id: "src-claude-101",
    lead: "Anthropic. (n.d.).",
    title: "Claude 101",
    tail: " [Online course]. Anthropic Academy.",
    url: "https://anthropic.skilljar.com/claude-101",
    modules: [],
    checked: false,
    linkCheck: { status: "ok", date: "2026-11-30", by: "automated (Claude Code)" }
  },
  {
    id: "src-claude-prompting",
    lead: "Anthropic. (n.d.).",
    title: "Prompting best practices",
    tail: ". Claude Platform Docs.",
    url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices",
    modules: [4],
    checked: false,
    linkCheck: { status: "ok", date: "2026-11-30", by: "automated (Claude Code)" }
  },
  {
    id: "src-openai-academy",
    lead: "OpenAI. (2026, June 12).",
    title: "New OpenAI Academy courses for the next era of work",
    tail: ".",
    url: "https://openai.com/index/academy-courses-applying-ai-at-work/",
    modules: [],
    checked: false,
    linkCheck: { status: "ok", date: "2026-11-30", by: "automated (Claude Code)", note: "The link without the final slash redirected here, so the URL was updated." }
  },
  {
    id: "src-google-ai-essentials",
    lead: "Google. (n.d.).",
    title: "Google AI essentials",
    tail: " [Online course]. Grow with Google.",
    url: "https://grow.google/ai-essentials",
    modules: [],
    checked: false,
    linkCheck: { status: "ok", date: "2026-11-30", by: "automated (Claude Code)" }
  },
  {
    id: "src-oecd-ai-literacy",
    lead: "OECD & European Commission. (2026).",
    title: "Empowering learners for the age of AI: An AI literacy framework for primary and secondary education",
    tail: ". OECD Publishing.",
    url: "https://doi.org/10.1787/65cd27d4-en",
    modules: [],
    checked: false,
    linkCheck: { status: "redirect", date: "2026-11-30", by: "automated (Claude Code)", note: "The DOI opens a Crossref page listing two copies: the OECD page (which blocks automated checks) and ailiteracyframework.org. Keep the DOI." }
  },
  {
    id: "src-dayofai",
    lead: "Day of AI. (n.d.).",
    title: "Curriculum",
    tail: ".",
    url: "https://dayofai.org/curriculum-resources",
    modules: [],
    checked: false,
    linkCheck: { status: "ok", date: "2026-11-30", by: "automated (Claude Code)" }
  },
  {
    id: "src-codeai",
    lead: "CodeAI. (n.d.).",
    title: "AI foundations",
    tail: " [Curriculum].",
    url: "https://code.org/en-US/curriculum/artificial-intelligence-foundations",
    modules: [],
    checked: false,
    linkCheck: { status: "ok", date: "2026-11-30", by: "automated (Claude Code)" }
  },
  {
    id: "src-cs-education",
    lead: "Common Sense Media. (n.d.).",
    title: "AI literacy lessons for grades K–12",
    tail: ". Common Sense Education.",
    url: "https://www.commonsense.org/education/collections/ai-literacy-lessons-for-grades-k-12",
    modules: [],
    checked: false,
    linkCheck: { status: "ok", date: "2026-11-30", by: "automated (Claude Code)" }
  },
  // Used by the Toolkit's Cite AI helper (APA format). Not cited by a lesson yet, so "modules" is empty.
  {
    id: "src-apa-genai",
    lead: "McAdoo, T., Denneny, S., & Lee, C. (2025, September 9).",
    title: "Citing generative AI in APA Style: Part 1—Reference formats",
    tail: ". APA Style.",
    url: "https://apastyle.apa.org/blog/cite-generative-ai-references",
    modules: [],
    checked: false,
    linkCheck: { status: "blocked", date: "2026-11-30", by: "automated (Claude Code)", note: "The live page answers 200 but shows automated readers a bot check instead of the post, so its text was read from the Internet Archive copy of 2026-11-23. A teammate should open it in a normal browser." }
  }
];
