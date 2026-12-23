# Path cards · C03 · 22 anchors · exits 66 · R4a reads 148 · R4b uses 4

## C3.15#1 server/services/signal-orchestrator.ts:1641
absent input: ATR · asset class shared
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

## C3.17#1 server/core/cache/cost-cache.ts:175
absent input: crypto spread / slippage / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function setCostMetrics @ server/core/cache/cost-cache.ts:148
site: `const clamped: CostMetrics = { // The clamp bounds MEASURED quantities only (a bad tick can blow out a // spre`
R4a list: of clamped, Math
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/cache/cost-cache.ts:179 return `return clamped;` · CLASS: ___ · R6: ___
  - E2 server/core/cache/cost-cache.ts:180 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/cache/cost-cache.ts:178 `cache.set(key, { v: clamped, t: Date.now(), assetClass, symbol });` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/cache/cost-cache.ts:179 `return clamped;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C3.17#2 server/core/math/cost-model.ts:81
absent input: crypto spread / slippage / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getFrictionForAssetClass @ server/core/math/cost-model.ts:72
site: `return { ...CRYPTO_SPOT_FRICTION, ...resolveFeeRates(assetClass) };`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/math/cost-model.ts:81 return `return { ...CRYPTO_SPOT_FRICTION, ...resolveFeeRates(assetClass) };` · CLASS: ___ · R6: ___
  - E2 server/core/math/cost-model.ts:83 return `return { ...XSTOCK_SPOT_FRICTION, ...resolveFeeRates(assetClass) };` · CLASS: ___ · R6: ___
  - E3 server/core/math/cost-model.ts:90 throw `throw new Error( `[B79.0n.MCE][cost-model] assetClass='${assetClass}' has no friction model wired. ` + `Onboar` · CLASS: ___ · R6: ___
  - E4 server/core/math/cost-model.ts:100 throw `throw new Error(`[B79.0n.MCE][cost-model] unreachable assetClass=${String(_exhaustive)}`);` · CLASS: ___ · R6: ___
  - E5 server/core/math/cost-model.ts:103 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.17#3 server/core/math/cost-model.ts:115
absent input: crypto spread / slippage / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function resolveFeeRates @ server/core/math/cost-model.ts:115
site: `function resolveFeeRates(assetClass: AssetClass): { feeRateTaker: number; feeRateMaker: number } { const key =`
R4a list: of key
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/math/cost-model.ts:117 return `return { feeRateTaker: getCachedNumberRequired('fee_model', 'spot_taker_fee', key), feeRateMaker: getCachedNum` · CLASS: ___ · R6: ___
  - E2 server/core/math/cost-model.ts:121 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.17#4 server/core/math/cost-model.ts:214
absent input: crypto spread / slippage / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getCachedCostMetrics @ server/core/math/cost-model.ts:214
site: `export function getCachedCostMetrics(symbol: string, assetClass: AssetClass): CostComponents { // B79.0n.MCE: `
R4a list: of measured, defaults
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/math/cost-model.ts:233 return `return { fee: getFrictionForAssetClass('crypto_spot').feeRateTaker, slippage: measured.slippage, spread: measu` · CLASS: ___ · R6: ___
  - E2 server/core/math/cost-model.ts:249 return `return { ...defaults, spread: measured, spreadSource: 'measured' };` · CLASS: ___ · R6: ___
  - E3 server/core/math/cost-model.ts:251 return `return { ...defaults, spreadSource: 'static_fallback' };` · CLASS: ___ · R6: ___
  - E4 server/core/math/cost-model.ts:253 return `return getDefaultCostComponentsForAssetClass(assetClass, symbol);` · CLASS: ___ · R6: ___
  - E5 server/core/math/cost-model.ts:254 fallthrough to function end `` · CLASS: ___ · R6: ___

## C4.1#1 server/core/filters/signal_quality_evaluator.ts:525
absent input: chosenNetEv · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
site: `if (input.chosenNetEv == null || !Number.isFinite(input.chosenNetEv)) { failures.push(`NetEVMissing: no finite`
R4a list: of Number, failures, input
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:675 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/filters/signal_quality_evaluator.ts:530 `applyPlanGates(input, options, failures);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/filters/signal_quality_evaluator.ts:530 `applyPlanGates(input, options, failures);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/filters/signal_quality_evaluator.ts:534 `failures.push(`RegimeWeight ${regimeWeight.toFixed(4)} < ${thresholds.regimeWeightMin}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/core/filters/signal_quality_evaluator.ts:539 `if (input.entryPrice && input.targetPrice && input.regime) { // B79.0n.SCORING (2026-05-26): assetClass thread` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/core/filters/signal_quality_evaluator.ts:539 `if (input.entryPrice && input.targetPrice && input.regime) { // B79.0n.SCORING (2026-05-26): assetClass thread` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/core/filters/signal_quality_evaluator.ts:539 `if (input.entryPrice && input.targetPrice && input.regime) { // B79.0n.SCORING (2026-05-26): assetClass thread` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/core/filters/signal_quality_evaluator.ts:541 `const predictiveConf = getPredictiveConfidence(input.assetClass, canonicalSymbol, input.regime, input.strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/core/filters/signal_quality_evaluator.ts:541 `const predictiveConf = getPredictiveConfidence(input.assetClass, canonicalSymbol, input.regime, input.strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/core/filters/signal_quality_evaluator.ts:541 `const predictiveConf = getPredictiveConfidence(input.assetClass, canonicalSymbol, input.regime, input.strategy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/core/filters/signal_quality_evaluator.ts:543 `const _b45Fee = getFrictionForAssetClass(input.assetClass).feeRateTaker;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/core/filters/signal_quality_evaluator.ts:544 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, predictiveConf, _` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/core/filters/signal_quality_evaluator.ts:544 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, predictiveConf, _` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/core/filters/signal_quality_evaluator.ts:544 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, predictiveConf, _` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/core/filters/signal_quality_evaluator.ts:544 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, predictiveConf, _` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/core/filters/signal_quality_evaluator.ts:545 `const expectedROI = (input.targetPrice - input.entryPrice) / input.entryPrice;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/core/filters/signal_quality_evaluator.ts:545 `const expectedROI = (input.targetPrice - input.entryPrice) / input.entryPrice;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/core/filters/signal_quality_evaluator.ts:545 `const expectedROI = (input.targetPrice - input.entryPrice) / input.entryPrice;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/core/filters/signal_quality_evaluator.ts:546 `const dynamicROI = getDynamicROIThreshold(input.regime, input.assetClass, predictiveConf);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/core/filters/signal_quality_evaluator.ts:546 `const dynamicROI = getDynamicROIThreshold(input.regime, input.assetClass, predictiveConf);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/core/filters/signal_quality_evaluator.ts:547 `failures.push(`ROI ${(expectedROI * 100).toFixed(2)}% < ${(dynamicROI * 100).toFixed(2)}% for ${input.regime} ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/core/filters/signal_quality_evaluator.ts:547 `failures.push(`ROI ${(expectedROI * 100).toFixed(2)}% < ${(dynamicROI * 100).toFixed(2)}% for ${input.regime} ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/core/filters/signal_quality_evaluator.ts:551 `logSkippedSignal({ symbol: canonicalSymbol, reason: 'Low_ROI', regime: input.regime, expectedROI, minROI: dyna` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/core/filters/signal_quality_evaluator.ts:554 `logSkippedSignal({ symbol: canonicalSymbol, reason: 'Low_ROI', regime: input.regime, expectedROI, minROI: dyna` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/core/filters/signal_quality_evaluator.ts:555 `logSkippedSignal({ symbol: canonicalSymbol, reason: 'Low_ROI', regime: input.regime, expectedROI, minROI: dyna` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/core/filters/signal_quality_evaluator.ts:560 `console.log(`[11.7C][SQE][ROI_Gate] Skipping ${canonicalSymbol}: ROI ${(expectedROI * 100).toFixed(2)}% < min ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/core/filters/signal_quality_evaluator.ts:590 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/core/filters/signal_quality_evaluator.ts:592 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/core/filters/signal_quality_evaluator.ts:593 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/core/filters/signal_quality_evaluator.ts:594 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/core/filters/signal_quality_evaluator.ts:597 `for (const b of amr.blocks) failures.push(`AMR ${b.gate}: ${b.reason}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/core/filters/signal_quality_evaluator.ts:609 `if (!options.skipGovernanceGate && input.regimeStability) { const dependency = getStrategyDependency(input.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/core/filters/signal_quality_evaluator.ts:610 `const dependency = getStrategyDependency(input.strategy);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/core/filters/signal_quality_evaluator.ts:611 `if (!isStrategyEligible(input.strategy, input.regimeStability, dependency)) { if (options.gateShadowMode) { //` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/core/filters/signal_quality_evaluator.ts:611 `if (!isStrategyEligible(input.strategy, input.regimeStability, dependency)) { if (options.gateShadowMode) { //` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/core/filters/signal_quality_evaluator.ts:622 `console.log(`[P19-B8.5][GOV_GATE_SHADOW] ${canonicalSymbol}/${input.strategy}: would-BLOCK — ${dependency} dep` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/core/filters/signal_quality_evaluator.ts:622 `console.log(`[P19-B8.5][GOV_GATE_SHADOW] ${canonicalSymbol}/${input.strategy}: would-BLOCK — ${dependency} dep` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/core/filters/signal_quality_evaluator.ts:622 `console.log(`[P19-B8.5][GOV_GATE_SHADOW] ${canonicalSymbol}/${input.strategy}: would-BLOCK — ${dependency} dep` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/core/filters/signal_quality_evaluator.ts:624 `failures.push(`Governance: ${input.strategy} (${dependency} dep) blocked in ${input.regimeStability}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/core/filters/signal_quality_evaluator.ts:624 `failures.push(`Governance: ${input.strategy} (${dependency} dep) blocked in ${input.regimeStability}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/core/filters/signal_quality_evaluator.ts:624 `failures.push(`Governance: ${input.strategy} (${dependency} dep) blocked in ${input.regimeStability}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/core/filters/signal_quality_evaluator.ts:625 `console.log(`[11.7R-E][SQE] GOVERNANCE BLOCK: ${canonicalSymbol} ${input.strategy} (${dependency} dep) in ${in` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/core/filters/signal_quality_evaluator.ts:625 `console.log(`[11.7R-E][SQE] GOVERNANCE BLOCK: ${canonicalSymbol} ${input.strategy} (${dependency} dep) in ${in` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/core/filters/signal_quality_evaluator.ts:630 `const passed = failures.length === 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A44 server/core/filters/signal_quality_evaluator.ts:633 `const reason = passed ? 'thresholds_met' : failures[0]?.split(' ')[0] || 'unknown';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A45 server/core/filters/signal_quality_evaluator.ts:636 `console.log(`[11.0B][SQE_EVAL] ${status} symbol=${canonicalSymbol} strategy=${input.strategy} assetClass=${inp` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A46 server/core/filters/signal_quality_evaluator.ts:636 `console.log(`[11.0B][SQE_EVAL] ${status} symbol=${canonicalSymbol} strategy=${input.strategy} assetClass=${inp` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A47 server/core/filters/signal_quality_evaluator.ts:642 `dataAggregator.capture('SQE_EVAL', { symbol: canonicalSymbol, strategy: input.strategy, finalScore: finalScore` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A48 server/core/filters/signal_quality_evaluator.ts:651 `diagnosticTrace.traceSQE( canonicalSymbol, input.strategy, { finalScore: finalScore, regimeWeight: regimeWeigh` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A49 server/core/filters/signal_quality_evaluator.ts:667 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A50 server/core/filters/signal_quality_evaluator.ts:669 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A51 server/core/filters/signal_quality_evaluator.ts:672 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A52 server/core/filters/signal_quality_evaluator.ts:673 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C4.1#2 server/core/filters/signal_quality_evaluator.ts:744
absent input: chosenNetEv · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQualitySync @ server/core/filters/signal_quality_evaluator.ts:681
site: `if (input.chosenNetEv == null || !Number.isFinite(input.chosenNetEv)) { failures.push(`NetEVMissing: no finite`
R4a list: of Number, failures, input
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/filters/signal_quality_evaluator.ts:782 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: { final` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:795 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/filters/signal_quality_evaluator.ts:749 `applyPlanGates(input, {}, failures);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/filters/signal_quality_evaluator.ts:749 `applyPlanGates(input, {}, failures);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/filters/signal_quality_evaluator.ts:752 `if (input.entryPrice && input.targetPrice && input.regime) { // B-4.5: fee REQUIRED; `undefined` keeps the pre` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/core/filters/signal_quality_evaluator.ts:752 `if (input.entryPrice && input.targetPrice && input.regime) { // B-4.5: fee REQUIRED; `undefined` keeps the pre` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/core/filters/signal_quality_evaluator.ts:752 `if (input.entryPrice && input.targetPrice && input.regime) { // B-4.5: fee REQUIRED; `undefined` keeps the pre` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/core/filters/signal_quality_evaluator.ts:754 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, undefined, getFri` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/core/filters/signal_quality_evaluator.ts:754 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, undefined, getFri` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/core/filters/signal_quality_evaluator.ts:754 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, undefined, getFri` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/core/filters/signal_quality_evaluator.ts:754 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, undefined, getFri` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/core/filters/signal_quality_evaluator.ts:754 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, undefined, getFri` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/core/filters/signal_quality_evaluator.ts:755 `const expectedROI = (input.targetPrice - input.entryPrice) / input.entryPrice;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/core/filters/signal_quality_evaluator.ts:755 `const expectedROI = (input.targetPrice - input.entryPrice) / input.entryPrice;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/core/filters/signal_quality_evaluator.ts:755 `const expectedROI = (input.targetPrice - input.entryPrice) / input.entryPrice;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/core/filters/signal_quality_evaluator.ts:756 `const minROI = getMinROIForRegime(input.regime, input.assetClass);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/core/filters/signal_quality_evaluator.ts:756 `const minROI = getMinROIForRegime(input.regime, input.assetClass);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/core/filters/signal_quality_evaluator.ts:757 `failures.push(`ROI ${(expectedROI * 100).toFixed(2)}% < ${(minROI * 100).toFixed(2)}% for ${input.regime}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/core/filters/signal_quality_evaluator.ts:757 `failures.push(`ROI ${(expectedROI * 100).toFixed(2)}% < ${(minROI * 100).toFixed(2)}% for ${input.regime}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/core/filters/signal_quality_evaluator.ts:761 `logSkippedSignal({ symbol: canonicalSymbol, reason: 'Low_ROI', regime: input.regime, expectedROI, minROI, sign` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/core/filters/signal_quality_evaluator.ts:764 `logSkippedSignal({ symbol: canonicalSymbol, reason: 'Low_ROI', regime: input.regime, expectedROI, minROI, sign` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/core/filters/signal_quality_evaluator.ts:765 `logSkippedSignal({ symbol: canonicalSymbol, reason: 'Low_ROI', regime: input.regime, expectedROI, minROI, sign` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/core/filters/signal_quality_evaluator.ts:773 `const passed = failures.length === 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/core/filters/signal_quality_evaluator.ts:776 `const reason = passed ? 'thresholds_met' : failures[0]?.split(' ')[0] || 'unknown';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/core/filters/signal_quality_evaluator.ts:778 `console.log(`[11.0D][SQE_EVAL] ${status} symbol=${canonicalSymbol} strategy=${input.strategy} assetClass=${inp` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/core/filters/signal_quality_evaluator.ts:778 `console.log(`[11.0D][SQE_EVAL] ${status} symbol=${canonicalSymbol} strategy=${input.strategy} assetClass=${inp` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/core/filters/signal_quality_evaluator.ts:784 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: { final` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/core/filters/signal_quality_evaluator.ts:786 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: { final` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/core/filters/signal_quality_evaluator.ts:792 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: { final` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/core/filters/signal_quality_evaluator.ts:793 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: { final` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C4.2#1 server/core/filters/signal_quality_evaluator.ts:480
absent input: finalScore / regimeWeight · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
site: `const finalScore = input.finalScore ?? 0;`
R4a list: of finalScore
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:675 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/filters/signal_quality_evaluator.ts:509 `if (finalScore < effectiveMinFinalScore) { console.log(`[P19-B8.5a][SQE][FINALSCORE_SHADOW] ${canonicalSymbol}` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/filters/signal_quality_evaluator.ts:510 `console.log(`[P19-B8.5a][SQE][FINALSCORE_SHADOW] ${canonicalSymbol}/${input.strategy}: would-have-rejected — F` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/filters/signal_quality_evaluator.ts:515 `emitSqeShadow( { symbol: canonicalSymbol, strategy: input.strategy, assetClass: input.assetClass ?? 'unknown',` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/core/filters/signal_quality_evaluator.ts:556 `logSkippedSignal({ symbol: canonicalSymbol, reason: 'Low_ROI', regime: input.regime, expectedROI, minROI: dyna` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/core/filters/signal_quality_evaluator.ts:636 `console.log(`[11.0B][SQE_EVAL] ${status} symbol=${canonicalSymbol} strategy=${input.strategy} assetClass=${inp` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/core/filters/signal_quality_evaluator.ts:643 `dataAggregator.capture('SQE_EVAL', { symbol: canonicalSymbol, strategy: input.strategy, finalScore: finalScore` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/core/filters/signal_quality_evaluator.ts:643 `dataAggregator.capture('SQE_EVAL', { symbol: canonicalSymbol, strategy: input.strategy, finalScore: finalScore` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/core/filters/signal_quality_evaluator.ts:653 `diagnosticTrace.traceSQE( canonicalSymbol, input.strategy, { finalScore: finalScore, regimeWeight: regimeWeigh` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/core/filters/signal_quality_evaluator.ts:653 `diagnosticTrace.traceSQE( canonicalSymbol, input.strategy, { finalScore: finalScore, regimeWeight: regimeWeigh` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/core/filters/signal_quality_evaluator.ts:661 `const clampedMetrics = { finalScore: Math.max(0, Math.min(1, finalScore)), regimeWeight: Math.max(0, Math.min(` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/core/filters/signal_quality_evaluator.ts:661 `const clampedMetrics = { finalScore: Math.max(0, Math.min(1, finalScore)), regimeWeight: Math.max(0, Math.min(` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C4.2#2 server/core/filters/signal_quality_evaluator.ts:513
absent input: finalScore / regimeWeight · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
site: `emitSqeShadow( { symbol: canonicalSymbol, strategy: input.strategy, assetClass: input.assetClass ?? 'unknown',`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:675 fallthrough to function end `` · CLASS: ___ · R6: ___

## C4.3#1 server/core/filters/signal_quality_evaluator.ts:341
absent input: plan entry / target · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function applyPlanGates @ server/core/filters/signal_quality_evaluator.ts:341
site: `export function applyPlanGates(input: SQEInput, options: SQEOptions, failures: string[]): EntryWindowOutcome |`
R4a list: of entry, phase, cls, t, Number, failures, outcome, w, err, console, r, why
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/filters/signal_quality_evaluator.ts:342 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:396 return `return outcome;` · CLASS: ___ · R6: ___
  - E3 server/core/filters/signal_quality_evaluator.ts:397 fallthrough to function end `` · CLASS: ___ · R6: ___

## C4.5#1 server/core/filters/signal_quality_evaluator.ts:81
absent input: score thresholds · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getSQEModuleDefaults @ server/core/filters/signal_quality_evaluator.ts:81
site: `function getSQEModuleDefaults(): { minFinalScore: number; minRegimeWeight: number } { return { minFinalScore: `
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/filters/signal_quality_evaluator.ts:82 return `return { minFinalScore: getCachedNumberRequired('sqe_config', 'min_final_score', _SQE_GK), minRegimeWeight: ge` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:86 fallthrough to function end `` · CLASS: ___ · R6: ___

## C4.5#2 server/core/filters/signal_quality_evaluator.ts:203
absent input: score thresholds · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getSQEThresholdsFromConfig @ server/core/filters/signal_quality_evaluator.ts:198
site: `let mcDefaults: { minFinalScore: number; minRegimeWeight: number };`
R4a list: of mcDefaults
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/filters/signal_quality_evaluator.ts:235 return `return { finalScoreMin: parseFloat(filters.finalScoreMin || String(mcDefaults.minFinalScore)), regimeWeightMin` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:244 return `return { finalScoreMin: mcDefaults.minFinalScore, regimeWeightMin: mcDefaults.minRegimeWeight, };` · CLASS: ___ · R6: ___
  - E3 server/core/filters/signal_quality_evaluator.ts:248 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/filters/signal_quality_evaluator.ts:205 `mcDefaults = getSQEModuleDefaults();` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/filters/signal_quality_evaluator.ts:226 `mcDefaults = { minFinalScore: SQE_DEFAULT_THRESHOLDS.MIN_FINAL_SCORE, minRegimeWeight: SQE_DEFAULT_THRESHOLDS.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/filters/signal_quality_evaluator.ts:236 `return { finalScoreMin: parseFloat(filters.finalScoreMin || String(mcDefaults.minFinalScore)), regimeWeightMin` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/core/filters/signal_quality_evaluator.ts:237 `return { finalScoreMin: parseFloat(filters.finalScoreMin || String(mcDefaults.minFinalScore)), regimeWeightMin` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/core/filters/signal_quality_evaluator.ts:245 `return { finalScoreMin: mcDefaults.minFinalScore, regimeWeightMin: mcDefaults.minRegimeWeight, };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/core/filters/signal_quality_evaluator.ts:246 `return { finalScoreMin: mcDefaults.minFinalScore, regimeWeightMin: mcDefaults.minRegimeWeight, };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C4.8#1 server/core/rtb/ready_to_buy_service.ts:588
absent input: any throw above · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function recordQueueFailure @ server/core/rtb/ready_to_buy_service.ts:588
site: `recordQueueFailure(symbol: string, strategy: string, error: unknown): void { this.queueFailureCount++; this.la`
R4a list: of this.queueFailureCount, this.lastQueueFailure, Date, console
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of this.queueFailureCount ++ (root this.queueFailureCount) @ server/core/rtb/ready_to_buy_service.ts:589, this.lastQueueFailure = (root this.lastQueueFailure) @ server/c
PATH: ___
exits:
  - E1 server/core/rtb/ready_to_buy_service.ts:600 fallthrough to function end `` · CLASS: ___ · R6: ___
R4b this-field uses:
  - B1 queueFailureCount binding write server/core/rtb/ready_to_buy_service.ts:584 `private queueFailureCount = 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B2 queueFailureCount read server/core/rtb/ready_to_buy_service.ts:604 `return { count: this.queueFailureCount, last: this.lastQueueFailure };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B3 lastQueueFailure binding write server/core/rtb/ready_to_buy_service.ts:585 `private lastQueueFailure: { at: number; symbol: string; strategy: string; error: string } | null = null;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B4 lastQueueFailure read server/core/rtb/ready_to_buy_service.ts:604 `return { count: this.queueFailureCount, last: this.lastQueueFailure };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C4.8#2 server/services/signal-orchestrator.ts:1793
absent input: any throw above · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `readyToBuyService.queueSQESignal(sqeSignalInput).catch(err => { observeEntryGateEvaluation(entryGateEvaluation`
R4a list: of readyToBuyService
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## C5.3#1 server/core/rtb/ready_to_buy_service.ts:1185
absent input: live ask · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/core/rtb/ready_to_buy_service.ts:1051
site: `const _rpAsk: RetirementAsk = asks?.get(`${mode}:${signal.symbol}:${signal.strategy}`) ?? { ok: false, reason:`
R4a list: of _rpAsk, asks
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/rtb/ready_to_buy_service.ts:1207 return `return;` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:1226 throw `throw new Error('row 8c: sided triple without a recorded maker entry');` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:1346 return `return;` · CLASS: ___ · R6: ___
  - E4 server/core/rtb/ready_to_buy_service.ts:1431 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/rtb/ready_to_buy_service.ts:1191 `const _rp = decideRetirement({ assetClass: _rpClass, ask: _rpAsk, stopPrice: _rpStop, targetPrice: _rpTarget, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/rtb/ready_to_buy_service.ts:1195 `const _askQ = _rpAsk as Extract<RetirementAsk, { ok: true }>;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/rtb/ready_to_buy_service.ts:1209 `if (_rpAsk.ok) this._maybeArchivePriceShadow(mode, signal, sqeAssetClass, _rpAsk, _rpStop, _rpTarget, _refresh` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/core/rtb/ready_to_buy_service.ts:1209 `if (_rpAsk.ok) this._maybeArchivePriceShadow(mode, signal, sqeAssetClass, _rpAsk, _rpStop, _rpTarget, _refresh` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/core/rtb/ready_to_buy_service.ts:1210 `_rpPriced = _rpAsk.ok ? { ok: true, price: _rpAsk.ask, ageMs: _rpAsk.ageMs, source: _rpAsk.basis } : { ok: fal` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/core/rtb/ready_to_buy_service.ts:1210 `_rpPriced = _rpAsk.ok ? { ok: true, price: _rpAsk.ask, ageMs: _rpAsk.ageMs, source: _rpAsk.basis } : { ok: fal` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/core/rtb/ready_to_buy_service.ts:1210 `_rpPriced = _rpAsk.ok ? { ok: true, price: _rpAsk.ask, ageMs: _rpAsk.ageMs, source: _rpAsk.basis } : { ok: fal` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/core/rtb/ready_to_buy_service.ts:1210 `_rpPriced = _rpAsk.ok ? { ok: true, price: _rpAsk.ask, ageMs: _rpAsk.ageMs, source: _rpAsk.basis } : { ok: fal` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/core/rtb/ready_to_buy_service.ts:1210 `_rpPriced = _rpAsk.ok ? { ok: true, price: _rpAsk.ask, ageMs: _rpAsk.ageMs, source: _rpAsk.basis } : { ok: fal` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/core/rtb/ready_to_buy_service.ts:1211 `this._tallyPricedHour(sqeAssetClass, normalizedSymbol, _rpAsk.ok);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/core/rtb/ready_to_buy_service.ts:1220 `if (_rpAsk.ok) { try { const _rpxInputs = resolveFillEconInputs(signal as any, sqeAssetClass); // Row `8c` (S4` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/core/rtb/ready_to_buy_service.ts:1231 `_rpx = repriceAtAsk({ inputs: _rpxInputs, planEntry: Number(signal.entryPrice), planEntryMaker: _rpxInputs.lev` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/core/rtb/ready_to_buy_service.ts:1238 `if (!_rpx.admitted || _rpx.chosenMode !== (signal as any).chosenEntryMode) console.log(`[B-ENTRY-GATE][P6][REP` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/core/rtb/ready_to_buy_service.ts:1240 `if (!_rpx.admitted || _rpx.chosenMode !== (signal as any).chosenEntryMode) console.log(`[B-ENTRY-GATE][P6][REP` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/core/rtb/ready_to_buy_service.ts:1240 `if (!_rpx.admitted || _rpx.chosenMode !== (signal as any).chosenEntryMode) console.log(`[B-ENTRY-GATE][P6][REP` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C5.3#2 server/core/rtb/ready_to_buy_service.ts:1357
absent input: live ask · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/core/rtb/ready_to_buy_service.ts:1051
site: `bulkUpdates.push({ id: signal.id, updates: { status: 'reconfirmed', confidence: confidence.toString(), // B-EN`
R4a list: of bulkUpdates, confidence, originalFinalScore, Date
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/rtb/ready_to_buy_service.ts:1431 fallthrough to function end `` · CLASS: ___ · R6: ___

## C5.3#3 server/core/rtb/rtb-price-retirement.ts:56
absent input: live ask · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function decideRetirement @ server/core/rtb/rtb-price-retirement.ts:43
site: `if (!input.ask.ok) return { decision: { action: 'unpriced', reason: input.ask.reason }, nextBreach: null };`
R4a list: of input
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/rtb/rtb-price-retirement.ts:56 return `return { decision: { action: 'unpriced', reason: input.ask.reason }, nextBreach: null };` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/rtb-price-retirement.ts:59 return `return { decision: { action: 'unpriced', reason: 'ask_expired' }, nextBreach: null };` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/rtb-price-retirement.ts:61 return `return { decision: { action: 'unpriced', reason: 'stop_not_finite' }, nextBreach: null };` · CLASS: ___ · R6: ___
  - E4 server/core/rtb/rtb-price-retirement.ts:64 return `return { decision: { action: 'inside' }, nextBreach: null };` · CLASS: ___ · R6: ___
  - E5 server/core/rtb/rtb-price-retirement.ts:66 return `return { decision: { action: 'retire', reason: refusal, passes }, nextBreach: null };` · CLASS: ___ · R6: ___
  - E6 server/core/rtb/rtb-price-retirement.ts:67 return `return { decision: { action: 'hold_breach', reason: refusal, passes }, nextBreach: { reason: refusal, passes }` · CLASS: ___ · R6: ___
  - E7 server/core/rtb/rtb-price-retirement.ts:68 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/rtb/rtb-price-retirement.ts:58 `const ageNow = input.ask.ageMs + ((input.nowMs ?? Date.now()) - input.ask.readAtMs);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/rtb/rtb-price-retirement.ts:58 `const ageNow = input.ask.ageMs + ((input.nowMs ?? Date.now()) - input.ask.readAtMs);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/rtb/rtb-price-retirement.ts:58 `const ageNow = input.ask.ageMs + ((input.nowMs ?? Date.now()) - input.ask.readAtMs);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/core/rtb/rtb-price-retirement.ts:59 `if (!(ageNow <= input.ask.ceilingMs)) return { decision: { action: 'unpriced', reason: 'ask_expired' }, nextBr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/core/rtb/rtb-price-retirement.ts:60 `if (!Number.isFinite(input.stopPrice) || input.stopPrice <= 0) { return { decision: { action: 'unpriced', reas` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/core/rtb/rtb-price-retirement.ts:60 `if (!Number.isFinite(input.stopPrice) || input.stopPrice <= 0) { return { decision: { action: 'unpriced', reas` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/core/rtb/rtb-price-retirement.ts:63 `const refusal = refuseTakerBooking(input.ask.ask, input.stopPrice, input.targetPrice ?? Number.NaN);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/core/rtb/rtb-price-retirement.ts:63 `const refusal = refuseTakerBooking(input.ask.ask, input.stopPrice, input.targetPrice ?? Number.NaN);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/core/rtb/rtb-price-retirement.ts:63 `const refusal = refuseTakerBooking(input.ask.ask, input.stopPrice, input.targetPrice ?? Number.NaN);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/core/rtb/rtb-price-retirement.ts:65 `const passes = input.prior && input.prior.reason === refusal ? input.prior.passes + 1 : 1;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/core/rtb/rtb-price-retirement.ts:65 `const passes = input.prior && input.prior.reason === refusal ? input.prior.passes + 1 : 1;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/core/rtb/rtb-price-retirement.ts:65 `const passes = input.prior && input.prior.reason === refusal ? input.prior.passes + 1 : 1;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C5.4#1 server/core/rtb/ready_to_buy_service.ts:768
absent input: regime inputs · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function acquireRefreshedInputs @ server/core/rtb/ready_to_buy_service.ts:720
site: `const _refreshClass = asValidAssetClass(signal.assetClass);`
R4a list: of _refreshClass
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/rtb/ready_to_buy_service.ts:854 throw `throw new Error('row 8c: sided triple without a recorded maker entry');` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:926 return `return { currentVol, currentSpread, netExpectedEdge, geometryRefreshed, decayPenalty, refreshedFinalScore, ref` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:927 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/rtb/ready_to_buy_service.ts:776 `const _regime = _refreshClass !== null ? await computeRefreshRegimeInputs(normalizedSymbol, _refreshClass, _db` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/rtb/ready_to_buy_service.ts:777 `const _regime = _refreshClass !== null ? await computeRefreshRegimeInputs(normalizedSymbol, _refreshClass, _db` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/rtb/ready_to_buy_service.ts:779 `if (!_regime.inputs && _refreshClass !== null) { recordRegimeInputsMiss(normalizedSymbol, _refreshClass, _regi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/core/rtb/ready_to_buy_service.ts:780 `recordRegimeInputsMiss(normalizedSymbol, _refreshClass, _regime.miss!);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C5.4#2 server/core/rtb/ready_to_buy_service.ts:1139
absent input: regime inputs · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/core/rtb/ready_to_buy_service.ts:1051
site: `if (refreshedRegimeWeight === null) { console.warn( `[B-REGIME-INPUTS-LIVE][REFRESH_REJECT] ${normalizedSymbol`
R4a list: of console, refreshedRegimeWeight
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/rtb/ready_to_buy_service.ts:1145 return `return;` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:1167 return `return;` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:1207 return `return;` · CLASS: ___ · R6: ___
  - E4 server/core/rtb/ready_to_buy_service.ts:1226 throw `throw new Error('row 8c: sided triple without a recorded maker entry');` · CLASS: ___ · R6: ___
  - E5 server/core/rtb/ready_to_buy_service.ts:1346 return `return;` · CLASS: ___ · R6: ___
  - E6 server/core/rtb/ready_to_buy_service.ts:1431 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/rtb/ready_to_buy_service.ts:1164 `console.error(`[11.0E][SQE_SKIP][DATA_INTEGRITY][STAMP_MISSING] ${normalizedSymbol} — dropping from queue (no ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/rtb/ready_to_buy_service.ts:1196 `console.log(`[B-RTB-REFRESH-LIVE-PRICE][RETIRE] ${normalizedSymbol}/${signal.strategy} class=${sqeAssetClass} ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/rtb/ready_to_buy_service.ts:1238 `if (!_rpx.admitted || _rpx.chosenMode !== (signal as any).chosenEntryMode) console.log(`[B-ENTRY-GATE][P6][REP` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/core/rtb/ready_to_buy_service.ts:1242 `console.error(`[B-ENTRY-GATE][P6][REPRICE_UNRESOLVED:${mode}] ${normalizedSymbol}/${signal.strategy} class=${s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/core/rtb/ready_to_buy_service.ts:1262 `const sqeInput: SQEInput = { signalId: signal.signalId, symbol: normalizedSymbol, strategy: signal.strategy, m` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/core/rtb/ready_to_buy_service.ts:1301 `console.log(`[P19-B8.5][EXPLORATION_REFRESH_PASS] ${normalizedSymbol}: NetEV-only batch-refresh failure on an ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/core/rtb/ready_to_buy_service.ts:1303 `console.log(`[11.0E][SQE_REVALIDATION_FAIL] symbol=${normalizedSymbol} reason=${sqeResult.reason}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/core/rtb/ready_to_buy_service.ts:1390 `bulkUpdates.push({ id: signal.id, updates: { status: 'reconfirmed', confidence: confidence.toString(), // B-EN` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/core/rtb/ready_to_buy_service.ts:1404 `console.log(`[11.0E][RECONFIRM_COMPLETE] pair=${normalizedSymbol} ${oldStatus}→reconfirmed FinalScore=${refres` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/core/rtb/ready_to_buy_service.ts:1412 `console.error(`[T3][SIGNAL_PROCESS_ERROR] signal=${signal.id}:`, err);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C5.6#1 server/core/rtb/ready_to_buy_service.ts:2292
absent input: entry / stop · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function passesGeometryFloor @ server/core/rtb/ready_to_buy_service.ts:2292
site: `private passesGeometryFloor(signal: RtbSignal): boolean { const entry = parseFloat(signal.entryPrice); const s`
R4a list: of entry, stop, Number, riskPrice, Math, meta, atrRaw, atrNum, atr
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/rtb/ready_to_buy_service.ts:2295 return `return false;` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:2297 return `return false;` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:2302 return `return riskPrice >= rankRiskFloorPrice(entry, atr);` · CLASS: ___ · R6: ___
  - E4 server/core/rtb/ready_to_buy_service.ts:2303 fallthrough to function end `` · CLASS: ___ · R6: ___

## C5.6#2 server/core/rtb/ready_to_buy_service.ts:2488
absent input: entry / stop · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getRankedSignals @ server/core/rtb/ready_to_buy_service.ts:2430
site: `const _geoDropped: string[] = [];`
R4a list: of _geoDropped
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/rtb/ready_to_buy_service.ts:2529 return `return validSignals.slice(0, limit);` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:2530 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/rtb/ready_to_buy_service.ts:2504 `for (const _d of _geoDropped) console.log(`[P19-B7.1][RANK][GEO_DROP] ${_d}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C5.6#3 server/core/rtb/ready_to_buy_service.ts:2490
absent input: entry / stop · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/core/rtb/ready_to_buy_service.ts:2489
site: `if (this.passesGeometryFloor(s)) return true;`
R4a list: of this.passesGeometryFloor, s
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/rtb/ready_to_buy_service.ts:2490 return `return true;` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:2499 return `return false;` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:2500 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/rtb/ready_to_buy_service.ts:2491 `const _e = parseFloat(s.entryPrice);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/rtb/ready_to_buy_service.ts:2492 `const _st = parseFloat(s.stopPrice);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/rtb/ready_to_buy_service.ts:2494 `const _meta = (s.metadata ?? {}) as Record<string, any>;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/core/rtb/ready_to_buy_service.ts:2498 `_geoDropped.push(`${s.symbol}/${s.strategy} entry=${_e} stop=${_st} riskPrice=${Number.isFinite(_risk) ? _risk` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/core/rtb/ready_to_buy_service.ts:2498 `_geoDropped.push(`${s.symbol}/${s.strategy} entry=${_e} stop=${_st} riskPrice=${Number.isFinite(_risk) ? _risk` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
