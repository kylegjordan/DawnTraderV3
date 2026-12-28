# Path cards · C04 · 20 anchors · exits 196 · R4a reads 202 · R4b uses 0

## C5.8#1 server/core/rtb/ready_to_buy_service.ts:2397
absent input: entry / stop / target / class · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function rMultipleCore @ server/core/rtb/ready_to_buy_service.ts:2382
site: `if (!Number.isFinite(p.entry) || !Number.isFinite(p.stop)) return { r: -Infinity, pwinFloored: false };`
R4a list: of Number, p
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/rtb/ready_to_buy_service.ts:2397 return `return { r: -Infinity, pwinFloored: false };` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:2400 return `return { r: -Infinity, pwinFloored: false };` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:2403 return `return { r: -Infinity, pwinFloored: false };` · CLASS: ___ · R6: ___
  - E4 server/core/rtb/ready_to_buy_service.ts:2421 return `return { r, pwinFloored: result.pWinFloored };` · CLASS: ___ · R6: ___
  - E5 server/core/rtb/ready_to_buy_service.ts:2422 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/rtb/ready_to_buy_service.ts:2400 `if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/rtb/ready_to_buy_service.ts:2400 `if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/rtb/ready_to_buy_service.ts:2400 `if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/core/rtb/ready_to_buy_service.ts:2403 `if (!p.assetClass) return { r: -Infinity, pwinFloored: false };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/core/rtb/ready_to_buy_service.ts:2404 `const target = p.target;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/core/rtb/ready_to_buy_service.ts:2405 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/core/rtb/ready_to_buy_service.ts:2406 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/core/rtb/ready_to_buy_service.ts:2408 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/core/rtb/ready_to_buy_service.ts:2409 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/core/rtb/ready_to_buy_service.ts:2409 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/core/rtb/ready_to_buy_service.ts:2409 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/core/rtb/ready_to_buy_service.ts:2409 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/core/rtb/ready_to_buy_service.ts:2410 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/core/rtb/ready_to_buy_service.ts:2411 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/core/rtb/ready_to_buy_service.ts:2412 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/core/rtb/ready_to_buy_service.ts:2413 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/core/rtb/ready_to_buy_service.ts:2413 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/core/rtb/ready_to_buy_service.ts:2413 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/core/rtb/ready_to_buy_service.ts:2413 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/core/rtb/ready_to_buy_service.ts:2414 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/core/rtb/ready_to_buy_service.ts:2415 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/core/rtb/ready_to_buy_service.ts:2416 `const distStop = Math.abs(p.entry - p.stop);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/core/rtb/ready_to_buy_service.ts:2416 `const distStop = Math.abs(p.entry - p.stop);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/core/rtb/ready_to_buy_service.ts:2417 `let r = Number.isFinite(result.netRewardToRisk) ? result.netRewardToRisk : -Infinity;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/core/rtb/ready_to_buy_service.ts:2418 `if (p.chosenNetEv != null && Number.isFinite(p.chosenNetEv) && distStop > 0) { r = p.chosenNetEv / distStop; }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/core/rtb/ready_to_buy_service.ts:2418 `if (p.chosenNetEv != null && Number.isFinite(p.chosenNetEv) && distStop > 0) { r = p.chosenNetEv / distStop; }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/core/rtb/ready_to_buy_service.ts:2418 `if (p.chosenNetEv != null && Number.isFinite(p.chosenNetEv) && distStop > 0) { r = p.chosenNetEv / distStop; }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/core/rtb/ready_to_buy_service.ts:2419 `r = p.chosenNetEv / distStop;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C5.8#2 server/core/rtb/ready_to_buy_service.ts:2417
