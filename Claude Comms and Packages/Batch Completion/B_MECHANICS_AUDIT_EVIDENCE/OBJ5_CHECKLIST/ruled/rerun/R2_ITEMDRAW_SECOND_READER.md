# OBJ-5 second-reader draw · seed 202612246 · 10 per class · population R1 723 · R2 1579 · R3 1547 · R4a 2137 · R4b 93 · R5 1660 · R2 ONLY (reader input) · item draw over all 1,579 R2 items for the re-run's own check (R2_RERUN_METHOD.md, registered before any R2 read)

Work from the site at the pin alone. One answer per blank.

### Y11 · R2 item 1 of anchor C10.13#2 server/services/daily-loss-budget.ts:316 (C06)
## C10.13#2 server/services/daily-loss-budget.ts:316
absent input: guardrails row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateDailyLossBudgetOnClose @ server/services/daily-loss-budget.ts:303
site: `if (!verdict) return;`
  - server/services/daily-loss-budget.ts:318 `await import('./active-execution-engine.js')` → try server/services/daily-loss-budget.ts:304, catch server/services/daily-loss-budget.ts:382 · LANDS: P: the outer catch passes the error to recordEvalFailure and the function returns void, the same as a completed evaluation; no verdict is acted on for this close (server/services/daily-loss-budget.ts:382-383) · SINK: contained (terminates at server/services/daily-loss-budget.ts:233-235: dropped — bumps the in-memory evalFailures count and logs; the getter at server/services/daily-loss-budget.ts:237 has no caller found under server/) · R6: counter (server/services/daily-loss-budget.ts:234) + log (server/services/daily-loss-budget.ts:235)

### Y12 · R2 item 5 of anchor C10.10#2 server/services/active-execution-engine.ts:6628 (C06)
## C10.10#2 server/services/active-execution-engine.ts:6628
absent input: row update · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `if (!result.committed) return;`
  - server/services/active-execution-engine.ts:6655 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: positionId, eventType: 'positio` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: T → R3 | the finally evicts the in-memory accumulators (server/services/active-execution-engine.ts:6698), then the throw leaves _closePositionBody through closePosition. Per caller: R at forceClosePosition for a non-guarded close (returns success:false, server/services/active-execution-engine.ts:2441; caller reports failed, server/services/active-portfolio-manager.ts:462), P there for a guarded paper-xStock close (committedReason already set, same return as success); P at checkOpenPositions (catch logs, next position, server/services/active-execution-engine.ts:4722-4723); P at _bookOutageHits (logs and keeps the hit held, or warns and breaks on a connection-class error, server/services/active-execution-engine.ts:5752-5757) · SINK: forceClosePosition path: server/services/active-portfolio-manager.ts:457-462, decision (the returned success/committed is tested); checkOpenPositions and _bookOutageHits paths: contained (terminates at server/services/active-execution-engine.ts:4723 / server/services/active-execution-engine.ts:5757: dropped). The later slot-count, trailing-state clear and position delete (server/services/active-execution-engine.ts:6788-6810) are skipped · R6: log (server/services/active-execution-engine.ts:2443 forced close; server/services/active-execution-engine.ts:4723 monitor cycle; server/services/active-execution-engine.ts:5754 or :5757 outage booking); the position_closed trade-log row is missing

