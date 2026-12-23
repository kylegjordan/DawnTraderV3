# OBJ-5 checklists · PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · TS 5.6.3 · program 1469 files · rows 220 · unmatched sites-file lines 0 · not in the program 0

CHUNK C04 · RULED rows 12 · anchors 20 · blank slots 1574
Rows (id · absent input · asset class):
- C5.8 · entry / stop / target / class · shared
- C5.10 · pool below threshold · shared
- C6.2 · AMR gate error · shared
- C6.3 · signal notional · shared
- C6.4 · finalScore · shared
- C6.5 · plan-age and price-age settings · shared
- C6.7 · quantity / notional · shared
- C7.1 · confidence at AMR and floor shadow · shared
- C7.2 · DI / VolNoise · shared
- C7.4 · drift / volZ / regimeConfidence · shared
- C7.6 · open-position count · shared
- C7.9 · config / book / verdict · shared

## C5.8#1 server/core/rtb/ready_to_buy_service.ts:2397
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function rMultipleCore @ server/core/rtb/ready_to_buy_service.ts:2382
site: `if (!Number.isFinite(p.entry) || !Number.isFinite(p.stop)) return { r: -Infinity, pwinFloored: false };`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/rtb/ready_to_buy_service.ts:2357 returned to its caller · none to function boundary · LANDS: ___
**R4a forward reads** of Number, p (reader: arm changed, first sink)
  - server/core/rtb/ready_to_buy_service.ts:2400 `if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2400 `if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2400 `if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2403 `if (!p.assetClass) return { r: -Infinity, pwinFloored: false };` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2404 `const target = p.target;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2405 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2406 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2408 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2409 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2409 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2409 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2409 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2410 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2411 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2412 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2413 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2413 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2413 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2413 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2414 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2415 `const result = evaluateTradeExpectancy(p.symbol, { entryPrice: p.entry, targetPrice: target, stopPrice: p.stop` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2416 `const distStop = Math.abs(p.entry - p.stop);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2416 `const distStop = Math.abs(p.entry - p.stop);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2417 `let r = Number.isFinite(result.netRewardToRisk) ? result.netRewardToRisk : -Infinity;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2418 `if (p.chosenNetEv != null && Number.isFinite(p.chosenNetEv) && distStop > 0) { r = p.chosenNetEv / distStop; }` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2418 `if (p.chosenNetEv != null && Number.isFinite(p.chosenNetEv) && distStop > 0) { r = p.chosenNetEv / distStop; }` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2418 `if (p.chosenNetEv != null && Number.isFinite(p.chosenNetEv) && distStop > 0) { r = p.chosenNetEv / distStop; }` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2419 `r = p.chosenNetEv / distStop;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/ready_to_buy_service.ts:2397 return `return { r: -Infinity, pwinFloored: false };` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2400 return `return { r: -Infinity, pwinFloored: false };` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2403 return `return { r: -Infinity, pwinFloored: false };` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2421 return `return { r, pwinFloored: result.pWinFloored };` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2422 fallthrough to function end `` · ARM: ___ · R6: ___

## C5.8#2 server/core/rtb/ready_to_buy_service.ts:2417
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function rMultipleCore @ server/core/rtb/ready_to_buy_service.ts:2382
site: `let r = Number.isFinite(result.netRewardToRisk) ? result.netRewardToRisk : -Infinity;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/rtb/ready_to_buy_service.ts:2357 returned to its caller · none to function boundary · LANDS: ___
**R4a forward reads** of r, Number (reader: arm changed, first sink)
  - server/core/rtb/ready_to_buy_service.ts:2418 `if (p.chosenNetEv != null && Number.isFinite(p.chosenNetEv) && distStop > 0) { r = p.chosenNetEv / distStop; }` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2419 `r = p.chosenNetEv / distStop;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2421 `return { r, pwinFloored: result.pWinFloored };` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/ready_to_buy_service.ts:2421 return `return { r, pwinFloored: result.pWinFloored };` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2422 fallthrough to function end `` · ARM: ___ · R6: ___

## C5.10#1 server/core/rtb/tcl_watchdog.ts:37
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded
COULD NOT ENUMERATE: no enclosing function body

