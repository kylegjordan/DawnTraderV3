# B-PM-DISCIPLINE — SCOPE (Step 1), revision r2

change-class: non_architecture *(Langston to rule whether the `CLAUDE.md` and crew-skill edits in OBJ-5/OBJ-6 make it `architecture` or need a `rules_change` case file; see 1.b)*
owner: PM Claude (crew tooling only, no trading code; PM rule 8, the KD-103 precedent) · reviewer: Langston · plan place: `MASTER_PLAN.md` §2, PM Claude item 1
STEP: 1 of 11 · NEXT STEP: 2 of 11
r2 (2026-12-06): Kyle's KD-224 folded in — PM's own archive (OBJ-8), the framework as a canonical document plus a crew skill (OBJ-5), the database map kept under the System Manual (OBJ-6), and PM as the enforcement side of the existing governance checks rather than a second checker (OBJ-4, the reuse table). r1 was `c3da29936`.

## Why this batch exists, and an honest note on its order
Kyle asked PM to stop working from memory and to work by triggered, enforced procedure that also binds PM Codex (KD-222), then told PM to build it (KD-223). PM built the skills at `6ead1503d` and the plan-sync check at `eea17cec1` the same day, on his "go ahead". **That is building before a scope.** Langston's review of the build (Discord `1579139397377589259`, CHANGES-NEEDED, nine points) required this wrapper: eleven steps, `non_architecture`, his Step 8 and Step 11, a `BATCH_CATALOG` entry and a plan place. The built parts are recorded below as Step 3 work, still to be reviewed at Step 4 against this scope; nothing is called done until then. The skills keep running meanwhile (Langston: the wrapper "does not block the skills running").

## Intent (Kyle's words)
KD-222 (2026-12-06 ~13:45Z): *"you need to propose your own set of rules that you enforce [...] these rules that you create for yourself, they need to also apply to Codex PM [...] I need you to vet all of these things before you throw them at me reflexively and in a panic"*
KD-223 (~14:00Z): *"go ahead and build these skills [...] just because you are not sitting in between the session in Langston [...] doesn't mean you don't check every scope and every audit [...] we've created a database map that probably needs to go into our canonical files"*
KD-224 (14:28Z): *"You need to have your own archive system [...] what was documented before gets filed away somewhere that you have access to, so you can see how our plan and our tasks and our execution of everything evolves over time [...] the framework definitely needs to be stored as a canonical document [...] that probably needs to be a skills file that is triggered from their rules file [...] let's not create a separate database map if it's fine for it to exist in the system manual [...] maybe there's a way that what you do is tied to what they're already doing. You're just kind of the enforcement side of that. So let's not rebuild the wheel"*
All three quoted from `1-system-manual/pm/DECISIONS.md` rows KD-222, KD-223, KD-224 (transcript path in each row).

**Done means:** PM notices and records every change of course; checks every scope, audit and close without gating anyone, by acting on what the existing governance checks already report and checking only what nothing else checks; vets every problem before Kyle hears it; keeps a history of every superseded plan and board so the evolution of the work can be read back; every session reaches the one canonical edge-finding method through a skill before it calibrates or sets a threshold; and the governance table names every document the crew now keeps, for both crews.

## Reuse, not rebuild (KD-224 item 4) — what already exists and what PM adds
Inventory read at `2089221b6d3fd46b2adddc602b1fe76afa8e913d` (helper read, then the two load-bearing claims re-read by PM at the ref).

| PM item | Already done by | PM's part (enforcement or the uncovered gap only) |
|---|---|---|
| Step compliance (scope, pre-audit, ad hoc audit) | Governance checker (every 30 min, staging): presence of the scope and pre-audit files, change-class default-strictest (`scripts/governance-checker/config.mjs:113-165`). Pre-audit structure helpers exist in `checker.mjs` but run in the backtest only (checker README). | **Content against the step skill** — nothing grades it, and nothing runs on ad hoc audits or disputes. PM's helper is the only check; Langston to say whether it should call the `checker.mjs` structure helpers instead of reading for the same markers itself. |
| Governance compliance (Step 10/11) | Checker: `gov-docgap` per class, `gov-ledgerrow` (task lists), `gov-planline`; `scripts/crew-tooling/closeout.mjs` builds the close-out matrix **from the checker's own tables** (header lines 1-17) — a lead, by hand. | **Enforce, don't recompute:** at each close PM runs `closeout.mjs --class --batch --base --head`, reads the open `gov-*` alerts for the batch, chases each MISSING row and each open alert with its owner, then reads content only for what both mark as judgement (SIM and System Manual content, Tier-2 rows, `MEMORY`/`CLAUDE.md`/`CONDUCT.md`, which the checker does not grade). PM keeps no copy of the matrix. |
| Framework compliance (KD-184) | Nothing (no reference in `scripts/`, `.github/`, `comms-infra/`). | Fully PM's, as an observer; and see OBJ-5 — the sessions' own skill does the work, PM checks it was used. |
| Plan sync (task lists vs master plan) | `gov-planline` and `gov-plancensus` read `SPRINT_TO_LIVE_PLAN.md`, not `MASTER_PLAN.md` (`census.mjs:41-47`). | Session positions and task lists against `MASTER_PLAN.md` — read by nothing else. |
| Database map currency | `db-map:drift` (weekly) and `db-map:baseline-stale` (daily), routed to Infra (`dt-db-map-policy.mjs:4-22`). | Nothing new: the ledger row (OBJ-6) points at these alerts. |

