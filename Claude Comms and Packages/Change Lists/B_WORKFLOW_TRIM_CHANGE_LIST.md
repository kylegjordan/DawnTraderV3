# B-WORKFLOW-TRIM — Step 4 change list (code review)

All files NEW except `clsdef.py` (one branch added). Nothing installed outside the tree; nothing touches trading code.

| file | what | Langston condition |
|---|---|---|
| `scripts/crew-tooling/chores/_ledger.sh` | run ledger line {ts, script, blob sha of the script, clone, HEAD, exit, stage} | C-4 |
| `scripts/crew-tooling/chores/stage.sh` | fetch, behind/mixed-index refusals, add, record: index tree + pathspec list + per-file blobs (`git ls-files -s`) | BLOCKER-1 c1/c2 |
| `scripts/crew-tooling/chores/commit-push.sh` | set-compared paths (72), index (73), worktree (74), mixed (68), behind (67); rule-25 path-limited commit; per-file blob assert on the NEW commit before push (78, no reset); PUSHED only when `origin/<br>` contains it | BLOCKER-1 c1-c3 |
| `scripts/crew-tooling/chores/self-test.sh` | cases a, b, b2, c, c2, e, e2, f (change between gate and commit, via a CHORE_SELFTEST-only seam), d, ledger | (e), (e2), c1 |
| `scripts/crew-tooling/chores/ci-wait.sh` | one exit table (scope OBJ-2); newest CI run on the sha; exact four names; neither-success-nor-failure = 4, never 0; a completed run with no jobs: conclusion `cancelled` = 6 superseded, any other conclusion = 7 no-jobs (Step 5 finding; A-2 reads the conclusion) | C-1, C-6, A-2 |
| `scripts/crew-tooling/chores/ci-wait-self-test.sh` | fake gh, ten fixtures: green 0, red 1, running 2, norun 3, cancel 4, skip 4, extra 5, missing 5, superseded 6, nojobs 7 | C-6, A-2 |
| `scripts/db-helper-retire/surface-baseline.json`, `typed-exclusions.json` | register the two measurement scripts that carry a database-login marker (`cls.py:9`, `clsdef.py:13`, `dt_sql` 1 each) as `marker_scanner` exclusions, the `scripts/db-map/scanner.mjs` precedent (Step 5 red 2) | control: Test Suite red at 9668fd5fe on this check; marker rule applied to the twelve files' bytes finds exactly these two (Langston A-4) |
| `1-system-manual/SPRINT_TO_LIVE_PLAN.md` | row 127 status cell `NOT STARTED` → `STEP 4 of 11 — …` (Step 5 red 1) | control: `plan-table.test.mjs` 6/1 (`LIVE2`) with the plan at c0c9ca24c, 7/0 at 1977831bb (Langston A-4) |
| `scripts/crew-tooling/chores/post.sh` | sender names read from `crew-switch.py:48`; body via `--message "$(cat)"` from a 0700 dir under the Helsinki account's home, removed after; typo guard only | C-2 |
| `scripts/crew-tooling/gov-checklist.mjs` | config blob at the ref to a 0700 dir under home, imported, removed; rows name their grader; plan table named; both-lists FLAG | C-3, C-8 |
| `scripts/pm/token-measure/clsdef.py` | wrappers keep their chain's category | P7 (M-3 re-baseline owed before Step 7) |
| `scripts/pm/token-measure/mistakes.py` | the before-install mistake count (A7); now at the ref for re-derivation | OBJ-7(b) |

Bug found while applying C-1: the required name list said `TypeScript Check`; the job is `TypeScript Check (baseline gate)` (`ci.yml:36`), so every run would have graded red. Fixed; the job-set check (5) is what would have caught it.

## Runs (laptop, df59c6db4 tree + these files)
- `self-test.sh`: 11 PASS, exit 0. `ci-wait-self-test.sh`: 10 PASS (8 at Step 4; 9 with exit 6; 10 with exit 7).
- **C-8 control pair.** Prediction stated in scope r2 before the run: moving `sim` from `non_architecture.conditional` to `.required` makes `sim` REQUIRED (doc-gap alert) for B-WORKFLOW-TRIM and changes no other row.
  (i) scratch commit `176f2365781f019ee44de2bc702f547ece7e404a` made in a throwaway clone and fetched; main worktree config status empty (unedited). Diff of `--ref df59c6db4` vs `--ref 176f2365`: header ref only, plus `sim` CONDITIONAL → REQUIRED. Prediction held.
  (ii) clone at df59c6db4 with the edit in its worktree (`M config.mjs`), `--ref df59c6db4` prints `sim` CONDITIONAL. The working copy is not read.
- Not live-tested yet: `post.sh` (needs a real post, Step 7), `ci-wait.sh` against real GitHub (Step 5 on this push).

