# Blind anchor confirmation · 16 in-scope handler rows with no confirmation or ruling stamp · pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded

## catch server/services/signal-orchestrator.ts:1138  (column R1)
items: 9
LANDS: P: empty catch; `sqeRegimeStability` stays undefined (server/services/signal-orchestrator.ts:1122, :1138) and evaluation continues.
SINK: decision server/core/filters/signal_quality_evaluator.ts:609 (value passed at server/services/signal-orchestrator.ts:1366; the presence test skips the governance gate). This caller passes gateShadowMode: true (server/services/signal-orchestrator.ts:1391), so the gate could only have logged.
R6: nothing. The catch is silent. The only downstream difference is that the conditional shadow line at server/core/filters/signal_quality_evaluator.ts:622 cannot print for a strategy that would have been ineligible; it is not a positive trace of the failure.

## boundary _evaluateOpenDepthGate @ server/services/active-execution-engine.ts:1172  (column R2)
items: 2
LANDS: T → R3 | R: the one caller (server/services/active-execution-engine.ts:8054) sits in no try inside executeSimulatedTrade, so the throw lands at processSignal's catch (server/services/active-execution-engine.ts:9509), which returns {opened:false, stage:'OTHER', reason:'processSignal error: …'} (:9515).
SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome: OTHER with a non-global reason gives RESTORE_CHEAP, server/services/promotion-outcome-class.ts:148-149), then durable: the finalizePromotion charge (:7429; server/core/rtb/ready_to_buy_service.ts:2028) and the attempt row (server/services/active-execution-engine.ts:7437).
R6: log + counter + row. Log server/services/active-execution-engine.ts:9510; openFailed 'OTHER' counter server/services/active-execution-engine.ts:9514 (i3.attempted was set at :7699; log at server/services/rtb-metrics-service.ts:260); attempt row REFUSED / stage OTHER / blockDetail = the reason (server/services/active-execution-engine.ts:637-642).

## boundary checkExitConditions @ server/services/active-execution-engine.ts:4966  (column R2)
items: 16
LANDS: T → R3 | P: the one caller (server/services/active-execution-engine.ts:4445) is inside the per-position try; the catch at :4722 logs and the loop moves to the next position.
SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped).
R6: log server/services/active-execution-engine.ts:4723. Also log server/services/active-execution-engine.ts:4745 (EVAL_PARTITION_BROKEN), only when the throw comes after `_exitEvalInvoked++` and before an outcome arm is counted (in the current code, the awaited tradeMode write on decision.modeChanged).

## catch server/services/active-execution-engine.ts:4722  (column R2)
items: 113
LANDS: P: logs `Error checking position` and ends that position's iteration; the loop continues (server/services/active-execution-engine.ts:4722-4724).
SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped).
R6: log server/services/active-execution-engine.ts:4723. Also the EVAL_PARTITION_BROKEN log (:4745) for a throw between the invocation count and its outcome arm. The per-cycle counts on the EVAL_EXIT line (:4728) can differ depending on where the throw occurs.

## catch server/services/active-execution-engine.ts:6074  (column R2)
items: 7
LANDS: a (FeeUnpricedError) P: logs, counts a close refusal, returns void with the position left open (server/services/active-execution-engine.ts:6076-6078); void is what a successful close returns. b (any other error, exit-loop callers :4583 / :4706) T → P: rethrown (:6075) to the catch at :4722, which logs. c (same, outage booking caller :5714) T → P: lands at the catch at :5752; a connection-class error breaks the pass, anything else logs, and the hit stays held. d (same, forceClosePosition caller :2419) T → R: lands at the catch at :2441, which returns {success:false, error}.
SINK: a: decision server/services/active-execution-engine.ts:5601 (`isFlatten || streak === 1`, streak incremented at :5595), then durable system alert (addAlert inside that branch). Via forceClosePosition the caller then gets {success:true} (:2436-2438), the same as a real close. b: contained (terminates at :4723: dropped). c: contained (terminates at :5757: logged; the hit was already held and stays unchanged). d: the {success:false} return goes to server/services/active-portfolio-manager.ts:456; UNTRACED beyond there.
R6: a: log server/services/active-execution-engine.ts:6076 + in-memory streak (:5595) + alert row on the first refusal or any flatten (:5601-5622). b: log :4723. c: log :5754 or :5757. d: log :2443 (ENGINE_FORCE_CLOSE_FAILED).

