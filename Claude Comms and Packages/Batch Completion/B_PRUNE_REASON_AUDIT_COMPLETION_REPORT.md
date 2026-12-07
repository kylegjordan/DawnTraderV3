# B-PRUNE-REASON-AUDIT — COMPLETION REPORT (CC-A / OLD Claude, 2026-12-07)

change-class: non_architecture · plan home: `SPRINT_TO_LIVE_PLAN.md` row 1a · issue `#1114` · split out of row 1 (`B-PLAN-CURRENCY-CHECK`) by Langston at its Step 1 (2026-09-29)

## ⚠️ LEFT OPEN — stated first

1. **Twelve live items have no agreed home, and this batch did not give them one.** Per KD-218 and Kyle's 2026-10-19 rule (no new plan row without his agreed list), they went to PM as proposals for Kyle's list in one message (`1579270047434674319`); PM took them as task T15 (`1579271495677378784`). The list, each with the row that carries it, is the P-7 table in `Claude Comms and Packages/Change Lists/B_PRUNE_REASON_AUDIT_TABLE.md`:
   - `#546` (regime-input fallback family; its declared home `B-REGIME-INPUTS-LIVE` closed without it)
   - `#641` (latch doc divergence)
   - `#690` (alert-wiring options note for formula-audit FAILs) — **OPEN-NO-HOME**
   - `B-QUEUE-DEBT` items (d) and (e) — **OPEN-NO-HOME**
   - `#754` mechanism 3 and its three UNSCHEDULED legs
   - `#299` re-provisioning residual
   - `#577` max-hold policy (Kyle-led debate)
   - `B-REGIME-STAMP-COLDSTART`
   - `B-PERP-FEED-UNIFIED` (`#687`)
   - `#937` universe boundary
   - the minimum-stop-distance "re-ask at n=10" check
   - the 390 `original_stop_price` NULLs (`#640`, premise unverified)
   - **Owner:** PM, to slot or decline with Kyle. **Home:** PM task T15. **Closing condition:** each item has a Kyle-agreed position or a recorded decline. **Failure condition:** T15 closes with an item neither placed nor declined. These do not gate this close (OBJ-3 delivers the proposal, not the slot).
2. **The prune-rule header note in the three inventory scripts and the System Impact Map entry for `scripts/inventory/` are not delivered here.** They ride row 1c (`B-INVENTORY-SCRIPT-ROOT-REDIRECT`, owner CC-A), named in that row's cell (`SPRINT_TO_LIVE_PLAN.md` row 1c), so two batches never edit one file (Langston Step-1 Q1, Step-4 C-4). **Closing condition:** row 1c's completion report lists both. **Failure condition:** row 1c closes without them; per Q1, if it closes first both fold back here.
3. **`#511` rider (b) persists** — verified, not fixed. Home `B-ALERT-LIFECYCLE` (CC-C, after live), confirmed by ANALYST (`1579273765303492710`) and named on its `PRE_LIVE_SPRINT.md` line.

No scaffolding: the batch ships a record, not a capability.

## What the batch is for

The pre-live inventory pruned open issues as finished only because a status word (RESOLVED, WITHDRAWN, SUPERSEDED) appeared somewhere in the issue body — often in a rider or a quote while the issue was still open. Those prunes were later demoted to UNCONFIRMED and never read. This batch read every one off its issue body at one pinned ref (`b764a3f43`) and gave each a `CLAUDE.md` §9.4 disposition with its citation, so no open item is lost because a word said "resolved".

## Numeric deltas

- **PREVIOUSLY STATED: population 74 (69 + 5). NOW: 133 keys. REASON:** Langston's Step-1 Q3 ruling — the population is a predicate covering the 88 draft rows, the 69 + 5 and the 14 verify keys; applying it surfaced a sixth part (pre-audit §0 row 4, §2.2).
- **PREVIOUSLY STATED: "47 found in neither list" go first. NOW: unreproduced; replaced by an ordering predicate giving 66 of the 133. REASON:** no pair of lists gives 47 at any ref tried (pre-audit §0 rows 6-7).
- **PREVIOUSLY STATED (Commit 1): 61 / 55 / 12 / 4 / 1 (CLOSED-CITED / OPEN-HOMED / NO-WORK-CITED / UNCLEAR / OPEN-NO-HOME). NOW: 62 / 57 / 12 / 0 / 2. REASON:** Langston's Step-4 rulings forced every UNCLEAR to a verdict, and `B-REPO-RELOCATE` closed during the batch (table §PREVIOUSLY STATED / NOW).
- **PREVIOUSLY STATED: seven P-7 items. NOW: twelve. REASON:** Langston F-1 at Step 4 — a flag that names an unplaced live item and stops is "announce and carry on", so every one became a proposal (table line 9).

