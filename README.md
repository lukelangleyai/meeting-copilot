# Meeting Copilot — v1

A phone web page that sits on the table during an in-person meeting. It listens, shows you where you are and what to say next, and writes your notes at the end. It never speaks, and it never saves audio.

One file: `index.html`. No account, no install, no sync.

---

## Run it on your phone

Chrome only allows the mic on a **secure (https) page**, so the file has to be hosted somewhere. Options, cheapest first:

1. **GitHub Pages (free).** Put `index.html` in a repo, then go to Settings → Pages → deploy from the main branch. Open the `https://…github.io/…` link in Chrome on the S26. This needs a GitHub account. Your call.
2. **Any static host you already have.** Upload `index.html`; that's it.
3. **Test on the laptop first:** `python -m http.server 8765 --directory meeting-copilot`, then open `http://localhost:8765` in Chrome. The mic works on localhost.

Once it's open on the phone: Chrome menu → **Add to Home screen**, so it opens like an app.

**Before the meeting:** turn on Do Not Disturb, drop the brightness, set screen timeout to anything (the app keeps the screen awake itself), and turn the **media volume down**. Chrome on Android can make a small sound when the mic restarts.

## Using it

1. **Home** shows the loaded plan (the Lash Spot walkthrough comes pre-loaded).
2. **Start meeting** asks you to say the disclosure line out loud: *"I take AI notes — alright?"* Tap start once they're fine with it.
3. **During the meeting**, the screen shows:
   - **Top (the anchor):** what this meeting is for, **Now:** the current item, and progress bars. One glance tells you where you are.
   - **SAY NEXT:** one line to say or ask.
   - **Objection card:** pops up when they say a trigger phrase ("how much", "send it in writing", "not now", "let me think about it"). Tap to dismiss; it also clears itself after 30 seconds.
   - **Checklist:** ticks itself (dim green) once the topic has come up **and** someone has replied, so asking the question doesn't tick it. A tap ticks it bright green. Tapping an item hands it to you: it won't auto-tick again.
   - **Facts & watch-outs:** tap to open the mismatches, the things to confirm, and the don'ts.
   - **⌨:** type something in by hand if the mic missed it.
4. **End** builds your notes: what was covered, what's still to confirm, decisions, promises/actions, objections that came up, a follow-up message draft, and the transcript as text.
   - **Save to this phone**, **Copy notes**, **Download .txt**, or **Copy for Claude**. That last one copies a ready-made prompt plus everything, to paste into your Claude Pro chat for polished notes and a better follow-up. Costs nothing extra.

## Loading your own meeting plan

Home → **Edit meeting plan**. It's plain JSON text. Edit it on the phone, or write it on the laptop and paste it in. **Load blank template** gives you a version with `[brackets]` where your own facts go. The parts:

| Field | What it's for |
|---|---|
| `title`, `when`, `where`, `who`, `purpose` | The context anchor. Keep `purpose` to one short line. |
| `facts`, `mismatches`, `toConfirm`, `watchouts` | Shown under "Facts & watch-outs". `toConfirm` also goes into the notes so you can fill in the answers. |
| `checklist` | Must-cover items, in order. `say` is the next-line prompt. `keywords` are words that, if heard, tick the item. |
| `objections` | `triggers` are phrases they might say; `answer` is your line. Add `"watch": true` for an amber don't-do-this card. |
| `disclosure` | The line you say before starting. |
| `followUp` | Message template. `{decisions}` and `{actions}` are filled in from the meeting. |

The Lash Spot facts are exactly the ones from your brief. The objection answers and `say` lines are **my starter wording**. Rewrite them in your own voice before Friday.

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
| Live transcript text | Phone memory only, while the meeting runs | Gone when you tap Done or Discard, unless you save |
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
