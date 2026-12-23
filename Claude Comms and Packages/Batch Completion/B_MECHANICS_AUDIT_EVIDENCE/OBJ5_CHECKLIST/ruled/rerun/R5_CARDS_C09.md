# R5 path cards · C09 · 12 anchors · 97 exits

## N10#1 server/services/signal-orchestrator.ts:3352
absent input: cascade scan failure · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `console.log(`[10.7][CASCADE] ${symbol}: Cascade scan failed, using 1H patterns only`);`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:3793 return `return signals;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · CLASS: ___ · R6: ___

## N11#1 server/services/signal-orchestrator.ts:2853
absent input: bar timestamp · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/signal-orchestrator.ts:2847
site: `const ohlcForRegime: OHLCData[] = ohlcData.map((c: any) => ({ open: parseFloat(c.open || c[1]), high: parseFlo`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:2854 fallthrough to function end `` · CLASS: ___ · R6: ___

## N12#1 server/services/signal-orchestrator.ts:1539
absent input: per-underlying position cap read · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, 'position_cap');`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:1540 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:1549 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:1665 return `return null;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## N12#2 server/services/signal-orchestrator.ts:1548
absent input: per-underlying position cap read · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, `position_cap_${why}`);`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:1549 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:1665 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## N13#1 server/core/filters/signal_quality_evaluator.ts:539
absent input: ROI gate inputs · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
site: `if (input.entryPrice && input.targetPrice && input.regime) { // B79.0n.SCORING (2026-05-26): assetClass thread`
PATH: ___
  - E1 server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:675 fallthrough to function end `` · CLASS: ___ · R6: ___

## N14#1 server/core/filters/signal_quality_evaluator.ts:425
absent input: class stamp · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
site: `return { passed: false, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: `
PATH: ___
  - E1 server/core/filters/signal_quality_evaluator.ts:418 return `return { passed: false, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: ` · CLASS: ___ · R6: ___
  - E2 server/core/filters/signal_quality_evaluator.ts:438 return `return { passed: false, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: ` · CLASS: ___ · R6: ___
  - E3 server/core/filters/signal_quality_evaluator.ts:464 return `return { passed: false, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: ` · CLASS: ___ · R6: ___
  - E4 server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · CLASS: ___ · R6: ___
  - E5 server/core/filters/signal_quality_evaluator.ts:675 fallthrough to function end `` · CLASS: ___ · R6: ___

## N15#1 server/core/rtb/ready_to_buy_service.ts:2800
absent input: existing active position for pair · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function queueSQESignal @ server/core/rtb/ready_to_buy_service.ts:2738
site: `const hasActivePosition = await storage.hasActivePair(normalizedSymbol, resolvedAssetClass, input.mode);`
PATH: ___
  - E1 server/core/rtb/ready_to_buy_service.ts:2853 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:2879 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:2943 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/core/rtb/ready_to_buy_service.ts:3054 throw `throw error;` · CLASS: ___ · R6: ___
  - E5 server/core/rtb/ready_to_buy_service.ts:3115 return `return signal;` · CLASS: ___ · R6: ___
  - E6 server/core/rtb/ready_to_buy_service.ts:3116 fallthrough to function end `` · CLASS: ___ · R6: ___

## N16#1 server/services/active-execution-engine.ts:8254
absent input: fill economics settings · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_ECONOMICS', why);`
PATH: ___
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

## N18#1 server/services/active-execution-engine.ts:5984
absent input: maker fee at close · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `let _mRate: number;`
PATH: ___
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

## N19#1 server/services/active-execution-engine.ts:4119
absent input: crypto REST price fallback · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `await this._recordPriceSkip(position, _rest.reason);`
PATH: ___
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
PATH: ___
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
PATH: ___
  - E1 server/asset_classes/xstock_spot/scanner.ts:914 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/scanner.ts:924 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · CLASS: ___ · R6: ___
