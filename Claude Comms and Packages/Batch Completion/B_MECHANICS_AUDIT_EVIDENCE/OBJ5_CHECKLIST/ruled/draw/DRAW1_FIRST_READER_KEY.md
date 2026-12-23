# OBJ-5 second-reader draw · seed 20261224 · 10 per class · population R1 723 · R2 1579 · R3 1547 · R4a 2137 · R4b 93 · R5 1660

### D01 · R1 item 4 of anchor C2.16#1 server/services/signal-orchestrator.ts:2707 (C02)
  - server/services/signal-orchestrator.ts:2352 `await import('../config/canonical-regime-strategy-map.js')` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: R: the throw ends the whole scan; scanOutcome='error' and console.error (signal-orchestrator.ts:2777-2779) · SINK: endEntryGateScan records scan_end with that outcome (signal-orchestrator.ts:2781) durable, only inside an observation window; otherwise contained (terminates at signal-orchestrator.ts:2779: dropped) · R6: log (signal-orchestrator.ts:2779) + row (entry-gate evidence record (core/observability/entry-gate-evidence.ts:237-240), only when an observation window is open)

### D02 · R1 item 2 of anchor C9.4#2 server/services/active-execution-engine.ts:5455 (C05)
  - server/services/active-execution-engine.ts:5153 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: R: leaves checkExitConditions, caught by the per-position catch (server/services/active-execution-engine.ts:4722) · SINK: contained (terminates at server/services/active-execution-engine.ts:4723: logged, dropped) · R6: log server/services/active-execution-engine.ts:4723

### D03 · R1 item 10 of anchor C10.10#2 server/services/active-execution-engine.ts:6628 (C06)
  - server/services/active-execution-engine.ts:6101 `await this._countCloseRefusal(position, _closeContract, _closeFill.status === 'rejected' ? (_closeFill.code ??` → none to function boundary · LANDS: T: no local catch; rejects out of _closePositionBody (withPositionClose releases latches and rethrows, position-close-latch.ts:158-170) → R3 · SINK: per caller: exit loop contained (terminates at active-execution-engine.ts:4723: dropped); flatten path: forceClosePosition returns failure/committed, stop flow orphan cleanup active-engine-service.ts:1298 durable; outage path: hit kept held, written at active-execution-engine.ts:5760 durable · R6: log (active-execution-engine.ts:4723, :2443, :5757)

### D04 · R1 item 2 of anchor X3.7#3 server/services/signal-orchestrator.ts:1775 (C07)
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: P: _birthPriced self-catches and returns ok:false with reason (server/services/signal-orchestrator.ts:402-403), so no throw reaches this line · SINK: decision: server/services/signal-orchestrator.ts:1388 (SQE evaluate, priced field) · R6: nothing at the catch

