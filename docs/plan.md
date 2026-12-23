# Meeting Copilot — MVP plan

> **The original plan, from 13 Dec 2026.** Kept for the reasons behind the early choices. Some of it was built differently: see the [README](../README.md) for how the app works now. There is no service worker, and the Android app can turn speech into text on the phone.

_Written 13 Dec 2026 (AEST). Owner: Luke. Status: draft for review._

The app already works (v1, live on GitHub Pages). This plan takes it from "works on a laptop with typed input" to a **tested, offline-capable MVP with a plan library**, with the must-haves done before **the first client meeting, Fri 18 Dec 2026**.

---

## 1. Open questions and the guesses this plan makes

Each guess is marked so it's easy to overrule. Changing one changes the backlog in the noted place.

| # | Question | Guess (⚠ = unconfirmed) | If wrong |
|---|---|---|---|
| Q1 | Stay $0 and serverless? | ⚠ **Yes.** Static files on GitHub Pages, no backend, no paid APIs, no accounts. CI on GitHub Actions (free for public repos). | A paid upgrade (Haiku prompts, AssemblyAI) becomes its own milestone with a tiny server. Not in this backlog. |
| Q2 | Which devices? | ⚠ **Android Chrome only** (Samsung S26), portrait, installed to Home screen. Desktop Chrome is the dev/test target. iOS Safari not supported (Web Speech there is unreliable). | iOS adds a compatibility issue (#12 placeholder) and a second E2E project. |
| Q3 | One plan or a library? | ⚠ **Library.** Many saved plans, one "active". Needed because Luke is running a series of local-business audits, not one meeting. | Drop #7–#9; keep the single-plan editor. |
| Q4 | Offline means what? | ⚠ **The app opens and works without signal**: plan, checklist, objection cards, type box, notes, saving. Live transcription still needs internet on Android (Google speech service). | True offline speech would need on-device models: out of scope. |
| Q5 | Sync between devices? | ⚠ **No.** Phone is the source of truth. Backup = export a JSON file. | Sync needs a backend, which breaks Q1. |
| Q6 | Tooling deps allowed? | ⚠ **Dev-only deps are fine** (ESLint, Playwright). **Zero runtime deps** stays a hard rule. | — |

## 2. Where the repo is now (13 Dec)

- `index.html` + `styles.css` + `app.js` (~630 lines, one file, no build). Strict CSP (`connect-src 'none'`, `worker-src 'none'`), frame guard, `cleanPlan()` sanitiser.
- Storage: `localStorage` keys `smc.plan.v1` (one plan), `smc.notes.v1` (array), `smc.live.v1` (in-progress meeting backup).
- A real client plan was hard-coded as `SAMPLE` (since replaced by a made-up demo).
- **No** tests, lint, CI, `package.json`, service worker, plan library, or GitHub issues.
- Known bug: loose trigger matching fires "Send it in writing" on Luke's own "I'll send it through" (no speaker labels).
- Known gap: the live-meeting backup stores only the plan **title**, then re-renders against whatever plan is current. If the plan changes between crash and resume, checklist ids won't match.

## 3. Architecture

Still a static PWA with no build step. Split the one file into ES modules so logic can be unit-tested in Node and the browser loads the same files.

```
index.html          shell + CSP (worker-src 'self' added for the service worker)
styles.css
sw.js               service worker: precache shell, cache-first, versioned
src/
  main.js           entry: wiring, screens, event handlers (DOM only here and in ui/*)
  plan.js           SAMPLE, BLANK, cleanPlan(), validatePlan()      (pure)
  match.js          words(), stem(), fit(), best(), isSelfTalk()    (pure)
  meeting.js        newMeeting(), checkChecklist(), checkObjections() reducers (pure: state in, state out)
  notes.js          buildNotes()                                     (pure)
  storage.js        get/put/migrate for v2 keys, quota errors       (localStorage behind a small interface)
  library.js        plan library ops: list/create/duplicate/rename/delete/setActive (pure over a library object)
  speech.js         SpeechRecognition wrapper, restart/backoff, online/offline status
  preflight.js      dry-run checks
  ui/*.js           render functions per screen
tests/
  unit/*.test.js    node --test (built-in, zero deps)
  e2e/*.spec.js     Playwright, Chromium, Pixel-class mobile viewport, speech stubbed
```

Rules:
- **Pure core, thin shell.** Everything that decides something (matching, ticking, notes, plan cleaning, library ops, migration) is a pure function with unit tests. DOM and browser APIs live only in `main.js`, `ui/`, `speech.js`, `storage.js`.
- **CSP stays strict.** Only change: `worker-src 'self'`. `connect-src 'none'` stays, so the page still can't send data anywhere.
- **Cache-busting:** the service worker's cache name carries the version (`mc-v11`). The `?v=` query strings on CSS/JS go away; the SW handles updates.
- **Fake speech for tests:** `window.__mcFakeSpeech` (only honoured when `location.hostname === 'localhost'`) lets E2E push interim/final results. Headless Chromium crashes on real `SpeechRecognition`.

## 4. Data model (storage v2)

All in `localStorage`, one origin (`lukelangleyai.github.io`).

```ts
// smc.lib.v2
type Library = { v: 2, activeId: string, plans: SavedPlan[] }
type SavedPlan = { id: string /* 'p_' + base36 time + rand */, createdAt: number, updatedAt: number, plan: Plan }
type Plan = { title, when, where, who, purpose: string,
              facts, mismatches, watchouts, toConfirm: string[],
              checklist: { id, label, say: string, keywords: string[] }[],      // 1–20
              objections: { title, answer: string, triggers, points: string[], watch: boolean }[],  // 0–30
              disclosure, followUp: string }            // unchanged from v1 cleanPlan() output

// smc.notes.v2
type Note = { id: string, planId: string | null, title: string, date: string, startedAt: number,
              notes: string, follow: string, transcript: string, watchouts: string[] }

// smc.live.v2  (in-progress meeting backup)
type Draft = { planSnapshot: Plan, planId: string, ended: boolean, m: Meeting }   // snapshot fixes the resume bug
```

Migration (runs once on load, idempotent): `smc.plan.v1` → library with one plan (active); if absent, seed with SAMPLE. `smc.notes.v1` → notes with `planId: null`. `smc.live.v1` → draft with `planSnapshot` = current plan. v1 keys are kept until a v2 write succeeds, then removed.

Limits: plan JSON ≤ 200 KB (existing), library ≤ 50 plans, notes ≤ 200. On `QuotaExceededError`: refuse the write, keep the old data, tell Luke to export first.

## 5. Key flows

1. **Prepare (laptop or phone):** Library → New (blank/sample/duplicate) → edit JSON → Save (validated, errors name the field) → Set active.
2. **Pre-flight (day before + in the car park):** Home → Dry run → checks go green (see §7) → optional 2-min rehearsal with typed lines.
3. **Meeting:** Start → disclosure page → Live. Mic status shows Listening / Offline (type box opens) / Blocked. Objection cards, auto-tick, confirm answers as v1.
4. **Crash/resume:** tab killed → Home shows Unfinished meeting → Resume uses the **plan snapshot**, not the current active plan.
5. **Wrap-up:** End → notes/follow-up/transcript → Save / Send to Claude (share sheet) / Send follow-up / Discard. Saved note links to `planId`.
6. **Backup:** Library → Export all (plans + notes) as a `.json` download; Import merges by id, never silently overwrites.
7. **Update:** new version deployed → SW installs in background → "Update ready" banner on Home only (never during Live) → tap to reload.

## 6. Edge cases (each one has a test in the backlog)

| Case | Expected |
|---|---|
| No signal at venue | App opens from cache; mic shows "Offline — type it in"; type box opens; everything else works; speech resumes when back online (`online` event). |
| Mic permission denied | Clear message, type box opens, meeting continues. |
| Luke says "I'll send it through" | No "Send it in writing" card. "Can you send it through?" from her still fires. |
| Tab killed / phone call mid-meeting | Resume restores transcript, ticks, answers against the snapshot plan. |
| Active plan edited/deleted while a draft exists | Draft still resumes (snapshot). Deleting the active plan picks another; deleting the last plan is blocked. |
| Storage full | Write refused, existing data intact, message says export first. |
| Bad/hostile JSON pasted or imported | Rejected or sanitised by `cleanPlan()`; never executed; error names the field. |
| Two plans with same title | Allowed; ids differ. |
| New deploy during a meeting | No reload, no banner on Live; update applies next launch. |
| Other github.io project on same origin | Documented risk (shared localStorage). Unchanged. |

## 7. Dry-run checklist for the first client meeting (Fri 18 Dec)

In-app (`preflight.js`) and as `docs/dry-run.md`.

**Automatic checks (green/red on screen):**
- Opened as installed app (`display-mode: standalone`)
- Mic permission granted (`navigator.permissions.query({name:'microphone'})`)
- Speech recognition available; on-device or Google mode shown
- Screen wake lock works
- Offline cache ready (SW active, shell cached)
- Storage writable (test write/delete)
- Active plan is "the first client meeting — walkthrough", dated Fri 18 Dec

**Manual ticks (Luke taps):**
- Do Not Disturb on, media volume down, brightness down, phone charged > 60%
- Objection answers and `say` lines rewritten in own voice
- Rehearsed with a friend for 5–10 min at a table with background noise (hair dryer / music)
- Each objection trigger said once by the friend; each card appeared
- Luke said "I'll send it through" and **no** card appeared
- Airplane mode test: app opened, typed a line, saved notes
- Saved a test meeting, copied for Claude, then deleted it

**Schedule (AEST):** dry run Wed 16 Dec evening (before shift), fixes Thu 17 Dec, car-park pre-flight Fri 18 Dec ~2:15pm.

## 8. Milestones

| Milestone | Issues | Target |
|---|---|---|
| M1 Ready for the first client meeting | #1–#6 | Wed 16 Dec (dry run), hard stop Thu 17 Dec |
| M2 Plan library | #7–#9 | After the meeting (week of 21 Dec) |
| M3 Polish & release v1.1 | #10–#11 | Before Christmas |

Full issue text: [`docs/backlog.md`](backlog.md).

## 9. Definition of done (every issue)

- `npm run lint`, `npm test` (unit), `npm run e2e` all pass locally and in CI.
- New behaviour has a happy-path and a failure-mode test.
- No runtime dependency added; CSP not loosened beyond §3.
- PR references `Closes #N`; `PROGRESS.md` updated.
- Manual check on the S26 for anything touching mic, wake lock, install, or offline.
