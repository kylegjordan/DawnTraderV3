### W01 · R4a item 3 of anchor C2.12#1 server/services/signal-orchestrator.ts:2669 (C02)
  - server/services/signal-orchestrator.ts:2725 `const sizedSignal = await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizing` · ARM: none: not reached when the consumer is absent; `continue` at server/services/signal-orchestrator.ts:2670 skips the pattern before the sizing call, and the read never runs with the value missing · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/services/signal-orchestrator.ts:2663 resolves `consuming`; server/services/signal-orchestrator.ts:2669-2670 continue; the read is at server/services/signal-orchestrator.ts:2724-2726

### W02 · R4a item 66 of anchor C7.9#2 server/services/active-execution-engine.ts:8055 (C04)
  - server/services/active-execution-engine.ts:8714 `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L` · ARM: none: not reached when the gate fails; the return at server/services/active-execution-engine.ts:8064 leaves before the closed-trade create · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/services/active-execution-engine.ts:1177-1178 missing config returns pass:false; server/services/active-execution-engine.ts:8055-8064 return; read of `_gate.snapshot.source` sits in the createClosedTrade literal from server/services/active-execution-engine.ts:8714

### W03 · R4a item 72 of anchor N1#1 server/services/fx5-scanner.ts:706 (C08)
  - server/services/fx5-scanner.ts:1786 `console.log(`╚═══════════════════════════════════════════════\n`);` · ARM: none: only prints a box-closing log string; it does not depend on the vts_quant row · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/services/fx5-scanner.ts:708-711 absent row leaves the active_quant `filters` in place; server/services/fx5-scanner.ts:1786 is a constant log line inside `cycleNumber <= 20`

### W04 · R4a item 6 of anchor N16#1 server/services/active-execution-engine.ts:8254 (C09)
  - server/services/active-execution-engine.ts:8355 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', 'filled quantity = 0');` · ARM: none: not reached when the settings are unresolved; the return at server/services/active-execution-engine.ts:8255 leaves the function, and `rtbMetricsService` is a module singleton the absence does not alter · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/services/active-execution-engine.ts:8249-8255 catch records FILL_ECONOMICS and returns; read at server/services/active-execution-engine.ts:8355

### W05 · R4a item 5 of anchor X4.6#1 server/services/active-execution-engine.ts:8079 (C08)
  - server/services/active-execution-engine.ts:8122 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'MAKER_MARKETABLE_DROPPED', 'maker limit ma` · ARM: none: not reached when liveness inputs are absent; the liveness result is live:false and the return at server/services/active-execution-engine.ts:8086 leaves first · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/asset_classes/xstock_spot/price-liveness.ts evaluateXstockPriceLiveness returns live:false on missing config or a failed stats read; server/services/active-execution-engine.ts:8081-8086 return; read at server/services/active-execution-engine.ts:8122

### W06 · R4a item 18 of anchor C8.3#1 server/services/active-execution-engine.ts:8350 (C05)
  - server/services/active-execution-engine.ts:8630 `console.error('[B-SYMBOL-CLASS-IDENTITY][TRADE][STAMP_MISSING] ' + signal.symbol + ' — no valid asset-class st` · ARM: none: only formats a log line about a missing class stamp (`signal.symbol`); a partial book does not change it · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/services/active-execution-engine.ts:8349-8352 partial only warns and sizes to fillQty; server/services/active-execution-engine.ts:8628-8632 the stamp test reads `signal.metadata?.assetClass`, not the fill

### W07 · R4a item 15 of anchor C8.5#3 server/services/active-execution-engine.ts:8833 (C05)
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: none: `openPosition.id` is the inserted row's id and does not depend on signalType/patternType · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/services/active-execution-engine.ts:8833 region builds the position row; server/services/active-execution-engine.ts:9030-9040 logOpen passes `positionId: openPosition.id`

