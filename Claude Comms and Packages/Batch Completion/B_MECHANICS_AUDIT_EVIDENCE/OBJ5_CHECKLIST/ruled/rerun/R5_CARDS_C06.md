# R5 path cards · C06 · 28 anchors · 119 exits

## C10.2#1 server/services/execution/order-placer.ts:143
absent input: bids · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function closeOrder @ server/services/execution/order-placer.ts:112
site: `console.warn( `[PaperOrderPlacer][CLOSE_COLD_BOOK] ${req.symbol} pos=${req.positionId} — no live bids and no o`
PATH: ___
  - E1 server/services/execution/order-placer.ts:146 return `return { status: 'rejected', reason: 'no live bids and no observed reference', code: 'cold_book' };` · CLASS: ___ · R6: ___
  - E2 server/services/execution/order-placer.ts:155 return `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · CLASS: ___ · R6: ___
  - E3 server/services/execution/order-placer.ts:156 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.3#1 server/services/active-execution-engine.ts:6072
absent input: bids, flatten or outage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_closeFill = await this.orderPlacer.closeOrder({ symbol: position.symbol, side: 'sell', quantity, requestedPri`
PATH: ___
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

## C10.3#2 server/services/active-execution-engine.ts:6140
absent input: bids, flatten or outage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `let _learnExcluded = false;`
PATH: ___
  - E1 server/services/active-execution-engine.ts:6195 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.3#3 server/services/active-execution-engine.ts:6146
absent input: bids, flatten or outage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_fillArm = 'walk';`
PATH: ___
  - E1 server/services/active-execution-engine.ts:6195 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6214 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6216 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.3#4 server/services/execution/order-placer.ts:136
absent input: bids, flatten or outage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function closeOrder @ server/services/execution/order-placer.ts:112
site: `if (bids && bids.length > 0) { const walked = closeFillFull(req.quantity, bids, penaltyBps); fillPrice = walke`
PATH: ___
  - E1 server/services/execution/order-placer.ts:146 return `return { status: 'rejected', reason: 'no live bids and no observed reference', code: 'cold_book' };` · CLASS: ___ · R6: ___
  - E2 server/services/execution/order-placer.ts:155 return `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · CLASS: ___ · R6: ___
  - E3 server/services/execution/order-placer.ts:156 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.4#1 server/services/execution/order-placer.ts:132
absent input: depth short · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function closeOrder @ server/services/execution/order-placer.ts:112
site: `if (bids && bids.length > 0) { const walked = closeFillFull(req.quantity, bids, penaltyBps); fillPrice = walke`
PATH: ___
  - E1 server/services/execution/order-placer.ts:146 return `return { status: 'rejected', reason: 'no live bids and no observed reference', code: 'cold_book' };` · CLASS: ___ · R6: ___
  - E2 server/services/execution/order-placer.ts:155 return `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · CLASS: ___ · R6: ___
  - E3 server/services/execution/order-placer.ts:156 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.5#1 server/services/active-execution-engine.ts:5989
absent input: depth config / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} maker leg: `
PATH: ___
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

## C10.5#2 server/services/active-execution-engine.ts:6076
absent input: depth config / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} taker leg: `
PATH: ___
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

## C10.5#3 server/services/execution/order-placer.ts:126
absent input: depth config / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function closeOrder @ server/services/execution/order-placer.ts:112
site: `if (typeof penaltyBps !== 'number') { console.error( `[PaperOrderPlacer][CLOSE_NO_DEPTH_CONFIG] ${req.symbol} `
PATH: ___
  - E1 server/services/execution/order-placer.ts:130 return `return { status: 'rejected', reason: 'fill_depth_gate config unavailable', code: 'no_depth_config' };` · CLASS: ___ · R6: ___
  - E2 server/services/execution/order-placer.ts:146 return `return { status: 'rejected', reason: 'no live bids and no observed reference', code: 'cold_book' };` · CLASS: ___ · R6: ___
  - E3 server/services/execution/order-placer.ts:155 return `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · CLASS: ___ · R6: ___
  - E4 server/services/execution/order-placer.ts:156 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.6#1 server/services/active-execution-engine.ts:6227
absent input: entry fee / slippage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const _num = (v: unknown) => (v == null ? NaN : parseFloat(String(v)));`
PATH: ___
  - E1 server/services/active-execution-engine.ts:6235 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.9#1 server/services/active-execution-engine.ts:6330
absent input: strategyName · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/active-execution-engine.ts:6315
site: `if (!_learnExcluded) dataAggregator.capture('TRADE_OUTCOME', { symbol: position.symbol, strategy: position.str`
PATH: ___
  - E1 server/services/active-execution-engine.ts:6419 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.9#2 server/services/active-execution-engine.ts:6682
absent input: strategyName · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const paperTradeRecord: PaperTradeRecord = { symbol: position.symbol, strategy: position.strategyName || 'unkn`
PATH: ___
  - E1 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.9#3 server/services/active-execution-engine.ts:6958
absent input: strategyName · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `eventBus.emitTradeClosed({ mode: this.mode, symbol: position.symbol, strategy: position.strategyName || 'unkno`
PATH: ___
  - E1 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.10#1 server/services/active-execution-engine.ts:6627
absent input: row update · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const result = await storage.closePaperXstockTrade(trade, position, close);`
PATH: ___
  - E1 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.10#2 server/services/active-execution-engine.ts:6628
absent input: row update · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `if (!result.committed) return;`
PATH: ___
  - E1 server/services/active-execution-engine.ts:6628 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:6644 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.12#1 server/services/trade-safety.ts:246
absent input: guardrail row or value · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkSymbolCooldown @ server/services/trade-safety.ts:236
site: `if (!guardrails || guardrails.symbolCooldownMinutes === null || guardrails.symbolCooldownMinutes === undefined`
PATH: ___
  - E1 server/services/trade-safety.ts:255 return `return { ok: true };` · CLASS: ___ · R6: ___
  - E2 server/services/trade-safety.ts:268 return `return { ok: true };` · CLASS: ___ · R6: ___
  - E3 server/services/trade-safety.ts:295 return `return { ok: true };` · CLASS: ___ · R6: ___
  - E4 server/services/trade-safety.ts:315 return `return { ok: false, code: 'COOLDOWN', reason: `Symbol ${trade.symbol} is in cooldown period. ${remainingMinute` · CLASS: ___ · R6: ___
  - E5 server/services/trade-safety.ts:332 return `return { ok: true };` · CLASS: ___ · R6: ___
  - E6 server/services/trade-safety.ts:340 return `return { ok: false, code: 'GUARDRAIL_READ_FAIL', reason: 'cooldown check failed — the cooldown cannot be verif` · CLASS: ___ · R6: ___
  - E7 server/services/trade-safety.ts:346 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.12#2 server/services/trade-safety.ts:280
absent input: guardrail row or value · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkSymbolCooldown @ server/services/trade-safety.ts:236
site: `if (!trade.assetClass) { console.warn(`[B-SIZING-DEC-RESTORE][COOLDOWN_CLASS_UNKNOWN] ${trade.symbol}: no asse`
PATH: ___
  - E1 server/services/trade-safety.ts:295 return `return { ok: true };` · CLASS: ___ · R6: ___
  - E2 server/services/trade-safety.ts:315 return `return { ok: false, code: 'COOLDOWN', reason: `Symbol ${trade.symbol} is in cooldown period. ${remainingMinute` · CLASS: ___ · R6: ___
  - E3 server/services/trade-safety.ts:332 return `return { ok: true };` · CLASS: ___ · R6: ___
  - E4 server/services/trade-safety.ts:340 return `return { ok: false, code: 'GUARDRAIL_READ_FAIL', reason: 'cooldown check failed — the cooldown cannot be verif` · CLASS: ___ · R6: ___
  - E5 server/services/trade-safety.ts:346 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.12#3 server/services/trade-safety.ts:342
absent input: guardrail row or value · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkSymbolCooldown @ server/services/trade-safety.ts:236
site: `return { ok: false, code: 'GUARDRAIL_READ_FAIL', reason: 'cooldown check failed — the cooldown cannot be verif`
PATH: ___
  - E1 server/services/trade-safety.ts:340 return `return { ok: false, code: 'GUARDRAIL_READ_FAIL', reason: 'cooldown check failed — the cooldown cannot be verif` · CLASS: ___ · R6: ___
  - E2 server/services/trade-safety.ts:346 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.13#1 server/services/daily-loss-budget.ts:169
absent input: guardrails row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeDailyLossVerdict @ server/services/daily-loss-budget.ts:167
site: `if (!guardrails) return null;`
PATH: ___
  - E1 server/services/daily-loss-budget.ts:169 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/daily-loss-budget.ts:179 return `return { tier, lossPercent: snap.lossPercent, killThreshold, warn1Loss, warn2Loss, portfolioValue: snap.portfo` · CLASS: ___ · R6: ___
  - E3 server/services/daily-loss-budget.ts:187 fallthrough to function end `` · CLASS: ___ · R6: ___

## C10.13#2 server/services/daily-loss-budget.ts:316
absent input: guardrails row · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateDailyLossBudgetOnClose @ server/services/daily-loss-budget.ts:303
site: `if (!verdict) return;`
PATH: ___
  - E1 server/services/daily-loss-budget.ts:316 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/daily-loss-budget.ts:327 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/daily-loss-budget.ts:347 return `return;` · CLASS: ___ · R6: ___
  - E4 server/services/daily-loss-budget.ts:385 fallthrough to function end `` · CLASS: ___ · R6: ___

## X1.2#1 server/asset_classes/xstock_spot/scanner.ts:849
absent input: ATR, bars, sector · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `if (ohlc.length < minOhlcHistoryBars) continue;`
PATH: ___
  - E1 server/asset_classes/xstock_spot/scanner.ts:849 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/scanner.ts:851 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/scanner.ts:859 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/asset_classes/xstock_spot/scanner.ts:914 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/asset_classes/xstock_spot/scanner.ts:924 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · CLASS: ___ · R6: ___

## X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929
absent input: spread / depth · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const bidAskSpreadPct = enrich?.bidAskSpreadPct ?? -1;`
PATH: ___
  - E1 server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · CLASS: ___ · R6: ___

## X1.3#2 server/asset_classes/xstock_spot/scanner.ts:945
absent input: spread / depth · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const askDepthUsd = depth?.askDepthUsd ?? -1;`
PATH: ___
  - E1 server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · CLASS: ___ · R6: ___

## X1.4#1 server/asset_classes/xstock_spot/scanner.ts:877
absent input: 24h volume · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const volume24hShares = enrich?.volume24hShares ?? 0;`
PATH: ___
  - E1 server/asset_classes/xstock_spot/scanner.ts:914 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/scanner.ts:924 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · CLASS: ___ · R6: ___

## X1.4#2 server/asset_classes/xstock_spot/scanner.ts:930
absent input: 24h volume · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `const volume24hShares = enrich?.volume24hShares ?? 0;`
PATH: ___
  - E1 server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · CLASS: ___ · R6: ___

## X1.5#1 server/asset_classes/xstock_spot/scanner.ts:951
absent input: entry quote · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `await evaluateXstockPairForVTS( symbol, ohlc, price, volume24hUSD, 'paper', cycleCounters, cycleConfigs, bidAs`
PATH: ___
  - E1 server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · CLASS: ___ · R6: ___

## X1.6#1 server/asset_classes/xstock_spot/scanner.ts:924
absent input: last bar close · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function runCycle @ server/asset_classes/xstock_spot/scanner.ts:483
site: `if (!Number.isFinite(price) || price <= 0) continue;`
PATH: ___
  - E1 server/asset_classes/xstock_spot/scanner.ts:924 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/asset_classes/xstock_spot/scanner.ts:1166 fallthrough to function end `` · CLASS: ___ · R6: ___

## X2.1#1 server/services/market-context-engine.ts:1311
absent input: propagated DBS · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `directionalBias = propagatedDbs && Number.isFinite(propagatedDbs.score) ? { score: propagatedDbs.score, catego`
PATH: ___
  - E1 server/services/market-context-engine.ts:1333 throw `throw new Error( `[B67.1] macro context not initialized for ${symbol}. ` + `MCE.start() must complete refreshM` · CLASS: ___ · R6: ___
  - E2 server/services/market-context-engine.ts:1368 throw `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` · CLASS: ___ · R6: ___
  - E3 server/services/market-context-engine.ts:1389 throw `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` · CLASS: ___ · R6: ___
  - E4 server/services/market-context-engine.ts:1396 throw `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` · CLASS: ___ · R6: ___
  - E5 server/services/market-context-engine.ts:1421 throw `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` · CLASS: ___ · R6: ___
  - E6 server/services/market-context-engine.ts:1602 return `return context;` · CLASS: ___ · R6: ___
  - E7 server/services/market-context-engine.ts:1603 fallthrough to function end `` · CLASS: ___ · R6: ___
