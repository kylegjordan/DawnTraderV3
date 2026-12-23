# R5 path cards · C07 · 22 anchors · 162 exits

## X2.2#1 server/asset_classes/xstock_spot/detect-indicators.ts:31
absent input: DBS in indicators · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildXstockDetectIndicators @ server/asset_classes/xstock_spot/detect-indicators.ts:25
site: `return { ...mceIndicators, dbsScore: propagatedDbs?.score, dbsCategory: propagatedDbs?.category, dbsSlope: pro`
PATH: ___
  - E1 server/asset_classes/xstock_spot/detect-indicators.ts:29 return `return { ...mceIndicators, dbsScore: propagatedDbs?.score, dbsCategory: propagatedDbs?.category, dbsSlope: pro` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/detect-indicators.ts:35 fallthrough to function end `` · CLASS: ___ · R6: ___

## X2.3#1 server/services/market-context-engine.ts:1351
absent input: macro modifier · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `const v = getCachedConstant<number>('mce_config', 'macro_modifier', { exchange: '*', assetClass, regime: '*', `
PATH: ___
  - E1 server/services/market-context-engine.ts:1368 throw `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` · CLASS: ___ · R6: ___
  - E2 server/services/market-context-engine.ts:1389 throw `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` · CLASS: ___ · R6: ___
  - E3 server/services/market-context-engine.ts:1396 throw `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` · CLASS: ___ · R6: ___
  - E4 server/services/market-context-engine.ts:1421 throw `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` · CLASS: ___ · R6: ___
  - E5 server/services/market-context-engine.ts:1602 return `return context;` · CLASS: ___ · R6: ___
  - E6 server/services/market-context-engine.ts:1603 fallthrough to function end `` · CLASS: ___ · R6: ___

## X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438
absent input: DI · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `laneRealDi = imfResult.metrics.DI ?? undefined;`
PATH: ___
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

## X2.5#2 server/asset_classes/xstock_spot/eval-cycle.ts:834
absent input: DI · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `const DI = laneRealDi;`
PATH: ___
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

## X2.5#3 server/asset_classes/xstock_spot/eval-cycle.ts:1234
absent input: DI · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `const xOpenTrade = { symbol, assetClass: ASSET_CLASS, // P19-B7.2d (#434): the maker/taker decision + B7.2c pe`
PATH: ___
  - E1 server/asset_classes/xstock_spot/eval-cycle.ts:1500 fallthrough to function end `` · CLASS: ___ · R6: ___

