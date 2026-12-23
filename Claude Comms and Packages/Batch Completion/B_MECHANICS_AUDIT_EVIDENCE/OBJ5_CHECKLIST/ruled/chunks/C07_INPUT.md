# OBJ-5 checklists · PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · TS 5.6.3 · program 1469 files · rows 220 · unmatched sites-file lines 0 · not in the program 0

CHUNK C07 · RULED rows 13 · anchors 22 · blank slots 1338
Rows (id · absent input · asset class):
- X2.2 · DBS in indicators · xStock
- X2.3 · macro modifier · xStock
- X2.5 · DI · xStock
- X2.6 · no strategies · xStock
- X2.7 · DNA fields · xStock
- X2.9 · ATR · xStock
- X2.10 · measured spread · xStock
- X3.1 · engine / class gate / orchestrator · xStock
- X3.2 · fill-safety config · xStock
- X3.4 · confidence · xStock
- X3.5 · strategy · xStock
- X3.7 · atr · xStock
- X3.9 · DBS · xStock

## X2.2#1 server/asset_classes/xstock_spot/detect-indicators.ts:31
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildXstockDetectIndicators @ server/asset_classes/xstock_spot/detect-indicators.ts:25
site: `return { ...mceIndicators, dbsScore: propagatedDbs?.score, dbsCategory: propagatedDbs?.category, dbsSlope: pro`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/eval-cycle.ts:77 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:427 value used · try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___
  - server/tests/unit/b-xstock-dbs-to-strategies.test.ts:29 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-xstock-dbs-to-strategies.test.ts:50 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-xstock-dbs-to-strategies.test.ts:57 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-xstock-dbs-to-strategies.test.ts:63 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-xstock-dbs-to-strategies.test.ts:69 value used [test] · none to function boundary · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/detect-indicators.ts:29 return `return { ...mceIndicators, dbsScore: propagatedDbs?.score, dbsCategory: propagatedDbs?.category, dbsSlope: pro` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/detect-indicators.ts:35 fallthrough to function end `` · ARM: ___ · R6: ___

## X2.3#1 server/services/market-context-engine.ts:1351
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `const v = getCachedConstant<number>('mce_config', 'macro_modifier', { exchange: '*', assetClass, regime: '*', `
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/market-context-engine.ts:1368 `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1389 `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1396 `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1421 `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/vts-runner.ts:1680 value used · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:5875 value used · try server/services/vts-runner.ts:5813, catch server/services/vts-runner.ts:6394 · LANDS: ___
  - server/services/signal-orchestrator.ts:2585 value used · try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___
  - server/services/signal-orchestrator.ts:2889 value used · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:416 value used · try server/asset_classes/xstock_spot/eval-cycle.ts:415, catch server/asset_classes/xstock_spot/eval-cycle.ts:417 · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass.test.ts:59 returned to its caller [test] · none to function boundary · LANDS: ___
