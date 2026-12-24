# OBJ-5 second-reader draw · seed 202612245 · 10 per class · population R1 723 · R2 1579 · R3 1547 · R4a 2137 · R4b 93 · R5 1660 · R1 ONLY (reader input) · item draw over all 723 R1 items for the re-run's own check (R1_RERUN_METHOD.md)

### Z01 · R1 item 3 of anchor C3.10#3 server/services/signal-orchestrator.ts:1701 (C02)
## C3.10#3 server/services/signal-orchestrator.ts:1701
absent input: FX5 DI / DBS / volume · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS`
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### Z02 · R1 item 6 of anchor C8.3#1 server/services/active-execution-engine.ts:8350 (C05)
## C8.3#1 server/services/active-execution-engine.ts:8350
absent input: partial book · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill`
  - server/services/active-execution-engine.ts:8197 `await validatePaperOrderWithVenue({ symbol: signal.symbol, quantity, limitPrice: _b72cLimit, addOrder: (p) => ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### Z03 · R1 item 1 of anchor N21#1 server/asset_classes/xstock_spot/scanner.ts:892 (C09)
## N21#1 server/asset_classes/xstock_spot/scanner.ts:892
absent input: depth for DBS weight · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const dbsWeight = (depthInfo && depthInfo.askDepthUsd > 0 && depthInfo.bidDepthUsd > 0) ? Math.min(depthInfo.a`
  - server/asset_classes/xstock_spot/scanner.ts:581 `await import('../../services/xstock-ohlc-cache.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___

### Z04 · R1 item 19 of anchor C8.7#2 server/services/active-execution-engine.ts:8889 (C05)
## C8.7#2 server/services/active-execution-engine.ts:8889
absent input: ATR · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:8662 `await getRatioStampInputs(this.mode as 'paper' | 'live')` → try server/services/active-execution-engine.ts:8660, catch server/services/active-execution-engine.ts:8670 · LANDS: ___ · SINK: ___ · R6: ___

### Z05 · R1 item 3 of anchor C8.9#2 server/services/active-execution-engine.ts:8919 (C05)
## C8.9#2 server/services/active-execution-engine.ts:8919
absent input: MCE context · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### Z06 · R1 item 8 of anchor C8.5#2 server/services/active-execution-engine.ts:8705 (C05)
## C8.5#2 server/services/active-execution-engine.ts:8705
absent input: signalType / patternType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L`
  - server/services/active-execution-engine.ts:8275 `await this._refuseFillEconomics(signal, _openClass, 'maker', _b72cLimit, _feM, _fillEconRec)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### Z07 · R1 item 28 of anchor C10.9#3 server/services/active-execution-engine.ts:6958 (C06)
## C10.9#3 server/services/active-execution-engine.ts:6958
absent input: strategyName · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `eventBus.emitTradeClosed({ mode: this.mode, symbol: position.symbol, strategy: position.strategyName || 'unkno`
  - server/services/active-execution-engine.ts:6789 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### Z08 · R1 item 1 of anchor C1.6#1 server/services/fx5-scanner.ts:1335 (C01)
## C1.6#1 server/services/fx5-scanner.ts:1335
absent input: LQ / VolNoise / DI · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const lq = s.LQ ?? 0;`
  - server/services/fx5-scanner.ts:658 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'active_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___

### Z09 · R1 item 2 of anchor C8.1#1 server/services/active-execution-engine.ts:8334 (C05)
## C8.1#1 server/services/active-execution-engine.ts:8334
absent input: ask book · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_REJECTED] ${signal.symbol} reason=${_openFill.reason} —`
  - server/services/active-execution-engine.ts:7744 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → try server/services/active-execution-engine.ts:7743, catch server/services/active-execution-engine.ts:7755 · LANDS: ___ · SINK: ___ · R6: ___

### Z10 · R1 item 15 of anchor C10.10#1 server/services/active-execution-engine.ts:6627 (C06)
## C10.10#1 server/services/active-execution-engine.ts:6627
absent input: row update · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const result = await storage.closePaperXstockTrade(trade, position, close);`
  - server/services/active-execution-engine.ts:6215 `await this._refuseUnresolvedRecord(position, _rec.why, 'was due to close')` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

