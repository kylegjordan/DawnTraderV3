# B-WORKFLOW-TRIM — SCOPE (Step 1), revision r2

change-class: non_architecture
owner: PM Claude (crew tooling only, no trading code; PM rule 8, KD-103 precedent) · reviewer: Langston · plan place: `MASTER_PLAN.md` §2 PM item 2; `SPRINT_TO_LIVE_PLAN.md` "0 — clear the plates (PM Claude)" row 3
STEP: 1 of 11 · NEXT STEP: 2 of 11

## r2 — Langston's Step 1 ruling applied (CHANGES-NEEDED, Discord 1580713986775715971)
- **BLOCKER-1 (OBJ-1).** Agreed on the hazard: `git commit -- <paths>` takes the working-tree copy. Fix kept within rule 25
  (the path-limited form is the mandated form, and the bare-commit guard blocks the other): `commit-push.sh` refuses when the
  named files differ from the index (exit 74), so the committed blob is the blob that was read. Proof adds PASS (e) the
  worktree changed after the read is refused and nothing unread is committed, and PASS (e2) the committed blob equals the
  blob read at stage. Both pass in a throwaway repo. Langston to rule whether this meets his fix or he holds to the index-only
  commit (which would need a rule-25 exception).
- **BLOCKER-2 / OBJ-4: DROPPED** (not PM's: the wake layer is CC-A's and Infra's, it edits the shared memory file, and its
  move is under T18). `rearm-watcher.sh` deleted. Everything below about OBJ-4 is void.
- **C-1 (OBJ-2).** `ci-wait.sh` asserts the four job NAMES and refuses a different set; exit 2 = timeout with a run still
  going, exit 3 = no run found (the push may not have reached GitHub).
- **C-2 (OBJ-3).** Body goes as `--message "$(cat <file>)"` (cc-send has no read-from-file mode). The remote copy sits in a
  0700 directory under the sending account's home, not shared /tmp. The sender check is a typo guard on this wrapper only
  (cc-send does not validate `--sender`; a bridge-side gate would be a scope decision, not this batch). The names are read at
  run time from the one site in code, `crew-switch.py`'s `claude` list; the Codex rules file listing four is a separate
  drift, reported to its owner (Infra), not fixed here.
- **C-3 (OBJ-5).** Every row names what grades it (doc-gap alert, ledger-row alert, plan-line alert, or ungraded: reviewer).
  The sprint-plan row names the table it found the batch in; a §0/§0a row is graded by the weekly census only, no alert at
  close. MASTER_PLAN item row added (ungraded). GOVERNANCE_EXCEPTIONS declared-open row added as conditional (a batch
  entering OBSERVATION on a progress report). PHASE_19 N/A row states it is a conditional doc for the class.
  **Named prediction for the scratch-ref control, before the run:** a scratch commit that adds `sim` to
  `CLASS_DOCSET.non_architecture.required` moves `sim` from CONDITIONAL to REQUIRED (doc-gap alert) for B-WORKFLOW-TRIM and
  changes no other row.
- **C-4 (OBJ-6).** Each ledger line records the script's blob hash and the clone HEAD, so the version that ran is named.
- **C-5 (OBJ-7).** Window row `disturbs` follows the Helsinki-only precedent (any staging deploy may land without naming it).
  Pause detector named: PM's hourly guard reads the run ledger once a day (non-zero exits by stage) and re-runs
  `mistakes.py` weekly; a breach writes PAUSED into the §0a status cell and goes to Langston. Baseline held as measured
  before install (pre-audit A7, 1.5% of 9,364 calls).
- **Magnitude corrected.** The generator removes OMISSION of a required document, not mis-marking: an N/A typed into a
  REQUIRED row is still the checker's and the reviewer's to catch.

## Intent (Kyle's words, KD-232)
*"Yes, add both.  But monitor the savings and mistakes made."* (Desktop, 2026-12-10 ~22:40Z), answering whether to add the chore scripts and the governance checklist generator. Then (Desktop, 2026-12-10 ~22:20Z): *"Don't wait for after the reset. Go ahead and start building now."*
Basis: Langston's narrow-form ruling (Discord `1580697765904908431`) and round 2 (`1580703633945661483`: A PROCEED, B PROCEED, C REJECT, D PROCEED as measurement), and his placement conditions (`1580709435729387591`). Measurement behind it: `scripts/pm/token-measure/` (`6918c94a3`), ask `beca6998f`.

**What it is for, plainly:** every builder turn costs about the same (~200k tokens of resident context), so the saving is in **fewer turns**, not cheaper ones. The routine chains (save and push, wait for CI, post to Discord, re-arm the watcher) take several turns each; one command each removes turns without removing any check. The checklist generator makes the Step 10 document list come from the checker's own table, so a required document cannot be silently marked not applicable.

