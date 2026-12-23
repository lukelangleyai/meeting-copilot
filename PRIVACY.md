# Privacy

Meeting Copilot is built so your meetings stay yours.

**What it keeps, and where**

| | Kept? | Where |
|---|---|---|
| Audio | **Never.** The app doesn't record or save audio. | — |
| The meeting as it runs (text) | Until its notes are saved, or you delete it | Your phone only |
| Saved notes, with the transcript | Until you delete them | Your phone only |
| Meeting plans, and the last few you used | Until you change or delete them | Your phone only |

Each is kept in two places in the app's own storage, so a crash or a flat battery doesn't lose your notes. Deleting removes both. The app doesn't encrypt them itself, so keep a screen lock on. They're left out of Google's phone backups.

**When the mic is on**

- Only after you tap that they're fine with it. The app says what the mic is doing the whole time, and Android shows a "Notes running" notification.
- It goes off when you pause, end the meeting, tap **Stop** in the notification, or swipe the app away. It stays on if you just switch apps or the screen turns off.

**What leaves your phone**

- **Speech, for turning it into text.** In Chrome, the phone's speech service (Google's) usually does this on Google's servers and sends back text. The Android app does it on the phone itself where the phone supports it, and falls back to Google's service where it doesn't.
- **An update check (Android app only).** When you open the app or come back to it (at most every 15 minutes) it asks GitHub whether there's a newer version, and downloads it if you tap **Update**. That request carries nothing about you or your meetings; GitHub sees an ordinary request from your phone's internet address.
- **Nothing else.** There's no account, no server, no analytics and no tracking. The page is locked so it can't send data anywhere, even by mistake.
- Anything you copy, paste or share yourself is up to you. **Send to Claude** shares or copies your notes and transcript, and only when you tap it.

**Permissions the Android app asks for:** the microphone, notifications, keeping the mic going in the background, internet and whether there is any (to say "No internet"), and installing its own updates.

**Recording and consent**

The app asks you to say a disclosure line ("I take AI notes — alright?") before it starts listening. Recording and privacy laws differ by place: check the rules where you are. In Queensland, Australia, a party to a conversation may record it, but sharing what was said with others can be an offence (*Invasion of Privacy Act 1971* (Qld), s43 and s45). This isn't legal advice.

**Reporting a bug**

GitHub issues are public. Never paste real client names, transcripts or notes into one.
