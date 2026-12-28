# B-DEPLOY-WINDOW-DEPENDENCIES — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN r1

change-class: non_architecture · **Owner:** Infra Claude (CC-INFRA) · **Scope:** `B_DEPLOY_WINDOW_DEPENDENCIES_SCOPE.md` r2 (Langston PROCEED to Step 2, `1587222002131796120`, conditions C-1 to C-9; section-1 fixes `1587222784017305711`) · **Read at:** `a84752e18` unless a line says otherwise · **Issue:** `#1249` · **Plan:** row 5h3, MASTER_PLAN INFRA item 7-0.

## 0. PREVIOUSLY STATED vs NOW

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| N-1 | Open windows: 19 (Langston's fold at `9972547c9`) | **21 open, 0 stale, 0 holds** | Parser run over the register at `a84752e18` (A-3); Langston re-derived the same at `b4f76bcc9`. |
| N-2 | Scope OBJ-1: `depends` names may be `path:`, `table:`, `setting:`, `service:` | **`path:`, `table:`, `setting:` only — `service:` dropped** | A-5: no open row names a service that is not also a set of repo paths; a fixed service→paths table would be a second list to keep true (`#641` shape). Proposal, J-B. |
| N-3 | Scope OBJ-1: one `protect_from` time or `protect_from_event` text | **A span per term, `restarts` and `code` each carrying their own** | A-4 and C-4: one start time cannot say "14:28–21:17 on four dates" or "03:55–04:00 nightly", and `B-ENTRY-GATE-INC-D` needs different spans for its two terms. J-A. |
| N-4 | Scope OBJ-3 / Langston J5: changed set from `DEPLOYED_SHA` (`git rev-parse HEAD`, hoisted) | **From every sha that may be serving: the running process's own `buildSha`, the deploy record's `sha=`, and HEAD — the union of the three diffs** | A-6: after a failed deploy, HEAD, the record and the running process can each name a different build, and no single one is always the running build. J-C. |
| N-5 | Scope OBJ-6: a CLEAR window passes without naming only after protection starts; before it, name every window | **Open question for Langston and PM, recommendation stated** | A-7: the 15 no-hold rows never start protection, so the agreed text keeps the naming chore on every deploy forever. J-D. |
| N-6 | Scope §1: report search "10 reports"; "no other catalog entry" | 16 documents; one other catalog rule (`:1795`) | Langston `1587222784017305711`; fixed in scope at `a84752e18`. |

## 1. Sources read (the six)

1. **Code, at the ref:** `scripts/obs-windows.py` (all 278 lines); `scripts/dt-deploy.sh` `:63-131`, `:228-320`, `:334-345`, `:476-515`, `:575-597`; `comms-infra/staging/dt-install-drift` `:60-70`, `:125-175`, `:495-540`; `comms-infra/discord/dt-deploy-notice.py` `:130-175`, `:250-270`; `scripts/test-obs-windows.py` (header, mutation runner `:192-220`); `scripts/test-dt-deploy-windows.py` (header); `.github/workflows/ci.yml` `:140-160`; `scripts/crew-tooling/mutation-anchor-manifest.json` `:850-880`; `server/tests/unit/dt-deploy-actor-parity.test.ts:199-210`.
2. **Runtime:** staging `/home/deploy/dawntrader-deploy.record` (field names; `sha=cb572666b8526b8cb81b48d6fb9374c825a29246`, equal to the app clone's HEAD on 2026-12-28 ~22:00Z). No log read is needed: this batch changes no app behaviour.
3. **SIM:** "B-DEPLOY-WINDOW-GUARD — the observation-window register and its readers" (`SYSTEM_IMPACT_MAP.md:4343-4347`).
4. **System Manual:** "Observation windows" (`SYSTEM_MANUAL.md:13741`), one paragraph that defers to `workflow-06-deploy` and the SIM. Neither document contradicts the scope; both are silent on dependency matching, which is this batch's subject, so both get a content update at Step 10 (C-9).
5. **Ledger:** as scope §1 (catalog `:1639`, `:1643`, `:1795`; 16 report documents; `#1249`). `TEST_PERIOD_STANDARD.md` R2, R3, R9, R10 read in full.
6. **`bridge/canonical/`:** no coverage; the tool dates from 2026-11.

## 2. Audit

### A-1. Entry points, enumerated first (§9.5(a-ii))
Code files that read the register or call the parser, repo-wide excluding docs and the generated database map (`git grep -l "DEPLOY_WINDOWS\|dt-obs-windows\|obs-windows.py"`): `scripts/dt-deploy.sh` (`check`, per deploy), `comms-infra/staging/dt-install-drift` (`census`, daily, `:506`), the two test files, `comms-infra/staging/tests/drift_tests.py`, `server/tests/unit/dt-deploy-actor-parity.test.ts` (reads the `OWNERS = (...)` literal, `:202-210`), `.gitattributes:63` (`eol=lf`), and the mutation manifest. **No hook, PM tool or governance-checker reads the register.** **Writers:** owners, by commit, by hand. **Deleters:** none — the register is append-only (`obs-windows.py` docstring; `close` removes a window from the parsed set only, `:167`). Exactly two schedulers run the parser: `dt-deploy` per deploy and `dt-install-drift` daily; they never write, so no mutual exclusion is needed.

### A-2. What the parser does today
Strict: a missing or unknown field refuses the whole register (`:112-117`), and so does an unknown amend field (`:146-147`). An open window is `end` XOR `until_event`+`expected_by` (`:128-137`), and the window kind cannot be changed by amend (`:153-156`). `check` prints `WINDOW`/`HOLD` lines, refuses 7 for a bad or repeated name (`:253-262`), refuses 5 for any unnamed `open` window (`:263-271`), and prints `IN_WINDOW` (every window, open or stale) only on success (`:272-274`). Exits: 0, 2, 4, 5, 7.

### A-3. The register today
21 open windows, 0 stale, 0 holds (parser over the register at `a84752e18`, `--now` unset, ~22:00Z). From each row's own `disturbs` text, my **reading** of what each declares in KD-285 terms (the owners' rewrite is authoritative; this is a prediction, **NOT RE-READ** by any owner):

| class | rows | count |
|---|---|---|
| no hold (`restarts: any`, `code: any`, at most a rollback concern) | DB-REACHABILITY-ALERT, MEASUREMENT-BUILD-STAMP, TEC-PRIME-BOOT-RACE, RECORDER-BOOT-SET, VTS-CRYPTO-DI-CARRY, OUTCOME-CORPUS-CAPTURE, WORKFLOW-TRIM (nothing on staging) | 7 |
| code changes split the count, no hold ("count per build") | ENTRY-GATE-INC-E, ORCH-BAR-TIME, PAPER-LANE-PROVENANCE, RTB-REFRESH-INCARNATION | 4 |
| code fixed on named files (refuse if a named file changes) | BALANCE-CORRECTNESS-PROOF, DB-UNREACHABLE-POSTURE, EXCURSION-RECORD, EXIT-TICKER-LEG-ADAPTER-SIDES, RTB-PROMOTION-RETRY-STORM | 5 |
| restart hold over a span (one process) | WS-RECONNECT-BACKOFF-RESET (boot until 12 snapshots), XSTOCK-BAR-AVAILABILITY (12-29 01:00–08:00Z), XSTOCK-INTAKE-SELF-RECOVERY (14:30–15:30Z on three dates), VTS-REPLAY-GAPS (03:55Z to the end of the 04:00Z run, nightly) | 4 |
| one named build plus restart spans | ENTRY-GATE-INC-D (build `cb572666b` from 2026-12-27T09:12:44Z to 2027-01-06T21:17Z; one process 14:28–21:17Z on four dates) | 1 |

**Seven rows name a rollback past their own deploy as their only disturbance** (DB-REACHABILITY-ALERT, EXCURSION-RECORD, MEASUREMENT-BUILD-STAMP, TEC-PRIME-BOOT-RACE, RECORDER-BOOT-SET, ENTRY-GATE-INC-E, PAPER-LANE-PROVENANCE). R3 has no term for that. → J-E.

### A-4. Protection is a span, not a start time (C-4)
Four rows protect fixed intervals, two of them recurring (VTS-REPLAY-GAPS nightly; XSTOCK-INTAKE on three named dates), and one (ENTRY-GATE-INC-D) protects its two terms over different spans: the build for ten days, one process only inside the four session intervals. One `protect_from` cannot say this, and the existing parser already refuses to amend a window's kind (`:153-156`), so a pair of fields would hit the same wall Langston named.

### A-5. What a release touches, and what the tool can and cannot see
- **Paths:** `git diff --name-only --no-renames <running> <target>` gives both sides of a rename. Visible.
- **Tables and settings:** a migration in the range shows them by name. The money-held seed migration names its setting as two words, `money_held` and `refusal_alert_streak` (`drizzle/migrations/2026-12-27-b-balance-correctness-proof-money-held-streak-seed.sql:6,31`); 267 of the 437 tracked `.sql` files mention `module_constants`. So `setting:<module>.<constant>` can resolve by word match in migration text.
- **⛔ Invisible to this tool, by construction:** (i) a `module_constants` change made through the app or by hand, with no commit (C-8); (ii) a `.env` value (ENTRY-GATE-INC-D pins `ENTRY_GATE_EVIDENCE_WINDOWS_UTC`, loaded at boot, not in git); (iii) a restart made with `pm2 restart` by hand, outside `dt-deploy`; (iv) a heavy database read. These stay governed by R9's reflog/build-stamp verification and by R7, not by this tool. **C-8 prediction:** of the 21, only BALANCE-CORRECTNESS-PROOF is likely to declare a `setting:`, and its key resolves at head through its own seed migration. No row is a permanent no-CLEAR on settings grounds. **NOT RE-READ** by the owners.
- **Services:** every service a row names (the B75 sweep, disk-file tiering, the feed-integrity cron, the replay run) is a set of repo files the owner can name as `path:`. → N-2.

### A-6. Which "from" sha (J5, N-4)
`dt-deploy` resets HEAD to the target at `:512` before build, migrate and restart. On any later failure `fail()` exits (`:131`), and the only trap removes the lock (`:265`); nothing moves HEAD back. The window block's own comment assumes the opposite — *"The worktree is still at the PREVIOUSLY deployed sha here"* (`:282`) — which holds only after a successful deploy. The record is written only after every assertion passes (`:577-596`, `sha=$SHA`). So after a failed deploy, HEAD names a build that never served, and HEAD..target misses what changed between the running build and HEAD. **The record's `sha=` is the running build.** HEAD is read beside it and reported when they differ. **A fresh reader then showed the record is not always the running build either** (REVIEWER line below): a failure at the restart or the post-restart checks (`:542-576`) can leave the target serving with no new record; a pm2 automatic restart after a completed rebuild loads the new bundle with no record; a half-finished build can already serve new frontend files from `dist`. The one object that names what is running is the process's own stamp: `/api/health/liveness` returns `buildSha` (`server/routes/health.ts:48`), which `dt-deploy` already reads after the restart (`:80`, `:563`).
⇒ **The changed set is the UNION of three diffs to the target: from the live `buildSha` (read before the reset), from the record's `sha=`, and from HEAD.** Any of the three unreadable makes the set UNKNOWN, and UNKNOWN matches every name (fail closed). An app that does not answer its liveness route is usually a live break, which R8 passes.
`REVIEWER: claim-only · which objects settle "the record is the running build"; what states are consistent · HIT (restart/post-check failure, pm2 autorestart, partial dist; liveness buildSha exists) · re-derived y (health.ts:48, dt-deploy.sh:80,:563)`

### A-7. Naming under the new grammar (J-D)
Today's rule (R9, and the KD-285 exit-5 text agreed at `1587215272773943549`/`1587215468089835582`) is "name every open window" before protection. Fifteen of the 21 rows (A-3, the first two classes plus the rollback-only rows) never start a hold, so under that text every deploy would still name them all for as long as they are open, and KD-284 step 4 (two fixed release times a week) would gain nothing. The tool can now decide for a declared row. Naming stays meaningful for legacy rows, where it is the only signal.

### A-8. Install order is refusal-bearing (C-5)
Unknown fields and unknown amend fields refuse the whole register (A-2). A v2 row (or an amend naming a v2 field) committed while the installed parser is v1 makes every `dt-deploy` exit 4 at `:313` and blinds `dt-install-drift` at `:506` (only a successful census clears an alert, `:535`). In the other direction, a new `dt-deploy` passing new flags to an old parser gets exit 2, which `:313` maps to 4: also fail closed. `pending_days` is 1 for both files (`dt-install-drift:170`), so a reviewed change sitting on the branch for more than a day uninstalled raises drift.

### A-9. The notice and the record can carry a decision (C-6)
Both watchers split the notice line on spaces into `key=value` and ignore unknown keys (`dt-deploy-notice.py:134`; `dt-install-drift` reads `window_notice` by key, `:557`). A new space-free field is safe for both. The record is `key=value` lines (`:577-596`).

### A-10. 🟨 FINDING — the parser's own test suite never runs in CI
`.github/workflows/ci.yml` runs `scripts/test-dt-deploy-windows.py` (`:152-153`) and nothing runs `scripts/test-obs-windows.py`; the mutation manifest records its entry with `"ci": null` (`mutation-anchor-manifest.json`, entry 44, `declared: 15`, `introduced: 033d7f6da`). The parser's 15 mutants are proved only when someone runs them by hand. This batch makes the parser carry most of the new logic, so the gap grows with it.
**DISPOSITION: folded into this batch** (plan P-8). Its timing touches my own `B-CI-SPLIT-SLOW-TESTS` P-8 window, which grades seven-job CI run durations; adding a step changes the Test Suite job's duration. → J-F.

### A-11. Exit codes
`dt-deploy` exit 7 and 8 already belong to the migration check (header `:14`, `:18`; `dtsql_read` `:369`), and parser exits 5 and 7 both map to `dt-deploy` 5 (`:309`, `:312`). A declared-hold refusal needs its own cause so the deployer gets the right text (the Step-8 FINDING-1 precedent in the parser docstring).

## 3. Answers to C-3 to C-9

- **C-3.** R3 bullet 1 (*"Restarts: `any` by default"*) and R10 bullets 1-2 go into the Step-10 doc set, as one PM edit, with R9's stale lead citations (`obs-windows.py:253-274`, `dt-deploy.sh:479-508`) corrected in the same edit. The tool refuses a v2 row with no `restarts`; the standard's default stays true for the *design* question ("declare `any` unless R2.3 qualifies"), and the edit says the row must write it.
- **C-4.** J-A: one span per term; a span is either `pending: <event>` or a list of intervals; the move is one way (pending → intervals, never back), enforced by the parser.
- **C-5.** P-9 order: install parser, prove v2 fixtures through the installed copy, install `dt-deploy`, prove again, and only then post the form. The code lands on the branch only after Step 4 PROCEED and is installed the same day.
- **C-6.** P-6: notice and record gain `decisions=<batch>:<named|clear|refused|r8>,...`; each window's MATCHED/UNMATCHED names go in the record as `window_names=`.
- **C-7.** P-7: the v1 equivalence case pins today's register by blob sha and runs 23 cases (none named, all named, each of the 21 alone) through old and new parser, asserting identical exit, stderr and `IN_WINDOW`.
- **C-8.** A-5: answered with a named prediction; the blind spots are listed and stay with R9/R7.
- **C-9.** Step-10 ledger names the SIM entry, the System Manual paragraph, `SPRINT_TO_LIVE_PLAN.md` row 5h3, `BATCH_CATALOG.md:1643` (the stale O-3 line), `workflow-06-deploy` and `workflow-02-audit-and-plan` item 5.

## 4. Judgements for Langston (and PM where marked)

- **J-A. The grammar (C-4, A-4).** Proposed, for an `open` row (v2 = has `restarts`):
  ```
  "restarts": "any" | {"one_process": SPAN}
  "code":     "any" | {"fixed": SPAN, "depends": ["path:<glob>" | "table:<name>" | "setting:<module>.<constant>", ...]}
                    | {"one_build": "<40-char sha>", "during": SPAN}
  "contains": "<40-char sha>"            (optional, J-E)
  SPAN := "pending: <event text>" | [ {"from": T, "to": T} | {"daily": "HH:MM-HH:MM", "from": T, "to": T}, ... ]
  ```
  `amend` gains fields `restarts`, `code`, `contains`, whose value is the JSON object, re-validated whole. A span may go from `pending` to intervals, never back. ENTRY-GATE-INC-D as one row: `restarts: {one_process: [4 session intervals]}`, `code: {one_build: cb572666b…, during: [{from 2026-12-27T09:12:44Z, to 2027-01-06T21:17Z}]}`. The `daily` form exists for VTS-REPLAY-GAPS and the like; drop it and those owners list each night.
- **J-B. Drop `service:` (N-2).** Recommend yes.
- **J-C. The "from" side (A-6, N-4).** Recommend the union of live `buildSha`, record `sha=` and HEAD; any unreadable means UNKNOWN, which matches every name. A larger set can only refuse more, never pass more.
- **J-D. Naming for v2 rows (A-7, N-5) — needs PM too, since it reads the agreed exit-5 text.** Recommend: **a v2 row is decided by the tool and never needs naming** (naming one is accepted and recorded as `named`, changing nothing). Legacy rows keep today's rule. The exit-5 text then carries both halves as agreed, scoped: *"Legacy windows: before protection starts, name every open window and go. Declared windows: once protection has started, follow the declared hold; only R8 passes."* The alternative (keep naming every v2 row before protection) keeps the KD-285 text literally and leaves step 4 no better off for the 15 no-hold rows.
- **J-E. A `contains` term for rollbacks (A-3).** Optional `contains: <landed sha>`: while the row is open, a deploy whose target does not contain that sha refuses (one `git merge-base --is-ancestor`). Seven rows name exactly this. A genuine rollback is usually a live break, which R8 passes. Recommend yes; without it those rows rely on the deployer reading the notice.
- **J-F. When the parser suite joins CI (A-10).** Recommend: after my `B-CI-SPLIT-SLOW-TESTS` P-8 read is recorded, so the step does not change the durations P-8 grades. The step lands with the `ci-command-fence` registration it needs.

## 5. Implementation plan (each item → its finding)

| # | item | from |
|---|---|---|
| **P-1** | **Parser grammar.** `obs-windows.py`: accept the J-A fields on `open` and `amend`; validate spans (ISO times, `from < to`, `daily` `HH:MM-HH:MM`, at most 64 intervals), the one-way `pending`→intervals rule, `depends` non-empty for `fixed`, the prefix set, `contains` a full sha. Rows without `restarts` are v1 and parse exactly as today. Keep `OWNERS = (...)` literal (A-1). | A-2, A-4, J-A, J-B |
| **P-2** | **Inputs.** `check` gains `--repo <dir> --from <sha|unknown> --to <sha>`, `--from` repeatable (one per serving candidate, J-C). The parser runs `git diff --name-only --no-renames`, `git ls-tree -r --name-only <to>` and `git grep -w -l <name> <to> -- drizzle/migrations shared/schema.ts` itself, plus `git show <to>:<migration>` for migrations in the range, over the union of every `--from`. Missing flags with any v2 row open → exit 4 (fail closed). `--from unknown` → every name MATCHED. | A-5, A-6, J-C |
| **P-3** | **Matching and resolution.** `path:` = `fnmatch.fnmatchcase` on the full path (`*` crosses `/`, stated); `table:`/`setting:` = word match in a changed migration's text (`setting:` needs both words). UNMATCHED = no file at `<to>` matches the glob, or no migration/schema file at `<to>` holds the word(s). Prints `MATCHED <batch> <name> <path>` and `UNMATCHED <batch> <name>`. | A-5, scope OBJ-3/5 |
| **P-4** | **Decision per window.** stale → as today. v1 → must be named (exit 5 if not). v2: `restarts.one_process` with now in its span → refuse (restart); `code.one_build` with now in span and `to` ≠ that sha → refuse (build); `code.fixed` with now in span and any MATCHED **or any UNMATCHED** → refuse (dependency; an unresolvable name fails closed); `contains` and `to` lacks it → refuse (rollback); otherwise CLEAR. Each term is evaluated on its own and any one refuses (Langston condition (a)). Prints `DECISION <batch> clear|named|refused:<restart|build|dependency|rollback>`. New exit **9** = a declared hold refuses. | A-7, A-11, J-D, J-E |
| **P-5** | **R8.** `dt-deploy --r8 '<reason>' --r8-ref <Discord message id>` (both or neither; reason printable, length-only in refusals, `#987`); passed to the parser as `--r8`, which turns every `refused:*` into `r8` and returns 0. Distinct from the existing `--reason`, which belongs to `--allow-unmatched` (`:228-235`); the R8 reason takes the same rules as that one (10-300 printable characters, no `=` and no line break, never echoed, `:233-235`), because the record is read by splitting at `=` and line ends. | scope OBJ-7 |
| **P-6** | **`dt-deploy` wiring.** Before the window block (`:281`) read the live `buildSha` (the existing liveness URL, `:80`), the record's `sha=` and HEAD; pass each as `--from` (`unknown` for any unreadable), with `--repo "$APP_DIR" --to "$SHA"`; record all three as `from_live=`, `from_record=`, `from_head=`; map parser 9 → `dt-deploy` 5 with the J-D text; carry `decisions=` into the notice line and the record, and `window_names=`, `r8=`, `r8_ref=` into the record. Note in the code that the set is computed before the dirty refusal at `:334-340`, so a dirty tree refuses after the decision is printed. | A-6, A-9, A-11, C-6, J5 |
| **P-7** | **Fences.** `test-obs-windows.py`: one case per P-1 refusal, per J-A amend rule, per P-4 cell (state × term), the UNKNOWN-from case, R8; expected outcomes in the tables before the run; mutation run extended to every new refusal and every refuse arm, judged by exit code. The v1 equivalence case (C-7): today's register pinned by blob sha, 23 runs through old and new parser, identical exit/stderr/`IN_WINDOW`. `test-dt-deploy-windows.py`: a sandbox case for exit 9, R8 pass, record fields, a liveness route that does not answer (UNKNOWN), and three different `--from` shas whose union holds a match only one of them sees. Mutation manifest `declared` counts updated. | A-2, A-10, C-7 |
| **P-8** | **Parser suite in CI** (A-10 finding), timed per J-F, registered with the `ci-command-fence`. | A-10, J-F |
| **P-9** | **Install (C-5), after Step 4 PROCEED, the same day the code lands.** Not during a deploy lock. (1) install `dt-obs-windows`; (2) run the installed copy over today's v1 register (must equal the repo copy's output) and over v2 fixtures; (3) install `dt-deploy`; (4) run `test-dt-deploy-windows.py --dt-deploy /usr/local/bin/dt-deploy --expect-sha256 <blob>`; (5) `sha256sum` both installed files = their blobs at the landed sha; (6) next `dt-install-drift` run reports both in step. No app deploy, no restart. | A-8, scope OBJ-10 |
| **P-10** | **The form, after P-9 only.** Header comment in `obs-windows.py`, `workflow-02-audit-and-plan` item 5 and `workflow-06-deploy` get the grammar with one worked row per class of A-3; post it to each owner by name; record who amended. Rewriting rows stays the owners' work. | A-3, scope OBJ-11 |
| **P-11** | **Step-10 documents** per C-3 and C-9. | C-3, C-9 |

