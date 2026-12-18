# Issue backlog (created on GitHub as #1–#11, 13 Dec 2026)

Dependency-ordered. Each block is ready to paste into `gh api repos/lukelangleyai/meeting-copilot/issues`. Branch per issue: `feat/<n>-<slug>` (or `fix/`). Every issue also inherits the Definition of Done in [`plan.md` §9](plan.md#9-definition-of-done-every-issue).

Labels: `m1-first-meeting`, `m2-library`, `m3-polish`, `tooling`, `bug`, `offline`, `test`.

| # | Title | Milestone | Depends on | Size |
|---|---|---|---|---|
| 1 | Add test, lint and CI tooling | M1 | — | S |
| 2 | Split app.js into tested ES modules | M1 | 1 | M |
| 3 | Stop objection cards firing on Luke's own speech | M1 | 2 | S |
| 4 | Snapshot the plan in the live-meeting backup | M1 | 2 | S |
| 5 | Work offline: service worker + offline mic state | M1 | 2 | M |
| 6 | Dry-run screen and checklist for the first client meeting | M1 | 5 | M |
| 7 | Storage v2 with migration from v1 | M2 | 4 | M |
| 8 | Plan library screen | M2 | 7 | M |
| 9 | Export and import plans and notes | M2 | 7 | S |
| 10 | Plan editor: field-level validation errors | M3 | 2 | S |
| 11 | Docs refresh and v1.1 release | M3 | 1–10 | S |

Not created (guesses in plan §1): iOS support, paid AI prompts, paid transcription.

---

## #1 Add test, lint and CI tooling
**Labels:** tooling, m1-first-meeting

Set up the dev loop without adding any runtime dependency.

**Files:** `package.json`, `package-lock.json`, `eslint.config.js`, `playwright.config.js`, `tests/unit/smoke.test.js`, `tests/e2e/smoke.spec.js`, `.github/workflows/ci.yml`, `.gitignore`

**Acceptance criteria**
- [ ] `npm run lint` runs ESLint (flat config, browser + node globals) over `*.js`, `src/`, `tests/`; passes on current code.
- [ ] `npm test` runs `node --test tests/unit`.
- [ ] `npm run e2e` serves the repo on `localhost` and runs Playwright (Chromium, mobile viewport ~412×915) with an init script that deletes `webkitSpeechRecognition` so the app uses the type box.
- [ ] E2E smoke: Home renders the sample plan, Start → consent → Live, type "how much is it" → "How much?" card shows, End → notes contain "MUST-COVER".
- [ ] CI runs lint + unit + e2e on every PR and push to `main`; Pages deploy unchanged.
- [ ] Only `devDependencies`; `index.html` still loads nothing external.

**Tests:** smoke unit + smoke E2E above. **Risk:** pushing `.github/workflows/` may need the `workflow` token scope; if refused, Luke adds the file via the GitHub UI.

## #2 Split app.js into tested ES modules
**Labels:** test, m1-first-meeting · **Depends on:** #1

No behaviour change. Move logic into `src/` per plan §3 and load with `<script type="module" src="src/main.js">`.

**Acceptance criteria**
- [ ] `src/plan.js` (SAMPLE, BLANK, `cleanPlan`), `src/match.js` (`words`, `stem`, `fit`, `best`, `hits`), `src/notes.js` (`buildNotes(meeting, plan, now)`), `src/meeting.js` (`newMeeting`, `checkChecklist`, `checkObjections` as functions of `(state, plan, text, now)` returning effects), `src/storage.js`, `src/main.js`.
- [ ] Pure modules import nothing from the DOM; Node can import them.
- [ ] CSP unchanged (module scripts from `'self'` already allowed). Frame guard still runs first.
- [ ] Unit tests: `cleanPlan` (rejects no-title / no-checklist, truncates long fields, drops unknown keys, attack strings stay text); `words` (contractions, "7.30am" → "7:30", plurals/synonyms); `fit` (any word order within window, 0 on miss, longer trigger scores higher); `checkChecklist` (needs a following sentence to auto-tick; only current + next; manual items never auto-tick); `buildNotes` (decisions/actions picked, `{decisions}`/`{actions}` filled, owner guesses).
- [ ] Smoke E2E from #1 still passes.

## #3 Stop objection cards firing on Luke's own speech
**Labels:** bug, m1-first-meeting · **Depends on:** #2

"I'll send it through tonight" pops "Send it in writing". With no speaker labels, use grammar: a trigger match is ignored when it is **directly** preceded by a first-person promise (I'll / I will / we'll / we will / I'm going to / I can), allowing only filler adverbs between (just, also, then, definitely, quickly). "I'll **have to** think about it" keeps firing, because "have to" isn't filler.

**Acceptance criteria**
- [ ] `isSelfTalk(textWords, matchStart)` in `src/match.js`; `fit()` returns the match start so the caller can check it. Note `words()` drops "will" as filler, so `isSelfTalk` must look at the raw tokens, not the filtered stems. Reproduced 13 Dec: "I'll send it through tonight" and "I will email it to you" both fire "Send it in writing" today.
- [ ] Applied in `checkObjections` for non-watch cards only (watch-outs still fire, since Luke saying them is exactly the warning).
- [ ] Unit table — **no card:** "I'll send it through tonight", "I'll just send it through", "I will email it to you", "we'll text you". **Card:** "can you send it through", "just email me", "send me the details", "I want it in writing", "I'll have to think about it" (her deferring → "Let me think about it" still fires).
- [ ] All existing trigger tests still pass.

## #4 Snapshot the plan in the live-meeting backup
**Labels:** bug, m1-first-meeting · **Depends on:** #2

Backup stores only `title`; resume renders against the current plan.

**Acceptance criteria**
- [ ] `saveDraft` writes `planSnapshot` (cleaned plan) alongside `m`.
- [ ] Resume uses the snapshot for Live and notes; Home resume card shows the snapshot's title.
- [ ] Old drafts without a snapshot fall back to the current plan (no crash).
- [ ] E2E: start meeting, type 2 lines, tick item 1 → change plan in editor → reload → Resume shows original checklist with item 1 ticked; End notes use original title.

## #5 Work offline: service worker + offline mic state
**Labels:** offline, m1-first-meeting · **Depends on:** #2

**Acceptance criteria**
- [ ] `sw.js` precaches `./`, `index.html`, `styles.css`, `src/*.js`, manifest, icons into `mc-v<version>`; cache-first; old caches deleted on `activate`; scope `./` (works under `/meeting-copilot/`).
- [ ] CSP: `worker-src 'self'` added; nothing else loosened.
- [ ] Registered from `main.js`; failure to register is silent (app still works online).
- [ ] Update: new SW waits; Home shows "Update ready — tap to reload"; **never shown or applied on the Live screen**.
- [ ] Offline in Live: `navigator.onLine === false` or speech `network` error → mic shows "Offline — type it in", type box opens; on `online` event speech restarts.
- [ ] `?v=` cache-busting removed.
- [ ] E2E (Playwright `context.setOffline(true)` after first load): reload works offline; Start → Live → typed line → End → Save notes all work offline; Live shows offline state.
- [ ] E2E: deploying a changed SW (bump version in test) shows banner on Home only.
- [ ] Manual on S26: airplane mode → open from Home screen icon → loads.

## #6 Dry-run screen and checklist for the first client meeting
**Labels:** m1-first-meeting · **Depends on:** #5

Implements plan §7. Target: usable by **Wed 16 Dec** for the rehearsal.

**Acceptance criteria**
- [ ] Home → "Dry run" button → screen with automatic checks (standalone, mic permission, speech available + mode, wake lock, SW active + shell cached, storage writable, active plan title/date) each shown pass / fail / unknown with a one-line fix.
- [ ] Manual checklist (DND, volume, brightness, battery, rewrote lines, rehearsal, each trigger said, self-talk test, airplane-mode test, save/copy/delete test); ticks persist in `smc.preflight.v1` keyed by plan id + date, with "Reset".
- [ ] "Rehearse" button starts a meeting flagged `rehearsal: true` (notes title prefixed "REHEARSAL", not auto-saved).
- [ ] `src/preflight.js` checks are pure functions over an injected `env` object → unit tests for each pass/fail path.
- [ ] `docs/dry-run.md`: the script for Luke + friend (10 min, which lines to say, what should appear, pass criteria, what to note).
- [ ] E2E: dry-run screen renders, storage check passes, manual ticks persist across reload.

## #7 Storage v2 with migration from v1
**Labels:** m2-library · **Depends on:** #4

**Acceptance criteria**
- [ ] `src/storage.js` implements plan §4 schema: `smc.lib.v2`, `smc.notes.v2`, `smc.live.v2`.
- [ ] `migrate(store)` pure-ish over an injected key/value store: v1 → v2 as in plan §4; idempotent; v1 keys removed only after v2 write succeeds; seeds SAMPLE when empty.
- [ ] Quota error → write refused, previous value intact, returns `{ ok:false, reason:'quota' }`; UI says export first.
- [ ] Unit tests: fresh install, v1 plan only, v1 plan + notes + draft, corrupt v1 JSON, already-migrated (no-op), quota failure mid-migration (v1 untouched).
- [ ] E2E: seed v1 keys → load → Home shows same plan and saved notes.

## #8 Plan library screen
**Labels:** m2-library · **Depends on:** #7

**Acceptance criteria**
- [ ] Home "Plans" → list (title, when, updated date, active badge).
- [ ] Actions: Set active, Edit, Duplicate, New from Blank, New from Sample, Delete (confirm).
- [ ] Deleting the active plan makes the most recently updated other plan active; deleting the last plan is blocked with a message.
- [ ] Plan actions disabled while a meeting is live; a draft keeps resuming after its plan is deleted (snapshot from #4).
- [ ] Saved notes show which plan they came from (or "deleted plan").
- [ ] `src/library.js` pure ops with unit tests for every action and the edge cases above; max 50 plans.
- [ ] E2E: create, duplicate, switch active (Home hero changes), delete active, delete-last blocked.

## #9 Export and import plans and notes
**Labels:** m2-library · **Depends on:** #7

**Acceptance criteria**
- [ ] Export all → downloads `meeting-copilot-backup-YYYY-MM-DD.json` (`{v:2, exportedAt, plans, notes}`) via Blob URL (no network; works under current CSP).
- [ ] Export one plan → `<title>.plan.json`.
- [ ] Import (file picker) → every plan through `cleanPlan`; merge by id; same id with different content → imported as a copy, never overwrites; summary "Added 3 plans, 5 notes, skipped 1 invalid".
- [ ] Rejects files > 2 MB, non-JSON, wrong `v`.
- [ ] Unit tests for merge rules and rejection paths. E2E: export → clear storage → import → same library.

## #10 Plan editor: field-level validation errors
**Labels:** m3-polish · **Depends on:** #2

**Acceptance criteria**
- [ ] `validatePlan(raw)` returns `{ plan, errors: [{path, message}], warnings }` (e.g. `checklist[2].label is missing`, `JSON error near line 14`).
- [ ] Warnings (not errors) for values `cleanPlan` will truncate or drop, and for duplicate checklist ids.
- [ ] Editor shows the list; Save blocked only on errors.
- [ ] Unit tests for each error/warning; E2E: paste broken JSON → line-numbered error shown, nothing saved.

## #11 Docs refresh and v1.1 release
**Labels:** m3-polish · **Depends on:** #1–#10

**Acceptance criteria**
- [ ] README updated: offline behaviour, plan library, export/import, dry run, dev setup (`npm ci`, `npm test`, `npm run e2e`).
- [ ] `docs/plan.md` guesses updated to what Luke confirmed.
- [ ] `CHANGELOG.md` with v1.1 entry; git tag `v1.1.0` on `main` after CI green.
- [ ] Manual S26 checklist re-run on the deployed Pages build; result logged in `PROGRESS.md`.
