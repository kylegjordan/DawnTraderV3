# OBJ-5 checklists · PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · TS 5.6.3 · program 1469 files · rows 220 · unmatched sites-file lines 0 · not in the program 0

CHUNK C09 · RULED rows 11 · anchors 12 · blank slots 960
Rows (id · absent input · asset class):
- N10 · cascade scan failure · crypto
- N11 · bar timestamp · crypto
- N12 · per-underlying position cap read · shared
- N13 · ROI gate inputs · shared
- N14 · class stamp · shared
- N15 · existing active position for pair · shared
- N16 · fill economics settings · shared
- N18 · maker fee at close · shared
- N19 · crypto REST price fallback · crypto
- N20 · depth verdict not ok · shared
- N21 · depth for DBS weight · xStock

## N10#1 server/services/signal-orchestrator.ts:3352
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `console.log(`[10.7][CASCADE] ${symbol}: Cascade scan failed, using 1H patterns only`);`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:2808 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3147 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_pullback', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3166 `await this.buildSizedSignalForStrategy(rawSignal, 'abcd_long', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3185 `await this.buildSizedSignalForStrategy(rawSignal, 'sma_trend_ride', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3205 `await this.buildSizedSignalForStrategy(rawSignal, 'breakout', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3225 `await this.buildSizedSignalForStrategy(rawSignal, 'mean_reversion', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3251 `await this.buildSizedSignalForStrategy(rawSignal, 'range_trading', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3271 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_bounce', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3299 `await this.buildSizedSignalForStrategy(rawSignal, 'dhma', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3333 `await cascadingScan( this.kraken, [symbol], { preloadedGlobalData } )` → try server/services/signal-orchestrator.ts:3324, catch server/services/signal-orchestrator.ts:3351 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:3424 `await this.buildSizedSignalForStrategy(rawSignal, 'morning_star' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3449 `await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3468 `await this.buildSizedSignalForStrategy(rawSignal, 'support_bounce' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3487 `await this.buildSizedSignalForStrategy(rawSignal, 'pivot_shift' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3512 `await this.buildObservedSizedSignal(rawSignal, 'reverse_impulse' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3533 `await this.buildSizedSignalForStrategy(rawSignal, 'defensive_hedge' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3552 `await this.buildSizedSignalForStrategy(rawSignal, 'adaptive_flow' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3571 `await this.buildSizedSignalForStrategy(rawSignal, 'volatility_edge' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3598 `await this.buildObservedSizedSignal(rawSignal, 'strong_bull_trend' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3629 `await this.buildSizedSignalForStrategy(rawSignal, 'orb' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3709 `await this.buildObservedSizedSignal(rawHybridSignal as any, hybrid.strategy as StrategyType, sizingContext, ev` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:2445 await · try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___
**R4a forward reads** of console (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:3635 `console.log(`[12.3.2][EVAL] ${symbol}: ${signals.length} signals from ${activeStrategies.size} strategies (pat` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3728 `console.log(`[37.A][SIGNAL] ${symbol}: Generated ${signals.length} sized signal(s) - ${signals.map(s => s.stra` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3775 `console.log(`[HF9][NetEV] ${symbol}: Filtered ${signals.length} → ${evFilteredSignals.length} signals by NetEV` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3790 `console.error(`[37.A][SIGNAL] Error evaluating strategies for ${symbol}:`, error);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:3793 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · ARM: ___ · R6: ___

## N11#1 server/services/signal-orchestrator.ts:2853
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/signal-orchestrator.ts:2847
site: `const ohlcForRegime: OHLCData[] = ohlcData.map((c: any) => ({ open: parseFloat(c.open || c[1]), high: parseFlo`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - COULD NOT ENUMERATE: anonymous function: no name to search; the reader names its caller
**R4a forward reads** of ohlcForRegime, ohlcData, Date (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2854 fallthrough to function end `` · ARM: ___ · R6: ___

## N12#1 server/services/signal-orchestrator.ts:1539
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, 'position_cap');`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of _fClass (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:1548 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, `position_cap_${why}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1548 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, `position_cap_${why}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1664 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, _b2.reason ?? 'target_gate_unknown');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1664 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, _b2.reason ?? 'target_gate_unknown');` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:1540 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1549 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1665 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## N12#2 server/services/signal-orchestrator.ts:1548
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, `position_cap_${why}`);`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of _fClass (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:1664 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, _b2.reason ?? 'target_gate_unknown');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1664 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, _b2.reason ?? 'target_gate_unknown');` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:1549 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1665 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## N13#1 server/core/filters/signal_quality_evaluator.ts:539
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
site: `if (input.entryPrice && input.targetPrice && input.regime) { // B79.0n.SCORING (2026-05-26): assetClass thread`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/core/filters/signal_quality_evaluator.ts:492 `await getSQEThresholdsFromConfig(input.mode, input.assetClass)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/core/filters/signal_quality_evaluator.ts:588 `await import('../governance/amr-gates.js')` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/filters/signal_quality_evaluator.ts:805 await · none to function boundary · LANDS: ___
  - server/core/filters/signal_quality_evaluator.ts:895 await · none to function boundary · LANDS: ___
**R4a forward reads** of predictiveConf, _b45Fee, expectedROI, dynamicROI, failures, console, input (reader: arm changed, first sink)
  - server/core/filters/signal_quality_evaluator.ts:590 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:592 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:593 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:594 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:597 `for (const b of amr.blocks) failures.push(`AMR ${b.gate}: ${b.reason}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:598 `console.log(`[B-5][SQE][AMR_GATE] BLOCK ${canonicalSymbol}: ${amr.blocks.map(b => b.gate).join(',')} (mode=${a` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:609 `if (!options.skipGovernanceGate && input.regimeStability) { const dependency = getStrategyDependency(input.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:610 `const dependency = getStrategyDependency(input.strategy);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:611 `if (!isStrategyEligible(input.strategy, input.regimeStability, dependency)) { if (options.gateShadowMode) { //` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:611 `if (!isStrategyEligible(input.strategy, input.regimeStability, dependency)) { if (options.gateShadowMode) { //` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:622 `console.log(`[P19-B8.5][GOV_GATE_SHADOW] ${canonicalSymbol}/${input.strategy}: would-BLOCK — ${dependency} dep` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:622 `console.log(`[P19-B8.5][GOV_GATE_SHADOW] ${canonicalSymbol}/${input.strategy}: would-BLOCK — ${dependency} dep` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:622 `console.log(`[P19-B8.5][GOV_GATE_SHADOW] ${canonicalSymbol}/${input.strategy}: would-BLOCK — ${dependency} dep` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:622 `console.log(`[P19-B8.5][GOV_GATE_SHADOW] ${canonicalSymbol}/${input.strategy}: would-BLOCK — ${dependency} dep` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:624 `failures.push(`Governance: ${input.strategy} (${dependency} dep) blocked in ${input.regimeStability}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:624 `failures.push(`Governance: ${input.strategy} (${dependency} dep) blocked in ${input.regimeStability}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:624 `failures.push(`Governance: ${input.strategy} (${dependency} dep) blocked in ${input.regimeStability}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:625 `console.log(`[11.7R-E][SQE] GOVERNANCE BLOCK: ${canonicalSymbol} ${input.strategy} (${dependency} dep) in ${in` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:625 `console.log(`[11.7R-E][SQE] GOVERNANCE BLOCK: ${canonicalSymbol} ${input.strategy} (${dependency} dep) in ${in` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:625 `console.log(`[11.7R-E][SQE] GOVERNANCE BLOCK: ${canonicalSymbol} ${input.strategy} (${dependency} dep) in ${in` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:630 `const passed = failures.length === 0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:633 `const reason = passed ? 'thresholds_met' : failures[0]?.split(' ')[0] || 'unknown';` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:636 `console.log(`[11.0B][SQE_EVAL] ${status} symbol=${canonicalSymbol} strategy=${input.strategy} assetClass=${inp` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:636 `console.log(`[11.0B][SQE_EVAL] ${status} symbol=${canonicalSymbol} strategy=${input.strategy} assetClass=${inp` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:636 `console.log(`[11.0B][SQE_EVAL] ${status} symbol=${canonicalSymbol} strategy=${input.strategy} assetClass=${inp` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:642 `dataAggregator.capture('SQE_EVAL', { symbol: canonicalSymbol, strategy: input.strategy, finalScore: finalScore` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:651 `diagnosticTrace.traceSQE( canonicalSymbol, input.strategy, { finalScore: finalScore, regimeWeight: regimeWeigh` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:667 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:669 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:672 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:673 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARM: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:675 fallthrough to function end `` · ARM: ___ · R6: ___

## N14#1 server/core/filters/signal_quality_evaluator.ts:425
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
site: `return { passed: false, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: `
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/core/filters/signal_quality_evaluator.ts:492 `await getSQEThresholdsFromConfig(input.mode, input.assetClass)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:588 `await import('../governance/amr-gates.js')` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/filters/signal_quality_evaluator.ts:805 await · none to function boundary · LANDS: ___
  - server/core/filters/signal_quality_evaluator.ts:895 await · none to function boundary · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/filters/signal_quality_evaluator.ts:418 return `return { passed: false, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: ` · ARM: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:438 return `return { passed: false, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: ` · ARM: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:464 return `return { passed: false, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: ` · ARM: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARM: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:675 fallthrough to function end `` · ARM: ___ · R6: ___

## N15#1 server/core/rtb/ready_to_buy_service.ts:2800
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function queueSQESignal @ server/core/rtb/ready_to_buy_service.ts:2738
site: `const hasActivePosition = await storage.hasActivePair(normalizedSymbol, resolvedAssetClass, input.mode);`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/core/rtb/ready_to_buy_service.ts:2815 `await import('../../services/data-archive/signal-eval-archiver.js')` → try server/core/rtb/ready_to_buy_service.ts:2814, catch server/core/rtb/ready_to_buy_service.ts:2849 · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2822 `await storage.getActiveOpenPositions(input.mode)` → try server/core/rtb/ready_to_buy_service.ts:2821, catch server/core/rtb/ready_to_buy_service.ts:2825 · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2870 `await storage.getSystemContext(input.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2896 `await import('../../services/module-constants-service.js')` → try server/core/rtb/ready_to_buy_service.ts:2895, catch server/core/rtb/ready_to_buy_service.ts:2946 · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2900 `await import('../../db.js')` → try server/core/rtb/ready_to_buy_service.ts:2895, catch server/core/rtb/ready_to_buy_service.ts:2946 · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2901 `await import('drizzle-orm')` → try server/core/rtb/ready_to_buy_service.ts:2895, catch server/core/rtb/ready_to_buy_service.ts:2946 · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2902 `await db.execute(sql` SELECT closed_at FROM closed_trades WHERE symbol = ${normalizedSymbol} AND asset_class =` → try server/core/rtb/ready_to_buy_service.ts:2895, catch server/core/rtb/ready_to_buy_service.ts:2946 · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3048 `await storage.upsertRtbSignal(insertData)` → try server/core/rtb/ready_to_buy_service.ts:3047, catch server/core/rtb/ready_to_buy_service.ts:3049 · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3054 `throw error;` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3082 `await import('../../exchanges/kraken/kraken-websocket-adapter.js')` → try server/core/rtb/ready_to_buy_service.ts:3081, catch server/core/rtb/ready_to_buy_service.ts:3088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3106 `await this.getPoolSize(input.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3112 `await tclWatchdog.checkSignalThresholdLive(input.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:1793 .catch · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-rtb-assetclass-resolve.test.ts:93 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-rtb-assetclass-resolve.test.ts:101 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-rtb-assetclass-resolve.test.ts:111 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-rtb-assetclass-resolve.test.ts:116 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-rtb-assetclass-resolve.test.ts:122 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-rtb-assetclass-resolve.test.ts:131 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-rtb-assetclass-resolve.test.ts:155 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b4a-rtb-assetclass-resolve.test.ts:167 value used [test] · try server/tests/unit/p19-b4a-rtb-assetclass-resolve.test.ts:166, no catch (finally only) · LANDS: ___
  - server/tests/unit/p19-b4a-rtb-assetclass-resolve.test.ts:186 value used [test] · none to function boundary · LANDS: ___
**R4a forward reads** of hasActivePosition, storage (reader: arm changed, first sink)
  - server/core/rtb/ready_to_buy_service.ts:2801 `if (hasActivePosition) { console.log(`[8.8.4-A3][SQE][Validation] pair=${normalizedSymbol} status=duplicate_pa` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2822 `const _open = await storage.getActiveOpenPositions(input.mode);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2870 `const admissionContext = await storage.getSystemContext(input.mode);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3048 `signal = await storage.upsertRtbSignal(insertData);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/ready_to_buy_service.ts:2853 return `return null;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2879 return `return null;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2943 return `return null;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3054 throw `throw error;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3115 return `return signal;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3116 fallthrough to function end `` · ARM: ___ · R6: ___

## N16#1 server/services/active-execution-engine.ts:8254
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_ECONOMICS', why);`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:7700 `await checkGuardrailRisk(this.mode, tradeCandidate)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7744 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → try server/services/active-execution-engine.ts:7743, catch server/services/active-execution-engine.ts:7755 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8054 `await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8080 `await evaluateXstockPriceLiveness(signal.symbol)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8197 `await validatePaperOrderWithVenue({ symbol: signal.symbol, quantity, limitPrice: _b72cLimit, addOrder: (p) => ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:8273 `await this._archiveFrictionCoverageShadow(signal, _openClass, 'maker', _b72cLimit, signal.stopPrice, signal.ta` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8275 `await this._refuseFillEconomics(signal, _openClass, 'maker', _b72cLimit, _feM, _fillEconRec)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8325 `await _openFillPromise` → try server/services/active-execution-engine.ts:8315, catch server/services/active-execution-engine.ts:8326 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8327 `throw feeErr;` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8422 `await this._archiveFrictionCoverageShadow(signal, _openClass, 'taker', actualEntryPrice, _carriedStop, _carrie` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8447 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/active-execution-engine.ts:8446, catch server/services/active-execution-engine.ts:8454 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8468 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/active-execution-engine.ts:8467, catch server/services/active-execution-engine.ts:8475 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8487 `await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carriedTarge` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8491 `await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadowRec ?? ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8526 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8544 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/active-execution-engine.ts:8539, catch server/services/active-execution-engine.ts:8559 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8661 `await import('./portfolio-anchor-service.js')` → try server/services/active-execution-engine.ts:8660, catch server/services/active-execution-engine.ts:8670 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8662 `await getRatioStampInputs(this.mode as 'paper' | 'live')` → try server/services/active-execution-engine.ts:8660, catch server/services/active-execution-engine.ts:8670 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8682 `await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (Langston Step-4` → try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8799 `await marketVolumeCache.getVolume(_tradeClass, signal.symbol)` → try server/services/active-execution-engine.ts:8798, catch server/services/active-execution-engine.ts:8803 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8811 `await storage.createActiveOpenPosition(this.mode, { symbol: signal.symbol, // B-CLOSE-WRITER-COSTS P-6 / rider` → try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id)` → try server/services/active-execution-engine.ts:8934, catch server/services/active-execution-engine.ts:8936 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8985 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/active-execution-engine.ts:8984, catch server/services/active-execution-engine.ts:9005 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9002 `await import('./data-archive/decision-provenance.js')` → try server/services/active-execution-engine.ts:8984, catch server/services/active-execution-engine.ts:9005 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9029 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:9028, catch server/services/active-execution-engine.ts:9041 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9030 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` → try server/services/active-execution-engine.ts:9028, catch server/services/active-execution-engine.ts:9041 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` → try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9068 `await storage.consumeSignalBySymbol(this.mode, signal.symbol)` → try server/services/active-execution-engine.ts:9067, catch server/services/active-execution-engine.ts:9072 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9134 `await getMoneyHeld(this.mode)` → try server/services/active-execution-engine.ts:9133, catch server/services/active-execution-engine.ts:9135 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9136 `throw e;` → try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:9506 await · try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___
**R4a forward reads** of rtbMetricsService (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8267 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_GEOMETRY', _mg);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8294 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'CONSUMPTION_FRESHNESS', _consumption.reaso` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8330 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FEE_UNPRICED', _why);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8335 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill rejected: ${_openFil` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8341 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill non-filled status=${` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8355 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', 'filled quantity = 0');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8445 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_GEOMETRY', _geom);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8466 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_WINDOW', _ewRefusal);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8562 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `duplicate position (existi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8631 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'STAMP_MISSING', 'no valid asset-class stam` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8678 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENGINE_STOPPING', reason);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8940 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `lost concurrent position r` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9091 `rtbMetricsService.recordOpen(signal.symbol, signal.strategy);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9172 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'TRADE_INSERT_ERROR', err?.message || 'trad` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:8255 return `return { opened: false, stage: 'FILL_ECONOMICS', reason: why };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8268 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _mg, arm: 'maker' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8275 return `return await this._refuseFillEconomics(signal, _openClass, 'maker', _b72cLimit, _feM, _fillEconRec);` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8300 return `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8327 throw `throw feeErr;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8331 return `return { opened: false, stage: 'FEE_UNPRICED', reason: _why };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8336 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill rejected: ${_openFill.reason ?? 'no fillable boo` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8342 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill non-filled status=${_openFill.status}` };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8356 return `return { opened: false, stage: 'FILL_REJECTED', reason: 'filled quantity = 0' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8458 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _geom, arm: 'taker' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8478 return `return { opened: false, stage: 'ENTRY_WINDOW', reason: _ewRefusal };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8487 return `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8491 return `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8563 return `return { opened: false, stage: 'DUP_POSITION', reason: `duplicate position (existingCount=${existingCount})` }` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9136 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9177 fallthrough to function end `` · ARM: ___ · R6: ___

## N18#1 server/services/active-execution-engine.ts:5984
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `let _mRate: number;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:5990 `await this._countCloseRefusal(position, null, CLOSE_REFUSAL_FEE_UNPRICED, false, _isFlatten)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6000 `await resolveFillDepthGateConfig(_closeClass)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6003 `await resolveCloseFillContractConfig(_closeClass)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6036 `await getDepthSnapshot(position.symbol, _closeClass, { allowLastTwoSided: _isFlatten })` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6050 `await this._countCloseRefusal(position, _closeContract, `depth_verdict_${_closeSnap.verdict.bid}_${_closeSnap.` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6063 `await this.orderPlacer.closeOrder({ symbol: position.symbol, side: 'sell', quantity, requestedPrice: exitPrice` → try server/services/active-execution-engine.ts:6062, catch server/services/active-execution-engine.ts:6074 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6075 `throw feeErr;` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6077 `await this._countCloseRefusal(position, _closeContract, CLOSE_REFUSAL_FEE_UNPRICED, false, _isFlatten)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6101 `await this._countCloseRefusal(position, _closeContract, _closeFill.status === 'rejected' ? (_closeFill.code ??` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6120 `await getTickerWitness(position.symbol, _closeClass)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6188 `await this._countCloseRefusal( position, _closeContract, _closeContract ? 'walk_above_reference' : 'close_fill` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6212 `await this._resolveOpenTradeRecord(position)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6214 `await storage.getActiveOpenPosition('paper', positionId)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6215 `await this._refuseUnresolvedRecord(position, _rec.why, 'was due to close')` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6234 `await this._refuseMissingEntryCost(position, trade.id, !Number.isFinite(entryFee) ? 'entry fee' : 'entry slipp` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6237 `await this._warnEntryCostFromRecord(position, trade.id, _fromRecord)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6453 `await import('./trailing-exit-controller.js')` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6626 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6627 `await storage.closePaperXstockTrade(trade, position, close)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6635 `await this._warnEntryCostFromRecord(position, trade.id, _fromRecord)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6636 `await emitCloseLearningAndArchive()` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6638 `await storage.updateClosedTrade(this.mode, trade.id, close)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6647 `await emitCloseLearningAndArchive()` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6655 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: positionId, eventType: 'positio` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6739 `await import('../core/metrics/outcome-feedback-store.js')` → try server/services/active-execution-engine.ts:6729, catch server/services/active-execution-engine.ts:6781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6740 `await import('./market-context-engine.js')` → try server/services/active-execution-engine.ts:6729, catch server/services/active-execution-engine.ts:6781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6752 `await import('../core/metrics/calibration-epoch.js')` → try server/services/active-execution-engine.ts:6729, catch server/services/active-execution-engine.ts:6781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6789 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6800 `await import('./trailing-exit-controller.js')` → try server/services/active-execution-engine.ts:6799, catch server/services/active-execution-engine.ts:6804 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6810 `await storage.deleteActiveOpenPosition(this.mode, positionId)` → try server/services/active-execution-engine.ts:6809, catch server/services/active-execution-engine.ts:6831 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6837 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6858 `await aj19bDiagnostic.logClose({ tradeId: trade.id, positionId: positionId, symbol: position.symbol, closeReas` → try server/services/active-execution-engine.ts:6857, catch server/services/active-execution-engine.ts:6871 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6938 `await c5FinancialDiagnostics.logBalanceReconciliation( this.mode, isManualClose ? 'manual_close' : 'trade_clos` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:5808 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:5809 value used · none to function boundary · LANDS: ___
**R4a forward reads** of _mRate (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:5986 `_mRate = getFrictionForAssetClass(_closeClass).feeRateMaker;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5994 `exitFee = _mNotional * _mRate;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5998 `console.log(`[P19-B8.6][MAKER_EXIT_FILL:${this.mode}] ${position.symbol}: filled the resting exit at ${_mLimit` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:5991 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6006 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6018 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6051 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6075 throw `throw feeErr;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6078 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6092 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6102 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6195 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6214 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6216 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6235 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6628 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6644 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6964 fallthrough to function end `` · ARM: ___ · R6: ___

## N19#1 server/services/active-execution-engine.ts:4119
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `await this._recordPriceSkip(position, _rest.reason);`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:3327 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:3326, catch server/services/active-execution-engine.ts:3328 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3334 `await this._outageCycleTransition(openPositions, positionsReadFailed)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3534 `await this._recordPriceSkip(position, 'equity_age_knob_missing')` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3540 `await this._recordPriceSkip(position, 'equity_tick_missing')` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3586 `await this._recordPriceSkip(position, 'equity_tick_stale_cold_unobserved', `no update since subscribe, ≥${Math` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3607 `await this._recordPriceSkip(position, staleReason, // The two numbers Langston asked for, so the alert reader ` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3636 `await this._recordPriceSkip(position, 'book_state_knob_missing')` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3721 `await import('./system-alerts.js')` → try server/services/active-execution-engine.ts:3720, catch server/services/active-execution-engine.ts:3730 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3722 `await addAlert({ triggers_at: new Date(), category: 'breakage', severity: 'warning', title: `Hollow book held ` → try server/services/active-execution-engine.ts:3720, catch server/services/active-execution-engine.ts:3730 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3733 `await this._recordBookStateEvent(position, { kind: 'yield', streak: _next, reasons: _r.reasons, inputs: _r.inp` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3783 `await this._recordPriceSkip(position, 'book_state_yield_refused')` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3806 `await this._recordBookStateEvent(position, { kind: 'skip', streak: _next, reasons: _r.reasons, inputs: _r.inpu` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3939 `await this._recordPriceSkip( position, 'book_state_unvalidated', `ratio=${_ratioTxt} vs kRel=${_c.kRel}, curre` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4011 `await livePricingAdapter.getPriceWithFallback(position.symbol, _posClass, CRYPTO_EXIT_PRICE_MAX_AGE_MS)` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4103 `await resolveEngineRestFallback(restPair, { takeToken: () => restRateLimiter.takeToken(), getTicker: (pair) =>` → try server/services/active-execution-engine.ts:4093, catch server/services/active-execution-engine.ts:4166 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:4174 `await this._recordPriceSkip(position, _reason)` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4208 `await this._processPendingMaker(position, currentPrice, { producer: priceProducer, source: priceSource, observ` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4381 `await this._ladderFlushIfDue(position, _lsNow)` → try server/services/active-execution-engine.ts:4355, catch server/services/active-execution-engine.ts:4382 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4435 `await storage.updateActiveOpenPosition(this.mode, position.id, { currentPrice: currentPrice.toString(), unreal` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4445 `await this.checkExitConditions( position, currentPrice, avgPrice, stopLoss, takeProfit, engineTraceId, // ⭐⭐ R` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4563 `await storage.updateActiveOpenPosition(this.mode, position.id, { exitLimitPrice: null, exitRestPlacedAt: null,` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4583 `await this.closePosition(position.id, _exitRestLimit, { type: 'target_hit', price: _exitRestLimit, reason: `Re` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4605 `await storage.updateActiveOpenPosition(this.mode, position.id, { exitLimitPrice: null, exitRestPlacedAt: null,` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4664 `await storage.updateActiveOpenPosition(this.mode, position.id, { exitLimitPrice: _restTarget.toString(), exitR` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4706 `await this.closePosition(position.id, currentPrice, exitCondition, priceSource, { ...(_exitRestStamp ? { exitR` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:2557 await · try server/services/active-execution-engine.ts:2543, catch server/services/active-execution-engine.ts:2561 · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:4120 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4175 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4207 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4214 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4504 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4538 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4570 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4598 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4616 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4623 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4628 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4638 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4645 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4651 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4671 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4676 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4681 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:4782 fallthrough to function end `` · ARM: ___ · R6: ___

## N20#1 server/services/active-execution-engine.ts:6051
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `return;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:6063 `await this.orderPlacer.closeOrder({ symbol: position.symbol, side: 'sell', quantity, requestedPrice: exitPrice` → try server/services/active-execution-engine.ts:6062, catch server/services/active-execution-engine.ts:6074 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6075 `throw feeErr;` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6077 `await this._countCloseRefusal(position, _closeContract, CLOSE_REFUSAL_FEE_UNPRICED, false, _isFlatten)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6101 `await this._countCloseRefusal(position, _closeContract, _closeFill.status === 'rejected' ? (_closeFill.code ??` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6120 `await getTickerWitness(position.symbol, _closeClass)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6188 `await this._countCloseRefusal( position, _closeContract, _closeContract ? 'walk_above_reference' : 'close_fill` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6212 `await this._resolveOpenTradeRecord(position)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6214 `await storage.getActiveOpenPosition('paper', positionId)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6215 `await this._refuseUnresolvedRecord(position, _rec.why, 'was due to close')` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6234 `await this._refuseMissingEntryCost(position, trade.id, !Number.isFinite(entryFee) ? 'entry fee' : 'entry slipp` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6237 `await this._warnEntryCostFromRecord(position, trade.id, _fromRecord)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6453 `await import('./trailing-exit-controller.js')` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6626 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6627 `await storage.closePaperXstockTrade(trade, position, close)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6635 `await this._warnEntryCostFromRecord(position, trade.id, _fromRecord)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6636 `await emitCloseLearningAndArchive()` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6638 `await storage.updateClosedTrade(this.mode, trade.id, close)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6647 `await emitCloseLearningAndArchive()` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6655 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: positionId, eventType: 'positio` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6739 `await import('../core/metrics/outcome-feedback-store.js')` → try server/services/active-execution-engine.ts:6729, catch server/services/active-execution-engine.ts:6781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6740 `await import('./market-context-engine.js')` → try server/services/active-execution-engine.ts:6729, catch server/services/active-execution-engine.ts:6781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6752 `await import('../core/metrics/calibration-epoch.js')` → try server/services/active-execution-engine.ts:6729, catch server/services/active-execution-engine.ts:6781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6789 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6800 `await import('./trailing-exit-controller.js')` → try server/services/active-execution-engine.ts:6799, catch server/services/active-execution-engine.ts:6804 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6810 `await storage.deleteActiveOpenPosition(this.mode, positionId)` → try server/services/active-execution-engine.ts:6809, catch server/services/active-execution-engine.ts:6831 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6837 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6858 `await aj19bDiagnostic.logClose({ tradeId: trade.id, positionId: positionId, symbol: position.symbol, closeReas` → try server/services/active-execution-engine.ts:6857, catch server/services/active-execution-engine.ts:6871 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6938 `await c5FinancialDiagnostics.logBalanceReconciliation( this.mode, isManualClose ? 'manual_close' : 'trade_clos` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:5808 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:5809 value used · none to function boundary · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:6051 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6075 throw `throw feeErr;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6078 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6092 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6102 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6195 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6214 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6216 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6235 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6628 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6644 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6964 fallthrough to function end `` · ARM: ___ · R6: ___

## N21#1 server/asset_classes/xstock_spot/scanner.ts:892
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const dbsWeight = (depthInfo && depthInfo.askDepthUsd > 0 && depthInfo.bidDepthUsd > 0) ? Math.min(depthInfo.a`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/asset_classes/xstock_spot/scanner.ts:581 `await import('../../services/xstock-ohlc-cache.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:595 `await xstockOhlcCache.getOHLCDataBatch(symbolList, 15)` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:636 `await db.execute<TickerSnapRow>(sql` SELECT DISTINCT ON (symbol) symbol::text AS symbol, last::text AS price, ` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:697 `await db.execute<{ symbol: string; ask_depth_usd: string | null; bid_depth_usd: string | null }>(sql` SELECT s` → try server/asset_classes/xstock_spot/scanner.ts:696, catch server/asset_classes/xstock_spot/scanner.ts:716 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:770 `await import('../../services/module-constants-service.js')` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:771 `await getConstant<number>('xstock_spot', 'min_ohlc_history_bars', { exchange: '*', assetClass: 'xstock_spot', ` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:805 `await import('../../services/module-constants-service.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/scanner.ts:910 `await _yield46b.maybeYield()` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:947 `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/scanner.ts:333 value used · none to function boundary · LANDS: ___
**R4a forward reads** of dbsWeight, Math (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/scanner.ts:896 `xstockDirectionalBiasStore.updatePair( symbol, dbsResult.score, dbsResult.sentinelZero, dbsWeight, sector, );` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/scanner.ts:914 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:924 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · ARM: ___ · R6: ___
