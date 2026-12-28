# B-PLAN-WINDOW-EXPIRY — COMPLETION REPORT

**Batch:** B-PLAN-WINDOW-EXPIRY · sprint plan row 1d · `#1120` · owner CC-A · change-class: non_architecture
**Scope:** `Claude Comms and Packages/Scope Files/B_PLAN_WINDOW_EXPIRY_SCOPE.md` r3 (APPROVED with four conditions, Langston `1586840566539485390`)
**Pre-audit and plan:** `Claude Comms and Packages/Scope Files/B_PLAN_WINDOW_EXPIRY_PRE_AUDIT.md` r4 (Step 2 PROCEED `1586850167645151455`)
**Change list:** `Claude Comms and Packages/Change Lists/B_PLAN_WINDOW_EXPIRY_STEP4.md`

## OPEN AT CLOSE — stated first

1. **A status that mentions observation without leading with it is not seen.** `declaredNoLine` reads only a status cell that `mapStatus` maps to `observation`, so a cell mapped to another state whose text mentions observation is missed. W53's one case, `B-LANGSTON-TWO-WORKERS` ("Step 9 observation"), now has its §5 line from Infra Claude at `2878865b9`. **HOME: `B-CENSUS-PRESPRINT-LIST` (row 1za, `#1200`), owner CC-A, placed in `SPRINT_TO_LIVE_PLAN.md` at row 1za, after row 1z**, as an added item (§9.4 disposition 2). Closing condition: list (w) also reads such a cell, excluding the terminal states `done` and `moved` (Langston `1586847663402520607`), with a positive control. Failure condition: the arm returns a closed or moved batch.
2. **The census worklist the first live list produced is routed, not closed here.** W53 (alert `f883ead4`) listed 3 `pastEnd` and 5 `declaredNoLine`. Mine are done in this batch (below). The others belong to their owners and are worked through the W53 worklist, which CC-A resolves when each is dispositioned.

## PREVIOUSLY STATED vs NOW

- **PREVIOUSLY STATED (scope OBJ-1, OBJ-4): the lists are `ended` and `missing`. NOW: `pastEnd` and `declaredNoLine`. REASON: Langston's second ruling text, condition 4. The census reads a date in plan text and cannot know a window finished.**
- **PREVIOUSLY STATED (scope OBJ-5): `censusCounts` gains `w: [ended, undated, missing]`. NOW: `counts.w` is one total, `pastEnd + undated + declaredNoLine` (`census.mjs:805`), and the three legs are in `lists.w`, the box file and the `(w)` body line. REASON: room in the 300-character metadata slice. At maximum sizes the counts object ends at 291 of 300 (P45 test, `census.test.mjs`), as built and reviewed at Step 4.**
- **PREVIOUSLY STATED (Step 7): the dry run matched the live census byte for byte. NOW: it matches except list (f), NEW 5 against 0, because the dry run has no `prevF`. REASON: Langston, Step 8 (`1587049630661611602`).**
- **PREVIOUSLY STATED (Step 7): the census slice is 250 of 300 characters. NOW: 194 live, 291 at maximum sizes. REASON: I measured with Python `json.dumps` spacing; the operand is `JSON.stringify` (Langston, Step 8).**

## OBJECTIVES

