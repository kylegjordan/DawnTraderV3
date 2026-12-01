# B-DB-REGIME-ENUM-ALIGN (#1263) — COMPLETION REPORT

**✅ CLOSED 2026-12-01 — Langston confirmed Step 11 at `3af7261dde07d01f67c3c9d0a00e4fe7dbc48e4a` (Discord `1577324095643844609`), re-deriving the folded blobs, the staging enum and telemetry columns, the FIX-ID rename and the KD-142 homes; CI run `46657491456` (head `80aaf5fdb`, a descendant whose intervening commits touch none of this batch's paths) 4/4 green. Non-blocking notes he left: the System Manual and System Impact Map say "global/pair regime context" where only `global_regime` exists, and the Step 4 record's §5 heading ("a deletion proposal for Kyle's list") is superseded by KD-142.**

Coltrane approved the KD-119 technical disposition. KD-121 places the bounded replay proof. On 2026-12-01 Kyle placed the two remaining items (KD-142): typed cost capture as CC-C list row 2 and the dormant-code cleanup on the after-live list. The eight touched documents were rebuilt on the actual shared parent, and the reviewed schema repair landed on the shared branch in the same commit.

## Outcome

This batch aligned the stored `market_regime` contract with the five canonical regimes, repaired the seven telemetry fields omitted by both table-creation migrations, and proved the real writer on staging without restarting or changing the running application. The deployed result works as intended: the database stores the five canonical labels, the writer normalizes ghost input before persistence, and the proof wrote two distinct paper/VTS rows through both the canonical and ghost arms.

Kyle's KD-119 no-delete hold remains binding over the twelve dormant adaptive/DSE rows examined at Step 11. The batch did not delete or reconnect them. Coltrane agreed with the provenance and no-reconnect conclusion but corrected two calls: the invoked Batch-46 helper has no live payload contract and belongs in later cleanup, while restart continuity must first prove bounded replay from existing durable rows before any new storage is proposed.

## Scope objectives

| objective | result | evidence |
|---|---|---|
| OBJ-1 — the live database accepts all five canonical regime names | **YES** | Migration `2026-11-22-b-db-regime-enum-align.sql` is recorded once; staging holds the original six plus all five canonical values. |
| OBJ-2 — the reached writer always sends a canonical regime | **YES** | The writer input is canonical-typed, normalizes untyped ghost input and warns when it changes; focused writer tests cover canonical, fallback and both ghost arms. |
| OBJ-3 — a real canonical insert succeeds on staging | **YES** | P11 returned schema 7/7 and count 0 → 2; the two distinct symbols both read back `IMPULSE_EXPANSION`, `paper`, `source=vts`. The ghost arm emitted the expected normalization warning. |
| OBJ-4 — declared types agree with the database | **YES** | The stored type derives from the schema enum, `HIGH_VOL_IMPULSE` is absent from the stored declaration, set-equality tests pass, and TypeScript baseline entries for this defect were removed without new errors. |
| OBJ-5 — every leftover piece has a governed disposition | **YES** | Corrected KD-119 pack §4 maps all twelve review rows, the invoked same-named helper and adjacent DSE/cost siblings to repair-the-duty/delete-the-old-body or delete-after-hold outcomes. Coltrane ruled PROCEED on exact ref `0ee3b49f1e6c1049497b02d0f6a8950e561ff94d`. |
| OBJ-6 — documents say what the code and staging do | **YES** | The System Manual and System Impact Map record the 11-value stored enum, 25-column telemetry table, seven-field repair, writer gate, two proof rows and dormant adaptive/DSE boundary. The KD-119 pack corrects the invoked same-named helper's disposition: called does not mean useful, and its empty cascade payload belongs in later cleanup. |
| OBJ-7 — deploy-window call is governed | **YES** | The batch's own change required no observation window. The aggregate deploy named every open external window and preserved process identity; no app restart occurred. |

## Verification

- Implementation CI `45306811127`: TypeScript Check, Test Suite, Build and Docker Build all passed.
- Independent-evidence CI `45309277720`: all four jobs passed.
- KD-119 provenance-record CI `45407469429`: all four jobs passed.
- Corrected KD-119 disposition CI `45413421576`: TypeScript Check, Test Suite, Build and Docker Build all passed.
- Completion-candidate CI `45419014843`: TypeScript Check, Test Suite, Build and Docker Build all passed.
- Staging before, during and after P11 remained on exact runtime aggregate `e3a96a8126f0280a9568bb1823b9210783f0afe0`; process identity remained unchanged.
- The migration ledger contains exactly one seven-field migration row. Direct physical-shape verification returned all 7/7 required columns, including exact widths, numeric precision/scale, nullability and the sole `source='unknown'` default.
- P11 left exactly two distinct proof rows. Both are canonical paper/VTS rows; the count increased by two and no application restart occurred.
- Coltrane independently reproduced the runtime/build identity, clean tree, migration row, 7/7 physical shapes, two proof rows and exact proof-source blob, then ruled Step 8 PROCEED on evidence ref `8a914667f41e1473cc1a434df3217335ceeffaf8`.
- A fresh reader attacked the load-bearing KD-119 mechanism and absence claims; all six hits were re-derived and folded into the provenance pack (`REVIEWER: claim-only · /root/b1263_dead_limb_fresh_reader · HIT · re-derived yes`).

## Governance files actually changed — copied from the Step 10 tier ledger

**CHANGE-CLASS: architecture**

| document | verdict | line |
|---|---|---|
| **Tier 1** | | |
| T1 scope — `B_DB_REGIME_ENUM_ALIGN_SCOPE.md` | ✅ | change-class and objectives, rebuilt on the shared parent |
| T1 pre-audit — `B_DB_REGIME_ENUM_ALIGN_PRE_AUDIT.md` | ✅ | audit and plan, one document |
| T1 completion report — `B_DB_REGIME_ENUM_ALIGN_COMPLETION_REPORT.md` | ✅ | this report, with this ledger |
| T1 `BATCH_CATALOG.md` | ✅ | batch row |
| T1 `PHASE_HISTORY.md` | ✅ | close entry |
| T1 `SYSTEM_MANUAL.md` | ✅ | regime enum and seven-field record contract |
| T1 `SYSTEM_IMPACT_MAP.md` | ✅ | writers, readers and the dormant limb under the KD-119 hold |
| T1 `PHASE_19_PLAN.md` | N/A — no row there | no `#1263` or batch row (0 matches; same grep finds 2 in `SPRINT_TO_LIVE_PLAN.md`) |
| T1 `SPRINT_TO_LIVE_PLAN.md` — CC-C list row | ✅ | row 1 at Step 11 with the KD-121 and KD-142 placements; flips to closed with this report linked on Langston's confirmation; KD-73 rows 129 and 131 preserved |
| T1 shared `MEMORY.md` | N/A — no shared truth changed | batch state lives in `MEMORY_CC_C.md`; the earlier bullet list named `MEMORY.md` in error (no commit to the shared file carries this batch) |
| T1 `MEMORY_CC_C.md` | ✅ | CURRENT POSITION |
| T1 Langston's `MEMORY.md` | ✅ | via `langston-memory-write`, 139,298 → 139,272 B against the 143,856 B ceiling (Step 4 record §12) |
| T1 session task list — `CC_C_SESSION_TASK_LIST.md` | ✅ mine / N/A ×3 — CC_A, CC_B, CC_INFRA not mine | updated at Step 10 and in the Step 11 rebuild; KD-142 rows added |
| **Tier 2** | | |
| T2 Step 4 record — `B_DB_REGIME_ENUM_ALIGN_STEP4.md` | ✅ | implementation, deploy, verification and Step 10 record |
| T2 `B_DB_REGIME_ENUM_ALIGN_KD119_PROVENANCE.md` | ✅ | the twelve dormant rows and their technical disposition |
| T2 `RUNNING_ISSUES.md` | ✅ | `#1263` entry with homes |
| T2 `CHANGES_AND_FIXES.md` | ✅ | change entry |
| T2 `DELETED_COMPONENTS_LOG.md` | ✅ | removals, plus the twelve held rows listed as left intentionally |
| T2 `MULTI_ASSET_VTS_EXPANSION_PLAN.md` | ✅ | regime enum note |
| T2 `PRE_LIVE_SPRINT.md` | ✅ (PM Claude, 8b59301e9) | `B-JANUARY-LIMB-CLEANUP` placed after live, behind the row-78 census |
| T2 `POST_AUDIT_ROADMAP.md` | N/A | no roadmap item changes (0 matches) |
| T2 `ADJUSTMENT_FRAMEWORK.md` | N/A | no calibration knob or epoch changed (0 matches) |

No progress report existed to convert. The Step 4 change list is the continuous implementation/deploy/verification/governance record; this report is its Step 11 conversion.

## Open scope and placed homes

1. **Non-regime enum residue remains open under `#1263`.** Owner: the after-live cleanup owner assigned by the plan. Home: `PRE_LIVE_SPRINT` legacy/dead-code cleanup, after `B-AI-CHAT-REMOVAL`. Closing condition: every remaining `strategy_type`, `trading_mode`, `tuning_status` and database-only enum residue gets a provenance-backed retain/rebuild/remove disposition. Failure condition: live work relies on a residue value before that review.
2. **The twelve dormant adaptive/DSE review rows and adjacent limbs remain under KD-119 no-delete hold.** Owner: ANALYST for the technical record. Reviewed end state: repair the restart and cost-capture duties in replacements; delete every old body and the whole DSE/cascade residue only after the hold is lifted and placement is approved. **Home: `B-JANUARY-LIMB-CLEANUP`, owner CC-C, placed by Kyle 2026-12-01 (KD-142, PM ledger `pm/DECISIONS.md`) in `PRE_LIVE_SPRINT.md`'s legacy and dead-code cleanup group, after live; the row-78 dead-code reachability census (Infra Claude) rules first, and whatever it cannot isolate from paper or live trading is removed before live.** Phase 1 removes pack rows 1, 3-8 and 10-12, the module-level rehydrate helper with its cascade methods and timer, and the adjacent DSE residue; phase 2 removes the old bodies of rows 2 and 9 only after their replacements exist (the KD-121 replay design and `B-COST-ENV-CAPTURE`). The KD-119 hold lifts only as this placement states. Failure condition: any old row is deleted, reconnected or treated as future ML merely by name outside that placement.
3. **Bounded restart-replay proof (KD-121), pending execution.** Owner: ANALYST Codex. Home: Sprint to Live Plan row 17, immediately after full 8c OFF-removal and before the remaining KD-19 entry increment. Dated xStock observations and higher-priority open-trade or faulty-close work keep their places. Closing condition: replay the existing durable VTS trade and outcome rows over 24 hours and reproduce pre-restart `getTopPairs` ordering. Mutations to class, session/epoch and open/close identity must fail the proof. Report any proven gap for separate placement. Failure condition: equality is claimed before reproducing the ordering or the proof misses a wrong-identity control. This proof is nonblocking for go-live. Kyle’s placement covers the proof only. The KD-119 no-delete and no-reconnect holds continue.
4. **Cost-environment history remains absent.** Owner: CC-C. Closing condition: typed class/scope/mode/units/provenance/retention, with old writer/readers/routes/tests replaced or removed. Rows 107a and 108 are related fee/learning-field contracts, not homes. **Home: `B-COST-ENV-CAPTURE`, owner CC-C, placed by Kyle 2026-12-01 (KD-142) as Sprint to Live Plan CC-C list row 2, right after the KD-121 saved VTS restart replay in the row-17 return order and before rows 124b/124c.** Failure condition: the old `system`-mode writer starts or any cost data connects to DSE.

## Honest residual

- The ordinary telemetry writer remains intentionally off in paper mode; P11 was a bounded one-shot proof, not a persistence switch-on.
- The main feature/outcome corpus is durable, but the exact rolling 24-hour `pairTelemetry` map is lost across restart and repopulates from new VTS events.
- Existing durable rows appear sufficient to attempt replay, but it is not proved: the current trailing-24-hour closed rows retain the core score context and no close profit/net-PnL context. The proof must demonstrate its outcome join.
- `telemetry_history` contains only the two synthetic proof rows at this close; this batch proves the contract, not production volume or future model quality.
- The January adaptive-weight/DSE prototype is not the planned future ML/AI system. This batch neither validates that prototype nor makes any adaptive sizing capability functional.
- No UI verification applies: the shipped contract is a database schema and background-writer path with no user-facing route or panel.

## KD-119 reviewer ruling

Coltrane returned **CHANGES NEEDED** at 2026-11-24T14:15:55Z on exact ref `d5c746944d1dedcbfd766a4b2f1388832f39f674`. The provenance, runtime populations, January-prototype versus future-M1–M6 distinction, no-reconnect conclusion and KD-119 hold stood. The corrected pack changed the invoked Batch-46 helper from RETAIN to DELETE-after-hold, changed old adaptive/DSE prototypes from ISOLATE to DELETE-after-hold, and replaced the new-store proposal with replay-first proof over existing durable VTS/outcome rows.

Coltrane then ruled **PROCEED** at 2026-11-24T14:43:27Z on exact ref `0ee3b49f1e6c1049497b02d0f6a8950e561ff94d`. He independently re-derived the singleton invocation and empty cascade payload, the scanner's live ranking consumer and 24-hour ordering, the materially different VTS open/close events, and the need for a demonstrated outcome join. He confirmed the exact end state: rows 1, 3–8 and 10–12 DELETE after hold/placement; row 2 REPAIR the replay duty then DELETE the old body; row 9 REPAIR typed cost capture then DELETE the old limb. The adjacent DSE and cost boundaries are complete. This ruling authorizes no deletion, reconnect, deploy, restart, mode change or batch close.

At the completion gate, Coltrane returned **CHANGES NEEDED** at 2026-11-24T15:13:42Z on exact ref `d136d9fbb5da1a41635bbec70784301ae251e092`: the report had incorrectly treated related rows 100/103/107a/108/123 and the existing `#1263` enum-residue cleanup as authorized homes for different KD-119 follow-ups. The technical disposition remained approved. At that review, none of the three follow-ups had an authorized home. KD-121 (November 25) and KD-142 (December 1) since placed all three.

On November 25 Kyle placed the bounded replay proof under KD-121. The PM decision and slot check are at `55c32913504af69de58c45c5e476e31deb8bf30b` in the PM ledger. The approved ordering is recorded on shared `958333b4c` in the Sprint to Live Plan and Analyst Task List. The decision covers proof only. Any missing-field capture or new store requires separate placement.

REVIEWER: claim-only · Which objects settle the three placement states? · The slot distinguishes the replay proof, the two pending placements and the existing enum-residue home · re-derived y

## Final verdict

**STEP 11 — AWAITING COMPLETION CONFIRMATION.** The regime and schema repair is live and independently verified. Coltrane approved the KD-119 technical disposition. KD-121 places the replay proof; KD-142 places typed cost capture (CC-C list row 2) and the dormant-code cleanup (after-live list, census first). The rebuild on the actual shared parent carries the reviewed code and migration blobs unchanged; landing the migration on shared is a no-op for staging, whose ledger already records it (applied 2026-11-24). The batch closes on Langston's completion confirmation.
