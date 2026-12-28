# Census flag judgement (pin 8c8b46bf6)

Flags judged: 363. Population: every row of census_flags.tsv. Verdicts are leads; re-derive before editing.

## R1 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812 · R6
Missing tokens (my parse): none
Rule: No token is actually missing. Cells write `aee:4723 cycle, aee:5754/5757 outage, aee:2443 flatten`; row R6 is the same four lines (catch at 5752-5758, logs 5754 and 5757).
Counts: LEGIT 32 / OMISSION 0 / ROW-WRONG 0 / UNSURE 0

## R1 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812 · SINK
Missing tokens (my parse): active-execution-engine.ts:2443, active-portfolio-manager.ts:458, active-portfolio-manager.ts:462
Rule: The committed force-close arm (error dropped at aee:2443) exists only after `onPaperXstockCloseCommitted` fires (aee:6631, set into committedReason at aee:2423; return at aee:2447-2448). Calls at aee:5890, 6075, 6212, 6214 precede it. 6214 is guarded-only, so apm:462 cannot occur. 6789 is skipped for guarded closes (`guardedSlotCountBefore ??`, aee:6789), so neither 2443 nor apm:458 applies. 6837 is after the commit, so the committed arm applies.
Counts: LEGIT 31 / OMISSION 1 / ROW-WRONG 0 / UNSURE 0
- OMISSION R1_PERITEM_P3_FILLED.md:139 (call server/services/active-execution-engine.ts:6837): add the committed paper-xStock force-close arm: contained, terminates at aee:2443 (dropped); call is after aee:6631

## R1 · boundary buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639 · SINK
Missing tokens (my parse): active-dispatch.ts:301, signal-orchestrator.ts:2459, signal-orchestrator.ts:2761
Rule: so:2458 against 2459 and active-dispatch.ts:302 against 301 cite the same object one line off. The substantive difference is the pattern arm: the cells end it at the loop (so:2545/2757, 'dropped'), the row and the 2746 handler row end it at the cycle log count so:2761, which reads patternEvalErrors (so:2754). No call-specific reason (calls so:1388, so:1621).
Counts: LEGIT 0 / OMISSION 15 / ROW-WRONG 0 / UNSURE 0
- OMISSION R1_PERITEM_P1_FILLED.md:307 (call server/services/signal-orchestrator.ts:1388): pattern arm should read contained, terminates at so:2761 (cycle log count of patternEvalErrors), as the row; so:2458/dispatch:302 are equivalent line cites
- OMISSION R1_PERITEM_P1_FILLED.md:310 (call server/services/signal-orchestrator.ts:1621): pattern arm should read contained, terminates at so:2761 (cycle log count of patternEvalErrors), as the row; so:2458/dispatch:302 are equivalent line cites
- OMISSION R1_PERITEM_P1_FILLED.md:316 (call server/services/signal-orchestrator.ts:1388): pattern arm should read contained, terminates at so:2761 (cycle log count of patternEvalErrors), as the row; so:2458/dispatch:302 are equivalent line cites
- OMISSION R1_PERITEM_P1_FILLED.md:319 (call server/services/signal-orchestrator.ts:1621): pattern arm should read contained, terminates at so:2761 (cycle log count of patternEvalErrors), as the row; so:2458/dispatch:302 are equivalent line cites
- OMISSION R1_PERITEM_P1_FILLED.md:325 (call server/services/signal-orchestrator.ts:1388): pattern arm should read contained, terminates at so:2761 (cycle log count of patternEvalErrors), as the row; so:2458/dispatch:302 are equivalent line cites
- OMISSION R1_PERITEM_P1_FILLED.md:328 (call server/services/signal-orchestrator.ts:1621): pattern arm should read contained, terminates at so:2761 (cycle log count of patternEvalErrors), as the row; so:2458/dispatch:302 are equivalent line cites
- OMISSION R1_PERITEM_P1_FILLED.md:334 (call server/services/signal-orchestrator.ts:1388): pattern arm should read contained, terminates at so:2761 (cycle log count of patternEvalErrors), as the row; so:2458/dispatch:302 are equivalent line cites
- OMISSION R1_PERITEM_P1_FILLED.md:337 (call server/services/signal-orchestrator.ts:1621): pattern arm should read contained, terminates at so:2761 (cycle log count of patternEvalErrors), as the row; so:2458/dispatch:302 are equivalent line cites
- OMISSION R1_PERITEM_P1_FILLED.md:343 (call server/services/signal-orchestrator.ts:1388): pattern arm should read contained, terminates at so:2761 (cycle log count of patternEvalErrors), as the row; so:2458/dispatch:302 are equivalent line cites
- OMISSION R1_PERITEM_P1_FILLED.md:346 (call server/services/signal-orchestrator.ts:1621): pattern arm should read contained, terminates at so:2761 (cycle log count of patternEvalErrors), as the row; so:2458/dispatch:302 are equivalent line cites
- OMISSION R1_PERITEM_P1_FILLED.md:352 (call server/services/signal-orchestrator.ts:1388): pattern arm should read contained, terminates at so:2761 (cycle log count of patternEvalErrors), as the row; so:2458/dispatch:302 are equivalent line cites
- OMISSION R1_PERITEM_P1_FILLED.md:358 (call server/services/signal-orchestrator.ts:1388): pattern arm should read contained, terminates at so:2761 (cycle log count of patternEvalErrors), as the row; so:2458/dispatch:302 are equivalent line cites
- OMISSION R1_PERITEM_P1_FILLED.md:361 (call server/services/signal-orchestrator.ts:1621): pattern arm should read contained, terminates at so:2761 (cycle log count of patternEvalErrors), as the row; so:2458/dispatch:302 are equivalent line cites
- OMISSION R1_PERITEM_P1_FILLED.md:367 (call server/services/signal-orchestrator.ts:1388): pattern arm should read contained, terminates at so:2761 (cycle log count of patternEvalErrors), as the row; so:2458/dispatch:302 are equivalent line cites
- OMISSION R1_PERITEM_P1_FILLED.md:370 (call server/services/signal-orchestrator.ts:1621): pattern arm should read contained, terminates at so:2761 (cycle log count of patternEvalErrors), as the row; so:2458/dispatch:302 are equivalent line cites