| # | objective | result | evidence |
|---|---|---|---|
| OBJ-1 | finished §5 lines are listed (`pastEnd`) | **YES** | `listW`/`closeDate` (`65dc59632`); fixtures for the closed marker, past, future, past-and-future and time-qualified dates; W53 at `605a73a` listed `B-FEED-MISMATCH-FIX`, `B-XSTOCK-FEE-CONTRACT`, `B-INSTRUMENTS-OVER-RULES` |
| OBJ-2 | a closed batch with an open window is not listed | **YES** | the §5 cell alone decides (`census.mjs` `listW`); fixture with §4 closed and a future §5 date, mutation reading §4 turns it red (change list) |
| OBJ-3 | a line with no date is listed separately | **YES** | `undated` leg and fixture; W53 undated 0; after the Step 10 edit, `B-MEASURE-GATE`'s quantity window lists as undated (dry run on the edited plan) |
| OBJ-4 | a batch in observation with no §5 line is listed (`declaredNoLine`) | **YES** | fixtures (no line, line, alias on the line); W53 listed 5: `B-ACCUMULATION-GATE`, `B-XSTOCK-BAR-AVAILABILITY`, `B-MEASURE-GATE`, `B-TOKEN-ECONOMY`, `B-WORKFLOW-TRIM` |
| OBJ-5 | counts, lists and alert text | **YES** (shape changed, see above) | `counts.w`, `lists.w`, box file, `(w)` line with owner count, first on the degrade ladder; P45 body 992/1000, counts object 291/300; tests 265 passed, 0 failed at this batch's fold (Langston re-ran it at Step 8); 267, 0 failed on the current tree, which adds row 1b's two |
| OBJ-6 | the first live census carries it | **YES** | alert `f883ead4` (W53, ref `605a73a`), metadata `counts.w` = 8; the replay at the same ref and run time reproduced every list except (f), named above; Langston re-derived the `census.mjs` blob identical at `ee47b6d00`, `605a73a` and the checker's live checkout |
| OBJ-7 | governance and my own line | **YES** | System Impact Map Monday-gate table: list (w) row and corrected wake-routing row (`b56599171`); `B-MEASURE-GATE` §5 line present; my finished `B-INSTRUMENTS-OVER-RULES` §5 line removed; `#1120` head flipped at Langston's Step 11 confirmation (`1587069014432153621`), in the commit that also carries this cell |

## WHAT SHIPPED

Crew tooling and governance only; nothing under `server/`, `shared/` or `client/`, and no app deploy. `65dc59632` adds list (w) to the weekly census; `d5cb14623`, `052743e09` and `885c446ab` fold Langston's Step 4 gates A and B (impossible dates skipped, the `(w)` line and `lists.w` fenced, the p9 harness); `ca1ddb7d9` corrects the comment that named the delivery channel (Step 8). The census row reaches Discord only in a warning week, by design (`shouldDeliverToDiscord`, `server/services/system-alerts.ts`); every week it is read from the per-turn queue and the box file.

## REVIEW, CI, VERIFICATION

- Step 1 scope approved `1586840566539485390`; Step 2 PROCEED `1586850167645151455`; Step 4 PROCEED gate B `1586873594561175788`; Step 8 PROCEED `1587049630661611602`.
- CI of record: `52182222674` at `ee47b6d00`, 4/4 per job (Build, TypeScript Check (baseline gate), Test Suite, Docker Build). The comment fold, the governance commits and the close commit ride the next COMPLETED green run that contains them; that run is cited in the close post to Langston.
- Step 7 on the live W53 census; no UI surface, because the census is crew tooling whose output is an alert row and a box file, both read directly.

## NEW FINDINGS

None outside the scope. The census's own first run surfaced eight plan lines, which are the batch working as intended.

## HONEST RESIDUAL

- The `(w)` body line shows only in a quiet week; in W53 it was dropped (922 + 1 + 83 = 1006 > 1000). `counts.w` and `lists.w` are always present.
- `otherLeg` is a hint: a standalone "or" flags it, so ordinary prose also flags it and a comma-joined leg does not. It moves no entry.
- The census reads dates written in plan text. It cannot know whether a window actually finished, only that the stated end has passed.

## GOVERNANCE FILES CHANGED — transcribed from the Step 10 tier ledger (commit `b56599171`)

CHANGE-CLASS: non_architecture

