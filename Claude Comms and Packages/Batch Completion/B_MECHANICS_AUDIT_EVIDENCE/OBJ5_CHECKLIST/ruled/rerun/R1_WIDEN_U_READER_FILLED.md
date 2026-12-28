# OBJ-5 second-reader draw · seed 202612247 · 10 per class · WIDEN of seed 202612245 x10 for R1 (prior items excluded) · population R1 723 · R2 1579 · R3 1547 · R4a 2137 · R4b 93 · R5 1660

Work from the site at the pin alone. One answer per blank.
### U01 · R1 item 3 of anchor C7.9#2 server/services/active-execution-engine.ts:8055 (C04)
## C7.9#2 server/services/active-execution-engine.ts:8055
absent input: config / book / verdict · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `if (!_gate.pass) { console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) $`
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: T → R3 | R: processSignal's catch logs, records openFailed 'OTHER' and returns {opened:false, stage:'OTHER', reason:'processSignal error: ...'} (server/services/active-execution-engine.ts:9509-9515). The EV_REJECT count at server/services/active-execution-engine.ts:7989 and the typed EV_REJECT return at server/services/active-execution-engine.ts:7990 are not reached · SINK: server/services/active-execution-engine.ts:7422 (classifyOpenOutcome branches on opened/stage/reason, server/services/promotion-outcome-class.ts:148-153) decision; durable writes follow at server/services/active-execution-engine.ts:7428 (finalizePromotion) and server/services/active-execution-engine.ts:7437 (attempt row, server/services/active-execution-engine.ts:585) · R6: log (server/services/active-execution-engine.ts:9510; server/services/rtb-metrics-service.ts:260) + counter (server/services/rtb-metrics-service.ts:245-246) + row (server/services/active-execution-engine.ts:585, server/storage.ts:4714)
R4 out-of-function: not enumerated
Cannot see: nothing further

