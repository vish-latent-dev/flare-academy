# Test log

We log every test we actually run: the date, the test, the browser or device, the result and who ran it. We never log a test we didn't run.

## The tests

| Test | What we do | What should happen |
|---|---|---|
| T1 Direct link | Open `module.html?id=foundations&step=quiz` in a new tab, then refresh | The quiz page loads both times |
| T2 Bad link | Open `module.html?id=xyz` | A friendly message with links to the Learning Hub |
| T3 XP once | Finish lesson 1.1, refresh, finish it again | XP stays at 10 |
| T4 Unanswered quiz | Check 9 of the 10 questions, then try to finish | Finish quiz doesn't appear until all 10 are checked; nothing is scored |
| T5 Best score | Score 10 of 10, then retake and score 6 of 10 | Best score stays 10; XP doesn't change |
| T6 Refresh mid-quiz | Answer 2 questions, then refresh | Same 10 questions and the same 2 answers |
| T7 Reset | Press Reset then Cancel; press Reset then Confirm | Cancel keeps everything; Confirm clears only this site's data |
| T8 Saving blocked | Open the site in a private window that blocks storage | A banner appears; lessons still work for the visit |
| T9 Damaged save | In the console, set the saved record to `{bad` and reload | A "starting fresh" message and no crash |
| T10 Copy fails | Block clipboard access, then press Copy Prompt | The text is selected with "Press Ctrl+C or Cmd+C" |
| T11 Typed code | Type `<b>hi</b>` into Prompt Studio and build | It shows as plain text, not bold |
| T12 Keyboard only | Finish Module 1 without a mouse | Every step is reachable and focus is always visible |
| T13 Reduced motion | Turn on the device's reduced-motion setting and answer a question | Ember swaps poses with a fade; nothing bounces |
| T14 Ember placement | On a 360 px wide phone, open a quiz | Ember never covers a question, an answer or a button |
| T15 Browsers | Run T1, T3 and T12 in Chrome, Edge, Firefox and on a phone | Same results everywhere |
| T16 Key Idea Arc | Open any lesson and time the first interaction | A tap is possible within 10 seconds; Continue explains why it's disabled |

## Results

| Date | Test | Browser or device | Result | Who |
|---|---|---|---|---|
| | | | | |