| tier | document | verdict | one line |
|---|---|---|---|
| T1 | BATCH_CATALOG.md | ✅ | row 1d entry: what it is, what changed, verified, unproven |
| T1 | PHASE_HISTORY.md | ✅ | plain-language Step 10 entry |
| T1 | SPRINT_TO_LIVE_PLAN.md | ✅ | row 1d at Step 10; B-MEASURE-GATE §5 line added; my finished B-INSTRUMENTS-OVER-RULES line removed; row 1za added item |
| T1 | MASTER_PLAN.md | N/A | PM-owned; item 2a's row 1b/1d status sent to PM to set |
| T1 | PHASE_19_PLAN.md | N/A | no row there (0 matches; control B-PLAN-CURRENCY-CHECK 1) |
| T1 | shared MEMORY.md + MEMORY_CC_A.md | ✅ | my position block updated and mirrored; the shared file holds no row 1d fact |
| T1 | SCOPE | ✅ | written at Step 1, r3 approved 5cffefa0a |
| T1 | PRE_AUDIT | ✅ | written at Step 2, r4 |
| T1 | COMPLETION_REPORT | ✅ | this file, written at Step 11 from this ledger (the Step 10 commit `b56599171` recorded it as BLOCKED — Step 11, the state then); Langston confirmed it (`1587069014432153621`) |
| T1 | Observation column | N/A | scope header: one census fire, no window; Step 7 read it |
| T1 | CC_A_SESSION_TASK_LIST.md | ✅ | item 2a: 1b back at Step 5, 1c closed, 1d Step 10 done |
| T1 | CC_B / CC_C / CC_INFRA task lists | N/A — not mine | |
| T1 | Langston MEMORY.md | ✅ | my standing-note line carries 1b Step 5 and 1d Step 10 (part b123af575c66, net -12 B) |
| T2 | SYSTEM_MANUAL.md | N/A | only scripts/governance-checker changed; the manual has no checker section (pre-audit A-8) |
| T2 | SYSTEM_IMPACT_MAP.md | ✅ | Monday-gate table: list (w) row added; wake-routing row corrected |
| T2 | RUNNING_ISSUES.md | ✅ | #1120 landing entry with the homed open item; #1200 gains the added item |
| T2 | CHANGES_AND_FIXES.md | N/A | no runtime defect fixed; a census list added |
| T2 | POST_AUDIT_ROADMAP.md | N/A | no phase-level change; one Wave 0 row |
| T2 | ADJUSTMENT_FRAMEWORK.md | N/A | nothing under server/; no parameter changed |
| T2 | AUTHORITY_BASELINE.md | N/A | no constitutional rule changed |
| T2 | STORAGE_POLICY.md | N/A | no table or retention touched |
| T2 | MULTI_ASSET_VTS_EXPANSION_PLAN.md | N/A | no xStock or VTS code; working list has nothing for this batch |
| T2 | database map | N/A | no schema change |
| T2 | STUDY_FRAMEWORK + EDGE_FINDING_METHOD | N/A | no trading threshold, gate or score |
| T2 | ASSET_CLASS_ONBOARDING_WORKFLOW.md | N/A | no onboarding learning |
| T2 | BUILD_METHOD_PLAYBOOK.md | N/A | the method did not change |
| T2 | LANGSTON_ARCHITECTURE.md | N/A | reviewer build unchanged |
| T2 | CLAUDE.md / CONDUCT.md | N/A | no stable rule changed |
| T2 | CLAUDE_MD_RULE_HISTORY.md | N/A | no CLAUDE.md change |
| T2 | DELETED_COMPONENTS_LOG.md | N/A | no component removed |
| T2 | MISTAKE_PATTERNS.md | N/A | the two wrong-object trailers in ca1ddb7d9 use an existing slug; the W53 pass (7f53cf2c) tallies them |
| T2 | GOVERNANCE_EXCEPTIONS.md | N/A | no exception granted; no declared-open row for this batch |
| T2 | ALERT_HANDLING_PROTOCOL.md | N/A | ack/resolve process unchanged |
| T2 | DELIVERY_BOARD_PROTOCOL.md | N/A | board fields unchanged |
| T2 | CLAUDE_CODE_FEATURE_WATCH.md | N/A | not a model or feature check |

At Step 11 this report adds itself, and the `#1120` head flip and the row 1d closed status land with it.