### U02 · R1 item 2 of anchor X1.3#2 server/asset_classes/xstock_spot/scanner.ts:945 (C06)
## X1.3#2 server/asset_classes/xstock_spot/scanner.ts:945
absent input: spread / depth · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const askDepthUsd = depth?.askDepthUsd ?? -1;`
  - server/asset_classes/xstock_spot/scanner.ts:595 `await xstockOhlcCache.getOHLCDataBatch(symbolList, 15)` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: P: the call chain has no catch of its own on the 15-min path (server/services/xstock-ohlc-cache.ts:337-371), so the throw lands in runCycle's catch, which records lastError/errorCount, logs and ends the cycle with a normal void return (server/asset_classes/xstock_spot/scanner.ts:1156-1161) · SINK: contained (terminates at server/asset_classes/xstock_spot/scanner.ts:1157-1160: the error is held only in scanner diag fields, shown by server/routes.ts:7171-7177 and 7889-7893; no durable write or decision input; the rest of the cycle is not run: dropped) · R6: log (server/asset_classes/xstock_spot/scanner.ts:1161) + counter (server/asset_classes/xstock_spot/scanner.ts:1160; lastError/lastErrorAt at server/asset_classes/xstock_spot/scanner.ts:1158-1159)
R4 out-of-function: not enumerated
Cannot see: nothing further

### U03 · R1 item 14 of anchor N19#1 server/services/active-execution-engine.ts:4119 (C09)
## N19#1 server/services/active-execution-engine.ts:4119
absent input: crypto REST price fallback · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `await this._recordPriceSkip(position, _rest.reason);`
  - server/services/active-execution-engine.ts:4011 `await livePricingAdapter.getPriceWithFallback(position.symbol, _posClass, CRYPTO_EXIT_PRICE_MAX_AGE_MS)` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: P: partly self-catching, both arms. (a) Venue read fails: fetchPrice catches, logs and continues (server/services/live-pricing-adapter.ts:678-679), so getPriceWithFallback returns what a normal arm returns: the existing cached entry with its own source tag, or null if there is none (server/services/live-pricing-adapter.ts:1497-1533); the outer REST_FALLBACK_ERROR catch at server/services/live-pricing-adapter.ts:1516 is not reached by this. P: (b) a throw from the unguarded part of the callee (key build, server/services/live-pricing-adapter.ts:1443-1445, 1163; not shown to be possible with the validated class) lands in the per-position catch, which logs and goes to the next position (server/services/active-execution-engine.ts:4722-4723) · SINK: (a) server/services/active-execution-engine.ts:4044 (_venueMarkOk venue-mark test, then the age judgement at server/services/active-execution-engine.ts:4047) decision; (b) contained (terminates at server/services/active-execution-engine.ts:4723: this position's evaluation this tick is dropped) · R6: (a) log (server/services/live-pricing-adapter.ts:679; server/services/live-pricing-adapter.ts:1432; server/services/active-execution-engine.ts:4057 when age-refused) + counter (server/services/live-pricing-adapter.ts:1420-1430); (b) log (server/services/active-execution-engine.ts:4723)
R4 out-of-function: not enumerated
Cannot see: whether assetSymbolKey can throw for a stored symbol (arm b)

### U04 · R1 item 2 of anchor X1.4#1 server/asset_classes/xstock_spot/scanner.ts:877 (C06)
## X1.4#1 server/asset_classes/xstock_spot/scanner.ts:877
absent input: 24h volume · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const volume24hShares = enrich?.volume24hShares ?? 0;`
  - server/asset_classes/xstock_spot/scanner.ts:595 `await xstockOhlcCache.getOHLCDataBatch(symbolList, 15)` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: P: the call chain has no catch of its own on the 15-min path (server/services/xstock-ohlc-cache.ts:337-371), so the throw lands in runCycle's catch, which records lastError/errorCount, logs and ends the cycle with a normal void return (server/asset_classes/xstock_spot/scanner.ts:1156-1161) · SINK: contained (terminates at server/asset_classes/xstock_spot/scanner.ts:1157-1160: the error is held only in scanner diag fields, shown by server/routes.ts:7171-7177 and 7889-7893; no durable write or decision input; the rest of the cycle is not run: dropped) · R6: log (server/asset_classes/xstock_spot/scanner.ts:1161) + counter (server/asset_classes/xstock_spot/scanner.ts:1160; lastError/lastErrorAt at server/asset_classes/xstock_spot/scanner.ts:1158-1159)
R4 out-of-function: not enumerated
Cannot see: nothing further

### U05 · R1 item 4 of anchor C8.7#2 server/services/active-execution-engine.ts:8889 (C05)
## C8.7#2 server/services/active-execution-engine.ts:8889
absent input: ATR · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:8054 `await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity)` → none to function boundary · LANDS: P: partly self-catching. (a) Config read throws: resolver returns null (server/services/execution/depth-gate-config.ts:88-95), gate returns depth_gate_config_missing (server/services/active-execution-engine.ts:1178), identical to the missing-keys arm. P: (b) xStock depth query throws: null (server/services/execution/depth-source.ts:209-211), gate refuses no_book, identical to the no-row arm (server/services/execution/depth-source.ts:149). P: (c) yardstick read throws: read_failed (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:62-63), gate logs NOT JUDGED and continues to a normal pass (server/services/active-execution-engine.ts:1309-1315). T → R3 | R: processSignal's catch logs, records openFailed 'OTHER' and returns {opened:false, stage:'OTHER', reason:'processSignal error: ...'} (server/services/active-execution-engine.ts:9509-9515): (d) any throw not caught inside the callee (server/services/active-execution-engine.ts:1172-1317 has no catch of its own over these calls) · SINK: (a)-(c) server/services/active-execution-engine.ts:8055 (if (!_gate.pass)) decision; (d) server/services/active-execution-engine.ts:7422 (classifyOpenOutcome branches on opened/stage/reason, server/services/promotion-outcome-class.ts:148-153) decision; durable writes follow at server/services/active-execution-engine.ts:7428 (finalizePromotion) and server/services/active-execution-engine.ts:7437 (attempt row, server/services/active-execution-engine.ts:585) · R6: (a) log (server/services/execution/depth-gate-config.ts:90; server/services/active-execution-engine.ts:8056) + counter (server/services/active-execution-engine.ts:8057; server/services/rtb-metrics-service.ts:245-246) + row (server/services/active-execution-engine.ts:585); (b) log (server/services/execution/depth-source.ts:210; server/services/active-execution-engine.ts:8056) + counter (server/services/active-execution-engine.ts:8057; server/services/rtb-metrics-service.ts:245-246) + row (server/services/active-execution-engine.ts:585); (c) log (server/services/active-execution-engine.ts:1310); (d) log (server/services/active-execution-engine.ts:9510; server/services/rtb-metrics-service.ts:260) + counter (server/services/rtb-metrics-service.ts:245-246) + row (server/services/active-execution-engine.ts:585, server/storage.ts:4714)
R4 out-of-function: not enumerated
Cannot see: whether any synchronous callee can actually throw on arm (d)

