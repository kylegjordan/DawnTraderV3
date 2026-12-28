# OBJ-5 second reader · draw 4 · R2 and R3 widen · items V01-V20 (seed 202612244) · pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded

Work from the site at the pin alone. One answer per blank.

### V01 · R2 item 1 of anchor C2.7#1 server/services/market-context-engine.ts:1271 (C01)
## C2.7#1 server/services/market-context-engine.ts:1271
absent input: pool DBS · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `return cached.context;`
  - server/services/market-context-engine.ts:1300 `throw new Error(`[B63][MCE] DBS not propagated for ${symbol} (asset_class=crypto_spot) — hard-contract violati` → none to function boundary · LANDS: T → R3 | R: every crypto caller skips that symbol: evaluateSymbol's catch logs and returns an empty signals list (server/services/signal-orchestrator.ts:3781-3803); the pattern-pool catch counts patternEvalErrors and logs (server/services/signal-orchestrator.ts:2746-2755); the VTS pair catch warns and moves to the next pair (server/services/vts-runner.ts:6394-6395) · SINK: contained (terminates at server/services/signal-orchestrator.ts:3803, server/services/signal-orchestrator.ts:2756 and server/services/vts-runner.ts:6396: the symbol's evaluation is dropped) · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/services/vts-runner.ts:6395) + counter (patternEvalErrors, server/services/signal-orchestrator.ts:2754, printed in the log at server/services/signal-orchestrator.ts:2766)
why: The throw at market-context-engine.ts:1300 has no try inside computeContext and is reached only for crypto_spot (:1298) on a cache miss (:1270-1272). Crypto callers: server/services/signal-orchestrator.ts:2889 (try server/services/signal-orchestrator.ts:2806, catch :3781), server/services/signal-orchestrator.ts:2585 (catch :2746), server/services/vts-runner.ts:5875 (catch :6394), and vts-runner.ts:1680, which sits in no try inside generatePhase10Signal and so rejects to the call at :6121 under the same :6394 catch. The xStock caller (xstock_spot/eval-cycle.ts:416) does not take the crypto arm.

### V02 · R2 item 4 of anchor C4.8#2 server/services/signal-orchestrator.ts:1793 (C03)
## C4.8#2 server/services/signal-orchestrator.ts:1793
absent input: any throw above · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `readyToBuyService.queueSQESignal(sqeSignalInput).catch(err => { observeEntryGateEvaluation(entryGateEvaluation`
  - server/services/signal-orchestrator.ts:2188 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/signal-orchestrator.ts:2187, catch server/services/signal-orchestrator.ts:2222 · LANDS: R: the signal-eval archive write for this admitted signal is skipped, a warning is logged, and the function carries on (server/services/signal-orchestrator.ts:2222-2226) · SINK: contained (terminates at server/services/signal-orchestrator.ts:2227: the admitted archive row is dropped) · R6: log (server/services/signal-orchestrator.ts:2223)
why: A rejected import at server/services/signal-orchestrator.ts:2188 is caught at :2222, which only warns (:2223-2226); execution continues past the block to the sized signal.

### V03 · R2 item 12 of anchor C2.16#2 server/services/signal-orchestrator.ts:3129 (C02)
## C2.16#2 server/services/signal-orchestrator.ts:3129
absent input: pair DBS / regime · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `sizingContext.pairDbsCategory = orchestratorDbs?.category ?? undefined;`
  - server/services/signal-orchestrator.ts:3468 `await this.buildSizedSignalForStrategy(rawSignal, 'support_bounce' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: R: evaluateSymbol's catch marks any still-planned entry-gate evaluations upstream_error, logs, and returns the partial signals list; this strategy's signal is not returned and the later strategies and the NetEV filter are skipped (server/services/signal-orchestrator.ts:3781-3803) · SINK: server/services/signal-orchestrator.ts:3785 → server/core/observability/entry-gate-evidence.ts:301 (emitted evidence line, written at :72), durable, only when plannedDirect holds evaluations; otherwise contained (terminates at server/services/signal-orchestrator.ts:3803: this signal is dropped) · R6: log (server/services/signal-orchestrator.ts:3790; the evidence line, server/core/observability/entry-gate-evidence.ts:72, when an evaluation window is on)
why: support_bounce's call at server/services/signal-orchestrator.ts:3468 sits in the method-wide try (server/services/signal-orchestrator.ts:2806). The catch (:3781-3791) does not rethrow; :3803 returns whatever was pushed earlier, and the NetEV filter at the end of the try (:3768-3778) is skipped. plannedDirect is filled only when entryGateScan exists (server/services/signal-orchestrator.ts:2947-2953), and observeEntryGateEvaluation is a no-op for an undefined evaluation (entry-gate-evidence.ts:272).

### V04 · R2 item 10 of anchor C10.3#2 server/services/active-execution-engine.ts:6140 (C06)
## C10.3#2 server/services/active-execution-engine.ts:6140
absent input: bids, flatten or outage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `let _learnExcluded = false;`
  - server/services/active-execution-engine.ts:6635 `await this._warnEntryCostFromRecord(position, trade.id, _fromRecord)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: T → R3 | R: the finally evicts the per-position state (server/services/active-execution-engine.ts:6698-6720), then the caller's catch takes it: forceClosePosition logs and returns success with committed true because the commit callback already ran (server/services/active-execution-engine.ts:2441-2450); the exit-loop per-position catch logs and goes on (server/services/active-execution-engine.ts:4722-4724); the outage-recovery catch logs, and keeps the hit held or stops the pass (server/services/active-execution-engine.ts:5751-5758) · SINK: server/services/active-execution-engine.ts:2447 (forceClosePosition's returned result, success and committed), decision; on the other callers contained (terminates at server/services/active-execution-engine.ts:4724 and :5758: the rest of the close after :6635, its learning, archive and trade-log steps, is dropped) · R6: log (server/services/active-execution-engine.ts:2443, :4723, :5757)
why: The call at server/services/active-execution-engine.ts:6635 is under try server/services/active-execution-engine.ts:6442, which has only a finally (server/services/active-execution-engine.ts:6698). _closePositionBody has no method catch; closePosition (:5808-5809) goes through withPositionClose, which only releases locks (position-close-latch.ts:158-170). Callers of closePosition: server/services/active-execution-engine.ts:2419, :4583, :4706, :5714. _warnEntryCostFromRecord itself catches its addAlert failure (server/services/active-execution-engine.ts:3069-3070). 6635 is inside the guardedClose branch, after the commit at :6628-6631.

### V05 · R2 item 2 of anchor N10#1 server/services/signal-orchestrator.ts:3352 (C09)
## N10#1 server/services/signal-orchestrator.ts:3352
absent input: cascade scan failure · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `console.log(`[10.7][CASCADE] ${symbol}: Cascade scan failed, using 1H patterns only`);`
  - server/services/signal-orchestrator.ts:3449 `await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: R: build_error is recorded when an evaluation exists and the error rethrown (server/services/signal-orchestrator.ts:623-626); evaluateSymbol's catch then marks still-planned evaluations upstream_error, logs, and returns the partial signals list, skipping later strategies and the NetEV filter (server/services/signal-orchestrator.ts:3781-3803) · SINK: server/services/signal-orchestrator.ts:624 → server/core/observability/entry-gate-evidence.ts:301 (emitted evidence line), durable, only when an evaluation exists; otherwise contained (terminates at server/services/signal-orchestrator.ts:3803: this signal is dropped) · R6: log (server/services/signal-orchestrator.ts:3790; the evidence line, server/core/observability/entry-gate-evidence.ts:72, when an evaluation window is on)
why: server/services/signal-orchestrator.ts:3449 goes through buildObservedSizedSignal: with an evaluation, its rejection handler records build_error and rethrows (server/services/signal-orchestrator.ts:623-626); without one the promise is returned as is (:616). Both reach the catch at server/services/signal-orchestrator.ts:3781 under try :2806.

### V06 · R2 item 11 of anchor C2.1#2 server/services/signal-orchestrator.ts:2858 (C01)
## C2.1#2 server/services/signal-orchestrator.ts:2858
absent input: VN veto threshold · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `if (VolNoise > vnMaxVeto) { console.log(`[Phase13][MCE] SKIP ${symbol}: Extreme Noise veto (volNoise=${VolNois`
  - server/services/signal-orchestrator.ts:3449 `await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: R: build_error is recorded when an evaluation exists and the error rethrown (server/services/signal-orchestrator.ts:623-626); evaluateSymbol's catch then marks still-planned evaluations upstream_error, logs, and returns the partial signals list, skipping later strategies and the NetEV filter (server/services/signal-orchestrator.ts:3781-3803) · SINK: server/services/signal-orchestrator.ts:624 → server/core/observability/entry-gate-evidence.ts:301 (emitted evidence line), durable, only when an evaluation exists; otherwise contained (terminates at server/services/signal-orchestrator.ts:3803: this signal is dropped) · R6: log (server/services/signal-orchestrator.ts:3790; the evidence line, server/core/observability/entry-gate-evidence.ts:72, when an evaluation window is on)
why: server/services/signal-orchestrator.ts:3449 goes through buildObservedSizedSignal: with an evaluation, its rejection handler records build_error and rethrows (server/services/signal-orchestrator.ts:623-626); without one the promise is returned as is (:616). Both reach the catch at server/services/signal-orchestrator.ts:3781 under try :2806.

### V07 · R2 item 18 of anchor X4.11#4 server/services/active-execution-engine.ts:6084 (C08)
## X4.11#4 server/services/active-execution-engine.ts:6084
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_fillBookWarmth = _w.kind;`
  - server/services/active-execution-engine.ts:6740 `await import('./market-context-engine.js')` → try server/services/active-execution-engine.ts:6729, catch server/services/active-execution-engine.ts:6781 · LANDS: R: the outcome-feedback EMA update for this close is skipped and a warning is logged; the close carries on (server/services/active-execution-engine.ts:6781-6786) · SINK: contained (terminates at server/services/active-execution-engine.ts:6786: the EMA update is dropped) · R6: log (server/services/active-execution-engine.ts:6782)
why: The import at server/services/active-execution-engine.ts:6740 is under try server/services/active-execution-engine.ts:6729; the catch at :6781 only warns (:6782-6785), so outcomeFeedbackStore.updateEma (server/services/active-execution-engine.ts:6754) is not reached and the close continues.

### V08 · R2 item 3 of anchor C8.1#1 server/services/active-execution-engine.ts:8334 (C05)
## C8.1#1 server/services/active-execution-engine.ts:8334
absent input: ask book · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `console.error(`[PaperExecution:${this.mode}][OPEN_FILL_REJECTED] ${signal.symbol} reason=${_openFill.reason} —`
  - server/services/active-execution-engine.ts:8468 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/active-execution-engine.ts:8467, catch server/services/active-execution-engine.ts:8475 · LANDS: R: the entry_fill archive row for the refused open is skipped and an error is logged; the refusal return still happens (server/services/active-execution-engine.ts:8475-8478) · SINK: contained (terminates at server/services/active-execution-engine.ts:8477: the archive row is dropped) · R6: log (server/services/active-execution-engine.ts:8476)
why: The import at server/services/active-execution-engine.ts:8468 is in the ENTRY_WINDOW refusal block, under try server/services/active-execution-engine.ts:8467; the catch at :8475 only logs, and the unconditional return at :8478 follows. The failed-open record at :8466 was already made before the try.

### V09 · R2 item 2 of anchor N15#1 server/core/rtb/ready_to_buy_service.ts:2800 (C09)
## N15#1 server/core/rtb/ready_to_buy_service.ts:2800
absent input: existing active position for pair · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function queueSQESignal @ server/core/rtb/ready_to_buy_service.ts:2738
site: `const hasActivePosition = await storage.hasActivePair(normalizedSymbol, resolvedAssetClass, input.mode);`
  - server/core/rtb/ready_to_buy_service.ts:2822 `await storage.getActiveOpenPositions(input.mode)` → try server/core/rtb/ready_to_buy_service.ts:2821, catch server/core/rtb/ready_to_buy_service.ts:2825 · LANDS: S: the holder stays null and is written into the block record as if no holder had been found; the HOLDER_MISS warning is suppressed (server/core/rtb/ready_to_buy_service.ts:2825-2846) · SINK: server/core/rtb/ready_to_buy_service.ts:2834 (archiveSignalEval, gateDecision.holdingStrategy at :2845), durable · R6: row (server/core/rtb/ready_to_buy_service.ts:2834)
why: A throw at server/core/rtb/ready_to_buy_service.ts:2822 sets _lookupFailed (server/core/rtb/ready_to_buy_service.ts:2825) and leaves _holdingStrategy null (:2819). _lookupFailed only suppresses the HOLDER_MISS warning (:2831-2832); the archive row is still written with holdingStrategy null (:2834-2846), with nothing in the row saying the lookup failed.

### V10 · R2 item 10 of anchor C3.9#1 server/services/signal-orchestrator.ts:1122 (C02)
## C3.9#1 server/services/signal-orchestrator.ts:1122
absent input: confidence, drift, volZ · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `let sqeRegimeStability: import('../config/strategy-governance.js').RegimeStability | undefined;`
  - server/services/signal-orchestrator.ts:2059 `await import('./ohlc-cache.js')` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: S: the multi-timeframe factor is left out, so modulatedConfChain carries on as though the factor were 1.0, with no b68_1 alternate; an error is logged (server/services/signal-orchestrator.ts:2088-2092) · SINK: server/services/signal-orchestrator.ts:2161 (emitAblationRecord with chainFinalConfidence from :2142), durable; also the archive row at server/services/signal-orchestrator.ts:2191 · R6: log (server/services/signal-orchestrator.ts:2089) + row (server/services/signal-orchestrator.ts:2161, :2191)
why: A throw at server/services/signal-orchestrator.ts:2059 is caught at :2088, which only logs (:2089-2092), so the multiply at :2081 never happens and no b68_1 alternate is pushed (:2082): the chain value goes on as if the factor were 1.0. The chain value is computed after the RTB enqueue (server/services/signal-orchestrator.ts:1793) and goes to the ablation record (:2161) and the archive (:2203).

### V11 · R3 item 15 of anchor C3.9#1 server/services/signal-orchestrator.ts:1122 (C02)
## C3.9#1 server/services/signal-orchestrator.ts:1122
absent input: confidence, drift, volZ · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `let sqeRegimeStability: import('../config/strategy-governance.js').RegimeStability | undefined;`
  - server/services/signal-orchestrator.ts:3533 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: R: evaluateSymbol's catch marks still-planned entry-gate evaluations upstream_error (emitted only when an evaluation window is on), logs, and returns the partial signals list; this signal is not added, later strategies are not run, and the NetEV filter at server/services/signal-orchestrator.ts:3768-3778 is skipped (server/services/signal-orchestrator.ts:3781-3803)
why: The call at server/services/signal-orchestrator.ts:3533 (defensive_hedge) is awaited inside the try at server/services/signal-orchestrator.ts:2806; its catch at :3781 does not rethrow and :3803 returns the list.

### V12 · R3 item 2 of anchor X3.1#2 server/asset_classes/xstock_spot/active-dispatch.ts:185 (C07)
## X3.1#2 server/asset_classes/xstock_spot/active-dispatch.ts:185
absent input: engine / class gate / orchestrator · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `_classDormantSkips++;`
  - server/asset_classes/xstock_spot/eval-cycle.ts:1444 void · try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: T: not caught by the caller's try, because the call is voided; a rejection would reach the process unhandled-rejection backstop, which logs on [CRIT][UNHANDLED], counts and raises a critical alert (server/unhandled-rejection-backstop.ts:103)
why: The call at server/asset_classes/xstock_spot/eval-cycle.ts:1444 is `void`ed, so the try at :365 / catch at :1496 cannot receive its rejection. dispatchXstockActiveSignal wraps its whole body in its own catch, which counts and logs (xstock_spot/active-dispatch.ts:298-301), so only a throw from that handler would reject. The backstop is installed at server/index.ts:291.

### V13 · R3 item 12 of anchor C3.12#1 server/services/signal-orchestrator.ts:1692 (C02)
## C3.12#1 server/services/signal-orchestrator.ts:1692
absent input: hybridScore · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const sqeSignalInput: SQESignalInput = { signalId, entryGateEvaluation, mode: sizingContext.mode, symbol: rawS`
  - server/services/signal-orchestrator.ts:3424 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: R: evaluateSymbol's catch marks still-planned entry-gate evaluations upstream_error (emitted only when an evaluation window is on), logs, and returns the partial signals list; this signal is not added, later strategies are not run, and the NetEV filter at server/services/signal-orchestrator.ts:3768-3778 is skipped (server/services/signal-orchestrator.ts:3781-3803)
why: The call at server/services/signal-orchestrator.ts:3424 (morning_star) is awaited inside the try at server/services/signal-orchestrator.ts:2806; its catch at :3781 does not rethrow and :3803 returns the list.

### V14 · R3 item 2 of anchor X3.7#2 server/services/signal-orchestrator.ts:1641 (C07)
## X3.7#2 server/services/signal-orchestrator.ts:1641
absent input: atr · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const _b2Atr = marketContext?.atr ?? sizingContext.atr;`
  - server/services/signal-orchestrator.ts:616 returned to its caller · none to function boundary · LANDS: T → R3 | R: passed to buildObservedSizedSignal's callers: the pattern-pool catch counts patternEvalErrors and logs (server/services/signal-orchestrator.ts:2746-2755); evaluateSymbol's catch logs and returns the partial signals list (server/services/signal-orchestrator.ts:3781-3803)
why: server/services/signal-orchestrator.ts:616 returns buildSizedSignalForStrategy's promise with no handler (the no-evaluation arm). Callers of buildObservedSizedSignal: server/services/signal-orchestrator.ts:2724 (catch :2746) and :3449, :3512, :3598, :3709 (try :2806, catch :3781).

### V15 · R3 item 4 of anchor X3.5#1 server/asset_classes/xstock_spot/active-dispatch.ts:238 (C07)
## X3.5#1 server/asset_classes/xstock_spot/active-dispatch.ts:238
absent input: strategy · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
site: `if (!(input.strategyKey in STRATEGY_DISPLAY_NAMES)) { throw new Error(`unknown strategy '${input.strategyKey}'`
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:100 await [test] · none to function boundary · LANDS: test caller
why: server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:100 is a test file that awaits the dispatch.

### V16 · R3 item 4 of anchor C6.5#2 server/services/active-execution-engine.ts:7402 (C04)
## C6.5#2 server/services/active-execution-engine.ts:7402
absent input: plan-age and price-age settings · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkRtbPromotion @ server/services/active-execution-engine.ts:7053
site: `console.warn(`[B-RTB-REFRESH-LIVE-PRICE][CLAIM_REFUSED] ${signal.symbol}/${signal.strategy} id=${signal.id} ou`
  - server/services/active-execution-engine.ts:7497 void · none to function boundary · LANDS: T → R3 | R: no handler at this voided call; a rejection reaches the process unhandled-rejection backstop, which logs on [CRIT][UNHANDLED], counts and raises a critical alert (server/unhandled-rejection-backstop.ts:103)
why: server/services/active-execution-engine.ts:7497 is checkRtbPromotion calling itself, voided, from its own finally. The method body is under a try whose catch logs (server/services/active-execution-engine.ts:7488-7489), so only a throw outside that try, or from the catch or finally, would reject.

### V17 · R3 item 16 of anchor C3.14#1 server/services/signal-orchestrator.ts:1622 (C02)
## C3.14#1 server/services/signal-orchestrator.ts:1622
absent input: max holding · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the `
  - server/services/signal-orchestrator.ts:3552 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: R: evaluateSymbol's catch marks still-planned entry-gate evaluations upstream_error (emitted only when an evaluation window is on), logs, and returns the partial signals list; this signal is not added, later strategies are not run, and the NetEV filter at server/services/signal-orchestrator.ts:3768-3778 is skipped (server/services/signal-orchestrator.ts:3781-3803)
why: The call at server/services/signal-orchestrator.ts:3552 (adaptive_flow) is awaited inside the try at server/services/signal-orchestrator.ts:2806; its catch at :3781 does not rethrow and :3803 returns the list.

### V18 · R3 item 11 of anchor C3.17#4 server/core/math/cost-model.ts:214 (C03)
## C3.17#4 server/core/math/cost-model.ts:214
absent input: crypto spread / slippage / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getCachedCostMetrics @ server/core/math/cost-model.ts:214
site: `export function getCachedCostMetrics(symbol: string, assetClass: AssetClass): CostComponents { // B79.0n.MCE: `
  - server/services/telemetry-aggregator.ts:39 reference, not a call (passed or stored) · top level · LANDS: none: import only
why: server/services/telemetry-aggregator.ts:39 is the import statement naming getCachedCostMetrics; the call at :1023 is a separate reference.

### V19 · R3 item 31 of anchor C9.4#3 server/services/tec-evaluator.ts:285 (C05)
## C9.4#3 server/services/tec-evaluator.ts:285
absent input: current price · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTECExit @ server/services/tec-evaluator.ts:278
site: `if (input.currentPrice === null || !Number.isFinite(input.currentPrice) || input.currentPrice <= 0) { if (inpu`
  - server/tests/unit/b65-tec-parity.test.ts:280 await [test] · none to function boundary · LANDS: test caller
why: server/tests/unit/b65-tec-parity.test.ts:280 is a test file that awaits the evaluator.

### V20 · R3 item 4 of anchor C3.5#2 server/services/signal-orchestrator.ts:983 (C02)
## C3.5#2 server/services/signal-orchestrator.ts:983
absent input: guardrails / price / stop / portfolio value · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, 'sizing_zero', strategyId);`
  - server/services/signal-orchestrator.ts:3147 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: R: evaluateSymbol's catch marks still-planned entry-gate evaluations upstream_error (emitted only when an evaluation window is on), logs, and returns the partial signals list; this signal is not added, later strategies are not run, and the NetEV filter at server/services/signal-orchestrator.ts:3768-3778 is skipped (server/services/signal-orchestrator.ts:3781-3803)
why: The call at server/services/signal-orchestrator.ts:3147 (vwap_pullback) is awaited inside the try at server/services/signal-orchestrator.ts:2806; its catch at :3781 does not rethrow and :3803 returns the list.