## catch server/services/active-execution-engine.ts:7431  (column R2)
items: 4
LANDS: P: logs; `finalizeResult` keeps the null it was declared with, and the flow goes on to the attempt row and the outcome branch (server/services/active-execution-engine.ts:7431-7437).
SINK: durable server/services/active-execution-engine.ts:7437 (the attempt row's finalize_result is NULL; set at :623, written at :585).
R6: log + row. Log server/services/active-execution-engine.ts:7432; row with finalizeResult NULL (:623). The FINALIZE success log (:7430) is absent.

## catch server/services/active-execution-engine.ts:7755  (column R2)
items: 2
LANDS: P: logs the failed log write and falls through to the same GUARDRAIL_BLOCK return (server/services/active-execution-engine.ts:7755-7757, then the return below).
SINK: contained (terminates at server/services/active-execution-engine.ts:7757: dropped).
R6: log server/services/active-execution-engine.ts:7756; the `trade_rejected` active trade log row is absent.

## catch server/services/active-execution-engine.ts:8803  (column R2)
items: 14
LANDS: P: warns; `volume24h` 0 and `volumeBucket` 'Very Low' stay as initialised (server/services/active-execution-engine.ts:8780-8781, :8803-8804). UNSURE P vs S: these are usable-looking defaults, lettered P because a successful getVolume can return exactly 0 / 'Very Low'. getVolume is self-catching (server/services/market-volume-cache.ts:203-206), so this catch looks unreachable for a fetch failure.
SINK: contained (terminates at server/services/active-execution-engine.ts:8827-8828: identical to a non-error 0 / 'Very Low' at its first reader). Note that this reader is the durable open-position write.
R6: log server/services/active-execution-engine.ts:8804.

## catch server/services/active-execution-engine.ts:9161  (column R2)
items: 64
LANDS: a (throw after the open was counted, `_openedTradeId` set at :9092) P: logs and returns {opened:true, …, postOpenError}, which classifies as a success (server/services/active-execution-engine.ts:9162-9165). b (throw before that) R: logs, counts openFailed TRADE_INSERT_ERROR, returns {opened:false, stage:'TRADE_INSERT_ERROR'} (:9167-9173). The finally at :9174-9175 settles the paper-entry write on both.
SINK: a: durable server/services/active-execution-engine.ts:7437 (the postOpenError goes into the attempt row's error_text, :635; written at :585). Everything else reads as OPENED. b: decision server/services/active-execution-engine.ts:7422 (TRADE_INSERT_ERROR gives DISCARD_PARTIAL, server/services/promotion-outcome-class.ts:147), then durable: finalizePromotion disposes the RTB row (:7429) and the attempt row is written (:7437).
R6: a: log server/services/active-execution-engine.ts:9164 + row error_text (:635). b: log :9168 + counter (:9172; server/services/rtb-metrics-service.ts:244-260) + attempt row REFUSED / TRADE_INSERT_ERROR.

## catch server/services/daily-loss-budget.ts:331  (column R2)
items: 1
LANDS: P: releases the kill latch (`st.killInProgress = false`), records an evaluation failure, fires a critical TRIP FAILED alert, returns void (server/services/daily-loss-budget.ts:331-347). UNSURE P vs R: the failure is named loudly, but the function's return is the same as on success.
SINK: durable server/services/daily-loss-budget.ts:341 (operational alert written at :261; website alert through the same fireAlert). The reset value (:339) is read later, by the decisions at :306 and :327 on the next close.
R6: log + counter + row. Log server/services/daily-loss-budget.ts:235; in-memory failure counter :234; operational and website alert rows (:261 onward).

## catch server/asset_classes/xstock_spot/active-dispatch.ts:278  (column R2)
items: 6
LANDS: a (MoneyHeldUnavailable) P: warns and returns void (server/asset_classes/xstock_spot/active-dispatch.ts:280-281). b (any other error) T → P: `throw e` (:279) lands at the outer catch (:298), which counts `_dispatchErrors` and logs CRITICAL, then returns void.
SINK: a: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:281: dropped). b: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped; `_dispatchErrors` is exposed only by getXstockActiveDispatchStats :59-69, for which I found no non-test caller under server/).
R6: a: log server/asset_classes/xstock_spot/active-dispatch.ts:280 only; `_dispatched` (:297) and `_dispatchErrors` (:300) do not move. b: log :301 + counter :300.