## Objectives (each with its proof, written before any result)

**OBJ-1 — Triggered PM skills, one rules table, both PMs.** Eight skills under `.claude/skills/pm-*/` (plan-change, sync-mismatch, own-tasks, vet-before-report, scribe, step-compliance, framework-compliance, governance-compliance) and the trigger table in `1-system-manual/PM_CLAUDE_RULES.md`, which PM Codex loads (`AGENTS.md`).
PROOF: at the graded ref, each skill's description parses (no colon-space) and appears in a fresh session's skill listing; `PM_CLAUDE_RULES.md` ≤ 8,192 B read from the blob; Langston Step 4 PROCEED. FAIL: a skill missing from the listing, or the rules file over cap.

**OBJ-2 — PM's own records.** `1-system-manual/pm/PM_BOARD.md` (evidence cells are a sha, message id or path), `PM_TASK_LIST.md` (PM's own items with return points), `SYNC_LEDGER.md` (cause per mismatch, `object-moved` not counted as a fault).
PROOF: each exists at the ref and is written by at least one logged check in `SESSION_LOG.md` between Step 6 and Step 7. FAIL: a board evidence cell that is not a sha, id or path.

**OBJ-3 — The plan-sync check.** `scripts/pm/plan-sync-check.mjs` compares each building session's task list and POSITION block with its `MASTER_PLAN.md` part and §3, fails closed (`CHECK FAILED`, exit 2), and runs at every hourly check.
PROOF: `--self-test` all PASS; a live run at the ref prints a `COUNT|4|n` line; positive control = its first run found three real record gaps, fixed at `eea17cec1` (logged in `SYNC_LEDGER.md`). FAIL: a self-test failure, or a known drift seeded in a fixture that it does not print.

**OBJ-4 — The compliance helpers enforce what the checker reports and read at the ref.** (a) `pm-governance-compliance` starts from `closeout.mjs` output and the open `gov-*` alerts for the batch, and reads content only for the rows they leave to judgement (reuse table above); it keeps no copy of the ledger or the matrix. (b) `pm-step-compliance` keeps no copy of the step skill's list. (c) Every helper reports the 40-character sha read and each read's exit code; a failed read is `UNREADABLE`, never "missing"; the governance check reads the batch's own change to each document, not the report's list or a diffstat.
PROOF: the first live pass of each on a real batch is logged in `SESSION_LOG.md` with its sha, and the governance pass quotes the `closeout.mjs` exit and the alert ids it acted on. FAIL: a pass logged without a sha, or a governance pass that rebuilt a row `closeout.mjs` already produced.

**OBJ-5 — One canonical edge-finding method, reached by every session through a skill (T13, KD-224 item 2).** (a) Copy KD-184 r4 into `1-system-manual/` beside `STUDY_FRAMEWORK.md`, its approval stated in the document (KD-209; Langston `1578955125953798255`, `5d11caf57`); leave a redirect in the design-ask file; mark the 2026-11-30 framework review's method framing superseded while its Opening Range application stays live for row 19a (KD-216 exception 2). (b) A crew skill (working name `edge-finding-method`, not PM-only) that any session loads before it calibrates, or creates or changes a threshold, gate, strategy or regime setting, index, confidence score or any other score that affects trading: it points to the canonical document and lists what the batch's scope and pre-audit must show from it. (c) Its trigger is a line in `CLAUDE.md` (the always-loaded crew rules; `AGENTS.md` reaches it for Codex). `CLAUDE.md` is 77,930 B at `2089221b6` against its 78,000 B warning line, so the line comes with a one-in-one-out move agreed with Langston. (d) `pm-framework-compliance` checks that the skill was used, rather than restating the method.
PROOF: document, skill and trigger line at the ref; the skill appears in a fresh session's listing; `claude-md-cap.mjs --report` OK; `pm-framework-compliance` points at the document and the skill. FAIL: r4 still headed "Proposed amendment" anywhere canonical, or `CLAUDE.md` over its warning line.

