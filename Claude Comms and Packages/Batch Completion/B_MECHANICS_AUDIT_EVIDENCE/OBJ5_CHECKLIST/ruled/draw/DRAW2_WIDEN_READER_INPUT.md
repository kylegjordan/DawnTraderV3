# OBJ-5 second-reader draw · seed 202612242 · 10 per class · WIDEN of seed 20261224 x10 for R4a,R4b (prior items excluded) · population R1 723 · R2 1579 · R3 1547 · R4a 2137 · R4b 93 · R5 1660

Work from the site at the pin alone. One answer per blank.

### W01 · R4a item 3 of anchor C2.12#1 server/services/signal-orchestrator.ts:2669 (C02)
## C2.12#1 server/services/signal-orchestrator.ts:2669
absent input: consuming strategy · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `if (!consuming) { continue; }`
  - server/services/signal-orchestrator.ts:2725 `const sizedSignal = await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizing` · ARM: ___ · SINK: ___ · R6: ___

### W02 · R4a item 66 of anchor C7.9#2 server/services/active-execution-engine.ts:8055 (C04)
## C7.9#2 server/services/active-execution-engine.ts:8055
absent input: config / book / verdict · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `if (!_gate.pass) { console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) $`
  - server/services/active-execution-engine.ts:8714 `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L` · ARM: ___ · SINK: ___ · R6: ___

### W03 · R4a item 72 of anchor N1#1 server/services/fx5-scanner.ts:706 (C08)
## N1#1 server/services/fx5-scanner.ts:706
absent input: vts_quant row in passive mode · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `if (isPassiveLearningMode) { const vtsQuantRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_`
  - server/services/fx5-scanner.ts:1786 `console.log(`╚═══════════════════════════════════════════════\n`);` · ARM: ___ · SINK: ___ · R6: ___

### W04 · R4a item 6 of anchor N16#1 server/services/active-execution-engine.ts:8254 (C09)
## N16#1 server/services/active-execution-engine.ts:8254
absent input: fill economics settings · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_ECONOMICS', why);`
  - server/services/active-execution-engine.ts:8355 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', 'filled quantity = 0');` · ARM: ___ · SINK: ___ · R6: ___

### W05 · R4a item 5 of anchor X4.6#1 server/services/active-execution-engine.ts:8079 (C08)
## X4.6#1 server/services/active-execution-engine.ts:8079
absent input: liveness (snapshots / config) · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `if (_openClass === 'xstock_spot') { const _live = await evaluateXstockPriceLiveness(signal.symbol); if (!_live`
  - server/services/active-execution-engine.ts:8122 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'MAKER_MARKETABLE_DROPPED', 'maker limit ma` · ARM: ___ · SINK: ___ · R6: ___

