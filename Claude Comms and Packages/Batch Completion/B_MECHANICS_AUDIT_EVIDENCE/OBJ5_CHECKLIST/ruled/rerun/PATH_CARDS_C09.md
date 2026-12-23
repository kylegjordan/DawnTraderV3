# Path cards · C09 · 12 anchors · exits 97 · R4a reads 63 · R4b uses 0

## N10#1 server/services/signal-orchestrator.ts:3352
absent input: cascade scan failure · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `console.log(`[10.7][CASCADE] ${symbol}: Cascade scan failed, using 1H patterns only`);`
R4a list: of console
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:3793 return `return signals;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:3635 `console.log(`[12.3.2][EVAL] ${symbol}: ${signals.length} signals from ${activeStrategies.size} strategies (pat` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:3728 `console.log(`[37.A][SIGNAL] ${symbol}: Generated ${signals.length} sized signal(s) - ${signals.map(s => s.stra` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:3775 `console.log(`[HF9][NetEV] ${symbol}: Filtered ${signals.length} → ${evFilteredSignals.length} signals by NetEV` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/signal-orchestrator.ts:3790 `console.error(`[37.A][SIGNAL] Error evaluating strategies for ${symbol}:`, error);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## N11#1 server/services/signal-orchestrator.ts:2853
absent input: bar timestamp · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/signal-orchestrator.ts:2847
site: `const ohlcForRegime: OHLCData[] = ohlcData.map((c: any) => ({ open: parseFloat(c.open || c[1]), high: parseFlo`
R4a list: of ohlcForRegime, ohlcData, Date
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2854 fallthrough to function end `` · CLASS: ___ · R6: ___

## N12#1 server/services/signal-orchestrator.ts:1539
absent input: per-underlying position cap read · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, 'position_cap');`
R4a list: of _fClass
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:1540 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:1549 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:1665 return `return null;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:1548 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, `position_cap_${why}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:1548 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, `position_cap_${why}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:1664 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, _b2.reason ?? 'target_gate_unknown');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/signal-orchestrator.ts:1664 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, _b2.reason ?? 'target_gate_unknown');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## N12#2 server/services/signal-orchestrator.ts:1548
absent input: per-underlying position cap read · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, `position_cap_${why}`);`
R4a list: of _fClass
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:1549 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:1665 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:1664 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, _b2.reason ?? 'target_gate_unknown');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:1664 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, _b2.reason ?? 'target_gate_unknown');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## N13#1 server/core/filters/signal_quality_evaluator.ts:539
absent input: ROI gate inputs · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
site: `if (input.entryPrice && input.targetPrice && input.regime) { // B79.0n.SCORING (2026-05-26): assetClass thread`
R4a list: of predictiveConf, _b45Fee, expectedROI, dynamicROI, failures, console, input
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:675 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/filters/signal_quality_evaluator.ts:590 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/filters/signal_quality_evaluator.ts:592 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/filters/signal_quality_evaluator.ts:593 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/core/filters/signal_quality_evaluator.ts:594 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/core/filters/signal_quality_evaluator.ts:597 `for (const b of amr.blocks) failures.push(`AMR ${b.gate}: ${b.reason}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/core/filters/signal_quality_evaluator.ts:598 `console.log(`[B-5][SQE][AMR_GATE] BLOCK ${canonicalSymbol}: ${amr.blocks.map(b => b.gate).join(',')} (mode=${a` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/core/filters/signal_quality_evaluator.ts:609 `if (!options.skipGovernanceGate && input.regimeStability) { const dependency = getStrategyDependency(input.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/core/filters/signal_quality_evaluator.ts:610 `const dependency = getStrategyDependency(input.strategy);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/core/filters/signal_quality_evaluator.ts:611 `if (!isStrategyEligible(input.strategy, input.regimeStability, dependency)) { if (options.gateShadowMode) { //` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/core/filters/signal_quality_evaluator.ts:611 `if (!isStrategyEligible(input.strategy, input.regimeStability, dependency)) { if (options.gateShadowMode) { //` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/core/filters/signal_quality_evaluator.ts:622 `console.log(`[P19-B8.5][GOV_GATE_SHADOW] ${canonicalSymbol}/${input.strategy}: would-BLOCK — ${dependency} dep` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/core/filters/signal_quality_evaluator.ts:622 `console.log(`[P19-B8.5][GOV_GATE_SHADOW] ${canonicalSymbol}/${input.strategy}: would-BLOCK — ${dependency} dep` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/core/filters/signal_quality_evaluator.ts:622 `console.log(`[P19-B8.5][GOV_GATE_SHADOW] ${canonicalSymbol}/${input.strategy}: would-BLOCK — ${dependency} dep` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/core/filters/signal_quality_evaluator.ts:622 `console.log(`[P19-B8.5][GOV_GATE_SHADOW] ${canonicalSymbol}/${input.strategy}: would-BLOCK — ${dependency} dep` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/core/filters/signal_quality_evaluator.ts:624 `failures.push(`Governance: ${input.strategy} (${dependency} dep) blocked in ${input.regimeStability}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/core/filters/signal_quality_evaluator.ts:624 `failures.push(`Governance: ${input.strategy} (${dependency} dep) blocked in ${input.regimeStability}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/core/filters/signal_quality_evaluator.ts:624 `failures.push(`Governance: ${input.strategy} (${dependency} dep) blocked in ${input.regimeStability}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/core/filters/signal_quality_evaluator.ts:625 `console.log(`[11.7R-E][SQE] GOVERNANCE BLOCK: ${canonicalSymbol} ${input.strategy} (${dependency} dep) in ${in` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/core/filters/signal_quality_evaluator.ts:625 `console.log(`[11.7R-E][SQE] GOVERNANCE BLOCK: ${canonicalSymbol} ${input.strategy} (${dependency} dep) in ${in` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/core/filters/signal_quality_evaluator.ts:625 `console.log(`[11.7R-E][SQE] GOVERNANCE BLOCK: ${canonicalSymbol} ${input.strategy} (${dependency} dep) in ${in` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/core/filters/signal_quality_evaluator.ts:630 `const passed = failures.length === 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/core/filters/signal_quality_evaluator.ts:633 `const reason = passed ? 'thresholds_met' : failures[0]?.split(' ')[0] || 'unknown';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/core/filters/signal_quality_evaluator.ts:636 `console.log(`[11.0B][SQE_EVAL] ${status} symbol=${canonicalSymbol} strategy=${input.strategy} assetClass=${inp` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/core/filters/signal_quality_evaluator.ts:636 `console.log(`[11.0B][SQE_EVAL] ${status} symbol=${canonicalSymbol} strategy=${input.strategy} assetClass=${inp` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/core/filters/signal_quality_evaluator.ts:636 `console.log(`[11.0B][SQE_EVAL] ${status} symbol=${canonicalSymbol} strategy=${input.strategy} assetClass=${inp` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/core/filters/signal_quality_evaluator.ts:642 `dataAggregator.capture('SQE_EVAL', { symbol: canonicalSymbol, strategy: input.strategy, finalScore: finalScore` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/core/filters/signal_quality_evaluator.ts:651 `diagnosticTrace.traceSQE( canonicalSymbol, input.strategy, { finalScore: finalScore, regimeWeight: regimeWeigh` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/core/filters/signal_quality_evaluator.ts:667 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/core/filters/signal_quality_evaluator.ts:669 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/core/filters/signal_quality_evaluator.ts:672 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/core/filters/signal_quality_evaluator.ts:673 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## N14#1 server/core/filters/signal_quality_evaluator.ts:425
absent input: class stamp · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
site: `return { passed: false, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: `
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/filters/signal_quality_evaluator.ts:418 return `return { passed: false, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: ` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:438 return `return { passed: false, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: ` · CLASS: ___ · R6: ___
  - E3 server/core/filters/signal_quality_evaluator.ts:464 return `return { passed: false, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: ` · CLASS: ___ · R6: ___
  - E4 server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · CLASS: ___ · R6: ___
  - E5 server/core/filters/signal_quality_evaluator.ts:675 fallthrough to function end `` · CLASS: ___ · R6: ___

## N15#1 server/core/rtb/ready_to_buy_service.ts:2800
absent input: existing active position for pair · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function queueSQESignal @ server/core/rtb/ready_to_buy_service.ts:2738
site: `const hasActivePosition = await storage.hasActivePair(normalizedSymbol, resolvedAssetClass, input.mode);`
R4a list: of hasActivePosition, storage
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/rtb/ready_to_buy_service.ts:2853 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:2879 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:2943 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/core/rtb/ready_to_buy_service.ts:3054 throw `throw error;` · CLASS: ___ · R6: ___
  - E5 server/core/rtb/ready_to_buy_service.ts:3115 return `return signal;` · CLASS: ___ · R6: ___
  - E6 server/core/rtb/ready_to_buy_service.ts:3116 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/rtb/ready_to_buy_service.ts:2801 `if (hasActivePosition) { console.log(`[8.8.4-A3][SQE][Validation] pair=${normalizedSymbol} status=duplicate_pa` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/rtb/ready_to_buy_service.ts:2822 `const _open = await storage.getActiveOpenPositions(input.mode);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/rtb/ready_to_buy_service.ts:2870 `const admissionContext = await storage.getSystemContext(input.mode);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/core/rtb/ready_to_buy_service.ts:3048 `signal = await storage.upsertRtbSignal(insertData);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## N16#1 server/services/active-execution-engine.ts:8254
absent input: fill economics settings · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_ECONOMICS', why);`
R4a list: of rtbMetricsService
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:8255 return `return { opened: false, stage: 'FILL_ECONOMICS', reason: why };` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:8268 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _mg, arm: 'maker' };` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:8275 return `return await this._refuseFillEconomics(signal, _openClass, 'maker', _b72cLimit, _feM, _fillEconRec);` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:8300 return `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:8327 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:8331 return `return { opened: false, stage: 'FEE_UNPRICED', reason: _why };` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:8336 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill rejected: ${_openFill.reason ?? 'no fillable boo` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:8342 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill non-filled status=${_openFill.status}` };` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:8356 return `return { opened: false, stage: 'FILL_REJECTED', reason: 'filled quantity = 0' };` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:8458 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _geom, arm: 'taker' };` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:8478 return `return { opened: false, stage: 'ENTRY_WINDOW', reason: _ewRefusal };` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:8487 return `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:8491 return `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:8563 return `return { opened: false, stage: 'DUP_POSITION', reason: `duplicate position (existingCount=${existingCount})` }` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E19 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E20 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E21 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E22 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:8267 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_GEOMETRY', _mg);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8294 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'CONSUMPTION_FRESHNESS', _consumption.reaso` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8330 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FEE_UNPRICED', _why);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8335 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill rejected: ${_openFil` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:8341 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill non-filled status=${` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:8355 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', 'filled quantity = 0');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:8445 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_GEOMETRY', _geom);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:8466 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_WINDOW', _ewRefusal);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:8562 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `duplicate position (existi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:8631 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'STAMP_MISSING', 'no valid asset-class stam` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:8678 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENGINE_STOPPING', reason);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:8940 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `lost concurrent position r` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:9091 `rtbMetricsService.recordOpen(signal.symbol, signal.strategy);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:9172 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'TRADE_INSERT_ERROR', err?.message || 'trad` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## N18#1 server/services/active-execution-engine.ts:5984
absent input: maker fee at close · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `let _mRate: number;`
R4a list: of _mRate
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:5991 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6006 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6018 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6051 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6075 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6078 return `return;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:6092 return `return;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:6102 return `return;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:6195 return `return;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:5986 `_mRate = getFrictionForAssetClass(_closeClass).feeRateMaker;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:5994 `exitFee = _mNotional * _mRate;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:5998 `console.log(`[P19-B8.6][MAKER_EXIT_FILL:${this.mode}] ${position.symbol}: filled the resting exit at ${_mLimit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## N19#1 server/services/active-execution-engine.ts:4119
absent input: crypto REST price fallback · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `await this._recordPriceSkip(position, _rest.reason);`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:4120 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:4175 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:4207 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:4214 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:4504 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:4538 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:4570 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:4598 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:4616 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:4623 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:4628 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:4638 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:4645 continue `continue;` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:4651 continue `continue;` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:4671 continue `continue;` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:4676 continue `continue;` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:4681 continue `continue;` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:4782 fallthrough to function end `` · CLASS: ___ · R6: ___

## N20#1 server/services/active-execution-engine.ts:6051
absent input: depth verdict not ok · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `return;`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:6051 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6075 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6078 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6092 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6102 return `return;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6195 return `return;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___

## N21#1 server/asset_classes/xstock_spot/scanner.ts:892
absent input: depth for DBS weight · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const dbsWeight = (depthInfo && depthInfo.askDepthUsd > 0 && depthInfo.bidDepthUsd > 0) ? Math.min(depthInfo.a`
R4a list: of dbsWeight, Math
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/scanner.ts:914 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/scanner.ts:924 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/scanner.ts:896 `xstockDirectionalBiasStore.updatePair( symbol, dbsResult.score, dbsResult.sentinelZero, dbsWeight, sector, );` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
