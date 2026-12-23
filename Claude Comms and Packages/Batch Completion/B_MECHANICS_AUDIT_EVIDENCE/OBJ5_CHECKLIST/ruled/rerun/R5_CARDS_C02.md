# R5 path cards · C02 · 29 anchors · 166 exits

## C2.12#1 server/services/signal-orchestrator.ts:2669
absent input: consuming strategy · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `if (!consuming) { continue; }`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:2670 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___

## C2.13#1 server/services/signal-orchestrator.ts:2688
absent input: confidence · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const rawSignal: StrategySignal = { symbol, // Verified-canonical strategy key (one of the 19) — a benign stri`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___

## C2.14#1 server/services/signal-orchestrator.ts:3392
absent input: pattern DNA fields · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/signal-orchestrator.ts:3377
site: `return { pattern: normalizePatternToCanonical(bp.pattern) ?? bp.pattern, direction: bp.direction as 'BUY' | 'S`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:3386 return `return { pattern: normalizePatternToCanonical(bp.pattern) ?? bp.pattern, direction: bp.direction as 'BUY' | 'S` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:3407 fallthrough to function end `` · CLASS: ___ · R6: ___

## C2.15#1 server/services/market-context-engine.ts:1745
absent input: ATR · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeATR @ server/services/market-context-engine.ts:1744
site: `return atrOrZero(ohlcData, period);`
PATH: ___
  - E1 server/services/market-context-engine.ts:1745 return `return atrOrZero(ohlcData, period);` · CLASS: ___ · R6: ___
  - E2 server/services/market-context-engine.ts:1746 fallthrough to function end `` · CLASS: ___ · R6: ___

## C2.15#2 server/services/signal-orchestrator.ts:2720
absent input: ATR · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `sizingContext.atr = context.indicators?.atr;`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___

## C2.15#3 server/services/signal-orchestrator.ts:3123
absent input: ATR · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `sizingContext.atr = mceContext.indicators.atr;`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:3793 return `return signals;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · CLASS: ___ · R6: ___

## C2.16#1 server/services/signal-orchestrator.ts:2707
absent input: pair DBS / regime · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `sizingContext.pairDbsCategory = propagatedDbs?.category ?? undefined;`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___

## C2.16#2 server/services/signal-orchestrator.ts:3129
absent input: pair DBS / regime · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `sizingContext.pairDbsCategory = orchestratorDbs?.category ?? undefined;`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:3793 return `return signals;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · CLASS: ___ · R6: ___

## C2.17#1 server/services/signal-orchestrator.ts:2458
absent input: entry / stop / target / confidence · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const validation = this.validateStrategySignal(signal);`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:2469 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2557 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2609 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2611 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:2624 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:2626 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:2651 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/signal-orchestrator.ts:2670 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___

## C2.17#2 server/services/signal-orchestrator.ts:3844
absent input: entry / stop / target / confidence · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function validateStrategySignal @ server/services/signal-orchestrator.ts:3844
site: `private validateStrategySignal(signal: StrategySignal): { ok: boolean; reason?: string } { if (!signal.symbol)`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:3845 return `return { ok: false, reason: "missing symbol" };` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:3846 return `return { ok: false, reason: "missing strategy" };` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:3848 return `return { ok: false, reason: "invalid entryPrice" };` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:3850 return `return { ok: false, reason: "invalid stopPrice" };` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:3852 return `return { ok: false, reason: "invalid targetPrice" };` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:3854 return `return { ok: false, reason: "stopPrice >= entryPrice (invalid for long)" };` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:3856 return `return { ok: false, reason: "targetPrice <= entryPrice (invalid for long)" };` · CLASS: ___ · R6: ___
  - E8 server/services/signal-orchestrator.ts:3858 return `return { ok: false, reason: "invalid confidence (must be 0-100)" };` · CLASS: ___ · R6: ___
  - E9 server/services/signal-orchestrator.ts:3860 return `return { ok: true };` · CLASS: ___ · R6: ___
  - E10 server/services/signal-orchestrator.ts:3861 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.2#1 server/services/signal-orchestrator.ts:669
absent input: quote / stamp / knobs · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const _cbRefuse = (reason: string): null => { console.warn(`[8c][LEVEL_BUILD_REFUSED] ${_cbSigSym}/${strategyI`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:676 return `return _cbRefuse('knobs_unreadable');` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:706 return `return _cbRefuse(_cb.reason);` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:858 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:873 return `return null;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:902 return `return null;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:917 throw `throw new Error( `[P19-B4a][STAMP_MISSING] sizingContext.assetClass absent on the active build path — ` + `sym` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:936 return `return null;` · CLASS: ___ · R6: ___
  - E8 server/services/signal-orchestrator.ts:984 return `return null;` · CLASS: ___ · R6: ___
  - E9 server/services/signal-orchestrator.ts:1010 return `return null;` · CLASS: ___ · R6: ___
  - E10 server/services/signal-orchestrator.ts:1055 return `return null;` · CLASS: ___ · R6: ___
  - E11 server/services/signal-orchestrator.ts:1221 return `return null;` · CLASS: ___ · R6: ___
  - E12 server/services/signal-orchestrator.ts:1297 return `return null;` · CLASS: ___ · R6: ___
  - E13 server/services/signal-orchestrator.ts:1316 return `return null;` · CLASS: ___ · R6: ___
  - E14 server/services/signal-orchestrator.ts:1510 return `return null;` · CLASS: ___ · R6: ___
  - E15 server/services/signal-orchestrator.ts:1540 return `return null;` · CLASS: ___ · R6: ___
  - E16 server/services/signal-orchestrator.ts:1549 return `return null;` · CLASS: ___ · R6: ___
  - E17 server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · CLASS: ___ · R6: ___
  - E18 server/services/signal-orchestrator.ts:1665 return `return null;` · CLASS: ___ · R6: ___
  - E19 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E20 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.3#1 server/markets/venue-grid-resolver.ts:194
absent input: grid tick · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function decideGridAction @ server/markets/venue-grid-resolver.ts:194
site: `export function decideGridAction( assetClass: string, r: { ok: boolean; reason?: string; entryPrice: number; s`
PATH: ___
  - E1 server/markets/venue-grid-resolver.ts:200 return `return { action: 'apply', entryPrice: r.entryPrice, stopPrice: r.stopPrice, targetPrice: r.targetPrice, };` · CLASS: ___ · R6: ___
  - E2 server/markets/venue-grid-resolver.ts:211 return `return { action: 'passthrough', reason: 'unresolved_grid' };` · CLASS: ___ · R6: ___
  - E3 server/markets/venue-grid-resolver.ts:217 return `return { action: 'reject', reason: 'venue_pairs_service_unready' };` · CLASS: ___ · R6: ___
  - E4 server/markets/venue-grid-resolver.ts:219 return `return { action: 'reject', reason: r.reason ?? 'unknown' };` · CLASS: ___ · R6: ___
  - E5 server/markets/venue-grid-resolver.ts:220 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.3#2 server/services/signal-orchestrator.ts:807
absent input: grid tick · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const _decision = decideGridAction(sizingContext.assetClass, _r, _grid.provenance);`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:858 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:873 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:902 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:917 throw `throw new Error( `[P19-B4a][STAMP_MISSING] sizingContext.assetClass absent on the active build path — ` + `sym` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:936 return `return null;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:984 return `return null;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:1010 return `return null;` · CLASS: ___ · R6: ___
  - E8 server/services/signal-orchestrator.ts:1055 return `return null;` · CLASS: ___ · R6: ___
  - E9 server/services/signal-orchestrator.ts:1221 return `return null;` · CLASS: ___ · R6: ___
  - E10 server/services/signal-orchestrator.ts:1297 return `return null;` · CLASS: ___ · R6: ___
  - E11 server/services/signal-orchestrator.ts:1316 return `return null;` · CLASS: ___ · R6: ___
  - E12 server/services/signal-orchestrator.ts:1510 return `return null;` · CLASS: ___ · R6: ___
  - E13 server/services/signal-orchestrator.ts:1540 return `return null;` · CLASS: ___ · R6: ___
  - E14 server/services/signal-orchestrator.ts:1549 return `return null;` · CLASS: ___ · R6: ___
  - E15 server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · CLASS: ___ · R6: ___
  - E16 server/services/signal-orchestrator.ts:1665 return `return null;` · CLASS: ___ · R6: ___
  - E17 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E18 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.4#1 server/services/signal-orchestrator.ts:916
absent input: stamped assetClass · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `if (!_stampedAssetClass) { throw new Error( `[P19-B4a][STAMP_MISSING] sizingContext.assetClass absent on the a`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:917 throw `throw new Error( `[P19-B4a][STAMP_MISSING] sizingContext.assetClass absent on the active build path — ` + `sym` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:936 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:984 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:1010 return `return null;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:1055 return `return null;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:1221 return `return null;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:1297 return `return null;` · CLASS: ___ · R6: ___
  - E8 server/services/signal-orchestrator.ts:1316 return `return null;` · CLASS: ___ · R6: ___
  - E9 server/services/signal-orchestrator.ts:1510 return `return null;` · CLASS: ___ · R6: ___
  - E10 server/services/signal-orchestrator.ts:1540 return `return null;` · CLASS: ___ · R6: ___
  - E11 server/services/signal-orchestrator.ts:1549 return `return null;` · CLASS: ___ · R6: ___
  - E12 server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · CLASS: ___ · R6: ___
  - E13 server/services/signal-orchestrator.ts:1665 return `return null;` · CLASS: ___ · R6: ___
  - E14 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E15 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.5#1 server/services/active-position-sizing.ts:192
absent input: guardrails / price / stop / portfolio value · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function sizeActivePositionForSignal @ server/services/active-position-sizing.ts:187
site: `if (!Number.isFinite(portfolioValue) || portfolioValue <= 0) { console.log(`[B6][SIZING] Invalid portfolioValu`
PATH: ___
  - E1 server/services/active-position-sizing.ts:194 return `return invalidResult;` · CLASS: ___ · R6: ___
  - E2 server/services/active-position-sizing.ts:199 return `return invalidResult;` · CLASS: ___ · R6: ___
  - E3 server/services/active-position-sizing.ts:204 return `return invalidResult;` · CLASS: ___ · R6: ___
  - E4 server/services/active-position-sizing.ts:210 return `return invalidResult;` · CLASS: ___ · R6: ___
  - E5 server/services/active-position-sizing.ts:235 return `return invalidResult;` · CLASS: ___ · R6: ___
  - E6 server/services/active-position-sizing.ts:271 return `return invalidResult;` · CLASS: ___ · R6: ___
  - E7 server/services/active-position-sizing.ts:291 return `return invalidResult;` · CLASS: ___ · R6: ___
  - E8 server/services/active-position-sizing.ts:322 return `return { quantity, estimatedValue, sizingDetails: { portfolioValue, stopDistance, dollarRiskAtStop, dollarRisk` · CLASS: ___ · R6: ___
  - E9 server/services/active-position-sizing.ts:337 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.5#2 server/services/signal-orchestrator.ts:983
absent input: guardrails / price / stop / portfolio value · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, 'sizing_zero', strategyId);`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:984 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:1010 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:1055 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:1221 return `return null;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:1297 return `return null;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:1316 return `return null;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:1510 return `return null;` · CLASS: ___ · R6: ___
  - E8 server/services/signal-orchestrator.ts:1540 return `return null;` · CLASS: ___ · R6: ___
  - E9 server/services/signal-orchestrator.ts:1549 return `return null;` · CLASS: ___ · R6: ___
  - E10 server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · CLASS: ___ · R6: ___
  - E11 server/services/signal-orchestrator.ts:1665 return `return null;` · CLASS: ___ · R6: ___
  - E12 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E13 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.7#1 server/core/metrics/quality_index.ts:207
absent input: volatility · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function estimateVolatility @ server/core/metrics/quality_index.ts:207
site: `export function estimateVolatility( high24h?: number, low24h?: number, currentPrice?: number ): number { if (!`
PATH: ___
  - E1 server/core/metrics/quality_index.ts:213 return `return DEFAULT_VOLATILITY;` · CLASS: ___ · R6: ___
  - E2 server/core/metrics/quality_index.ts:221 return `return Math.round(volatility * 10000) / 10000;` · CLASS: ___ · R6: ___
  - E3 server/core/metrics/quality_index.ts:222 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.7#2 server/core/metrics/quality_index.ts:270
absent input: volatility · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function calculateExtendedSignalMetrics @ server/core/metrics/quality_index.ts:234
site: `const volatility = signal.volatility ?? estimateVolatility( signal.high24h, signal.low24h, signal.entryPrice )`
PATH: ___
  - E1 server/core/metrics/quality_index.ts:315 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/core/metrics/quality_index.ts:326 return `return { confidence: Math.round(confidence * 10000) / 10000, finalScore, regimeWeight, expectedReturn, riskSco` · CLASS: ___ · R6: ___
  - E3 server/core/metrics/quality_index.ts:336 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.7#3 server/services/signal-orchestrator.ts:1365
absent input: volatility · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeInput: SQEInput = { signalId, symbol: rawSignal.symbol, strategy: strategyId, mode: sizingContext.mod`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:1510 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:1540 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:1549 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:1665 return `return null;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.7#4 server/services/signal-orchestrator.ts:1695
absent input: volatility · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.9#1 server/services/signal-orchestrator.ts:1122
absent input: confidence, drift, volZ · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `let sqeRegimeStability: import('../config/strategy-governance.js').RegimeStability | undefined;`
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

## C3.10#1 server/services/active-filter-pool.ts:739
absent input: FX5 DI / DBS / volume · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getFX5DataForSymbol @ server/services/active-filter-pool.ts:739
site: `getFX5DataForSymbol(assetClass: AssetClass, symbol: string, mode: 'paper' | 'live'): { price: number; volume24`
PATH: ___
  - E1 server/services/active-filter-pool.ts:741 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/active-filter-pool.ts:743 return `return { price: entry.price, volume24h: entry.volume24h, // reorg-B3 (#233): expose the at-queue EV scalars (t` · CLASS: ___ · R6: ___
  - E3 server/services/active-filter-pool.ts:756 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.10#2 server/services/signal-orchestrator.ts:1155
absent input: FX5 DI / DBS / volume · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const fx5Data = activeFilterPool.getFX5DataForSymbol(_stampedAssetClass, rawSignal.symbol, sizingContext.mode)`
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

## C3.10#3 server/services/signal-orchestrator.ts:1701
absent input: FX5 DI / DBS / volume · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.12#1 server/services/signal-orchestrator.ts:1692
absent input: hybridScore · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.12#2 server/services/signal-orchestrator.ts:2267
absent input: hybridScore · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sizedSignal: SizedStrategySignal = { ...rawSignal, targetPrice: _b2Target, // reorg-B2 (Piece A): the fl`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.13#1 server/services/signal-orchestrator.ts:1712
absent input: signalType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS`
PATH: ___
  - E1 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.14#1 server/services/signal-orchestrator.ts:1622
absent input: max holding · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the `
PATH: ___
  - E1 server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:1665 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.14#3 server/services/strategy-engine.ts:66
absent input: max holding · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function stampMaxHoldingMs @ server/services/strategy-engine.ts:66
site: `export function stampMaxHoldingMs( signal: StrategySignal | null, assetClass: AssetClass, ): StrategySignal | `
PATH: ___
  - E1 server/services/strategy-engine.ts:70 return `return signal;` · CLASS: ___ · R6: ___
  - E2 server/services/strategy-engine.ts:76 return `return signal;` · CLASS: ___ · R6: ___
  - E3 server/services/strategy-engine.ts:91 return `return signal;` · CLASS: ___ · R6: ___
  - E4 server/services/strategy-engine.ts:92 fallthrough to function end `` · CLASS: ___ · R6: ___
