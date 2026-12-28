# OBJ-5 third reader · R2 and R3 · the 20 draw-1 items D11-D30 (seed 20261224) · pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded

Langston 1585442320981958667 option (a). Work from the site at the pin alone. One answer per blank.

### D11 · R2 item 3 of anchor C3.15#1 server/services/signal-orchestrator.ts:1641 (C03)
## C3.15#1 server/services/signal-orchestrator.ts:1641
absent input: ATR · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const _b2Atr = marketContext?.atr ?? sizingContext.atr;`
  - server/services/signal-orchestrator.ts:2060 `await ohlcCache.getOHLCData( rawSignal.symbol, multiTfConfig.higherTfIntervalMinutes, )` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: S: the catch only logs; the chain goes on with `modulatedConfChain` not multiplied by the b68_1 factor and no b68_1 alternate pushed, the same value shape as a neutral factor (server/services/signal-orchestrator.ts:2088) · SINK: server/services/signal-orchestrator.ts:2161 durable · R6: log (server/services/signal-orchestrator.ts:2089)
why: the catch logs and falls through, so the confidence carried to the ablation write looks like a real one (server/services/signal-orchestrator.ts:2088-2092, server/services/signal-orchestrator.ts:2161).

### D12 · R2 item 8 of anchor C1.1#1 server/services/fx5-scanner.ts:658 (C01)
## C1.1#1 server/services/fx5-scanner.ts:658
absent input: active_quant filter row · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const filters = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'active_quant'`
  - server/services/fx5-scanner.ts:860 `await Promise.race([activeTradesPromise, activeTradesTimeout]).catch(err => { console.error(`[FX5Scanner][R9.3` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: S: logs and returns `[]`, so `activePoolCount` reads 0 as if there were no active trades (server/services/fx5-scanner.ts:860) · SINK: contained (terminates at server/services/fx5-scanner.ts:621: dropped; the returned scanResult is discarded, as also at server/services/fx5-scanner.ts:581 and server/services/fx5-scanner.ts:586) · R6: log (server/services/fx5-scanner.ts:861, server/services/fx5-scanner.ts:865)
why: the `.catch` returns an empty array that `.length` turns into an ordinary count (server/services/fx5-scanner.ts:860-864).

### D13 · R2 item 19 of anchor X4.3#1 server/services/active-execution-engine.ts:3551 (C08)
## X4.3#1 server/services/active-execution-engine.ts:3551
absent input: sigma · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `const _ceiling = computeStalenessCeiling( { currentPrice: _eqTick.price, stopPrice: position.stopLoss ? parseF`
  - server/services/active-execution-engine.ts:4583 `await this.closePosition(position.id, _exitRestLimit, { type: 'target_hit', price: _exitRestLimit, reason: `Re` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: R: logs the error and goes to the next position; this position is not closed by this step (server/services/active-execution-engine.ts:4722) · SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) · R6: log (server/services/active-execution-engine.ts:4723)
why: the per-position catch only logs, so the loop skips the rest of this position (server/services/active-execution-engine.ts:4722-4724).

### D14 · R2 item 1 of anchor C1.1#1 server/services/fx5-scanner.ts:658 (C01)
## C1.1#1 server/services/fx5-scanner.ts:658
absent input: active_quant filter row · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const filters = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'active_quant'`
  - server/services/fx5-scanner.ts:692 `await Promise.race([earlyContextPromise, earlyContextTimeout])` → try server/services/fx5-scanner.ts:691, catch server/services/fx5-scanner.ts:693 · LANDS: S: logs and sets `contextFailed`, which makes `isPassiveLearningMode` false (filters apply) while `earlyContext` stays null (server/services/fx5-scanner.ts:693) · SINK: server/services/fx5-scanner.ts:706 decision · R6: log (server/services/fx5-scanner.ts:694, server/services/fx5-scanner.ts:701)
why: the failure becomes an ordinary `false` mode flag that the later branches read (server/services/fx5-scanner.ts:695, server/services/fx5-scanner.ts:700, server/services/fx5-scanner.ts:706).

### D15 · R2 item 28 of anchor C6.7#1 server/services/active-execution-engine.ts:7647 (C04)
## C6.7#1 server/services/active-execution-engine.ts:7647
absent input: quantity / notional · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `aj19Diagnostic.logSignalGenerated({ symbol: signal.symbol, strategy: signal.strategy, entryPrice: signal.entry`
  - server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` → try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: R: `_openedTradeId` is still null here, so it logs `trade_insert_err`, counts an open failure and returns `{opened:false, stage:'TRADE_INSERT_ERROR'}` (server/services/active-execution-engine.ts:9161) · SINK: server/services/active-execution-engine.ts:7422 decision · R6: log (server/services/active-execution-engine.ts:9168) + counter (server/services/active-execution-engine.ts:9172) + row (server/services/active-execution-engine.ts:585)
why: `_openedTradeId` is only assigned after this write (server/services/active-execution-engine.ts:9092), so the typed not-opened return at server/services/active-execution-engine.ts:9173 is taken although the inserts above had run.

### D16 · R2 item 4 of anchor C2.10#1 server/services/signal-orchestrator.ts:2391 (C01)
## C2.10#1 server/services/signal-orchestrator.ts:2391
absent input: SMA length · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const settings = { smaLength: 20, riskPerTradePercent: 2.0, dailyLossLimitPercent: 10.0, whitelistedSymbols: [`
  - server/services/signal-orchestrator.ts:2445 `await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamilies, STRATEGY_FA` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: R: logs "Error evaluating" and skips this symbol; none of its signals are counted or forwarded (server/services/signal-orchestrator.ts:2525) · SINK: contained (terminates at server/services/signal-orchestrator.ts:2526: dropped) · R6: log (server/services/signal-orchestrator.ts:2526)
why: the per-symbol catch only logs and the loop goes on (server/services/signal-orchestrator.ts:2525-2527).

### D17 · R2 item 1 of anchor C7.6#1 server/services/active-execution-engine.ts:9377 (C04)
## C7.6#1 server/services/active-execution-engine.ts:9377
absent input: open-position count · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function processSignal @ server/services/active-execution-engine.ts:9232
site: `let _sameClassCount: number | undefined;`
  - server/services/active-execution-engine.ts:9379 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:9378, catch server/services/active-execution-engine.ts:9381 · LANDS: P: logs a warning and leaves `_sameClassCount` undefined, which is passed on to the AMR gate (server/services/active-execution-engine.ts:9381) · SINK: server/services/active-execution-engine.ts:9391 decision · R6: log (server/services/active-execution-engine.ts:9382)
why: the absence reaches `evaluateAmrGates` as `undefined`, where the slot gate is skipped (server/services/active-execution-engine.ts:9391, server/core/governance/amr-gates.ts:167).

### D18 · R2 item 10 of anchor N15#1 server/core/rtb/ready_to_buy_service.ts:2800 (C09)
## N15#1 server/core/rtb/ready_to_buy_service.ts:2800
absent input: existing active position for pair · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function queueSQESignal @ server/core/rtb/ready_to_buy_service.ts:2738
site: `const hasActivePosition = await storage.hasActivePair(normalizedSymbol, resolvedAssetClass, input.mode);`
  - server/core/rtb/ready_to_buy_service.ts:3082 `await import('../../exchanges/kraken/kraken-websocket-adapter.js')` → try server/core/rtb/ready_to_buy_service.ts:3081, catch server/core/rtb/ready_to_buy_service.ts:3088 · LANDS: P: logs a warning and carries on without the queue-time book subscribe, so a missing book stays missing and the signal is still returned (server/core/rtb/ready_to_buy_service.ts:3088) · SINK: server/services/active-execution-engine.ts:1213 decision · R6: log (server/core/rtb/ready_to_buy_service.ts:3089)
why: nothing is substituted; the open depth gate later finds no book by itself (server/core/rtb/ready_to_buy_service.ts:3088-3090, server/services/active-execution-engine.ts:1213).

### D19 · R2 item 5 of anchor N9#2 server/services/signal-orchestrator.ts:2327 (C08)
## N9#2 server/services/signal-orchestrator.ts:2327
absent input: system context / filters / engine owner · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `scanOutcome = 'no_filters';`
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: R: sets `scanOutcome = 'error'`, logs, and the function returns void after the `finally` (server/services/signal-orchestrator.ts:2777) · SINK: server/services/signal-orchestrator.ts:2781 durable · R6: log (server/services/signal-orchestrator.ts:2779)
why: the outer catch records a typed error outcome that `endEntryGateScan` emits as an evidence line (server/services/signal-orchestrator.ts:2777-2781, server/core/observability/entry-gate-evidence.ts:244).

### D20 · R2 item 14 of anchor C8.5#1 server/services/active-execution-engine.ts:8586 (C05)
## C8.5#1 server/services/active-execution-engine.ts:8586
absent input: signalType / patternType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const signalType = sigMeta.signalType || 'QUANT';`
  - server/services/active-execution-engine.ts:9136 `throw e;` → try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: P: `_openedTradeId` is set, so it logs `POST_OPEN_THROW` and returns `opened:true` with the audit (money held still null) and `postOpenError` (server/services/active-execution-engine.ts:9161) · SINK: server/services/active-execution-engine.ts:7422 decision · R6: log (server/services/active-execution-engine.ts:9164) + row (server/services/active-execution-engine.ts:585)
why: the post-open branch reports the open that did happen and carries the error text, filling in no value for the unread balance (server/services/active-execution-engine.ts:9162-9165, server/services/active-execution-engine.ts:635).

### D21 · R3 item 4 of anchor C5.6#2 server/core/rtb/ready_to_buy_service.ts:2488 (C03)
## C5.6#2 server/core/rtb/ready_to_buy_service.ts:2488
absent input: entry / stop · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getRankedSignals @ server/core/rtb/ready_to_buy_service.ts:2430
site: `const _geoDropped: string[] = [];`
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:701 await [test] · none to function boundary · LANDS: test caller
why: the caller is a unit test (server/tests/unit/b-rtb-promotion-retry-storm.test.ts:701).

### D22 · R3 item 9 of anchor C10.3#4 server/services/execution/order-placer.ts:136 (C06)
## C10.3#4 server/services/execution/order-placer.ts:136
absent input: bids, flatten or outage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function closeOrder @ server/services/execution/order-placer.ts:112
site: `if (bids && bids.length > 0) { const walked = closeFillFull(req.quantity, bids, penaltyBps); fillPrice = walke`
  - server/tests/unit/b-close-writer-costs-stop-cleanup.test.ts:130 await [test] · none to function boundary · LANDS: test caller
why: the caller is a unit test (server/tests/unit/b-close-writer-costs-stop-cleanup.test.ts:130).

### D23 · R3 item 17 of anchor C3.17#1 server/core/cache/cost-cache.ts:175 (C03)
## C3.17#1 server/core/cache/cost-cache.ts:175
absent input: crypto spread / slippage / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function setCostMetrics @ server/core/cache/cost-cache.ts:148
site: `const clamped: CostMetrics = { // The clamp bounds MEASURED quantities only (a bad tick can blow out a // spre`
  - server/services/market-scanner.ts:8 reference, not a call (passed or stored) · top level · LANDS: none: import only
why: the line is the import of `setCostMetrics`, and the call is elsewhere (server/services/market-scanner.ts:8, call at server/services/market-scanner.ts:797).

### D24 · R3 item 11 of anchor X3.5#1 server/asset_classes/xstock_spot/active-dispatch.ts:238 (C07)
## X3.5#1 server/asset_classes/xstock_spot/active-dispatch.ts:238
absent input: strategy · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `if (!(input.strategyKey in STRATEGY_DISPLAY_NAMES)) { throw new Error(`unknown strategy '${input.strategyKey}'`
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:106 await [test] · none to function boundary · LANDS: test caller
why: the caller is a unit test (server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:106).

### D25 · R3 item 20 of anchor X3.1#3 server/asset_classes/xstock_spot/active-dispatch.ts:190 (C07)
## X3.1#3 server/asset_classes/xstock_spot/active-dispatch.ts:190
absent input: engine / class gate / orchestrator · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `_noOrchSkips++;`
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:143 await [test] · none to function boundary · LANDS: test caller
why: the caller is a unit test (server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:143).

### D26 · R3 item 1 of anchor X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438 (C07)
## X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438
absent input: DI · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `laneRealDi = imfResult.metrics.DI ?? undefined;`
  - server/asset_classes/xstock_spot/scanner.ts:753 reference, not a call (passed or stored) · try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: none: import only
why: the line is the destructured dynamic import of `evaluateXstockPairForVTS` with no call on it (server/asset_classes/xstock_spot/scanner.ts:752-753).

### D27 · R3 item 49 of anchor C3.17#2 server/core/math/cost-model.ts:81 (C03)
## C3.17#2 server/core/math/cost-model.ts:81
absent input: crypto spread / slippage / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getFrictionForAssetClass @ server/core/math/cost-model.ts:72
site: `return { ...CRYPTO_SPOT_FRICTION, ...resolveFeeRates(assetClass) };`
  - server/tests/unit/b45-fee-model.test.ts:25 reference, not a call (passed or stored) [test] · top level · LANDS: none: import only
why: the line is a name in a test file's import list (server/tests/unit/b45-fee-model.test.ts:25).

### D28 · R3 item 7 of anchor N12#2 server/services/signal-orchestrator.ts:1548 (C09)
## N12#2 server/services/signal-orchestrator.ts:1548
absent input: per-underlying position cap read · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, `position_cap_${why}`);`
  - server/services/signal-orchestrator.ts:3205 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: S: logs and returns the `signals` collected so far (partial or empty), skipping the remaining strategies for the symbol; the caller cannot tell this from a normal result (server/services/signal-orchestrator.ts:3781)
why: the call at server/services/signal-orchestrator.ts:3205 is inside the try whose catch at server/services/signal-orchestrator.ts:3781 logs and falls to `return signals` (server/services/signal-orchestrator.ts:3781-3793).

### D29 · R3 item 10 of anchor C3.10#2 server/services/signal-orchestrator.ts:1155 (C02)
## C3.10#2 server/services/signal-orchestrator.ts:1155
absent input: FX5 DI / DBS / volume · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const fx5Data = activeFilterPool.getFX5DataForSymbol(_stampedAssetClass, rawSignal.symbol, sizingContext.mode)`
  - server/services/signal-orchestrator.ts:3271 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: S: logs and returns the `signals` collected so far (partial or empty), skipping the remaining strategies for the symbol; the caller cannot tell this from a normal result (server/services/signal-orchestrator.ts:3781)
why: the call at server/services/signal-orchestrator.ts:3271 is inside the try whose catch at server/services/signal-orchestrator.ts:3781 logs and falls to `return signals` (server/services/signal-orchestrator.ts:3781-3793).

### D30 · R3 item 58 of anchor C9.4#3 server/services/tec-evaluator.ts:285 (C05)
## C9.4#3 server/services/tec-evaluator.ts:285
absent input: current price · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTECExit @ server/services/tec-evaluator.ts:278
site: `if (input.currentPrice === null || !Number.isFinite(input.currentPrice) || input.currentPrice <= 0) { if (inpu`
  - server/tests/unit/b65-tec-parity.test.ts:773 await [test] · none to function boundary · LANDS: test caller
why: the caller is a unit test (server/tests/unit/b65-tec-parity.test.ts:773).
