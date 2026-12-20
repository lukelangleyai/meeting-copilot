# Send a meeting plan as a plain message

For assistants that can only send text (no scripts, so no [plan link](plan-links.md)). Write the plan as an ordinary message in the layout below. On the phone, the person opens the message, taps **Share**, then **Meeting Copilot**. The app shows the plan and nothing loads until they tap **Load plan**. They can also copy the message and paste it under **Edit meeting plan → Paste a plan from a message**.

## The layout

```
With: Harbour Cafe — first visit
For: Show them the three fixes
When: Sat 19 Dec, 2:30pm
Where: 12 Example St, Sampletown
Meeting: Sam, the owner

Cover:
- Confirm the address | Is it 12 or 12A Example St?
- Saturday hours | Google says 9–1, the website says 9–3. Which is right?
- Agree next step

Answers:
Q: How much is it?
A: One line you'd say back.
- An extra point shown under the answer
Also: what does it cost, price, how much do you charge
Q: Don't mention the old owner
Reminder: a note for you only, never said out loud

Confirm:
- Right address: 12 or 12A?
- Saturday: open or closed?
- Owner's mobile

Facts:
- Google: 4.6 stars, 41 reviews

Mismatches:
- Address: Google says 12A, the website says 12

Watch-outs:
- Keep it short, they're busy

Opening line: I take AI notes — alright?

Follow-up:
Hi Sam, thanks for your time today.

What we agreed:
{decisions}

Next steps:
{actions}

Cheers,
Luke
```

## Rules

- **With:** and at least one topic under **Cover:** are required. Everything else is optional.
- **Cover:** one topic per line, in meeting order (or several on the heading line, split by `; `). Put what to say after ` | `. Without it, the app shows the topic itself.
- **Answers:** each starts with `Q:` (what they might say). `A:` is the answer, `- ` lines are extra points, and `Also:` lists other ways they might say it, separated by commas. Use `Reminder:` instead of `A:` for a note to self.
- **Common objections need no `Also:`.** A card whose question is a common one (price, password or login, too busy, think about it or ask a partner, contract or lock-in, send it in writing, recording, "what if it doesn't work", how long, "why is it free" or "what's the catch", "tried it before", "already have someone", privacy) already hears the everyday ways people say it. Add `Also:` for wordings special to this meeting.
- **Confirm / Facts / Mismatches / Watch-outs:** one per line (or split by `; ` on the heading line).
- **Confirm questions get answers to tap** in the meeting. Word them as a choice and the app makes the buttons: `12 or 12A?` gives **12** and **12A**; `…correct?` or a yes/no question gives **Yes** and **No**. To set the buttons yourself, list them after ` | ` separated by `/`: `Right address | 12 Example St / 12A Example St`. Open questions ("Owner's mobile") get a box to type in.
- **Follow-up:** goes last. Every line after it is the follow-up message, so add nothing after it. `{decisions}` and `{actions}` are filled in after the meeting.
- Bold headings, numbered lists, emoji and a friendly line before the plan are fine. The app ignores anything before the first heading.
- Use only facts you have. Don't invent ratings, prices, hours or names.