### W08 · R4a item 40 of anchor C8.5#2 server/services/active-execution-engine.ts:8705 (C05)
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: none: `trade.id` is the inserted row's id and does not depend on signalType/patternType · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/services/active-execution-engine.ts:8705-8706 patternType/patternStrength go into the record as values; server/services/active-execution-engine.ts:9050-9053 reads only `trade.id` from it

### W09 · R4a item 6 of anchor N9#1 server/services/signal-orchestrator.ts:2315 (C08)
  - server/services/signal-orchestrator.ts:2781 `endEntryGateScan(entryGateScan, scanOutcome);` · ARM: R: the scan is closed with the typed outcome `no_system_context` instead of `complete`, after the return that stops evaluation · SINK: server/core/observability/entry-gate-evidence.ts:244 durable (scan_end record handed to the evidence buffer; only when a scan scope exists, :242) · R6: row (server/core/observability/entry-gate-evidence.ts:244) + log (server/services/signal-orchestrator.ts:2316)
why: server/services/signal-orchestrator.ts:2314-2319 sets the outcome, logs, returns; server/services/signal-orchestrator.ts:2780-2781 finally passes it to endEntryGateScan; entry-gate-evidence.ts:87-93 recordEvidence buffers and schedules a drain

### W10 · R4a item 46 of anchor C8.2#2 server/services/active-execution-engine.ts:8329 (C05)
  - server/services/active-execution-engine.ts:9168 `console.error(`[DB] trade_insert_err {symbol:${signal.symbol}, error:${err.message}}`);` · ARM: none: not reached when the fee row is absent; the return at server/services/active-execution-engine.ts:8331 leaves first, and the line only formats a log message · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/services/active-execution-engine.ts:8326-8331 FeeUnpricedError records FEE_UNPRICED and returns; read at server/services/active-execution-engine.ts:9168

### W11 · R4b item 4 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
  - _noTriggerRefusals read server/services/active-execution-engine.ts:4743 `const _evalResidual = this._exitEvalInvoked - this._noTriggerRefusals - this._exitEvalNoHit - this._exitEvalHi` · ARM: none: a missing bid adds 1 to both `_exitEvalInvoked` and `_noTriggerRefusals`, so the residual is unchanged and the partition error log does not fire because of it · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/services/active-execution-engine.ts:5284 invoked++; server/services/active-execution-engine.ts:5367-5368 refusals++; server/services/active-execution-engine.ts:4743-4744 residual = invoked - refusals - noHit - hit - noMark

### W12 · R4b item 9 of anchor C1.1#2 server/services/fx5-scanner.ts:1806 (C01)
  - liveCycleCount binding write server/services/fx5-scanner.ts:290 `private liveCycleCount: number = 0;` · ARM: none: a declaration initializer (0) that runs at construction, before and independent of any filter read · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/services/fx5-scanner.ts:290 `private liveCycleCount: number = 0`; server/services/fx5-scanner.ts:661-663 returns null on the absent row; the increment is at server/services/fx5-scanner.ts:1765

### W13 · R4b item 16 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
  - _venueMarkNonFinite binding write server/services/active-execution-engine.ts:4955 `private _venueMarkNonFinite = 0;` · ARM: none: a declaration initializer (0) that runs at construction, independent of the per-class row · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/services/active-execution-engine.ts:4955 `private _venueMarkNonFinite = 0`

### W14 · R4b item 46 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
  - lastExitChecks read server/services/active-execution-engine.ts:2311 `return { mode: this.mode, isRunning: this.isRunning, lastCycleAt: this.lastCycleAt, // Phase 8.8.3-I7-PM-FOCUS` · ARM: R: a position whose exit check throws on the missing per-class row is skipped before the push, so the returned list lacks its entry · SINK: contained (terminates at server/routes.ts:10281-10292: the snapshot goes into the status response; out of scope) · R6: log (server/services/active-execution-engine.ts:4722)
