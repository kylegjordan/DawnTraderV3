# B-WORKFLOW-TRIM — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture · owner PM Claude (CC-PM) · reviewer Langston · scope r3 · **pre-audit r3** (2026-12-15)
STEP: 5 of 11 done (CI 48677050387, 71122e875) · NEXT STEP: 7 of 11, held by Langston's Step-2 ruling until this r3 answers
OBJ-7 M-1..M-5 (1580717360632045599) and the branch-traffic addendum (1580733752542232755). Step 6: none (no staging change).

**PREVIOUSLY STATED / NOW / REASON (CLAUDE.md §9.2)**
| | previously (r2, A7) | now (r3) | reason |
|---|---|---|---|
| unit of the mistake leg | Bash calls, 9,364; error share 1.5% | completed chain attempts (A7.1): save/sync 889, CI 306, comms 1,108 | M-1: a wrapper collapses ~4 calls into 1, so a per-call rate rises with no change in mistakes |
| what counts as a mistake | every error result | errors sorted by a stated predicate (A7.2): mistake / traffic / environment / intentional / probe | M-4: 99 save/sync errors held 24 hook time-outs, 19 push races and 9 deliberate script stops |
| save/sync baseline | 2.4% of calls | **5.3 mistakes per 100 attempts** (47 of 889) | the two changes above |
| pause rule | rate above 1.5% | per-chain count band with a minimum attempt count (C) | M-2 |
| what the wrapper shows the app's guards | (not examined) | the real inner commit, push and send (A8) | found in r3 |



## A. AUDIT

**A1. Trading system untouched.** Nothing under `server/`, `shared/`, `client/` or `drizzle/` changes. The new files sit in
`scripts/crew-tooling/chores/`, `scripts/crew-tooling/gov-checklist.mjs` and `scripts/pm/token-measure/` (measurement).
System Impact Map and System Manual: no component of the trading system is upstream or downstream of these scripts, so
neither document changes; their silence on crew tooling is correct (they map the trading system), not a gap.

**A2. Sources read (of the six).** (1) code: `config.mjs` exports `DOCS`, `CLASS_DOCSET`, `REQUIRED_IF`, `LEDGER_ROWS`,
`CHANGE_CLASS_MARKER`, `VALID_CLASSES`, `DEFAULT_CLASS`, `SCOPE_DIR`, `batchIdToFileRegex` (lines 89-253 at b0088dc84); the
generator imports these, never copies them. (2) history: the §4.5 watcher loop a89c72d6b (B-TOKEN-BURN-CUT Step 6) and the
lease #1140; `CLASS_DOCSET` 3d3dce073 (B-GOV Step 3). (3) rules: CLAUDE.md rule 25 / 25.c (explicit paths, read the staged
content), §7.1 (fetch first, a rejected push means pull), workflow-05 (four named jobs). (4) ledger: B-WORKFLOW-TRIM is not
in BATCH_CATALOG or RUNNING_ISSUES. (5) database / (6) UI: not applicable, no trading data or screen involved.

**A3. Rule 25 is the risk, and the split keeps it.** One "commit and push" command would let a session commit without
reading. So the chain is two commands: `stage.sh` prints the staged diff and records a fingerprint (the index tree);
`commit-push.sh` refuses unless the index AND the files are exactly what was printed. Found while drafting, and independently by Langston at Step 1: `git commit --
<paths>` takes the WORKING-TREE copy, so an edit after the read would be committed unread; `commit-push.sh` therefore also
refuses when the files differ from the index (exit 74). Self-test proves it (cases c2, e, e2: the committed blob equals the blob read at stage).

**A4. Shared temp file.** Today every session copies its Discord text to the same-named file on Helsinki, so two sessions
posting at once can send each other's text. `post.sh` uses a unique file per post and removes it.

**A5. Watcher loop (OBJ-4): DROPPED** at Step 1 (Langston: the wake layer is CC-A's and Infra's; the runbook and §4.5 are
two copies already; its move is under T18). No file of this batch touches the wake layer.