## X2.6#1 server/asset_classes/xstock_spot/eval-cycle.ts:509
absent input: no strategies · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `if (regimeStrategies.length === 0) { console.log(`[B79.0m.b2][EVAL] ${symbol} regime=${regime} — no strategies`
PATH: ___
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

## X2.7#1 server/asset_classes/xstock_spot/eval-cycle.ts:577
absent input: DNA fields · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `const stratPatternInput = bestDetectedPattern ? { pattern: canonicalPatternName ?? bestDetectedPattern.pattern`
PATH: ___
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

## X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777
absent input: ATR · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `const _b3x = normalizeAndGateTarget({ entryPrice, stopPrice: stopLoss, targetPrice: takeProfit, minRR: _b3xGat`
PATH: ___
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

## X2.10#1 server/core/math/cost-model.ts:245
absent input: measured spread · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getCachedCostMetrics @ server/core/math/cost-model.ts:214
site: `if (assetClass === 'xstock_spot') { const defaults = getDefaultCostComponentsForAssetClass(assetClass, symbol)`
PATH: ___
  - E1 server/core/math/cost-model.ts:249 return `return { ...defaults, spread: measured, spreadSource: 'measured' };` · CLASS: ___ · R6: ___
  - E2 server/core/math/cost-model.ts:251 return `return { ...defaults, spreadSource: 'static_fallback' };` · CLASS: ___ · R6: ___
  - E3 server/core/math/cost-model.ts:253 return `return getDefaultCostComponentsForAssetClass(assetClass, symbol);` · CLASS: ___ · R6: ___
  - E4 server/core/math/cost-model.ts:254 fallthrough to function end `` · CLASS: ___ · R6: ___

## X3.1#1 server/asset_classes/xstock_spot/active-dispatch.ts:175
absent input: engine / class gate / orchestrator · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `_dormantSkips++;`
PATH: ___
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
PATH: ___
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
PATH: ___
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
PATH: ___
  - E1 server/asset_classes/xstock_spot/active-dispatch.ts:204 return `return;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/active-dispatch.ts:229 return `return;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/active-dispatch.ts:234 throw `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` · CLASS: ___ · R6: ___
  - E4 server/asset_classes/xstock_spot/active-dispatch.ts:239 throw `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · CLASS: ___ · R6: ___
  - E5 server/asset_classes/xstock_spot/active-dispatch.ts:279 throw `throw e;` · CLASS: ___ · R6: ___
  - E6 server/asset_classes/xstock_spot/active-dispatch.ts:281 return `return;` · CLASS: ___ · R6: ___
  - E7 server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · CLASS: ___ · R6: ___

## X3.2#2 server/asset_classes/xstock_spot/fill-safety-config.ts:86
absent input: fill-safety config · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function resolveXstockFillSafetyConfig @ server/asset_classes/xstock_spot/fill-safety-config.ts:74
site: `const missing = REQUIRED_KEYS.filter((k) => typeof rows[k] !== 'number');`
PATH: ___
  - E1 server/asset_classes/xstock_spot/fill-safety-config.ts:106 return `return value;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/fill-safety-config.ts:107 fallthrough to function end `` · CLASS: ___ · R6: ___

## X3.4#1 server/asset_classes/xstock_spot/active-dispatch.ts:233
absent input: confidence · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `if (!(input.predictiveConfidence >= 0 && input.predictiveConfidence <= 1)) { throw new Error(`predictiveConfid`
PATH: ___
  - E1 server/asset_classes/xstock_spot/active-dispatch.ts:234 throw `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/active-dispatch.ts:239 throw `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/active-dispatch.ts:279 throw `throw e;` · CLASS: ___ · R6: ___
  - E4 server/asset_classes/xstock_spot/active-dispatch.ts:281 return `return;` · CLASS: ___ · R6: ___
  - E5 server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · CLASS: ___ · R6: ___

## X3.4#2 server/asset_classes/xstock_spot/active-dispatch.ts:300
absent input: confidence · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `_dispatchErrors++;`
PATH: ___
  - E1 server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · CLASS: ___ · R6: ___

## X3.5#1 server/asset_classes/xstock_spot/active-dispatch.ts:238
absent input: strategy · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `if (!(input.strategyKey in STRATEGY_DISPLAY_NAMES)) { throw new Error(`unknown strategy '${input.strategyKey}'`
PATH: ___
  - E1 server/asset_classes/xstock_spot/active-dispatch.ts:239 throw `throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/active-dispatch.ts:279 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/active-dispatch.ts:281 return `return;` · CLASS: ___ · R6: ___
  - E4 server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · CLASS: ___ · R6: ___

## X3.7#1 server/asset_classes/xstock_spot/active-dispatch.ts:283
absent input: atr · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }`
PATH: ___
  - E1 server/asset_classes/xstock_spot/active-dispatch.ts:303 fallthrough to function end `` · CLASS: ___ · R6: ___

## X3.7#2 server/services/signal-orchestrator.ts:1641
absent input: atr · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const _b2Atr = marketContext?.atr ?? sizingContext.atr;`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:1665 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## X3.7#3 server/services/signal-orchestrator.ts:1775
absent input: atr · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## X3.9#1 server/services/signal-orchestrator.ts:387
absent input: DBS · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function resolveDbsScoreAtQueue @ server/services/signal-orchestrator.ts:387
site: `export function resolveDbsScoreAtQueue( assetClass: string, fx5DbsScore: number | null | undefined, getXstockD`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:392 return `return assetClass === 'crypto_spot' ? fx5DbsScore : getXstockDbsScore();` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:393 fallthrough to function end `` · CLASS: ___ · R6: ___

## X3.9#2 server/services/signal-orchestrator.ts:1177
absent input: DBS · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const resolvedDbsScoreAtQueue = resolveDbsScoreAtQueue( sizingContext.assetClass, fx5Data?.dbsScore, () => get`
PATH: ___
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