**OBJ-6 — The governance table names every document the crew now keeps, with no new database document (T12, KD-224 item 3).** In `workflow-10-governance`'s tier ledger: (a) a database map row that names the existing System Manual section "Governed Database Map — `B-DB-MAP`" (`SYSTEM_MANUAL.md` around line 8778, at `2089221b6`) and the map under `docs/database-map/` it points to — no separate database document is created; the batch declares the schema objects it changed (tables, columns, keys, relationships, partitions, RLS, indexes, code usage) and how the baseline is refreshed (a regeneration receipt, or the drift alert id plus Infra's refresh); retention stays `STORAGE_POLICY`'s; the instrument is the weekly `db-map:drift` and daily `db-map:baseline-stale` alerts, not the governance checker; (b) a `MASTER_PLAN` row; (c) a row for `STUDY_FRAMEWORK` and the edge-finding method. `CLAUDE.md` §4 gains `MASTER_PLAN` and the method; the database map is reached through the System Manual section, so §4 gains at most a one-line pointer to that section (inside the same one-in-one-out budget as OBJ-5).
PROOF: rows and entries at the ref; Langston rules on them at Step 4; `closeout.mjs --compare` still reports the matrix and the skill's table equal (or the difference is the agreed new rows, recorded). FAIL: any of the three absent from the ledger, or a new standalone database document.

**OBJ-7 — Sessions cannot take order from a retired plan (KD-222(a)).** The retired plans are bannered (`3708baa8f`); add a warn-only check that names `MASTER_PLAN.md` when a session reads a retired plan's order columns. Draft and non-blocking, as every new rule in B-WORKFLOW-IMPROVE was.
PROOF: the check fires on a fixture read of a retired order column and stays silent on a read of row detail. FAIL: silent on the fixture.

**OBJ-8 — PM's own archive: every superseded "current situation" is filed, never overwritten (KD-224 item 1).** The repo is the store; nothing lives only in memory or the transcript.
- `scripts/pm/snapshot.mjs` (same byte-for-byte, verify-after-move discipline as the memory prune helper): before PM rewrites the board's current table, a `MASTER_PLAN.md` part, or a session's register row, it appends the outgoing text, with its UTC time, the cause (KD row, session message id, or check) and the sha it was read at, to `1-system-manual/pm/archive/<board|plan|register>/<YYYY-MM>.md`.
- The scribe and `pm-plan-change` call it as their first step; `SYNC_LEDGER.md` and `DECISIONS.md` stay the logs of mismatches and decisions; `1-system-manual/pm/INDEX.md` gains a "how the plan evolved" section pointing to all four, so a question about the past is answered from the archive, not from memory.
PROOF: `--self-test` PASS (moved payload present once in the archive, the new text in place); one live board rewrite and one live plan change between Step 6 and Step 7 each leave an archive entry whose sha resolves and whose text equals the previous blob at that sha. FAIL: a rewrite with no matching archive entry, or an entry that differs from the blob it claims.

## Out of scope (named, so nobody reads it as covered)
- Retiring the order columns from `SPRINT_TO_LIVE_PLAN.md` / `PHASE_19_PLAN.md`: nine tools and tests read them (PM_TASK_LIST T9); needs a slot check and Kyle. **Related, same home:** the checker's `gov-planline` and `gov-plancensus` still read `SPRINT_TO_LIVE_PLAN.md`, not `MASTER_PLAN.md` (`census.mjs:41-47`) — pointing them at the one order is part of T9, not this batch.
- Langston's finding that nothing adds a newly built governed document to the ledger when it is built: a proposal for Kyle's list, owner CC-A, beside `#744` (PM_TASK_LIST T6 item 10).
- Making the checker grade document content: the checker's README routes judgement to Langston by design; PM enforces around it, it does not change it.

