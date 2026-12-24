# R2 per-item reads · part 3 of 8 · 124 items

## catch server/services/signal-orchestrator.ts:1542
handler row: LANDS P: classifies the failure, logs, counts it under its own post-SQE reason position_cap_<why> and returns null, the same value the cap-reached arm returns, so no consumer can tell the two apart; the reason is evidence only (server/services/signal-orchestrator.ts:1542-1550; compared arm server/services/signal-orchestrator.ts:1536-1540) · SINK contained (terminates at server/services/signal-orchestrator.ts:1549: the signal is not queued; the null return is skipped by the caller) · R6 log (server/services/signal-orchestrator.ts:1547) + counter (server/services/signal-orchestrator.ts:1548) · EXCEPTION E3 server/services/signal-orchestrator.ts:1546
### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · item 7
call: server/services/signal-orchestrator.ts:1528 · callee server/services/signal-orchestrator.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · item 8
call: server/services/signal-orchestrator.ts:1531 · callee server/services/signal-orchestrator.ts checkPerUnderlyingCap: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · item 7
call: server/services/signal-orchestrator.ts:1528 · callee server/services/signal-orchestrator.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · item 8
call: server/services/signal-orchestrator.ts:1531 · callee server/services/signal-orchestrator.ts checkPerUnderlyingCap: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.4#1 server/services/signal-orchestrator.ts:916 · item 6
call: server/services/signal-orchestrator.ts:1528 · callee server/services/signal-orchestrator.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.4#1 server/services/signal-orchestrator.ts:916 · item 7
call: server/services/signal-orchestrator.ts:1531 · callee server/services/signal-orchestrator.ts checkPerUnderlyingCap: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.5#2 server/services/signal-orchestrator.ts:983 · item 6
call: server/services/signal-orchestrator.ts:1528 · callee server/services/signal-orchestrator.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.5#2 server/services/signal-orchestrator.ts:983 · item 7
call: server/services/signal-orchestrator.ts:1531 · callee server/services/signal-orchestrator.ts checkPerUnderlyingCap: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.7#3 server/services/signal-orchestrator.ts:1365 · item 4
call: server/services/signal-orchestrator.ts:1528 · callee server/services/signal-orchestrator.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.7#3 server/services/signal-orchestrator.ts:1365 · item 5
call: server/services/signal-orchestrator.ts:1531 · callee server/services/signal-orchestrator.ts checkPerUnderlyingCap: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.9#1 server/services/signal-orchestrator.ts:1122 · item 6
call: server/services/signal-orchestrator.ts:1528 · callee server/services/signal-orchestrator.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.9#1 server/services/signal-orchestrator.ts:1122 · item 7
call: server/services/signal-orchestrator.ts:1531 · callee server/services/signal-orchestrator.ts checkPerUnderlyingCap: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · item 5
call: server/services/signal-orchestrator.ts:1528 · callee server/services/signal-orchestrator.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · item 6
call: server/services/signal-orchestrator.ts:1531 · callee server/services/signal-orchestrator.ts checkPerUnderlyingCap: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.9#2 server/services/signal-orchestrator.ts:1177 · item 5
call: server/services/signal-orchestrator.ts:1528 · callee server/services/signal-orchestrator.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.9#2 server/services/signal-orchestrator.ts:1177 · item 6
call: server/services/signal-orchestrator.ts:1531 · callee server/services/signal-orchestrator.ts checkPerUnderlyingCap: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)
LANDS: ___ · SINK: ___ · R6: ___

