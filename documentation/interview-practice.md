# Interview practice

The semifinal interview lasts up to 10 minutes. Judges score Knowledge (×2), Articulation, Delivery and Engagement (rating form, p. 400). These are practice questions Claude Code (AI) drafted for the team. Answer them in your own words. Don't memorize a script, and never claim you wrote something an AI drafted.

## How to practise

- Run the full 10 minutes with a timer. One person plays the judge and asks questions out of order.
- Each member takes the questions about their own files first, then swaps.
- After each run, write down one answer that was vague and fix it before the next run.

## The project and the theme

1. In one sentence, what is Flare Academy, and who is it for?
2. How does your site meet the three required learning sections: fundamentals, tools and techniques, and ethics? Point to the units.
3. Why did you build the course around the four AI Fluency skills? Who created that framework, and what does its license let you do?
4. What does "demystify AI" mean on your site? Show one lesson that does it.
5. What's the one idea you most want a student to leave with?

## Design process

6. Walk us through your process from the theme to the live site. What did you research first?
7. Name one design you threw away, and why.
8. How did you test the site with real users? What did you change because of it? (Answer only with tests you really ran.)
9. How did you decide what XP, streaks and Ember reward? How do you stop gamification from rewarding clicking instead of learning?
10. Why does Ember only become a Phoenix when the whole course is finished?

## Code (Knowledge ×2)

11. Your site uses no frameworks. Why plain HTML, CSS and JavaScript?
12. Where is a student's progress stored? What happens if that record gets damaged? (`storage.js`: one record, repaired field by field, and a damaged copy kept.)
13. Why can't finishing a lesson twice earn XP twice? (`progress.js` recalculates XP from lists of finished work, and the lists never hold duplicates.)
14. How does a quiz pick its 10 questions from a bank of 12, and why does a retake differ? When the quiz grew from 5 questions to 10, why didn't anyone's saved pass get lost? (`quiz.js`, `drawQuiz`; `storage.js`, `upgradeQuizScores`.)
15. Show us where you prevent typed text from becoming code. (`textContent`, never `innerHTML`; test T11.)
16. What does `tools/check-site.cjs` check, and when do you run it?
17. How does the site work on a phone? Show the layout change.
18. How did you make the site usable with only a keyboard, and with reduced motion?

## Using AI responsibly (your own project)

19. How did you use AI to build this site? What did you keep, change and reject? (Use the AI-use log.)
20. Which parts did Claude Code draft, and how did you check them?
21. How do you know your lessons are accurate? Name one claim you checked against its source. (Only sources you really opened.)
22. The site never runs a live AI. Why, and how do you label the made-up AI answers?
23. What would you do if a source you cite turned out to be wrong?

## Quick-fire checks a judge might try

- "Open the References page. Where is the Copyright Checklist?"
- "Show me what happens at a broken address." (`404.html`, and `module.html?id=xyz`)
- "Turn on reduced motion. What changes?"
- "Clear your progress. What exactly gets deleted?"

## Questions to ask yourselves before the interview

- Can every member explain every file they own, line by line?
- Can we each say, in one sentence, what AI did on this project and what we did?
- Is anything on the site something we can't explain? If so, cut it or learn it.
