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
| `src/plan.js` | The sample (made-up Demo Café), the ones to start from, and the checks a pasted plan goes through |
| `src/match.js` | Trigger phrase matching, and which answer card fits what was said |
| `src/meeting.js` | The meeting as it runs: cooldowns, checklist auto-ticks, answer boxes, the backup |
| `src/notes.js` | Notes, follow-up draft and transcript, and the notes shown as cards |
| `src/storage.js` | Saving on the phone (survives full or blocked storage) |
| `src/main.js` | Screens, speech and timers: wires the rest to the page |
| `src/util.js` | Small shared helpers |

No account, no install, no sync. Added to the home screen, it opens full screen like an installed app.

---

## Run it on your phone

Chrome only allows the mic on a **secure (https) page**, so the file has to be hosted somewhere. Options, cheapest first:

1. **GitHub Pages (free).** Put `index.html` in a repo, then go to Settings → Pages → deploy from the main branch. Open the `https://…github.io/…` link in Chrome on the S26. This needs a GitHub account. Your call.
2. **Any static host you already have.** Upload `index.html`; that's it.
3. **Test on the laptop first:** `python -m http.server 8765 --directory meeting-copilot`, then open `http://localhost:8765` in Chrome. The mic works on localhost.

Once it's open on the phone: Chrome menu → **Add to Home screen**, so it opens like an app.

**Before the meeting:** turn on Do Not Disturb, drop the brightness, set screen timeout to anything (the app keeps the screen awake itself), and turn the **media volume down**. Chrome on Android can make a small sound when the mic restarts.

## Using it

1. **Home** shows the loaded plan (a made-up Demo Café plan comes pre-loaded).
2. **Start meeting** asks you to say the disclosure line out loud: *"I take AI notes — alright?"* Tap start once they're fine with it.
3. **During the meeting**, the screen shows:
   - **Top (the anchor):** what this meeting is for, **Now:** the current item, and progress bars. One glance tells you where you are.
   - **SAY NEXT:** one line to say or ask.
   - **Objection card:** pops up when they say a trigger phrase ("how much", "send it in writing", "not now", "let me think about it"). Tap to dismiss; it also clears itself after 30 seconds.
     The phone can't tell who's talking, so it ignores the usual ways *you* say the same words: offers like "I'll send it through", "I can email it", "happy to put it in writing", "I'm taking notes"; negatives like "I don't need it in writing" or "it's not a bad time"; and you reading your own lines from the plan (the disclosure, a SAY NEXT prompt, a card's answer). Their "I'll have a think" or "can you send it through?" still pops the card.
   - **Checklist:** ticks itself (dim green) once the topic has come up **and** someone has replied, so asking the question doesn't tick it. A tap ticks it bright green. Tapping an item hands it to you: it won't auto-tick again. Its reply goes into the matching "still to confirm" box (marked *heard — check*), but only a line from the next three that looks like an answer: a question back, an objection, or your own "I'll send it through" is skipped, and if none fits the box stays empty for you to type.
   - **Facts & watch-outs:** tap to open the mismatches, the things to confirm, and the don'ts.
   - **⌨:** type something in by hand if the mic missed it.
4. **End** builds your notes: what was covered, what's still to confirm, decisions, promises/actions, objections that came up, a follow-up message draft, and the transcript as text.
   - **Save** keeps them on this phone. **Copy** copies a ready-made prompt plus the notes and transcript, to paste into your Claude Pro chat for polished notes and a better follow-up (costs nothing extra). **Discard** deletes them.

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
| Audio | **Never saved.** The app never records audio. | — |
| Live transcript text | This phone's browser storage, as a backup while the meeting runs | If the tab closes mid-meeting, Home shows **Unfinished meeting → Resume**. Deleted when you save the notes, tap Discard, delete it on Home, or start a new meeting |
| Saved notes | This phone's browser storage (localStorage) | Until you delete them (Home → Delete), or clear Chrome's site data |
| Meeting plan | This phone's browser storage | Until you change it |

**What leaves the phone:** the speech itself, for transcription. Chrome on Android hands it to the phone's speech service (Google's), which normally does the recognition on Google's servers and sends back text. The app never gets or keeps the audio, but the speech does pass through Google to be turned into text. Chrome's "process on this device" option is desktop-only for now, so it isn't available on the S26. (The mic indicator tells you which mode it's in.) Nothing else leaves the phone unless you copy, download or paste it somewhere.

**Recording law (QLD), in short, and not legal advice:** under the *Invasion of Privacy Act 1971* (Qld), a person who is a party to a conversation may record it (s43(2)(a)). But passing on that recording, or what was said in it, to other people is an offence unless an exception applies (s45). v1 goes further than the law requires anyway: no audio is kept at all, you say the disclosure line before starting, and the notes are text for your own use. Be careful who you share a full transcript with.

## Honest limits