## R1 · catch server/asset_classes/xstock_spot/active-dispatch.ts:278 · SINK
Missing tokens (my parse): active-dispatch.ts:301
Rule: getMoneyHeld rethrows or wraps every failure as MoneyHeldUnavailable (guardrail-settings.ts:192-225), so active-dispatch.ts:279 never rethrows for the call at :277.
Counts: LEGIT 1 / OMISSION 0 / ROW-WRONG 0 / UNSURE 0

## R1 · catch server/asset_classes/xstock_spot/scanner.ts:1156 · SINK
Missing tokens (my parse): none
Rule: No token is actually missing: cells cite scanner.ts:1158, 1159-1160 and routes.ts:7889-7893 (census parse of the row's range).
Counts: LEGIT 38 / OMISSION 0 / ROW-WRONG 0 / UNSURE 0

## R1 · catch server/services/active-execution-engine.ts:9161 · R6
Missing tokens (my parse): active-execution-engine.ts:635, active-execution-engine.ts:9164
Rule: _openedTradeId is set only at aee:9092. The call at aee:8682 precedes it, so the post-open log aee:9164 and postOpenError copy aee:635 cannot occur.
Counts: LEGIT 5 / OMISSION 0 / ROW-WRONG 0 / UNSURE 0

## R1 · catch server/services/signal-orchestrator.ts:3781 · R6
Missing tokens (my parse): signal-orchestrator.ts:3782, signal-orchestrator.ts:3789
Rule: so:3782-3789 write only for existing evaluations (entry-gate-evidence.ts:272), planned at so:2947-2951 for the three watched strategies (entry-gate-evidence.ts:172-174). They are removed as their blocks run (so:3436, 3499, 3585); hybrids are planned at so:3672-3676. So before 2950: none (LEGIT). After 3585 and before 3673: none (LEGIT). Between 2950 and 3585, and at 3709 with later hybrids: conditional evidence lines apply (OMISSION). They also need paper crypto inside ENTRY_GATE_EVIDENCE_WINDOWS_UTC (entry-gate-evidence.ts:39, 230-232).
Counts: LEGIT 8 / OMISSION 25 / ROW-WRONG 0 / UNSURE 0
- OMISSION R1_PERITEM_P1_FILLED.md:121 (call server/services/signal-orchestrator.ts:3147): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:124 (call server/services/signal-orchestrator.ts:3166): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:127 (call server/services/signal-orchestrator.ts:3185): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:130 (call server/services/signal-orchestrator.ts:3205): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:133 (call server/services/signal-orchestrator.ts:3225): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:136 (call server/services/signal-orchestrator.ts:3251): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:139 (call server/services/signal-orchestrator.ts:3271): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:142 (call server/services/signal-orchestrator.ts:3299): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:145 (call server/services/signal-orchestrator.ts:3424): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:148 (call server/services/signal-orchestrator.ts:3449): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:151 (call server/services/signal-orchestrator.ts:3468): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:154 (call server/services/signal-orchestrator.ts:3487): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:157 (call server/services/signal-orchestrator.ts:3512): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:160 (call server/services/signal-orchestrator.ts:3533): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:163 (call server/services/signal-orchestrator.ts:3552): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:166 (call server/services/signal-orchestrator.ts:3571): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:175 (call server/services/signal-orchestrator.ts:3709): add evidence lines so:3787-3789 (upstream_error for planned hybrids still pending), conditional on a later planned hybrid
- OMISSION R1_PERITEM_P1_FILLED.md:190 (call server/services/signal-orchestrator.ts:3147): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:193 (call server/services/signal-orchestrator.ts:3166): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:196 (call server/services/signal-orchestrator.ts:3185): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:199 (call server/services/signal-orchestrator.ts:3205): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:202 (call server/services/signal-orchestrator.ts:3225): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:205 (call server/services/signal-orchestrator.ts:3251): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:208 (call server/services/signal-orchestrator.ts:3271): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window
- OMISSION R1_PERITEM_P1_FILLED.md:211 (call server/services/signal-orchestrator.ts:3299): add evidence lines so:3784-3786 (upstream_error for watched-strategy evaluations still planned), conditional on an observation window

## R1 · catch server/services/signal-orchestrator.ts:3781 · SINK
Missing tokens (my parse): signal-orchestrator.ts:2459
Rule: The first push is so:3148. Calls at so:2808 and so:3147 precede it, so only the empty-list arm (so:2457) exists and so:2459 is never reached.
Counts: LEGIT 8 / OMISSION 0 / ROW-WRONG 0 / UNSURE 0

## R2 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812 · SINK
Missing tokens (my parse): active-execution-engine.ts:2443, active-portfolio-manager.ts:458
Rule: Same rule as R1 (commit at aee:6631). For 6837 the missing apm:458 is the guarded not-committed arm, impossible after the commit (return at aee:6629). Note, not flagged: R2 cells for 6789 and 6214 carry apm:458/462 alternatives that cannot occur for those calls (6789 never runs guarded; 6214 is guarded only, so not apm:462).
Counts: LEGIT 68 / OMISSION 0 / ROW-WRONG 0 / UNSURE 0

## R2 · boundary buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639 · SINK
Missing tokens (my parse): eval-cycle.ts:1444
Rule: Every arm and endpoint matches the row. The only missing token is eval-cycle.ts:1444, a supporting cite that the caller voids the promise. Judged LEGIT as cosmetic; add it if the census demands token equality.
Counts: LEGIT 20 / OMISSION 0 / ROW-WRONG 0 / UNSURE 0

## R2 · boundary getFrictionForAssetClass @ server/core/math/cost-model.ts:72 · R6
Missing tokens (my parse): eval-cycle.ts:1497, eval-cycle.ts:1498, ready_to_buy_service.ts:895
Rule: eval-cycle.ts:856 passes the constant 'xstock_spot' (eval-cycle.ts:126), so it cannot hit these throws. rtb:851 re-reads a class that getCachedCostMetrics already accepted at rtb:815, which throws first for an unwired class. The cells are right; the row's LANDS arms and R6 cites for those two catches do not apply to its own two items.
Counts: LEGIT 0 / OMISSION 0 / ROW-WRONG 2 / UNSURE 0
- ROW-WRONG R2_PERITEM_P3_FILLED.md:58 (call server/core/math/cost-model.ts:90): row R6 cites eval-cycle.ts:1497-1498 and rtb:895, unreachable for these throws (constant class; getCachedCostMetrics throws first at rtb:815)
- ROW-WRONG R2_PERITEM_P3_FILLED.md:61 (call server/core/math/cost-model.ts:100): row R6 cites eval-cycle.ts:1497-1498 and rtb:895, unreachable for these throws (constant class; getCachedCostMetrics throws first at rtb:815)

## R2 · boundary getFrictionForAssetClass @ server/core/math/cost-model.ts:72 · SINK
Missing tokens (my parse): cost-model.ts:132
Rule: The items are the two throws at cost-model.ts:90 and :100. The wrapper at cost-model.ts:132 calls the same function and is reached from getCachedCostMetrics (:246, :253), so the row's untraced-wrapper note applies to these cells too.
Counts: LEGIT 0 / OMISSION 2 / ROW-WRONG 0 / UNSURE 0
- OMISSION R2_PERITEM_P3_FILLED.md:58 (call server/core/math/cost-model.ts:90): add the row's "wrapper chains via cost-model.ts:132 UNTRACED": the same throw reaches it (cost-model.ts:246/253)
- OMISSION R2_PERITEM_P3_FILLED.md:61 (call server/core/math/cost-model.ts:100): add the row's "wrapper chains via cost-model.ts:132 UNTRACED": the same throw reaches it (cost-model.ts:246/253)

## R2 · catch server/services/active-execution-engine.ts:8803 · R6
Missing tokens (my parse): active-execution-engine.ts:8804
Rule: All 14 cells are the getVolume call at aee:8799. getVolume never throws (market-volume-cache.ts:103-181), so aee:8804 cannot be written. Notes, not flagged: (a) the cells list the success log aee:8802, which prints on success too; (b) this handler's only listed item cannot reach it, so the row describes an unreached catch.
Counts: LEGIT 14 / OMISSION 0 / ROW-WRONG 0 / UNSURE 0

## R2 · catch server/services/active-execution-engine.ts:9161 · R6
Missing tokens (my parse): active-execution-engine.ts:9164, active-execution-engine.ts:9168, active-execution-engine.ts:9172
Rule: _openedTradeId is set only at aee:9092. Calls at aee:8682, 8811, 9046 take only the R arm (no 9164). The call at aee:9136 takes only the P arm (no 9168/9172).
Counts: LEGIT 64 / OMISSION 0 / ROW-WRONG 0 / UNSURE 0

## R2 · catch server/services/signal-orchestrator.ts:2746 · R6
Missing tokens (my parse): signal-orchestrator.ts:2747
Rule: so:2747 observes `patternChild`, which is undefined at so:2556 (declared so:2545, first set so:2641) and at so:2724 (cleared so:2723). Notes, not flagged: the row calls 2747 a 'log' (it is an evidence observe) and omits the parent/child observes so:2748-2753, which can write on a so:2724 throw. That is a possible row gap.
Counts: LEGIT 22 / OMISSION 0 / ROW-WRONG 0 / UNSURE 0

## R2 · catch server/services/signal-orchestrator.ts:3781 · SINK
Missing tokens (my parse): signal-orchestrator.ts:2459
Rule: Same rule: the call at so:3147 precedes the first push at so:3148.
Counts: LEGIT 7 / OMISSION 0 / ROW-WRONG 0 / UNSURE 0

## Row problem seen outside the flags
- R2 row for boundary _closePositionBody: LANDS cites the _bookOutageHits catch at aee:5758-5764; at the pin the catch is aee:5752-5758 (logs 5754, 5757).

## Total
LEGIT 318 / OMISSION 43 / ROW-WRONG 2 / UNSURE 0