### U06 · R1 item 3 of anchor C1.4#1 server/services/fx5-scanner.ts:803 (C01)
## C1.4#1 server/services/fx5-scanner.ts:803
absent input: strong-trend filter row / fields · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const strongTrendDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: stron`
  - server/services/fx5-scanner.ts:707 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: P: scanMode's catch logs and returns null (server/services/fx5-scanner.ts:1806-1808), the same value the normal missing-filters arm returns (server/services/fx5-scanner.ts:659-661) · SINK: contained (terminates at server/services/fx5-scanner.ts:581 / server/services/fx5-scanner.ts:586 / server/services/fx5-scanner.ts:621: every caller discards scanMode's resolved value: dropped) · R6: log (server/services/fx5-scanner.ts:1807)
R4 out-of-function: the batch update at server/services/fx5-scanner.ts:1687 sits after line 707, so an aborted cycle leaves the earlier currentBatch in place for getCurrentScanBatch readers (server/services/fx5-scanner.ts:1843-1845); readers not enumerated
Cannot see: nothing further

### U07 · R1 item 5 of anchor C8.9#2 server/services/active-execution-engine.ts:8919 (C05)
## C8.9#2 server/services/active-execution-engine.ts:8919
absent input: MCE context · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:8080 `await evaluateXstockPriceLiveness(signal.symbol)` → none to function boundary · LANDS: R: self-catching (xStock only). A stats-read throw returns {live:false, liveness_timeout | liveness_query_error} (server/asset_classes/xstock_spot/price-liveness.ts:233-239) and any other throw returns liveness_error (server/asset_classes/xstock_spot/price-liveness.ts:242-244); the engine refuses the open with stage LIVENESS_GATE (server/services/active-execution-engine.ts:8081-8087). P: a config-read throw is turned into null by the resolver (server/asset_classes/xstock_spot/price-liveness.ts:132-137) and returns liveness_config_missing (server/asset_classes/xstock_spot/price-liveness.ts:228), identical to the missing-keys arm; the open is refused the same way · SINK: server/services/active-execution-engine.ts:8081 (if (!_live.live)) decision; durable attempt row after it (server/services/active-execution-engine.ts:7437, server/services/active-execution-engine.ts:585) · R6: log (server/asset_classes/xstock_spot/price-liveness.ts:236, server/asset_classes/xstock_spot/price-liveness.ts:243 or server/asset_classes/xstock_spot/price-liveness.ts:133; server/services/active-execution-engine.ts:8082) + counter (server/services/active-execution-engine.ts:8083-8084; server/services/rtb-metrics-service.ts:245-246) + row (server/services/active-execution-engine.ts:585)
R4 out-of-function: not enumerated
Cannot see: nothing further

### U08 · R1 item 5 of anchor C3.14#1 server/services/signal-orchestrator.ts:1622 (C02)
## C3.14#1 server/services/signal-orchestrator.ts:1622
absent input: max holding · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the `
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: P: the catch logs and continues with _exploAdmit still null, the same value as a normal non-admit (server/services/signal-orchestrator.ts:1424-1426); checkExplorationAdmit has no catch of its own (server/services/execution/exploration-lane.ts:165-222) · SINK: server/services/signal-orchestrator.ts:1429 (if (!sqeResult.passed && !_exploAdmit)) decision; the refusal archive follows (server/services/signal-orchestrator.ts:1440) · R6: log (server/services/signal-orchestrator.ts:1425; server/services/signal-orchestrator.ts:1430) + row (server/services/signal-orchestrator.ts:1440, refusal archive capture)
R4 out-of-function: not enumerated
Cannot see: nothing further

