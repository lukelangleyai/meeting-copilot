# Changelog

Each release's notes come from its section here (the release workflow reads `## <version>`).

## 0.3.1

- **The mic stays on.** On Android 13 and newer it keeps one listening session going instead of restarting after every phrase, so the mic no longer switches off and on every few seconds.
- **The meeting plan is a plain form.** Edit meeting plan now has boxes to fill in: who it's with, the topics to cover, your answers to the usual questions, and notes. No code. Plans from an assistant still arrive as a one-tap link.

## 0.3.0

First signed release of the Android app.

- **Keeps listening when you switch apps or lock the screen.** A quiet "Notes running" notification has a Stop button; tap the status to listen again.
- **One-tap plan links.** An agent sends a link; tap it, check the plan, tap Load plan. See docs/plan-links.md.
- **Updates in the app.** When a new version is out, Home shows "Update ready". One tap downloads it; Android asks before installing.
- Resuming an unfinished meeting uses the plan it started with, even if the plan changed since.
- Internet is used only to check GitHub for updates. Speech runs on the phone where it can; notes never leave it.

Install: download the `.apk` below on your Android phone (Android 12+), open it, allow installs from your browser, and tap Install. Coming from a test build? Uninstall it first (copy any notes you want to keep).