## Step 5 finding, folded in (disposition 1)
Live use on real GitHub, 2026-12-11: a run cancelled in the queue because a newer push replaced it (concurrency group `ci-<ref>`) completes with zero jobs. `ci-wait.sh` reported that as exit 5 "job set differs from the four: ," which is wrong: nothing about the job set changed. New exit 6 `superseded` for a completed run with no jobs; the message says to wait on the branch head. Self-test case added (nine fixtures, all pass); mutation: deleting the new line turns the case to `FAIL superseded -> 5 (want 6)`.
Also in Step 5: two Test Suite reds caused by this batch (the sprint-plan row's status word, and the two measurement scripts missing from the database-map register), fixed at 1977831bb.

## Langston addendum ruling (1580733752542232755), folded in
- **A-2:** `ci-wait.sh` now reads the run's `conclusion` (`gh run list --json databaseId,status,conclusion`). Zero jobs + `cancelled` = 6 (the message names both causes it cannot tell apart: a newer push, or a manual cancel); zero jobs + anything else (e.g. `startup_failure`) = new exit 7 `no-jobs`, which says read the run and do not move to the head. Tenth fixture `nojobs`. Mutations: every zero-job run treated as superseded → `FAIL nojobs -> 6 (want 7)`; superseded line removed → `FAIL superseded -> 7 (want 6)`; zero-job guard forced on → 6 of 10 FAIL (catches over-firing). Restored: 10 PASS; `self-test.sh` 11 PASS.
- **A-1:** no sha in this batch had a CI verdict (every run since the first commit was red or cancelled with no jobs). The Step 5 verdict is the run id on a head carrying the whole batch, written here once it is graded. **Graded: CI run 48677050387 at f78a182f3d7397dff6b2d14e61b9326fe020dc04, 4/4 success (TypeScript Check, Test Suite, Build, Docker Build).**
- **A-6, for the OBJ-7 re-baseline:** 66 of 98 completed CI runs on the branch, 2026-12-07T04:52Z to 12-10T23:39Z (Langston's GitHub Actions count) were the superseded case, so exit 6 is the normal answer here and the head moves too. M-1..M-5 must price branch traffic separately from repair turns.

## r3 additions (2026-12-15, with pre-audit r3; for Langston's Step-2 re-ruling and a Step-4 look at the changed scripts)

| file | what | answers |
|---|---|---|
| `scripts/crew-tooling/chores/run-guards.mjs` | NEW. Shows every PreToolUse guard for Bash in `.claude/settings*.json` the wrapper's real inner command (same payload, `CLAUDE_PROJECT_DIR` set); refuses (exit 2) on a guard exit 2, a deny/block JSON decision, a guard that does not finish, or an unreadable settings file; keeps no copy of the guard list | pre-audit A8 |
| `scripts/crew-tooling/chores/commit-push.sh` | runs `run-guards.mjs` with the inner `git commit … -- <paths>` before committing and the inner `git push` before pushing; a refusal is new exit 79 (`guard`), before commit = nothing committed, before push = local commit kept and named | A8 |
| `scripts/crew-tooling/chores/post.sh` | runs `run-guards.mjs` with the inner `cc-send --sender '<S>' --message "$(cat <no-space local copy>)"`, the form the PM slot guard resolves (`guard-pm-slot.mjs:60-82`), before the copy to Helsinki; refusal = exit 79, nothing sent. Control: a slotting body naming NEW Claude with no fresh record is refused with the body quoted (exit 2); a plain status body passes (8 guards, 0 refused) | A8 |
| `scripts/crew-tooling/chores/self-test.sh` | cases g (a throwaway guard refusing the inner commit: exit 79, HEAD unchanged) and h (refusing the inner push: exit 79, one local commit, origin unchanged) | A8 |
| `scripts/pm/token-measure/chains.py` | NEW. Per-chain completed attempts, calls, turns, and errors sorted by the stated predicate; `--sample N` draws errors for the hand check | M-1, M-4 |
| `1-system-manual/DEPLOY_WINDOWS.jsonl` | three `amend` rows on the B-WORKFLOW-TRIM window: until_event (per-attempt read and the band), expected_by 12-28, review_by 12-29 | M-2, M-5 |

Proof run at r3: `self-test.sh` 13 PASS (a, a-content, b, b2, c, c2, e, e2, f, d, g, h, ledger), `ci-wait-self-test.sh` 10 PASS; `run-guards.mjs` against this clone runs 8 guards on `git status` (0 refused) and refuses a stderr-silenced git object read through `guard-governed-read.mjs` (positive control); `obs-windows.py census` reads the amended window and exits 0.

### r4 additions (Langston r3 ruling 1582679575559675993)
| file | change | answers |
|---|---|---|
| `scripts/pm/token-measure/chains.py` | `sort()` reads `CHORE-FAIL <script> stage=<name>` first (behind -> traffic, guard time-out -> environment, guard refusal -> mistake, exits 73/74/78 -> new "newly caught" column, reported not judged); zero-attempt chains print `n/a` | M-4, M-2, M-1 limit |
| `scripts/crew-tooling/chores/post.sh` | strict argument parsing (dangling `--sender`, unknown option, second file: exit 64); the guarded copy is the sent copy, 0600 under `$HOME/.cc-post`, hash re-checked before scp (exit 78) | C-1, C-2, C-3 |
| `scripts/crew-tooling/chores/run-guards.mjs` | LIMIT block: no `session_id`/`transcript_path` in the payload (no blocking guard reads them); time-out refusal sorted as environment | C-4, C-5 |
| `scripts/crew-tooling/chores/self-test.sh` | cases i1, i2, i3 (post.sh argument refusals under a 10 s timeout) | C-2, C-3 |

Proof run at r4: `self-test.sh` 16 PASS; baseline re-run reproduces r3 exactly with the new sorter (889/306/1,108/402; 47/15/12/9; newly caught 0).

## Step 7 — first-pass live test by PM Claude (2026-12-16, at 3e9c37016 on the branch; scripts graded at 79147683b)

No staging UI surface: this batch changes crew tooling only (scripts run from the clone; nothing deploys to staging, nothing renders on a page). Verification is by the same instrument the crew will use, each with a control that must come out differently.

| check | command | result | control |
|---|---|---|---|
| CI wait, green | `ci-wait.sh 79147683bac173f45972e381c547be6cd79577a6 120` | `CI GREEN 4/4`, exit 0, 3.4 s | — |
| CI wait, refuses a short sha | `ci-wait.sh 79147683b` | `stage=usage`, exit 64 | negative |
| CI wait, cancelled run | `ci-wait.sh 40107532525a…` | `stage=superseded`, exit 6 | negative: the cancelled r3 run reads NOT green |
| ledger | `~/.claude/chore-runs.jsonl` | one line per run above: exit 0/green, 64/usage, 6/superseded, script blob 0cd51747 | lines appear for failures too |
| close checklist | `gov-checklist.mjs B-WORKFLOW-TRIM --ref origin/migration/aws-supabase` | reads class non_architecture from the scope at 3e9c37016, lists 6 REQUIRED checker-graded rows + the sprint row, exit 0 | — |
| save | `stage.sh` + `commit-push.sh` | this commit | see its ledger lines |
| post | `post.sh --sender "PM Claude"` | the Step 7 report on Discord | see its ledger line |

Codex use: the scripts are bash + node and run unchanged on a Codex shift. The OBJ-7 measured-week reader (`chains.py`) reads Claude transcripts only, so a Codex-run week is not comparable to the Claude baseline; disposition in the Step 7 report.

## r5 — both crews (KD-246, OBJ-8), for Coltrane's Step-4 read

| file | change |
|---|---|
| `scripts/crew-tooling/chores/post.sh` | sender list read from CREWS 'claude' AND 'codex' (was 'claude' only) |
| `scripts/crew-tooling/chores/_ledger.sh` | new `crew` field from `CLAUDECODE` / `CODEX_THREAD_ID` |
| `scripts/pm/token-measure/chains.py` | the reading split into two sources (Claude transcripts, Codex thread_items) yielding one event shape; counting unchanged; `--crew` flag |

Proof run 2026-12-16 ~14:45Z: Claude default reproduces the baseline exactly (attempts 889/306/1,108/402; mistakes 47/15/12/9). Codex 11-25..12-01: attempts 632/385/990/384, mistakes 80/49/84/69 (the sorter is rougher on Codex output: a PowerShell `throw` sorts as a mistake, not intentional; compare Codex with Codex only). `post.sh --sender "OLD Codex"` passes the name check (refused only for the missing file); `"Bogus Codex"` refused 64; with `CODEX_THREAD_ID` set and `CLAUDECODE` unset the ledger line reads `crew: codex`; self-test: no FAIL lines.

## r6 — same-crew safety gate and matched Codex token measurement

- The observation carrier and pre-audit use the exact Codex baseline bounds, fractions and minimum attempt counts on the first measured Codex week. The separate Claude baseline remains applicable on a Claude week.
- `scripts/pm/token-measure/codex-tokens.py` reads response-level usage on only the four standing builder threads and joins it to completed chore attempts. It reports mixed-turn and repair coverage limits and groups by owner, model and reasoning effort. Its known-result control distinguishes four from one model requests inside a user turn and detects the cost of a repair.
- Baseline replay on the four matched GPT-6.2 Sol High threads: 1,997 completed chores (632 save, 385 CI, 980 comms), 442 chore-bearing turns and 29,866 model requests, with usage records for all 442 turns. Gross usage was 4,890,783,153 request tokens, including 4,811,485,568 cached input tokens. A short S9 live-telemetry read through 13:58Z matched all four builders to usage and flagged OLD's open CI wrapper recovery at the right boundary. The short read is an instrument check only.
- The fresh reader reproduced both baselines and found two controls. The bounds in `chains.py` now apply as UTC instants at millisecond resolution instead of comparing timestamp strings. A linked CI repair closes on a successful wrapper wait for the same commit. The self-test plants both an unrelated CI read and a successful wait on a different commit and requires the intervening repair to remain charged.
- Route the corrections to Coltrane for a fresh Step 4 grade. The independent Step 8 check follows that grade.

## r7 — distinguish canceled CI and verify repair completion

- Coltrane's 2026-12-17T14:24:49Z replay had 79 CI attempts and 16 mistakes. The earlier reader labeled one run canceled before any jobs as a 17th mistake, enough to trip the 16.40 limit. `chains.py` now reports the wrapper's exit-6 result separately, outside the mistake numerator. A non-cancel no-job failure remains a mistake in the planted control. Reconcile any established cause separately against the ledger.
- `codex-tokens.py` records a wrapper failure even when a compound command returns zero or a shell prefix precedes the marker. CI repair clears only on all four success rows followed by `CI GREEN 4/4 <same SHA>` without a wrapper failure. The sensitivity retains the following repair turn after masked, quiet or stale-summary output and excludes the unrelated turn after a genuine exact-SHA green retry. The earlier 400, 100 and 300 fixture controls still apply.
- Re-run `chains.py --self-test` and `codex-tokens.py --self-test`, then grade the matched baseline. Keep collecting S9 records. Step 8 follows the exact r7 Step 4 ruling.

## r8 — retain masked waits with shell-expanded refs

- Coltrane's 2026-12-17T14:44:08Z replay found a masked failure in `ci-wait.sh "$sha" || true`. The output reported the wrapper failure, but the command had no literal SHA and the meter lost the repair.
- Detect the wrapper failure independently of SHA extraction. An unresolved CI repair remains open for ledger audit even after another wait provides genuine green evidence for a literal SHA. The control confirms the CI attempt, the failure turn and the repair usage all remain attributed.

## r9 — keep composite wait failures unresolved

- Coltrane's 2026-12-17T14:58:32Z replay combined a canceled variable wait and a green fallback wait in a single shell result. R8 linked the cancellation to the fallback's literal SHA, which could clear the repair on a later pass of that ref alone.
- Require exactly one wait invocation before linking a shell result to a SHA. Multiple waits in one result preserve the failed attempt and subsequent repair usage for the ledger audit without pairing it to any one ref. Replay covers both a variable-first fallback and a literal-first fallback.

## r10 — link a failure only to a direct, literal wait

- Coltrane's 2026-12-17T15:06:49Z replay hid the first wrapper path and SHA in shell variables. A fallback to a known SHA could still be the only literal wrapper found in the command, so counting names was insufficient.
- Link a repair to a SHA only when the whole command identifies one direct wait with a literal SHA. Support a direct wait with an optional timeout or `|| true`. Other commands that produce a wrapper failure marker carry an unresolved CI repair. Test a fully variable command, a variable wrapper followed by a literal fallback, the prior fallback forms and a direct exact-SHA retry.

## r11 — count failures when the wait command uses shell variables

- Coltrane's 2026-12-17T15:13:49Z replay passed the r10 token meter and found that the pause measure still dropped a CI failure when both the wrapper path and SHA were shell variables.
- Read the wrapper's CI failure marker before filtering by command text. The regression uses the same event shape and counting function as the transcript readers. For both literal and variable-path waits it counts 79 attempts, giving 16 mistakes plus one cancellation for a canceled run and 17 mistakes for a startup failure.

## r12 — count confirmed successes with shell-variable paths

- Coltrane's 2026-12-17T15:23:39Z replay confirmed r11's failure cases. He found that both meters still skipped four successful expanded-path waits, lowering the pause limit from 17.06 to 16.40 and misgrading 17 mistakes.
- Both meters read the same success evidence: the wrapper's exact SHA with all four preceding success rows. A successful expanded-path wait counts as an attempt. A known repair still closes only on a direct wait whose SHA matches the complete success evidence. Cover 83 attempts, a skipped job, and the known repair remaining open after an expanded-path success.

## r13 — the run ledger proves each CI wait; still running is not a mistake (2026-12-23)

Design cleared by Langston in 1585148626013917257, eight items folded. Code: `chains.py`; one printed limit in `codex-tokens.py`; `README.md`.
Kept from r12: the classifier, the success evidence, the cause order, every one of Coltrane's controls.

**PREVIOUSLY STATED / NOW / REASON.** Previously (ask at `79e106e44`): 26 of the baseline's 49 CI mistakes were in-progress reads, giving 23 of 385, 32 of 469 and a line of 38.6.
Now: **9** of 49, giving **40 of 385, 43 of 462 and a line of 61.9**. Reason: the first script matched any output that mentions a run in progress. Reading all 49 and all 24 non-wrapper S9 rows by hand,
17 of the 26 had failed for another reason (a missing ref, a search with no match), and so had all 11 on the S9 side. The rule now needs an explicit exit rule in the command and an unfinished state in the output. The result is unchanged: under the line.
Seven more baseline rows failed a CI gate without saying why; if all seven were still-running too, the line is 52.2 and 43 is still under it.

**Results (reported fact; the data is on the laptop).** Both baselines of record reproduce exactly: Codex 632/80, 385/49, 990/84, 384/69; Claude 889/47, 306/15, 1,108/12, 402/9.

| Codex, 2026-12-17T13:30:50Z to 12-22T18:26:54Z | baseline | observed | line | verdict |
|---|---|---|---|---|
| save and sync | 80 of 632 | 99 of 711 | 109.0 | under |
| comms | 84 of 990 | 40 of 616 | 66.7 | under |
| CI as registered: still running is a mistake on both sides | 49 of 385 | 165 of 462 | 74.1 | **PAUSE** |
| CI, only the wrapper timeout removed: not like for like, because the baseline keeps its own nine (M-4) | 49 of 385 | 43 of 462 | 74.1 | under |
| CI, still running removed on both sides | 40 of 385 | 43 of 462 | 61.9 | under |

Commands per completed attempt: save 9.10 to 5.04, CI 9.90 to 5.42, comms 4.21 to 4.17, deploy (control) 1.61 to 1.26.

| Langston's item | answer | where |
|---|---|---|
| 1 denominator; repair | The table was already per completed attempt as `chains.py` defines it: for CI, a push followed by at least one CI read, whatever it answered. The stricter count, attempts that got a final result, is printed beside it: 277 of 385 and 338 of 462, so 13.77 to 7.41 commands. The saving is 45% one way and 46% the other. Repair stays in: an attempt is one push, so every repair command raises the ratio | header, `CI answered` |
| 2 three rules | all three printed, with the reason the middle one is not the verdict | `--baseline` |
| 3 hardcoded 43 | no count is typed in; all come from one run | `--baseline` |
| 4 two counters | one `measure()`; without ledger rows it is the r12 reading, printed in brackets beside each r13 number | `measure(sources,rows=None)` |
| 5 the join | Limit stated in the header. A row must fall inside the command's own start and finish with no slack; a timeout of N seconds needs a command that lasted N seconds; two waits side by side each get their own row. A replay in the same second as the genuine wait still leaves one row and one wait. **Positive control: the only 4 stamped results with no row are NEW's four saved-log reads of 12-20**; 432 of 436 have one | `fits()`, `prove()`, self-test |
| 6 dead clause | Gone with that script. The other arm was live: 88 S9 commands filed under CI name the wrapper and ran none, for example `Get-Content scripts/crew-tooling/chores/ci-wait.sh -TotalCount 105` | `named` |
| 7 fixed end | Both intervals, minimums and the exclusion are registered in `DEPLOY_WINDOWS.jsonl`. Disclosed there: r12 had already been run on the Claude interval to 04:00Z. It has not been read with r13 | `DEPLOY_WINDOWS.jsonl` |
| 8 governance | the declared-open row | `GOVERNANCE_EXCEPTIONS.md` |

**Two limits to weigh.** On the Claude side the ledger shows failures that a pipe to `tail` hid from the baseline week, so the comparison leans against the commands, never for them.
A background wait on the Claude side is timed to the notification that names it.

**Found while building:** the first matcher gave both rows to one of two side-by-side waits and lost 10 real ones; fixed, with a control. `--crew claude` without dates crashed in r12; fixed.

## r14 — Langston's Step 4 items on r13 (1585158072563925055, PROCEED on the diff), 2026-12-23

Every r13 result above is unchanged: rerun with r14, all five verdict rows, 462 and 338 are identical. The Claude interval has not been read with r13 or r14.

| Item | Done | Where |
|---|---|---|
| 1 the row names a commit | The header said it did not; that was wrong and is corrected. **The preference is used only between two commands that finish in the same second.** Ranked higher, as asked, it lost 2 real waits and left 20 stamped results without a row instead of 4: `head` is the clone's HEAD, the same for every wait running side by side, so it handed one wait's row to the other. Two self-tests: a same-second replay of another commit's log loses to the genuine wait, and side-by-side waits keep their own rows. The second fails on the commit-first order | `prove()`, header, self-test |
| 2 `CI answered` for Claude | printed for both crews. For a window with no ledger it says it can undercount: a background wait's answer arrives in a later notification. The Claude baseline shows it, 70 of 306, so for Claude this ratio may not be compared between the two windows | `window()` |
| 3 stages | every ledger failure is counted by script and stage | `failed with stage ...` |
| still-running checks | each is printed with its command and output, to be read by hand | `STILL-RUNNING CHECK` |
| unmatched rows | listed by script and stage | `row with no command ...` |
| the loosened clause | the wording before r13 is back: a chain below its minimum is insufficient and holds the close until available. For the Claude interval only that chain runs on past the end, to the first moment it reaches its minimum. Rule, baselines and minimums unchanged. Codex is above all three | `DEPLOY_WINDOWS.jsonl` |

**What the reading must say (binding on Step 8).**
1. The two still-running columns are different things: all 122 removed on the observed side are the wrapper's own timeouts, all 9 on the baseline side are hand checks. The wrapper did not exist in that week.
2. `no-run` (exit 3) also means CI never answered and is counted as a mistake: **5** for Codex.
3. Ledger rows: 1,933 in the window, 1,917 matched, **16 with no command: 6 stage, 5 commit-push, 5 post, all successes, no CI row among them.**
4. Save and sync at 99 of 711 is not like for like. 16 ledger failures (guard 7, fetch 5, behind 2, add 1, paths-differ 1) are stages the baseline week had no wrapper to report. Nobody may read it as mistakes going up.
5. For Codex the still-running rule came after the data: the registered reading is the PAUSE, 165 of 462, and "under" is an argued reclassification. The close may not weigh them equally. **The Claude interval is the only pre-registered test. No further change to the rule, baselines or minimums before it is read, and a bad result is a PAUSE, not a fourth row.**
6. On the Claude interval, any still-running check is listed one by one and read by hand, not only counted.

### r14 final — Langston accepted item 1 and bounded the run-on (1585170005547425925), 2026-12-23

- **Item 1 accepted**, reproduced by him with the commit-first mutant. Header now also states the other tie: two genuine waits on one commit in one second can swap rows, and no count changes.
- **S9 is not evidence for the tiebreak.** 462 and 4 are the same as r13, so it changed no S9 assignment. The two self-tests are the evidence.
- **The run-on ends after 48 hours at most** (2026-12-26T13:30:50Z). Why 48: his projection leaves comms about 130 attempts short, and the measured rate while active is about 20 an hour, so 48 hours covers it with room for idle time. PM set the length; he set that there must be one.
- **At the bound (1585171600049704963):** `chains.py` is run and its output reported. A chain still short is ungraded in both directions. Pre-audit section C makes the read wait for the minimum, so closing without it needs Kyle's recorded yes and a named later read. Nothing is declared before the bound is reached. The run-on span is reported separately.
- **B-CLOSE-MERGE:** its minimum-attempts condition is its own and the trim closing does not satisfy it. If a chain is short, activation can rest only on that batch's pre-audit line 15, a documented shortfall.
- **Fence:** a change to the wrappers, the classifier or the ledger format during a run-on restarts that chain's count. Landing r14 changes none of the wrappers.
- **Frozen from here.** A join defect found during the Claude read is filed beside the reading; there is no r15 re-run.

## Push-guard time-out fix (2026-12-23, Langston PROCEED 1585265003844608114; CI 51329744647 four green at 25f442643)

- **Why:** the TypeScript push gate ran past its registered limit under laptop load, so pushes were refused, and the stopped check left `npx`/`tsc` running, which slowed the retry (Langston 1585247859115163750; NEW's refusals).
- **What:** the gate stops itself at 360 s, inside the 420 s it registers in `.claude/settings.local.json`. A full check measured 224 to 274 s under load, so 86 s of headroom; raise both numbers together if that stops fitting. On a time-out the gate and `run-guards.mjs` each stop their whole process tree (Windows only; every clone is Windows).
- **Load-bearing:** a throw inside the gate now exits 2, a refusal. Before, it exited 1, which does not block, so the gate could fail open.
- **Proof:** self-test cases j, j2 (wrapper) and k to k4 (gate). With the gate's tree kill removed, k fails. The first version of k passed that mutant, because a plain node child dies with its parent on Windows; the stand-in now runs through a shell, as `npx` does. Off Windows the survivor checks print SKIP (run on Linux, exit 0).
- **Measured week:** the time-outs before this fix stay in the Claude interval as an environment fault (`stage=guard`, "did not finish").

## Comms run-on read (2026-12-26, for Langston)

Instrument: the registered blobs, `chains.py` `adca5a1ee` (commit `1f55c1a8e`) and `clsdef.py` `1a23d75d2`, unchanged since before the run-on. Start 2026-12-22T23:03:00Z, Claude crew, baseline 2026-12-01T09:00Z to 2026-12-07T10:40Z. No commit touched the wrappers, the classifier or the ledger format after 2026-12-23T12:42Z, so the fence held.

- **Comms, at its registered end (the first reading with 924 attempts):** 924 completed attempts, 3 mistakes, expected 10.0, line 16.3: **under, no pause.** The minimum was reached between 2026-12-24T15:10Z (922) and 15:18Z (924), read by re-running the same command at stepped ends. The r12 count reads 922 at 15:18Z and 925 at 15:26Z; the verdict is the same at both.
- **Run-on span to the bound (13:30:50Z Dec 26), reported separately:** 1,141 attempts, 7 mistakes, expected 12.4, line 19.4: under. The crew was stopped from 21:18Z Dec 24 to 09:13Z Dec 26, after the minimum was reached, so the stop did not affect the registered reading.
- **Effect (rewritten after Langston 1586385067104673847; the first version said the wrapper saved no work, which this read does not measure).** The registered Claude figure is turns per completed attempt, with deploy as the control:

  | chain | baseline | registered end | bound |
  |---|---|---|---|
  | comms, turns per attempt | 2.99 (3,317 of 1,108) | 2.87 (2,656 of 924) | 2.84 (3,243 of 1,141) |
  | deploy (control), turns per attempt | 1.24 (498 of 402) | 1.54 (149 of 97) | 1.47 (179 of 122) |

  Work per comms attempt fell by about 4%, while the control rose by about 24% on 97 attempts. The control did not hold still, so the 4% is not claimed as an effect in either direction. The baseline is fixed; 2.87 and 2.84 are both after-figures.
- **Wrapper adoption: 315 of 924 comms attempts (34.1%) went through `post.sh`; 609 (65.9%) posted directly.** Baseline: 0 of 1,108. And posts are 924 of the chain's 2,983 calls: 1,059 are inbox reads and 1,000 are wake-watcher arms, which the wrapper does not touch. So the chain's work per attempt says little about the wrapper itself.
- **The 3 mistakes:** 12-23T09:50:23Z an inbox read that exited 1; 12-23T10:56:35Z an inbox read whose Python one-liner failed; 12-24T08:34:44Z a `post.sh` call whose post was sent (1585576482858737785) before a bad `tail` option in the same command failed. None has a ledger failure row, so none is a wrapper stage failure. In the baseline, 8 of the 12 were inbox reads, 3 direct posts and 1 a watcher arm. The fall in mistakes is therefore mostly in reads, and is not credited to the wrapper.
- **Not re-judged:** save stays paused on its registered reading (1585662214826889267) and CI stays closed ungraded at 2026-12-24T13:55:26Z. The later figures the same run prints for them (save 77 of 1,021, line 68.7; CI 183, below 204) are shown for completeness only.
- **Attempts still running in the comms chain at the bound:** 0 waits, 0 checks.
- **Evidence:** `Langston Design Asks/trim-r13-evidence/claude_comms_read_20261226.txt` (both tables, the eight stepped ends, adoption, mistake lists) and `comms_adoption.py`. The steps were chosen on the attempt count alone; the mistake count was 3 at every step from 14:15Z to 16:30Z.
- **Instrument of record for the three standing readings (save, CI, comms):** `chains.py` `adca5a1ee`, `clsdef.py` `1a23d75d2`, `_ledger.sh` `45f0025f8`. They are never re-cited as if a repaired classifier had produced them. The next registered interval for the repaired save script names its own classifier blobs and re-derives both baselines with them before it opens. The freeze on the instrument is lifted (his ruling (b)); the save re-read still needs Kyle's slot.

### Comms chain CLOSED (Langston 1586388235645493383), 2026-12-26

- **Close line:** under, no pause (3 of 924 against 16.33; stable to the bound at 7 of 1,141 against 19.39). Effect not established: the wrapper sits in 315 of 2,983 comms calls, about 10% of the chain. Control not steady (+24% against −4%). Adoption 34.1% of posts, 10.6% of comms calls.
- **Why 15:18Z is the end:** it is the earliest stepped end at which the rule can return a verdict (expected reaches 10 at 924 attempts). Mistakes stayed at 3 across all eight steps, and every later end reads under.
- **The 4 mistakes in the run-on tail, classified as he asked:** 12-24T17:18:48Z, 12-24T20:48:54Z, 12-26T09:15:24Z and 12-26T11:38:15Z, all of the inbox-read form, none a wrapper post. By their output, two of them are the wake watcher's own notices (a stand-down and the catch-up warning after the crew stop). The close line needs no caveat. Adoption over the whole span is 342 of 1,141 (30.0%).
- **Bound on the ledger citation:** none of the 15 comms mistakes in the baseline and at the registered end, nor the 4 in the tail, has a ledger row. The ledger is the instrument of record for version and for save repair; it is not what caught these.

## December 30 save and push repair (KD-296, Step 4 candidate)

Kyle approved one repair and one time-limited replacement measurement after the CI speed-up at 5h2. References: 1585662214826889267, 1585663970407088229, 1587610222866989127, 1587713381173829816. The prior 72/798 pause remains evidence about the classification defect. The prior CI leg ended ungraded at 148/204.

- **Stage:** capture a Git tree and its base commit before showing the diff. The displayed patch comes from those objects, with external diff drivers and text conversion disabled. Read that output, then run `commit-push.sh --staged <BASE:TREE> <message-file> <same explicit paths>` with the printed token. A replaced receipt requires a fresh read. The token associates the command with what Git printed. The crew still reads it before committing.
- **Commit and push:** verify the newly created commit's entire tree and parent against the staged objects and persist a branch/SHA receipt before the push guard. Require the exact SHA and same branch on resume, and re-run the guard. A guard that reaches its deadline and one that refuses produce separate Save receipt stages. The TypeScript hook reports its shorter comparator deadline to the runner before any diagnostic detail, while preserving exit 2 in the normal CLI. Missing or unreadable guard configuration and incomplete comparator runs fail closed with their own stage. Shortened output cannot change these classifications. On shared head `ce1f0beb5`, the existing eight guards took 1.419 seconds for the commit command and 90.766 seconds for the push command, one local Windows timing per command. Check the live ref after the push guard and before the normal fast-forward push of the exact SHA. Require an independent remote ref read after success. Exit 76 reports Git's rejection and exit 77 withholds a success claim when readback fails. A resume of an already-published SHA reports it separately, with no second save counted. Older local work and rebased commits need fresh manual review.
- **Measurement:** use `bash scripts/crew-tooling/chores/run-pinned.sh <repo-relative chore script> <approved blob SHA> <original arguments>` for each measured `stage.sh`, `commit-push.sh` and `ci-wait.sh` call. The launcher passes the approved Git object's bytes to Bash and the ledger hashes the actual Bash input. Ordinary path calls remain available and their file fingerprints are labeled unattested. Pass the three approved blob SHAs to `chains.py` with `--verified-stage-blob`, `--verified-save-blob` and `--verified-ci-blob`. Require the printed push SHA and its matching attested ledger receipt. Join a CI wait to its verified save by its actual CI target and clone, even across a thread rollover. Use the full literal CI target SHA after the full waiter blob SHA, and run one pinned chore per shell call. The measurement joins CI by those two explicit arguments and the receipt, so it works when output is shortened and ignores any other SHA printed in the call. Grade eligible saves and waits from their own receipts. A separate failing command in the same shell call is reported alongside the cohort and does not change a successful chore. Report manual calls, unlinked failures, and unknown stages separately. Stop on a conflicting wrapper version.
- **Tests:** run `bash scripts/crew-tooling/chores/self-test.sh`, `bash scripts/crew-tooling/chores/ci-wait-self-test.sh`, `python scripts/pm/token-measure/chains.py --self-test` and `python scripts/pm/token-measure/chains.py --self-test-save`. The disposable remote covers overwritten receipts, suppressed diffs, exact-commit resume, concurrent advancement, Git rejection, failed verification after upload, and the pinned save path. The waiter fixtures cover a different checkout HEAD, file replacement before and during the wait, and an ordinary path invocation. The classifier controls reproduce 204 eligible waits with 31 unrelated failures either in separate calls or in the same shell calls. One wait moved to a new thread still counts, while the same wait in a different clone does not. A linked failing wait contributes one mistake. Pinned Save exercises real guard timeouts before both commit and push, checks that the remote did not advance, and verifies an exact-SHA resume. It also exercises the TypeScript comparator deadline, a failed baseline, a missing comparator, and malformed guard configuration through the pinned wrapper. The classifier gives the same outcome for 34 guard timeouts and one deliberate refusal with full output or its last line, across 190 verified saves.
- REVIEWER: claim only · could the inspection and remote proof agree for an unread save? · found that a concurrent stage could overwrite the displayed receipt and an external diff helper could hide the patch · re-derived in the local disposable-remote controls.

### One rerun proposed for registration

- Start after exact-ref review, all seven CI jobs pass, and the repaired file versions and instructions are confirmed in the four building clones. Record the prospective UTC first-use boundary, duty spans and exact file versions. PM owns the hourly tally and returns. Compare the active Codex cohort with the fixed November 25 to December 2 baseline. Include only commands that start and finish inside the same active segment, with the matching receipt in that segment. Exclude crossing and in-flight calls, including at first use and cutoff. Separate still-open command evidence from a genuine orphan before declaring a pause. Keep Comms closed.
- The replay on the four building checkouts reproduced the Codex baseline from 2026-11-25 00:00 to 2026-12-02 00:00 UTC: Save mistakes 80 of 632 completed attempts, CI 40 of 385 under the split rule, or 49 of 385 counting correct still-running reports as mistakes. The Claude baseline from December 1 09:00 to December 7 10:40 UTC returned Save 47 of 889 and CI 15 of 306. Keep the historical counting basis visible when comparing the more conservative verified cohort. Publish adoption and coverage before interpreting any change in rates.
- Finish at the first 204 eligible CI attempts, with at least 190 eligible saves. Apply the first-204 limit by ledger append position, including when receipts share a timestamp. Freeze the matching command evidence at that prefix and record its checksum. Use `--verified-ci-limit 204` with active UTC spans supplied by `--verified-duty <start>/<end>`. For the terminal read, give `--verified-evidence-out` a new path in the private local PM data directory and retain the resulting receipt. Use `--verified-evidence-in` with the same range and pinned blobs to replay. Unlinked manual context within the ending second is excluded from the frozen prefix since it has no receipt order. Hard backstop January 10, 2027 at 00:00 UTC, with reviewer read due January 11 at 00:00 UTC. Report pending CI and final answers separately, plus adoption and the mix of fallbacks. For the operational CI pause, use the registered still-running-included comparison to 49/385. Report the split comparison to 40/385 alongside it. Save uses 80/632. Apply a rate-based pause only from 79 eligible attempts in the affected leg, when mistakes exceed expected plus twice its square root. Stop immediately on a wrong or unconfirmed push, unmapped stage, conflicting measured script version, or more than one repair turn in a UTC day. At any pause, including a repeat CI pause, file the terminal read with the reason, return to manual saves, mark short or invalid legs ungraded, and request Coltrane's disposition. A short leg at the backstop also returns to manual. One interval only. Close Merge activation still requires the reviewed end disposition.
- This is a crew-tool observation. It requires no staging hold, deployment or application restart. The exact start and cutoff receipt is filed when the reviewer clears the plan and rollout is confirmed.

### KD-296 December 30 review amendments

- Measured Save requires the standing path-limited commit, TypeScript baseline, PM slot and PM decision guards. Missing registrations, absent guard files or a required guard process error block the operation as `guard-incomplete`. The existing ordinary invocation and Discord path still read the configured commands as before. A missing or malformed TypeScript baseline returns a distinct incomplete outcome through the existing refusal path. A valid baseline with an actual TypeScript regression still reports `guard-refused`.
- At a duty boundary, an explicit CI outcome reconciles overlapping waits for the same clone and commit. If surviving candidates still straddle the boundary, keep the receipt visible as ungraded and require reconciliation. The replay fixture keeps 79 eligible attempts with 16 timeouts when a same-second off-duty timeout arrives before or after the on-duty green receipt. Removing their outcome evidence surfaces both receipts for reconciliation.
- A settled attested `push-unconfirmed` receipt requires an immediate stop even when its shell record is absent. Preserve it as evidence, reconcile against the live ref and original command, and establish disposition before a terminal snapshot is frozen. Report ambiguity separately from the measured mistake rate. Neither case authorizes a replacement interval.

### Invocation evidence and fail-closed review amendments

- Each measured Stage, Save or CI call uses `run-pinned.sh <path> <approved blob> --receipt-id <new 32 lowercase hexadecimal characters> <arguments>`. Write the identifier literally, freshly for each shell call, including every retry. A random UUID with hyphens removed, generated before the call, works. Run one wrapper per shell call. The launcher and the actual shell record the same identifier. The verified reader joins one receipt to one command on identity within the clone, script, actual blob, checkout and call interval. CI also requires the exact literal target. Duplicate identifiers, missing IDs and conflicting claims require reconciliation and cannot enter the measured rate. Ordinary unpinned saves and historical readings do not acquire an invocation claim.
- This identity takes precedence over timestamps and shortened output. A crossing invocation can remove only its own proven receipt from rate eligibility. The revised collision control retains 17 timeouts of 79 eligible attempts even with a crossing duplicate target and only one stamped shell result. An unrelated crossing Save with the wrong blob cannot erase an attested unconfirmed push or unblock the terminal freeze.
- The measured Save path blocks if the real PM decision reconciler cannot read the staged ledger or lacks its placement column. A missing slot citation in a readable ledger remains a deliberate refusal. The TypeScript comparator refuses compiler launch failures as incomplete even with an empty valid baseline, while real type regressions still carry their prior meaning.

### Required check completion and receipt integrity

- Resolve the single configured push destination, then use that endpoint for the pre-push read, upload, and independent readback after any Git exit. A matching SHA proves publication even if the connection failed while returning the result. A rejection counts as such only when Git's structured row names the same proposed update and a readable live ref differs. An inconclusive result remains unconfirmed. Record the verified commit directly in the receipt so a checkout change after upload cannot change the recorded SHA.
- Before a measured code push, run the existing TypeScript comparator on the verified commit's own TypeScript, JavaScript and JSON inputs under a temporary directory. Install the dependencies from that commit's lockfile in the same directory without install scripts. A missing or unreadable dependency lock or failed installation blocks the automated push. Read the touched-file set from the candidate and its parent. Uncommitted source and the clone's installed packages cannot change this result, including during a resumed push. A specific diagnostic regression still blocks a push when many older errors disappear on the same run. The strict PM decision path uses the reconciler's actual outcome to distinguish a slot refusal from an anchor warning that happens to contain placement text.
- For the rerun, quoted and unquoted receipt flags use the same command identity. An ordinary post in a compound shell call cannot stand in for the measured wait receipt, and ordinary fallback receipts remain outside the measured rates. A push that started on duty retains its unconfirmed outcome even if it finished after the duty cutoff. This applies to both the matched ledger entry and the shortened receipt-write notice that carries the original outcome.

- A generic Node exit is not a completed result. Pinned Save accepts only the PM reconciler's explicit clean, warning or placement result and the TypeScript comparator's explicit pass or evaluated refusal. The PM reconciler's placement result blocks even when its diagnostic text is unavailable. Missing scripts, startup faults and a silent comparator exit stop Save as incomplete, while verified rule refusals retain their own category. The normal CLI exit conventions remain available to existing manual callers.
- A pinned chore exits 81 if the ledger append fails. The output includes the original outcome and invocation identifier, including an unconfirmed push or a CI timeout. The success summary is emitted only after the receipt is appended. A remote push can already have happened when its receipt fails. On an incomplete result preserve the commit and original command, verify the live ref independently, and route the difference to PM for disposition. Never repeat that push just to produce a receipt.
- Before reading either rate or the 204th eligible check, reconcile every settled literal invocation to one receipt in the active duty slices. The reader refuses a graded result, cutoff and freeze if that evidence is missing or disputed. A settled attested unconfirmed push remains a hard stop even when matched to a command that crossed duty. An outcome that cannot be recovered is filed as an ungraded stop with the original private evidence and the reviewer's recorded disposition. It creates no new interval and cannot be turned into a graded freeze by removing the line.
- Recognize Bash and PowerShell continuations in literal invocations. Check any command that started during duty for unconfirmed publication or a conflicting version independently of rate eligibility and receipt uniqueness. A Save still open at the candidate cutoff keeps it provisional until the publication evidence is settled.
- Carry the first rate pause and its original counts into the terminal result. Stop at that receipt if it precedes the 204th check, and label any leg short of its minimum ungraded. The frozen evidence binds the November 25 to December 2 comparison window and its exact counts so later edits to historical inputs cannot alter the result.
- Added controls for missing PM reconciliation, comparator startup and silent exit, missing ledger on both green and timeout CI outcomes, missing settled waits and the matched crossing unconfirmed push. The existing successful comparator and deliberate rule refusals remain positive controls.
- Every attempted push gets an independent live-ref read even when Git returns nonzero. Exact confirmation permits a success receipt. When the live ref differs, only a Git rejection record naming that exact refspec can be treated as a rejection. A generic transport error or an unavailable remote read is an unconfirmed push. A disposable bare remote proves an upload can succeed before the response is lost, and shows the different outcomes for an actual rejection and a generic failure without an update.
- Resolve and recheck the temporary remote's effective push and read URLs after the guards run. If a second Git URL rewrite sends either to another remote, refuse before the upload. Check the effective read URL again before accepting the independent readback.
- Require the compiler snapshot to be outside the active checkout with no ancestor `node_modules`. Reject a temporary directory set inside the checkout. On Windows, when the configured temporary directory has ambient dependencies, try the user’s Local App Data folder and verify that it has neither problem before creating the private snapshot.
- Invoke the candidate's installed TypeScript entry point directly in pinned Save. The fixture disables npm's executable links and puts a passing `npx` on `PATH`. The installed compiler still rejects a real regression and accepts a clean candidate.
- Recognize actual pinned shell calls before validating their receipt IDs. A missing or malformed ID requires reconciliation, while a quoted example passed as data is ignored. The matched receipt assigns the command to its measurement, even when the call also mentions another chore. Reconcile Save's claimed publication SHA and keep a genuinely open CI call pending. Commands proved to belong entirely outside duty do not enter either rate.
- Keep line boundaries after inline shell comments and keep quoted separators within the argument. Exclude an attested off-duty receipt only with a unique, exact invocation match. Check unmapped outcomes before slicing the measured population so crossing duty end cannot clear a stop condition.
- Stop rate eligibility at the registered January 10 UTC backstop even when the read extends beyond it. Keep a Save which was already in flight at the cutoff visible until its outcome settles. Retain the crossing command and receipt as separate settlement evidence under the terminal checksum without including them in the measured rates.
