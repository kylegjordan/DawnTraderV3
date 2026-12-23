# R5 path cards · C08 · 24 anchors · 294 exits

## X4.1#1 server/core/rtb/ready_to_buy_service.ts:3011
absent input: volume24h · asset class xStock (crypto arm noted)
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function queueSQESignal @ server/core/rtb/ready_to_buy_service.ts:2738
site: `const insertData: InsertRtbSignal = { mode: input.mode, signalId: input.signalId, symbol: normalizedSymbol, st`
PATH: ___
  - E1 server/core/rtb/ready_to_buy_service.ts:3054 throw `throw error;` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:3115 return `return signal;` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:3116 fallthrough to function end `` · CLASS: ___ · R6: ___

## X4.2#1 server/services/rtb-retirement-ask.ts:58
absent input: ask (tick / book) · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function readRetirementAsk @ server/services/rtb-retirement-ask.ts:39
site: `const tick = getLatestEquityTick(signal.symbol);`
PATH: ___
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

## X4.3#1 server/services/active-execution-engine.ts:3551
absent input: sigma · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `const _ceiling = computeStalenessCeiling( { currentPrice: _eqTick.price, stopPrice: position.stopLoss ? parseF`
PATH: ___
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

## X4.3#2 server/services/rtb-retirement-ask.ts:66
absent input: sigma · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function readRetirementAsk @ server/services/rtb-retirement-ask.ts:39
site: `const sigma = getCachedSigma(signal.symbol, readXstockSigmaCacheConfig());`
PATH: ___
  - E1 server/services/rtb-retirement-ask.ts:76 return `return { ok: false, reason: 'xstock_stale' };` · CLASS: ___ · R6: ___
  - E2 server/services/rtb-retirement-ask.ts:80 return `return { ok: false, reason: `xstock_yardstick_${yardstick.basis}` };` · CLASS: ___ · R6: ___
  - E3 server/services/rtb-retirement-ask.ts:82 return `return { ok: false, reason: 'xstock_implausible_spread' };` · CLASS: ___ · R6: ___
  - E4 server/services/rtb-retirement-ask.ts:84 return `return { ok: true, ask: sides.ask, bid: sides.bid, ageMs, basis: 'xstock_equities_tick', readAtMs: nowMs, ceil` · CLASS: ___ · R6: ___
  - E5 server/services/rtb-retirement-ask.ts:87 return `return { ok: false, reason: 'class_unsupported' };` · CLASS: ___ · R6: ___
  - E6 server/services/rtb-retirement-ask.ts:90 return `return { ok: false, reason: `read_error:${err instanceof Error ? err.message.slice(0, 80) : 'unknown'}` };` · CLASS: ___ · R6: ___
  - E7 server/services/rtb-retirement-ask.ts:92 fallthrough to function end `` · CLASS: ___ · R6: ___

## X4.6#1 server/services/active-execution-engine.ts:8079
absent input: liveness (snapshots / config) · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `if (_openClass === 'xstock_spot') { const _live = await evaluateXstockPriceLiveness(signal.symbol); if (!_live`
PATH: ___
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

## X4.7#1 server/services/active-execution-engine.ts:3528
absent input: equity mark / staleness knobs · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `_msCfg = readXstockMarkStalenessConfig();`
PATH: ___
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

## X4.8#1 server/services/active-execution-engine.ts:3635
absent input: hollow book / book-state inputs · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `withoutPrice++;`
PATH: ___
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

## X4.8#2 server/services/active-execution-engine.ts:3782
absent input: hollow book / book-state inputs · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `this.observePendingMaker(position, attempt, 'upstream_refusal', false, 'book_state_yield_refused');`
PATH: ___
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
PATH: ___
  - E1 server/core/trading/exit-trigger.ts:81 throw `throw new Error(`selectExitTrigger: an unarmed xStock trigger must name its off-reason, got ${String(off)}`);` · CLASS: ___ · R6: ___
  - E2 server/core/trading/exit-trigger.ts:83 return `return { price: input.mark, basis: 'mark', reason: off };` · CLASS: ___ · R6: ___
  - E3 server/core/trading/exit-trigger.ts:85 return `return usable(input.bid) ? { price: input.bid, basis: 'bid', reason: 'ok' } : { price: null, basis: 'none', re` · CLASS: ___ · R6: ___
  - E4 server/core/trading/exit-trigger.ts:90 return `return input.otherClass === 'mark' ? { price: input.mark, basis: 'mark', reason: 'class_mark' } : { price: nul` · CLASS: ___ · R6: ___
  - E5 server/core/trading/exit-trigger.ts:94 fallthrough to function end `` · CLASS: ___ · R6: ___

