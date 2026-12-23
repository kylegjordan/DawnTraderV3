# R5 path cards · C03 · 22 anchors · 66 exits

## C3.15#1 server/services/signal-orchestrator.ts:1641
absent input: ATR · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const _b2Atr = marketContext?.atr ?? sizingContext.atr;`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:1665 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.17#1 server/core/cache/cost-cache.ts:175
absent input: crypto spread / slippage / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function setCostMetrics @ server/core/cache/cost-cache.ts:148
site: `const clamped: CostMetrics = { // The clamp bounds MEASURED quantities only (a bad tick can blow out a // spre`
PATH: ___
  - E1 server/core/cache/cost-cache.ts:179 return `return clamped;` · CLASS: ___ · R6: ___
  - E2 server/core/cache/cost-cache.ts:180 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.17#2 server/core/math/cost-model.ts:81
absent input: crypto spread / slippage / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getFrictionForAssetClass @ server/core/math/cost-model.ts:72
site: `return { ...CRYPTO_SPOT_FRICTION, ...resolveFeeRates(assetClass) };`
PATH: ___
  - E1 server/core/math/cost-model.ts:81 return `return { ...CRYPTO_SPOT_FRICTION, ...resolveFeeRates(assetClass) };` · CLASS: ___ · R6: ___
  - E2 server/core/math/cost-model.ts:83 return `return { ...XSTOCK_SPOT_FRICTION, ...resolveFeeRates(assetClass) };` · CLASS: ___ · R6: ___
  - E3 server/core/math/cost-model.ts:90 throw `throw new Error( `[B79.0n.MCE][cost-model] assetClass='${assetClass}' has no friction model wired. ` + `Onboar` · CLASS: ___ · R6: ___
  - E4 server/core/math/cost-model.ts:100 throw `throw new Error(`[B79.0n.MCE][cost-model] unreachable assetClass=${String(_exhaustive)}`);` · CLASS: ___ · R6: ___
  - E5 server/core/math/cost-model.ts:103 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.17#3 server/core/math/cost-model.ts:115
absent input: crypto spread / slippage / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function resolveFeeRates @ server/core/math/cost-model.ts:115
site: `function resolveFeeRates(assetClass: AssetClass): { feeRateTaker: number; feeRateMaker: number } { const key =`
PATH: ___
  - E1 server/core/math/cost-model.ts:117 return `return { feeRateTaker: getCachedNumberRequired('fee_model', 'spot_taker_fee', key), feeRateMaker: getCachedNum` · CLASS: ___ · R6: ___
  - E2 server/core/math/cost-model.ts:121 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.17#4 server/core/math/cost-model.ts:214
absent input: crypto spread / slippage / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getCachedCostMetrics @ server/core/math/cost-model.ts:214
site: `export function getCachedCostMetrics(symbol: string, assetClass: AssetClass): CostComponents { // B79.0n.MCE: `
PATH: ___
  - E1 server/core/math/cost-model.ts:233 return `return { fee: getFrictionForAssetClass('crypto_spot').feeRateTaker, slippage: measured.slippage, spread: measu` · CLASS: ___ · R6: ___
  - E2 server/core/math/cost-model.ts:249 return `return { ...defaults, spread: measured, spreadSource: 'measured' };` · CLASS: ___ · R6: ___
  - E3 server/core/math/cost-model.ts:251 return `return { ...defaults, spreadSource: 'static_fallback' };` · CLASS: ___ · R6: ___
  - E4 server/core/math/cost-model.ts:253 return `return getDefaultCostComponentsForAssetClass(assetClass, symbol);` · CLASS: ___ · R6: ___
  - E5 server/core/math/cost-model.ts:254 fallthrough to function end `` · CLASS: ___ · R6: ___

## C4.1#1 server/core/filters/signal_quality_evaluator.ts:525
absent input: chosenNetEv · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
site: `if (input.chosenNetEv == null || !Number.isFinite(input.chosenNetEv)) { failures.push(`NetEVMissing: no finite`
PATH: ___
  - E1 server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:675 fallthrough to function end `` · CLASS: ___ · R6: ___

## C4.1#2 server/core/filters/signal_quality_evaluator.ts:744
absent input: chosenNetEv · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQualitySync @ server/core/filters/signal_quality_evaluator.ts:681
site: `if (input.chosenNetEv == null || !Number.isFinite(input.chosenNetEv)) { failures.push(`NetEVMissing: no finite`
PATH: ___
  - E1 server/core/filters/signal_quality_evaluator.ts:782 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: { final` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:795 fallthrough to function end `` · CLASS: ___ · R6: ___

## C4.2#1 server/core/filters/signal_quality_evaluator.ts:480
absent input: finalScore / regimeWeight · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
site: `const finalScore = input.finalScore ?? 0;`
PATH: ___
  - E1 server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:675 fallthrough to function end `` · CLASS: ___ · R6: ___

## C4.2#2 server/core/filters/signal_quality_evaluator.ts:513
absent input: finalScore / regimeWeight · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
site: `emitSqeShadow( { symbol: canonicalSymbol, strategy: input.strategy, assetClass: input.assetClass ?? 'unknown',`
PATH: ___
  - E1 server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:675 fallthrough to function end `` · CLASS: ___ · R6: ___

## C4.3#1 server/core/filters/signal_quality_evaluator.ts:341
absent input: plan entry / target · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function applyPlanGates @ server/core/filters/signal_quality_evaluator.ts:341
site: `export function applyPlanGates(input: SQEInput, options: SQEOptions, failures: string[]): EntryWindowOutcome |`
PATH: ___
  - E1 server/core/filters/signal_quality_evaluator.ts:342 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:396 return `return outcome;` · CLASS: ___ · R6: ___
  - E3 server/core/filters/signal_quality_evaluator.ts:397 fallthrough to function end `` · CLASS: ___ · R6: ___

## C4.5#1 server/core/filters/signal_quality_evaluator.ts:81
absent input: score thresholds · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getSQEModuleDefaults @ server/core/filters/signal_quality_evaluator.ts:81
site: `function getSQEModuleDefaults(): { minFinalScore: number; minRegimeWeight: number } { return { minFinalScore: `
PATH: ___
  - E1 server/core/filters/signal_quality_evaluator.ts:82 return `return { minFinalScore: getCachedNumberRequired('sqe_config', 'min_final_score', _SQE_GK), minRegimeWeight: ge` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:86 fallthrough to function end `` · CLASS: ___ · R6: ___

## C4.5#2 server/core/filters/signal_quality_evaluator.ts:203
absent input: score thresholds · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getSQEThresholdsFromConfig @ server/core/filters/signal_quality_evaluator.ts:198
site: `let mcDefaults: { minFinalScore: number; minRegimeWeight: number };`
PATH: ___
  - E1 server/core/filters/signal_quality_evaluator.ts:235 return `return { finalScoreMin: parseFloat(filters.finalScoreMin || String(mcDefaults.minFinalScore)), regimeWeightMin` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:244 return `return { finalScoreMin: mcDefaults.minFinalScore, regimeWeightMin: mcDefaults.minRegimeWeight, };` · CLASS: ___ · R6: ___
  - E3 server/core/filters/signal_quality_evaluator.ts:248 fallthrough to function end `` · CLASS: ___ · R6: ___

## C4.8#1 server/core/rtb/ready_to_buy_service.ts:588
absent input: any throw above · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function recordQueueFailure @ server/core/rtb/ready_to_buy_service.ts:588
site: `recordQueueFailure(symbol: string, strategy: string, error: unknown): void { this.queueFailureCount++; this.la`
PATH: ___
  - E1 server/core/rtb/ready_to_buy_service.ts:600 fallthrough to function end `` · CLASS: ___ · R6: ___

## C4.8#2 server/services/signal-orchestrator.ts:1793
absent input: any throw above · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `readyToBuyService.queueSQESignal(sqeSignalInput).catch(err => { observeEntryGateEvaluation(entryGateEvaluation`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## C5.3#1 server/core/rtb/ready_to_buy_service.ts:1185
absent input: live ask · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/core/rtb/ready_to_buy_service.ts:1051
site: `const _rpAsk: RetirementAsk = asks?.get(`${mode}:${signal.symbol}:${signal.strategy}`) ?? { ok: false, reason:`
PATH: ___
  - E1 server/core/rtb/ready_to_buy_service.ts:1207 return `return;` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:1226 throw `throw new Error('row 8c: sided triple without a recorded maker entry');` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:1346 return `return;` · CLASS: ___ · R6: ___
  - E4 server/core/rtb/ready_to_buy_service.ts:1431 fallthrough to function end `` · CLASS: ___ · R6: ___

## C5.3#2 server/core/rtb/ready_to_buy_service.ts:1357
absent input: live ask · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/core/rtb/ready_to_buy_service.ts:1051
site: `bulkUpdates.push({ id: signal.id, updates: { status: 'reconfirmed', confidence: confidence.toString(), // B-EN`
PATH: ___
  - E1 server/core/rtb/ready_to_buy_service.ts:1431 fallthrough to function end `` · CLASS: ___ · R6: ___

## C5.3#3 server/core/rtb/rtb-price-retirement.ts:56
absent input: live ask · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function decideRetirement @ server/core/rtb/rtb-price-retirement.ts:43
site: `if (!input.ask.ok) return { decision: { action: 'unpriced', reason: input.ask.reason }, nextBreach: null };`
PATH: ___
  - E1 server/core/rtb/rtb-price-retirement.ts:56 return `return { decision: { action: 'unpriced', reason: input.ask.reason }, nextBreach: null };` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/rtb-price-retirement.ts:59 return `return { decision: { action: 'unpriced', reason: 'ask_expired' }, nextBreach: null };` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/rtb-price-retirement.ts:61 return `return { decision: { action: 'unpriced', reason: 'stop_not_finite' }, nextBreach: null };` · CLASS: ___ · R6: ___
  - E4 server/core/rtb/rtb-price-retirement.ts:64 return `return { decision: { action: 'inside' }, nextBreach: null };` · CLASS: ___ · R6: ___
  - E5 server/core/rtb/rtb-price-retirement.ts:66 return `return { decision: { action: 'retire', reason: refusal, passes }, nextBreach: null };` · CLASS: ___ · R6: ___
  - E6 server/core/rtb/rtb-price-retirement.ts:67 return `return { decision: { action: 'hold_breach', reason: refusal, passes }, nextBreach: { reason: refusal, passes }` · CLASS: ___ · R6: ___
  - E7 server/core/rtb/rtb-price-retirement.ts:68 fallthrough to function end `` · CLASS: ___ · R6: ___

## C5.4#1 server/core/rtb/ready_to_buy_service.ts:768
absent input: regime inputs · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function acquireRefreshedInputs @ server/core/rtb/ready_to_buy_service.ts:720
site: `const _refreshClass = asValidAssetClass(signal.assetClass);`
PATH: ___
  - E1 server/core/rtb/ready_to_buy_service.ts:854 throw `throw new Error('row 8c: sided triple without a recorded maker entry');` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:926 return `return { currentVol, currentSpread, netExpectedEdge, geometryRefreshed, decayPenalty, refreshedFinalScore, ref` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:927 fallthrough to function end `` · CLASS: ___ · R6: ___

## C5.4#2 server/core/rtb/ready_to_buy_service.ts:1139
absent input: regime inputs · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/core/rtb/ready_to_buy_service.ts:1051
site: `if (refreshedRegimeWeight === null) { console.warn( `[B-REGIME-INPUTS-LIVE][REFRESH_REJECT] ${normalizedSymbol`
PATH: ___
  - E1 server/core/rtb/ready_to_buy_service.ts:1145 return `return;` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:1167 return `return;` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:1207 return `return;` · CLASS: ___ · R6: ___
  - E4 server/core/rtb/ready_to_buy_service.ts:1226 throw `throw new Error('row 8c: sided triple without a recorded maker entry');` · CLASS: ___ · R6: ___
  - E5 server/core/rtb/ready_to_buy_service.ts:1346 return `return;` · CLASS: ___ · R6: ___
  - E6 server/core/rtb/ready_to_buy_service.ts:1431 fallthrough to function end `` · CLASS: ___ · R6: ___

## C5.6#1 server/core/rtb/ready_to_buy_service.ts:2292
absent input: entry / stop · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function passesGeometryFloor @ server/core/rtb/ready_to_buy_service.ts:2292
site: `private passesGeometryFloor(signal: RtbSignal): boolean { const entry = parseFloat(signal.entryPrice); const s`
PATH: ___
  - E1 server/core/rtb/ready_to_buy_service.ts:2295 return `return false;` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:2297 return `return false;` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:2302 return `return riskPrice >= rankRiskFloorPrice(entry, atr);` · CLASS: ___ · R6: ___
  - E4 server/core/rtb/ready_to_buy_service.ts:2303 fallthrough to function end `` · CLASS: ___ · R6: ___

## C5.6#2 server/core/rtb/ready_to_buy_service.ts:2488
absent input: entry / stop · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getRankedSignals @ server/core/rtb/ready_to_buy_service.ts:2430
site: `const _geoDropped: string[] = [];`
PATH: ___
  - E1 server/core/rtb/ready_to_buy_service.ts:2529 return `return validSignals.slice(0, limit);` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:2530 fallthrough to function end `` · CLASS: ___ · R6: ___

## C5.6#3 server/core/rtb/ready_to_buy_service.ts:2490
absent input: entry / stop · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/core/rtb/ready_to_buy_service.ts:2489
site: `if (this.passesGeometryFloor(s)) return true;`
PATH: ___
  - E1 server/core/rtb/ready_to_buy_service.ts:2490 return `return true;` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:2499 return `return false;` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:2500 fallthrough to function end `` · CLASS: ___ · R6: ___
