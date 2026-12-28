# OBJ-5 checklists · PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · TS 5.6.3 · program 1469 files · rows 220 · unmatched sites-file lines 0 · not in the program 0

CHUNK C05 · RULED rows 15 · anchors 36 · blank slots 4999
Rows (id · absent input · asset class):
- C8.1 · ask book · shared
- C8.2 · fee row · shared
- C8.3 · partial book · shared
- C8.4 · per-class target gate row · shared
- C8.5 · signalType / patternType · shared
- C8.6 · sourcePool · shared
- C8.7 · ATR · shared
- C8.9 · MCE context · shared
- C9.1 · positions read · shared
- C9.2 · class stamp on position · shared
- C9.3 · bid · crypto
- C9.4 · current price · shared
- C9.6 · atr_at_open · shared
- C9.8 · per-class row · shared
- C10.1 · class on position · shared

## C8.1#1 server/services/active-execution-engine.ts:8334
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_REJECTED] ${signal.symbol} reason=${_openFill.reason} —`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:7700 `await checkGuardrailRisk(this.mode, tradeCandidate)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7744 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → try server/services/active-execution-engine.ts:7743, catch server/services/active-execution-engine.ts:7755 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8054 `await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8080 `await evaluateXstockPriceLiveness(signal.symbol)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8197 `await validatePaperOrderWithVenue({ symbol: signal.symbol, quantity, limitPrice: _b72cLimit, addOrder: (p) => ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8325 `await _openFillPromise` → try server/services/active-execution-engine.ts:8315, catch server/services/active-execution-engine.ts:8326 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8327 `throw feeErr;` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of console (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8340 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_NONFILLED] ${signal.symbol} status=${_openFill.status} ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8350 `console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8354 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_ZERO] ${signal.symbol} filledQty=0 — skipping`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8396 `console.warn(`[#1250][LEVEL_SPEC_INCONSISTENT] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.inconsi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8399 `console.warn(`[#1250][LEVEL_SPEC_MALFORMED] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.malformed.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8438 `console.log(`[ENTRY_GEOMETRY][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} arm=${_` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8444 `console.error(`[ENTRY_GEOMETRY][REFUSED] ${signal.symbol} strategy=${signal.strategy} fill=${actualEntryPrice}` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8456 `console.error(`[ENTRY_GEOMETRY][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? archErr.message` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8462 `console.log(`[B-ENTRY-GATE][CHEAPER_FLOOR][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openC` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8465 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][REFUSED] ${signal.symbol} strategy=${signal.strategy} class=${_ope` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8476 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? arc` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8496 `console.log(` Quantity: ${quantity.toFixed(4)}, Position Value: $${positionValue.toFixed(2)}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8497 `console.log(` Entry Slippage: $${totalSlippage.toFixed(2)}, Entry Fee: $${entryFee.toFixed(2)}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8500 `console.log(`[27.F.14.B][ActiveEngine] order_computed {symbol:"${signal.symbol}", quantity:${quantity.toFixed(` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8532 `console.log(`[I7-PM-FOCUS][DUP_GUARD_BLOCK] symbol=${signal.symbol} existingCount=${existingCount} action="ski` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8557 `console.warn(`[P19-B6.5d][ARCH] TCL-reject signal-eval archive SKIPPED for ${signal.symbol} — unclassifiable (` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8560 `console.warn(`[B70][ARCH] TCL-reject signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70Err.me` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8568 `console.log(`[AJ10.3][TRADE_CREATE_START] symbol=${signal.symbol} | strategy=${signal.strategy} | qty=${quanti` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8590 `console.log(`[10.3] Trade Execute: ${signal.symbol} | Type=${signalType} | Pattern=${patternType || 'N/A'} | S` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8630 `console.error('[B-SYMBOL-CLASS-IDENTITY][TRADE][STAMP_MISSING] ' + signal.symbol + ' — no valid asset-class st` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8671 `console.error(`[B8.2][ratio-stamp] stamp failed (open proceeds, NULLs recorded): ${stampErr?.message}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8766 `console.log(`[AJ10.3][TRADE_RECORD_OK] tradeId=${trade.id} | symbol=${signal.symbol}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8787 `console.log(`[I10-VOLUME] Using FX5 volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volume` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8795 `console.log(`[I10-VOLUME] Using pool volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volum` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8802 `console.log(`[I10-VOLUME] Using Kraken fallback for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${v` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8804 `console.warn(`[I10-VOLUME] Failed to get volume for ${signal.symbol}:`, volError);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8933 `console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position race (dedup-return)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8937 `console.error(`[DUP-OPEN-RACE][${this.mode}] failed to delete orphaned record ${trade.id}: ${delErr?.message}`` · ARM: ___ · SINK: ___ · R6: ___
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
  - server/services/active-execution-engine.ts:9112 `console.log(`[DB] trade_insert_ok {tradeId:${trade.id}, symbol:${signal.symbol}}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9137 `console.warn(`[B-BALANCE-SESSION-PAIRING][AUDIT_MONEY_HELD_NULL] ${signal.symbol}: ${e.reason}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9164 `console.error(`[OPEN][POST_OPEN_THROW] ${signal.symbol} tradeId=${_openedTradeId}: ${err?.message ?? err}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9168 `console.error(`[DB] trade_insert_err {symbol:${signal.symbol}, error:${err.message}}`);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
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

## C8.1#2 server/services/execution/order-placer.ts:67
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function openOrder @ server/services/execution/order-placer.ts:64
site: `return { status: 'rejected', reason: 'no_ask_book_for_open', code: 'DEPTH_UNAVAILABLE' };`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/execution/types.ts:187 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:8314 reference, not a call (passed or stored) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8316 value used · try server/services/active-execution-engine.ts:8315, catch server/services/active-execution-engine.ts:8326 · LANDS: ___
  - server/services/execution/order-placer.test.ts:23 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:35 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:46 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:58 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:67 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:78 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:79 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/execution/order-placer.ts:67 return `return { status: 'rejected', reason: 'no_ask_book_for_open', code: 'DEPTH_UNAVAILABLE' };` · ARM: ___ · R6: ___
  - server/services/execution/order-placer.ts:71 return `return { status: 'rejected', reason: 'ask_book_unfillable', code: 'DEPTH_UNFILLABLE' };` · ARM: ___ · R6: ___
  - server/services/execution/order-placer.ts:81 return `return { status: 'partial', fillPrice, fillQty, requestedQty: req.quantity, feeQuote, slippageQuote, remaining` · ARM: ___ · R6: ___
  - server/services/execution/order-placer.ts:91 return `return { status: 'filled', fillPrice, fillQty, feeQuote, slippageQuote };` · ARM: ___ · R6: ___
  - server/services/execution/order-placer.ts:92 fallthrough to function end `` · ARM: ___ · R6: ___

## C8.1#3 server/services/execution/order-placer.ts:71
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function openOrder @ server/services/execution/order-placer.ts:64
site: `return { status: 'rejected', reason: 'ask_book_unfillable', code: 'DEPTH_UNFILLABLE' };`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/execution/types.ts:187 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:8314 reference, not a call (passed or stored) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8316 value used · try server/services/active-execution-engine.ts:8315, catch server/services/active-execution-engine.ts:8326 · LANDS: ___
  - server/services/execution/order-placer.test.ts:23 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:35 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:46 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:58 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:67 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:78 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:79 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/execution/order-placer.ts:71 return `return { status: 'rejected', reason: 'ask_book_unfillable', code: 'DEPTH_UNFILLABLE' };` · ARM: ___ · R6: ___
  - server/services/execution/order-placer.ts:81 return `return { status: 'partial', fillPrice, fillQty, requestedQty: req.quantity, feeQuote, slippageQuote, remaining` · ARM: ___ · R6: ___
  - server/services/execution/order-placer.ts:91 return `return { status: 'filled', fillPrice, fillQty, feeQuote, slippageQuote };` · ARM: ___ · R6: ___
  - server/services/execution/order-placer.ts:92 fallthrough to function end `` · ARM: ___ · R6: ___

## C8.2#1 server/services/active-execution-engine.ts:1161
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function feePercentFor @ server/services/active-execution-engine.ts:1146
site: `throw new FeeUnpricedError('[B-SYMBOL-CLASS-IDENTITY][FEE_UNPRICED] no taker fee for ' + symbol + ' (' + _cls `
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:1836 value used · none to function boundary · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:1161 throw `throw new FeeUnpricedError('[B-SYMBOL-CLASS-IDENTITY][FEE_UNPRICED] no taker fee for ' + symbol + ' (' + _cls ` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:1163 fallthrough to function end `` · ARM: ___ · R6: ___

## C8.2#2 server/services/active-execution-engine.ts:8329
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][OPEN][FEE_UNPRICED] ${signal.symbol} class=${_openClass} — skipping t`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:7700 `await checkGuardrailRisk(this.mode, tradeCandidate)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7744 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → try server/services/active-execution-engine.ts:7743, catch server/services/active-execution-engine.ts:7755 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8054 `await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8080 `await evaluateXstockPriceLiveness(signal.symbol)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8197 `await validatePaperOrderWithVenue({ symbol: signal.symbol, quantity, limitPrice: _b72cLimit, addOrder: (p) => ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of console (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8334 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_REJECTED] ${signal.symbol} reason=${_openFill.reason} —` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8340 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_NONFILLED] ${signal.symbol} status=${_openFill.status} ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8350 `console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8354 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_ZERO] ${signal.symbol} filledQty=0 — skipping`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8396 `console.warn(`[#1250][LEVEL_SPEC_INCONSISTENT] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.inconsi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8399 `console.warn(`[#1250][LEVEL_SPEC_MALFORMED] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.malformed.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8438 `console.log(`[ENTRY_GEOMETRY][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} arm=${_` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8444 `console.error(`[ENTRY_GEOMETRY][REFUSED] ${signal.symbol} strategy=${signal.strategy} fill=${actualEntryPrice}` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8456 `console.error(`[ENTRY_GEOMETRY][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? archErr.message` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8462 `console.log(`[B-ENTRY-GATE][CHEAPER_FLOOR][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openC` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8465 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][REFUSED] ${signal.symbol} strategy=${signal.strategy} class=${_ope` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8476 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? arc` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8496 `console.log(` Quantity: ${quantity.toFixed(4)}, Position Value: $${positionValue.toFixed(2)}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8497 `console.log(` Entry Slippage: $${totalSlippage.toFixed(2)}, Entry Fee: $${entryFee.toFixed(2)}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8500 `console.log(`[27.F.14.B][ActiveEngine] order_computed {symbol:"${signal.symbol}", quantity:${quantity.toFixed(` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8532 `console.log(`[I7-PM-FOCUS][DUP_GUARD_BLOCK] symbol=${signal.symbol} existingCount=${existingCount} action="ski` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8557 `console.warn(`[P19-B6.5d][ARCH] TCL-reject signal-eval archive SKIPPED for ${signal.symbol} — unclassifiable (` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8560 `console.warn(`[B70][ARCH] TCL-reject signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70Err.me` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8568 `console.log(`[AJ10.3][TRADE_CREATE_START] symbol=${signal.symbol} | strategy=${signal.strategy} | qty=${quanti` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8590 `console.log(`[10.3] Trade Execute: ${signal.symbol} | Type=${signalType} | Pattern=${patternType || 'N/A'} | S` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8630 `console.error('[B-SYMBOL-CLASS-IDENTITY][TRADE][STAMP_MISSING] ' + signal.symbol + ' — no valid asset-class st` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8671 `console.error(`[B8.2][ratio-stamp] stamp failed (open proceeds, NULLs recorded): ${stampErr?.message}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8766 `console.log(`[AJ10.3][TRADE_RECORD_OK] tradeId=${trade.id} | symbol=${signal.symbol}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8787 `console.log(`[I10-VOLUME] Using FX5 volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volume` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8795 `console.log(`[I10-VOLUME] Using pool volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volum` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8802 `console.log(`[I10-VOLUME] Using Kraken fallback for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${v` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8804 `console.warn(`[I10-VOLUME] Failed to get volume for ${signal.symbol}:`, volError);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8933 `console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position race (dedup-return)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8937 `console.error(`[DUP-OPEN-RACE][${this.mode}] failed to delete orphaned record ${trade.id}: ${delErr?.message}`` · ARM: ___ · SINK: ___ · R6: ___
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
  - server/services/active-execution-engine.ts:9112 `console.log(`[DB] trade_insert_ok {tradeId:${trade.id}, symbol:${signal.symbol}}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9137 `console.warn(`[B-BALANCE-SESSION-PAIRING][AUDIT_MONEY_HELD_NULL] ${signal.symbol}: ${e.reason}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9164 `console.error(`[OPEN][POST_OPEN_THROW] ${signal.symbol} tradeId=${_openedTradeId}: ${err?.message ?? err}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9168 `console.error(`[DB] trade_insert_err {symbol:${signal.symbol}, error:${err.message}}`);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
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

## C8.3#1 server/services/active-execution-engine.ts:8350
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:7700 `await checkGuardrailRisk(this.mode, tradeCandidate)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7744 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → try server/services/active-execution-engine.ts:7743, catch server/services/active-execution-engine.ts:7755 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8054 `await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8080 `await evaluateXstockPriceLiveness(signal.symbol)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8197 `await validatePaperOrderWithVenue({ symbol: signal.symbol, quantity, limitPrice: _b72cLimit, addOrder: (p) => ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8325 `await _openFillPromise` → try server/services/active-execution-engine.ts:8315, catch server/services/active-execution-engine.ts:8326 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8327 `throw feeErr;` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of console (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8354 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_ZERO] ${signal.symbol} filledQty=0 — skipping`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8396 `console.warn(`[#1250][LEVEL_SPEC_INCONSISTENT] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.inconsi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8399 `console.warn(`[#1250][LEVEL_SPEC_MALFORMED] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.malformed.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8438 `console.log(`[ENTRY_GEOMETRY][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} arm=${_` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8444 `console.error(`[ENTRY_GEOMETRY][REFUSED] ${signal.symbol} strategy=${signal.strategy} fill=${actualEntryPrice}` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8456 `console.error(`[ENTRY_GEOMETRY][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? archErr.message` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8462 `console.log(`[B-ENTRY-GATE][CHEAPER_FLOOR][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openC` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8465 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][REFUSED] ${signal.symbol} strategy=${signal.strategy} class=${_ope` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8476 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? arc` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8496 `console.log(` Quantity: ${quantity.toFixed(4)}, Position Value: $${positionValue.toFixed(2)}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8497 `console.log(` Entry Slippage: $${totalSlippage.toFixed(2)}, Entry Fee: $${entryFee.toFixed(2)}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8500 `console.log(`[27.F.14.B][ActiveEngine] order_computed {symbol:"${signal.symbol}", quantity:${quantity.toFixed(` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8532 `console.log(`[I7-PM-FOCUS][DUP_GUARD_BLOCK] symbol=${signal.symbol} existingCount=${existingCount} action="ski` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8557 `console.warn(`[P19-B6.5d][ARCH] TCL-reject signal-eval archive SKIPPED for ${signal.symbol} — unclassifiable (` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8560 `console.warn(`[B70][ARCH] TCL-reject signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70Err.me` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8568 `console.log(`[AJ10.3][TRADE_CREATE_START] symbol=${signal.symbol} | strategy=${signal.strategy} | qty=${quanti` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8590 `console.log(`[10.3] Trade Execute: ${signal.symbol} | Type=${signalType} | Pattern=${patternType || 'N/A'} | S` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8630 `console.error('[B-SYMBOL-CLASS-IDENTITY][TRADE][STAMP_MISSING] ' + signal.symbol + ' — no valid asset-class st` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8671 `console.error(`[B8.2][ratio-stamp] stamp failed (open proceeds, NULLs recorded): ${stampErr?.message}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8766 `console.log(`[AJ10.3][TRADE_RECORD_OK] tradeId=${trade.id} | symbol=${signal.symbol}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8787 `console.log(`[I10-VOLUME] Using FX5 volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volume` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8795 `console.log(`[I10-VOLUME] Using pool volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volum` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8802 `console.log(`[I10-VOLUME] Using Kraken fallback for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${v` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8804 `console.warn(`[I10-VOLUME] Failed to get volume for ${signal.symbol}:`, volError);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8933 `console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position race (dedup-return)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8937 `console.error(`[DUP-OPEN-RACE][${this.mode}] failed to delete orphaned record ${trade.id}: ${delErr?.message}`` · ARM: ___ · SINK: ___ · R6: ___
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
  - server/services/active-execution-engine.ts:9112 `console.log(`[DB] trade_insert_ok {tradeId:${trade.id}, symbol:${signal.symbol}}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9137 `console.warn(`[B-BALANCE-SESSION-PAIRING][AUDIT_MONEY_HELD_NULL] ${signal.symbol}: ${e.reason}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9164 `console.error(`[OPEN][POST_OPEN_THROW] ${signal.symbol} tradeId=${_openedTradeId}: ${err?.message ?? err}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9168 `console.error(`[DB] trade_insert_err {symbol:${signal.symbol}, error:${err.message}}`);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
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

## C8.4#1 server/services/active-execution-engine.ts:8281
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `let _entryFloor: number | null = null;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of _entryFloor (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8283 `_entryFloor = getPerClassTargetGate(_openClass, signal.strategy).minRR;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8367 `const _shadow = entryFillShadow({ fill: actualEntryPrice, intended: signal.entryPrice, stop: signal.stopPrice,` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8424 `_entryShadowRec = { intendedEntryPrice: signal.entryPrice, rrFill: _shadow.rrFill, adverseR: _shadow.adverseR,` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8439 `console.log(`[ENTRY_GEOMETRY][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} arm=${_` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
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

## C8.4#2 server/services/active-execution-engine.ts:8425
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `_entryShadowRec = { intendedEntryPrice: signal.entryPrice, rrFill: _shadow.rrFill, adverseR: _shadow.adverseR,`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:7700 `await checkGuardrailRisk(this.mode, tradeCandidate)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7744 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → try server/services/active-execution-engine.ts:7743, catch server/services/active-execution-engine.ts:7755 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8054 `await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8080 `await evaluateXstockPriceLiveness(signal.symbol)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8197 `await validatePaperOrderWithVenue({ symbol: signal.symbol, quantity, limitPrice: _b72cLimit, addOrder: (p) => ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8325 `await _openFillPromise` → try server/services/active-execution-engine.ts:8315, catch server/services/active-execution-engine.ts:8326 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8327 `throw feeErr;` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of _entryShadowRec (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8452 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8473 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8488 `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8491 `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8996 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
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

## C8.5#1 server/services/active-execution-engine.ts:8586
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const signalType = sigMeta.signalType || 'QUANT';`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of signalType (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8590 `console.log(`[10.3] Trade Execute: ${signal.symbol} | Type=${signalType} | Pattern=${patternType || 'N/A'} | S` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8704 `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8704 `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8832 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8832 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9136 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9177 fallthrough to function end `` · ARM: ___ · R6: ___

## C8.5#2 server/services/active-execution-engine.ts:8705
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:7700 `await checkGuardrailRisk(this.mode, tradeCandidate)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7744 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → try server/services/active-execution-engine.ts:7743, catch server/services/active-execution-engine.ts:7755 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8054 `await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8080 `await evaluateXstockPriceLiveness(signal.symbol)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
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
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of trade, storage, quantity, actualEntryPrice, _carriedStop, _carriedTarget, entryFee, totalSlippage, _b72EntryFeeRate (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8766 `console.log(`[AJ10.3][TRADE_RECORD_OK] tradeId=${trade.id} | symbol=${signal.symbol}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8811 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8819 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8819 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8820 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8821 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8822 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8823 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8829 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8829 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8831 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8851 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8867 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8868 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8924 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8933 `console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position race (dedup-return)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8937 `console.error(`[DUP-OPEN-RACE][${this.mode}] failed to delete orphaned record ${trade.id}: ${delErr?.message}`` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8940 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `lost concurrent position r` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8941 `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9024 `livePricingAdapter.seedLastKnownGoodPrice(signal.symbol, _tradeClass, actualEntryPrice);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9029 `const openPositionsAfter = await storage.getActiveOpenPositions(this.mode);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9031 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9036 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9047 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9053 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9054 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9055 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9058 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9059 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9064 `console.log(`[PaperExecution:${this.mode}] Simulated trade opened: ${signal.symbol} (Trade ID: ${trade.id})`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9078 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9082 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9083 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9084 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9085 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9092 `_openedTradeId = trade.id;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9094 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9095 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9096 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9104 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9108 `i1RtbDiagnostics.recordOpen(signal.symbol, signal.strategy, trade.id);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9112 `console.log(`[DB] trade_insert_ok {tradeId:${trade.id}, symbol:${signal.symbol}}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9117 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9120 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9160 `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9136 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9177 fallthrough to function end `` · ARM: ___ · R6: ___

## C8.5#3 server/services/active-execution-engine.ts:8833
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:7700 `await checkGuardrailRisk(this.mode, tradeCandidate)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7744 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → try server/services/active-execution-engine.ts:7743, catch server/services/active-execution-engine.ts:7755 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8054 `await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8080 `await evaluateXstockPriceLiveness(signal.symbol)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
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
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of position, openPosition, created, _posCreated, storage, quantity, actualEntryPrice, _carriedStop, _carriedTarget, volume24h, entryFee, totalSlippage, _b72EntryFeeRate, _b72cLimit (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8932 `if (!_posCreated) { console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9024 `livePricingAdapter.seedLastKnownGoodPrice(signal.symbol, _tradeClass, actualEntryPrice);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9029 `const openPositionsAfter = await storage.getActiveOpenPositions(this.mode);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9032 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9036 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9053 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9054 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9055 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9058 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9059 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9082 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9083 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9084 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9085 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9094 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9095 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9096 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9104 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9120 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9136 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9177 fallthrough to function end `` · ARM: ___ · R6: ___

## C8.6#1 server/services/active-execution-engine.ts:8739
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:7700 `await checkGuardrailRisk(this.mode, tradeCandidate)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7744 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → try server/services/active-execution-engine.ts:7743, catch server/services/active-execution-engine.ts:7755 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8054 `await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8080 `await evaluateXstockPriceLiveness(signal.symbol)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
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
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of trade, storage, quantity, actualEntryPrice, _carriedStop, _carriedTarget, entryFee, totalSlippage, _b72EntryFeeRate (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8766 `console.log(`[AJ10.3][TRADE_RECORD_OK] tradeId=${trade.id} | symbol=${signal.symbol}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8811 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8819 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8819 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8820 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8821 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8822 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8823 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8829 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8829 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8831 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8851 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8867 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8868 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8924 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8933 `console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position race (dedup-return)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8937 `console.error(`[DUP-OPEN-RACE][${this.mode}] failed to delete orphaned record ${trade.id}: ${delErr?.message}`` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8940 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `lost concurrent position r` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8941 `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9024 `livePricingAdapter.seedLastKnownGoodPrice(signal.symbol, _tradeClass, actualEntryPrice);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9029 `const openPositionsAfter = await storage.getActiveOpenPositions(this.mode);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9031 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9036 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9047 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9053 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9054 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9055 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9058 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9059 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9064 `console.log(`[PaperExecution:${this.mode}] Simulated trade opened: ${signal.symbol} (Trade ID: ${trade.id})`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9078 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9082 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9083 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9084 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9085 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9092 `_openedTradeId = trade.id;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9094 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9095 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9096 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9104 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9108 `i1RtbDiagnostics.recordOpen(signal.symbol, signal.strategy, trade.id);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9112 `console.log(`[DB] trade_insert_ok {tradeId:${trade.id}, symbol:${signal.symbol}}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9117 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9120 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9160 `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9136 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9177 fallthrough to function end `` · ARM: ___ · R6: ___

## C8.6#2 server/services/active-execution-engine.ts:8847
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:7700 `await checkGuardrailRisk(this.mode, tradeCandidate)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7744 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → try server/services/active-execution-engine.ts:7743, catch server/services/active-execution-engine.ts:7755 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8054 `await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8080 `await evaluateXstockPriceLiveness(signal.symbol)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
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
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of position, openPosition, created, _posCreated, storage, quantity, actualEntryPrice, _carriedStop, _carriedTarget, volume24h, entryFee, totalSlippage, _b72EntryFeeRate, _b72cLimit (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8932 `if (!_posCreated) { console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9024 `livePricingAdapter.seedLastKnownGoodPrice(signal.symbol, _tradeClass, actualEntryPrice);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9029 `const openPositionsAfter = await storage.getActiveOpenPositions(this.mode);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9032 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9036 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9053 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9054 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9055 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9058 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9059 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9082 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9083 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9084 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9085 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9094 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9095 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9096 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9104 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9120 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9136 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9177 fallthrough to function end `` · ARM: ___ · R6: ___

## C8.7#1 server/services/active-execution-engine.ts:8877
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:7700 `await checkGuardrailRisk(this.mode, tradeCandidate)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7744 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → try server/services/active-execution-engine.ts:7743, catch server/services/active-execution-engine.ts:7755 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8054 `await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8080 `await evaluateXstockPriceLiveness(signal.symbol)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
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
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of position, openPosition, created, _posCreated, storage, quantity, actualEntryPrice, _carriedStop, _carriedTarget, volume24h, entryFee, totalSlippage, _b72EntryFeeRate, _b72cLimit (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8932 `if (!_posCreated) { console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9024 `livePricingAdapter.seedLastKnownGoodPrice(signal.symbol, _tradeClass, actualEntryPrice);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9029 `const openPositionsAfter = await storage.getActiveOpenPositions(this.mode);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9032 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9036 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9053 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9054 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9055 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9058 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9059 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9082 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9083 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9084 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9085 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9094 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9095 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9096 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9104 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9120 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9136 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9177 fallthrough to function end `` · ARM: ___ · R6: ___

## C8.7#2 server/services/active-execution-engine.ts:8889
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:7700 `await checkGuardrailRisk(this.mode, tradeCandidate)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7744 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → try server/services/active-execution-engine.ts:7743, catch server/services/active-execution-engine.ts:7755 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8054 `await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8080 `await evaluateXstockPriceLiveness(signal.symbol)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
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
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of position, openPosition, created, _posCreated, storage, quantity, actualEntryPrice, _carriedStop, _carriedTarget, volume24h, entryFee, totalSlippage, _b72EntryFeeRate, _b72cLimit (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8932 `if (!_posCreated) { console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9024 `livePricingAdapter.seedLastKnownGoodPrice(signal.symbol, _tradeClass, actualEntryPrice);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9029 `const openPositionsAfter = await storage.getActiveOpenPositions(this.mode);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9032 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9036 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9053 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9054 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9055 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9058 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9059 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9082 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9083 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9084 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9085 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9094 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9095 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9096 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9104 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9120 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9136 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9177 fallthrough to function end `` · ARM: ___ · R6: ___

## C8.7#3 server/services/atr-record.ts:51
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function atrAtOpenStamp @ server/services/atr-record.ts:51
site: `export function atrAtOpenStamp(atr: unknown): { atr_at_open?: number } { const v = positiveFinite(atr); return`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:308 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:8877 value used · try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: ___
  - server/services/active-execution-engine.ts:8889 value used · try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: ___
  - server/tests/unit/b-xstock-atr-record.test.ts:31 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-xstock-atr-record.test.ts:68 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-xstock-atr-record.test.ts:69 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-xstock-atr-record.test.ts:73 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-xstock-atr-record.test.ts:74 value used [test] · none to function boundary · LANDS: ___
**R4a forward reads** of v (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/atr-record.ts:53 return `return v === null ? {} : { atr_at_open: v };` · ARM: ___ · R6: ___
  - server/services/atr-record.ts:54 fallthrough to function end `` · ARM: ___ · R6: ___

## C8.9#1 server/services/active-execution-engine.ts:8605
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const _b67_2_1_mce = (() => { try { return getMarketContextEngine(); } catch { return null; } })();`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of _b67_2_1_mce (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8610 `const _b67_2_1_ctx = (_b67Class && _b67_2_1_mce) ? (_b67_2_1_mce.getCachedContext(signal.symbol, _b67Class) ??` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8610 `const _b67_2_1_ctx = (_b67Class && _b67_2_1_mce) ? (_b67_2_1_mce.getCachedContext(signal.symbol, _b67Class) ??` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8611 `const _b67_2_1_macro = _b67_2_1_mce?.getCurrentMacroContext() ?? null;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8612 `const _b67_2_1_phaseWeights = _b67_2_1_mce?.getCurrentPhaseWeights() ?? null;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9136 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9177 fallthrough to function end `` · ARM: ___ · R6: ___

## C8.9#2 server/services/active-execution-engine.ts:8919
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:7700 `await checkGuardrailRisk(this.mode, tradeCandidate)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7744 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → try server/services/active-execution-engine.ts:7743, catch server/services/active-execution-engine.ts:7755 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8054 `await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8080 `await evaluateXstockPriceLiveness(signal.symbol)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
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
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of position, openPosition, created, _posCreated, storage, quantity, actualEntryPrice, _carriedStop, _carriedTarget, volume24h, entryFee, totalSlippage, _b72EntryFeeRate, _b72cLimit (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8932 `if (!_posCreated) { console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8935 `await storage.deleteClosedTrade(this.mode, trade.id);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8952 `void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => { if (!recorded) console.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8995 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9003 `archiveSignalEval({ mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetCla` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9024 `livePricingAdapter.seedLastKnownGoodPrice(signal.symbol, _tradeClass, actualEntryPrice);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9029 `const openPositionsAfter = await storage.getActiveOpenPositions(this.mode);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9032 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9034 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9036 `await aj19bDiagnostic.logOpen({ tradeId: trade.id, positionId: openPosition.id, symbol: signal.symbol, quantit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9046 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9050 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9053 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9054 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9055 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9056 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9058 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9059 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: null, eventType: 'position_open` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9068 `const consumedSignal = await storage.consumeSignalBySymbol(this.mode, signal.symbol);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9082 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9083 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9084 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9085 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9094 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9095 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9096 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9103 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9104 `_openedAudit = { entryPrice: actualEntryPrice.toString(), stopPrice: _carriedStop.toString(), targetPrice: _ca` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9109 `i1TradeLifecycleDiagnostics.logOpen(trade.id, signal.symbol, signal.strategy, actualEntryPrice, 'normal');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9120 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9121 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9136 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9177 fallthrough to function end `` · ARM: ___ · R6: ___

## C9.1#1 server/services/active-execution-engine.ts:3266
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _outageFallbackPositions @ server/services/active-execution-engine.ts:3266
site: `private _outageFallbackPositions(readErr: unknown): Awaited<ReturnType<typeof storage.getActiveOpenPositions>>`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:3329 value used · none to function boundary · LANDS: ___
**R4a forward reads** of console (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:3270 throw `throw readErr;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:3273 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:3275 return `return this.lastGoodPositions;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:3276 fallthrough to function end `` · ARM: ___ · R6: ___

## C9.1#2 server/services/active-execution-engine.ts:3325
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `let positionsReadFailed = false;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:3327 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:3326, catch server/services/active-execution-engine.ts:3328 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3334 `await this._outageCycleTransition(openPositions, positionsReadFailed)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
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
**R4a forward reads** of positionsReadFailed (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:3332 `positionsReadFailed = true;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3334 `openPositions = await this._outageCycleTransition(openPositions, positionsReadFailed);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3339 `if (!positionsReadFailed && attempt && attempt.epoch === this.paperMakerMonitorEpoch && this.paperMakerRefusal` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3346 `if (!positionsReadFailed && this.xstockExitReplayPolicy && this.xstockReplayRefusals.size > 0) { const openIds` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:3330 return `return;` · ARM: ___ · R6: ___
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

## C9.2#1 server/services/active-execution-engine.ts:1468
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _recordPriceSkip @ server/services/active-execution-engine.ts:1450
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][PRICE_SKIP][STAMP_MISSING] ${position.symbol}: position ${position.id`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:1470 `await import('./system-alerts.js')` → try server/services/active-execution-engine.ts:1469, catch server/services/active-execution-engine.ts:1478 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:1471 `await addAlert({ triggers_at: new Date(), category: 'breakage', severity: 'critical', title: `Open position ${` → try server/services/active-execution-engine.ts:1469, catch server/services/active-execution-engine.ts:1478 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:1496 `await import('./system-alerts.js')` → try server/services/active-execution-engine.ts:1495, catch server/services/active-execution-engine.ts:1504 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:1497 `await addAlert({ triggers_at: new Date(), category: 'breakage', severity: 'warning', title: `Price-skip thresh` → try server/services/active-execution-engine.ts:1495, catch server/services/active-execution-engine.ts:1504 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:1538 `await this._joinVenueQuietStanding(position, _meta)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:1543 `await import('./system-alerts.js')` → try server/services/active-execution-engine.ts:1542, catch server/services/active-execution-engine.ts:1553 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:1544 `await addAlert({ triggers_at: new Date(), category: 'breakage', severity: 'warning', title: _copy.title, body:` → try server/services/active-execution-engine.ts:1542, catch server/services/active-execution-engine.ts:1553 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:3507 await · try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___
  - server/services/active-execution-engine.ts:3534 await · try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___
  - server/services/active-execution-engine.ts:3540 await · try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___
  - server/services/active-execution-engine.ts:3586 await · try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___
  - server/services/active-execution-engine.ts:3607 await · try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___
  - server/services/active-execution-engine.ts:3636 await · try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___
  - server/services/active-execution-engine.ts:3783 await · try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___
  - server/services/active-execution-engine.ts:3939 await · try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___
  - server/services/active-execution-engine.ts:4119 await · try server/services/active-execution-engine.ts:4093, catch server/services/active-execution-engine.ts:4166 · LANDS: ___
  - server/services/active-execution-engine.ts:4174 await · try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___
  - server/services/active-execution-engine.ts:5094 await · none to function boundary · LANDS: ___
**R4a forward reads** of console (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:1479 `console.error(`[B-SYMBOL-CLASS-IDENTITY][PRICE_SKIP][STAMP_MISSING] alert raise failed (the loud log above sta` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:1537 `console.log(`[VENUE_QUIET][STANDING] ${position.symbol}: ${streak} skips (${_copy.dominantReason}, families=${` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:1541 `console.error(`[P19-B8.5][PRICE_SKIP_ESCALATION] ${position.symbol}: ${streak} consecutive exit-monitor ticks ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:1554 `console.error(`[P19-B8.5][PRICE_SKIP_ESCALATION] alert raise failed (the loud log above stands):`, alertErr in` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:1482 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:1493 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:1509 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:1539 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:1557 fallthrough to function end `` · ARM: ___ · R6: ___

## C9.2#2 server/services/active-execution-engine.ts:3505
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `const _posClass = asValidAssetClass((position as { assetClass?: unknown }).assetClass);`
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
**R4a forward reads** of _posClass (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:3506 `if (_posClass === null) { await this._recordPriceSkip(position, 'stamp_missing'); continue; }` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3510 `if (_posClass === 'xstock_spot') { const _eqTick = getLatestEquityTick(position.symbol); // ── P19-B8.5e (`#54` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4006 `livePricingAdapter.updateCache(normalizeToInternalSymbol(position.symbol), _posClass, currentPrice, 'kraken_eq` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4011 `const priceResult = await livePricingAdapter.getPriceWithFallback(position.symbol, _posClass, CRYPTO_EXIT_PRIC` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4164 `livePricingAdapter.updateCache(internalSymbol, _posClass, currentPrice, 'kraken_rest', priceProducer, null, nu` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4225 `const _bookX = _posClass === 'xstock_spot' ? null : krakenWebSocketAdapter.getBookForFill(normalizeToInternalS` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4296 `if (_posClass === 'crypto_spot') { const _lsNow = Date.now(); const _lsSym = normalizeToInternalSymbol(positio` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4464 `const exitCondition = await this.checkExitConditions( position, currentPrice, avgPrice, stopLoss, takeProfit, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4467 `const exitCondition = await this.checkExitConditions( position, currentPrice, avgPrice, stopLoss, takeProfit, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4469 `const exitCondition = await this.checkExitConditions( position, currentPrice, avgPrice, stopLoss, takeProfit, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4474 `const exitCondition = await this.checkExitConditions( position, currentPrice, avgPrice, stopLoss, takeProfit, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4557 `const _restFillPrice: number | null = _posClass === 'crypto_spot' ? (_lsSel !== null && _lsSel.ok ? _lsSel.quo` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4559 `const _restFillPrice: number | null = _posClass === 'crypto_spot' ? (_lsSel !== null && _lsSel.ok ? _lsSel.quo` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4573 `const _targetArrivalMs = _posClass === 'crypto_spot' ? (_lsSel !== null && _lsSel.ok ? _lsSel.quote.quoteArriv` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4575 `const _targetArrivalMs = _posClass === 'crypto_spot' ? (_lsSel !== null && _lsSel.ok ? _lsSel.quote.quoteArriv` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4582 `console.log(`[P19-B8.6][EXIT_REST_FILLED] ${position.symbol}: ${_posClass === 'crypto_spot' || _posClass === '` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4582 `console.log(`[P19-B8.6][EXIT_REST_FILLED] ${position.symbol}: ${_posClass === 'crypto_spot' || _posClass === '` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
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

## C9.2#3 server/services/active-execution-engine.ts:5032
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `throw new Error( `[TEC_PE_MISSING_ASSET_CLASS] paper position id=${position.id} symbol=${position.symbol} ` + `
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:5040 `await import('./trailing-exit-controller.js')` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5094 `await this._recordPriceSkip(position, 'outage_no_real_price', od.noDecisionReason)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5153 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5156 `await evaluateTECExit({ // B80 (2026-05-13): per-trade keying. paper/live positions key by // the DB row id (a` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5330 `await storage.updateActiveOpenPosition(this.mode, position.id, { stopLoss: decision.newStopPrice.toString(), }` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5397 `await import('./system-alerts.js')` → try server/services/active-execution-engine.ts:5396, catch server/services/active-execution-engine.ts:5425 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5398 `await addAlert({ triggers_at: new Date(), category: 'breakage', severity: 'warning', title: `Exit trigger unav` → try server/services/active-execution-engine.ts:5396, catch server/services/active-execution-engine.ts:5425 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5444 `await storage.updateActiveOpenPosition(this.mode, position.id, { tradeMode: 'TRAILING_TAKE', })` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:4445 await · try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___
**R4a forward reads** of JSON (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:5230 `console.warn(`[3n.q8][BOOK_STATE] ${position.symbol} RESTORED_RING_RELEASE pos=${position.id} ` + `openedAtMs=` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:5031 throw `throw new Error( `[TEC_PE_MISSING_ASSET_CLASS] paper position id=${position.id} symbol=${position.symbol} ` + ` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5095 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5097 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5106 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5148 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5435 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5481 return `return { type: 'target_hit', ...paperXstockPriceExit('target_hit'), price: currentPrice, reason: `Price ${(exi` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5489 return `return { type: 'stop_hit', ...paperXstockPriceExit('stop_hit'), price: currentPrice, reason: `Price ${(exitTri` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5509 return `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5517 return `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5527 return `return { // Reuse the existing trailing_stop_hit exit bucket on the DB // side so we don't need a new enum — t` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5568 return `return { type: 'max_holding_period', price: currentPrice, reason: `Max holding period of ${maxHours.toFixed(1)` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5576 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5577 fallthrough to function end `` · ARM: ___ · R6: ___

## C9.3#1 server/core/trading/exit-trigger.ts:74
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function selectExitTrigger @ server/core/trading/exit-trigger.ts:69
site: `return usable(input.bid) ? { price: input.bid, basis: 'bid', reason: 'ok' } : { price: null, basis: 'none', re`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/core/trading/exit-trigger.ts:81 `throw new Error(`selectExitTrigger: an unarmed xStock trigger must name its off-reason, got ${String(off)}`);` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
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
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/trading/exit-trigger.ts:72 return `return usable(input.bid) ? { price: input.bid, basis: 'bid', reason: 'ok' } : { price: null, basis: 'none', re` · ARM: ___ · R6: ___
  - server/core/trading/exit-trigger.ts:81 throw `throw new Error(`selectExitTrigger: an unarmed xStock trigger must name its off-reason, got ${String(off)}`);` · ARM: ___ · R6: ___
  - server/core/trading/exit-trigger.ts:83 return `return { price: input.mark, basis: 'mark', reason: off };` · ARM: ___ · R6: ___
  - server/core/trading/exit-trigger.ts:85 return `return usable(input.bid) ? { price: input.bid, basis: 'bid', reason: 'ok' } : { price: null, basis: 'none', re` · ARM: ___ · R6: ___
  - server/core/trading/exit-trigger.ts:90 return `return input.otherClass === 'mark' ? { price: input.mark, basis: 'mark', reason: 'class_mark' } : { price: nul` · ARM: ___ · R6: ___
  - server/core/trading/exit-trigger.ts:94 fallthrough to function end `` · ARM: ___ · R6: ___

## C9.3#2 server/services/active-execution-engine.ts:5367
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `if (decision.noDecisionReason === 'no_transactable_side') { this._noTriggerRefusals++; this._exitEvalByClass[_`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:5031 `throw new Error( `[TEC_PE_MISSING_ASSET_CLASS] paper position id=${position.id} symbol=${position.symbol} ` + ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5040 `await import('./trailing-exit-controller.js')` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5094 `await this._recordPriceSkip(position, 'outage_no_real_price', od.noDecisionReason)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5153 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5156 `await evaluateTECExit({ // B80 (2026-05-13): per-trade keying. paper/live positions key by // the DB row id (a` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5330 `await storage.updateActiveOpenPosition(this.mode, position.id, { stopLoss: decision.newStopPrice.toString(), }` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:5444 `await storage.updateActiveOpenPosition(this.mode, position.id, { tradeMode: 'TRAILING_TAKE', })` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:4445 await · try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___
**R4a forward reads** of this._noTriggerRefusals, this._exitEvalByClass, _evalCls, _ntKey, _ntStreak, this._noTriggerStreak, console, addAlert, _ntRow, _ntPid, rail, alertErr, decision (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:5438 `this._noTriggerStreak.delete(position.id as string);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5441 `this._noteNoTriggerRailDecision(position.id as string, decision.noDecisionReason);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5443 `if (decision.modeChanged) { await storage.updateActiveOpenPosition(this.mode, position.id, { tradeMode: 'TRAIL` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5454 `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5454 `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5455 `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5457 `if (decision.shouldExit) { // ⭐⭐ `8a-P2` F2 — THE EVALUATOR-SCOPED HIT ARM, AND IT IS *NOT* `slHits`/`tpHits`.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5478 `switch (decision.exitReason) { case 'target_hit': console.log(`[8.8.3-I6][EXIT_TRIGGER] symbol=${position.symb` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5480 `console.log(`[8.8.3-I6][EXIT_TRIGGER] symbol=${position.symbol} type=target_hit trigger=${exitTrigger.price ??` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5488 `console.log(`[8.8.3-I6][EXIT_TRIGGER] symbol=${position.symbol} type=stop_hit trigger=${exitTrigger.price ?? c` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5508 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=break_even_stop trigger=${exitTrigger.price ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5508 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=break_even_stop trigger=${exitTrigger.price ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5513 `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5516 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=trailing_stop_hit trigger=${exitTrigger.pric` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5516 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=trailing_stop_hit trigger=${exitTrigger.pric` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5521 `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5526 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=moonbag_timeout trigger=none mark=${currentP` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of this._noTriggerRefusals ++ (root this._noTriggerRefusals) @ server/services/active-execution-engine.ts:5368, this._exitEvalByClass[_evalCls].refused ++ (root this._exitEvalByClass) @ server/services/active-execution-engine.ts:5369, this._noTriggerStreak .set() (root this._noTriggerStreak) @ server/services/active-execution-engine.ts:5377
  - _noTriggerRefusals read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - _noTriggerRefusals read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - _noTriggerRefusals read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - _noTriggerRefusals read server/services/active-execution-engine.ts:4743 `const _evalResidual = this._exitEvalInvoked - this._noTriggerRefusals - this._exitEvalNoHit - this._exitEvalHi` · ARM: ___ · SINK: ___ · R6: ___
  - _noTriggerRefusals read server/services/active-execution-engine.ts:4746 `console.error(`[8a-P2][EVAL_PARTITION_BROKEN] residual=${_evalResidual} invoked=${this._exitEvalInvoked} ` + `` · ARM: ___ · SINK: ___ · R6: ___
  - _noTriggerRefusals binding write server/services/active-execution-engine.ts:4766 `this._noTriggerRefusals = 0;` · ARM: ___ · SINK: ___ · R6: ___
  - _noTriggerRefusals binding write server/services/active-execution-engine.ts:4814 `private _noTriggerRefusals = 0;` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalByClass read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalByClass read server/services/active-execution-engine.ts:4752 `if (this._xsFramesEmitted !== this._exitEvalByClass.xstock.invoked) { console.error(`[3n.q7][XS_FRAME_RECONCIL` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalByClass read server/services/active-execution-engine.ts:4753 `console.error(`[3n.q7][XS_FRAME_RECONCILE_BROKEN] emitted=${this._xsFramesEmitted} invoked=${this._exitEvalByC` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalByClass read server/services/active-execution-engine.ts:4760 `if (this._exitEvalByClass.xstock.invoked > 0 || Object.values(_xz).some((v) => v > 0)) console.warn(`[B-XSTOCK` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalByClass read server/services/active-execution-engine.ts:4760 `if (this._exitEvalByClass.xstock.invoked > 0 || Object.values(_xz).some((v) => v > 0)) console.warn(`[B-XSTOCK` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalByClass binding write server/services/active-execution-engine.ts:4768 `this._exitEvalByClass = { crypto: { invoked: 0, refused: 0 }, xstock: { invoked: 0, refused: 0 }, other: { inv` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalByClass binding write server/services/active-execution-engine.ts:4837 `private _exitEvalByClass: Record<'crypto' | 'xstock' | 'other', { invoked: number; refused: number }> = { cryp` · ARM: ___ · SINK: ___ · R6: ___
  - _noTriggerStreak binding write server/services/active-execution-engine.ts:1414 `private _noTriggerStreak: Map<string, number> = new Map();` · ARM: ___ · SINK: ___ · R6: ___
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:5435 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5481 return `return { type: 'target_hit', ...paperXstockPriceExit('target_hit'), price: currentPrice, reason: `Price ${(exi` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5489 return `return { type: 'stop_hit', ...paperXstockPriceExit('stop_hit'), price: currentPrice, reason: `Price ${(exitTri` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5509 return `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5517 return `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5527 return `return { // Reuse the existing trailing_stop_hit exit bucket on the DB // side so we don't need a new enum — t` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5568 return `return { type: 'max_holding_period', price: currentPrice, reason: `Max holding period of ${maxHours.toFixed(1)` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5576 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5577 fallthrough to function end `` · ARM: ___ · R6: ___

## C9.3#3 server/services/tec-evaluator.ts:339
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTECExit @ server/services/tec-evaluator.ts:278
site: `if (input.triggerPrice === null || !Number.isFinite(input.triggerPrice) || input.triggerPrice <= 0) { return {`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/vts-runner.ts:66 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/vts-runner.ts:4123 reference, not a call (passed or stored) · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:4125 await · try server/services/vts-runner.ts:4124, catch server/services/vts-runner.ts:4242 · LANDS: ___
  - server/services/vts-runner.ts:4934 reference, not a call (passed or stored) · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:4936 await · try server/services/vts-runner.ts:4935, catch server/services/vts-runner.ts:4964 · LANDS: ___
  - server/services/active-execution-engine.ts:77 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:5156 await · none to function boundary · LANDS: ___
  - server/tests/unit/b-db-unreachable-posture-pl3-tec-outage.test.ts:29 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-db-unreachable-posture-pl3-tec-outage.test.ts:70 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:92 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:187 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:213 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:263 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:280 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:298 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:340 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:344 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:118 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:225 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:237 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:278 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:292 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:316 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-xstock-atr-record-tec.test.ts:35 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-xstock-atr-record-tec.test.ts:84 await [test] · try server/tests/unit/b-xstock-atr-record-tec.test.ts:74, no catch (finally only) · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:80 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:168 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:238 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:252 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:266 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:280 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:294 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:310 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:327 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:345 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:357 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:375 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:387 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:415 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:441 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:450 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:465 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:471 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:479 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:493 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:504 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:519 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:527 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:546 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:552 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:558 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:585 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:591 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:598 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:661 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:667 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:763 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:773 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:779 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:789 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:797 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:803 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:814 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5b-tec-atr-floor.test.ts:35 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b6-5b-tec-atr-floor.test.ts:45 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5b-tec-atr-floor.test.ts:52 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5b-tec-atr-floor.test.ts:59 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5b-tec-atr-floor.test.ts:65 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of Number, input (reader: arm changed, first sink)
  - server/services/tec-evaluator.ts:348 `const triggerPrice = input.triggerPrice;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:366 `const atrUnavailableForTrailing = !(input.atr > 0);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:367 `if (!input.useTrailing || atrUnavailableForTrailing) { const viaAtrFloor = input.useTrailing && atrUnavailable` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:368 `const viaAtrFloor = input.useTrailing && atrUnavailableForTrailing;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:369 `if (triggerPrice <= input.stopPrice) { if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:370 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} stop_hit via hard floor (useTra` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:370 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} stop_hit via hard floor (useTra` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:370 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} stop_hit via hard floor (useTra` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:374 `return { shouldExit: true, exitReason: 'stop_hit', exitPrice: input.stopPrice, resolvedConstants, };` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:378 `if (triggerPrice >= input.targetPrice) { if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${inpu` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:379 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} target_hit via hard floor (useT` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:379 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} target_hit via hard floor (useT` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:379 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} target_hit via hard floor (useT` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:383 `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, resolvedConstants, };` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:393 `if (input.useTrailing && input.atr > 0) { const callerMode: CallerMode = input.callerMode ?? 'paper'; // B-NEW` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:393 `if (input.useTrailing && input.atr > 0) { const callerMode: CallerMode = input.callerMode ?? 'paper'; // B-NEW` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:394 `const callerMode: CallerMode = input.callerMode ?? 'paper';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:403 `const tickTs = input.currentTs ?? Date.now();` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:404 `const discontinuity = isDiscontinuityActive(input.symbol, triggerPrice, tickTs, resolveSentinelLane(callerMode` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:404 `const discontinuity = isDiscontinuityActive(input.symbol, triggerPrice, tickTs, resolveSentinelLane(callerMode` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:409 `const moonbagQualified = isMoonbagQualifier( input.context.assetClass, callerMode, // P19-B8.5i — selects VTS ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:411 `const moonbagQualified = isMoonbagQualifier( input.context.assetClass, callerMode, // P19-B8.5i — selects VTS ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:412 `const moonbagQualified = isMoonbagQualifier( input.context.assetClass, callerMode, // P19-B8.5i — selects VTS ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:413 `const moonbagQualified = isMoonbagQualifier( input.context.assetClass, callerMode, // P19-B8.5i — selects VTS ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:416 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:418 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:418 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:419 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:420 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:425 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:426 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:427 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:428 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:438 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:439 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:440 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:441 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:442 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:443 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:444 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:449 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:454 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:484 `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, // clamp to target for fill` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:497 `if (tecShouldClose(input.tradeId, triggerPrice, tickTs, discontinuity)) { // B65.2-HF3: three distinct close s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:523 `exitPrice = input.stopPrice;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/tec-evaluator.ts:340 return `return { shouldExit: false, exitReason: null, exitPrice: 0, noDecisionReason: 'no_transactable_side', resolved` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:371 return `return { shouldExit: true, exitReason: 'stop_hit', exitPrice: input.stopPrice, resolvedConstants, };` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:380 return `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, resolvedConstants, };` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:466 return `return { shouldExit: true, exitReason: 'moonbag_timeout', exitPrice: currentPrice, newStopPrice: update.newSto` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:481 return `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, // clamp to target for fill` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:525 return `return { shouldExit: true, exitReason, exitPrice, newStopPrice: update.newStopPrice, modeChanged: update.modeC` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:540 return `return { shouldExit: false, exitReason: null, exitPrice: currentPrice, ...(discontinuity.active || update.pric` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:558 return `return { shouldExit: false, exitReason: null, exitPrice: currentPrice, resolvedConstants, };` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:564 fallthrough to function end `` · ARM: ___ · R6: ___

## C9.4#1 server/services/active-execution-engine.ts:5173
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `const decision = await evaluateTECExit({ // B80 (2026-05-13): per-trade keying. paper/live positions key by //`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:5040 `await import('./trailing-exit-controller.js')` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5153 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:5330 `await storage.updateActiveOpenPosition(this.mode, position.id, { stopLoss: decision.newStopPrice.toString(), }` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5397 `await import('./system-alerts.js')` → try server/services/active-execution-engine.ts:5396, catch server/services/active-execution-engine.ts:5425 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5398 `await addAlert({ triggers_at: new Date(), category: 'breakage', severity: 'warning', title: `Exit trigger unav` → try server/services/active-execution-engine.ts:5396, catch server/services/active-execution-engine.ts:5425 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5444 `await storage.updateActiveOpenPosition(this.mode, position.id, { tradeMode: 'TRAILING_TAKE', })` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:4445 await · try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___
**R4a forward reads** of decision (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:5210 `if (xsFrame && decision.noDecisionReason === undefined && !decision.priceLevelChecksDeferred) { const tally = ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5210 `if (xsFrame && decision.noDecisionReason === undefined && !decision.priceLevelChecksDeferred) { const tally = ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5251 `if (xsFrame !== null && decision.shouldExit && (xsFrame.size === 'size_short' || xsFrame.size === 'size_unknow` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5260 `const _div = !xsBidArmed && !decision.shouldExit && (_xsBidStop || _xsBidTarget);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5273 `console.warn(`[8a-P4b][X3_BID_DIVERGENCE_END] ${position.symbol} leg=${_open.leg} ticks=${_open.ticks} durMs=$` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5297 `const _xsLine = xsExitFrameLine({ symbol: position.symbol, positionId: String(position.id), evalCls: _evalCls,` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5299 `const _xsLine = xsExitFrameLine({ symbol: position.symbol, positionId: String(position.id), evalCls: _evalCls,` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5329 `if (decision.newStopPrice !== undefined && stopLoss !== null && decision.newStopPrice > stopLoss) { await stor` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5329 `if (decision.newStopPrice !== undefined && stopLoss !== null && decision.newStopPrice > stopLoss) { await stor` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5331 `await storage.updateActiveOpenPosition(this.mode, position.id, { stopLoss: decision.newStopPrice.toString(), }` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5340 `if (decision.newStopPrice !== undefined && stopLoss !== null && avgPrice > 0) { const epsilon = Math.max(0.000` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5347 `const effectiveDisplayedStop = decision.newStopPrice > stopLoss ? decision.newStopPrice : stopLoss;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5347 `const effectiveDisplayedStop = decision.newStopPrice > stopLoss ? decision.newStopPrice : stopLoss;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5348 `const delta = Math.abs(effectiveDisplayedStop - decision.newStopPrice);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5352 `console.error( `[B80][TEC_KEYING_INVARIANT_VIOLATION] tradeId=${position.id} symbol=${position.symbol} ` + `di` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5367 `if (decision.noDecisionReason === 'no_transactable_side') { this._noTriggerRefusals++; this._exitEvalByClass[_` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5441 `this._noteNoTriggerRailDecision(position.id as string, decision.noDecisionReason);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5443 `if (decision.modeChanged) { await storage.updateActiveOpenPosition(this.mode, position.id, { tradeMode: 'TRAIL` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5454 `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5454 `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5455 `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5457 `if (decision.shouldExit) { // ⭐⭐ `8a-P2` F2 — THE EVALUATOR-SCOPED HIT ARM, AND IT IS *NOT* `slHits`/`tpHits`.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5478 `switch (decision.exitReason) { case 'target_hit': console.log(`[8.8.3-I6][EXIT_TRIGGER] symbol=${position.symb` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5508 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=break_even_stop trigger=${exitTrigger.price ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5513 `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5516 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=trailing_stop_hit trigger=${exitTrigger.pric` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5521 `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:5435 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5481 return `return { type: 'target_hit', ...paperXstockPriceExit('target_hit'), price: currentPrice, reason: `Price ${(exi` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5489 return `return { type: 'stop_hit', ...paperXstockPriceExit('stop_hit'), price: currentPrice, reason: `Price ${(exitTri` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5509 return `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5517 return `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5527 return `return { // Reuse the existing trailing_stop_hit exit bucket on the DB // side so we don't need a new enum — t` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5568 return `return { type: 'max_holding_period', price: currentPrice, reason: `Max holding period of ${maxHours.toFixed(1)` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5576 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5577 fallthrough to function end `` · ARM: ___ · R6: ___

## C9.4#2 server/services/active-execution-engine.ts:5455
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `if (!decision.shouldExit && decision.noDecisionReason === undefined) this._exitEvalNoHit++; else if (decision.`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:5040 `await import('./trailing-exit-controller.js')` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5153 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5156 `await evaluateTECExit({ // B80 (2026-05-13): per-trade keying. paper/live positions key by // the DB row id (a` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5330 `await storage.updateActiveOpenPosition(this.mode, position.id, { stopLoss: decision.newStopPrice.toString(), }` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5444 `await storage.updateActiveOpenPosition(this.mode, position.id, { tradeMode: 'TRAILING_TAKE', })` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:4445 await · try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___
**R4a forward reads** of this._exitEvalNoHit, this._exitEvalNoMark, decision, undefined (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:5457 `if (decision.shouldExit) { // ⭐⭐ `8a-P2` F2 — THE EVALUATOR-SCOPED HIT ARM, AND IT IS *NOT* `slHits`/`tpHits`.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5478 `switch (decision.exitReason) { case 'target_hit': console.log(`[8.8.3-I6][EXIT_TRIGGER] symbol=${position.symb` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5508 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=break_even_stop trigger=${exitTrigger.price ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5513 `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5516 `console.log(`[B65.2][EXIT_TRIGGER] symbol=${position.symbol} type=trailing_stop_hit trigger=${exitTrigger.pric` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5521 `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5554 `const maxHoldingMs = typeof metadata?.maxHoldingMs === 'number' && isFinite(metadata.maxHoldingMs) ? metadata.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5561 `if (maxHoldingMs !== undefined && this.isMaxHoldEnabled()) { const openTime = new Date(position.openedAt).getT` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of this._exitEvalNoHit ++ (root this._exitEvalNoHit) @ server/services/active-execution-engine.ts:5454, this._exitEvalNoMark ++ (root this._exitEvalNoMark) @ server/services/active-execution-engine.ts:5455
  - _exitEvalNoHit read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalNoHit read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalNoHit read server/services/active-execution-engine.ts:4743 `const _evalResidual = this._exitEvalInvoked - this._noTriggerRefusals - this._exitEvalNoHit - this._exitEvalHi` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalNoHit read server/services/active-execution-engine.ts:4746 `console.error(`[8a-P2][EVAL_PARTITION_BROKEN] residual=${_evalResidual} invoked=${this._exitEvalInvoked} ` + `` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalNoHit binding write server/services/active-execution-engine.ts:4769 `this._exitEvalNoHit = 0;` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalNoHit binding write server/services/active-execution-engine.ts:4950 `private _exitEvalNoHit = 0;` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalNoMark read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalNoMark read server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalNoMark read server/services/active-execution-engine.ts:4743 `const _evalResidual = this._exitEvalInvoked - this._noTriggerRefusals - this._exitEvalNoHit - this._exitEvalHi` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalNoMark read server/services/active-execution-engine.ts:4746 `console.error(`[8a-P2][EVAL_PARTITION_BROKEN] residual=${_evalResidual} invoked=${this._exitEvalInvoked} ` + `` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalNoMark binding write server/services/active-execution-engine.ts:4771 `this._exitEvalNoMark = 0;` · ARM: ___ · SINK: ___ · R6: ___
  - _exitEvalNoMark binding write server/services/active-execution-engine.ts:4952 `private _exitEvalNoMark = 0;` · ARM: ___ · SINK: ___ · R6: ___
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:5481 return `return { type: 'target_hit', ...paperXstockPriceExit('target_hit'), price: currentPrice, reason: `Price ${(exi` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5489 return `return { type: 'stop_hit', ...paperXstockPriceExit('stop_hit'), price: currentPrice, reason: `Price ${(exitTri` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5509 return `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5517 return `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5527 return `return { // Reuse the existing trailing_stop_hit exit bucket on the DB // side so we don't need a new enum — t` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5568 return `return { type: 'max_holding_period', price: currentPrice, reason: `Max holding period of ${maxHours.toFixed(1)` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5576 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5577 fallthrough to function end `` · ARM: ___ · R6: ___

## C9.4#3 server/services/tec-evaluator.ts:285
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTECExit @ server/services/tec-evaluator.ts:278
site: `if (input.currentPrice === null || !Number.isFinite(input.currentPrice) || input.currentPrice <= 0) { if (inpu`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/vts-runner.ts:66 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/vts-runner.ts:4123 reference, not a call (passed or stored) · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:4125 await · try server/services/vts-runner.ts:4124, catch server/services/vts-runner.ts:4242 · LANDS: ___
  - server/services/vts-runner.ts:4934 reference, not a call (passed or stored) · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:4936 await · try server/services/vts-runner.ts:4935, catch server/services/vts-runner.ts:4964 · LANDS: ___
  - server/services/active-execution-engine.ts:77 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:5156 await · none to function boundary · LANDS: ___
  - server/tests/unit/b-db-unreachable-posture-pl3-tec-outage.test.ts:29 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-db-unreachable-posture-pl3-tec-outage.test.ts:70 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:92 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:187 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:213 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:263 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:280 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:298 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:340 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:344 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:118 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:225 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:237 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:278 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:292 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:316 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-xstock-atr-record-tec.test.ts:35 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-xstock-atr-record-tec.test.ts:84 await [test] · try server/tests/unit/b-xstock-atr-record-tec.test.ts:74, no catch (finally only) · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:80 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:168 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:238 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:252 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:266 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:280 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:294 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:310 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:327 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:345 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:357 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:375 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:387 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:415 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:441 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:450 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:465 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:471 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:479 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:493 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:504 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:519 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:527 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:546 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:552 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:558 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:585 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:591 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:598 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:661 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:667 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:763 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:773 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:779 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:789 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:797 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:803 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:814 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5b-tec-atr-floor.test.ts:35 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b6-5b-tec-atr-floor.test.ts:45 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5b-tec-atr-floor.test.ts:52 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5b-tec-atr-floor.test.ts:59 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5b-tec-atr-floor.test.ts:65 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of Number, input (reader: arm changed, first sink)
  - server/services/tec-evaluator.ts:306 `const currentPrice = input.currentPrice;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:309 `if (input.holdDurationMs > input.maxHoldMs) { return { shouldExit: true, exitReason: 'timeout', exitPrice: cur` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:309 `if (input.holdDurationMs > input.maxHoldMs) { return { shouldExit: true, exitReason: 'timeout', exitPrice: cur` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:339 `if (input.triggerPrice === null || !Number.isFinite(input.triggerPrice) || input.triggerPrice <= 0) { return {` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:339 `if (input.triggerPrice === null || !Number.isFinite(input.triggerPrice) || input.triggerPrice <= 0) { return {` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:339 `if (input.triggerPrice === null || !Number.isFinite(input.triggerPrice) || input.triggerPrice <= 0) { return {` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:339 `if (input.triggerPrice === null || !Number.isFinite(input.triggerPrice) || input.triggerPrice <= 0) { return {` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:348 `const triggerPrice = input.triggerPrice;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:366 `const atrUnavailableForTrailing = !(input.atr > 0);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:367 `if (!input.useTrailing || atrUnavailableForTrailing) { const viaAtrFloor = input.useTrailing && atrUnavailable` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:368 `const viaAtrFloor = input.useTrailing && atrUnavailableForTrailing;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:369 `if (triggerPrice <= input.stopPrice) { if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:370 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} stop_hit via hard floor (useTra` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:370 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} stop_hit via hard floor (useTra` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:370 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} stop_hit via hard floor (useTra` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:374 `return { shouldExit: true, exitReason: 'stop_hit', exitPrice: input.stopPrice, resolvedConstants, };` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:378 `if (triggerPrice >= input.targetPrice) { if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${inpu` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:379 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} target_hit via hard floor (useT` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:379 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} target_hit via hard floor (useT` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:379 `if (viaAtrFloor) console.warn(`[TEC][P19-B6.5b][F5][ATR_FLOOR] ${input.symbol} target_hit via hard floor (useT` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:383 `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, resolvedConstants, };` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:393 `if (input.useTrailing && input.atr > 0) { const callerMode: CallerMode = input.callerMode ?? 'paper'; // B-NEW` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:393 `if (input.useTrailing && input.atr > 0) { const callerMode: CallerMode = input.callerMode ?? 'paper'; // B-NEW` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:394 `const callerMode: CallerMode = input.callerMode ?? 'paper';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:403 `const tickTs = input.currentTs ?? Date.now();` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:404 `const discontinuity = isDiscontinuityActive(input.symbol, triggerPrice, tickTs, resolveSentinelLane(callerMode` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:404 `const discontinuity = isDiscontinuityActive(input.symbol, triggerPrice, tickTs, resolveSentinelLane(callerMode` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:409 `const moonbagQualified = isMoonbagQualifier( input.context.assetClass, callerMode, // P19-B8.5i — selects VTS ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:411 `const moonbagQualified = isMoonbagQualifier( input.context.assetClass, callerMode, // P19-B8.5i — selects VTS ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:412 `const moonbagQualified = isMoonbagQualifier( input.context.assetClass, callerMode, // P19-B8.5i — selects VTS ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:413 `const moonbagQualified = isMoonbagQualifier( input.context.assetClass, callerMode, // P19-B8.5i — selects VTS ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:416 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:418 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:418 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:419 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:420 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:425 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:426 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:427 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:428 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:438 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:439 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:440 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:441 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:442 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:443 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:444 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:449 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:454 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:484 `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, // clamp to target for fill` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:497 `if (tecShouldClose(input.tradeId, triggerPrice, tickTs, discontinuity)) { // B65.2-HF3: three distinct close s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:523 `exitPrice = input.stopPrice;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/tec-evaluator.ts:287 return `return { shouldExit: true, exitReason: 'stale_timeout', exitPrice: input.entryPrice, resolvedConstants, };` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:303 return `return { shouldExit: false, exitReason: null, exitPrice: 0, noDecisionReason: 'no_usable_mark', resolvedConsta` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:310 return `return { shouldExit: true, exitReason: 'timeout', exitPrice: currentPrice, resolvedConstants, };` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:340 return `return { shouldExit: false, exitReason: null, exitPrice: 0, noDecisionReason: 'no_transactable_side', resolved` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:371 return `return { shouldExit: true, exitReason: 'stop_hit', exitPrice: input.stopPrice, resolvedConstants, };` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:380 return `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, resolvedConstants, };` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:466 return `return { shouldExit: true, exitReason: 'moonbag_timeout', exitPrice: currentPrice, newStopPrice: update.newSto` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:481 return `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, // clamp to target for fill` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:525 return `return { shouldExit: true, exitReason, exitPrice, newStopPrice: update.newStopPrice, modeChanged: update.modeC` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:540 return `return { shouldExit: false, exitReason: null, exitPrice: currentPrice, ...(discontinuity.active || update.pric` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:558 return `return { shouldExit: false, exitReason: null, exitPrice: currentPrice, resolvedConstants, };` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:564 fallthrough to function end `` · ARM: ___ · R6: ___

## C9.6#1 server/services/active-execution-engine.ts:5016
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkExitConditions @ server/services/active-execution-engine.ts:4966
site: `const atrAtOpen = readMeasuredOr(metadata?.atr_at_open, 0);`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:5031 `throw new Error( `[TEC_PE_MISSING_ASSET_CLASS] paper position id=${position.id} symbol=${position.symbol} ` + ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5040 `await import('./trailing-exit-controller.js')` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5094 `await this._recordPriceSkip(position, 'outage_no_real_price', od.noDecisionReason)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5153 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5156 `await evaluateTECExit({ // B80 (2026-05-13): per-trade keying. paper/live positions key by // the DB row id (a` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5330 `await storage.updateActiveOpenPosition(this.mode, position.id, { stopLoss: decision.newStopPrice.toString(), }` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5397 `await import('./system-alerts.js')` → try server/services/active-execution-engine.ts:5396, catch server/services/active-execution-engine.ts:5425 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5398 `await addAlert({ triggers_at: new Date(), category: 'breakage', severity: 'warning', title: `Exit trigger unav` → try server/services/active-execution-engine.ts:5396, catch server/services/active-execution-engine.ts:5425 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5444 `await storage.updateActiveOpenPosition(this.mode, position.id, { tradeMode: 'TRAILING_TAKE', })` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:4445 await · try server/services/active-execution-engine.ts:3436, catch server/services/active-execution-engine.ts:4722 · LANDS: ___
**R4a forward reads** of atrAtOpen (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:5083 `const od = evaluateTECExitDuringOutage({ tradeId: position.id, sentinelLane: this.mode, symbol: position.symbo` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5172 `const decision = await evaluateTECExit({ // B80 (2026-05-13): per-trade keying. paper/live positions key by //` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:5031 throw `throw new Error( `[TEC_PE_MISSING_ASSET_CLASS] paper position id=${position.id} symbol=${position.symbol} ` + ` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5095 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5097 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5106 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5148 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5435 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5481 return `return { type: 'target_hit', ...paperXstockPriceExit('target_hit'), price: currentPrice, reason: `Price ${(exi` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5489 return `return { type: 'stop_hit', ...paperXstockPriceExit('stop_hit'), price: currentPrice, reason: `Price ${(exitTri` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5509 return `return { type: 'stop_hit', ...paperXstockPriceExit('break_even_stop'), price: currentPrice, reason: `Break-eve` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5517 return `return { type: 'trailing_stop_hit', ...paperXstockPriceExit('trailing_stop_hit'), price: currentPrice, reason:` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5527 return `return { // Reuse the existing trailing_stop_hit exit bucket on the DB // side so we don't need a new enum — t` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5568 return `return { type: 'max_holding_period', price: currentPrice, reason: `Max holding period of ${maxHours.toFixed(1)` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5576 return `return null;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:5577 fallthrough to function end `` · ARM: ___ · R6: ___

## C9.6#2 server/services/input-provenance.ts:44
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function readMeasuredOr @ server/services/input-provenance.ts:44
site: `export function readMeasuredOr(value: unknown, standIn: number): number { if (value === null || value === unde`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:309 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:5016 value used · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:5017 value used · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:5018 value used · none to function boundary · LANDS: ___
  - server/tests/unit/b-outcome-corpus-capture-p3.test.ts:30 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-outcome-corpus-capture-p3.test.ts:58 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-outcome-corpus-capture-p3.test.ts:59 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-outcome-corpus-capture-p3.test.ts:60 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-outcome-corpus-capture-p3.test.ts:61 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-outcome-corpus-capture-p3.test.ts:62 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-outcome-corpus-capture-p3.test.ts:63 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-outcome-corpus-capture-p3.test.ts:64 value used [test] · none to function boundary · LANDS: ___
**R4a forward reads** of n, Number (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/input-provenance.ts:45 return `return standIn;` · ARM: ___ · R6: ___
  - server/services/input-provenance.ts:47 return `return Number.isFinite(n) ? n : standIn;` · ARM: ___ · R6: ___
  - server/services/input-provenance.ts:48 fallthrough to function end `` · ARM: ___ · R6: ___

## C9.6#3 server/services/tec-evaluator.ts:366
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTECExit @ server/services/tec-evaluator.ts:278
site: `const atrUnavailableForTrailing = !(input.atr > 0);`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/vts-runner.ts:66 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/vts-runner.ts:4123 reference, not a call (passed or stored) · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:4125 await · try server/services/vts-runner.ts:4124, catch server/services/vts-runner.ts:4242 · LANDS: ___
  - server/services/vts-runner.ts:4934 reference, not a call (passed or stored) · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:4936 await · try server/services/vts-runner.ts:4935, catch server/services/vts-runner.ts:4964 · LANDS: ___
  - server/services/active-execution-engine.ts:77 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:5156 await · none to function boundary · LANDS: ___
  - server/tests/unit/b-db-unreachable-posture-pl3-tec-outage.test.ts:29 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-db-unreachable-posture-pl3-tec-outage.test.ts:70 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:92 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:187 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:213 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:263 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:280 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:298 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:340 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-halt-resilience.test.ts:344 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:118 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:225 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:237 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:278 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:292 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-new-42-tec-split-resilience.test.ts:316 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-xstock-atr-record-tec.test.ts:35 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-xstock-atr-record-tec.test.ts:84 await [test] · try server/tests/unit/b-xstock-atr-record-tec.test.ts:74, no catch (finally only) · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:80 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:168 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:238 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:252 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:266 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:280 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:294 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:310 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:327 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:345 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:357 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:375 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:387 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:415 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:441 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:450 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:465 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:471 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:479 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:493 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:504 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:519 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:527 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:546 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:552 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:558 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:585 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:591 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:598 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:661 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:667 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:763 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:773 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:779 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:789 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:797 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:803 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b65-tec-parity.test.ts:814 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5b-tec-atr-floor.test.ts:35 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b6-5b-tec-atr-floor.test.ts:45 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5b-tec-atr-floor.test.ts:52 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5b-tec-atr-floor.test.ts:59 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5b-tec-atr-floor.test.ts:65 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of atrUnavailableForTrailing (reader: arm changed, first sink)
  - server/services/tec-evaluator.ts:367 `if (!input.useTrailing || atrUnavailableForTrailing) { const viaAtrFloor = input.useTrailing && atrUnavailable` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/tec-evaluator.ts:368 `const viaAtrFloor = input.useTrailing && atrUnavailableForTrailing;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/tec-evaluator.ts:371 return `return { shouldExit: true, exitReason: 'stop_hit', exitPrice: input.stopPrice, resolvedConstants, };` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:380 return `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, resolvedConstants, };` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:466 return `return { shouldExit: true, exitReason: 'moonbag_timeout', exitPrice: currentPrice, newStopPrice: update.newSto` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:481 return `return { shouldExit: true, exitReason: 'target_hit', exitPrice: input.targetPrice, // clamp to target for fill` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:525 return `return { shouldExit: true, exitReason, exitPrice, newStopPrice: update.newStopPrice, modeChanged: update.modeC` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:540 return `return { shouldExit: false, exitReason: null, exitPrice: currentPrice, ...(discontinuity.active || update.pric` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:558 return `return { shouldExit: false, exitReason: null, exitPrice: currentPrice, resolvedConstants, };` · ARM: ___ · R6: ___
  - server/services/tec-evaluator.ts:564 fallthrough to function end `` · ARM: ___ · R6: ___

## C9.8#1 server/services/active-execution-engine.ts:4722
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkOpenPositions @ server/services/active-execution-engine.ts:3317
site: `try { // B-DB-UNREACHABLE-POSTURE PL-2: a position with a held outage hit is decided; it is booked on recovery`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:3327 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:3326, catch server/services/active-execution-engine.ts:3328 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:3334 `await this._outageCycleTransition(openPositions, positionsReadFailed)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:2557 await · try server/services/active-execution-engine.ts:2543, catch server/services/active-execution-engine.ts:2561 · LANDS: ___
**R4a forward reads** of this.outageHits, currentPrice, priceSource, priceProducer, priceObservedAtMs, bookStateAtDecision, bookStateYielded, xsBid, xsAsk, xsSideBasis, xsRawExitFrame, xsReleaseEvaluation, xsArrivedAtMs, xsBidQty, xsAskQty, xsSpread, xsThr, xsThrBasis, xsFrameReason, xsBidTriggerArmed, xsBidTriggerOff, _posClass, _eqTick, _msCfg, _sigmaCfg, _coldMaxMs, knobErr, console, withoutPrice, Number, _eqAge, Date, _sigma, _ceiling, _allowMs, Math, this._coldMarkTicks, _cp, this._coldMarkPending, _cpx, _cpd, staleReason, _bs, _offRaw, _offSides, result, _r, cfg, _c, raw, _raw, _bookEvaluatedAtMs, _cmpV, _streak, this._bookStateSkipStreak, _next, _inputs, JSON, hollowYields, _expectedWideHold, addAlert, alertErr, hollowSkips, _sbOnly, _sbAcc, this._spreadBlownSkipAcc, _sp, _seedable, unvalidatedRefusals, _basis, _openedAtMs, _inherited, _fx, v, _ratioTxt, _tally, _miss, _sig, _acc, this._riMissAcc, this._riMissSig, _stop, _target, _gSides, tally, _tb, _crossed, withWsPrice, livePricingAdapter, priceResult, _venueMarkOk, _exitAgeOk, _ageJ, exitAgeRefused, this._venueMarkNonFinite, restPair, _rest, restRateLimiter, this.krakenService, restTokenExhausted, restVenueRateLimited, ask, bid, _restKind, withRestPrice, restAgeExempt, _wsStale, _div, internalSymbol, krakenError, _reason, this._priceSkipStreak, this._priceSkipReasons, this._priceSkipEscalated, this._venueQuiet, now, lastTick, this.lastPriceTickTime, diffMs, positionsEvaluated, _bookX, krakenWebSocketAdapter, _exitProvenanceBase, _lsSel, _lsNow, _lsSym, _lsCache, priceCache, _lsMarkAgeMs, ladderAccepted, ladderViaBook, ladderRefused, err, ladderErrors, tickEntry, this.priceTickLogs, avgPrice, stopLoss, takeProfit, engineTraceId, priceTraceService, pnl, pnlPercent, storage, evalStartedAt, exitCondition, _q, this.xstockReplayRefusals, ageMs, performance, this.lastExitChecks, _rawExitRestLimit, _exitRestLimit, _isStopClass, _restPlacedAtMs, _exitRestStamp, _savedTargetPolicy, _targetPolicyStamp, _restDeadline, _restFillPrice, _targetPolicy, _targetArrivalMs, _restOutcome, tpHits, _expiryDecision, _stayOpenReason, _tecMode, _restClass, policyErr, _restTarget, _restBudgetMs, _placedAt, slHits, error (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4728 `console.log(`[I7-PRICE-FIX][EVAL_EXIT] cycleId=${this.lastCycleAt} positionsEvaluated=${positionsEvaluated} wi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4745 `console.error(`[8a-P2][EVAL_PARTITION_BROKEN] residual=${_evalResidual} invoked=${this._exitEvalInvoked} ` + `` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4753 `console.error(`[3n.q7][XS_FRAME_RECONCILE_BROKEN] emitted=${this._xsFramesEmitted} invoked=${this._exitEvalByC` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4760 `if (this._exitEvalByClass.xstock.invoked > 0 || Object.values(_xz).some((v) => v > 0)) console.warn(`[B-XSTOCK` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:4772 `this._venueMarkNonFinite = 0;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of this._coldMarkTicks ++ (root this._coldMarkTicks) @ server/services/active-execution-engine.ts:3570, this._coldMarkPending .set() (root this._coldMarkPending) @ server/services/active-execution-engine.ts:3573, this._coldMarkPending .set() (root this._coldMarkPending) @ server/services/active-execution-engine.ts:3580, this._coldMarkPending .delete() (root this._coldMarkPending) @ server/services/active-execution-engine.ts:3594, this._bookStateSkipStreak .delete() (root this._bookStateSkipStreak) @ server/services/active-execution-engine.ts:3681, this._bookStateSkipStreak .set() (root this._bookStateSkipStreak) @ server/services/active-execution-engine.ts:3786, this._spreadBlownSkipAcc .set() (root this._spreadBlownSkipAcc) @ server/services/active-execution-engine.ts:3803, this._bookStateSkipStreak .delete() (root this._bookStateSkipStreak) @ server/services/active-execution-engine.ts:3811, this._riMissSig .set() (root this._riMissSig) @ server/services/active-execution-engine.ts:3918, this._riMissAcc .set() (root this._riMissAcc) @ server/services/active-execution-engine.ts:3927, this._riMissAcc .set() (root this._riMissAcc) @ server/services/active-execution-engine.ts:3932, this._venueMarkNonFinite ++ (root this._venueMarkNonFinite) @ server/services/active-execution-engine.ts:4081, this._priceSkipStreak .delete() (root this._priceSkipStreak) @ server/services/active-execution-engine.ts:4180, this._priceSkipReasons .delete() (root this._priceSkipReasons) @ server/services/active-execution-engine.ts:4181, this._priceSkipEscalated .delete() (root this._priceSkipEscalated) @ server/services/active-execution-engine.ts:4182, this.lastPriceTickTime .set() (root this.lastPriceTickTime) @ server/services/active-execution-engine.ts:4199, this.priceTickLogs .shift() (root this.priceTickLogs) @ server/services/active-execution-engine.ts:4399, this.priceTickLogs .push() (root this.priceTickLogs) @ server/services/active-execution-engine.ts:4401, this.lastExitChecks .push() (root this.lastExitChecks) @ server/services/active-execution-engine.ts:4494, this.outageHits (a method call on it that is not one of the 12 mutators: counted as a write, R4b not run), this.krakenService (a method call on it that is not one of the 12 mutators: counted as a write, R4b not run), this._venueQuiet (a method call on it that is not one of the 12 mutators: counted as a write, R4b not run), this.xstockReplayRefusals (a method call on it that is not one of the 12 mutators: counted as a write, R4b not run)
  - _coldMarkTicks binding write server/services/active-execution-engine.ts:1379 `private _coldMarkTicks = 0;` · ARM: ___ · SINK: ___ · R6: ___
  - _coldMarkPending binding write server/services/active-execution-engine.ts:1380 `private _coldMarkPending: Map<string, { symbol: string; sinceMs: number; ticks: number; expired: boolean }> = ` · ARM: ___ · SINK: ___ · R6: ___
  - _coldMarkPending mutated (.delete()) server/services/active-execution-engine.ts:6721 `this._coldMarkPending.delete(position.id);` · ARM: ___ · SINK: ___ · R6: ___
  - _bookStateSkipStreak binding write server/services/active-execution-engine.ts:1359 `private _bookStateSkipStreak: Map<string, number> = new Map();` · ARM: ___ · SINK: ___ · R6: ___
  - _spreadBlownSkipAcc binding write server/services/active-execution-engine.ts:1371 `private _spreadBlownSkipAcc: Map<string, { n: number; min: number; max: number }> = new Map();` · ARM: ___ · SINK: ___ · R6: ___
  - _spreadBlownSkipAcc read server/services/active-execution-engine.ts:1611 `const acc = this._spreadBlownSkipAcc.get(position.id);` · ARM: ___ · SINK: ___ · R6: ___
  - _spreadBlownSkipAcc mutated (.delete()) server/services/active-execution-engine.ts:1613 `this._spreadBlownSkipAcc.delete(position.id);` · ARM: ___ · SINK: ___ · R6: ___
  - _riMissSig binding write server/services/active-execution-engine.ts:1364 `private _riMissSig: Map<string, string> = new Map();` · ARM: ___ · SINK: ___ · R6: ___
  - _riMissSig mutated (.delete()) server/services/active-execution-engine.ts:5218 `this._riMissSig.delete(position.id);` · ARM: ___ · SINK: ___ · R6: ___
  - _riMissSig mutated (.delete()) server/services/active-execution-engine.ts:6719 `this._riMissSig.delete(position.id);` · ARM: ___ · SINK: ___ · R6: ___
  - _riMissAcc binding write server/services/active-execution-engine.ts:1366 `private _riMissAcc: Map<string, { n: number; min: number; max: number }> = new Map();` · ARM: ___ · SINK: ___ · R6: ___
  - _riMissAcc read server/services/active-execution-engine.ts:5217 `const range = this._riMissAcc.get(position.id);` · ARM: ___ · SINK: ___ · R6: ___
  - _riMissAcc mutated (.delete()) server/services/active-execution-engine.ts:5219 `this._riMissAcc.delete(position.id);` · ARM: ___ · SINK: ___ · R6: ___
  - _riMissAcc read server/services/active-execution-engine.ts:6710 `const _accC = this._riMissAcc.get(position.id);` · ARM: ___ · SINK: ___ · R6: ___
  - _riMissAcc mutated (.delete()) server/services/active-execution-engine.ts:6720 `this._riMissAcc.delete(position.id);` · ARM: ___ · SINK: ___ · R6: ___
  - _venueMarkNonFinite binding write server/services/active-execution-engine.ts:4955 `private _venueMarkNonFinite = 0;` · ARM: ___ · SINK: ___ · R6: ___
  - _priceSkipStreak binding write server/services/active-execution-engine.ts:1337 `private _priceSkipStreak: Map<string, number> = new Map();` · ARM: ___ · SINK: ___ · R6: ___
  - _priceSkipStreak read server/services/active-execution-engine.ts:1451 `const streak = (this._priceSkipStreak.get(position.id) ?? 0) + 1;` · ARM: ___ · SINK: ___ · R6: ___
  - _priceSkipStreak mutated (.set()) server/services/active-execution-engine.ts:1452 `this._priceSkipStreak.set(position.id, streak);` · ARM: ___ · SINK: ___ · R6: ___
  - _priceSkipStreak mutated (.delete()) server/services/active-execution-engine.ts:1658 `this._priceSkipStreak.delete(id);` · ARM: ___ · SINK: ___ · R6: ___
  - _priceSkipReasons binding write server/services/active-execution-engine.ts:1341 `private _priceSkipReasons: Map<string, Map<string, number>> = new Map();` · ARM: ___ · SINK: ___ · R6: ___
  - _priceSkipReasons read server/services/active-execution-engine.ts:1453 `const _reasons = this._priceSkipReasons.get(position.id) ?? new Map<string, number>();` · ARM: ___ · SINK: ___ · R6: ___
  - _priceSkipReasons mutated (.set()) server/services/active-execution-engine.ts:1455 `this._priceSkipReasons.set(position.id, _reasons);` · ARM: ___ · SINK: ___ · R6: ___
  - _priceSkipReasons mutated (.delete()) server/services/active-execution-engine.ts:1658 `this._priceSkipReasons.delete(id);` · ARM: ___ · SINK: ___ · R6: ___
  - _priceSkipEscalated binding write server/services/active-execution-engine.ts:1345 `private _priceSkipEscalated: Set<string> = new Set();` · ARM: ___ · SINK: ___ · R6: ___
  - _priceSkipEscalated read server/services/active-execution-engine.ts:1466 `if (!this._priceSkipEscalated.has(position.id)) { this._priceSkipEscalated.add(position.id); console.error(`[B` · ARM: ___ · SINK: ___ · R6: ___
  - _priceSkipEscalated mutated (.add()) server/services/active-execution-engine.ts:1467 `this._priceSkipEscalated.add(position.id);` · ARM: ___ · SINK: ___ · R6: ___
  - _priceSkipEscalated read server/services/active-execution-engine.ts:1511 `if (_crossed && !this._priceSkipEscalated.has(position.id)) { this._priceSkipEscalated.add(position.id); // A ` · ARM: ___ · SINK: ___ · R6: ___
  - _priceSkipEscalated mutated (.add()) server/services/active-execution-engine.ts:1512 `this._priceSkipEscalated.add(position.id);` · ARM: ___ · SINK: ___ · R6: ___
  - _priceSkipEscalated mutated (.delete()) server/services/active-execution-engine.ts:1658 `this._priceSkipEscalated.delete(id);` · ARM: ___ · SINK: ___ · R6: ___
  - lastPriceTickTime binding write server/services/active-execution-engine.ts:1329 `private lastPriceTickTime: Map<string, number> = new Map();` · ARM: ___ · SINK: ___ · R6: ___
  - lastPriceTickTime read server/services/active-execution-engine.ts:2464 `const preTickTime = this.lastPriceTickTime.size;` · ARM: ___ · SINK: ___ · R6: ___
  - lastPriceTickTime mutated (.clear()) server/services/active-execution-engine.ts:2491 `this.lastPriceTickTime.clear();` · ARM: ___ · SINK: ___ · R6: ___
  - lastPriceTickTime read server/services/active-execution-engine.ts:2497 `console.log(`[ENGINE][RESET] Cleared price snapshot and bar caches (priceHistory=${this.priceHistory.size}, ti` · ARM: ___ · SINK: ___ · R6: ___
  - priceTickLogs binding write server/services/active-execution-engine.ts:1328 `private priceTickLogs: Array<{ symbol: string; refreshedAt: string; diffMs: number }> = [];` · ARM: ___ · SINK: ___ · R6: ___
  - priceTickLogs read server/services/active-execution-engine.ts:2463 `const preTickLogs = this.priceTickLogs.length;` · ARM: ___ · SINK: ___ · R6: ___
  - priceTickLogs binding write server/services/active-execution-engine.ts:2490 `this.priceTickLogs = [];` · ARM: ___ · SINK: ___ · R6: ___
  - priceTickLogs read server/services/active-execution-engine.ts:2497 `console.log(`[ENGINE][RESET] Cleared price snapshot and bar caches (priceHistory=${this.priceHistory.size}, ti` · ARM: ___ · SINK: ___ · R6: ___
  - priceTickLogs read server/services/active-execution-engine.ts:9524 `return [...this.priceTickLogs];` · ARM: ___ · SINK: ___ · R6: ___
  - priceTickLogs read server/services/active-execution-engine.ts:9540 `if (this.priceTickLogs.length === 0) { return { logCount: 0, avgIntervalMs: 0, minIntervalMs: 0, maxIntervalMs` · ARM: ___ · SINK: ___ · R6: ___
  - priceTickLogs read server/services/active-execution-engine.ts:9552 `const intervals = this.priceTickLogs.filter(l => l.diffMs > 0).map(l => l.diffMs);` · ARM: ___ · SINK: ___ · R6: ___
  - priceTickLogs read server/services/active-execution-engine.ts:9562 `const lastLog = this.priceTickLogs[this.priceTickLogs.length - 1];` · ARM: ___ · SINK: ___ · R6: ___
  - priceTickLogs read server/services/active-execution-engine.ts:9562 `const lastLog = this.priceTickLogs[this.priceTickLogs.length - 1];` · ARM: ___ · SINK: ___ · R6: ___
  - priceTickLogs read server/services/active-execution-engine.ts:9565 `return { logCount: this.priceTickLogs.length, avgIntervalMs, minIntervalMs, maxIntervalMs, isHealthy, lastTick` · ARM: ___ · SINK: ___ · R6: ___
  - lastExitChecks binding write server/services/active-execution-engine.ts:1773 `private lastExitChecks: { symbol: string; slotNumber?: number; price: number; priceSource: string; evaluatedAt` · ARM: ___ · SINK: ___ · R6: ___
  - lastExitChecks read server/services/active-execution-engine.ts:2311 `return { mode: this.mode, isRunning: this.isRunning, lastCycleAt: this.lastCycleAt, // Phase 8.8.3-I7-PM-FOCUS` · ARM: ___ · SINK: ___ · R6: ___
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

## C9.8#2 server/services/trailing-exit-controller.ts:430
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function refreshTECConfigForClass @ server/services/trailing-exit-controller.ts:419
site: `if (!hasExplicit) { throw new Error( `[TEC_MISSING_PER_CLASS_ROW] module_constants is missing an explicit ` + `
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/trailing-exit-controller.ts:425 `await hasExplicitAssetClassRow( 'trailing_exit', assetClass, 'break_even_enabled', )` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/trailing-exit-controller.ts:441 `await getModuleConstants('trailing_exit', { exchange: 'kraken', assetClass, strategy: '*', regime: '*', })` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/trailing-exit-controller.ts:314 value used · none to function boundary · LANDS: ___
  - server/services/trailing-exit-controller.ts:1468 await · try server/services/trailing-exit-controller.ts:1467, catch server/services/trailing-exit-controller.ts:1471 · LANDS: ___
**R4a forward reads** of hasExplicit (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/trailing-exit-controller.ts:431 throw `throw new Error( `[TEC_MISSING_PER_CLASS_ROW] module_constants is missing an explicit ` + `per-class row for (` · ARM: ___ · R6: ___
  - server/services/trailing-exit-controller.ts:492 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.1#1 server/services/active-execution-engine.ts:3104
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _refuseUnresolvedRecord @ server/services/active-execution-engine.ts:3104
site: `private async _refuseUnresolvedRecord(position: any, why: string, action: string): Promise<void> { console.err`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:2799 await · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:2818 await · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:2829 await · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:3130 await · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:3149 await · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:3172 await · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:3195 await · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:5904 await · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:6215 await · none to function boundary · LANDS: ___
**R4a forward reads** of console, addAlert, alertErr (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:3125 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.1#2 server/services/active-execution-engine.ts:5902
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const _closeClass = asValidAssetClass((position as { assetClass?: unknown }).assetClass);`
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
**R4a forward reads** of _closeClass (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:5903 `if (!_closeClass) { await this._refuseUnresolvedRecord(position, `the position has no valid asset class (${Str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5986 `_mRate = getFrictionForAssetClass(_closeClass).feeRateMaker;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6000 `const _closeCfg = await resolveFillDepthGateConfig(_closeClass);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6003 `_closeContract = await resolveCloseFillContractConfig(_closeClass);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6025 `if (_closeClass === 'xstock_spot' && !rawExitFill && !options?.outageCapture) { const _bsNow = assessBookState` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6036 `const _closeSnap: DepthSnapshot | null = _outageCap ? outageCaptureDepthSnapshot(_outageCap, performance.now()` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6065 `_closeFill = await this.orderPlacer.closeOrder({ symbol: position.symbol, side: 'sell', quantity, requestedPri` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6120 `const _witness = await getTickerWitness(position.symbol, _closeClass);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6163 `if (_witness && _closeClass === 'crypto_spot' && _closeContract && typeof _closeContract.witnessMaxAgeMs === '` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6202 `console.log(`[B-EXIT-BOOK-AGE-STAMP][FILL_DEPTH_AGE] symbol=${position.symbol} class=${_closeClass} ageMs=${_f` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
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

