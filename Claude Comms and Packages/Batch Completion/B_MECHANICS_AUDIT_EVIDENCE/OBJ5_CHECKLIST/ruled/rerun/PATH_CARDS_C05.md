# Path cards · C05 · 36 anchors · exits 357 · R4a reads 738 · R4b uses 79

## C8.1#1 server/services/active-execution-engine.ts:8334
absent input: ask book · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_REJECTED] ${signal.symbol} reason=${_openFill.reason} —`
R4a list: of console
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a reads:
  - A1 server/services/active-execution-engine.ts:8340 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_NONFILLED] ${signal.symbol} status=${_openFill.status} ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8350 `console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8354 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_ZERO] ${signal.symbol} filledQty=0 — skipping`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8396 `console.warn(`[#1250][LEVEL_SPEC_INCONSISTENT] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.inconsi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:8399 `console.warn(`[#1250][LEVEL_SPEC_MALFORMED] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.malformed.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:8438 `console.log(`[ENTRY_GEOMETRY][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} arm=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:8444 `console.error(`[ENTRY_GEOMETRY][REFUSED] ${signal.symbol} strategy=${signal.strategy} fill=${actualEntryPrice}` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:8456 `console.error(`[ENTRY_GEOMETRY][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? archErr.message` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:8462 `console.log(`[B-ENTRY-GATE][CHEAPER_FLOOR][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openC` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:8465 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][REFUSED] ${signal.symbol} strategy=${signal.strategy} class=${_ope` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:8476 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? arc` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:8496 `console.log(` Quantity: ${quantity.toFixed(4)}, Position Value: $${positionValue.toFixed(2)}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:8497 `console.log(` Entry Slippage: $${totalSlippage.toFixed(2)}, Entry Fee: $${entryFee.toFixed(2)}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:8500 `console.log(`[27.F.14.B][ActiveEngine] order_computed {symbol:"${signal.symbol}", quantity:${quantity.toFixed(` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:8532 `console.log(`[I7-PM-FOCUS][DUP_GUARD_BLOCK] symbol=${signal.symbol} existingCount=${existingCount} action="ski` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:8557 `console.warn(`[P19-B6.5d][ARCH] TCL-reject signal-eval archive SKIPPED for ${signal.symbol} — unclassifiable (` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:8560 `console.warn(`[B70][ARCH] TCL-reject signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70Err.me` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:8568 `console.log(`[AJ10.3][TRADE_CREATE_START] symbol=${signal.symbol} | strategy=${signal.strategy} | qty=${quanti` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:8590 `console.log(`[10.3] Trade Execute: ${signal.symbol} | Type=${signalType} | Pattern=${patternType || 'N/A'} | S` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:8630 `console.error('[B-SYMBOL-CLASS-IDENTITY][TRADE][STAMP_MISSING] ' + signal.symbol + ' — no valid asset-class st` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:8671 `console.error(`[B8.2][ratio-stamp] stamp failed (open proceeds, NULLs recorded): ${stampErr?.message}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:8766 `console.log(`[AJ10.3][TRADE_RECORD_OK] tradeId=${trade.id} | symbol=${signal.symbol}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/active-execution-engine.ts:8787 `console.log(`[I10-VOLUME] Using FX5 volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volume` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/active-execution-engine.ts:8795 `console.log(`[I10-VOLUME] Using pool volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volum` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/active-execution-engine.ts:8802 `console.log(`[I10-VOLUME] Using Kraken fallback for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${v` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/active-execution-engine.ts:8804 `console.warn(`[I10-VOLUME] Failed to get volume for ${signal.symbol}:`, volError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/active-execution-engine.ts:8933 `console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position race (dedup-return)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/active-execution-engine.ts:8937 `console.error(`[DUP-OPEN-RACE][${this.mode}] failed to delete orphaned record ${trade.id}: ${delErr?.message}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/active-execution-engine.ts:9006 `console.warn(`[B70][ARCH] paper-open admit signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/active-execution-engine.ts:9016 `console.log(`[8.8.3-I6-FIX][WS_SUB_NEW] newSymbol=${signal.symbol} | action=subscribe`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/active-execution-engine.ts:9017 `console.log(`[KrakenWS] Subscribed to ${signal.symbol} for real-time price updates`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/active-execution-engine.ts:9019 `console.warn(`[8.8.3-I6-FIX][WS_SUB_FAILED] symbol=${signal.symbol} error=${wsSubError}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/active-execution-engine.ts:9020 `console.warn(`[KrakenWS] Failed to subscribe to ${signal.symbol} (REST fallback active):`, wsSubError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/active-execution-engine.ts:9042 `console.error('[AJ19-B] Error logging open event:', aj19bErr);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/active-execution-engine.ts:9064 `console.log(`[PaperExecution:${this.mode}] Simulated trade opened: ${signal.symbol} (Trade ID: ${trade.id})`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/active-execution-engine.ts:9070 `console.log(`[8.8.3-I][RTB_CONSUMED] Signal ${consumedSignal.id} consumed for ${signal.symbol}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/active-execution-engine.ts:9073 `console.warn(`[8.8.3-I][RTB_CONSUMED] Failed to consume signal for ${signal.symbol}:`, consumeError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/active-execution-engine.ts:9077 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/services/active-execution-engine.ts:9112 `console.log(`[DB] trade_insert_ok {tradeId:${trade.id}, symbol:${signal.symbol}}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/services/active-execution-engine.ts:9137 `console.warn(`[B-BALANCE-SESSION-PAIRING][AUDIT_MONEY_HELD_NULL] ${signal.symbol}: ${e.reason}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A44 server/services/active-execution-engine.ts:9164 `console.error(`[OPEN][POST_OPEN_THROW] ${signal.symbol} tradeId=${_openedTradeId}: ${err?.message ?? err}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A45 server/services/active-execution-engine.ts:9168 `console.error(`[DB] trade_insert_err {symbol:${signal.symbol}, error:${err.message}}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C8.1#2 server/services/execution/order-placer.ts:67
absent input: ask book · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function openOrder @ server/services/execution/order-placer.ts:64
site: `return { status: 'rejected', reason: 'no_ask_book_for_open', code: 'DEPTH_UNAVAILABLE' };`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/execution/order-placer.ts:67 return `return { status: 'rejected', reason: 'no_ask_book_for_open', code: 'DEPTH_UNAVAILABLE' };` · CLASS: ___ · R6: ___
  - E2 server/services/execution/order-placer.ts:71 return `return { status: 'rejected', reason: 'ask_book_unfillable', code: 'DEPTH_UNFILLABLE' };` · CLASS: ___ · R6: ___
  - E3 server/services/execution/order-placer.ts:81 return `return { status: 'partial', fillPrice, fillQty, requestedQty: req.quantity, feeQuote, slippageQuote, remaining` · CLASS: ___ · R6: ___
  - E4 server/services/execution/order-placer.ts:91 return `return { status: 'filled', fillPrice, fillQty, feeQuote, slippageQuote };` · CLASS: ___ · R6: ___
  - E5 server/services/execution/order-placer.ts:92 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.1#3 server/services/execution/order-placer.ts:71
absent input: ask book · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function openOrder @ server/services/execution/order-placer.ts:64
site: `return { status: 'rejected', reason: 'ask_book_unfillable', code: 'DEPTH_UNFILLABLE' };`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/execution/order-placer.ts:71 return `return { status: 'rejected', reason: 'ask_book_unfillable', code: 'DEPTH_UNFILLABLE' };` · CLASS: ___ · R6: ___
  - E2 server/services/execution/order-placer.ts:81 return `return { status: 'partial', fillPrice, fillQty, requestedQty: req.quantity, feeQuote, slippageQuote, remaining` · CLASS: ___ · R6: ___
  - E3 server/services/execution/order-placer.ts:91 return `return { status: 'filled', fillPrice, fillQty, feeQuote, slippageQuote };` · CLASS: ___ · R6: ___
  - E4 server/services/execution/order-placer.ts:92 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.2#1 server/services/active-execution-engine.ts:1161
absent input: fee row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function feePercentFor @ server/services/active-execution-engine.ts:1146
site: `throw new FeeUnpricedError('[B-SYMBOL-CLASS-IDENTITY][FEE_UNPRICED] no taker fee for ' + symbol + ' (' + _cls `
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:1161 throw `throw new FeeUnpricedError('[B-SYMBOL-CLASS-IDENTITY][FEE_UNPRICED] no taker fee for ' + symbol + ' (' + _cls ` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:1163 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.2#2 server/services/active-execution-engine.ts:8329
absent input: fee row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][OPEN][FEE_UNPRICED] ${signal.symbol} class=${_openClass} — skipping t`
R4a list: of console
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a reads:
  - A1 server/services/active-execution-engine.ts:8334 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_REJECTED] ${signal.symbol} reason=${_openFill.reason} —` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8340 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_NONFILLED] ${signal.symbol} status=${_openFill.status} ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8350 `console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8354 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_ZERO] ${signal.symbol} filledQty=0 — skipping`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:8396 `console.warn(`[#1250][LEVEL_SPEC_INCONSISTENT] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.inconsi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:8399 `console.warn(`[#1250][LEVEL_SPEC_MALFORMED] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.malformed.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:8438 `console.log(`[ENTRY_GEOMETRY][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} arm=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:8444 `console.error(`[ENTRY_GEOMETRY][REFUSED] ${signal.symbol} strategy=${signal.strategy} fill=${actualEntryPrice}` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:8456 `console.error(`[ENTRY_GEOMETRY][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? archErr.message` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:8462 `console.log(`[B-ENTRY-GATE][CHEAPER_FLOOR][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openC` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:8465 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][REFUSED] ${signal.symbol} strategy=${signal.strategy} class=${_ope` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:8476 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? arc` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:8496 `console.log(` Quantity: ${quantity.toFixed(4)}, Position Value: $${positionValue.toFixed(2)}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:8497 `console.log(` Entry Slippage: $${totalSlippage.toFixed(2)}, Entry Fee: $${entryFee.toFixed(2)}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:8500 `console.log(`[27.F.14.B][ActiveEngine] order_computed {symbol:"${signal.symbol}", quantity:${quantity.toFixed(` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:8532 `console.log(`[I7-PM-FOCUS][DUP_GUARD_BLOCK] symbol=${signal.symbol} existingCount=${existingCount} action="ski` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:8557 `console.warn(`[P19-B6.5d][ARCH] TCL-reject signal-eval archive SKIPPED for ${signal.symbol} — unclassifiable (` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:8560 `console.warn(`[B70][ARCH] TCL-reject signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70Err.me` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:8568 `console.log(`[AJ10.3][TRADE_CREATE_START] symbol=${signal.symbol} | strategy=${signal.strategy} | qty=${quanti` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:8590 `console.log(`[10.3] Trade Execute: ${signal.symbol} | Type=${signalType} | Pattern=${patternType || 'N/A'} | S` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:8630 `console.error('[B-SYMBOL-CLASS-IDENTITY][TRADE][STAMP_MISSING] ' + signal.symbol + ' — no valid asset-class st` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:8671 `console.error(`[B8.2][ratio-stamp] stamp failed (open proceeds, NULLs recorded): ${stampErr?.message}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/active-execution-engine.ts:8766 `console.log(`[AJ10.3][TRADE_RECORD_OK] tradeId=${trade.id} | symbol=${signal.symbol}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/active-execution-engine.ts:8787 `console.log(`[I10-VOLUME] Using FX5 volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volume` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/active-execution-engine.ts:8795 `console.log(`[I10-VOLUME] Using pool volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volum` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/active-execution-engine.ts:8802 `console.log(`[I10-VOLUME] Using Kraken fallback for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${v` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/active-execution-engine.ts:8804 `console.warn(`[I10-VOLUME] Failed to get volume for ${signal.symbol}:`, volError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/active-execution-engine.ts:8933 `console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position race (dedup-return)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/active-execution-engine.ts:8937 `console.error(`[DUP-OPEN-RACE][${this.mode}] failed to delete orphaned record ${trade.id}: ${delErr?.message}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/active-execution-engine.ts:9006 `console.warn(`[B70][ARCH] paper-open admit signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/active-execution-engine.ts:9016 `console.log(`[8.8.3-I6-FIX][WS_SUB_NEW] newSymbol=${signal.symbol} | action=subscribe`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/active-execution-engine.ts:9017 `console.log(`[KrakenWS] Subscribed to ${signal.symbol} for real-time price updates`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/active-execution-engine.ts:9019 `console.warn(`[8.8.3-I6-FIX][WS_SUB_FAILED] symbol=${signal.symbol} error=${wsSubError}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/active-execution-engine.ts:9020 `console.warn(`[KrakenWS] Failed to subscribe to ${signal.symbol} (REST fallback active):`, wsSubError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/active-execution-engine.ts:9042 `console.error('[AJ19-B] Error logging open event:', aj19bErr);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/active-execution-engine.ts:9064 `console.log(`[PaperExecution:${this.mode}] Simulated trade opened: ${signal.symbol} (Trade ID: ${trade.id})`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/active-execution-engine.ts:9070 `console.log(`[8.8.3-I][RTB_CONSUMED] Signal ${consumedSignal.id} consumed for ${signal.symbol}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/active-execution-engine.ts:9073 `console.warn(`[8.8.3-I][RTB_CONSUMED] Failed to consume signal for ${signal.symbol}:`, consumeError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/services/active-execution-engine.ts:9077 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/services/active-execution-engine.ts:9112 `console.log(`[DB] trade_insert_ok {tradeId:${trade.id}, symbol:${signal.symbol}}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/services/active-execution-engine.ts:9137 `console.warn(`[B-BALANCE-SESSION-PAIRING][AUDIT_MONEY_HELD_NULL] ${signal.symbol}: ${e.reason}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A44 server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A45 server/services/active-execution-engine.ts:9164 `console.error(`[OPEN][POST_OPEN_THROW] ${signal.symbol} tradeId=${_openedTradeId}: ${err?.message ?? err}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A46 server/services/active-execution-engine.ts:9168 `console.error(`[DB] trade_insert_err {symbol:${signal.symbol}, error:${err.message}}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C8.3#1 server/services/active-execution-engine.ts:8350
absent input: partial book · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill`
R4a list: of console
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a reads:
  - A1 server/services/active-execution-engine.ts:8354 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_ZERO] ${signal.symbol} filledQty=0 — skipping`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8396 `console.warn(`[#1250][LEVEL_SPEC_INCONSISTENT] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.inconsi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8399 `console.warn(`[#1250][LEVEL_SPEC_MALFORMED] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.malformed.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8438 `console.log(`[ENTRY_GEOMETRY][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} arm=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:8444 `console.error(`[ENTRY_GEOMETRY][REFUSED] ${signal.symbol} strategy=${signal.strategy} fill=${actualEntryPrice}` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:8456 `console.error(`[ENTRY_GEOMETRY][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? archErr.message` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:8462 `console.log(`[B-ENTRY-GATE][CHEAPER_FLOOR][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openC` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:8465 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][REFUSED] ${signal.symbol} strategy=${signal.strategy} class=${_ope` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:8476 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? arc` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:8496 `console.log(` Quantity: ${quantity.toFixed(4)}, Position Value: $${positionValue.toFixed(2)}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:8497 `console.log(` Entry Slippage: $${totalSlippage.toFixed(2)}, Entry Fee: $${entryFee.toFixed(2)}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:8500 `console.log(`[27.F.14.B][ActiveEngine] order_computed {symbol:"${signal.symbol}", quantity:${quantity.toFixed(` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:8532 `console.log(`[I7-PM-FOCUS][DUP_GUARD_BLOCK] symbol=${signal.symbol} existingCount=${existingCount} action="ski` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:8557 `console.warn(`[P19-B6.5d][ARCH] TCL-reject signal-eval archive SKIPPED for ${signal.symbol} — unclassifiable (` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:8560 `console.warn(`[B70][ARCH] TCL-reject signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70Err.me` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:8568 `console.log(`[AJ10.3][TRADE_CREATE_START] symbol=${signal.symbol} | strategy=${signal.strategy} | qty=${quanti` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:8590 `console.log(`[10.3] Trade Execute: ${signal.symbol} | Type=${signalType} | Pattern=${patternType || 'N/A'} | S` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:8630 `console.error('[B-SYMBOL-CLASS-IDENTITY][TRADE][STAMP_MISSING] ' + signal.symbol + ' — no valid asset-class st` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:8671 `console.error(`[B8.2][ratio-stamp] stamp failed (open proceeds, NULLs recorded): ${stampErr?.message}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:8766 `console.log(`[AJ10.3][TRADE_RECORD_OK] tradeId=${trade.id} | symbol=${signal.symbol}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:8787 `console.log(`[I10-VOLUME] Using FX5 volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volume` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:8795 `console.log(`[I10-VOLUME] Using pool volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volum` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/active-execution-engine.ts:8802 `console.log(`[I10-VOLUME] Using Kraken fallback for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${v` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/active-execution-engine.ts:8804 `console.warn(`[I10-VOLUME] Failed to get volume for ${signal.symbol}:`, volError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/active-execution-engine.ts:8933 `console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position race (dedup-return)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/active-execution-engine.ts:8937 `console.error(`[DUP-OPEN-RACE][${this.mode}] failed to delete orphaned record ${trade.id}: ${delErr?.message}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/active-execution-engine.ts:9006 `console.warn(`[B70][ARCH] paper-open admit signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/active-execution-engine.ts:9016 `console.log(`[8.8.3-I6-FIX][WS_SUB_NEW] newSymbol=${signal.symbol} | action=subscribe`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/active-execution-engine.ts:9017 `console.log(`[KrakenWS] Subscribed to ${signal.symbol} for real-time price updates`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/active-execution-engine.ts:9019 `console.warn(`[8.8.3-I6-FIX][WS_SUB_FAILED] symbol=${signal.symbol} error=${wsSubError}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/active-execution-engine.ts:9020 `console.warn(`[KrakenWS] Failed to subscribe to ${signal.symbol} (REST fallback active):`, wsSubError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/active-execution-engine.ts:9042 `console.error('[AJ19-B] Error logging open event:', aj19bErr);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/active-execution-engine.ts:9064 `console.log(`[PaperExecution:${this.mode}] Simulated trade opened: ${signal.symbol} (Trade ID: ${trade.id})`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/active-execution-engine.ts:9070 `console.log(`[8.8.3-I][RTB_CONSUMED] Signal ${consumedSignal.id} consumed for ${signal.symbol}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/active-execution-engine.ts:9073 `console.warn(`[8.8.3-I][RTB_CONSUMED] Failed to consume signal for ${signal.symbol}:`, consumeError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/active-execution-engine.ts:9077 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/active-execution-engine.ts:9112 `console.log(`[DB] trade_insert_ok {tradeId:${trade.id}, symbol:${signal.symbol}}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/active-execution-engine.ts:9137 `console.warn(`[B-BALANCE-SESSION-PAIRING][AUDIT_MONEY_HELD_NULL] ${signal.symbol}: ${e.reason}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/services/active-execution-engine.ts:9164 `console.error(`[OPEN][POST_OPEN_THROW] ${signal.symbol} tradeId=${_openedTradeId}: ${err?.message ?? err}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/services/active-execution-engine.ts:9168 `console.error(`[DB] trade_insert_err {symbol:${signal.symbol}, error:${err.message}}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C8.4#1 server/services/active-execution-engine.ts:8281
absent input: per-class target gate row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `let _entryFloor: number | null = null;`
R4a list: of _entryFloor
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a reads:
  - A1 server/services/active-execution-engine.ts:8283 `_entryFloor = getPerClassTargetGate(_openClass, signal.strategy).minRR;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8367 `const _shadow = entryFillShadow({ fill: actualEntryPrice, intended: signal.entryPrice, stop: signal.stopPrice,` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8424 `_entryShadowRec = { intendedEntryPrice: signal.entryPrice, rrFill: _shadow.rrFill, adverseR: _shadow.adverseR,` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8439 `console.log(`[ENTRY_GEOMETRY][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} arm=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C8.4#2 server/services/active-execution-engine.ts:8425
absent input: per-class target gate row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `_entryShadowRec = { intendedEntryPrice: signal.entryPrice, rrFill: _shadow.rrFill, adverseR: _shadow.adverseR,`
R4a list: of _entryShadowRec
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a reads:
  - A1 server/services/active-execution-engine.ts:8452 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8473 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8488 `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8491 `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:8996 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C8.5#1 server/services/active-execution-engine.ts:8586
absent input: signalType / patternType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const signalType = sigMeta.signalType || 'QUANT';`
R4a list: of signalType
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:8590 `console.log(`[10.3] Trade Execute: ${signal.symbol} | Type=${signalType} | Pattern=${patternType || 'N/A'} | S` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8704 `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8704 `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8832 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:8832 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C8.5#2 server/services/active-execution-engine.ts:8705
absent input: signalType / patternType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L`
R4a list: of trade, storage, quantity, actualEntryPrice, _carriedStop, _carriedTarget, entryFee, totalSlippage, _b72EntryFeeRate
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:8766 `console.log(`[AJ10.3][TRADE_RECORD_OK] tradeId=${trade.id} | symbol=${signal.symbol}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8811 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8819 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8819 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:8820 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:8821 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:8822 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:8823 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:8829 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:8829 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:8831 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:8851 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:8867 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:8868 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:8924 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:8933 `console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position race (dedup-return)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:8937 `console.error(`[DUP-OPEN-RACE][${this.mode}] failed to delete orphaned record ${trade.id}: ${delErr?.message}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:8940 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `lost concurrent position r` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:8941 `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/active-execution-engine.ts:9024 `livePricingAdapter.seedLastKnownGoodPrice(signal.symbol, _tradeClass, actualEntryPrice);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/active-execution-engine.ts:9029 `const openPositionsAfter = await storage.getActiveOpenPositions(this.mode);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/active-execution-engine.ts:9031 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/active-execution-engine.ts:9036 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/active-execution-engine.ts:9047 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/services/active-execution-engine.ts:9053 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/services/active-execution-engine.ts:9054 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A44 server/services/active-execution-engine.ts:9055 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A45 server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A46 server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A47 server/services/active-execution-engine.ts:9058 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A48 server/services/active-execution-engine.ts:9059 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A49 server/services/active-execution-engine.ts:9064 `console.log(`[PaperExecution:${this.mode}] Simulated trade opened: ${signal.symbol} (Trade ID: ${trade.id})`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A50 server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A51 server/services/active-execution-engine.ts:9078 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A52 server/services/active-execution-engine.ts:9082 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A53 server/services/active-execution-engine.ts:9083 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A54 server/services/active-execution-engine.ts:9084 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A55 server/services/active-execution-engine.ts:9085 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A56 server/services/active-execution-engine.ts:9092 `_openedTradeId = trade.id;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A57 server/services/active-execution-engine.ts:9094 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A58 server/services/active-execution-engine.ts:9095 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A59 server/services/active-execution-engine.ts:9096 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A60 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A61 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A62 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A63 server/services/active-execution-engine.ts:9104 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A64 server/services/active-execution-engine.ts:9108 `i1RtbDiagnostics.recordOpen(signal.symbol, signal.strategy, trade.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A65 server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A66 server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A67 server/services/active-execution-engine.ts:9112 `console.log(`[DB] trade_insert_ok {tradeId:${trade.id}, symbol:${signal.symbol}}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A68 server/services/active-execution-engine.ts:9117 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A69 server/services/active-execution-engine.ts:9120 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A70 server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A71 server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A72 server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A73 server/services/active-execution-engine.ts:9160 `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C8.5#3 server/services/active-execution-engine.ts:8833
absent input: signalType / patternType · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
R4a list: of position, openPosition, created, _posCreated, storage, quantity, actualEntryPrice, _carriedStop, _carriedTarget, volume24h, entryFee, totalSlippage, _b72EntryFeeRate, _b72cLimit
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:8932 `if (!_posCreated) { console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:9024 `livePricingAdapter.seedLastKnownGoodPrice(signal.symbol, _tradeClass, actualEntryPrice);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:9029 `const openPositionsAfter = await storage.getActiveOpenPositions(this.mode);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:9032 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:9036 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:9053 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/active-execution-engine.ts:9054 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/active-execution-engine.ts:9055 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/active-execution-engine.ts:9058 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/active-execution-engine.ts:9059 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/active-execution-engine.ts:9082 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/active-execution-engine.ts:9083 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/active-execution-engine.ts:9084 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/active-execution-engine.ts:9085 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/active-execution-engine.ts:9094 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/active-execution-engine.ts:9095 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/active-execution-engine.ts:9096 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/active-execution-engine.ts:9104 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/services/active-execution-engine.ts:9120 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A44 server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A45 server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C8.6#1 server/services/active-execution-engine.ts:8739
absent input: sourcePool · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L`
R4a list: of trade, storage, quantity, actualEntryPrice, _carriedStop, _carriedTarget, entryFee, totalSlippage, _b72EntryFeeRate
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:8766 `console.log(`[AJ10.3][TRADE_RECORD_OK] tradeId=${trade.id} | symbol=${signal.symbol}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8811 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8819 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8819 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:8820 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:8821 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:8822 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:8823 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:8829 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:8829 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:8831 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:8851 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:8867 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:8868 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:8924 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:8933 `console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position race (dedup-return)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:8937 `console.error(`[DUP-OPEN-RACE][${this.mode}] failed to delete orphaned record ${trade.id}: ${delErr?.message}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:8940 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `lost concurrent position r` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:8941 `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/active-execution-engine.ts:9024 `livePricingAdapter.seedLastKnownGoodPrice(signal.symbol, _tradeClass, actualEntryPrice);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/active-execution-engine.ts:9029 `const openPositionsAfter = await storage.getActiveOpenPositions(this.mode);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/active-execution-engine.ts:9031 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/active-execution-engine.ts:9036 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/active-execution-engine.ts:9047 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/services/active-execution-engine.ts:9053 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/services/active-execution-engine.ts:9054 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A44 server/services/active-execution-engine.ts:9055 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A45 server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A46 server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A47 server/services/active-execution-engine.ts:9058 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A48 server/services/active-execution-engine.ts:9059 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A49 server/services/active-execution-engine.ts:9064 `console.log(`[PaperExecution:${this.mode}] Simulated trade opened: ${signal.symbol} (Trade ID: ${trade.id})`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A50 server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A51 server/services/active-execution-engine.ts:9078 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A52 server/services/active-execution-engine.ts:9082 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A53 server/services/active-execution-engine.ts:9083 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A54 server/services/active-execution-engine.ts:9084 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A55 server/services/active-execution-engine.ts:9085 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A56 server/services/active-execution-engine.ts:9092 `_openedTradeId = trade.id;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A57 server/services/active-execution-engine.ts:9094 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A58 server/services/active-execution-engine.ts:9095 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A59 server/services/active-execution-engine.ts:9096 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A60 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A61 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A62 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A63 server/services/active-execution-engine.ts:9104 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A64 server/services/active-execution-engine.ts:9108 `i1RtbDiagnostics.recordOpen(signal.symbol, signal.strategy, trade.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A65 server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A66 server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A67 server/services/active-execution-engine.ts:9112 `console.log(`[DB] trade_insert_ok {tradeId:${trade.id}, symbol:${signal.symbol}}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A68 server/services/active-execution-engine.ts:9117 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A69 server/services/active-execution-engine.ts:9120 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A70 server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A71 server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A72 server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A73 server/services/active-execution-engine.ts:9160 `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C8.6#2 server/services/active-execution-engine.ts:8847
absent input: sourcePool · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
R4a list: of position, openPosition, created, _posCreated, storage, quantity, actualEntryPrice, _carriedStop, _carriedTarget, volume24h, entryFee, totalSlippage, _b72EntryFeeRate, _b72cLimit
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:8932 `if (!_posCreated) { console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:9024 `livePricingAdapter.seedLastKnownGoodPrice(signal.symbol, _tradeClass, actualEntryPrice);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:9029 `const openPositionsAfter = await storage.getActiveOpenPositions(this.mode);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:9032 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:9036 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:9053 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/active-execution-engine.ts:9054 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/active-execution-engine.ts:9055 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/active-execution-engine.ts:9058 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/active-execution-engine.ts:9059 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/active-execution-engine.ts:9082 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/active-execution-engine.ts:9083 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/active-execution-engine.ts:9084 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/active-execution-engine.ts:9085 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/active-execution-engine.ts:9094 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/active-execution-engine.ts:9095 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/active-execution-engine.ts:9096 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/active-execution-engine.ts:9104 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/services/active-execution-engine.ts:9120 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A44 server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A45 server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C8.7#1 server/services/active-execution-engine.ts:8877
absent input: ATR · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
R4a list: of position, openPosition, created, _posCreated, storage, quantity, actualEntryPrice, _carriedStop, _carriedTarget, volume24h, entryFee, totalSlippage, _b72EntryFeeRate, _b72cLimit
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:8932 `if (!_posCreated) { console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:9024 `livePricingAdapter.seedLastKnownGoodPrice(signal.symbol, _tradeClass, actualEntryPrice);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:9029 `const openPositionsAfter = await storage.getActiveOpenPositions(this.mode);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:9032 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:9036 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:9053 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/active-execution-engine.ts:9054 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/active-execution-engine.ts:9055 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/active-execution-engine.ts:9058 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/active-execution-engine.ts:9059 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/active-execution-engine.ts:9082 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/active-execution-engine.ts:9083 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/active-execution-engine.ts:9084 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/active-execution-engine.ts:9085 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/active-execution-engine.ts:9094 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/active-execution-engine.ts:9095 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/active-execution-engine.ts:9096 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/active-execution-engine.ts:9104 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/services/active-execution-engine.ts:9120 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A44 server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A45 server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C8.7#2 server/services/active-execution-engine.ts:8889
absent input: ATR · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
R4a list: of position, openPosition, created, _posCreated, storage, quantity, actualEntryPrice, _carriedStop, _carriedTarget, volume24h, entryFee, totalSlippage, _b72EntryFeeRate, _b72cLimit
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:8932 `if (!_posCreated) { console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:9024 `livePricingAdapter.seedLastKnownGoodPrice(signal.symbol, _tradeClass, actualEntryPrice);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:9029 `const openPositionsAfter = await storage.getActiveOpenPositions(this.mode);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:9032 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:9036 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:9053 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/active-execution-engine.ts:9054 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/active-execution-engine.ts:9055 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/active-execution-engine.ts:9058 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/active-execution-engine.ts:9059 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/active-execution-engine.ts:9082 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/active-execution-engine.ts:9083 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/active-execution-engine.ts:9084 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/active-execution-engine.ts:9085 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/active-execution-engine.ts:9094 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/active-execution-engine.ts:9095 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/active-execution-engine.ts:9096 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/active-execution-engine.ts:9104 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/services/active-execution-engine.ts:9120 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A44 server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A45 server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C8.7#3 server/services/atr-record.ts:51
absent input: ATR · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function atrAtOpenStamp @ server/services/atr-record.ts:51
site: `export function atrAtOpenStamp(atr: unknown): { atr_at_open?: number } { const v = positiveFinite(atr); return`
R4a list: of v
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/atr-record.ts:53 return `return v === null ? {} : { atr_at_open: v };` · CLASS: ___ · R6: ___
  - E2 server/services/atr-record.ts:54 fallthrough to function end `` · CLASS: ___ · R6: ___

## C8.9#1 server/services/active-execution-engine.ts:8605
absent input: MCE context · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const _b67_2_1_mce = (() => { try { return getMarketContextEngine(); } catch { return null; } })();`
R4a list: of _b67_2_1_mce
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:8610 `const _b67_2_1_ctx = (_b67Class && _b67_2_1_mce) ? (_b67_2_1_mce.getCachedContext(signal.symbol, _b67Class) ??` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8610 `const _b67_2_1_ctx = (_b67Class && _b67_2_1_mce) ? (_b67_2_1_mce.getCachedContext(signal.symbol, _b67Class) ??` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8611 `const _b67_2_1_macro = _b67_2_1_mce?.getCurrentMacroContext() ?? null;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8612 `const _b67_2_1_phaseWeights = _b67_2_1_mce?.getCurrentPhaseWeights() ?? null;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C8.9#2 server/services/active-execution-engine.ts:8919
absent input: MCE context · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
R4a list: of position, openPosition, created, _posCreated, storage, quantity, actualEntryPrice, _carriedStop, _carriedTarget, volume24h, entryFee, totalSlippage, _b72EntryFeeRate, _b72cLimit
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:8932 `if (!_posCreated) { console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:9024 `livePricingAdapter.seedLastKnownGoodPrice(signal.symbol, _tradeClass, actualEntryPrice);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:9029 `const openPositionsAfter = await storage.getActiveOpenPositions(this.mode);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:9032 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:9036 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:9053 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/active-execution-engine.ts:9054 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/active-execution-engine.ts:9055 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/active-execution-engine.ts:9058 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/active-execution-engine.ts:9059 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/active-execution-engine.ts:9082 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/active-execution-engine.ts:9083 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/active-execution-engine.ts:9084 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/active-execution-engine.ts:9085 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/active-execution-engine.ts:9094 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/active-execution-engine.ts:9095 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/active-execution-engine.ts:9096 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/active-execution-engine.ts:9104 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/services/active-execution-engine.ts:9120 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A44 server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A45 server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C9.1#1 server/services/active-execution-engine.ts:3266
absent input: positions read · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _outageFallbackPositions @ server/services/active-execution-engine.ts:3266
site: `private _outageFallbackPositions(readErr: unknown): Awaited<ReturnType<typeof storage.getActiveOpenPositions>>`
R4a list: of console
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:3270 throw `throw readErr;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:3273 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:3275 return `return this.lastGoodPositions;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:3276 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.1#2 server/services/active-execution-engine.ts:3325
absent input: positions read · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `let positionsReadFailed = false;`
R4a list: of positionsReadFailed
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a reads:
  - A1 server/services/active-execution-engine.ts:3332 `positionsReadFailed = true;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:3334 `openPositions = await this._outageCycleTransition(openPositions, positionsReadFailed);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:3339 `if (!positionsReadFailed && attempt && attempt.epoch === this.paperMakerMonitorEpoch && this.paperMakerRefusal` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:3346 `if (!positionsReadFailed && this.xstockExitReplayPolicy && this.xstockReplayRefusals.size > 0) { const openIds` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C9.2#1 server/services/active-execution-engine.ts:1468
absent input: class stamp on position · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _recordPriceSkip @ server/services/active-execution-engine.ts:1450
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][PRICE_SKIP][STAMP_MISSING] ${position.symbol}: position ${position.id`
R4a list: of console
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:1482 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:1493 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:1509 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:1539 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:1557 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:1479 `console.error(`[B-SYMBOL-CLASS-IDENTITY][PRICE_SKIP][STAMP_MISSING] alert raise failed (the loud log above sta` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:1537 `console.log(`[VENUE_QUIET][STANDING] ${position.symbol}: ${streak} skips (${_copy.dominantReason}, families=${` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:1541 `console.error(`[P19-B8.5][PRICE_SKIP_ESCALATION] ${position.symbol}: ${streak} consecutive exit-monitor ticks ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:1554 `console.error(`[P19-B8.5][PRICE_SKIP_ESCALATION] alert raise failed (the loud log above stands):`, alertErr in` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C9.2#2 server/services/active-execution-engine.ts:3505
absent input: class stamp on position · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `const _posClass = asValidAssetClass((position as { assetClass?: unknown }).assetClass);`
R4a list: of _posClass
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a reads:
  - A1 server/services/active-execution-engine.ts:3506 `if (_posClass === null) { await this._recordPriceSkip(position, 'stamp_missing'); continue; }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:3510 `if (_posClass === 'xstock_spot') { const _eqTick = getLatestEquityTick(position.symbol); // ── P19-B8.5e (`#54` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:4006 `livePricingAdapter.updateCache(normalizeToInternalSymbol(position.symbol), _posClass, currentPrice, 'kraken_eq` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:4011 `const priceResult = await livePricingAdapter.getPriceWithFallback(position.symbol, _posClass, CRYPTO_EXIT_PRIC` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:4164 `livePricingAdapter.updateCache(internalSymbol, _posClass, currentPrice, 'kraken_rest', priceProducer, null, nu` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:4225 `const _bookX = _posClass === 'xstock_spot' ? null : krakenWebSocketAdapter.getBookForFill(normalizeToInternalS` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:4296 `if (_posClass === 'crypto_spot') { const _lsNow = Date.now(); const _lsSym = normalizeToInternalSymbol(positio` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:4464 `const exitCondition = await this.checkExitConditions( position, currentPrice, avgPrice, stopLoss, takeProfit, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:4467 `const exitCondition = await this.checkExitConditions( position, currentPrice, avgPrice, stopLoss, takeProfit, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:4469 `const exitCondition = await this.checkExitConditions( position, currentPrice, avgPrice, stopLoss, takeProfit, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:4474 `const exitCondition = await this.checkExitConditions( position, currentPrice, avgPrice, stopLoss, takeProfit, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:4557 `const _restFillPrice: number | null = _posClass === 'crypto_spot' ? (_lsSel !== null && _lsSel.ok ? _lsSel.quo` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:4559 `const _restFillPrice: number | null = _posClass === 'crypto_spot' ? (_lsSel !== null && _lsSel.ok ? _lsSel.quo` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:4573 `const _targetArrivalMs = _posClass === 'crypto_spot' ? (_lsSel !== null && _lsSel.ok ? _lsSel.quote.quoteArriv` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:4575 `const _targetArrivalMs = _posClass === 'crypto_spot' ? (_lsSel !== null && _lsSel.ok ? _lsSel.quote.quoteArriv` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:4582 `console.log(`[P19-B8.6][EXIT_REST_FILLED] ${position.symbol}: ${_posClass === 'crypto_spot' || _posClass === '` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:4582 `console.log(`[P19-B8.6][EXIT_REST_FILLED] ${position.symbol}: ${_posClass === 'crypto_spot' || _posClass === '` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C9.2#3 server/services/active-execution-engine.ts:5032
absent input: class stamp on position · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `throw new Error( `[TEC_PE_MISSING_ASSET_CLASS] paper position id=${position.id} symbol=${position.symbol} ` + `
R4a list: of JSON
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a reads:
  - A1 server/services/active-execution-engine.ts:5230 `console.warn(`[3n.q8][BOOK_STATE] ${position.symbol} RESTORED_RING_RELEASE pos=${position.id} ` + `openedAtMs=` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C9.3#1 server/core/trading/exit-trigger.ts:74
absent input: bid · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function selectExitTrigger @ server/core/trading/exit-trigger.ts:69
site: `return usable(input.bid) ? { price: input.bid, basis: 'bid', reason: 'ok' } : { price: null, basis: 'none', re`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a list: of this._noTriggerRefusals, this._exitEvalByClass, _evalCls, _ntKey, _ntStreak, this._noTriggerStreak, console, addAlert, _ntRow, _ntPid, rail, alertErr, decision
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of this._noTriggerRefusals ++ (root this._noTriggerRefusals) @ server/services/active-execution-engine.ts:5368, this._exitEvalByClass[_evalCls].refused ++ (root this._ex
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:5435 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:5481 return `return { type: 'target_hit', ...paperXstockPriceExit('target_hit'), price: currentPrice, reason: `Price ${(exi` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:5489 return `return { type: 'stop_hit', ...paperXstockPriceExit('stop_hit'), price: currentPrice, reason: `Price ${(exitTri` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:5509 return `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:5517 return `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:5527 return `return { // Reuse the existing trailing_stop_hit exit bucket on the DB // side so we don't need a new enum — t` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:5568 return `return { type: 'max_holding_period', price: currentPrice, reason: `Max holding period of ${maxHours.toFixed(1)` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:5576 return `return null;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:5577 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:5438 `this._noTriggerStreak.delete(position.id as string);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:5441 `this._noteNoTriggerRailDecision(position.id as string, decision.noDecisionReason);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:5443 `if (decision.modeChanged) { await storage.updateActiveOpenPosition(this.mode, position.id, { tradeMode: 'TRAIL` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:5454 `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:5454 `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:5455 `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:5457 `if (decision.shouldExit) { // ⭐⭐ `8a-P2` F2 — THE EVALUATOR-SCOPED HIT ARM, AND IT IS *NOT* `slHits`/`tpHits`.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:5478 `switch (decision.exitReason) { case 'target_hit': console.log(`[8.8.3-I6][EXIT_TRIGGER] symbol=${position.symb` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:5480 `console.log(`[8.8.3-I6][EXIT_TRIGGER] symbol=${position.symbol} type=target_hit trigger=${exitTrigger.price ??` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:5488 `console.log(`[8.8.3-I6][EXIT_TRIGGER] symbol=${position.symbol} type=stop_hit trigger=${exitTrigger.price ?? c` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:5508 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=break_even_stop trigger=${exitTrigger.price ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:5508 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=break_even_stop trigger=${exitTrigger.price ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:5513 `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:5516 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=trailing_stop_hit trigger=${exitTrigger.pric` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:5516 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=trailing_stop_hit trigger=${exitTrigger.pric` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:5521 `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:5526 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=moonbag_timeout trigger=none mark=${currentP` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
R4b this-field uses:
  - B1 _noTriggerRefusals read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B2 _noTriggerRefusals read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B3 _noTriggerRefusals read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B4 _noTriggerRefusals read server/services/active-execution-engine.ts:4743 `const _evalResidual = this._exitEvalInvoked - this._noTriggerRefusals - this._exitEvalNoHit - this._exitEvalHi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B5 _noTriggerRefusals read server/services/active-execution-engine.ts:4746 `console.error(`[8a-P2][EVAL_PARTITION_BROKEN] residual=${_evalResidual} invoked=${this._exitEvalInvoked} ` + `` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B6 _noTriggerRefusals binding write server/services/active-execution-engine.ts:4766 `this._noTriggerRefusals = 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B7 _noTriggerRefusals binding write server/services/active-execution-engine.ts:4814 `private _noTriggerRefusals = 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B8 _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B9 _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B10 _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B11 _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B12 _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B13 _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B14 _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B15 _exitEvalByClass read server/services/active-execution-engine.ts:4752 `if (this._xsFramesEmitted !== this._exitEvalByClass.xstock.invoked) { console.error(`[3n.q7][XS_FRAME_RECONCIL` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B16 _exitEvalByClass read server/services/active-execution-engine.ts:4753 `console.error(`[3n.q7][XS_FRAME_RECONCILE_BROKEN] emitted=${this._xsFramesEmitted} invoked=${this._exitEvalByC` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B17 _exitEvalByClass read server/services/active-execution-engine.ts:4760 `if (this._exitEvalByClass.xstock.invoked > 0 || Object.values(_xz).some((v) => v > 0)) console.warn(`[B-XSTOCK` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B18 _exitEvalByClass read server/services/active-execution-engine.ts:4760 `if (this._exitEvalByClass.xstock.invoked > 0 || Object.values(_xz).some((v) => v > 0)) console.warn(`[B-XSTOCK` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B19 _exitEvalByClass binding write server/services/active-execution-engine.ts:4768 `this._exitEvalByClass = { crypto: { invoked: 0, refused: 0 }, xstock: { invoked: 0, refused: 0 }, other: { inv` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B20 _exitEvalByClass binding write server/services/active-execution-engine.ts:4837 `private _exitEvalByClass: Record<'crypto' | 'xstock' | 'other', { invoked: number; refused: number }> = { cryp` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B21 _noTriggerStreak binding write server/services/active-execution-engine.ts:1414 `private _noTriggerStreak: Map<string, number> = new Map();` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C9.3#3 server/services/tec-evaluator.ts:339
absent input: bid · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTECExit @ server/services/tec-evaluator.ts:278
site: `if (input.triggerPrice === null || !Number.isFinite(input.triggerPrice) || input.triggerPrice <= 0) { return {`
R4a list: of Number, input
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/tec-evaluator.ts:340 return `return { shouldExit: false, exitReason: null, exitPrice: 0, noDecisionReason: 'no_transactable_side', resolved` · CLASS: ___ · R6: ___
  - E2 server/services/tec-evaluator.ts:371 return `return { shouldExit: true, exitReason: 'stop_hit', exitPrice: input.stopPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E3 server/services/tec-evaluator.ts:380 return `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E4 server/services/tec-evaluator.ts:466 return `return { shouldExit: true, exitReason: 'moonbag_timeout', exitPrice: currentPrice, newStopPrice: update.newSto` · CLASS: ___ · R6: ___
  - E5 server/services/tec-evaluator.ts:481 return `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, // clamp to target for fill` · CLASS: ___ · R6: ___
  - E6 server/services/tec-evaluator.ts:525 return `return { shouldExit: true, exitReason, exitPrice, newStopPrice: update.newStopPrice, modeChanged: update.modeC` · CLASS: ___ · R6: ___
  - E7 server/services/tec-evaluator.ts:540 return `return { shouldExit: false, exitReason: null, exitPrice: currentPrice, ...(discontinuity.active || update.pric` · CLASS: ___ · R6: ___
  - E8 server/services/tec-evaluator.ts:558 return `return { shouldExit: false, exitReason: null, exitPrice: currentPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E9 server/services/tec-evaluator.ts:564 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/tec-evaluator.ts:348 `const triggerPrice = input.triggerPrice;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/tec-evaluator.ts:366 `const atrUnavailableForTrailing = !(input.atr > 0);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/tec-evaluator.ts:367 `if (!input.useTrailing || atrUnavailableForTrailing) { const viaAtrFloor = input.useTrailing && atrUnavailable` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/tec-evaluator.ts:368 `const viaAtrFloor = input.useTrailing && atrUnavailableForTrailing;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/tec-evaluator.ts:369 `if (triggerPrice <= input.stopPrice) { if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/tec-evaluator.ts:370 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} stop_hit via hard floor (useTra` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/tec-evaluator.ts:370 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} stop_hit via hard floor (useTra` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/tec-evaluator.ts:370 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} stop_hit via hard floor (useTra` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/tec-evaluator.ts:374 `return { shouldExit: true, exitReason: 'stop_hit', exitPrice: input.stopPrice, resolvedConstants, };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/tec-evaluator.ts:378 `if (triggerPrice >= input.targetPrice) { if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${inpu` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/tec-evaluator.ts:379 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} target_hit via hard floor (useT` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/tec-evaluator.ts:379 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} target_hit via hard floor (useT` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/tec-evaluator.ts:379 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} target_hit via hard floor (useT` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/tec-evaluator.ts:383 `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, resolvedConstants, };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/tec-evaluator.ts:393 `if (input.useTrailing && input.atr > 0) { const callerMode: CallerMode = input.callerMode ?? 'paper'; // B-NEW` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/tec-evaluator.ts:393 `if (input.useTrailing && input.atr > 0) { const callerMode: CallerMode = input.callerMode ?? 'paper'; // B-NEW` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/tec-evaluator.ts:394 `const callerMode: CallerMode = input.callerMode ?? 'paper';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/tec-evaluator.ts:403 `const tickTs = input.currentTs ?? Date.now();` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/tec-evaluator.ts:404 `const discontinuity = isDiscontinuityActive(input.symbol, triggerPrice, tickTs, resolveSentinelLane(callerMode` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/tec-evaluator.ts:404 `const discontinuity = isDiscontinuityActive(input.symbol, triggerPrice, tickTs, resolveSentinelLane(callerMode` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/tec-evaluator.ts:409 `const moonbagQualified = isMoonbagQualifier( input.context.assetClass, callerMode, // P19-B8.5i — selects VTS ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/tec-evaluator.ts:411 `const moonbagQualified = isMoonbagQualifier( input.context.assetClass, callerMode, // P19-B8.5i — selects VTS ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/tec-evaluator.ts:412 `const moonbagQualified = isMoonbagQualifier( input.context.assetClass, callerMode, // P19-B8.5i — selects VTS ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/tec-evaluator.ts:413 `const moonbagQualified = isMoonbagQualifier( input.context.assetClass, callerMode, // P19-B8.5i — selects VTS ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/tec-evaluator.ts:416 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/tec-evaluator.ts:418 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/tec-evaluator.ts:418 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/tec-evaluator.ts:419 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/tec-evaluator.ts:420 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/tec-evaluator.ts:425 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/tec-evaluator.ts:426 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/tec-evaluator.ts:427 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/tec-evaluator.ts:428 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/tec-evaluator.ts:438 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/tec-evaluator.ts:439 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/tec-evaluator.ts:440 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/tec-evaluator.ts:441 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/tec-evaluator.ts:442 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/tec-evaluator.ts:443 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/tec-evaluator.ts:444 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/services/tec-evaluator.ts:449 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/services/tec-evaluator.ts:454 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/services/tec-evaluator.ts:484 `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, // clamp to target for fill` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A44 server/services/tec-evaluator.ts:497 `if (tecShouldClose(input.tradeId, triggerPrice, tickTs, discontinuity)) { // B65.2-HF3: three distinct close s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A45 server/services/tec-evaluator.ts:523 `exitPrice = input.stopPrice;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C9.4#1 server/services/active-execution-engine.ts:5173
absent input: current price · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `const decision = await evaluateTECExit({ // B80 (2026-05-13): per-trade keying. paper/live positions key by //`
R4a list: of decision
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:5435 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:5481 return `return { type: 'target_hit', ...paperXstockPriceExit('target_hit'), price: currentPrice, reason: `Price ${(exi` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:5489 return `return { type: 'stop_hit', ...paperXstockPriceExit('stop_hit'), price: currentPrice, reason: `Price ${(exitTri` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:5509 return `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:5517 return `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:5527 return `return { // Reuse the existing trailing_stop_hit exit bucket on the DB // side so we don't need a new enum — t` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:5568 return `return { type: 'max_holding_period', price: currentPrice, reason: `Max holding period of ${maxHours.toFixed(1)` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:5576 return `return null;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:5577 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:5210 `if (xsFrame && decision.noDecisionReason === undefined && !decision.priceLevelChecksDeferred) { const tally = ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:5210 `if (xsFrame && decision.noDecisionReason === undefined && !decision.priceLevelChecksDeferred) { const tally = ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:5251 `if (xsFrame !== null && decision.shouldExit && (xsFrame.size === 'size_short' || xsFrame.size === 'size_unknow` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:5260 `const _div = !xsBidArmed && !decision.shouldExit && (_xsBidStop || _xsBidTarget);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:5273 `console.warn(`[8a-P4b][X3_BID_DIVERGENCE_END] ${position.symbol} leg=${_open.leg} ticks=${_open.ticks} durMs=$` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:5297 `const _xsLine = xsExitFrameLine({ symbol: position.symbol, positionId: String(position.id), evalCls: _evalCls,` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:5299 `const _xsLine = xsExitFrameLine({ symbol: position.symbol, positionId: String(position.id), evalCls: _evalCls,` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:5329 `if (decision.newStopPrice !== undefined && stopLoss !== null && decision.newStopPrice > stopLoss) { await stor` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:5329 `if (decision.newStopPrice !== undefined && stopLoss !== null && decision.newStopPrice > stopLoss) { await stor` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:5331 `await storage.updateActiveOpenPosition(this.mode, position.id, { stopLoss: decision.newStopPrice.toString(), }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:5340 `if (decision.newStopPrice !== undefined && stopLoss !== null && avgPrice > 0) { const epsilon = Math.max(0.000` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:5347 `const effectiveDisplayedStop = decision.newStopPrice > stopLoss ? decision.newStopPrice : stopLoss;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:5347 `const effectiveDisplayedStop = decision.newStopPrice > stopLoss ? decision.newStopPrice : stopLoss;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:5348 `const delta = Math.abs(effectiveDisplayedStop - decision.newStopPrice);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:5352 `console.error( `[B80][TEC_KEYING_INVARIANT_VIOLATION] tradeId=${position.id} symbol=${position.symbol} ` + `di` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:5367 `if (decision.noDecisionReason === 'no_transactable_side') { this._noTriggerRefusals++; this._exitEvalByClass[_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:5441 `this._noteNoTriggerRailDecision(position.id as string, decision.noDecisionReason);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:5443 `if (decision.modeChanged) { await storage.updateActiveOpenPosition(this.mode, position.id, { tradeMode: 'TRAIL` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:5454 `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:5454 `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:5455 `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:5457 `if (decision.shouldExit) { // ⭐⭐ `8a-P2` F2 — THE EVALUATOR-SCOPED HIT ARM, AND IT IS *NOT* `slHits`/`tpHits`.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/active-execution-engine.ts:5478 `switch (decision.exitReason) { case 'target_hit': console.log(`[8.8.3-I6][EXIT_TRIGGER] symbol=${position.symb` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/active-execution-engine.ts:5508 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=break_even_stop trigger=${exitTrigger.price ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/active-execution-engine.ts:5513 `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/active-execution-engine.ts:5516 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=trailing_stop_hit trigger=${exitTrigger.pric` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/active-execution-engine.ts:5521 `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C9.4#2 server/services/active-execution-engine.ts:5455
absent input: current price · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.`
R4a list: of this._exitEvalNoHit, this._exitEvalNoMark, decision, undefined
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of this._exitEvalNoHit ++ (root this._exitEvalNoHit) @ server/services/active-execution-engine.ts:5454, this._exitEvalNoMark ++ (root this._exitEvalNoMark) @ server/serv
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:5481 return `return { type: 'target_hit', ...paperXstockPriceExit('target_hit'), price: currentPrice, reason: `Price ${(exi` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:5489 return `return { type: 'stop_hit', ...paperXstockPriceExit('stop_hit'), price: currentPrice, reason: `Price ${(exitTri` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:5509 return `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:5517 return `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:5527 return `return { // Reuse the existing trailing_stop_hit exit bucket on the DB // side so we don't need a new enum — t` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:5568 return `return { type: 'max_holding_period', price: currentPrice, reason: `Max holding period of ${maxHours.toFixed(1)` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:5576 return `return null;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:5577 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:5457 `if (decision.shouldExit) { // ⭐⭐ `8a-P2` F2 — THE EVALUATOR-SCOPED HIT ARM, AND IT IS *NOT* `slHits`/`tpHits`.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:5478 `switch (decision.exitReason) { case 'target_hit': console.log(`[8.8.3-I6][EXIT_TRIGGER] symbol=${position.symb` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:5508 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=break_even_stop trigger=${exitTrigger.price ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:5513 `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:5516 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=trailing_stop_hit trigger=${exitTrigger.pric` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:5521 `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:5554 `const maxHoldingMs = typeof metadata?.maxHoldingMs === 'number' && isFinite(metadata.maxHoldingMs) ? metadata.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:5561 `if (maxHoldingMs !== undefined && this.isMaxHoldEnabled()) { const openTime = new Date(position.openedAt).getT` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
R4b this-field uses:
  - B1 _exitEvalNoHit read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B2 _exitEvalNoHit read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B3 _exitEvalNoHit read server/services/active-execution-engine.ts:4743 `const _evalResidual = this._exitEvalInvoked - this._noTriggerRefusals - this._exitEvalNoHit - this._exitEvalHi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B4 _exitEvalNoHit read server/services/active-execution-engine.ts:4746 `console.error(`[8a-P2][EVAL_PARTITION_BROKEN] residual=${_evalResidual} invoked=${this._exitEvalInvoked} ` + `` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B5 _exitEvalNoHit binding write server/services/active-execution-engine.ts:4769 `this._exitEvalNoHit = 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B6 _exitEvalNoHit binding write server/services/active-execution-engine.ts:4950 `private _exitEvalNoHit = 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B7 _exitEvalNoMark read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B8 _exitEvalNoMark read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B9 _exitEvalNoMark read server/services/active-execution-engine.ts:4743 `const _evalResidual = this._exitEvalInvoked - this._noTriggerRefusals - this._exitEvalNoHit - this._exitEvalHi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B10 _exitEvalNoMark read server/services/active-execution-engine.ts:4746 `console.error(`[8a-P2][EVAL_PARTITION_BROKEN] residual=${_evalResidual} invoked=${this._exitEvalInvoked} ` + `` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B11 _exitEvalNoMark binding write server/services/active-execution-engine.ts:4771 `this._exitEvalNoMark = 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B12 _exitEvalNoMark binding write server/services/active-execution-engine.ts:4952 `private _exitEvalNoMark = 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C9.4#3 server/services/tec-evaluator.ts:285
absent input: current price · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTECExit @ server/services/tec-evaluator.ts:278
site: `if (input.currentPrice === null || !Number.isFinite(input.currentPrice) || input.currentPrice <= 0) { if (inpu`
R4a list: of Number, input
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a reads:
  - A1 server/services/tec-evaluator.ts:306 `const currentPrice = input.currentPrice;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/tec-evaluator.ts:309 `if (input.holdDurationMs > input.maxHoldMs) { return { shouldExit: true, exitReason: 'timeout', exitPrice: cur` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/tec-evaluator.ts:309 `if (input.holdDurationMs > input.maxHoldMs) { return { shouldExit: true, exitReason: 'timeout', exitPrice: cur` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/tec-evaluator.ts:339 `if (input.triggerPrice === null || !Number.isFinite(input.triggerPrice) || input.triggerPrice <= 0) { return {` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/tec-evaluator.ts:339 `if (input.triggerPrice === null || !Number.isFinite(input.triggerPrice) || input.triggerPrice <= 0) { return {` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/tec-evaluator.ts:339 `if (input.triggerPrice === null || !Number.isFinite(input.triggerPrice) || input.triggerPrice <= 0) { return {` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/tec-evaluator.ts:339 `if (input.triggerPrice === null || !Number.isFinite(input.triggerPrice) || input.triggerPrice <= 0) { return {` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/tec-evaluator.ts:348 `const triggerPrice = input.triggerPrice;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/tec-evaluator.ts:366 `const atrUnavailableForTrailing = !(input.atr > 0);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/tec-evaluator.ts:367 `if (!input.useTrailing || atrUnavailableForTrailing) { const viaAtrFloor = input.useTrailing && atrUnavailable` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/tec-evaluator.ts:368 `const viaAtrFloor = input.useTrailing && atrUnavailableForTrailing;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/tec-evaluator.ts:369 `if (triggerPrice <= input.stopPrice) { if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/tec-evaluator.ts:370 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} stop_hit via hard floor (useTra` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/tec-evaluator.ts:370 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} stop_hit via hard floor (useTra` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/tec-evaluator.ts:370 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} stop_hit via hard floor (useTra` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/tec-evaluator.ts:374 `return { shouldExit: true, exitReason: 'stop_hit', exitPrice: input.stopPrice, resolvedConstants, };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/tec-evaluator.ts:378 `if (triggerPrice >= input.targetPrice) { if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${inpu` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/tec-evaluator.ts:379 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} target_hit via hard floor (useT` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/tec-evaluator.ts:379 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} target_hit via hard floor (useT` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/tec-evaluator.ts:379 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} target_hit via hard floor (useT` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/tec-evaluator.ts:383 `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, resolvedConstants, };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/tec-evaluator.ts:393 `if (input.useTrailing && input.atr > 0) { const callerMode: CallerMode = input.callerMode ?? 'paper'; // B-NEW` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/tec-evaluator.ts:393 `if (input.useTrailing && input.atr > 0) { const callerMode: CallerMode = input.callerMode ?? 'paper'; // B-NEW` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/tec-evaluator.ts:394 `const callerMode: CallerMode = input.callerMode ?? 'paper';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/tec-evaluator.ts:403 `const tickTs = input.currentTs ?? Date.now();` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/tec-evaluator.ts:404 `const discontinuity = isDiscontinuityActive(input.symbol, triggerPrice, tickTs, resolveSentinelLane(callerMode` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/tec-evaluator.ts:404 `const discontinuity = isDiscontinuityActive(input.symbol, triggerPrice, tickTs, resolveSentinelLane(callerMode` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/tec-evaluator.ts:409 `const moonbagQualified = isMoonbagQualifier( input.context.assetClass, callerMode, // P19-B8.5i — selects VTS ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/tec-evaluator.ts:411 `const moonbagQualified = isMoonbagQualifier( input.context.assetClass, callerMode, // P19-B8.5i — selects VTS ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/tec-evaluator.ts:412 `const moonbagQualified = isMoonbagQualifier( input.context.assetClass, callerMode, // P19-B8.5i — selects VTS ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/tec-evaluator.ts:413 `const moonbagQualified = isMoonbagQualifier( input.context.assetClass, callerMode, // P19-B8.5i — selects VTS ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/tec-evaluator.ts:416 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/tec-evaluator.ts:418 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/tec-evaluator.ts:418 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/tec-evaluator.ts:419 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/tec-evaluator.ts:420 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/tec-evaluator.ts:425 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/tec-evaluator.ts:426 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/tec-evaluator.ts:427 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/tec-evaluator.ts:428 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/services/tec-evaluator.ts:438 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/services/tec-evaluator.ts:439 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/services/tec-evaluator.ts:440 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A44 server/services/tec-evaluator.ts:441 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A45 server/services/tec-evaluator.ts:442 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A46 server/services/tec-evaluator.ts:443 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A47 server/services/tec-evaluator.ts:444 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A48 server/services/tec-evaluator.ts:449 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A49 server/services/tec-evaluator.ts:454 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A50 server/services/tec-evaluator.ts:484 `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, // clamp to target for fill` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A51 server/services/tec-evaluator.ts:497 `if (tecShouldClose(input.tradeId, triggerPrice, tickTs, discontinuity)) { // B65.2-HF3: three distinct close s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A52 server/services/tec-evaluator.ts:523 `exitPrice = input.stopPrice;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C9.6#1 server/services/active-execution-engine.ts:5016
absent input: atr_at_open · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `const atrAtOpen = readMeasuredOr(metadata?.atr_at_open, 0);`
R4a list: of atrAtOpen
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a reads:
  - A1 server/services/active-execution-engine.ts:5083 `const od = evaluateTECExitDuringOutage({ tradeId: position.id, sentinelLane: this.mode, symbol: position.symbo` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:5172 `const decision = await evaluateTECExit({ // B80 (2026-05-13): per-trade keying. paper/live positions key by //` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C9.6#2 server/services/input-provenance.ts:44
absent input: atr_at_open · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function readMeasuredOr @ server/services/input-provenance.ts:44
site: `export function readMeasuredOr(value: unknown, standIn: number): number { if (value === null || value === unde`
R4a list: of n, Number
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/input-provenance.ts:45 return `return standIn;` · CLASS: ___ · R6: ___
  - E2 server/services/input-provenance.ts:47 return `return Number.isFinite(n) ? n : standIn;` · CLASS: ___ · R6: ___
  - E3 server/services/input-provenance.ts:48 fallthrough to function end `` · CLASS: ___ · R6: ___

## C9.6#3 server/services/tec-evaluator.ts:366
absent input: atr_at_open · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTECExit @ server/services/tec-evaluator.ts:278
site: `const atrUnavailableForTrailing = !(input.atr > 0);`
R4a list: of atrUnavailableForTrailing
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/tec-evaluator.ts:371 return `return { shouldExit: true, exitReason: 'stop_hit', exitPrice: input.stopPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E2 server/services/tec-evaluator.ts:380 return `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E3 server/services/tec-evaluator.ts:466 return `return { shouldExit: true, exitReason: 'moonbag_timeout', exitPrice: currentPrice, newStopPrice: update.newSto` · CLASS: ___ · R6: ___
  - E4 server/services/tec-evaluator.ts:481 return `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, // clamp to target for fill` · CLASS: ___ · R6: ___
  - E5 server/services/tec-evaluator.ts:525 return `return { shouldExit: true, exitReason, exitPrice, newStopPrice: update.newStopPrice, modeChanged: update.modeC` · CLASS: ___ · R6: ___
  - E6 server/services/tec-evaluator.ts:540 return `return { shouldExit: false, exitReason: null, exitPrice: currentPrice, ...(discontinuity.active || update.pric` · CLASS: ___ · R6: ___
  - E7 server/services/tec-evaluator.ts:558 return `return { shouldExit: false, exitReason: null, exitPrice: currentPrice, resolvedConstants, };` · CLASS: ___ · R6: ___
  - E8 server/services/tec-evaluator.ts:564 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/tec-evaluator.ts:367 `if (!input.useTrailing || atrUnavailableForTrailing) { const viaAtrFloor = input.useTrailing && atrUnavailable` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/tec-evaluator.ts:368 `const viaAtrFloor = input.useTrailing && atrUnavailableForTrailing;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C9.8#1 server/services/active-execution-engine.ts:4722
absent input: per-class row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `try { // B-DB-UNREACHABLE-POSTURE PL-2: a position with a held outage hit is decided; it is booked on recovery`
R4a list: of this.outageHits, currentPrice, priceSource, priceProducer, priceObservedAtMs, bookStateAtDecision, bookStateYielded, xsBid, xsAsk, xsSideBasis, xsRawExitFrame, xsReleaseEvaluation, xsArrivedAtMs, xsBidQty, xsAskQty, xsSpread, xsThr, xsThrBasis, xsFrameReason, xsBidTriggerArmed, xsBidTriggerOff, _
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of this._coldMarkTicks ++ (root this._coldMarkTicks) @ server/services/active-execution-engine.ts:3570, this._coldMarkPending .set() (root this._coldMarkPending) @ serve
PATH: ___
exits:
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
R4a reads:
  - A1 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/active-execution-engine.ts:4745 `console.error(`[8a-P2][EVAL_PARTITION_BROKEN] residual=${_evalResidual} invoked=${this._exitEvalInvoked} ` + `` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/active-execution-engine.ts:4753 `console.error(`[3n.q7][XS_FRAME_RECONCILE_BROKEN] emitted=${this._xsFramesEmitted} invoked=${this._exitEvalByC` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/active-execution-engine.ts:4760 `if (this._exitEvalByClass.xstock.invoked > 0 || Object.values(_xz).some((v) => v > 0)) console.warn(`[B-XSTOCK` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/active-execution-engine.ts:4772 `this._venueMarkNonFinite = 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
R4b this-field uses:
  - B1 _coldMarkTicks binding write server/services/active-execution-engine.ts:1379 `private _coldMarkTicks = 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B2 _coldMarkPending binding write server/services/active-execution-engine.ts:1380 `private _coldMarkPending: Map<string, { symbol: string; sinceMs: number; ticks: number; expired: boolean }> = ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B3 _coldMarkPending mutated (.delete()) server/services/active-execution-engine.ts:6721 `this._coldMarkPending.delete(position.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B4 _bookStateSkipStreak binding write server/services/active-execution-engine.ts:1359 `private _bookStateSkipStreak: Map<string, number> = new Map();` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B5 _spreadBlownSkipAcc binding write server/services/active-execution-engine.ts:1371 `private _spreadBlownSkipAcc: Map<string, { n: number; min: number; max: number }> = new Map();` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B6 _spreadBlownSkipAcc read server/services/active-execution-engine.ts:1611 `const acc = this._spreadBlownSkipAcc.get(position.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B7 _spreadBlownSkipAcc mutated (.delete()) server/services/active-execution-engine.ts:1613 `this._spreadBlownSkipAcc.delete(position.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B8 _riMissSig binding write server/services/active-execution-engine.ts:1364 `private _riMissSig: Map<string, string> = new Map();` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B9 _riMissSig mutated (.delete()) server/services/active-execution-engine.ts:5218 `this._riMissSig.delete(position.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B10 _riMissSig mutated (.delete()) server/services/active-execution-engine.ts:6719 `this._riMissSig.delete(position.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B11 _riMissAcc binding write server/services/active-execution-engine.ts:1366 `private _riMissAcc: Map<string, { n: number; min: number; max: number }> = new Map();` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B12 _riMissAcc read server/services/active-execution-engine.ts:5217 `const range = this._riMissAcc.get(position.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B13 _riMissAcc mutated (.delete()) server/services/active-execution-engine.ts:5219 `this._riMissAcc.delete(position.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B14 _riMissAcc read server/services/active-execution-engine.ts:6710 `const _accC = this._riMissAcc.get(position.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B15 _riMissAcc mutated (.delete()) server/services/active-execution-engine.ts:6720 `this._riMissAcc.delete(position.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B16 _venueMarkNonFinite binding write server/services/active-execution-engine.ts:4955 `private _venueMarkNonFinite = 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B17 _priceSkipStreak binding write server/services/active-execution-engine.ts:1337 `private _priceSkipStreak: Map<string, number> = new Map();` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B18 _priceSkipStreak read server/services/active-execution-engine.ts:1451 `const streak = (this._priceSkipStreak.get(position.id) ?? 0) + 1;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B19 _priceSkipStreak mutated (.set()) server/services/active-execution-engine.ts:1452 `this._priceSkipStreak.set(position.id, streak);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B20 _priceSkipStreak mutated (.delete()) server/services/active-execution-engine.ts:1658 `this._priceSkipStreak.delete(id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B21 _priceSkipReasons binding write server/services/active-execution-engine.ts:1341 `private _priceSkipReasons: Map<string, Map<string, number>> = new Map();` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B22 _priceSkipReasons read server/services/active-execution-engine.ts:1453 `const _reasons = this._priceSkipReasons.get(position.id) ?? new Map<string, number>();` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B23 _priceSkipReasons mutated (.set()) server/services/active-execution-engine.ts:1455 `this._priceSkipReasons.set(position.id, _reasons);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B24 _priceSkipReasons mutated (.delete()) server/services/active-execution-engine.ts:1658 `this._priceSkipReasons.delete(id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B25 _priceSkipEscalated binding write server/services/active-execution-engine.ts:1345 `private _priceSkipEscalated: Set<string> = new Set();` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B26 _priceSkipEscalated read server/services/active-execution-engine.ts:1466 `if (!this._priceSkipEscalated.has(position.id)) { this._priceSkipEscalated.add(position.id); console.error(`[B` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B27 _priceSkipEscalated mutated (.add()) server/services/active-execution-engine.ts:1467 `this._priceSkipEscalated.add(position.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B28 _priceSkipEscalated read server/services/active-execution-engine.ts:1511 `if (_crossed && !this._priceSkipEscalated.has(position.id)) { this._priceSkipEscalated.add(position.id); // A ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B29 _priceSkipEscalated mutated (.add()) server/services/active-execution-engine.ts:1512 `this._priceSkipEscalated.add(position.id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B30 _priceSkipEscalated mutated (.delete()) server/services/active-execution-engine.ts:1658 `this._priceSkipEscalated.delete(id);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B31 lastPriceTickTime binding write server/services/active-execution-engine.ts:1329 `private lastPriceTickTime: Map<string, number> = new Map();` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B32 lastPriceTickTime read server/services/active-execution-engine.ts:2464 `const preTickTime = this.lastPriceTickTime.size;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B33 lastPriceTickTime mutated (.clear()) server/services/active-execution-engine.ts:2491 `this.lastPriceTickTime.clear();` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B34 lastPriceTickTime read server/services/active-execution-engine.ts:2497 `console.log(`[ENGINE][RESET] Cleared price snapshot and bar caches (priceHistory=${this.priceHistory.size}, ti` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B35 priceTickLogs binding write server/services/active-execution-engine.ts:1328 `private priceTickLogs: Array<{ symbol: string; refreshedAt: string; diffMs: number }> = [];` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B36 priceTickLogs read server/services/active-execution-engine.ts:2463 `const preTickLogs = this.priceTickLogs.length;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B37 priceTickLogs binding write server/services/active-execution-engine.ts:2490 `this.priceTickLogs = [];` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B38 priceTickLogs read server/services/active-execution-engine.ts:2497 `console.log(`[ENGINE][RESET] Cleared price snapshot and bar caches (priceHistory=${this.priceHistory.size}, ti` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B39 priceTickLogs read server/services/active-execution-engine.ts:9524 `return [...this.priceTickLogs];` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B40 priceTickLogs read server/services/active-execution-engine.ts:9540 `if (this.priceTickLogs.length === 0) { return { logCount: 0, avgIntervalMs: 0, minIntervalMs: 0, maxIntervalMs` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B41 priceTickLogs read server/services/active-execution-engine.ts:9552 `const intervals = this.priceTickLogs.filter(l => l.diffMs > 0).map(l => l.diffMs);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B42 priceTickLogs read server/services/active-execution-engine.ts:9562 `const lastLog = this.priceTickLogs[this.priceTickLogs.length - 1];` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B43 priceTickLogs read server/services/active-execution-engine.ts:9562 `const lastLog = this.priceTickLogs[this.priceTickLogs.length - 1];` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B44 priceTickLogs read server/services/active-execution-engine.ts:9565 `return { logCount: this.priceTickLogs.length, avgIntervalMs, minIntervalMs, maxIntervalMs, isHealthy, lastTick` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B45 lastExitChecks binding write server/services/active-execution-engine.ts:1773 `private lastExitChecks: { symbol: string; slotNumber?: number; price: number; priceSource: string; evaluatedAt` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B46 lastExitChecks read server/services/active-execution-engine.ts:2311 `return { mode: this.mode, isRunning: this.isRunning, lastCycleAt: this.lastCycleAt, // Phase 8.8.3-I7-PM-FOCUS` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C9.8#2 server/services/trailing-exit-controller.ts:430
absent input: per-class row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function refreshTECConfigForClass @ server/services/trailing-exit-controller.ts:419
site: `if (!hasExplicit) { throw new Error( `[TEC_MISSING_PER_CLASS_ROW] module_constants is missing an explicit ` + `
R4a list: of hasExplicit
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/trailing-exit-controller.ts:431 throw `throw new Error( `[TEC_MISSING_PER_CLASS_ROW] module_constants is missing an explicit ` + `per-class row for (` · CLASS: ___ · R6: ___
  - E2 server/services/trailing-exit-controller.ts:492 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.1#1 server/services/active-execution-engine.ts:3104
absent input: class on position · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _refuseUnresolvedRecord @ server/services/active-execution-engine.ts:3104
site: `private async _refuseUnresolvedRecord(position: any, why: string, action: string): Promise<void> { console.err`
R4a list: of console, addAlert, alertErr
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:3125 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.1#2 server/services/active-execution-engine.ts:5902
absent input: class on position · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const _closeClass = asValidAssetClass((position as { assetClass?: unknown }).assetClass);`
R4a list: of _closeClass
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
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
R4a reads:
  - A1 server/services/active-execution-engine.ts:5903 `if (!_closeClass) { await this._refuseUnresolvedRecord(position, `the position has no valid asset class (${Str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:5986 `_mRate = getFrictionForAssetClass(_closeClass).feeRateMaker;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:6000 `const _closeCfg = await resolveFillDepthGateConfig(_closeClass);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:6003 `_closeContract = await resolveCloseFillContractConfig(_closeClass);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:6025 `if (_closeClass === 'xstock_spot' && !rawExitFill && !options?.outageCapture) { const _bsNow = assessBookState` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:6036 `const _closeSnap: DepthSnapshot | null = _outageCap ? outageCaptureDepthSnapshot(_outageCap, performance.now()` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:6065 `_closeFill = await this.orderPlacer.closeOrder({ symbol: position.symbol, side: 'sell', quantity, requestedPri` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:6120 `const _witness = await getTickerWitness(position.symbol, _closeClass);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:6163 `if (_witness && _closeClass === 'crypto_spot' && _closeContract && typeof _closeContract.witnessMaxAgeMs === '` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:6202 `console.log(`[B-EXIT-BOOK-AGE-STAMP][FILL_DEPTH_AGE] symbol=${position.symbol} class=${_closeClass} ageMs=${_f` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