## boundary getFrictionForAssetClass @ server/core/math/cost-model.ts:72
handler row: LANDS T → R3 | P: xStock eval-pair catch counts and logs (server/asset_classes/xstock_spot/eval-cycle.ts:1496-1498, call server/asset_classes/xstock_spot/eval-cycle.ts:856) · P: RTB maker/taker re-run warns, keeps snapshot (server/core/rtb/ready_to_buy_service.ts:894-895, call server/core/rtb/ready_to_buy_service.ts:850) · R: SQE/fill-econ callers in refresh drop the signal (server/core/rtb/ready_to_buy_service.ts:1408, calls server/core/filters/signal_quality_evaluator.ts:543, server/core/rtb/ready_to_buy_service.ts:1222) · R: open path returns {opened:false} (server/services/active-execution-engine.ts:9509, calls server/services/active-execution-engine.ts:8259, server/services/active-execution-engine.ts:8645) · R: close maker leg leaves the position open (server/services/active-execution-engine.ts:5987-5991) · T: feePercentFor rethrows FeeUnpricedError (server/services/active-execution-engine.ts:1160-1161) · P: stop-cleanup catch keeps NaN fee and refuses later (server/services/active-engine-service.ts:499-501) · S: cost-environment writer records FEE_READ_FAILED (server/services/cost-environment-writer.ts:181-183) · S: global friction returns cached score (server/services/market-indicators.ts:380-383) · P: refusal-outcome resolver logs (server/services/data-archive/refusal-outcome-resolver.ts:790-791) · R: pre-execution validator returns canExecute:false (server/services/pre-execution-validator.ts:289-292) · P: sizing path via server/services/signal-orchestrator.ts:1210 (server/asset_classes/xstock_spot/active-dispatch.ts:298, server/services/signal-orchestrator.ts:2746, server/services/signal-orchestrator.ts:3781) · R: diagnostics routes return 500 (server/routes.ts:8489-8491, 8526-8528, 12102-12104); wrapper chains via cost-model.ts:132 and :234, slippage-fee-model.ts:182, telemetry-aggregator.ts:1034 UNTRACED · SINK first sink depends on the caller: refresh durable server/core/rtb/ready_to_buy_service.ts:1439; open path decision server/services/active-execution-engine.ts:7422; close maker leg decision server/services/active-execution-engine.ts:5990 (refusal streak); wrapper chains UNTRACED beyond server/core/math/cost-model.ts:132 · R6 log at each catch (server/asset_classes/xstock_spot/eval-cycle.ts:1498, server/core/rtb/ready_to_buy_service.ts:895, server/core/rtb/ready_to_buy_service.ts:1412, server/services/active-execution-engine.ts:9510, server/services/active-execution-engine.ts:5989, market-indicators.ts:381) + counter (server/asset_classes/xstock_spot/eval-cycle.ts:1497, server/core/rtb/ready_to_buy_service.ts:1418, server/services/active-execution-engine.ts:9514) · EXCEPTION E3 server/services/active-execution-engine.ts:5990
### C03 C3.17#2 server/core/math/cost-model.ts:81 · item 1
call: server/core/math/cost-model.ts:90 · callee throw server/core/math/cost-model.ts:90: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C03 C3.17#2 server/core/math/cost-model.ts:81 · item 2
call: server/core/math/cost-model.ts:100 · callee throw server/core/math/cost-model.ts:100: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___

