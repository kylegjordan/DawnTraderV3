# OBJ-5 second-reader draw · seed 202612246 · 10 per class · population R1 723 · R2 1579 · R3 1547 · R4a 2137 · R4b 93 · R5 1660 · R2 ONLY (reader input) · item draw over all 1,579 R2 items for the re-run's own check (R2_RERUN_METHOD.md, registered before any R2 read)

Work from the site at the pin alone. One answer per blank.

### Y11 · R2 item 1 of anchor C10.13#2 server/services/daily-loss-budget.ts:316 (C06)
## C10.13#2 server/services/daily-loss-budget.ts:316
absent input: guardrails row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateDailyLossBudgetOnClose @ server/services/daily-loss-budget.ts:303
site: `if (!verdict) return;`
  - server/services/daily-loss-budget.ts:318 `await import('./active-execution-engine.js')` → try server/services/daily-loss-budget.ts:304, catch server/services/daily-loss-budget.ts:382 · LANDS: ___ · SINK: ___ · R6: ___

### Y12 · R2 item 5 of anchor C10.10#2 server/services/active-execution-engine.ts:6628 (C06)
## C10.10#2 server/services/active-execution-engine.ts:6628
absent input: row update · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `if (!result.committed) return;`
  - server/services/active-execution-engine.ts:6655 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: positionId, eventType: 'positio` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___

### Y13 · R2 item 1 of anchor C8.5#3 server/services/active-execution-engine.ts:8833 (C05)
## C8.5#3 server/services/active-execution-engine.ts:8833
absent input: signalType / patternType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id)` → try server/services/active-execution-engine.ts:8934, catch server/services/active-execution-engine.ts:8936 · LANDS: ___ · SINK: ___ · R6: ___

### Y14 · R2 item 5 of anchor X4.3#1 server/services/active-execution-engine.ts:3551 (C08)
## X4.3#1 server/services/active-execution-engine.ts:3551
absent input: sigma · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `const _ceiling = computeStalenessCeiling( { currentPrice: _eqTick.price, stopPrice: position.stopLoss ? parseF`
  - server/services/active-execution-engine.ts:3722 `await addAlert({ triggers_at: new Date(), category: 'breakage', severity: 'warning', title: `Hollow book held ` → try server/services/active-execution-engine.ts:3720, catch server/services/active-execution-engine.ts:3730 · LANDS: ___ · SINK: ___ · R6: ___

### Y15 · R2 item 17 of anchor C6.7#2 server/services/active-execution-engine.ts:7661 (C04)
## C6.7#2 server/services/active-execution-engine.ts:7661
absent input: quantity / notional · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `aj19Diagnostic.logWouldBeTrade({ symbol: signal.symbol, strategy: signal.strategy, entryPrice: signal.entryPri`
  - server/services/active-execution-engine.ts:8544 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/active-execution-engine.ts:8539, catch server/services/active-execution-engine.ts:8559 · LANDS: ___ · SINK: ___ · R6: ___

### Y16 · R2 item 18 of anchor C10.5#2 server/services/active-execution-engine.ts:6076 (C06)
## C10.5#2 server/services/active-execution-engine.ts:6076
absent input: depth config / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} taker leg: `
  - server/services/active-execution-engine.ts:6739 `await import('../core/metrics/outcome-feedback-store.js')` → try server/services/active-execution-engine.ts:6729, catch server/services/active-execution-engine.ts:6781 · LANDS: ___ · SINK: ___ · R6: ___

### Y17 · R2 item 3 of anchor N9#3 server/services/signal-orchestrator.ts:2385 (C08)
## N9#3 server/services/signal-orchestrator.ts:2385
absent input: system context / filters / engine owner · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `scanOutcome = 'no_engine_owner';`
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___

### Y18 · R2 item 2 of anchor X3.2#1 server/asset_classes/xstock_spot/active-dispatch.ts:201 (C07)
## X3.2#1 server/asset_classes/xstock_spot/active-dispatch.ts:201
absent input: fill-safety config · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `const safety = await resolveXstockFillSafetyConfig();`
  - server/asset_classes/xstock_spot/active-dispatch.ts:227 `await raiseStaleFillAlert(input.symbol, _tickJudge.ageMs, safety.activeFillMaxAgeMs)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___

### Y19 · R2 item 21 of anchor X4.11#4 server/services/active-execution-engine.ts:6084 (C08)
## X4.11#4 server/services/active-execution-engine.ts:6084
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_fillBookWarmth = _w.kind;`
  - server/services/active-execution-engine.ts:6800 `await import('./trailing-exit-controller.js')` → try server/services/active-execution-engine.ts:6799, catch server/services/active-execution-engine.ts:6804 · LANDS: ___ · SINK: ___ · R6: ___

### Y20 · R2 item 6 of anchor C8.6#2 server/services/active-execution-engine.ts:8847 (C05)
## C8.6#2 server/services/active-execution-engine.ts:8847
absent input: sourcePool · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` → try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: ___ · SINK: ___ · R6: ___
