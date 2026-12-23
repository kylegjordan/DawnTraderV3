# R5 path cards · C05 · 36 anchors · 357 exits

## C8.1#1 server/services/active-execution-engine.ts:8334
absent input: ask book · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_REJECTED] ${signal.symbol} reason=${_openFill.reason} —`
PATH: ___
  - E1 server/services/active-execution-engine.ts:8336 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill rejected: ${_openFill.reason ?? 'no fillable boo` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:8342 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill non-filled status=${_openFill.status}` };` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:8356 return `return { opened: false, stage: 'FILL_REJECTED', reason: 'filled quantity = 0' };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:8458 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _geom, arm: 'taker' };` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:8478 return `return { opened: false, stage: 'ENTRY_WINDOW', reason: _ewRefusal };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:8487 return `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:8491 return `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:8563 return `return { opened: false, stage: 'DUP_POSITION', reason: `duplicate position (existingCount=${existingCount})` }` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.1#2 server/services/execution/order-placer.ts:67
absent input: ask book · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function openOrder @ server/services/execution/order-placer.ts:64
site: `return { status: 'rejected', reason: 'no_ask_book_for_open', code: 'DEPTH_UNAVAILABLE' };`
PATH: ___
  - E1 server/services/execution/order-placer.ts:67 return `return { status: 'rejected', reason: 'no_ask_book_for_open', code: 'DEPTH_UNAVAILABLE' };` · CLASS: ___ · R6: ___
  - E2 server/services/execution/order-placer.ts:71 return `return { status: 'rejected', reason: 'ask_book_unfillable', code: 'DEPTH_UNFILLABLE' };` · CLASS: ___ · R6: ___
  - E3 server/services/execution/order-placer.ts:81 return `return { status: 'partial', fillPrice, fillQty, requestedQty: req.quantity, feeQuote, slippageQuote, remaining` · CLASS: ___ · R6: ___
  - E4 server/services/execution/order-placer.ts:91 return `return { status: 'filled', fillPrice, fillQty, feeQuote, slippageQuote };` · CLASS: ___ · R6: ___
  - E5 server/services/execution/order-placer.ts:92 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.1#3 server/services/execution/order-placer.ts:71
absent input: ask book · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function openOrder @ server/services/execution/order-placer.ts:64
site: `return { status: 'rejected', reason: 'ask_book_unfillable', code: 'DEPTH_UNFILLABLE' };`
PATH: ___
  - E1 server/services/execution/order-placer.ts:71 return `return { status: 'rejected', reason: 'ask_book_unfillable', code: 'DEPTH_UNFILLABLE' };` · CLASS: ___ · R6: ___
  - E2 server/services/execution/order-placer.ts:81 return `return { status: 'partial', fillPrice, fillQty, requestedQty: req.quantity, feeQuote, slippageQuote, remaining` · CLASS: ___ · R6: ___
  - E3 server/services/execution/order-placer.ts:91 return `return { status: 'filled', fillPrice, fillQty, feeQuote, slippageQuote };` · CLASS: ___ · R6: ___
  - E4 server/services/execution/order-placer.ts:92 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.2#1 server/services/active-execution-engine.ts:1161
absent input: fee row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function feePercentFor @ server/services/active-execution-engine.ts:1146
site: `throw new FeeUnpricedError('[B-SYMBOL-CLASS-IDENTITY][FEE_UNPRICED] no taker fee for ' + symbol + ' (' + _cls `
PATH: ___
  - E1 server/services/active-execution-engine.ts:1161 throw `throw new FeeUnpricedError('[B-SYMBOL-CLASS-IDENTITY][FEE_UNPRICED] no taker fee for ' + symbol + ' (' + _cls ` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:1163 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.2#2 server/services/active-execution-engine.ts:8329
absent input: fee row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][OPEN][FEE_UNPRICED] ${signal.symbol} class=${_openClass} — skipping t`
PATH: ___
  - E1 server/services/active-execution-engine.ts:8331 return `return { opened: false, stage: 'FEE_UNPRICED', reason: _why };` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:8336 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill rejected: ${_openFill.reason ?? 'no fillable boo` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:8342 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill non-filled status=${_openFill.status}` };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:8356 return `return { opened: false, stage: 'FILL_REJECTED', reason: 'filled quantity = 0' };` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:8458 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _geom, arm: 'taker' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:8478 return `return { opened: false, stage: 'ENTRY_WINDOW', reason: _ewRefusal };` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:8487 return `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:8491 return `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:8563 return `return { opened: false, stage: 'DUP_POSITION', reason: `duplicate position (existingCount=${existingCount})` }` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.3#1 server/services/active-execution-engine.ts:8350
absent input: partial book · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill`
PATH: ___
  - E1 server/services/active-execution-engine.ts:8356 return `return { opened: false, stage: 'FILL_REJECTED', reason: 'filled quantity = 0' };` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:8458 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _geom, arm: 'taker' };` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:8478 return `return { opened: false, stage: 'ENTRY_WINDOW', reason: _ewRefusal };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:8487 return `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:8491 return `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:8563 return `return { opened: false, stage: 'DUP_POSITION', reason: `duplicate position (existingCount=${existingCount})` }` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.4#1 server/services/active-execution-engine.ts:8281
absent input: per-class target gate row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `let _entryFloor: number | null = null;`
PATH: ___
  - E1 server/services/active-execution-engine.ts:8300 return `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:8327 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:8331 return `return { opened: false, stage: 'FEE_UNPRICED', reason: _why };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:8336 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill rejected: ${_openFill.reason ?? 'no fillable boo` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:8342 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill non-filled status=${_openFill.status}` };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:8356 return `return { opened: false, stage: 'FILL_REJECTED', reason: 'filled quantity = 0' };` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:8458 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _geom, arm: 'taker' };` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:8478 return `return { opened: false, stage: 'ENTRY_WINDOW', reason: _ewRefusal };` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:8487 return `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:8491 return `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:8563 return `return { opened: false, stage: 'DUP_POSITION', reason: `duplicate position (existingCount=${existingCount})` }` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E19 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.4#2 server/services/active-execution-engine.ts:8425
absent input: per-class target gate row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `_entryShadowRec = { intendedEntryPrice: signal.entryPrice, rrFill: _shadow.rrFill, adverseR: _shadow.adverseR,`
PATH: ___
  - E1 server/services/active-execution-engine.ts:8458 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _geom, arm: 'taker' };` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:8478 return `return { opened: false, stage: 'ENTRY_WINDOW', reason: _ewRefusal };` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:8487 return `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:8491 return `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:8563 return `return { opened: false, stage: 'DUP_POSITION', reason: `duplicate position (existingCount=${existingCount})` }` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.5#1 server/services/active-execution-engine.ts:8586
absent input: signalType / patternType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const signalType = sigMeta.signalType || 'QUANT';`
PATH: ___
  - E1 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.5#2 server/services/active-execution-engine.ts:8705
absent input: signalType / patternType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L`
PATH: ___
  - E1 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.5#3 server/services/active-execution-engine.ts:8833
absent input: signalType / patternType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
PATH: ___
  - E1 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.6#1 server/services/active-execution-engine.ts:8739
absent input: sourcePool · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L`
PATH: ___
  - E1 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.6#2 server/services/active-execution-engine.ts:8847
absent input: sourcePool · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
PATH: ___
  - E1 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.7#1 server/services/active-execution-engine.ts:8877
absent input: ATR · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
PATH: ___
  - E1 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.7#2 server/services/active-execution-engine.ts:8889
absent input: ATR · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
PATH: ___
  - E1 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.7#3 server/services/atr-record.ts:51
absent input: ATR · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function atrAtOpenStamp @ server/services/atr-record.ts:51
site: `export function atrAtOpenStamp(atr: unknown): { atr_at_open?: number } { const v = positiveFinite(atr); return`
PATH: ___
  - E1 server/services/atr-record.ts:53 return `return v === null ? {} : { atr_at_open: v };` · CLASS: ___ · R6: ___
  - E2 server/services/atr-record.ts:54 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.9#1 server/services/active-execution-engine.ts:8605
absent input: MCE context · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const _b67_2_1_mce = (() => { try { return getMarketContextEngine(); } catch { return null; } })();`
PATH: ___
  - E1 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.9#2 server/services/active-execution-engine.ts:8919
absent input: MCE context · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
PATH: ___
  - E1 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.1#1 server/services/active-execution-engine.ts:3266
absent input: positions read · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _outageFallbackPositions @ server/services/active-execution-engine.ts:3266
site: `private _outageFallbackPositions(readErr: unknown): Awaited<ReturnType<typeof storage.getActiveOpenPositions>>`
PATH: ___
  - E1 server/services/active-execution-engine.ts:3270 throw `throw readErr;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:3273 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:3275 return `return this.lastGoodPositions;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:3276 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.1#2 server/services/active-execution-engine.ts:3325
absent input: positions read · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `let positionsReadFailed = false;`
PATH: ___
  - E1 server/services/active-execution-engine.ts:3330 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:3440 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:3508 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:3535 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:3541 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:3575 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:3588 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:3612 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:3637 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:3784 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:3808 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:3946 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:4120 continue `continue;` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:4175 continue `continue;` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:4207 continue `continue;` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:4214 continue `continue;` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:4504 continue `continue;` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:4538 continue `continue;` · CLASS: ___ · R6: ___
  - E19 server/services/active-execution-engine.ts:4570 continue `continue;` · CLASS: ___ · R6: ___
  - E20 server/services/active-execution-engine.ts:4598 continue `continue;` · CLASS: ___ · R6: ___
  - E21 server/services/active-execution-engine.ts:4616 continue `continue;` · CLASS: ___ · R6: ___
  - E22 server/services/active-execution-engine.ts:4623 continue `continue;` · CLASS: ___ · R6: ___
  - E23 server/services/active-execution-engine.ts:4628 continue `continue;` · CLASS: ___ · R6: ___
  - E24 server/services/active-execution-engine.ts:4638 continue `continue;` · CLASS: ___ · R6: ___
  - E25 server/services/active-execution-engine.ts:4645 continue `continue;` · CLASS: ___ · R6: ___
  - E26 server/services/active-execution-engine.ts:4651 continue `continue;` · CLASS: ___ · R6: ___
  - E27 server/services/active-execution-engine.ts:4671 continue `continue;` · CLASS: ___ · R6: ___
  - E28 server/services/active-execution-engine.ts:4676 continue `continue;` · CLASS: ___ · R6: ___
  - E29 server/services/active-execution-engine.ts:4681 continue `continue;` · CLASS: ___ · R6: ___
  - E30 server/services/active-execution-engine.ts:4782 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.2#1 server/services/active-execution-engine.ts:1468
absent input: class stamp on position · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _recordPriceSkip @ server/services/active-execution-engine.ts:1450
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][PRICE_SKIP][STAMP_MISSING] ${position.symbol}: position ${position.id`
PATH: ___
  - E1 server/services/active-execution-engine.ts:1482 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:1493 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:1509 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:1539 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:1557 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.2#2 server/services/active-execution-engine.ts:3505
absent input: class stamp on position · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `const _posClass = asValidAssetClass((position as { assetClass?: unknown }).assetClass);`
PATH: ___
  - E1 server/services/active-execution-engine.ts:3508 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:3535 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:3541 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:3575 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:3588 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:3612 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:3637 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:3784 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:3808 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:3946 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:4120 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:4175 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:4207 continue `continue;` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:4214 continue `continue;` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:4504 continue `continue;` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:4538 continue `continue;` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:4570 continue `continue;` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:4598 continue `continue;` · CLASS: ___ · R6: ___
  - E19 server/services/active-execution-engine.ts:4616 continue `continue;` · CLASS: ___ · R6: ___
  - E20 server/services/active-execution-engine.ts:4623 continue `continue;` · CLASS: ___ · R6: ___
  - E21 server/services/active-execution-engine.ts:4628 continue `continue;` · CLASS: ___ · R6: ___
  - E22 server/services/active-execution-engine.ts:4638 continue `continue;` · CLASS: ___ · R6: ___
  - E23 server/services/active-execution-engine.ts:4645 continue `continue;` · CLASS: ___ · R6: ___
  - E24 server/services/active-execution-engine.ts:4651 continue `continue;` · CLASS: ___ · R6: ___
  - E25 server/services/active-execution-engine.ts:4671 continue `continue;` · CLASS: ___ · R6: ___
  - E26 server/services/active-execution-engine.ts:4676 continue `continue;` · CLASS: ___ · R6: ___
  - E27 server/services/active-execution-engine.ts:4681 continue `continue;` · CLASS: ___ · R6: ___
  - E28 server/services/active-execution-engine.ts:4782 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.2#3 server/services/active-execution-engine.ts:5032
absent input: class stamp on position · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `throw new Error( `[TEC_PE_MISSING_ASSET_CLASS] paper position id=${position.id} symbol=${position.symbol} ` + `
PATH: ___
  - E1 server/services/active-execution-engine.ts:5031 throw `throw new Error( `[TEC_PE_MISSING_ASSET_CLASS] paper position id=${position.id} symbol=${position.symbol} ` + ` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:5095 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:5097 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:5106 return `return null;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:5148 return `return null;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:5435 return `return null;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:5481 return `return { type: 'target_hit', ...paperXstockPriceExit('target_hit'), price: currentPrice, reason: `Price ${(exi` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:5489 return `return { type: 'stop_hit', ...paperXstockPriceExit('stop_hit'), price: currentPrice, reason: `Price ${(exitTri` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:5509 return `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:5517 return `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:5527 return `return { // Reuse the existing trailing_stop_hit exit bucket on the DB // side so we don't need a new enum — t` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:5568 return `return { type: 'max_holding_period', price: currentPrice, reason: `Max holding period of ${maxHours.toFixed(1)` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:5576 return `return null;` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:5577 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.3#1 server/core/trading/exit-trigger.ts:74
absent input: bid · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function selectExitTrigger @ server/core/trading/exit-trigger.ts:69
site: `return usable(input.bid) ? { price: input.bid, basis: 'bid', reason: 'ok' } : { price: null, basis: 'none', re`
PATH: ___
  - E1 server/core/trading/exit-trigger.ts:72 return `return usable(input.bid) ? { price: input.bid, basis: 'bid', reason: 'ok' } : { price: null, basis: 'none', re` · CLASS: ___ · R6: ___
  - E2 server/core/trading/exit-trigger.ts:81 throw `throw new Error(`selectExitTrigger: an unarmed xStock trigger must name its off-reason, got ${String(off)}`);` · CLASS: ___ · R6: ___
  - E3 server/core/trading/exit-trigger.ts:83 return `return { price: input.mark, basis: 'mark', reason: off };` · CLASS: ___ · R6: ___
  - E4 server/core/trading/exit-trigger.ts:85 return `return usable(input.bid) ? { price: input.bid, basis: 'bid', reason: 'ok' } : { price: null, basis: 'none', re` · CLASS: ___ · R6: ___
  - E5 server/core/trading/exit-trigger.ts:90 return `return input.otherClass === 'mark' ? { price: input.mark, basis: 'mark', reason: 'class_mark' } : { price: nul` · CLASS: ___ · R6: ___
  - E6 server/core/trading/exit-trigger.ts:94 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.3#2 server/services/active-execution-engine.ts:5367
absent input: bid · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `if (decision.noDecisionReason === 'no_transactable_side') { this._noTriggerRefusals++; this._exitEvalByClass[_`
PATH: ___
  - E1 server/services/active-execution-engine.ts:5435 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:5481 return `return { type: 'target_hit', ...paperXstockPriceExit('target_hit'), price: currentPrice, reason: `Price ${(exi` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:5489 return `return { type: 'stop_hit', ...paperXstockPriceExit('stop_hit'), price: currentPrice, reason: `Price ${(exitTri` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:5509 return `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:5517 return `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:5527 return `return { // Reuse the existing trailing_stop_hit exit bucket on the DB // side so we don't need a new enum — t` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:5568 return `return { type: 'max_holding_period', price: currentPrice, reason: `Max holding period of ${maxHours.toFixed(1)` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:5576 return `return null;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:5577 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.3#3 server/services/tec-evaluator.ts:339
absent input: bid · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTECExit @ server/services/tec-evaluator.ts:278
site: `if (input.triggerPrice === null || !Number.isFinite(input.triggerPrice) || input.triggerPrice <= 0) { return {`
PATH: ___
  - E1 server/services/tec-evaluator.ts:340 return `return { shouldExit: false, exitReason: null, exitPrice: 0, noDecisionReason: 'no_transactable_side', resolved` · CLASS: ___ · R6: ___
  - E2 server/services/tec-evaluator.ts:371 return `return { shouldExit: true, exitReason: 'stop_hit', exitPrice: input.stopPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E3 server/services/tec-evaluator.ts:380 return `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E4 server/services/tec-evaluator.ts:466 return `return { shouldExit: true, exitReason: 'moonbag_timeout', exitPrice: currentPrice, newStopPrice: update.newSto` · CLASS: ___ · R6: ___
  - E5 server/services/tec-evaluator.ts:481 return `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, // clamp to target for fill` · CLASS: ___ · R6: ___
  - E6 server/services/tec-evaluator.ts:525 return `return { shouldExit: true, exitReason, exitPrice, newStopPrice: update.newStopPrice, modeChanged: update.modeC` · CLASS: ___ · R6: ___
  - E7 server/services/tec-evaluator.ts:540 return `return { shouldExit: false, exitReason: null, exitPrice: currentPrice, ...(discontinuity.active || update.pric` · CLASS: ___ · R6: ___
  - E8 server/services/tec-evaluator.ts:558 return `return { shouldExit: false, exitReason: null, exitPrice: currentPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E9 server/services/tec-evaluator.ts:564 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.4#1 server/services/active-execution-engine.ts:5173
absent input: current price · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `const decision = await evaluateTECExit({ // B80 (2026-05-13): per-trade keying. paper/live positions key by //`
PATH: ___
  - E1 server/services/active-execution-engine.ts:5435 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:5481 return `return { type: 'target_hit', ...paperXstockPriceExit('target_hit'), price: currentPrice, reason: `Price ${(exi` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:5489 return `return { type: 'stop_hit', ...paperXstockPriceExit('stop_hit'), price: currentPrice, reason: `Price ${(exitTri` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:5509 return `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:5517 return `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:5527 return `return { // Reuse the existing trailing_stop_hit exit bucket on the DB // side so we don't need a new enum — t` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:5568 return `return { type: 'max_holding_period', price: currentPrice, reason: `Max holding period of ${maxHours.toFixed(1)` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:5576 return `return null;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:5577 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.4#2 server/services/active-execution-engine.ts:5455
absent input: current price · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.`
PATH: ___
  - E1 server/services/active-execution-engine.ts:5481 return `return { type: 'target_hit', ...paperXstockPriceExit('target_hit'), price: currentPrice, reason: `Price ${(exi` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:5489 return `return { type: 'stop_hit', ...paperXstockPriceExit('stop_hit'), price: currentPrice, reason: `Price ${(exitTri` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:5509 return `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:5517 return `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:5527 return `return { // Reuse the existing trailing_stop_hit exit bucket on the DB // side so we don't need a new enum — t` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:5568 return `return { type: 'max_holding_period', price: currentPrice, reason: `Max holding period of ${maxHours.toFixed(1)` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:5576 return `return null;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:5577 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.4#3 server/services/tec-evaluator.ts:285
absent input: current price · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTECExit @ server/services/tec-evaluator.ts:278
site: `if (input.currentPrice === null || !Number.isFinite(input.currentPrice) || input.currentPrice <= 0) { if (inpu`
PATH: ___
  - E1 server/services/tec-evaluator.ts:287 return `return { shouldExit: true, exitReason: 'stale_timeout', exitPrice: input.entryPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E2 server/services/tec-evaluator.ts:303 return `return { shouldExit: false, exitReason: null, exitPrice: 0, noDecisionReason: 'no_usable_mark', resolvedConsta` · CLASS: ___ · R6: ___
  - E3 server/services/tec-evaluator.ts:310 return `return { shouldExit: true, exitReason: 'timeout', exitPrice: currentPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E4 server/services/tec-evaluator.ts:340 return `return { shouldExit: false, exitReason: null, exitPrice: 0, noDecisionReason: 'no_transactable_side', resolved` · CLASS: ___ · R6: ___
  - E5 server/services/tec-evaluator.ts:371 return `return { shouldExit: true, exitReason: 'stop_hit', exitPrice: input.stopPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E6 server/services/tec-evaluator.ts:380 return `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E7 server/services/tec-evaluator.ts:466 return `return { shouldExit: true, exitReason: 'moonbag_timeout', exitPrice: currentPrice, newStopPrice: update.newSto` · CLASS: ___ · R6: ___
  - E8 server/services/tec-evaluator.ts:481 return `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, // clamp to target for fill` · CLASS: ___ · R6: ___
  - E9 server/services/tec-evaluator.ts:525 return `return { shouldExit: true, exitReason, exitPrice, newStopPrice: update.newStopPrice, modeChanged: update.modeC` · CLASS: ___ · R6: ___
  - E10 server/services/tec-evaluator.ts:540 return `return { shouldExit: false, exitReason: null, exitPrice: currentPrice, ...(discontinuity.active || update.pric` · CLASS: ___ · R6: ___
  - E11 server/services/tec-evaluator.ts:558 return `return { shouldExit: false, exitReason: null, exitPrice: currentPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E12 server/services/tec-evaluator.ts:564 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.6#1 server/services/active-execution-engine.ts:5016
absent input: atr_at_open · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `const atrAtOpen = readMeasuredOr(metadata?.atr_at_open, 0);`
PATH: ___
  - E1 server/services/active-execution-engine.ts:5031 throw `throw new Error( `[TEC_PE_MISSING_ASSET_CLASS] paper position id=${position.id} symbol=${position.symbol} ` + ` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:5095 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:5097 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:5106 return `return null;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:5148 return `return null;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:5435 return `return null;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:5481 return `return { type: 'target_hit', ...paperXstockPriceExit('target_hit'), price: currentPrice, reason: `Price ${(exi` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:5489 return `return { type: 'stop_hit', ...paperXstockPriceExit('stop_hit'), price: currentPrice, reason: `Price ${(exitTri` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:5509 return `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:5517 return `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:5527 return `return { // Reuse the existing trailing_stop_hit exit bucket on the DB // side so we don't need a new enum — t` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:5568 return `return { type: 'max_holding_period', price: currentPrice, reason: `Max holding period of ${maxHours.toFixed(1)` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:5576 return `return null;` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:5577 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.6#2 server/services/input-provenance.ts:44
absent input: atr_at_open · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function readMeasuredOr @ server/services/input-provenance.ts:44
site: `export function readMeasuredOr(value: unknown, standIn: number): number { if (value === null || value === unde`
PATH: ___
  - E1 server/services/input-provenance.ts:45 return `return standIn;` · CLASS: ___ · R6: ___
  - E2 server/services/input-provenance.ts:47 return `return Number.isFinite(n) ? n : standIn;` · CLASS: ___ · R6: ___
  - E3 server/services/input-provenance.ts:48 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.6#3 server/services/tec-evaluator.ts:366
absent input: atr_at_open · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTECExit @ server/services/tec-evaluator.ts:278
site: `const atrUnavailableForTrailing = !(input.atr > 0);`
PATH: ___
  - E1 server/services/tec-evaluator.ts:371 return `return { shouldExit: true, exitReason: 'stop_hit', exitPrice: input.stopPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E2 server/services/tec-evaluator.ts:380 return `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E3 server/services/tec-evaluator.ts:466 return `return { shouldExit: true, exitReason: 'moonbag_timeout', exitPrice: currentPrice, newStopPrice: update.newSto` · CLASS: ___ · R6: ___
  - E4 server/services/tec-evaluator.ts:481 return `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, // clamp to target for fill` · CLASS: ___ · R6: ___
  - E5 server/services/tec-evaluator.ts:525 return `return { shouldExit: true, exitReason, exitPrice, newStopPrice: update.newStopPrice, modeChanged: update.modeC` · CLASS: ___ · R6: ___
  - E6 server/services/tec-evaluator.ts:540 return `return { shouldExit: false, exitReason: null, exitPrice: currentPrice, ...(discontinuity.active || update.pric` · CLASS: ___ · R6: ___
  - E7 server/services/tec-evaluator.ts:558 return `return { shouldExit: false, exitReason: null, exitPrice: currentPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E8 server/services/tec-evaluator.ts:564 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.8#1 server/services/active-execution-engine.ts:4722
absent input: per-class row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `try { // B-DB-UNREACHABLE-POSTURE PL-2: a position with a held outage hit is decided; it is booked on recovery`
PATH: ___
  - E1 server/services/active-execution-engine.ts:3440 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:3508 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:3535 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:3541 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:3575 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:3588 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:3612 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:3637 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:3784 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:3808 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:3946 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:4120 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:4175 continue `continue;` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:4207 continue `continue;` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:4214 continue `continue;` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:4504 continue `continue;` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:4538 continue `continue;` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:4570 continue `continue;` · CLASS: ___ · R6: ___
  - E19 server/services/active-execution-engine.ts:4598 continue `continue;` · CLASS: ___ · R6: ___
  - E20 server/services/active-execution-engine.ts:4616 continue `continue;` · CLASS: ___ · R6: ___
  - E21 server/services/active-execution-engine.ts:4623 continue `continue;` · CLASS: ___ · R6: ___
  - E22 server/services/active-execution-engine.ts:4628 continue `continue;` · CLASS: ___ · R6: ___
  - E23 server/services/active-execution-engine.ts:4638 continue `continue;` · CLASS: ___ · R6: ___
  - E24 server/services/active-execution-engine.ts:4645 continue `continue;` · CLASS: ___ · R6: ___
  - E25 server/services/active-execution-engine.ts:4651 continue `continue;` · CLASS: ___ · R6: ___
  - E26 server/services/active-execution-engine.ts:4671 continue `continue;` · CLASS: ___ · R6: ___
  - E27 server/services/active-execution-engine.ts:4676 continue `continue;` · CLASS: ___ · R6: ___
  - E28 server/services/active-execution-engine.ts:4681 continue `continue;` · CLASS: ___ · R6: ___
  - E29 server/services/active-execution-engine.ts:4782 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.8#2 server/services/trailing-exit-controller.ts:430
absent input: per-class row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function refreshTECConfigForClass @ server/services/trailing-exit-controller.ts:419
site: `if (!hasExplicit) { throw new Error( `[TEC_MISSING_PER_CLASS_ROW] module_constants is missing an explicit ` + `
PATH: ___
  - E1 server/services/trailing-exit-controller.ts:431 throw `throw new Error( `[TEC_MISSING_PER_CLASS_ROW] module_constants is missing an explicit ` + `per-class row for (` · CLASS: ___ · R6: ___
  - E2 server/services/trailing-exit-controller.ts:492 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.1#1 server/services/active-execution-engine.ts:3104
absent input: class on position · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _refuseUnresolvedRecord @ server/services/active-execution-engine.ts:3104
site: `private async _refuseUnresolvedRecord(position: any, why: string, action: string): Promise<void> { console.err`
PATH: ___
  - E1 server/services/active-execution-engine.ts:3125 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.1#2 server/services/active-execution-engine.ts:5902
absent input: class on position · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const _closeClass = asValidAssetClass((position as { assetClass?: unknown }).assetClass);`
PATH: ___
  - E1 server/services/active-execution-engine.ts:5905 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:5991 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6006 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6018 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6051 return `return;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6075 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:6078 return `return;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:6092 return `return;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:6102 return `return;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:6195 return `return;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___
