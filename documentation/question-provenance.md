# Question provenance

Where every quiz question came from. The References page shows totals under "How our questions were made."

## How the questions were made

- **All 84 questions (12 per module) were drafted by Claude Code (AI) for our team.** Claude Code also revised the first 56 questions' wording, explanations and source links on 2026-11-30.
- **The 28 newest questions (09 to 12 in each module) were drafted by Claude Code (AI) on 2026-11-30**, when the quiz grew from 5 questions to 10, so each bank grew from 8 to 12 and retakes still vary. To draft them, Claude Code read the public page of each cited source. That was an AI reading the page, not a teammate check, so the "checked by a teammate" column below still says "Not yet."
- **They are informed by the sources they cite.** Each question names one source and section, listed below. They are not taken from any question bank, test or published quiz. None is imported or adapted from another source's questions.
- **No teammate has opened the cited sources yet.** Every source in `js/sources.js` still has `checked: false`. Until a teammate opens a source and confirms it backs the keyed answer, the link between a question and its source is unconfirmed.
- **Student review is still pending.** Every question has `review: "draft"`. A question is final only after two teammates review it, rewrite it in their own words and confirm its source.

In the data, every question has `origin: "original-source-aligned"`. Here that means original wording drafted by Claude Code (AI) and aligned to a cited source. It doesn't mean a teammate wrote the question or has opened the source. The References page label for this origin, "Written by our team and backed by a source we opened," is not accurate yet and needs to change in `js/references-page.js`.

**The three kinds of origin we track:**

- **Imported:** used as published from a source whose license allows it. We record the source and license. (None so far.)
- **Adapted:** changed from a licensed source's question. We record the source, the license and what we changed. (None so far.)
- **Original, source-aligned:** new wording, backed by a cited source. We record who drafted it (so far, Claude Code), the source and the section.

Every correct answer must be defensible from its cited source.

## Totals

| Module | Questions | Imported | Adapted | Drafted by Claude Code (AI), source-aligned | Reviewed by 2 students |
|---|---|---|---|---|---|
| 1 How AI Works | 12 | 0 | 0 | 12 | 0 |
| 2 The AI Fluency Framework | 12 | 0 | 0 | 12 | 0 |
| 3 Delegation | 12 | 0 | 0 | 12 | 0 |
| 4 Description: Prompts and Context | 12 | 0 | 0 | 12 | 0 |
| 5 Discernment: Checking Quality | 12 | 0 | 0 | 12 | 0 |
| 6 Diligence: Safety and Ethics | 12 | 0 | 0 | 12 | 0 |
| 7 Frontier: Where AI Is Going | 12 | 0 | 0 | 12 | 0 |
| **Total** | **84** | **0** | **0** | **84** | **0** |

## Questions

