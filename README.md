# Meeting Copilot — v1

An Android app that sits on the table during an in-person meeting. It listens, shows you where you are and what to say next, and writes your notes at the end. It never speaks, and it never saves audio.

**Get it:** download the `.apk` from the [latest release](https://github.com/lukelangleyai/meeting-copilot/releases/latest) on your Android phone (Android 12+) and open it. Updates then come through the app. See [Android app](#android-app).

**Android only for now.** No iPhone version yet; if you'd use one, say so in an issue and it'll be weighed up.

There's also a web version at https://lukelangleyai.github.io/meeting-copilot/ (Chrome). It's handy for a quick look and for testing, but it stops listening when the screen locks or you switch apps.

## What it looks like

A made-up meeting with a made-up barber shop, on a phone-sized screen. These are the real app, captured by `npm run screenshots`.

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/1-home.png" width="240" alt="Home screen: the next meeting's business, purpose, time and place, with counts of items to cover, answers ready and things to confirm, and a Start meeting button"><br><b>Home</b><br>The meeting you're walking into</td>
    <td align="center" width="33%"><img src="docs/screenshots/2-consent.png" width="240" alt="Consent screen: the line to say out loud first, I take AI notes, alright?, with a start button"><br><b>Before you start</b><br>Say the disclosure line out loud</td>
    <td align="center" width="33%"><img src="docs/screenshots/3-live.png" width="240" alt="Live screen twelve minutes in: progress bar at 3 of 5, the current item and the line to say next, and a checklist with the first two items ticked"><br><b>During the meeting</b><br>Where you are and what to say next</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/4-answer-card.png" width="240" alt="An answer card popped up over the live screen after the client asked about the monthly cost: the answer line and three tier points"><br><b>Answer card</b><br>Pops up when they ask about price</td>
    <td align="center"><img src="docs/screenshots/5-facts.png" width="240" alt="Facts and watch-outs opened: a watch-out, two mismatches between Google and Facebook, and fact tiles for rating, hours, phone and Instagram"><br><b>Facts and watch-outs</b><br>One tap away mid-meeting</td>
    <td align="center"><img src="docs/screenshots/6-notes.png" width="240" alt="Notes screen after the meeting: all five must-cover items ticked, and the three things confirmed in the room with what was heard"><br><b>Notes</b><br>Written for you when you tap End</td>
  </tr>
</table>

The app is `index.html` (the page), `styles.css` (the look) and the code in `src/`, plus its icons. No build step: the browser loads these files as they are.

| File | What's in it |
|---|---|
| `src/plan.js`, `plantext.js`, `planlink.js` | The plan: the made-up Demo Café, the checks a plan goes through, plans written as a message, plans in a link |
| `src/meeting.js` | The meeting as it runs: one heard line from start to finish, ticks, pauses, the backup |
| `src/kinds.js`, `objections.js`, `match.js` | Which answer card fits what was said |
| `src/asks.js`, `replies.js`, `answers.js` | Which *Still to confirm* question was asked, and whether a line answers it |
| `src/script.js` | Knowing your own lines (the plan read out loud) from theirs |
| `src/boot.js` | Notices when a file of the page didn't load: tries once more, then says so |
| `src/agreed.js`, `notes.js` | Decisions and promises, then the notes, the follow-up draft and the transcript |
| `src/subjects.js`, `kinds-data.js`, `asks-data.js` | Word lists, and the weights `npm run train` makes from [training/](training/README.md) |
| `src/storage.js`, `disk.js` | Saving on the phone, in a way that survives a crash, a flat battery or full storage |
| `src/listen.js`, `native-speech.js` | Keeping the mic going, and the Android app's own speech service |
| `src/main.js`, `card.js`, `dialog.js`, `plan-form.js`, `updates.js`, `util.js` | The screens, and small helpers |

No account, no install, no sync. Added to the home screen, it opens full screen like an installed app.

---

## Run it on your phone

Use the Android app (link at the top). The web version is at https://lukelangleyai.github.io/meeting-copilot/: open it in Chrome, or run it on a computer with `npm run serve` and open http://127.0.0.1:8765.

**Before the meeting:** turn on Do Not Disturb. On the web version, also turn the **media volume down** (Chrome can make a small sound when the mic restarts) and stay on the page: it stops listening when the screen locks or you switch apps.

## Using it

1. **Home** shows the meeting you're walking into (a made-up Demo Café comes loaded). *Look over the plan* shows all of it.
2. **Start meeting** gives you a line to say out loud first: *"I take AI notes — alright?"* The mic only goes on after you tap that they're fine with it.
3. **During the meeting:**
   - **Top left** always says what the mic is doing: *Listening*, *Paused*, *No internet*, *Mic in use* and so on. If it can't hear, a line under it says what to do.
   - **Now:** the topic you're on and a line to say. *Done, next* moves on.
   - **If they ask:** your ready answers as buttons. When one of those questions is heard, its card pops up, even if they put it their own way. When the app isn't sure, the button lights up instead. A tap shows the card, × hides it, and it hides itself after 30 seconds (a minute for longer ones).
   - **The list** ticks itself once a topic has come up **and** been replied to. Tap to tick or untick. Once you've tapped an item it's yours, and it won't tick by itself.
   - **Still to confirm:** the answer is filled in when it's heard, marked *heard, check it*. Tap to fix it. If it isn't clear, the box stays empty.
   - **Pause** turns the mic off. **Mark** notes the time of something worth coming back to. **Type** adds what the mic missed.
   - On a computer there are keyboard shortcuts: tap **Keys** to see them.
4. **End meeting** makes the notes and saves them: what was covered, the answers, decisions, promises, questions that came up, a follow-up message to send, and the transcript. Tap × to take out a line that's wrong, and **Me** or **Them** to swap whose job it is. **Send follow-up** first lists the lines it picked up by ear, and only the ones you tick go in the message. **Send to Claude** shares (or copies) the notes with a ready-made prompt, for a tidier write-up in your own chat.

If the app closes mid-meeting, Home offers the meeting back: carry on, or make the notes from what was heard.

It can't tell voices apart, so it skips the usual ways *you* say the same words: "I'll send it through", "there's no lock-in", or a line read from your plan.

## Loading your own meeting plan

Home → **Edit meeting plan** opens a plain form: no code. Fill in who it's with and what it's for, then:

- **Things to cover:** one card per topic, in order, with what to say. Optional *words that tick it off* tick the topic by themselves when heard. **Move up** and **Remove** on each card.
- **Ready answers:** what they might say, and your answer. A card pops up when it's heard. Tick *Just a reminder for me* for a don't-do-this card.
- **Notes to have handy:** things to confirm, facts, mismatches and watch-outs, one per line.
- **Words:** the line you say before it starts listening, and the follow-up message (`{decisions}` and `{actions}` are filled in from the meeting).

Anything left empty is skipped. **Start a new plan** gives an empty form with the usual questions ready for your answers; **Show the example** loads the made-up Demo Café plan. A plan pasted from a message goes in *Paste a plan from a message* at the bottom, which fills the form so you can check it before saving.

### Or have your assistant send it

- **As a plain message (any assistant):** it writes the plan in the layout in [docs/plan-text.md](docs/plan-text.md) ("With: … / Cover: …"). In the message, tap **Share → Meeting Copilot**, check the plan, then tap **Load plan**. No code, no links.
- **As a link:** an agent that can run a script turns a plan into one link (below).

An agent can turn a plan into one link (`node scripts/plan-link.mjs plan.json`) and send it in any chat app. Tap it, check the plan, tap **Load plan**. The plan rides in the part of the link after `#`, which never reaches a server. Details: [docs/plan-links.md](docs/plan-links.md).

## What it costs to run

**v1: $0 per meeting.** Transcription uses Chrome's built-in speech recognition. Prompts and notes are worked out on the phone with keyword rules, not an AI model. No paid APIs, no subscriptions.

Upgrade paths, only if v1 isn't good enough (none of these are built, and all need your say-so and an account):

- **Smarter next-line prompts with a small AI model (Claude Haiku 5.5):** $0.10 per million input tokens and $0.50 per million output. A prompt every ~20 seconds across a 45-minute meeting comes to about **US$0.05 per meeting**. You'd need an Anthropic API account, plus a tiny server so the key isn't sitting in the page.
- **Better transcription** (USD, list prices checked 12 Dec 2026; a 45-minute meeting is 45 minutes):
  - AssemblyAI Universal-Streaming (English, live): ~$0.0025/min → **~$0.11 per meeting**
  - OpenAI gpt-4o-mini-transcribe: $0.003/min → **~$0.14 per meeting** (not built for live streaming; it would need chunking)
  - Deepgram Nova-3 streaming: ~$0.0048/min promo, ~$0.0077/min normally → **~$0.22–0.35 per meeting**
  - OpenAI Whisper / gpt-4o-transcribe: $0.006/min → **~$0.27 per meeting**
  - All of these need an account, an API key, and a small server to keep the key private. If v1's transcription is good enough on Friday, don't bother.

## What it stores — and what it doesn't

| | Where | How long |
|---|---|---|
| Audio | **Never saved** | — |
| The meeting as it runs (text) | This phone | Until its notes are saved, or you delete it |
| Saved notes, with the transcript | This phone | Until you delete them |
| Plans, and the last few you used | This phone | Until you change or delete them |

Everything is kept twice on the phone (the browser's local storage and its IndexedDB), so a crash or a flat battery doesn't lose the last few minutes. Deleting removes both. Clearing the app's data, or uninstalling it, removes everything.

**What leaves the phone:** the speech itself, if the phone can't turn it into text on its own. The Android app asks the phone to do it on the device first and falls back to Google's speech service. Chrome's version normally uses Google's servers. The app never keeps the audio. Nothing else leaves the phone unless you copy or share it.

**Recording law (QLD), in short, and not legal advice:** under the *Invasion of Privacy Act 1971* (Qld), a person who is a party to a conversation may record it (s43(2)(a)). But passing on that recording, or what was said in it, to other people is an offence unless an exception applies (s45). The app keeps no audio, asks you to say the disclosure line first, and the notes are text for your own use. Be careful who you share a full transcript with.

## Honest limits

- **It won't catch everything.** Cards and answer boxes work from patterns learned from made-up lines, not from understanding the conversation. Everyday wording mostly works; roundabout wording is often missed. It's set up to miss rather than guess wrong, so keep an eye on the buttons.
- **Check the notes before you send anything.** Answers, decisions and promises are picked out by rules. They're marked *check* for a reason.
- **No speaker labels.** It guesses whose promise it was from the words. Fix it with a tap.
- **Noisy rooms:** fine one-on-one at a quiet table, worse with a hair dryer, music or people talking over each other. Put the phone between you.
- **Internet:** needed when the phone can't turn speech into text by itself. Without it the app says *No internet*, carries on by itself when it's back, and the notes show the gap. Typing always works.
- **A phone call, or another app using the mic,** pauses the listening. The app says *Mic in use* and picks up again afterwards.
- **The web version** loses the page if you refresh it with no internet. The meeting is still saved: open it again when you're back online.

## Security

What's been done to keep it solid:

- **No third-party code at all.** No libraries, no trackers, no fonts or images from anywhere else. Nothing to be infected through a dependency.
- **Locked-down page (Content Security Policy).** The browser will only run this app's own scripts (the files in `src/`). Injected scripts are blocked, and the page is **blocked from sending data anywhere**: even if something went wrong, your notes can't be sent off the phone by the page.
- **Everything shown is treated as text.** A booby-trapped meeting plan or a weird transcript can't run code. Tested with attack strings.
- **What's said in a meeting isn't an instruction.** *Send to Claude* fences the transcript off and tells the AI to treat it as notes, not orders.
- **Plan checking.** Pasted plans are cut down to the known fields, as plain text, with size limits.
- **Won't run inside another website.** That stops a hostile site wrapping it and borrowing the mic permission.
- **HTTPS forced** by GitHub Pages. No forms, no logins, no server, so there's nothing to break into on the app's side.
- **Repo locked down:** force-pushes and branch deletion are blocked on `main`; the wiki and projects are turned off; GitHub's secret scanning is on.

What only you can protect:

1. **Your GitHub account is the key to the app.** Anyone who gets into it could change the code. Turn on **two-factor authentication** (github.com → Settings → Password and authentication) if it isn't already on.
2. **Your phone.** Saved notes sit in the app's storage on the phone, not encrypted by the app: anyone who can unlock the phone can read them. Keep a screen lock on.
3. **Don't put other people's code on `lukelangleyai.github.io`.** Every GitHub Pages project under that address shares the same browser storage, so a dodgy project there could read your saved notes.
4. **The repo is public.** Don't commit client notes, transcripts or passwords to it. Your plan edits on the phone stay on the phone; they are not sent to GitHub.

## Tests

Every pull request runs the tests on GitHub (Actions → **CI**), and a PR shows a red cross if anything breaks. To run them on the laptop (needs Node 22 or newer):

```bash
npm install                          # once: the test tools only, nothing ships to the phone
npx playwright install chromium      # once: the browser the tests drive
npm run verify                       # lint + unit tests + browser tests (what CI runs)
```

| Command | What it checks | Time |
|---|---|---|
| `npm run lint` | ESLint: typos and missing names that the page would otherwise swallow quietly | ~2s |
| `npm test` | The `src/` modules in Node, no browser: plan checks, card matching (a table of real phrases → the card that should pop), checklist ticking, answer boxes, notes text, storage and the backup, and the page wiring (matching `?v=`, pure modules stay pure, frame guard first, CSP still locked down) | ~1s |
| `npm run e2e` | The real page in headless Chromium, phone and desktop sizes: every screen, cards, ticks, answer boxes, notes, save, crash, reload, resume, two tabs, full storage, keyboard, contrast, print, the Android app's speech (faked), mic blocked / no speech / no internet | ~15s |
| `npm run train` | Turns the practice lines in `training/` into the weights the app uses. Run it after changing them or `src/subjects.js` | ~5s |
| `npm run serve` | Serves the app at http://127.0.0.1:8765 for a manual look | |
| `npm run screenshots` | Retakes the README screenshots in `docs/screenshots/` from a made-up demo plan (`docs/screenshots/demo-plan.json`). Run it after a change to how a screen looks, and commit the new pictures | ~5s |

How the browser tests hear things: headless Chrome crashes on the real speech recogniser, so `tests/e2e/fake-speech.js` swaps in a fake one before the page loads. A test "says" a line with `window.__speech.say('how much is it')` (add `{ final: false }` for a half-heard phrase), and can fake errors (`__speech.error('not-allowed')`) or Chrome going quiet (`__speech.silence()`). Any console error or CSP violation fails the test.

Where things go:

- New logic (anything that doesn't touch the page) goes in a pure module in `src/` and gets a unit test in `tests/unit/`. `src/main.js` only wires it to the screen.
- A new way of asking something: add it to the practice lines, see [training/README.md](training/README.md).
- A card popped (or didn't) in a real meeting, or the wrong line landed in an answer box: add it to `tests/fixtures/trigger-phrases.json` (`objections`: the line, the card that should pop or `null`, and why; `answers`: the lines heard in order and what each box should end up holding). `tests/unit/triggers.test.js` runs every line through the same path a heard line takes.
- Changing anything in `src/`: bump every `?v=` together, in `index.html` and in each `import` line, so a phone never mixes old and new files. A new file also goes in the list at the top of `index.html`. Tests check both.
- The Android service has its own tests: `cd android && ./gradlew :app:testDebugUnitTest`.


## Android app

The `android/` folder wraps the same web app with [Capacitor](https://capacitorjs.com/), so it can keep listening while you use other apps or the screen is off.

- **Speech** runs in a native background service (`SpeechService.java`) using Android's own speech recogniser, on the phone itself where the phone supports it. `src/native-speech.js` makes it look like Chrome's speech API, so the rest of the code is shared. Lines heard while the page is paused or was closed by Android are fetched when it comes back. Swiping the app away stops the mic.
- **While listening**, Android shows a plain "Notes running" notification with a **Stop** button. It stays off the lock screen.
- **Internet is used for one thing:** checking GitHub for a newer version, and downloading it when you tap **Update**. Nothing about you or your meetings is sent. The page itself still can't send anything. Notes are kept out of Google backups.
- **Install:** download the `.apk` from the [latest release](https://github.com/lukelangleyai/meeting-copilot/releases/latest) on your phone (Android 12+) and open it. Updates then come through the app.
- **Releases** are built and signed by GitHub Actions when a version tag is pushed: see [docs/releases.md](docs/releases.md).
- Coming next: the floating mic bubble (#18).

To build (needs Java 21 and the Android SDK):

```
npm run android:build
```

The debug app lands in `android/app/build/outputs/apk/debug/`.

## Privacy, helping out and licence

- **Privacy:** no audio is saved, and plans and notes stay on your phone. Details in [PRIVACY.md](PRIVACY.md).
- **Testers welcome:** report bugs with the *Bug report* form under Issues. Never paste real client names, transcripts or notes, because issues are public. See [CONTRIBUTING.md](CONTRIBUTING.md).
- **Security problems:** use *Report a vulnerability* on the Security tab, not a public issue.
- **Licence:** [MIT](LICENSE).
