# B-PM-DISCIPLINE — SCOPE (Step 1)

change-class: non_architecture
owner: PM Claude (crew tooling only, no trading code; PM rule 8, the KD-103 precedent) · reviewer: Langston · plan place: `MASTER_PLAN.md` §2, PM Claude item 1
STEP: 1 of 11 · NEXT STEP: 2 of 11

## Why this batch exists, and an honest note on its order
Kyle asked PM to stop working from memory and to work by triggered, enforced procedure that also binds PM Codex (KD-222), then told PM to build it (KD-223). PM built the skills at `6ead1503d` and the plan-sync check at `eea17cec1` the same day, on his "go ahead". **That is building before a scope.** Langston's review of the build (Discord `1579139397377589259`, CHANGES-NEEDED, nine points) required this wrapper: eleven steps, `non_architecture`, his Step 8 and Step 11, a `BATCH_CATALOG` entry and a plan place. The built parts are recorded below as Step 3 work, still to be reviewed at Step 4 against this scope; nothing is called done until then. The skills keep running meanwhile (Langston: the wrapper "does not block the skills running").

## Intent (Kyle's words)
KD-222 (2026-12-06 ~13:45Z): *"you need to propose your own set of rules that you enforce [...] these rules that you create for yourself, they need to also apply to Codex PM [...] I need you to vet all of these things before you throw them at me reflexively and in a panic"*
KD-223 (~14:00Z): *"go ahead and build these skills [...] just because you are not sitting in between the session in Langston [...] doesn't mean you don't check every scope and every audit [...] we've created a database map that probably needs to go into our canonical files"*
Both quoted from `1-system-manual/pm/DECISIONS.md` rows KD-222 and KD-223 (transcript path in each row).

**Done means:** PM notices and records every change of course, checks every scope, audit and close against the step skills without gating anyone, vets every problem before Kyle hears it, and the governance table names every document the crew now keeps (database map, master plan, edge-finding method), for both crews.

## Objectives (each with its proof, written before any result)

**OBJ-1 — Triggered PM skills, one rules table, both PMs.** Eight skills under `.claude/skills/pm-*/` (plan-change, sync-mismatch, own-tasks, vet-before-report, scribe, step-compliance, framework-compliance, governance-compliance) and the trigger table in `1-system-manual/PM_CLAUDE_RULES.md`, which PM Codex loads (`AGENTS.md`).
PROOF: at the graded ref, each skill's description parses (no colon-space) and appears in a fresh session's skill listing; `PM_CLAUDE_RULES.md` ≤ 8,192 B read from the blob; Langston Step 4 PROCEED. FAIL: a skill missing from the listing, or the rules file over cap.

**OBJ-2 — PM's own records.** `1-system-manual/pm/PM_BOARD.md` (evidence cells are a sha, message id or path), `PM_TASK_LIST.md` (PM's own items with return points), `SYNC_LEDGER.md` (cause per mismatch, `object-moved` not counted as a fault).
PROOF: each exists at the ref and is written by at least one logged check in `SESSION_LOG.md` between Step 6 and Step 7. FAIL: a board evidence cell that is not a sha, id or path.

**OBJ-3 — The plan-sync check.** `scripts/pm/plan-sync-check.mjs` compares each building session's task list and POSITION block with its `MASTER_PLAN.md` part and §3, fails closed (`CHECK FAILED`, exit 2), and runs at every hourly check.
PROOF: `--self-test` all PASS; a live run at the ref prints a `COUNT|4|n` line; positive control = its first run found three real record gaps, fixed at `eea17cec1` (logged in `SYNC_LEDGER.md`). FAIL: a self-test failure, or a known drift seeded in a fixture that it does not print.

**OBJ-4 — The compliance helpers read at the ref and show it.** Step, governance and framework checks report the 40-character sha read and each read's exit code; a failed read is `UNREADABLE`, never "missing"; the governance check reads the batch's own change to each document, not the report's list or a diffstat; the step check keeps no copy of the step skill's list.
PROOF: the first live pass of each on a real document is logged in `SESSION_LOG.md` with its sha. FAIL: a pass logged without a sha.

**OBJ-5 — The edge-finding method gets a canonical home (T13).** Copy KD-184 r4 into `1-system-manual/` beside `STUDY_FRAMEWORK.md`, its approval stated in the document (KD-209; Langston `1578955125953798255`, `5d11caf57`); leave a redirect in the design-ask file; mark the 2026-11-30 framework review's method framing superseded while its Opening Range application stays live for row 19a (KD-216 exception 2).
PROOF: both files at the ref; `pm-framework-compliance` points at the new home. FAIL: r4 still headed "Proposed amendment" anywhere canonical.