why: server/services/trailing-exit-controller.ts:351-374 resolveTECConfig throws on a stale or missing class cache, called at server/services/tec-evaluator.ts:252; server/services/active-execution-engine.ts:4445 checkExitConditions, server/services/active-execution-engine.ts:4494 push comes after it; catch server/services/active-execution-engine.ts:4721-4722; server/services/active-execution-engine.ts:2311 slice; server/routes.ts:10281

### W15 · R4b item 18 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
  - _exitEvalByClass read server/services/active-execution-engine.ts:4760 `if (this._exitEvalByClass.xstock.invoked > 0 || Object.values(_xz).some((v) => v > 0)) console.warn(`[B-XSTOCK` · ARM: none: this line reads only the xstock bucket; a crypto missing bid increments the crypto bucket's invoked and refused · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/services/active-execution-engine.ts:5285-5286 `_evalCls` picks the bucket; server/services/active-execution-engine.ts:5369 refused++ on the same bucket; server/services/active-execution-engine.ts:4760 tests and prints `_exitEvalByClass.xstock.invoked`

### W16 · R4b item 32 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
  - lastPriceTickTime read server/services/active-execution-engine.ts:2464 `const preTickTime = this.lastPriceTickTime.size;` · ARM: none: only feeds the reset log line; the map entry is set before the exit check where the per-class throw arises, so the size is not changed by it · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/services/active-execution-engine.ts:4199 set; server/services/active-execution-engine.ts:4445 exit check; server/services/active-execution-engine.ts:2464-2465 size is read only into a console.log

### W17 · R4b item 7 of anchor C1.1#2 server/services/fx5-scanner.ts:1806 (C01)
  - paperCycleCount binding write server/services/fx5-scanner.ts:289 `private paperCycleCount: number = 0;` · ARM: none: a declaration initializer (0) that runs at construction, independent of the filter row · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/services/fx5-scanner.ts:289 `private paperCycleCount: number = 0`; server/services/fx5-scanner.ts:661-663 returns null; increment at server/services/fx5-scanner.ts:1765

### W18 · R4b item 4 of anchor C1.1#2 server/services/fx5-scanner.ts:1806 (C01)
  - scanDiagnosticsHistory binding write server/services/fx5-scanner.ts:357 `this.scanDiagnosticsHistory = this.scanDiagnosticsHistory.filter( d => new Date(d.timestamp).getTime() > cutof` · ARM: R: the skipped scan returns before its diagnostics push, so the pruned history that the rolling 24h totals are built from has no entry for that cycle · SINK: contained (terminates at server/routes/vts.ts:1485: rolling24h goes to the diagnostics response; out of scope) · R6: log (server/services/fx5-scanner.ts:662)
why: server/services/fx5-scanner.ts:661-663 warn and return null; server/services/fx5-scanner.ts:1551 push never reached; server/services/fx5-scanner.ts:357-361 prune then `history`; server/routes/vts.ts:1485

### W19 · R4b item 17 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
  - _exitEvalByClass read server/services/active-execution-engine.ts:4760 `if (this._exitEvalByClass.xstock.invoked > 0 || Object.values(_xz).some((v) => v > 0)) console.warn(`[B-XSTOCK` · ARM: none: this line reads only the xstock bucket; a crypto missing bid increments the crypto bucket's invoked and refused · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/services/active-execution-engine.ts:5285-5286 `_evalCls` picks the bucket; server/services/active-execution-engine.ts:5369 refused++ on the same bucket; server/services/active-execution-engine.ts:4760 tests and prints `_exitEvalByClass.xstock.invoked`

### W20 · R4b item 11 of anchor C9.4#2 server/services/active-execution-engine.ts:5455 (C05)
  - _exitEvalNoMark binding write server/services/active-execution-engine.ts:4771 `this._exitEvalNoMark = 0;` · ARM: none: an unconditional per-cycle reset to 0; a missing price does not change what is written · SINK: n/a (arm none) · R6: n/a (arm none)
why: server/services/active-execution-engine.ts:4766-4772 resets the counters after the read-out; server/services/active-execution-engine.ts:5455 is where `no_usable_mark` is counted
