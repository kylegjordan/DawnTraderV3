# Leg-B blind reader input · 25 items

**The fresh reader stood at the pin `8c8b46bf6`** (a checkout of that commit, read only); every path:line in this file refers to it, never to the branch head.

## B01
site server/services/execution/order-placer.ts:126 · function closeOrder @ server/services/execution/order-placer.ts:112
absent input: depth config / fee · asset class shared
site: `if (typeof penaltyBps !== 'number') { console.error( `[PaperOrderPlacer][CLOSE_NO_DEPTH_CONFIG] ${req.symbol} `
read server/services/execution/order-placer.ts:137 `fillPrice = referenceFillPrice(req.coldBookReferencePrice, penaltyBps);`
ANSWER: ___

## B02
site server/asset_classes/xstock_spot/active-dispatch.ts:233 · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
absent input: confidence · asset class xStock
site: `if (!(input.predictiveConfidence >= 0 && input.predictiveConfidence <= 1)) { throw new Error(`predictiveConfid`
read server/asset_classes/xstock_spot/active-dispatch.ts:292 `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }`
ANSWER: ___

## B03
site server/services/tec-evaluator.ts:285 · function evaluateTECExit @ server/services/tec-evaluator.ts:278
absent input: current price · asset class shared
site: `if (input.currentPrice === null || !Number.isFinite(input.currentPrice) || input.currentPrice <= 0) { if (inpu`
read server/services/tec-evaluator.ts:425 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req`
ANSWER: ___

## B04
site server/services/active-execution-engine.ts:8055 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: config / book / verdict · asset class shared
site: `if (!_gate.pass) { console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) $`
read server/services/active-execution-engine.ts:8303 `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k`
ANSWER: ___

## B05
site server/services/signal-orchestrator.ts:669 · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
absent input: quote / stamp / knobs · asset class crypto
site: `const _cbRefuse = (reason: string): null => { console.warn(`[8c][LEVEL_BUILD_REFUSED] ${_cbSigSym}/${strategyI`
read server/services/signal-orchestrator.ts:2119 `console.log( `[B68.5][gate] pair=${rawSignal.symbol} dbs=${dbsScore.toFixed(3)} ` + `slope=${dbsSlope.toFixed(`
ANSWER: ___

## B06
site server/services/fx5-scanner.ts:706 · function scanMode @ server/services/fx5-scanner.ts:654
absent input: vts_quant row in passive mode · asset class crypto
site: `if (isPassiveLearningMode) { const vtsQuantRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_`
read server/services/fx5-scanner.ts:1355 `console.log(`[22][FX5] Family '${family}' IMF: ${passed} passed / ${evaluated} evaluated (LQ=${failedLQ} VN=${`
ANSWER: ___

## B07
site server/services/active-execution-engine.ts:8055 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: config / book / verdict · asset class shared
site: `if (!_gate.pass) { console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) $`
read server/services/active-execution-engine.ts:8456 `console.error(`[ENTRY_GEOMETRY][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? archErr.message`
ANSWER: ___

## B08
site server/core/filters/signal_quality_evaluator.ts:525 · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
absent input: chosenNetEv · asset class shared
site: `if (input.chosenNetEv == null || !Number.isFinite(input.chosenNetEv)) { failures.push(`NetEVMissing: no finite`
read server/core/filters/signal_quality_evaluator.ts:592 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, `
ANSWER: ___

## B09
site server/services/active-execution-engine.ts:8055 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: config / book / verdict · asset class shared
site: `if (!_gate.pass) { console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) $`
read server/services/active-execution-engine.ts:8350 `console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill`
ANSWER: ___

## B10
site server/services/active-execution-engine.ts:8079 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: liveness (snapshots / config) · asset class xStock
site: `if (_openClass === 'xstock_spot') { const _live = await evaluateXstockPriceLiveness(signal.symbol); if (!_live`
read server/services/active-execution-engine.ts:8940 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `lost concurrent position r`
ANSWER: ___

## B11
site server/core/rtb/ready_to_buy_service.ts:1139 · function (anonymous) @ server/core/rtb/ready_to_buy_service.ts:1051
absent input: regime inputs · asset class shared
site: `if (refreshedRegimeWeight === null) { console.warn( `[B-REGIME-INPUTS-LIVE][REFRESH_REJECT] ${normalizedSymbol`
read server/core/rtb/ready_to_buy_service.ts:1404 `console.log(`[11.0E][RECONFIRM_COMPLETE] pair=${normalizedSymbol} ${oldStatus}→reconfirmed FinalScore=${refres`
ANSWER: ___

## B12
site server/services/active-execution-engine.ts:8079 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: liveness (snapshots / config) · asset class xStock
site: `if (_openClass === 'xstock_spot') { const _live = await evaluateXstockPriceLiveness(signal.symbol); if (!_live`
read server/services/active-execution-engine.ts:8946 `const paperSpotRest = this.mode === 'paper' && _b72cPendingMaker && (_openClass === 'crypto_spot' || _openClas`
ANSWER: ___

## B13
site server/services/fx5-scanner.ts:706 · function scanMode @ server/services/fx5-scanner.ts:654
absent input: vts_quant row in passive mode · asset class crypto
site: `if (isPassiveLearningMode) { const vtsQuantRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_`
read server/services/fx5-scanner.ts:785 `console.error(`[BATCH34][CONFIG_MISSING] No DB row found for family filter path '${familyPath}' \u2014 family `
ANSWER: ___

## B14
site server/services/active-execution-engine.ts:8079 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: liveness (snapshots / config) · asset class xStock
site: `if (_openClass === 'xstock_spot') { const _live = await evaluateXstockPriceLiveness(signal.symbol); if (!_live`
read server/services/active-execution-engine.ts:8119 `console.log(`[P19-B7.2c][MARKETABLE_TAKER_FALLBACK:${this.mode}] ${signal.symbol} (${_openClass}): maker limit`
ANSWER: ___

## B15
site server/services/signal-orchestrator.ts:669 · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
absent input: quote / stamp / knobs · asset class crypto
site: `const _cbRefuse = (reason: string): null => { console.warn(`[8c][LEVEL_BUILD_REFUSED] ${_cbSigSym}/${strategyI`
read server/services/signal-orchestrator.ts:1513 `console.log(_exploAdmit ? `[B.3][SQE_PASS] ${rawSignal.symbol}/${strategyId}: EXPLORATION-LANE admit (organic `
ANSWER: ___

## B16
site server/services/tec-evaluator.ts:339 · function evaluateTECExit @ server/services/tec-evaluator.ts:278
absent input: bid · asset class crypto
site: `if (input.triggerPrice === null || !Number.isFinite(input.triggerPrice) || input.triggerPrice <= 0) { return {`
read server/services/tec-evaluator.ts:418 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number`
ANSWER: ___

## B17
site server/services/active-execution-engine.ts:8055 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: config / book / verdict · asset class shared
site: `if (!_gate.pass) { console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) $`
read server/services/active-execution-engine.ts:9146 `_openedAudit = { ..._openedAudit, portfolioValue: portfolioValue === null ? null : portfolioValue.toString(), `
ANSWER: ___

## B18
site server/services/active-execution-engine.ts:8079 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: liveness (snapshots / config) · asset class xStock
site: `if (_openClass === 'xstock_spot') { const _live = await evaluateXstockPriceLiveness(signal.symbol); if (!_live`
read server/services/active-execution-engine.ts:9073 `console.warn(`[8.8.3-I][RTB_CONSUMED] Failed to consume signal for ${signal.symbol}:`, consumeError);`
ANSWER: ___

## B19
site server/services/active-execution-engine.ts:6076 · function _closePositionBody @ server/services/active-execution-engine.ts:5812
absent input: depth config / fee · asset class shared
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} taker leg: `
read server/services/active-execution-engine.ts:6285 `console.error(`[B8.PNL][ANOMALOUS_CLOSE]`, JSON.stringify({ symbol: position.symbol, strategy: position.strate`
ANSWER: ___

## B20
site server/services/active-execution-engine.ts:6214 · function _closePositionBody @ server/services/active-execution-engine.ts:5812
absent input: replay quote / guard state / records · asset class xStock
site: `if (guardedClose && !await storage.getActiveOpenPosition('paper', positionId)) return;`
read server/services/active-execution-engine.ts:6812 `console.log(`[AJ19-B][DELETE_SUCCESS] positionId=${positionId} | symbol=${position.symbol}`);`
ANSWER: ___

## B21
site server/services/active-execution-engine.ts:8055 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: config / book / verdict · asset class shared
site: `if (!_gate.pass) { console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) $`
read server/services/active-execution-engine.ts:8082 `console.warn(`[P19-B6.6][LIVENESS_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) ${_live.reason} — skipp`
ANSWER: ___

## B22
site server/services/signal-orchestrator.ts:807 · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
absent input: grid tick · asset class shared
site: `const _decision = decideGridAction(sizingContext.assetClass, _r, _grid.provenance);`
read server/services/signal-orchestrator.ts:849 `_gridReject(_decision.reason);`
ANSWER: ___

## B23
site server/services/fx5-scanner.ts:716 · function scanMode @ server/services/fx5-scanner.ts:654
absent input: pattern filter row / fields · asset class crypto
site: `const patternDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: patternFi`
read server/services/fx5-scanner.ts:750 `const quantDbRow = isPassiveLearningMode ? await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot',`
ANSWER: ___

## B24
site server/services/active-execution-engine.ts:5989 · function _closePositionBody @ server/services/active-execution-engine.ts:5812
absent input: depth config / fee · asset class shared
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} maker leg: `
read server/services/active-execution-engine.ts:6016 `console.warn(`[#961][RAW_EXIT_HELD] pos=${positionId} symbol=${position.symbol} reason=${grade.reason} attempt`
ANSWER: ___

## B25
site server/core/rtb/rtb-price-retirement.ts:56 · function decideRetirement @ server/core/rtb/rtb-price-retirement.ts:43
absent input: live ask · asset class shared
site: `if (!input.ask.ok) return { decision: { action: 'unpriced', reason: input.ask.reason }, nextBreach: null };`
read server/core/rtb/rtb-price-retirement.ts:65 `const passes = input.prior && input.prior.reason === refusal ? input.prior.passes + 1 : 1;`
ANSWER: ___