### Y13 · R2 item 1 of anchor C8.5#3 server/services/active-execution-engine.ts:8833 (C05)
## C8.5#3 server/services/active-execution-engine.ts:8833
absent input: signalType / patternType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id)` → try server/services/active-execution-engine.ts:8934, catch server/services/active-execution-engine.ts:8936 · LANDS: P: the catch logs and continues to recordOpenFailed and the same DUP_POSITION return as when the delete succeeds; its reason text still says the orphaned record was deleted (server/services/active-execution-engine.ts:8936-8941) · SINK: server/services/active-execution-engine.ts:7422, decision (classifyOpenOutcome on the returned outcome; recordOpenFailed before it only bumps in-memory counters) · R6: log (server/services/active-execution-engine.ts:8937; also server/services/rtb-metrics-service.ts:260) + counter (server/services/rtb-metrics-service.ts:245-246) + row (promotion audit row, server/services/active-execution-engine.ts:7437); the orphaned closed-trade record stays in the table

### Y14 · R2 item 5 of anchor X4.3#1 server/services/active-execution-engine.ts:3551 (C08)
## X4.3#1 server/services/active-execution-engine.ts:3551
absent input: sigma · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `const _ceiling = computeStalenessCeiling( { currentPrice: _eqTick.price, stopPrice: position.stopLoss ? parseF`
  - server/services/active-execution-engine.ts:3722 `await addAlert({ triggers_at: new Date(), category: 'breakage', severity: 'warning', title: `Hollow book held ` → try server/services/active-execution-engine.ts:3720, catch server/services/active-execution-engine.ts:3730 · LANDS: P: the catch logs "alert raise failed" and continues to record the yield event and refuse the exit for this tick, as when the alert is raised (server/services/active-execution-engine.ts:3730-3733) · SINK: server/services/active-execution-engine.ts:1716, durable (the position-row metadata update inside _recordBookStateEvent, called at server/services/active-execution-engine.ts:3733; skipped only during an outage cycle) · R6: log (server/services/active-execution-engine.ts:3731); no alert is raised

### Y15 · R2 item 17 of anchor C6.7#2 server/services/active-execution-engine.ts:7661 (C04)
## C6.7#2 server/services/active-execution-engine.ts:7661
absent input: quantity / notional · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `aj19Diagnostic.logWouldBeTrade({ symbol: signal.symbol, strategy: signal.strategy, entryPrice: signal.entryPri`
  - server/services/active-execution-engine.ts:8544 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/active-execution-engine.ts:8539, catch server/services/active-execution-engine.ts:8559 · LANDS: P: the catch warns and continues to recordOpenFailed and the same DUP_POSITION return (server/services/active-execution-engine.ts:8559-8563) · SINK: server/services/active-execution-engine.ts:7422, decision (classifyOpenOutcome on the returned outcome; recordOpenFailed at server/services/active-execution-engine.ts:8562 is in-memory counters only) · R6: log (server/services/active-execution-engine.ts:8560) + counter (server/services/rtb-metrics-service.ts:245-246) + row (promotion audit row, server/services/active-execution-engine.ts:7437); the TCL-reject signal-eval archive row is not written

### Y16 · R2 item 18 of anchor C10.5#2 server/services/active-execution-engine.ts:6076 (C06)
## C10.5#2 server/services/active-execution-engine.ts:6076
absent input: depth config / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} taker leg: `
  - server/services/active-execution-engine.ts:6739 `await import('../core/metrics/outcome-feedback-store.js')` → try server/services/active-execution-engine.ts:6729, catch server/services/active-execution-engine.ts:6781 · LANDS: P: the catch warns and continues with the close; the outcome-feedback EMA is not updated for this trade (server/services/active-execution-engine.ts:6781-6784) · SINK: server/services/active-execution-engine.ts:6810, durable (delete of the open-position row; for a guarded paper-xStock close this line is skipped and the continuation goes on to the intent-release test at server/services/active-execution-engine.ts:6820, decision) · R6: log (server/services/active-execution-engine.ts:6782)

### Y17 · R2 item 3 of anchor N9#3 server/services/signal-orchestrator.ts:2385 (C08)
## N9#3 server/services/signal-orchestrator.ts:2385
absent input: system context / filters / engine owner · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `scanOutcome = 'no_engine_owner';`
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: P: the outer catch sets scanOutcome to error and logs; the finally ends the entry-gate scan and evaluateMarket returns void (server/services/signal-orchestrator.ts:2777-2782) · SINK: contained (terminates at server/services/signal-orchestrator.ts:2781: dropped — scanOutcome goes only into the entry-gate scan_end evidence line, server/core/observability/entry-gate-evidence.ts:244-245, a log) · R6: log (server/services/signal-orchestrator.ts:2779; scan_end evidence line server/services/signal-orchestrator.ts:2781)

### Y18 · R2 item 2 of anchor X3.2#1 server/asset_classes/xstock_spot/active-dispatch.ts:201 (C07)
## X3.2#1 server/asset_classes/xstock_spot/active-dispatch.ts:201
absent input: fill-safety config · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `const safety = await resolveXstockFillSafetyConfig();`
  - server/asset_classes/xstock_spot/active-dispatch.ts:227 `await raiseStaleFillAlert(input.symbol, _tickJudge.ageMs, safety.activeFillMaxAgeMs)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: P: raiseStaleFillAlert catches its own error and only logs it (E1), returning void exactly as when the alert is raised; the dispatcher then returns at server/asset_classes/xstock_spot/active-dispatch.ts:229 (server/asset_classes/xstock_spot/active-dispatch.ts:129-130) · SINK: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:130: dropped) · R6: log (server/asset_classes/xstock_spot/active-dispatch.ts:130; the refusal line server/asset_classes/xstock_spot/active-dispatch.ts:218) + counter (_staleSkips server/asset_classes/xstock_spot/active-dispatch.ts:226, incremented before the call whether or not the alert succeeds)

### Y19 · R2 item 21 of anchor X4.11#4 server/services/active-execution-engine.ts:6084 (C08)
## X4.11#4 server/services/active-execution-engine.ts:6084
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_fillBookWarmth = _w.kind;`
  - server/services/active-execution-engine.ts:6800 `await import('./trailing-exit-controller.js')` → try server/services/active-execution-engine.ts:6799, catch server/services/active-execution-engine.ts:6804 · LANDS: P: the catch logs and continues to the position delete; trailing state for this position is not cleared (server/services/active-execution-engine.ts:6804-6806) · SINK: server/services/active-execution-engine.ts:6810, durable (delete of the open-position row; for a guarded paper-xStock close this line is skipped and the continuation goes on to the intent-release test at server/services/active-execution-engine.ts:6820, decision) · R6: log (server/services/active-execution-engine.ts:6805)

### Y20 · R2 item 6 of anchor C8.6#2 server/services/active-execution-engine.ts:8847 (C05)
## C8.6#2 server/services/active-execution-engine.ts:8847
absent input: sourcePool · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` → try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: R: the call precedes recordOpen, so _openedTradeId is null; the catch logs, counts TRADE_INSERT_ERROR and returns opened:false, although the trade and position rows were already created (server/services/active-execution-engine.ts:9161-9173) · SINK: server/services/active-execution-engine.ts:7422, decision (classifyOpenOutcome on the returned outcome; then the durable finalizePromotion at server/services/active-execution-engine.ts:7428 and audit row at server/services/active-execution-engine.ts:7437) · R6: log (server/services/active-execution-engine.ts:9168; also server/services/rtb-metrics-service.ts:260) + counter (server/services/rtb-metrics-service.ts:245-246) + row (promotion audit row REFUSED, server/services/active-execution-engine.ts:7437)
