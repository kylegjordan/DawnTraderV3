# Path cards · C07 · 22 anchors · exits 162 · R4a reads 111 · R4b uses 0

## X2.2#1 server/asset_classes/xstock_spot/detect-indicators.ts:31
absent input: DBS in indicators · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildXstockDetectIndicators @ server/asset_classes/xstock_spot/detect-indicators.ts:25
site: `return { ...mceIndicators, dbsScore: propagatedDbs?.score, dbsCategory: propagatedDbs?.category, dbsSlope: pro`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/detect-indicators.ts:29 return `return { ...mceIndicators, dbsScore: propagatedDbs?.score, dbsCategory: propagatedDbs?.category, dbsSlope: pro` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/detect-indicators.ts:35 fallthrough to function end `` · CLASS: ___ · R6: ___

## X2.3#1 server/services/market-context-engine.ts:1351
absent input: macro modifier · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `const v = getCachedConstant<number>('mce_config', 'macro_modifier', { exchange: '*', assetClass, regime: '*', `
R4a list: of v
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/market-context-engine.ts:1368 throw `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` · CLASS: ___ · R6: ___
  - E2 server/services/market-context-engine.ts:1389 throw `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` · CLASS: ___ · R6: ___
  - E3 server/services/market-context-engine.ts:1396 throw `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` · CLASS: ___ · R6: ___
  - E4 server/services/market-context-engine.ts:1421 throw `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` · CLASS: ___ · R6: ___
  - E5 server/services/market-context-engine.ts:1602 return `return context;` · CLASS: ___ · R6: ___
  - E6 server/services/market-context-engine.ts:1603 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/market-context-engine.ts:1357 `macroModifierValue = typeof v === 'number' && Number.isFinite(v) ? v : 1.0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/market-context-engine.ts:1357 `macroModifierValue = typeof v === 'number' && Number.isFinite(v) ? v : 1.0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/market-context-engine.ts:1357 `macroModifierValue = typeof v === 'number' && Number.isFinite(v) ? v : 1.0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438
absent input: DI · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `laneRealDi = imfResult.metrics.DI ?? undefined;`
R4a list: of laneRealDi
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/eval-cycle.ts:485 return `return;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/eval-cycle.ts:511 return `return;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/eval-cycle.ts:530 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/asset_classes/xstock_spot/eval-cycle.ts:545 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/asset_classes/xstock_spot/eval-cycle.ts:615 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/asset_classes/xstock_spot/eval-cycle.ts:671 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/asset_classes/xstock_spot/eval-cycle.ts:695 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/asset_classes/xstock_spot/eval-cycle.ts:812 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/asset_classes/xstock_spot/eval-cycle.ts:891 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/asset_classes/xstock_spot/eval-cycle.ts:930 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/asset_classes/xstock_spot/eval-cycle.ts:984 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/asset_classes/xstock_spot/eval-cycle.ts:1032 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/asset_classes/xstock_spot/eval-cycle.ts:1087 continue `continue;` · CLASS: ___ · R6: ___
  - E14 server/asset_classes/xstock_spot/eval-cycle.ts:1127 continue `continue;` · CLASS: ___ · R6: ___
  - E15 server/asset_classes/xstock_spot/eval-cycle.ts:1136 continue `continue;` · CLASS: ___ · R6: ___
  - E16 server/asset_classes/xstock_spot/eval-cycle.ts:1152 continue `continue;` · CLASS: ___ · R6: ___
  - E17 server/asset_classes/xstock_spot/eval-cycle.ts:1159 continue `continue;` · CLASS: ___ · R6: ___
  - E18 server/asset_classes/xstock_spot/eval-cycle.ts:1168 continue `continue;` · CLASS: ___ · R6: ___
  - E19 server/asset_classes/xstock_spot/eval-cycle.ts:1174 continue `continue;` · CLASS: ___ · R6: ___
  - E20 server/asset_classes/xstock_spot/eval-cycle.ts:1201 continue `continue;` · CLASS: ___ · R6: ___
  - E21 server/asset_classes/xstock_spot/eval-cycle.ts:1500 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/eval-cycle.ts:834 `const DI = laneRealDi;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/asset_classes/xstock_spot/eval-cycle.ts:1234 `const xOpenTrade = { symbol, assetClass: ASSET_CLASS, // P19-B7.2d (#434): the maker/taker decision + B7.2c pe` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X2.5#2 server/asset_classes/xstock_spot/eval-cycle.ts:834