### U09 · R1 item 16 of anchor C8.6#1 server/services/active-execution-engine.ts:8739 (C05)
## C8.6#1 server/services/active-execution-engine.ts:8739
absent input: sourcePool · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L`
  - server/services/active-execution-engine.ts:8526 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: T → R3 | R: processSignal's catch logs, records openFailed 'OTHER' and returns {opened:false, stage:'OTHER', reason:'processSignal error: ...'} (server/services/active-execution-engine.ts:9509-9515). The duplicate-position guard (server/services/active-execution-engine.ts:8529-8531) and everything after it is not reached · SINK: server/services/active-execution-engine.ts:7422 (classifyOpenOutcome branches on opened/stage/reason, server/services/promotion-outcome-class.ts:148-153) decision; durable writes follow at server/services/active-execution-engine.ts:7428 (finalizePromotion) and server/services/active-execution-engine.ts:7437 (attempt row, server/services/active-execution-engine.ts:585) · R6: log (server/services/active-execution-engine.ts:9510; server/services/rtb-metrics-service.ts:260) + counter (server/services/rtb-metrics-service.ts:245-246) + row (server/services/active-execution-engine.ts:585, server/storage.ts:4714)
R4 out-of-function: not enumerated
Cannot see: nothing further

### U10 · R1 item 6 of anchor C8.5#3 server/services/active-execution-engine.ts:8833 (C05)
## C8.5#3 server/services/active-execution-engine.ts:8833
absent input: signalType / patternType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:8197 `await validatePaperOrderWithVenue({ symbol: signal.symbol, quantity, limitPrice: _b72cLimit, addOrder: (p) => ` → none to function boundary · LANDS: R: self-catching. A venue-definitive error from addOrder returns {outcome:'rejected'} (server/services/execution/venue-validate.ts:152-155) and the engine refuses with stage VALIDATE_REJECTED (server/services/active-execution-engine.ts:8203-8206). P: a timeout, transport, ambiguous or unknown-code error returns {outcome:'skipped'} (server/services/execution/venue-validate.ts:152-156, classified at server/services/execution/venue-validate.ts:75-96), the same shape as the normal no-pair-mapping arm (server/services/execution/venue-validate.ts:124-125); the engine counts it and continues to the fill (server/services/active-execution-engine.ts:8208-8210) · SINK: server/services/active-execution-engine.ts:8203 (test of _venueCheck.outcome) decision; on the rejected arm a durable attempt row follows (server/services/active-execution-engine.ts:7437, server/services/active-execution-engine.ts:585) · R6: rejected: log (server/services/active-execution-engine.ts:8204; server/services/rtb-metrics-service.ts:260) + counter (server/services/rtb-metrics-service.ts:245-246) + row (server/services/active-execution-engine.ts:585); skipped: log + counter (server/services/rtb-metrics-service.ts:272-275)
R4 out-of-function: not enumerated
Cannot see: nothing further
