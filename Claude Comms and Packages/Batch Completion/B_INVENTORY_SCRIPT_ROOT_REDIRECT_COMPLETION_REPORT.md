# B-INVENTORY-SCRIPT-ROOT-REDIRECT — COMPLETION REPORT

**Batch:** sprint plan row 1c, `#1119` · **Owner:** CC-A (OLD Claude) · **change-class:** non_architecture · **Close ref:** `c2a925a62` (Step 10)

## ⚠️ OPEN AT CLOSE — ONE ITEM, CARRIED BY AN ALERT

**OBJ-6, the database map.** `docs/database-map/` is generated weekly. It lists the deleted scripts until its next reviewed baseline refresh, which is CC-INFRA's (alert `3b286502`, the map's drift alert).
- **Owner:** CC-A.
- **Home:** `RUNNING_ISSUES` `#1119` and sprint plan row 1c, whose status cell names it.
- **Timer:** alert `7d01ae6b-d8a7-4743-877a-98608c7e1b58` (dedupe key `b-inventory-script-root-redirect-obj6-dbmap`, due 2027-01-03T12:00Z, owner cc-a).
- **Closing condition:** `git grep -ohE 'scripts/inventory/[A-Za-z0-9_.]+' <refresh ref> -- docs/database-map/ | sort -u` lists none of the thirteen deleted Python files. `batch_ids.py` and `batch_ids.test.mjs` may appear.
- **Failure condition:** a reviewed refresh still lists one of them. That means the map reads a stale tree. It goes to CC-INFRA as a map-generator finding, recorded on `#1119`.
- **What happens when the alert fires:**
  - There has been a refresh: the result goes on `#1119`, then the alert is resolved with that note as evidence. Under `workflow-10-governance`, the alert is this item's timer and the issue note is its record.
  - There has been no refresh yet: re-schedule the alert seven days out. Never ack it.

**This batch makes no capability inert.** It removes code and moves a record; nothing is left waiting on a later batch to switch it on.

## What it was for

Eight of the old September inventory scripts in `scripts/inventory/` hard-coded a path into NEW Claude's clone. Two of them wrote governed documents, and one scratch run overwrote NEW Claude's working plan on 2026-09-30 (`#1119`).

The row asked for the scripts to take their root from the environment and fail closed when it was unset. Langston's Step-1 rulings (r1 `1586791100012826627`, standing at r3 `1586799312036171932`) replaced that:
- **Q1 — delete the generator set.** A redirect would keep a working writer pointed at documents that are now frozen.
- **Q2 — keep `batch_ids.py`, its test and its CI step.**
- **Q3 (PM) — move `kyle_decisions.json` to the PM folder.**
- **Q4 — archive the six data files as provenance.**
- **Q5 — put the prune rule in the header of `RUNNING_ISSUES.md`.**

## What was done

| commit | what |
|---|---|
| `13496ea11` | Deletes the twelve generators, the data module `clusters.py` and five JSON data files. That is 18 files, each archived byte-identical under `1-system-manual/_archive/deleted-code/` (18 R100 renames). `batch_ids.test.mjs` loses only its `1c` block (11 assertions). The alias file's readme names `batch_ids.py`. System Impact Map lines :1345/:1346 are corrected. |
| `7ec09d344` | Moves `kyle_decisions.json` byte-identical to `1-system-manual/pm/decisions/` and adds the `pm/INDEX.md` row. |
| `28b47f867` | The pointers: `PRE_LIVE_SPRINT.md:21`, sprint plan row 1c, `PHASE_19_PLAN.md:128`, the `#1114` and `#1119` notes, and the `RUNNING_ISSUES` header prune rule. |
| `fecace183`, `628d220a3` | Step-3 folds. |
| `11ad7fd48` | Step-4 change list. |
| `4fabc5747` | Scope r4. The OBJ-2 FAIL clause now reads a history mention as history (Langston). |
| `c2a925a62` | Step 10. Carries C-1, C-2, C-3 and C-5, the ledger, and the OBJ-6 carrier. |

## Reviews and CI

**Langston:**
- Step 1: rulings r1/r3, as above.
- Step 2: PROCEED at `afbd4396` (`1586807408775274507`) and at `3485f97e0` (`1586809592556421284`).
- Step 4: PROCEED `1586814282287419545`. He re-derived the 18 renames as hash-equal, 151 assertions at the ref and 162 at the parent, the register blob, and the blast-radius classification. He accepted all three judgement calls.

**PM:** census-gap word `1586810034401050707`. The CI and `history.mjs` path readers are on PM's task list, T6 item 35, recorded in `3561f6991`; its `history.mjs` entry carries PM's re-count at `1668d3ad5` (`1586814647187538073`). That discharges carry C-4.

**CI of record:** run `52154201971` at `8bb484bad`. Its head contains the reviewed change list `11ad7fd48`. Per job:
- TypeScript Check (baseline gate): success
- Build: success
- Test Suite: success
- Docker Build: success

