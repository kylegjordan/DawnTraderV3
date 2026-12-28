# OBJ-5 second-reader draw · seed 202612242 · 10 per class · WIDEN of seed 20261224 x10 for R4a,R4b (prior items excluded) · population R1 723 · R2 1579 · R3 1547 · R4a 2137 · R4b 93 · R5 1660

### W01 · R4a item 3 of anchor C2.12#1 server/services/signal-orchestrator.ts:2669 (C02)
  - server/services/signal-orchestrator.ts:2725 `const sizedSignal = await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizing` · ARM: none: not reached when consuming is absent, diverted at signal-orchestrator.ts:2669-2670 (continue) · SINK: none (read does not change) · R6: nothing

### W02 · R4a item 66 of anchor C7.9#2 server/services/active-execution-engine.ts:8055 (C04)
  - server/services/active-execution-engine.ts:8714 `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L` · ARM: none: not reached; with config/book/verdict absent _gate.pass is false and server/services/active-execution-engine.ts:8055 returns DEPTH_GATE first · SINK: contained (terminates at server/services/active-execution-engine.ts:8060: out of scope, line not run) · R6: nothing

### W03 · R4a item 72 of anchor N1#1 server/services/fx5-scanner.ts:706 (C08)
  - server/services/fx5-scanner.ts:1786 `console.log(`╚═══════════════════════════════════════════════\n`);` · ARM: none: this read does not use vtsQuantRow (mode flag, another query, or a log/count of other data) · SINK: none (no value from this input reaches it) · R6: nothing

### W04 · R4a item 6 of anchor N16#1 server/services/active-execution-engine.ts:8254 (C09)
  - server/services/active-execution-engine.ts:8355 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', 'filled quantity = 0');` · ARM: none: the absent-settings path returns at server/services/active-execution-engine.ts:8255 before this line · SINK: contained (terminates at server/services/active-execution-engine.ts:8255: not reached) · R6: nothing

### W05 · R4a item 5 of anchor X4.6#1 server/services/active-execution-engine.ts:8079 (C08)
  - server/services/active-execution-engine.ts:8122 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'MAKER_MARKETABLE_DROPPED', 'maker limit ma` · ARM: none: not reached - the liveness refusal returns at :8086 · SINK: none (terminates at the :8086 return) · R6: nothing

### W06 · R4a item 18 of anchor C8.3#1 server/services/active-execution-engine.ts:8350 (C05)
  - server/services/active-execution-engine.ts:8630 `console.error('[B-SYMBOL-CLASS-IDENTITY][TRADE][STAMP_MISSING] ' + signal.symbol + ' — no valid asset-class st` · ARM: none: a console call only formats a log line; a partial book changes at most the printed quantity, never control flow · SINK: contained (terminates at server/services/active-execution-engine.ts:8630: dropped) · R6: log (server/services/active-execution-engine.ts:8630)

### W07 · R4a item 15 of anchor C8.5#3 server/services/active-execution-engine.ts:8833 (C05)
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: none: this read uses quantity, which does not depend on signalType/patternType · SINK: contained (terminates at server/services/aj19b-lifecycle-diagnostic.ts:203: out of scope, in-memory list and log) · R6: log (server/services/aj19b-lifecycle-diagnostic.ts:211)

### W08 · R4a item 40 of anchor C8.5#2 server/services/active-execution-engine.ts:8705 (C05)
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: none: this read uses actualEntryPrice / _carriedStop / _carriedTarget, which does not depend on signalType/patternType · SINK: server/services/active-execution-engine.ts:9046 durable (active_trade_logs row) · R6: row (server/services/active-execution-engine.ts:9046)

### W09 · R4a item 6 of anchor N9#1 server/services/signal-orchestrator.ts:2315 (C08)
  - server/services/signal-orchestrator.ts:2781 `endEntryGateScan(entryGateScan, scanOutcome);` · ARM: P: finally passes the refusal outcome to endEntryGateScan · SINK: entry-gate-evidence.ts:244 durable (only when a scan scope exists, :231-:233) · R6: row

### W10 · R4a item 46 of anchor C8.2#2 server/services/active-execution-engine.ts:8329 (C05)
  - server/services/active-execution-engine.ts:9168 `console.error(`[DB] trade_insert_err {symbol:${signal.symbol}, error:${err.message}}`);` · ARM: none: a console call only formats a log line, and it is unreachable once the site returns at server/services/active-execution-engine.ts:8331 · SINK: contained (terminates at server/services/active-execution-engine.ts:9168: dropped) · R6: log (server/services/active-execution-engine.ts:9168)