## X4.11#1 server/services/active-execution-engine.ts:5895
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const guardedClose = this.mode === 'paper' && position.assetClass === 'xstock_spot';`
PATH: ___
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

## X4.11#2 server/services/active-execution-engine.ts:6006
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `if (!policy || !guardedClose || _isFlatten) return;`
PATH: ___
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

## X4.11#3 server/services/active-execution-engine.ts:6013
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `episode.count++;`
PATH: ___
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

## X4.11#4 server/services/active-execution-engine.ts:6084
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_fillBookWarmth = _w.kind;`
PATH: ___
  - E1 server/services/active-execution-engine.ts:6092 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6102 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6195 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___

## X4.11#5 server/services/active-execution-engine.ts:6214
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `if (guardedClose && !await storage.getActiveOpenPosition('paper', positionId)) return;`
PATH: ___
  - E1 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___

## X4.11#6 server/services/active-execution-engine.ts:6628
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `if (!result.committed) return;`
PATH: ___
  - E1 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___

## N1#1 server/services/fx5-scanner.ts:706
absent input: vts_quant row in passive mode · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `if (isPassiveLearningMode) { const vtsQuantRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_`
PATH: ___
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

## N2#1 server/services/fx5-scanner.ts:782
absent input: family filter row · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const familyRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath }`
PATH: ___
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

## N3#1 server/services/fx5-scanner.ts:892
absent input: survivor volume24h / dailyRange · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `if (s.volume24h == null || s.dailyRange == null) continue;`
PATH: ___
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

## N5#1 server/services/fx5-scanner.ts:1019
absent input: bid/ask spread · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/fx5-scanner.ts:979
site: `let spread = 0.001;`
PATH: ___
  - E1 server/services/fx5-scanner.ts:1112 return `return { ...s, symbol: normalizedSymbol, // Directive 11.4H: Use normalized symbol volumeClass, volumeUSD, LQ,` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:1137 fallthrough to function end `` · CLASS: ___ · R6: ___

## N6#1 server/services/fx5-scanner.ts:1065
absent input: VN out of range · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/fx5-scanner.ts:979
site: `if (VolNoise > 2 || VolNoise < 0 || !Number.isFinite(VolNoise)) { console.warn(`[11.7H][VN] Out-of-range VN=${`
PATH: ___
  - E1 server/services/fx5-scanner.ts:1112 return `return { ...s, symbol: normalizedSymbol, // Directive 11.4H: Use normalized symbol volumeClass, volumeUSD, LQ,` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:1137 fallthrough to function end `` · CLASS: ___ · R6: ___

## N6#2 server/services/fx5-scanner.ts:1197
absent input: VN out of range · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/fx5-scanner.ts:1187
site: `let VolNoise = ohlcPrices.length > 0 ? calculateVolNoise(ohlcPrices) : 0.6;`
PATH: ___
  - E1 server/services/fx5-scanner.ts:1228 return `return { ...s, symbol: normalizedSymbol, LQ, VolNoise, DI, volumeUSD, dbsScore, dbsCategory, dbsSlope, atr: at` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:1229 fallthrough to function end `` · CLASS: ___ · R6: ___

## N9#1 server/services/signal-orchestrator.ts:2315
absent input: system context / filters / engine owner · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `scanOutcome = 'no_system_context';`
PATH: ___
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

## N9#2 server/services/signal-orchestrator.ts:2327
absent input: system context / filters / engine owner · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `scanOutcome = 'no_filters';`
PATH: ___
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

## N9#3 server/services/signal-orchestrator.ts:2385
absent input: system context / filters / engine owner · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `scanOutcome = 'no_engine_owner';`
PATH: ___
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
