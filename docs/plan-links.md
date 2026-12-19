# Plan links: send a plan, tap once, it's loaded

An agent (or a person) turns a meeting plan into a link and sends it in any chat app. Tapping the link opens Meeting Copilot on a **New plan** screen showing the plan. **Load plan** makes it the meeting plan; **Not now** leaves things as they were. Nothing loads without that tap.

## For agents

1. Write the plan as JSON, following [plan-format.md](plan-format.md).
2. Make the link:
   ```
   node scripts/plan-link.mjs plan.json        # or: cat plan.json | node scripts/plan-link.mjs
   ```
   It prints the link. If the plan is unusable (no title or no checklist) it prints why and exits with code 1.
3. Send the link to the person, with one line saying which meeting it's for, e.g. *"Plan for Demo Café, Tue 2pm — tap to load:"*. Send nothing else in that message that the app should read.

A typical plan makes a link of about 3,000 characters. Telegram cuts messages at 4,096; the script warns if the link is longer than 4,000. WhatsApp, Signal and email take much longer links. The hard limit is 24,000 packed characters. Past that, send the plan as a file instead.

## How it works

- Link format: `https://lukelangleyai.github.io/meeting-copilot/#plan=1.<data>`, where `<data>` is the plan's JSON, compressed (deflate) and base64url-encoded. Code: `src/planlink.js`.
- The plan travels in the part after `#`. Browsers never send that part to a server, so the plan doesn't touch GitHub or anyone else. It does stay in the chat app's message history.
- The app treats the plan like a pasted one: checked by `cleanPlan`, shown as text only, never run. Broken, cut-short or oversized links show a plain error and load nothing. A link that arrives mid-meeting waits until the meeting ends.
- **Android app:** the app is set up to open these links. From 0.3.3 they open the app straight away (below). You can also long-press the link → **Share** → **Meeting Copilot**.
- **Web version:** if the app isn't installed, the link opens the web version in Chrome and offers the plan there.

## Opening the app (Android)

From 0.3.3 links open the app with no setup: `https://lukelangleyai.github.io/.well-known/assetlinks.json` (repo `lukelangleyai/lukelangleyai.github.io`) names the release key, and Android checks it at install. If a phone still opens the browser: Settings → Apps → Meeting Copilot → **Open by default** → turn on **Open supported links** → **Add link** → tick `lukelangleyai.github.io` → Add.