- **Noisy room:** browser speech recognition is fine one-on-one at a quiet table. It gets worse with a hair dryer, music, a busy café or people talking over each other. Put the phone between you, mic end towards her. Expect missed and misheard words; the checklist and type box are there for when it misses.
- **No speaker labels:** it can't tell your voice from hers. That's why actions say "Owner: Luke/them?" for you to fix.
- **Keyword ticking is rough:** an item ticks after its words come up and another sentence follows. That usually means she answered, but it can't tell what she said. Only the current item and the one after can auto-tick. Dim green means "came up"; bright green means you tapped it. Tap to fix.
- **Stops on silence:** Chrome on Android ends listening after a pause, and the app restarts it straight away. Each restart may make a small system sound, so keep media volume down. Words spoken in the half-second gap can be lost.
- **Needs internet:** recognition runs on Google's servers. Weak signal means delays or gaps (the mic indicator turns red). Wi-Fi at the venue helps.
- **Prompt latency:** objection cards fire on partial speech, usually 1–2 seconds after the phrase. Checklist ticks wait for the end of a sentence (2–4 seconds). Next-line prompts come from your plan's checklist order, not from understanding the conversation. Prompts that follow the conversation would need the paid AI upgrade above.
- **Screen must stay on:** if the phone locks, Chrome stops listening. The app asks the phone to keep the screen awake. Don't switch apps mid-meeting.
- **Won't run inside a claude.ai artifact preview:** the mic is blocked in embedded viewers. Host it on its own https page (see Run it on your phone).
- **Untested on the S26 itself:** the flow was tested on a laptop with typed input, so do a 5-minute dry run with someone before Friday.

## Security

What's been done to keep it solid:

- **No third-party code at all.** No libraries, no trackers, no fonts or images from anywhere else. Nothing to be infected through a dependency.
- **Locked-down page (Content Security Policy).** The browser will only run this app's own scripts (the files in `src/`). Injected scripts are blocked, and the page is **blocked from sending data anywhere**: even if something went wrong, your notes can't be sent off the phone by the page.
- **Everything shown is treated as text.** A booby-trapped meeting plan or a weird transcript can't run code. Tested with attack strings.
- **Plan checking.** Pasted plans are cut down to the known fields, as plain text, with size limits.
- **Won't run inside another website.** That stops a hostile site wrapping it and borrowing the mic permission.
- **HTTPS forced** by GitHub Pages. No forms, no logins, no server, so there's nothing to break into on the app's side.
- **Repo locked down:** force-pushes and branch deletion are blocked on `main`; the wiki and projects are turned off; GitHub's secret scanning is on.

What only you can protect:

1. **Your GitHub account is the key to the app.** Anyone who gets into it could change the code. Turn on **two-factor authentication** (github.com → Settings → Password and authentication) if it isn't already on.
2. **Your phone.** Saved notes sit in Chrome's storage on the phone: anyone who can unlock the phone can read them. Keep a screen lock on.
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
| `npm test` | The `src/` modules in Node, no browser: plan checks, trigger matching (a table of real phrases → the card that should pop), checklist ticking, answer boxes, notes text, storage and the backup, and the page wiring (matching `?v=`, pure modules stay pure, frame guard first, CSP still locked down) | ~1s |
| `npm run e2e` | The real page in phone-sized headless Chromium: home, consent, live prompts, cards, auto-ticks, answer boxes, notes, save, reload, resume, plan editor, mic blocked / no speech / no internet | ~15s |
| `npm run serve` | Serves the app at http://127.0.0.1:8765 for a manual look | |
| `npm run screenshots` | Retakes the README screenshots in `docs/screenshots/` from a made-up demo plan (`docs/screenshots/demo-plan.json`). Run it after a change to how a screen looks, and commit the new pictures | ~5s |

How the browser tests hear things: headless Chrome crashes on the real speech recogniser, so `tests/e2e/fake-speech.js` swaps in a fake one before the page loads. A test "says" a line with `window.__speech.say('how much is it')` (add `{ final: false }` for a half-heard phrase), and can fake errors (`__speech.error('not-allowed')`) or Chrome going quiet (`__speech.silence()`). Any console error or CSP violation fails the test.

Where things go:

- New logic (anything that doesn't touch the page) goes in a pure module in `src/` and gets a unit test in `tests/unit/`. `src/main.js` only wires it to the screen.
- New trigger phrases: add a line to the phrase table in `tests/unit/matching.test.js` (`['what the client says', 'Card that should pop']`, or `null` for no card).
- A card popped (or didn't) in a real meeting, or the wrong line landed in an answer box: add it to `tests/fixtures/trigger-phrases.json` (`objections`: the line, the card that should pop or `null`, and why; `answers`: the lines heard in order and what each box should end up holding). `tests/unit/triggers.test.js` runs every line through the same path a heard line takes.
- Changing anything in `src/`: bump every `?v=` together, in `index.html` and in each `import` line (a test checks they all match), so a phone never mixes old and new files.


## Android app

The `android/` folder wraps the same web app with [Capacitor](https://capacitorjs.com/), so it can keep listening while you use other apps or the screen is off.

- **Speech** runs in a native background service (`SpeechService.java`) using Android's own speech recogniser, on the phone itself where the phone supports it. `src/native-speech.js` makes it look like Chrome's speech API, so the rest of the code is shared. Lines heard while the page is paused in the background are fetched again when it comes back.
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
