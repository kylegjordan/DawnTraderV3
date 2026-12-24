# OBJ-5 second-reader draw · seed 202612247 · 10 per class · WIDEN of seed 202612245 x10 for R1 (prior items excluded) · population R1 723 · R2 1579 · R3 1547 · R4a 2137 · R4b 93 · R5 1660

Work from the site at the pin alone. One answer per blank.

### U01 · R1 item 3 of anchor C7.9#2 server/services/active-execution-engine.ts:8055 (C04)
## C7.9#2 server/services/active-execution-engine.ts:8055
absent input: config / book / verdict · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `if (!_gate.pass) { console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) $`
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### U02 · R1 item 2 of anchor X1.3#2 server/asset_classes/xstock_spot/scanner.ts:945 (C06)
## X1.3#2 server/asset_classes/xstock_spot/scanner.ts:945
absent input: spread / depth · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const askDepthUsd = depth?.askDepthUsd ?? -1;`
  - server/asset_classes/xstock_spot/scanner.ts:595 `await xstockOhlcCache.getOHLCDataBatch(symbolList, 15)` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___

### U03 · R1 item 14 of anchor N19#1 server/services/active-execution-engine.ts:4119 (C09)
## N19#1 server/services/active-execution-engine.ts:4119
absent input: crypto REST price fallback · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `await this._recordPriceSkip(position, _rest.reason);`
  - server/services/active-execution-engine.ts:4011 `await livePricingAdapter.getPriceWithFallback(position.symbol, _posClass, CRYPTO_EXIT_PRICE_MAX_AGE_MS)` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___

### U04 · R1 item 2 of anchor X1.4#1 server/asset_classes/xstock_spot/scanner.ts:877 (C06)
## X1.4#1 server/asset_classes/xstock_spot/scanner.ts:877
absent input: 24h volume · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const volume24hShares = enrich?.volume24hShares ?? 0;`
  - server/asset_classes/xstock_spot/scanner.ts:595 `await xstockOhlcCache.getOHLCDataBatch(symbolList, 15)` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___

### U05 · R1 item 4 of anchor C8.7#2 server/services/active-execution-engine.ts:8889 (C05)
## C8.7#2 server/services/active-execution-engine.ts:8889
absent input: ATR · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:8054 `await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### U06 · R1 item 3 of anchor C1.4#1 server/services/fx5-scanner.ts:803 (C01)
## C1.4#1 server/services/fx5-scanner.ts:803
absent input: strong-trend filter row / fields · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const strongTrendDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: stron`
  - server/services/fx5-scanner.ts:707 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___

### U07 · R1 item 5 of anchor C8.9#2 server/services/active-execution-engine.ts:8919 (C05)
## C8.9#2 server/services/active-execution-engine.ts:8919
absent input: MCE context · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:8080 `await evaluateXstockPriceLiveness(signal.symbol)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### U08 · R1 item 5 of anchor C3.14#1 server/services/signal-orchestrator.ts:1622 (C02)
## C3.14#1 server/services/signal-orchestrator.ts:1622
absent input: max holding · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the `
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___

### U09 · R1 item 16 of anchor C8.6#1 server/services/active-execution-engine.ts:8739 (C05)
## C8.6#1 server/services/active-execution-engine.ts:8739
absent input: sourcePool · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L`
  - server/services/active-execution-engine.ts:8526 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### U10 · R1 item 6 of anchor C8.5#3 server/services/active-execution-engine.ts:8833 (C05)
## C8.5#3 server/services/active-execution-engine.ts:8833
absent input: signalType / patternType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:8197 `await validatePaperOrderWithVenue({ symbol: signal.symbol, quantity, limitPrice: _b72cLimit, addOrder: (p) => ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