## boundary evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
handler row: LANDS T → R3 | R: RTB batch refresh catch drops the row (bulkDeletes, droppedError counter) (server/core/rtb/ready_to_buy_service.ts:1408-1420, call at server/core/rtb/ready_to_buy_service.ts:1291) | S: evaluateSymbol catch (server/services/signal-orchestrator.ts:3781-3791, via server/services/signal-orchestrator.ts:1388) | P: pattern-loop catch (server/services/signal-orchestrator.ts:2746-2755) | P: xStock dispatch catch (server/asset_classes/xstock_spot/active-dispatch.ts:298-301) · SINK refresh: decision server/core/rtb/ready_to_buy_service.ts:1429, then durable write server/core/rtb/ready_to_buy_service.ts:1439 · evaluateSymbol: decision server/services/signal-orchestrator.ts:2459 · pattern: decision server/services/signal-orchestrator.ts:2557 · xStock: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped) · R6 log (server/core/rtb/ready_to_buy_service.ts:1412, server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301) + counter (server/core/rtb/ready_to_buy_service.ts:1418, server/services/signal-orchestrator.ts:2754, server/asset_classes/xstock_spot/active-dispatch.ts:300) · EXCEPTION E2 server/core/filters/signal_quality_evaluator.ts:517; E4 server/services/signal-orchestrator.ts:2454
### C03 C4.1#1 server/core/filters/signal_quality_evaluator.ts:525 · item 1
call: server/core/filters/signal_quality_evaluator.ts:588 · callee server/core/filters/signal_quality_evaluator.ts import('../governance/amr-gates.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C03 C4.2#1 server/core/filters/signal_quality_evaluator.ts:480 · item 1
call: server/core/filters/signal_quality_evaluator.ts:492 · callee server/core/filters/signal_quality_evaluator.ts getSQEThresholdsFromConfig: no: both throw sources are inside try blocks that do not rethrow. getSQEModuleDefaults throw: the catch assigns the static mirror SQE_DEFAULT_THRESHOLDS into mcDefaults, letter S (server/core/filters/signal_quality_evaluator.ts:204-230; compared normal arm server/core/filters/signal_quality_evaluator.ts:205). getScreenerFilters rejection: the catch logs and falls through to return mcDefaults, letter P, the same return as the no-row arm (server/core/filters/signal_quality_evaluator.ts:232-247)
LANDS: ___ · SINK: ___ · R6: ___
### C03 C4.2#1 server/core/filters/signal_quality_evaluator.ts:480 · item 2
call: server/core/filters/signal_quality_evaluator.ts:588 · callee server/core/filters/signal_quality_evaluator.ts import('../governance/amr-gates.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C03 C4.2#2 server/core/filters/signal_quality_evaluator.ts:513 · item 1
call: server/core/filters/signal_quality_evaluator.ts:588 · callee server/core/filters/signal_quality_evaluator.ts import('../governance/amr-gates.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C09 N13#1 server/core/filters/signal_quality_evaluator.ts:539 · item 1
call: server/core/filters/signal_quality_evaluator.ts:588 · callee server/core/filters/signal_quality_evaluator.ts import('../governance/amr-gates.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C09 N14#1 server/core/filters/signal_quality_evaluator.ts:425 · item 1
call: server/core/filters/signal_quality_evaluator.ts:492 · callee server/core/filters/signal_quality_evaluator.ts getSQEThresholdsFromConfig: no: both throw sources are inside try blocks that do not rethrow. getSQEModuleDefaults throw: the catch assigns the static mirror SQE_DEFAULT_THRESHOLDS into mcDefaults, letter S (server/core/filters/signal_quality_evaluator.ts:204-230; compared normal arm server/core/filters/signal_quality_evaluator.ts:205). getScreenerFilters rejection: the catch logs and falls through to return mcDefaults, letter P, the same return as the no-row arm (server/core/filters/signal_quality_evaluator.ts:232-247)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N14#1 server/core/filters/signal_quality_evaluator.ts:425 · item 2
call: server/core/filters/signal_quality_evaluator.ts:588 · callee server/core/filters/signal_quality_evaluator.ts import('../governance/amr-gates.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___

## catch server/core/rtb/ready_to_buy_service.ts:1408
handler row: LANDS R: logs, counts the dropped signal, queues it for delete (server/core/rtb/ready_to_buy_service.ts:1408-1420) · SINK durable server/core/rtb/ready_to_buy_service.ts:1439 · R6 log server/core/rtb/ready_to_buy_service.ts:1412 + counter server/core/rtb/ready_to_buy_service.ts:1418 · EXCEPTION E2 server/core/rtb/ready_to_buy_service.ts:1209
### C03 C5.3#1 server/core/rtb/ready_to_buy_service.ts:1185 · item 2
call: server/core/rtb/ready_to_buy_service.ts:1291 · callee server/core/rtb/ready_to_buy_service.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C03 C5.4#2 server/core/rtb/ready_to_buy_service.ts:1139 · item 2
call: server/core/rtb/ready_to_buy_service.ts:1291 · callee server/core/rtb/ready_to_buy_service.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___

## boundary acquireRefreshedInputs @ server/core/rtb/ready_to_buy_service.ts:720
handler row: LANDS T → R3 | R: refresh catch logs, counts a dropped signal and queues it for deletion (server/core/rtb/ready_to_buy_service.ts:1408-1420; only caller server/core/rtb/ready_to_buy_service.ts:1111) · SINK durable server/core/rtb/ready_to_buy_service.ts:1439 (deleteRtbSignalsByIds) · R6 log server/core/rtb/ready_to_buy_service.ts:1412 + counter server/core/rtb/ready_to_buy_service.ts:1418 · EXCEPTION no
### C03 C5.4#1 server/core/rtb/ready_to_buy_service.ts:768 · item 1
call: server/core/rtb/ready_to_buy_service.ts:777 · callee server/core/rtb/ready_to_buy_service.ts computeRefreshRegimeInputs: no: catches its own throws and returns {inputs: null, miss: 'mce_context_absent'}, letter R (server/core/metrics/regime-inputs.ts:163)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:7488
handler row: LANDS P: logs; finally releases the latch and may rerun (server/services/active-execution-engine.ts:7488-7499) · SINK decision server/services/active-execution-engine.ts:7493 (promotionInProgress release) · R6 log server/services/active-execution-engine.ts:7489 · EXCEPTION E2 server/services/active-execution-engine.ts:7421
### C04 C6.2#1 server/services/active-execution-engine.ts:7270 · item 1
call: server/services/active-execution-engine.ts:7322 · callee server/services/active-execution-engine.ts _park: no: the local closure catches a parkUnclaimed throw, logs, bumps preClaimNotDisposed.threw and returns 'not_disposed', letter P; the same value is returned by the non-throwing claimed_elsewhere/missing arm (server/services/active-execution-engine.ts:7297-7303; compared arm server/services/active-execution-engine.ts:7309-7312). The code after the try is logging, Set/object updates and returns (server/services/active-execution-engine.ts:7304-7313, server/services/active-execution-engine.ts:7034-7041)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.2#1 server/services/active-execution-engine.ts:7270 · item 3
call: server/services/active-execution-engine.ts:7349 · callee server/services/active-execution-engine.ts _park: no: the local closure catches a parkUnclaimed throw, logs, bumps preClaimNotDisposed.threw and returns 'not_disposed', letter P; the same value is returned by the non-throwing claimed_elsewhere/missing arm (server/services/active-execution-engine.ts:7297-7303; compared arm server/services/active-execution-engine.ts:7309-7312). The code after the try is logging, Set/object updates and returns (server/services/active-execution-engine.ts:7304-7313, server/services/active-execution-engine.ts:7034-7041)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.2#1 server/services/active-execution-engine.ts:7270 · item 4
call: server/services/active-execution-engine.ts:7399 · callee server/services/active-execution-engine.ts readyToBuyService.promoteSignal: yes: the outer try has only a finally, so a storage read throw propagates (server/core/rtb/ready_to_buy_service.ts:1858-1859, :1970)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.2#1 server/services/active-execution-engine.ts:7270 · item 7
call: server/services/active-execution-engine.ts:7437 · callee server/services/active-execution-engine.ts this.recordPromotionAttemptRow: no: its callee writePromotionAttemptRow catches, counts the lost row, logs and returns void, letter P (server/services/active-execution-engine.ts:586)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.3#1 server/services/active-execution-engine.ts:7285 · item 1
call: server/services/active-execution-engine.ts:7322 · callee server/services/active-execution-engine.ts _park: no: the local closure catches a parkUnclaimed throw, logs, bumps preClaimNotDisposed.threw and returns 'not_disposed', letter P; the same value is returned by the non-throwing claimed_elsewhere/missing arm (server/services/active-execution-engine.ts:7297-7303; compared arm server/services/active-execution-engine.ts:7309-7312). The code after the try is logging, Set/object updates and returns (server/services/active-execution-engine.ts:7304-7313, server/services/active-execution-engine.ts:7034-7041)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.3#1 server/services/active-execution-engine.ts:7285 · item 3
call: server/services/active-execution-engine.ts:7349 · callee server/services/active-execution-engine.ts _park: no: the local closure catches a parkUnclaimed throw, logs, bumps preClaimNotDisposed.threw and returns 'not_disposed', letter P; the same value is returned by the non-throwing claimed_elsewhere/missing arm (server/services/active-execution-engine.ts:7297-7303; compared arm server/services/active-execution-engine.ts:7309-7312). The code after the try is logging, Set/object updates and returns (server/services/active-execution-engine.ts:7304-7313, server/services/active-execution-engine.ts:7034-7041)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.3#1 server/services/active-execution-engine.ts:7285 · item 4
call: server/services/active-execution-engine.ts:7399 · callee server/services/active-execution-engine.ts readyToBuyService.promoteSignal: yes: the outer try has only a finally, so a storage read throw propagates (server/core/rtb/ready_to_buy_service.ts:1858-1859, :1970)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.3#1 server/services/active-execution-engine.ts:7285 · item 7
call: server/services/active-execution-engine.ts:7437 · callee server/services/active-execution-engine.ts this.recordPromotionAttemptRow: no: its callee writePromotionAttemptRow catches, counts the lost row, logs and returns void, letter P (server/services/active-execution-engine.ts:586)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.4#1 server/services/active-execution-engine.ts:7238 · item 2
call: server/services/active-execution-engine.ts:7322 · callee server/services/active-execution-engine.ts _park: no: the local closure catches a parkUnclaimed throw, logs, bumps preClaimNotDisposed.threw and returns 'not_disposed', letter P; the same value is returned by the non-throwing claimed_elsewhere/missing arm (server/services/active-execution-engine.ts:7297-7303; compared arm server/services/active-execution-engine.ts:7309-7312). The code after the try is logging, Set/object updates and returns (server/services/active-execution-engine.ts:7304-7313, server/services/active-execution-engine.ts:7034-7041)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.4#1 server/services/active-execution-engine.ts:7238 · item 4
call: server/services/active-execution-engine.ts:7349 · callee server/services/active-execution-engine.ts _park: no: the local closure catches a parkUnclaimed throw, logs, bumps preClaimNotDisposed.threw and returns 'not_disposed', letter P; the same value is returned by the non-throwing claimed_elsewhere/missing arm (server/services/active-execution-engine.ts:7297-7303; compared arm server/services/active-execution-engine.ts:7309-7312). The code after the try is logging, Set/object updates and returns (server/services/active-execution-engine.ts:7304-7313, server/services/active-execution-engine.ts:7034-7041)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.4#1 server/services/active-execution-engine.ts:7238 · item 5
call: server/services/active-execution-engine.ts:7399 · callee server/services/active-execution-engine.ts readyToBuyService.promoteSignal: yes: the outer try has only a finally, so a storage read throw propagates (server/core/rtb/ready_to_buy_service.ts:1858-1859, :1970)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.4#1 server/services/active-execution-engine.ts:7238 · item 8
call: server/services/active-execution-engine.ts:7437 · callee server/services/active-execution-engine.ts this.recordPromotionAttemptRow: no: its callee writePromotionAttemptRow catches, counts the lost row, logs and returns void, letter P (server/services/active-execution-engine.ts:586)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.5#2 server/services/active-execution-engine.ts:7402 · item 3
call: server/services/active-execution-engine.ts:7437 · callee server/services/active-execution-engine.ts this.recordPromotionAttemptRow: no: its callee writePromotionAttemptRow catches, counts the lost row, logs and returns void, letter P (server/services/active-execution-engine.ts:586)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:7423
handler row: LANDS P: keeps the error, logs; verdict stays restore-cheap and finalize runs (server/services/active-execution-engine.ts:7423-7425) · SINK decision server/core/rtb/ready_to_buy_service.ts:1999 (finalizePromotion verdict test) · R6 log server/services/active-execution-engine.ts:7425 + row server/services/active-execution-engine.ts:7437 · EXCEPTION E2 server/services/active-execution-engine.ts:8682
### C04 C6.2#1 server/services/active-execution-engine.ts:7270 · item 5
call: server/services/active-execution-engine.ts:7421 · callee server/services/active-execution-engine.ts this.executePromotedSignal: no: catches its own throws and returns {opened: false, stage: 'OTHER', reason: 'promoted_signal_exception: ...'}, letter R (server/services/active-execution-engine.ts:7605)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.3#1 server/services/active-execution-engine.ts:7285 · item 5
call: server/services/active-execution-engine.ts:7421 · callee server/services/active-execution-engine.ts this.executePromotedSignal: no: catches its own throws and returns {opened: false, stage: 'OTHER', reason: 'promoted_signal_exception: ...'}, letter R (server/services/active-execution-engine.ts:7605)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.4#1 server/services/active-execution-engine.ts:7238 · item 6
call: server/services/active-execution-engine.ts:7421 · callee server/services/active-execution-engine.ts this.executePromotedSignal: no: catches its own throws and returns {opened: false, stage: 'OTHER', reason: 'promoted_signal_exception: ...'}, letter R (server/services/active-execution-engine.ts:7605)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.5#2 server/services/active-execution-engine.ts:7402 · item 1
call: server/services/active-execution-engine.ts:7421 · callee server/services/active-execution-engine.ts this.executePromotedSignal: no: catches its own throws and returns {opened: false, stage: 'OTHER', reason: 'promoted_signal_exception: ...'}, letter R (server/services/active-execution-engine.ts:7605)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:7431
handler row: LANDS P: logs, finalizeResult stays null (server/services/active-execution-engine.ts:7431-7432) · SINK durable server/services/active-execution-engine.ts:7437 (promotion attempt row) · R6 log server/services/active-execution-engine.ts:7432 + row server/services/active-execution-engine.ts:7437 · EXCEPTION no
### C04 C6.2#1 server/services/active-execution-engine.ts:7270 · item 6
call: server/services/active-execution-engine.ts:7428 · callee server/services/active-execution-engine.ts readyToBuyService.finalizePromotion: no: catches its own throws and returns a typed FinalizeOutcome ('delete_pending', 'parked_memory' and similar), letter R (server/core/rtb/ready_to_buy_service.ts:2003, server/core/rtb/ready_to_buy_service.ts:2029; the pending-delete retry loop's catch only logs and continues, P, server/core/rtb/ready_to_buy_service.ts:2191)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.3#1 server/services/active-execution-engine.ts:7285 · item 6
call: server/services/active-execution-engine.ts:7428 · callee server/services/active-execution-engine.ts readyToBuyService.finalizePromotion: no: catches its own throws and returns a typed FinalizeOutcome ('delete_pending', 'parked_memory' and similar), letter R (server/core/rtb/ready_to_buy_service.ts:2003, server/core/rtb/ready_to_buy_service.ts:2029; the pending-delete retry loop's catch only logs and continues, P, server/core/rtb/ready_to_buy_service.ts:2191)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.4#1 server/services/active-execution-engine.ts:7238 · item 7
call: server/services/active-execution-engine.ts:7428 · callee server/services/active-execution-engine.ts readyToBuyService.finalizePromotion: no: catches its own throws and returns a typed FinalizeOutcome ('delete_pending', 'parked_memory' and similar), letter R (server/core/rtb/ready_to_buy_service.ts:2003, server/core/rtb/ready_to_buy_service.ts:2029; the pending-delete retry loop's catch only logs and continues, P, server/core/rtb/ready_to_buy_service.ts:2191)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.5#2 server/services/active-execution-engine.ts:7402 · item 2
call: server/services/active-execution-engine.ts:7428 · callee server/services/active-execution-engine.ts readyToBuyService.finalizePromotion: no: catches its own throws and returns a typed FinalizeOutcome ('delete_pending', 'parked_memory' and similar), letter R (server/core/rtb/ready_to_buy_service.ts:2003, server/core/rtb/ready_to_buy_service.ts:2029; the pending-delete retry loop's catch only logs and continues, P, server/core/rtb/ready_to_buy_service.ts:2191)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:7599
handler row: LANDS R: returns {opened:false, stage OTHER, promoted_signal_exception} (server/services/active-execution-engine.ts:7599-7605) · SINK decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome) · R6 row server/services/active-execution-engine.ts:7437 · EXCEPTION E4 server/services/active-execution-engine.ts:7605
### C04 C6.4#2 server/services/active-execution-engine.ts:7542 · item 1
call: server/services/active-execution-engine.ts:7598 · callee server/services/active-execution-engine.ts this.processSignal: no: catches its own throws and returns {opened: false, stage: 'OTHER', reason}, letter R (server/services/active-execution-engine.ts:9515)
LANDS: ___ · SINK: ___ · R6: ___

## boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
handler row: LANDS T → R3 | R: processSignal catch logs, records the open failure and returns {opened:false} (server/services/active-execution-engine.ts:9509-9515; only caller server/services/active-execution-engine.ts:9506) · SINK decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome) · R6 log server/services/active-execution-engine.ts:9510 + counter server/services/active-execution-engine.ts:9514 + row server/services/active-execution-engine.ts:7437 · EXCEPTION E2 server/services/active-execution-engine.ts:8422; E4 server/services/active-execution-engine.ts:9514
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Lettered on what the gate returns at the call. Config read throw: null, so {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw: null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw: assessBookStateNow returns ok:false, both book arms are skipped and the gate returns {pass:true, reason:'ok'}, letter P, the same value a passing book gives (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683; server/services/active-execution-engine.ts:1284, server/services/active-execution-engine.ts:1296, server/services/active-execution-engine.ts:1316). Yardstick query throw: median null, the arm passes with a NOT JUDGED log and the gate returns {pass:true}, letter P (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65; server/services/active-execution-engine.ts:1301, server/services/active-execution-engine.ts:1308-1311, server/services/active-execution-engine.ts:1316)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: two arms. A throw inside the config resolver is caught there and returns null, so the gate returns {live:false, kind:'liveness_config_missing'}, letter P, the same value as missing or mistyped rows (server/asset_classes/xstock_spot/price-liveness.ts:132-135, server/asset_classes/xstock_spot/price-liveness.ts:228; compared server/asset_classes/xstock_spot/price-liveness.ts:117-122). A stats-read throw or any other throw returns {live:false, kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R, reasons only a throw produces (server/asset_classes/xstock_spot/price-liveness.ts:233-244)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: no: the awaited venue call and timeout are inside a try whose catch classifies the error (server/services/execution/venue-validate.ts:146-157). Definitive: {outcome:'rejected'}, letter R; the call refuses the open as VALIDATE_REJECTED (server/services/active-execution-engine.ts:8203-8206). Ambiguous: {outcome:'skipped'}, letter P, the same outcome the no-pair-mapping arm returns without a throw (server/services/execution/venue-validate.ts:124-126); the call counts it and the open goes on (server/services/active-execution-engine.ts:8208-8209). The code before the try has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 7
call: server/services/active-execution-engine.ts:8273 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 8
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 10
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 11
call: server/services/active-execution-engine.ts:8422 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 14
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 15
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 16
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Lettered on what the gate returns at the call. Config read throw: null, so {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw: null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw: assessBookStateNow returns ok:false, both book arms are skipped and the gate returns {pass:true, reason:'ok'}, letter P, the same value a passing book gives (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683; server/services/active-execution-engine.ts:1284, server/services/active-execution-engine.ts:1296, server/services/active-execution-engine.ts:1316). Yardstick query throw: median null, the arm passes with a NOT JUDGED log and the gate returns {pass:true}, letter P (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65; server/services/active-execution-engine.ts:1301, server/services/active-execution-engine.ts:1308-1311, server/services/active-execution-engine.ts:1316)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: two arms. A throw inside the config resolver is caught there and returns null, so the gate returns {live:false, kind:'liveness_config_missing'}, letter P, the same value as missing or mistyped rows (server/asset_classes/xstock_spot/price-liveness.ts:132-135, server/asset_classes/xstock_spot/price-liveness.ts:228; compared server/asset_classes/xstock_spot/price-liveness.ts:117-122). A stats-read throw or any other throw returns {live:false, kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R, reasons only a throw produces (server/asset_classes/xstock_spot/price-liveness.ts:233-244)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: no: the awaited venue call and timeout are inside a try whose catch classifies the error (server/services/execution/venue-validate.ts:146-157). Definitive: {outcome:'rejected'}, letter R; the call refuses the open as VALIDATE_REJECTED (server/services/active-execution-engine.ts:8203-8206). Ambiguous: {outcome:'skipped'}, letter P, the same outcome the no-pair-mapping arm returns without a throw (server/services/execution/venue-validate.ts:124-126); the call counts it and the open goes on (server/services/active-execution-engine.ts:8208-8209). The code before the try has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 7
call: server/services/active-execution-engine.ts:8273 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 8
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 10
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 11
call: server/services/active-execution-engine.ts:8422 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 14
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 15
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 16
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 1
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: two arms. A throw inside the config resolver is caught there and returns null, so the gate returns {live:false, kind:'liveness_config_missing'}, letter P, the same value as missing or mistyped rows (server/asset_classes/xstock_spot/price-liveness.ts:132-135, server/asset_classes/xstock_spot/price-liveness.ts:228; compared server/asset_classes/xstock_spot/price-liveness.ts:117-122). A stats-read throw or any other throw returns {live:false, kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R, reasons only a throw produces (server/asset_classes/xstock_spot/price-liveness.ts:233-244)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 2
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: no: the awaited venue call and timeout are inside a try whose catch classifies the error (server/services/execution/venue-validate.ts:146-157). Definitive: {outcome:'rejected'}, letter R; the call refuses the open as VALIDATE_REJECTED (server/services/active-execution-engine.ts:8203-8206). Ambiguous: {outcome:'skipped'}, letter P, the same outcome the no-pair-mapping arm returns without a throw (server/services/execution/venue-validate.ts:124-126); the call counts it and the open goes on (server/services/active-execution-engine.ts:8208-8209). The code before the try has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 3
call: server/services/active-execution-engine.ts:8273 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 4
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 6
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 7
call: server/services/active-execution-engine.ts:8422 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 10
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 11
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 12
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 1
call: server/services/active-execution-engine.ts:8422 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 4
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 5
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 6
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 1
call: server/services/active-execution-engine.ts:8422 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 4
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 5
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 6
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 1
call: server/services/active-execution-engine.ts:8422 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 4
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 5
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 6
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#1 server/services/active-execution-engine.ts:8281 · item 2
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#1 server/services/active-execution-engine.ts:8281 · item 3
call: server/services/active-execution-engine.ts:8422 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#1 server/services/active-execution-engine.ts:8281 · item 6
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#1 server/services/active-execution-engine.ts:8281 · item 7
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#1 server/services/active-execution-engine.ts:8281 · item 8
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 3
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 4
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 5
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 1
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: no: the awaited venue call and timeout are inside a try whose catch classifies the error (server/services/execution/venue-validate.ts:146-157). Definitive: {outcome:'rejected'}, letter R; the call refuses the open as VALIDATE_REJECTED (server/services/active-execution-engine.ts:8203-8206). Ambiguous: {outcome:'skipped'}, letter P, the same outcome the no-pair-mapping arm returns without a throw (server/services/execution/venue-validate.ts:124-126); the call counts it and the open goes on (server/services/active-execution-engine.ts:8208-8209). The code before the try has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 2
call: server/services/active-execution-engine.ts:8273 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 3
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 5
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 6
call: server/services/active-execution-engine.ts:8422 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 9
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 10
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 11
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 1
call: server/services/active-execution-engine.ts:8273 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 2
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 4
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 5
call: server/services/active-execution-engine.ts:8422 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 8
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 9
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 10
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:8326
handler row: LANDS R: FeeUnpricedError records the open failure and returns {opened:false, FEE_UNPRICED} (server/services/active-execution-engine.ts:8328-8331) · T: other errors rethrow (server/services/active-execution-engine.ts:8327) to processSignal catch server/services/active-execution-engine.ts:9509 (R) · SINK decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome) · R6 log server/services/active-execution-engine.ts:8329 + counter server/services/active-execution-engine.ts:8330 · EXCEPTION E3 server/services/active-execution-engine.ts:8327
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 9
call: server/services/active-execution-engine.ts:8325 · callee server/services/active-execution-engine.ts awaited value _openFillPromise: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 9
call: server/services/active-execution-engine.ts:8325 · callee server/services/active-execution-engine.ts awaited value _openFillPromise: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 5
call: server/services/active-execution-engine.ts:8325 · callee server/services/active-execution-engine.ts awaited value _openFillPromise: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#1 server/services/active-execution-engine.ts:8281 · item 1
call: server/services/active-execution-engine.ts:8325 · callee server/services/active-execution-engine.ts awaited value _openFillPromise: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 4
call: server/services/active-execution-engine.ts:8325 · callee server/services/active-execution-engine.ts awaited value _openFillPromise: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 3
call: server/services/active-execution-engine.ts:8325 · callee server/services/active-execution-engine.ts awaited value _openFillPromise: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)
LANDS: ___ · SINK: ___ · R6: ___