`4fabc5747` and `c2a925a62` change documents only.

The OBJ-1 pin leg is discharged on a post-deletion tree by a descendant, not by the deletion commit: `8bb484bad` (another batch's head, 18:42:15Z) holds exactly `batch_ids.py` and `batch_ids.test.mjs` under `scripts/inventory/`, and its Test Suite step "Inventory batch-id grammar pin (Python copy)" is green. The runs at `c2a925a62`, `782dba288` and `5a3ba283c` were cancelled by the next push. Those commits change documents only (Langston, 1586832509797269647).

**Steps 6–8 are N/A.** There is no app deploy and no UI surface: nothing under `server/`, `shared/` or `client/` changed in the batch's commits.

## Objectives

All proofs below were run at `c2a925a62` unless noted.

| # | objective | result | evidence |
|---|---|---|---|
| OBJ-1 | No script in `scripts/inventory/` can write into another clone or a frozen document | **YES** | See OBJ-1 evidence below the table. |
| OBJ-2 | `kyle_decisions.json` moves to `1-system-manual/pm/decisions/` with live citations updated, plus a `pm/INDEX.md` row | **YES** | See OBJ-2 evidence below the table. |
| OBJ-3 | The prune rule reaches its new audience | **YES** | `RUNNING_ISSUES.md:10` header line *"Pruning rule (2026-12-27, `#1114`; Langston ruling Q5 …)"*. The `#1114` note at `:10821` names the ruling and that header line. |
| OBJ-4 | System Impact Map entry for the folder; :1345/:1346 corrected in the deletion commit | **YES** | Entry landed in `13496ea11` and `28b47f867`. The importer count was corrected at Step 10 (C-1): five importers at `13496ea11^` — `unify.py:18`, `status_pass.py:15`, `dup_sweep.py:6`, `inventory.py:17`, `issues_deep.py:25`. |
| OBJ-5 | The pointers tell the truth | **YES** | `PRE_LIVE_SPRINT.md:21`, sprint row 1c and `PHASE_19_PLAN.md:128` were edited in `28b47f867`. Row 3n.x was called in the channel to CC-B first. The `#1119` notes are at `:10848-10849`. |
| OBJ-6 | Database map stops listing the deleted scripts | **OPEN AT CLOSE** | Carried by alert `7d01ae6b`; see the top of this report. |

**OBJ-1 evidence:**
- `git ls-tree --name-only c2a925a62 scripts/inventory/` lists exactly `batch_ids.py` and `batch_ids.test.mjs`.
- An import search over `*.py`, `*.mjs`, `*.ts` and `*.yml` for every removed module name finds no importer. The only hits are three English comments in `server/` ("from cluster bus"). Control: the same search reaches `ci.yml:348`, `node scripts/inventory/batch_ids.test.mjs`.
- Test count is 162 → 151, which is exactly the 11 assertions in the `1c` block (Langston re-derived both counts).
- Test Suite is green on run `52154201971`.

**OBJ-2 evidence:**
- `git rev-parse c2a925a62:1-system-manual/pm/decisions/kyle_decisions.json` = `git rev-parse e7185b7d6:scripts/inventory/kyle_decisions.json` = `b02f06363f4ff742ba555f565cd2eef86f5a0352`.
- The `pm/INDEX.md` row names it a closed record, with `DECISIONS.md` as the live ledger.
- Per scope r4, a search for the old path `scripts/inventory/kyle_decisions.json` at `c2a925a62` (`git grep -n -F`) returns **10 hits**, each classified:
  - 1 live: `RUNNING_ISSUES.md:10846` (`#1119`), which reads as history and is not counted as a failure;
  - 1 archive: `_archive/deleted-code/sort.py.20260930-B-PLAN-CURRENCY-CHECK.removed:136`;
  - 1 closed report: `B_ARCHIVE_RETENTION_SIZING_COMPLETION_REPORT.md:7`;
  - 1 frozen evidence chunk: `B_MECHANICS_AUDIT_EVIDENCE/OBJ4_CHUNKS/pin_files.txt:9412`;
  - 6 in this batch's own scope (:84, :121), pre-audit (:214, :216) and Step-4 change list (:95, :96).
  Control: the new path `pm/decisions/kyle_decisions.json` matches 15 lines at the same ref. Nothing cites the old path as the register's current location. Langston re-derived the same 10 (1586832509797269647).
- The history records the scope's PROOF leg says are "listed in the commit message" are only partly there: `7ec09d344`'s message names the live citer and the bare-name citers, not the archive, the closed report or `pin_files.txt`. A pushed message cannot be amended, so they are listed in the bullet above instead.

## Governance files changed

Transcribed from the Step-10 ledger in commit `c2a925a62`.

CHANGE-CLASS: non_architecture

| tier | document | verdict | line |
|---|---|---|---|
| T1 | BATCH_CATALOG.md | ✅ | row 1c entry: what it is, what changed, verified, unproven |
| T1 | PHASE_HISTORY.md | ✅ | 2026-12-27 Step 10 entry, plain language |
| T1 | SPRINT_TO_LIVE_PLAN.md (row 1c) | ✅ | status Steps 1-10 done; ask discharged by substitution (C-5); row 101m gains the pin-tree close condition |
| T1 | MASTER_PLAN.md | N/A | PM-owned (KD-218); item 2a names row 1c and PM sets its status |
| T1 | PHASE_19_PLAN.md | N/A | no row in flight for this batch; :128 was corrected at Step 3 (OBJ-5); not a P19-* id |
| T1 | shared MEMORY.md + MEMORY_CC_A.md | ✅ own / N/A shared | position line to Step 10 done (24,430 B); shared: no new cross-crew truth |
| T1 | the batch SCOPE | ✅ | written at Step 1, r4 at 4fabc5747 |
| T1 | the batch PRE_AUDIT | ✅ | written at Step 2, two PROCEEDs |
| T1 | COMPLETION_REPORT | ✅ | this file |
| T1 | Observation column | N/A | no observation window; OBJ-6 is an open-at-close item carried by alert 7d01ae6b (scope OBJ-6 PROOF) |
| T1 | session task lists | ✅ mine / N/A ×3 | CC_A item 2a: row 1c Steps 1-10 done; CC_B, CC_C, CC_INFRA not mine |
| T1 | Langston MEMORY.md | ✅ | part 00-legacy.md via langston-memory-write: row 1b state line replaced by one 1b+1c line of equal size; loaded set 143,798 -> 143,798 vs ceiling 143,856 |
| T2 | SYSTEM_MANUAL.md | N/A | names no inventory script; config.mjs:224 conditional row does not fire (nothing under server/) |
| T2 | SYSTEM_IMPACT_MAP.md | ✅ | C-1 importer count corrected; folder entry landed at Step 3 |
| T2 | RUNNING_ISSUES.md | ✅ | #1119 Step-10 note: OBJ-6 carrier, PM census gap cited; head flips at Step 11 |
| T2 | CHANGES_AND_FIXES.md | N/A | no app bug or risk entry; crew tooling only |
| T2 | POST_AUDIT_ROADMAP.md | N/A | no phase-level change |
| T2 | ADJUSTMENT_FRAMEWORK.md | N/A | no trading parameter touched |
| T2 | DELETED_COMPONENTS_LOG.md | ✅ | C-2 counts reconciled, C-3 LEFT item, pin-tree carrier named |
| T2 | MISTAKE_PATTERNS.md | N/A | no MISTAKE: trailer in this batch |
| T2 | database map | N/A | no schema change; OBJ-6 is the map's file list, carried by alert |
| T2 | STUDY_FRAMEWORK / EDGE_FINDING_METHOD | N/A | no trading threshold, gate or score |
| T2 | GOVERNANCE_EXCEPTIONS.md | N/A | no exception granted, no deploy window |
| T2 | CLAUDE.md / CONDUCT.md | N/A | no rule changed |
| T2 | _archive/CLAUDE_MD_RULE_HISTORY.md | N/A | no CLAUDE.md rule added or changed, so no history entry is owed |
| T2 | LANGSTON_ARCHITECTURE.md | N/A | his build unchanged |
| T2 | other T2 rows (AUTHORITY_BASELINE, STORAGE_POLICY, MULTI_ASSET, ASSET_CLASS_ONBOARDING, BUILD_METHOD_PLAYBOOK, ALERT_HANDLING_PROTOCOL, DELIVERY_BOARD_PROTOCOL, CLAUDE_CODE_FEATURE_WATCH) | N/A | none of their subjects changed |

At Step 11 this report is added. The `#1119` head stays OPEN, re-worded to say only OBJ-6 remains (alert `7d01ae6b`); it flips to CLOSED, citing the refresh ref, when OBJ-6 clears. An issue closes only on a cited closure, and an open item still lives on it.

## New findings

**`history.mjs` misses 64 bold `**#N` issue heads** (`history.mjs:92`, pre-existing).
- Found while reading the blast radius at Step 4.
- DISPOSITION: proposal for Kyle's list, sent to PM. It is not this batch's work, and no new slot is taken without Kyle.

## Honest residual

- **Copies outside the repo.** They remain in:
  - row 101m's two pin trees (`scratchpad/pin101m`, `pin101m_ctl`), which go at that batch's close; its plan row carries the condition (Langston Step-4 call 1);
  - Infra Claude's and NEW Claude's checkouts, which are out of CC-A's reach; Infra Claude was told.

  This class is not claimed cleared (`#979`).
- **The database map** lists the deleted files until OBJ-6 closes.
- **`AGENTS.md:79`** ("never run anything under `scripts/inventory/`") is kept on purpose. The folder now holds only the test CI runs.
