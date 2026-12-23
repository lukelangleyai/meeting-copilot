# Progress log

Newest first. Each entry: what was done, blockers, next step. Plan: [`docs/plan.md`](docs/plan.md) · Backlog: [`docs/backlog.md`](docs/backlog.md).

## Status at a glance

| Milestone | Target | State |
|---|---|---|
| M1 Ready for the first client meeting (#1–#6) | Dry run Wed 16 Dec, hard stop Thu 17 Dec | In progress: #1, #2, #3 done; #4–#6 to go |
| M2 Plan library (#7–#9) | Week of 21 Dec | Not started |
| M3 Polish & v1.1 (#10–#11) | Before Christmas | Not started |

**Meeting:** first real client meeting, Fri 18 Dec 2026.

---

## 23 Dec 2026 — Whole-app check (branch `premium-pass`, not merged)

**Done**
- Went through the whole app: function, data safety, design at 13 screen sizes, accessibility, privacy, the Android service, and five whole made-up meetings from plan to saved notes. What changed is under *Unreleased* in the [changelog](CHANGELOG.md).
- Answer cards and answer boxes now learn from practice lines ([`training/`](training/README.md)) instead of fixed phrases alone.
- CI also runs the Android service's own tests.

**Next**
- Luke: try it on the S26 before it's released. The Android emulator can't stand in for that phone's own speech service.

---

## 18 Dec 2026 — Open-source prep (Stage 1)

**Done**
- Real client plan taken out of the code; the sample is now a made-up "Demo Café". Tier prices removed (demo shows `$[price]` placeholders).
- Client details scrubbed from docs, tests and comments. Notes mark owners *Me?* / *Them?* (old *Luke?* notes still display).
- Added MIT licence, PRIVACY.md, CONTRIBUTING.md and a bug report form. Cache version `?v=13`.
- `npm run verify`: lint clean, 161 unit, 29 browser tests passing.

**Decided**
- Plans get into the app through a Google Drive folder (agent drops a plan, app shows it on Home). Design: [`docs/drive-handoff.md`](docs/drive-handoff.md). Plan format for agents: [`docs/plan-format.md`](docs/plan-format.md).

**Next**
- Stage 2: Android app (Capacitor shell, on-device speech in a background service), then the Drive hand-off.

---

## 13 Dec 2026 — Tests, CI, module split and false-trigger fix merged

**Done**
- Merged PR #12 (plan, backlog, this log) and PR #14 (tests, lint, CI; `app.js` split into ES modules under `src/`). Closes #1, #2.
- Ported the false-trigger fix (PR #13, closes #3) onto the module layout: guards and `tokens()` in `src/match.js`; `scripted()`, `looksLikeAnswer()`, `captureAnswers()` and `hearLine()` (one heard line, start to finish) in `src/meeting.js`; `src/main.js` only shows the result. Interim and resent phrases skip Luke reading his own lines too.
- The phrase set (`tests/fixtures/trigger-phrases.json`, 52 lines) now runs as a fast Node unit test (`tests/unit/triggers.test.js`), no browser needed. Added one browser test for the same bug end to end. Flipped the old `todo` test to a real one.
- Cache version bumped to `?v=12` everywhere so phones pick up the new modules.
- Lint now knows `scripts/` runs in Node (main went red on lint when #12 and #14 met).
- `npm run verify`: lint clean, 161 unit, 29 browser tests passing.

**Next**
- #4 (backup keeps the whole plan) and #5, then #6 dry-run screen ready for Wed 16 Dec.

---

## 13 Dec 2026 — Plan and backlog drafted

**Done**
- Inspected repo: v1 is a working static PWA (index.html, styles.css, app.js ~630 lines), strict CSP, localStorage only, deployed to GitHub Pages from `main`. No tests, lint, CI, issues, service worker or plan library.
- Wrote `docs/plan.md`: open-question guesses, architecture (pure ES modules + thin DOM shell), storage v2 data model and migration, flows, edge cases, first-meeting dry-run checklist, milestones, definition of done.
- Drafted 11 dependency-ordered issues in `docs/backlog.md` with acceptance criteria and tests.
- Reproduced the self-talk bug with the real matcher ("I'll send it through tonight" and "I will email it to you" both fire "Send it in writing").
- Found a second bug while mapping: the live-meeting backup keeps only the plan title, so resuming after a plan edit mismatches the checklist (issue #4).

- Luke confirmed the plan §1 guesses ($0 serverless, Android Chrome only, plan library).
- Created GitHub issues #1–#11 with labels and milestones M1–M3 via `scripts/create-issues.mjs` (re-runnable, skips existing).

**In flight elsewhere**
- #1 + #2 (tooling, module split): "Add tests and PR checks" thread.
- #3 (self-talk trigger fix): "Fix false trigger cards" thread.

**Next**
- #4 and #5 once #2's module split lands; #6 dry-run screen ready for Wed 16 Dec.
