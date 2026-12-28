# OBJ-5 checklists · PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · TS 5.6.3 · program 1469 files · rows 220 · unmatched sites-file lines 0 · not in the program 0

CHUNK C06 · RULED rows 15 · anchors 28 · blank slots 2056
Rows (id · absent input · asset class):
- C10.2 · bids · shared
- C10.3 · bids, flatten or outage · shared
- C10.4 · depth short · shared
- C10.5 · depth config / fee · shared
- C10.6 · entry fee / slippage · shared
- C10.9 · strategyName · shared
- C10.10 · row update · shared
- C10.12 · guardrail row or value · shared
- C10.13 · guardrails row · shared
- X1.2 · ATR, bars, sector · xStock
- X1.3 · spread / depth · xStock
- X1.4 · 24h volume · xStock
- X1.5 · entry quote · xStock
- X1.6 · last bar close · xStock
- X2.1 · propagated DBS · xStock

## C10.2#1 server/services/execution/order-placer.ts:143
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function closeOrder @ server/services/execution/order-placer.ts:112
site: `console.warn( `[PaperOrderPlacer][CLOSE_COLD_BOOK] ${req.symbol} pos=${req.positionId} — no live bids and no o`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/execution/types.ts:188 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:6061 reference, not a call (passed or stored) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:6063 await · try server/services/active-execution-engine.ts:6062, catch server/services/active-execution-engine.ts:6074 · LANDS: ___
  - server/services/execution/order-placer.test.ts:83 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:92 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:103 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:117 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:125 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-close-writer-costs-stop-cleanup.test.ts:130 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-feed-mismatch-fix.test.ts:292 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-feed-mismatch-fix.test.ts:296 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-feed-mismatch-fix.test.ts:301 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/kd19-close-split.test.ts:17 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/kd19-close-split.test.ts:25 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/kd19-close-split.test.ts:32 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of console (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/execution/order-placer.ts:146 return `return { status: 'rejected', reason: 'no live bids and no observed reference', code: 'cold_book' };` · ARM: ___ · R6: ___
  - server/services/execution/order-placer.ts:155 return `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · ARM: ___ · R6: ___
  - server/services/execution/order-placer.ts:156 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.3#1 server/services/active-execution-engine.ts:6072
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_closeFill = await this.orderPlacer.closeOrder({ symbol: position.symbol, side: 'sell', quantity, requestedPri`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:5890 `await storage.getActiveOpenPosition(this.mode, positionId)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5990 `await this._countCloseRefusal(position, null, CLOSE_REFUSAL_FEE_UNPRICED, false, _isFlatten)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6000 `await resolveFillDepthGateConfig(_closeClass)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6003 `await resolveCloseFillContractConfig(_closeClass)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6036 `await getDepthSnapshot(position.symbol, _closeClass, { allowLastTwoSided: _isFlatten })` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6050 `await this._countCloseRefusal(position, _closeContract, `depth_verdict_${_closeSnap.verdict.bid}_${_closeSnap.` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of _closeFill, this.orderPlacer (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:6087 `if (rawExitFill && (_closeFill.status !== 'filled' || _closeFill.closeSplit?.branch !== 'walk' || _closeFill.c` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6087 `if (rawExitFill && (_closeFill.status !== 'filled' || _closeFill.closeSplit?.branch !== 'walk' || _closeFill.c` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6088 `if (rawExitFill && (_closeFill.status !== 'filled' || _closeFill.closeSplit?.branch !== 'walk' || _closeFill.c` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6088 `if (rawExitFill && (_closeFill.status !== 'filled' || _closeFill.closeSplit?.branch !== 'walk' || _closeFill.c` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6089 `if (rawExitFill && (_closeFill.status !== 'filled' || _closeFill.closeSplit?.branch !== 'walk' || _closeFill.c` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6089 `if (rawExitFill && (_closeFill.status !== 'filled' || _closeFill.closeSplit?.branch !== 'walk' || _closeFill.c` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6090 `if (rawExitFill && (_closeFill.status !== 'filled' || _closeFill.closeSplit?.branch !== 'walk' || _closeFill.c` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6094 `if (_closeFill.status !== 'filled') { // C3 CLOSE-SEAM STATE RULE: a non-filled close leaves the position OPEN` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6100 `console.error(`[PaperExecution:${this.mode}][CLOSE_FILL_NONFILLED] ${position.symbol} pos=${positionId} status` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6100 `console.error(`[PaperExecution:${this.mode}][CLOSE_FILL_NONFILLED] ${position.symbol} pos=${positionId} status` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6100 `console.error(`[PaperExecution:${this.mode}][CLOSE_FILL_NONFILLED] ${position.symbol} pos=${positionId} status` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6101 `await this._countCloseRefusal(position, _closeContract, _closeFill.status === 'rejected' ? (_closeFill.code ??` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6101 `await this._countCloseRefusal(position, _closeContract, _closeFill.status === 'rejected' ? (_closeFill.code ??` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6101 `await this._countCloseRefusal(position, _closeContract, _closeFill.status === 'rejected' ? (_closeFill.code ??` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6104 `actualExitPrice = rawExitFill ? rawExitFill.bid : _closeFill.fillPrice;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6105 `_fillSplit = _closeFill.closeSplit ?? null;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6106 `exitFee = _closeFill.feeQuote;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6107 `_takerCloseSlippage = _closeFill.slippageQuote;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of this.orderPlacer (a method call on it that is not one of the 12 mutators: counted as a write, R4b not run)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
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

## C10.3#2 server/services/active-execution-engine.ts:6140
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `let _learnExcluded = false;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of _learnExcluded (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:6149 `_learnExcluded = true;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6153 `_learnExcluded = true;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6186 `_learnExcluded = true;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6738 `if (!_learnExcluded && regimeAtOpen && strategyName && Number.isFinite(netPnlPercent)) { // B-FEED-MISMATCH-FI` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:6195 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6214 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6216 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6235 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6628 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6644 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6964 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.3#3 server/services/active-execution-engine.ts:6146
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_fillArm = 'walk';`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of _fillArm (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:6148 `_fillArm = 'outage_capture_unwarm';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6152 `_fillArm = 'synthetic_reference';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6155 `_fillArm = _isFlatten ? 'flatten_walk' : 'walk';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6175 `_fillArm = 'walk_witness_unvouched';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6179 `_fillArm = 'walk_no_reference';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6181 `_fillArm = _isFlatten ? 'flatten_walk' : 'walk_stale';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6185 `_fillArm = 'flatten_walk_diverged';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6197 `_fillArm = 'walk_yield';` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6202 `console.log(`[B-EXIT-BOOK-AGE-STAMP][FILL_DEPTH_AGE] symbol=${position.symbol} class=${_closeClass} ageMs=${_f` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6576 `const close = { // F-G-2 OBJ-0: the shadow arm's record rides from the position onto the closed row so the // ` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:6195 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6214 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6216 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6235 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6628 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6644 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6964 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.3#4 server/services/execution/order-placer.ts:136
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function closeOrder @ server/services/execution/order-placer.ts:112
site: `if (bids && bids.length > 0) { const walked = closeFillFull(req.quantity, bids, penaltyBps); fillPrice = walke`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/execution/types.ts:188 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:6061 reference, not a call (passed or stored) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:6063 await · try server/services/active-execution-engine.ts:6062, catch server/services/active-execution-engine.ts:6074 · LANDS: ___
  - server/services/execution/order-placer.test.ts:83 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:92 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:103 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:117 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:125 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-close-writer-costs-stop-cleanup.test.ts:130 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-feed-mismatch-fix.test.ts:292 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-feed-mismatch-fix.test.ts:296 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-feed-mismatch-fix.test.ts:301 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/kd19-close-split.test.ts:17 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/kd19-close-split.test.ts:25 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/kd19-close-split.test.ts:32 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of walked, fillPrice, closeSplit, console, bids (reader: arm changed, first sink)
  - server/services/execution/order-placer.ts:152 `const { exitFee: feeQuote, exitSlippage: slippageQuote } = closeFillCosts({ fillPrice, quantity: req.quantity,` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/execution/order-placer.ts:155 `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/execution/order-placer.ts:155 `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/execution/order-placer.ts:146 return `return { status: 'rejected', reason: 'no live bids and no observed reference', code: 'cold_book' };` · ARM: ___ · R6: ___
  - server/services/execution/order-placer.ts:155 return `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · ARM: ___ · R6: ___
  - server/services/execution/order-placer.ts:156 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.4#1 server/services/execution/order-placer.ts:132
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function closeOrder @ server/services/execution/order-placer.ts:112
site: `if (bids && bids.length > 0) { const walked = closeFillFull(req.quantity, bids, penaltyBps); fillPrice = walke`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/execution/types.ts:188 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:6061 reference, not a call (passed or stored) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:6063 await · try server/services/active-execution-engine.ts:6062, catch server/services/active-execution-engine.ts:6074 · LANDS: ___
  - server/services/execution/order-placer.test.ts:83 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:92 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:103 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:117 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:125 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-close-writer-costs-stop-cleanup.test.ts:130 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-feed-mismatch-fix.test.ts:292 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-feed-mismatch-fix.test.ts:296 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-feed-mismatch-fix.test.ts:301 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/kd19-close-split.test.ts:17 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/kd19-close-split.test.ts:25 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/kd19-close-split.test.ts:32 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of walked, fillPrice, closeSplit, console, bids (reader: arm changed, first sink)
  - server/services/execution/order-placer.ts:152 `const { exitFee: feeQuote, exitSlippage: slippageQuote } = closeFillCosts({ fillPrice, quantity: req.quantity,` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/execution/order-placer.ts:155 `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/execution/order-placer.ts:155 `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/execution/order-placer.ts:146 return `return { status: 'rejected', reason: 'no live bids and no observed reference', code: 'cold_book' };` · ARM: ___ · R6: ___
  - server/services/execution/order-placer.ts:155 return `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · ARM: ___ · R6: ___
  - server/services/execution/order-placer.ts:156 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.5#1 server/services/active-execution-engine.ts:5989
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} maker leg: `
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:5890 `await storage.getActiveOpenPosition(this.mode, positionId)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of console (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:5998 `console.log(`[P19-B8.6][MAKER_EXIT_FILL:${this.mode}] ${position.symbol}: filled the resting exit at ${_mLimit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6016 `console.warn(`[#961][RAW_EXIT_HELD] pos=${positionId} symbol=${position.symbol} reason=${grade.reason} attempt` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6046 `console.warn(`[B-XSTOCK-BID-TRIGGER-RELAND][CLOSE_FILL] ${position.symbol} pos=${positionId} newest row CROSSE` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6049 `console.warn(`[B-XSTOCK-BID-TRIGGER-RELAND][CLOSE_FILL] ${position.symbol} pos=${positionId} depth_verdict bid` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6076 `console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} taker leg: ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6091 `console.warn(`[#961][RAW_EXIT_FILL_MISMATCH] pos=${positionId} symbol=${position.symbol} frame=${rawExitFill.f` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6100 `console.error(`[PaperExecution:${this.mode}][CLOSE_FILL_NONFILLED] ${position.symbol} pos=${positionId} status` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6176 `console.warn(`[B-CRYPTO-FEED-WATCHDOG][WITNESS_UNVOUCHED] ${position.symbol} pos=${positionId} reason=${_vouch` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6193 `console.warn(`[B-FEED-MISMATCH-FIX][CLOSE_REFUSED] ${position.symbol} pos=${positionId} warmth=${_fillBookWarm` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6202 `console.log(`[B-EXIT-BOOK-AGE-STAMP][FILL_DEPTH_AGE] symbol=${position.symbol} class=${_closeClass} ageMs=${_f` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6285 `console.error(`[B8.PNL][ANOMALOUS_CLOSE]`, JSON.stringify({ symbol: position.symbol, strategy: position.strate` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6302 `console.log(`[B8.PNL][CLOSE_COMPUTED]`, JSON.stringify({ symbol: position.symbol, strategy: position.strategyN` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6643 `console.warn(`[B-DB-UNREACHABLE-POSTURE][CLOSE_ALREADY_BOOKED:${this.mode}] ${position.symbol} pos=${positionI` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6693 `console.log(`[M5C.1][ACTIVE_TRADE_RECORDED] ${position.symbol}/${position.strategyName} profit=${netPnl.toFixe` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6695 `console.warn(`[M5C.1][ACTIVE_RECORD_FAILED] ${position.symbol}:`, recordErr);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6712 `console.warn( `[B-XSTOCK-BID-TRIGGER-RELAND][BOOK_STATE] ${position.symbol} RI_NEAR_MISS_FLUSH pos=${position.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6777 `console.log( `[B67.4][feedback] skip: ${why} symbol=${position.symbol} strategy=${strategyName ?? 'n/a'}`, );` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6782 `console.warn( '[B67.4][paper-execution] outcome feedback update failed:', err instanceof Error ? err.message :` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6805 `console.error(`[B65.2][TEC] Failed to clear trailing state for positionId=${position.id} symbol=${position.sym` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6812 `console.log(`[AJ19-B][DELETE_SUCCESS] positionId=${positionId} | symbol=${position.symbol}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6822 `console.log(`[8.8.3-I6-FIX][WS_UNSUB] closedSymbol=${position.symbol} | action=unsubscribe`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6823 `console.log(`[KrakenWS] Unsubscribed from ${position.symbol} after position close`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6825 `console.log(`[OBJ-5][WS_UNSUB_KEPT] closedSymbol=${position.symbol} | class=${position.assetClass} | still_wan` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6828 `console.warn(`[8.8.3-I6-FIX][WS_UNSUB_FAILED] symbol=${position.symbol} error=${wsUnsubError}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6829 `console.warn(`[KrakenWS] Failed to unsubscribe from ${position.symbol}:`, wsUnsubError);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6833 `console.error(`[AJ19-B][DELETE_FAILED] positionId=${positionId} | symbol=${position.symbol} | error=${deleteEr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6872 `console.error('[AJ19-B] Error logging close event:', aj19bErr);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6876 `console.log(`[8.8.3-F][CLOSE]`, JSON.stringify({ tradeId: trade.id, symbol: position.symbol, strategy: positio` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6916 `console.log(`[PaperExecution:${this.mode}] Position ${position.symbol} closed successfully`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6952 `console.log( `[B79.0n.EXECUTION][EMIT_TRADE_CLOSED] mode=${this.mode} class=${_tcAssetClass ?? 'undefined'} sy` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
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

## C10.5#2 server/services/active-execution-engine.ts:6076
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} taker leg: `
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:5890 `await storage.getActiveOpenPosition(this.mode, positionId)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:5990 `await this._countCloseRefusal(position, null, CLOSE_REFUSAL_FEE_UNPRICED, false, _isFlatten)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6003 `await resolveCloseFillContractConfig(_closeClass)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6036 `await getDepthSnapshot(position.symbol, _closeClass, { allowLastTwoSided: _isFlatten })` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6050 `await this._countCloseRefusal(position, _closeContract, `depth_verdict_${_closeSnap.verdict.bid}_${_closeSnap.` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of console (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:6091 `console.warn(`[#961][RAW_EXIT_FILL_MISMATCH] pos=${positionId} symbol=${position.symbol} frame=${rawExitFill.f` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6100 `console.error(`[PaperExecution:${this.mode}][CLOSE_FILL_NONFILLED] ${position.symbol} pos=${positionId} status` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6176 `console.warn(`[B-CRYPTO-FEED-WATCHDOG][WITNESS_UNVOUCHED] ${position.symbol} pos=${positionId} reason=${_vouch` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6193 `console.warn(`[B-FEED-MISMATCH-FIX][CLOSE_REFUSED] ${position.symbol} pos=${positionId} warmth=${_fillBookWarm` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6202 `console.log(`[B-EXIT-BOOK-AGE-STAMP][FILL_DEPTH_AGE] symbol=${position.symbol} class=${_closeClass} ageMs=${_f` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6285 `console.error(`[B8.PNL][ANOMALOUS_CLOSE]`, JSON.stringify({ symbol: position.symbol, strategy: position.strate` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6302 `console.log(`[B8.PNL][CLOSE_COMPUTED]`, JSON.stringify({ symbol: position.symbol, strategy: position.strategyN` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6643 `console.warn(`[B-DB-UNREACHABLE-POSTURE][CLOSE_ALREADY_BOOKED:${this.mode}] ${position.symbol} pos=${positionI` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6693 `console.log(`[M5C.1][ACTIVE_TRADE_RECORDED] ${position.symbol}/${position.strategyName} profit=${netPnl.toFixe` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6695 `console.warn(`[M5C.1][ACTIVE_RECORD_FAILED] ${position.symbol}:`, recordErr);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6712 `console.warn( `[B-XSTOCK-BID-TRIGGER-RELAND][BOOK_STATE] ${position.symbol} RI_NEAR_MISS_FLUSH pos=${position.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6777 `console.log( `[B67.4][feedback] skip: ${why} symbol=${position.symbol} strategy=${strategyName ?? 'n/a'}`, );` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6782 `console.warn( '[B67.4][paper-execution] outcome feedback update failed:', err instanceof Error ? err.message :` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6805 `console.error(`[B65.2][TEC] Failed to clear trailing state for positionId=${position.id} symbol=${position.sym` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6812 `console.log(`[AJ19-B][DELETE_SUCCESS] positionId=${positionId} | symbol=${position.symbol}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6822 `console.log(`[8.8.3-I6-FIX][WS_UNSUB] closedSymbol=${position.symbol} | action=unsubscribe`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6823 `console.log(`[KrakenWS] Unsubscribed from ${position.symbol} after position close`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6825 `console.log(`[OBJ-5][WS_UNSUB_KEPT] closedSymbol=${position.symbol} | class=${position.assetClass} | still_wan` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6828 `console.warn(`[8.8.3-I6-FIX][WS_UNSUB_FAILED] symbol=${position.symbol} error=${wsUnsubError}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6829 `console.warn(`[KrakenWS] Failed to unsubscribe from ${position.symbol}:`, wsUnsubError);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6833 `console.error(`[AJ19-B][DELETE_FAILED] positionId=${positionId} | symbol=${position.symbol} | error=${deleteEr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6872 `console.error('[AJ19-B] Error logging close event:', aj19bErr);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6876 `console.log(`[8.8.3-F][CLOSE]`, JSON.stringify({ tradeId: trade.id, symbol: position.symbol, strategy: positio` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6916 `console.log(`[PaperExecution:${this.mode}] Position ${position.symbol} closed successfully`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6952 `console.log( `[B79.0n.EXECUTION][EMIT_TRADE_CLOSED] mode=${this.mode} class=${_tcAssetClass ?? 'undefined'} sy` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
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

## C10.5#3 server/services/execution/order-placer.ts:126
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function closeOrder @ server/services/execution/order-placer.ts:112
site: `if (typeof penaltyBps !== 'number') { console.error( `[PaperOrderPlacer][CLOSE_NO_DEPTH_CONFIG] ${req.symbol} `
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/execution/types.ts:188 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:6061 reference, not a call (passed or stored) · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:6063 await · try server/services/active-execution-engine.ts:6062, catch server/services/active-execution-engine.ts:6074 · LANDS: ___
  - server/services/execution/order-placer.test.ts:83 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:92 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:103 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:117 await [test] · none to function boundary · LANDS: ___
  - server/services/execution/order-placer.test.ts:125 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-close-writer-costs-stop-cleanup.test.ts:130 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-feed-mismatch-fix.test.ts:292 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-feed-mismatch-fix.test.ts:296 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-feed-mismatch-fix.test.ts:301 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/kd19-close-split.test.ts:17 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/kd19-close-split.test.ts:25 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/kd19-close-split.test.ts:32 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of console, penaltyBps (reader: arm changed, first sink)
  - server/services/execution/order-placer.ts:133 `const walked = closeFillFull(req.quantity, bids, penaltyBps);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/execution/order-placer.ts:137 `fillPrice = referenceFillPrice(req.coldBookReferencePrice, penaltyBps);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/execution/order-placer.ts:139 `console.warn( `[PaperOrderPlacer][CLOSE_COLD_BOOK_REFERENCE] ${req.symbol} pos=${req.positionId} — no live bid` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/execution/order-placer.ts:140 `console.warn( `[PaperOrderPlacer][CLOSE_COLD_BOOK_REFERENCE] ${req.symbol} pos=${req.positionId} — no live bid` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/execution/order-placer.ts:143 `console.warn( `[PaperOrderPlacer][CLOSE_COLD_BOOK] ${req.symbol} pos=${req.positionId} — no live bids and no o` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/execution/order-placer.ts:130 return `return { status: 'rejected', reason: 'fill_depth_gate config unavailable', code: 'no_depth_config' };` · ARM: ___ · R6: ___
  - server/services/execution/order-placer.ts:146 return `return { status: 'rejected', reason: 'no live bids and no observed reference', code: 'cold_book' };` · ARM: ___ · R6: ___
  - server/services/execution/order-placer.ts:155 return `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · ARM: ___ · R6: ___
  - server/services/execution/order-placer.ts:156 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.6#1 server/services/active-execution-engine.ts:6227
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const _num = (v: unknown) => (v == null ? NaN : parseFloat(String(v)));`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of _num (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:6228 `let entryFee = _num(position.entryFee);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6229 `let entrySlippage = _num(position.entrySlippage);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6231 `if (!Number.isFinite(entryFee) && Number.isFinite(_num((trade as any).fees))) { entryFee = _num((trade as any)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6231 `entryFee = _num((trade as any).fees);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6232 `if (!Number.isFinite(entrySlippage) && Number.isFinite(_num((trade as any).slippage))) { entrySlippage = _num(` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6232 `entrySlippage = _num((trade as any).slippage);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:6235 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6628 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6644 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6964 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.9#1 server/services/active-execution-engine.ts:6330
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/active-execution-engine.ts:6315
site: `if (!_learnExcluded) dataAggregator.capture('TRADE_OUTCOME', { symbol: position.symbol, strategy: position.str`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:6346 `await import('./data-archive/exit-decision-archiver.js')` → try server/services/active-execution-engine.ts:6345, catch server/services/active-execution-engine.ts:6413 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:6636 await · try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___
  - server/services/active-execution-engine.ts:6647 await · try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___
**R4a forward reads** of dataAggregator, _learnExcluded (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:6345 `if (!_learnExcluded) try { const { archiveExitDecision } = await import('./data-archive/exit-decision-archiver` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:6419 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.9#2 server/services/active-execution-engine.ts:6682
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const paperTradeRecord: PaperTradeRecord = { symbol: position.symbol, strategy: position.strategyName || 'unkn`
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
  - server/services/active-execution-engine.ts:6635 `await this._warnEntryCostFromRecord(position, trade.id, _fromRecord)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6636 `await emitCloseLearningAndArchive()` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6638 `await storage.updateClosedTrade(this.mode, trade.id, close)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6647 `await emitCloseLearningAndArchive()` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6655 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: positionId, eventType: 'positio` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of paperTradeRecord, Math (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:6692 `recordPaperTrade(paperTradeRecord);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:6964 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.9#3 server/services/active-execution-engine.ts:6958
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `eventBus.emitTradeClosed({ mode: this.mode, symbol: position.symbol, strategy: position.strategyName || 'unkno`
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
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:5808 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:5809 value used · none to function boundary · LANDS: ___
**R4a forward reads** of eventBus (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:6964 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.10#1 server/services/active-execution-engine.ts:6627
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const result = await storage.closePaperXstockTrade(trade, position, close);`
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
**R4a forward reads** of result, storage (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:6628 `if (!result.committed) return;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6632 `_persistedTrade = result.trade;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6638 `_persistedTrade = await storage.updateClosedTrade(this.mode, trade.id, close);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6655 `await storage.createActiveTradeLog(this.mode, { tradeId: trade.id, positionId: positionId, eventType: 'positio` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6789 `const slotCountBefore = guardedSlotCountBefore ?? (await storage.getActiveOpenPositions(this.mode)).length;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6810 `if (!guardedClose) await storage.deleteActiveOpenPosition(this.mode, positionId);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:6837 `const slotCountAfter = (await storage.getActiveOpenPositions(this.mode)).length;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:6628 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6644 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:6964 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.10#2 server/services/active-execution-engine.ts:6628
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

## C10.12#1 server/services/trade-safety.ts:246
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkSymbolCooldown @ server/services/trade-safety.ts:236
site: `if (!guardrails || guardrails.symbolCooldownMinutes === null || guardrails.symbolCooldownMinutes === undefined`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/trade-safety.ts:245 `await storage.getGuardrailsV2({ mode })` → try server/services/trade-safety.ts:243, catch server/services/trade-safety.ts:333 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/trade-safety.ts:283 `await storage.getLastClosedAtForSymbol(mode, trade.symbol, trade.assetClass ?? null)` → try server/services/trade-safety.ts:243, catch server/services/trade-safety.ts:333 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/trade-safety.ts:937 await · none to function boundary · LANDS: ___
**R4a forward reads** of aj16Diagnostic, guardrails, undefined (reader: arm changed, first sink)
  - server/services/trade-safety.ts:258 `const cooldownMinutes = guardrails.symbolCooldownMinutes;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/trade-safety.ts:261 `aj16Diagnostic.logCooldownCheck({ cycleId, symbol: trade.symbol, internalCooldown: false, guardrailCooldown: f` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/trade-safety.ts:288 `aj16Diagnostic.logCooldownCheck({ cycleId, symbol: trade.symbol, internalCooldown: false, guardrailCooldown: f` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/trade-safety.ts:305 `aj16Diagnostic.logCooldownCheck({ cycleId, symbol: trade.symbol, internalCooldown: false, guardrailCooldown: t` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/trade-safety.ts:313 `aj16Diagnostic.logGuardrailBlock(cycleId, trade.symbol, 'COOLDOWN', `${remainingMinutes} minutes remaining`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/trade-safety.ts:323 `aj16Diagnostic.logCooldownCheck({ cycleId, symbol: trade.symbol, internalCooldown: false, guardrailCooldown: f` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/trade-safety.ts:255 return `return { ok: true };` · ARM: ___ · R6: ___
  - server/services/trade-safety.ts:268 return `return { ok: true };` · ARM: ___ · R6: ___
  - server/services/trade-safety.ts:295 return `return { ok: true };` · ARM: ___ · R6: ___
  - server/services/trade-safety.ts:315 return `return { ok: false, code: 'COOLDOWN', reason: `Symbol ${trade.symbol} is in cooldown period. ${remainingMinute` · ARM: ___ · R6: ___
  - server/services/trade-safety.ts:332 return `return { ok: true };` · ARM: ___ · R6: ___
  - server/services/trade-safety.ts:340 return `return { ok: false, code: 'GUARDRAIL_READ_FAIL', reason: 'cooldown check failed — the cooldown cannot be verif` · ARM: ___ · R6: ___
  - server/services/trade-safety.ts:346 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.12#2 server/services/trade-safety.ts:280
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkSymbolCooldown @ server/services/trade-safety.ts:236
site: `if (!trade.assetClass) { console.warn(`[B-SIZING-DEC-RESTORE][COOLDOWN_CLASS_UNKNOWN] ${trade.symbol}: no asse`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/trade-safety.ts:283 `await storage.getLastClosedAtForSymbol(mode, trade.symbol, trade.assetClass ?? null)` → try server/services/trade-safety.ts:243, catch server/services/trade-safety.ts:333 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/trade-safety.ts:937 await · none to function boundary · LANDS: ___
**R4a forward reads** of console, trade (reader: arm changed, first sink)
  - server/services/trade-safety.ts:283 `const closedAt = await storage.getLastClosedAtForSymbol(mode, trade.symbol, trade.assetClass ?? null);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/trade-safety.ts:283 `const closedAt = await storage.getLastClosedAtForSymbol(mode, trade.symbol, trade.assetClass ?? null);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/trade-safety.ts:290 `aj16Diagnostic.logCooldownCheck({ cycleId, symbol: trade.symbol, internalCooldown: false, guardrailCooldown: f` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/trade-safety.ts:302 `console.warn(`[8.8.3-H4][GUARDRAIL_BLOCK] code:COOLDOWN, symbol:${trade.symbol}, remaining:${remainingMinutes}` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/trade-safety.ts:302 `console.warn(`[8.8.3-H4][GUARDRAIL_BLOCK] code:COOLDOWN, symbol:${trade.symbol}, remaining:${remainingMinutes}` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/trade-safety.ts:307 `aj16Diagnostic.logCooldownCheck({ cycleId, symbol: trade.symbol, internalCooldown: false, guardrailCooldown: t` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/trade-safety.ts:313 `aj16Diagnostic.logGuardrailBlock(cycleId, trade.symbol, 'COOLDOWN', `${remainingMinutes} minutes remaining`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/trade-safety.ts:318 `return { ok: false, code: 'COOLDOWN', reason: `Symbol ${trade.symbol} is in cooldown period. ${remainingMinute` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/trade-safety.ts:325 `aj16Diagnostic.logCooldownCheck({ cycleId, symbol: trade.symbol, internalCooldown: false, guardrailCooldown: f` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/trade-safety.ts:339 `console.error(`[8.8.3-H4] Error checking cooldown: [B-GUARDRAIL-FAIL-CLOSED][CHECK_THREW check=COOLDOWN mode=$` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/trade-safety.ts:339 `console.error(`[8.8.3-H4] Error checking cooldown: [B-GUARDRAIL-FAIL-CLOSED][CHECK_THREW check=COOLDOWN mode=$` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/trade-safety.ts:295 return `return { ok: true };` · ARM: ___ · R6: ___
  - server/services/trade-safety.ts:315 return `return { ok: false, code: 'COOLDOWN', reason: `Symbol ${trade.symbol} is in cooldown period. ${remainingMinute` · ARM: ___ · R6: ___
  - server/services/trade-safety.ts:332 return `return { ok: true };` · ARM: ___ · R6: ___
  - server/services/trade-safety.ts:340 return `return { ok: false, code: 'GUARDRAIL_READ_FAIL', reason: 'cooldown check failed — the cooldown cannot be verif` · ARM: ___ · R6: ___
  - server/services/trade-safety.ts:346 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.12#3 server/services/trade-safety.ts:342
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkSymbolCooldown @ server/services/trade-safety.ts:236
site: `return { ok: false, code: 'GUARDRAIL_READ_FAIL', reason: 'cooldown check failed — the cooldown cannot be verif`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/trade-safety.ts:937 await · none to function boundary · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/trade-safety.ts:340 return `return { ok: false, code: 'GUARDRAIL_READ_FAIL', reason: 'cooldown check failed — the cooldown cannot be verif` · ARM: ___ · R6: ___
  - server/services/trade-safety.ts:346 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.13#1 server/services/daily-loss-budget.ts:169
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeDailyLossVerdict @ server/services/daily-loss-budget.ts:167
site: `if (!guardrails) return null;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/daily-loss-budget.ts:168 `await storage.getGuardrailsV2({ mode })` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/daily-loss-budget.ts:175 `await compute24hSnapshot(mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/daily-loss-budget.ts:315 await · try server/services/daily-loss-budget.ts:304, catch server/services/daily-loss-budget.ts:382 · LANDS: ___
  - server/tests/unit/b-loss-window-operator-closes.test.ts:40 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-loss-window-operator-closes.test.ts:78 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-loss-window-operator-closes.test.ts:91 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of guardrails (reader: arm changed, first sink)
  - server/services/daily-loss-budget.ts:170 `const g = guardrails as any;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/daily-loss-budget.ts:169 return `return null;` · ARM: ___ · R6: ___
  - server/services/daily-loss-budget.ts:179 return `return { tier, lossPercent: snap.lossPercent, killThreshold, warn1Loss, warn2Loss, portfolioValue: snap.portfo` · ARM: ___ · R6: ___
  - server/services/daily-loss-budget.ts:187 fallthrough to function end `` · ARM: ___ · R6: ___

## C10.13#2 server/services/daily-loss-budget.ts:316
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateDailyLossBudgetOnClose @ server/services/daily-loss-budget.ts:303
site: `if (!verdict) return;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/daily-loss-budget.ts:315 `await computeDailyLossVerdict(mode)` → try server/services/daily-loss-budget.ts:304, catch server/services/daily-loss-budget.ts:382 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/daily-loss-budget.ts:318 `await import('./active-execution-engine.js')` → try server/services/daily-loss-budget.ts:304, catch server/services/daily-loss-budget.ts:382 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/daily-loss-budget.ts:330 `await doKill(mode, verdict, epoch)` → try server/services/daily-loss-budget.ts:329, catch server/services/daily-loss-budget.ts:331 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/daily-loss-budget.ts:341 `await fireAlert( 'critical', mode, `Daily loss kill TRIP FAILED — ${mode}`, `The automatic kill-switch trip th` → try server/services/daily-loss-budget.ts:304, catch server/services/daily-loss-budget.ts:382 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/daily-loss-budget.ts:364 `await fireAlert( 'warning', mode, `Daily loss warning (75%) — ${mode}`, `Rolling-24h loss ${verdict.lossPercen` → try server/services/daily-loss-budget.ts:304, catch server/services/daily-loss-budget.ts:382 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/daily-loss-budget.ts:374 `await fireAlert( 'info', mode, `Daily loss warning (50%) — ${mode}`, `Rolling-24h loss ${verdict.lossPercent.t` → try server/services/daily-loss-budget.ts:304, catch server/services/daily-loss-budget.ts:382 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:1871 .catch · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-daily-loss-budget.integration.test.ts:52 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b6-daily-loss-budget.integration.test.ts:69 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-daily-loss-budget.integration.test.ts:80 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-daily-loss-budget.integration.test.ts:82 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-daily-loss-budget.integration.test.ts:87 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-daily-loss-budget.integration.test.ts:91 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-daily-loss-budget.integration.test.ts:98 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-daily-loss-budget.integration.test.ts:105 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of verdict (reader: arm changed, first sink)
  - server/services/daily-loss-budget.ts:323 `if (verdict.tier === 'kill') { // ★ ATOMIC check-and-set — the re-entrancy circuit breaker. NO await may sit b` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/daily-loss-budget.ts:330 `await doKill(mode, verdict, epoch);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/daily-loss-budget.ts:355 `if (!st.warn1Armed && verdict.lossPercent < verdict.warn1Loss * REARM_FRACTION) { st.warn1Armed = true; st.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/daily-loss-budget.ts:355 `if (!st.warn1Armed && verdict.lossPercent < verdict.warn1Loss * REARM_FRACTION) { st.warn1Armed = true; st.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/daily-loss-budget.ts:356 `if (!st.warn2Armed && verdict.lossPercent < verdict.warn2Loss * REARM_FRACTION) { st.warn2Armed = true; st.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/daily-loss-budget.ts:356 `if (!st.warn2Armed && verdict.lossPercent < verdict.warn2Loss * REARM_FRACTION) { st.warn2Armed = true; st.war` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/daily-loss-budget.ts:360 `if (verdict.tier === 'warn2') { if (st.warn2Armed) { st.warn2Armed = false; st.warn1Armed = false; // lower ti` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/daily-loss-budget.ts:367 `await fireAlert( 'warning', mode, `Daily loss warning (75%) — ${mode}`, `Rolling-24h loss ${verdict.lossPercen` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/daily-loss-budget.ts:367 `await fireAlert( 'warning', mode, `Daily loss warning (75%) — ${mode}`, `Rolling-24h loss ${verdict.lossPercen` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/daily-loss-budget.ts:367 `await fireAlert( 'warning', mode, `Daily loss warning (75%) — ${mode}`, `Rolling-24h loss ${verdict.lossPercen` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/daily-loss-budget.ts:371 `if (verdict.tier === 'warn2') { if (st.warn2Armed) { st.warn2Armed = false; st.warn1Armed = false; // lower ti` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/daily-loss-budget.ts:377 `await fireAlert( 'info', mode, `Daily loss warning (50%) — ${mode}`, `Rolling-24h loss ${verdict.lossPercent.t` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/daily-loss-budget.ts:377 `await fireAlert( 'info', mode, `Daily loss warning (50%) — ${mode}`, `Rolling-24h loss ${verdict.lossPercent.t` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/daily-loss-budget.ts:316 return `return;` · ARM: ___ · R6: ___
  - server/services/daily-loss-budget.ts:327 return `return;` · ARM: ___ · R6: ___
  - server/services/daily-loss-budget.ts:347 return `return;` · ARM: ___ · R6: ___
  - server/services/daily-loss-budget.ts:385 fallthrough to function end `` · ARM: ___ · R6: ___

## X1.2#1 server/asset_classes/xstock_spot/scanner.ts:849
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `if (ohlc.length < minOhlcHistoryBars) continue;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/asset_classes/xstock_spot/scanner.ts:581 `await import('../../services/xstock-ohlc-cache.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:595 `await xstockOhlcCache.getOHLCDataBatch(symbolList, 15)` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:636 `await db.execute<TickerSnapRow>(sql` SELECT DISTINCT ON (symbol) symbol::text AS symbol, last::text AS price, ` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:697 `await db.execute<{ symbol: string; ask_depth_usd: string | null; bid_depth_usd: string | null }>(sql` SELECT s` → try server/asset_classes/xstock_spot/scanner.ts:696, catch server/asset_classes/xstock_spot/scanner.ts:716 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:770 `await import('../../services/module-constants-service.js')` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:771 `await getConstant<number>('xstock_spot', 'min_ohlc_history_bars', { exchange: '*', assetClass: 'xstock_spot', ` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:805 `await import('../../services/module-constants-service.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/scanner.ts:910 `await _yield46b.maybeYield()` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:947 `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/scanner.ts:333 value used · none to function boundary · LANDS: ___
**R4a forward reads** of ohlc, minOhlcHistoryBars (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/scanner.ts:850 `const atr = computeATRFromOHLC(ohlc, xstockDbsAtrPeriod);` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:862 `const dbsResult = computeDirectionalBias(ohlc, atr, xstockDbsConfig);` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:864 `const priorOHLC = ohlc.slice(0, -3);` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:878 `const latestPrice = ohlc[ohlc.length - 1].close;` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:878 `const latestPrice = ohlc[ohlc.length - 1].close;` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:911 `const ohlc = ohlcBatch.get(symbol) ?? [];` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:912 `if (ohlc.length < minOhlcHistoryBars) { insufficientHistory++; continue; }` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:912 `if (ohlc.length < minOhlcHistoryBars) { insufficientHistory++; continue; }` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:922 `const latestBar = ohlc[ohlc.length - 1];` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:922 `const latestBar = ohlc[ohlc.length - 1];` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:948 `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/scanner.ts:849 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:851 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:859 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:914 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:924 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · ARM: ___ · R6: ___

## X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const bidAskSpreadPct = enrich?.bidAskSpreadPct ?? -1;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/asset_classes/xstock_spot/scanner.ts:581 `await import('../../services/xstock-ohlc-cache.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:595 `await xstockOhlcCache.getOHLCDataBatch(symbolList, 15)` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:636 `await db.execute<TickerSnapRow>(sql` SELECT DISTINCT ON (symbol) symbol::text AS symbol, last::text AS price, ` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:697 `await db.execute<{ symbol: string; ask_depth_usd: string | null; bid_depth_usd: string | null }>(sql` SELECT s` → try server/asset_classes/xstock_spot/scanner.ts:696, catch server/asset_classes/xstock_spot/scanner.ts:716 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:770 `await import('../../services/module-constants-service.js')` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:771 `await getConstant<number>('xstock_spot', 'min_ohlc_history_bars', { exchange: '*', assetClass: 'xstock_spot', ` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:805 `await import('../../services/module-constants-service.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:807 `await Promise.all([ getDbsConst<number>('directional_bias', 'lookback_period', DBS_KEY), getDbsConst<number>('` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:847 `await _yield46b.maybeYield()` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:910 `await _yield46b.maybeYield()` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/scanner.ts:947 `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/scanner.ts:333 value used · none to function boundary · LANDS: ___
**R4a forward reads** of bidAskSpreadPct (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/scanner.ts:949 `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · ARM: ___ · R6: ___

## X1.3#2 server/asset_classes/xstock_spot/scanner.ts:945
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const askDepthUsd = depth?.askDepthUsd ?? -1;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/asset_classes/xstock_spot/scanner.ts:581 `await import('../../services/xstock-ohlc-cache.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:595 `await xstockOhlcCache.getOHLCDataBatch(symbolList, 15)` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:636 `await db.execute<TickerSnapRow>(sql` SELECT DISTINCT ON (symbol) symbol::text AS symbol, last::text AS price, ` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:697 `await db.execute<{ symbol: string; ask_depth_usd: string | null; bid_depth_usd: string | null }>(sql` SELECT s` → try server/asset_classes/xstock_spot/scanner.ts:696, catch server/asset_classes/xstock_spot/scanner.ts:716 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:770 `await import('../../services/module-constants-service.js')` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:771 `await getConstant<number>('xstock_spot', 'min_ohlc_history_bars', { exchange: '*', assetClass: 'xstock_spot', ` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:805 `await import('../../services/module-constants-service.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:807 `await Promise.all([ getDbsConst<number>('directional_bias', 'lookback_period', DBS_KEY), getDbsConst<number>('` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:847 `await _yield46b.maybeYield()` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:910 `await _yield46b.maybeYield()` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/scanner.ts:947 `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/scanner.ts:333 value used · none to function boundary · LANDS: ___
**R4a forward reads** of askDepthUsd (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/scanner.ts:950 `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · ARM: ___ · R6: ___

## X1.4#1 server/asset_classes/xstock_spot/scanner.ts:877
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const volume24hShares = enrich?.volume24hShares ?? 0;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/asset_classes/xstock_spot/scanner.ts:581 `await import('../../services/xstock-ohlc-cache.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:595 `await xstockOhlcCache.getOHLCDataBatch(symbolList, 15)` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:636 `await db.execute<TickerSnapRow>(sql` SELECT DISTINCT ON (symbol) symbol::text AS symbol, last::text AS price, ` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:697 `await db.execute<{ symbol: string; ask_depth_usd: string | null; bid_depth_usd: string | null }>(sql` SELECT s` → try server/asset_classes/xstock_spot/scanner.ts:696, catch server/asset_classes/xstock_spot/scanner.ts:716 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:770 `await import('../../services/module-constants-service.js')` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:771 `await getConstant<number>('xstock_spot', 'min_ohlc_history_bars', { exchange: '*', assetClass: 'xstock_spot', ` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:805 `await import('../../services/module-constants-service.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/scanner.ts:910 `await _yield46b.maybeYield()` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:947 `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/scanner.ts:333 value used · none to function boundary · LANDS: ___
**R4a forward reads** of volume24hShares (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/scanner.ts:879 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 && Number.isFinite(latestPrice) &` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:879 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 && Number.isFinite(latestPrice) &` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:880 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 && Number.isFinite(latestPrice) &` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:930 `const volume24hShares = enrich?.volume24hShares ?? 0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:935 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 ? volume24hShares * price : 0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:935 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 ? volume24hShares * price : 0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:936 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 ? volume24hShares * price : 0;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/scanner.ts:914 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:924 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · ARM: ___ · R6: ___

## X1.4#2 server/asset_classes/xstock_spot/scanner.ts:930
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const volume24hShares = enrich?.volume24hShares ?? 0;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/asset_classes/xstock_spot/scanner.ts:581 `await import('../../services/xstock-ohlc-cache.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:595 `await xstockOhlcCache.getOHLCDataBatch(symbolList, 15)` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:636 `await db.execute<TickerSnapRow>(sql` SELECT DISTINCT ON (symbol) symbol::text AS symbol, last::text AS price, ` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:697 `await db.execute<{ symbol: string; ask_depth_usd: string | null; bid_depth_usd: string | null }>(sql` SELECT s` → try server/asset_classes/xstock_spot/scanner.ts:696, catch server/asset_classes/xstock_spot/scanner.ts:716 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:770 `await import('../../services/module-constants-service.js')` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:771 `await getConstant<number>('xstock_spot', 'min_ohlc_history_bars', { exchange: '*', assetClass: 'xstock_spot', ` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:805 `await import('../../services/module-constants-service.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:807 `await Promise.all([ getDbsConst<number>('directional_bias', 'lookback_period', DBS_KEY), getDbsConst<number>('` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:847 `await _yield46b.maybeYield()` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:910 `await _yield46b.maybeYield()` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/scanner.ts:947 `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/scanner.ts:333 value used · none to function boundary · LANDS: ___
**R4a forward reads** of volume24hShares (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/scanner.ts:935 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 ? volume24hShares * price : 0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:935 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 ? volume24hShares * price : 0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:936 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 ? volume24hShares * price : 0;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · ARM: ___ · R6: ___

## X1.5#1 server/asset_classes/xstock_spot/scanner.ts:951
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

## X1.6#1 server/asset_classes/xstock_spot/scanner.ts:924
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `if (!Number.isFinite(price) || price <= 0) continue;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/asset_classes/xstock_spot/scanner.ts:581 `await import('../../services/xstock-ohlc-cache.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:595 `await xstockOhlcCache.getOHLCDataBatch(symbolList, 15)` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:636 `await db.execute<TickerSnapRow>(sql` SELECT DISTINCT ON (symbol) symbol::text AS symbol, last::text AS price, ` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:697 `await db.execute<{ symbol: string; ask_depth_usd: string | null; bid_depth_usd: string | null }>(sql` SELECT s` → try server/asset_classes/xstock_spot/scanner.ts:696, catch server/asset_classes/xstock_spot/scanner.ts:716 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:770 `await import('../../services/module-constants-service.js')` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:771 `await getConstant<number>('xstock_spot', 'min_ohlc_history_bars', { exchange: '*', assetClass: 'xstock_spot', ` → try server/asset_classes/xstock_spot/scanner.ts:769, catch server/asset_classes/xstock_spot/scanner.ts:776 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:805 `await import('../../services/module-constants-service.js')` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:807 `await Promise.all([ getDbsConst<number>('directional_bias', 'lookback_period', DBS_KEY), getDbsConst<number>('` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:847 `await _yield46b.maybeYield()` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:910 `await _yield46b.maybeYield()` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/asset_classes/xstock_spot/scanner.ts:947 `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs` → try server/asset_classes/xstock_spot/scanner.ts:488, catch server/asset_classes/xstock_spot/scanner.ts:1156 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/asset_classes/xstock_spot/scanner.ts:333 value used · none to function boundary · LANDS: ___
**R4a forward reads** of Number, price (reader: arm changed, first sink)
  - server/asset_classes/xstock_spot/scanner.ts:935 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 ? volume24hShares * price : 0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:936 `const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0 ? volume24hShares * price : 0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:948 `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/asset_classes/xstock_spot/scanner.ts:924 continue `continue;` · ARM: ___ · R6: ___
  - server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · ARM: ___ · R6: ___

## X2.1#1 server/services/market-context-engine.ts:1311
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `directionalBias = propagatedDbs && Number.isFinite(propagatedDbs.score) ? { score: propagatedDbs.score, catego`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/market-context-engine.ts:1300 `throw new Error(`[B63][MCE] DBS not propagated for ${symbol} (asset_class=crypto_spot) — hard-contract violati` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/market-context-engine.ts:1333 `throw new Error( `[B67.1] macro context not initialized for ${symbol}. ` + `MCE.start() must complete refreshM` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1368 `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1389 `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1396 `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1421 `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/vts-runner.ts:1680 value used · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:5875 value used · try server/services/vts-runner.ts:5813, catch server/services/vts-runner.ts:6394 · LANDS: ___
  - server/services/signal-orchestrator.ts:2585 value used · try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___
  - server/services/signal-orchestrator.ts:2889 value used · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:416 value used · try server/asset_classes/xstock_spot/eval-cycle.ts:415, catch server/asset_classes/xstock_spot/eval-cycle.ts:417 · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass.test.ts:59 returned to its caller [test] · none to function boundary · LANDS: ___
**R4a forward reads** of directionalBias, Number (reader: arm changed, first sink)
  - server/services/market-context-engine.ts:1357 `macroModifierValue = typeof v === 'number' && Number.isFinite(v) ? v : 1.0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1408 `const regimeResult = calculatePairRegime( ohlcData, directionalBias.score, dbsSlope, macroModifierValue, regim` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1434 `const phaseAgeMs = regimePhaseStore.tick(assetClass, symbol, regimeResult.regime, now, { ohlcData, dbsScore: d` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1485 `const context: MarketContext = { symbol, timestamp: now, indicators, regime, raw: regimeResult, directionalBia` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1511 `console.log( `[Phase14][MCE] ${symbol}: regime=${regimeResult.regime} conf=${regimeResult.confidence.toFixed(3` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1511 `console.log( `[Phase14][MCE] ${symbol}: regime=${regimeResult.regime} conf=${regimeResult.confidence.toFixed(3` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1526 `directionalBiasStore.updatePair( symbol, directionalBias.score, directionalBias.sentinelZero, volume24h ?? 0 )` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1527 `directionalBiasStore.updatePair( symbol, directionalBias.score, directionalBias.sentinelZero, volume24h ?? 0 )` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1537 `emitMceTelemetry({ cycleId: this.cycleCounter, symbol, dbsScore: directionalBias.score, dbsCategory: direction` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1538 `emitMceTelemetry({ cycleId: this.cycleCounter, symbol, dbsScore: directionalBias.score, dbsCategory: direction` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1539 `emitMceTelemetry({ cycleId: this.cycleCounter, symbol, dbsScore: directionalBias.score, dbsCategory: direction` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1540 `emitMceTelemetry({ cycleId: this.cycleCounter, symbol, dbsScore: directionalBias.score, dbsCategory: direction` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1541 `emitMceTelemetry({ cycleId: this.cycleCounter, symbol, dbsScore: directionalBias.score, dbsCategory: direction` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/market-context-engine.ts:1333 throw `throw new Error( `[B67.1] macro context not initialized for ${symbol}. ` + `MCE.start() must complete refreshM` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1368 throw `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1389 throw `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1396 throw `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1421 throw `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1602 return `return context;` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1603 fallthrough to function end `` · ARM: ___ · R6: ___

