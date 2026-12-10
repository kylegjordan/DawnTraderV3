# B-WORKFLOW-TRIM — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture · owner PM Claude (CC-PM) · reviewer Langston · scope r2 (Langston Step 1 CHANGES-NEEDED 1580713986775715971 applied)
STEP: 2 of 11 · NEXT STEP: 3 of 11 (drafts exist locally, unpushed until Langston clears Steps 1 and 2)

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

**A7. Mistake baseline, measured before install (OBJ-7b).** Object: Bash calls in the four mechanical chains as
`clsdef.py` classifies them, and the share whose result came back as an error. Population: the four building sessions'
transcripts, 2026-12-01T09:00Z to 12-07T10:40Z (the window the token baseline used), 125 transcript files.
| chain | calls | errors | rate |
|---|---|---|---|
| git save/sync | 4,173 | 99 | 2.4% |
| CI | 1,114 | 16 | 1.4% |
| comms (Discord, watcher) | 3,579 | 14 | 0.4% |
| deploy | 498 | 11 | 2.2% |
| all mechanical | 9,364 | 140 | 1.5% |
Re-runnable: `cd ~/.claude/projects && python3 scripts/pm/token-measure/mistakes.py [start] [end]`. Positive control: the
error count is non-zero in every chain, so the instrument can see an error. Limit, stated: the classifier keys on the
first matching word, so a call that mixes a read with a push lands in one chain only; the same classifier grades before and
after, so the comparison is like with like. Deploy is out of this batch and is kept as an unchanged control.
Token baseline: tok2.py on the same window (6918c94a3): save/sync 10.8%, CI 2.9%, comms 8.8% of 7.22G tokens.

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

## C. OBSERVATION WINDOW (KD-56, pre-registered before install)
Row filed in DEPLOY_WINDOWS.jsonl in the same commit. Opens when the scripts reach the sessions (Step 7); reads at
seven days of use. **Savings:** tok2.py on the matched seven days, the three chains' share of tokens, net of any turn spent
repairing a failed script (the run ledger names each failed stage). **Mistakes:** mistakes.py on the same seven days against
A7, plus `MISTAKE:` trailers on save/CI/post, governance-checker MISSING alerts, and REQUIRED rows marked N/A. **Pause rule:**
if the mechanical error rate rises above the 1.5% baseline, or the run ledger shows more than one repair turn per day, the
scripts are taken out of the instructions and Langston rules. **Detector and carrier:** PM's hourly guard reads the run ledger
once a day (non-zero exits by stage, each line naming the script version) and runs `mistakes.py` weekly; a breach writes PAUSED
into the §0a status cell. The weekly line goes to Kyle.

## D. PLAIN-LANGUAGE SUMMARY
Nothing in the trading system is touched. The save-and-push command stays a two-part command so a session still reads what
it is saving; a gap where an edit after reading could slip in was found and closed. Before anything is installed, the
crew's current mistake rate on these chores is 1.5% of 9,364 commands; that is the line the new commands are judged against.