absent input: DI · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `const DI = laneRealDi;`
R4a list: of DI
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/eval-cycle.ts:891 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/eval-cycle.ts:930 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/eval-cycle.ts:984 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/asset_classes/xstock_spot/eval-cycle.ts:1032 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/asset_classes/xstock_spot/eval-cycle.ts:1087 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/asset_classes/xstock_spot/eval-cycle.ts:1127 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/asset_classes/xstock_spot/eval-cycle.ts:1136 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/asset_classes/xstock_spot/eval-cycle.ts:1152 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/asset_classes/xstock_spot/eval-cycle.ts:1159 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/asset_classes/xstock_spot/eval-cycle.ts:1168 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/asset_classes/xstock_spot/eval-cycle.ts:1174 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/asset_classes/xstock_spot/eval-cycle.ts:1201 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/asset_classes/xstock_spot/eval-cycle.ts:1500 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/eval-cycle.ts:872 `_xMtDecision = decideMakerTaker({ entryPrice, // B-PRICE-SIDE-BY-JOB: declared EXPLICITLY rather than defaulte` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/asset_classes/xstock_spot/eval-cycle.ts:1235 `const xOpenTrade = { symbol, assetClass: ASSET_CLASS, // P19-B7.2d (#434): the maker/taker decision + B7.2c pe` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X2.5#3 server/asset_classes/xstock_spot/eval-cycle.ts:1234
absent input: DI · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `const xOpenTrade = { symbol, assetClass: ASSET_CLASS, // P19-B7.2d (#434): the maker/taker decision + B7.2c pe`
R4a list: of xOpenTrade
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/eval-cycle.ts:1500 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/eval-cycle.ts:1341 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/asset_classes/xstock_spot/eval-cycle.ts:1342 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/asset_classes/xstock_spot/eval-cycle.ts:1343 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/asset_classes/xstock_spot/eval-cycle.ts:1344 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/asset_classes/xstock_spot/eval-cycle.ts:1345 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/asset_classes/xstock_spot/eval-cycle.ts:1347 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/asset_classes/xstock_spot/eval-cycle.ts:1348 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/asset_classes/xstock_spot/eval-cycle.ts:1349 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/asset_classes/xstock_spot/eval-cycle.ts:1363 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/asset_classes/xstock_spot/eval-cycle.ts:1365 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/asset_classes/xstock_spot/eval-cycle.ts:1368 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/asset_classes/xstock_spot/eval-cycle.ts:1369 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/asset_classes/xstock_spot/eval-cycle.ts:1370 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/asset_classes/xstock_spot/eval-cycle.ts:1371 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/asset_classes/xstock_spot/eval-cycle.ts:1375 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/asset_classes/xstock_spot/eval-cycle.ts:1383 `archiveSignalEval({ mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp ...archi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/asset_classes/xstock_spot/eval-cycle.ts:1393 `const tradeId = await registerOpenVtsTrade(xOpenTrade);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X2.6#1 server/asset_classes/xstock_spot/eval-cycle.ts:509
absent input: no strategies · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `if (regimeStrategies.length === 0) { console.log(`[B79.0m.b2][EVAL] ${symbol} regime=${regime} — no strategies`
R4a list: of console, regimeStrategies
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/eval-cycle.ts:511 return `return;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/eval-cycle.ts:530 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/eval-cycle.ts:545 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/asset_classes/xstock_spot/eval-cycle.ts:615 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/asset_classes/xstock_spot/eval-cycle.ts:671 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/asset_classes/xstock_spot/eval-cycle.ts:695 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/asset_classes/xstock_spot/eval-cycle.ts:812 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/asset_classes/xstock_spot/eval-cycle.ts:891 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/asset_classes/xstock_spot/eval-cycle.ts:930 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/asset_classes/xstock_spot/eval-cycle.ts:984 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/asset_classes/xstock_spot/eval-cycle.ts:1032 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/asset_classes/xstock_spot/eval-cycle.ts:1087 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/asset_classes/xstock_spot/eval-cycle.ts:1127 continue `continue;` · CLASS: ___ · R6: ___
  - E14 server/asset_classes/xstock_spot/eval-cycle.ts:1136 continue `continue;` · CLASS: ___ · R6: ___
  - E15 server/asset_classes/xstock_spot/eval-cycle.ts:1152 continue `continue;` · CLASS: ___ · R6: ___
  - E16 server/asset_classes/xstock_spot/eval-cycle.ts:1159 continue `continue;` · CLASS: ___ · R6: ___
  - E17 server/asset_classes/xstock_spot/eval-cycle.ts:1168 continue `continue;` · CLASS: ___ · R6: ___
  - E18 server/asset_classes/xstock_spot/eval-cycle.ts:1174 continue `continue;` · CLASS: ___ · R6: ___
  - E19 server/asset_classes/xstock_spot/eval-cycle.ts:1201 continue `continue;` · CLASS: ___ · R6: ___
  - E20 server/asset_classes/xstock_spot/eval-cycle.ts:1500 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/eval-cycle.ts:525 `for (const stratDef of regimeStrategies) { const strategyKey = stratDef.strategyKey; // Asset-class gate (DB-d` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/asset_classes/xstock_spot/eval-cycle.ts:614 `console.warn(`[B79.0m.b2][EVAL_DETECT_FAIL] ${symbol}/${strategyKey} lane=${lane.sourcePool}: ${detectErr inst` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/asset_classes/xstock_spot/eval-cycle.ts:767 `console.error( // ⛔ NAME THE BUCKET, DO NOT ENUMERATE IT — see the twin at vts-runner. `[F-G-1][VTS_GRID_WIRIN` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/asset_classes/xstock_spot/eval-cycle.ts:787 `console.log(`[reorg-B3.3x][VTS][TAG_NO_DROP] ${symbol}/${strategyKey} would-gate=${_b3x.reason} rr=${_b3x.rr.t` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/asset_classes/xstock_spot/eval-cycle.ts:791 `console.error(`[reorg-B2][TARGET_GATE][VTS][INVALID_ATR] ${symbol}/${strategyKey} — ATR unavailable (mceContex` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/asset_classes/xstock_spot/eval-cycle.ts:890 `console.warn(`[B79.0m.b2][EVAL_KERNEL_FAIL] ${symbol}/${strategyKey} lane=${lane.sourcePool}: ${kernelErr inst` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/asset_classes/xstock_spot/eval-cycle.ts:932 `console.log(`[P19-B7.2b][VTS][MAKER_TAKER] ${symbol}/${strategyKey}: chose ${_xPolicyDecision.chosenMode} poli` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/asset_classes/xstock_spot/eval-cycle.ts:1053 `console.log(`[P19-B7.2c][VTS][MARKETABLE_TAKER_FALLBACK] ${symbol}/${strategyKey} (xstock_spot): maker limit $` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/asset_classes/xstock_spot/eval-cycle.ts:1055 `console.log(`[P19-B7.2c][VTS][MAKER_MARKETABLE_DROPPED] ${symbol}/${strategyKey} (xstock_spot): maker limit ${` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/asset_classes/xstock_spot/eval-cycle.ts:1092 `console.log(`[8a-P4c][VTS][MAKER_RESTED] ${symbol}/${strategyKey} (xstock_spot): limit=${entryPrice} ask=${_xE` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/asset_classes/xstock_spot/eval-cycle.ts:1184 `console.warn(`[#1250][VTS][LEVEL_SPEC_INCONSISTENT] ${symbol} strategy=${strategyKey} legs=${_xRb.inconsistent` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/asset_classes/xstock_spot/eval-cycle.ts:1414 `console.warn(`[B-XSTOCK-CORRELATION-COLLECT][SKIP] ${symbol}: ${inputs.skip}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/asset_classes/xstock_spot/eval-cycle.ts:1436 `console.warn(`[B-XSTOCK-CORRELATION-COLLECT][ERROR] ${symbol}: ${pcErr instanceof Error ? pcErr.message : pcEr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/asset_classes/xstock_spot/eval-cycle.ts:1477 `console.log(`[B79.0m.b2][EVAL] ${symbol} (xstock_spot) regime=${regime} strategy=${strategyKey} lane=${lane.so` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/asset_classes/xstock_spot/eval-cycle.ts:1498 `console.error(`[B79.0m.b2][EVAL_PAIR_ERROR] ${symbol}:`, err instanceof Error ? err.message : err);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X2.7#1 server/asset_classes/xstock_spot/eval-cycle.ts:577
absent input: DNA fields · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `const stratPatternInput = bestDetectedPattern ? { pattern: canonicalPatternName ?? bestDetectedPattern.pattern`
R4a list: of stratPatternInput, Math
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/eval-cycle.ts:615 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/eval-cycle.ts:671 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/eval-cycle.ts:695 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/asset_classes/xstock_spot/eval-cycle.ts:812 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/asset_classes/xstock_spot/eval-cycle.ts:891 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/asset_classes/xstock_spot/eval-cycle.ts:930 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/asset_classes/xstock_spot/eval-cycle.ts:984 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/asset_classes/xstock_spot/eval-cycle.ts:1032 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/asset_classes/xstock_spot/eval-cycle.ts:1087 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/asset_classes/xstock_spot/eval-cycle.ts:1127 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/asset_classes/xstock_spot/eval-cycle.ts:1136 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/asset_classes/xstock_spot/eval-cycle.ts:1152 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/asset_classes/xstock_spot/eval-cycle.ts:1159 continue `continue;` · CLASS: ___ · R6: ___
  - E14 server/asset_classes/xstock_spot/eval-cycle.ts:1168 continue `continue;` · CLASS: ___ · R6: ___
  - E15 server/asset_classes/xstock_spot/eval-cycle.ts:1174 continue `continue;` · CLASS: ___ · R6: ___
  - E16 server/asset_classes/xstock_spot/eval-cycle.ts:1201 continue `continue;` · CLASS: ___ · R6: ___
  - E17 server/asset_classes/xstock_spot/eval-cycle.ts:1500 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/eval-cycle.ts:606 `strategySignal = callStrategyDetect( strategyKey, detectIndicators, ohlc as any, stratPatternInput as any, sym` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777
absent input: ATR · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `const _b3x = normalizeAndGateTarget({ entryPrice, stopPrice: stopLoss, targetPrice: takeProfit, minRR: _b3xGat`
R4a list: of _b3x
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/eval-cycle.ts:812 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/eval-cycle.ts:891 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/eval-cycle.ts:930 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/asset_classes/xstock_spot/eval-cycle.ts:984 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/asset_classes/xstock_spot/eval-cycle.ts:1032 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/asset_classes/xstock_spot/eval-cycle.ts:1087 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/asset_classes/xstock_spot/eval-cycle.ts:1127 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/asset_classes/xstock_spot/eval-cycle.ts:1136 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/asset_classes/xstock_spot/eval-cycle.ts:1152 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/asset_classes/xstock_spot/eval-cycle.ts:1159 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/asset_classes/xstock_spot/eval-cycle.ts:1168 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/asset_classes/xstock_spot/eval-cycle.ts:1174 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/asset_classes/xstock_spot/eval-cycle.ts:1201 continue `continue;` · CLASS: ___ · R6: ___
  - E14 server/asset_classes/xstock_spot/eval-cycle.ts:1500 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/eval-cycle.ts:782 `if (!_b3x.ok) { if (_b3x.reason === 'rr_below_min' || _b3x.reason === 'unreachable') { // QUALITY/EV gate → TA` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/asset_classes/xstock_spot/eval-cycle.ts:783 `if (_b3x.reason === 'rr_below_min' || _b3x.reason === 'unreachable') { // QUALITY/EV gate → TAG-AND-SIMULATE o` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/asset_classes/xstock_spot/eval-cycle.ts:783 `if (_b3x.reason === 'rr_below_min' || _b3x.reason === 'unreachable') { // QUALITY/EV gate → TAG-AND-SIMULATE o` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/asset_classes/xstock_spot/eval-cycle.ts:786 `vtsGateVerdict = _b3x.reason;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/asset_classes/xstock_spot/eval-cycle.ts:787 `console.log(`[reorg-B3.3x][VTS][TAG_NO_DROP] ${symbol}/${strategyKey} would-gate=${_b3x.reason} rr=${_b3x.rr.t` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/asset_classes/xstock_spot/eval-cycle.ts:787 `console.log(`[reorg-B3.3x][VTS][TAG_NO_DROP] ${symbol}/${strategyKey} would-gate=${_b3x.reason} rr=${_b3x.rr.t` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/asset_classes/xstock_spot/eval-cycle.ts:790 `if (_b3x.reason === 'invalid_atr') { console.error(`[reorg-B2][TARGET_GATE][VTS][INVALID_ATR] ${symbol}/${stra` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/asset_classes/xstock_spot/eval-cycle.ts:797 `const _b3xNull = _b3x.reason === 'invalid_atr' ? 'target_invalid_atr' : 'target_invalid_geometry';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/asset_classes/xstock_spot/eval-cycle.ts:804 `archiveSignalEval({ mode: 'vts', ...archiveCommon, rejectStage: 'sqe', gateDecision: { gate: 'target_normalize` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X2.10#1 server/core/math/cost-model.ts:245
absent input: measured spread · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getCachedCostMetrics @ server/core/math/cost-model.ts:214
site: `if (assetClass === 'xstock_spot') { const defaults = getDefaultCostComponentsForAssetClass(assetClass, symbol)`
R4a list: of defaults, measured, assetClass
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/math/cost-model.ts:249 return `return { ...defaults, spread: measured, spreadSource: 'measured' };` · CLASS: ___ · R6: ___
  - E2 server/core/math/cost-model.ts:251 return `return { ...defaults, spreadSource: 'static_fallback' };` · CLASS: ___ · R6: ___
  - E3 server/core/math/cost-model.ts:253 return `return getDefaultCostComponentsForAssetClass(assetClass, symbol);` · CLASS: ___ · R6: ___
  - E4 server/core/math/cost-model.ts:254 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/math/cost-model.ts:253 `return getDefaultCostComponentsForAssetClass(assetClass, symbol);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X3.1#1 server/asset_classes/xstock_spot/active-dispatch.ts:175
absent input: engine / class gate / orchestrator · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `_dormantSkips++;`
R4a list: of _dormantSkips
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/active-dispatch.ts:176 return `return;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/active-dispatch.ts:186 return `return;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/active-dispatch.ts:192 return `return;` · CLASS: ___ · R6: ___
  - E4 server/asset_classes/xstock_spot/active-dispatch.ts:204 return `return;` · CLASS: ___ · R6: ___
  - E5 server/asset_classes/xstock_spot/active-dispatch.ts:229 return `return;` · CLASS: ___ · R6: ___
  - E6 server/asset_classes/xstock_spot/active-dispatch.ts:234 throw `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` · CLASS: ___ · R6: ___
  - E7 server/asset_classes/xstock_spot/active-dispatch.ts:239 throw `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · CLASS: ___ · R6: ___
  - E8 server/asset_classes/xstock_spot/active-dispatch.ts:279 throw `throw e;` · CLASS: ___ · R6: ___
  - E9 server/asset_classes/xstock_spot/active-dispatch.ts:281 return `return;` · CLASS: ___ · R6: ___
  - E10 server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · CLASS: ___ · R6: ___

## X3.1#2 server/asset_classes/xstock_spot/active-dispatch.ts:185
absent input: engine / class gate / orchestrator · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `_classDormantSkips++;`
R4a list: of _classDormantSkips
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/active-dispatch.ts:186 return `return;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/active-dispatch.ts:192 return `return;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/active-dispatch.ts:204 return `return;` · CLASS: ___ · R6: ___
  - E4 server/asset_classes/xstock_spot/active-dispatch.ts:229 return `return;` · CLASS: ___ · R6: ___
  - E5 server/asset_classes/xstock_spot/active-dispatch.ts:234 throw `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` · CLASS: ___ · R6: ___
  - E6 server/asset_classes/xstock_spot/active-dispatch.ts:239 throw `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · CLASS: ___ · R6: ___
  - E7 server/asset_classes/xstock_spot/active-dispatch.ts:279 throw `throw e;` · CLASS: ___ · R6: ___
  - E8 server/asset_classes/xstock_spot/active-dispatch.ts:281 return `return;` · CLASS: ___ · R6: ___
  - E9 server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · CLASS: ___ · R6: ___

## X3.1#3 server/asset_classes/xstock_spot/active-dispatch.ts:190
absent input: engine / class gate / orchestrator · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `_noOrchSkips++;`
R4a list: of _noOrchSkips
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/active-dispatch.ts:192 return `return;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/active-dispatch.ts:204 return `return;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/active-dispatch.ts:229 return `return;` · CLASS: ___ · R6: ___
  - E4 server/asset_classes/xstock_spot/active-dispatch.ts:234 throw `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` · CLASS: ___ · R6: ___
  - E5 server/asset_classes/xstock_spot/active-dispatch.ts:239 throw `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · CLASS: ___ · R6: ___
  - E6 server/asset_classes/xstock_spot/active-dispatch.ts:279 throw `throw e;` · CLASS: ___ · R6: ___
  - E7 server/asset_classes/xstock_spot/active-dispatch.ts:281 return `return;` · CLASS: ___ · R6: ___
  - E8 server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · CLASS: ___ · R6: ___

## X3.2#1 server/asset_classes/xstock_spot/active-dispatch.ts:201
absent input: fill-safety config · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `const safety = await resolveXstockFillSafetyConfig();`
R4a list: of safety
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/active-dispatch.ts:204 return `return;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/active-dispatch.ts:229 return `return;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/active-dispatch.ts:234 throw `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` · CLASS: ___ · R6: ___
  - E4 server/asset_classes/xstock_spot/active-dispatch.ts:239 throw `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · CLASS: ___ · R6: ___
  - E5 server/asset_classes/xstock_spot/active-dispatch.ts:279 throw `throw e;` · CLASS: ___ · R6: ___
  - E6 server/asset_classes/xstock_spot/active-dispatch.ts:281 return `return;` · CLASS: ___ · R6: ___
  - E7 server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/active-dispatch.ts:202 `if (!safety) { _configClosedSkips++; // fail-closed: no DB fill-safety config → do not fill (resolver logs lou` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/asset_classes/xstock_spot/active-dispatch.ts:216 `const _tickJudge = judgeDispatchTick(getLatestEquityTick(input.symbol), Date.now(), safety.activeFillMaxAgeMs)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/asset_classes/xstock_spot/active-dispatch.ts:224 `await raiseColdTickFillAlert(input.symbol, safety.activeFillMaxAgeMs);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/asset_classes/xstock_spot/active-dispatch.ts:227 `await raiseStaleFillAlert(input.symbol, _tickJudge.ageMs, safety.activeFillMaxAgeMs);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/asset_classes/xstock_spot/active-dispatch.ts:265 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X3.2#2 server/asset_classes/xstock_spot/fill-safety-config.ts:86
absent input: fill-safety config · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function resolveXstockFillSafetyConfig @ server/asset_classes/xstock_spot/fill-safety-config.ts:74
site: `const missing = REQUIRED_KEYS.filter((k) => typeof rows[k] !== 'number');`
R4a list: of missing, REQUIRED_KEYS
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/fill-safety-config.ts:106 return `return value;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/fill-safety-config.ts:107 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/fill-safety-config.ts:87 `if (missing.length > 0) { console.error( `[P19-B4a][C3][FILL_SAFETY_CONFIG] FAIL-CLOSED: missing/non-numeric m` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/asset_classes/xstock_spot/fill-safety-config.ts:89 `console.error( `[P19-B4a][C3][FILL_SAFETY_CONFIG] FAIL-CLOSED: missing/non-numeric module_constants keys [${mi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X3.4#1 server/asset_classes/xstock_spot/active-dispatch.ts:233
absent input: confidence · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `if (!(input.predictiveConfidence >= 0 && input.predictiveConfidence <= 1)) { throw new Error(`predictiveConfid`
R4a list: of input
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/active-dispatch.ts:234 throw `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/active-dispatch.ts:239 throw `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/active-dispatch.ts:279 throw `throw e;` · CLASS: ___ · R6: ___
  - E4 server/asset_classes/xstock_spot/active-dispatch.ts:281 return `return;` · CLASS: ___ · R6: ___
  - E5 server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/active-dispatch.ts:238 `if (!(input.strategyKey in STRATEGY_DISPLAY_NAMES)) { throw new Error(`unknown strategy '${input.strategyKey}'` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/asset_classes/xstock_spot/active-dispatch.ts:239 `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/asset_classes/xstock_spot/active-dispatch.ts:241 `const mappedStrategy = STRATEGY_ALIAS[input.strategyKey] ?? input.strategyKey;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/asset_classes/xstock_spot/active-dispatch.ts:241 `const mappedStrategy = STRATEGY_ALIAS[input.strategyKey] ?? input.strategyKey;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/asset_classes/xstock_spot/active-dispatch.ts:244 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/asset_classes/xstock_spot/active-dispatch.ts:246 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/asset_classes/xstock_spot/active-dispatch.ts:247 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/asset_classes/xstock_spot/active-dispatch.ts:248 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/asset_classes/xstock_spot/active-dispatch.ts:249 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/asset_classes/xstock_spot/active-dispatch.ts:252 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/asset_classes/xstock_spot/active-dispatch.ts:253 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/asset_classes/xstock_spot/active-dispatch.ts:257 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/asset_classes/xstock_spot/active-dispatch.ts:258 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/asset_classes/xstock_spot/active-dispatch.ts:260 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/asset_classes/xstock_spot/active-dispatch.ts:260 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/asset_classes/xstock_spot/active-dispatch.ts:280 `console.warn(`[B-BALANCE-SESSION-PAIRING][XSTOCK_DISPATCH_REFUSED] ${input.symbol}/${input.strategyKey}: ${e.r` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/asset_classes/xstock_spot/active-dispatch.ts:280 `console.warn(`[B-BALANCE-SESSION-PAIRING][XSTOCK_DISPATCH_REFUSED] ${input.symbol}/${input.strategyKey}: ${e.r` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/asset_classes/xstock_spot/active-dispatch.ts:290 `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/asset_classes/xstock_spot/active-dispatch.ts:291 `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/asset_classes/xstock_spot/active-dispatch.ts:292 `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/asset_classes/xstock_spot/active-dispatch.ts:294 `const marketContext = { atr: input.atr, high24h: input.high24h, low24h: input.low24h };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/asset_classes/xstock_spot/active-dispatch.ts:294 `const marketContext = { atr: input.atr, high24h: input.high24h, low24h: input.low24h };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/asset_classes/xstock_spot/active-dispatch.ts:294 `const marketContext = { atr: input.atr, high24h: input.high24h, low24h: input.low24h };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/asset_classes/xstock_spot/active-dispatch.ts:301 `console.error(`[P19-B4a][C2][DISPATCH_ERR][CRITICAL] ${input.symbol}/${input.strategyKey}: ${err?.message ?? e` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/asset_classes/xstock_spot/active-dispatch.ts:301 `console.error(`[P19-B4a][C2][DISPATCH_ERR][CRITICAL] ${input.symbol}/${input.strategyKey}: ${err?.message ?? e` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X3.4#2 server/asset_classes/xstock_spot/active-dispatch.ts:300
absent input: confidence · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `_dispatchErrors++;`
R4a list: of _dispatchErrors
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · CLASS: ___ · R6: ___

## X3.5#1 server/asset_classes/xstock_spot/active-dispatch.ts:238
absent input: strategy · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `if (!(input.strategyKey in STRATEGY_DISPLAY_NAMES)) { throw new Error(`unknown strategy '${input.strategyKey}'`
R4a list: of input, STRATEGY_DISPLAY_NAMES
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/active-dispatch.ts:239 throw `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/active-dispatch.ts:279 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/active-dispatch.ts:281 return `return;` · CLASS: ___ · R6: ___
  - E4 server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/active-dispatch.ts:241 `const mappedStrategy = STRATEGY_ALIAS[input.strategyKey] ?? input.strategyKey;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/asset_classes/xstock_spot/active-dispatch.ts:241 `const mappedStrategy = STRATEGY_ALIAS[input.strategyKey] ?? input.strategyKey;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/asset_classes/xstock_spot/active-dispatch.ts:244 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/asset_classes/xstock_spot/active-dispatch.ts:246 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/asset_classes/xstock_spot/active-dispatch.ts:247 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/asset_classes/xstock_spot/active-dispatch.ts:248 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/asset_classes/xstock_spot/active-dispatch.ts:249 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/asset_classes/xstock_spot/active-dispatch.ts:252 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/asset_classes/xstock_spot/active-dispatch.ts:253 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/asset_classes/xstock_spot/active-dispatch.ts:257 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/asset_classes/xstock_spot/active-dispatch.ts:258 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/asset_classes/xstock_spot/active-dispatch.ts:260 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/asset_classes/xstock_spot/active-dispatch.ts:260 `const rawSignal: StrategySignal = { symbol: input.symbol, strategy: mappedStrategy as StrategySignal['strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/asset_classes/xstock_spot/active-dispatch.ts:280 `console.warn(`[B-BALANCE-SESSION-PAIRING][XSTOCK_DISPATCH_REFUSED] ${input.symbol}/${input.strategyKey}: ${e.r` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/asset_classes/xstock_spot/active-dispatch.ts:280 `console.warn(`[B-BALANCE-SESSION-PAIRING][XSTOCK_DISPATCH_REFUSED] ${input.symbol}/${input.strategyKey}: ${e.r` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/asset_classes/xstock_spot/active-dispatch.ts:290 `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/asset_classes/xstock_spot/active-dispatch.ts:291 `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/asset_classes/xstock_spot/active-dispatch.ts:292 `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/asset_classes/xstock_spot/active-dispatch.ts:294 `const marketContext = { atr: input.atr, high24h: input.high24h, low24h: input.low24h };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/asset_classes/xstock_spot/active-dispatch.ts:294 `const marketContext = { atr: input.atr, high24h: input.high24h, low24h: input.low24h };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/asset_classes/xstock_spot/active-dispatch.ts:294 `const marketContext = { atr: input.atr, high24h: input.high24h, low24h: input.low24h };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/asset_classes/xstock_spot/active-dispatch.ts:301 `console.error(`[P19-B4a][C2][DISPATCH_ERR][CRITICAL] ${input.symbol}/${input.strategyKey}: ${err?.message ?? e` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/asset_classes/xstock_spot/active-dispatch.ts:301 `console.error(`[P19-B4a][C2][DISPATCH_ERR][CRITICAL] ${input.symbol}/${input.strategyKey}: ${err?.message ?? e` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X3.7#1 server/asset_classes/xstock_spot/active-dispatch.ts:283
absent input: atr · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }`
R4a list: of sizingContext, storage
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/active-dispatch.ts:296 `await orch.dispatchExternalSignal(rawSignal, mappedStrategy as StrategyType, sizingContext, marketContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X3.7#2 server/services/signal-orchestrator.ts:1641
absent input: atr · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const _b2Atr = marketContext?.atr ?? sizingContext.atr;`
R4a list: of _b2Atr
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:1665 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:1645 `const _b2 = normalizeAndGateTarget({ entryPrice: rawSignal.entryPrice, stopPrice: rawSignal.stopPrice, targetP` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:1653 `recordNormalizerAtr(strategyId, sizingContext.assetClass, _b2Atr ?? NaN);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X3.7#3 server/services/signal-orchestrator.ts:1775
absent input: atr · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS`
R4a list: of sqeSignalInput
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:1793 `readyToBuyService.queueSQESignal(sqeSignalInput).catch(err => { observeEntryGateEvaluation(entryGateEvaluation` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X3.9#1 server/services/signal-orchestrator.ts:387
absent input: DBS · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function resolveDbsScoreAtQueue @ server/services/signal-orchestrator.ts:387
site: `export function resolveDbsScoreAtQueue( assetClass: string, fx5DbsScore: number | null | undefined, getXstockD`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:392 return `return assetClass === 'crypto_spot' ? fx5DbsScore : getXstockDbsScore();` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:393 fallthrough to function end `` · CLASS: ___ · R6: ___

## X3.9#2 server/services/signal-orchestrator.ts:1177
absent input: DBS · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const resolvedDbsScoreAtQueue = resolveDbsScoreAtQueue( sizingContext.assetClass, fx5Data?.dbsScore, () => get`
R4a list: of resolvedDbsScoreAtQueue
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:1221 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:1297 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:1316 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:1510 return `return null;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:1540 return `return null;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:1549 return `return null;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · CLASS: ___ · R6: ___
  - E8 server/services/signal-orchestrator.ts:1665 return `return null;` · CLASS: ___ · R6: ___
  - E9 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E10 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:1242 `const _mtDecision = decideMakerTaker({ entryPrice: rawSignal.entryPrice, // ⛔⛔ ROW `8c` SWITCH-ON — FLIPPED IN` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:1702 `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