## C5.10#2 server/core/rtb/tcl_watchdog.ts:104
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/core/rtb/tcl_watchdog.ts:103
site: `if (state.isActive || state.failsafeDisabled) return;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/rtb/tcl_watchdog.ts:118 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/core/rtb/tcl_watchdog.ts:119 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
**R4a forward reads** of state (reader: arm changed, first sink)
  - server/core/rtb/tcl_watchdog.ts:106 `const ticksElapsed = tick.tickNumber - state.startTickNumber;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/tcl_watchdog.ts:109 `console.log(`[A3.R7][TCL_WATCHDOG][${mode}] Heartbeat: elapsed=${ticksElapsed}s active=${state.isActive} fails` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/tcl_watchdog.ts:109 `console.log(`[A3.R7][TCL_WATCHDOG][${mode}] Heartbeat: elapsed=${ticksElapsed}s active=${state.isActive} fails` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/tcl_watchdog.ts:104 return `return;` · ARM: ___ · R6: ___
  - server/core/rtb/tcl_watchdog.ts:116 fallthrough to function end `` · ARM: ___ · R6: ___

## C5.10#3 server/core/rtb/tcl_watchdog.ts:203
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkSignalThresholdLive @ server/core/rtb/tcl_watchdog.ts:181
site: `console.log(`[A3.R9.3][TCL] Pool count=${currentPoolSize} threshold=${TCL_SIGNAL_THRESHOLD}`);`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/core/rtb/tcl_watchdog.ts:202 `await this.getLivePoolCount(mode)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/rtb/ready_to_buy_service.ts:1490 await · try server/core/rtb/ready_to_buy_service.ts:951, catch server/core/rtb/ready_to_buy_service.ts:1492 · LANDS: ___
  - server/core/rtb/ready_to_buy_service.ts:3112 await · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-rtb-tcl-barrier.test.ts:115 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-rtb-tcl-barrier.test.ts:116 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-rtb-tcl-barrier.test.ts:117 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-rtb-tcl-barrier.test.ts:118 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-rtb-tcl-barrier.test.ts:119 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-rtb-tcl-barrier.test.ts:133 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-rtb-tcl-barrier.test.ts:142 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-rtb-tcl-barrier.test.ts:167 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of console (reader: arm changed, first sink)
  - server/core/rtb/tcl_watchdog.ts:206 `console.log(`[A3.R9.3][TCL][Event] RTBThresholdMet – ${currentPoolSize} signals`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/tcl_watchdog.ts:210 `console.log(`[A3.R9.3][TCL_WATCHDOG] Failsafe permanently disabled for ${mode} (RTBThresholdMet)`);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/tcl_watchdog.ts:212 fallthrough to function end `` · ARM: ___ · R6: ___

## C6.2#1 server/services/active-execution-engine.ts:7270
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkRtbPromotion @ server/services/active-execution-engine.ts:7053
site: `console.warn(`[B-5][RTB] AMR gate error (promotion continues): ${gateErr instanceof Error ? gateErr.message : `
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:7084 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:7083, catch server/services/active-execution-engine.ts:7088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7085 `await buildSettingsFromGuardrails(this.mode)` → try server/services/active-execution-engine.ts:7083, catch server/services/active-execution-engine.ts:7088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7111 `await readyToBuyService.getRankedSignals(this.mode, openSlots)` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7181 `await getActivePositions(this.mode)` → try server/services/active-execution-engine.ts:7157, catch server/services/active-execution-engine.ts:7198 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7195 `await storage.getGuardrailsV2({ mode: this.mode })` → try server/services/active-execution-engine.ts:7157, catch server/services/active-execution-engine.ts:7198 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7256 `await import('../core/governance/amr-gates.js')` → try server/services/active-execution-engine.ts:7255, catch server/services/active-execution-engine.ts:7269 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:7322 `await _park(_stop.code ?? 'NO_STOP_LOSS')` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7335 `await storage.getLastClosedAtForSymbol(this.mode, signal.symbol, _gateClass)` → try server/services/active-execution-engine.ts:7334, catch server/services/active-execution-engine.ts:7336 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7349 `await _park('whole_exposure_cap')` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7399 `await readyToBuyService.promoteSignal(signal.id)` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7421 `await this.executePromotedSignal(signal, admittingRun)` → try server/services/active-execution-engine.ts:7420, catch server/services/active-execution-engine.ts:7423 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7428 `await readyToBuyService.finalizePromotion(signal.id, verdict)` → try server/services/active-execution-engine.ts:7427, catch server/services/active-execution-engine.ts:7431 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7437 `await this.recordPromotionAttemptRow(signal, outcome, verdict, finalizeResult, openThrew)` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:1849 await · try server/services/active-execution-engine.ts:1846, catch server/services/active-execution-engine.ts:1850 · LANDS: ___
  - server/services/active-execution-engine.ts:1875 await · try server/services/active-execution-engine.ts:1859, catch server/services/active-execution-engine.ts:1876 · LANDS: ___
  - server/services/active-execution-engine.ts:1979 await · try server/services/active-execution-engine.ts:1935, catch server/services/active-execution-engine.ts:1981 · LANDS: ___
  - server/services/active-execution-engine.ts:7497 void · none to function boundary · LANDS: ___
**R4a forward reads** of console (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:7328 `console.log(`[B-RTB-PROMOTION-RETRY-STORM][PRE_CLAIM_DEFER:${this.mode}] ${signal.symbol}: position already op` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7343 `console.log(`[B-RTB-PROMOTION-RETRY-STORM][PRE_CLAIM_DEFER:${this.mode}] ${signal.symbol}: cooldown ${_cd.rema` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7360 `console.log(`[B-RTB-PROMOTION-RETRY-STORM][PRE_CLAIM_DEFER:${this.mode}] ${signal.symbol}: $${_notional.toFixe` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7365 `console.log(`[B-RTB-PROMOTION-RETRY-STORM][BUDGET_EXHAUSTED:${this.mode}] ${signal.symbol}: $${_notional.toFix` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7392 `console.warn(`[P19-B8.10][RANK_STAMP] rankAtPromote stamp failed for ${signal.symbol} (open proceeds, cell sta` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7402 `console.warn(`[B-RTB-REFRESH-LIVE-PRICE][CLAIM_REFUSED] ${signal.symbol}/${signal.strategy} id=${signal.id} ou` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7410 `console.log(`[8.8.4-A3.R1][PROMOTION_ORDER] RTB signal ${signal.symbol} claimed before trade creation`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7425 `console.error(`[B-RTB-PROMOTION-RETRY-STORM][OPEN_THREW:${this.mode}] ${signal.symbol}/${signal.strategy} — ch` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7430 `console.log(`[B-RTB-PROMOTION-RETRY-STORM][FINALIZE:${this.mode}] ${signal.symbol}/${signal.strategy} id=${sig` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7432 `console.error(`[B-RTB-PROMOTION-RETRY-STORM][FINALIZE:${this.mode}] ${signal.symbol} finalize threw (verdict=$` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7456 `console.log(`[RTB-Promotion:${this.mode}] ✅ Successfully promoted ${signal.symbol}/${signal.strategy} -> Trade` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7469 `console.warn(`[RTB-Promotion:${this.mode}] ⚠️ Promoted signal not opened: ${signal.symbol} stage=${_stage} ver` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7487 `console.log(summary());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7489 `console.error(`[RTB-Promotion:${this.mode}] Error during promotion check:`, error);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:7323 break `break;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7325 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7330 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7339 break `break;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7345 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7350 break `break;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7352 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7362 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7367 break `break;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7398 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7408 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7501 fallthrough to function end `` · ARM: ___ · R6: ___

## C6.3#1 server/services/active-execution-engine.ts:7285
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkRtbPromotion @ server/services/active-execution-engine.ts:7053
site: `const _gateClass = asValidAssetClass((signal.metadata as { assetClass?: unknown } | null | undefined)?.assetCl`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:7322 `await _park(_stop.code ?? 'NO_STOP_LOSS')` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7335 `await storage.getLastClosedAtForSymbol(this.mode, signal.symbol, _gateClass)` → try server/services/active-execution-engine.ts:7334, catch server/services/active-execution-engine.ts:7336 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7349 `await _park('whole_exposure_cap')` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7399 `await readyToBuyService.promoteSignal(signal.id)` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7421 `await this.executePromotedSignal(signal, admittingRun)` → try server/services/active-execution-engine.ts:7420, catch server/services/active-execution-engine.ts:7423 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7428 `await readyToBuyService.finalizePromotion(signal.id, verdict)` → try server/services/active-execution-engine.ts:7427, catch server/services/active-execution-engine.ts:7431 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7437 `await this.recordPromotionAttemptRow(signal, outcome, verdict, finalizeResult, openThrew)` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:1849 await · try server/services/active-execution-engine.ts:1846, catch server/services/active-execution-engine.ts:1850 · LANDS: ___
  - server/services/active-execution-engine.ts:1875 await · try server/services/active-execution-engine.ts:1859, catch server/services/active-execution-engine.ts:1876 · LANDS: ___
  - server/services/active-execution-engine.ts:1979 await · try server/services/active-execution-engine.ts:1935, catch server/services/active-execution-engine.ts:1981 · LANDS: ___
  - server/services/active-execution-engine.ts:7497 void · none to function boundary · LANDS: ___
**R4a forward reads** of _gateClass (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:7335 `lastClosedAt = await storage.getLastClosedAtForSymbol(this.mode, signal.symbol, _gateClass);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:7323 break `break;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7325 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7330 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7339 break `break;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7345 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7350 break `break;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7352 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7362 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7367 break `break;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7398 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7408 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7501 fallthrough to function end `` · ARM: ___ · R6: ___

## C6.4#1 server/services/active-execution-engine.ts:7238
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkRtbPromotion @ server/services/active-execution-engine.ts:7053
site: `const finalScore = parseFloat(signal.finalScore || '0');`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:7256 `await import('../core/governance/amr-gates.js')` → try server/services/active-execution-engine.ts:7255, catch server/services/active-execution-engine.ts:7269 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7322 `await _park(_stop.code ?? 'NO_STOP_LOSS')` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7335 `await storage.getLastClosedAtForSymbol(this.mode, signal.symbol, _gateClass)` → try server/services/active-execution-engine.ts:7334, catch server/services/active-execution-engine.ts:7336 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7349 `await _park('whole_exposure_cap')` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7399 `await readyToBuyService.promoteSignal(signal.id)` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7421 `await this.executePromotedSignal(signal, admittingRun)` → try server/services/active-execution-engine.ts:7420, catch server/services/active-execution-engine.ts:7423 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7428 `await readyToBuyService.finalizePromotion(signal.id, verdict)` → try server/services/active-execution-engine.ts:7427, catch server/services/active-execution-engine.ts:7431 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7437 `await this.recordPromotionAttemptRow(signal, outcome, verdict, finalizeResult, openThrew)` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:1849 await · try server/services/active-execution-engine.ts:1846, catch server/services/active-execution-engine.ts:1850 · LANDS: ___
  - server/services/active-execution-engine.ts:1875 await · try server/services/active-execution-engine.ts:1859, catch server/services/active-execution-engine.ts:1876 · LANDS: ___
  - server/services/active-execution-engine.ts:1979 await · try server/services/active-execution-engine.ts:1935, catch server/services/active-execution-engine.ts:1981 · LANDS: ___
  - server/services/active-execution-engine.ts:7497 void · none to function boundary · LANDS: ___
**R4a forward reads** of finalScore (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:7239 `console.log(`[11.0E][TCL_PROMOTE] ${signal.symbol}/${signal.strategy} with FinalScore ${finalScore.toFixed(4)}` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:7267 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7323 break `break;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7325 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7330 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7339 break `break;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7345 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7350 break `break;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7352 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7362 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7367 break `break;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7398 return `return;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7408 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7501 fallthrough to function end `` · ARM: ___ · R6: ___

## C6.4#2 server/services/active-execution-engine.ts:7542
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executePromotedSignal @ server/services/active-execution-engine.ts:7515
site: `const promotedSignal: StrategySignal = { symbol: signal.symbol, strategy: signal.strategy, type: 'LONG', entry`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:7598 `await this.processSignal(promotedSignal, admittingRun)` → try server/services/active-execution-engine.ts:7519, catch server/services/active-execution-engine.ts:7599 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:7421 await · try server/services/active-execution-engine.ts:7420, catch server/services/active-execution-engine.ts:7423 · LANDS: ___
**R4a forward reads** of promotedSignal (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:7598 `return await this.processSignal(promotedSignal, admittingRun);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:7598 return `return await this.processSignal(promotedSignal, admittingRun);` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7605 return `return { opened: false, stage: 'OTHER', reason: `promoted_signal_exception: ${msg}`, attempted: enteredProcess` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7607 fallthrough to function end `` · ARM: ___ · R6: ___

## C6.5#1 server/core/rtb/ready_to_buy_service.ts:1891
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function promoteSignal @ server/core/rtb/ready_to_buy_service.ts:1844
site: `_p11Limit = getCachedConstant('entry_gate', 'rtb_plan_max_age_ms', { exchange: '*', assetClass: _p11Class ?? '`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/core/rtb/ready_to_buy_service.ts:1859 `await storage.getRtbSignalById(rowId)` → try server/core/rtb/ready_to_buy_service.ts:1858, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/core/rtb/ready_to_buy_service.ts:1909 `await storage.deleteRtbSignals({ mode, id: rowId, queuedAt })` → try server/core/rtb/ready_to_buy_service.ts:1858, no catch (finally only) · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:7399 await · try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:144 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:446 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:482 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:509 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:538 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:543 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:599 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:738 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:739 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:748 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:753 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:765 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:211 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:217 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:221 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:231 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:237 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:247 await [test] · none to function boundary · LANDS: ___
**R4a forward reads** of _p11Limit (reader: arm changed, first sink)
  - server/core/rtb/ready_to_buy_service.ts:1897 `const _p11 = decidePlanAge({ ageMs: _p11AgeMs, limitMs: _p11Limit });` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1905 `console.error(`[B-ENTRY-GATE][P11][PLAN_AGE_UNRESOLVED] symbol=${normalizedSymbol} id=${rowId} decision=${_p11` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1915 `console.log(`[B-ENTRY-GATE][P11][STALE_PLAN] symbol=${normalizedSymbol} id=${rowId} ageMs=${_p11AgeMs} limitMs` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/ready_to_buy_service.ts:1894 return `return 'plan_age_unresolved';` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1906 return `return 'plan_age_unresolved';` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1916 return `return 'stale_plan';` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1926 return `return 'plan_age_unresolved';` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1938 return `return 'plan_age_unresolved';` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1944 return `return 'unpriced';` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1955 return `return 'promotion_setting_unresolved';` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1969 return `return 'claimed';` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1973 fallthrough to function end `` · ARM: ___ · R6: ___

## C6.5#2 server/services/active-execution-engine.ts:7402
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkRtbPromotion @ server/services/active-execution-engine.ts:7053
site: `console.warn(`[B-RTB-REFRESH-LIVE-PRICE][CLAIM_REFUSED] ${signal.symbol}/${signal.strategy} id=${signal.id} ou`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:7084 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:7083, catch server/services/active-execution-engine.ts:7088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7085 `await buildSettingsFromGuardrails(this.mode)` → try server/services/active-execution-engine.ts:7083, catch server/services/active-execution-engine.ts:7088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7111 `await readyToBuyService.getRankedSignals(this.mode, openSlots)` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7181 `await getActivePositions(this.mode)` → try server/services/active-execution-engine.ts:7157, catch server/services/active-execution-engine.ts:7198 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7195 `await storage.getGuardrailsV2({ mode: this.mode })` → try server/services/active-execution-engine.ts:7157, catch server/services/active-execution-engine.ts:7198 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7256 `await import('../core/governance/amr-gates.js')` → try server/services/active-execution-engine.ts:7255, catch server/services/active-execution-engine.ts:7269 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7322 `await _park(_stop.code ?? 'NO_STOP_LOSS')` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7335 `await storage.getLastClosedAtForSymbol(this.mode, signal.symbol, _gateClass)` → try server/services/active-execution-engine.ts:7334, catch server/services/active-execution-engine.ts:7336 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7349 `await _park('whole_exposure_cap')` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7399 `await readyToBuyService.promoteSignal(signal.id)` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:7421 `await this.executePromotedSignal(signal, admittingRun)` → try server/services/active-execution-engine.ts:7420, catch server/services/active-execution-engine.ts:7423 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7428 `await readyToBuyService.finalizePromotion(signal.id, verdict)` → try server/services/active-execution-engine.ts:7427, catch server/services/active-execution-engine.ts:7431 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7437 `await this.recordPromotionAttemptRow(signal, outcome, verdict, finalizeResult, openThrew)` → try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:1849 await · try server/services/active-execution-engine.ts:1846, catch server/services/active-execution-engine.ts:1850 · LANDS: ___
  - server/services/active-execution-engine.ts:1875 await · try server/services/active-execution-engine.ts:1859, catch server/services/active-execution-engine.ts:1876 · LANDS: ___
  - server/services/active-execution-engine.ts:1979 await · try server/services/active-execution-engine.ts:1935, catch server/services/active-execution-engine.ts:1981 · LANDS: ___
  - server/services/active-execution-engine.ts:7497 void · none to function boundary · LANDS: ___
**R4a forward reads** of console (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:7410 `console.log(`[8.8.4-A3.R1][PROMOTION_ORDER] RTB signal ${signal.symbol} claimed before trade creation`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7425 `console.error(`[B-RTB-PROMOTION-RETRY-STORM][OPEN_THREW:${this.mode}] ${signal.symbol}/${signal.strategy} — ch` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7430 `console.log(`[B-RTB-PROMOTION-RETRY-STORM][FINALIZE:${this.mode}] ${signal.symbol}/${signal.strategy} id=${sig` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7432 `console.error(`[B-RTB-PROMOTION-RETRY-STORM][FINALIZE:${this.mode}] ${signal.symbol} finalize threw (verdict=$` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7456 `console.log(`[RTB-Promotion:${this.mode}] ✅ Successfully promoted ${signal.symbol}/${signal.strategy} -> Trade` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7469 `console.warn(`[RTB-Promotion:${this.mode}] ⚠️ Promoted signal not opened: ${signal.symbol} stage=${_stage} ver` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7487 `console.log(summary());` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7489 `console.error(`[RTB-Promotion:${this.mode}] Error during promotion check:`, error);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:7408 continue `continue;` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7501 fallthrough to function end `` · ARM: ___ · R6: ___

## C6.7#1 server/services/active-execution-engine.ts:7647
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `aj19Diagnostic.logSignalGenerated({ symbol: signal.symbol, strategy: signal.strategy, entryPrice: signal.entry`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of aj19Diagnostic (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:7652 `if (aj19Diagnostic.isDryRunNoGuardrails()) { aj19Diagnostic.logWouldBeTrade({ symbol: signal.symbol, strategy:` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7653 `aj19Diagnostic.logWouldBeTrade({ symbol: signal.symbol, strategy: signal.strategy, entryPrice: signal.entryPri` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:7671 return `return { opened: false, stage: 'DRY_RUN', reason: 'dry-run-no-guardrails' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7763 return `return { opened: false, stage: 'GUARDRAIL_BLOCK', reason: riskCheck.reason || riskCheck.code || 'guardrail_blo` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7784 return `return { opened: false, stage: 'SETTINGS_STALE', reason: _settingsStale };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7795 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp before the EV gate — refus` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7810 return `return { opened: false, stage: 'LEVEL_GEOMETRY_NOT_SIDED', reason: 'level_geometry_not_sided' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7898 return `return { opened: false, stage: 'POLICY_SNAPSHOT_MISSING', reason: 'decision snapshot missing mode, entry polic` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7990 return `return { opened: false, stage: 'EV_REJECT', reason: _b72RejReason };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8033 return `return { opened: false, stage: 'SIZING_INVALID', reason: `unsized at execution (quantity=${signal.quantity})` ` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8045 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at open — refused, not re-` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8060 return `return { opened: false, stage: 'DEPTH_GATE', reason: _gate.reason, stageKind: _gate.kind, // P5: the feed read` · ARM: ___ · R6: ___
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

## C6.7#2 server/services/active-execution-engine.ts:7661
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `aj19Diagnostic.logWouldBeTrade({ symbol: signal.symbol, strategy: signal.strategy, entryPrice: signal.entryPri`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of aj19Diagnostic (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:7671 return `return { opened: false, stage: 'DRY_RUN', reason: 'dry-run-no-guardrails' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7763 return `return { opened: false, stage: 'GUARDRAIL_BLOCK', reason: riskCheck.reason || riskCheck.code || 'guardrail_blo` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7784 return `return { opened: false, stage: 'SETTINGS_STALE', reason: _settingsStale };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7795 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp before the EV gate — refus` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7810 return `return { opened: false, stage: 'LEVEL_GEOMETRY_NOT_SIDED', reason: 'level_geometry_not_sided' };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7898 return `return { opened: false, stage: 'POLICY_SNAPSHOT_MISSING', reason: 'decision snapshot missing mode, entry polic` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:7990 return `return { opened: false, stage: 'EV_REJECT', reason: _b72RejReason };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8033 return `return { opened: false, stage: 'SIZING_INVALID', reason: `unsized at execution (quantity=${signal.quantity})` ` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8045 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at open — refused, not re-` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:8060 return `return { opened: false, stage: 'DEPTH_GATE', reason: _gate.reason, stageKind: _gate.kind, // P5: the feed read` · ARM: ___ · R6: ___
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

## C7.1#1 server/services/active-execution-engine.ts:9390
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function processSignal @ server/services/active-execution-engine.ts:9232
site: `const gate = evaluateAmrGates({ assetClass: _amrClass, site: 'execution_entry', strategy: signal.strategy, sou`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:9283 `await storage.getSystemContext(this.mode)` → try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9289 `await buildSettingsFromGuardrails(this.mode, systemContext.lastStartedBy)` → try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9357 `await import('./amr-weather-report.js')` → try server/services/active-execution-engine.ts:9356, catch server/services/active-execution-engine.ts:9365 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9358 `await import('../core/governance/strategy-modes.js')` → try server/services/active-execution-engine.ts:9356, catch server/services/active-execution-engine.ts:9365 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9379 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:9378, catch server/services/active-execution-engine.ts:9381 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9384 `await import('../core/governance/amr-gates.js')` → try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:9474 `await import('./system-alerts.js')` → try server/services/active-execution-engine.ts:9473, catch server/services/active-execution-engine.ts:9483 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9475 `await addAlert({ triggers_at: new Date(), category: 'breakage', severity: 'warning', title: `An unsized ${this` → try server/services/active-execution-engine.ts:9473, catch server/services/active-execution-engine.ts:9483 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9499 `await import('../core/governance/strategy-modes.js')` → try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9506 `await this.executeSimulatedTrade(signal, settings, admittingRun, i3)` → try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:7598 await · try server/services/active-execution-engine.ts:7519, catch server/services/active-execution-engine.ts:7599 · LANDS: ___
**R4a forward reads** of gate (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:9393 `if (!gate.allowed) { console.log(`[B-5][Paper][AMR_GATE] BLOCK ${signal.symbol}: ${gate.blocks.map(b => b.gate` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9394 `console.log(`[B-5][Paper][AMR_GATE] BLOCK ${signal.symbol}: ${gate.blocks.map(b => b.gate).join(',')} (mode=${` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9394 `console.log(`[B-5][Paper][AMR_GATE] BLOCK ${signal.symbol}: ${gate.blocks.map(b => b.gate).join(',')} (mode=${` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9395 `return { opened: false, stage: 'OTHER', reason: `AMR execution-entry gate block: ${gate.blocks.map(b => b.gate` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:9395 return `return { opened: false, stage: 'OTHER', reason: `AMR execution-entry gate block: ${gate.blocks.map(b => b.gate` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9486 return `return { opened: false, stage: 'SIZING_INVALID', reason: 'signal arrived unsized — sizing happens at signal bi` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9507 return `return { ..._r, attempted: i3.attempted };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9515 return `return { opened: false, stage: 'OTHER', reason, attempted: i3.attempted };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9517 fallthrough to function end `` · ARM: ___ · R6: ___

## C7.1#2 server/services/active-execution-engine.ts:9399
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function processSignal @ server/services/active-execution-engine.ts:9232
site: `const signalConfidence = signalMetadata.regimeConfidence || signal.confidence || 0.5;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:9474 `await import('./system-alerts.js')` → try server/services/active-execution-engine.ts:9473, catch server/services/active-execution-engine.ts:9483 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9475 `await addAlert({ triggers_at: new Date(), category: 'breakage', severity: 'warning', title: `An unsized ${this` → try server/services/active-execution-engine.ts:9473, catch server/services/active-execution-engine.ts:9483 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9499 `await import('../core/governance/strategy-modes.js')` → try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9506 `await this.executeSimulatedTrade(signal, settings, admittingRun, i3)` → try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:7598 await · try server/services/active-execution-engine.ts:7519, catch server/services/active-execution-engine.ts:7599 · LANDS: ___
**R4a forward reads** of signalConfidence (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:9412 `if (modeOverlay !== null && !(signalConfidence >= modeOverlay.confidenceFloor)) { console.log(`[P19-B8.5][CONF` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9413 `console.log(`[P19-B8.5][CONF_FLOOR_SHADOW site=execution_entry] ${signal.symbol}/${signal.strategy}: would-SKI` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:9486 return `return { opened: false, stage: 'SIZING_INVALID', reason: 'signal arrived unsized — sizing happens at signal bi` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9507 return `return { ..._r, attempted: i3.attempted };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9515 return `return { opened: false, stage: 'OTHER', reason, attempted: i3.attempted };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9517 fallthrough to function end `` · ARM: ___ · R6: ___

## C7.2#1 server/core/calculations/expectancy.ts:557
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTradeExpectancy @ server/core/calculations/expectancy.ts:553
site: `if (tradeMeta.prices && tradeMeta.prices.length >= 3) { if (DI === undefined) { DI = calculateDirectionalInteg`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/core/calculations/expectancy.ts:586 `throw new Error(`evaluateTradeExpectancy: levelGeometry must be 'mid' or 'sided', got ${String(tradeMeta.level` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/rtb/ready_to_buy_service.ts:37 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/core/rtb/ready_to_buy_service.ts:2405 value used · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:881 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:7844 value used · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5d-asset-class-integrity.test.ts:26 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b6-5d-asset-class-integrity.test.ts:98 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5d-asset-class-integrity.test.ts:102 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b6-5d-asset-class-integrity.test.ts:111 value used [test] · try server/tests/unit/p19-b6-5d-asset-class-integrity.test.ts:111, catch server/tests/unit/p19-b6-5d-asset-class-integrity.test.ts:112 · LANDS: ___
**R4a forward reads** of DI, VolNoise, tradeMeta (reader: arm changed, first sink)
  - server/core/calculations/expectancy.ts:566 `DI = DI ?? 50;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:566 `DI = DI ?? 50;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:567 `VolNoise = VolNoise ?? 0.3;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:567 `VolNoise = VolNoise ?? 0.3;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:585 `if (tradeMeta.levelGeometry !== 'mid' && tradeMeta.levelGeometry !== 'sided') { throw new Error(`evaluateTrade` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:585 `if (tradeMeta.levelGeometry !== 'mid' && tradeMeta.levelGeometry !== 'sided') { throw new Error(`evaluateTrade` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:586 `throw new Error(`evaluateTradeExpectancy: levelGeometry must be 'mid' or 'sided', got ${String(tradeMeta.level` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:589 `const frictionPct = tradeMeta.levelGeometry === 'sided' ? composeSidedFriction(costMetrics.fee, costMetrics.sl` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:592 `const friction = frictionPct * tradeMeta.entryPrice;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:601 `const kernelResult = computeNetExpectancyKernel({ entryPrice: tradeMeta.entryPrice, stopPrice: tradeMeta.stopP` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:602 `const kernelResult = computeNetExpectancyKernel({ entryPrice: tradeMeta.entryPrice, stopPrice: tradeMeta.stopP` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:603 `const kernelResult = computeNetExpectancyKernel({ entryPrice: tradeMeta.entryPrice, stopPrice: tradeMeta.stopP` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:605 `const kernelResult = computeNetExpectancyKernel({ entryPrice: tradeMeta.entryPrice, stopPrice: tradeMeta.stopP` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:606 `const kernelResult = computeNetExpectancyKernel({ entryPrice: tradeMeta.entryPrice, stopPrice: tradeMeta.stopP` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:608 `const kernelResult = computeNetExpectancyKernel({ entryPrice: tradeMeta.entryPrice, stopPrice: tradeMeta.stopP` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:609 `const kernelResult = computeNetExpectancyKernel({ entryPrice: tradeMeta.entryPrice, stopPrice: tradeMeta.stopP` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:624 `const enrichedMeta = { ...tradeMeta, DI, VolNoise };` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:624 `const enrichedMeta = { ...tradeMeta, DI, VolNoise };` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:624 `const enrichedMeta = { ...tradeMeta, DI, VolNoise };` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:650 `console.log(`[11.8B-A][ExpectancyGate] symbol=${symbol} NetEV=${netEV.toFixed(6)} RawEV=${rawEV.toFixed(6)} Fr` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/calculations/expectancy.ts:650 `console.log(`[11.8B-A][ExpectancyGate] symbol=${symbol} NetEV=${netEV.toFixed(6)} RawEV=${rawEV.toFixed(6)} Fr` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/calculations/expectancy.ts:578 return `return { isTradeable: false, ev: 0, netEV: 0, rawEV: 0, friction: 0, score: 0, pWin: 0, pLoss: 0, meanCorrelat` · ARM: ___ · R6: ___
  - server/core/calculations/expectancy.ts:586 throw `throw new Error(`evaluateTradeExpectancy: levelGeometry must be 'mid' or 'sided', got ${String(tradeMeta.level` · ARM: ___ · R6: ___
  - server/core/calculations/expectancy.ts:653 return `return result;` · ARM: ___ · R6: ___
  - server/core/calculations/expectancy.ts:654 fallthrough to function end `` · ARM: ___ · R6: ___

## C7.4#1 server/services/active-execution-engine.ts:9315
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function processSignal @ server/services/active-execution-engine.ts:9232
site: `const stabilityResult = computeGlobalStability( signalMetadata.driftScore || 0.5, signalMetadata.volZ || 0, si`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:9357 `await import('./amr-weather-report.js')` → try server/services/active-execution-engine.ts:9356, catch server/services/active-execution-engine.ts:9365 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9358 `await import('../core/governance/strategy-modes.js')` → try server/services/active-execution-engine.ts:9356, catch server/services/active-execution-engine.ts:9365 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9379 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:9378, catch server/services/active-execution-engine.ts:9381 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9384 `await import('../core/governance/amr-gates.js')` → try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9474 `await import('./system-alerts.js')` → try server/services/active-execution-engine.ts:9473, catch server/services/active-execution-engine.ts:9483 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9475 `await addAlert({ triggers_at: new Date(), category: 'breakage', severity: 'warning', title: `An unsized ${this` → try server/services/active-execution-engine.ts:9473, catch server/services/active-execution-engine.ts:9483 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9499 `await import('../core/governance/strategy-modes.js')` → try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9506 `await this.executeSimulatedTrade(signal, settings, admittingRun, i3)` → try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:7598 await · try server/services/active-execution-engine.ts:7519, catch server/services/active-execution-engine.ts:7599 · LANDS: ___
**R4a forward reads** of stabilityResult (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:9319 `const regimeStability: RegimeStability = stabilityResult.stability;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:9352 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at execution entry — refus` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9395 return `return { opened: false, stage: 'OTHER', reason: `AMR execution-entry gate block: ${gate.blocks.map(b => b.gate` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9486 return `return { opened: false, stage: 'SIZING_INVALID', reason: 'signal arrived unsized — sizing happens at signal bi` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9507 return `return { ..._r, attempted: i3.attempted };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9515 return `return { opened: false, stage: 'OTHER', reason, attempted: i3.attempted };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9517 fallthrough to function end `` · ARM: ___ · R6: ___

## C7.6#1 server/services/active-execution-engine.ts:9377
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function processSignal @ server/services/active-execution-engine.ts:9232
site: `let _sameClassCount: number | undefined;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:9379 `await storage.getActiveOpenPositions(this.mode)` → try server/services/active-execution-engine.ts:9378, catch server/services/active-execution-engine.ts:9381 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9384 `await import('../core/governance/amr-gates.js')` → try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9474 `await import('./system-alerts.js')` → try server/services/active-execution-engine.ts:9473, catch server/services/active-execution-engine.ts:9483 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9475 `await addAlert({ triggers_at: new Date(), category: 'breakage', severity: 'warning', title: `An unsized ${this` → try server/services/active-execution-engine.ts:9473, catch server/services/active-execution-engine.ts:9483 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9499 `await import('../core/governance/strategy-modes.js')` → try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9506 `await this.executeSimulatedTrade(signal, settings, admittingRun, i3)` → try server/services/active-execution-engine.ts:9282, catch server/services/active-execution-engine.ts:9509 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:7598 await · try server/services/active-execution-engine.ts:7519, catch server/services/active-execution-engine.ts:7599 · LANDS: ___
**R4a forward reads** of _sameClassCount (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:9380 `_sameClassCount = _gateOpenPositions.filter(p => asValidAssetClass((p as { assetClass?: unknown }).assetClass)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9391 `const gate = evaluateAmrGates({ assetClass: _amrClass, site: 'execution_entry', strategy: signal.strategy, sou` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:9395 return `return { opened: false, stage: 'OTHER', reason: `AMR execution-entry gate block: ${gate.blocks.map(b => b.gate` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9486 return `return { opened: false, stage: 'SIZING_INVALID', reason: 'signal arrived unsized — sizing happens at signal bi` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9507 return `return { ..._r, attempted: i3.attempted };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9515 return `return { opened: false, stage: 'OTHER', reason, attempted: i3.attempted };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:9517 fallthrough to function end `` · ARM: ___ · R6: ___

## C7.9#1 server/services/active-execution-engine.ts:1178
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _evaluateOpenDepthGate @ server/services/active-execution-engine.ts:1172
site: `if (!config) return { pass: false, reason: 'depth_gate_config_missing', kind: 'depth_gate_config_missing', sna`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:1177 `await resolveFillDepthGateConfig(assetClass)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/active-execution-engine.ts:1189 `await getDepthSnapshot(symbol, assetClass)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:1300 `await resolveEntryYardstick(symbol, bs.cfg.trailingSpreadWindowSnaps)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:8054 await · none to function boundary · LANDS: ___
**R4a forward reads** of config (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:1213 `const warmth = assessWarmth(snapshot, 'asks', config);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:1218 `const suff = assessSufficiency(snapshot, 'asks', orderNotional, config);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:1239 `const bidWarmth = assessWarmth(snapshot, 'bids', config);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:1316 `return { pass: true, reason: 'ok', snapshot, warmthMaxAgeMs: config.warmthMaxAgeMs };` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:1178 return `return { pass: false, reason: 'depth_gate_config_missing', kind: 'depth_gate_config_missing', snapshot: null, ` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:1186 return `return { pass: false, reason: `venue_transition_pause ${_vp.window}`, kind: 'venue_transition_pause', snapshot` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:1194 return `return { pass: false, reason: `depth_verdict bid=${snapshot.verdict.bid} ask=${snapshot.verdict.ask} crossed=$` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:1206 return `return { pass: false, reason: _tickAge.reason, kind: _tickAge.kind, snapshot: null, warmthMaxAgeMs: null };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:1214 return `return { pass: false, reason: warmth.reason, kind: warmth.kind, snapshot: null, warmthMaxAgeMs: null, ages: _a` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:1217 return `return { pass: false, reason: warmth.reason, kind: 'no_book', snapshot: null, warmthMaxAgeMs: null, ages: _age` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:1219 return `return { pass: false, reason: suff.reason, kind: 'insufficient_depth', snapshot, warmthMaxAgeMs: null, ages: _` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:1240 return `return { pass: false, reason: `one_sided_book ${bidWarmth.reason}`, kind: `one_sided_book:${bidWarmth.kind}`, ` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:1288 return `return { pass: false, reason: _why, kind: `hollow_book:${bs.result.decisive}`, snapshot, warmthMaxAgeMs: null,` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:1306 return `return { pass: false, reason: _why, kind: 'implausible_spread_entry', snapshot, warmthMaxAgeMs: null, ages: _a` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:1316 return `return { pass: true, reason: 'ok', snapshot, warmthMaxAgeMs: config.warmthMaxAgeMs };` · ARM: ___ · R6: ___
  - server/services/active-execution-engine.ts:1317 fallthrough to function end `` · ARM: ___ · R6: ___

## C7.9#2 server/services/active-execution-engine.ts:8055
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `if (!_gate.pass) { console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) $`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/active-execution-engine.ts:7700 `await checkGuardrailRisk(this.mode, tradeCandidate)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7744 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → try server/services/active-execution-engine.ts:7743, catch server/services/active-execution-engine.ts:7755 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:7974 `await storage.createActiveTradeLog(this.mode, { tradeId: null, positionId: null, eventType: 'trade_rejected', ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8054 `await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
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
**R4a forward reads** of console, rtbMetricsService, Date, _gate (reader: arm changed, first sink)
  - server/services/active-execution-engine.ts:8082 `console.warn(`[P19-B6.6][LIVENESS_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) ${_live.reason} — skipp` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8084 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'LIVENESS_GATE', _live.reason);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8111 `const _b72cBestAsk = _gate.snapshot.asks[0]?.price;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8119 `console.log(`[P19-B7.2c][MARKETABLE_TAKER_FALLBACK:${this.mode}] ${signal.symbol} (${_openClass}): maker limit` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8121 `console.log(`[P19-B7.2c][MAKER_MARKETABLE_DROPPED:${this.mode}] ${signal.symbol} (${_openClass}): maker limit ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8122 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'MAKER_MARKETABLE_DROPPED', 'maker limit ma` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8131 `console.log(`[8a-P3][MAKER_RESTED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_b` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8180 `console.error( `[PaperExecution:${this.mode}][VPG_SIZE_REJECT] ${signal.symbol} qty=${quantity} @ ${signal.ent` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8185 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'VALIDATE_REJECTED', 'VPG: rounded size bel` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8204 `console.error(`[PaperExecution:${this.mode}][VALIDATE_REJECTED] ${signal.symbol} venue said no: ${_venueCheck.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8205 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'VALIDATE_REJECTED', `venue validate reject` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8209 `rtbMetricsService.recordValidateSkipped(signal.symbol, _venueCheck.detail);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8253 `console.error(`[B-ENTRY-GATE][SETTINGS_UNRESOLVED:${this.mode}] ${signal.symbol}/${signal.strategy} (${_openCl` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8254 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_ECONOMICS', why);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8266 `console.error(`[B-ENTRY-GATE][MAKER_GEOMETRY][REFUSED:${this.mode}] ${signal.symbol} strategy=${signal.strateg` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8267 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_GEOMETRY', _mg);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8291 `const _consumption = assessConsumptionFreshness(_gate.snapshot, _gate.warmthMaxAgeMs);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8291 `const _consumption = assessConsumptionFreshness(_gate.snapshot, _gate.warmthMaxAgeMs);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8294 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'CONSUMPTION_FRESHNESS', _consumption.reaso` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8295 `console.warn( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_BLOCK] symbol=${signal.symbol} class=${_openClass} ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8297 `console.warn( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_BLOCK] symbol=${signal.symbol} class=${_openClass} ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8298 `console.warn( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_BLOCK] symbol=${signal.symbol} class=${_openClass} ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8303 `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8303 `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8304 `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8318 `const _openFillPromise = this.orderPlacer.openOrder({ symbol: signal.symbol, side: 'buy', quantity, intendedPr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8320 `console.log( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_PASS] symbol=${signal.symbol} class=${_openClass} ` ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8322 `console.log( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_PASS] symbol=${signal.symbol} class=${_openClass} ` ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8323 `console.log( `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_PASS] symbol=${signal.symbol} class=${_openClass} ` ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8329 `console.error(`[B-SYMBOL-CLASS-IDENTITY][OPEN][FEE_UNPRICED] ${signal.symbol} class=${_openClass} — skipping t` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8330 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FEE_UNPRICED', _why);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8334 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_REJECTED] ${signal.symbol} reason=${_openFill.reason} —` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8335 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill rejected: ${_openFil` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8340 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_NONFILLED] ${signal.symbol} status=${_openFill.status} ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8341 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill non-filled status=${` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8350 `console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8354 `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_ZERO] ${signal.symbol} filledQty=0 — skipping`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8355 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', 'filled quantity = 0');` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8360 `paperXstockEntryFill = { method: 'taker', filledAtMs: Date.now() };` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8396 `console.warn(`[#1250][LEVEL_SPEC_INCONSISTENT] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.inconsi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8399 `console.warn(`[#1250][LEVEL_SPEC_MALFORMED] ${signal.symbol} strategy=${signal.strategy} legs=${_rb.malformed.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8438 `console.log(`[ENTRY_GEOMETRY][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} arm=${_` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8444 `console.error(`[ENTRY_GEOMETRY][REFUSED] ${signal.symbol} strategy=${signal.strategy} fill=${actualEntryPrice}` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8445 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_GEOMETRY', _geom);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8456 `console.error(`[ENTRY_GEOMETRY][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? archErr.message` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8462 `console.log(`[B-ENTRY-GATE][CHEAPER_FLOOR][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openC` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8465 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][REFUSED] ${signal.symbol} strategy=${signal.strategy} class=${_ope` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8466 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_WINDOW', _ewRefusal);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8476 `console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? arc` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8496 `console.log(` Quantity: ${quantity.toFixed(4)}, Position Value: $${positionValue.toFixed(2)}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8497 `console.log(` Entry Slippage: $${totalSlippage.toFixed(2)}, Entry Fee: $${entryFee.toFixed(2)}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8500 `console.log(`[27.F.14.B][ActiveEngine] order_computed {symbol:"${signal.symbol}", quantity:${quantity.toFixed(` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8507 `contextBridge.broadcast({ type: 'trading_pipeline_event' as any, payload: { mode: this.mode, eventType: 'order` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8532 `console.log(`[I7-PM-FOCUS][DUP_GUARD_BLOCK] symbol=${signal.symbol} existingCount=${existingCount} action="ski` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8557 `console.warn(`[P19-B6.5d][ARCH] TCL-reject signal-eval archive SKIPPED for ${signal.symbol} — unclassifiable (` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8560 `console.warn(`[B70][ARCH] TCL-reject signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70Err.me` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8562 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `duplicate position (existi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8568 `console.log(`[AJ10.3][TRADE_CREATE_START] symbol=${signal.symbol} | strategy=${signal.strategy} | qty=${quanti` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8590 `console.log(`[10.3] Trade Execute: ${signal.symbol} | Type=${signalType} | Pattern=${patternType || 'N/A'} | S` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8630 `console.error('[B-SYMBOL-CLASS-IDENTITY][TRADE][STAMP_MISSING] ' + signal.symbol + ' — no valid asset-class st` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8631 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'STAMP_MISSING', 'no valid asset-class stam` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8651 `const _makerPlacedAtMs = _b72cPendingMaker ? Date.now() : null;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8671 `console.error(`[B8.2][ratio-stamp] stamp failed (open proceeds, NULLs recorded): ${stampErr?.message}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8678 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENGINE_STOPPING', reason);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8703 `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8714 `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8717 `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8727 `const trade = await storage.createClosedTrade(this.mode, { symbol: signal.symbol, baseCurrency, // P19-B8.5 (L` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8766 `console.log(`[AJ10.3][TRADE_RECORD_OK] tradeId=${trade.id} | symbol=${signal.symbol}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8787 `console.log(`[I10-VOLUME] Using FX5 volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volume` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8795 `console.log(`[I10-VOLUME] Using pool volume for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${volum` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8802 `console.log(`[I10-VOLUME] Using Kraken fallback for ${signal.symbol}: $${(volume24h/1000000).toFixed(2)}M (${v` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8804 `console.warn(`[I10-VOLUME] Failed to get volume for ${signal.symbol}:`, volError);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8862 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8863 `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8933 `console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position race (dedup-return)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8937 `console.error(`[DUP-OPEN-RACE][${this.mode}] failed to delete orphaned record ${trade.id}: ${delErr?.message}`` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:8940 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `lost concurrent position r` · ARM: ___ · SINK: ___ · R6: ___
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
  - server/services/active-execution-engine.ts:9087 `console.log(`[8.8.3-F][OPEN]`, JSON.stringify({ tradeId: trade.id, symbol: signal.symbol, strategy: signal.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9091 `rtbMetricsService.recordOpen(signal.symbol, signal.strategy);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9112 `console.log(`[DB] trade_insert_ok {tradeId:${trade.id}, symbol:${signal.symbol}}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9122 `contextBridge.broadcast({ type: 'active_trade_opened' as any, mode: this.mode, payload: { tradeId: trade.id, s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9137 `console.warn(`[B-BALANCE-SESSION-PAIRING][AUDIT_MONEY_HELD_NULL] ${signal.symbol}: ${e.reason}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9146 `_openedAudit = { ..._openedAudit, portfolioValue: portfolioValue === null ? null : portfolioValue.toString(), ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9146 `_openedAudit = { ..._openedAudit, portfolioValue: portfolioValue === null ? null : portfolioValue.toString(), ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9147 `_openedAudit = { ..._openedAudit, portfolioValue: portfolioValue === null ? null : portfolioValue.toString(), ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9158 `console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9164 `console.error(`[OPEN][POST_OPEN_THROW] ${signal.symbol} tradeId=${_openedTradeId}: ${err?.message ?? err}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9168 `console.error(`[DB] trade_insert_err {symbol:${signal.symbol}, error:${err.message}}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-execution-engine.ts:9172 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'TRADE_INSERT_ERROR', err?.message || 'trad` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-execution-engine.ts:8060 return `return { opened: false, stage: 'DEPTH_GATE', reason: _gate.reason, stageKind: _gate.kind, // P5: the feed read` · ARM: ___ · R6: ___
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