## catch server/asset_classes/xstock_spot/scanner.ts:1156  (column R2)
items: 10
LANDS: P: records lastError / lastErrorAt / errorCount and logs; the rest of the cycle is skipped and the finally clears isScanning (server/asset_classes/xstock_spot/scanner.ts:1156-1165).
SINK: contained (terminates at server/routes.ts:7889-7893 and :7171-7176: the diagnostics are only returned in HTTP responses; I found no server gate or durable write that reads them).
R6: log + counter. Log server/asset_classes/xstock_spot/scanner.ts:1161; diag.lastError / lastErrorAt / errorCount (:1158-1160), shown at server/routes.ts:7889-7893. The SCAN_CYCLE_DONE line (:1136) and `cyclesCompleted++` (:1126) do not happen if the throw precedes them.

## catch server/services/signal-orchestrator.ts:1138  (column R2)
items: 5
LANDS: P: empty catch; `sqeRegimeStability` stays undefined (server/services/signal-orchestrator.ts:1122, :1138) and evaluation continues.
SINK: decision server/core/filters/signal_quality_evaluator.ts:609 (value passed at server/services/signal-orchestrator.ts:1366; the presence test skips the governance gate). This caller passes gateShadowMode: true (server/services/signal-orchestrator.ts:1391), so the gate could only have logged.
R6: nothing. The catch is silent. The only downstream difference is that the conditional shadow line at server/core/filters/signal_quality_evaluator.ts:622 cannot print for a strategy that would have been ineligible; it is not a positive trace of the failure.

## catch server/services/signal-orchestrator.ts:1542  (column R2)
items: 16
LANDS: R: logs with a classified reason, counts a post-SQE reject `position_cap_<why>`, returns null, so nothing is queued (server/services/signal-orchestrator.ts:1542-1549). a = crypto callers; b = the xStock dispatch caller. The classification changes only the label, not the path.
SINK: a: decision, the caller's `if (sizedSignal)` (server/services/signal-orchestrator.ts:3148 and siblings; pattern :2728; hybrid :3710). b: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:296: return value dropped, and `_dispatched++` at :297 counts the refusal as a dispatch).
R6: log + counter. Log server/services/signal-orchestrator.ts:1547; funnel counter :1548 (only when `_fClass` is set; server/core/observability/active-funnel-tracker.ts:389-392).

## catch server/services/signal-orchestrator.ts:2777  (column R2)
items: 19
LANDS: P: sets scanOutcome='error' and logs; returns void after the finally (server/services/signal-orchestrator.ts:2777-2782).
SINK: contained (terminates at server/core/observability/entry-gate-evidence.ts:244-245: scanOutcome goes only into an entry-gate evidence line, which is a log).
R6: log. server/services/signal-orchestrator.ts:2779; scan_end evidence with outcome 'error' (server/core/observability/entry-gate-evidence.ts:244-245). `this.stats` is not updated, so lastEvaluationAt stays stale, and the 'Evaluation complete' log is absent.

## catch server/services/signal-orchestrator.ts:3781  (column R2)
items: 144
LANDS: a (throw before anything was pushed) P: logs and returns the empty `signals` array, the same as 'no signals'. b (throw after at least one push) S: returns a partial list that has also skipped the NetEV pre-filter at :3734-3778 (server/services/signal-orchestrator.ts:3781-3802).
SINK: a: contained (terminates at server/services/signal-orchestrator.ts:3790: dropped; the empty list equals a normal result). b: decision server/services/signal-orchestrator.ts:2459 (validateStrategySignal on each partial-list signal), after the count at :2455. The crypto active callback only logs (server/services/active-portfolio-manager.ts:236-240); the signals were already queued inside the build. The legacy callback (server/services/trading-engine.ts:68-70) forwards to processSignal.
R6: log. server/services/signal-orchestrator.ts:3790; entry-gate evidence outcomes detector_error / hybrid_error / upstream_error (:3782-3789; log only).

