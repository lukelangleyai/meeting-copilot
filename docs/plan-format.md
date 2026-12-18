# Meeting plan format

For people and agents writing plans for Meeting Copilot. A plan is one JSON object. The app checks every plan before loading it (`cleanPlan` in `src/plan.js`): unknown fields are dropped, text is cut to the limits below, and a plan without a `title` and at least one `checklist` item is refused.

**Sending a plan to the phone:** turn it into a one-tap link with `node scripts/plan-link.mjs plan.json` — see [plan-links.md](plan-links.md).

**Rules for agents:** only use facts you have a source for. Never invent ratings, review counts, addresses, phone numbers, hours or prices — leave the field out instead. Write in plain, short Australian English.

| Field | Type | Limit | What it's for |
|---|---|---|---|
| `title` | text | 120 | **Required.** `"Business — meeting type"`, e.g. `"Demo Café — walkthrough"`. The part before the dash shows as the business name. |
| `when` | text | 120 | e.g. `"Tue 22 Dec 2026, 2:00pm"` |
| `where` | text | 200 | Address or "Phone call" |
| `who` | text | 200 | Who you're meeting |
| `purpose` | text | 200 | One short line, shown at the top during the meeting |
| `facts` | list of text | 50 × 400 | Checked facts. `"Label: value"` gets an icon (Google, Hours, Phone, Instagram…) |
| `mismatches` | list of text | 50 × 400 | Things that differ across Google, website and socials |
| `watchouts` | list of text | 50 × 400 | Things NOT to say or suggest |
| `toConfirm` | list of text | 50 × 400 | Questions to answer in the room. Shown one at a time with an answer box |
| `checklist` | list | 20 items | **At least one required.** Must-cover topics, in order |
| `checklist[].id` | text | 40 | Short unique id, e.g. `"address"` |
| `checklist[].label` | text | 120 | **Required.** What to cover |
| `checklist[].keywords` | list of text | 50 × 60 | Words that tick the item when heard (matched loosely) |
| `checklist[].say` | text | 200 | The line to say or ask |
| `objections` | list | 30 items | Prepared answers that pop up when the other person asks |
| `objections[].title` | text | 80 | The question, e.g. `"How much?"`. Also works as a trigger |
| `objections[].triggers` | list of text | 50 × 80 | Things they might say. Word order, endings, short forms and filler don't matter |
| `objections[].answer` | text | 300 | Your one-line answer |
| `objections[].points` | list of text | 8 × 200 | Optional bullet points under the answer |
| `objections[].watch` | true/false | — | `true` makes it a don't-do-this reminder that fires on anyone's words |
| `disclosure` | text | 200 | Line said before starting, e.g. `"I take AI notes — alright?"` |
| `followUp` | text | 3000 | Follow-up message template. `{decisions}` and `{actions}` are filled in |

Whole plan: 200,000 characters at most. The built-in sample (`SAMPLE` in `src/plan.js`) is a full working example.