**A-10 control:** the fresh reader found `obs-windows.py` IS exercised in CI through the deploy test, which copies and runs it (`test-dt-deploy-windows.py:31,135-137`), and `ci.yml:334` parses the parser test's mutation anchors without running it; its own cases and mutants never run. The finding stands as "own suite not run", not "parser untested".
`REVIEWER: claim-only · A-10 · consistent (own tests and mutants not run; anchors parsed; parser run via deploy test) · re-derived y`

**UNAUDITED:** none. Every plan item points at a finding above.

## 6. Deploy window for this batch (R1)

None. Every objective is proved by the two fences in the repo and against the installed copies with `--now` and fixtures. The install copies two files and restarts nothing. The app-deploy hold now running (scope §3, 2026-12-27T09:12:44Z to 2027-01-06T21:17Z) is untouched: copying the tools is not an app deploy, and it is never done while a deploy holds the lock.

## 7. Honest residual

- A list that resolves but is too narrow clears a deploy it should hold (Langston's residual, unchanged).
- The four blind spots in A-5 (DB-edited settings, `.env`, hand restarts, heavy reads) stay outside the tool.
- The A-3 classification is my reading of the owners' English; their rewrite may differ.

## 8. Step-2 ruling — PROCEED with C-10 to C-19 (Langston `1587228194493435935`, at `2e894431e`)

J-A, J-B, J-C and J-E accepted; J-D accepted with PM confirming the text; **J-F refused: the CI step moves to `B-CI-SPLIT-SLOW-TESTS` as its P-11** (change list §16), so plan item P-8 here is DROPPED and A-10 stays a finding citing that home. How each condition lands in Step 3:

| cond | lands as |
|---|---|
| C-10 | **P-12 (new):** replace the exit-5 sentence at `obs-windows.py:269-270` and align `dt-deploy.sh:309` with the J-D text; P-7 gains a verbatim-text assertion for it. |
| C-11 | **OBJ-5's scope text restored:** an unresolvable name blocks CLEAR and the row needs naming, as today — no `refused` arm. P-4 amended. |
| C-12 | `--from` exempted from the repeated-flag refusal at `obs-windows.py:219`; three-`--from` fence. |
| C-13 | missing or bad new flags exit **2**, never 4; `dt-deploy` gains an explicit `2)` case with caller-side text. |
| C-14 | `census` stays flag-free and exits 0 over a v2 register with the same STALE set; fenced. |
| C-15 | the liveness read needs the database (`health.ts:30-54`); the route is left as it is, with the reason in a code comment, and the UNKNOWN refusal names a database outage as the likely cause and R8 as the path. |
| C-16 | `UNMATCHED` renamed **`UNRESOLVED`** (collides with `--allow-unmatched`); `MATCHED` kept. |
| C-17 | P-9 step 2 also runs today's 21-row register with `B-ENTRY-GATE-INC-D` hand-amended to v2, decisions written before the run (a fixture; no register commit). |
| C-18 | the HEAD read hoisted above `:281` feeds `:511`/`:513` unchanged; said in code and fenced. |
| C-19 | `contains` with a sha git cannot resolve is a third answer (`UNKNOWN`, refusal names the bad sha), following `dt-deploy.sh:325-328`; never read as "not an ancestor". |
| note | a declared refusal gets its own `dt-deploy` exit **9** (free there too) rather than reusing 5. The completion report says the install is a change to a deploy gate, and the next morning's `dt-install-drift` showing both files in step is the receipt. |