## Objectives

| # | objective | result | evidence |
|---|---|---|---|
| OBJ-1 | the population re-derived at one pinned ref and reconciled | **YES** | 133 keys at `b764a3f43` under the six-part predicate, membership recorded per key (pre-audit §2.2, Appendix A); ids 1-133 contiguous, re-derived by Langston with his own parser at Step 8 |
| OBJ-2 | every item read off its issue body, with a §9.4 disposition and its citation | **YES** | the table at `598645d17` (b9a241032 for PM's answers): CLOSED-CITED 62, OPEN-HOMED 57, NO-WORK-CITED 12, OPEN-NO-HOME 2, UNCLEAR 0; the 66 first-ordered keys 50 / 6 / 8 / 2. `_recount.py` (`ba709a920`) reproduces the counts; `_verify_cites.py` re-reads every quoted citation: 32 entries, 40 quotes, 0 bad at `b764a3f43`, with a fake-quote control that fails. Both re-run independently by Langston at Step 8 |
| OBJ-3 | a live item with no home becomes a proposal to Kyle, not a row | **YES** | one PM message `1579270047434674319`, taken as T15 `1579271495677378784`; cited in the table. No new row in `SPRINT_TO_LIVE_PLAN.md` or `MASTER_PLAN.md`; the only additions are to existing agreed rows (1c header note + SIM entry; 144a names `#200`) — Langston confirmed zero new plan rows at Step 8 |
| OBJ-4 | the rule fixed in writing | **YES** (one leg rides row 1c) | `RUNNING_ISSUES.md` `#1114` resolution at the close ref: *"a status word in an issue body is never a prune reason"*, an item leaves only on a cited closure at a ref, its head must agree. Seven heads that read open for finished work corrected to CLOSED with their citations, old status kept after "originally:" (`#553`, `#564`, `#543`, `#538`, `#498`, `#352`, `#1114`). The script header note and SIM entry are named in row 1c's cell (left open, item 2) |
| OBJ-5 | the draft's UNCONFIRMED section marked superseded | **YES** | `598645d17` adds one marker line (plus a blank separator) under the section heading of `Claude Comms and Packages/Scope Files/PRE_LIVE_INVENTORY_DRAFT.md`, naming the table and `b764a3f43`; no other line changed (`--stat`: 2 insertions) |
| OBJ-6 | `#511` rider (b) verified | **YES** | `#511` entry carries the verification: rider (b) persists at `b764a3f43` (`scripts/governance-checker/poller.mjs:109-118`, `:138-141`, `:249`, `:345-352`); home `B-ALERT-LIFECYCLE` confirmed and named on `PRE_LIVE_SPRINT.md` |
| OBJ-7 | governance | **YES** | the ledger below, copied from Step 10 (`2ed040ca4`) |

## Refs and reviews

- Commits: scope + Commit 1 `612cf23a5`, Commit 1b `ae2004bc1`, Commit 1c `ad2d08979`, Commit 2 `598645d17`, recount script `ba709a920`, PM's four answers `b9a241032`, Step 10 `2ed040ca4`.
- Langston: Step 1 PROCEED `1579212465894461511` · Step 2 PROCEED `1579226245806424074` · Step 4 r3 PROCEED `1579262361762799718` at `ad2d08979` · Step 8 PASS `1579302637008851116`.
- **CI of record:** run `47722566529` at `eaf55026b` (contains every code-bearing commit of the batch through `b9a241032`) — TypeScript Check success, Test Suite success, Build success, Docker Build success, per job.
- **Steps 6 and 7: N/A.** Every file the batch touched is a governance document or a crew-only file under `Claude Comms and Packages/`; nothing the app loads changed, so there is nothing to deploy and no staging page to check. Langston verified the reason at Step 8.
- **Step 8:** Langston re-derived the counts with his own parser, re-implemented the citation check (his control failing as it should), found exactly seven head flips, and confirmed every `RUNNING_ISSUES` line in `598645d17` against its parent `884ce8467` is this batch's (16+/10-). Findings: F-1 (`#1114`'s head read CLOSED while the batch was open — closed by this report), F-2 (row 3n.x closes with no report; legitimate as a review row). Conditions C-1..C-4 applied in the ledger.
- **REVIEWER:** no fresh reader was spawned in Steps 10-11; the load-bearing numbers are instrument outputs Langston re-ran at Step 8.

## Governance files changed (copied from the Step 10 ledger, `2ed040ca4`)