**OBJ-6 — The governance table names every document the crew now keeps (T12).** In `workflow-10-governance`'s tier ledger: a database map row (the batch declares the schema objects it changed — tables, columns, keys, relationships, partitions, RLS, indexes, code usage — and how the map baseline is refreshed: a regeneration receipt, or the drift alert id plus Infra's refresh; retention stays `STORAGE_POLICY`'s; the instrument is the weekly `db-map:drift` and `db-map:baseline-stale` alerts, not the governance checker); a `MASTER_PLAN` row; a `STUDY_FRAMEWORK` and edge-finding-method row. `CLAUDE.md` §4 gains the database map, `MASTER_PLAN` and the method.
PROOF: rows and entries at the ref; Langston rules on them at Step 4. FAIL: any of the three documents absent from the ledger.

**OBJ-7 — Sessions cannot take order from a retired plan (KD-222(a)).** The retired plans are bannered (`3708baa8f`); add a warn-only check that names `MASTER_PLAN.md` when a session reads a retired plan's order columns. Draft and non-blocking, as every new rule in B-WORKFLOW-IMPROVE was.
PROOF: the check fires on a fixture read of a retired order column and stays silent on a read of row detail. FAIL: silent on the fixture.

## Out of scope (named, so nobody reads it as covered)
- Retiring the order columns from `SPRINT_TO_LIVE_PLAN.md` / `PHASE_19_PLAN.md`: nine tools and tests read them (PM_TASK_LIST T9); needs a slot check and Kyle.
- Langston's finding that nothing adds a newly built governed document to the ledger when it is built: a proposal for Kyle's list, owner CC-A, beside `#744` (PM_TASK_LIST T6 item 10).

## 1.a Architectural read
- **System Impact Map:** it covers the crew hooks (the hook table around `load-own-memory.mjs`) but is **silent on PM tooling** — `scripts/pm/*` and the `pm-*` skills have no entry. ⇒ flagged; Step 10 adds a SIM entry for `plan-sync-check.mjs` (reads `MASTER_PLAN.md`, the four task lists and the four memory files at the ref; read by the PM hourly check; writes nothing).
- **System Manual:** N/A — crew tooling is outside its scope (CLAUDE.md §9 rule 4: architecture, strategy, regime, filters, signal pipeline, maths). No trading component is touched.
- **Database map:** read only, to write its ledger row; no table is touched.

## 1.b Provenance read
Corpora searched: `BATCH_CATALOG.md`, `RUNNING_ISSUES.md`, completion reports via `node scripts/crew-tooling/history.mjs` at the ref, and `git log -S` (not path-limited for symbols).

**Tier 1 — behaviour this batch changes:**
- **The tier ledger in `workflow-10-governance`.** Introduced `6c35011da` (2026-08-28), verbatim subject: *"B-GOV-REPORTING edit 11: the tier ledger - a table you fill in, not a list you read"*; the class matrix by `d8d4999bb`: *"Governance ledger: the change-class decides which rows are REQUIRED, not a flat tier split"*. Built so a close enumerates every document rather than recalling it. Disposition **(2)**: still right, needs rows for documents built since.
- **`PM_CLAUDE_RULES.md`.** Introduced `5c7d782bf` (2026-11-04): *"Governance ledger: PM Claude rules draft (1-system-manual/PM_CLAUDE_RULES.md, about 5 KB) and startup prompt r3 - Kyle 2026-11-04: rules beyond the role (standing r…"*; advisor role `105cebfc7`. Built as PM's auto-loaded rules under an 8 KB cap (KD-112). Disposition **(2)**: gains the trigger table.
- **`CLAUDE.md` §4** (canonical file locations, reorganised 2026-04-14). Disposition **(2)**: three documents missing.

**Tier 2 — read or called only:** `MASTER_PLAN.md` (one order, KD-218, `3708baa8f`); the four `CC_*_SESSION_TASK_LIST.md` and `MEMORY_CC_*.md` (read by the check); `STUDY_FRAMEWORK.md`; KD-184 r4; `docs/database-map/` (B-DB-MAP, KD-101).

**Already exists / already decided?**
- `B-PLAN-CURRENCY-CHECK` (closed 2026-09-30) keeps the plan's own rows current against completion reports. It does not compare a session's task list or position with the plan, so OBJ-3 does not duplicate it; its checks are among the nine readers of the old order columns (T9).
- `scripts/pm/reconcile-decisions.mjs` tracks decision rows against commits, not order; no overlap.
- ⚠️ **For Langston to rule:** `RUNNING_ISSUES` `#744` records his 2026-08-26 ruling that rules-file changes take a `rules_change` class with a case file ruled on before the edit lands. The class exists in no checker config and no step skill. OBJ-1 and OBJ-6 edit `PM_CLAUDE_RULES.md` and `CLAUDE.md` §4. You named this batch `non_architecture`; please say whether those two edits need a `rules_change` case file first.

**Code search:** N/A — no app code touched (clone HEAD recorded at the scope commit).

## Self-review against the object
Each citation above was re-read at the ref before dispatch: the two KD rows, the three introducing commits, the `#744` line, the `B-PLAN-CURRENCY-CHECK` catalog entry, and the SIM silence (searched for `scripts/pm`, `PM_CLAUDE_RULES`, `pm-crew-check`, `crew tooling`: one hit, the memory-loader row, which is not PM tooling).

## Board
Card created in `Scope`, Blocked on = Langston.
