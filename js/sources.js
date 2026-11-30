// sources.js: every source the lessons and quiz questions cite, in APA 7th
// edition. Owner: Member C. The References page and each lesson's Finish card
// read this list; lessons and questions point to entries by id.
//
// Each entry prints as: lead + " " + title (in italics) + tail + " " + url.
// "modules" lists the module numbers that use the source.
// "checked" stays false until a teammate opens the source and confirms it says
// what our lessons claim. Record the date and member letter in
// documentation/source-register.md, then set it to true.
// IDs match documentation/source-register.md.

// DRAFT: rewrite in our own words
const SOURCES = [
  {
    id: "src-aif-course",
    lead: "Dakan, R., Feller, J., & Anthropic. (2025).",
    title: "AI fluency: Framework and foundations",
    tail: " [Online course]. Claude Academy.",
    url: "https://academy.claude.com/courses/ai-fluency-framework-foundations",
    modules: [1, 2, 3, 4, 5],
    checked: false
  },
  {
    id: "src-aif-framework",
    lead: "Dakan, R., Feller, J., & Anthropic. (2025).",
    title: "The AI fluency framework",
    tail: " [Fact sheet]. Anthropic.",
    url: "https://www-cdn.anthropic.com/334975cdec18f744b4fa511dc8518bd8d119d29d.pdf",
    modules: [2, 3, 4, 5],
    checked: false
  },
  {
    id: "src-aif-terms",
    lead: "Dakan, R., Feller, J., & Anthropic. (2025).",
    title: "AI fluency: Key terminology cheat sheet",
    tail: " [Fact sheet]. Anthropic.",
    url: "https://www-cdn.anthropic.com/4286688a2f9d88c74d98f740778a9fc81fb18ba7.pdf",
    modules: [1, 3, 4, 5, 7],
    checked: false
  },
  {
    id: "src-aif-students",
    lead: "Dakan, R., Feller, J., & Anthropic. (2025).",
    title: "AI fluency for students",
    tail: " [Online course]. Claude Academy.",
    url: "https://academy.claude.com/courses/ai-fluency-for-students",
    modules: [1, 2, 3, 4, 5],
    checked: false
  },
  {
    id: "src-claude-101",
    lead: "Anthropic. (n.d.).",
    title: "Claude 101",
    tail: " [Online course]. Anthropic Academy.",
    url: "https://anthropic.skilljar.com/claude-101",
    modules: [2],
    checked: false
  },
  {
    id: "src-claude-prompting",
    lead: "Anthropic. (n.d.).",
    title: "Prompting best practices",
    tail: ". Claude Platform Docs.",
    url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices",
    modules: [3],
    checked: false
  },
  {
    id: "src-openai-academy",
    lead: "OpenAI. (2026, June 12).",
    title: "New OpenAI Academy courses for the next era of work",
    tail: ".",
    url: "https://openai.com/index/academy-courses-applying-ai-at-work",
    modules: [2],
    checked: false
  },
  {
    id: "src-google-ai-essentials",
    lead: "Google. (n.d.).",
    title: "Google AI essentials",
    tail: " [Online course]. Grow with Google.",
    url: "https://grow.google/ai-essentials",
    modules: [1],
    checked: false
  },
  {
    id: "src-oecd-ai-literacy",
    lead: "OECD & European Commission. (2026).",
    title: "Empowering learners for the age of AI: An AI literacy framework for primary and secondary education",
    tail: ". OECD Publishing.",
    url: "https://doi.org/10.1787/65cd27d4-en",
    modules: [1, 2, 3, 4, 5],
    checked: false
  },
  {
    id: "src-dayofai",
    lead: "Day of AI. (n.d.).",
    title: "Curriculum",
    tail: ".",
    url: "https://dayofai.org/curriculum-resources",
    modules: [1, 2, 3, 4, 5],
    checked: false
  },
  {
    id: "src-codeai",
    lead: "CodeAI. (n.d.).",
    title: "AI foundations",
    tail: " [Curriculum].",
    url: "https://code.org/en-US/curriculum/artificial-intelligence-foundations",
    modules: [1],
    checked: false
  },
  {
    id: "src-cs-education",
    lead: "Common Sense Media. (n.d.).",
    title: "AI literacy lessons for grades K–12",
    tail: ". Common Sense Education.",
    url: "https://www.commonsense.org/education/collections/ai-literacy-lessons-for-grades-k-12",
    modules: [1, 2, 3, 4, 5],
    checked: false
  }
];