Rewritten on 30 November 2026 so every question needs real understanding of its unit: precise concept questions whose wrong answers are neighbouring ideas from the same framework, short scenarios from school life (with the teacher's rule stated), and "exhibit" questions where you judge a practice prompt or AI reply labelled "Practice example written by our team, not a live AI." All 84 were drafted by Claude Code (AI). None has been checked or reviewed by a student yet.

| ID | Lesson | Type | Difficulty | Origin | Source and section | Source checked by a teammate? | Review |
|---|---|---|---|---|---|---|---|
| Q-FND-01 | 1.1 | Concept | Medium | Drafted by Claude Code (AI) | src-google-ml-intro: Types of ML systems: Generative AI | Not yet | Draft, student review pending |
| Q-FND-02 | 1.1 | Concept | Easy | Drafted by Claude Code (AI) | src-claude-glossary: Tokens | Not yet | Draft, student review pending |
| Q-FND-03 | 1.1 | Scenario | Hard | Drafted by Claude Code (AI) | src-claude-glossary: Temperature | Not yet | Draft, student review pending |
| Q-FND-04 | 1.1 | Exhibit | Medium | Drafted by Claude Code (AI) | src-aif-terms: AI Technical Concepts: Hallucination | Not yet | Draft, student review pending |
| Q-FND-05 | 1.2 | Exhibit | Easy | Drafted by Claude Code (AI) | src-claude-glossary: Pretraining | Not yet | Draft, student review pending |
| Q-FND-06 | 1.2 | Concept | Medium | Drafted by Claude Code (AI) | src-ouyang-2022: Abstract | Not yet | Draft, student review pending |
| Q-FND-07 | 1.2 | Concept | Hard | Drafted by Claude Code (AI) | src-aif-terms: AI Technical Concepts: Transformer architecture; Scaling laws | Not yet | Draft, student review pending |
| Q-FND-08 | 1.2 | Scenario | Medium | Drafted by Claude Code (AI) | src-anthropic-consumer-terms: What’s changing? | Not yet | Draft, student review pending |
| Q-FND-09 | 1.3 | Scenario | Medium | Drafted by Claude Code (AI) | src-claude-glossary: Context window | Not yet | Draft, student review pending |
| Q-FND-10 | 1.3 | Exhibit | Hard | Drafted by Claude Code (AI) | src-aif-course: Capabilities and limitations | Not yet | Draft, student review pending |
| Q-FND-11 | 1.3 | Scenario | Medium | Drafted by Claude Code (AI) | src-aif-terms: AI Technical Concepts: Knowledge cutoff date | Not yet | Draft, student review pending |
| Q-FND-12 | 1.3 | Scenario | Easy | Drafted by Claude Code (AI) | src-aif-terms: AI Technical Concepts: Bias | Not yet | Draft, student review pending |
| Q-FRM-01 | 2.1 | concept | easy | src-aif-terms: Core AI Fluency Framework Terms: AI Fluency | Drafted by Claude Code (AI) from a cited source (original-source-aligned) | Draft, student review pending |
| Q-FRM-02 | 2.1 | scenario | medium | src-aif-terms: Core AI Fluency Framework Terms: AI Fluency | Drafted by Claude Code (AI) from a cited source (original-source-aligned) | Draft, student review pending |
| Q-FRM-03 | 2.1 | exhibit (prompt) | medium | src-aif-course: Introduction to AI Fluency | Drafted by Claude Code (AI) from a cited source (original-source-aligned) | Draft, student review pending |
| Q-FRM-04 | 2.1 | scenario | hard | src-aif-course: Introduction to AI Fluency; Conclusion | Drafted by Claude Code (AI) from a cited source (original-source-aligned) | Draft, student review pending |
| Q-FRM-05 | 2.2 | concept | medium | src-aif-terms: Human-AI Interaction Modes: Automation; Agency | Drafted by Claude Code (AI) from a cited source (original-source-aligned) | Draft, student review pending |
| Q-FRM-06 | 2.2 | exhibit (chat) | easy | src-aif-terms: Human-AI Interaction Modes: Augmentation | Drafted by Claude Code (AI) from a cited source (original-source-aligned) | Draft, student review pending |
| Q-FRM-07 | 2.2 | scenario | medium | src-aif-terms: Human-AI Interaction Modes: Agency; Core AI Fluency Framework Terms: Diligence (Deployment Diligence) | Drafted by Claude Code (AI) from a cited source (original-source-aligned) | Draft, student review pending |
| Q-FRM-08 | 2.2 | scenario | hard | src-aif-terms: Core AI Fluency Framework Terms: Delegation (Task Delegation); Human-AI Interaction Modes | Drafted by Claude Code (AI) from a cited source (original-source-aligned) | Draft, student review pending |
| Q-FRM-09 | 2.3 | concept | easy | src-aif-terms: Core AI Fluency Framework Terms: Description (Performance Description) | Drafted by Claude Code (AI) from a cited source (original-source-aligned) | Draft, student review pending |
| Q-FRM-10 | 2.3 | concept | hard | src-aif-terms: Core AI Fluency Framework Terms: Discernment (Product Discernment); Diligence (Deployment Diligence) | Drafted by Claude Code (AI) from a cited source (original-source-aligned) | Draft, student review pending |
| Q-FRM-11 | 2.3 | exhibit (reply) | medium | src-aif-terms: Core AI Fluency Framework Terms: Discernment (Process Discernment) | Drafted by Claude Code (AI) from a cited source (original-source-aligned) | Draft, student review pending |
| Q-FRM-12 | 2.3 | scenario | medium | src-aif-course: The Description-Discernment loop | Drafted by Claude Code (AI) from a cited source (original-source-aligned) | Draft, student review pending |
| Q-DEL-01 | 3.1 | Concept | Medium | src-aif-terms: Core AI Fluency Framework Terms: Delegation (Problem Awareness); Description (Product Description) | Drafted by Claude Code (AI), source-aligned (original-source-aligned) | Draft, student review pending |
| Q-DEL-02 | 3.1 | Scenario | Easy | src-aif-terms: Core AI Fluency Framework Terms: Delegation (Problem Awareness) | Drafted by Claude Code (AI), source-aligned (original-source-aligned) | Draft, student review pending |
| Q-DEL-03 | 3.1 | Exhibit (prompt) | Medium | src-claude-education: Learning mode | Drafted by Claude Code (AI), source-aligned (original-source-aligned) | Draft, student review pending |
| Q-DEL-04 | 3.1 | Scenario | Easy | src-aif-students: AI as a learning partner | Drafted by Claude Code (AI), source-aligned (original-source-aligned) | Draft, student review pending |
| Q-DEL-05 | 3.2 | Concept | Hard | src-aif-terms: Core AI Fluency Framework Terms: Delegation (Platform Awareness); Diligence (Creation Diligence) | Drafted by Claude Code (AI), source-aligned (original-source-aligned) | Draft, student review pending |
| Q-DEL-06 | 3.2 | Scenario | Medium | src-aif-terms: AI Technical Concepts: Context window; Knowledge cutoff date | Drafted by Claude Code (AI), source-aligned (original-source-aligned) | Draft, student review pending |
| Q-DEL-07 | 3.2 | Exhibit (chat) | Medium | src-aif-terms: AI Technical Concepts: Knowledge cutoff date; Hallucination | Drafted by Claude Code (AI), source-aligned (original-source-aligned) | Draft, student review pending |
| Q-DEL-08 | 3.2 | Scenario | Medium | src-claude-research: Google Workspace | Drafted by Claude Code (AI), source-aligned (original-source-aligned) | Draft, student review pending |
| Q-DEL-09 | 3.3 | Concept | Easy | src-aif-terms: Core AI Fluency Framework Terms: Delegation (Task Delegation); Human-AI Interaction Modes | Drafted by Claude Code (AI), source-aligned (original-source-aligned) | Draft, student review pending |
| Q-DEL-10 | 3.3 | Concept | Medium | src-aif-terms: Core AI Fluency Framework Terms: Delegation (Task Delegation) | Drafted by Claude Code (AI), source-aligned (original-source-aligned) | Draft, student review pending |
| Q-DEL-11 | 3.3 | Scenario | Hard | src-aif-terms: Core AI Fluency Framework Terms: Delegation (Task Delegation); Diligence (Creation Diligence) | Drafted by Claude Code (AI), source-aligned (original-source-aligned) | Draft, student review pending |
| Q-DEL-12 | 3.3 | Exhibit (reply) | Hard | src-aif-terms: Core AI Fluency Framework Terms: Delegation (Task Delegation) | Drafted by Claude Code (AI), source-aligned (original-source-aligned) | Draft, student review pending |
| Q-DES-01 | 4.1 | concept | medium | src-aif-terms: Core AI Fluency Framework Terms: Description (Process Description) | Drafted by Claude Code (AI) from a cited source | Not yet | Draft, student review pending |
| Q-DES-02 | 4.1 | scenario | easy | src-claude-prompting: Be clear and direct | Drafted by Claude Code (AI) from a cited source | Not yet | Draft, student review pending |
| Q-DES-03 | 4.1 | exhibit | easy | src-claude-prompting: Be clear and direct | Drafted by Claude Code (AI) from a cited source | Not yet | Draft, student review pending |
| Q-DES-04 | 4.1 | scenario | medium | src-aif-terms: Core AI Fluency Framework Terms: Description (Performance Description) | Drafted by Claude Code (AI) from a cited source | Not yet | Draft, student review pending |
| Q-DES-05 | 4.2 | concept | easy | src-aif-terms: Prompt Engineering Concepts: Think-first approach | Drafted by Claude Code (AI) from a cited source | Not yet | Draft, student review pending |
| Q-DES-06 | 4.2 | exhibit | hard | src-claude-prompting: Use examples effectively | Drafted by Claude Code (AI) from a cited source | Not yet | Draft, student review pending |
| Q-DES-07 | 4.2 | scenario | medium | src-zheng-personas: Abstract | Drafted by Claude Code (AI) from a cited source | Not yet | Draft, student review pending |
| Q-DES-08 | 4.2 | scenario | medium | src-claude-prompting: Add context to improve performance | Drafted by Claude Code (AI) from a cited source | Not yet | Draft, student review pending |
| Q-DES-09 | 4.3 | concept | medium | src-context-engineering: Context engineering vs. prompt engineering | Drafted by Claude Code (AI) from a cited source | Not yet | Draft, student review pending |
| Q-DES-10 | 4.3 | concept | hard | src-liu-lost-middle: Abstract | Drafted by Claude Code (AI) from a cited source | Not yet | Draft, student review pending |
| Q-DES-11 | 4.3 | scenario | medium | src-claude-code-practices: Steer the session | Drafted by Claude Code (AI) from a cited source | Not yet | Draft, student review pending |
| Q-DES-12 | 4.3 | exhibit | hard | src-claude-prompting: Long context prompting | Drafted by Claude Code (AI) from a cited source | Not yet | Draft, student review pending |
| Q-DIS-01 | 5.1 | concept | easy | src-aif-terms: Core AI Fluency Framework Terms: Discernment (Product Discernment) | Drafted by Claude Code (AI), original-source-aligned | Draft, student review pending |
| Q-DIS-02 | 5.1 | exhibit | medium | src-mla-genai: Example 5: Citing Secondary Sources Used by an AI Tool | Drafted by Claude Code (AI), original-source-aligned | Draft, student review pending |
| Q-DIS-03 | 5.1 | scenario | medium | src-aif-terms: AI Technical Concepts: Hallucination; Knowledge cutoff date | Drafted by Claude Code (AI), original-source-aligned | Draft, student review pending |
| Q-DIS-04 | 5.2 | exhibit | medium | src-aif-terms: Core AI Fluency Framework Terms: Discernment (Process Discernment) | Drafted by Claude Code (AI), original-source-aligned | Draft, student review pending |
| Q-DIS-05 | 5.2 | scenario | hard | src-anthropic-cot-faithfulness: Reasoning models don’t always say what they think (main findings) | Drafted by Claude Code (AI), original-source-aligned | Draft, student review pending |
| Q-DIS-06 | 5.2 | concept | easy | src-aif-course: A closer look at Discernment (product and process discernment) | Drafted by Claude Code (AI), original-source-aligned | Draft, student review pending |
| Q-DIS-07 | 5.3 | concept | medium | src-aif-course: A closer look at Description (performance description); A closer look at Discernment (performance discernment) | Drafted by Claude Code (AI), original-source-aligned | Draft, student review pending |
| Q-DIS-08 | 5.3 | scenario | medium | src-sharma-sycophancy: 3.4 AI assistant responses sometimes mimic user mistakes | Drafted by Claude Code (AI), original-source-aligned | Draft, student review pending |
| Q-DIS-09 | 5.3 | scenario | medium | src-sharma-sycophancy: 3.2 AI assistants can be easily swayed | Drafted by Claude Code (AI), original-source-aligned | Draft, student review pending |
| Q-DIS-10 | 5.4 | exhibit | easy | src-aif-course: The Description-Discernment loop | Drafted by Claude Code (AI), original-source-aligned | Draft, student review pending |
| Q-DIS-11 | 5.4 | scenario | hard | src-claude-prompting: Be clear and direct | Drafted by Claude Code (AI), original-source-aligned | Draft, student review pending |
| Q-DIS-12 | 5.4 | concept | hard | src-claude-prompting: Add context to improve performance | Drafted by Claude Code (AI), original-source-aligned | Draft, student review pending |
| Q-DIL-01 | 6.1 | concept | medium | Drafted by Claude Code (AI) | src-aif-terms: Core AI Fluency Framework Terms: Diligence (Creation Diligence); Delegation (Platform Awareness) | Not yet | Draft, student review pending |
| Q-DIL-02 | 6.1 | scenario | hard | Drafted by Claude Code (AI) | src-owasp-excessive-agency: Prevention and Mitigation Strategies: Minimize extension permissions; Require user approval | Not yet | Draft, student review pending |
| Q-DIL-03 | 6.1 | exhibit | medium | Drafted by Claude Code (AI) | src-aif-terms: Core AI Fluency Framework Terms: Diligence (Creation Diligence) | Not yet | Draft, student review pending |
| Q-DIL-04 | 6.1 | scenario | easy | Drafted by Claude Code (AI) | src-nist-least-privilege: Definition | Not yet | Draft, student review pending |
| Q-DIL-05 | 6.2 | concept | medium | Drafted by Claude Code (AI) | src-mla-genai: Opening guidance: when to cite AI content and when to acknowledge other uses; Using the MLA Template: Author | Not yet | Draft, student review pending |
| Q-DIL-06 | 6.2 | scenario | medium | Drafted by Claude Code (AI) | src-aif-course: A closer look at Diligence (transparency diligence) | Not yet | Draft, student review pending |
| Q-DIL-07 | 6.2 | exhibit | hard | Drafted by Claude Code (AI) | src-aif-course: A closer look at Diligence (exercise: draft your diligence statement) | Not yet | Draft, student review pending |
| Q-DIL-08 | 6.2 | scenario | easy | Drafted by Claude Code (AI) | src-aif-terms: Core AI Fluency Framework Terms: Diligence (Transparency Diligence) | Not yet | Draft, student review pending |
| Q-DIL-09 | 6.3 | concept | medium | Drafted by Claude Code (AI) | src-c2pa-faq: What happens if C2PA metadata is stripped from the media it represents? | Not yet | Draft, student review pending |
| Q-DIL-10 | 6.3 | exhibit | easy | Drafted by Claude Code (AI) | src-aif-terms: AI Technical Concepts: Bias | Not yet | Draft, student review pending |
| Q-DIL-11 | 6.3 | scenario | medium | Drafted by Claude Code (AI) | src-dig-lateral-reading: Lateral Reading vs. Vertical Reading | Not yet | Draft, student review pending |
| Q-DIL-12 | 6.3 | concept | hard | Drafted by Claude Code (AI) | src-eu-ai-act: Article 50: Transparency obligations for providers and deployers; Article 3(4): Definition of deployer | Not yet | Draft, student review pending |
| Q-FRO-01 | 7.1 | Scenario | Medium | src-lewis-rag: Section 4.5, Index hot-swapping | Drafted by Claude Code (AI) (original-source-aligned) | Draft, student review pending |
| Q-FRO-02 | 7.1 | Exhibit (prompt) | Easy | src-claude-prompting: Long context prompting (ground responses in quotes) | Drafted by Claude Code (AI) (original-source-aligned) | Draft, student review pending |
| Q-FRO-03 | 7.1 | Scenario | Medium | src-magesh-legal: Section 6.3, A typology of legal RAG errors (naive retrieval) | Drafted by Claude Code (AI) (original-source-aligned) | Draft, student review pending |
| Q-FRO-04 | 7.1 | Concept | Hard | src-magesh-legal: Sections 4.1–4.4 (correctness, groundedness and hallucination) | Drafted by Claude Code (AI) (original-source-aligned) | Draft, student review pending |
| Q-FRO-05 | 7.2 | Concept | Hard | src-anthropic-agents: What are agents?; Building blocks, workflows, and agents | Drafted by Claude Code (AI) (original-source-aligned) | Draft, student review pending |
| Q-FRO-06 | 7.2 | Concept | Easy | src-anthropic-agents: Building blocks, workflows, and agents: Agents | Drafted by Claude Code (AI) (original-source-aligned) | Draft, student review pending |
| Q-FRO-07 | 7.2 | Scenario | Medium | src-anthropic-agents: Building blocks, workflows, and agents: Agents | Drafted by Claude Code (AI) (original-source-aligned) | Draft, student review pending |
| Q-FRO-08 | 7.2 | Exhibit (chat) | Medium | src-anthropic-agents: Building blocks, workflows, and agents: Agents | Drafted by Claude Code (AI) (original-source-aligned) | Draft, student review pending |
| Q-FRO-09 | 7.3 | Concept | Easy | src-google-genui: Opening paragraphs; Opportunities ahead | Drafted by Claude Code (AI) (original-source-aligned) | Draft, student review pending |
| Q-FRO-10 | 7.3 | Scenario | Hard | src-bastani-guardrails: Abstract | Drafted by Claude Code (AI) (original-source-aligned) | Draft, student review pending |
| Q-FRO-11 | 7.3 | Exhibit (reply) | Medium | src-park-generative-agents: Abstract | Drafted by Claude Code (AI) (original-source-aligned) | Draft, student review pending |
| Q-FRO-12 | 7.3 | Scenario | Medium | src-weiser-ubicomp: p. 104 (social issues and privacy) | Drafted by Claude Code (AI) (original-source-aligned) | Draft, student review pending |

### Check these first

The drafting agents flagged these as the least certain. A teammate should open the source and confirm each one before submitting.

- **Q-FND-08**: one wrong answer explains memory features, which the cited terms update doesn't cover.
- **Q-FND-10**: the cited course section's coverage of reasoning slips is unconfirmed.
- **Q-FRM-04 and Q-FRM-07**: these rest mainly on the lessons; the source PDFs couldn't be read.
- **Q-DEL-08, Q-DEL-10, Q-DEL-11 and Q-DEL-12**: the "human-led / AI-assisted / not appropriate" labels come from our lesson, not the cited cheat sheet.
- **Q-DES-01, Q-DES-04 and Q-DES-05**: these follow the lesson's definitions; the cited PDF couldn't be read.
- **Q-DES-06**: the Civil War flashcard facts are simplified.
- **Q-DIS-03 and Q-DIS-11**: the support is indirect.
- **Lesson 5.4 (not a question)**: it credits the course for a four-part feedback pattern and a "change approach after two failed tries" rule, and the course's public pages contain neither. Check the lesson text.
- **Q-DIL-05**: the MLA section name is a guess.
- **Q-DIL-12**: it cites EU AI Act Articles 50 and 3(4) from memory.
- **Q-FRO-02, Q-FRO-04 and Q-FRO-10**: confirm the cited passages.
- **Q-FRO-12**: Weiser's page number is unconfirmed.