**A6. Checklist generator, tried at the ref.** Run at b0088dc84 on three batches: B-WORKFLOW-TRIM (non_architecture,
declared; sprint row, so the running plan is REQUIRED and PHASE_19_PLAN N/A), P19-B2 (no parseable class, so the
architecture set with a FLAG, and PHASE_19_PLAN REQUIRED by its predicate), B-TOKEN-ECONOMY (non_architecture). Every
class REQUIRED row matched `CLASS_DOCSET` at that ref; MEMORY and the task-list ledger row appear in all three.

**A7. Mistake baseline, measured before install (OBJ-7b), r3.** Instrument `scripts/pm/token-measure/chains.py` (new in r3);
population: the four building sessions' transcripts, 2026-12-01T09:00Z to 12-07T10:40Z, 128 files (the token baseline's window).
Re-run: `cd ~/.claude/projects && python3 <clone>/scripts/pm/token-measure/chains.py [start] [end] [--sample N]`.

**A7.1 The unit (M-1): one completed chain attempt.** save/sync: a push call (`git push` or `chores/commit-push.sh`) that returned
no error; CI: the first CI call after such a push; comms: a post call (`cc-send`, the bridge's `send`, `chores/post.sh`) with no
error; deploy: a `dt-deploy` call with no error. Calls and turns (distinct message ids) are counted per chain beside it.
| chain | completed attempts | Bash calls | turns | calls / attempt | turns / attempt | mistake / traffic / env / intentional / probe | mistakes per 100 attempts |
|---|---|---|---|---|---|---|---|
| git save/sync | 889 | 4,173 | 4,165 | 4.69 | 4.69 | 47 / 19 / 24 / 9 / 0 | **5.3** |
| CI | 306 | 1,114 | 1,114 | 3.64 | 3.64 | 15 / 0 / 0 / 0 / 1 | **4.9** |
| comms | 1,108 | 3,579 | 3,317 | 3.23 | 2.99 | 12 / 0 / 0 / 1 / 1 | **1.1** |
| deploy (control, not wrapped) | 402 | 498 | 498 | 1.24 | 1.24 | 9 / 0 / 0 / 0 / 2 | 2.2 |
Positive control: each of the five classes is non-zero in at least one chain, so the sorter can see each kind; the error totals equal the r2
per-call counts (99, 16, 14, 11), so the same errors are being sorted, not a new set.

**A7.2 The predicate (M-4), first match wins, in this order** (`chains.py` `sort()`): (1) a guard hook that timed out and failed
closed (`hook error` + `ETIMEDOUT` / `could not be run to completion`) = environment; (2) any other guard refusal = **mistake**
(a real error, caught before harm); (3) `[rejected]`, `[remote rejected]`, `cannot lock ref`, non-fast-forward, `fetch first`,
`CONFLICT (`, `have diverged` = traffic (another session pushed first); (4) network, SSH, `index.lock` = environment; (5) a
script's own `STOP #` or assertion = intentional; (6) exit 1 whose last command is a search or comparison = probe; (7)
everything else = mistake. A dirty tree that blocks a pull ("unstaged changes", "would be overwritten") is a mistake: the
session pulled without checking its tree.

**A7.3 Hand check (M-4): 24 save/sync errors drawn at random (seed 20261215), read one by one against the predicate.**
| hand reading | n | sorter | agree |
|---|---|---|---|
| genuine mistake (bad rev, exit-128 commit, missing file x2, unmatched pathspec, dirty tree x2, bare commit blocked by the guard) | 8 | mistake | 8 |
| guard hook timed out, failed closed | 6 | environment | 6 |
| deliberate script stop (recut `STOP #`, an assert) | 4 | intentional | 4 |
| GitHub unreachable | 1 | environment | 1 |
| push race (`remote rejected … cannot lock ref`) | 1 | traffic | 1 |
| unclear: exit 1/2 from a compound command, no message | 4 | mistake | (counted as mistake) |
20 of 20 decidable cases agree. The 4 unclear ones are scored mistake both before and after install, so they inflate both sides
alike; stated as a limit, not hidden. The first cut of the sorter disagreed on 11 of 24 (6 hook time-outs and 2 stops scored mistake, 2 stops and 1 dirty tree scored traffic);
the rules above are what fixed it.

**A7.4 Classifier re-baseline (M-3).** `clsdef.py` with the wrapper branches, re-run on the same window: `mistakes.py` and
`tok2.py` return the r2 figures unchanged (save/sync 10.8%, CI 2.9%, comms 8.8% of 7.22G tokens, 35,735 turns). Expected:
no wrapper existed in that window. This is the token baseline of record.

**A7.5 Branch traffic, priced (addendum).** 19 of 889 save/sync attempts (2.1 per 100) hit a push race, and 66 of 98 CI runs in
the window were superseded by a later push. The wrappers do not reduce either: traffic is reported beside the mistake leg, never
in it, and `ci-wait.sh` reports a superseded run as exit 6, not a failure. A traffic rise after install is a crew-load fact, not
a script fault.

**A8. The wrappers hid the real command from the app's guards (found in r3; disposition: folded into this batch).** The app's
guards read the command text, and a session running a chore script shows them only `bash …/commit-push.sh …`. So the tsc push
gate (#680, fail-closed), PM's decision-row and slot guards (KD-28), the bare-commit guard and the CI-citation warning would
never fire on a wrapped commit, push or post. Fix: `scripts/crew-tooling/chores/run-guards.mjs` shows each guard listed in
`.claude/settings*.json` for Bash the wrapper's real inner command, same payload shape, exit 2 or a guard that does not finish =
refuse (exit 79 in the scripts, nothing committed or sent; a refused push leaves the local commit, as exit 76 already does). It
keeps no copy of the guard list. Proved: self-test cases g (a refusing guard stops the commit, HEAD unchanged) and h (stops the
push, commit local) PASS; against the real clone it runs 8 guards, and a governed-read violation passed through it is refused by
`guard-governed-read.mjs` (positive control); through `post.sh`'s form, a slotting body naming a session with no fresh record is refused by `guard-pm-slot.mjs` with the body quoted, and a plain body passes.
**Cost of the guard pass (measured 12-15, PM clone, wall clock):** a commit 1.7 s; a push carrying only documents or scripts 1.6-2.2 s
(two runs); a post about 1 s. The full type check (about 72 s, three runs) runs only when the push carries a file that can move
the type-error count, or nothing is ahead; that is the same check a direct `git push` already pays today, so the wrappers add no
new wait there. Against the baseline (A7) the guard pass adds about 4 s per save cycle; each avoided repair turn saves minutes.

## B. PLAN (each item points at its finding)
| # | item | from |
|---|---|---|
| P1 | `stage.sh` + `commit-push.sh` + `self-test.sh` (cases a, b, b2, c, c2, d; all PASS locally) | A3 |
| P2 | `ci-wait.sh`, exit table as in scope OBJ-2 (0 green · 1 failed · 2 timeout · 3 no run · 4 neither · 5 job set) | A2(3) |
| P3 | `post.sh` (allowed senders, unique remote file, prints the id) | A4 |
| P4 | (dropped with OBJ-4) | A5 |
| P5 | `gov-checklist.mjs`, reads the table and the class at the ref, refuses on any failed read | A6 |
| P6 | run ledger `~/.claude/chore-runs.jsonl` (time, script, clone, exit, stage); nothing installed outside the tree | A7 |
| P7 | `clsdef.py` recognises the chore scripts by chain; `mistakes.py` committed | A7 |
| P8 | Step 7: each session's skill or memory points at the scripts; the window below opens | A7 |
| P9 | `chains.py` (per-attempt measure, predicate, `--sample`) committed | A7.1-A7.3 |
| P10 | `run-guards.mjs`, called before the inner commit and push (`commit-push.sh`) and the send (`post.sh`); self-test g, h | A8 |

## C. OBSERVATION WINDOW (KD-56, pre-registered before install; r3)
Row 120 of `DEPLOY_WINDOWS.jsonl`, amended in this commit. **Opens** when the scripts reach the sessions (Step 7). **Reads**
after seven days of use AND once each wrapped chain has reached its minimum attempt count below; if a chain has not, the read
waits for it (an event, not a date).
**Savings leg (M-1):** turns per completed attempt per chain (`chains.py`, A7.1: save/sync 4.69, CI 3.64, comms 2.99), and the
token share (`tok2.py`, A7.4), on the matched days, with every turn spent repairing a failed script counted against the wrapper
(the run ledger names each failed stage).
**Mistake leg and pause rule (M-2):** per chain, `expected = baseline rate x attempts` (save/sync 5.3, CI 4.9, comms 1.1 per 100).
The scripts are taken out of the instructions and Langston rules if, once a chain has at least its minimum attempts,
**mistakes > expected + 2·√expected**. Minimum attempts are set where expected reaches 10, so the band is not noise: save/sync
200, CI 200, comms 900 (a baseline week held 889, 306 and 1,108). Also paused, at any count: more than one repair turn per day
in the run ledger. Traffic and environment are reported, not judged (A7.5).
**Carriers (M-5), each one a thing that runs, not a promise:**
- commit side: `commit-push.sh`'s per-file blob assertion before the push (exit 78) and the guard pass (A8, exit 79);
- post side: `post.sh` prints the message id and fails without one, so every post is reconcilable against the Discord log;
- the window: row 120's `review_by` makes `obs-windows.py census` report it STALE and `dt-deploy` notify its owner if the read
  has not been made, whether or not PM's hourly guard is running (it is off under the usage stop);
- the read itself: PM runs `chains.py` on the window and posts the per-chain line to Langston; the weekly line goes to Kyle.
Other signals read at the same time: `MISTAKE:` trailers on save/CI/post, governance-checker MISSING alerts, REQUIRED rows marked N/A.

## D. PLAIN-LANGUAGE SUMMARY
Nothing in the trading system is touched. The save-and-push command stays a two-part command so a session still reads what
it is saving; a gap where an edit after reading could slip in was found and closed. Before anything is installed, the
crew's current rate is about 5 real mistakes per 100 saves, 5 per 100 test waits and 1 per 100 posts; the new commands are
judged against those, once enough of each has happened to tell a real change from chance. r3 also closed a gap: the new
commands would have slipped past the safety checks that watch every save and post, and now they pass through the same ones.

## r4 — Langston's r3 ruling (Discord 1582679575559675993, at 40107532525, KD-245)

Verdicts: M-1, M-3, M-5, traffic and A8 PROCEED; M-2 and M-4 HOLD on one fix; Step 7 not held, the fix lands in this commit.
| point | r4 answer | where |
|---|---|---|
| M-4/M-2: the sorter would relabel the same event once a wrapper catches it earlier (a push race refused at exit 67 read as `mistake`; a guard time-out at exit 79 read as `mistake`), ~4.8 per 100 of relabelling alone, enough to trip the pause band | `sort()` now reads the scripts' own stamp `CHORE-FAIL <script> stage=<name>` first: `behind` -> traffic; `guard` with "did not finish" -> environment; `guard` with a real refusal -> mistake; `index-changed`, `worktree-changed`, `blob-mismatch` -> a new **newly caught** column, reported and not judged (no counterpart existed in the baseline) | `chains.py` `sort()`, `NEWLY` |
| M-1 limit: a zero-attempt chain printed a rate off a denominator of 1 | a zero-attempt chain prints `n/a` and the header says it is no measurement, not 0 | `chains.py` output |
| baseline of record | re-run at the default window (12-01T09..12-07T10:40, 128 transcript files) with the new sorter: save/sync 889 attempts, 47 / 19 / 24 / 9 / 0, **5.3** per 100; CI 306, 15 mistakes, **4.9**; comms 1,108, 12, **1.1**; deploy 402, 9, 2.2; newly caught 0 in every chain (no wrapper ran that week). Identical to r3, so the A7 band arithmetic stands unchanged | run output in the r4 commit message |
| M-3 limit recorded | the hand check covered save/sync only; the comms predicate is unaudited and is where one misclassification moves a rate most (1.1 per 100 against a 900 minimum). Not a block | this line |

Step-4 findings on the scripts, all folded:
- **C-1 `post.sh`:** the copy the guards read is now the copy that is sent; it lives 0600 in a 0700 folder under the sender's home, not shared /tmp (#979); its hash is re-checked just before the send and a change refuses at exit 78 (`blob-mismatch`), nothing sent.
- **C-2 `post.sh`:** a dangling `--sender` refused at exit 64 (it looped forever before: measured exit 124 under a 5 s timeout).
- **C-3 `post.sh`:** an unknown option or a second file refused at exit 64.
- **C-4, C-5 `run-guards.mjs`:** comment only; the LIMIT block now states the missing `session_id`/`transcript_path` (no blocking guard reads them) and that a time-out refusal is sorted as environment.
- **C-6:** approved as written; no change.

Proof at r4: `self-test.sh` 16 PASS (adds i1 dangling sender, i2 unknown option, i3 second file); the old `post.sh` hangs on i1 (exit 124), the new one refuses (64). End-to-end control: `post.sh` with a slotting body naming NEW Claude is refused by the PM slot guard at exit 79, nothing sent, no private copy left behind.

## r6 — S9 Codex measurement (KD-246/247, Coltrane 2026-12-17T13:49:46Z)

Codex baseline is the seven UTC days **[2026-11-25T00:00:00Z, 2026-12-02T00:00:00Z)**. The first Codex use window starts at S9 close, 2026-12-17T13:30:50Z. At the seven-day read, disclose the minutes before each builder picked up §8.5, interrupted duty, partial uptake and any model or effort change. Record the UTC window and extend for a shortfall only under the published minimum-count rule. If duty is interrupted, read covered Codex intervals only and label their length and exposure. Compare an operator with their own model and reasoning-effort strata. Record material changes in the mix of save, CI and comms attempts before interpreting the aggregate.

| Chain | Codex baseline completed attempts | Baseline mistakes | Rate per 100 | Minimum completed attempts |
|---|---:|---:|---:|---:|
| Save and sync | 632 | 80 | 12.658 | 79 |
| CI | 385 | 49 | 12.727 | 79 |
| Comms | 990 | 84 | 8.485 | 118 |
| Deploy, control outside trim | 384 | 69 | 17.969 | — |

Use the exact fraction in each rule, with expected = attempts × baseline fraction. Once expected reaches 10, pause that chain when mistakes exceed expected + 2√expected. Replaying the Codex baseline gives limits 97.9, 63.0 and 102.3, so all three stay below their own limits. The prior Claude fractions and minimum counts stay applicable to a Claude-only observation. Both crews retain the existing immediate pauses for a wrong pushed commit or wrong post, and the ledger rule for more than one repair turn per day.

**Token comparison.** On the four standing builder threads, `codex-tokens.py` joins captured shell attempts to the request records by turn id. It sums actual gross request tokens (cached input separately) once per response id and divides by completed chores on the same four-thread population. A user turn with four requests costs the sum of those requests. All requests in a chore-bearing turn count once, including mixed work and any retries in that turn. A sensitivity also charges turns with shell commands after a wrapper failure until the subsequent successful push, CI wait on the same commit, or Discord post in that chain. Failed CI commands with no usable commit stay open for the ledger audit. Ambiguous intervening work is deliberately charged in that sensitivity. The baseline uses the same attempt definitions as `chains.py`; the pause comparison uses the full building-folder population, while the paired token calculation uses only standing builder threads with matched usage.

Record raw request counts, gross and cached tokens, failed-wrapper turns, missing usage, open repair chains, CI and post mix, and the matched per-owner model/effort denominators. Before judging savings, match failures in the chore-run ledger to those turns and audit repair turns that contain no shell command or cross the window boundary. Add confirmed repair usage once and publish any unassigned cases. Report both the primary comparison and the sensitivity. Treat materially conflicting comparisons, missing repair attribution, or unmatched/uncovered strata as inconclusive. The aggregate is gross request usage and cannot establish an allowance conversion or cleanly attribute mixed-purpose turns to a single chore.

**Verification controls.** Run `codex-tokens.py --self-test`: one user turn with four 100-token requests versus a one-request wrapper is 400 versus 100; adding a 200-token repair yields 300. A repeated response id still costs 400. Also rerun the UTC baseline on standing builder data. Step 4 re-review owns agreement that the coverage and assumptions support this measurement. Step 8 independently re-derives the rules and verifies the cold read at the approved ref before drawing conclusions from the window.

## r7 — CI cancellation and repair evidence (Coltrane 2026-12-17T14:24:49Z)

The chore wrapper's exit 6 means the run was canceled with no jobs. It cannot identify whether a newer push replaced it or someone canceled it manually. Report these as a separate count outside the mistake numerator. Carry the attempt and any follow-up usage in the token measure. Where the timeline proves a cause, cite it separately in the ledger audit. `chains.py --self-test` plants a final cancellation in the reviewer population of 79 CI attempts and 16 mistakes. The count remains 16, below 16.40. A no-job startup failure remains classified as a mistake in the fixture.

Read the `CHORE-FAIL ci-wait` marker even after a shell prefix or when an outer shell masks the exit. Close the repair for a known SHA only when the four distinct required success rows immediately precede the wrapper's exact `CI GREEN 4/4 <sha>` line, and the result has no failure marker. The planted controls retain repair turns after a masked canceled wait, quiet output or a stale green summary copied by a fallback. The genuine retry ends the repair. Preserve any open or unpaired repair evidence for the ledger audit.

## r8 — masked waits using shell variables

The wrapper failure marker is sufficient to open a repair even when the invoked command's first argument is a shell variable. A later exact-SHA success clears only the repair linked to that SHA. An unknown SHA stays open for the ledger audit and the possible repair usage stays in the sensitivity. The new control plants a masked variable wait, a following repair and a valid literal-SHA success. It requires the failed attempt and subsequent unresolved usage to remain visible.

## r9 — composite wait attribution

When a command invokes more than one CI wait, one tool result cannot by itself attribute a failure marker to a particular wait. Open an unresolved repair in this case, even if a different wait printed a green result with a literal SHA. The ledger audit owns attribution. The fallback controls require the repair and later follow-up to remain counted even after the green SHA passes again.

## r10 — only link a direct, literal wait

A shell expansion can hide the first wrapper path as well as its SHA, so literal command counts alone do not prove which wait produced a failure marker. Match the entire direct wait invocation to attribute a known SHA. Carry failures from expanded, wrapped or composite commands as unresolved until the ledger audit. Retain the single direct four-job success control and add the expanded-path fallback and expanded-path-only failure cases.

## r11 — pause measure counts shell-variable waits

The pause measure checks a CI wrapper failure marker before classifying the command. The reader-level replay with 79 push-and-wait attempts tests literal and variable-path waits with a shell-masked status. A cancellation yields 16 mistakes and one separately reported cancellation, below the 16.40 pause bound. A startup failure yields 17 mistakes, above that bound.

## r12 — complete successes also count as attempts

Both meters recognize the same exact-SHA summary and four immediately preceding success rows before filtering by command text. Four additional successful expanded-path waits give 83 attempts and the 17.06 pause bound, so 17 mistakes remain below that bound. The skipped-job control contributes no confirmed success. Only a direct same-SHA retry can close a linked repair.

## r13 — ledger proof and the still-running column (Langston 1585148626013917257)

Registered before the Claude interval is read with it: r13 (Langston 1585148626013917257, replaces the receipt design). Two covered intervals, each read alone, with fixed ends. (1) CODEX: [2026-12-17T13:30:50Z, 2026-12-22T18:26:54Z), start of Codex duty to its usage stop, against [2026-11-25T00:00:00Z, 2026-12-02T00:00:00Z). (2) CLAUDE: [2026-12-22T23:03:00Z, 2026-12-24T13:30:50Z), against [2026-12-01T09:00Z, 2026-12-07T10:40Z). Pause rule per chain: mistakes > expected + 2 sqrt(expected), once expected reaches 10. Minimum attempts save/CI/comms: Codex 79/97/118 (CI at 40 of 385), Claude 190/204/924. A chain below its minimum gets no verdict and does not hold the close. A CI wait or explicit check that correctly reports an unfinished run is its own column on both sides (baseline 9 checks for Codex, 0 for Claude), and the registered reading that counts it as a mistake is published beside it. A CI attempt needs its own run-ledger row; wrapper outcomes come from the ledger. Savings: commands per completed attempt for Codex, turns per completed attempt for Claude, deploy as the control. The earlier text asked for at least seven days of documented use; this replaces it with the seven calendar days from S9, of which 5d 4h 56m is Codex and 1d 14h 28m Claude. Seen before this was registered: the whole Codex interval, and an r12 run of the Claude interval to 2026-12-23T04:00Z (save 154 attempts/1 mistake, CI 28/2 plus 10 cancelled before jobs, comms 102/0).
The r6 pause fractions stand for save and comms. For CI both readings are published.