absent input: entry / stop / target / class · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function rMultipleCore @ server/core/rtb/ready_to_buy_service.ts:2382
site: `let r = Number.isFinite(result.netRewardToRisk) ? result.netRewardToRisk : -Infinity;`
R4a list: of r, Number
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/rtb/ready_to_buy_service.ts:2421 return `return { r, pwinFloored: result.pWinFloored };` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:2422 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/rtb/ready_to_buy_service.ts:2418 `if (p.chosenNetEv != null && Number.isFinite(p.chosenNetEv) && distStop > 0) { r = p.chosenNetEv / distStop; }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/rtb/ready_to_buy_service.ts:2419 `r = p.chosenNetEv / distStop;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/rtb/ready_to_buy_service.ts:2421 `return { r, pwinFloored: result.pWinFloored };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C5.10#2 server/core/rtb/tcl_watchdog.ts:104
absent input: pool below threshold · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/core/rtb/tcl_watchdog.ts:103
site: `if (state.isActive || state.failsafeDisabled) return;`
R4a list: of state
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/rtb/tcl_watchdog.ts:104 return `return;` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/tcl_watchdog.ts:116 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/rtb/tcl_watchdog.ts:106 `const ticksElapsed = tick.tickNumber - state.startTickNumber;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/rtb/tcl_watchdog.ts:109 `console.log(`[A3.R7][TCL_WATCHDOG][${mode}] Heartbeat: elapsed=${ticksElapsed}s active=${state.isActive} fails` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/rtb/tcl_watchdog.ts:109 `console.log(`[A3.R7][TCL_WATCHDOG][${mode}] Heartbeat: elapsed=${ticksElapsed}s active=${state.isActive} fails` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C5.10#3 server/core/rtb/tcl_watchdog.ts:203
absent input: pool below threshold · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkSignalThresholdLive @ server/core/rtb/tcl_watchdog.ts:181
site: `console.log(`[A3.R9.3][TCL] Pool count=${currentPoolSize} threshold=${TCL_SIGNAL_THRESHOLD}`);`
R4a list: of console
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/rtb/tcl_watchdog.ts:212 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/rtb/tcl_watchdog.ts:206 `console.log(`[A3.R9.3][TCL][Event] RTBThresholdMet – ${currentPoolSize} signals`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/rtb/tcl_watchdog.ts:210 `console.log(`[A3.R9.3][TCL_WATCHDOG] Failsafe permanently disabled for ${mode} (RTBThresholdMet)`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C6.2#1 server/services/active-execution-engine.ts:7270
absent input: AMR gate error · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkRtbPromotion @ server/services/active-execution-engine.ts:7053
site: `console.warn(`[B-5][RTB] AMR gate error (promotion continues): ${gateErr instanceof Error ? gateErr.message : `
R4a list: of console
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:7323 break `break;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:7325 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:7330 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:7339 break `break;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:7345 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:7350 break `break;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:7352 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:7362 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:7367 break `break;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:7398 return `return;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:7408 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:7501 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:7328 `console.log(`[B-RTB-PROMOTION-RETRY-STORM][PRE_CLAIM_DEFER:${this.mode}] ${signal.symbol}: position already op` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:7343 `console.log(`[B-RTB-PROMOTION-RETRY-STORM][PRE_CLAIM_DEFER:${this.mode}] ${signal.symbol}: cooldown ${_cd.rema` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:7360 `console.log(`[B-RTB-PROMOTION-RETRY-STORM][PRE_CLAIM_DEFER:${this.mode}] ${signal.symbol}: $${_notional.toFixe` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:7365 `console.log(`[B-RTB-PROMOTION-RETRY-STORM][BUDGET_EXHAUSTED:${this.mode}] ${signal.symbol}: $${_notional.toFix` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:7392 `console.warn(`[P19-B8.10][RANK_STAMP] rankAtPromote stamp failed for ${signal.symbol} (open proceeds, cell sta` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:7402 `console.warn(`[B-RTB-REFRESH-LIVE-PRICE][CLAIM_REFUSED] ${signal.symbol}/${signal.strategy} id=${signal.id} ou` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:7410 `console.log(`[8.8.4-A3.R1][PROMOTION_ORDER] RTB signal ${signal.symbol} claimed before trade creation`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:7425 `console.error(`[B-RTB-PROMOTION-RETRY-STORM][OPEN_THREW:${this.mode}] ${signal.symbol}/${signal.strategy} — ch` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:7430 `console.log(`[B-RTB-PROMOTION-RETRY-STORM][FINALIZE:${this.mode}] ${signal.symbol}/${signal.strategy} id=${sig` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:7432 `console.error(`[B-RTB-PROMOTION-RETRY-STORM][FINALIZE:${this.mode}] ${signal.symbol} finalize threw (verdict=$` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:7456 `console.log(`[RTB-Promotion:${this.mode}] ✅ Successfully promoted ${signal.symbol}/${signal.strategy} -> Trade` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:7469 `console.warn(`[RTB-Promotion:${this.mode}] ⚠️ Promoted signal not opened: ${signal.symbol} stage=${_stage} ver` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:7487 `console.log(summary());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:7489 `console.error(`[RTB-Promotion:${this.mode}] Error during promotion check:`, error);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C6.3#1 server/services/active-execution-engine.ts:7285
absent input: signal notional · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkRtbPromotion @ server/services/active-execution-engine.ts:7053
site: `const _gateClass = asValidAssetClass((signal.metadata as { assetClass?: unknown } | null | undefined)?.assetCl`
R4a list: of _gateClass
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:7323 break `break;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:7325 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:7330 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:7339 break `break;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:7345 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:7350 break `break;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:7352 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:7362 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:7367 break `break;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:7398 return `return;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:7408 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:7501 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:7335 `lastClosedAt = await storage.getLastClosedAtForSymbol(this.mode, signal.symbol, _gateClass);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C6.4#1 server/services/active-execution-engine.ts:7238
absent input: finalScore · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkRtbPromotion @ server/services/active-execution-engine.ts:7053
site: `const finalScore = parseFloat(signal.finalScore || '0');`
R4a list: of finalScore
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:7267 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:7323 break `break;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:7325 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:7330 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:7339 break `break;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:7345 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:7350 break `break;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:7352 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:7362 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:7367 break `break;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:7398 return `return;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:7408 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:7501 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:7239 `console.log(`[11.0E][TCL_PROMOTE] ${signal.symbol}/${signal.strategy} with FinalScore ${finalScore.toFixed(4)}` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C6.4#2 server/services/active-execution-engine.ts:7542
absent input: finalScore · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executePromotedSignal @ server/services/active-execution-engine.ts:7515
site: `const promotedSignal: StrategySignal = { symbol: signal.symbol, strategy: signal.strategy, type: 'LONG', entry`
R4a list: of promotedSignal
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:7598 return `return await this.processSignal(promotedSignal, admittingRun);` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:7605 return `return { opened: false, stage: 'OTHER', reason: `promoted_signal_exception: ${msg}`, attempted: enteredProcess` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:7607 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:7598 `return await this.processSignal(promotedSignal, admittingRun);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C6.5#1 server/core/rtb/ready_to_buy_service.ts:1891
absent input: plan-age and price-age settings · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function promoteSignal @ server/core/rtb/ready_to_buy_service.ts:1844
site: `_p11Limit = getCachedConstant('entry_gate', 'rtb_plan_max_age_ms', { exchange: '*', assetClass: _p11Class ?? '`
R4a list: of _p11Limit
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/rtb/ready_to_buy_service.ts:1894 return `return 'plan_age_unresolved';` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:1906 return `return 'plan_age_unresolved';` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:1916 return `return 'stale_plan';` · CLASS: ___ · R6: ___
  - E4 server/core/rtb/ready_to_buy_service.ts:1926 return `return 'plan_age_unresolved';` · CLASS: ___ · R6: ___
  - E5 server/core/rtb/ready_to_buy_service.ts:1938 return `return 'plan_age_unresolved';` · CLASS: ___ · R6: ___
  - E6 server/core/rtb/ready_to_buy_service.ts:1944 return `return 'unpriced';` · CLASS: ___ · R6: ___
  - E7 server/core/rtb/ready_to_buy_service.ts:1955 return `return 'promotion_setting_unresolved';` · CLASS: ___ · R6: ___
  - E8 server/core/rtb/ready_to_buy_service.ts:1969 return `return 'claimed';` · CLASS: ___ · R6: ___
  - E9 server/core/rtb/ready_to_buy_service.ts:1973 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/rtb/ready_to_buy_service.ts:1897 `const _p11 = decidePlanAge({ ageMs: _p11AgeMs, limitMs: _p11Limit });` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/rtb/ready_to_buy_service.ts:1905 `console.error(`[B-ENTRY-GATE][P11][PLAN_AGE_UNRESOLVED] symbol=${normalizedSymbol} id=${rowId} decision=${_p11` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/rtb/ready_to_buy_service.ts:1915 `console.log(`[B-ENTRY-GATE][P11][STALE_PLAN] symbol=${normalizedSymbol} id=${rowId} ageMs=${_p11AgeMs} limitMs` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C6.5#2 server/services/active-execution-engine.ts:7402
absent input: plan-age and price-age settings · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkRtbPromotion @ server/services/active-execution-engine.ts:7053
site: `console.warn(`[B-RTB-REFRESH-LIVE-PRICE][CLAIM_REFUSED] ${signal.symbol}/${signal.strategy} id=${signal.id} ou`
R4a list: of console
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:7408 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:7501 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:7410 `console.log(`[8.8.4-A3.R1][PROMOTION_ORDER] RTB signal ${signal.symbol} claimed before trade creation`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:7425 `console.error(`[B-RTB-PROMOTION-RETRY-STORM][OPEN_THREW:${this.mode}] ${signal.symbol}/${signal.strategy} — ch` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:7430 `console.log(`[B-RTB-PROMOTION-RETRY-STORM][FINALIZE:${this.mode}] ${signal.symbol}/${signal.strategy} id=${sig` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:7432 `console.error(`[B-RTB-PROMOTION-RETRY-STORM][FINALIZE:${this.mode}] ${signal.symbol} finalize threw (verdict=$` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:7456 `console.log(`[RTB-Promotion:${this.mode}] ✅ Successfully promoted ${signal.symbol}/${signal.strategy} -> Trade` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:7469 `console.warn(`[RTB-Promotion:${this.mode}] ⚠️ Promoted signal not opened: ${signal.symbol} stage=${_stage} ver` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:7487 `console.log(summary());` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:7489 `console.error(`[RTB-Promotion:${this.mode}] Error during promotion check:`, error);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C6.7#1 server/services/active-execution-engine.ts:7647
absent input: quantity / notional · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `aj19Diagnostic.logSignalGenerated({ symbol: signal.symbol, strategy: signal.strategy, entryPrice: signal.entry`
R4a list: of aj19Diagnostic
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:7671 return `return { opened: false, stage: 'DRY_RUN', reason: 'dry-run-no-guardrails' };` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:7763 return `return { opened: false, stage: 'GUARDRAIL_BLOCK', reason: riskCheck.reason || riskCheck.code || 'guardrail_blo` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:7784 return `return { opened: false, stage: 'SETTINGS_STALE', reason: _settingsStale };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:7795 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp before the EV gate — refus` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:7810 return `return { opened: false, stage: 'LEVEL_GEOMETRY_NOT_SIDED', reason: 'level_geometry_not_sided' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:7898 return `return { opened: false, stage: 'POLICY_SNAPSHOT_MISSING', reason: 'decision snapshot missing mode, entry polic` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:7990 return `return { opened: false, stage: 'EV_REJECT', reason: _b72RejReason };` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:8033 return `return { opened: false, stage: 'SIZING_INVALID', reason: `unsized at execution (quantity=${signal.quantity})` ` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:8045 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at open — refused, not re-` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:8060 return `return { opened: false, stage: 'DEPTH_GATE', reason: _gate.reason, stageKind: _gate.kind, // P5: the feed read` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:8086 return `return { opened: false, stage: 'LIVENESS_GATE', reason: _live.reason, stageKind: _live.kind, audit: readXstock` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:8123 return `return { opened: false, stage: 'MAKER_MARKETABLE_DROPPED', reason: 'maker marketable at placement; policy forb` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:8187 return `return { opened: false, stage: 'VALIDATE_REJECTED', reason: 'VPG: rounded size below venue minimum' };` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:8206 return `return { opened: false, stage: 'VALIDATE_REJECTED', reason: `venue validate rejected: ${_venueCheck.detail}` }` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:8255 return `return { opened: false, stage: 'FILL_ECONOMICS', reason: why };` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:8268 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _mg, arm: 'maker' };` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:8275 return `return await this._refuseFillEconomics(signal, _openClass, 'maker', _b72cLimit, _feM, _fillEconRec);` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:8300 return `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · CLASS: ___ · R6: ___
  - E19 server/services/active-execution-engine.ts:8327 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E20 server/services/active-execution-engine.ts:8331 return `return { opened: false, stage: 'FEE_UNPRICED', reason: _why };` · CLASS: ___ · R6: ___
  - E21 server/services/active-execution-engine.ts:8336 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill rejected: ${_openFill.reason ?? 'no fillable boo` · CLASS: ___ · R6: ___
  - E22 server/services/active-execution-engine.ts:8342 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill non-filled status=${_openFill.status}` };` · CLASS: ___ · R6: ___
  - E23 server/services/active-execution-engine.ts:8356 return `return { opened: false, stage: 'FILL_REJECTED', reason: 'filled quantity = 0' };` · CLASS: ___ · R6: ___
  - E24 server/services/active-execution-engine.ts:8458 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _geom, arm: 'taker' };` · CLASS: ___ · R6: ___
  - E25 server/services/active-execution-engine.ts:8478 return `return { opened: false, stage: 'ENTRY_WINDOW', reason: _ewRefusal };` · CLASS: ___ · R6: ___
  - E26 server/services/active-execution-engine.ts:8487 return `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · CLASS: ___ · R6: ___
  - E27 server/services/active-execution-engine.ts:8491 return `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · CLASS: ___ · R6: ___
  - E28 server/services/active-execution-engine.ts:8563 return `return { opened: false, stage: 'DUP_POSITION', reason: `duplicate position (existingCount=${existingCount})` }` · CLASS: ___ · R6: ___
  - E29 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E30 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E31 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E32 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E33 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E34 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E35 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E36 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:7652 `if (aj19Diagnostic.isDryRunNoGuardrails()) { aj19Diagnostic.logWouldBeTrade({ symbol: signal.symbol, strategy:` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:7653 `aj19Diagnostic.logWouldBeTrade({ symbol: signal.symbol, strategy: signal.strategy, entryPrice: signal.entryPri` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C6.7#2 server/services/active-execution-engine.ts:7661
absent input: quantity / notional · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `aj19Diagnostic.logWouldBeTrade({ symbol: signal.symbol, strategy: signal.strategy, entryPrice: signal.entryPri`
R4a list: of aj19Diagnostic
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:7671 return `return { opened: false, stage: 'DRY_RUN', reason: 'dry-run-no-guardrails' };` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:7763 return `return { opened: false, stage: 'GUARDRAIL_BLOCK', reason: riskCheck.reason || riskCheck.code || 'guardrail_blo` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:7784 return `return { opened: false, stage: 'SETTINGS_STALE', reason: _settingsStale };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:7795 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp before the EV gate — refus` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:7810 return `return { opened: false, stage: 'LEVEL_GEOMETRY_NOT_SIDED', reason: 'level_geometry_not_sided' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:7898 return `return { opened: false, stage: 'POLICY_SNAPSHOT_MISSING', reason: 'decision snapshot missing mode, entry polic` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:7990 return `return { opened: false, stage: 'EV_REJECT', reason: _b72RejReason };` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:8033 return `return { opened: false, stage: 'SIZING_INVALID', reason: `unsized at execution (quantity=${signal.quantity})` ` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:8045 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at open — refused, not re-` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:8060 return `return { opened: false, stage: 'DEPTH_GATE', reason: _gate.reason, stageKind: _gate.kind, // P5: the feed read` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:8086 return `return { opened: false, stage: 'LIVENESS_GATE', reason: _live.reason, stageKind: _live.kind, audit: readXstock` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:8123 return `return { opened: false, stage: 'MAKER_MARKETABLE_DROPPED', reason: 'maker marketable at placement; policy forb` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:8187 return `return { opened: false, stage: 'VALIDATE_REJECTED', reason: 'VPG: rounded size below venue minimum' };` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:8206 return `return { opened: false, stage: 'VALIDATE_REJECTED', reason: `venue validate rejected: ${_venueCheck.detail}` }` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:8255 return `return { opened: false, stage: 'FILL_ECONOMICS', reason: why };` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:8268 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _mg, arm: 'maker' };` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:8275 return `return await this._refuseFillEconomics(signal, _openClass, 'maker', _b72cLimit, _feM, _fillEconRec);` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:8300 return `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · CLASS: ___ · R6: ___
  - E19 server/services/active-execution-engine.ts:8327 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E20 server/services/active-execution-engine.ts:8331 return `return { opened: false, stage: 'FEE_UNPRICED', reason: _why };` · CLASS: ___ · R6: ___
  - E21 server/services/active-execution-engine.ts:8336 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill rejected: ${_openFill.reason ?? 'no fillable boo` · CLASS: ___ · R6: ___
  - E22 server/services/active-execution-engine.ts:8342 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill non-filled status=${_openFill.status}` };` · CLASS: ___ · R6: ___
  - E23 server/services/active-execution-engine.ts:8356 return `return { opened: false, stage: 'FILL_REJECTED', reason: 'filled quantity = 0' };` · CLASS: ___ · R6: ___
  - E24 server/services/active-execution-engine.ts:8458 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _geom, arm: 'taker' };` · CLASS: ___ · R6: ___
  - E25 server/services/active-execution-engine.ts:8478 return `return { opened: false, stage: 'ENTRY_WINDOW', reason: _ewRefusal };` · CLASS: ___ · R6: ___
  - E26 server/services/active-execution-engine.ts:8487 return `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · CLASS: ___ · R6: ___
  - E27 server/services/active-execution-engine.ts:8491 return `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · CLASS: ___ · R6: ___
  - E28 server/services/active-execution-engine.ts:8563 return `return { opened: false, stage: 'DUP_POSITION', reason: `duplicate position (existingCount=${existingCount})` }` · CLASS: ___ · R6: ___
  - E29 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E30 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E31 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E32 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E33 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E34 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E35 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E36 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C7.1#1 server/services/active-execution-engine.ts:9390
absent input: confidence at AMR and floor shadow · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function processSignal @ server/services/active-execution-engine.ts:9232
site: `const gate = evaluateAmrGates({ assetClass: _amrClass, site: 'execution_entry', strategy: signal.strategy, sou`
R4a list: of gate
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:9395 return `return { opened: false, stage: 'OTHER', reason: `AMR execution-entry gate block: ${gate.blocks.map(b => b.gate` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9486 return `return { opened: false, stage: 'SIZING_INVALID', reason: 'signal arrived unsized — sizing happens at signal bi` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9507 return `return { ..._r, attempted: i3.attempted };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9515 return `return { opened: false, stage: 'OTHER', reason, attempted: i3.attempted };` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9517 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:9393 `if (!gate.allowed) { console.log(`[B-5][Paper][AMR_GATE] BLOCK ${signal.symbol}: ${gate.blocks.map(b => b.gate` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:9394 `console.log(`[B-5][Paper][AMR_GATE] BLOCK ${signal.symbol}: ${gate.blocks.map(b => b.gate).join(',')} (mode=${` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:9394 `console.log(`[B-5][Paper][AMR_GATE] BLOCK ${signal.symbol}: ${gate.blocks.map(b => b.gate).join(',')} (mode=${` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:9395 `return { opened: false, stage: 'OTHER', reason: `AMR execution-entry gate block: ${gate.blocks.map(b => b.gate` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C7.1#2 server/services/active-execution-engine.ts:9399
absent input: confidence at AMR and floor shadow · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function processSignal @ server/services/active-execution-engine.ts:9232
site: `const signalConfidence = signalMetadata.regimeConfidence || signal.confidence || 0.5;`
R4a list: of signalConfidence
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:9486 return `return { opened: false, stage: 'SIZING_INVALID', reason: 'signal arrived unsized — sizing happens at signal bi` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9507 return `return { ..._r, attempted: i3.attempted };` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9515 return `return { opened: false, stage: 'OTHER', reason, attempted: i3.attempted };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9517 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:9412 `if (modeOverlay !== null && !(signalConfidence >= modeOverlay.confidenceFloor)) { console.log(`[P19-B8.5][CONF` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:9413 `console.log(`[P19-B8.5][CONF_FLOOR_SHADOW site=execution_entry] ${signal.symbol}/${signal.strategy}: would-SKI` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C7.2#1 server/core/calculations/expectancy.ts:557
absent input: DI / VolNoise · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTradeExpectancy @ server/core/calculations/expectancy.ts:553
site: `if (tradeMeta.prices && tradeMeta.prices.length >= 3) { if (DI === undefined) { DI = calculateDirectionalInteg`
R4a list: of DI, VolNoise, tradeMeta
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/core/calculations/expectancy.ts:578 return `return { isTradeable: false, ev: 0, netEV: 0, rawEV: 0, friction: 0, score: 0, pWin: 0, pLoss: 0, meanCorrelat` · CLASS: ___ · R6: ___
  - E2 server/core/calculations/expectancy.ts:586 throw `throw new Error(`evaluateTradeExpectancy: levelGeometry must be 'mid' or 'sided', got ${String(tradeMeta.level` · CLASS: ___ · R6: ___
  - E3 server/core/calculations/expectancy.ts:653 return `return result;` · CLASS: ___ · R6: ___
  - E4 server/core/calculations/expectancy.ts:654 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/core/calculations/expectancy.ts:566 `DI = DI ?? 50;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/core/calculations/expectancy.ts:566 `DI = DI ?? 50;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/core/calculations/expectancy.ts:567 `VolNoise = VolNoise ?? 0.3;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/core/calculations/expectancy.ts:567 `VolNoise = VolNoise ?? 0.3;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/core/calculations/expectancy.ts:585 `if (tradeMeta.levelGeometry !== 'mid' && tradeMeta.levelGeometry !== 'sided') { throw new Error(`evaluateTrade` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/core/calculations/expectancy.ts:585 `if (tradeMeta.levelGeometry !== 'mid' && tradeMeta.levelGeometry !== 'sided') { throw new Error(`evaluateTrade` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/core/calculations/expectancy.ts:586 `throw new Error(`evaluateTradeExpectancy: levelGeometry must be 'mid' or 'sided', got ${String(tradeMeta.level` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/core/calculations/expectancy.ts:589 `const frictionPct = tradeMeta.levelGeometry === 'sided' ? composeSidedFriction(costMetrics.fee, costMetrics.sl` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/core/calculations/expectancy.ts:592 `const friction = frictionPct * tradeMeta.entryPrice;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/core/calculations/expectancy.ts:601 `const kernelResult = computeNetExpectancyKernel({ entryPrice: tradeMeta.entryPrice, stopPrice: tradeMeta.stopP` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/core/calculations/expectancy.ts:602 `const kernelResult = computeNetExpectancyKernel({ entryPrice: tradeMeta.entryPrice, stopPrice: tradeMeta.stopP` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/core/calculations/expectancy.ts:603 `const kernelResult = computeNetExpectancyKernel({ entryPrice: tradeMeta.entryPrice, stopPrice: tradeMeta.stopP` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/core/calculations/expectancy.ts:605 `const kernelResult = computeNetExpectancyKernel({ entryPrice: tradeMeta.entryPrice, stopPrice: tradeMeta.stopP` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/core/calculations/expectancy.ts:606 `const kernelResult = computeNetExpectancyKernel({ entryPrice: tradeMeta.entryPrice, stopPrice: tradeMeta.stopP` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/core/calculations/expectancy.ts:608 `const kernelResult = computeNetExpectancyKernel({ entryPrice: tradeMeta.entryPrice, stopPrice: tradeMeta.stopP` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/core/calculations/expectancy.ts:609 `const kernelResult = computeNetExpectancyKernel({ entryPrice: tradeMeta.entryPrice, stopPrice: tradeMeta.stopP` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/core/calculations/expectancy.ts:624 `const enrichedMeta = { ...tradeMeta, DI, VolNoise };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/core/calculations/expectancy.ts:624 `const enrichedMeta = { ...tradeMeta, DI, VolNoise };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/core/calculations/expectancy.ts:624 `const enrichedMeta = { ...tradeMeta, DI, VolNoise };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/core/calculations/expectancy.ts:650 `console.log(`[11.8B-A][ExpectancyGate] symbol=${symbol} NetEV=${netEV.toFixed(6)} RawEV=${rawEV.toFixed(6)} Fr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/core/calculations/expectancy.ts:650 `console.log(`[11.8B-A][ExpectancyGate] symbol=${symbol} NetEV=${netEV.toFixed(6)} RawEV=${rawEV.toFixed(6)} Fr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C7.4#1 server/services/active-execution-engine.ts:9315
absent input: drift / volZ / regimeConfidence · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function processSignal @ server/services/active-execution-engine.ts:9232
site: `const stabilityResult = computeGlobalStability( signalMetadata.driftScore || 0.5, signalMetadata.volZ || 0, si`
R4a list: of stabilityResult
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:9352 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at execution entry — refus` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9395 return `return { opened: false, stage: 'OTHER', reason: `AMR execution-entry gate block: ${gate.blocks.map(b => b.gate` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9486 return `return { opened: false, stage: 'SIZING_INVALID', reason: 'signal arrived unsized — sizing happens at signal bi` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9507 return `return { ..._r, attempted: i3.attempted };` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9515 return `return { opened: false, stage: 'OTHER', reason, attempted: i3.attempted };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9517 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:9319 `const regimeStability: RegimeStability = stabilityResult.stability;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C7.6#1 server/services/active-execution-engine.ts:9377
absent input: open-position count · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function processSignal @ server/services/active-execution-engine.ts:9232
site: `let _sameClassCount: number | undefined;`
R4a list: of _sameClassCount
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:9395 return `return { opened: false, stage: 'OTHER', reason: `AMR execution-entry gate block: ${gate.blocks.map(b => b.gate` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9486 return `return { opened: false, stage: 'SIZING_INVALID', reason: 'signal arrived unsized — sizing happens at signal bi` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9507 return `return { ..._r, attempted: i3.attempted };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9515 return `return { opened: false, stage: 'OTHER', reason, attempted: i3.attempted };` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9517 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:9380 `_sameClassCount = _gateOpenPositions.filter(p => asValidAssetClass((p as { assetClass?: unknown }).assetClass)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:9391 `const gate = evaluateAmrGates({ assetClass: _amrClass, site: 'execution_entry', strategy: signal.strategy, sou` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C7.9#1 server/services/active-execution-engine.ts:1178
absent input: config / book / verdict · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _evaluateOpenDepthGate @ server/services/active-execution-engine.ts:1172
site: `if (!config) return { pass: false, reason: 'depth_gate_config_missing', kind: 'depth_gate_config_missing', sna`
R4a list: of config
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:1178 return `return { pass: false, reason: 'depth_gate_config_missing', kind: 'depth_gate_config_missing', snapshot: null, ` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:1186 return `return { pass: false, reason: `venue_transition_pause ${_vp.window}`, kind: 'venue_transition_pause', snapshot` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:1194 return `return { pass: false, reason: `depth_verdict bid=${snapshot.verdict.bid} ask=${snapshot.verdict.ask} crossed=$` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:1206 return `return { pass: false, reason: _tickAge.reason, kind: _tickAge.kind, snapshot: null, warmthMaxAgeMs: null };` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:1214 return `return { pass: false, reason: warmth.reason, kind: warmth.kind, snapshot: null, warmthMaxAgeMs: null, ages: _a` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:1217 return `return { pass: false, reason: warmth.reason, kind: 'no_book', snapshot: null, warmthMaxAgeMs: null, ages: _age` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:1219 return `return { pass: false, reason: suff.reason, kind: 'insufficient_depth', snapshot, warmthMaxAgeMs: null, ages: _` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:1240 return `return { pass: false, reason: `one_sided_book ${bidWarmth.reason}`, kind: `one_sided_book:${bidWarmth.kind}`, ` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:1288 return `return { pass: false, reason: _why, kind: `hollow_book:${bs.result.decisive}`, snapshot, warmthMaxAgeMs: null,` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:1306 return `return { pass: false, reason: _why, kind: 'implausible_spread_entry', snapshot, warmthMaxAgeMs: null, ages: _a` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:1316 return `return { pass: true, reason: 'ok', snapshot, warmthMaxAgeMs: config.warmthMaxAgeMs };` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:1317 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:1213 `const warmth = assessWarmth(snapshot, 'asks', config);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:1218 `const suff = assessSufficiency(snapshot, 'asks', orderNotional, config);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:1239 `const bidWarmth = assessWarmth(snapshot, 'bids', config);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:1316 `return { pass: true, reason: 'ok', snapshot, warmthMaxAgeMs: config.warmthMaxAgeMs };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C7.9#2 server/services/active-execution-engine.ts:8055
absent input: config / book / verdict · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `if (!_gate.pass) { console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) $`
R4a list: of console, rtbMetricsService, Date, _gate
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-execution-engine.ts:8060 return `return { opened: false, stage: 'DEPTH_GATE', reason: _gate.reason, stageKind: _gate.kind, // P5: the feed read` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:8086 return `return { opened: false, stage: 'LIVENESS_GATE', reason: _live.reason, stageKind: _live.kind, audit: readXstock` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:8123 return `return { opened: false, stage: 'MAKER_MARKETABLE_DROPPED', reason: 'maker marketable at placement; policy forb` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:8187 return `return { opened: false, stage: 'VALIDATE_REJECTED', reason: 'VPG: rounded size below venue minimum' };` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:8206 return `return { opened: false, stage: 'VALIDATE_REJECTED', reason: `venue validate rejected: ${_venueCheck.detail}` }` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:8255 return `return { opened: false, stage: 'FILL_ECONOMICS', reason: why };` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:8268 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _mg, arm: 'maker' };` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:8275 return `return await this._refuseFillEconomics(signal, _openClass, 'maker', _b72cLimit, _feM, _fillEconRec);` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:8300 return `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:8327 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:8331 return `return { opened: false, stage: 'FEE_UNPRICED', reason: _why };` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:8336 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill rejected: ${_openFill.reason ?? 'no fillable boo` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:8342 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill non-filled status=${_openFill.status}` };` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:8356 return `return { opened: false, stage: 'FILL_REJECTED', reason: 'filled quantity = 0' };` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:8458 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _geom, arm: 'taker' };` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:8478 return `return { opened: false, stage: 'ENTRY_WINDOW', reason: _ewRefusal };` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:8487 return `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:8491 return `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · CLASS: ___ · R6: ___
  - E19 server/services/active-execution-engine.ts:8563 return `return { opened: false, stage: 'DUP_POSITION', reason: `duplicate position (existingCount=${existingCount})` }` · CLASS: ___ · R6: ___
  - E20 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E21 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E22 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E23 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E24 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E25 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E26 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E27 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-execution-engine.ts:8082 `console.warn(`[P19-B6.6][LIVENESS_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) ${_live.reason} — skipp` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-execution-engine.ts:8084 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'LIVENESS_GATE', _live.reason);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-execution-engine.ts:8111 `const _b72cBestAsk = _gate.snapshot.asks[0]?.price;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/active-execution-engine.ts:8119 `console.log(`[P19-B7.2c][MARKETABLE_TAKER_FALLBACK:${this.mode}] ${signal.symbol} (${_openClass}): maker limit` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/active-execution-engine.ts:8121 `console.log(`[P19-B7.2c][MAKER_MARKETABLE_DROPPED:${this.mode}] ${signal.symbol} (${_openClass}): maker limit ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/active-execution-engine.ts:8122 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'MAKER_MARKETABLE_DROPPED', 'maker limit ma` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/active-execution-engine.ts:8131 `console.log(`[8a-P3][MAKER_RESTED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_b` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/active-execution-engine.ts:8180 `console.error( `[PaperExecution:${this.mode}][VPG_SIZE_REJECT] ${signal.symbol} qty=${quantity} @ ${signal.ent` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/active-execution-engine.ts:8185 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'VALIDATE_REJECTED', 'VPG: rounded size bel` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/active-execution-engine.ts:8204 `console.error(`[PaperExecution:${this.mode}][VALIDATE_REJECTED] ${signal.symbol} venue said no: ${_venueCheck.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/active-execution-engine.ts:8205 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'VALIDATE_REJECTED', `venue validate reject` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/active-execution-engine.ts:8209 `rtbMetricsService.recordValidateSkipped(signal.symbol, _venueCheck.detail);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/active-execution-engine.ts:8253 `console.error(`[B-ENTRY-GATE][SETTINGS_UNRESOLVED:${this.mode}] ${signal.symbol}/${signal.strategy} (${_openCl` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/active-execution-engine.ts:8254 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_ECONOMICS', why);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/active-execution-engine.ts:8266 `console.error(`[B-ENTRY-GATE][MAKER_GEOMETRY][REFUSED:${this.mode}] ${signal.symbol} strategy=${signal.strateg` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/active-execution-engine.ts:8267 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_GEOMETRY', _mg);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/active-execution-engine.ts:8291 `const _consumption = assessConsumptionFreshness(_gate.snapshot, _gate.warmthMaxAgeMs);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/active-execution-engine.ts:8291 `const _consumption = assessConsumptionFreshness(_gate.snapshot, _gate.warmthMaxAgeMs);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/active-execution-engine.ts:8294 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'CONSUMPTION_FRESHNESS', _consumption.reaso` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/active-execution-engine.ts:8295 `console.warn( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_BLOCK] symbol=${signal.symbol} class=${_openClass} ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/active-execution-engine.ts:8297 `console.warn( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_BLOCK] symbol=${signal.symbol} class=${_openClass} ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/active-execution-engine.ts:8298 `console.warn( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_BLOCK] symbol=${signal.symbol} class=${_openClass} ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/active-execution-engine.ts:8303 `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/active-execution-engine.ts:8303 `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/active-execution-engine.ts:8304 `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A26 server/services/active-execution-engine.ts:8318 `const _openFillPromise = this.orderPlacer.openOrder({ symbol: signal.symbol, side: 'buy', quantity, intendedPr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A27 server/services/active-execution-engine.ts:8320 `console.log( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_PASS] symbol=${signal.symbol} class=${_openClass} ` ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A28 server/services/active-execution-engine.ts:8322 `console.log( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_PASS] symbol=${signal.symbol} class=${_openClass} ` ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A29 server/services/active-execution-engine.ts:8323 `console.log( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_PASS] symbol=${signal.symbol} class=${_openClass} ` ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A30 server/services/active-execution-engine.ts:8329 `console.error(`[B-SYMBOL-CLASS-IDENTITY][OPEN][FEE_UNPRICED] ${signal.symbol} class=${_openClass} — skipping t` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A31 server/services/active-execution-engine.ts:8330 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FEE_UNPRICED', _why);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A32 server/services/active-execution-engine.ts:8334 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_REJECTED] ${signal.symbol} reason=${_openFill.reason} —` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A33 server/services/active-execution-engine.ts:8335 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill rejected: ${_openFil` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A34 server/services/active-execution-engine.ts:8340 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_NONFILLED] ${signal.symbol} status=${_openFill.status} ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A35 server/services/active-execution-engine.ts:8341 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill non-filled status=${` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A36 server/services/active-execution-engine.ts:8350 `console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A37 server/services/active-execution-engine.ts:8354 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_ZERO] ${signal.symbol} filledQty=0 — skipping`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A38 server/services/active-execution-engine.ts:8355 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', 'filled quantity = 0');` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A39 server/services/active-execution-engine.ts:8360 `paperXstockEntryFill = { method: 'taker', filledAtMs: Date.now() };` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A40 server/services/active-execution-engine.ts:8396 `console.warn(`[#1250][LEVEL_SPEC_INCONSISTENT] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.inconsi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A41 server/services/active-execution-engine.ts:8399 `console.warn(`[#1250][LEVEL_SPEC_MALFORMED] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.malformed.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A42 server/services/active-execution-engine.ts:8438 `console.log(`[ENTRY_GEOMETRY][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} arm=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A43 server/services/active-execution-engine.ts:8444 `console.error(`[ENTRY_GEOMETRY][REFUSED] ${signal.symbol} strategy=${signal.strategy} fill=${actualEntryPrice}` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A44 server/services/active-execution-engine.ts:8445 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_GEOMETRY', _geom);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A45 server/services/active-execution-engine.ts:8456 `console.error(`[ENTRY_GEOMETRY][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? archErr.message` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A46 server/services/active-execution-engine.ts:8462 `console.log(`[B-ENTRY-GATE][CHEAPER_FLOOR][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openC` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A47 server/services/active-execution-engine.ts:8465 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][REFUSED] ${signal.symbol} strategy=${signal.strategy} class=${_ope` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A48 server/services/active-execution-engine.ts:8466 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_WINDOW', _ewRefusal);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A49 server/services/active-execution-engine.ts:8476 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? arc` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A50 server/services/active-execution-engine.ts:8496 `console.log(` Quantity: ${quantity.toFixed(4)}, Position Value: $${positionValue.toFixed(2)}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A51 server/services/active-execution-engine.ts:8497 `console.log(` Entry Slippage: $${totalSlippage.toFixed(2)}, Entry Fee: $${entryFee.toFixed(2)}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A52 server/services/active-execution-engine.ts:8500 `console.log(`[27.F.14.B][ActiveEngine] order_computed {symbol:"${signal.symbol}", quantity:${quantity.toFixed(` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A53 server/services/active-execution-engine.ts:8507 `contextBridge.broadcast({ type: 'trading_pipeline_event' as any, payload: { mode: this.mode, eventType: 'order` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A54 server/services/active-execution-engine.ts:8532 `console.log(`[I7-PM-FOCUS][DUP_GUARD_BLOCK] symbol=${signal.symbol} existingCount=${existingCount} action="ski` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A55 server/services/active-execution-engine.ts:8557 `console.warn(`[P19-B6.5d][ARCH] TCL-reject signal-eval archive SKIPPED for ${signal.symbol} — unclassifiable (` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A56 server/services/active-execution-engine.ts:8560 `console.warn(`[B70][ARCH] TCL-reject signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70Err.me` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A57 server/services/active-execution-engine.ts:8562 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `duplicate position (existi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A58 server/services/active-execution-engine.ts:8568 `console.log(`[AJ10.3][TRADE_CREATE_START] symbol=${signal.symbol} | strategy=${signal.strategy} | qty=${quanti` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A59 server/services/active-execution-engine.ts:8590 `console.log(`[10.3] Trade Execute: ${signal.symbol} | Type=${signalType} | Pattern=${patternType || 'N/A'} | S` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A60 server/services/active-execution-engine.ts:8630 `console.error('[B-SYMBOL-CLASS-IDENTITY][TRADE][STAMP_MISSING] ' + signal.symbol + ' — no valid asset-class st` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A61 server/services/active-execution-engine.ts:8631 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'STAMP_MISSING', 'no valid asset-class stam` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A62 server/services/active-execution-engine.ts:8651 `const _makerPlacedAtMs = _b72cPendingMaker ? Date.now() : null;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A63 server/services/active-execution-engine.ts:8671 `console.error(`[B8.2][ratio-stamp] stamp failed (open proceeds, NULLs recorded): ${stampErr?.message}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A64 server/services/active-execution-engine.ts:8678 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENGINE_STOPPING', reason);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A65 server/services/active-execution-engine.ts:8703 `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A66 server/services/active-execution-engine.ts:8714 `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A67 server/services/active-execution-engine.ts:8717 `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A68 server/services/active-execution-engine.ts:8727 `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A69 server/services/active-execution-engine.ts:8766 `console.log(`[AJ10.3][TRADE_RECORD_OK] tradeId=${trade.id} | symbol=${signal.symbol}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A70 server/services/active-execution-engine.ts:8787 `console.log(`[I10-VOLUME] Using FX5 volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volume` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A71 server/services/active-execution-engine.ts:8795 `console.log(`[I10-VOLUME] Using pool volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volum` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A72 server/services/active-execution-engine.ts:8802 `console.log(`[I10-VOLUME] Using Kraken fallback for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${v` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A73 server/services/active-execution-engine.ts:8804 `console.warn(`[I10-VOLUME] Failed to get volume for ${signal.symbol}:`, volError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A74 server/services/active-execution-engine.ts:8862 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A75 server/services/active-execution-engine.ts:8863 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A76 server/services/active-execution-engine.ts:8933 `console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position race (dedup-return)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A77 server/services/active-execution-engine.ts:8937 `console.error(`[DUP-OPEN-RACE][${this.mode}] failed to delete orphaned record ${trade.id}: ${delErr?.message}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A78 server/services/active-execution-engine.ts:8940 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `lost concurrent position r` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A79 server/services/active-execution-engine.ts:8950 `console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${tr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A80 server/services/active-execution-engine.ts:9006 `console.warn(`[B70][ARCH] paper-open admit signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A81 server/services/active-execution-engine.ts:9016 `console.log(`[8.8.3-I6-FIX][WS_SUB_NEW] newSymbol=${signal.symbol} | action=subscribe`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A82 server/services/active-execution-engine.ts:9017 `console.log(`[KrakenWS] Subscribed to ${signal.symbol} for real-time price updates`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A83 server/services/active-execution-engine.ts:9019 `console.warn(`[8.8.3-I6-FIX][WS_SUB_FAILED] symbol=${signal.symbol} error=${wsSubError}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A84 server/services/active-execution-engine.ts:9020 `console.warn(`[KrakenWS] Failed to subscribe to ${signal.symbol} (REST fallback active):`, wsSubError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A85 server/services/active-execution-engine.ts:9025 `console.log(`[B9.PRICING][ENTRY_SEED] ${signal.symbol}: Seeded at entry price $${actualEntryPrice.toFixed(2)}`` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A86 server/services/active-execution-engine.ts:9042 `console.error('[AJ19-B] Error logging open event:', aj19bErr);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A87 server/services/active-execution-engine.ts:9064 `console.log(`[PaperExecution:${this.mode}] Simulated trade opened: ${signal.symbol} (Trade ID: ${trade.id})`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A88 server/services/active-execution-engine.ts:9070 `console.log(`[8.8.3-I][RTB_CONSUMED] Signal ${consumedSignal.id} consumed for ${signal.symbol}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A89 server/services/active-execution-engine.ts:9073 `console.warn(`[8.8.3-I][RTB_CONSUMED] Failed to consume signal for ${signal.symbol}:`, consumeError);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A90 server/services/active-execution-engine.ts:9077 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A91 server/services/active-execution-engine.ts:9087 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A92 server/services/active-execution-engine.ts:9091 `rtbMetricsService.recordOpen(signal.symbol, signal.strategy);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A93 server/services/active-execution-engine.ts:9112 `console.log(`[DB] trade_insert_ok {tradeId:${trade.id}, symbol:${signal.symbol}}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A94 server/services/active-execution-engine.ts:9122 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A95 server/services/active-execution-engine.ts:9137 `console.warn(`[B-BALANCE-SESSION-PAIRING][AUDIT_MONEY_HELD_NULL] ${signal.symbol}: ${e.reason}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A96 server/services/active-execution-engine.ts:9146 `_openedAudit = { ..._openedAudit, portfolioValue: portfolioValue === null ? null : portfolioValue.toString(), ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A97 server/services/active-execution-engine.ts:9146 `_openedAudit = { ..._openedAudit, portfolioValue: portfolioValue === null ? null : portfolioValue.toString(), ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A98 server/services/active-execution-engine.ts:9147 `_openedAudit = { ..._openedAudit, portfolioValue: portfolioValue === null ? null : portfolioValue.toString(), ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A99 server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A100 server/services/active-execution-engine.ts:9164 `console.error(`[OPEN][POST_OPEN_THROW] ${signal.symbol} tradeId=${_openedTradeId}: ${err?.message ?? err}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A101 server/services/active-execution-engine.ts:9168 `console.error(`[DB] trade_insert_err {symbol:${signal.symbol}, error:${err.message}}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A102 server/services/active-execution-engine.ts:9172 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'TRADE_INSERT_ERROR', err?.message || 'trad` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
