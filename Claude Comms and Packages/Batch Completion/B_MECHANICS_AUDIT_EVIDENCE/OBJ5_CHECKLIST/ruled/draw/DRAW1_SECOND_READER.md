### D01 · R1 item 4 of anchor C2.16#1 server/services/signal-orchestrator.ts:2707 (C02)
  - server/services/signal-orchestrator.ts:2352 `await import('../config/canonical-regime-strategy-map.js')` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: R: evaluateMarket's catch sets scanOutcome=error and logs; the whole tick ends with no further evaluation (server/services/signal-orchestrator.ts:2777-2779) · SINK: server/services/signal-orchestrator.ts:2781 durable (entry-gate scan_end evidence record, written only when an evidence window is configured; otherwise contained (terminates at server/services/signal-orchestrator.ts:2781: dropped)) · R6: log (server/services/signal-orchestrator.ts:2779) + row (scan_end evidence, server/services/signal-orchestrator.ts:2781, only inside a configured window)
  why: server/services/signal-orchestrator.ts:2777-2781 catch then finally; server/core/observability/entry-gate-evidence.ts:230-245 records only inside a configured window.

### D02 · R1 item 2 of anchor C9.4#2 server/services/active-execution-engine.ts:5455 (C05)
  - server/services/active-execution-engine.ts:5153 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: T: rejects out of checkExitConditions to checkOpenPositions (server/services/active-execution-engine.ts:4445) -> R3; caught by the per-position catch, which logs and skips this position's exit check for the cycle (server/services/active-execution-engine.ts:4722-4723) · SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) · R6: log (server/services/active-execution-engine.ts:4723)
  why: server/services/active-execution-engine.ts:5153 has no try inside the function; the caller at 4445 sits in the loop try closed at 4722.

### D03 · R1 item 10 of anchor C10.10#2 server/services/active-execution-engine.ts:6628 (C06)
  - server/services/active-execution-engine.ts:6101 `await this._countCloseRefusal(position, _closeContract, _closeFill.status === 'rejected' ? (_closeFill.code ??` → none to function boundary · LANDS: T: rejects out of _closePositionBody through closePosition/withPositionClose -> R3; lands at the caller's catch: monitor loop logs (server/services/active-execution-engine.ts:4722), forceClosePosition returns success:false, recovery booking logs and keeps the hit held (server/services/active-execution-engine.ts:5702 onward) · SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) on the monitor path (the force-close path hands success:false back to its caller) · R6: log (server/services/active-execution-engine.ts:4723; the flatten and recovery catches also log)
  why: server/services/active-execution-engine.ts:5808-5810 withPositionClose uses try/finally only (server/services/execution/position-close-latch.ts:158-170), so the rejection passes to the callers.

### D04 · R1 item 2 of anchor X3.7#3 server/services/signal-orchestrator.ts:1775 (C07)
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: S: no throw escapes _birthPriced, whose own catch substitutes {ok:false, reason: ask_read_threw} (server/services/signal-orchestrator.ts:398-404); that refusal is passed to the SQE as priced · SINK: server/core/filters/signal_quality_evaluator.ts:357 decision (EntryWindow outcome skip_price_refused: the gate is not judged) · R6: log (server/core/filters/signal_quality_evaluator.ts:394) + counter (server/core/filters/signal_quality_evaluator.ts:389)
  why: server/services/signal-orchestrator.ts:398-404 try/catch around the whole read; signal_quality_evaluator.ts:356-394 consumes priced.ok=false.

