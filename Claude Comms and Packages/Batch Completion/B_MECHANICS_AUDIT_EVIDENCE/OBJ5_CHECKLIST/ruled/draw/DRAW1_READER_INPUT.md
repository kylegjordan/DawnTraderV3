# OBJ-5 second-reader draw · seed 20261224 · 10 per class · population R1 723 · R2 1579 · R3 1547 · R4a 2137 · R4b 93 · R5 1660

Work from the site at the pin alone. One answer per blank.

### D01 · R1 item 4 of anchor C2.16#1 server/services/signal-orchestrator.ts:2707 (C02)
## C2.16#1 server/services/signal-orchestrator.ts:2707
absent input: pair DBS / regime · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `sizingContext.pairDbsCategory = propagatedDbs?.category ?? undefined;`
  - server/services/signal-orchestrator.ts:2352 `await import('../config/canonical-regime-strategy-map.js')` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___

### D02 · R1 item 2 of anchor C9.4#2 server/services/active-execution-engine.ts:5455 (C05)
## C9.4#2 server/services/active-execution-engine.ts:5455
absent input: current price · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.`
  - server/services/active-execution-engine.ts:5153 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### D03 · R1 item 10 of anchor C10.10#2 server/services/active-execution-engine.ts:6628 (C06)
## C10.10#2 server/services/active-execution-engine.ts:6628
absent input: row update · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `if (!result.committed) return;`
  - server/services/active-execution-engine.ts:6101 `await this._countCloseRefusal(position, _closeContract, _closeFill.status === 'rejected' ? (_closeFill.code ??` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### D04 · R1 item 2 of anchor X3.7#3 server/services/signal-orchestrator.ts:1775 (C07)
## X3.7#3 server/services/signal-orchestrator.ts:1775
absent input: atr · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS`
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### D05 · R1 item 4 of anchor X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929 (C06)
## X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929
absent input: spread / depth · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const bidAskSpreadPct = enrich?.bidAskSpreadPct ?? -1;`
  - server/asset_classes/xstock_spot/scanner.ts:697 `await db.execute<{ symbol: string; ask_depth_usd: string | null; bid_depth_usd: string | null }>(sql` SELECT s` → try server/asset_classes/xstock_spot/scanner.ts:696, catch server/asset_classes/xstock_spot/scanner.ts:716 · LANDS: ___ · SINK: ___ · R6: ___

### D06 · R1 item 14 of anchor C8.5#3 server/services/active-execution-engine.ts:8833 (C05)
## C8.5#3 server/services/active-execution-engine.ts:8833
absent input: signalType / patternType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:8487 `await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carriedTarge` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### D07 · R1 item 1 of anchor C2.1#1 server/services/signal-orchestrator.ts:2335 (C01)
## C2.1#1 server/services/signal-orchestrator.ts:2335
absent input: VN veto threshold · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const vnMaxVeto = parseFloat(activeQuantFilters?.vnMax ?? '0.93');`
  - server/services/signal-orchestrator.ts:2313 `await storage.getSystemContext(this.mode)` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___

### D08 · R1 item 12 of anchor C8.6#2 server/services/active-execution-engine.ts:8847 (C05)
## C8.6#2 server/services/active-execution-engine.ts:8847
absent input: sourcePool · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:8447 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/active-execution-engine.ts:8446, catch server/services/active-execution-engine.ts:8454 · LANDS: ___ · SINK: ___ · R6: ___

### D09 · R1 item 3 of anchor N16#1 server/services/active-execution-engine.ts:8254 (C09)
## N16#1 server/services/active-execution-engine.ts:8254
absent input: fill economics settings · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_ECONOMICS', why);`
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### D10 · R1 item 6 of anchor X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929 (C06)
## X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929
absent input: spread / depth · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const bidAskSpreadPct = enrich?.bidAskSpreadPct ?? -1;`
  - server/asset_classes/xstock_spot/scanner.ts:771 `await getConstant<number>('xstock_spot', 'min_ohlc_history_bars', { exchange: '*', assetClass: 'xstock_spot', ` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___

### D11 · R2 item 3 of anchor C3.15#1 server/services/signal-orchestrator.ts:1641 (C03)
## C3.15#1 server/services/signal-orchestrator.ts:1641
absent input: ATR · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const _b2Atr = marketContext?.atr ?? sizingContext.atr;`
  - server/services/signal-orchestrator.ts:2060 `await ohlcCache.getOHLCData( rawSignal.symbol, multiTfConfig.higherTfIntervalMinutes, )` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: ___ · SINK: ___ · R6: ___

### D12 · R2 item 8 of anchor C1.1#1 server/services/fx5-scanner.ts:658 (C01)
## C1.1#1 server/services/fx5-scanner.ts:658
absent input: active_quant filter row · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const filters = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'active_quant'`
  - server/services/fx5-scanner.ts:860 `await Promise.race([activeTradesPromise, activeTradesTimeout]).catch(err => { console.error(`[FX5Scanner][R9.3` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___

### D13 · R2 item 19 of anchor X4.3#1 server/services/active-execution-engine.ts:3551 (C08)
## X4.3#1 server/services/active-execution-engine.ts:3551
absent input: sigma · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `const _ceiling = computeStalenessCeiling( { currentPrice: _eqTick.price, stopPrice: position.stopLoss ? parseF`
  - server/services/active-execution-engine.ts:4583 `await this.closePosition(position.id, _exitRestLimit, { type: 'target_hit', price: _exitRestLimit, reason: `Re` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___

### D14 · R2 item 1 of anchor C1.1#1 server/services/fx5-scanner.ts:658 (C01)
## C1.1#1 server/services/fx5-scanner.ts:658
absent input: active_quant filter row · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const filters = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'active_quant'`
  - server/services/fx5-scanner.ts:692 `await Promise.race([earlyContextPromise, earlyContextTimeout])` → try server/services/fx5-scanner.ts:691, catch server/services/fx5-scanner.ts:693 · LANDS: ___ · SINK: ___ · R6: ___

### D15 · R2 item 28 of anchor C6.7#1 server/services/active-execution-engine.ts:7647 (C04)
## C6.7#1 server/services/active-execution-engine.ts:7647
absent input: quantity / notional · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `aj19Diagnostic.logSignalGenerated({ symbol: signal.symbol, strategy: signal.strategy, entryPrice: signal.entry`
  - server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` → try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: ___ · SINK: ___ · R6: ___

### D16 · R2 item 4 of anchor C2.10#1 server/services/signal-orchestrator.ts:2391 (C01)
## C2.10#1 server/services/signal-orchestrator.ts:2391
absent input: SMA length · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const settings = { smaLength: 20, riskPerTradePercent: 2.0, dailyLossLimitPercent: 10.0, whitelistedSymbols: [`
  - server/services/signal-orchestrator.ts:2445 `await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamilies, STRATEGY_FA` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___

### D17 · R2 item 1 of anchor C7.6#1 server/services/active-execution-engine.ts:9377 (C04)
## C7.6#1 server/services/active-execution-engine.ts:9377
absent input: open-position count · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function processSignal @ server/services/active-execution-engine.ts:9232
site: `let _sameClassCount: number | undefined;`
  - server/services/active-execution-engine.ts:9379 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:9378, catch server/services/active-execution-engine.ts:9381 · LANDS: ___ · SINK: ___ · R6: ___

### D18 · R2 item 10 of anchor N15#1 server/core/rtb/ready_to_buy_service.ts:2800 (C09)
## N15#1 server/core/rtb/ready_to_buy_service.ts:2800
absent input: existing active position for pair · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function queueSQESignal @ server/core/rtb/ready_to_buy_service.ts:2738
site: `const hasActivePosition = await storage.hasActivePair(normalizedSymbol, resolvedAssetClass, input.mode);`
  - server/core/rtb/ready_to_buy_service.ts:3082 `await import('../../exchanges/kraken/kraken-websocket-adapter.js')` → try server/core/rtb/ready_to_buy_service.ts:3081, catch server/core/rtb/ready_to_buy_service.ts:3088 · LANDS: ___ · SINK: ___ · R6: ___

### D19 · R2 item 5 of anchor N9#2 server/services/signal-orchestrator.ts:2327 (C08)
## N9#2 server/services/signal-orchestrator.ts:2327
absent input: system context / filters / engine owner · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `scanOutcome = 'no_filters';`
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___

### D20 · R2 item 14 of anchor C8.5#1 server/services/active-execution-engine.ts:8586 (C05)
## C8.5#1 server/services/active-execution-engine.ts:8586
absent input: signalType / patternType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const signalType = sigMeta.signalType || 'QUANT';`
  - server/services/active-execution-engine.ts:9136 `throw e;` → try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: ___ · SINK: ___ · R6: ___

### D21 · R3 item 4 of anchor C5.6#2 server/core/rtb/ready_to_buy_service.ts:2488 (C03)
## C5.6#2 server/core/rtb/ready_to_buy_service.ts:2488
absent input: entry / stop · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getRankedSignals @ server/core/rtb/ready_to_buy_service.ts:2430
site: `const _geoDropped: string[] = [];`
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:701 await [test] · none to function boundary · LANDS: ___

### D22 · R3 item 9 of anchor C10.3#4 server/services/execution/order-placer.ts:136 (C06)
## C10.3#4 server/services/execution/order-placer.ts:136
absent input: bids, flatten or outage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function closeOrder @ server/services/execution/order-placer.ts:112
site: `if (bids && bids.length > 0) { const walked = closeFillFull(req.quantity, bids, penaltyBps); fillPrice = walke`
  - server/tests/unit/b-close-writer-costs-stop-cleanup.test.ts:130 await [test] · none to function boundary · LANDS: ___

### D23 · R3 item 17 of anchor C3.17#1 server/core/cache/cost-cache.ts:175 (C03)
## C3.17#1 server/core/cache/cost-cache.ts:175
absent input: crypto spread / slippage / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function setCostMetrics @ server/core/cache/cost-cache.ts:148
site: `const clamped: CostMetrics = { // The clamp bounds MEASURED quantities only (a bad tick can blow out a // spre`
  - server/services/market-scanner.ts:8 reference, not a call (passed or stored) · top level · LANDS: ___

### D24 · R3 item 11 of anchor X3.5#1 server/asset_classes/xstock_spot/active-dispatch.ts:238 (C07)
## X3.5#1 server/asset_classes/xstock_spot/active-dispatch.ts:238
absent input: strategy · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `if (!(input.strategyKey in STRATEGY_DISPLAY_NAMES)) { throw new Error(`unknown strategy '${input.strategyKey}'`
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:106 await [test] · none to function boundary · LANDS: ___

### D25 · R3 item 20 of anchor X3.1#3 server/asset_classes/xstock_spot/active-dispatch.ts:190 (C07)
## X3.1#3 server/asset_classes/xstock_spot/active-dispatch.ts:190
absent input: engine / class gate / orchestrator · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `_noOrchSkips++;`
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:143 await [test] · none to function boundary · LANDS: ___

### D26 · R3 item 1 of anchor X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438 (C07)
## X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438
absent input: DI · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `laneRealDi = imfResult.metrics.DI ?? undefined;`
  - server/asset_classes/xstock_spot/scanner.ts:753 reference, not a call (passed or stored) · try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___

### D27 · R3 item 49 of anchor C3.17#2 server/core/math/cost-model.ts:81 (C03)
## C3.17#2 server/core/math/cost-model.ts:81
absent input: crypto spread / slippage / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getFrictionForAssetClass @ server/core/math/cost-model.ts:72
site: `return { ...CRYPTO_SPOT_FRICTION, ...resolveFeeRates(assetClass) };`
  - server/tests/unit/b45-fee-model.test.ts:25 reference, not a call (passed or stored) [test] · top level · LANDS: ___

### D28 · R3 item 7 of anchor N12#2 server/services/signal-orchestrator.ts:1548 (C09)
## N12#2 server/services/signal-orchestrator.ts:1548
absent input: per-underlying position cap read · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, `position_cap_${why}`);`
  - server/services/signal-orchestrator.ts:3205 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___

### D29 · R3 item 10 of anchor C3.10#2 server/services/signal-orchestrator.ts:1155 (C02)
## C3.10#2 server/services/signal-orchestrator.ts:1155
absent input: FX5 DI / DBS / volume · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const fx5Data = activeFilterPool.getFX5DataForSymbol(_stampedAssetClass, rawSignal.symbol, sizingContext.mode)`
  - server/services/signal-orchestrator.ts:3271 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___

### D30 · R3 item 58 of anchor C9.4#3 server/services/tec-evaluator.ts:285 (C05)
## C9.4#3 server/services/tec-evaluator.ts:285
absent input: current price · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTECExit @ server/services/tec-evaluator.ts:278
site: `if (input.currentPrice === null || !Number.isFinite(input.currentPrice) || input.currentPrice <= 0) { if (inpu`
  - server/tests/unit/b65-tec-parity.test.ts:773 await [test] · none to function boundary · LANDS: ___

### D31 · R4a item 11 of anchor C9.4#1 server/services/active-execution-engine.ts:5173 (C05)
## C9.4#1 server/services/active-execution-engine.ts:5173
absent input: current price · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `const decision = await evaluateTECExit({ // B80 (2026-05-13): per-trade keying. paper/live positions key by //`
  - server/services/active-execution-engine.ts:5340 `if (decision.newStopPrice !== undefined && stopLoss !== null && avgPrice > 0) { const epsilon = Math.max(0.000` · ARM: ___ · SINK: ___ · R6: ___

### D32 · R4a item 22 of anchor C5.8#1 server/core/rtb/ready_to_buy_service.ts:2397 (C04)
## C5.8#1 server/core/rtb/ready_to_buy_service.ts:2397
absent input: entry / stop / target / class · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function rMultipleCore @ server/core/rtb/ready_to_buy_service.ts:2382
site: `if (!Number.isFinite(p.entry) || !Number.isFinite(p.stop)) return { r: -Infinity, pwinFloored: false };`
  - server/core/rtb/ready_to_buy_service.ts:2416 `const distStop = Math.abs(p.entry - p.stop);` · ARM: ___ · SINK: ___ · R6: ___

### D33 · R4a item 4 of anchor C6.2#1 server/services/active-execution-engine.ts:7270 (C04)
## C6.2#1 server/services/active-execution-engine.ts:7270
absent input: AMR gate error · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkRtbPromotion @ server/services/active-execution-engine.ts:7053
site: `console.warn(`[B-5][RTB] AMR gate error (promotion continues): ${gateErr instanceof Error ? gateErr.message : `
  - server/services/active-execution-engine.ts:7365 `console.log(`[B-RTB-PROMOTION-RETRY-STORM][BUDGET_EXHAUSTED:${this.mode}] ${signal.symbol}: $${_notional.toFix` · ARM: ___ · SINK: ___ · R6: ___

### D34 · R4a item 1 of anchor X4.11#2 server/services/active-execution-engine.ts:6006 (C08)
## X4.11#2 server/services/active-execution-engine.ts:6006
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `if (!policy || !guardedClose || _isFlatten) return;`
  - server/services/active-execution-engine.ts:6009 `const grade = gradePaperXstockExitQuote( options.paperXstockExitQuote, position, policy.maxAgeMs, nowMonoMs, i` · ARM: ___ · SINK: ___ · R6: ___

### D35 · R4a item 1 of anchor N18#1 server/services/active-execution-engine.ts:5984 (C09)
## N18#1 server/services/active-execution-engine.ts:5984
absent input: maker fee at close · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `let _mRate: number;`
  - server/services/active-execution-engine.ts:5986 `_mRate = getFrictionForAssetClass(_closeClass).feeRateMaker;` · ARM: ___ · SINK: ___ · R6: ___

### D36 · R4a item 12 of anchor C2.15#3 server/services/signal-orchestrator.ts:3123 (C02)
## C2.15#3 server/services/signal-orchestrator.ts:3123
absent input: ATR · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `sizingContext.atr = mceContext.indicators.atr;`
  - server/services/signal-orchestrator.ts:3222 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'mean_reversion', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___

### D37 · R4a item 5 of anchor C6.5#2 server/services/active-execution-engine.ts:7402 (C04)
## C6.5#2 server/services/active-execution-engine.ts:7402
absent input: plan-age and price-age settings · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkRtbPromotion @ server/services/active-execution-engine.ts:7053
site: `console.warn(`[B-RTB-REFRESH-LIVE-PRICE][CLAIM_REFUSED] ${signal.symbol}/${signal.strategy} id=${signal.id} ou`
  - server/services/active-execution-engine.ts:7456 `console.log(`[RTB-Promotion:${this.mode}] ✅ Successfully promoted ${signal.symbol}/${signal.strategy} -> Trade` · ARM: ___ · SINK: ___ · R6: ___

### D38 · R4a item 38 of anchor C9.3#3 server/services/tec-evaluator.ts:339 (C05)
## C9.3#3 server/services/tec-evaluator.ts:339
absent input: bid · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTECExit @ server/services/tec-evaluator.ts:278
site: `if (input.triggerPrice === null || !Number.isFinite(input.triggerPrice) || input.triggerPrice <= 0) { return {`
  - server/services/tec-evaluator.ts:442 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___

### D39 · R4a item 2 of anchor C2.16#2 server/services/signal-orchestrator.ts:3129 (C02)
## C2.16#2 server/services/signal-orchestrator.ts:3129
absent input: pair DBS / regime · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `sizingContext.pairDbsCategory = orchestratorDbs?.category ?? undefined;`
  - server/services/signal-orchestrator.ts:3144 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'vwap_pullback', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___

### D40 · R4a item 50 of anchor C8.6#1 server/services/active-execution-engine.ts:8739 (C05)
## C8.6#1 server/services/active-execution-engine.ts:8739
absent input: sourcePool · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L`
  - server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARM: ___ · SINK: ___ · R6: ___

### D41 · R4b item 7 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
## C9.3#2 server/services/active-execution-engine.ts:5367
absent input: bid · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `if (decision.noDecisionReason === 'no_transactable_side') { this._noTriggerRefusals++; this._exitEvalByClass[_`
  - _noTriggerRefusals binding write server/services/active-execution-engine.ts:4814 `private _noTriggerRefusals = 0;` · ARM: ___ · SINK: ___ · R6: ___

### D42 · R4b item 40 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
## C9.8#1 server/services/active-execution-engine.ts:4722
absent input: per-class row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `try { // B-DB-UNREACHABLE-POSTURE PL-2: a position with a held outage hit is decided; it is booked on recovery`
  - priceTickLogs read server/services/active-execution-engine.ts:9540 `if (this.priceTickLogs.length === 0) { return { logCount: 0, avgIntervalMs: 0, minIntervalMs: 0, maxIntervalMs` · ARM: ___ · SINK: ___ · R6: ___

### D43 · R4b item 30 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
## C9.8#1 server/services/active-execution-engine.ts:4722
absent input: per-class row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `try { // B-DB-UNREACHABLE-POSTURE PL-2: a position with a held outage hit is decided; it is booked on recovery`
  - _priceSkipEscalated mutated (.delete()) server/services/active-execution-engine.ts:1658 `this._priceSkipEscalated.delete(id);` · ARM: ___ · SINK: ___ · R6: ___

### D44 · R4b item 7 of anchor C9.4#2 server/services/active-execution-engine.ts:5455 (C05)
## C9.4#2 server/services/active-execution-engine.ts:5455
absent input: current price · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.`
  - _exitEvalNoMark read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___

### D45 · R4b item 3 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
## C9.8#1 server/services/active-execution-engine.ts:4722
absent input: per-class row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `try { // B-DB-UNREACHABLE-POSTURE PL-2: a position with a held outage hit is decided; it is booked on recovery`
  - _coldMarkPending mutated (.delete()) server/services/active-execution-engine.ts:6721 `this._coldMarkPending.delete(position.id);` · ARM: ___ · SINK: ___ · R6: ___

### D46 · R4b item 10 of anchor C1.1#2 server/services/fx5-scanner.ts:1806 (C01)
## C1.1#2 server/services/fx5-scanner.ts:1806
absent input: active_quant filter row · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `try { // Batch 19G: Load quant filters (primary) — backward compatible default path // B79.0n.STORAGE (2026-05`
  - liveCycleCount read server/services/fx5-scanner.ts:1827 `return { isRunning: this.isRunning, isScanning: this.isScanning, paperCycles: this.paperCycleCount, liveCycles` · ARM: ___ · SINK: ___ · R6: ___

### D47 · R4b item 13 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
## C9.3#2 server/services/active-execution-engine.ts:5367
absent input: bid · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `if (decision.noDecisionReason === 'no_transactable_side') { this._noTriggerRefusals++; this._exitEvalByClass[_`
  - _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___

### D48 · R4b item 1 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
## C9.3#2 server/services/active-execution-engine.ts:5367
absent input: bid · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `if (decision.noDecisionReason === 'no_transactable_side') { this._noTriggerRefusals++; this._exitEvalByClass[_`
  - _noTriggerRefusals read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___

### D49 · R4b item 12 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
## C9.3#2 server/services/active-execution-engine.ts:5367
absent input: bid · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `if (decision.noDecisionReason === 'no_transactable_side') { this._noTriggerRefusals++; this._exitEvalByClass[_`
  - _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___

### D50 · R4b item 2 of anchor C4.8#1 server/core/rtb/ready_to_buy_service.ts:588 (C03)
## C4.8#1 server/core/rtb/ready_to_buy_service.ts:588
absent input: any throw above · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function recordQueueFailure @ server/core/rtb/ready_to_buy_service.ts:588
site: `recordQueueFailure(symbol: string, strategy: string, error: unknown): void { this.queueFailureCount++; this.la`
  - queueFailureCount read server/core/rtb/ready_to_buy_service.ts:604 `return { count: this.queueFailureCount, last: this.lastQueueFailure };` · ARM: ___ · SINK: ___ · R6: ___

### D51 · R5 item 4 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
## C9.3#2 server/services/active-execution-engine.ts:5367
absent input: bid · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `if (decision.noDecisionReason === 'no_transactable_side') { this._noTriggerRefusals++; this._exitEvalByClass[_`
  - server/services/active-execution-engine.ts:5509 return `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · ARM: ___ · R6: ___

### D52 · R5 item 3 of anchor C1.5#2 server/services/fx5-scanner.ts:1326 (C01)
## C1.5#2 server/services/fx5-scanner.ts:1326
absent input: survivor DBS / ATR · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const pairDbs = (s as any).dbsScore ?? 0;`
  - server/services/fx5-scanner.ts:1342 continue `continue;` · ARM: ___ · R6: ___

### D53 · R5 item 3 of anchor X4.11#2 server/services/active-execution-engine.ts:6006 (C08)
## X4.11#2 server/services/active-execution-engine.ts:6006
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `if (!policy || !guardedClose || _isFlatten) return;`
  - server/services/active-execution-engine.ts:6051 return `return;` · ARM: ___ · R6: ___

### D54 · R5 item 9 of anchor N9#3 server/services/signal-orchestrator.ts:2385 (C08)
## N9#3 server/services/signal-orchestrator.ts:2385
absent input: system context / filters / engine owner · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `scanOutcome = 'no_engine_owner';`
  - server/services/signal-orchestrator.ts:2626 continue `continue;` · ARM: ___ · R6: ___

### D55 · R5 item 2 of anchor C3.17#2 server/core/math/cost-model.ts:81 (C03)
## C3.17#2 server/core/math/cost-model.ts:81
absent input: crypto spread / slippage / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getFrictionForAssetClass @ server/core/math/cost-model.ts:72
site: `return { ...CRYPTO_SPOT_FRICTION, ...resolveFeeRates(assetClass) };`
  - server/core/math/cost-model.ts:83 return `return { ...XSTOCK_SPOT_FRICTION, ...resolveFeeRates(assetClass) };` · ARM: ___ · R6: ___

### D56 · R5 item 2 of anchor C10.13#1 server/services/daily-loss-budget.ts:169 (C06)
## C10.13#1 server/services/daily-loss-budget.ts:169
absent input: guardrails row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeDailyLossVerdict @ server/services/daily-loss-budget.ts:167
site: `if (!guardrails) return null;`
  - server/services/daily-loss-budget.ts:179 return `return { tier, lossPercent: snap.lossPercent, killThreshold, warn1Loss, warn2Loss, portfolioValue: snap.portfo` · ARM: ___ · R6: ___

### D57 · R5 item 2 of anchor X4.3#2 server/services/rtb-retirement-ask.ts:66 (C08)
## X4.3#2 server/services/rtb-retirement-ask.ts:66
absent input: sigma · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function readRetirementAsk @ server/services/rtb-retirement-ask.ts:39
site: `const sigma = getCachedSigma(signal.symbol, readXstockSigmaCacheConfig());`
  - server/services/rtb-retirement-ask.ts:80 return `return { ok: false, reason: `xstock_yardstick_${yardstick.basis}` };` · ARM: ___ · R6: ___

### D58 · R5 item 5 of anchor X4.8#1 server/services/active-execution-engine.ts:3635 (C08)
## X4.8#1 server/services/active-execution-engine.ts:3635
absent input: hollow book / book-state inputs · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `withoutPrice++;`
  - server/services/active-execution-engine.ts:4120 continue `continue;` · ARM: ___ · R6: ___

### D59 · R5 item 11 of anchor X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777 (C07)
## X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777
absent input: ATR · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `const _b3x = normalizeAndGateTarget({ entryPrice, stopPrice: stopLoss, targetPrice: takeProfit, minRR: _b3xGat`
  - server/asset_classes/xstock_spot/eval-cycle.ts:1168 continue `continue;` · ARM: ___ · R6: ___

### D60 · R5 item 4 of anchor X4.11#2 server/services/active-execution-engine.ts:6006 (C08)
## X4.11#2 server/services/active-execution-engine.ts:6006
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `if (!policy || !guardedClose || _isFlatten) return;`
  - server/services/active-execution-engine.ts:6075 throw `throw feeErr;` · ARM: ___ · R6: ___
