# OBJ-5 checklists · PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · TS 5.6.3 · program 1469 files · rows 220 · unmatched sites-file lines 0 · not in the program 0

CHUNK C02 · RULED rows 16 · anchors 30 · blank slots 2019
Rows (id · absent input · asset class):
- C2.12 · consuming strategy · crypto
- C2.13 · confidence · crypto
- C2.14 · pattern DNA fields · crypto
- C2.15 · ATR · crypto
- C2.16 · pair DBS / regime · crypto
- C2.17 · entry / stop / target / confidence · crypto
- C3.2 · quote / stamp / knobs · crypto
- C3.3 · grid tick · shared
- C3.4 · stamped assetClass · shared
- C3.5 · guardrails / price / stop / portfolio value · shared
- C3.7 · volatility · shared
- C3.9 · confidence, drift, volZ · shared
- C3.10 · FX5 DI / DBS / volume · shared
- C3.12 · hybridScore · shared
- C3.13 · signalType · shared
- C3.14 · max holding · shared

## C2.12#1 server/services/signal-orchestrator.ts:2669
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `if (!consuming) { continue; }`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:2313 `await storage.getSystemContext(this.mode)` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2325 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2334 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS, filterPath: 'active_quant` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2352 `await import('../config/canonical-regime-strategy-map.js')` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2399 `await storage.getGuardrailsV2({ mode: this.mode })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2405 `await getMoneyHeld(this.mode)` → try server/services/signal-orchestrator.ts:2404, catch server/services/signal-orchestrator.ts:2406 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2445 `await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamilies, STRATEGY_FA` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2484 `await this.onSignalCallback(signal)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2518 `await this.onSignalCallback(hybridSignal as any)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2556 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:2724 `await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizingContext, evaluation,` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:490 .catch · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:495 await · none to function boundary · LANDS: ___
**R4a forward reads** of consuming (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2672 `patternChild ??= planEntryGateEvaluation(entryGateScan, symbol, consuming.strategy, 'pattern', index, 'unexpec` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2680 `const rawSignal: StrategySignal = { symbol, // Verified-canonical strategy key (one of the 19) — a benign stri` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2725 `const sizedSignal = await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizing` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2670 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.13#1 server/services/signal-orchestrator.ts:2688
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const rawSignal: StrategySignal = { symbol, // Verified-canonical strategy key (one of the 19) — a benign stri`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:2313 `await storage.getSystemContext(this.mode)` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2325 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2334 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS, filterPath: 'active_quant` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2352 `await import('../config/canonical-regime-strategy-map.js')` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2399 `await storage.getGuardrailsV2({ mode: this.mode })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2405 `await getMoneyHeld(this.mode)` → try server/services/signal-orchestrator.ts:2404, catch server/services/signal-orchestrator.ts:2406 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2445 `await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamilies, STRATEGY_FA` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2484 `await this.onSignalCallback(signal)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2518 `await this.onSignalCallback(hybridSignal as any)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2556 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:2724 `await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizingContext, evaluation,` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:490 .catch · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:495 await · none to function boundary · LANDS: ___
**R4a forward reads** of rawSignal (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2725 `const sizedSignal = await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizing` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.14#1 server/services/signal-orchestrator.ts:3392
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/signal-orchestrator.ts:3377
site: `return { pattern: normalizePatternToCanonical(bp.pattern) ?? bp.pattern, direction: bp.direction as 'BUY' | 'S`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:3416 value used · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3439 value used · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3460 value used · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3479 value used · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3502 value used · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3525 value used · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3544 value used · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3563 value used · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3588 value used · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
**R4a forward reads** of Math (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:3386 return `return { pattern: normalizePatternToCanonical(bp.pattern) ?? bp.pattern, direction: bp.direction as 'BUY' | 'S` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3407 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.15#1 server/services/market-context-engine.ts:1745
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeATR @ server/services/market-context-engine.ts:1744
site: `return atrOrZero(ohlcData, period);`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/market-context-engine.ts:1277 value used · none to function boundary · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/market-context-engine.ts:1745 return `return atrOrZero(ohlcData, period);` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1746 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.15#2 server/services/signal-orchestrator.ts:2720
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `sizingContext.atr = context.indicators?.atr;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:2313 `await storage.getSystemContext(this.mode)` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2325 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2334 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS, filterPath: 'active_quant` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2352 `await import('../config/canonical-regime-strategy-map.js')` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2399 `await storage.getGuardrailsV2({ mode: this.mode })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2405 `await getMoneyHeld(this.mode)` → try server/services/signal-orchestrator.ts:2404, catch server/services/signal-orchestrator.ts:2406 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2445 `await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamilies, STRATEGY_FA` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2484 `await this.onSignalCallback(signal)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2518 `await this.onSignalCallback(hybridSignal as any)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2556 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:2724 `await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizingContext, evaluation,` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:490 .catch · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:495 await · none to function boundary · LANDS: ___
**R4a forward reads** of sizingContext (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2725 `const sizedSignal = await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizing` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.15#3 server/services/signal-orchestrator.ts:3123
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `sizingContext.atr = mceContext.indicators.atr;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:2808 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:3147 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_pullback', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3166 `await this.buildSizedSignalForStrategy(rawSignal, 'abcd_long', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3185 `await this.buildSizedSignalForStrategy(rawSignal, 'sma_trend_ride', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3205 `await this.buildSizedSignalForStrategy(rawSignal, 'breakout', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3225 `await this.buildSizedSignalForStrategy(rawSignal, 'mean_reversion', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3251 `await this.buildSizedSignalForStrategy(rawSignal, 'range_trading', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3271 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_bounce', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3299 `await this.buildSizedSignalForStrategy(rawSignal, 'dhma', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3333 `await cascadingScan( this.kraken, [symbol], { preloadedGlobalData } )` → try server/services/signal-orchestrator.ts:3324, catch server/services/signal-orchestrator.ts:3351 · LANDS: ___ · SINK: ___ · R6: ___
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
**R4a forward reads** of sizingContext (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:3128 `sizingContext.regime = mceContext.regime?.regime ?? undefined;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3129 `sizingContext.pairDbsCategory = orchestratorDbs?.category ?? undefined;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3130 `sizingContext.pairDbsScore = orchestratorDbs?.score ?? undefined;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3144 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'vwap_pullback', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3147 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'vwap_pullback', sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3163 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'abcd_long', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3166 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'abcd_long', sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3182 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'sma_trend_ride', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3185 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'sma_trend_ride', sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3202 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'breakout', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3205 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'breakout', sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3222 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'mean_reversion', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3225 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'mean_reversion', sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3248 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'range_trade', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3251 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'range_trading', sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3268 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'vwap_bounce', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3271 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'vwap_bounce', sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3296 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'dhma', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3299 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'dhma', sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3421 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'morning_star', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3424 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'morning_star' as any, sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3445 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'inside_bar_reversal', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3449 `const sizedSignal = await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3465 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'support_bounce', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3468 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'support_bounce' as any, sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3484 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'pivot_shift', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3487 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'pivot_shift' as any, sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3508 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'reverse_impulse', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3512 `const sizedSignal = await this.buildObservedSizedSignal(rawSignal, 'reverse_impulse' as any, sizingContext, ev` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3530 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'defensive_hedge', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3533 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'defensive_hedge' as any, sizingContext)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3549 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'adaptive_flow', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3552 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'adaptive_flow' as any, sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3568 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'volatility_edge', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3571 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'volatility_edge' as any, sizingContext)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3594 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'strong_bull_trend', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3598 `const sizedSignal = await this.buildObservedSizedSignal(rawSignal, 'strong_bull_trend' as any, sizingContext, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3626 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'orb', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3629 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'orb' as any, sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3709 `const sizedHybridSignal = await this.buildObservedSizedSignal(rawHybridSignal as any, hybrid.strategy as Strat` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:3793 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.16#1 server/services/signal-orchestrator.ts:2707
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `sizingContext.pairDbsCategory = propagatedDbs?.category ?? undefined;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:2313 `await storage.getSystemContext(this.mode)` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2325 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2334 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS, filterPath: 'active_quant` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2352 `await import('../config/canonical-regime-strategy-map.js')` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2399 `await storage.getGuardrailsV2({ mode: this.mode })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2405 `await getMoneyHeld(this.mode)` → try server/services/signal-orchestrator.ts:2404, catch server/services/signal-orchestrator.ts:2406 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2445 `await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamilies, STRATEGY_FA` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2484 `await this.onSignalCallback(signal)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2518 `await this.onSignalCallback(hybridSignal as any)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2556 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:2724 `await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizingContext, evaluation,` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:490 .catch · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:495 await · none to function boundary · LANDS: ___
**R4a forward reads** of sizingContext (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2708 `sizingContext.pairDbsScore = propagatedDbs?.score ?? undefined;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2720 `sizingContext.atr = context.indicators?.atr;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2725 `const sizedSignal = await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizing` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.16#2 server/services/signal-orchestrator.ts:3129
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `sizingContext.pairDbsCategory = orchestratorDbs?.category ?? undefined;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:2808 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:3147 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_pullback', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3166 `await this.buildSizedSignalForStrategy(rawSignal, 'abcd_long', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3185 `await this.buildSizedSignalForStrategy(rawSignal, 'sma_trend_ride', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3205 `await this.buildSizedSignalForStrategy(rawSignal, 'breakout', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3225 `await this.buildSizedSignalForStrategy(rawSignal, 'mean_reversion', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3251 `await this.buildSizedSignalForStrategy(rawSignal, 'range_trading', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3271 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_bounce', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3299 `await this.buildSizedSignalForStrategy(rawSignal, 'dhma', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3333 `await cascadingScan( this.kraken, [symbol], { preloadedGlobalData } )` → try server/services/signal-orchestrator.ts:3324, catch server/services/signal-orchestrator.ts:3351 · LANDS: ___ · SINK: ___ · R6: ___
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
**R4a forward reads** of sizingContext (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:3130 `sizingContext.pairDbsScore = orchestratorDbs?.score ?? undefined;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3144 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'vwap_pullback', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3147 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'vwap_pullback', sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3163 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'abcd_long', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3166 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'abcd_long', sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3182 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'sma_trend_ride', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3185 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'sma_trend_ride', sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3202 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'breakout', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3205 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'breakout', sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3222 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'mean_reversion', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3225 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'mean_reversion', sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3248 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'range_trade', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3251 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'range_trading', sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3268 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'vwap_bounce', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3271 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'vwap_bounce', sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3296 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'dhma', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3299 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'dhma', sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3421 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'morning_star', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3424 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'morning_star' as any, sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3445 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'inside_bar_reversal', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3449 `const sizedSignal = await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3465 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'support_bounce', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3468 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'support_bounce' as any, sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3484 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'pivot_shift', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3487 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'pivot_shift' as any, sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3508 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'reverse_impulse', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3512 `const sizedSignal = await this.buildObservedSizedSignal(rawSignal, 'reverse_impulse' as any, sizingContext, ev` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3530 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'defensive_hedge', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3533 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'defensive_hedge' as any, sizingContext)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3549 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'adaptive_flow', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3552 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'adaptive_flow' as any, sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3568 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'volatility_edge', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3571 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'volatility_edge' as any, sizingContext)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3594 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'strong_bull_trend', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3598 `const sizedSignal = await this.buildObservedSizedSignal(rawSignal, 'strong_bull_trend' as any, sizingContext, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3626 `if (_fClass) recordActiveStrategyNull(sizingContext.mode, _fClass, 'orb', getNullReason());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3629 `const sizedSignal = await this.buildSizedSignalForStrategy(rawSignal, 'orb' as any, sizingContext);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3709 `const sizedHybridSignal = await this.buildObservedSizedSignal(rawHybridSignal as any, hybrid.strategy as Strat` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:3793 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.17#1 server/services/signal-orchestrator.ts:2458
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const validation = this.validateStrategySignal(signal);`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:2484 `await this.onSignalCallback(signal)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2518 `await this.onSignalCallback(hybridSignal as any)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2556 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2724 `await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizingContext, evaluation,` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:490 .catch · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:495 await · none to function boundary · LANDS: ___
**R4a forward reads** of validation (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2459 `if (!validation.ok) { console.warn("[8.8.3-B][ROUTING] Dropped malformed StrategySignal", JSON.stringify({ rea` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2461 `console.warn("[8.8.3-B][ROUTING] Dropped malformed StrategySignal", JSON.stringify({ reason: validation.reason` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2469 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2557 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2609 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2611 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2624 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2626 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2651 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2670 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.17#2 server/services/signal-orchestrator.ts:3844
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function validateStrategySignal @ server/services/signal-orchestrator.ts:3844
site: `private validateStrategySignal(signal: StrategySignal): { ok: boolean; reason?: string } { if (!signal.symbol)`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:2458 value used · try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:3845 return `return { ok: false, reason: "missing symbol" };` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3846 return `return { ok: false, reason: "missing strategy" };` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3848 return `return { ok: false, reason: "invalid entryPrice" };` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3850 return `return { ok: false, reason: "invalid stopPrice" };` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3852 return `return { ok: false, reason: "invalid targetPrice" };` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3854 return `return { ok: false, reason: "stopPrice >= entryPrice (invalid for long)" };` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3856 return `return { ok: false, reason: "targetPrice <= entryPrice (invalid for long)" };` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3858 return `return { ok: false, reason: "invalid confidence (must be 0-100)" };` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3860 return `return { ok: true };` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3861 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.2#1 server/services/signal-orchestrator.ts:669
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const _cbRefuse = (reason: string): null => { console.warn(`[8c][LEVEL_BUILD_REFUSED] ${_cbSigSym}/${strategyI`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:917 `throw new Error( `[P19-B4a][STAMP_MISSING] sizingContext.assetClass absent on the active build path — ` + `sym` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1124 `await import('../core/governance/regime-stability.js')` → try server/services/signal-orchestrator.ts:1123, catch server/services/signal-orchestrator.ts:1138 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1528 `await storage.getActiveOpenPositions(sizingContext.mode)` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1531 `await checkPerUnderlyingCap( { symbol: rawSignal.symbol, assetClass: sizingContext.assetClass }, openPositions` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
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
**R4a forward reads** of _cbRefuse, console, reason (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:676 `return _cbRefuse('knobs_unreadable');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:706 `if (!_cb.ok) return _cbRefuse(_cb.reason);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:809 `console.warn( `[F-G-1][GRID_UNRESOLVED_PASSTHROUGH] ${_gridSymbol}/${strategyId} — no DERIVED grid for this ` ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:832 `rawSignal = { ...rawSignal, metadata: { ...(rawSignal.metadata ?? {}), gridAtBirth: { resolved: false, reason:` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:853 `console.warn( `[F-G-1][GRID_REJECT] ${_gridSymbol}/${strategyId} reason=${_decision.reason} ` + `tick=${_grid.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:869 `console.warn( `[F-G-1][GRID_REJECT] ${rawSignal.symbol}/${strategyId} reason=stop_distance_after_rounding ` + ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:900 `console.warn(`[SignalOrchestrator] Dropped unmappable event: ${rawSignal.symbol}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:934 `console.log(`[P19-B4a][C5][STRATEGY_GATE] blocked ${rawSignal.symbol}/${_canonicalStrategy} — disabled for ass` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:982 `console.log(`[B.3][SIZING_SKIP] Zero sizing result for ${rawSignal.symbol}/${strategyId}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:987 `console.log(`[B.3][SIZING] ${rawSignal.symbol}/${strategyId}: qty=${sizingResult.quantity.toFixed(8)}, value=$` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1006 `console.warn( `[B-REGIME-INPUTS-LIVE][REJECT] ${rawSignal.symbol}/${strategyId}: no live market context ` + `(` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1051 `console.warn( `[B-REGIME-INPUTS-LIVE][REJECT] ${rawSignal.symbol}/${strategyId}: extended metrics ` + `unavail` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1059 `console.log(`[12.3.3][METRICS] ${rawSignal.symbol}/${strategyId}: confidence=${extendedMetrics.confidence.toFi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1219 `console.warn(`[8c][LEVEL_GEOMETRY_STAMP_MALFORMED] ${rawSignal.symbol}/${strategyId} — sided without a recorde` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1262 `console.log( `[B-CLASS-LEG-FILL-MODE][POLICY_REJECT] ${rawSignal.symbol}/${strategyId}: ` + `policy=${_entryFi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1286 `captureArchivedRefusal({ site: 'A0', signalId, mode: tradingModeToRunMode(this.mode), symbol: rawSignal.symbol` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1314 `console.warn(`[8c][SIDED_RR_FLOOR] ${rawSignal.symbol}/${strategyId} arm=${_flArm} entry=${_flRr?.entry} rr=${` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1319 `console.log( `[P19-B7.2][MAKER_TAKER] ${rawSignal.symbol}/${strategyId}: chose ${_mtPolicyDecision.chosenMode}` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1419 `console.log(`[P19-B8.5][EXPLORATION_ADMIT] ${rawSignal.symbol}/${strategyId}: ${d.reason} (netEV=${_mtPolicyDe` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1421 `console.log(`[P19-B8.5][EXPLORATION_DECLINE] ${rawSignal.symbol}/${strategyId}: ${d.reason}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1425 `console.warn(`[P19-B8.5][EXPLORATION_ERR] ${rawSignal.symbol}/${strategyId}: lane error — falling through to n` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1430 `console.log(`[11.0E][SQE_REJECT] ${rawSignal.symbol}/${strategyId}: ${sqeResult.reason}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1447 `captureArchivedRefusal({ site: 'A1', signalId, netEv: _mtPolicyDecision.chosenNetEV, netEvTaker: _mtDecision.t` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1481 `captureArchivedRefusal({ site: 'A1', signalId, netEv: _mtPolicyDecision.chosenNetEV, netEvTaker: _mtDecision.t` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1508 `console.warn(`[B70][ARCH] SQE-reject signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70Err.me` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1513 `console.log(_exploAdmit ? `[B.3][SQE_PASS] ${rawSignal.symbol}/${strategyId}: EXPLORATION-LANE admit (organic ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1535 `console.log(formatDecisionLog(rawSignal.symbol, capDecision));` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1547 `console.error(`[B-SIZING-DEC-RESTORE][PER_UNDERLYING_CAP_UNAVAILABLE reason=${why}] ${rawSignal.symbol}: refus` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1607 `console.warn(`[P19-B8.10][GENESIS_CAPTURE] display-context stamp failed for ${rawSignal.symbol}/${strategyId} ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1649 `observeEntryGateEvaluation(entryGateEvaluation, _b2.ok ? 'target_pass' : 'target_refused', { reason: _b2.ok ? ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1658 `console.error(`[reorg-B2][TARGET_GATE][active][INVALID_ATR] ${rawSignal.symbol}/${strategyId} — ATR unavailabl` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1660 `console.warn(`[reorg-B2][TARGET_GATE][active] drop ${rawSignal.symbol}/${strategyId}: ${_b2.reason} rr=${_b2.r` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1785 `console.log(`[L9][SIGNAL_WEIGHT] ${rawSignal.symbol}/${strategyId}: strategyWeight=${strategyWeight.toFixed(4)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1786 `console.log(`[L10][EXPOSURE_BIAS] ${rawSignal.symbol}/${strategyId}: exposureBias=${exposureBias.toFixed(4)}`)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1846 `console.warn('[B67.1][orchestrator] macro context/config null at ablation hook — cold-start race');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1878 `console.warn('[B67.2][orchestrator] phase weights null at ablation hook — cold-start race');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1900 `console.error( '[B67.2][orchestrator] phase preference lookup failed:', err instanceof Error ? err.message : e` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1919 `console.log( `[B68.4][freshness] pair=${rawSignal.symbol} age_hours=${freshness.ageHours.toFixed(2)} factor=${` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1923 `console.warn('[B68.4][orchestrator] regime age config null at ablation hook — cold-start race');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1941 `console.warn('[B67.4][orchestrator] outcome feedback config null at ablation hook — cold-start race');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1960 `console.log( `[B68.2][volume] pair=${rawSignal.symbol} score=${result.score.toFixed(3)} ` + `factor=${result.f` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1966 `console.error( '[B68.2][orchestrator] volume regime emit failed:', err instanceof Error ? err.message : err, )` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1973 `console.warn('[B68.2][orchestrator] volume regime config null at ablation hook — cold-start race');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1999 `recordCorrelationSkip({ site: 'signal_orchestrator', symbol: rawSignal.symbol, assetClass: _pairAssetClass, re` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2014 `console.log( `[B68.3][correlation] pair=${rawSignal.symbol} corr=${result.correlationToBtc.toFixed(3)} ` + `de` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2021 `console.error( '[B68.3][orchestrator] pair correlation emit failed:', err instanceof Error ? err.message : err` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2029 `recordCorrelationSkip({ site: 'signal_orchestrator', symbol: rawSignal.symbol, assetClass: _pairAssetClass, re` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2033 `console.warn(`[B68.3][orchestrator] pair correlation config null for class=${_pairAssetClass} — factor skipped` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2036 `recordCorrelationSkip({ site: 'signal_orchestrator', symbol: rawSignal.symbol, assetClass: _pairAssetClass, re` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2041 `recordCorrelationSkip({ site: 'signal_orchestrator', symbol: rawSignal.symbol, assetClass: _pairAssetClass, re` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2083 `console.log( `[B68.1][multi-tf] pair=${rawSignal.symbol} active=${result.activeTfRegime} ` + `higher=${result.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2089 `console.error( '[B68.1][orchestrator] multi-tf emit failed:', err instanceof Error ? err.message : err, );` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2096 `console.warn('[B68.1][orchestrator] multi-tf config null at ablation hook — cold-start race');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2119 `console.log( `[B68.5][gate] pair=${rawSignal.symbol} dbs=${dbsScore.toFixed(3)} ` + `slope=${dbsSlope.toFixed(` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2223 `console.warn( `[B70][ARCH] signal-orchestrator signal-eval archive enqueue failed:`, b70Err instanceof Error ?` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2249 `console.log(`[11.3A][NET_GEOMETRY] ${rawSignal.symbol}/${strategyId}: netEdge=${(netGeometry.netExpectedEdge *` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2275 `console.log(`[11.0E][SIZED_SIGNAL] ${rawSignal.symbol}/${strategyId}: qty=${sizingResult.quantity.toFixed(8)},` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:676 return `return _cbRefuse('knobs_unreadable');` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:706 return `return _cbRefuse(_cb.reason);` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:858 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:873 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:902 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:917 throw `throw new Error( `[P19-B4a][STAMP_MISSING] sizingContext.assetClass absent on the active build path — ` + `sym` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:936 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:984 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1010 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1055 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1221 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1297 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1316 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1510 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1540 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1549 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1665 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.3#1 server/markets/venue-grid-resolver.ts:194
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function decideGridAction @ server/markets/venue-grid-resolver.ts:194
site: `export function decideGridAction( assetClass: string, r: { ok: boolean; reason?: string; entryPrice: number; s`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:91 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/signal-orchestrator.ts:807 value used · none to function boundary · LANDS: ___
  - server/tests/unit/f-g-1-venue-price-grid-fence.test.ts:15 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/f-g-1-venue-price-grid-fence.test.ts:485 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/f-g-1-venue-price-grid-fence.test.ts:486 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/f-g-1-venue-price-grid-fence.test.ts:492 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/f-g-1-venue-price-grid-fence.test.ts:504 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/f-g-1-venue-price-grid-fence.test.ts:505 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/f-g-1-venue-price-grid-fence.test.ts:516 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/f-g-1-venue-price-grid-fence.test.ts:524 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/f-g-1-venue-price-grid-fence.test.ts:721 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/f-g-1-venue-price-grid-fence.test.ts:729 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/f-g-1-venue-price-grid-fence.test.ts:736 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/f-g-1-venue-price-grid-fence.test.ts:742 value used [test] · none to function boundary · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/markets/venue-grid-resolver.ts:200 return `return { action: 'apply', entryPrice: r.entryPrice, stopPrice: r.stopPrice, targetPrice: r.targetPrice, };` · ARM: ___ · R6: ___
  - server/markets/venue-grid-resolver.ts:211 return `return { action: 'passthrough', reason: 'unresolved_grid' };` · ARM: ___ · R6: ___
  - server/markets/venue-grid-resolver.ts:217 return `return { action: 'reject', reason: 'venue_pairs_service_unready' };` · ARM: ___ · R6: ___
  - server/markets/venue-grid-resolver.ts:219 return `return { action: 'reject', reason: r.reason ?? 'unknown' };` · ARM: ___ · R6: ___
  - server/markets/venue-grid-resolver.ts:220 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.3#2 server/services/signal-orchestrator.ts:807
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const _decision = decideGridAction(sizingContext.assetClass, _r, _grid.provenance);`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:917 `throw new Error( `[P19-B4a][STAMP_MISSING] sizingContext.assetClass absent on the active build path — ` + `sym` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1124 `await import('../core/governance/regime-stability.js')` → try server/services/signal-orchestrator.ts:1123, catch server/services/signal-orchestrator.ts:1138 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1528 `await storage.getActiveOpenPositions(sizingContext.mode)` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1531 `await checkPerUnderlyingCap( { symbol: rawSignal.symbol, assetClass: sizingContext.assetClass }, openPositions` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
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
**R4a forward reads** of _decision (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:808 `if (_decision.action === 'passthrough') { console.warn( `[F-G-1][GRID_UNRESOLVED_PASSTHROUGH] ${_gridSymbol}/$` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:817 `if (_fc2) recordActiveGridPassthrough(sizingContext.mode, _fc2, _decision.reason); else _gridUncountable(`pass` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:818 `if (_fc2) recordActiveGridPassthrough(sizingContext.mode, _fc2, _decision.reason); else _gridUncountable(`pass` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:832 `rawSignal = { ...rawSignal, metadata: { ...(rawSignal.metadata ?? {}), gridAtBirth: { resolved: false, reason:` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:838 `if (_decision.action === 'passthrough') { console.warn( `[F-G-1][GRID_UNRESOLVED_PASSTHROUGH] ${_gridSymbol}/$` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:846 `if (_decision.reason === 'venue_pairs_service_unready') { void alertVenuePairsServiceUnready(sizingContext.ass` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:849 `_gridReject(_decision.reason);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:854 `console.warn( `[F-G-1][GRID_REJECT] ${_gridSymbol}/${strategyId} reason=${_decision.reason} ` + `tick=${_grid.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:883 `rawSignal = { ...rawSignal, entryPrice: _decision.entryPrice, stopPrice: _decision.stopPrice, targetPrice: _de` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:884 `rawSignal = { ...rawSignal, entryPrice: _decision.entryPrice, stopPrice: _decision.stopPrice, targetPrice: _de` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:885 `rawSignal = { ...rawSignal, entryPrice: _decision.entryPrice, stopPrice: _decision.stopPrice, targetPrice: _de` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:858 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:873 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:902 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:917 throw `throw new Error( `[P19-B4a][STAMP_MISSING] sizingContext.assetClass absent on the active build path — ` + `sym` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:936 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:984 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1010 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1055 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1221 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1297 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1316 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1510 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1540 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1549 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1665 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.4#1 server/services/signal-orchestrator.ts:916
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `if (!_stampedAssetClass) { throw new Error( `[P19-B4a][STAMP_MISSING] sizingContext.assetClass absent on the a`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:1124 `await import('../core/governance/regime-stability.js')` → try server/services/signal-orchestrator.ts:1123, catch server/services/signal-orchestrator.ts:1138 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1528 `await storage.getActiveOpenPositions(sizingContext.mode)` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1531 `await checkPerUnderlyingCap( { symbol: rawSignal.symbol, assetClass: sizingContext.assetClass }, openPositions` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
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
**R4a forward reads** of _stampedAssetClass (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:933 `if (!isStrategyEnabledForAssetClass(_canonicalStrategy, _stampedAssetClass)) { console.log(`[P19-B4a][C5][STRA` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:934 `console.log(`[P19-B4a][C5][STRATEGY_GATE] blocked ${rawSignal.symbol}/${_canonicalStrategy} — disabled for ass` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1155 `const fx5Data = activeFilterPool.getFX5DataForSymbol(_stampedAssetClass, rawSignal.symbol, sizingContext.mode)` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:917 throw `throw new Error( `[P19-B4a][STAMP_MISSING] sizingContext.assetClass absent on the active build path — ` + `sym` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:936 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:984 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1010 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1055 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1221 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1297 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1316 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1510 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1540 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1549 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1665 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.5#1 server/services/active-position-sizing.ts:192
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function sizeActivePositionForSignal @ server/services/active-position-sizing.ts:187
site: `if (!Number.isFinite(portfolioValue) || portfolioValue <= 0) { console.log(`[B6][SIZING] Invalid portfolioValu`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/tests/unit/b79-0n-orchestrator-consumer-swaps.test.ts:43 value used [test] · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:49 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/signal-orchestrator.ts:961 value used · none to function boundary · LANDS: ___
  - server/tests/integration/b79-0n-orchestrator-cascade.test.ts:41 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/integration/b79-0n-orchestrator-cascade.test.ts:68 value used [test] · none to function boundary · LANDS: ___
  - server/tests/integration/b79-0n-orchestrator-cascade.test.ts:69 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-sizing-inc2a-derived-slots.test.ts:31 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-sizing-inc2a-derived-slots.test.ts:92 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-sizing-inc2a-derived-slots.test.ts:116 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-sizing-inc2c-risk-retired.test.ts:22 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-sizing-inc2c-risk-retired.test.ts:39 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-8-sizing-fail-loud.test.ts:22 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b8-8-sizing-fail-loud.test.ts:43 returned to its caller [test] · none to function boundary · LANDS: ___
**R4a forward reads** of Number, console, portfolioValue (reader: arm changed, first sink)
  - server/services/active-position-sizing.ts:197 `if (!Number.isFinite(entryPrice) || entryPrice <= 0) { console.log(`[B6][SIZING] Invalid entryPrice (${entryPr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:198 `console.log(`[B6][SIZING] Invalid entryPrice (${entryPrice}) for ${symbol} - returning 0`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:202 `if (!Number.isFinite(stopPrice) || stopPrice <= 0) { console.log(`[B6][SIZING] Invalid stopPrice (${stopPrice}` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:203 `console.log(`[B6][SIZING] Invalid stopPrice (${stopPrice}) for ${symbol} - returning 0`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:208 `if (stopDistance === 0 || !Number.isFinite(stopDistance)) { console.log(`[B6][SIZING] Invalid stopDistance (${` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:209 `console.log(`[B6][SIZING] Invalid stopDistance (${stopDistance}) for ${symbol} - returning 0`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:232 `if (!Number.isFinite(value) || value <= 0) { console.error(`[P19-B8.8][SIZING_GUARDRAIL_READ_FAIL field=${fiel` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:233 `console.error(`[P19-B8.8][SIZING_GUARDRAIL_READ_FAIL field=${field} mode=${mode}] raw=${String(raw)} for ${sym` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:262 `const exposureBudget = portfolioValue * (safeMaxTotalExposurePct / 100);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:265 `const bufferedMaxNotional = bufferedTradeNotional(portfolioValue, safeMaxTotalExposurePct, effectiveMaxPositio` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:269 `if (!Number.isFinite(quantity) || quantity <= 0) { console.log(`[B6][SIZING] Invalid fixed-notional quantity (` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:270 `console.log(`[B6][SIZING] Invalid fixed-notional quantity (${quantity}) for ${symbol} - returning 0`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:287 `const dollarRiskPctOfPortfolio = portfolioValue > 0 ? (dollarRiskAtStop / portfolioValue) * 100 : 0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:287 `const dollarRiskPctOfPortfolio = portfolioValue > 0 ? (dollarRiskAtStop / portfolioValue) * 100 : 0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:289 `if (!Number.isFinite(quantity) || !Number.isFinite(estimatedValue)) { console.log(`[B6][SIZING] Final validati` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:289 `if (!Number.isFinite(quantity) || !Number.isFinite(estimatedValue)) { console.log(`[B6][SIZING] Final validati` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:290 `console.log(`[B6][SIZING] Final validation failed for ${symbol} - returning 0`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:294 `console.log(`[B6][SIZING]`, { symbol, strategy, portfolioValue: portfolioValue.toFixed(2), stopDistance: stopD` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:297 `console.log(`[B6][SIZING]`, { symbol, strategy, portfolioValue: portfolioValue.toFixed(2), stopDistance: stopD` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:297 `console.log(`[B6][SIZING]`, { symbol, strategy, portfolioValue: portfolioValue.toFixed(2), stopDistance: stopD` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-position-sizing.ts:326 `return { quantity, estimatedValue, sizingDetails: { portfolioValue, stopDistance, dollarRiskAtStop, dollarRisk` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-position-sizing.ts:194 return `return invalidResult;` · ARM: ___ · R6: ___
  - server/services/active-position-sizing.ts:199 return `return invalidResult;` · ARM: ___ · R6: ___
  - server/services/active-position-sizing.ts:204 return `return invalidResult;` · ARM: ___ · R6: ___
  - server/services/active-position-sizing.ts:210 return `return invalidResult;` · ARM: ___ · R6: ___
  - server/services/active-position-sizing.ts:235 return `return invalidResult;` · ARM: ___ · R6: ___
  - server/services/active-position-sizing.ts:271 return `return invalidResult;` · ARM: ___ · R6: ___
  - server/services/active-position-sizing.ts:291 return `return invalidResult;` · ARM: ___ · R6: ___
  - server/services/active-position-sizing.ts:322 return `return { quantity, estimatedValue, sizingDetails: { portfolioValue, stopDistance, dollarRiskAtStop, dollarRisk` · ARM: ___ · R6: ___
  - server/services/active-position-sizing.ts:337 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.5#2 server/services/signal-orchestrator.ts:983
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, 'sizing_zero', strategyId);`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:1124 `await import('../core/governance/regime-stability.js')` → try server/services/signal-orchestrator.ts:1123, catch server/services/signal-orchestrator.ts:1138 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1528 `await storage.getActiveOpenPositions(sizingContext.mode)` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1531 `await checkPerUnderlyingCap( { symbol: rawSignal.symbol, assetClass: sizingContext.assetClass }, openPositions` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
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
  - server/services/signal-orchestrator.ts:1220 `if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, 'level_geometry_stamp_malformed', strategyI` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1220 `if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, 'level_geometry_stamp_malformed', strategyI` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1315 `if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, _flReason, strategyId);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1315 `if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, _flReason, strategyId);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1392 `if (_fClass) recordActiveSqeEvaluation(sizingContext.mode, _fClass, sqeResult.passed, sqeResult.failures, 'gen` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1392 `if (_fClass) recordActiveSqeEvaluation(sizingContext.mode, _fClass, sqeResult.passed, sqeResult.failures, 'gen` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1539 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, 'position_cap');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1539 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, 'position_cap');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1548 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, `position_cap_${why}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1548 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, `position_cap_${why}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1664 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, _b2.reason ?? 'target_gate_unknown');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1664 `if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, _b2.reason ?? 'target_gate_unknown');` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:984 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1010 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1055 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1221 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1297 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1316 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1510 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1540 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1549 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1665 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.7#1 server/core/metrics/quality_index.ts:207
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function estimateVolatility @ server/core/metrics/quality_index.ts:207
site: `export function estimateVolatility( high24h?: number, low24h?: number, currentPrice?: number ): number { if (!`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/metrics/quality_index.ts:270 value used · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:62 reference, not a call (passed or stored) · top level · LANDS: ___
**R4a forward reads** of range, rangePercent, volatility, Math (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/metrics/quality_index.ts:213 return `return DEFAULT_VOLATILITY;` · ARM: ___ · R6: ___
  - server/core/metrics/quality_index.ts:221 return `return Math.round(volatility * 10000) / 10000;` · ARM: ___ · R6: ___
  - server/core/metrics/quality_index.ts:222 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.7#2 server/core/metrics/quality_index.ts:270
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function calculateExtendedSignalMetrics @ server/core/metrics/quality_index.ts:234
site: `const volatility = signal.volatility ?? estimateVolatility( signal.high24h, signal.low24h, signal.entryPrice )`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:62 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/signal-orchestrator.ts:1014 value used · none to function boundary · LANDS: ___
**R4a forward reads** of volatility (reader: arm changed, first sink)
  - server/core/metrics/quality_index.ts:277 `const expectedDuration = estimateExpectedDuration( volatility, signal.atr, signal.entryPrice, signal.historica` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/metrics/quality_index.ts:289 `const baseConfidence = calculateDeterministicConfidence(signal.confidence, volatility, riskScore);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/metrics/quality_index.ts:301 `const regimeWeightResult = calculateRegimeWeight({ trendStrength: signal.trendStrength ?? 0.5, volatility, });` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/metrics/quality_index.ts:332 `return { confidence: Math.round(confidence * 10000) / 10000, finalScore, regimeWeight, expectedReturn, riskSco` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/metrics/quality_index.ts:315 return `return null;` · ARM: ___ · R6: ___
  - server/core/metrics/quality_index.ts:326 return `return { confidence: Math.round(confidence * 10000) / 10000, finalScore, regimeWeight, expectedReturn, riskSco` · ARM: ___ · R6: ___
  - server/core/metrics/quality_index.ts:336 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.7#3 server/services/signal-orchestrator.ts:1365
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeInput: SQEInput = { signalId, symbol: rawSignal.symbol, strategy: strategyId, mode: sizingContext.mod`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:1124 `await import('../core/governance/regime-stability.js')` → try server/services/signal-orchestrator.ts:1123, catch server/services/signal-orchestrator.ts:1138 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1528 `await storage.getActiveOpenPositions(sizingContext.mode)` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1531 `await checkPerUnderlyingCap( { symbol: rawSignal.symbol, assetClass: sizingContext.assetClass }, openPositions` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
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
**R4a forward reads** of sqeInput (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:1388 `const sqeResult = await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:1510 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1540 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1549 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1665 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.7#4 server/services/signal-orchestrator.ts:1695
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:1124 `await import('../core/governance/regime-stability.js')` → try server/services/signal-orchestrator.ts:1123, catch server/services/signal-orchestrator.ts:1138 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1528 `await storage.getActiveOpenPositions(sizingContext.mode)` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1531 `await checkPerUnderlyingCap( { symbol: rawSignal.symbol, assetClass: sizingContext.assetClass }, openPositions` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of sqeSignalInput (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:1793 `readyToBuyService.queueSQESignal(sqeSignalInput).catch(err => { observeEntryGateEvaluation(entryGateEvaluation` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.9#1 server/services/signal-orchestrator.ts:1122
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `let sqeRegimeStability: import('../config/strategy-governance.js').RegimeStability | undefined;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:1124 `await import('../core/governance/regime-stability.js')` → try server/services/signal-orchestrator.ts:1123, catch server/services/signal-orchestrator.ts:1138 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1528 `await storage.getActiveOpenPositions(sizingContext.mode)` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1531 `await checkPerUnderlyingCap( { symbol: rawSignal.symbol, assetClass: sizingContext.assetClass }, openPositions` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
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
**R4a forward reads** of sqeRegimeStability (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:1137 `sqeRegimeStability = stabilityResult.stability;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1366 `const sqeInput: SQEInput = { signalId, symbol: rawSignal.symbol, strategy: strategyId, mode: sizingContext.mod` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:1221 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1297 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1316 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1510 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1540 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1549 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1665 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.10#1 server/services/active-filter-pool.ts:739
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getFX5DataForSymbol @ server/services/active-filter-pool.ts:739
site: `getFX5DataForSymbol(assetClass: AssetClass, symbol: string, mode: 'paper' | 'live'): { price: number; volume24`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:1155 value used · none to function boundary · LANDS: ___
  - server/tests/unit/b-symbol-class-identity-volume.test.ts:22 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-symbol-class-identity-volume.test.ts:34 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-symbol-class-identity-volume.test.ts:41 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-symbol-class-identity-volume.test.ts:42 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/reorg-b3-ev-input-thread.test.ts:30 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/reorg-b3-ev-input-thread.test.ts:41 value used [test] · none to function boundary · LANDS: ___
**R4a forward reads** of entry (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-filter-pool.ts:741 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-filter-pool.ts:743 return `return { price: entry.price, volume24h: entry.volume24h, // reorg-B3 (#233): expose the at-queue EV scalars (t` · ARM: ___ · R6: ___
  - server/services/active-filter-pool.ts:756 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.10#2 server/services/signal-orchestrator.ts:1155
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const fx5Data = activeFilterPool.getFX5DataForSymbol(_stampedAssetClass, rawSignal.symbol, sizingContext.mode)`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1528 `await storage.getActiveOpenPositions(sizingContext.mode)` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1531 `await checkPerUnderlyingCap( { symbol: rawSignal.symbol, assetClass: sizingContext.assetClass }, openPositions` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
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
**R4a forward reads** of fx5Data, activeFilterPool (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:1179 `const resolvedDbsScoreAtQueue = resolveDbsScoreAtQueue( sizingContext.assetClass, fx5Data?.dbsScore, () => get` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1240 `const _mtDecision = decideMakerTaker({ entryPrice: rawSignal.entryPrice, // ⛔⛔ ROW `8c` SWITCH-ON — FLIPPED IN` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1594 `if (fx5Data?.pool) _dc.pool = fx5Data.pool;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1594 `if (fx5Data?.pool) _dc.pool = fx5Data.pool;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1601 `if (typeof _xLiq === 'number' && Number.isFinite(_xLiq) && _xLiq >= 0) { _dc.entryLiquidityValue = _xLiq; _dc.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1602 `_dc.entryLiquidityValue = fx5Data!.volume24h;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1697 `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1701 `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:1221 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1297 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1316 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1510 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1540 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1549 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1665 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.10#3 server/services/signal-orchestrator.ts:1701
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:1124 `await import('../core/governance/regime-stability.js')` → try server/services/signal-orchestrator.ts:1123, catch server/services/signal-orchestrator.ts:1138 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1528 `await storage.getActiveOpenPositions(sizingContext.mode)` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1531 `await checkPerUnderlyingCap( { symbol: rawSignal.symbol, assetClass: sizingContext.assetClass }, openPositions` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of sqeSignalInput (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:1793 `readyToBuyService.queueSQESignal(sqeSignalInput).catch(err => { observeEntryGateEvaluation(entryGateEvaluation` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.12#1 server/services/signal-orchestrator.ts:1692
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:1124 `await import('../core/governance/regime-stability.js')` → try server/services/signal-orchestrator.ts:1123, catch server/services/signal-orchestrator.ts:1138 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1528 `await storage.getActiveOpenPositions(sizingContext.mode)` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1531 `await checkPerUnderlyingCap( { symbol: rawSignal.symbol, assetClass: sizingContext.assetClass }, openPositions` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of sqeSignalInput (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:1793 `readyToBuyService.queueSQESignal(sqeSignalInput).catch(err => { observeEntryGateEvaluation(entryGateEvaluation` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.12#2 server/services/signal-orchestrator.ts:2267
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sizedSignal: SizedStrategySignal = { ...rawSignal, targetPrice: _b2Target, // reorg-B2 (Piece A): the fl`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:1124 `await import('../core/governance/regime-stability.js')` → try server/services/signal-orchestrator.ts:1123, catch server/services/signal-orchestrator.ts:1138 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1528 `await storage.getActiveOpenPositions(sizingContext.mode)` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1531 `await checkPerUnderlyingCap( { symbol: rawSignal.symbol, assetClass: sizingContext.assetClass }, openPositions` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1995 `await resolveCorrelationInputs(_pairAssetClass, ohlc, pairCorrelationConfig)` → try server/services/signal-orchestrator.ts:1994, catch server/services/signal-orchestrator.ts:2020 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2059 `await import('./ohlc-cache.js')` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2060 `await ohlcCache.getOHLCData( rawSignal.symbol, multiTfConfig.higherTfIntervalMinutes, )` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2188 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/signal-orchestrator.ts:2187, catch server/services/signal-orchestrator.ts:2222 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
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
**R4a forward reads** of sizedSignal (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2296 `return sizedSignal;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.13#1 server/services/signal-orchestrator.ts:1712
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:1124 `await import('../core/governance/regime-stability.js')` → try server/services/signal-orchestrator.ts:1123, catch server/services/signal-orchestrator.ts:1138 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1528 `await storage.getActiveOpenPositions(sizingContext.mode)` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1531 `await checkPerUnderlyingCap( { symbol: rawSignal.symbol, assetClass: sizingContext.assetClass }, openPositions` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of sqeSignalInput (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:1793 `readyToBuyService.queueSQESignal(sqeSignalInput).catch(err => { observeEntryGateEvaluation(entryGateEvaluation` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.14#1 server/services/signal-orchestrator.ts:1622
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the `
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:1124 `await import('../core/governance/regime-stability.js')` → try server/services/signal-orchestrator.ts:1123, catch server/services/signal-orchestrator.ts:1138 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1528 `await storage.getActiveOpenPositions(sizingContext.mode)` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1531 `await checkPerUnderlyingCap( { symbol: rawSignal.symbol, assetClass: sizingContext.assetClass }, openPositions` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of JSON (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:1621 throw `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1665 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.14#2 server/services/strategy-engine.ts:44
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded
COULD NOT ENUMERATE: no enclosing function body

## C3.14#3 server/services/strategy-engine.ts:66
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function stampMaxHoldingMs @ server/services/strategy-engine.ts:66
site: `export function stampMaxHoldingMs( signal: StrategySignal | null, assetClass: AssetClass, ): StrategySignal | `
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/vts-runner.ts:171 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/vts-runner.ts:1557 returned to its caller · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:28 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/signal-orchestrator.ts:944 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/tests/unit/b5-w21-max-holding-ms.test.ts:30 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b5-w21-max-holding-ms.test.ts:51 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b5-w21-max-holding-ms.test.ts:57 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b5-w21-max-holding-ms.test.ts:64 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b5-w21-max-holding-ms.test.ts:72 value used [test] · none to function boundary · LANDS: ___
**R4a forward reads** of signal, resolved (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/strategy-engine.ts:70 return `return signal;` · ARM: ___ · R6: ___
  - server/services/strategy-engine.ts:76 return `return signal;` · ARM: ___ · R6: ___
  - server/services/strategy-engine.ts:91 return `return signal;` · ARM: ___ · R6: ___
  - server/services/strategy-engine.ts:92 fallthrough to function end `` · ARM: ___ · R6: ___

