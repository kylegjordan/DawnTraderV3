# OBJ-5 checklists · PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · TS 5.6.3 · program 1469 files · rows 8 · unmatched sites-file lines 1: NEG4 server/services/rtb-metrics-service.ts · not in the program 1: scripts/due-alerts.py:1

## X1.5 server/asset_classes/xstock_spot/scanner.ts:951
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/asset_classes/xstock_spot/scanner.ts:581 `await import('../../services/xstock-ohlc-cache.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:595 `await xstockOhlcCache.getOHLCDataBatch(symbolList, 15)` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:636 `await db.execute<TickerSnapRow>(sql` SELECT DISTINCT ON (symbol) symbol::text AS symbol, last::text AS price, ` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:697 `await db.execute<{ symbol: string; ask_depth_usd: string | null; bid_depth_usd: string | null }>(sql` SELECT s` → try server/asset_classes/xstock_spot/scanner.ts:696, catch server/asset_classes/xstock_spot/scanner.ts:716 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:754 `await import('./eval-cycle.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:761 `await loadXstockFilterConfigs('paper')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:770 `await import('../../services/module-constants-service.js')` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:771 `await getConstant<number>('xstock_spot', 'min_ohlc_history_bars', { exchange: '*', assetClass: 'xstock_spot', ` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:805 `await import('../../services/module-constants-service.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:807 `await Promise.all([ getDbsConst<number>('directional_bias', 'lookback_period', DBS_KEY), getDbsConst<number>('` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:847 `await _yield46b.maybeYield()` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:910 `await _yield46b.maybeYield()` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/scanner.ts:333 value used · none to function boundary · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · ARM: ___ · R6: ___

## C4.8 server/core/rtb/ready_to_buy_service.ts:3046
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function queueSQESignal @ server/core/rtb/ready_to_buy_service.ts:2738
site: `let signal: RtbSignal;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of signal (reader: arm changed, first sink)
  - server/core/rtb/ready_to_buy_service.ts:3048 `signal = await storage.upsertRtbSignal(insertData);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3057 `if (signal?.id) { observeEntryGateEvaluation(evaluation, 'upsert_committed', { rowId: signal.id, mode: signal.` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3059 `observeEntryGateEvaluation(evaluation, 'upsert_committed', { rowId: signal.id, mode: signal.mode, assetClass: ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3059 `observeEntryGateEvaluation(evaluation, 'upsert_committed', { rowId: signal.id, mode: signal.mode, assetClass: ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3059 `observeEntryGateEvaluation(evaluation, 'upsert_committed', { rowId: signal.id, mode: signal.mode, assetClass: ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3060 `observeEntryGateEvaluation(evaluation, 'upsert_committed', { rowId: signal.id, mode: signal.mode, assetClass: ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3060 `observeEntryGateEvaluation(evaluation, 'upsert_committed', { rowId: signal.id, mode: signal.mode, assetClass: ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3115 `return signal;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/ready_to_buy_service.ts:3054 throw `throw error;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3115 return `return signal;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3116 fallthrough to function end `` · ARM: ___ · R6: ___

## C9.1 server/services/active-execution-engine.ts:3335
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `const outage = this.outageCycle;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:3507 `await this._recordPriceSkip(position, 'stamp_missing')` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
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
  - server/services/active-execution-engine.ts:4119 `await this._recordPriceSkip(position, _rest.reason)` → try server/services/active-execution-engine.ts:4093, catch server/services/active-execution-engine.ts:4166 · LANDS: ___ · SINK: ___ · R6: ___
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
**R4a forward reads** of outage (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:4207 `if (outage) continue;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4434 `if (!outage) { await storage.updateActiveOpenPosition(this.mode, position.id, { currentPrice: currentPrice.toS` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4481 `const exitCondition = await this.checkExitConditions( position, currentPrice, avgPrice, stopLoss, takeProfit, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4504 `if (outage) continue;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4732 `if (!outage) { void this._runVenueQuietSweep(openPositions.map((p) => ({ id: p.id, symbol: p.symbol, assetClas` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4763 `if (!outage) void this._runXsSizeTripwire();` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:3440 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:3508 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:3535 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:3541 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:3575 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:3588 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:3612 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:3637 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:3784 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:3808 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:3946 continue `continue;` · ARM: ___ · R6: ___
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

## NEG1 server/services/rtb-metrics-service.ts:245
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function recordOpenFailed @ server/services/rtb-metrics-service.ts:244
site: `this.stats.openFailedTotal++;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:2974 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:2992 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:7783 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:7794 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:7809 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:7897 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:7989 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8032 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8044 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8059 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8084 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8122 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8185 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8205 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8254 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8267 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8294 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8330 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8335 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8341 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8355 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8445 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8466 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8562 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8631 bare (not awaited, result dropped) · try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: ___
  - server/services/active-execution-engine.ts:8678 bare (not awaited, result dropped) · try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: ___
  - server/services/active-execution-engine.ts:8940 bare (not awaited, result dropped) · try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: ___
  - server/services/active-execution-engine.ts:9172 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:9351 bare (not awaited, result dropped) · try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___
  - server/services/active-execution-engine.ts:9472 bare (not awaited, result dropped) · try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___
  - server/services/active-execution-engine.ts:9514 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/tests/unit/b-entry-consumption-freshness.test.ts:204 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-entry-distance-guard.test.ts:139 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-entry-gate.test.ts:212 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5e-open-failed-invariant.test.ts:20 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5e-open-failed-invariant.test.ts:31 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5e-open-failed-invariant.test.ts:52 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5e-open-failed-invariant.test.ts:54 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5e-open-failed-invariant.test.ts:70 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5e-open-failed-invariant.test.ts:80 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5e-open-failed-invariant.test.ts:91 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
**R4a forward reads** of this.stats (reader: arm changed, first sink)
  - server/services/rtb-metrics-service.ts:246 `this.stats.openFailedByStage[stage] = (this.stats.openFailedByStage[stage] || 0) + 1;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/rtb-metrics-service.ts:246 `this.stats.openFailedByStage[stage] = (this.stats.openFailedByStage[stage] || 0) + 1;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of this.stats.openFailedTotal ++ (root this.stats) @ server/services/rtb-metrics-service.ts:245
  - stats binding write server/services/rtb-metrics-service.ts:142 `private stats: RtbStats = { attemptsTotal: 0, openedTotal: 0, blockedTotal: 0, blockedByReason: {} as Record<R` · ARM: ___ · SINK: ___ · R6: ___
  - stats mutated (=) server/services/rtb-metrics-service.ts:181 `this.stats.blockedByReason[reason] = 0;` · ARM: ___ · SINK: ___ · R6: ___
  - stats mutated (=) server/services/rtb-metrics-service.ts:188 `this.stats.openFailedByStage[stage] = 0;` · ARM: ___ · SINK: ___ · R6: ___
  - stats mutated (++) server/services/rtb-metrics-service.ts:204 `this.stats.attemptsTotal++;` · ARM: ___ · SINK: ___ · R6: ___
  - stats mutated (++) server/services/rtb-metrics-service.ts:222 `this.stats.openedTotal++;` · ARM: ___ · SINK: ___ · R6: ___
  - stats mutated (++) server/services/rtb-metrics-service.ts:272 `this.stats.validateSkippedTotal++;` · ARM: ___ · SINK: ___ · R6: ___
  - stats mutated (=) server/services/rtb-metrics-service.ts:274 `this.stats.validateSkippedByReason[key] = (this.stats.validateSkippedByReason[key] || 0) + 1;` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:274 `this.stats.validateSkippedByReason[key] = (this.stats.validateSkippedByReason[key] || 0) + 1;` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:275 `console.warn(`[P19-B8.5][VALIDATE_SKIPPED] symbol=${symbol} reason=${reason} total=${this.stats.validateSkippe` · ARM: ___ · SINK: ___ · R6: ___
  - stats mutated (++) server/services/rtb-metrics-service.ts:283 `this.stats.blockedTotal++;` · ARM: ___ · SINK: ___ · R6: ___
  - stats mutated (=) server/services/rtb-metrics-service.ts:286 `this.stats.blockedByReason[normalizedReason] = (this.stats.blockedByReason[normalizedReason] || 0) + 1;` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:286 `this.stats.blockedByReason[normalizedReason] = (this.stats.blockedByReason[normalizedReason] || 0) + 1;` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:514 `return { ...this.stats };` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:553 `const { attemptsTotal, openedTotal, blockedTotal, openFailedTotal } = this.stats;` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:561 `const reasonSum = Object.values(this.stats.blockedByReason).reduce((a, b) => a + b, 0);` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:568 `return { timestamp: new Date().toISOString(), sessionStart: this.stats.sessionStart.toISOString(), totals: { a` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:575 `return { timestamp: new Date().toISOString(), sessionStart: this.stats.sessionStart.toISOString(), totals: { a` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:576 `return { timestamp: new Date().toISOString(), sessionStart: this.stats.sessionStart.toISOString(), totals: { a` · ARM: ___ · SINK: ___ · R6: ___
  - stats binding write server/services/rtb-metrics-service.ts:601 `this.stats = { attemptsTotal: 0, openedTotal: 0, blockedTotal: 0, blockedByReason: {} as Record<RtbBlockReason` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:617 `console.log(`[8.8.3-I2][RTB_METRICS_RESET] Session reset at ${this.stats.sessionStart.toISOString()}`);` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:657 `const { attemptsTotal, openedTotal, blockedTotal, openFailedTotal, blockedByReason, openFailedByStage } = this` · ARM: ___ · SINK: ___ · R6: ___
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/rtb-metrics-service.ts:261 fallthrough to function end `` · ARM: ___ · R6: ___

## NEG2 scripts/due-alerts.py:1
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded
COULD NOT ENUMERATE: file not in the program

## NEG3 server/services/rtb-metrics-service.ts:999999
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded
COULD NOT ENUMERATE: line past end of file

## POS4 server/services/market-context-engine.ts:1533
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `this.cycleCounter += 1;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/vts-runner.ts:1680 value used · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:5875 value used · try server/services/vts-runner.ts:5813, catch server/services/vts-runner.ts:6394 · LANDS: ___
  - server/services/signal-orchestrator.ts:2585 value used · try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___
  - server/services/signal-orchestrator.ts:2889 value used · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:416 value used · try server/asset_classes/xstock_spot/eval-cycle.ts:415, catch server/asset_classes/xstock_spot/eval-cycle.ts:417 · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass.test.ts:59 returned to its caller [test] · none to function boundary · LANDS: ___
**R4a forward reads** of this.cycleCounter (reader: arm changed, first sink)
  - server/services/market-context-engine.ts:1535 `emitMceTelemetry({ cycleId: this.cycleCounter, symbol, dbsScore: directionalBias.score, dbsCategory: direction` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of this.cycleCounter += (root this.cycleCounter) @ server/services/market-context-engine.ts:1533
  - cycleCounter binding write server/services/market-context-engine.ts:195 `private cycleCounter: number = 0;` · ARM: ___ · SINK: ___ · R6: ___
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/market-context-engine.ts:1602 return `return context;` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1603 fallthrough to function end `` · ARM: ___ · R6: ___

## POS5 server/services/rtb-metrics-service.ts:246
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function recordOpenFailed @ server/services/rtb-metrics-service.ts:244
site: `this.stats.openFailedByStage[stage] = (this.stats.openFailedByStage[stage] || 0) + 1;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:2974 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:2992 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:7783 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:7794 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:7809 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:7897 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:7989 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8032 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8044 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8059 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8084 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8122 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8185 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8205 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8254 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8267 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8294 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8330 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8335 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8341 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8355 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8445 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8466 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8562 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8631 bare (not awaited, result dropped) · try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: ___
  - server/services/active-execution-engine.ts:8678 bare (not awaited, result dropped) · try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: ___
  - server/services/active-execution-engine.ts:8940 bare (not awaited, result dropped) · try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: ___
  - server/services/active-execution-engine.ts:9172 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:9351 bare (not awaited, result dropped) · try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___
  - server/services/active-execution-engine.ts:9472 bare (not awaited, result dropped) · try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___
  - server/services/active-execution-engine.ts:9514 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/tests/unit/b-entry-consumption-freshness.test.ts:204 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-entry-distance-guard.test.ts:139 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-entry-gate.test.ts:212 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5e-open-failed-invariant.test.ts:20 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5e-open-failed-invariant.test.ts:31 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5e-open-failed-invariant.test.ts:52 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5e-open-failed-invariant.test.ts:54 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5e-open-failed-invariant.test.ts:70 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5e-open-failed-invariant.test.ts:80 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5e-open-failed-invariant.test.ts:91 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
**R4a forward reads** of this.stats (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of this.stats.openFailedByStage[stage] = (root this.stats) @ server/services/rtb-metrics-service.ts:246
  - stats binding write server/services/rtb-metrics-service.ts:142 `private stats: RtbStats = { attemptsTotal: 0, openedTotal: 0, blockedTotal: 0, blockedByReason: {} as Record<R` · ARM: ___ · SINK: ___ · R6: ___
  - stats mutated (=) server/services/rtb-metrics-service.ts:181 `this.stats.blockedByReason[reason] = 0;` · ARM: ___ · SINK: ___ · R6: ___
  - stats mutated (=) server/services/rtb-metrics-service.ts:188 `this.stats.openFailedByStage[stage] = 0;` · ARM: ___ · SINK: ___ · R6: ___
  - stats mutated (++) server/services/rtb-metrics-service.ts:204 `this.stats.attemptsTotal++;` · ARM: ___ · SINK: ___ · R6: ___
  - stats mutated (++) server/services/rtb-metrics-service.ts:222 `this.stats.openedTotal++;` · ARM: ___ · SINK: ___ · R6: ___
  - stats mutated (++) server/services/rtb-metrics-service.ts:272 `this.stats.validateSkippedTotal++;` · ARM: ___ · SINK: ___ · R6: ___
  - stats mutated (=) server/services/rtb-metrics-service.ts:274 `this.stats.validateSkippedByReason[key] = (this.stats.validateSkippedByReason[key] || 0) + 1;` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:274 `this.stats.validateSkippedByReason[key] = (this.stats.validateSkippedByReason[key] || 0) + 1;` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:275 `console.warn(`[P19-B8.5][VALIDATE_SKIPPED] symbol=${symbol} reason=${reason} total=${this.stats.validateSkippe` · ARM: ___ · SINK: ___ · R6: ___
  - stats mutated (++) server/services/rtb-metrics-service.ts:283 `this.stats.blockedTotal++;` · ARM: ___ · SINK: ___ · R6: ___
  - stats mutated (=) server/services/rtb-metrics-service.ts:286 `this.stats.blockedByReason[normalizedReason] = (this.stats.blockedByReason[normalizedReason] || 0) + 1;` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:286 `this.stats.blockedByReason[normalizedReason] = (this.stats.blockedByReason[normalizedReason] || 0) + 1;` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:514 `return { ...this.stats };` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:553 `const { attemptsTotal, openedTotal, blockedTotal, openFailedTotal } = this.stats;` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:561 `const reasonSum = Object.values(this.stats.blockedByReason).reduce((a, b) => a + b, 0);` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:568 `return { timestamp: new Date().toISOString(), sessionStart: this.stats.sessionStart.toISOString(), totals: { a` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:575 `return { timestamp: new Date().toISOString(), sessionStart: this.stats.sessionStart.toISOString(), totals: { a` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:576 `return { timestamp: new Date().toISOString(), sessionStart: this.stats.sessionStart.toISOString(), totals: { a` · ARM: ___ · SINK: ___ · R6: ___
  - stats binding write server/services/rtb-metrics-service.ts:601 `this.stats = { attemptsTotal: 0, openedTotal: 0, blockedTotal: 0, blockedByReason: {} as Record<RtbBlockReason` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:617 `console.log(`[8.8.3-I2][RTB_METRICS_RESET] Session reset at ${this.stats.sessionStart.toISOString()}`);` · ARM: ___ · SINK: ___ · R6: ___
  - stats read server/services/rtb-metrics-service.ts:657 `const { attemptsTotal, openedTotal, blockedTotal, openFailedTotal, blockedByReason, openFailedByStage } = this` · ARM: ___ · SINK: ___ · R6: ___
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/rtb-metrics-service.ts:261 fallthrough to function end `` · ARM: ___ · R6: ___