### D05 · R1 item 4 of anchor X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929 (C06)
  - server/asset_classes/xstock_spot/scanner.ts:697 `await db.execute<{ symbol: string; ask_depth_usd: string | null; bid_depth_usd: string | null }>(sql` SELECT s` → try server/asset_classes/xstock_spot/scanner.ts:696, catch server/asset_classes/xstock_spot/scanner.ts:716 · LANDS: S: caught at :716, depth map stays empty so the pair reads sentinel -1 · SINK: scanner.ts:952 evaluate call → global-filter.ts:139 depth gate skipped; decision · R6: log (scanner.ts:720)

### D06 · R1 item 14 of anchor C8.5#3 server/services/active-execution-engine.ts:8833 (C05)
  - server/services/active-execution-engine.ts:8487 `await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carriedTarge` → none to function boundary · LANDS: -> R3: a throw would leave the function to the processSignal catch (server/services/active-execution-engine.ts:9509), R: refused as OTHER; the callee catches its own archive error (server/services/active-execution-engine.ts:2983) and its counter call is in-memory · SINK: server/services/active-execution-engine.ts:7422 decision (classifyOpenOutcome verdict, drives finalizePromotion at server/services/active-execution-engine.ts:7428) · R6: log (server/services/active-execution-engine.ts:9510) + counter (server/services/active-execution-engine.ts:9514) + row (server/services/active-execution-engine.ts:585, written from the outcome at server/services/active-execution-engine.ts:7437)

### D07 · R1 item 1 of anchor C2.1#1 server/services/signal-orchestrator.ts:2335 (C01)
  - server/services/signal-orchestrator.ts:2313 `await storage.getSystemContext(this.mode)` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: R: catch sets scanOutcome=error, logs "Market evaluation error" and the function resolves; rest of the tick skipped (server/services/signal-orchestrator.ts:2779) · SINK: server/core/observability/entry-gate-evidence.ts:244 durable (scan_end evidence, only while an entry-gate window is open; otherwise contained at server/services/signal-orchestrator.ts:2781: out of scope) · R6: log (server/services/signal-orchestrator.ts:2779)

### D08 · R1 item 12 of anchor C8.6#2 server/services/active-execution-engine.ts:8847 (C05)
  - server/services/active-execution-engine.ts:8447 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/active-execution-engine.ts:8446, catch server/services/active-execution-engine.ts:8454 · LANDS: R: catch at server/services/active-execution-engine.ts:8454 logs ARCHIVE_FAILED; the already-counted ENTRY_GEOMETRY refusal still returns (server/services/active-execution-engine.ts:8458), only the refusal archive row is lost · SINK: contained (terminates at server/services/active-execution-engine.ts:8456: dropped) · R6: log (server/services/active-execution-engine.ts:8456)

### D09 · R1 item 3 of anchor N16#1 server/services/active-execution-engine.ts:8254 (C09)
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: none to function boundary → R3 (T to the catch at server/services/active-execution-engine.ts:9509; R there: opened:false, stage OTHER) · SINK: durable server/services/active-execution-engine.ts:7437 (promotion attempt row) · R6: row (server/services/active-execution-engine.ts:7437) + counter (server/services/active-execution-engine.ts:9509 catch) + log (server/services/active-execution-engine.ts:9510)

### D10 · R1 item 6 of anchor X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929 (C06)
  - server/asset_classes/xstock_spot/scanner.ts:771 `await getConstant<number>('xstock_spot', 'min_ohlc_history_bars', { exchange: '*', assetClass: 'xstock_spot', ` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: S: caught at :776, warns, keeps fallback min bars 24 · SINK: scanner.ts:849 bar-count comparison; decision · R6: log (scanner.ts:777)

### D11 · R2 item 3 of anchor C3.15#1 server/services/signal-orchestrator.ts:1641 (C03)
  - server/services/signal-orchestrator.ts:2060 `await ohlcCache.getOHLCData( rawSignal.symbol, multiTfConfig.higherTfIntervalMinutes, )` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: S: caught at server/services/signal-orchestrator.ts:2088; logs, the multi-TF factor is not applied to chain confidence (server/services/signal-orchestrator.ts:2088-2092) · SINK: server/services/signal-orchestrator.ts:2161 emitAblationRecord, durable · R6: log (server/services/signal-orchestrator.ts:2089)

### D12 · R2 item 8 of anchor C1.1#1 server/services/fx5-scanner.ts:658 (C01)
  - server/services/fx5-scanner.ts:860 `await Promise.race([activeTradesPromise, activeTradesTimeout]).catch(err => { console.error(`[FX5Scanner][R9.3` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: S: inline .catch substitutes [] for active trades; does not reach the outer catch (server/services/fx5-scanner.ts:861) · SINK: contained (terminates at server/services/fx5-scanner.ts:591: dropped, only fills scanResult.activePoolCount, which the caller discards) · R6: log (server/services/fx5-scanner.ts:861)

### D13 · R2 item 19 of anchor X4.3#1 server/services/active-execution-engine.ts:3551 (C08)
  - server/services/active-execution-engine.ts:4583 `await this.closePosition(position.id, _exitRestLimit, { type: 'target_hit', price: _exitRestLimit, reason: `Re` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: R: per-position catch :4722 logs 'Error checking position' and moves to the next position (active-execution-engine.ts:4723) · SINK: contained (terminates at :4723: dropped) · R6: log

### D14 · R2 item 1 of anchor C1.1#1 server/services/fx5-scanner.ts:658 (C01)
  - server/services/fx5-scanner.ts:692 `await Promise.race([earlyContextPromise, earlyContextTimeout])` → try server/services/fx5-scanner.ts:691, catch server/services/fx5-scanner.ts:693 · LANDS: S: catch sets contextFailed=true and leaves earlyContext null, giving passive=false and isEngineActive=false (server/services/fx5-scanner.ts:695) · SINK: server/services/fx5-scanner.ts:823 decision (passiveLearning=false and active_* rows reach the global filter; later server/services/fx5-scanner.ts:1164 clears the active pool) · R6: log (server/services/fx5-scanner.ts:694)

### D15 · R2 item 28 of anchor C6.7#1 server/services/active-execution-engine.ts:7647 (C04)
  - server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` → try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: R: catch server/services/active-execution-engine.ts:9161 with _openedTradeId still unset (set at server/services/active-execution-engine.ts:9092): logs, counts TRADE_INSERT_ERROR and returns at server/services/active-execution-engine.ts:9173; the trade and position records already written are not removed in the catch · SINK: server/services/active-execution-engine.ts:7422 decision, then audit row server/services/active-execution-engine.ts:586 · R6: log (server/services/active-execution-engine.ts:9168) + counter (server/services/active-execution-engine.ts:9172, server/services/rtb-metrics-service.ts:245) + row (server/services/active-execution-engine.ts:586, written from server/services/active-execution-engine.ts:7437 on the promotion path)

### D16 · R2 item 4 of anchor C2.10#1 server/services/signal-orchestrator.ts:2391 (C01)
  - server/services/signal-orchestrator.ts:2445 `await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamilies, STRATEGY_FA` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: R: per-symbol catch logs and skips the symbol; reached only if evaluateSymbol's own catch throws (server/services/signal-orchestrator.ts:2526) · SINK: contained (terminates at server/services/signal-orchestrator.ts:2526: dropped) · R6: log (server/services/signal-orchestrator.ts:2526)

### D17 · R2 item 1 of anchor C7.6#1 server/services/active-execution-engine.ts:9377 (C04)
  - server/services/active-execution-engine.ts:9379 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:9378, catch server/services/active-execution-engine.ts:9381 · LANDS: P: catch server/services/active-execution-engine.ts:9381 warns; _sameClassCount stays undefined and is passed on to the gate · SINK: server/services/active-execution-engine.ts:9391 decision (the gate skips its slot-cap check, server/core/governance/amr-gates.ts:167) · R6: log (server/services/active-execution-engine.ts:9382)

### D18 · R2 item 10 of anchor N15#1 server/core/rtb/ready_to_buy_service.ts:2800 (C09)
  - server/core/rtb/ready_to_buy_service.ts:3082 `await import('../../exchanges/kraken/kraken-websocket-adapter.js')` → try server/core/rtb/ready_to_buy_service.ts:3081, catch server/core/rtb/ready_to_buy_service.ts:3088 · LANDS: R: catch server/core/rtb/ready_to_buy_service.ts:3088 warns; the book warm-up is skipped and the function continues · SINK: contained (terminates at server/core/rtb/ready_to_buy_service.ts:3088: dropped) · R6: log (server/core/rtb/ready_to_buy_service.ts:3088)

### D19 · R2 item 5 of anchor N9#2 server/services/signal-orchestrator.ts:2327 (C08)
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: R: catch :2777 sets scanOutcome 'error' and logs; the rest of this scan is skipped (signal-orchestrator.ts:2778-:2779) · SINK: signal-orchestrator.ts:2781 durable (scan_end evidence, only inside a measurement window) · R6: log

### D20 · R2 item 14 of anchor C8.5#1 server/services/active-execution-engine.ts:8586 (C05)
  - server/services/active-execution-engine.ts:9136 `throw e;` → try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: S: outer catch at server/services/active-execution-engine.ts:9161 with _openedTradeId set logs POST_OPEN_THROW and returns opened:true with postOpenError (server/services/active-execution-engine.ts:9165) · SINK: server/services/active-execution-engine.ts:7422 decision (classifyOpenOutcome verdict, drives finalizePromotion at server/services/active-execution-engine.ts:7428) · R6: log (server/services/active-execution-engine.ts:9164) + row (server/services/active-execution-engine.ts:585, written from the outcome at server/services/active-execution-engine.ts:7437)

### D21 · R3 item 4 of anchor C5.6#2 server/core/rtb/ready_to_buy_service.ts:2488 (C03)
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:701 await [test] · none to function boundary · LANDS: test caller

### D22 · R3 item 9 of anchor C10.3#4 server/services/execution/order-placer.ts:136 (C06)
  - server/tests/unit/b-close-writer-costs-stop-cleanup.test.ts:130 await [test] · none to function boundary · LANDS: test caller

### D23 · R3 item 17 of anchor C3.17#1 server/core/cache/cost-cache.ts:175 (C03)
  - server/services/market-scanner.ts:8 reference, not a call (passed or stored) · top level · LANDS: none: import statement only, no call

### D24 · R3 item 11 of anchor X3.5#1 server/asset_classes/xstock_spot/active-dispatch.ts:238 (C07)
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:106 await [test] · none to function boundary · LANDS: test caller

### D25 · R3 item 20 of anchor X3.1#3 server/asset_classes/xstock_spot/active-dispatch.ts:190 (C07)
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:143 await [test] · none to function boundary · LANDS: test caller

### D26 · R3 item 1 of anchor X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438 (C07)
  - server/asset_classes/xstock_spot/scanner.ts:753 reference, not a call (passed or stored) · try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: P: line 753 is the import binding; the call is server/asset_classes/xstock_spot/scanner.ts:947. The function self-catches at server/asset_classes/xstock_spot/eval-cycle.ts:1496, so only a throw ahead of the try at server/asset_classes/xstock_spot/eval-cycle.ts:365 would reach scanner.ts:1156 (diag.lastError/errorCount + console.error)

### D27 · R3 item 49 of anchor C3.17#2 server/core/math/cost-model.ts:81 (C03)
  - server/tests/unit/b45-fee-model.test.ts:25 reference, not a call (passed or stored) [test] · top level · LANDS: test caller

### D28 · R3 item 7 of anchor N12#2 server/services/signal-orchestrator.ts:1548 (C09)
  - server/services/signal-orchestrator.ts:3205 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: as server/services/signal-orchestrator.ts:3147

### D29 · R3 item 10 of anchor C3.10#2 server/services/signal-orchestrator.ts:1155 (C02)
  - server/services/signal-orchestrator.ts:3271 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: as signal-orchestrator.ts:3147

### D30 · R3 item 58 of anchor C9.4#3 server/services/tec-evaluator.ts:285 (C05)
  - server/tests/unit/b65-tec-parity.test.ts:773 await [test] · none to function boundary · LANDS: test caller

### D31 · R4a item 11 of anchor C9.4#1 server/services/active-execution-engine.ts:5173 (C05)
  - server/services/active-execution-engine.ts:5340 `if (decision.newStopPrice !== undefined && stopLoss !== null && avgPrice > 0) { const epsilon = Math.max(0.000` · ARM: none: newStopPrice undefined, stop write and invariant check skipped · SINK: contained (not reached) · R6: nothing

### D32 · R4a item 22 of anchor C5.8#1 server/core/rtb/ready_to_buy_service.ts:2397 (C04)
  - server/core/rtb/ready_to_buy_service.ts:2416 `const distStop = Math.abs(p.entry - p.stop);` · ARM: none: reached only with entry, stop, target and class present; absent ones return at server/core/rtb/ready_to_buy_service.ts:2397 (entry/stop), server/core/rtb/ready_to_buy_service.ts:2400 (target), server/core/rtb/ready_to_buy_service.ts:2403 (class) · SINK: contained (terminates at server/core/rtb/ready_to_buy_service.ts:2403: out of scope, line not run when an input is absent) · R6: nothing

### D33 · R4a item 4 of anchor C6.2#1 server/services/active-execution-engine.ts:7270 (C04)
  - server/services/active-execution-engine.ts:7365 `console.log(`[B-RTB-PROMOTION-RETRY-STORM][BUDGET_EXHAUSTED:${this.mode}] ${signal.symbol}: $${_notional.toFix` · ARM: none: only formats a log line; the gate error does not change it · SINK: contained (terminates at server/services/active-execution-engine.ts:7365: log line only) · R6: log (server/services/active-execution-engine.ts:7365)

### D34 · R4a item 1 of anchor X4.11#2 server/services/active-execution-engine.ts:6006 (C08)
  - server/services/active-execution-engine.ts:6009 `const grade = gradePaperXstockExitQuote( options.paperXstockExitQuote, position, policy.maxAgeMs, nowMonoMs, i` · ARM: none: not reached - :6006 returns silently · SINK: none (no value from this input reaches it) · R6: nothing

### D35 · R4a item 1 of anchor N18#1 server/services/active-execution-engine.ts:5984 (C09)
  - server/services/active-execution-engine.ts:5986 `_mRate = getFrictionForAssetClass(_closeClass).feeRateMaker;` · ARM: R: this read is where the absent fee throws; catch logs (server/services/active-execution-engine.ts:5989), counts (server/services/active-execution-engine.ts:5990), returns (server/services/active-execution-engine.ts:5991) · SINK: durable server/services/active-execution-engine.ts:5601 (alert row on first streak or flatten) · R6: log (server/services/active-execution-engine.ts:5989) + counter (server/services/active-execution-engine.ts:5595) + row (server/services/active-execution-engine.ts:5601)

### D36 · R4a item 12 of anchor C2.15#3 server/services/signal-orchestrator.ts:3123 (C02)
  - server/services/signal-orchestrator.ts:3222 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'mean_reversion', getNullReason());` · ARM: none: reads only sizingContext.mode, to count a detector decline · SINK: none (read does not change) · R6: nothing

### D37 · R4a item 5 of anchor C6.5#2 server/services/active-execution-engine.ts:7402 (C04)
  - server/services/active-execution-engine.ts:7456 `console.log(`[RTB-Promotion:${this.mode}] ✅ Successfully promoted ${signal.symbol}/${signal.strategy} -> Trade` · ARM: none: only formats a log line; not reached for a refused claim (continue at server/services/active-execution-engine.ts:7408) · SINK: contained (terminates at server/services/active-execution-engine.ts:7456: log line only) · R6: log (server/services/active-execution-engine.ts:7456)

### D38 · R4a item 38 of anchor C9.3#3 server/services/tec-evaluator.ts:339 (C05)
  - server/services/tec-evaluator.ts:442 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: none: not reached (returns at server/services/tec-evaluator.ts:340) · SINK: contained (not reached) · R6: nothing

### D39 · R4a item 2 of anchor C2.16#2 server/services/signal-orchestrator.ts:3129 (C02)
  - server/services/signal-orchestrator.ts:3144 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'vwap_pullback', getNullReason());` · ARM: none: reads only sizingContext.mode · SINK: none (read does not change) · R6: nothing

### D40 · R4a item 50 of anchor C8.6#1 server/services/active-execution-engine.ts:8739 (C05)
  - server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARM: none: this read uses storage (consume the RTB signal), which does not depend on sourcePool · SINK: server/storage.ts:1718 durable (trading_signals status update) · R6: row (server/storage.ts:1718) + log (server/storage.ts:1731)

### D41 · R4b item 7 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
  - _noTriggerRefusals binding write server/services/active-execution-engine.ts:4814 `private _noTriggerRefusals = 0;` · ARM: none: field declaration · SINK: contained (terminates at server/services/active-execution-engine.ts:4814: declaration) · R6: nothing

### D42 · R4b item 40 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
  - priceTickLogs read server/services/active-execution-engine.ts:9540 `if (this.priceTickLogs.length === 0) { return { logCount: 0, avgIntervalMs: 0, minIntervalMs: 0, maxIntervalMs` · ARM: none: status/reset read, independent of the evaluation throw · SINK: contained (terminates at server/services/active-execution-engine.ts:9540: in-memory state or status read) · R6: nothing

### D43 · R4b item 30 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
  - _priceSkipEscalated mutated (.delete()) server/services/active-execution-engine.ts:1658 `this._priceSkipEscalated.delete(id);` · ARM: none: field state written or read apart from the TEC evaluation that throws · SINK: contained (terminates at server/services/active-execution-engine.ts:1658: in-memory state or status read) · R6: nothing

### D44 · R4b item 7 of anchor C9.4#2 server/services/active-execution-engine.ts:5455 (C05)
  - _exitEvalNoMark read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: none: printed into the cycle summary · SINK: contained (terminates at server/services/active-execution-engine.ts:4728: log text) · R6: log server/services/active-execution-engine.ts:4728

### D45 · R4b item 3 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
  - _coldMarkPending mutated (.delete()) server/services/active-execution-engine.ts:6721 `this._coldMarkPending.delete(position.id);` · ARM: none: field state written or read apart from the TEC evaluation that throws · SINK: contained (terminates at server/services/active-execution-engine.ts:6721: in-memory state or status read) · R6: nothing

### D46 · R4b item 10 of anchor C1.1#2 server/services/fx5-scanner.ts:1806 (C01)
  - liveCycleCount read server/services/fx5-scanner.ts:1827 `return { isRunning: this.isRunning, isScanning: this.isScanning, paperCycles: this.paperCycleCount, liveCycles` · ARM: P: live cycle count is not incremented (server/services/fx5-scanner.ts:1765 not reached) · SINK: contained (terminates at server/routes.ts:8276: out of scope, API read only) · R6: nothing

### D47 · R4b item 13 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
  - _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: none: printed into the cycle summary line · SINK: contained (terminates at server/services/active-execution-engine.ts:4728: log text) · R6: log server/services/active-execution-engine.ts:4728

### D48 · R4b item 1 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
  - _noTriggerRefusals read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: none: printed into the cycle summary line · SINK: contained (terminates at server/services/active-execution-engine.ts:4728: log text) · R6: log server/services/active-execution-engine.ts:4728

### D49 · R4b item 12 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
  - _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: none: printed into the cycle summary line · SINK: contained (terminates at server/services/active-execution-engine.ts:4728: log text) · R6: log server/services/active-execution-engine.ts:4728

### D50 · R4b item 2 of anchor C4.8#1 server/core/rtb/ready_to_buy_service.ts:588 (C03)
  - queueFailureCount read server/core/rtb/ready_to_buy_service.ts:604 `return { count: this.queueFailureCount, last: this.lastQueueFailure };` · ARM: R: the recorded count/last failure is exposed by getQueueFailureStats · SINK: contained (terminates at server/core/rtb/ready_to_buy_service.ts:604: no non-test caller found by grep) · R6: counter (server/core/rtb/ready_to_buy_service.ts:589, in memory) + log (server/core/rtb/ready_to_buy_service.ts:596)

### D51 · R5 item 4 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
  - server/services/active-execution-engine.ts:5509 return `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · ARM: unreachable from the site: server/services/active-execution-engine.ts:5435 (this arm has returned) · R6: nothing

### D52 · R5 item 3 of anchor C1.5#2 server/services/fx5-scanner.ts:1326 (C01)
  - server/services/fx5-scanner.ts:1342 continue `continue;` · ARM: R: the absent-DBS pair is evaluated by the four non-strong families and rejected if LQ below LQ_MIN, server/services/fx5-scanner.ts:1342 · R6: counter + log + row (server/services/fx5-scanner.ts:1342; row only when engine active)

### D53 · R5 item 3 of anchor X4.11#2 server/services/active-execution-engine.ts:6006 (C08)
  - server/services/active-execution-engine.ts:6051 return `return;` · ARM: diverted at :6006 (returns with no replay policy) -> takes :6006 · R6: nothing

### D54 · R5 item 9 of anchor N9#3 server/services/signal-orchestrator.ts:2385 (C08)
  - server/services/signal-orchestrator.ts:2626 continue `continue;` · ARM: diverted at :2387 (returns early with the refusal outcome) -> takes :2387 · R6: nothing

### D55 · R5 item 2 of anchor C3.17#2 server/core/math/cost-model.ts:81 (C03)
  - server/core/math/cost-model.ts:83 return `return { ...XSTOCK_SPOT_FRICTION, ...resolveFeeRates(assetClass) };` · ARM: unreachable from the site: server/core/math/cost-model.ts:81 (sibling case that returns unconditionally) · R6: nothing

### D56 · R5 item 2 of anchor C10.13#1 server/services/daily-loss-budget.ts:169 (C06)
  - server/services/daily-loss-budget.ts:179 return `return { tier, lossPercent: snap.lossPercent, killThreshold, warn1Loss, warn2Loss, portfolioValue: snap.portfo` · ARM: unreachable from the site: daily-loss-budget.ts:169 · R6: nothing

### D57 · R5 item 2 of anchor X4.3#2 server/services/rtb-retirement-ask.ts:66 (C08)
  - server/services/rtb-retirement-ask.ts:80 return `return { ok: false, reason: `xstock_yardstick_${yardstick.basis}` };` · ARM: diverted at :76 (age above the floored ceiling returns there; a fresher tick goes on and sigma no longer matters) -> takes :76, else this exit by its own condition · R6: nothing

### D58 · R5 item 5 of anchor X4.8#1 server/services/active-execution-engine.ts:3635 (C08)
  - server/services/active-execution-engine.ts:4120 continue `continue;` · ARM: diverted at :3637 (knobs_missing: continues to the next position) -> takes :3637 · R6: nothing

### D59 · R5 item 11 of anchor X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777 (C07)
  - server/asset_classes/xstock_spot/eval-cycle.ts:1168 continue `continue;` · ARM: diverted at server/asset_classes/xstock_spot/eval-cycle.ts:783 (absent ATR with RR at or above minimum -> reason invalid_atr -> drop) → takes exit server/asset_classes/xstock_spot/eval-cycle.ts:812; reached only via the tagged rr_below_min arm, whose verdict ATR does not decide · R6: log + counter + row (_xRefuseBooking, server/asset_classes/xstock_spot/eval-cycle.ts:1103-1122)

### D60 · R5 item 4 of anchor X4.11#2 server/services/active-execution-engine.ts:6006 (C08)
  - server/services/active-execution-engine.ts:6075 throw `throw feeErr;` · ARM: diverted at :6006 (returns with no replay policy) -> takes :6006 · R6: nothing
