# OBJ-5 second-reader draw · seed 202612248 · 10 per class · population R1 723 · R2 1579 · R3 1547 · R4a 2137 · R4b 93 · R5 1660 · R2 ONLY (reader input) · item draw over all 1,579 R2 items, agreements included, for the fresh check registered before the column re-write (R2_RERUN_METHOD.md, Langston 1585512258325455081 condition (e))

Work from the site at the pin alone. One answer per blank.

### K11 · R2 item 27 of anchor X4.11#1 server/services/active-execution-engine.ts:5895 (C08)
## X4.11#1 server/services/active-execution-engine.ts:5895
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const guardedClose = this.mode === 'paper' && position.assetClass === 'xstock_spot';`
  - server/services/active-execution-engine.ts:6740 `await import('./market-context-engine.js')` → try server/services/active-execution-engine.ts:6729, catch server/services/active-execution-engine.ts:6781 · LANDS: ___ · SINK: ___ · R6: ___

### K12 · R2 item 3 of anchor X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438 (C07)
## X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438
absent input: DI · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `laneRealDi = imfResult.metrics.DI ?? undefined;`
  - server/asset_classes/xstock_spot/eval-cycle.ts:1393 `await registerOpenVtsTrade(xOpenTrade)` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___

### K13 · R2 item 5 of anchor C3.2#1 server/services/signal-orchestrator.ts:669 (C02)
## C3.2#1 server/services/signal-orchestrator.ts:669
absent input: quote / stamp / knobs · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const _cbRefuse = (reason: string): null => { console.warn(`[8c][LEVEL_BUILD_REFUSED] ${_cbSigSym}/${strategyI`
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___

### K14 · R2 item 25 of anchor C10.3#1 server/services/active-execution-engine.ts:6072 (C06)
## C10.3#1 server/services/active-execution-engine.ts:6072
absent input: bids, flatten or outage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_closeFill = await this.orderPlacer.closeOrder({ symbol: position.symbol, side: 'sell', quantity, requestedPri`
  - server/services/active-execution-engine.ts:6837 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### K15 · R2 item 13 of anchor C2.10#2 server/services/signal-orchestrator.ts:2889 (C01)
## C2.10#2 server/services/signal-orchestrator.ts:2889
absent input: SMA length · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `const mceContext = mce.computeContext(symbol, ohlcForRegime, currentPrice, currentVolume, settings.smaLength |`
  - server/services/signal-orchestrator.ts:3487 `await this.buildSizedSignalForStrategy(rawSignal, 'pivot_shift' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___

### K16 · R2 item 11 of anchor X3.9#2 server/services/signal-orchestrator.ts:1177 (C07)
## X3.9#2 server/services/signal-orchestrator.ts:1177
absent input: DBS · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const resolvedDbsScoreAtQueue = resolveDbsScoreAtQueue( sizingContext.assetClass, fx5Data?.dbsScore, () => get`
  - server/services/signal-orchestrator.ts:2188 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/signal-orchestrator.ts:2187, catch server/services/signal-orchestrator.ts:2222 · LANDS: ___ · SINK: ___ · R6: ___

### K17 · R2 item 10 of anchor C10.5#1 server/services/active-execution-engine.ts:5989 (C06)
## C10.5#1 server/services/active-execution-engine.ts:5989
absent input: depth config / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} maker leg: `
  - server/services/active-execution-engine.ts:6120 `await getTickerWitness(position.symbol, _closeClass)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___

### K18 · R2 item 3 of anchor C8.7#2 server/services/active-execution-engine.ts:8889 (C05)
## C8.7#2 server/services/active-execution-engine.ts:8889
absent input: ATR · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:9002 `await import('./data-archive/decision-provenance.js')` → try server/services/active-execution-engine.ts:8984, catch server/services/active-execution-engine.ts:9005 · LANDS: ___ · SINK: ___ · R6: ___

### K19 · R2 item 9 of anchor C10.3#3 server/services/active-execution-engine.ts:6146 (C06)
## C10.3#3 server/services/active-execution-engine.ts:6146
absent input: bids, flatten or outage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_fillArm = 'walk';`
  - server/services/active-execution-engine.ts:6627 `await storage.closePaperXstockTrade(trade, position, close)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___

### K20 · R2 item 11 of anchor C2.1#2 server/services/signal-orchestrator.ts:2858 (C01)
## C2.1#2 server/services/signal-orchestrator.ts:2858
absent input: VN veto threshold · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `if (VolNoise > vnMaxVeto) { console.log(`[Phase13][MCE] SKIP ${symbol}: Extreme Noise veto (volNoise=${VolNois`
  - server/services/signal-orchestrator.ts:3449 `await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