### D05 · R1 item 4 of anchor X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929 (C06)
  - server/asset_classes/xstock_spot/scanner.ts:697 `await db.execute<{ symbol: string; ask_depth_usd: string | null; bid_depth_usd: string | null }>(sql` SELECT s` → try server/asset_classes/xstock_spot/scanner.ts:696, catch server/asset_classes/xstock_spot/scanner.ts:716 · LANDS: S: catch leaves depthBySymbol empty, so every symbol reads depth -1 and depth gates are skipped this cycle (server/asset_classes/xstock_spot/scanner.ts:716-720) · SINK: server/asset_classes/xstock_spot/friction-sample-store.ts:112-113 decision (askDepthUsd/bidDepthUsd stored as -1 in the friction sample store) · R6: log (server/asset_classes/xstock_spot/scanner.ts:720)
  why: scanner.ts:716-729 the empty map goes first to recordXstockFrictionCycle, later to eval at 944-950.

### D06 · R1 item 14 of anchor C8.5#3 server/services/active-execution-engine.ts:8833 (C05)
  - server/services/active-execution-engine.ts:8487 `await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carriedTarge` → none to function boundary · LANDS: T: none at function boundary -> R3; rejects out of executeSimulatedTrade into processSignal's catch, which returns {opened:false, stage OTHER} (server/services/active-execution-engine.ts:9509-9515) · SINK: server/services/active-execution-engine.ts:7428 durable (finalizePromotion on the RTB row with the verdict) · R6: log (server/services/active-execution-engine.ts:9510) + counter (server/services/active-execution-engine.ts:9514) + row (server/services/active-execution-engine.ts:7437)
  why: active-execution-engine.ts:8487 sits before the try opened at 8578; processSignal catch at 9509 then the promotion loop finalizes at 7428 and audits at 7437.

### D07 · R1 item 1 of anchor C2.1#1 server/services/signal-orchestrator.ts:2335 (C01)
  - server/services/signal-orchestrator.ts:2313 `await storage.getSystemContext(this.mode)` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: R: evaluateMarket's catch sets scanOutcome=error and logs; the whole tick ends with no further evaluation (server/services/signal-orchestrator.ts:2777-2779) · SINK: server/services/signal-orchestrator.ts:2781 durable (entry-gate scan_end evidence record, written only when an evidence window is configured; otherwise contained (terminates at server/services/signal-orchestrator.ts:2781: dropped)) · R6: log (server/services/signal-orchestrator.ts:2779) + row (scan_end evidence, server/services/signal-orchestrator.ts:2781, only inside a configured window)
  why: server/services/signal-orchestrator.ts:2312-2313 the read is inside the function-wide try caught at 2777.

### D08 · R1 item 12 of anchor C8.6#2 server/services/active-execution-engine.ts:8847 (C05)
  - server/services/active-execution-engine.ts:8447 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/active-execution-engine.ts:8446, catch server/services/active-execution-engine.ts:8454 · LANDS: R: the entry_fill archive row is not written and the failure is logged; the ENTRY_GEOMETRY refusal still returns (server/services/active-execution-engine.ts:8454-8458) · SINK: contained (terminates at server/services/active-execution-engine.ts:8456: dropped) · R6: log (server/services/active-execution-engine.ts:8456)
  why: active-execution-engine.ts:8446-8458 local try around the archive import and call, then return.

### D09 · R1 item 3 of anchor N16#1 server/services/active-execution-engine.ts:8254 (C09)
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: T: none at function boundary -> R3; rejects out of executeSimulatedTrade into processSignal's catch, which returns {opened:false, stage OTHER}; the EV_REJECT count after this call is skipped (server/services/active-execution-engine.ts:9509-9515) · SINK: server/services/active-execution-engine.ts:7428 durable (finalizePromotion on the RTB row; OTHER with this reason is a charged restore) · R6: log (server/services/active-execution-engine.ts:9510) + counter (server/services/active-execution-engine.ts:9514) + row (server/services/active-execution-engine.ts:7437)
  why: active-execution-engine.ts:9509-9515 catch; server/services/promotion-outcome-class.ts:148-149 classifies a non-global OTHER as RESTORE_CHEAP.

### D10 · R1 item 6 of anchor X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929 (C06)
  - server/asset_classes/xstock_spot/scanner.ts:771 `await getConstant<number>('xstock_spot', 'min_ohlc_history_bars', { exchange: '*', assetClass: 'xstock_spot', ` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: S: minOhlcHistoryBars stays at the fallback 24, with a warning (server/asset_classes/xstock_spot/scanner.ts:776-777) · SINK: server/asset_classes/xstock_spot/scanner.ts:849 decision (history-bars gate compares ohlc.length with the fallback) · R6: log (server/asset_classes/xstock_spot/scanner.ts:777)
  why: scanner.ts:768-778 declares 24 before the try; the catch only warns.

### D11 · R2 item 3 of anchor C3.15#1 server/services/signal-orchestrator.ts:1641 (C03)
  - server/services/signal-orchestrator.ts:2060 `await ohlcCache.getOHLCData( rawSignal.symbol, multiTfConfig.higherTfIntervalMinutes, )` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: S: the multi-timeframe factor is not applied to modulatedConfChain (left as it was) and no b68_1 ablation input is pushed; logged (server/services/signal-orchestrator.ts:2088-2093) · SINK: server/services/signal-orchestrator.ts:2134 decision (the final clamp of modulatedConfChain, built without this factor) · R6: log (server/services/signal-orchestrator.ts:2089)
  why: signal-orchestrator.ts:2058-2093 the multiply at 2081 and the push are inside the try.

### D12 · R2 item 8 of anchor C1.1#1 server/services/fx5-scanner.ts:658 (C01)
  - server/services/fx5-scanner.ts:860 `await Promise.race([activeTradesPromise, activeTradesTimeout]).catch(err => { console.error(`[FX5Scanner][R9.3` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: S: the inline .catch substitutes [] for activeTrades (so activePoolCount is 0) and logs (server/services/fx5-scanner.ts:860-863); the outer try at 655 is not reached · SINK: contained (terminates at server/services/fx5-scanner.ts:1805: dropped; scanResult carries activePoolCount and its callers discard the return value) · R6: log (server/services/fx5-scanner.ts:861)
  why: fx5-scanner.ts:860-877 value only goes into scanResult; callers at 581-593 and 621 only await/catch it.

### D13 · R2 item 19 of anchor X4.3#1 server/services/active-execution-engine.ts:3551 (C08)
  - server/services/active-execution-engine.ts:4583 `await this.closePosition(position.id, _exitRestLimit, { type: 'target_hit', price: _exitRestLimit, reason: `Re` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: R: caught by the per-position catch: logged, and the rest-fill close for this position is abandoned for this cycle (server/services/active-execution-engine.ts:4722-4723) · SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) · R6: log (server/services/active-execution-engine.ts:4723)
  why: active-execution-engine.ts:4583 is inside the loop try closed at 4722; tpHits was already incremented just above.

### D14 · R2 item 1 of anchor C1.1#1 server/services/fx5-scanner.ts:658 (C01)
  - server/services/fx5-scanner.ts:692 `await Promise.race([earlyContextPromise, earlyContextTimeout])` → try server/services/fx5-scanner.ts:691, catch server/services/fx5-scanner.ts:693 · LANDS: S: contextFailed=true so isPassiveLearningMode is set false (active filters apply); logged (server/services/fx5-scanner.ts:693-700) · SINK: server/services/fx5-scanner.ts:700 decision (isPassiveLearningMode then selects the filter paths at 706/715/748) · R6: log (server/services/fx5-scanner.ts:694)
  why: fx5-scanner.ts:691-700 catch sets contextFailed, which forces the safe default.

### D15 · R2 item 28 of anchor C6.7#1 server/services/active-execution-engine.ts:7647 (C04)
  - server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` → try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: R: catch returns {opened:false, stage TRADE_INSERT_ERROR} because _openedTradeId is still null, although the trade and position rows were already created (server/services/active-execution-engine.ts:9161-9172) · SINK: server/services/active-execution-engine.ts:7428 durable (finalizePromotion on the RTB row with the DISCARD_PARTIAL verdict) · R6: log (server/services/active-execution-engine.ts:9168) + counter (server/services/active-execution-engine.ts:9172) + row (server/services/active-execution-engine.ts:7437)
  why: active-execution-engine.ts:9162-9172 branch on _openedTradeId, which is only set after recordOpen, later than 9046; promotion-outcome-class.ts:147.

### D16 · R2 item 4 of anchor C2.10#1 server/services/signal-orchestrator.ts:2391 (C01)
  - server/services/signal-orchestrator.ts:2445 `await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamilies, STRATEGY_FA` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: R: the per-symbol catch logs and moves to the next symbol; nothing from this symbol is forwarded (server/services/signal-orchestrator.ts:2525-2527) · SINK: contained (terminates at server/services/signal-orchestrator.ts:2526: dropped) · R6: log (server/services/signal-orchestrator.ts:2526)
  why: signal-orchestrator.ts:2525-2527 per-symbol try inside the eligibleSymbols loop.

### D17 · R2 item 1 of anchor C7.6#1 server/services/active-execution-engine.ts:9377 (C04)
  - server/services/active-execution-engine.ts:9379 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:9378, catch server/services/active-execution-engine.ts:9381 · LANDS: S: _sameClassCount stays undefined, so the AMR slot-cap check is skipped while the other AMR gates still run; warned (server/services/active-execution-engine.ts:9381-9383) · SINK: server/services/active-execution-engine.ts:9391 decision (openPositionCountForClass passed to evaluateAmrGates) · R6: log (server/services/active-execution-engine.ts:9382)
  why: active-execution-engine.ts:9377-9392 the variable is declared before the try and passed straight into the gate call.

### D18 · R2 item 10 of anchor N15#1 server/core/rtb/ready_to_buy_service.ts:2800 (C09)
  - server/core/rtb/ready_to_buy_service.ts:3082 `await import('../../exchanges/kraken/kraken-websocket-adapter.js')` → try server/core/rtb/ready_to_buy_service.ts:3081, catch server/core/rtb/ready_to_buy_service.ts:3088 · LANDS: R: the queue-time book-subscribe warm (and its intent record) is skipped with a warning; queueing carries on (server/core/rtb/ready_to_buy_service.ts:3088-3090) · SINK: contained (terminates at server/core/rtb/ready_to_buy_service.ts:3089: dropped) · R6: log (server/core/rtb/ready_to_buy_service.ts:3089)
  why: ready_to_buy_service.ts:3081-3090 fire-and-forget try around the import and both adapter calls.

### D19 · R2 item 5 of anchor N9#2 server/services/signal-orchestrator.ts:2327 (C08)
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: R: rethrown error lands in evaluateMarket's catch: scanOutcome=error and log, the tick ends (server/services/signal-orchestrator.ts:2777-2779) · SINK: server/services/signal-orchestrator.ts:2781 durable (entry-gate scan_end evidence record, only when an evidence window is configured; otherwise contained (terminates at server/services/signal-orchestrator.ts:2781: dropped)) · R6: log (server/services/signal-orchestrator.ts:2779) + row (scan_end evidence, server/services/signal-orchestrator.ts:2781, only inside a configured window)
  why: signal-orchestrator.ts:2407 rethrows a non-MoneyHeldUnavailable error inside the try opened at 2312.

### D20 · R2 item 14 of anchor C8.5#1 server/services/active-execution-engine.ts:8586 (C05)
  - server/services/active-execution-engine.ts:9136 `throw e;` → try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: S: the catch returns {opened:true, postOpenError} because _openedTradeId is set (server/services/active-execution-engine.ts:9161-9165) · SINK: server/services/active-execution-engine.ts:7428 durable (finalizePromotion with verdict OPENED) · R6: log (server/services/active-execution-engine.ts:9164) + row (server/services/active-execution-engine.ts:7437)
  why: active-execution-engine.ts:9162-9165 post-open branch; the money-held rethrow at 9136 happens after recordOpen.

### D21 · R3 item 4 of anchor C5.6#2 server/core/rtb/ready_to_buy_service.ts:2488 (C03)
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:701 await [test] · none to function boundary · LANDS: test caller
  why: server/tests/unit/b-rtb-promotion-retry-storm.test.ts:701 is a test file.

### D22 · R3 item 9 of anchor C10.3#4 server/services/execution/order-placer.ts:136 (C06)
  - server/tests/unit/b-close-writer-costs-stop-cleanup.test.ts:130 await [test] · none to function boundary · LANDS: test caller
  why: server/tests/unit/b-close-writer-costs-stop-cleanup.test.ts:130 is a test file.

### D23 · R3 item 17 of anchor C3.17#1 server/core/cache/cost-cache.ts:175 (C03)
  - server/services/market-scanner.ts:8 reference, not a call (passed or stored) · top level · LANDS: P: nothing lands at this line, it is the import of setCostMetrics with no call to reject; the call in this file is at server/services/market-scanner.ts:797, and setCostMetrics returns null rather than throwing on a refused key (server/core/cache/cost-cache.ts:148-157)
  why: server/services/market-scanner.ts:8 is an import statement.

### D24 · R3 item 11 of anchor X3.5#1 server/asset_classes/xstock_spot/active-dispatch.ts:238 (C07)
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:106 await [test] · none to function boundary · LANDS: test caller
  why: server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:106 is a test file.

### D25 · R3 item 20 of anchor X3.1#3 server/asset_classes/xstock_spot/active-dispatch.ts:190 (C07)
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:143 await [test] · none to function boundary · LANDS: test caller
  why: server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:143 is a test file.

### D26 · R3 item 1 of anchor X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438 (C07)
  - server/asset_classes/xstock_spot/scanner.ts:753 reference, not a call (passed or stored) · try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: R: the reference itself (a destructured dynamic import) calls nothing; a rejection of the actual call (server/asset_classes/xstock_spot/scanner.ts:947) that escapes eval-cycle's own catch (server/asset_classes/xstock_spot/eval-cycle.ts:1496) lands in runCycle's catch, which sets lastError, counts it and logs, abandoning the rest of the cycle (server/asset_classes/xstock_spot/scanner.ts:1156-1160)
  why: scanner.ts:753 destructures the import; the await at 947 has no nearer try than the cycle-wide one.

### D27 · R3 item 49 of anchor C3.17#2 server/core/math/cost-model.ts:81 (C03)
  - server/tests/unit/b45-fee-model.test.ts:25 reference, not a call (passed or stored) [test] · top level · LANDS: test caller
  why: server/tests/unit/b45-fee-model.test.ts:25 is a test file.

### D28 · R3 item 7 of anchor N12#2 server/services/signal-orchestrator.ts:1548 (C09)
  - server/services/signal-orchestrator.ts:3205 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: R: evaluateSymbol's catch logs and records evaluation_end on the entry-gate evaluations; the remaining strategies for this symbol are skipped and the signals collected so far are returned (server/services/signal-orchestrator.ts:3781-3793)
  why: signal-orchestrator.ts:3205 is inside evaluateSymbol's try caught at 3781.

### D29 · R3 item 10 of anchor C3.10#2 server/services/signal-orchestrator.ts:1155 (C02)
  - server/services/signal-orchestrator.ts:3271 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: R: evaluateSymbol's catch logs and records evaluation_end on the entry-gate evaluations; the remaining strategies for this symbol are skipped and the signals collected so far are returned (server/services/signal-orchestrator.ts:3781-3793)
  why: signal-orchestrator.ts:3271 is inside evaluateSymbol's try caught at 3781.

### D30 · R3 item 58 of anchor C9.4#3 server/services/tec-evaluator.ts:285 (C05)
  - server/tests/unit/b65-tec-parity.test.ts:773 await [test] · none to function boundary · LANDS: test caller
  why: server/tests/unit/b65-tec-parity.test.ts:773 is a test file.

### D31 · R4a item 11 of anchor C9.4#1 server/services/active-execution-engine.ts:5173 (C05)
  - server/services/active-execution-engine.ts:5340 `if (decision.newStopPrice !== undefined && stopLoss !== null && avgPrice > 0) { const epsilon = Math.max(0.000` · ARM: R: the evaluator returns no_usable_mark with no newStopPrice (server/services/tec-evaluator.ts:285-303), so the invariant check is skipped: no stop decision this cycle · SINK: contained (terminates at server/services/active-execution-engine.ts:5340: out of scope, block not entered) · R6: nothing
  why: tec-evaluator.ts:285-303 returns without newStopPrice; active-execution-engine.ts:5340 requires it to be defined.

### D32 · R4a item 22 of anchor C5.8#1 server/core/rtb/ready_to_buy_service.ts:2397 (C04)
  - server/core/rtb/ready_to_buy_service.ts:2416 `const distStop = Math.abs(p.entry - p.stop);` · ARM: none: this line is never reached with a named input absent; rMultipleCore returns r=-Infinity first for entry/stop (server/core/rtb/ready_to_buy_service.ts:2397), target (server/core/rtb/ready_to_buy_service.ts:2400) or class (server/core/rtb/ready_to_buy_service.ts:2403) · SINK: contained (terminates at server/core/rtb/ready_to_buy_service.ts:2416: out of scope, not executed) · R6: nothing
  why: ready_to_buy_service.ts:2397-2403 are three early returns above 2416.

### D33 · R4a item 4 of anchor C6.2#1 server/services/active-execution-engine.ts:7270 (C04)
  - server/services/active-execution-engine.ts:7365 `console.log(`[B-RTB-PROMOTION-RETRY-STORM][BUDGET_EXHAUSTED:${this.mode}] ${signal.symbol}: $${_notional.toFix` · ARM: none: only formats the BUDGET_EXHAUSTED log line; the gate error lets the signal continue to this check but does not change the comparison that decides it · SINK: contained (terminates at server/services/active-execution-engine.ts:7365: dropped, log text) · R6: log (server/services/active-execution-engine.ts:7365)
  why: active-execution-engine.ts:7269-7271 catch only warns; 7364-7367 compares _notional with room, neither from the AMR gate.

### D34 · R4a item 1 of anchor X4.11#2 server/services/active-execution-engine.ts:6006 (C08)
  - server/services/active-execution-engine.ts:6009 `const grade = gradePaperXstockExitQuote( options.paperXstockExitQuote, position, policy.maxAgeMs, nowMonoMs, i` · ARM: none: with no policy or guarded-close state the return at server/services/active-execution-engine.ts:6006 comes first, so this grading read never runs · SINK: contained (terminates at server/services/active-execution-engine.ts:6006: out of scope) · R6: nothing
  why: active-execution-engine.ts:6006 returns before 6009 uses policy.maxAgeMs.

### D35 · R4a item 1 of anchor N18#1 server/services/active-execution-engine.ts:5984 (C09)
  - server/services/active-execution-engine.ts:5986 `_mRate = getFrictionForAssetClass(_closeClass).feeRateMaker;` · ARM: R: getFrictionForAssetClass throws when the fee row is missing, the catch counts a close refusal and returns, leaving the position open (server/services/active-execution-engine.ts:5987-5991) · SINK: server/services/active-execution-engine.ts:5604 durable (system alert raised on the first refusal of the streak or on a flatten) · R6: log (server/services/active-execution-engine.ts:5989) + row (server/services/active-execution-engine.ts:5604)
  why: server/core/math/cost-model.ts:115-121 resolveFeeRates uses getCachedNumberRequired; active-execution-engine.ts:5602-5604 alerts for CLOSE_REFUSAL_FEE_UNPRICED.

### D36 · R4a item 12 of anchor C2.15#3 server/services/signal-orchestrator.ts:3123 (C02)
  - server/services/signal-orchestrator.ts:3222 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'mean_reversion', getNullReason());` · ARM: none: this read uses sizingContext.mode, not .atr; it only counts a strategy null · SINK: contained (terminates at server/services/signal-orchestrator.ts:3222: diagnostic counter only) · R6: counter (server/services/signal-orchestrator.ts:3222)
  why: signal-orchestrator.ts:3217-3222 the arguments are mode, class, strategy and getNullReason().

### D37 · R4a item 5 of anchor C6.5#2 server/services/active-execution-engine.ts:7402 (C04)
  - server/services/active-execution-engine.ts:7456 `console.log(`[RTB-Promotion:${this.mode}] ✅ Successfully promoted ${signal.symbol}/${signal.strategy} -> Trade` · ARM: none: a refused claim continues at server/services/active-execution-engine.ts:7408, so this success log is not reached for that signal · SINK: contained (terminates at server/services/active-execution-engine.ts:7408: out of scope) · R6: nothing
  why: active-execution-engine.ts:7400-7408 the non-claimed branch ends in continue.

### D38 · R4a item 38 of anchor C9.3#3 server/services/tec-evaluator.ts:339 (C05)
  - server/services/tec-evaluator.ts:442 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: none: not reached; an absent bid returns no_transactable_side at server/services/tec-evaluator.ts:339-345 before this call, so the trailing engine state does not advance · SINK: contained (terminates at server/services/tec-evaluator.ts:345: out of scope) · R6: nothing
  why: tec-evaluator.ts:339-346 early return sits above the tecUpdatePosition call at 442.

### D39 · R4a item 2 of anchor C2.16#2 server/services/signal-orchestrator.ts:3129 (C02)
  - server/services/signal-orchestrator.ts:3144 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'vwap_pullback', getNullReason());` · ARM: none: this read uses sizingContext.mode, not pairDbsCategory; it only counts a strategy null · SINK: contained (terminates at server/services/signal-orchestrator.ts:3144: diagnostic counter only) · R6: counter (server/services/signal-orchestrator.ts:3144)
  why: signal-orchestrator.ts:3144 passes mode, class, strategy and the null reason only.

### D40 · R4a item 50 of anchor C8.6#1 server/services/active-execution-engine.ts:8739 (C05)
  - server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARM: none: the consume call uses signal.symbol and this.mode, neither affected by an absent sourcePool · SINK: contained (terminates at server/services/active-execution-engine.ts:9068: unaffected by the absent input) · R6: log (server/services/active-execution-engine.ts:9070)
  why: active-execution-engine.ts:9068 consumeSignalBySymbol(this.mode, signal.symbol).

### D41 · R4b item 7 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
  - _noTriggerRefusals binding write server/services/active-execution-engine.ts:4814 `private _noTriggerRefusals = 0;` · ARM: none: this is the class field initializer, run once at construction before any bid is read · SINK: contained (terminates at server/services/active-execution-engine.ts:4814: unaffected by the absent input) · R6: nothing
  why: active-execution-engine.ts:4814 private field initialised to 0.

### D42 · R4b item 40 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
  - priceTickLogs read server/services/active-execution-engine.ts:9540 `if (this.priceTickLogs.length === 0) { return { logCount: 0, avgIntervalMs: 0, minIntervalMs: 0, maxIntervalMs` · ARM: none: feeds only the price-tick diagnostics response; a position skipped before the push at server/services/active-execution-engine.ts:4401 simply adds no tick entry, and no trading gate reads it · SINK: contained (terminates at server/routes.ts:6899: diagnostics response) · R6: nothing
  why: active-execution-engine.ts:9531-9552 is called only by server/routes.ts:6899-6900.

### D43 · R4b item 30 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
  - _priceSkipEscalated mutated (.delete()) server/services/active-execution-engine.ts:1658 `this._priceSkipEscalated.delete(id);` · ARM: none: this delete runs from the venue-quiet sweep clearLatch on the sweep's own condition; a position that threw in the loop neither adds to nor clears the latch here · SINK: contained (terminates at server/services/active-execution-engine.ts:1658: unaffected by the absent input) · R6: nothing
  why: active-execution-engine.ts:1654-1658 clearLatch is a sweep dependency; the sweep is launched after the loop regardless of per-position errors.

### D44 · R4b item 7 of anchor C9.4#2 server/services/active-execution-engine.ts:5455 (C05)
  - _exitEvalNoMark read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: none: only formats the EVAL_EXIT log line (exitEvalNoMark carries the count taken at server/services/active-execution-engine.ts:5455) · SINK: contained (terminates at server/services/active-execution-engine.ts:4728: log text) · R6: log (server/services/active-execution-engine.ts:4728)
  why: active-execution-engine.ts:5455 increments, 4728 prints.

### D45 · R4b item 3 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
  - _coldMarkPending mutated (.delete()) server/services/active-execution-engine.ts:6721 `this._coldMarkPending.delete(position.id);` · ARM: R: a position skipped by the catch is never closed this cycle, so this post-commit delete is not reached and its cold-mark entry stays · SINK: contained (terminates at server/services/active-execution-engine.ts:4728: log text, coldMarkPositionsNow) · R6: log (server/services/active-execution-engine.ts:4728)
  why: active-execution-engine.ts:6721 is inside the close path after commit; 4722 catch bypasses closePosition; 4728 counts the map.

### D46 · R4b item 10 of anchor C1.1#2 server/services/fx5-scanner.ts:1806 (C01)
  - liveCycleCount read server/services/fx5-scanner.ts:1827 `return { isRunning: this.isRunning, isScanning: this.isScanning, paperCycles: this.paperCycleCount, liveCycles` · ARM: none: only reports the cycle count in the diagnostics response; with no filter row scanMode returns before the increment at server/services/fx5-scanner.ts:1765, so the count does not advance · SINK: contained (terminates at server/routes.ts:8276: diagnostics response) · R6: nothing
  why: fx5-scanner.ts:658-662 and 1806-1808 return before 1765; 1821-1828 is getDiagnostics only.

### D47 · R4b item 13 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
  - _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: none: only formats the EVAL_EXIT log line (noTriggerByClass carries the refused count taken at server/services/active-execution-engine.ts:5369) · SINK: contained (terminates at server/services/active-execution-engine.ts:4728: log text) · R6: log (server/services/active-execution-engine.ts:4728)
  why: active-execution-engine.ts:5369 increments, 4728 prints.

### D48 · R4b item 1 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
  - _noTriggerRefusals read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: none: only formats the EVAL_EXIT log line (noTriggerRefusals/exitEvalRefused carry the count taken at server/services/active-execution-engine.ts:5368) · SINK: contained (terminates at server/services/active-execution-engine.ts:4728: log text) · R6: log (server/services/active-execution-engine.ts:4728)
  why: active-execution-engine.ts:5368 increments, 4728 prints.

### D49 · R4b item 12 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
  - _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: none: only formats the EVAL_EXIT log line (noTriggerByClass carries the refused count taken at server/services/active-execution-engine.ts:5369) · SINK: contained (terminates at server/services/active-execution-engine.ts:4728: log text) · R6: log (server/services/active-execution-engine.ts:4728)
  why: active-execution-engine.ts:5369 increments, 4728 prints.

### D50 · R4b item 2 of anchor C4.8#1 server/core/rtb/ready_to_buy_service.ts:588 (C03)
  - queueFailureCount read server/core/rtb/ready_to_buy_service.ts:604 `return { count: this.queueFailureCount, last: this.lastQueueFailure };` · ARM: none: getQueueFailureStats has no non-test caller, so the count it returns changes no arm · SINK: contained (terminates at server/core/rtb/ready_to_buy_service.ts:604: dropped, no caller) · R6: log (server/core/rtb/ready_to_buy_service.ts:596)
  why: ready_to_buy_service.ts:603-605; a grep of server/ outside tests finds no call of getQueueFailureStats.

### D51 · R5 item 4 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
  - server/services/active-execution-engine.ts:5509 return `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · ARM: diverted at server/services/active-execution-engine.ts:5435 (an absent bid gives no_transactable_side and the branch at server/services/active-execution-engine.ts:5367 returns null) → takes return null · R6: counter (server/services/active-execution-engine.ts:5368) + log (server/services/active-execution-engine.ts:4728) + row (server/services/active-execution-engine.ts:5398, only when the streak reaches the alert count)
  why: active-execution-engine.ts:5367-5435 the refusal branch returns null before the exit-reason switch.

### D52 · R5 item 3 of anchor C1.5#2 server/services/fx5-scanner.ts:1326 (C01)
  - server/services/fx5-scanner.ts:1342 continue `continue;` · ARM: S: absent DBS reads 0 (server/services/fx5-scanner.ts:1326), so the pair is not strong-bull: it is dropped from strong_trend at server/services/fx5-scanner.ts:1329 and, in the other families, takes this continue only when LQ is below its minimum · R6: counter (server/services/fx5-scanner.ts:1342) + row (server/services/fx5-scanner.ts:1342, capturePreFilterReject when the engine is active)
  why: fx5-scanner.ts:1326-1342 routing on pairDbs precedes the LQ test.

### D53 · R5 item 3 of anchor X4.11#2 server/services/active-execution-engine.ts:6006 (C08)
  - server/services/active-execution-engine.ts:6051 return `return;` · ARM: diverted at server/services/active-execution-engine.ts:6006 (returns when the guard state is absent on a replay-quote close) → takes the return at 6006 · R6: nothing
  why: active-execution-engine.ts:6005-6006; the depth-verdict return at 6051 lies below it.

### D54 · R5 item 9 of anchor N9#3 server/services/signal-orchestrator.ts:2385 (C08)
  - server/services/signal-orchestrator.ts:2626 continue `continue;` · ARM: unreachable from the site: server/services/signal-orchestrator.ts:2387 · R6: log (server/services/signal-orchestrator.ts:2386) + row (scan_end evidence, server/services/signal-orchestrator.ts:2781, only inside a configured window)
  why: signal-orchestrator.ts:2385-2387 returns right after the site, before the symbol loop.

### D55 · R5 item 2 of anchor C3.17#2 server/core/math/cost-model.ts:81 (C03)
  - server/core/math/cost-model.ts:83 return `return { ...XSTOCK_SPOT_FRICTION, ...resolveFeeRates(assetClass) };` · ARM: unreachable from the site: server/core/math/cost-model.ts:81 · R6: nothing
  why: cost-model.ts:80-83 the xstock_spot return is a sibling case; crypto_spot returns at 81.

### D56 · R5 item 2 of anchor C10.13#1 server/services/daily-loss-budget.ts:169 (C06)
  - server/services/daily-loss-budget.ts:179 return `return { tier, lossPercent: snap.lossPercent, killThreshold, warn1Loss, warn2Loss, portfolioValue: snap.portfo` · ARM: diverted at server/services/daily-loss-budget.ts:169 (an absent guardrails row returns null) → takes return null · R6: nothing
  why: daily-loss-budget.ts:168-169 early return above the verdict return at 179.

### D57 · R5 item 2 of anchor X4.3#2 server/services/rtb-retirement-ask.ts:66 (C08)
  - server/services/rtb-retirement-ask.ts:80 return `return { ok: false, reason: `xstock_yardstick_${yardstick.basis}` };` · ARM: R: returns ok:false when the yardstick median is null; an absent sigma does not itself choose this exit, it only puts the age ceiling at its floor, and a tick within that ceiling still reaches it · R6: nothing
  why: server/services/rtb-retirement-ask.ts:66-80 sigma feeds only computeStalenessCeiling; line 80 tests yardstick.median.

### D58 · R5 item 5 of anchor X4.8#1 server/services/active-execution-engine.ts:3635 (C08)
  - server/services/active-execution-engine.ts:4120 continue `continue;` · ARM: unreachable from the site: server/services/active-execution-engine.ts:3637 · R6: counter (server/services/active-execution-engine.ts:3635) + log (server/services/active-execution-engine.ts:3634) + row (server/services/active-execution-engine.ts:3636, price-skip record, alert only on escalation)
  why: active-execution-engine.ts:3632-3637 the site block ends in continue, before the REST branch that holds 4120.

### D59 · R5 item 11 of anchor X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777 (C07)
  - server/asset_classes/xstock_spot/eval-cycle.ts:1168 continue `continue;` · ARM: diverted at server/asset_classes/xstock_spot/eval-cycle.ts:812 (absent ATR with rr at or above minRR gives invalid_atr and drops the candidate; with rr below minRR it is tagged and goes on, and can still reach 1168 independently of ATR) → takes the continue at 812 · R6: counter (server/asset_classes/xstock_spot/eval-cycle.ts:793) + log (server/asset_classes/xstock_spot/eval-cycle.ts:791) + row (server/asset_classes/xstock_spot/eval-cycle.ts:800)
  why: server/core/calculations/signal-target-normalizer.ts:111-117 tests rr_below_min before invalid_atr; eval-cycle.ts:782-812.

### D60 · R5 item 4 of anchor X4.11#2 server/services/active-execution-engine.ts:6006 (C08)
  - server/services/active-execution-engine.ts:6075 throw `throw feeErr;` · ARM: diverted at server/services/active-execution-engine.ts:6006 (returns when the guard state is absent on a replay-quote close) → takes the return at 6006 · R6: nothing
  why: active-execution-engine.ts:6005-6006 precedes the closeOrder call and the rethrow at 6075.

