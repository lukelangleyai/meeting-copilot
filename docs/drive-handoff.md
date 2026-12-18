# Plans in, notes out: the Drive folder hand-off (Android app, planned)

**Goal:** an agent or person drops a meeting plan into a Google Drive folder, and the app picks it up with no copying or pasting. After the meeting, the app can put the notes back in the same folder.

## Folder layout

The user picks one folder once. Inside it, the app uses:

```
<chosen folder>/meeting-copilot/
  plans/   ← drop plans here: one plan per file, <YYYY-MM-DD HHMM> <business>.plan.json
  notes/   ← the app saves notes here after a meeting (only if the user turns it on)
```

Plans follow [plan-format.md](plan-format.md).

## How it behaves

1. **Off until turned on.** Settings → *Get plans from Google Drive* → sign in → pick the folder. The app asks for the least access Google offers for this.
2. **On opening the app** (and when you pull to refresh on Home), it lists `plans/` and shows any plan it hasn't seen as a banner: *New plan: Demo Café, Tue 2:00pm — Load*.
3. **Load** runs the plan through the same checks as a pasted plan. A broken plan shows the reason and is skipped; nothing half-loads.
4. **Plans are cached on the phone**, so a meeting never depends on reception.
5. **Notes out (optional, separate switch):** after *Save*, the notes go to `notes/<YYYY-MM-DD> <business>.md`. Off by default. Never the audio — there isn't any.

## Privacy and security

- The app can reach Google Drive and nothing else. The web version keeps its current lock: it can't send data anywhere.
- Only the chosen folder is used. Sign out from Settings removes access on the phone.
- A plan from the folder is treated like a pasted one: plain text only, size-limited, never run as code.

## Open questions for the build

- **Google access level.** The narrowest Drive permission (`drive.file`) only sees files the app created or the user picked. Whether picking a *folder* in Google's picker is enough for the app to see plans an agent adds later must be tested. If not, the fallback is read-only Drive access, which Google limits for unreviewed apps (test users only, and sign-ins that expire every 7 days).
- **Google Cloud project.** Sign-in needs a free Google Cloud project with an OAuth client. Open-source users would set up their own.
