# Path cards · C02 · 30 anchors · exits 166 · R4a reads 212 · R4b uses 0

## C2.12#1 server/services/signal-orchestrator.ts:2669
absent input: consuming strategy · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `if (!consuming) { continue; }`
R4a list: of consuming
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2670 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2672 `patternChild ??= planEntryGateEvaluation(entryGateScan, symbol, consuming.strategy, 'pattern', index, 'unexpec` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:2680 `const rawSignal: StrategySignal = { symbol, // Verified-canonical strategy key (one of the 19) — a benign stri` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:2725 `const sizedSignal = await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizing` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.13#1 server/services/signal-orchestrator.ts:2688
absent input: confidence · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const rawSignal: StrategySignal = { symbol, // Verified-canonical strategy key (one of the 19) — a benign stri`
R4a list: of rawSignal
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2725 `const sizedSignal = await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizing` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.14#1 server/services/signal-orchestrator.ts:3392
absent input: pattern DNA fields · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/signal-orchestrator.ts:3377
site: `return { pattern: normalizePatternToCanonical(bp.pattern) ?? bp.pattern, direction: bp.direction as 'BUY' | 'S`
R4a list: of Math
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:3386 return `return { pattern: normalizePatternToCanonical(bp.pattern) ?? bp.pattern, direction: bp.direction as 'BUY' | 'S` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:3407 fallthrough to function end `` · CLASS: ___ · R6: ___

## C2.15#1 server/services/market-context-engine.ts:1745
absent input: ATR · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeATR @ server/services/market-context-engine.ts:1744
site: `return atrOrZero(ohlcData, period);`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/market-context-engine.ts:1745 return `return atrOrZero(ohlcData, period);` · CLASS: ___ · R6: ___
  - E2 server/services/market-context-engine.ts:1746 fallthrough to function end `` · CLASS: ___ · R6: ___

## C2.15#2 server/services/signal-orchestrator.ts:2720
absent input: ATR · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `sizingContext.atr = context.indicators?.atr;`
R4a list: of sizingContext
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2725 `const sizedSignal = await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizing` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.15#3 server/services/signal-orchestrator.ts:3123
absent input: ATR · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `sizingContext.atr = mceContext.indicators.atr;`
R4a list: of sizingContext
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:3793 return `return signals;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:3128 `sizingContext.regime = mceContext.regime?.regime ?? undefined;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:3129 `sizingContext.pairDbsCategory = orchestratorDbs?.category ?? undefined;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:3130 `sizingContext.pairDbsScore = orchestratorDbs?.score ?? undefined;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/signal-orchestrator.ts:3144 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'vwap_pullback', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/signal-orchestrator.ts:3147 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'vwap_pullback', sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/signal-orchestrator.ts:3163 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'abcd_long', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/signal-orchestrator.ts:3166 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'abcd_long', sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/signal-orchestrator.ts:3182 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'sma_trend_ride', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/signal-orchestrator.ts:3185 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'sma_trend_ride', sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/signal-orchestrator.ts:3202 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'breakout', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/signal-orchestrator.ts:3205 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'breakout', sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/signal-orchestrator.ts:3222 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'mean_reversion', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/signal-orchestrator.ts:3225 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'mean_reversion', sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/signal-orchestrator.ts:3248 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'range_trade', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/signal-orchestrator.ts:3251 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'range_trading', sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/signal-orchestrator.ts:3268 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'vwap_bounce', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/signal-orchestrator.ts:3271 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'vwap_bounce', sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/signal-orchestrator.ts:3296 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'dhma', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/signal-orchestrator.ts:3299 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'dhma', sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/signal-orchestrator.ts:3421 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'morning_star', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/signal-orchestrator.ts:3424 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'morning_star' as any, sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/signal-orchestrator.ts:3445 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'inside_bar_reversal', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/signal-orchestrator.ts:3449 `const sizedSignal = await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/signal-orchestrator.ts:3465 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'support_bounce', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/signal-orchestrator.ts:3468 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'support_bounce' as any, sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/signal-orchestrator.ts:3484 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'pivot_shift', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/signal-orchestrator.ts:3487 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'pivot_shift' as any, sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/signal-orchestrator.ts:3508 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'reverse_impulse', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/signal-orchestrator.ts:3512 `const sizedSignal = await this.buildObservedSizedSignal(rawSignal, 'reverse_impulse' as any, sizingContext, ev` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/signal-orchestrator.ts:3530 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'defensive_hedge', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/signal-orchestrator.ts:3533 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'defensive_hedge' as any, sizingContext)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/signal-orchestrator.ts:3549 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'adaptive_flow', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/signal-orchestrator.ts:3552 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'adaptive_flow' as any, sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/signal-orchestrator.ts:3568 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'volatility_edge', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/signal-orchestrator.ts:3571 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'volatility_edge' as any, sizingContext)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/signal-orchestrator.ts:3594 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'strong_bull_trend', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/signal-orchestrator.ts:3598 `const sizedSignal = await this.buildObservedSizedSignal(rawSignal, 'strong_bull_trend' as any, sizingContext, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/signal-orchestrator.ts:3626 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'orb', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/signal-orchestrator.ts:3629 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'orb' as any, sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/signal-orchestrator.ts:3709 `const sizedHybridSignal = await this.buildObservedSizedSignal(rawHybridSignal as any, hybrid.strategy as Strat` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.16#1 server/services/signal-orchestrator.ts:2707
absent input: pair DBS / regime · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `sizingContext.pairDbsCategory = propagatedDbs?.category ?? undefined;`
R4a list: of sizingContext
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2708 `sizingContext.pairDbsScore = propagatedDbs?.score ?? undefined;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:2720 `sizingContext.atr = context.indicators?.atr;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:2725 `const sizedSignal = await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizing` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.16#2 server/services/signal-orchestrator.ts:3129
absent input: pair DBS / regime · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `sizingContext.pairDbsCategory = orchestratorDbs?.category ?? undefined;`
R4a list: of sizingContext
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:3793 return `return signals;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:3130 `sizingContext.pairDbsScore = orchestratorDbs?.score ?? undefined;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:3144 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'vwap_pullback', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:3147 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'vwap_pullback', sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/signal-orchestrator.ts:3163 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'abcd_long', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/signal-orchestrator.ts:3166 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'abcd_long', sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/signal-orchestrator.ts:3182 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'sma_trend_ride', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/signal-orchestrator.ts:3185 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'sma_trend_ride', sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/signal-orchestrator.ts:3202 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'breakout', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/signal-orchestrator.ts:3205 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'breakout', sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/signal-orchestrator.ts:3222 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'mean_reversion', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/signal-orchestrator.ts:3225 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'mean_reversion', sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/signal-orchestrator.ts:3248 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'range_trade', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/signal-orchestrator.ts:3251 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'range_trading', sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/signal-orchestrator.ts:3268 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'vwap_bounce', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/signal-orchestrator.ts:3271 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'vwap_bounce', sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/signal-orchestrator.ts:3296 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'dhma', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/signal-orchestrator.ts:3299 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'dhma', sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/signal-orchestrator.ts:3421 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'morning_star', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/signal-orchestrator.ts:3424 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'morning_star' as any, sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/signal-orchestrator.ts:3445 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'inside_bar_reversal', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/signal-orchestrator.ts:3449 `const sizedSignal = await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/signal-orchestrator.ts:3465 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'support_bounce', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/signal-orchestrator.ts:3468 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'support_bounce' as any, sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/signal-orchestrator.ts:3484 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'pivot_shift', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/signal-orchestrator.ts:3487 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'pivot_shift' as any, sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/signal-orchestrator.ts:3508 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'reverse_impulse', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/signal-orchestrator.ts:3512 `const sizedSignal = await this.buildObservedSizedSignal(rawSignal, 'reverse_impulse' as any, sizingContext, ev` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/signal-orchestrator.ts:3530 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'defensive_hedge', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/signal-orchestrator.ts:3533 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'defensive_hedge' as any, sizingContext)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/signal-orchestrator.ts:3549 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'adaptive_flow', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/signal-orchestrator.ts:3552 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'adaptive_flow' as any, sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/signal-orchestrator.ts:3568 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'volatility_edge', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/signal-orchestrator.ts:3571 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'volatility_edge' as any, sizingContext)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/signal-orchestrator.ts:3594 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'strong_bull_trend', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/signal-orchestrator.ts:3598 `const sizedSignal = await this.buildObservedSizedSignal(rawSignal, 'strong_bull_trend' as any, sizingContext, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/signal-orchestrator.ts:3626 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'orb', getNullReason());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/signal-orchestrator.ts:3629 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'orb' as any, sizingContext);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/signal-orchestrator.ts:3709 `const sizedHybridSignal = await this.buildObservedSizedSignal(rawHybridSignal as any, hybrid.strategy as Strat` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.17#1 server/services/signal-orchestrator.ts:2458
absent input: entry / stop / target / confidence · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const validation = this.validateStrategySignal(signal);`
R4a list: of validation
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2469 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2557 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2609 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2611 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:2624 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:2626 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:2651 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/signal-orchestrator.ts:2670 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2459 `if (!validation.ok) { console.warn("[8.8.3-B][ROUTING] Dropped malformed StrategySignal", JSON.stringify({ rea` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:2461 `console.warn("[8.8.3-B][ROUTING] Dropped malformed StrategySignal", JSON.stringify({ reason: validation.reason` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.17#2 server/services/signal-orchestrator.ts:3844
absent input: entry / stop / target / confidence · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function validateStrategySignal @ server/services/signal-orchestrator.ts:3844
site: `private validateStrategySignal(signal: StrategySignal): { ok: boolean; reason?: string } { if (!signal.symbol)`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a list: of _cbRefuse, console, reason
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a reads:
  - A1 server/services/signal-orchestrator.ts:676 `return _cbRefuse('knobs_unreadable');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:706 `if (!_cb.ok) return _cbRefuse(_cb.reason);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:809 `console.warn( `[F-G-1][GRID_UNRESOLVED_PASSTHROUGH] ${_gridSymbol}/${strategyId} — no DERIVED grid for this ` ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/signal-orchestrator.ts:832 `rawSignal = { ...rawSignal, metadata: { ...(rawSignal.metadata ?? {}), gridAtBirth: { resolved: false, reason:` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/signal-orchestrator.ts:853 `console.warn( `[F-G-1][GRID_REJECT] ${_gridSymbol}/${strategyId} reason=${_decision.reason} ` + `tick=${_grid.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/signal-orchestrator.ts:869 `console.warn( `[F-G-1][GRID_REJECT] ${rawSignal.symbol}/${strategyId} reason=stop_distance_after_rounding ` + ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/signal-orchestrator.ts:900 `console.warn(`[SignalOrchestrator] Dropped unmappable event: ${rawSignal.symbol}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/signal-orchestrator.ts:934 `console.log(`[P19-B4a][C5][STRATEGY_GATE] blocked ${rawSignal.symbol}/${_canonicalStrategy} — disabled for ass` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/signal-orchestrator.ts:982 `console.log(`[B.3][SIZING_SKIP] Zero sizing result for ${rawSignal.symbol}/${strategyId}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/signal-orchestrator.ts:987 `console.log(`[B.3][SIZING] ${rawSignal.symbol}/${strategyId}: qty=${sizingResult.quantity.toFixed(8)}, value=$` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/signal-orchestrator.ts:1006 `console.warn( `[B-REGIME-INPUTS-LIVE][REJECT] ${rawSignal.symbol}/${strategyId}: no live market context ` + `(` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/signal-orchestrator.ts:1051 `console.warn( `[B-REGIME-INPUTS-LIVE][REJECT] ${rawSignal.symbol}/${strategyId}: extended metrics ` + `unavail` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/signal-orchestrator.ts:1059 `console.log(`[12.3.3][METRICS] ${rawSignal.symbol}/${strategyId}: confidence=${extendedMetrics.confidence.toFi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/signal-orchestrator.ts:1219 `console.warn(`[8c][LEVEL_GEOMETRY_STAMP_MALFORMED] ${rawSignal.symbol}/${strategyId} — sided without a recorde` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/signal-orchestrator.ts:1262 `console.log( `[B-CLASS-LEG-FILL-MODE][POLICY_REJECT] ${rawSignal.symbol}/${strategyId}: ` + `policy=${_entryFi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/signal-orchestrator.ts:1286 `captureArchivedRefusal({ site: 'A0', signalId, mode: tradingModeToRunMode(this.mode), symbol: rawSignal.symbol` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/signal-orchestrator.ts:1314 `console.warn(`[8c][SIDED_RR_FLOOR] ${rawSignal.symbol}/${strategyId} arm=${_flArm} entry=${_flRr?.entry} rr=${` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/signal-orchestrator.ts:1319 `console.log( `[P19-B7.2][MAKER_TAKER] ${rawSignal.symbol}/${strategyId}: chose ${_mtPolicyDecision.chosenMode}` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/signal-orchestrator.ts:1419 `console.log(`[P19-B8.5][EXPLORATION_ADMIT] ${rawSignal.symbol}/${strategyId}: ${d.reason} (netEV=${_mtPolicyDe` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/signal-orchestrator.ts:1421 `console.log(`[P19-B8.5][EXPLORATION_DECLINE] ${rawSignal.symbol}/${strategyId}: ${d.reason}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/signal-orchestrator.ts:1425 `console.warn(`[P19-B8.5][EXPLORATION_ERR] ${rawSignal.symbol}/${strategyId}: lane error — falling through to n` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/signal-orchestrator.ts:1430 `console.log(`[11.0E][SQE_REJECT] ${rawSignal.symbol}/${strategyId}: ${sqeResult.reason}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/signal-orchestrator.ts:1447 `captureArchivedRefusal({ site: 'A1', signalId, netEv: _mtPolicyDecision.chosenNetEV, netEvTaker: _mtDecision.t` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/signal-orchestrator.ts:1481 `captureArchivedRefusal({ site: 'A1', signalId, netEv: _mtPolicyDecision.chosenNetEV, netEvTaker: _mtDecision.t` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/signal-orchestrator.ts:1508 `console.warn(`[B70][ARCH] SQE-reject signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70Err.me` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/signal-orchestrator.ts:1513 `console.log(_exploAdmit ? `[B.3][SQE_PASS] ${rawSignal.symbol}/${strategyId}: EXPLORATION-LANE admit (organic ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/signal-orchestrator.ts:1535 `console.log(formatDecisionLog(rawSignal.symbol, capDecision));` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/signal-orchestrator.ts:1547 `console.error(`[B-SIZING-DEC-RESTORE][PER_UNDERLYING_CAP_UNAVAILABLE reason=${why}] ${rawSignal.symbol}: refus` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/signal-orchestrator.ts:1607 `console.warn(`[P19-B8.10][GENESIS_CAPTURE] display-context stamp failed for ${rawSignal.symbol}/${strategyId} ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/signal-orchestrator.ts:1649 `observeEntryGateEvaluation(entryGateEvaluation, _b2.ok ? 'target_pass' : 'target_refused', { reason: _b2.ok ? ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/signal-orchestrator.ts:1658 `console.error(`[reorg-B2][TARGET_GATE][active][INVALID_ATR] ${rawSignal.symbol}/${strategyId} — ATR unavailabl` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/signal-orchestrator.ts:1660 `console.warn(`[reorg-B2][TARGET_GATE][active] drop ${rawSignal.symbol}/${strategyId}: ${_b2.reason} rr=${_b2.r` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/signal-orchestrator.ts:1785 `console.log(`[L9][SIGNAL_WEIGHT] ${rawSignal.symbol}/${strategyId}: strategyWeight=${strategyWeight.toFixed(4)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/signal-orchestrator.ts:1786 `console.log(`[L10][EXPOSURE_BIAS] ${rawSignal.symbol}/${strategyId}: exposureBias=${exposureBias.toFixed(4)}`)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/signal-orchestrator.ts:1846 `console.warn('[B67.1][orchestrator] macro context/config null at ablation hook — cold-start race');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/signal-orchestrator.ts:1878 `console.warn('[B67.2][orchestrator] phase weights null at ablation hook — cold-start race');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/signal-orchestrator.ts:1900 `console.error( '[B67.2][orchestrator] phase preference lookup failed:', err instanceof Error ? err.message : e` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/signal-orchestrator.ts:1919 `console.log( `[B68.4][freshness] pair=${rawSignal.symbol} age_hours=${freshness.ageHours.toFixed(2)} factor=${` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/signal-orchestrator.ts:1923 `console.warn('[B68.4][orchestrator] regime age config null at ablation hook — cold-start race');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/signal-orchestrator.ts:1941 `console.warn('[B67.4][orchestrator] outcome feedback config null at ablation hook — cold-start race');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/services/signal-orchestrator.ts:1960 `console.log( `[B68.2][volume] pair=${rawSignal.symbol} score=${result.score.toFixed(3)} ` + `factor=${result.f` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/services/signal-orchestrator.ts:1966 `console.error( '[B68.2][orchestrator] volume regime emit failed:', err instanceof Error ? err.message : err, )` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/services/signal-orchestrator.ts:1973 `console.warn('[B68.2][orchestrator] volume regime config null at ablation hook — cold-start race');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A44 server/services/signal-orchestrator.ts:1999 `recordCorrelationSkip({ site: 'signal_orchestrator', symbol: rawSignal.symbol, assetClass: _pairAssetClass, re` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A45 server/services/signal-orchestrator.ts:2014 `console.log( `[B68.3][correlation] pair=${rawSignal.symbol} corr=${result.correlationToBtc.toFixed(3)} ` + `de` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A46 server/services/signal-orchestrator.ts:2021 `console.error( '[B68.3][orchestrator] pair correlation emit failed:', err instanceof Error ? err.message : err` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A47 server/services/signal-orchestrator.ts:2029 `recordCorrelationSkip({ site: 'signal_orchestrator', symbol: rawSignal.symbol, assetClass: _pairAssetClass, re` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A48 server/services/signal-orchestrator.ts:2033 `console.warn(`[B68.3][orchestrator] pair correlation config null for class=${_pairAssetClass} — factor skipped` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A49 server/services/signal-orchestrator.ts:2036 `recordCorrelationSkip({ site: 'signal_orchestrator', symbol: rawSignal.symbol, assetClass: _pairAssetClass, re` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A50 server/services/signal-orchestrator.ts:2041 `recordCorrelationSkip({ site: 'signal_orchestrator', symbol: rawSignal.symbol, assetClass: _pairAssetClass, re` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A51 server/services/signal-orchestrator.ts:2083 `console.log( `[B68.1][multi-tf] pair=${rawSignal.symbol} active=${result.activeTfRegime} ` + `higher=${result.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A52 server/services/signal-orchestrator.ts:2089 `console.error( '[B68.1][orchestrator] multi-tf emit failed:', err instanceof Error ? err.message : err, );` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A53 server/services/signal-orchestrator.ts:2096 `console.warn('[B68.1][orchestrator] multi-tf config null at ablation hook — cold-start race');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A54 server/services/signal-orchestrator.ts:2119 `console.log( `[B68.5][gate] pair=${rawSignal.symbol} dbs=${dbsScore.toFixed(3)} ` + `slope=${dbsSlope.toFixed(` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A55 server/services/signal-orchestrator.ts:2223 `console.warn( `[B70][ARCH] signal-orchestrator signal-eval archive enqueue failed:`, b70Err instanceof Error ?` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A56 server/services/signal-orchestrator.ts:2249 `console.log(`[11.3A][NET_GEOMETRY] ${rawSignal.symbol}/${strategyId}: netEdge=${(netGeometry.netExpectedEdge *` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A57 server/services/signal-orchestrator.ts:2275 `console.log(`[11.0E][SIZED_SIGNAL] ${rawSignal.symbol}/${strategyId}: qty=${sizingResult.quantity.toFixed(8)},` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C3.3#1 server/markets/venue-grid-resolver.ts:194
absent input: grid tick · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function decideGridAction @ server/markets/venue-grid-resolver.ts:194
site: `export function decideGridAction( assetClass: string, r: { ok: boolean; reason?: string; entryPrice: number; s`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/markets/venue-grid-resolver.ts:200 return `return { action: 'apply', entryPrice: r.entryPrice, stopPrice: r.stopPrice, targetPrice: r.targetPrice, };` · CLASS: ___ · R6: ___
  - E2 server/markets/venue-grid-resolver.ts:211 return `return { action: 'passthrough', reason: 'unresolved_grid' };` · CLASS: ___ · R6: ___
  - E3 server/markets/venue-grid-resolver.ts:217 return `return { action: 'reject', reason: 'venue_pairs_service_unready' };` · CLASS: ___ · R6: ___
  - E4 server/markets/venue-grid-resolver.ts:219 return `return { action: 'reject', reason: r.reason ?? 'unknown' };` · CLASS: ___ · R6: ___
  - E5 server/markets/venue-grid-resolver.ts:220 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.3#2 server/services/signal-orchestrator.ts:807
absent input: grid tick · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const _decision = decideGridAction(sizingContext.assetClass, _r, _grid.provenance);`
R4a list: of _decision
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a reads:
  - A1 server/services/signal-orchestrator.ts:808 `if (_decision.action === 'passthrough') { console.warn( `[F-G-1][GRID_UNRESOLVED_PASSTHROUGH] ${_gridSymbol}/$` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:817 `if (_fc2) recordActiveGridPassthrough(sizingContext.mode, _fc2, _decision.reason); else _gridUncountable(`pass` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:818 `if (_fc2) recordActiveGridPassthrough(sizingContext.mode, _fc2, _decision.reason); else _gridUncountable(`pass` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/signal-orchestrator.ts:832 `rawSignal = { ...rawSignal, metadata: { ...(rawSignal.metadata ?? {}), gridAtBirth: { resolved: false, reason:` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/signal-orchestrator.ts:838 `if (_decision.action === 'passthrough') { console.warn( `[F-G-1][GRID_UNRESOLVED_PASSTHROUGH] ${_gridSymbol}/$` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/signal-orchestrator.ts:846 `if (_decision.reason === 'venue_pairs_service_unready') { void alertVenuePairsServiceUnready(sizingContext.ass` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/signal-orchestrator.ts:849 `_gridReject(_decision.reason);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/signal-orchestrator.ts:854 `console.warn( `[F-G-1][GRID_REJECT] ${_gridSymbol}/${strategyId} reason=${_decision.reason} ` + `tick=${_grid.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/signal-orchestrator.ts:883 `rawSignal = { ...rawSignal, entryPrice: _decision.entryPrice, stopPrice: _decision.stopPrice, targetPrice: _de` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/signal-orchestrator.ts:884 `rawSignal = { ...rawSignal, entryPrice: _decision.entryPrice, stopPrice: _decision.stopPrice, targetPrice: _de` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/signal-orchestrator.ts:885 `rawSignal = { ...rawSignal, entryPrice: _decision.entryPrice, stopPrice: _decision.stopPrice, targetPrice: _de` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C3.4#1 server/services/signal-orchestrator.ts:916
absent input: stamped assetClass · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `if (!_stampedAssetClass) { throw new Error( `[P19-B4a][STAMP_MISSING] sizingContext.assetClass absent on the a`
R4a list: of _stampedAssetClass
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a reads:
  - A1 server/services/signal-orchestrator.ts:933 `if (!isStrategyEnabledForAssetClass(_canonicalStrategy, _stampedAssetClass)) { console.log(`[P19-B4a][C5][STRA` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:934 `console.log(`[P19-B4a][C5][STRATEGY_GATE] blocked ${rawSignal.symbol}/${_canonicalStrategy} — disabled for ass` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:1155 `const fx5Data = activeFilterPool.getFX5DataForSymbol(_stampedAssetClass, rawSignal.symbol, sizingContext.mode)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C3.5#1 server/services/active-position-sizing.ts:192
absent input: guardrails / price / stop / portfolio value · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function sizeActivePositionForSignal @ server/services/active-position-sizing.ts:187
site: `if (!Number.isFinite(portfolioValue) || portfolioValue <= 0) { console.log(`[B6][SIZING] Invalid portfolioValu`
R4a list: of Number, console, portfolioValue
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-position-sizing.ts:194 return `return invalidResult;` · CLASS: ___ · R6: ___
  - E2 server/services/active-position-sizing.ts:199 return `return invalidResult;` · CLASS: ___ · R6: ___
  - E3 server/services/active-position-sizing.ts:204 return `return invalidResult;` · CLASS: ___ · R6: ___
  - E4 server/services/active-position-sizing.ts:210 return `return invalidResult;` · CLASS: ___ · R6: ___
  - E5 server/services/active-position-sizing.ts:235 return `return invalidResult;` · CLASS: ___ · R6: ___
  - E6 server/services/active-position-sizing.ts:271 return `return invalidResult;` · CLASS: ___ · R6: ___
  - E7 server/services/active-position-sizing.ts:291 return `return invalidResult;` · CLASS: ___ · R6: ___
  - E8 server/services/active-position-sizing.ts:322 return `return { quantity, estimatedValue, sizingDetails: { portfolioValue, stopDistance, dollarRiskAtStop, dollarRisk` · CLASS: ___ · R6: ___
  - E9 server/services/active-position-sizing.ts:337 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-position-sizing.ts:197 `if (!Number.isFinite(entryPrice) || entryPrice <= 0) { console.log(`[B6][SIZING] Invalid entryPrice (${entryPr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-position-sizing.ts:198 `console.log(`[B6][SIZING] Invalid entryPrice (${entryPrice}) for ${symbol} - returning 0`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-position-sizing.ts:202 `if (!Number.isFinite(stopPrice) || stopPrice <= 0) { console.log(`[B6][SIZING] Invalid stopPrice (${stopPrice}` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-position-sizing.ts:203 `console.log(`[B6][SIZING] Invalid stopPrice (${stopPrice}) for ${symbol} - returning 0`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-position-sizing.ts:208 `if (stopDistance === 0 || !Number.isFinite(stopDistance)) { console.log(`[B6][SIZING] Invalid stopDistance (${` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-position-sizing.ts:209 `console.log(`[B6][SIZING] Invalid stopDistance (${stopDistance}) for ${symbol} - returning 0`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-position-sizing.ts:232 `if (!Number.isFinite(value) || value <= 0) { console.error(`[P19-B8.8][SIZING_GUARDRAIL_READ_FAIL field=${fiel` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-position-sizing.ts:233 `console.error(`[P19-B8.8][SIZING_GUARDRAIL_READ_FAIL field=${field} mode=${mode}] raw=${String(raw)} for ${sym` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-position-sizing.ts:262 `const exposureBudget = portfolioValue * (safeMaxTotalExposurePct / 100);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-position-sizing.ts:265 `const bufferedMaxNotional = bufferedTradeNotional(portfolioValue, safeMaxTotalExposurePct, effectiveMaxPositio` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-position-sizing.ts:269 `if (!Number.isFinite(quantity) || quantity <= 0) { console.log(`[B6][SIZING] Invalid fixed-notional quantity (` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-position-sizing.ts:270 `console.log(`[B6][SIZING] Invalid fixed-notional quantity (${quantity}) for ${symbol} - returning 0`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-position-sizing.ts:287 `const dollarRiskPctOfPortfolio = portfolioValue > 0 ? (dollarRiskAtStop / portfolioValue) * 100 : 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-position-sizing.ts:287 `const dollarRiskPctOfPortfolio = portfolioValue > 0 ? (dollarRiskAtStop / portfolioValue) * 100 : 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-position-sizing.ts:289 `if (!Number.isFinite(quantity) || !Number.isFinite(estimatedValue)) { console.log(`[B6][SIZING] Final validati` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-position-sizing.ts:289 `if (!Number.isFinite(quantity) || !Number.isFinite(estimatedValue)) { console.log(`[B6][SIZING] Final validati` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-position-sizing.ts:290 `console.log(`[B6][SIZING] Final validation failed for ${symbol} - returning 0`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-position-sizing.ts:294 `console.log(`[B6][SIZING]`, { symbol, strategy, portfolioValue: portfolioValue.toFixed(2), stopDistance: stopD` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-position-sizing.ts:297 `console.log(`[B6][SIZING]`, { symbol, strategy, portfolioValue: portfolioValue.toFixed(2), stopDistance: stopD` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-position-sizing.ts:297 `console.log(`[B6][SIZING]`, { symbol, strategy, portfolioValue: portfolioValue.toFixed(2), stopDistance: stopD` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-position-sizing.ts:326 `return { quantity, estimatedValue, sizingDetails: { portfolioValue, stopDistance, dollarRiskAtStop, dollarRisk` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C3.5#2 server/services/signal-orchestrator.ts:983
absent input: guardrails / price / stop / portfolio value · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, 'sizing_zero', strategyId);`
R4a list: of _fClass
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a reads:
  - A1 server/services/signal-orchestrator.ts:1220 `if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, 'level_geometry_stamp_malformed', strategyI` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:1220 `if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, 'level_geometry_stamp_malformed', strategyI` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:1315 `if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, _flReason, strategyId);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/signal-orchestrator.ts:1315 `if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, _flReason, strategyId);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/signal-orchestrator.ts:1392 `if (_fClass) recordActiveSqeEvaluation(sizingContext.mode, _fClass, sqeResult.passed, sqeResult.failures, 'gen` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/signal-orchestrator.ts:1392 `if (_fClass) recordActiveSqeEvaluation(sizingContext.mode, _fClass, sqeResult.passed, sqeResult.failures, 'gen` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/signal-orchestrator.ts:1539 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, 'position_cap');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/signal-orchestrator.ts:1539 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, 'position_cap');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/signal-orchestrator.ts:1548 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, `position_cap_${why}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/signal-orchestrator.ts:1548 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, `position_cap_${why}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/signal-orchestrator.ts:1664 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, _b2.reason ?? 'target_gate_unknown');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/signal-orchestrator.ts:1664 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, _b2.reason ?? 'target_gate_unknown');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C3.7#1 server/core/metrics/quality_index.ts:207
absent input: volatility · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function estimateVolatility @ server/core/metrics/quality_index.ts:207
site: `export function estimateVolatility( high24h?: number, low24h?: number, currentPrice?: number ): number { if (!`
R4a list: of range, rangePercent, volatility, Math
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/metrics/quality_index.ts:213 return `return DEFAULT_VOLATILITY;` · CLASS: ___ · R6: ___
  - E2 server/core/metrics/quality_index.ts:221 return `return Math.round(volatility * 10000) / 10000;` · CLASS: ___ · R6: ___
  - E3 server/core/metrics/quality_index.ts:222 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.7#2 server/core/metrics/quality_index.ts:270
absent input: volatility · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function calculateExtendedSignalMetrics @ server/core/metrics/quality_index.ts:234
site: `const volatility = signal.volatility ?? estimateVolatility( signal.high24h, signal.low24h, signal.entryPrice )`
R4a list: of volatility
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/metrics/quality_index.ts:315 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/core/metrics/quality_index.ts:326 return `return { confidence: Math.round(confidence * 10000) / 10000, finalScore, regimeWeight, expectedReturn, riskSco` · CLASS: ___ · R6: ___
  - E3 server/core/metrics/quality_index.ts:336 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/metrics/quality_index.ts:277 `const expectedDuration = estimateExpectedDuration( volatility, signal.atr, signal.entryPrice, signal.historica` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/metrics/quality_index.ts:289 `const baseConfidence = calculateDeterministicConfidence(signal.confidence, volatility, riskScore);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/metrics/quality_index.ts:301 `const regimeWeightResult = calculateRegimeWeight({ trendStrength: signal.trendStrength ?? 0.5, volatility, });` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/core/metrics/quality_index.ts:332 `return { confidence: Math.round(confidence * 10000) / 10000, finalScore, regimeWeight, expectedReturn, riskSco` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C3.7#3 server/services/signal-orchestrator.ts:1365
absent input: volatility · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeInput: SQEInput = { signalId, symbol: rawSignal.symbol, strategy: strategyId, mode: sizingContext.mod`
R4a list: of sqeInput
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:1510 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:1540 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:1549 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:1665 return `return null;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:1388 `const sqeResult = await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C3.7#4 server/services/signal-orchestrator.ts:1695
absent input: volatility · asset class shared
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

## C3.9#1 server/services/signal-orchestrator.ts:1122
absent input: confidence, drift, volZ · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `let sqeRegimeStability: import('../config/strategy-governance.js').RegimeStability | undefined;`
R4a list: of sqeRegimeStability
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
  - A1 server/services/signal-orchestrator.ts:1137 `sqeRegimeStability = stabilityResult.stability;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:1366 `const sqeInput: SQEInput = { signalId, symbol: rawSignal.symbol, strategy: strategyId, mode: sizingContext.mod` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C3.10#1 server/services/active-filter-pool.ts:739
absent input: FX5 DI / DBS / volume · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getFX5DataForSymbol @ server/services/active-filter-pool.ts:739
site: `getFX5DataForSymbol(assetClass: AssetClass, symbol: string, mode: 'paper' | 'live'): { price: number; volume24`
R4a list: of entry
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-filter-pool.ts:741 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/active-filter-pool.ts:743 return `return { price: entry.price, volume24h: entry.volume24h, // reorg-B3 (#233): expose the at-queue EV scalars (t` · CLASS: ___ · R6: ___
  - E3 server/services/active-filter-pool.ts:756 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.10#2 server/services/signal-orchestrator.ts:1155
absent input: FX5 DI / DBS / volume · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const fx5Data = activeFilterPool.getFX5DataForSymbol(_stampedAssetClass, rawSignal.symbol, sizingContext.mode)`
R4a list: of fx5Data, activeFilterPool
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
  - A1 server/services/signal-orchestrator.ts:1179 `const resolvedDbsScoreAtQueue = resolveDbsScoreAtQueue( sizingContext.assetClass, fx5Data?.dbsScore, () => get` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:1240 `const _mtDecision = decideMakerTaker({ entryPrice: rawSignal.entryPrice, // ⛔⛔ ROW `8c` SWITCH-ON — FLIPPED IN` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:1594 `if (fx5Data?.pool) _dc.pool = fx5Data.pool;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/signal-orchestrator.ts:1594 `if (fx5Data?.pool) _dc.pool = fx5Data.pool;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/signal-orchestrator.ts:1601 `if (typeof _xLiq === 'number' && Number.isFinite(_xLiq) && _xLiq >= 0) { _dc.entryLiquidityValue = _xLiq; _dc.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/signal-orchestrator.ts:1602 `_dc.entryLiquidityValue = fx5Data!.volume24h;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/signal-orchestrator.ts:1697 `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/signal-orchestrator.ts:1701 `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C3.10#3 server/services/signal-orchestrator.ts:1701
absent input: FX5 DI / DBS / volume · asset class shared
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

## C3.12#1 server/services/signal-orchestrator.ts:1692
absent input: hybridScore · asset class shared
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

## C3.12#2 server/services/signal-orchestrator.ts:2267
absent input: hybridScore · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sizedSignal: SizedStrategySignal = { ...rawSignal, targetPrice: _b2Target, // reorg-B2 (Piece A): the fl`
R4a list: of sizedSignal
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2296 `return sizedSignal;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C3.13#1 server/services/signal-orchestrator.ts:1712
absent input: signalType · asset class shared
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

## C3.14#1 server/services/signal-orchestrator.ts:1622
absent input: max holding · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the `
R4a list: of JSON
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:1665 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · CLASS: ___ · R6: ___

## C3.14#3 server/services/strategy-engine.ts:66
absent input: max holding · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function stampMaxHoldingMs @ server/services/strategy-engine.ts:66
site: `export function stampMaxHoldingMs( signal: StrategySignal | null, assetClass: AssetClass, ): StrategySignal | `
R4a list: of signal, resolved
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/strategy-engine.ts:70 return `return signal;` · CLASS: ___ · R6: ___
  - E2 server/services/strategy-engine.ts:76 return `return signal;` · CLASS: ___ · R6: ___
  - E3 server/services/strategy-engine.ts:91 return `return signal;` · CLASS: ___ · R6: ___
  - E4 server/services/strategy-engine.ts:92 fallthrough to function end `` · CLASS: ___ · R6: ___
