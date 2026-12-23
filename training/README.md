# Practice lines

The app learned two things from the lines in this folder:

- **Which question a client is asking**, for the answer cards: "what's this gonna sting us" → *How much is it?*
- **Which thing to find out is being talked about**, for the *Still to confirm* boxes: "so when do you knock off" →
  *Friday closing time*

Nothing here runs in the app, and nothing is sent anywhere. `npm run train` turns the lines into weights
(`src/kinds-data.js` and `src/asks-data.js`), and those ship with it.

| File | What's in it |
|---|---|
| `questions.tsv` | A kind of question, a tab, and one way of saying it |
| `everyday.tsv` | Talk that no card should pop up for: small talk, the client answering, you explaining |
| `real.tsv` | Lines a phone really heard, misheard words and all. They count for more. `none` marks everyday talk |
| `titles.tsv` | How plans title their cards. These count for more too |
| `asks.tsv` | A thing to find out (60 of them), a tab, `ask`, `tell` or `box`, a tab, and one way of asking it, answering it, or writing it on a plan |
| `held-out.tsv` | A test it never learns from. Don't add lines from here to the other files, or the score means nothing |

All of it is made up: no real client, name, number or price.

## The app missed one, or popped the wrong card

1. Add what was said to `real.tsv`: the kind (see the first column of `questions.tsv`), a tab, the line. If no card
   should have popped, use `none`. Change any names first.
2. Add three or four other ways of saying it to `questions.tsv`, or to `everyday.tsv` for the ones that should pop nothing.
3. `npm run train` (a couple of seconds), then `npm test`.

It prints how it does on the held-out lines: how often the right card pops, a wrong one pops, and everyday talk sets one
off. If the last two go up, take the new lines back out.

## A box didn't fill, or filled with the wrong thing

Add the question as it was asked to `asks.tsv` (`ask`), and the reply (`tell`), with three or four other ways of saying
each. If small talk set it off, add that to `everyday.tsv` under `chat`. Then train and test as above. If the question was
heard but the reply wasn't taken, that's a rule, not a practice line: see `src/replies.js`.

## A new kind of question

Give it a short name, add 80 or so ways of asking it to `questions.tsv`, a few card titles to `titles.tsv`, and (this
helps a lot) a list of its words and phrases to `SUBJECTS` in `src/subjects.js`. Then train and test as above.
