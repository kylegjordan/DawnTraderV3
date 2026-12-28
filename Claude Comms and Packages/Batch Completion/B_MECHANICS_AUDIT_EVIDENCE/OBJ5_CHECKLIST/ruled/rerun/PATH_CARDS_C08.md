# Path cards · C08 · 24 anchors · exits 294 · R4a reads 346 · R4b uses 0

## X4.1#1 server/core/rtb/ready_to_buy_service.ts:3011
absent input: volume24h · asset class xStock (crypto arm noted)
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function queueSQESignal @ server/core/rtb/ready_to_buy_service.ts:2738
site: `const insertData: InsertRtbSignal = { mode: input.mode, signalId: input.signalId, symbol: normalizedSymbol, st`
R4a list: of insertData
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/rtb/ready_to_buy_service.ts:3054 throw `throw error;` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:3115 return `return signal;` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:3116 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/rtb/ready_to_buy_service.ts:3048 `signal = await storage.upsertRtbSignal(insertData);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X4.2#1 server/services/rtb-retirement-ask.ts:58
absent input: ask (tick / book) · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function readRetirementAsk @ server/services/rtb-retirement-ask.ts:39
site: `const tick = getLatestEquityTick(signal.symbol);`
R4a list: of tick
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/rtb-retirement-ask.ts:59 return `return { ok: false, reason: 'xstock_no_tick' };` · CLASS: ___ · R6: ___
  - E2 server/services/rtb-retirement-ask.ts:60 return `return { ok: false, reason: 'xstock_cold_mark' };` · CLASS: ___ · R6: ___
  - E3 server/services/rtb-retirement-ask.ts:62 return `return { ok: false, reason: 'xstock_not_two_sided' };` · CLASS: ___ · R6: ___
  - E4 server/services/rtb-retirement-ask.ts:63 return `return { ok: false, reason: 'xstock_ask_qty_absent' };` · CLASS: ___ · R6: ___
  - E5 server/services/rtb-retirement-ask.ts:76 return `return { ok: false, reason: 'xstock_stale' };` · CLASS: ___ · R6: ___
  - E6 server/services/rtb-retirement-ask.ts:80 return `return { ok: false, reason: `xstock_yardstick_${yardstick.basis}` };` · CLASS: ___ · R6: ___
  - E7 server/services/rtb-retirement-ask.ts:82 return `return { ok: false, reason: 'xstock_implausible_spread' };` · CLASS: ___ · R6: ___
  - E8 server/services/rtb-retirement-ask.ts:84 return `return { ok: true, ask: sides.ask, bid: sides.bid, ageMs, basis: 'xstock_equities_tick', readAtMs: nowMs, ceil` · CLASS: ___ · R6: ___
  - E9 server/services/rtb-retirement-ask.ts:87 return `return { ok: false, reason: 'class_unsupported' };` · CLASS: ___ · R6: ___
  - E10 server/services/rtb-retirement-ask.ts:90 return `return { ok: false, reason: `read_error:${err instanceof Error ? err.message.slice(0, 80) : 'unknown'}` };` · CLASS: ___ · R6: ___
  - E11 server/services/rtb-retirement-ask.ts:92 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/rtb-retirement-ask.ts:59 `if (!tick || !tick.raw) return { ok: false, reason: 'xstock_no_tick' };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/rtb-retirement-ask.ts:59 `if (!tick || !tick.raw) return { ok: false, reason: 'xstock_no_tick' };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/rtb-retirement-ask.ts:60 `if (tick.observed === false) return { ok: false, reason: 'xstock_cold_mark' };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/rtb-retirement-ask.ts:61 `const sides = xstockTransactableSides(tick.raw);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/rtb-retirement-ask.ts:63 `if (!(tick.raw.askQty !== null && tick.raw.askQty > 0)) return { ok: false, reason: 'xstock_ask_qty_absent' };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/rtb-retirement-ask.ts:63 `if (!(tick.raw.askQty !== null && tick.raw.askQty > 0)) return { ok: false, reason: 'xstock_ask_qty_absent' };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/rtb-retirement-ask.ts:64 `const ageMs = nowMs - tick.tsMs;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/rtb-retirement-ask.ts:69 `const ceiling = computeStalenessCeiling( { currentPrice: tick.price, stopPrice: Number.isFinite(signal.stopPri` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X4.3#1 server/services/active-execution-engine.ts:3551
absent input: sigma · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `const _ceiling = computeStalenessCeiling( { currentPrice: _eqTick.price, stopPrice: position.stopLoss ? parseF`
R4a list: of _ceiling
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:3575 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:3588 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:3612 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:3637 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:3784 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:3808 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:3946 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:4120 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:4175 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:4207 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:4214 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:4504 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:4538 continue `continue;` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:4570 continue `continue;` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:4598 continue `continue;` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:4616 continue `continue;` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:4623 continue `continue;` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:4628 continue `continue;` · CLASS: ___ · R6: ___
  - E19 server/services/active-execution-engine.ts:4638 continue `continue;` · CLASS: ___ · R6: ___
  - E20 server/services/active-execution-engine.ts:4645 continue `continue;` · CLASS: ___ · R6: ___
  - E21 server/services/active-execution-engine.ts:4651 continue `continue;` · CLASS: ___ · R6: ___
  - E22 server/services/active-execution-engine.ts:4671 continue `continue;` · CLASS: ___ · R6: ___
  - E23 server/services/active-execution-engine.ts:4676 continue `continue;` · CLASS: ___ · R6: ___
  - E24 server/services/active-execution-engine.ts:4681 continue `continue;` · CLASS: ___ · R6: ___
  - E25 server/services/active-execution-engine.ts:4782 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:3567 `const _allowMs = Math.min(_coldMaxMs, _ceiling.ceilingMs);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:3587 `await this._recordPriceSkip(position, 'equity_tick_stale_cold_unobserved', `no update since subscribe, ≥${Math` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:3597 `if (_eqAge > _ceiling.ceilingMs) { console.warn(`[P19-B8.5e][EQUITY_MARK] ${position.symbol}: mark is ${Math.r` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:3598 `console.warn(`[P19-B8.5e][EQUITY_MARK] ${position.symbol}: mark is ${Math.round(_eqAge / 1000)}s old, ceiling ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:3598 `console.warn(`[P19-B8.5e][EQUITY_MARK] ${position.symbol}: mark is ${Math.round(_eqAge / 1000)}s old, ceiling ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:3598 `console.warn(`[P19-B8.5e][EQUITY_MARK] ${position.symbol}: mark is ${Math.round(_eqAge / 1000)}s old, ceiling ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:3598 `console.warn(`[P19-B8.5e][EQUITY_MARK] ${position.symbol}: mark is ${Math.round(_eqAge / 1000)}s old, ceiling ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:3598 `console.warn(`[P19-B8.5e][EQUITY_MARK] ${position.symbol}: mark is ${Math.round(_eqAge / 1000)}s old, ceiling ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:3605 `const staleReason = _ceiling.floorBoundNearStop ? 'equity_tick_stale_floor_bound_near_stop' : `equity_tick_sta` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:3605 `const staleReason = _ceiling.floorBoundNearStop ? 'equity_tick_stale_floor_bound_near_stop' : `equity_tick_sta` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:3611 `await this._recordPriceSkip(position, staleReason, // The two numbers Langston asked for, so the alert reader ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X4.3#2 server/services/rtb-retirement-ask.ts:66
absent input: sigma · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function readRetirementAsk @ server/services/rtb-retirement-ask.ts:39
site: `const sigma = getCachedSigma(signal.symbol, readXstockSigmaCacheConfig());`
R4a list: of sigma
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/rtb-retirement-ask.ts:76 return `return { ok: false, reason: 'xstock_stale' };` · CLASS: ___ · R6: ___
  - E2 server/services/rtb-retirement-ask.ts:80 return `return { ok: false, reason: `xstock_yardstick_${yardstick.basis}` };` · CLASS: ___ · R6: ___
  - E3 server/services/rtb-retirement-ask.ts:82 return `return { ok: false, reason: 'xstock_implausible_spread' };` · CLASS: ___ · R6: ___
  - E4 server/services/rtb-retirement-ask.ts:84 return `return { ok: true, ask: sides.ask, bid: sides.bid, ageMs, basis: 'xstock_equities_tick', readAtMs: nowMs, ceil` · CLASS: ___ · R6: ___
  - E5 server/services/rtb-retirement-ask.ts:87 return `return { ok: false, reason: 'class_unsupported' };` · CLASS: ___ · R6: ___
  - E6 server/services/rtb-retirement-ask.ts:90 return `return { ok: false, reason: `read_error:${err instanceof Error ? err.message.slice(0, 80) : 'unknown'}` };` · CLASS: ___ · R6: ___
  - E7 server/services/rtb-retirement-ask.ts:92 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/rtb-retirement-ask.ts:71 `const ceiling = computeStalenessCeiling( { currentPrice: tick.price, stopPrice: Number.isFinite(signal.stopPri` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/rtb-retirement-ask.ts:72 `const ceiling = computeStalenessCeiling( { currentPrice: tick.price, stopPrice: Number.isFinite(signal.stopPri` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X4.6#1 server/services/active-execution-engine.ts:8079
absent input: liveness (snapshots / config) · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `if (_openClass === 'xstock_spot') { const _live = await evaluateXstockPriceLiveness(signal.symbol); if (!_live`
R4a list: of _live, console, rtbMetricsService, _openClass
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:8086 return `return { opened: false, stage: 'LIVENESS_GATE', reason: _live.reason, stageKind: _live.kind, audit: readXstock` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:8123 return `return { opened: false, stage: 'MAKER_MARKETABLE_DROPPED', reason: 'maker marketable at placement; policy forb` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:8187 return `return { opened: false, stage: 'VALIDATE_REJECTED', reason: 'VPG: rounded size below venue minimum' };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:8206 return `return { opened: false, stage: 'VALIDATE_REJECTED', reason: `venue validate rejected: ${_venueCheck.detail}` }` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:8255 return `return { opened: false, stage: 'FILL_ECONOMICS', reason: why };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:8268 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _mg, arm: 'maker' };` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:8275 return `return await this._refuseFillEconomics(signal, _openClass, 'maker', _b72cLimit, _feM, _fillEconRec);` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:8300 return `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:8327 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:8331 return `return { opened: false, stage: 'FEE_UNPRICED', reason: _why };` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:8336 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill rejected: ${_openFill.reason ?? 'no fillable boo` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:8342 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill non-filled status=${_openFill.status}` };` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:8356 return `return { opened: false, stage: 'FILL_REJECTED', reason: 'filled quantity = 0' };` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:8458 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _geom, arm: 'taker' };` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:8478 return `return { opened: false, stage: 'ENTRY_WINDOW', reason: _ewRefusal };` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:8487 return `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:8491 return `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:8563 return `return { opened: false, stage: 'DUP_POSITION', reason: `duplicate position (existingCount=${existingCount})` }` · CLASS: ___ · R6: ___
  - E19 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E20 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E21 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E22 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E23 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E24 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E25 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E26 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:8119 `console.log(`[P19-B7.2c][MARKETABLE_TAKER_FALLBACK:${this.mode}] ${signal.symbol} (${_openClass}): maker limit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8119 `console.log(`[P19-B7.2c][MARKETABLE_TAKER_FALLBACK:${this.mode}] ${signal.symbol} (${_openClass}): maker limit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8121 `console.log(`[P19-B7.2c][MAKER_MARKETABLE_DROPPED:${this.mode}] ${signal.symbol} (${_openClass}): maker limit ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8121 `console.log(`[P19-B7.2c][MAKER_MARKETABLE_DROPPED:${this.mode}] ${signal.symbol} (${_openClass}): maker limit ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:8122 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'MAKER_MARKETABLE_DROPPED', 'maker limit ma` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:8131 `console.log(`[8a-P3][MAKER_RESTED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_b` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:8131 `console.log(`[8a-P3][MAKER_RESTED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_b` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:8167 `const _sizeLimits = resolveVenueSizeLimits(signal.symbol, _openClass);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:8180 `console.error( `[PaperExecution:${this.mode}][VPG_SIZE_REJECT] ${signal.symbol} qty=${quantity} @ ${signal.ent` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:8185 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'VALIDATE_REJECTED', 'VPG: rounded size bel` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:8204 `console.error(`[PaperExecution:${this.mode}][VALIDATE_REJECTED] ${signal.symbol} venue said no: ${_venueCheck.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:8205 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'VALIDATE_REJECTED', `venue validate reject` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:8209 `rtbMetricsService.recordValidateSkipped(signal.symbol, _venueCheck.detail);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:8247 `const _ewKey = { exchange: '*', assetClass: _openClass, strategy: '*', regime: '*' };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:8250 `_feInputs = this._resolveFillEconInputs(signal, _openClass);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:8253 `console.error(`[B-ENTRY-GATE][SETTINGS_UNRESOLVED:${this.mode}] ${signal.symbol}/${signal.strategy} (${_openCl` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:8253 `console.error(`[B-ENTRY-GATE][SETTINGS_UNRESOLVED:${this.mode}] ${signal.symbol}/${signal.strategy} (${_openCl` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:8254 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_ECONOMICS', why);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:8259 `entryFee = _b72cLimit * quantity * getFrictionForAssetClass(_openClass).feeRateMaker;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:8266 `console.error(`[B-ENTRY-GATE][MAKER_GEOMETRY][REFUSED:${this.mode}] ${signal.symbol} strategy=${signal.strateg` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:8267 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_GEOMETRY', _mg);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:8273 `await this._archiveFrictionCoverageShadow(signal, _openClass, 'maker', _b72cLimit, signal.stopPrice, signal.ta` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/active-execution-engine.ts:8275 `return await this._refuseFillEconomics(signal, _openClass, 'maker', _b72cLimit, _feM, _fillEconRec);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/active-execution-engine.ts:8283 `_entryFloor = getPerClassTargetGate(_openClass, signal.strategy).minRR;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/active-execution-engine.ts:8293 `recordDepthGateBlock(_openClass, _consumption.reason);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/active-execution-engine.ts:8294 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'CONSUMPTION_FRESHNESS', _consumption.reaso` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/active-execution-engine.ts:8295 `console.warn( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_BLOCK] symbol=${signal.symbol} class=${_openClass} ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/active-execution-engine.ts:8296 `console.warn( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_BLOCK] symbol=${signal.symbol} class=${_openClass} ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/active-execution-engine.ts:8303 `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/active-execution-engine.ts:8304 `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/active-execution-engine.ts:8318 `const _openFillPromise = this.orderPlacer.openOrder({ symbol: signal.symbol, side: 'buy', quantity, intendedPr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/active-execution-engine.ts:8320 `console.log( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_PASS] symbol=${signal.symbol} class=${_openClass} ` ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/active-execution-engine.ts:8321 `console.log( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_PASS] symbol=${signal.symbol} class=${_openClass} ` ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/active-execution-engine.ts:8329 `console.error(`[B-SYMBOL-CLASS-IDENTITY][OPEN][FEE_UNPRICED] ${signal.symbol} class=${_openClass} — skipping t` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/active-execution-engine.ts:8329 `console.error(`[B-SYMBOL-CLASS-IDENTITY][OPEN][FEE_UNPRICED] ${signal.symbol} class=${_openClass} — skipping t` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/active-execution-engine.ts:8330 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FEE_UNPRICED', _why);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/active-execution-engine.ts:8334 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_REJECTED] ${signal.symbol} reason=${_openFill.reason} —` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/active-execution-engine.ts:8335 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill rejected: ${_openFil` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/active-execution-engine.ts:8340 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_NONFILLED] ${signal.symbol} status=${_openFill.status} ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/active-execution-engine.ts:8341 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill non-filled status=${` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/services/active-execution-engine.ts:8350 `console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/services/active-execution-engine.ts:8354 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_ZERO] ${signal.symbol} filledQty=0 — skipping`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/services/active-execution-engine.ts:8355 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', 'filled quantity = 0');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A44 server/services/active-execution-engine.ts:8359 `if (this.mode === 'paper' && _openClass === 'xstock_spot') { paperXstockEntryFill = { method: 'taker', filledA` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A45 server/services/active-execution-engine.ts:8379 `if (_openClass === 'xstock_spot') { const _rbTick = resolveVenueGrid(normalizeToInternalSymbol(signal.symbol) ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A46 server/services/active-execution-engine.ts:8380 `const _rbTick = resolveVenueGrid(normalizeToInternalSymbol(signal.symbol) || signal.symbol, _openClass).tick ?` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A47 server/services/active-execution-engine.ts:8396 `console.warn(`[#1250][LEVEL_SPEC_INCONSISTENT] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.inconsi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A48 server/services/active-execution-engine.ts:8399 `console.warn(`[#1250][LEVEL_SPEC_MALFORMED] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.malformed.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A49 server/services/active-execution-engine.ts:8422 `await this._archiveFrictionCoverageShadow(signal, _openClass, 'taker', actualEntryPrice, _carriedStop, _carrie` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A50 server/services/active-execution-engine.ts:8438 `console.log(`[ENTRY_GEOMETRY][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} arm=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A51 server/services/active-execution-engine.ts:8438 `console.log(`[ENTRY_GEOMETRY][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} arm=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A52 server/services/active-execution-engine.ts:8444 `console.error(`[ENTRY_GEOMETRY][REFUSED] ${signal.symbol} strategy=${signal.strategy} fill=${actualEntryPrice}` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A53 server/services/active-execution-engine.ts:8445 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_GEOMETRY', _geom);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A54 server/services/active-execution-engine.ts:8449 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A55 server/services/active-execution-engine.ts:8456 `console.error(`[ENTRY_GEOMETRY][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? archErr.message` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A56 server/services/active-execution-engine.ts:8462 `console.log(`[B-ENTRY-GATE][CHEAPER_FLOOR][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openC` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A57 server/services/active-execution-engine.ts:8462 `console.log(`[B-ENTRY-GATE][CHEAPER_FLOOR][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openC` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A58 server/services/active-execution-engine.ts:8465 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][REFUSED] ${signal.symbol} strategy=${signal.strategy} class=${_ope` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A59 server/services/active-execution-engine.ts:8465 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][REFUSED] ${signal.symbol} strategy=${signal.strategy} class=${_ope` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A60 server/services/active-execution-engine.ts:8466 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_WINDOW', _ewRefusal);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A61 server/services/active-execution-engine.ts:8470 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A62 server/services/active-execution-engine.ts:8476 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? arc` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A63 server/services/active-execution-engine.ts:8483 `if (_levelRefusal === null && _openClass === 'xstock_spot' && !validateStopDistance(actualEntryPrice, _carried` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A64 server/services/active-execution-engine.ts:8487 `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A65 server/services/active-execution-engine.ts:8491 `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A66 server/services/active-execution-engine.ts:8496 `console.log(` Quantity: ${quantity.toFixed(4)}, Position Value: $${positionValue.toFixed(2)}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A67 server/services/active-execution-engine.ts:8497 `console.log(` Entry Slippage: $${totalSlippage.toFixed(2)}, Entry Fee: $${entryFee.toFixed(2)}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A68 server/services/active-execution-engine.ts:8500 `console.log(`[27.F.14.B][ActiveEngine] order_computed {symbol:"${signal.symbol}", quantity:${quantity.toFixed(` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A69 server/services/active-execution-engine.ts:8532 `console.log(`[I7-PM-FOCUS][DUP_GUARD_BLOCK] symbol=${signal.symbol} existingCount=${existingCount} action="ski` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A70 server/services/active-execution-engine.ts:8557 `console.warn(`[P19-B6.5d][ARCH] TCL-reject signal-eval archive SKIPPED for ${signal.symbol} — unclassifiable (` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A71 server/services/active-execution-engine.ts:8560 `console.warn(`[B70][ARCH] TCL-reject signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70Err.me` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A72 server/services/active-execution-engine.ts:8562 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `duplicate position (existi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A73 server/services/active-execution-engine.ts:8568 `console.log(`[AJ10.3][TRADE_CREATE_START] symbol=${signal.symbol} | strategy=${signal.strategy} | qty=${quanti` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A74 server/services/active-execution-engine.ts:8590 `console.log(`[10.3] Trade Execute: ${signal.symbol} | Type=${signalType} | Pattern=${patternType || 'N/A'} | S` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A75 server/services/active-execution-engine.ts:8630 `console.error('[B-SYMBOL-CLASS-IDENTITY][TRADE][STAMP_MISSING] ' + signal.symbol + ' — no valid asset-class st` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A76 server/services/active-execution-engine.ts:8631 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'STAMP_MISSING', 'no valid asset-class stam` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A77 server/services/active-execution-engine.ts:8671 `console.error(`[B8.2][ratio-stamp] stamp failed (open proceeds, NULLs recorded): ${stampErr?.message}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A78 server/services/active-execution-engine.ts:8678 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENGINE_STOPPING', reason);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A79 server/services/active-execution-engine.ts:8766 `console.log(`[AJ10.3][TRADE_RECORD_OK] tradeId=${trade.id} | symbol=${signal.symbol}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A80 server/services/active-execution-engine.ts:8787 `console.log(`[I10-VOLUME] Using FX5 volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volume` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A81 server/services/active-execution-engine.ts:8795 `console.log(`[I10-VOLUME] Using pool volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volum` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A82 server/services/active-execution-engine.ts:8802 `console.log(`[I10-VOLUME] Using Kraken fallback for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${v` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A83 server/services/active-execution-engine.ts:8804 `console.warn(`[I10-VOLUME] Failed to get volume for ${signal.symbol}:`, volError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A84 server/services/active-execution-engine.ts:8863 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A85 server/services/active-execution-engine.ts:8933 `console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position race (dedup-return)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A86 server/services/active-execution-engine.ts:8937 `console.error(`[DUP-OPEN-RACE][${this.mode}] failed to delete orphaned record ${trade.id}: ${delErr?.message}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A87 server/services/active-execution-engine.ts:8940 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `lost concurrent position r` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A88 server/services/active-execution-engine.ts:8946 `const paperSpotRest = this.mode === 'paper' && _b72cPendingMaker && (_openClass === 'crypto_spot' || _openClas` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A89 server/services/active-execution-engine.ts:8946 `const paperSpotRest = this.mode === 'paper' && _b72cPendingMaker && (_openClass === 'crypto_spot' || _openClas` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A90 server/services/active-execution-engine.ts:8948 `const makerReceipt = paperSpotRest ? ` | makerAuditVersion=1 | makerAuditRole=pending_maker | mode=paper | ass` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A91 server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A92 server/services/active-execution-engine.ts:9006 `console.warn(`[B70][ARCH] paper-open admit signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A93 server/services/active-execution-engine.ts:9016 `console.log(`[8.8.3-I6-FIX][WS_SUB_NEW] newSymbol=${signal.symbol} | action=subscribe`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A94 server/services/active-execution-engine.ts:9017 `console.log(`[KrakenWS] Subscribed to ${signal.symbol} for real-time price updates`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A95 server/services/active-execution-engine.ts:9019 `console.warn(`[8.8.3-I6-FIX][WS_SUB_FAILED] symbol=${signal.symbol} error=${wsSubError}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A96 server/services/active-execution-engine.ts:9020 `console.warn(`[KrakenWS] Failed to subscribe to ${signal.symbol} (REST fallback active):`, wsSubError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A97 server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A98 server/services/active-execution-engine.ts:9042 `console.error('[AJ19-B] Error logging open event:', aj19bErr);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A99 server/services/active-execution-engine.ts:9064 `console.log(`[PaperExecution:${this.mode}] Simulated trade opened: ${signal.symbol} (Trade ID: ${trade.id})`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A100 server/services/active-execution-engine.ts:9070 `console.log(`[8.8.3-I][RTB_CONSUMED] Signal ${consumedSignal.id} consumed for ${signal.symbol}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A101 server/services/active-execution-engine.ts:9073 `console.warn(`[8.8.3-I][RTB_CONSUMED] Failed to consume signal for ${signal.symbol}:`, consumeError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A102 server/services/active-execution-engine.ts:9077 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A103 server/services/active-execution-engine.ts:9091 `rtbMetricsService.recordOpen(signal.symbol, signal.strategy);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A104 server/services/active-execution-engine.ts:9112 `console.log(`[DB] trade_insert_ok {tradeId:${trade.id}, symbol:${signal.symbol}}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A105 server/services/active-execution-engine.ts:9137 `console.warn(`[B-BALANCE-SESSION-PAIRING][AUDIT_MONEY_HELD_NULL] ${signal.symbol}: ${e.reason}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A106 server/services/active-execution-engine.ts:9146 `_openedAudit = { ..._openedAudit, portfolioValue: portfolioValue === null ? null : portfolioValue.toString(), ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A107 server/services/active-execution-engine.ts:9147 `_openedAudit = { ..._openedAudit, portfolioValue: portfolioValue === null ? null : portfolioValue.toString(), ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A108 server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A109 server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A110 server/services/active-execution-engine.ts:9164 `console.error(`[OPEN][POST_OPEN_THROW] ${signal.symbol} tradeId=${_openedTradeId}: ${err?.message ?? err}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A111 server/services/active-execution-engine.ts:9168 `console.error(`[DB] trade_insert_err {symbol:${signal.symbol}, error:${err.message}}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A112 server/services/active-execution-engine.ts:9172 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'TRADE_INSERT_ERROR', err?.message || 'trad` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X4.7#1 server/services/active-execution-engine.ts:3528
absent input: equity mark / staleness knobs · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `_msCfg = readXstockMarkStalenessConfig();`
R4a list: of _msCfg
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:3535 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:3541 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:3575 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:3588 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:3612 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:3637 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:3784 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:3808 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:3946 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:4120 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:4175 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:4207 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:4214 continue `continue;` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:4504 continue `continue;` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:4538 continue `continue;` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:4570 continue `continue;` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:4598 continue `continue;` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:4616 continue `continue;` · CLASS: ___ · R6: ___
  - E19 server/services/active-execution-engine.ts:4623 continue `continue;` · CLASS: ___ · R6: ___
  - E20 server/services/active-execution-engine.ts:4628 continue `continue;` · CLASS: ___ · R6: ___
  - E21 server/services/active-execution-engine.ts:4638 continue `continue;` · CLASS: ___ · R6: ___
  - E22 server/services/active-execution-engine.ts:4645 continue `continue;` · CLASS: ___ · R6: ___
  - E23 server/services/active-execution-engine.ts:4651 continue `continue;` · CLASS: ___ · R6: ___
  - E24 server/services/active-execution-engine.ts:4671 continue `continue;` · CLASS: ___ · R6: ___
  - E25 server/services/active-execution-engine.ts:4676 continue `continue;` · CLASS: ___ · R6: ___
  - E26 server/services/active-execution-engine.ts:4681 continue `continue;` · CLASS: ___ · R6: ___
  - E27 server/services/active-execution-engine.ts:4782 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:3555 `const _ceiling = computeStalenessCeiling( { currentPrice: _eqTick.price, stopPrice: position.stopLoss ? parseF` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X4.8#1 server/services/active-execution-engine.ts:3635
absent input: hollow book / book-state inputs · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `withoutPrice++;`
R4a list: of withoutPrice
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:3637 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:3784 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:3808 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:3946 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:4120 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:4175 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:4207 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:4214 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:4504 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:4538 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:4570 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:4598 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:4616 continue `continue;` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:4623 continue `continue;` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:4628 continue `continue;` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:4638 continue `continue;` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:4645 continue `continue;` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:4651 continue `continue;` · CLASS: ___ · R6: ___
  - E19 server/services/active-execution-engine.ts:4671 continue `continue;` · CLASS: ___ · R6: ___
  - E20 server/services/active-execution-engine.ts:4676 continue `continue;` · CLASS: ___ · R6: ___
  - E21 server/services/active-execution-engine.ts:4681 continue `continue;` · CLASS: ___ · R6: ___
  - E22 server/services/active-execution-engine.ts:4782 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:3779 `withoutPrice++;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:3788 `withoutPrice++;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:3881 `withoutPrice++;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:4117 `withoutPrice++;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:4172 `withoutPrice++;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X4.8#2 server/services/active-execution-engine.ts:3782
absent input: hollow book / book-state inputs · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `this.observePendingMaker(position, attempt, 'upstream_refusal', false, 'book_state_yield_refused');`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:3784 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:3808 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:3946 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:4120 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:4175 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:4207 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:4214 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:4504 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:4538 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:4570 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:4598 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:4616 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:4623 continue `continue;` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:4628 continue `continue;` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:4638 continue `continue;` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:4645 continue `continue;` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:4651 continue `continue;` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:4671 continue `continue;` · CLASS: ___ · R6: ___
  - E19 server/services/active-execution-engine.ts:4676 continue `continue;` · CLASS: ___ · R6: ___
  - E20 server/services/active-execution-engine.ts:4681 continue `continue;` · CLASS: ___ · R6: ___
  - E21 server/services/active-execution-engine.ts:4782 fallthrough to function end `` · CLASS: ___ · R6: ___

## X4.9#1 server/core/trading/exit-trigger.ts:76
absent input: judged bid (and mark) · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function selectExitTrigger @ server/core/trading/exit-trigger.ts:69
site: `if (!input.arm.armed) { // ⛔ A missing off-reason is a caller bug (pre-audit A10: every unarmed xStock path se`
R4a list: of off, input
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/trading/exit-trigger.ts:81 throw `throw new Error(`selectExitTrigger: an unarmed xStock trigger must name its off-reason, got ${String(off)}`);` · CLASS: ___ · R6: ___
  - E2 server/core/trading/exit-trigger.ts:83 return `return { price: input.mark, basis: 'mark', reason: off };` · CLASS: ___ · R6: ___
  - E3 server/core/trading/exit-trigger.ts:85 return `return usable(input.bid) ? { price: input.bid, basis: 'bid', reason: 'ok' } : { price: null, basis: 'none', re` · CLASS: ___ · R6: ___
  - E4 server/core/trading/exit-trigger.ts:90 return `return input.otherClass === 'mark' ? { price: input.mark, basis: 'mark', reason: 'class_mark' } : { price: nul` · CLASS: ___ · R6: ___
  - E5 server/core/trading/exit-trigger.ts:94 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/trading/exit-trigger.ts:85 `return usable(input.bid) ? { price: input.bid, basis: 'bid', reason: 'ok' } : { price: null, basis: 'none', re` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/trading/exit-trigger.ts:86 `return usable(input.bid) ? { price: input.bid, basis: 'bid', reason: 'ok' } : { price: null, basis: 'none', re` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/trading/exit-trigger.ts:87 `return usable(input.bid) ? { price: input.bid, basis: 'bid', reason: 'ok' } : { price: null, basis: 'none', re` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/core/trading/exit-trigger.ts:90 `return input.otherClass === 'mark' ? { price: input.mark, basis: 'mark', reason: 'class_mark' } : { price: nul` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/core/trading/exit-trigger.ts:91 `return input.otherClass === 'mark' ? { price: input.mark, basis: 'mark', reason: 'class_mark' } : { price: nul` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X4.11#1 server/services/active-execution-engine.ts:5895
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const guardedClose = this.mode === 'paper' && position.assetClass === 'xstock_spot';`
R4a list: of guardedClose
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:5896 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:5905 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:5991 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6006 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6018 return `return;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6051 return `return;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:6075 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:6078 return `return;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:6092 return `return;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:6102 return `return;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:6195 return `return;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:5896 `if (guardedClose && position.state !== 'open') return;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:6006 `if (!policy || !guardedClose || _isFlatten) return;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:6211 `if (!guardedClose) this._closeRefusalStreak.delete(positionId);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:6214 `if (guardedClose && !await storage.getActiveOpenPosition('paper', positionId)) return;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:6237 `if (!guardedClose && _fromRecord.length) await this._warnEntryCostFromRecord(position, trade.id, _fromRecord);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:6625 `if (guardedClose) { guardedSlotCountBefore = (await storage.getActiveOpenPositions(this.mode)).length; const r` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:6703 `if ((!guardedClose || committedGuardedClose) && _lsAcc) { _ladderShadow.delete(position.id); }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:6709 `if (!guardedClose || committedGuardedClose) { const _accC = this._riMissAcc.get(position.id); if (_accC && _ac` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:6810 `if (!guardedClose) await storage.deleteActiveOpenPosition(this.mode, positionId);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X4.11#2 server/services/active-execution-engine.ts:6006
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `if (!policy || !guardedClose || _isFlatten) return;`
R4a list: of policy, guardedClose, _isFlatten
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:6006 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6018 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6051 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6075 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6078 return `return;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6092 return `return;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:6102 return `return;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:6195 return `return;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:6009 `const grade = gradePaperXstockExitQuote( options.paperXstockExitQuote, position, policy.maxAgeMs, nowMonoMs, i` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:6015 `if (episode.count === 1 || episode.count === policy.refusalLogCap) { console.warn(`[#961][RAW_EXIT_HELD] pos=$` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:6036 `const _closeSnap: DepthSnapshot | null = _outageCap ? outageCaptureDepthSnapshot(_outageCap, performance.now()` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:6046 `console.warn(`[B-XSTOCK-BID-TRIGGER-RELAND][CLOSE_FILL] ${position.symbol} pos=${positionId} newest row CROSSE` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:6048 `if (!_isFlatten && _closeSnap?.verdict && (_closeSnap.verdict.bid !== 'ok' || _closeSnap.verdict.ask !== 'ok')` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:6050 `await this._countCloseRefusal(position, _closeContract, `depth_verdict_${_closeSnap.verdict.bid}_${_closeSnap.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:6072 `_closeFill = await this.orderPlacer.closeOrder({ symbol: position.symbol, side: 'sell', quantity, requestedPri` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:6077 `await this._countCloseRefusal(position, _closeContract, CLOSE_REFUSAL_FEE_UNPRICED, false, _isFlatten);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:6101 `await this._countCloseRefusal(position, _closeContract, _closeFill.status === 'rejected' ? (_closeFill.code ??` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:6155 `_fillArm = _isFlatten ? 'flatten_walk' : 'walk';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:6181 `_fillArm = _isFlatten ? 'flatten_walk' : 'walk_stale';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:6182 `if (_vouch && !_vouch.vouched) { _fillArm = 'walk_witness_unvouched'; console.warn(`[B-CRYPTO-FEED-WATCHDOG][W` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:6211 `if (!guardedClose) this._closeRefusalStreak.delete(positionId);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:6214 `if (guardedClose && !await storage.getActiveOpenPosition('paper', positionId)) return;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:6237 `if (!guardedClose && _fromRecord.length) await this._warnEntryCostFromRecord(position, trade.id, _fromRecord);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:6625 `if (guardedClose) { guardedSlotCountBefore = (await storage.getActiveOpenPositions(this.mode)).length; const r` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:6703 `if ((!guardedClose || committedGuardedClose) && _lsAcc) { _ladderShadow.delete(position.id); }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:6709 `if (!guardedClose || committedGuardedClose) { const _accC = this._riMissAcc.get(position.id); if (_accC && _ac` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:6810 `if (!guardedClose) await storage.deleteActiveOpenPosition(this.mode, positionId);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X4.11#3 server/services/active-execution-engine.ts:6013
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `episode.count++;`
R4a list: of episode
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:6018 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6051 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6075 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6078 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6092 return `return;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6102 return `return;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:6195 return `return;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:6014 `this.xstockReplayRefusals.set(positionId, episode);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:6015 `if (episode.count === 1 || episode.count === policy.refusalLogCap) { console.warn(`[#961][RAW_EXIT_HELD] pos=$` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:6015 `if (episode.count === 1 || episode.count === policy.refusalLogCap) { console.warn(`[#961][RAW_EXIT_HELD] pos=$` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:6016 `console.warn(`[#961][RAW_EXIT_HELD] pos=${positionId} symbol=${position.symbol} reason=${grade.reason} attempt` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:6016 `console.warn(`[#961][RAW_EXIT_HELD] pos=${positionId} symbol=${position.symbol} reason=${grade.reason} attempt` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X4.11#4 server/services/active-execution-engine.ts:6084
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_fillBookWarmth = _w.kind;`
R4a list: of _fillBookWarmth
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:6092 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6102 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6195 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:6193 `console.warn(`[B-FEED-MISMATCH-FIX][CLOSE_REFUSED] ${position.symbol} pos=${positionId} warmth=${_fillBookWarm` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:6202 `console.log(`[B-EXIT-BOOK-AGE-STAMP][FILL_DEPTH_AGE] symbol=${position.symbol} class=${_closeClass} ageMs=${_f` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:6575 `const close = { // F-G-2 OBJ-0: the shadow arm's record rides from the position onto the closed row so the // ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X4.11#5 server/services/active-execution-engine.ts:6214
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `if (guardedClose && !await storage.getActiveOpenPosition('paper', positionId)) return;`
R4a list: of storage, guardedClose, positionId
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:6237 `if (!guardedClose && _fromRecord.length) await this._warnEntryCostFromRecord(position, trade.id, _fromRecord);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:6625 `if (guardedClose) { guardedSlotCountBefore = (await storage.getActiveOpenPositions(this.mode)).length; const r` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:6626 `guardedSlotCountBefore = (await storage.getActiveOpenPositions(this.mode)).length;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:6627 `const result = await storage.closePaperXstockTrade(trade, position, close);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:6630 `if (this.xstockExitReplayPolicy) this.endXstockExitReplayHold(positionId, 'closed');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:6633 `this._closeRefusalStreak.delete(positionId);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:6638 `_persistedTrade = await storage.updateClosedTrade(this.mode, trade.id, close);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:6643 `console.warn(`[B-DB-UNREACHABLE-POSTURE][CLOSE_ALREADY_BOOKED:${this.mode}] ${position.symbol} pos=${positionI` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:6655 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: positionId, eventType: 'positio` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:6657 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: positionId, eventType: 'positio` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:6657 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: positionId, eventType: 'positio` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:6703 `if ((!guardedClose || committedGuardedClose) && _lsAcc) { _ladderShadow.delete(position.id); }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:6709 `if (!guardedClose || committedGuardedClose) { const _accC = this._riMissAcc.get(position.id); if (_accC && _ac` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:6789 `const slotCountBefore = guardedSlotCountBefore ?? (await storage.getActiveOpenPositions(this.mode)).length;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:6810 `if (!guardedClose) await storage.deleteActiveOpenPosition(this.mode, positionId);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:6810 `if (!guardedClose) await storage.deleteActiveOpenPosition(this.mode, positionId);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:6810 `if (!guardedClose) await storage.deleteActiveOpenPosition(this.mode, positionId);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:6812 `console.log(`[AJ19-B][DELETE_SUCCESS] positionId=${positionId} | symbol=${position.symbol}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:6833 `console.error(`[AJ19-B][DELETE_FAILED] positionId=${positionId} | symbol=${position.symbol} | error=${deleteEr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:6837 `const slotCountAfter = (await storage.getActiveOpenPositions(this.mode)).length;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:6860 `await aj19bDiagnostic.logClose({ tradeId: trade.id, positionId: positionId, symbol: position.symbol, closeReas` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:6860 `await aj19bDiagnostic.logClose({ tradeId: trade.id, positionId: positionId, symbol: position.symbol, closeReas` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X4.11#6 server/services/active-execution-engine.ts:6628
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `if (!result.committed) return;`
R4a list: of result
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:6632 `_persistedTrade = result.trade;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## N1#1 server/services/fx5-scanner.ts:706
absent input: vts_quant row in passive mode · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `if (isPassiveLearningMode) { const vtsQuantRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_`
R4a list: of vtsQuantRow, storage, Object, console, isPassiveLearningMode
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/fx5-scanner.ts:787 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:892 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/fx5-scanner.ts:967 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/services/fx5-scanner.ts:1292 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/fx5-scanner.ts:1317 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/fx5-scanner.ts:1329 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/fx5-scanner.ts:1331 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/fx5-scanner.ts:1342 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/fx5-scanner.ts:1343 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/fx5-scanner.ts:1344 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/fx5-scanner.ts:1805 return `return scanResult;` · CLASS: ___ · R6: ___
  - E12 server/services/fx5-scanner.ts:1808 return `return null;` · CLASS: ___ · R6: ___
  - E13 server/services/fx5-scanner.ts:1810 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/fx5-scanner.ts:715 `const patternFilterPath = isPassiveLearningMode ? 'vts_pattern' : 'active_pattern';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/fx5-scanner.ts:716 `const patternDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: patternFi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/fx5-scanner.ts:722 `console.error(`[B54][CRITICAL] Pattern filter DB row missing for '${patternFilterPath}'. Pattern path DISABLED` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/fx5-scanner.ts:745 `console.log(`[19G][FX5] Pattern global filters from DB (${patternFilterPath}):`, activePatternGlobalFilters);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/fx5-scanner.ts:748 `const quantFilterPath = isPassiveLearningMode ? 'vts_quant' : 'active_quant';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/fx5-scanner.ts:749 `const quantDbRow = isPassiveLearningMode ? await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot',` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/fx5-scanner.ts:750 `const quantDbRow = isPassiveLearningMode ? await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot',` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/fx5-scanner.ts:754 `console.error(`[B54][CRITICAL] Quant filter DB row missing for '${quantFilterPath}'. Quant IMF thresholds unav` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/fx5-scanner.ts:765 `console.error('[BATCH34][CONFIG_MISSING] No DB row found for pattern filter path. Pattern IMF filtering will b` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/fx5-scanner.ts:781 `const familyPath = isPassiveLearningMode ? `vts_${family}` : `active_${family}`;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/fx5-scanner.ts:782 `const familyRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/fx5-scanner.ts:785 `console.error(`[BATCH34][CONFIG_MISSING] No DB row found for family filter path '${familyPath}' \u2014 family ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/fx5-scanner.ts:795 `console.log(`[22][FX5] Family filter '${familyPath}': LQ>=${familyImfThresholds[family]!.LQ_MIN} VN<=${familyI` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/fx5-scanner.ts:802 `const strongTrendFilterPath = isPassiveLearningMode ? 'vts_strong_trend' : 'active_strong_trend';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/fx5-scanner.ts:803 `const strongTrendDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: stron` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/fx5-scanner.ts:814 `console.log(`[B63.3][FX5] strong_trend globals loaded from '${strongTrendFilterPath}': minVolume=${strongTrend` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/fx5-scanner.ts:816 `console.warn(`[B63.3][FX5] strong_trend filter DB row missing for '${strongTrendFilterPath}' — DBS-aware pre-g` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/fx5-scanner.ts:826 `const batchResult: BatchResult = await collectAdaptiveBatch( this.krakenService, filters, mode, { passiveLearn` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/fx5-scanner.ts:845 `console.log(`[FX5Scanner][R9.3.HF-7][${mode}] Batch complete, getting active trades...`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/fx5-scanner.ts:849 `console.log( `[11.4C-R2][AdaptiveScan] Cycle Summary -> ` + `Scanned=${evaluatedCount} | Survivors=${eligibleC` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/fx5-scanner.ts:856 `const activeTradesPromise = storage.getActiveTrades(mode);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/fx5-scanner.ts:865 `console.log(`[FX5Scanner][R9.3.HF-7][${mode}] Active trades: ${activePoolCount}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/fx5-scanner.ts:921 `console.log(`[Batch18G][OHLC] Pre-fetched ${ohlcDataMap.size}/${survivors.length} survivors`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/fx5-scanner.ts:960 `console.log(`[19F][PATTERN_OHLC] Pre-fetched OHLC for ${patternOhlcFetched}/${patternGlobalSurvivorsForOhlc.le` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/fx5-scanner.ts:966 `console.error(`[B54][CRITICAL] Missing lqMin or vnMax in active_quant DB row — cannot run scan. lqMin=${filter` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/fx5-scanner.ts:1141 `console.log(`[8.6.7][DEBUG] FX5 scan complete - survivors.length=${classifiedSurvivors.length}, eligibleCount=` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/fx5-scanner.ts:1146 `console.log(`[FX5Scanner][11.4H.4][${mode}] Engine active: ${isEngineActive} (reused from earlyContext)`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/fx5-scanner.ts:1160 `console.log(`[FX5Scanner][P19-B6.5b][#320][${mode}] master engine ACTIVE but crypto_spot gated OFF → active po` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/fx5-scanner.ts:1232 `console.log(`[19F][PATTERN_IMF] Computed IMF metrics for ${patternOnlyClassified.length} pattern-only pairs (n` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/fx5-scanner.ts:1278 `console.log(`[19F][PATTERN_POOL] Pattern pool: ${patternPoolSurvivors.length}/${patternGlobalSurvivors.length}` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/fx5-scanner.ts:1314 `console.error(`[B54][CRITICAL] Family '${family}' thresholds null (DB row missing) — entire family skipped fro` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/fx5-scanner.ts:1355 `console.log(`[22][FX5] Family '${family}' IMF: ${passed} passed / ${evaluated} evaluated (LQ=${failedLQ} VN=${` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/fx5-scanner.ts:1362 `for (const survivors of Object.values(familyPoolSurvivors)) { for (const s of survivors) { if (!familyQualifie` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/fx5-scanner.ts:1384 `console.log(`[43][FILTER] ${familyRejectedCount}/${classifiedSurvivors.length} quant pairs rejected by all fam` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/fx5-scanner.ts:1390 `const benchmarkCount = Object.values(familyPoolSurvivors).reduce((sum, arr) => sum + arr.filter((s: any) => s.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/fx5-scanner.ts:1393 `console.log(`[11.4H.2][BENCHMARK] ${benchmarkCountUnique} unique benchmark pairs (${benchmarkCount} fan-out en` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/fx5-scanner.ts:1398 `console.log(`[43][IMF] Family-qualified survivors: ${familyQualifiedUnion.length}/${classifiedSurvivors.length` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/fx5-scanner.ts:1400 `const totalFamilySurvivors = Object.values(familyPoolSurvivors).reduce((sum, arr) => sum + arr.length, 0);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/fx5-scanner.ts:1401 `console.log(`[43][ScanFlow] Global: ${classifiedSurvivors.length} | Family-qualified (unique): ${familyQualifi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/fx5-scanner.ts:1409 `console.log(`[REB 2.8.7][ActivePool] Pool populated: added=${poolStats.added}, updated=${poolStats.updated}, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/services/fx5-scanner.ts:1427 `console.log(`[14.5][PATTERN_POOL] Pattern pool populated: added=${patternStats.added}, skipped=${patternStats.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/services/fx5-scanner.ts:1432 `console.log(`[REB 2.8.7][ActivePool] Engine stopped - pool cleared (passive learning mode). IMF metrics preser` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/services/fx5-scanner.ts:1443 `const aggFamilyFailedLQ = Object.values(familyImfDiagnostics).reduce((s, d) => s + d.failedLQ, 0);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A44 server/services/fx5-scanner.ts:1444 `const aggFamilyFailedVN = Object.values(familyImfDiagnostics).reduce((s, d) => s + d.failedVN, 0);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A45 server/services/fx5-scanner.ts:1445 `const aggFamilyFailedDI = Object.values(familyImfDiagnostics).reduce((s, d) => s + d.failedDI, 0);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A46 server/services/fx5-scanner.ts:1478 `const scanDiag: ScanDiagnostics = { timestamp: new Date().toISOString(), mode, totalPairsScanned: evaluatedCou` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A47 server/services/fx5-scanner.ts:1557 `console.log(`[19H][DIAG] Scan diagnostics stored: quant=${scanDiag.quant.survivors} pattern=${scanDiag.pattern` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A48 server/services/fx5-scanner.ts:1603 `console.log(`[19G_VN_HF2][VTS] Merging ${patternOnlyImfSurvivors.length} pattern-only IMF survivors into VTS b` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A49 server/services/fx5-scanner.ts:1627 `for (const [family, survivors] of Object.entries(familyPoolSurvivors)) { for (const sv of survivors) { if (!sy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A50 server/services/fx5-scanner.ts:1650 `console.error(`[37][FX5] ${s.symbol} passed quant filters but has no family path -- CONFIG_MISSING`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A51 server/services/fx5-scanner.ts:1667 `console.error(`[37][FX5] ${s.symbol} fallback pair has no family -- CONFIG_MISSING, skipping`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A52 server/services/fx5-scanner.ts:1673 `console.log(`[19F][VTS_PARITY] ${bothPoolsCount.count} pairs duplicated in both quant+pattern pools for VTS pa` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A53 server/services/fx5-scanner.ts:1681 `console.log(`[B62][BENCHMARK] ${b62BenchmarkCount} benchmark pairs INCLUDED in VTS batch (previously excluded ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A54 server/services/fx5-scanner.ts:1768 `console.log(`\n╔═══ [REB 2.8.15] Early-Cycle Diagnostic (Cycle ${cycleNumber}) ═══`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A55 server/services/fx5-scanner.ts:1769 `console.log(`║ Mode: ${mode.toUpperCase()}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A56 server/services/fx5-scanner.ts:1770 `console.log(`║ Cycle ID: ${scanCycleId}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A57 server/services/fx5-scanner.ts:1771 `console.log(`║ Engine Active: ${isEngineActive}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A58 server/services/fx5-scanner.ts:1772 `console.log(`╠═══ THIS CYCLE ═══`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A59 server/services/fx5-scanner.ts:1773 `console.log(`║ Batch Composition: Ideal=${idealCount}, Rotational=${rotationalCount} (11.4C.1)`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A60 server/services/fx5-scanner.ts:1774 `console.log(`║ Evaluated: ${evaluatedCount}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A61 server/services/fx5-scanner.ts:1775 `console.log(`║ Survivors (Eligible): ${eligibleCount}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A62 server/services/fx5-scanner.ts:1776 `console.log(`╠═══ 24H CUMULATIVE ═══`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A63 server/services/fx5-scanner.ts:1777 `console.log(`║ Total Cycles: ${summary24h.totalCycles}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A64 server/services/fx5-scanner.ts:1778 `console.log(`║ Total Evaluated (24h): ${summary24h.totalEvaluated}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A65 server/services/fx5-scanner.ts:1779 `console.log(`║ Unique Evaluated (24h): ${summary24h.uniqueEvaluated}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A66 server/services/fx5-scanner.ts:1780 `console.log(`║ Total Survived (24h): ${summary24h.totalSurvived}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A67 server/services/fx5-scanner.ts:1781 `console.log(`║ Unique Survived (24h): ${summary24h.uniqueSurvived}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A68 server/services/fx5-scanner.ts:1782 `console.log(`║ Ratio (Unique/Total Eval): ${summary24h.totalEvaluated > 0 ? ((summary24h.uniqueEvaluated / sum` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A69 server/services/fx5-scanner.ts:1783 `console.log(`╠═══ ACTIVE POOL ═══`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A70 server/services/fx5-scanner.ts:1784 `console.log(`║ Pool Size (deduped, non-expired): ${activeFilteredPoolEntries.length}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A71 server/services/fx5-scanner.ts:1785 `console.log(`║ Pool ≤ Unique Survived: ${activeFilteredPoolEntries.length <= summary24h.uniqueSurvived ? '✅ PA` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A72 server/services/fx5-scanner.ts:1786 `console.log(`╚═══════════════════════════════════════════════\n`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A73 server/services/fx5-scanner.ts:1789 `console.log(`[FX5Scanner][${mode}] ✅ Scan complete (evaluated=${evaluatedCount}, eligible=${eligibleCount})`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A74 server/services/fx5-scanner.ts:1794 `console.log(`[11.4H.3][SpreadAudit][${mode}] Spread sample from ${eligibleCount} survivors:`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A75 server/services/fx5-scanner.ts:1798 `console.log(` ${surv.symbol}: spread=${(spread * 100).toFixed(4)}%`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A76 server/services/fx5-scanner.ts:1807 `console.error(`[FX5Scanner][${mode}] Scan error:`, error);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## N2#1 server/services/fx5-scanner.ts:782
absent input: family filter row · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const familyRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath }`
R4a list: of familyRow, storage
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/fx5-scanner.ts:787 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:892 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/fx5-scanner.ts:967 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/services/fx5-scanner.ts:1292 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/fx5-scanner.ts:1317 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/fx5-scanner.ts:1329 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/fx5-scanner.ts:1331 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/fx5-scanner.ts:1342 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/fx5-scanner.ts:1343 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/fx5-scanner.ts:1344 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/fx5-scanner.ts:1805 return `return scanResult;` · CLASS: ___ · R6: ___
  - E12 server/services/fx5-scanner.ts:1808 return `return null;` · CLASS: ___ · R6: ___
  - E13 server/services/fx5-scanner.ts:1810 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/fx5-scanner.ts:783 `familyDbRows[family] = familyRow;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/fx5-scanner.ts:784 `if (!familyRow) { console.error(`[BATCH34][CONFIG_MISSING] No DB row found for family filter path '${familyPat` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/fx5-scanner.ts:790 `familyImfThresholds[family] = { LQ_MIN: parseFloat(familyRow.lqMin!), VN_MAX: parseFloat(familyRow.vnMax!), DI` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/fx5-scanner.ts:791 `familyImfThresholds[family] = { LQ_MIN: parseFloat(familyRow.lqMin!), VN_MAX: parseFloat(familyRow.vnMax!), DI` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/fx5-scanner.ts:792 `familyImfThresholds[family] = { LQ_MIN: parseFloat(familyRow.lqMin!), VN_MAX: parseFloat(familyRow.vnMax!), DI` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/fx5-scanner.ts:793 `familyImfThresholds[family] = { LQ_MIN: parseFloat(familyRow.lqMin!), VN_MAX: parseFloat(familyRow.vnMax!), DI` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/fx5-scanner.ts:803 `const strongTrendDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: stron` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/fx5-scanner.ts:856 `const activeTradesPromise = storage.getActiveTrades(mode);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## N3#1 server/services/fx5-scanner.ts:892
absent input: survivor volume24h / dailyRange · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `if (s.volume24h == null || s.dailyRange == null) continue;`
R4a list: of s
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/fx5-scanner.ts:892 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:967 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/services/fx5-scanner.ts:1292 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/fx5-scanner.ts:1317 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/fx5-scanner.ts:1329 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/fx5-scanner.ts:1331 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/fx5-scanner.ts:1342 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/fx5-scanner.ts:1343 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/fx5-scanner.ts:1344 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/fx5-scanner.ts:1805 return `return scanResult;` · CLASS: ___ · R6: ___
  - E11 server/services/fx5-scanner.ts:1808 return `return null;` · CLASS: ___ · R6: ___
  - E12 server/services/fx5-scanner.ts:1810 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/fx5-scanner.ts:893 `const sym = normalizeToInternalSymbol(s.symbol);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/fx5-scanner.ts:1289 `for (const s of patternGlobalSurvivors) { const normalizedSym = normalizeToInternalSymbol(s.symbol); const cla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/fx5-scanner.ts:1290 `const normalizedSym = normalizeToInternalSymbol(s.symbol);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/fx5-scanner.ts:1322 `for (const s of classifiedSurvivors) { // B63: Exclusive routing. Pairs with |DBS|>=0.35 AND positive DBS rout` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/fx5-scanner.ts:1326 `const pairDbs = (s as any).dbsScore ?? 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/fx5-scanner.ts:1335 `const lq = s.LQ ?? 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/fx5-scanner.ts:1336 `const vn = s.VolNoise ?? 1;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/fx5-scanner.ts:1337 `const di = s.DI ?? 50;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/fx5-scanner.ts:1342 `if (isEngineActive) capturePreFilterReject({ mode: tradingModeToRunMode(mode), symbol: s.symbol, exchange: 'kr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/fx5-scanner.ts:1343 `if (isEngineActive) capturePreFilterReject({ mode: tradingModeToRunMode(mode), symbol: s.symbol, exchange: 'kr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/fx5-scanner.ts:1344 `if (isEngineActive) capturePreFilterReject({ mode: tradingModeToRunMode(mode), symbol: s.symbol, exchange: 'kr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/fx5-scanner.ts:1347 `survivors.push(s);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/fx5-scanner.ts:1363 `for (const s of survivors) { if (!familyQualifiedSymbolSet.has(s.symbol)) { familyQualifiedSymbolSet.add(s.sym` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/fx5-scanner.ts:1364 `if (!familyQualifiedSymbolSet.has(s.symbol)) { familyQualifiedSymbolSet.add(s.symbol); familyQualifiedUnion.pu` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/fx5-scanner.ts:1365 `familyQualifiedSymbolSet.add(s.symbol);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/fx5-scanner.ts:1366 `familyQualifiedUnion.push(s);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/fx5-scanner.ts:1634 `for (const s of vtsFilteredSurvivors) { const inQuant = quantSymbols.has(s.symbol); const inPattern = patternS` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/fx5-scanner.ts:1635 `const inQuant = quantSymbols.has(s.symbol);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/fx5-scanner.ts:1636 `const inPattern = patternSymbolSet.has(s.symbol);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/fx5-scanner.ts:1638 `const pairDbs = (s as any).dbsScore ?? 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/fx5-scanner.ts:1643 `const families = symbolFamilyMap.get(s.symbol);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/fx5-scanner.ts:1646 `taggedVtsSurvivors.push({ ...s, sourcePool: `quant-${family}` });` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/fx5-scanner.ts:1650 `console.error(`[37][FX5] ${s.symbol} passed quant filters but has no family path -- CONFIG_MISSING`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/fx5-scanner.ts:1655 `taggedVtsSurvivors.push({ ...s, sourcePool: 'pattern' });` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/fx5-scanner.ts:1661 `const families = symbolFamilyMap.get(s.symbol);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/fx5-scanner.ts:1664 `taggedVtsSurvivors.push({ ...s, sourcePool: `quant-${family}` });` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/fx5-scanner.ts:1667 `console.error(`[37][FX5] ${s.symbol} fallback pair has no family -- CONFIG_MISSING, skipping`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## N5#1 server/services/fx5-scanner.ts:1019
absent input: bid/ask spread · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/fx5-scanner.ts:979
site: `let spread = 0.001;`
R4a list: of spread
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/fx5-scanner.ts:1112 return `return { ...s, symbol: normalizedSymbol, // Directive 11.4H: Use normalized symbol volumeClass, volumeUSD, LQ,` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:1137 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/fx5-scanner.ts:1024 `spread = (ask - bid) / bid;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/fx5-scanner.ts:1027 `spread = s.spread > 1 ? s.spread / 100 : s.spread;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/fx5-scanner.ts:1033 `spread = bap / 100;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/fx5-scanner.ts:1038 `setCostMetrics('crypto_spot', normalizedSymbol, { spread });` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## N6#1 server/services/fx5-scanner.ts:1065
absent input: VN out of range · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/fx5-scanner.ts:979
site: `if (VolNoise > 2 || VolNoise < 0 || !Number.isFinite(VolNoise)) { console.warn(`[11.7H][VN] Out-of-range VN=${`
R4a list: of Number, console, VolNoise
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/fx5-scanner.ts:1112 return `return { ...s, symbol: normalizedSymbol, // Directive 11.4H: Use normalized symbol volumeClass, volumeUSD, LQ,` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:1137 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/fx5-scanner.ts:1098 `console.warn(`[B63][DBS_FAIL] ${normalizedSymbol}: fallback DBS compute threw — leaving at 0`, err);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/fx5-scanner.ts:1104 `console.log(`[9.1][FX5] ${s.symbol} LQ=${LQ.toFixed(1)} DI=${DI.toFixed(1)} VN=${VolNoise.toFixed(2)} σ=${Sigm` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/fx5-scanner.ts:1104 `console.log(`[9.1][FX5] ${s.symbol} LQ=${LQ.toFixed(1)} DI=${DI.toFixed(1)} VN=${VolNoise.toFixed(2)} σ=${Sigm` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/fx5-scanner.ts:1109 `console.log(`[9.1][FILTER] Excluding ${s.symbol} - LQ=${LQ.toFixed(1)}, VN=${VolNoise.toFixed(2)} (threshold: ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/fx5-scanner.ts:1109 `console.log(`[9.1][FILTER] Excluding ${s.symbol} - LQ=${LQ.toFixed(1)}, VN=${VolNoise.toFixed(2)} (threshold: ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/fx5-scanner.ts:1119 `return { ...s, symbol: normalizedSymbol, // Directive 11.4H: Use normalized symbol volumeClass, volumeUSD, LQ,` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## N6#2 server/services/fx5-scanner.ts:1197
absent input: VN out of range · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/fx5-scanner.ts:1187
site: `let VolNoise = ohlcPrices.length > 0 ? calculateVolNoise(ohlcPrices) : 0.6;`
R4a list: of VolNoise
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/fx5-scanner.ts:1228 return `return { ...s, symbol: normalizedSymbol, LQ, VolNoise, DI, volumeUSD, dbsScore, dbsCategory, dbsSlope, atr: at` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:1229 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/fx5-scanner.ts:1198 `if (VolNoise > 2 || VolNoise < 0 || !Number.isFinite(VolNoise)) VolNoise = 0.6;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/fx5-scanner.ts:1198 `if (VolNoise > 2 || VolNoise < 0 || !Number.isFinite(VolNoise)) VolNoise = 0.6;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/fx5-scanner.ts:1198 `if (VolNoise > 2 || VolNoise < 0 || !Number.isFinite(VolNoise)) VolNoise = 0.6;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/fx5-scanner.ts:1198 `if (VolNoise > 2 || VolNoise < 0 || !Number.isFinite(VolNoise)) VolNoise = 0.6;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/fx5-scanner.ts:1226 `console.log(`[19F][PATTERN_IMF] Computing IMF for pattern-only pair ${normalizedSymbol}: LQ=${LQ.toFixed(1)} V` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/fx5-scanner.ts:1228 `return { ...s, symbol: normalizedSymbol, LQ, VolNoise, DI, volumeUSD, dbsScore, dbsCategory, dbsSlope, atr: at` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## N9#1 server/services/signal-orchestrator.ts:2315
absent input: system context / filters / engine owner · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `scanOutcome = 'no_system_context';`
R4a list: of scanOutcome
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2318 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2330 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2344 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2387 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:2407 throw `throw e;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:2410 return `return;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:2469 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/signal-orchestrator.ts:2557 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/signal-orchestrator.ts:2609 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/signal-orchestrator.ts:2611 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/signal-orchestrator.ts:2624 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/signal-orchestrator.ts:2626 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/services/signal-orchestrator.ts:2651 continue `continue;` · CLASS: ___ · R6: ___
  - E14 server/services/signal-orchestrator.ts:2670 continue `continue;` · CLASS: ___ · R6: ___
  - E15 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2327 `scanOutcome = 'no_filters';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:2342 `scanOutcome = 'empty_fx5';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:2385 `scanOutcome = 'no_engine_owner';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/signal-orchestrator.ts:2408 `scanOutcome = 'money_held_unavailable';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/signal-orchestrator.ts:2778 `scanOutcome = 'error';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/signal-orchestrator.ts:2781 `endEntryGateScan(entryGateScan, scanOutcome);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## N9#2 server/services/signal-orchestrator.ts:2327
absent input: system context / filters / engine owner · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `scanOutcome = 'no_filters';`
R4a list: of scanOutcome
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2330 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2344 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2387 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2407 throw `throw e;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:2410 return `return;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:2469 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:2557 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/signal-orchestrator.ts:2609 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/signal-orchestrator.ts:2611 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/signal-orchestrator.ts:2624 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/signal-orchestrator.ts:2626 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/signal-orchestrator.ts:2651 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/services/signal-orchestrator.ts:2670 continue `continue;` · CLASS: ___ · R6: ___
  - E14 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2342 `scanOutcome = 'empty_fx5';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:2385 `scanOutcome = 'no_engine_owner';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:2408 `scanOutcome = 'money_held_unavailable';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/signal-orchestrator.ts:2778 `scanOutcome = 'error';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/signal-orchestrator.ts:2781 `endEntryGateScan(entryGateScan, scanOutcome);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## N9#3 server/services/signal-orchestrator.ts:2385
absent input: system context / filters / engine owner · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `scanOutcome = 'no_engine_owner';`
R4a list: of scanOutcome
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2387 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2407 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2410 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2469 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:2557 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:2609 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:2611 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/signal-orchestrator.ts:2624 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/signal-orchestrator.ts:2626 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/signal-orchestrator.ts:2651 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/signal-orchestrator.ts:2670 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2408 `scanOutcome = 'money_held_unavailable';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:2778 `scanOutcome = 'error';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:2781 `endEntryGateScan(entryGateScan, scanOutcome);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