## 1.a Architectural read
- **System Impact Map:** it covers the crew hooks (the hook table around `load-own-memory.mjs`) but is **silent on PM tooling** — `scripts/pm/*` and the `pm-*` skills have no entry. ⇒ flagged; Step 10 adds a SIM entry for `plan-sync-check.mjs` and `snapshot.mjs` (what each reads, who calls it, what it writes) and for PM's use of `closeout.mjs` and the `gov-*` alerts.
- **System Manual:** no trading component is touched (CLAUDE.md §9 rule 4). Read only: its "Governed Database Map" section, which OBJ-6 cites and does not change.
- **Database map:** read only, to write its ledger row; no table is touched.

## 1.b Provenance read
Corpora searched: `BATCH_CATALOG.md`, `RUNNING_ISSUES.md`, completion reports via `node scripts/crew-tooling/history.mjs` at the ref, and `git log -S` (not path-limited for symbols).

**Tier 1 — behaviour this batch changes:**
- **The tier ledger in `workflow-10-governance`.** Introduced `6c35011da` (2026-08-28), verbatim subject: *"B-GOV-REPORTING edit 11: the tier ledger - a table you fill in, not a list you read"*; the class matrix by `d8d4999bb`: *"Governance ledger: the change-class decides which rows are REQUIRED, not a flat tier split"*. Built so a close enumerates every document rather than recalling it. Disposition **(2)**: still right, needs rows for documents built since.
- **`closeout.mjs`** (B-WORKFLOW-IMPROVE OBJ-7, Q6): built to generate the Step-10 matrix from the checker's tables so the two cannot drift. Disposition: **reused as built**; PM becomes a caller.
- **`PM_CLAUDE_RULES.md`.** Introduced `5c7d782bf` (2026-11-04): *"Governance ledger: PM Claude rules draft (1-system-manual/PM_CLAUDE_RULES.md, about 5 KB) and startup prompt r3 - Kyle 2026-11-04: rules beyond the role (standing r…"*; advisor role `105cebfc7`. Built as PM's auto-loaded rules under an 8 KB cap (KD-112). Disposition **(2)**: gains the trigger table.
- **`CLAUDE.md` §4 and the trigger line** (canonical file locations, reorganised 2026-04-14). Disposition **(2)**: missing documents; inside the cap by one-in-one-out.
- **The memory prune helper** (`.claude/skills/pm-memory-prune/scripts/prune-memory.mjs`): the model for `snapshot.mjs` (byte-for-byte move, verify after). Disposition: pattern reused, file unchanged.

**Tier 2 — read or called only:** `MASTER_PLAN.md` (one order, KD-218, `3708baa8f`); the four `CC_*_SESSION_TASK_LIST.md` and `MEMORY_CC_*.md` (read by the check); `STUDY_FRAMEWORK.md`; KD-184 r4; `docs/database-map/` and the System Manual section (B-DB-MAP, KD-101); the governance checker and its alerts.

**Already exists / already decided?**
- `B-PLAN-CURRENCY-CHECK` (closed 2026-09-30) keeps the plan's own rows current against completion reports. It does not compare a session's task list or position with the plan, so OBJ-3 does not duplicate it.
- The governance checker and `closeout.mjs` grade presence; OBJ-4 now uses them rather than recomputing them (reuse table).
- `scripts/pm/reconcile-decisions.mjs` tracks decision rows against commits, not order; no overlap.
- The System Manual already points to the database map (KD-101 section), which is Kyle's second option in KD-224 item 3; OBJ-6 relies on it.
- ⚠️ **For Langston to rule:** `RUNNING_ISSUES` `#744` records his 2026-08-26 ruling that rules-file changes take a `rules_change` class with a case file ruled on before the edit lands. The class exists in no checker config and no step skill. OBJ-1, OBJ-5 and OBJ-6 edit `PM_CLAUDE_RULES.md` and `CLAUDE.md`. Please say whether those edits need a `rules_change` case file first, and whether a crew-wide skill makes this `architecture`.

**Code search:** N/A — no app code touched (clone HEAD recorded at the scope commit).

## Self-review against the object
Each citation above was re-read at the ref before dispatch: the three KD rows, the three introducing commits, the `#744` line, the `B-PLAN-CURRENCY-CHECK` catalog entry, the SIM silence (searched for `scripts/pm`, `PM_CLAUDE_RULES`, `pm-crew-check`, `crew tooling`: one hit, the memory-loader row, which is not PM tooling), the System Manual "Governed Database Map" section and the `closeout.mjs` header (both re-read by PM at `2089221b6`, exit 0), and the `CLAUDE.md` blob size (77,930 B at `2089221b6`).

## Board
Card in `Scope`, Blocked on = Langston.