CHANGE-CLASS: non_architecture

| tier | document | verdict | line |
|---|---|---|---|
| T1 | `B_PRUNE_REASON_AUDIT_SCOPE.md` | ✅ | Step 1 |
| T1 | `B_PRUNE_REASON_AUDIT_PRE_AUDIT.md` | ✅ | Step 2 |
| T1 | `B_PRUNE_REASON_AUDIT_COMPLETION_REPORT.md` | ✅ | this file (name carries COMPLETION, C-2) |
| T1 | `BATCH_CATALOG.md` | ✅ | entry appended; header flips to CLOSED on Langston's confirm |
| T1 | `PHASE_HISTORY.md` | ✅ | 2026-12-07 entry |
| T1 | `SPRINT_TO_LIVE_PLAN.md` row 1a | ✅ | report linked now; status flips to CLOSED on Langston's confirm (C-3) |
| T1 | `PHASE_19_PLAN.md` | N/A | no row in flight; row 3n.x closed in `598645d17` as a review row (F-2) |
| T1 | shared `MEMORY.md` + `MEMORY_CC_A.md` | ✅ | `#1114` cited-closure truth; position line |
| T1 | Langston `MEMORY.md` | ✅ | part `00-legacy.md` via `langston-memory-write`, 70591 → 70559 B |
| T1 | session task lists | ✅ mine / N/A ×3 | `CC_A_SESSION_TASK_LIST.md`; CC-B, CC-C, PM not mine |
| T1 | observation window | N/A | no window: nothing was deployed, the batch closes on the evidence in this report |
| T2 | `SYSTEM_MANUAL.md` | N/A (judged) | no architecture, strategy or maths change (C-1) |
| T2 | `SYSTEM_IMPACT_MAP.md` | N/A (judged) | the `scripts/inventory/` entry rides row 1c (C-1, Step-4 C-4) |
| T2 | `RUNNING_ISSUES.md` | ✅ | `598645d17` + `b9a241032`: seven head flips, amendments (`#546`, `#574`, `#634`, `#660`, `#1065`, `#326`, `#511`), PM's answers, `#1114` rule |
| T2 | `MISTAKE_PATTERNS.md` | trailers only | `b9a241032` carries `wrong-object` and `silence-not-evidence`; the weekly CC-A pass indexes them |
| T2 | `PRE_LIVE_SPRINT.md` | ✅ | `b9a241032`, `#511` home named on `B-ALERT-LIFECYCLE` |
| T2 | `PRE_LIVE_INVENTORY_DRAFT.md` | ✅ | `598645d17`, superseded marker |
| T2 | `CHANGES_AND_FIXES.md` | N/A | no code fix |
| T2 | `POST_AUDIT_ROADMAP.md` | N/A | twelve items went to PM as proposals |
| T2 | `ADJUSTMENT_FRAMEWORK.md` | N/A | no threshold |
| T2 | `AUTHORITY_BASELINE.md` | N/A | no authority change |
| T2 | `STORAGE_POLICY.md` | N/A | no storage change |
| T2 | `MULTI_ASSET_VTS_EXPANSION_PLAN.md` | N/A | no asset-class work |
| T2 | `ASSET_CLASS_ONBOARDING_WORKFLOW.md` | N/A | no onboarding learning |
| T2 | `DELETED_COMPONENTS_LOG.md` | N/A | nothing removed |
| T2 | `GOVERNANCE_EXCEPTIONS.md` | N/A | no row owed (C-2) |
| T2 | `ALERT_HANDLING_PROTOCOL.md` | N/A | unchanged |
| T2 | `DELIVERY_BOARD_PROTOCOL.md` | N/A | unchanged |
| T2 | `CLAUDE_CODE_FEATURE_WATCH.md` | N/A | no feature check |
| T2 | `BUILD_METHOD_PLAYBOOK.md` | N/A | no method change |
| T2 | `LANGSTON_ARCHITECTURE.md` | N/A | no reviewer build change |
| T2 | `CLAUDE.md` / `CONDUCT.md` / `CLAUDE_MD_RULE_HISTORY.md` | N/A | no rule change |

## Honest residual

- The citation check's "0 bad" belongs to `b764a3f43` only; a later edit to a cited file can move a quote.
- The 33-flag disposition tally stands `RULED ON REPORTED FACT` (Langston, Step 8) and is not load-bearing; the close rests on the P-7 set he enumerated.
- `gov-planline:B-PRUNE-REASON-AUDIT:s4` fires by construction once this report lands and before the post-confirm flip (C-3); it is resolved on the flip, never acked.