**R4a forward reads** of v (reader: arm changed, first sink)
  - server/services/market-context-engine.ts:1357 `macroModifierValue = typeof v === 'number' && Number.isFinite(v) ? v : 1.0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1357 `macroModifierValue = typeof v === 'number' && Number.isFinite(v) ? v : 1.0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1357 `macroModifierValue = typeof v === 'number' && Number.isFinite(v) ? v : 1.0;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/market-context-engine.ts:1368 throw `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1389 throw `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1396 throw `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1421 throw `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1602 return `return context;` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1603 fallthrough to function end `` · ARM: ___ · R6: ___

## X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `laneRealDi = imfResult.metrics.DI ?? undefined;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/asset_classes/xstock_spot/eval-cycle.ts:381 `await evaluateXstockGlobalFilter(symbol, ohlc, lastPrice, volume24h, mode, configs?.globalQuant, bidAskSpreadP` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:437 `await evaluateXstockFamilyIMF(symbol, ohlc, mode, configs?.families, askDepthUsd)` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/eval-cycle.ts:654 `await import('../../services/data-archive/signal-eval-archiver.js')` → try server/asset_classes/xstock_spot/eval-cycle.ts:653, catch server/asset_classes/xstock_spot/eval-cycle.ts:670 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:723 `await import('../../services/data-archive/signal-eval-archiver.js')` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1393 `await registerOpenVtsTrade(xOpenTrade)` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1412 `await resolveCorrelationInputs(ASSET_CLASS, ohlc, pcCfg)` → try server/asset_classes/xstock_spot/eval-cycle.ts:1403, catch server/asset_classes/xstock_spot/eval-cycle.ts:1435 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1481 `await maybeOpenTwin({ chosenTradeId: tradeId, decisionChosenMode: _xPolicyDecision.chosenMode, entryFillPolicy` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/scanner.ts:753 reference, not a call (passed or stored) · try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___
**R4a forward reads** of laneRealDi (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/eval-cycle.ts:834 `const DI = laneRealDi;` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1234 `const xOpenTrade = { symbol, assetClass: ASSET_CLASS, // P19-B7.2d (#434): the maker/taker decision + B7.2c pe` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/eval-cycle.ts:485 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:511 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:530 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:545 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:615 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:671 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:695 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:812 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:891 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:930 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:984 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1032 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1087 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1127 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1136 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1152 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1159 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1168 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1174 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1201 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1500 fallthrough to function end `` · ARM: ___ · R6: ___

## X2.5#2 server/asset_classes/xstock_spot/eval-cycle.ts:834
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `const DI = laneRealDi;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/asset_classes/xstock_spot/eval-cycle.ts:381 `await evaluateXstockGlobalFilter(symbol, ohlc, lastPrice, volume24h, mode, configs?.globalQuant, bidAskSpreadP` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:384 `await evaluateXstockPatternFilter(symbol, ohlc, lastPrice, volume24h, mode, configs?.pattern, bidAskSpreadPct,` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:437 `await evaluateXstockFamilyIMF(symbol, ohlc, mode, configs?.families, askDepthUsd)` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:654 `await import('../../services/data-archive/signal-eval-archiver.js')` → try server/asset_classes/xstock_spot/eval-cycle.ts:653, catch server/asset_classes/xstock_spot/eval-cycle.ts:670 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:723 `await import('../../services/data-archive/signal-eval-archiver.js')` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/eval-cycle.ts:1393 `await registerOpenVtsTrade(xOpenTrade)` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1412 `await resolveCorrelationInputs(ASSET_CLASS, ohlc, pcCfg)` → try server/asset_classes/xstock_spot/eval-cycle.ts:1403, catch server/asset_classes/xstock_spot/eval-cycle.ts:1435 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1481 `await maybeOpenTwin({ chosenTradeId: tradeId, decisionChosenMode: _xPolicyDecision.chosenMode, entryFillPolicy` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/scanner.ts:753 reference, not a call (passed or stored) · try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___
**R4a forward reads** of DI (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/eval-cycle.ts:872 `_xMtDecision = decideMakerTaker({ entryPrice, // B-PRICE-SIDE-BY-JOB: declared EXPLICITLY rather than defaulte` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1235 `const xOpenTrade = { symbol, assetClass: ASSET_CLASS, // P19-B7.2d (#434): the maker/taker decision + B7.2c pe` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/eval-cycle.ts:891 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:930 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:984 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1032 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1087 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1127 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1136 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1152 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1159 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1168 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1174 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1201 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1500 fallthrough to function end `` · ARM: ___ · R6: ___

## X2.5#3 server/asset_classes/xstock_spot/eval-cycle.ts:1234
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `const xOpenTrade = { symbol, assetClass: ASSET_CLASS, // P19-B7.2d (#434): the maker/taker decision + B7.2c pe`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/asset_classes/xstock_spot/eval-cycle.ts:381 `await evaluateXstockGlobalFilter(symbol, ohlc, lastPrice, volume24h, mode, configs?.globalQuant, bidAskSpreadP` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:384 `await evaluateXstockPatternFilter(symbol, ohlc, lastPrice, volume24h, mode, configs?.pattern, bidAskSpreadPct,` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:437 `await evaluateXstockFamilyIMF(symbol, ohlc, mode, configs?.families, askDepthUsd)` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:654 `await import('../../services/data-archive/signal-eval-archiver.js')` → try server/asset_classes/xstock_spot/eval-cycle.ts:653, catch server/asset_classes/xstock_spot/eval-cycle.ts:670 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:723 `await import('../../services/data-archive/signal-eval-archiver.js')` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/eval-cycle.ts:1393 `await registerOpenVtsTrade(xOpenTrade)` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1412 `await resolveCorrelationInputs(ASSET_CLASS, ohlc, pcCfg)` → try server/asset_classes/xstock_spot/eval-cycle.ts:1403, catch server/asset_classes/xstock_spot/eval-cycle.ts:1435 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1481 `await maybeOpenTwin({ chosenTradeId: tradeId, decisionChosenMode: _xPolicyDecision.chosenMode, entryFillPolicy` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/scanner.ts:753 reference, not a call (passed or stored) · try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___
**R4a forward reads** of xOpenTrade (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/eval-cycle.ts:1341 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1342 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1343 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1344 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1345 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1347 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1348 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1349 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1363 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1365 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1368 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1369 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1370 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1371 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1375 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1383 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1393 `const tradeId = await registerOpenVtsTrade(xOpenTrade);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/eval-cycle.ts:1500 fallthrough to function end `` · ARM: ___ · R6: ___

## X2.6#1 server/asset_classes/xstock_spot/eval-cycle.ts:509
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `if (regimeStrategies.length === 0) { console.log(`[B79.0m.b2][EVAL] ${symbol} regime=${regime} — no strategies`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/asset_classes/xstock_spot/eval-cycle.ts:381 `await evaluateXstockGlobalFilter(symbol, ohlc, lastPrice, volume24h, mode, configs?.globalQuant, bidAskSpreadP` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:384 `await evaluateXstockPatternFilter(symbol, ohlc, lastPrice, volume24h, mode, configs?.pattern, bidAskSpreadPct,` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:437 `await evaluateXstockFamilyIMF(symbol, ohlc, mode, configs?.families, askDepthUsd)` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/eval-cycle.ts:654 `await import('../../services/data-archive/signal-eval-archiver.js')` → try server/asset_classes/xstock_spot/eval-cycle.ts:653, catch server/asset_classes/xstock_spot/eval-cycle.ts:670 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:723 `await import('../../services/data-archive/signal-eval-archiver.js')` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1393 `await registerOpenVtsTrade(xOpenTrade)` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1412 `await resolveCorrelationInputs(ASSET_CLASS, ohlc, pcCfg)` → try server/asset_classes/xstock_spot/eval-cycle.ts:1403, catch server/asset_classes/xstock_spot/eval-cycle.ts:1435 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1481 `await maybeOpenTwin({ chosenTradeId: tradeId, decisionChosenMode: _xPolicyDecision.chosenMode, entryFillPolicy` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/scanner.ts:753 reference, not a call (passed or stored) · try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___
**R4a forward reads** of console, regimeStrategies (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/eval-cycle.ts:525 `for (const stratDef of regimeStrategies) { const strategyKey = stratDef.strategyKey; // Asset-class gate (DB-d` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:614 `console.warn(`[B79.0m.b2][EVAL_DETECT_FAIL] ${symbol}/${strategyKey} lane=${lane.sourcePool}: ${detectErr inst` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:767 `console.error( // ⛔ NAME THE BUCKET, DO NOT ENUMERATE IT — see the twin at vts-runner. `[F-G-1][VTS_GRID_WIRIN` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:787 `console.log(`[reorg-B3.3x][VTS][TAG_NO_DROP] ${symbol}/${strategyKey} would-gate=${_b3x.reason} rr=${_b3x.rr.t` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:791 `console.error(`[reorg-B2][TARGET_GATE][VTS][INVALID_ATR] ${symbol}/${strategyKey} — ATR unavailable (mceContex` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:890 `console.warn(`[B79.0m.b2][EVAL_KERNEL_FAIL] ${symbol}/${strategyKey} lane=${lane.sourcePool}: ${kernelErr inst` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:932 `console.log(`[P19-B7.2b][VTS][MAKER_TAKER] ${symbol}/${strategyKey}: chose ${_xPolicyDecision.chosenMode} poli` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1053 `console.log(`[P19-B7.2c][VTS][MARKETABLE_TAKER_FALLBACK] ${symbol}/${strategyKey} (xstock_spot): maker limit $` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1055 `console.log(`[P19-B7.2c][VTS][MAKER_MARKETABLE_DROPPED] ${symbol}/${strategyKey} (xstock_spot): maker limit ${` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1092 `console.log(`[8a-P4c][VTS][MAKER_RESTED] ${symbol}/${strategyKey} (xstock_spot): limit=${entryPrice} ask=${_xE` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1184 `console.warn(`[#1250][VTS][LEVEL_SPEC_INCONSISTENT] ${symbol} strategy=${strategyKey} legs=${_xRb.inconsistent` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1414 `console.warn(`[B-XSTOCK-CORRELATION-COLLECT][SKIP] ${symbol}: ${inputs.skip}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1436 `console.warn(`[B-XSTOCK-CORRELATION-COLLECT][ERROR] ${symbol}: ${pcErr instanceof Error ? pcErr.message : pcEr` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1477 `console.log(`[B79.0m.b2][EVAL] ${symbol} (xstock_spot) regime=${regime} strategy=${strategyKey} lane=${lane.so` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1498 `console.error(`[B79.0m.b2][EVAL_PAIR_ERROR] ${symbol}:`, err instanceof Error ? err.message : err);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/eval-cycle.ts:511 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:530 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:545 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:615 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:671 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:695 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:812 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:891 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:930 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:984 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1032 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1087 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1127 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1136 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1152 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1159 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1168 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1174 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1201 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1500 fallthrough to function end `` · ARM: ___ · R6: ___

## X2.7#1 server/asset_classes/xstock_spot/eval-cycle.ts:577
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `const stratPatternInput = bestDetectedPattern ? { pattern: canonicalPatternName ?? bestDetectedPattern.pattern`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/asset_classes/xstock_spot/eval-cycle.ts:381 `await evaluateXstockGlobalFilter(symbol, ohlc, lastPrice, volume24h, mode, configs?.globalQuant, bidAskSpreadP` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:384 `await evaluateXstockPatternFilter(symbol, ohlc, lastPrice, volume24h, mode, configs?.pattern, bidAskSpreadPct,` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:437 `await evaluateXstockFamilyIMF(symbol, ohlc, mode, configs?.families, askDepthUsd)` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/eval-cycle.ts:654 `await import('../../services/data-archive/signal-eval-archiver.js')` → try server/asset_classes/xstock_spot/eval-cycle.ts:653, catch server/asset_classes/xstock_spot/eval-cycle.ts:670 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:723 `await import('../../services/data-archive/signal-eval-archiver.js')` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1393 `await registerOpenVtsTrade(xOpenTrade)` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1412 `await resolveCorrelationInputs(ASSET_CLASS, ohlc, pcCfg)` → try server/asset_classes/xstock_spot/eval-cycle.ts:1403, catch server/asset_classes/xstock_spot/eval-cycle.ts:1435 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1481 `await maybeOpenTwin({ chosenTradeId: tradeId, decisionChosenMode: _xPolicyDecision.chosenMode, entryFillPolicy` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/scanner.ts:753 reference, not a call (passed or stored) · try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___
**R4a forward reads** of stratPatternInput, Math (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/eval-cycle.ts:606 `strategySignal = callStrategyDetect( strategyKey, detectIndicators, ohlc as any, stratPatternInput as any, sym` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/eval-cycle.ts:615 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:671 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:695 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:812 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:891 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:930 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:984 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1032 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1087 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1127 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1136 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1152 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1159 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1168 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1174 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1201 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1500 fallthrough to function end `` · ARM: ___ · R6: ___

## X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `const _b3x = normalizeAndGateTarget({ entryPrice, stopPrice: stopLoss, targetPrice: takeProfit, minRR: _b3xGat`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/asset_classes/xstock_spot/eval-cycle.ts:381 `await evaluateXstockGlobalFilter(symbol, ohlc, lastPrice, volume24h, mode, configs?.globalQuant, bidAskSpreadP` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:384 `await evaluateXstockPatternFilter(symbol, ohlc, lastPrice, volume24h, mode, configs?.pattern, bidAskSpreadPct,` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:437 `await evaluateXstockFamilyIMF(symbol, ohlc, mode, configs?.families, askDepthUsd)` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:654 `await import('../../services/data-archive/signal-eval-archiver.js')` → try server/asset_classes/xstock_spot/eval-cycle.ts:653, catch server/asset_classes/xstock_spot/eval-cycle.ts:670 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:723 `await import('../../services/data-archive/signal-eval-archiver.js')` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/eval-cycle.ts:1393 `await registerOpenVtsTrade(xOpenTrade)` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1412 `await resolveCorrelationInputs(ASSET_CLASS, ohlc, pcCfg)` → try server/asset_classes/xstock_spot/eval-cycle.ts:1403, catch server/asset_classes/xstock_spot/eval-cycle.ts:1435 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1481 `await maybeOpenTwin({ chosenTradeId: tradeId, decisionChosenMode: _xPolicyDecision.chosenMode, entryFillPolicy` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/scanner.ts:753 reference, not a call (passed or stored) · try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___
**R4a forward reads** of _b3x (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/eval-cycle.ts:782 `if (!_b3x.ok) { if (_b3x.reason === 'rr_below_min' || _b3x.reason === 'unreachable') { // QUALITY/EV gate → TA` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:783 `if (_b3x.reason === 'rr_below_min' || _b3x.reason === 'unreachable') { // QUALITY/EV gate → TAG-AND-SIMULATE o` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:783 `if (_b3x.reason === 'rr_below_min' || _b3x.reason === 'unreachable') { // QUALITY/EV gate → TAG-AND-SIMULATE o` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:786 `vtsGateVerdict = _b3x.reason;` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:787 `console.log(`[reorg-B3.3x][VTS][TAG_NO_DROP] ${symbol}/${strategyKey} would-gate=${_b3x.reason} rr=${_b3x.rr.t` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:787 `console.log(`[reorg-B3.3x][VTS][TAG_NO_DROP] ${symbol}/${strategyKey} would-gate=${_b3x.reason} rr=${_b3x.rr.t` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:790 `if (_b3x.reason === 'invalid_atr') { console.error(`[reorg-B2][TARGET_GATE][VTS][INVALID_ATR] ${symbol}/${stra` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:797 `const _b3xNull = _b3x.reason === 'invalid_atr' ? 'target_invalid_atr' : 'target_invalid_geometry';` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:804 `archiveSignalEval({ mode: 'vts', ...archiveCommon, rejectStage: 'sqe', gateDecision: { gate: 'target_normalize` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/eval-cycle.ts:812 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:891 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:930 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:984 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1032 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1087 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1127 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1136 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1152 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1159 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1168 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1174 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1201 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1500 fallthrough to function end `` · ARM: ___ · R6: ___

## X2.10#1 server/core/math/cost-model.ts:245
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getCachedCostMetrics @ server/core/math/cost-model.ts:214
site: `if (assetClass === 'xstock_spot') { const defaults = getDefaultCostComponentsForAssetClass(assetClass, symbol)`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/math/cost-model.ts:210 value used · none to function boundary · LANDS: ___
  - server/tests/integration/cost_cache.test.ts:217 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/cost_cache.test.ts:226 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/net_expectancy.test.ts:157 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/net_expectancy.test.ts:173 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b7-2a-fee-consolidation.test.ts:53 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b7-2a-fee-consolidation.test.ts:69 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b7-2a-fee-consolidation.test.ts:104 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/core/calculations/expectancy.ts:37 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/core/calculations/expectancy.ts:584 value used · none to function boundary · LANDS: ___
  - server/services/telemetry-aggregator.ts:39 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/telemetry-aggregator.ts:1023 value used · none to function boundary · LANDS: ___
  - server/services/fill-econ-inputs.ts:9 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/fill-econ-inputs.ts:42 value used · none to function boundary · LANDS: ___
  - server/services/vts-service.ts:30 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/trailing-exit-controller.ts:27 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/trailing-exit-controller.ts:1124 value used · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:85 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/vts-runner.ts:2168 value used · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:5291 value used · try server/services/vts-runner.ts:5287, catch server/services/vts-runner.ts:5293 · LANDS: ___
  - server/core/rtb/ready_to_buy_service.ts:77 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/core/rtb/ready_to_buy_service.ts:801 reference, not a call (passed or stored) · none to function boundary · LANDS: ___
  - server/core/rtb/ready_to_buy_service.ts:815 value used · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:203 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/signal-orchestrator.ts:1209 value used · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:2237 value used · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:3740 value used · none to function boundary · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:95 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:819 value used · try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___
  - server/tests/unit/b45-fee-model.test.ts:26 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b45-fee-model.test.ts:102 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b5-amr-body.test.ts:70 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b5-amr-body.test.ts:235 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b5-amr-body.test.ts:241 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass-getcachedcostmetrics.test.ts:20 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass-getcachedcostmetrics.test.ts:34 returned to its caller [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass-getcachedcostmetrics.test.ts:41 returned to its caller [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass-getcachedcostmetrics.test.ts:49 value used [test] · none to function boundary · LANDS: ___
**R4a forward reads** of defaults, measured, assetClass (reader: arm changed, first sink)
  - server/core/math/cost-model.ts:253 `return getDefaultCostComponentsForAssetClass(assetClass, symbol);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/math/cost-model.ts:249 return `return { ...defaults, spread: measured, spreadSource: 'measured' };` · ARM: ___ · R6: ___
  - server/core/math/cost-model.ts:251 return `return { ...defaults, spreadSource: 'static_fallback' };` · ARM: ___ · R6: ___
  - server/core/math/cost-model.ts:253 return `return getDefaultCostComponentsForAssetClass(assetClass, symbol);` · ARM: ___ · R6: ___
  - server/core/math/cost-model.ts:254 fallthrough to function end `` · ARM: ___ · R6: ___

## X3.1#1 server/asset_classes/xstock_spot/active-dispatch.ts:175
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `_dormantSkips++;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/active-dispatch.ts:201 `await resolveXstockFillSafetyConfig()` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:224 `await raiseColdTickFillAlert(input.symbol, safety.activeFillMaxAgeMs)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:227 `await raiseStaleFillAlert(input.symbol, _tickJudge.ageMs, safety.activeFillMaxAgeMs)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:234 `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:239 `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:277 `await getMoneyHeld('paper')` → try server/asset_classes/xstock_spot/active-dispatch.ts:276, catch server/asset_classes/xstock_spot/active-dispatch.ts:278 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:279 `throw e;` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:285 `await storage.getGuardrailsV2({ mode: 'paper' })` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:296 `await orch.dispatchExternalSignal(rawSignal, mappedStrategy as StrategyType, sizingContext, marketContext)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/eval-cycle.ts:76 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1444 void · try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:73 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:100 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:106 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:116 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:122 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:128 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:135 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:63 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:106 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:114 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:132 await [test] · try server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:127, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:145 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:158 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:177 await [test] · try server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:171, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:59 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:123 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:133 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:143 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of _dormantSkips (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/active-dispatch.ts:176 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:186 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:192 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:204 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:229 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:234 throw `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:239 throw `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:279 throw `throw e;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:281 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · ARM: ___ · R6: ___

## X3.1#2 server/asset_classes/xstock_spot/active-dispatch.ts:185
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `_classDormantSkips++;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/active-dispatch.ts:201 `await resolveXstockFillSafetyConfig()` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:224 `await raiseColdTickFillAlert(input.symbol, safety.activeFillMaxAgeMs)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:227 `await raiseStaleFillAlert(input.symbol, _tickJudge.ageMs, safety.activeFillMaxAgeMs)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:234 `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:239 `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:277 `await getMoneyHeld('paper')` → try server/asset_classes/xstock_spot/active-dispatch.ts:276, catch server/asset_classes/xstock_spot/active-dispatch.ts:278 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:279 `throw e;` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:285 `await storage.getGuardrailsV2({ mode: 'paper' })` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:296 `await orch.dispatchExternalSignal(rawSignal, mappedStrategy as StrategyType, sizingContext, marketContext)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/eval-cycle.ts:76 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1444 void · try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:73 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:100 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:106 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:116 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:122 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:128 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:135 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:63 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:106 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:114 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:132 await [test] · try server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:127, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:145 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:158 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:177 await [test] · try server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:171, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:59 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:123 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:133 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:143 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of _classDormantSkips (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/active-dispatch.ts:186 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:192 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:204 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:229 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:234 throw `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:239 throw `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:279 throw `throw e;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:281 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · ARM: ___ · R6: ___

## X3.1#3 server/asset_classes/xstock_spot/active-dispatch.ts:190
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `_noOrchSkips++;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/active-dispatch.ts:201 `await resolveXstockFillSafetyConfig()` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:224 `await raiseColdTickFillAlert(input.symbol, safety.activeFillMaxAgeMs)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:227 `await raiseStaleFillAlert(input.symbol, _tickJudge.ageMs, safety.activeFillMaxAgeMs)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:234 `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:239 `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:277 `await getMoneyHeld('paper')` → try server/asset_classes/xstock_spot/active-dispatch.ts:276, catch server/asset_classes/xstock_spot/active-dispatch.ts:278 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:279 `throw e;` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:285 `await storage.getGuardrailsV2({ mode: 'paper' })` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:296 `await orch.dispatchExternalSignal(rawSignal, mappedStrategy as StrategyType, sizingContext, marketContext)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/eval-cycle.ts:76 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1444 void · try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:73 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:100 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:106 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:116 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:122 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:128 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:135 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:63 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:106 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:114 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:132 await [test] · try server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:127, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:145 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:158 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:177 await [test] · try server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:171, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:59 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:123 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:133 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:143 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of _noOrchSkips (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/active-dispatch.ts:192 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:204 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:229 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:234 throw `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:239 throw `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:279 throw `throw e;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:281 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · ARM: ___ · R6: ___

## X3.2#1 server/asset_classes/xstock_spot/active-dispatch.ts:201
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `const safety = await resolveXstockFillSafetyConfig();`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/active-dispatch.ts:224 `await raiseColdTickFillAlert(input.symbol, safety.activeFillMaxAgeMs)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:227 `await raiseStaleFillAlert(input.symbol, _tickJudge.ageMs, safety.activeFillMaxAgeMs)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:234 `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:239 `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:277 `await getMoneyHeld('paper')` → try server/asset_classes/xstock_spot/active-dispatch.ts:276, catch server/asset_classes/xstock_spot/active-dispatch.ts:278 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:279 `throw e;` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:285 `await storage.getGuardrailsV2({ mode: 'paper' })` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:296 `await orch.dispatchExternalSignal(rawSignal, mappedStrategy as StrategyType, sizingContext, marketContext)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/eval-cycle.ts:76 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1444 void · try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:73 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:100 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:106 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:116 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:122 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:128 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:135 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:63 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:106 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:114 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:132 await [test] · try server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:127, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:145 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:158 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:177 await [test] · try server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:171, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:59 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:123 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:133 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:143 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of safety (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/active-dispatch.ts:202 `if (!safety) { _configClosedSkips++; // fail-closed: no DB fill-safety config → do not fill (resolver logs lou` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:216 `const _tickJudge = judgeDispatchTick(getLatestEquityTick(input.symbol), Date.now(), safety.activeFillMaxAgeMs)` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:224 `await raiseColdTickFillAlert(input.symbol, safety.activeFillMaxAgeMs);` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:227 `await raiseStaleFillAlert(input.symbol, _tickJudge.ageMs, safety.activeFillMaxAgeMs);` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:265 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/active-dispatch.ts:204 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:229 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:234 throw `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:239 throw `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:279 throw `throw e;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:281 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · ARM: ___ · R6: ___

## X3.2#2 server/asset_classes/xstock_spot/fill-safety-config.ts:86
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function resolveXstockFillSafetyConfig @ server/asset_classes/xstock_spot/fill-safety-config.ts:74
site: `const missing = REQUIRED_KEYS.filter((k) => typeof rows[k] !== 'number');`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/asset_classes/xstock_spot/fill-safety-config.ts:80 `await getModuleConstants('xstock_fill_safety', { exchange: '*', assetClass: 'xstock_spot', strategy: '*', regi` → try server/asset_classes/xstock_spot/fill-safety-config.ts:79, catch server/asset_classes/xstock_spot/fill-safety-config.ts:101 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/passive-archive/equity-spot-archiver.ts:33 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/passive-archive/equity-spot-archiver.ts:643 await · none to function boundary · LANDS: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:40 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:201 await · try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___
  - server/tests/unit/p19-b4a-c3-predicates.test.ts:24 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c3-predicates.test.ts:75 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-predicates.test.ts:87 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-predicates.test.ts:93 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-predicates.test.ts:105 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of missing, REQUIRED_KEYS (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/fill-safety-config.ts:87 `if (missing.length > 0) { console.error( `[P19-B4a][C3][FILL_SAFETY_CONFIG] FAIL-CLOSED: missing/non-numeric m` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/fill-safety-config.ts:89 `console.error( `[P19-B4a][C3][FILL_SAFETY_CONFIG] FAIL-CLOSED: missing/non-numeric module_constants keys [${mi` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/fill-safety-config.ts:106 return `return value;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/fill-safety-config.ts:107 fallthrough to function end `` · ARM: ___ · R6: ___

## X3.4#1 server/asset_classes/xstock_spot/active-dispatch.ts:233
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `if (!(input.predictiveConfidence >= 0 && input.predictiveConfidence <= 1)) { throw new Error(`predictiveConfid`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/active-dispatch.ts:239 `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:277 `await getMoneyHeld('paper')` → try server/asset_classes/xstock_spot/active-dispatch.ts:276, catch server/asset_classes/xstock_spot/active-dispatch.ts:278 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:279 `throw e;` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:285 `await storage.getGuardrailsV2({ mode: 'paper' })` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:296 `await orch.dispatchExternalSignal(rawSignal, mappedStrategy as StrategyType, sizingContext, marketContext)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/eval-cycle.ts:76 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1444 void · try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:73 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:100 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:106 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:116 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:122 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:128 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:135 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:63 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:106 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:114 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:132 await [test] · try server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:127, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:145 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:158 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:177 await [test] · try server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:171, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:59 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:123 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:133 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:143 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of input (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/active-dispatch.ts:238 `if (!(input.strategyKey in STRATEGY_DISPLAY_NAMES)) { throw new Error(`unknown strategy '${input.strategyKey}'` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:239 `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:241 `const mappedStrategy = STRATEGY_ALIAS[input.strategyKey] ?? input.strategyKey;` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:241 `const mappedStrategy = STRATEGY_ALIAS[input.strategyKey] ?? input.strategyKey;` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:244 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:246 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:247 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:248 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:249 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:252 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:253 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:257 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:258 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:260 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:260 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:280 `console.warn(`[B-BALANCE-SESSION-PAIRING][XSTOCK_DISPATCH_REFUSED] ${input.symbol}/${input.strategyKey}: ${e.r` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:280 `console.warn(`[B-BALANCE-SESSION-PAIRING][XSTOCK_DISPATCH_REFUSED] ${input.symbol}/${input.strategyKey}: ${e.r` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:290 `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:291 `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:292 `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:294 `const marketContext = { atr: input.atr, high24h: input.high24h, low24h: input.low24h };` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:294 `const marketContext = { atr: input.atr, high24h: input.high24h, low24h: input.low24h };` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:294 `const marketContext = { atr: input.atr, high24h: input.high24h, low24h: input.low24h };` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:301 `console.error(`[P19-B4a][C2][DISPATCH_ERR][CRITICAL] ${input.symbol}/${input.strategyKey}: ${err?.message ?? e` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:301 `console.error(`[P19-B4a][C2][DISPATCH_ERR][CRITICAL] ${input.symbol}/${input.strategyKey}: ${err?.message ?? e` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/active-dispatch.ts:234 throw `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:239 throw `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:279 throw `throw e;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:281 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · ARM: ___ · R6: ___

## X3.4#2 server/asset_classes/xstock_spot/active-dispatch.ts:300
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `_dispatchErrors++;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/eval-cycle.ts:76 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1444 void · try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:73 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:100 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:106 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:116 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:122 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:128 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:135 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:63 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:106 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:114 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:132 await [test] · try server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:127, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:145 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:158 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:177 await [test] · try server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:171, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:59 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:123 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:133 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:143 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of _dispatchErrors (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · ARM: ___ · R6: ___

## X3.5#1 server/asset_classes/xstock_spot/active-dispatch.ts:238
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `if (!(input.strategyKey in STRATEGY_DISPLAY_NAMES)) { throw new Error(`unknown strategy '${input.strategyKey}'`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/active-dispatch.ts:277 `await getMoneyHeld('paper')` → try server/asset_classes/xstock_spot/active-dispatch.ts:276, catch server/asset_classes/xstock_spot/active-dispatch.ts:278 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:279 `throw e;` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:285 `await storage.getGuardrailsV2({ mode: 'paper' })` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:296 `await orch.dispatchExternalSignal(rawSignal, mappedStrategy as StrategyType, sizingContext, marketContext)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/eval-cycle.ts:76 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1444 void · try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:73 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:100 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:106 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:116 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:122 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:128 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:135 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:63 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:106 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:114 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:132 await [test] · try server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:127, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:145 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:158 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:177 await [test] · try server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:171, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:59 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:123 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:133 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:143 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of input, STRATEGY_DISPLAY_NAMES (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/active-dispatch.ts:241 `const mappedStrategy = STRATEGY_ALIAS[input.strategyKey] ?? input.strategyKey;` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:241 `const mappedStrategy = STRATEGY_ALIAS[input.strategyKey] ?? input.strategyKey;` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:244 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:246 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:247 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:248 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:249 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:252 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:253 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:257 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:258 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:260 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:260 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:280 `console.warn(`[B-BALANCE-SESSION-PAIRING][XSTOCK_DISPATCH_REFUSED] ${input.symbol}/${input.strategyKey}: ${e.r` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:280 `console.warn(`[B-BALANCE-SESSION-PAIRING][XSTOCK_DISPATCH_REFUSED] ${input.symbol}/${input.strategyKey}: ${e.r` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:290 `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:291 `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:292 `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:294 `const marketContext = { atr: input.atr, high24h: input.high24h, low24h: input.low24h };` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:294 `const marketContext = { atr: input.atr, high24h: input.high24h, low24h: input.low24h };` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:294 `const marketContext = { atr: input.atr, high24h: input.high24h, low24h: input.low24h };` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:301 `console.error(`[P19-B4a][C2][DISPATCH_ERR][CRITICAL] ${input.symbol}/${input.strategyKey}: ${err?.message ?? e` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:301 `console.error(`[P19-B4a][C2][DISPATCH_ERR][CRITICAL] ${input.symbol}/${input.strategyKey}: ${err?.message ?? e` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/active-dispatch.ts:239 throw `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:279 throw `throw e;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:281 return `return;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · ARM: ___ · R6: ___

## X3.7#1 server/asset_classes/xstock_spot/active-dispatch.ts:283
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/asset_classes/xstock_spot/active-dispatch.ts:173 `await storage.getSystemContext('paper')` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:201 `await resolveXstockFillSafetyConfig()` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:224 `await raiseColdTickFillAlert(input.symbol, safety.activeFillMaxAgeMs)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:227 `await raiseStaleFillAlert(input.symbol, _tickJudge.ageMs, safety.activeFillMaxAgeMs)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:277 `await getMoneyHeld('paper')` → try server/asset_classes/xstock_spot/active-dispatch.ts:276, catch server/asset_classes/xstock_spot/active-dispatch.ts:278 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/active-dispatch.ts:279 `throw e;` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/active-dispatch.ts:296 `await orch.dispatchExternalSignal(rawSignal, mappedStrategy as StrategyType, sizingContext, marketContext)` → try server/asset_classes/xstock_spot/active-dispatch.ts:171, catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/eval-cycle.ts:76 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:1444 void · try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:73 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:100 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:106 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:116 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:122 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:128 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:135 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:63 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:106 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:114 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:132 await [test] · try server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:127, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:145 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:158 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:177 await [test] · try server/tests/unit/p19-b4a-c3-gate-watchdog.test.ts:171, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:59 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:123 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:133 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts:143 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of sizingContext, storage (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/active-dispatch.ts:296 `await orch.dispatchExternalSignal(rawSignal, mappedStrategy as StrategyType, sizingContext, marketContext);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · ARM: ___ · R6: ___

## X3.7#2 server/services/signal-orchestrator.ts:1641
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const _b2Atr = marketContext?.atr ?? sizingContext.atr;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:1995 `await resolveCorrelationInputs(_pairAssetClass, ohlc, pairCorrelationConfig)` → try server/services/signal-orchestrator.ts:1994, catch server/services/signal-orchestrator.ts:2020 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2059 `await import('./ohlc-cache.js')` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2060 `await ohlcCache.getOHLCData( rawSignal.symbol, multiTfConfig.higherTfIntervalMinutes, )` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2188 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/signal-orchestrator.ts:2187, catch server/services/signal-orchestrator.ts:2222 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:607 returned to its caller · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:616 returned to its caller · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:618 .then · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:3147 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3166 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3185 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3205 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3225 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3251 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3271 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3299 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3424 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3468 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3487 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3533 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3552 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3571 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3629 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
**R4a forward reads** of _b2Atr (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:1645 `const _b2 = normalizeAndGateTarget({ entryPrice: rawSignal.entryPrice, stopPrice: rawSignal.stopPrice, targetP` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1653 `recordNormalizerAtr(strategyId, sizingContext.assetClass, _b2Atr ?? NaN);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:1665 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## X3.7#3 server/services/signal-orchestrator.ts:1775
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:1124 `await import('../core/governance/regime-stability.js')` → try server/services/signal-orchestrator.ts:1123, catch server/services/signal-orchestrator.ts:1138 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1528 `await storage.getActiveOpenPositions(sizingContext.mode)` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1531 `await checkPerUnderlyingCap( { symbol: rawSignal.symbol, assetClass: sizingContext.assetClass }, openPositions` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:1995 `await resolveCorrelationInputs(_pairAssetClass, ohlc, pairCorrelationConfig)` → try server/services/signal-orchestrator.ts:1994, catch server/services/signal-orchestrator.ts:2020 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2059 `await import('./ohlc-cache.js')` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2060 `await ohlcCache.getOHLCData( rawSignal.symbol, multiTfConfig.higherTfIntervalMinutes, )` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2188 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/signal-orchestrator.ts:2187, catch server/services/signal-orchestrator.ts:2222 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:607 returned to its caller · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:616 returned to its caller · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:618 .then · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:3147 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3166 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3185 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3205 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3225 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3251 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3271 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3299 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3424 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3468 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3487 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3533 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3552 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3571 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3629 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
**R4a forward reads** of sqeSignalInput (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:1793 `readyToBuyService.queueSQESignal(sqeSignalInput).catch(err => { observeEntryGateEvaluation(entryGateEvaluation` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## X3.9#1 server/services/signal-orchestrator.ts:387
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function resolveDbsScoreAtQueue @ server/services/signal-orchestrator.ts:387
site: `export function resolveDbsScoreAtQueue( assetClass: string, fx5DbsScore: number | null | undefined, getXstockD`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:1177 value used · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-5h-dbs-carry.test.ts:11 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b8-5h-dbs-carry.test.ts:16 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-5h-dbs-carry.test.ts:22 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-5h-dbs-carry.test.ts:28 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-5h-dbs-carry.test.ts:29 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-5h-dbs-carry.test.ts:33 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-5h-dbs-carry.test.ts:38 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-5h-dbs-carry.test.ts:42 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-5h-dbs-carry.test.ts:46 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-5h-dbs-carry.test.ts:52 value used [test] · none to function boundary · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:392 return `return assetClass === 'crypto_spot' ? fx5DbsScore : getXstockDbsScore();` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:393 fallthrough to function end `` · ARM: ___ · R6: ___

## X3.9#2 server/services/signal-orchestrator.ts:1177
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const resolvedDbsScoreAtQueue = resolveDbsScoreAtQueue( sizingContext.assetClass, fx5Data?.dbsScore, () => get`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1528 `await storage.getActiveOpenPositions(sizingContext.mode)` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1531 `await checkPerUnderlyingCap( { symbol: rawSignal.symbol, assetClass: sizingContext.assetClass }, openPositions` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1995 `await resolveCorrelationInputs(_pairAssetClass, ohlc, pairCorrelationConfig)` → try server/services/signal-orchestrator.ts:1994, catch server/services/signal-orchestrator.ts:2020 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2059 `await import('./ohlc-cache.js')` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2060 `await ohlcCache.getOHLCData( rawSignal.symbol, multiTfConfig.higherTfIntervalMinutes, )` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2188 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/signal-orchestrator.ts:2187, catch server/services/signal-orchestrator.ts:2222 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:607 returned to its caller · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:616 returned to its caller · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:618 .then · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:3147 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3166 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3185 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3205 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3225 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3251 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3271 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3299 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3424 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3468 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3487 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3533 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3552 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3571 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3629 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
**R4a forward reads** of resolvedDbsScoreAtQueue (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:1242 `const _mtDecision = decideMakerTaker({ entryPrice: rawSignal.entryPrice, // ⛔⛔ ROW `8c` SWITCH-ON — FLIPPED IN` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1702 `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:1221 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1297 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1316 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1510 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1540 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1549 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1665 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

