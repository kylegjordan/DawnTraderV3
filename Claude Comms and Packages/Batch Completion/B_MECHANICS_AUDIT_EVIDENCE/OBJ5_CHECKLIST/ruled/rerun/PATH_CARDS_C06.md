# Path cards · C06 · 28 anchors · exits 119 · R4a reads 184 · R4b uses 0

## C10.2#1 server/services/execution/order-placer.ts:143
absent input: bids · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function closeOrder @ server/services/execution/order-placer.ts:112
site: `console.warn( `[PaperOrderPlacer][CLOSE_COLD_BOOK] ${req.symbol} pos=${req.positionId} — no live bids and no o`
R4a list: of console
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/execution/order-placer.ts:146 return `return { status: 'rejected', reason: 'no live bids and no observed reference', code: 'cold_book' };` · CLASS: ___ · R6: ___
  - E2 server/services/execution/order-placer.ts:155 return `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · CLASS: ___ · R6: ___
  - E3 server/services/execution/order-placer.ts:156 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.3#1 server/services/active-execution-engine.ts:6072
absent input: bids, flatten or outage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_closeFill = await this.orderPlacer.closeOrder({ symbol: position.symbol, side: 'sell', quantity, requestedPri`
R4a list: of _closeFill, this.orderPlacer
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of this.orderPlacer (a method call on it that is not one of the 12 mutators: counted as a write, R4b not run)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:6075 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6078 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6092 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6102 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6195 return `return;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:6087 `if (rawExitFill && (_closeFill.status !== 'filled' || _closeFill.closeSplit?.branch !== 'walk' || _closeFill.c` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:6087 `if (rawExitFill && (_closeFill.status !== 'filled' || _closeFill.closeSplit?.branch !== 'walk' || _closeFill.c` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:6088 `if (rawExitFill && (_closeFill.status !== 'filled' || _closeFill.closeSplit?.branch !== 'walk' || _closeFill.c` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:6088 `if (rawExitFill && (_closeFill.status !== 'filled' || _closeFill.closeSplit?.branch !== 'walk' || _closeFill.c` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:6089 `if (rawExitFill && (_closeFill.status !== 'filled' || _closeFill.closeSplit?.branch !== 'walk' || _closeFill.c` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:6089 `if (rawExitFill && (_closeFill.status !== 'filled' || _closeFill.closeSplit?.branch !== 'walk' || _closeFill.c` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:6090 `if (rawExitFill && (_closeFill.status !== 'filled' || _closeFill.closeSplit?.branch !== 'walk' || _closeFill.c` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:6094 `if (_closeFill.status !== 'filled') { // C3 CLOSE-SEAM STATE RULE: a non-filled close leaves the position OPEN` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:6100 `console.error(`[PaperExecution:${this.mode}][CLOSE_FILL_NONFILLED] ${position.symbol} pos=${positionId} status` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:6100 `console.error(`[PaperExecution:${this.mode}][CLOSE_FILL_NONFILLED] ${position.symbol} pos=${positionId} status` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:6100 `console.error(`[PaperExecution:${this.mode}][CLOSE_FILL_NONFILLED] ${position.symbol} pos=${positionId} status` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:6101 `await this._countCloseRefusal(position, _closeContract, _closeFill.status === 'rejected' ? (_closeFill.code ??` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:6101 `await this._countCloseRefusal(position, _closeContract, _closeFill.status === 'rejected' ? (_closeFill.code ??` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:6101 `await this._countCloseRefusal(position, _closeContract, _closeFill.status === 'rejected' ? (_closeFill.code ??` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:6104 `actualExitPrice = rawExitFill ? rawExitFill.bid : _closeFill.fillPrice;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:6105 `_fillSplit = _closeFill.closeSplit ?? null;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:6106 `exitFee = _closeFill.feeQuote;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:6107 `_takerCloseSlippage = _closeFill.slippageQuote;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C10.3#2 server/services/active-execution-engine.ts:6140
absent input: bids, flatten or outage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `let _learnExcluded = false;`
R4a list: of _learnExcluded
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:6195 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:6149 `_learnExcluded = true;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:6153 `_learnExcluded = true;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:6186 `_learnExcluded = true;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:6738 `if (!_learnExcluded && regimeAtOpen && strategyName && Number.isFinite(netPnlPercent)) { // B-FEED-MISMATCH-FI` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C10.3#3 server/services/active-execution-engine.ts:6146
absent input: bids, flatten or outage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_fillArm = 'walk';`
R4a list: of _fillArm
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:6195 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:6148 `_fillArm = 'outage_capture_unwarm';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:6152 `_fillArm = 'synthetic_reference';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:6155 `_fillArm = _isFlatten ? 'flatten_walk' : 'walk';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:6175 `_fillArm = 'walk_witness_unvouched';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:6179 `_fillArm = 'walk_no_reference';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:6181 `_fillArm = _isFlatten ? 'flatten_walk' : 'walk_stale';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:6185 `_fillArm = 'flatten_walk_diverged';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:6197 `_fillArm = 'walk_yield';` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:6202 `console.log(`[B-EXIT-BOOK-AGE-STAMP][FILL_DEPTH_AGE] symbol=${position.symbol} class=${_closeClass} ageMs=${_f` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:6576 `const close = { // F-G-2 OBJ-0: the shadow arm's record rides from the position onto the closed row so the // ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C10.3#4 server/services/execution/order-placer.ts:136
absent input: bids, flatten or outage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function closeOrder @ server/services/execution/order-placer.ts:112
site: `if (bids && bids.length > 0) { const walked = closeFillFull(req.quantity, bids, penaltyBps); fillPrice = walke`
R4a list: of walked, fillPrice, closeSplit, console, bids
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/execution/order-placer.ts:146 return `return { status: 'rejected', reason: 'no live bids and no observed reference', code: 'cold_book' };` · CLASS: ___ · R6: ___
  - E2 server/services/execution/order-placer.ts:155 return `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · CLASS: ___ · R6: ___
  - E3 server/services/execution/order-placer.ts:156 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/execution/order-placer.ts:152 `const { exitFee: feeQuote, exitSlippage: slippageQuote } = closeFillCosts({ fillPrice, quantity: req.quantity,` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/execution/order-placer.ts:155 `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/execution/order-placer.ts:155 `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C10.4#1 server/services/execution/order-placer.ts:132
absent input: depth short · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function closeOrder @ server/services/execution/order-placer.ts:112
site: `if (bids && bids.length > 0) { const walked = closeFillFull(req.quantity, bids, penaltyBps); fillPrice = walke`
R4a list: of walked, fillPrice, closeSplit, console, bids
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/execution/order-placer.ts:146 return `return { status: 'rejected', reason: 'no live bids and no observed reference', code: 'cold_book' };` · CLASS: ___ · R6: ___
  - E2 server/services/execution/order-placer.ts:155 return `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · CLASS: ___ · R6: ___
  - E3 server/services/execution/order-placer.ts:156 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/execution/order-placer.ts:152 `const { exitFee: feeQuote, exitSlippage: slippageQuote } = closeFillCosts({ fillPrice, quantity: req.quantity,` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/execution/order-placer.ts:155 `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/execution/order-placer.ts:155 `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C10.5#1 server/services/active-execution-engine.ts:5989
absent input: depth config / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} maker leg: `
R4a list: of console
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:5991 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6006 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6018 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6051 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6075 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6078 return `return;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:6092 return `return;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:6102 return `return;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:6195 return `return;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:5998 `console.log(`[P19-B8.6][MAKER_EXIT_FILL:${this.mode}] ${position.symbol}: filled the resting exit at ${_mLimit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:6016 `console.warn(`[#961][RAW_EXIT_HELD] pos=${positionId} symbol=${position.symbol} reason=${grade.reason} attempt` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:6046 `console.warn(`[B-XSTOCK-BID-TRIGGER-RELAND][CLOSE_FILL] ${position.symbol} pos=${positionId} newest row CROSSE` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:6049 `console.warn(`[B-XSTOCK-BID-TRIGGER-RELAND][CLOSE_FILL] ${position.symbol} pos=${positionId} depth_verdict bid` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:6076 `console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} taker leg: ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:6091 `console.warn(`[#961][RAW_EXIT_FILL_MISMATCH] pos=${positionId} symbol=${position.symbol} frame=${rawExitFill.f` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:6100 `console.error(`[PaperExecution:${this.mode}][CLOSE_FILL_NONFILLED] ${position.symbol} pos=${positionId} status` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:6176 `console.warn(`[B-CRYPTO-FEED-WATCHDOG][WITNESS_UNVOUCHED] ${position.symbol} pos=${positionId} reason=${_vouch` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:6193 `console.warn(`[B-FEED-MISMATCH-FIX][CLOSE_REFUSED] ${position.symbol} pos=${positionId} warmth=${_fillBookWarm` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:6202 `console.log(`[B-EXIT-BOOK-AGE-STAMP][FILL_DEPTH_AGE] symbol=${position.symbol} class=${_closeClass} ageMs=${_f` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:6285 `console.error(`[B8.PNL][ANOMALOUS_CLOSE]`, JSON.stringify({ symbol: position.symbol, strategy: position.strate` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:6302 `console.log(`[B8.PNL][CLOSE_COMPUTED]`, JSON.stringify({ symbol: position.symbol, strategy: position.strategyN` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:6643 `console.warn(`[B-DB-UNREACHABLE-POSTURE][CLOSE_ALREADY_BOOKED:${this.mode}] ${position.symbol} pos=${positionI` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:6693 `console.log(`[M5C.1][ACTIVE_TRADE_RECORDED] ${position.symbol}/${position.strategyName} profit=${netPnl.toFixe` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:6695 `console.warn(`[M5C.1][ACTIVE_RECORD_FAILED] ${position.symbol}:`, recordErr);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:6712 `console.warn( `[B-XSTOCK-BID-TRIGGER-RELAND][BOOK_STATE] ${position.symbol} RI_NEAR_MISS_FLUSH pos=${position.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:6777 `console.log( `[B67.4][feedback] skip: ${why} symbol=${position.symbol} strategy=${strategyName ?? 'n/a'}`, );` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:6782 `console.warn( '[B67.4][paper-execution] outcome feedback update failed:', err instanceof Error ? err.message :` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:6805 `console.error(`[B65.2][TEC] Failed to clear trailing state for positionId=${position.id} symbol=${position.sym` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:6812 `console.log(`[AJ19-B][DELETE_SUCCESS] positionId=${positionId} | symbol=${position.symbol}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:6822 `console.log(`[8.8.3-I6-FIX][WS_UNSUB] closedSymbol=${position.symbol} | action=unsubscribe`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:6823 `console.log(`[KrakenWS] Unsubscribed from ${position.symbol} after position close`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/active-execution-engine.ts:6825 `console.log(`[OBJ-5][WS_UNSUB_KEPT] closedSymbol=${position.symbol} | class=${position.assetClass} | still_wan` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/active-execution-engine.ts:6828 `console.warn(`[8.8.3-I6-FIX][WS_UNSUB_FAILED] symbol=${position.symbol} error=${wsUnsubError}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/active-execution-engine.ts:6829 `console.warn(`[KrakenWS] Failed to unsubscribe from ${position.symbol}:`, wsUnsubError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/active-execution-engine.ts:6833 `console.error(`[AJ19-B][DELETE_FAILED] positionId=${positionId} | symbol=${position.symbol} | error=${deleteEr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/active-execution-engine.ts:6872 `console.error('[AJ19-B] Error logging close event:', aj19bErr);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/active-execution-engine.ts:6876 `console.log(`[8.8.3-F][CLOSE]`, JSON.stringify({ tradeId: trade.id, symbol: position.symbol, strategy: positio` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/active-execution-engine.ts:6916 `console.log(`[PaperExecution:${this.mode}] Position ${position.symbol} closed successfully`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/active-execution-engine.ts:6952 `console.log( `[B79.0n.EXECUTION][EMIT_TRADE_CLOSED] mode=${this.mode} class=${_tcAssetClass ?? 'undefined'} sy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C10.5#2 server/services/active-execution-engine.ts:6076
absent input: depth config / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} taker leg: `
R4a list: of console
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:6078 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6092 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6102 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6195 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:6091 `console.warn(`[#961][RAW_EXIT_FILL_MISMATCH] pos=${positionId} symbol=${position.symbol} frame=${rawExitFill.f` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:6100 `console.error(`[PaperExecution:${this.mode}][CLOSE_FILL_NONFILLED] ${position.symbol} pos=${positionId} status` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:6176 `console.warn(`[B-CRYPTO-FEED-WATCHDOG][WITNESS_UNVOUCHED] ${position.symbol} pos=${positionId} reason=${_vouch` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:6193 `console.warn(`[B-FEED-MISMATCH-FIX][CLOSE_REFUSED] ${position.symbol} pos=${positionId} warmth=${_fillBookWarm` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:6202 `console.log(`[B-EXIT-BOOK-AGE-STAMP][FILL_DEPTH_AGE] symbol=${position.symbol} class=${_closeClass} ageMs=${_f` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:6285 `console.error(`[B8.PNL][ANOMALOUS_CLOSE]`, JSON.stringify({ symbol: position.symbol, strategy: position.strate` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:6302 `console.log(`[B8.PNL][CLOSE_COMPUTED]`, JSON.stringify({ symbol: position.symbol, strategy: position.strategyN` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:6643 `console.warn(`[B-DB-UNREACHABLE-POSTURE][CLOSE_ALREADY_BOOKED:${this.mode}] ${position.symbol} pos=${positionI` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:6693 `console.log(`[M5C.1][ACTIVE_TRADE_RECORDED] ${position.symbol}/${position.strategyName} profit=${netPnl.toFixe` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:6695 `console.warn(`[M5C.1][ACTIVE_RECORD_FAILED] ${position.symbol}:`, recordErr);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:6712 `console.warn( `[B-XSTOCK-BID-TRIGGER-RELAND][BOOK_STATE] ${position.symbol} RI_NEAR_MISS_FLUSH pos=${position.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:6777 `console.log( `[B67.4][feedback] skip: ${why} symbol=${position.symbol} strategy=${strategyName ?? 'n/a'}`, );` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:6782 `console.warn( '[B67.4][paper-execution] outcome feedback update failed:', err instanceof Error ? err.message :` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:6805 `console.error(`[B65.2][TEC] Failed to clear trailing state for positionId=${position.id} symbol=${position.sym` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:6812 `console.log(`[AJ19-B][DELETE_SUCCESS] positionId=${positionId} | symbol=${position.symbol}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:6822 `console.log(`[8.8.3-I6-FIX][WS_UNSUB] closedSymbol=${position.symbol} | action=unsubscribe`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:6823 `console.log(`[KrakenWS] Unsubscribed from ${position.symbol} after position close`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:6825 `console.log(`[OBJ-5][WS_UNSUB_KEPT] closedSymbol=${position.symbol} | class=${position.assetClass} | still_wan` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:6828 `console.warn(`[8.8.3-I6-FIX][WS_UNSUB_FAILED] symbol=${position.symbol} error=${wsUnsubError}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:6829 `console.warn(`[KrakenWS] Failed to unsubscribe from ${position.symbol}:`, wsUnsubError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:6833 `console.error(`[AJ19-B][DELETE_FAILED] positionId=${positionId} | symbol=${position.symbol} | error=${deleteEr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:6872 `console.error('[AJ19-B] Error logging close event:', aj19bErr);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/active-execution-engine.ts:6876 `console.log(`[8.8.3-F][CLOSE]`, JSON.stringify({ tradeId: trade.id, symbol: position.symbol, strategy: positio` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/active-execution-engine.ts:6916 `console.log(`[PaperExecution:${this.mode}] Position ${position.symbol} closed successfully`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/active-execution-engine.ts:6952 `console.log( `[B79.0n.EXECUTION][EMIT_TRADE_CLOSED] mode=${this.mode} class=${_tcAssetClass ?? 'undefined'} sy` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C10.5#3 server/services/execution/order-placer.ts:126
absent input: depth config / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function closeOrder @ server/services/execution/order-placer.ts:112
site: `if (typeof penaltyBps !== 'number') { console.error( `[PaperOrderPlacer][CLOSE_NO_DEPTH_CONFIG] ${req.symbol} `
R4a list: of console, penaltyBps
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/execution/order-placer.ts:130 return `return { status: 'rejected', reason: 'fill_depth_gate config unavailable', code: 'no_depth_config' };` · CLASS: ___ · R6: ___
  - E2 server/services/execution/order-placer.ts:146 return `return { status: 'rejected', reason: 'no live bids and no observed reference', code: 'cold_book' };` · CLASS: ___ · R6: ___
  - E3 server/services/execution/order-placer.ts:155 return `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · CLASS: ___ · R6: ___
  - E4 server/services/execution/order-placer.ts:156 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/execution/order-placer.ts:133 `const walked = closeFillFull(req.quantity, bids, penaltyBps);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/execution/order-placer.ts:137 `fillPrice = referenceFillPrice(req.coldBookReferencePrice, penaltyBps);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/execution/order-placer.ts:139 `console.warn( `[PaperOrderPlacer][CLOSE_COLD_BOOK_REFERENCE] ${req.symbol} pos=${req.positionId} — no live bid` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/execution/order-placer.ts:140 `console.warn( `[PaperOrderPlacer][CLOSE_COLD_BOOK_REFERENCE] ${req.symbol} pos=${req.positionId} — no live bid` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/execution/order-placer.ts:143 `console.warn( `[PaperOrderPlacer][CLOSE_COLD_BOOK] ${req.symbol} pos=${req.positionId} — no live bids and no o` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C10.6#1 server/services/active-execution-engine.ts:6227
absent input: entry fee / slippage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const _num = (v: unknown) => (v == null ? NaN : parseFloat(String(v)));`
R4a list: of _num
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:6228 `let entryFee = _num(position.entryFee);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:6229 `let entrySlippage = _num(position.entrySlippage);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:6231 `if (!Number.isFinite(entryFee) && Number.isFinite(_num((trade as any).fees))) { entryFee = _num((trade as any)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:6231 `entryFee = _num((trade as any).fees);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:6232 `if (!Number.isFinite(entrySlippage) && Number.isFinite(_num((trade as any).slippage))) { entrySlippage = _num(` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:6232 `entrySlippage = _num((trade as any).slippage);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C10.9#1 server/services/active-execution-engine.ts:6330
absent input: strategyName · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/active-execution-engine.ts:6315
site: `if (!_learnExcluded) dataAggregator.capture('TRADE_OUTCOME', { symbol: position.symbol, strategy: position.str`
R4a list: of dataAggregator, _learnExcluded
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:6419 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:6345 `if (!_learnExcluded) try { const { archiveExitDecision } = await import('./data-archive/exit-decision-archiver` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C10.9#2 server/services/active-execution-engine.ts:6682
absent input: strategyName · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const paperTradeRecord: PaperTradeRecord = { symbol: position.symbol, strategy: position.strategyName || 'unkn`
R4a list: of paperTradeRecord, Math
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:6692 `recordPaperTrade(paperTradeRecord);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C10.9#3 server/services/active-execution-engine.ts:6958
absent input: strategyName · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `eventBus.emitTradeClosed({ mode: this.mode, symbol: position.symbol, strategy: position.strategyName || 'unkno`
R4a list: of eventBus
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.10#1 server/services/active-execution-engine.ts:6627
absent input: row update · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const result = await storage.closePaperXstockTrade(trade, position, close);`
R4a list: of result, storage
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:6628 `if (!result.committed) return;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:6632 `_persistedTrade = result.trade;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:6638 `_persistedTrade = await storage.updateClosedTrade(this.mode, trade.id, close);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:6655 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: positionId, eventType: 'positio` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:6789 `const slotCountBefore = guardedSlotCountBefore ?? (await storage.getActiveOpenPositions(this.mode)).length;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:6810 `if (!guardedClose) await storage.deleteActiveOpenPosition(this.mode, positionId);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:6837 `const slotCountAfter = (await storage.getActiveOpenPositions(this.mode)).length;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C10.10#2 server/services/active-execution-engine.ts:6628
absent input: row update · asset class shared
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

## C10.12#1 server/services/trade-safety.ts:246
absent input: guardrail row or value · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkSymbolCooldown @ server/services/trade-safety.ts:236
site: `if (!guardrails || guardrails.symbolCooldownMinutes === null || guardrails.symbolCooldownMinutes === undefined`
R4a list: of aj16Diagnostic, guardrails, undefined
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/trade-safety.ts:255 return `return { ok: true };` · CLASS: ___ · R6: ___
  - E2 server/services/trade-safety.ts:268 return `return { ok: true };` · CLASS: ___ · R6: ___
  - E3 server/services/trade-safety.ts:295 return `return { ok: true };` · CLASS: ___ · R6: ___
  - E4 server/services/trade-safety.ts:315 return `return { ok: false, code: 'COOLDOWN', reason: `Symbol ${trade.symbol} is in cooldown period. ${remainingMinute` · CLASS: ___ · R6: ___
  - E5 server/services/trade-safety.ts:332 return `return { ok: true };` · CLASS: ___ · R6: ___
  - E6 server/services/trade-safety.ts:340 return `return { ok: false, code: 'GUARDRAIL_READ_FAIL', reason: 'cooldown check failed — the cooldown cannot be verif` · CLASS: ___ · R6: ___
  - E7 server/services/trade-safety.ts:346 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/trade-safety.ts:258 `const cooldownMinutes = guardrails.symbolCooldownMinutes;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/trade-safety.ts:261 `aj16Diagnostic.logCooldownCheck({ cycleId, symbol: trade.symbol, internalCooldown: false, guardrailCooldown: f` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/trade-safety.ts:288 `aj16Diagnostic.logCooldownCheck({ cycleId, symbol: trade.symbol, internalCooldown: false, guardrailCooldown: f` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/trade-safety.ts:305 `aj16Diagnostic.logCooldownCheck({ cycleId, symbol: trade.symbol, internalCooldown: false, guardrailCooldown: t` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/trade-safety.ts:313 `aj16Diagnostic.logGuardrailBlock(cycleId, trade.symbol, 'COOLDOWN', `${remainingMinutes} minutes remaining`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/trade-safety.ts:323 `aj16Diagnostic.logCooldownCheck({ cycleId, symbol: trade.symbol, internalCooldown: false, guardrailCooldown: f` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C10.12#2 server/services/trade-safety.ts:280
absent input: guardrail row or value · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkSymbolCooldown @ server/services/trade-safety.ts:236
site: `if (!trade.assetClass) { console.warn(`[B-SIZING-DEC-RESTORE][COOLDOWN_CLASS_UNKNOWN] ${trade.symbol}: no asse`
R4a list: of console, trade
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/trade-safety.ts:295 return `return { ok: true };` · CLASS: ___ · R6: ___
  - E2 server/services/trade-safety.ts:315 return `return { ok: false, code: 'COOLDOWN', reason: `Symbol ${trade.symbol} is in cooldown period. ${remainingMinute` · CLASS: ___ · R6: ___
  - E3 server/services/trade-safety.ts:332 return `return { ok: true };` · CLASS: ___ · R6: ___
  - E4 server/services/trade-safety.ts:340 return `return { ok: false, code: 'GUARDRAIL_READ_FAIL', reason: 'cooldown check failed — the cooldown cannot be verif` · CLASS: ___ · R6: ___
  - E5 server/services/trade-safety.ts:346 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/trade-safety.ts:283 `const closedAt = await storage.getLastClosedAtForSymbol(mode, trade.symbol, trade.assetClass ?? null);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/trade-safety.ts:283 `const closedAt = await storage.getLastClosedAtForSymbol(mode, trade.symbol, trade.assetClass ?? null);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/trade-safety.ts:290 `aj16Diagnostic.logCooldownCheck({ cycleId, symbol: trade.symbol, internalCooldown: false, guardrailCooldown: f` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/trade-safety.ts:302 `console.warn(`[8.8.3-H4][GUARDRAIL_BLOCK] code:COOLDOWN, symbol:${trade.symbol}, remaining:${remainingMinutes}` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/trade-safety.ts:302 `console.warn(`[8.8.3-H4][GUARDRAIL_BLOCK] code:COOLDOWN, symbol:${trade.symbol}, remaining:${remainingMinutes}` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/trade-safety.ts:307 `aj16Diagnostic.logCooldownCheck({ cycleId, symbol: trade.symbol, internalCooldown: false, guardrailCooldown: t` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/trade-safety.ts:313 `aj16Diagnostic.logGuardrailBlock(cycleId, trade.symbol, 'COOLDOWN', `${remainingMinutes} minutes remaining`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/trade-safety.ts:318 `return { ok: false, code: 'COOLDOWN', reason: `Symbol ${trade.symbol} is in cooldown period. ${remainingMinute` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/trade-safety.ts:325 `aj16Diagnostic.logCooldownCheck({ cycleId, symbol: trade.symbol, internalCooldown: false, guardrailCooldown: f` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/trade-safety.ts:339 `console.error(`[8.8.3-H4] Error checking cooldown: [B-GUARDRAIL-FAIL-CLOSED][CHECK_THREW check=COOLDOWN mode=$` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/trade-safety.ts:339 `console.error(`[8.8.3-H4] Error checking cooldown: [B-GUARDRAIL-FAIL-CLOSED][CHECK_THREW check=COOLDOWN mode=$` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C10.12#3 server/services/trade-safety.ts:342
absent input: guardrail row or value · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkSymbolCooldown @ server/services/trade-safety.ts:236
site: `return { ok: false, code: 'GUARDRAIL_READ_FAIL', reason: 'cooldown check failed — the cooldown cannot be verif`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/trade-safety.ts:340 return `return { ok: false, code: 'GUARDRAIL_READ_FAIL', reason: 'cooldown check failed — the cooldown cannot be verif` · CLASS: ___ · R6: ___
  - E2 server/services/trade-safety.ts:346 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.13#1 server/services/daily-loss-budget.ts:169
absent input: guardrails row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeDailyLossVerdict @ server/services/daily-loss-budget.ts:167
site: `if (!guardrails) return null;`
R4a list: of guardrails
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/daily-loss-budget.ts:169 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/daily-loss-budget.ts:179 return `return { tier, lossPercent: snap.lossPercent, killThreshold, warn1Loss, warn2Loss, portfolioValue: snap.portfo` · CLASS: ___ · R6: ___
  - E3 server/services/daily-loss-budget.ts:187 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/daily-loss-budget.ts:170 `const g = guardrails as any;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C10.13#2 server/services/daily-loss-budget.ts:316
absent input: guardrails row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateDailyLossBudgetOnClose @ server/services/daily-loss-budget.ts:303
site: `if (!verdict) return;`
R4a list: of verdict
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/daily-loss-budget.ts:316 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/daily-loss-budget.ts:327 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/daily-loss-budget.ts:347 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/daily-loss-budget.ts:385 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/daily-loss-budget.ts:323 `if (verdict.tier === 'kill') { // ★ ATOMIC check-and-set — the re-entrancy circuit breaker. NO await may sit b` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/daily-loss-budget.ts:330 `await doKill(mode, verdict, epoch);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/daily-loss-budget.ts:355 `if (!st.warn1Armed && verdict.lossPercent < verdict.warn1Loss * REARM_FRACTION) { st.warn1Armed = true; st.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/daily-loss-budget.ts:355 `if (!st.warn1Armed && verdict.lossPercent < verdict.warn1Loss * REARM_FRACTION) { st.warn1Armed = true; st.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/daily-loss-budget.ts:356 `if (!st.warn2Armed && verdict.lossPercent < verdict.warn2Loss * REARM_FRACTION) { st.warn2Armed = true; st.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/daily-loss-budget.ts:356 `if (!st.warn2Armed && verdict.lossPercent < verdict.warn2Loss * REARM_FRACTION) { st.warn2Armed = true; st.war` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/daily-loss-budget.ts:360 `if (verdict.tier === 'warn2') { if (st.warn2Armed) { st.warn2Armed = false; st.warn1Armed = false; // lower ti` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/daily-loss-budget.ts:367 `await fireAlert( 'warning', mode, `Daily loss warning (75%) — ${mode}`, `Rolling-24h loss ${verdict.lossPercen` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/daily-loss-budget.ts:367 `await fireAlert( 'warning', mode, `Daily loss warning (75%) — ${mode}`, `Rolling-24h loss ${verdict.lossPercen` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/daily-loss-budget.ts:367 `await fireAlert( 'warning', mode, `Daily loss warning (75%) — ${mode}`, `Rolling-24h loss ${verdict.lossPercen` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/daily-loss-budget.ts:371 `if (verdict.tier === 'warn2') { if (st.warn2Armed) { st.warn2Armed = false; st.warn1Armed = false; // lower ti` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/daily-loss-budget.ts:377 `await fireAlert( 'info', mode, `Daily loss warning (50%) — ${mode}`, `Rolling-24h loss ${verdict.lossPercent.t` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/daily-loss-budget.ts:377 `await fireAlert( 'info', mode, `Daily loss warning (50%) — ${mode}`, `Rolling-24h loss ${verdict.lossPercent.t` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X1.2#1 server/asset_classes/xstock_spot/scanner.ts:849
absent input: ATR, bars, sector · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `if (ohlc.length < minOhlcHistoryBars) continue;`
R4a list: of ohlc, minOhlcHistoryBars
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/scanner.ts:849 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/scanner.ts:851 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/scanner.ts:859 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/asset_classes/xstock_spot/scanner.ts:914 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/asset_classes/xstock_spot/scanner.ts:924 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/scanner.ts:850 `const atr = computeATRFromOHLC(ohlc, xstockDbsAtrPeriod);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/asset_classes/xstock_spot/scanner.ts:862 `const dbsResult = computeDirectionalBias(ohlc, atr, xstockDbsConfig);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/asset_classes/xstock_spot/scanner.ts:864 `const priorOHLC = ohlc.slice(0, -3);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/asset_classes/xstock_spot/scanner.ts:878 `const latestPrice = ohlc[ohlc.length - 1].close;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/asset_classes/xstock_spot/scanner.ts:878 `const latestPrice = ohlc[ohlc.length - 1].close;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/asset_classes/xstock_spot/scanner.ts:911 `const ohlc = ohlcBatch.get(symbol) ?? [];` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/asset_classes/xstock_spot/scanner.ts:912 `if (ohlc.length < minOhlcHistoryBars) { insufficientHistory++; continue; }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/asset_classes/xstock_spot/scanner.ts:912 `if (ohlc.length < minOhlcHistoryBars) { insufficientHistory++; continue; }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/asset_classes/xstock_spot/scanner.ts:922 `const latestBar = ohlc[ohlc.length - 1];` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/asset_classes/xstock_spot/scanner.ts:922 `const latestBar = ohlc[ohlc.length - 1];` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/asset_classes/xstock_spot/scanner.ts:948 `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929
absent input: spread / depth · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const bidAskSpreadPct = enrich?.bidAskSpreadPct ?? -1;`
R4a list: of bidAskSpreadPct
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/scanner.ts:949 `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X1.3#2 server/asset_classes/xstock_spot/scanner.ts:945
absent input: spread / depth · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const askDepthUsd = depth?.askDepthUsd ?? -1;`
R4a list: of askDepthUsd
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/scanner.ts:950 `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X1.4#1 server/asset_classes/xstock_spot/scanner.ts:877
absent input: 24h volume · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const volume24hShares = enrich?.volume24hShares ?? 0;`
R4a list: of volume24hShares
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/scanner.ts:914 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/scanner.ts:924 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/scanner.ts:879 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 && Number.isFinite(latestPrice) &` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/asset_classes/xstock_spot/scanner.ts:879 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 && Number.isFinite(latestPrice) &` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/asset_classes/xstock_spot/scanner.ts:880 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 && Number.isFinite(latestPrice) &` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/asset_classes/xstock_spot/scanner.ts:930 `const volume24hShares = enrich?.volume24hShares ?? 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/asset_classes/xstock_spot/scanner.ts:935 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 ? volume24hShares * price : 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/asset_classes/xstock_spot/scanner.ts:935 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 ? volume24hShares * price : 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/asset_classes/xstock_spot/scanner.ts:936 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 ? volume24hShares * price : 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X1.4#2 server/asset_classes/xstock_spot/scanner.ts:930
absent input: 24h volume · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const volume24hShares = enrich?.volume24hShares ?? 0;`
R4a list: of volume24hShares
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/scanner.ts:935 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 ? volume24hShares * price : 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/asset_classes/xstock_spot/scanner.ts:935 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 ? volume24hShares * price : 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/asset_classes/xstock_spot/scanner.ts:936 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 ? volume24hShares * price : 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X1.5#1 server/asset_classes/xstock_spot/scanner.ts:951
absent input: entry quote · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · CLASS: ___ · R6: ___

## X1.6#1 server/asset_classes/xstock_spot/scanner.ts:924
absent input: last bar close · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `if (!Number.isFinite(price) || price <= 0) continue;`
R4a list: of Number, price
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/asset_classes/xstock_spot/scanner.ts:924 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/asset_classes/xstock_spot/scanner.ts:935 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 ? volume24hShares * price : 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/asset_classes/xstock_spot/scanner.ts:936 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 ? volume24hShares * price : 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/asset_classes/xstock_spot/scanner.ts:948 `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## X2.1#1 server/services/market-context-engine.ts:1311
absent input: propagated DBS · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `directionalBias = propagatedDbs && Number.isFinite(propagatedDbs.score) ? { score: propagatedDbs.score, catego`
R4a list: of directionalBias, Number
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/market-context-engine.ts:1333 throw `throw new Error( `[B67.1] macro context not initialized for ${symbol}. ` + `MCE.start() must complete refreshM` · CLASS: ___ · R6: ___
  - E2 server/services/market-context-engine.ts:1368 throw `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` · CLASS: ___ · R6: ___
  - E3 server/services/market-context-engine.ts:1389 throw `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` · CLASS: ___ · R6: ___
  - E4 server/services/market-context-engine.ts:1396 throw `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` · CLASS: ___ · R6: ___
  - E5 server/services/market-context-engine.ts:1421 throw `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` · CLASS: ___ · R6: ___
  - E6 server/services/market-context-engine.ts:1602 return `return context;` · CLASS: ___ · R6: ___
  - E7 server/services/market-context-engine.ts:1603 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/market-context-engine.ts:1357 `macroModifierValue = typeof v === 'number' && Number.isFinite(v) ? v : 1.0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/market-context-engine.ts:1408 `const regimeResult = calculatePairRegime( ohlcData, directionalBias.score, dbsSlope, macroModifierValue, regim` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/market-context-engine.ts:1434 `const phaseAgeMs = regimePhaseStore.tick(assetClass, symbol, regimeResult.regime, now, { ohlcData, dbsScore: d` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/market-context-engine.ts:1485 `const context: MarketContext = { symbol, timestamp: now, indicators, regime, raw: regimeResult, directionalBia` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/market-context-engine.ts:1511 `console.log( `[Phase14][MCE] ${symbol}: regime=${regimeResult.regime} conf=${regimeResult.confidence.toFixed(3` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/market-context-engine.ts:1511 `console.log( `[Phase14][MCE] ${symbol}: regime=${regimeResult.regime} conf=${regimeResult.confidence.toFixed(3` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/market-context-engine.ts:1526 `directionalBiasStore.updatePair( symbol, directionalBias.score, directionalBias.sentinelZero, volume24h ?? 0 )` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/market-context-engine.ts:1527 `directionalBiasStore.updatePair( symbol, directionalBias.score, directionalBias.sentinelZero, volume24h ?? 0 )` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/market-context-engine.ts:1537 `emitMceTelemetry({ cycleId: this.cycleCounter, symbol, dbsScore: directionalBias.score, dbsCategory: direction` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/market-context-engine.ts:1538 `emitMceTelemetry({ cycleId: this.cycleCounter, symbol, dbsScore: directionalBias.score, dbsCategory: direction` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/market-context-engine.ts:1539 `emitMceTelemetry({ cycleId: this.cycleCounter, symbol, dbsScore: directionalBias.score, dbsCategory: direction` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/market-context-engine.ts:1540 `emitMceTelemetry({ cycleId: this.cycleCounter, symbol, dbsScore: directionalBias.score, dbsCategory: direction` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/market-context-engine.ts:1541 `emitMceTelemetry({ cycleId: this.cycleCounter, symbol, dbsScore: directionalBias.score, dbsCategory: direction` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
