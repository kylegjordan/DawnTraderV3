# OBJ-5 second-reader draw · seed 202612244 · 10 per class · WIDEN of seed 20261224 x10 for R2,R3 (prior items excluded) · population R1 723 · R2 1579 · R3 1547 · R4a 2137 · R4b 93 · R5 1660

Work from the site at the pin alone. One answer per blank.

### V01 · R2 item 1 of anchor C2.7#1 server/services/market-context-engine.ts:1271 (C01)
## C2.7#1 server/services/market-context-engine.ts:1271
absent input: pool DBS · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `return cached.context;`
  - server/services/market-context-engine.ts:1300 `throw new Error(`[B63][MCE] DBS not propagated for ${symbol} (asset_class=crypto_spot) — hard-contract violati` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### V02 · R2 item 4 of anchor C4.8#2 server/services/signal-orchestrator.ts:1793 (C03)
## C4.8#2 server/services/signal-orchestrator.ts:1793
absent input: any throw above · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `readyToBuyService.queueSQESignal(sqeSignalInput).catch(err => { observeEntryGateEvaluation(entryGateEvaluation`
  - server/services/signal-orchestrator.ts:2188 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/signal-orchestrator.ts:2187, catch server/services/signal-orchestrator.ts:2222 · LANDS: ___ · SINK: ___ · R6: ___

### V03 · R2 item 12 of anchor C2.16#2 server/services/signal-orchestrator.ts:3129 (C02)
## C2.16#2 server/services/signal-orchestrator.ts:3129
absent input: pair DBS / regime · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `sizingContext.pairDbsCategory = orchestratorDbs?.category ?? undefined;`
  - server/services/signal-orchestrator.ts:3468 `await this.buildSizedSignalForStrategy(rawSignal, 'support_bounce' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___

### V04 · R2 item 10 of anchor C10.3#2 server/services/active-execution-engine.ts:6140 (C06)
## C10.3#2 server/services/active-execution-engine.ts:6140
absent input: bids, flatten or outage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `let _learnExcluded = false;`
  - server/services/active-execution-engine.ts:6635 `await this._warnEntryCostFromRecord(position, trade.id, _fromRecord)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___

### V05 · R2 item 2 of anchor N10#1 server/services/signal-orchestrator.ts:3352 (C09)
## N10#1 server/services/signal-orchestrator.ts:3352
absent input: cascade scan failure · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `console.log(`[10.7][CASCADE] ${symbol}: Cascade scan failed, using 1H patterns only`);`
  - server/services/signal-orchestrator.ts:3449 `await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___

### V06 · R2 item 11 of anchor C2.1#2 server/services/signal-orchestrator.ts:2858 (C01)
## C2.1#2 server/services/signal-orchestrator.ts:2858
absent input: VN veto threshold · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `if (VolNoise > vnMaxVeto) { console.log(`[Phase13][MCE] SKIP ${symbol}: Extreme Noise veto (volNoise=${VolNois`
  - server/services/signal-orchestrator.ts:3449 `await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___

### V07 · R2 item 18 of anchor X4.11#4 server/services/active-execution-engine.ts:6084 (C08)
## X4.11#4 server/services/active-execution-engine.ts:6084
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_fillBookWarmth = _w.kind;`
  - server/services/active-execution-engine.ts:6740 `await import('./market-context-engine.js')` → try server/services/active-execution-engine.ts:6729, catch server/services/active-execution-engine.ts:6781 · LANDS: ___ · SINK: ___ · R6: ___

### V08 · R2 item 3 of anchor C8.1#1 server/services/active-execution-engine.ts:8334 (C05)
## C8.1#1 server/services/active-execution-engine.ts:8334
absent input: ask book · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_REJECTED] ${signal.symbol} reason=${_openFill.reason} —`
  - server/services/active-execution-engine.ts:8468 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/active-execution-engine.ts:8467, catch server/services/active-execution-engine.ts:8475 · LANDS: ___ · SINK: ___ · R6: ___

### V09 · R2 item 2 of anchor N15#1 server/core/rtb/ready_to_buy_service.ts:2800 (C09)
## N15#1 server/core/rtb/ready_to_buy_service.ts:2800
absent input: existing active position for pair · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function queueSQESignal @ server/core/rtb/ready_to_buy_service.ts:2738
site: `const hasActivePosition = await storage.hasActivePair(normalizedSymbol, resolvedAssetClass, input.mode);`
  - server/core/rtb/ready_to_buy_service.ts:2822 `await storage.getActiveOpenPositions(input.mode)` → try server/core/rtb/ready_to_buy_service.ts:2821, catch server/core/rtb/ready_to_buy_service.ts:2825 · LANDS: ___ · SINK: ___ · R6: ___

### V10 · R2 item 10 of anchor C3.9#1 server/services/signal-orchestrator.ts:1122 (C02)
## C3.9#1 server/services/signal-orchestrator.ts:1122
absent input: confidence, drift, volZ · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `let sqeRegimeStability: import('../config/strategy-governance.js').RegimeStability | undefined;`
  - server/services/signal-orchestrator.ts:2059 `await import('./ohlc-cache.js')` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: ___ · SINK: ___ · R6: ___

### V11 · R3 item 15 of anchor C3.9#1 server/services/signal-orchestrator.ts:1122 (C02)
## C3.9#1 server/services/signal-orchestrator.ts:1122
absent input: confidence, drift, volZ · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `let sqeRegimeStability: import('../config/strategy-governance.js').RegimeStability | undefined;`
  - server/services/signal-orchestrator.ts:3533 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___

### V12 · R3 item 2 of anchor X3.1#2 server/asset_classes/xstock_spot/active-dispatch.ts:185 (C07)
## X3.1#2 server/asset_classes/xstock_spot/active-dispatch.ts:185
absent input: engine / class gate / orchestrator · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `_classDormantSkips++;`
  - server/asset_classes/xstock_spot/eval-cycle.ts:1444 void · try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___

### V13 · R3 item 12 of anchor C3.12#1 server/services/signal-orchestrator.ts:1692 (C02)
## C3.12#1 server/services/signal-orchestrator.ts:1692
absent input: hybridScore · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS`
  - server/services/signal-orchestrator.ts:3424 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___

### V14 · R3 item 2 of anchor X3.7#2 server/services/signal-orchestrator.ts:1641 (C07)
## X3.7#2 server/services/signal-orchestrator.ts:1641
absent input: atr · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const _b2Atr = marketContext?.atr ?? sizingContext.atr;`
  - server/services/signal-orchestrator.ts:616 returned to its caller · none to function boundary · LANDS: ___

### V15 · R3 item 4 of anchor X3.5#1 server/asset_classes/xstock_spot/active-dispatch.ts:238 (C07)
## X3.5#1 server/asset_classes/xstock_spot/active-dispatch.ts:238
absent input: strategy · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `if (!(input.strategyKey in STRATEGY_DISPLAY_NAMES)) { throw new Error(`unknown strategy '${input.strategyKey}'`
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:100 await [test] · none to function boundary · LANDS: ___

### V16 · R3 item 4 of anchor C6.5#2 server/services/active-execution-engine.ts:7402 (C04)
## C6.5#2 server/services/active-execution-engine.ts:7402
absent input: plan-age and price-age settings · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkRtbPromotion @ server/services/active-execution-engine.ts:7053
site: `console.warn(`[B-RTB-REFRESH-LIVE-PRICE][CLAIM_REFUSED] ${signal.symbol}/${signal.strategy} id=${signal.id} ou`
  - server/services/active-execution-engine.ts:7497 void · none to function boundary · LANDS: ___

### V17 · R3 item 16 of anchor C3.14#1 server/services/signal-orchestrator.ts:1622 (C02)
## C3.14#1 server/services/signal-orchestrator.ts:1622
absent input: max holding · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the `
  - server/services/signal-orchestrator.ts:3552 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___

### V18 · R3 item 11 of anchor C3.17#4 server/core/math/cost-model.ts:214 (C03)
## C3.17#4 server/core/math/cost-model.ts:214
absent input: crypto spread / slippage / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getCachedCostMetrics @ server/core/math/cost-model.ts:214
site: `export function getCachedCostMetrics(symbol: string, assetClass: AssetClass): CostComponents { // B79.0n.MCE: `
  - server/services/telemetry-aggregator.ts:39 reference, not a call (passed or stored) · top level · LANDS: ___

### V19 · R3 item 31 of anchor C9.4#3 server/services/tec-evaluator.ts:285 (C05)
## C9.4#3 server/services/tec-evaluator.ts:285
absent input: current price · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTECExit @ server/services/tec-evaluator.ts:278
site: `if (input.currentPrice === null || !Number.isFinite(input.currentPrice) || input.currentPrice <= 0) { if (inpu`
  - server/tests/unit/b65-tec-parity.test.ts:280 await [test] · none to function boundary · LANDS: ___

### V20 · R3 item 4 of anchor C3.5#2 server/services/signal-orchestrator.ts:983 (C02)
## C3.5#2 server/services/signal-orchestrator.ts:983
absent input: guardrails / price / stop / portfolio value · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, 'sizing_zero', strategyId);`
  - server/services/signal-orchestrator.ts:3147 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