### W06 · R4a item 18 of anchor C8.3#1 server/services/active-execution-engine.ts:8350 (C05)
## C8.3#1 server/services/active-execution-engine.ts:8350
absent input: partial book · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill`
  - server/services/active-execution-engine.ts:8630 `console.error('[B-SYMBOL-CLASS-IDENTITY][TRADE][STAMP_MISSING] ' + signal.symbol + ' — no valid asset-class st` · ARM: ___ · SINK: ___ · R6: ___

### W07 · R4a item 15 of anchor C8.5#3 server/services/active-execution-engine.ts:8833 (C05)
## C8.5#3 server/services/active-execution-engine.ts:8833
absent input: signalType / patternType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___

### W08 · R4a item 40 of anchor C8.5#2 server/services/active-execution-engine.ts:8705 (C05)
## C8.5#2 server/services/active-execution-engine.ts:8705
absent input: signalType / patternType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L`
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___

### W09 · R4a item 6 of anchor N9#1 server/services/signal-orchestrator.ts:2315 (C08)
## N9#1 server/services/signal-orchestrator.ts:2315
absent input: system context / filters / engine owner · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `scanOutcome = 'no_system_context';`
  - server/services/signal-orchestrator.ts:2781 `endEntryGateScan(entryGateScan, scanOutcome);` · ARM: ___ · SINK: ___ · R6: ___

### W10 · R4a item 46 of anchor C8.2#2 server/services/active-execution-engine.ts:8329 (C05)
## C8.2#2 server/services/active-execution-engine.ts:8329
absent input: fee row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][OPEN][FEE_UNPRICED] ${signal.symbol} class=${_openClass} — skipping t`
  - server/services/active-execution-engine.ts:9168 `console.error(`[DB] trade_insert_err {symbol:${signal.symbol}, error:${err.message}}`);` · ARM: ___ · SINK: ___ · R6: ___

### W11 · R4b item 4 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
## C9.3#2 server/services/active-execution-engine.ts:5367
absent input: bid · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `if (decision.noDecisionReason === 'no_transactable_side') { this._noTriggerRefusals++; this._exitEvalByClass[_`
  - _noTriggerRefusals read server/services/active-execution-engine.ts:4743 `const _evalResidual = this._exitEvalInvoked - this._noTriggerRefusals - this._exitEvalNoHit - this._exitEvalHi` · ARM: ___ · SINK: ___ · R6: ___

### W12 · R4b item 9 of anchor C1.1#2 server/services/fx5-scanner.ts:1806 (C01)
## C1.1#2 server/services/fx5-scanner.ts:1806
absent input: active_quant filter row · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `try { // Batch 19G: Load quant filters (primary) — backward compatible default path // B79.0n.STORAGE (2026-05`
  - liveCycleCount binding write server/services/fx5-scanner.ts:290 `private liveCycleCount: number = 0;` · ARM: ___ · SINK: ___ · R6: ___

### W13 · R4b item 16 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
## C9.8#1 server/services/active-execution-engine.ts:4722
absent input: per-class row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `try { // B-DB-UNREACHABLE-POSTURE PL-2: a position with a held outage hit is decided; it is booked on recovery`
  - _venueMarkNonFinite binding write server/services/active-execution-engine.ts:4955 `private _venueMarkNonFinite = 0;` · ARM: ___ · SINK: ___ · R6: ___

### W14 · R4b item 46 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
## C9.8#1 server/services/active-execution-engine.ts:4722
absent input: per-class row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `try { // B-DB-UNREACHABLE-POSTURE PL-2: a position with a held outage hit is decided; it is booked on recovery`
  - lastExitChecks read server/services/active-execution-engine.ts:2311 `return { mode: this.mode, isRunning: this.isRunning, lastCycleAt: this.lastCycleAt, // Phase 8.8.3-I7-PM-FOCUS` · ARM: ___ · SINK: ___ · R6: ___

### W15 · R4b item 18 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
## C9.3#2 server/services/active-execution-engine.ts:5367
absent input: bid · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `if (decision.noDecisionReason === 'no_transactable_side') { this._noTriggerRefusals++; this._exitEvalByClass[_`
  - _exitEvalByClass read server/services/active-execution-engine.ts:4760 `if (this._exitEvalByClass.xstock.invoked > 0 || Object.values(_xz).some((v) => v > 0)) console.warn(`[B-XSTOCK` · ARM: ___ · SINK: ___ · R6: ___

### W16 · R4b item 32 of anchor C9.8#1 server/services/active-execution-engine.ts:4722 (C05)
## C9.8#1 server/services/active-execution-engine.ts:4722
absent input: per-class row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `try { // B-DB-UNREACHABLE-POSTURE PL-2: a position with a held outage hit is decided; it is booked on recovery`
  - lastPriceTickTime read server/services/active-execution-engine.ts:2464 `const preTickTime = this.lastPriceTickTime.size;` · ARM: ___ · SINK: ___ · R6: ___

### W17 · R4b item 7 of anchor C1.1#2 server/services/fx5-scanner.ts:1806 (C01)
## C1.1#2 server/services/fx5-scanner.ts:1806
absent input: active_quant filter row · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `try { // Batch 19G: Load quant filters (primary) — backward compatible default path // B79.0n.STORAGE (2026-05`
  - paperCycleCount binding write server/services/fx5-scanner.ts:289 `private paperCycleCount: number = 0;` · ARM: ___ · SINK: ___ · R6: ___

### W18 · R4b item 4 of anchor C1.1#2 server/services/fx5-scanner.ts:1806 (C01)
## C1.1#2 server/services/fx5-scanner.ts:1806
absent input: active_quant filter row · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `try { // Batch 19G: Load quant filters (primary) — backward compatible default path // B79.0n.STORAGE (2026-05`
  - scanDiagnosticsHistory binding write server/services/fx5-scanner.ts:357 `this.scanDiagnosticsHistory = this.scanDiagnosticsHistory.filter( d => new Date(d.timestamp).getTime() > cutof` · ARM: ___ · SINK: ___ · R6: ___

### W19 · R4b item 17 of anchor C9.3#2 server/services/active-execution-engine.ts:5367 (C05)
## C9.3#2 server/services/active-execution-engine.ts:5367
absent input: bid · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `if (decision.noDecisionReason === 'no_transactable_side') { this._noTriggerRefusals++; this._exitEvalByClass[_`
  - _exitEvalByClass read server/services/active-execution-engine.ts:4760 `if (this._exitEvalByClass.xstock.invoked > 0 || Object.values(_xz).some((v) => v > 0)) console.warn(`[B-XSTOCK` · ARM: ___ · SINK: ___ · R6: ___

### W20 · R4b item 11 of anchor C9.4#2 server/services/active-execution-engine.ts:5455 (C05)
## C9.4#2 server/services/active-execution-engine.ts:5455
absent input: current price · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.`
  - _exitEvalNoMark binding write server/services/active-execution-engine.ts:4771 `this._exitEvalNoMark = 0;` · ARM: ___ · SINK: ___ · R6: ___
