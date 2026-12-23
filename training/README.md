# Practice lines

The app works out which question a client is asking ("what's this gonna sting us" → *How much is it?*) from weights it
learned from the lines in this folder. Nothing here runs in the app, and nothing is sent anywhere: `npm run train` turns
the lines into `src/kinds-data.js`, which ships with it.

| File | What's in it |
|---|---|
| `questions.tsv` | A kind of question, a tab, and one way of saying it |
| `everyday.tsv` | Talk that no card should pop up for: small talk, the client answering, you explaining |
| `real.tsv` | Lines a phone really heard, misheard words and all. They count for more. `none` marks everyday talk |
| `titles.tsv` | How plans title their cards. These count for more too |
| `held-out.tsv` | A test it never learns from. Don't add lines from here to the other files, or the score means nothing |

All of it is made up: no real client, name, number or price.

## The app missed one, or popped the wrong card

1. Add what was said to `real.tsv`: the kind (see the first column of `questions.tsv`), a tab, the line. If no card
   should have popped, use `none`. Change any names first.
2. Add three or four other ways of saying it to `questions.tsv`, or to `everyday.tsv` for the ones that should pop nothing.
3. `npm run train` (a couple of seconds), then `npm test`.

It prints how it does on the held-out lines: how often the right card pops, a wrong one pops, and everyday talk sets one
off. If the last two go up, take the new lines back out.

## A new kind of question

Give it a short name, add 80 or so ways of asking it to `questions.tsv`, a few card titles to `titles.tsv`, and (this
helps a lot) a list of its words and phrases to `SUBJECTS` in `src/subjects.js`. Then train and test as above.