## Objectives (each with its proof, written before any data)
| # | objective | PROOF (instrument · PASS · FAIL) |
|---|---|---|
| OBJ-1 | **Save and push in two commands, rule 25 kept.** `chores/stage.sh <paths…>`: fetch, refuse if behind (pull first) or if the index already holds paths outside the list, `git add` the explicit paths, print the staged diff for the session to READ (25.c), and record the index tree hash. `chores/commit-push.sh <msgfile> <paths…>`: refuse unless the index tree hash still equals the recorded one (nothing changed between read and commit), commit `-F <msgfile> -- <paths>`, push, print the 40-character sha. | self-test in a throwaway repo · PASS: (a) a clean run commits and pushes exactly the named paths; (b) a path staged by someone else is refused at stage; (c) an index changed after stage is refused at commit; (d) behind-origin is refused · FAIL: any of (a)–(d) wrong |
| OBJ-2 | **Wait for CI in one background command.** `chores/ci-wait.sh <40-char sha>`: waits for the runs on that sha, prints each job's name and result, exit 0 only when all four jobs are green, 1 on any red, 2 on timeout or no run found. | run on a known-green sha and a known-red sha from history · PASS: 0 and 1 respectively, both job lists printed · FAIL: otherwise |
| OBJ-3 | **Post to Discord in one command.** `chores/post.sh --sender "<display name>" [--notify] <file>`: refuses an empty file or a sender outside the five display names, copies to a UNIQUE remote temp file (two sessions can no longer overwrite each other's `/tmp/pm_x.txt`), runs `cc-send`, prints the message id, removes the temp file. | one live post by PM · PASS: id printed and the message appears once in the inbox log; empty file and bad sender refused · FAIL: otherwise |
| OBJ-4 | **Re-arm the watcher by name, ONE copy of the loop.** `chores/rearm-watcher.sh <CC-alias>` carries the arm loop now written in `MEMORY.md` §4.5, and §4.5 changes to the one-line call, so there is still exactly one copy (no #641 second copy). **Langston rules whether this belongs here or with Infra (the wake-watcher runbook owner); if not here, OBJ-4 is dropped, not deferred.** | PM re-arms with it; a WAKE arrives; a second arm prints the lease's `WATCHER-` refusal · PASS: both · FAIL: either missing |
| OBJ-5 | **Governance checklist generated from the checker's table at the ref.** `gov-checklist.mjs <batch-id> [--ref <ref>]`: reads `scripts/governance-checker/config.mjs` **at the ref** (never a copy), reads the scope's declared `change-class` at the ref (undeclared → architecture, flagged), and prints one row per document: REQUIRED / CONDITIONAL / required-by-predicate, with an empty verdict cell. Langston's rows: `MEMORY.md` required in every class; a batch found in `SPRINT_TO_LIVE_PLAN.md` gets that plan REQUIRED and `PHASE_19_PLAN` as an N/A row; the session task-list ledger row (`LEDGER_ROWS`) always. | run on three closed batches of different classes · PASS: every REQUIRED row the checker grades appears, none missing; a deliberately edited config at a scratch ref changes the output (proves it reads the ref) · FAIL: any required document absent |
| OBJ-6 | **Every run leaves a record.** Each chore script appends one line to `~/.claude/chore-runs.jsonl` (time, script, clone, exit code, the stage that failed). Scripts run in place from the repo: **nothing is installed outside the tree** (the #1004 class cannot arise). | the ledger after the OBJ-1–4 tests · PASS: one line per run, failures carry their stage · FAIL: a run with no line |
| OBJ-7 | **Monitoring, as Kyle asked.** (a) Savings: baseline is the 12-01..12-07 measurement; after a matched week of use PM re-runs `tok2.py` and reports turns removed, net of repair turns spent on failed runs (ledger). (b) Mistakes, baseline **measured at Step 2, before install**, same population: failed push/commit/post/CI-read tool results, `MISTAKE:` trailers, governance-checker MISSING alerts, required rows wrongly N/A; after = the same counts plus the ledger's failures. (c) Observation window opened in `DEPLOY_WINDOWS.jsonl` at Step 2 (KD-56). (d) A pushed wrong commit or a wrong post pauses that script until Langston reviews it. (e) Weekly to Kyle. | the Step 2 baseline file + the window row · PASS: both committed before the scripts are used by any session · FAIL: baseline reconstructed after install |

## Out of scope (Langston's ruling)
Summarising helpers, location-only helpers, a smaller compaction window (C, rejected). D (measuring the five parts of the always-loaded floor) is PM measurement, no change, reported to Kyle separately. No crew rule changes beyond OBJ-4's one-line pointer; adoption by the four sessions is a separate Kyle-approved step after this batch's Step 8.

## 1.a Architectural read
No trading component is touched. The System Impact Map and System Manual cover the trading system and are not affected; crew tooling sits outside both (as for B-TOKEN-ECONOMY and B-WORKFLOW-IMPROVE). Components read: the governance checker's class table (`CLASS_DOCSET`, `REQUIRED_IF`, `LEDGER_ROWS`, read-only), the wake watcher's arm loop (OBJ-4 only), `cc-send` on Helsinki (called, unchanged), GitHub CI (read via `gh`, unchanged).

## 1.b Provenance read
Searched: `git log -S` (not path-limited), `BATCH_CATALOG.md`, `RUNNING_ISSUES.md`.
- **Tier 1 — the watcher arm loop (OBJ-4 changes where it lives, not what it does).** Introduced `a89c72d6b` (2026-09-30): *"B-TOKEN-BURN-CUT Step-6: switch every session to the event-only wake watcher (arm instructions, runbook, reminder hook)"*; lease added later (#1140). Intent: one background task per session that ends on the first message for it. Disposition **(1) still relevant and correct**; moved, not changed.
- Tier 2 — `CLASS_DOCSET`: introduced `3d3dce073` (2026-06-17) *"B-GOV Step-3: governance-checker (deterministic doc-set + deadline detector; inert scaffolding)"*; the per-class document set. Disposition (1), read only.
- Tier 2 — commit discipline, CLAUDE.md rule 25 / 25.c: explicit paths and reading the staged content. OBJ-1 keeps both and adds the read-to-commit fingerprint. Disposition (1).
- Tier 2 — `cc-send`: the Discord post path (§6.4). Disposition (1), called unchanged.
- **Does it already exist?** `scripts/crew-tooling/closeout.mjs` generates a close-out from the batch ledger, not the document list; nothing generates the class document list or wraps the chains (searched `scripts/crew-tooling/`, `scripts/pm/`). `B-WORKFLOW-TRIM` appears in neither ledger before this batch.

## Board
Card to be created in Backlog → Scope by PM with this commit.
