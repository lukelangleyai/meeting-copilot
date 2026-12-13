# Progress log

Newest first. Each entry: what was done, blockers, next step. Plan: [`docs/plan.md`](docs/plan.md) · Backlog: [`docs/backlog.md`](docs/backlog.md).

## Status at a glance

| Milestone | Target | State |
|---|---|---|
| M1 Ready for The Lash Spot (#1–#6) | Dry run Wed 16 Dec, hard stop Thu 17 Dec | Not started |
| M2 Plan library (#7–#9) | Week of 21 Dec | Not started |
| M3 Polish & v1.1 (#10–#11) | Before Christmas | Not started |

**Meeting:** The Lash Spot walkthrough, Fri 18 Dec 2026, 2:30pm, 31a Crombie Ave, Bundall.

---

## 13 Dec 2026 — Plan and backlog drafted

**Done**
- Inspected repo: v1 is a working static PWA (index.html, styles.css, app.js ~630 lines), strict CSP, localStorage only, deployed to GitHub Pages from `main`. No tests, lint, CI, issues, service worker or plan library.
- Wrote `docs/plan.md`: open-question guesses, architecture (pure ES modules + thin DOM shell), storage v2 data model and migration, flows, edge cases, Lash Spot dry-run checklist, milestones, definition of done.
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