### W11 · R4b item 4 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
  - _noTriggerRefusals read server/services/active-execution-engine.ts:4743 `const _evalResidual = this._exitEvalInvoked - this._noTriggerRefusals - this._exitEvalNoHit - this._exitEvalHi` · ARM: none: the refusal is subtracted from invoked, so the partition still closes · SINK: contained (terminates at server/services/active-execution-engine.ts:4744: compared, dropped) · R6: log server/services/active-execution-engine.ts:4745 only if residual is non-zero

### W12 · R4b item 9 of anchor C1.1#2 server/services/fx5-scanner.ts:1806 (C01)
  - liveCycleCount binding write server/services/fx5-scanner.ts:290 `private liveCycleCount: number = 0;` · ARM: none: field initializer at construction · SINK: contained (terminates at server/services/fx5-scanner.ts:290: out of scope) · R6: nothing

### W13 · R4b item 16 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
  - _venueMarkNonFinite binding write server/services/active-execution-engine.ts:4955 `private _venueMarkNonFinite = 0;` · ARM: none: field state written or read apart from the TEC evaluation that throws · SINK: contained (terminates at server/services/active-execution-engine.ts:4955: in-memory state or status read) · R6: nothing

### W14 · R4b item 46 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
  - lastExitChecks read server/services/active-execution-engine.ts:2311 `return { mode: this.mode, isRunning: this.isRunning, lastCycleAt: this.lastCycleAt, // Phase 8.8.3-I7-PM-FOCUS` · ARM: none: read-back of the field; the exit-check push at server/services/active-execution-engine.ts:4494 is skipped for the failing row · SINK: contained (terminates at server/services/active-execution-engine.ts:2311: in-memory state or status read) · R6: nothing

### W15 · R4b item 18 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
  - _exitEvalByClass read server/services/active-execution-engine.ts:4760 `if (this._exitEvalByClass.xstock.invoked > 0 || Object.values(_xz).some((v) => v > 0)) console.warn(`[B-XSTOCK` · ARM: none: gates and prints the size line on xstock invoked, not on refusals · SINK: contained (terminates at server/services/active-execution-engine.ts:4760: log text) · R6: log server/services/active-execution-engine.ts:4760

### W16 · R4b item 32 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
  - lastPriceTickTime read server/services/active-execution-engine.ts:2464 `const preTickTime = this.lastPriceTickTime.size;` · ARM: none: status/reset read, independent of the evaluation throw · SINK: contained (terminates at server/services/active-execution-engine.ts:2464: in-memory state or status read) · R6: nothing

### W17 · R4b item 7 of anchor C1.1#2 server/services/fx5-scanner.ts:1806 (C01)
  - paperCycleCount binding write server/services/fx5-scanner.ts:289 `private paperCycleCount: number = 0;` · ARM: none: field initializer at construction · SINK: contained (terminates at server/services/fx5-scanner.ts:289: out of scope) · R6: nothing

### W18 · R4b item 4 of anchor C1.1#2 server/services/fx5-scanner.ts:1806 (C01)
  - scanDiagnosticsHistory binding write server/services/fx5-scanner.ts:357 `this.scanDiagnosticsHistory = this.scanDiagnosticsHistory.filter( d => new Date(d.timestamp).getTime() > cutof` · ARM: P: the history lacks this cycle; the prune just runs on the older entries · SINK: contained (terminates at server/routes/vts.ts:1485: out of scope, API read only) · R6: nothing

### W19 · R4b item 17 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
  - _exitEvalByClass read server/services/active-execution-engine.ts:4760 `if (this._exitEvalByClass.xstock.invoked > 0 || Object.values(_xz).some((v) => v > 0)) console.warn(`[B-XSTOCK` · ARM: none: gates and prints the size line on xstock invoked, not on refusals · SINK: contained (terminates at server/services/active-execution-engine.ts:4760: log text) · R6: log server/services/active-execution-engine.ts:4760

### W20 · R4b item 11 of anchor C9.4#2 server/services/active-execution-engine.ts:5455 (C05)
  - _exitEvalNoMark binding write server/services/active-execution-engine.ts:4771 `this._exitEvalNoMark = 0;` · ARM: none: per-cycle reset · SINK: contained (terminates at server/services/active-execution-engine.ts:4771: overwritten) · R6: nothing
