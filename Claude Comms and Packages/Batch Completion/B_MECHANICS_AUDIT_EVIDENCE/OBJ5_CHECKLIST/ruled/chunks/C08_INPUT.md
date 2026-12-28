# OBJ-5 checklists · PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · TS 5.6.3 · program 1469 files · rows 220 · unmatched sites-file lines 0 · not in the program 0

CHUNK C08 · RULED rows 14 · anchors 24 · blank slots 2845
Rows (id · absent input · asset class):
- N1 · vts_quant row in passive mode · crypto
- N2 · family filter row · crypto
- N3 · survivor volume24h / dailyRange · crypto
- N5 · bid/ask spread · crypto
- N6 · VN out of range · crypto
- N9 · system context / filters / engine owner · crypto
- X4.1 · volume24h · xStock (crypto arm noted)
- X4.2 · ask (tick / book) · xStock
- X4.3 · sigma · xStock
- X4.6 · liveness (snapshots / config) · xStock
- X4.7 · equity mark / staleness knobs · xStock
- X4.8 · hollow book / book-state inputs · xStock
- X4.9 · judged bid (and mark) · xStock
- X4.11 · replay quote / guard state / records · xStock

## X4.1#1 server/core/rtb/ready_to_buy_service.ts:3011
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function queueSQESignal @ server/core/rtb/ready_to_buy_service.ts:2738
site: `const insertData: InsertRtbSignal = { mode: input.mode, signalId: input.signalId, symbol: normalizedSymbol, st`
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
**R4a forward reads** of insertData (reader: arm changed, first sink)
  - server/core/rtb/ready_to_buy_service.ts:3048 `signal = await storage.upsertRtbSignal(insertData);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/ready_to_buy_service.ts:3054 throw `throw error;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3115 return `return signal;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:3116 fallthrough to function end `` · ARM: ___ · R6: ___

## X4.2#1 server/services/rtb-retirement-ask.ts:58
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function readRetirementAsk @ server/services/rtb-retirement-ask.ts:39
site: `const tick = getLatestEquityTick(signal.symbol);`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/rtb-retirement-ask.ts:79 `await resolveEntryYardstick(signal.symbol, cfg.trailingSpreadWindowSnaps)` → try server/services/rtb-retirement-ask.ts:43, catch server/services/rtb-retirement-ask.ts:88 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:29 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/signal-orchestrator.ts:400 await · try server/services/signal-orchestrator.ts:399, catch server/services/signal-orchestrator.ts:402 · LANDS: ___
  - server/services/rtb-refresh-service.ts:27 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/rtb-refresh-service.ts:523 await · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-retirement-ask.test.ts:37 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-rtb-retirement-ask.test.ts:52 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-retirement-ask.test.ts:96 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-retirement-ask.test.ts:118 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-retirement-ask.test.ts:124 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-retirement-ask.test.ts:127 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-retirement-ask.test.ts:128 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of tick (reader: arm changed, first sink)
  - server/services/rtb-retirement-ask.ts:59 `if (!tick || !tick.raw) return { ok: false, reason: 'xstock_no_tick' };` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:59 `if (!tick || !tick.raw) return { ok: false, reason: 'xstock_no_tick' };` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:60 `if (tick.observed === false) return { ok: false, reason: 'xstock_cold_mark' };` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:61 `const sides = xstockTransactableSides(tick.raw);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:63 `if (!(tick.raw.askQty !== null && tick.raw.askQty > 0)) return { ok: false, reason: 'xstock_ask_qty_absent' };` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:63 `if (!(tick.raw.askQty !== null && tick.raw.askQty > 0)) return { ok: false, reason: 'xstock_ask_qty_absent' };` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:64 `const ageMs = nowMs - tick.tsMs;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:69 `const ceiling = computeStalenessCeiling( { currentPrice: tick.price, stopPrice: Number.isFinite(signal.stopPri` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/rtb-retirement-ask.ts:59 return `return { ok: false, reason: 'xstock_no_tick' };` · ARM: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:60 return `return { ok: false, reason: 'xstock_cold_mark' };` · ARM: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:62 return `return { ok: false, reason: 'xstock_not_two_sided' };` · ARM: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:63 return `return { ok: false, reason: 'xstock_ask_qty_absent' };` · ARM: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:76 return `return { ok: false, reason: 'xstock_stale' };` · ARM: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:80 return `return { ok: false, reason: `xstock_yardstick_${yardstick.basis}` };` · ARM: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:82 return `return { ok: false, reason: 'xstock_implausible_spread' };` · ARM: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:84 return `return { ok: true, ask: sides.ask, bid: sides.bid, ageMs, basis: 'xstock_equities_tick', readAtMs: nowMs, ceil` · ARM: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:87 return `return { ok: false, reason: 'class_unsupported' };` · ARM: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:90 return `return { ok: false, reason: `read_error:${err instanceof Error ? err.message.slice(0, 80) : 'unknown'}` };` · ARM: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:92 fallthrough to function end `` · ARM: ___ · R6: ___

## X4.3#1 server/services/active-execution-engine.ts:3551
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `const _ceiling = computeStalenessCeiling( { currentPrice: _eqTick.price, stopPrice: position.stopLoss ? parseF`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:3327 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:3326, catch server/services/active-execution-engine.ts:3328 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3334 `await this._outageCycleTransition(openPositions, positionsReadFailed)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3534 `await this._recordPriceSkip(position, 'equity_age_knob_missing')` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3540 `await this._recordPriceSkip(position, 'equity_tick_missing')` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of _ceiling (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:3567 `const _allowMs = Math.min(_coldMaxMs, _ceiling.ceilingMs);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3587 `await this._recordPriceSkip(position, 'equity_tick_stale_cold_unobserved', `no update since subscribe, ≥${Math` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3597 `if (_eqAge > _ceiling.ceilingMs) { console.warn(`[P19-B8.5e][EQUITY_MARK] ${position.symbol}: mark is ${Math.r` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3598 `console.warn(`[P19-B8.5e][EQUITY_MARK] ${position.symbol}: mark is ${Math.round(_eqAge / 1000)}s old, ceiling ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3598 `console.warn(`[P19-B8.5e][EQUITY_MARK] ${position.symbol}: mark is ${Math.round(_eqAge / 1000)}s old, ceiling ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3598 `console.warn(`[P19-B8.5e][EQUITY_MARK] ${position.symbol}: mark is ${Math.round(_eqAge / 1000)}s old, ceiling ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3598 `console.warn(`[P19-B8.5e][EQUITY_MARK] ${position.symbol}: mark is ${Math.round(_eqAge / 1000)}s old, ceiling ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3598 `console.warn(`[P19-B8.5e][EQUITY_MARK] ${position.symbol}: mark is ${Math.round(_eqAge / 1000)}s old, ceiling ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3605 `const staleReason = _ceiling.floorBoundNearStop ? 'equity_tick_stale_floor_bound_near_stop' : `equity_tick_sta` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3605 `const staleReason = _ceiling.floorBoundNearStop ? 'equity_tick_stale_floor_bound_near_stop' : `equity_tick_sta` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3611 `await this._recordPriceSkip(position, staleReason, // The two numbers Langston asked for, so the alert reader ` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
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

## X4.3#2 server/services/rtb-retirement-ask.ts:66
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function readRetirementAsk @ server/services/rtb-retirement-ask.ts:39
site: `const sigma = getCachedSigma(signal.symbol, readXstockSigmaCacheConfig());`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/rtb-retirement-ask.ts:79 `await resolveEntryYardstick(signal.symbol, cfg.trailingSpreadWindowSnaps)` → try server/services/rtb-retirement-ask.ts:43, catch server/services/rtb-retirement-ask.ts:88 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:29 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/signal-orchestrator.ts:400 await · try server/services/signal-orchestrator.ts:399, catch server/services/signal-orchestrator.ts:402 · LANDS: ___
  - server/services/rtb-refresh-service.ts:27 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/rtb-refresh-service.ts:523 await · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-retirement-ask.test.ts:37 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-rtb-retirement-ask.test.ts:52 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-retirement-ask.test.ts:96 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-retirement-ask.test.ts:118 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-retirement-ask.test.ts:124 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-retirement-ask.test.ts:127 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-retirement-ask.test.ts:128 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of sigma (reader: arm changed, first sink)
  - server/services/rtb-retirement-ask.ts:71 `const ceiling = computeStalenessCeiling( { currentPrice: tick.price, stopPrice: Number.isFinite(signal.stopPri` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:72 `const ceiling = computeStalenessCeiling( { currentPrice: tick.price, stopPrice: Number.isFinite(signal.stopPri` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/rtb-retirement-ask.ts:76 return `return { ok: false, reason: 'xstock_stale' };` · ARM: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:80 return `return { ok: false, reason: `xstock_yardstick_${yardstick.basis}` };` · ARM: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:82 return `return { ok: false, reason: 'xstock_implausible_spread' };` · ARM: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:84 return `return { ok: true, ask: sides.ask, bid: sides.bid, ageMs, basis: 'xstock_equities_tick', readAtMs: nowMs, ceil` · ARM: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:87 return `return { ok: false, reason: 'class_unsupported' };` · ARM: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:90 return `return { ok: false, reason: `read_error:${err instanceof Error ? err.message.slice(0, 80) : 'unknown'}` };` · ARM: ___ · R6: ___
  - server/services/rtb-retirement-ask.ts:92 fallthrough to function end `` · ARM: ___ · R6: ___

## X4.6#1 server/services/active-execution-engine.ts:8079
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `if (_openClass === 'xstock_spot') { const _live = await evaluateXstockPriceLiveness(signal.symbol); if (!_live`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:7700 `await checkGuardrailRisk(this.mode, tradeCandidate)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7744 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → try server/services/active-execution-engine.ts:7743, catch server/services/active-execution-engine.ts:7755 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8054 `await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:8197 `await validatePaperOrderWithVenue({ symbol: signal.symbol, quantity, limitPrice: _b72cLimit, addOrder: (p) => ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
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
**R4a forward reads** of _live, console, rtbMetricsService, _openClass (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8119 `console.log(`[P19-B7.2c][MARKETABLE_TAKER_FALLBACK:${this.mode}] ${signal.symbol} (${_openClass}): maker limit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8119 `console.log(`[P19-B7.2c][MARKETABLE_TAKER_FALLBACK:${this.mode}] ${signal.symbol} (${_openClass}): maker limit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8121 `console.log(`[P19-B7.2c][MAKER_MARKETABLE_DROPPED:${this.mode}] ${signal.symbol} (${_openClass}): maker limit ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8121 `console.log(`[P19-B7.2c][MAKER_MARKETABLE_DROPPED:${this.mode}] ${signal.symbol} (${_openClass}): maker limit ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8122 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'MAKER_MARKETABLE_DROPPED', 'maker limit ma` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8131 `console.log(`[8a-P3][MAKER_RESTED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_b` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8131 `console.log(`[8a-P3][MAKER_RESTED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_b` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8167 `const _sizeLimits = resolveVenueSizeLimits(signal.symbol, _openClass);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8180 `console.error( `[PaperExecution:${this.mode}][VPG_SIZE_REJECT] ${signal.symbol} qty=${quantity} @ ${signal.ent` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8185 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'VALIDATE_REJECTED', 'VPG: rounded size bel` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8204 `console.error(`[PaperExecution:${this.mode}][VALIDATE_REJECTED] ${signal.symbol} venue said no: ${_venueCheck.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8205 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'VALIDATE_REJECTED', `venue validate reject` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8209 `rtbMetricsService.recordValidateSkipped(signal.symbol, _venueCheck.detail);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8247 `const _ewKey = { exchange: '*', assetClass: _openClass, strategy: '*', regime: '*' };` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8250 `_feInputs = this._resolveFillEconInputs(signal, _openClass);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8253 `console.error(`[B-ENTRY-GATE][SETTINGS_UNRESOLVED:${this.mode}] ${signal.symbol}/${signal.strategy} (${_openCl` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8253 `console.error(`[B-ENTRY-GATE][SETTINGS_UNRESOLVED:${this.mode}] ${signal.symbol}/${signal.strategy} (${_openCl` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8254 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_ECONOMICS', why);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8259 `entryFee = _b72cLimit * quantity * getFrictionForAssetClass(_openClass).feeRateMaker;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8266 `console.error(`[B-ENTRY-GATE][MAKER_GEOMETRY][REFUSED:${this.mode}] ${signal.symbol} strategy=${signal.strateg` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8267 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_GEOMETRY', _mg);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8273 `await this._archiveFrictionCoverageShadow(signal, _openClass, 'maker', _b72cLimit, signal.stopPrice, signal.ta` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8275 `return await this._refuseFillEconomics(signal, _openClass, 'maker', _b72cLimit, _feM, _fillEconRec);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8283 `_entryFloor = getPerClassTargetGate(_openClass, signal.strategy).minRR;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8293 `recordDepthGateBlock(_openClass, _consumption.reason);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8294 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'CONSUMPTION_FRESHNESS', _consumption.reaso` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8295 `console.warn( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_BLOCK] symbol=${signal.symbol} class=${_openClass} ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8296 `console.warn( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_BLOCK] symbol=${signal.symbol} class=${_openClass} ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8303 `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8304 `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8318 `const _openFillPromise = this.orderPlacer.openOrder({ symbol: signal.symbol, side: 'buy', quantity, intendedPr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8320 `console.log( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_PASS] symbol=${signal.symbol} class=${_openClass} ` ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8321 `console.log( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_PASS] symbol=${signal.symbol} class=${_openClass} ` ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8329 `console.error(`[B-SYMBOL-CLASS-IDENTITY][OPEN][FEE_UNPRICED] ${signal.symbol} class=${_openClass} — skipping t` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8329 `console.error(`[B-SYMBOL-CLASS-IDENTITY][OPEN][FEE_UNPRICED] ${signal.symbol} class=${_openClass} — skipping t` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8330 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FEE_UNPRICED', _why);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8334 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_REJECTED] ${signal.symbol} reason=${_openFill.reason} —` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8335 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill rejected: ${_openFil` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8340 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_NONFILLED] ${signal.symbol} status=${_openFill.status} ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8341 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill non-filled status=${` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8350 `console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8354 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_ZERO] ${signal.symbol} filledQty=0 — skipping`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8355 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', 'filled quantity = 0');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8359 `if (this.mode === 'paper' && _openClass === 'xstock_spot') { paperXstockEntryFill = { method: 'taker', filledA` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8379 `if (_openClass === 'xstock_spot') { const _rbTick = resolveVenueGrid(normalizeToInternalSymbol(signal.symbol) ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8380 `const _rbTick = resolveVenueGrid(normalizeToInternalSymbol(signal.symbol) || signal.symbol, _openClass).tick ?` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8396 `console.warn(`[#1250][LEVEL_SPEC_INCONSISTENT] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.inconsi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8399 `console.warn(`[#1250][LEVEL_SPEC_MALFORMED] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.malformed.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8422 `await this._archiveFrictionCoverageShadow(signal, _openClass, 'taker', actualEntryPrice, _carriedStop, _carrie` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8438 `console.log(`[ENTRY_GEOMETRY][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} arm=${_` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8438 `console.log(`[ENTRY_GEOMETRY][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} arm=${_` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8444 `console.error(`[ENTRY_GEOMETRY][REFUSED] ${signal.symbol} strategy=${signal.strategy} fill=${actualEntryPrice}` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8445 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_GEOMETRY', _geom);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8449 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8456 `console.error(`[ENTRY_GEOMETRY][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? archErr.message` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8462 `console.log(`[B-ENTRY-GATE][CHEAPER_FLOOR][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openC` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8462 `console.log(`[B-ENTRY-GATE][CHEAPER_FLOOR][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openC` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8465 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][REFUSED] ${signal.symbol} strategy=${signal.strategy} class=${_ope` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8465 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][REFUSED] ${signal.symbol} strategy=${signal.strategy} class=${_ope` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8466 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_WINDOW', _ewRefusal);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8470 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8476 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? arc` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8483 `if (_levelRefusal === null && _openClass === 'xstock_spot' && !validateStopDistance(actualEntryPrice, _carried` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8487 `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8491 `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8496 `console.log(` Quantity: ${quantity.toFixed(4)}, Position Value: $${positionValue.toFixed(2)}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8497 `console.log(` Entry Slippage: $${totalSlippage.toFixed(2)}, Entry Fee: $${entryFee.toFixed(2)}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8500 `console.log(`[27.F.14.B][ActiveEngine] order_computed {symbol:"${signal.symbol}", quantity:${quantity.toFixed(` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8532 `console.log(`[I7-PM-FOCUS][DUP_GUARD_BLOCK] symbol=${signal.symbol} existingCount=${existingCount} action="ski` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8557 `console.warn(`[P19-B6.5d][ARCH] TCL-reject signal-eval archive SKIPPED for ${signal.symbol} — unclassifiable (` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8560 `console.warn(`[B70][ARCH] TCL-reject signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70Err.me` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8562 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `duplicate position (existi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8568 `console.log(`[AJ10.3][TRADE_CREATE_START] symbol=${signal.symbol} | strategy=${signal.strategy} | qty=${quanti` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8590 `console.log(`[10.3] Trade Execute: ${signal.symbol} | Type=${signalType} | Pattern=${patternType || 'N/A'} | S` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8630 `console.error('[B-SYMBOL-CLASS-IDENTITY][TRADE][STAMP_MISSING] ' + signal.symbol + ' — no valid asset-class st` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8631 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'STAMP_MISSING', 'no valid asset-class stam` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8671 `console.error(`[B8.2][ratio-stamp] stamp failed (open proceeds, NULLs recorded): ${stampErr?.message}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8678 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENGINE_STOPPING', reason);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8766 `console.log(`[AJ10.3][TRADE_RECORD_OK] tradeId=${trade.id} | symbol=${signal.symbol}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8787 `console.log(`[I10-VOLUME] Using FX5 volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volume` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8795 `console.log(`[I10-VOLUME] Using pool volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volum` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8802 `console.log(`[I10-VOLUME] Using Kraken fallback for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${v` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8804 `console.warn(`[I10-VOLUME] Failed to get volume for ${signal.symbol}:`, volError);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8863 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8933 `console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position race (dedup-return)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8937 `console.error(`[DUP-OPEN-RACE][${this.mode}] failed to delete orphaned record ${trade.id}: ${delErr?.message}`` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8940 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `lost concurrent position r` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8946 `const paperSpotRest = this.mode === 'paper' && _b72cPendingMaker && (_openClass === 'crypto_spot' || _openClas` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8946 `const paperSpotRest = this.mode === 'paper' && _b72cPendingMaker && (_openClass === 'crypto_spot' || _openClas` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8948 `const makerReceipt = paperSpotRest ? ` | makerAuditVersion=1 | makerAuditRole=pending_maker | mode=paper | ass` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9006 `console.warn(`[B70][ARCH] paper-open admit signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9016 `console.log(`[8.8.3-I6-FIX][WS_SUB_NEW] newSymbol=${signal.symbol} | action=subscribe`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9017 `console.log(`[KrakenWS] Subscribed to ${signal.symbol} for real-time price updates`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9019 `console.warn(`[8.8.3-I6-FIX][WS_SUB_FAILED] symbol=${signal.symbol} error=${wsSubError}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9020 `console.warn(`[KrakenWS] Failed to subscribe to ${signal.symbol} (REST fallback active):`, wsSubError);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9042 `console.error('[AJ19-B] Error logging open event:', aj19bErr);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9064 `console.log(`[PaperExecution:${this.mode}] Simulated trade opened: ${signal.symbol} (Trade ID: ${trade.id})`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9070 `console.log(`[8.8.3-I][RTB_CONSUMED] Signal ${consumedSignal.id} consumed for ${signal.symbol}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9073 `console.warn(`[8.8.3-I][RTB_CONSUMED] Failed to consume signal for ${signal.symbol}:`, consumeError);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9077 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9091 `rtbMetricsService.recordOpen(signal.symbol, signal.strategy);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9112 `console.log(`[DB] trade_insert_ok {tradeId:${trade.id}, symbol:${signal.symbol}}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9137 `console.warn(`[B-BALANCE-SESSION-PAIRING][AUDIT_MONEY_HELD_NULL] ${signal.symbol}: ${e.reason}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9146 `_openedAudit = { ..._openedAudit, portfolioValue: portfolioValue === null ? null : portfolioValue.toString(), ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9147 `_openedAudit = { ..._openedAudit, portfolioValue: portfolioValue === null ? null : portfolioValue.toString(), ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9164 `console.error(`[OPEN][POST_OPEN_THROW] ${signal.symbol} tradeId=${_openedTradeId}: ${err?.message ?? err}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9168 `console.error(`[DB] trade_insert_err {symbol:${signal.symbol}, error:${err.message}}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9172 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'TRADE_INSERT_ERROR', err?.message || 'trad` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:8086 return `return { opened: false, stage: 'LIVENESS_GATE', reason: _live.reason, stageKind: _live.kind, audit: readXstock` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8123 return `return { opened: false, stage: 'MAKER_MARKETABLE_DROPPED', reason: 'maker marketable at placement; policy forb` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8187 return `return { opened: false, stage: 'VALIDATE_REJECTED', reason: 'VPG: rounded size below venue minimum' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8206 return `return { opened: false, stage: 'VALIDATE_REJECTED', reason: `venue validate rejected: ${_venueCheck.detail}` }` · ARM: ___ · R6: ___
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

## X4.7#1 server/services/active-execution-engine.ts:3528
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `_msCfg = readXstockMarkStalenessConfig();`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:3327 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:3326, catch server/services/active-execution-engine.ts:3328 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3334 `await this._outageCycleTransition(openPositions, positionsReadFailed)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of _msCfg (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:3555 `const _ceiling = computeStalenessCeiling( { currentPrice: _eqTick.price, stopPrice: position.stopLoss ? parseF` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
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

## X4.8#1 server/services/active-execution-engine.ts:3635
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `withoutPrice++;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:3327 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:3326, catch server/services/active-execution-engine.ts:3328 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3334 `await this._outageCycleTransition(openPositions, positionsReadFailed)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3534 `await this._recordPriceSkip(position, 'equity_age_knob_missing')` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3540 `await this._recordPriceSkip(position, 'equity_tick_missing')` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3586 `await this._recordPriceSkip(position, 'equity_tick_stale_cold_unobserved', `no update since subscribe, ≥${Math` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3607 `await this._recordPriceSkip(position, staleReason, // The two numbers Langston asked for, so the alert reader ` → try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of withoutPrice (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:3779 `withoutPrice++;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3788 `withoutPrice++;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3881 `withoutPrice++;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4117 `withoutPrice++;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4172 `withoutPrice++;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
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

## X4.8#2 server/services/active-execution-engine.ts:3782
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `this.observePendingMaker(position, attempt, 'upstream_refusal', false, 'book_state_yield_refused');`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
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

## X4.9#1 server/core/trading/exit-trigger.ts:76
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function selectExitTrigger @ server/core/trading/exit-trigger.ts:69
site: `if (!input.arm.armed) { // ⛔ A missing off-reason is a caller bug (pre-audit A10: every unarmed xStock path se`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/vts-runner.ts:106 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/vts-runner.ts:4115 value used · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:4921 value used · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:754 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:5058 value used · none to function boundary · LANDS: ___
  - server/tests/unit/b-price-side-8a-p1-exit-fence.test.ts:21 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-price-side-8a-p1-exit-fence.test.ts:135 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-price-side-8a-p1-exit-fence.test.ts:136 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-price-side-8a-p1-exit-fence.test.ts:154 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-price-side-8a-p1-exit-fence.test.ts:155 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-price-side-8a-p1-exit-fence.test.ts:156 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-price-side-8a-p1-exit-fence.test.ts:157 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-vts-no-decision-valve.test.ts:27 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-vts-no-decision-valve.test.ts:69 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-xstock-bid-trigger-reland-inc4b.test.ts:23 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-xstock-bid-trigger-reland-inc4b.test.ts:69 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-xstock-bid-trigger-reland-inc4b.test.ts:73 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-xstock-bid-trigger-reland-inc4b.test.ts:107 value used [test] · none to function boundary · LANDS: ___
**R4a forward reads** of off, input (reader: arm changed, first sink)
  - server/core/trading/exit-trigger.ts:85 `return usable(input.bid) ? { price: input.bid, basis: 'bid', reason: 'ok' } : { price: null, basis: 'none', re` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/trading/exit-trigger.ts:86 `return usable(input.bid) ? { price: input.bid, basis: 'bid', reason: 'ok' } : { price: null, basis: 'none', re` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/trading/exit-trigger.ts:87 `return usable(input.bid) ? { price: input.bid, basis: 'bid', reason: 'ok' } : { price: null, basis: 'none', re` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/trading/exit-trigger.ts:90 `return input.otherClass === 'mark' ? { price: input.mark, basis: 'mark', reason: 'class_mark' } : { price: nul` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/trading/exit-trigger.ts:91 `return input.otherClass === 'mark' ? { price: input.mark, basis: 'mark', reason: 'class_mark' } : { price: nul` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/trading/exit-trigger.ts:81 throw `throw new Error(`selectExitTrigger: an unarmed xStock trigger must name its off-reason, got ${String(off)}`);` · ARM: ___ · R6: ___
  - server/core/trading/exit-trigger.ts:83 return `return { price: input.mark, basis: 'mark', reason: off };` · ARM: ___ · R6: ___
  - server/core/trading/exit-trigger.ts:85 return `return usable(input.bid) ? { price: input.bid, basis: 'bid', reason: 'ok' } : { price: null, basis: 'none', re` · ARM: ___ · R6: ___
  - server/core/trading/exit-trigger.ts:90 return `return input.otherClass === 'mark' ? { price: input.mark, basis: 'mark', reason: 'class_mark' } : { price: nul` · ARM: ___ · R6: ___
  - server/core/trading/exit-trigger.ts:94 fallthrough to function end `` · ARM: ___ · R6: ___

## X4.11#1 server/services/active-execution-engine.ts:5895
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const guardedClose = this.mode === 'paper' && position.assetClass === 'xstock_spot';`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:5890 `await storage.getActiveOpenPosition(this.mode, positionId)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:5904 `await this._refuseUnresolvedRecord(position, `the position has no valid asset class (${String((position as { a` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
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
**R4a forward reads** of guardedClose (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:5896 `if (guardedClose && position.state !== 'open') return;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6006 `if (!policy || !guardedClose || _isFlatten) return;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6211 `if (!guardedClose) this._closeRefusalStreak.delete(positionId);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6214 `if (guardedClose && !await storage.getActiveOpenPosition('paper', positionId)) return;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6237 `if (!guardedClose && _fromRecord.length) await this._warnEntryCostFromRecord(position, trade.id, _fromRecord);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6625 `if (guardedClose) { guardedSlotCountBefore = (await storage.getActiveOpenPositions(this.mode)).length; const r` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6703 `if ((!guardedClose || committedGuardedClose) && _lsAcc) { _ladderShadow.delete(position.id); }` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6709 `if (!guardedClose || committedGuardedClose) { const _accC = this._riMissAcc.get(position.id); if (_accC && _ac` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6810 `if (!guardedClose) await storage.deleteActiveOpenPosition(this.mode, positionId);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:5896 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5905 return `return;` · ARM: ___ · R6: ___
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

## X4.11#2 server/services/active-execution-engine.ts:6006
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `if (!policy || !guardedClose || _isFlatten) return;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:5890 `await storage.getActiveOpenPosition(this.mode, positionId)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of policy, guardedClose, _isFlatten (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:6009 `const grade = gradePaperXstockExitQuote( options.paperXstockExitQuote, position, policy.maxAgeMs, nowMonoMs, i` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6015 `if (episode.count === 1 || episode.count === policy.refusalLogCap) { console.warn(`[#961][RAW_EXIT_HELD] pos=$` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6036 `const _closeSnap: DepthSnapshot | null = _outageCap ? outageCaptureDepthSnapshot(_outageCap, performance.now()` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6046 `console.warn(`[B-XSTOCK-BID-TRIGGER-RELAND][CLOSE_FILL] ${position.symbol} pos=${positionId} newest row CROSSE` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6048 `if (!_isFlatten && _closeSnap?.verdict && (_closeSnap.verdict.bid !== 'ok' || _closeSnap.verdict.ask !== 'ok')` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6050 `await this._countCloseRefusal(position, _closeContract, `depth_verdict_${_closeSnap.verdict.bid}_${_closeSnap.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6072 `_closeFill = await this.orderPlacer.closeOrder({ symbol: position.symbol, side: 'sell', quantity, requestedPri` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6077 `await this._countCloseRefusal(position, _closeContract, CLOSE_REFUSAL_FEE_UNPRICED, false, _isFlatten);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6101 `await this._countCloseRefusal(position, _closeContract, _closeFill.status === 'rejected' ? (_closeFill.code ??` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6155 `_fillArm = _isFlatten ? 'flatten_walk' : 'walk';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6181 `_fillArm = _isFlatten ? 'flatten_walk' : 'walk_stale';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6182 `if (_vouch && !_vouch.vouched) { _fillArm = 'walk_witness_unvouched'; console.warn(`[B-CRYPTO-FEED-WATCHDOG][W` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6211 `if (!guardedClose) this._closeRefusalStreak.delete(positionId);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6214 `if (guardedClose && !await storage.getActiveOpenPosition('paper', positionId)) return;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6237 `if (!guardedClose && _fromRecord.length) await this._warnEntryCostFromRecord(position, trade.id, _fromRecord);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6625 `if (guardedClose) { guardedSlotCountBefore = (await storage.getActiveOpenPositions(this.mode)).length; const r` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6703 `if ((!guardedClose || committedGuardedClose) && _lsAcc) { _ladderShadow.delete(position.id); }` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6709 `if (!guardedClose || committedGuardedClose) { const _accC = this._riMissAcc.get(position.id); if (_accC && _ac` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6810 `if (!guardedClose) await storage.deleteActiveOpenPosition(this.mode, positionId);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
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

## X4.11#3 server/services/active-execution-engine.ts:6013
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `episode.count++;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:5890 `await storage.getActiveOpenPosition(this.mode, positionId)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of episode (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:6014 `this.xstockReplayRefusals.set(positionId, episode);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6015 `if (episode.count === 1 || episode.count === policy.refusalLogCap) { console.warn(`[#961][RAW_EXIT_HELD] pos=$` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6015 `if (episode.count === 1 || episode.count === policy.refusalLogCap) { console.warn(`[#961][RAW_EXIT_HELD] pos=$` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6016 `console.warn(`[#961][RAW_EXIT_HELD] pos=${positionId} symbol=${position.symbol} reason=${grade.reason} attempt` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6016 `console.warn(`[#961][RAW_EXIT_HELD] pos=${positionId} symbol=${position.symbol} reason=${grade.reason} attempt` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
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

## X4.11#4 server/services/active-execution-engine.ts:6084
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_fillBookWarmth = _w.kind;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:5890 `await storage.getActiveOpenPosition(this.mode, positionId)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5990 `await this._countCloseRefusal(position, null, CLOSE_REFUSAL_FEE_UNPRICED, false, _isFlatten)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6000 `await resolveFillDepthGateConfig(_closeClass)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6003 `await resolveCloseFillContractConfig(_closeClass)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6036 `await getDepthSnapshot(position.symbol, _closeClass, { allowLastTwoSided: _isFlatten })` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6050 `await this._countCloseRefusal(position, _closeContract, `depth_verdict_${_closeSnap.verdict.bid}_${_closeSnap.` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6063 `await this.orderPlacer.closeOrder({ symbol: position.symbol, side: 'sell', quantity, requestedPrice: exitPrice` → try server/services/active-execution-engine.ts:6062, catch server/services/active-execution-engine.ts:6074 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6075 `throw feeErr;` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6077 `await this._countCloseRefusal(position, _closeContract, CLOSE_REFUSAL_FEE_UNPRICED, false, _isFlatten)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of _fillBookWarmth (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:6193 `console.warn(`[B-FEED-MISMATCH-FIX][CLOSE_REFUSED] ${position.symbol} pos=${positionId} warmth=${_fillBookWarm` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6202 `console.log(`[B-EXIT-BOOK-AGE-STAMP][FILL_DEPTH_AGE] symbol=${position.symbol} class=${_closeClass} ageMs=${_f` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6575 `const close = { // F-G-2 OBJ-0: the shadow arm's record rides from the position onto the closed row so the // ` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:6092 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6102 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6195 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6214 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6216 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6235 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6628 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6644 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6964 fallthrough to function end `` · ARM: ___ · R6: ___

## X4.11#5 server/services/active-execution-engine.ts:6214
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `if (guardedClose && !await storage.getActiveOpenPosition('paper', positionId)) return;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:5890 `await storage.getActiveOpenPosition(this.mode, positionId)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of storage, guardedClose, positionId (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:6237 `if (!guardedClose && _fromRecord.length) await this._warnEntryCostFromRecord(position, trade.id, _fromRecord);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6625 `if (guardedClose) { guardedSlotCountBefore = (await storage.getActiveOpenPositions(this.mode)).length; const r` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6626 `guardedSlotCountBefore = (await storage.getActiveOpenPositions(this.mode)).length;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6627 `const result = await storage.closePaperXstockTrade(trade, position, close);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6630 `if (this.xstockExitReplayPolicy) this.endXstockExitReplayHold(positionId, 'closed');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6633 `this._closeRefusalStreak.delete(positionId);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6638 `_persistedTrade = await storage.updateClosedTrade(this.mode, trade.id, close);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6643 `console.warn(`[B-DB-UNREACHABLE-POSTURE][CLOSE_ALREADY_BOOKED:${this.mode}] ${position.symbol} pos=${positionI` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6655 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: positionId, eventType: 'positio` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6657 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: positionId, eventType: 'positio` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6657 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: positionId, eventType: 'positio` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6703 `if ((!guardedClose || committedGuardedClose) && _lsAcc) { _ladderShadow.delete(position.id); }` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6709 `if (!guardedClose || committedGuardedClose) { const _accC = this._riMissAcc.get(position.id); if (_accC && _ac` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6789 `const slotCountBefore = guardedSlotCountBefore ?? (await storage.getActiveOpenPositions(this.mode)).length;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6810 `if (!guardedClose) await storage.deleteActiveOpenPosition(this.mode, positionId);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6810 `if (!guardedClose) await storage.deleteActiveOpenPosition(this.mode, positionId);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6810 `if (!guardedClose) await storage.deleteActiveOpenPosition(this.mode, positionId);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6812 `console.log(`[AJ19-B][DELETE_SUCCESS] positionId=${positionId} | symbol=${position.symbol}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6833 `console.error(`[AJ19-B][DELETE_FAILED] positionId=${positionId} | symbol=${position.symbol} | error=${deleteEr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6837 `const slotCountAfter = (await storage.getActiveOpenPositions(this.mode)).length;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6860 `await aj19bDiagnostic.logClose({ tradeId: trade.id, positionId: positionId, symbol: position.symbol, closeReas` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6860 `await aj19bDiagnostic.logClose({ tradeId: trade.id, positionId: positionId, symbol: position.symbol, closeReas` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:6214 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6216 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6235 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6628 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6644 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6964 fallthrough to function end `` · ARM: ___ · R6: ___

## X4.11#6 server/services/active-execution-engine.ts:6628
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `if (!result.committed) return;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:5890 `await storage.getActiveOpenPosition(this.mode, positionId)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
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
  - server/services/active-execution-engine.ts:6453 `await import('./trailing-exit-controller.js')` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6626 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6627 `await storage.closePaperXstockTrade(trade, position, close)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of result (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:6632 `_persistedTrade = result.trade;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:6628 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6644 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6964 fallthrough to function end `` · ARM: ___ · R6: ___

## N1#1 server/services/fx5-scanner.ts:706
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `if (isPassiveLearningMode) { const vtsQuantRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/fx5-scanner.ts:658 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'active_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:692 `await Promise.race([earlyContextPromise, earlyContextTimeout])` → try server/services/fx5-scanner.ts:691, catch server/services/fx5-scanner.ts:693 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/fx5-scanner.ts:716 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: patternFilterPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:750 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:782 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:803 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: strongTrendFilterPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:821 `await collectAdaptiveBatch( this.krakenService, filters, mode, { passiveLearning: isPassiveLearningMode, // Di` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:860 `await Promise.race([activeTradesPromise, activeTradesTimeout]).catch(err => { console.error(`[FX5Scanner][R9.3` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:895 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:894, catch server/services/fx5-scanner.ts:917 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:935 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:934, catch server/services/fx5-scanner.ts:956 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1697 `await updateStage3Cache(mode, { scanCycleId, cycleStartTimestamp, cycleEndTimestamp, krakenUniverseSize, evalu` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1719 `await emitStage3Events(mode, breakdown, { evaluatedSymbols, survivedSymbols })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/fx5-scanner.ts:581 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:586 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:621 await · try server/services/fx5-scanner.ts:620, catch server/services/fx5-scanner.ts:623 · LANDS: ___
**R4a forward reads** of vtsQuantRow, storage, Object, console, isPassiveLearningMode (reader: arm changed, first sink)
  - server/services/fx5-scanner.ts:715 `const patternFilterPath = isPassiveLearningMode ? 'vts_pattern' : 'active_pattern';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:716 `const patternDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: patternFi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:722 `console.error(`[B54][CRITICAL] Pattern filter DB row missing for '${patternFilterPath}'. Pattern path DISABLED` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:745 `console.log(`[19G][FX5] Pattern global filters from DB (${patternFilterPath}):`, activePatternGlobalFilters);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:748 `const quantFilterPath = isPassiveLearningMode ? 'vts_quant' : 'active_quant';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:749 `const quantDbRow = isPassiveLearningMode ? await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot',` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:750 `const quantDbRow = isPassiveLearningMode ? await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot',` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:754 `console.error(`[B54][CRITICAL] Quant filter DB row missing for '${quantFilterPath}'. Quant IMF thresholds unav` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:765 `console.error('[BATCH34][CONFIG_MISSING] No DB row found for pattern filter path. Pattern IMF filtering will b` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:781 `const familyPath = isPassiveLearningMode ? `vts_${family}` : `active_${family}`;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:782 `const familyRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath }` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:785 `console.error(`[BATCH34][CONFIG_MISSING] No DB row found for family filter path '${familyPath}' \u2014 family ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:795 `console.log(`[22][FX5] Family filter '${familyPath}': LQ>=${familyImfThresholds[family]!.LQ_MIN} VN<=${familyI` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:802 `const strongTrendFilterPath = isPassiveLearningMode ? 'vts_strong_trend' : 'active_strong_trend';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:803 `const strongTrendDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: stron` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:814 `console.log(`[B63.3][FX5] strong_trend globals loaded from '${strongTrendFilterPath}': minVolume=${strongTrend` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:816 `console.warn(`[B63.3][FX5] strong_trend filter DB row missing for '${strongTrendFilterPath}' — DBS-aware pre-g` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:826 `const batchResult: BatchResult = await collectAdaptiveBatch( this.krakenService, filters, mode, { passiveLearn` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:845 `console.log(`[FX5Scanner][R9.3.HF-7][${mode}] Batch complete, getting active trades...`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:849 `console.log( `[11.4C-R2][AdaptiveScan] Cycle Summary -> ` + `Scanned=${evaluatedCount} | Survivors=${eligibleC` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:856 `const activeTradesPromise = storage.getActiveTrades(mode);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:865 `console.log(`[FX5Scanner][R9.3.HF-7][${mode}] Active trades: ${activePoolCount}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:921 `console.log(`[Batch18G][OHLC] Pre-fetched ${ohlcDataMap.size}/${survivors.length} survivors`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:960 `console.log(`[19F][PATTERN_OHLC] Pre-fetched OHLC for ${patternOhlcFetched}/${patternGlobalSurvivorsForOhlc.le` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:966 `console.error(`[B54][CRITICAL] Missing lqMin or vnMax in active_quant DB row — cannot run scan. lqMin=${filter` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1141 `console.log(`[8.6.7][DEBUG] FX5 scan complete - survivors.length=${classifiedSurvivors.length}, eligibleCount=` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1146 `console.log(`[FX5Scanner][11.4H.4][${mode}] Engine active: ${isEngineActive} (reused from earlyContext)`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1160 `console.log(`[FX5Scanner][P19-B6.5b][#320][${mode}] master engine ACTIVE but crypto_spot gated OFF → active po` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1232 `console.log(`[19F][PATTERN_IMF] Computed IMF metrics for ${patternOnlyClassified.length} pattern-only pairs (n` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1278 `console.log(`[19F][PATTERN_POOL] Pattern pool: ${patternPoolSurvivors.length}/${patternGlobalSurvivors.length}` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1314 `console.error(`[B54][CRITICAL] Family '${family}' thresholds null (DB row missing) — entire family skipped fro` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1355 `console.log(`[22][FX5] Family '${family}' IMF: ${passed} passed / ${evaluated} evaluated (LQ=${failedLQ} VN=${` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1362 `for (const survivors of Object.values(familyPoolSurvivors)) { for (const s of survivors) { if (!familyQualifie` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1384 `console.log(`[43][FILTER] ${familyRejectedCount}/${classifiedSurvivors.length} quant pairs rejected by all fam` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1390 `const benchmarkCount = Object.values(familyPoolSurvivors).reduce((sum, arr) => sum + arr.filter((s: any) => s.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1393 `console.log(`[11.4H.2][BENCHMARK] ${benchmarkCountUnique} unique benchmark pairs (${benchmarkCount} fan-out en` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1398 `console.log(`[43][IMF] Family-qualified survivors: ${familyQualifiedUnion.length}/${classifiedSurvivors.length` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1400 `const totalFamilySurvivors = Object.values(familyPoolSurvivors).reduce((sum, arr) => sum + arr.length, 0);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1401 `console.log(`[43][ScanFlow] Global: ${classifiedSurvivors.length} | Family-qualified (unique): ${familyQualifi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1409 `console.log(`[REB 2.8.7][ActivePool] Pool populated: added=${poolStats.added}, updated=${poolStats.updated}, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1427 `console.log(`[14.5][PATTERN_POOL] Pattern pool populated: added=${patternStats.added}, skipped=${patternStats.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1432 `console.log(`[REB 2.8.7][ActivePool] Engine stopped - pool cleared (passive learning mode). IMF metrics preser` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1443 `const aggFamilyFailedLQ = Object.values(familyImfDiagnostics).reduce((s, d) => s + d.failedLQ, 0);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1444 `const aggFamilyFailedVN = Object.values(familyImfDiagnostics).reduce((s, d) => s + d.failedVN, 0);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1445 `const aggFamilyFailedDI = Object.values(familyImfDiagnostics).reduce((s, d) => s + d.failedDI, 0);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1478 `const scanDiag: ScanDiagnostics = { timestamp: new Date().toISOString(), mode, totalPairsScanned: evaluatedCou` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1557 `console.log(`[19H][DIAG] Scan diagnostics stored: quant=${scanDiag.quant.survivors} pattern=${scanDiag.pattern` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1603 `console.log(`[19G_VN_HF2][VTS] Merging ${patternOnlyImfSurvivors.length} pattern-only IMF survivors into VTS b` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1627 `for (const [family, survivors] of Object.entries(familyPoolSurvivors)) { for (const sv of survivors) { if (!sy` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1650 `console.error(`[37][FX5] ${s.symbol} passed quant filters but has no family path -- CONFIG_MISSING`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1667 `console.error(`[37][FX5] ${s.symbol} fallback pair has no family -- CONFIG_MISSING, skipping`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1673 `console.log(`[19F][VTS_PARITY] ${bothPoolsCount.count} pairs duplicated in both quant+pattern pools for VTS pa` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1681 `console.log(`[B62][BENCHMARK] ${b62BenchmarkCount} benchmark pairs INCLUDED in VTS batch (previously excluded ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1768 `console.log(`\n╔═══ [REB 2.8.15] Early-Cycle Diagnostic (Cycle ${cycleNumber}) ═══`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1769 `console.log(`║ Mode: ${mode.toUpperCase()}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1770 `console.log(`║ Cycle ID: ${scanCycleId}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1771 `console.log(`║ Engine Active: ${isEngineActive}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1772 `console.log(`╠═══ THIS CYCLE ═══`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1773 `console.log(`║ Batch Composition: Ideal=${idealCount}, Rotational=${rotationalCount} (11.4C.1)`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1774 `console.log(`║ Evaluated: ${evaluatedCount}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1775 `console.log(`║ Survivors (Eligible): ${eligibleCount}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1776 `console.log(`╠═══ 24H CUMULATIVE ═══`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1777 `console.log(`║ Total Cycles: ${summary24h.totalCycles}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1778 `console.log(`║ Total Evaluated (24h): ${summary24h.totalEvaluated}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1779 `console.log(`║ Unique Evaluated (24h): ${summary24h.uniqueEvaluated}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1780 `console.log(`║ Total Survived (24h): ${summary24h.totalSurvived}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1781 `console.log(`║ Unique Survived (24h): ${summary24h.uniqueSurvived}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1782 `console.log(`║ Ratio (Unique/Total Eval): ${summary24h.totalEvaluated > 0 ? ((summary24h.uniqueEvaluated / sum` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1783 `console.log(`╠═══ ACTIVE POOL ═══`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1784 `console.log(`║ Pool Size (deduped, non-expired): ${activeFilteredPoolEntries.length}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1785 `console.log(`║ Pool ≤ Unique Survived: ${activeFilteredPoolEntries.length <= summary24h.uniqueSurvived ? '✅ PA` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1786 `console.log(`╚═══════════════════════════════════════════════\n`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1789 `console.log(`[FX5Scanner][${mode}] ✅ Scan complete (evaluated=${evaluatedCount}, eligible=${eligibleCount})`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1794 `console.log(`[11.4H.3][SpreadAudit][${mode}] Spread sample from ${eligibleCount} survivors:`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1798 `console.log(` ${surv.symbol}: spread=${(spread * 100).toFixed(4)}%`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1807 `console.error(`[FX5Scanner][${mode}] Scan error:`, error);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/fx5-scanner.ts:787 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:892 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:967 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1292 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1317 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1329 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1331 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1342 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1343 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1344 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1805 return `return scanResult;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1808 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1810 fallthrough to function end `` · ARM: ___ · R6: ___

## N2#1 server/services/fx5-scanner.ts:782
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const familyRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath }`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/fx5-scanner.ts:658 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'active_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:692 `await Promise.race([earlyContextPromise, earlyContextTimeout])` → try server/services/fx5-scanner.ts:691, catch server/services/fx5-scanner.ts:693 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:707 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:716 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: patternFilterPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:750 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/fx5-scanner.ts:803 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: strongTrendFilterPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:821 `await collectAdaptiveBatch( this.krakenService, filters, mode, { passiveLearning: isPassiveLearningMode, // Di` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:860 `await Promise.race([activeTradesPromise, activeTradesTimeout]).catch(err => { console.error(`[FX5Scanner][R9.3` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:895 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:894, catch server/services/fx5-scanner.ts:917 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:935 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:934, catch server/services/fx5-scanner.ts:956 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1697 `await updateStage3Cache(mode, { scanCycleId, cycleStartTimestamp, cycleEndTimestamp, krakenUniverseSize, evalu` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1719 `await emitStage3Events(mode, breakdown, { evaluatedSymbols, survivedSymbols })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/fx5-scanner.ts:581 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:586 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:621 await · try server/services/fx5-scanner.ts:620, catch server/services/fx5-scanner.ts:623 · LANDS: ___
**R4a forward reads** of familyRow, storage (reader: arm changed, first sink)
  - server/services/fx5-scanner.ts:783 `familyDbRows[family] = familyRow;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:784 `if (!familyRow) { console.error(`[BATCH34][CONFIG_MISSING] No DB row found for family filter path '${familyPat` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:790 `familyImfThresholds[family] = { LQ_MIN: parseFloat(familyRow.lqMin!), VN_MAX: parseFloat(familyRow.vnMax!), DI` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:791 `familyImfThresholds[family] = { LQ_MIN: parseFloat(familyRow.lqMin!), VN_MAX: parseFloat(familyRow.vnMax!), DI` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:792 `familyImfThresholds[family] = { LQ_MIN: parseFloat(familyRow.lqMin!), VN_MAX: parseFloat(familyRow.vnMax!), DI` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:793 `familyImfThresholds[family] = { LQ_MIN: parseFloat(familyRow.lqMin!), VN_MAX: parseFloat(familyRow.vnMax!), DI` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:803 `const strongTrendDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: stron` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:856 `const activeTradesPromise = storage.getActiveTrades(mode);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/fx5-scanner.ts:787 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:892 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:967 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1292 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1317 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1329 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1331 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1342 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1343 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1344 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1805 return `return scanResult;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1808 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1810 fallthrough to function end `` · ARM: ___ · R6: ___

## N3#1 server/services/fx5-scanner.ts:892
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `if (s.volume24h == null || s.dailyRange == null) continue;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/fx5-scanner.ts:895 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:894, catch server/services/fx5-scanner.ts:917 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:935 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:934, catch server/services/fx5-scanner.ts:956 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1697 `await updateStage3Cache(mode, { scanCycleId, cycleStartTimestamp, cycleEndTimestamp, krakenUniverseSize, evalu` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1719 `await emitStage3Events(mode, breakdown, { evaluatedSymbols, survivedSymbols })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/fx5-scanner.ts:581 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:586 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:621 await · try server/services/fx5-scanner.ts:620, catch server/services/fx5-scanner.ts:623 · LANDS: ___
**R4a forward reads** of s (reader: arm changed, first sink)
  - server/services/fx5-scanner.ts:893 `const sym = normalizeToInternalSymbol(s.symbol);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1289 `for (const s of patternGlobalSurvivors) { const normalizedSym = normalizeToInternalSymbol(s.symbol); const cla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1290 `const normalizedSym = normalizeToInternalSymbol(s.symbol);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1322 `for (const s of classifiedSurvivors) { // B63: Exclusive routing. Pairs with |DBS|>=0.35 AND positive DBS rout` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1326 `const pairDbs = (s as any).dbsScore ?? 0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1335 `const lq = s.LQ ?? 0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1336 `const vn = s.VolNoise ?? 1;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1337 `const di = s.DI ?? 50;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1342 `if (isEngineActive) capturePreFilterReject({ mode: tradingModeToRunMode(mode), symbol: s.symbol, exchange: 'kr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1343 `if (isEngineActive) capturePreFilterReject({ mode: tradingModeToRunMode(mode), symbol: s.symbol, exchange: 'kr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1344 `if (isEngineActive) capturePreFilterReject({ mode: tradingModeToRunMode(mode), symbol: s.symbol, exchange: 'kr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1347 `survivors.push(s);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1363 `for (const s of survivors) { if (!familyQualifiedSymbolSet.has(s.symbol)) { familyQualifiedSymbolSet.add(s.sym` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1364 `if (!familyQualifiedSymbolSet.has(s.symbol)) { familyQualifiedSymbolSet.add(s.symbol); familyQualifiedUnion.pu` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1365 `familyQualifiedSymbolSet.add(s.symbol);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1366 `familyQualifiedUnion.push(s);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1634 `for (const s of vtsFilteredSurvivors) { const inQuant = quantSymbols.has(s.symbol); const inPattern = patternS` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1635 `const inQuant = quantSymbols.has(s.symbol);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1636 `const inPattern = patternSymbolSet.has(s.symbol);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1638 `const pairDbs = (s as any).dbsScore ?? 0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1643 `const families = symbolFamilyMap.get(s.symbol);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1646 `taggedVtsSurvivors.push({ ...s, sourcePool: `quant-${family}` });` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1650 `console.error(`[37][FX5] ${s.symbol} passed quant filters but has no family path -- CONFIG_MISSING`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1655 `taggedVtsSurvivors.push({ ...s, sourcePool: 'pattern' });` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1661 `const families = symbolFamilyMap.get(s.symbol);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1664 `taggedVtsSurvivors.push({ ...s, sourcePool: `quant-${family}` });` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1667 `console.error(`[37][FX5] ${s.symbol} fallback pair has no family -- CONFIG_MISSING, skipping`);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/fx5-scanner.ts:892 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:967 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1292 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1317 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1329 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1331 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1342 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1343 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1344 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1805 return `return scanResult;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1808 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1810 fallthrough to function end `` · ARM: ___ · R6: ___

## N5#1 server/services/fx5-scanner.ts:1019
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/fx5-scanner.ts:979
site: `let spread = 0.001;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - COULD NOT ENUMERATE: anonymous function: no name to search; the reader names its caller
**R4a forward reads** of spread (reader: arm changed, first sink)
  - server/services/fx5-scanner.ts:1024 `spread = (ask - bid) / bid;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1027 `spread = s.spread > 1 ? s.spread / 100 : s.spread;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1033 `spread = bap / 100;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1038 `setCostMetrics('crypto_spot', normalizedSymbol, { spread });` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/fx5-scanner.ts:1112 return `return { ...s, symbol: normalizedSymbol, // Directive 11.4H: Use normalized symbol volumeClass, volumeUSD, LQ,` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1137 fallthrough to function end `` · ARM: ___ · R6: ___

## N6#1 server/services/fx5-scanner.ts:1065
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/fx5-scanner.ts:979
site: `if (VolNoise > 2 || VolNoise < 0 || !Number.isFinite(VolNoise)) { console.warn(`[11.7H][VN] Out-of-range VN=${`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - COULD NOT ENUMERATE: anonymous function: no name to search; the reader names its caller
**R4a forward reads** of Number, console, VolNoise (reader: arm changed, first sink)
  - server/services/fx5-scanner.ts:1098 `console.warn(`[B63][DBS_FAIL] ${normalizedSymbol}: fallback DBS compute threw — leaving at 0`, err);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1104 `console.log(`[9.1][FX5] ${s.symbol} LQ=${LQ.toFixed(1)} DI=${DI.toFixed(1)} VN=${VolNoise.toFixed(2)} σ=${Sigm` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1104 `console.log(`[9.1][FX5] ${s.symbol} LQ=${LQ.toFixed(1)} DI=${DI.toFixed(1)} VN=${VolNoise.toFixed(2)} σ=${Sigm` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1109 `console.log(`[9.1][FILTER] Excluding ${s.symbol} - LQ=${LQ.toFixed(1)}, VN=${VolNoise.toFixed(2)} (threshold: ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1109 `console.log(`[9.1][FILTER] Excluding ${s.symbol} - LQ=${LQ.toFixed(1)}, VN=${VolNoise.toFixed(2)} (threshold: ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1119 `return { ...s, symbol: normalizedSymbol, // Directive 11.4H: Use normalized symbol volumeClass, volumeUSD, LQ,` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/fx5-scanner.ts:1112 return `return { ...s, symbol: normalizedSymbol, // Directive 11.4H: Use normalized symbol volumeClass, volumeUSD, LQ,` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1137 fallthrough to function end `` · ARM: ___ · R6: ___

## N6#2 server/services/fx5-scanner.ts:1197
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/fx5-scanner.ts:1187
site: `let VolNoise = ohlcPrices.length > 0 ? calculateVolNoise(ohlcPrices) : 0.6;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - COULD NOT ENUMERATE: anonymous function: no name to search; the reader names its caller
**R4a forward reads** of VolNoise (reader: arm changed, first sink)
  - server/services/fx5-scanner.ts:1198 `if (VolNoise > 2 || VolNoise < 0 || !Number.isFinite(VolNoise)) VolNoise = 0.6;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1198 `if (VolNoise > 2 || VolNoise < 0 || !Number.isFinite(VolNoise)) VolNoise = 0.6;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1198 `if (VolNoise > 2 || VolNoise < 0 || !Number.isFinite(VolNoise)) VolNoise = 0.6;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1198 `if (VolNoise > 2 || VolNoise < 0 || !Number.isFinite(VolNoise)) VolNoise = 0.6;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1226 `console.log(`[19F][PATTERN_IMF] Computing IMF for pattern-only pair ${normalizedSymbol}: LQ=${LQ.toFixed(1)} V` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1228 `return { ...s, symbol: normalizedSymbol, LQ, VolNoise, DI, volumeUSD, dbsScore, dbsCategory, dbsSlope, atr: at` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/fx5-scanner.ts:1228 return `return { ...s, symbol: normalizedSymbol, LQ, VolNoise, DI, volumeUSD, dbsScore, dbsCategory, dbsSlope, atr: at` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1229 fallthrough to function end `` · ARM: ___ · R6: ___

## N9#1 server/services/signal-orchestrator.ts:2315
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `scanOutcome = 'no_system_context';`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
  - server/services/signal-orchestrator.ts:2724 `await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizingContext, evaluation,` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:490 .catch · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:495 await · none to function boundary · LANDS: ___
**R4a forward reads** of scanOutcome (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2327 `scanOutcome = 'no_filters';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2342 `scanOutcome = 'empty_fx5';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2385 `scanOutcome = 'no_engine_owner';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2408 `scanOutcome = 'money_held_unavailable';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2778 `scanOutcome = 'error';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2781 `endEntryGateScan(entryGateScan, scanOutcome);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2318 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2330 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2344 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2387 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2407 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2410 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2469 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2557 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2609 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2611 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2624 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2626 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2651 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2670 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · ARM: ___ · R6: ___

## N9#2 server/services/signal-orchestrator.ts:2327
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `scanOutcome = 'no_filters';`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:2313 `await storage.getSystemContext(this.mode)` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2325 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:2334 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS, filterPath: 'active_quant` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2352 `await import('../config/canonical-regime-strategy-map.js')` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2399 `await storage.getGuardrailsV2({ mode: this.mode })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2405 `await getMoneyHeld(this.mode)` → try server/services/signal-orchestrator.ts:2404, catch server/services/signal-orchestrator.ts:2406 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2445 `await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamilies, STRATEGY_FA` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2484 `await this.onSignalCallback(signal)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2518 `await this.onSignalCallback(hybridSignal as any)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2556 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2724 `await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizingContext, evaluation,` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:490 .catch · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:495 await · none to function boundary · LANDS: ___
**R4a forward reads** of scanOutcome (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2342 `scanOutcome = 'empty_fx5';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2385 `scanOutcome = 'no_engine_owner';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2408 `scanOutcome = 'money_held_unavailable';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2778 `scanOutcome = 'error';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2781 `endEntryGateScan(entryGateScan, scanOutcome);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2330 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2344 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2387 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2407 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2410 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2469 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2557 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2609 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2611 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2624 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2626 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2651 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2670 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · ARM: ___ · R6: ___

## N9#3 server/services/signal-orchestrator.ts:2385
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `scanOutcome = 'no_engine_owner';`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:2313 `await storage.getSystemContext(this.mode)` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2325 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2334 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS, filterPath: 'active_quant` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2352 `await import('../config/canonical-regime-strategy-map.js')` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:2399 `await storage.getGuardrailsV2({ mode: this.mode })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2405 `await getMoneyHeld(this.mode)` → try server/services/signal-orchestrator.ts:2404, catch server/services/signal-orchestrator.ts:2406 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2445 `await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamilies, STRATEGY_FA` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2484 `await this.onSignalCallback(signal)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2518 `await this.onSignalCallback(hybridSignal as any)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2556 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2724 `await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizingContext, evaluation,` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:490 .catch · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:495 await · none to function boundary · LANDS: ___
**R4a forward reads** of scanOutcome (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2408 `scanOutcome = 'money_held_unavailable';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2778 `scanOutcome = 'error';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2781 `endEntryGateScan(entryGateScan, scanOutcome);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2387 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2407 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2410 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2469 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2557 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2609 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2611 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2624 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2626 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2651 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2670 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · ARM: ___ · R6: ___

