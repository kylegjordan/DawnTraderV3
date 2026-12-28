# Pass 3 verdicts (pin 8c8b46bf6)

## H01 · VERDICT: CONTAINED
value after failure: DUP_POSITION refusal archive row not written; catch logs only
first reader: none (the DUP_POSITION outcome is returned either way)
evidence: server/services/active-execution-engine.ts:8540-8562 (catch server/services/active-execution-engine.ts:8559).

## H02 · VERDICT: CONTAINED
value after failure: crossed-book price-skip alert row not created; the latch _priceSkipEscalated was already set before the try
first reader: none from the handler (logs only)
evidence: server/services/active-execution-engine.ts:1509-1555. Judgement: because .add (1512) precedes the try (1542), a failed alert is not retried; the latch is the same as after a successful alert. Claim "dropped" omits this.

## H03 · VERDICT: IDENTICAL
value after failure: buildSizedSignalForStrategy returns null (not queued); post-SQE funnel counter position_cap_<why> ticks
first reader: caller presence test server/services/signal-orchestrator.ts:3148 (if sizedSignal push); buildObservedSizedSignal outcome server/services/signal-orchestrator.ts:620 (log-line evidence)
non-error producers of the same value: cap reached: server/services/signal-orchestrator.ts:1536-1540 returns null
evidence: server/services/signal-orchestrator.ts:1523-1550, 612-627, 3146-3148 read. The null is consumed by a test, so "skipped by caller" is a consumption. The distinct counter label is an in-memory funnel count (display).

## H04 · VERDICT: CONTAINED
value after failure: dispatchXstockActiveSignal resolves void; _dispatchErrors++ and a log line
first reader: none (promise voided at server/asset_classes/xstock_spot/eval-cycle.ts:1444; _dispatchErrors is served only by the diagnostics GET server/routes.ts:13340-13350)
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:59-64, 160-303 read.

## H05 · VERDICT: CONTAINED
value after failure: no pattern signal for this symbol; local patternEvalErrors++; where evaluations were planned, pattern_error / upstream_error records are emitted
first reader: none (patternEvalErrors reaches only the log line server/services/signal-orchestrator.ts:2761; the evidence records are stdout log lines, server/core/observability/entry-gate-evidence.ts:64-85)
evidence: server/services/signal-orchestrator.ts:2544-2546, 2604-2672, 2746-2761; entry-gate-evidence.ts:64-101, 267-302 read. Claim omits the [B-ENTRY-GATE-D] records (emitted only when ENTRY_GATE_EVIDENCE_WINDOWS_UTC is set, :39). Judgement: a log line, not a durable write under this task's definition; any offline parser outside server/ and shared/ was not searched.

## H06 · VERDICT: CONTAINED
value after failure: scanOutcome='error'; evaluateMarket returns void; this.stats not reassigned
first reader: none (scanOutcome goes only to endEntryGateScan, server/services/signal-orchestrator.ts:2781, which emits a stdout log line; no orchestrator getStats caller found under server/)
evidence: server/services/signal-orchestrator.ts:584-586, 2763-2782, 490-497; entry-gate-evidence.ts:64-93 and endEntryGateScan read. The record carries a failure-only outcome, but it is a log line (judgement).

## H07 · VERDICT: CONTAINED
value after failure: price-skip (stamp missing) alert not created; latch set before the try; method returns
first reader: none (logs only)
evidence: server/services/active-execution-engine.ts:1464-1483. Judgement: .add at 1467 precedes the try at 1469, so no retry.

## H08 · VERDICT: CONTAINED
value after failure: the helper's alert is not raised; the helper returns void and the site returns as it does when the alert succeeds
first reader: none from the handler (void)
evidence: server/services/active-execution-engine.ts:3080-3100, 5808-6237, 2381-2450 and server/services/active-portfolio-manager.ts:456-468 read. Judgement: forceClosePosition returns success:true for any resolved closePosition (2438-2440), but that does not depend on whether the alert raised.

## H09 · VERDICT: CONTAINED
value after failure: counters.errors++ for the symbol; evaluation of that symbol ends
first reader: none (cycleCounters.errors is read only in the cycle log line server/asset_classes/xstock_spot/scanner.ts:1120)
evidence: eval-cycle.ts:1496-1499; counters.errors sites 418/613/889/1497; grep of server/ for cycleCounters.errors.

## H10 · VERDICT: CONTAINED
value after failure: diag.lastError/lastErrorAt set, errorCount++; isScanning cleared in finally
first reader: none (read only by HTTP diagnostics, server/routes.ts:7170-7178 and 7889-7893)
evidence: server/asset_classes/xstock_spot/scanner.ts:1150-1163; routes.ts:7165-7180, 7205-7206, 7878-7895. Symbols not reached in the failed cycle are simply not evaluated. UI code outside server/ and shared/ not searched.

## H11 · VERDICT: IDENTICAL
value after failure: no value; control falls through and the promotion continues
first reader: the fall-through after the AMR re-check at server/services/active-execution-engine.ts:7250-7272 (the candidate proceeds to claim at :7399)
non-error producers of the same value: gate.allowed true (server/services/active-execution-engine.ts:7250-7272), e.g. amr-gates.ts:114-115 (disabled) and :142
evidence: server/services/active-execution-engine.ts:7250-7272; server/services/amr-gates.ts:107-145.

## H12 · VERDICT: CONTAINED
value after failure: pass ends; settlePromotionGlobalStreaks (7486) skipped; finally releases the latch and runs the rerun test
first reader: none (the error is not passed on; streak map left unchanged)
evidence: server/services/active-execution-engine.ts:6975-7030, 7486-7500. The skipped settle leaves streaks as an early no-fault exit does (comment 6975-6980). Judgement.

## H13 · VERDICT: IDENTICAL
value after failure: crypto book subscribe not sent at queue time; nothing returned
first reader: depth gate at open (no_book until subscribed), per server/core/rtb/ready_to_buy_service.ts:3080-3089
non-error producers of the same value: the unsubscribed state a normal adapter reconnect leaves (comment at ready_to_buy_service.ts:3076-3079)
evidence: ready_to_buy_service.ts:3076-3090. Judgement: the consumed state is "not subscribed". Claim "dropped" omits that later open reads it. addIntentReason (3082) may or may not have run before the throw.

## H14 · VERDICT: CONTAINED
value after failure: NO_TRIGGER alert not raised and noteMint (5423) skipped
first reader: none (logs only)
evidence: server/services/active-execution-engine.ts:5376-5427. Judgement: the alert fires only when _ntStreak === the threshold (5382), so it is not retried in the same streak.

## H15 · VERDICT: CONTAINED
value after failure: _refuseFillEconomics: refusal archive row not written; the helper still returns opened:false
first reader: none for the lost row (catch logs only)
evidence: server/services/active-execution-engine.ts:2989-3004 read. The returned opened:false is the same whether the archive succeeds or not.

## H16 · VERDICT: CONTAINED
value after failure: the helper's alert is not raised; the helper returns void and the site returns as it does when the alert succeeds
first reader: none from the handler (void)
evidence: server/services/active-execution-engine.ts:3104-3125, 6212-6217, 2381-2450 and server/services/active-portfolio-manager.ts:456-468 read. Judgement: forceClosePosition returns success:true for any resolved closePosition (2438-2440), but that does not depend on whether the alert raised.

## H17 · VERDICT: CONTAINED
value after failure: exit-decision archive row not written
first reader: none (logs only)
evidence: server/services/active-execution-engine.ts:6413-6419.

## H18 · VERDICT: CONTAINED
value after failure: archive row not written
first reader: none (logs only)
evidence: server/services/active-execution-engine.ts:9005.

## H19 · VERDICT: CONTAINED
value after failure: the helper's alert is not raised; the helper returns void and the site returns as it does when the alert succeeds
first reader: none from the handler (void)
evidence: server/services/active-execution-engine.ts:3080-3100, 6233-6236, 2381-2450 and server/services/active-portfolio-manager.ts:456-468 read. Judgement: forceClosePosition returns success:true for any resolved closePosition (2438-2440), but that does not depend on whether the alert raised.

## H20 · VERDICT: CONTAINED
value after failure: ENTRY_GEOMETRY archive row not written
first reader: none (logs only)
evidence: server/services/active-execution-engine.ts:8442-8459.

## H21 · VERDICT: IDENTICAL
value after failure: evaluateSymbol arm: returns the still-empty signals array. Other arms: eval-cycle counters.errors++; pattern loop patternEvalErrors++; vts-runner skips the pair
first reader: the caller loop server/services/signal-orchestrator.ts:2455-2457 (length added to a stat, zero iterations); other arms none
non-error producers of the same value: early returns of [] at server/services/signal-orchestrator.ts:2812, 2823, 2860
evidence: server/services/signal-orchestrator.ts:2585, 2800-2860, 2889, 2948, 3781-3793; eval-cycle.ts:415-421; vts-runner.ts:1676-1680, 5875, 6121, 6394-6396 read. computeContext at 2889 runs before any signals.push (first at 3148) and before planned evaluations (2948). Identical is for the evaluateSymbol arm only.

## H22 · VERDICT: CONTAINED
value after failure: the helper's alert is not raised; the helper returns void and the site returns as it does when the alert succeeds
first reader: none from the handler (void)
evidence: server/services/active-execution-engine.ts:3104-3125, 5902-5905, 2381-2450 and server/services/active-portfolio-manager.ts:456-468 read. Judgement: forceClosePosition returns success:true for any resolved closePosition (2438-2440), but that does not depend on whether the alert raised.

## H23 · VERDICT: CONTAINED
value after failure: unsized-signal alert not raised; SIZING_INVALID returned regardless
first reader: none for the lost alert (logs only)
evidence: server/services/active-execution-engine.ts:9475-9485; dedupe not latched before the try.

## H24 · VERDICT: CONTAINED
value after failure: scanOutcome='error'; evaluateMarket returns void; this.stats not reassigned
first reader: none (scanOutcome goes only to endEntryGateScan, server/services/signal-orchestrator.ts:2781, which emits a stdout log line; no orchestrator getStats caller found under server/)
evidence: server/services/signal-orchestrator.ts:584-586, 2763-2782, 490-497; entry-gate-evidence.ts:64-93 and endEntryGateScan read.

## H25 · VERDICT: CONTAINED
value after failure: diag.lastError/lastErrorAt set, errorCount++; isScanning cleared in finally
first reader: none (read only by HTTP diagnostics, server/routes.ts:7170-7178 and 7889-7893)
evidence: server/asset_classes/xstock_spot/scanner.ts:1150-1163; routes.ts:7165-7180, 7205-7206, 7878-7895. Symbols not reached in the failed cycle are simply not evaluated. UI code outside server/ and shared/ not searched.

## H26 · VERDICT: CONTAINED
value after failure: checkExitConditions rejects; per-position catch logs and goes to the next position; DB stopLoss not updated
first reader: none
evidence: server/services/active-execution-engine.ts:4445, 4722-4724, 5328-5333. Judgement: TEC in-memory stop may already have advanced; the write-back test at 5329 compares against the DB stop, so it retries next tick.

## H27 · VERDICT: CONTAINED
value after failure: getMoneyHeld failure: function returns void before sizing and dispatch
first reader: none (promise voided at server/asset_classes/xstock_spot/eval-cycle.ts:1444)
evidence: active-dispatch.ts:274-301 read.

## H28 · VERDICT: CONTAINED
value after failure: friction-coverage shadow archive row not written
first reader: none (logs only)
evidence: server/services/active-execution-engine.ts:2930-2967; callers 8273, 8422.

## H29 · VERDICT: IDENTICAL
value after failure: outcomeFeedbackStore.updateEma not applied for this close; EMA unchanged
first reader: signal evaluation reading the outcome-feedback store (server/core/metrics/outcome-feedback-store.ts)
non-error producers of the same value: closes that skip updateEma by design: learn-excluded (flatten) or no regimeAtOpen (server/services/active-execution-engine.ts:6720-6780)
evidence: server/services/active-execution-engine.ts:6720-6786. server/core/metrics/outcome-feedback-store.ts:279-298, 312-387: persistence self-catches, so a throw leaves the EMA unchanged (it comes from a step before the set at :373). Claim "continuation is the success path" hides that the update is skipped. Judgement: IDENTICAL compares with a deliberate skip, not with a successful update.

## H30 · VERDICT: CONTAINED
value after failure: dispatchXstockActiveSignal resolves void; _dispatchErrors++ and a log line
first reader: none (promise voided at server/asset_classes/xstock_spot/eval-cycle.ts:1444; _dispatchErrors is served only by the diagnostics GET server/routes.ts:13340-13350)
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:59-64, 160-303 read. The terminus cited (224) is the raiseColdTickFillAlert call, which self-catches (100-115); either way nothing is consumed.

## H31 · VERDICT: CONTAINED
value after failure: entry-cost warning alert not raised; void
first reader: none (logs only)
evidence: server/services/active-execution-engine.ts:3049-3072, 6237.

## H32 · VERDICT: DIFFERS
value after failure: open path: a throw inside executeSimulatedTrade is caught by processSignal and returns {opened:false, stage:'OTHER', reason:'processSignal error: ...'}
first reader: classifyOpenOutcome at server/services/active-execution-engine.ts:7422 (server/services/promotion-outcome-class.ts:152-158), then finalizePromotion (7428) and the durable attempt row (7437)
evidence: server/services/active-execution-engine.ts:7384-7393, 7420-7437, 7844-7856, 9503-9516; expectancy.ts:584-613; ready_to_buy_service.ts:2397-2422, 2512, 2525-2527, 2608; crypto-birth-levels.ts:30-33. The "processSignal error:" reason is failure-only. Other arms: rank stamp leaves rankAtPromote absent, same as value==null at 7387 (IDENTICAL); ranking and shadow arms carry no value. The levelGeometry throw at expectancy.ts:586 is unreachable (levelGeometryOf returns only mid/sided); only config-getter throws (599-613) remain.

## H33 · VERDICT: IDENTICAL
value after failure: evaluateSymbol arm: returns the still-empty signals array. Other arms: eval-cycle counters.errors++; pattern loop patternEvalErrors++; vts-runner skips the pair
first reader: the caller loop server/services/signal-orchestrator.ts:2455-2457 (length added to a stat, zero iterations); other arms none
non-error producers of the same value: early returns of [] at server/services/signal-orchestrator.ts:2812, 2823, 2860
evidence: server/services/signal-orchestrator.ts:2585, 2800-2860, 2889, 2948, 3781-3793; eval-cycle.ts:415-421; vts-runner.ts:1676-1680, 5875, 6121, 6394-6396 read. The claim's premise of a partial list is wrong for computeContext: its only orchestrator calls are 2585 and 2889, and 2889 precedes every push.

## H34 · VERDICT: UNREACHABLE
value after failure: no value: the throw cannot occur from any caller
first reader: n/a
evidence: server/core/trading/exit-trigger.ts:69-101 (throws only for an unarmed xStock with a bad armOff, :81); paper caller server/services/active-execution-engine.ts:3488-3490, 3629-3670, 4469-4470: armOff is always guard_off or spread_blown_off when unarmed (knobs_missing continues at 3636-3637); VTS callers server/services/vts-runner.ts:4115, 4921 pass armed:true. Judgement: relies on _bs.ok false reasons other than knobs_missing falling through to 3647.

## H35 · VERDICT: CONTAINED
value after failure: TEC_PE_MISSING_ASSET_CLASS throw leaves checkExitConditions; per-position catch logs, next position
first reader: none
evidence: server/services/active-execution-engine.ts:4445, 4722-4724, 5030-5036.

## H36 · VERDICT: CONTAINED
value after failure: getMoneyHeld failure: function returns void before sizing and dispatch
first reader: none (promise voided at server/asset_classes/xstock_spot/eval-cycle.ts:1444)
evidence: active-dispatch.ts:274-301 read.

## H37 · VERDICT: CONTAINED
value after failure: scanOutcome='money_held_unavailable'; evaluateMarket returns void
first reader: none (the outcome goes only into the scan_end stdout log line; callers take no value)
evidence: server/services/signal-orchestrator.ts:2399-2410, 2781, 490-497; entry-gate-evidence.ts:64-93 read. Judgement: the failure-only marker is a log line only.

## H38 · VERDICT: CONTAINED
value after failure: the rest of this symbol's loop body is abandoned; log only; loop continues
first reader: none
evidence: server/services/signal-orchestrator.ts:2431-2527 read.

## H39 · VERDICT: CONTAINED
value after failure: scanOutcome='error'; evaluateMarket returns void; this.stats not reassigned
first reader: none (scanOutcome goes only to endEntryGateScan, server/services/signal-orchestrator.ts:2781, which emits a stdout log line; no orchestrator getStats caller found under server/)
evidence: server/services/signal-orchestrator.ts:584-586, 2763-2782, 490-497; entry-gate-evidence.ts:64-93 and endEntryGateScan read.

## H40 · VERDICT: CONTAINED
value after failure: _recordPriceSkip self-catches and returns void; caller proceeds as usual
first reader: none
evidence: server/services/active-execution-engine.ts:3779-3784, 4722-4724.

## H41 · VERDICT: CONTAINED
value after failure: book-state yield alert not raised; event recording and refusal proceed
first reader: none (logs only)
evidence: server/services/active-execution-engine.ts:3710-3733, 3779-3784.

## H42 · VERDICT: CONTAINED
value after failure: _ladderFlushIfDue self-catches: acc.lastFlushAtMs/walksSinceFlush not reset, so flush is retried; position.metadata already merged in memory
first reader: the flush-due test on the next walk (retained state, not a value made by the failure)
evidence: server/services/active-execution-engine.ts:1734-1758, 4376-4387. Judgement: could be argued IDENTICAL (counters equal the not-yet-flushed state). Claim "dropped" omits the retry state. Payload is ladder diagnostics.

## H43 · VERDICT: IDENTICAL
value after failure: buildSizedSignalForStrategy returns null (not queued); post-SQE funnel counter position_cap_<why> ticks
first reader: caller presence test server/services/signal-orchestrator.ts:3148 (if sizedSignal push); buildObservedSizedSignal outcome server/services/signal-orchestrator.ts:620 (log-line evidence)
non-error producers of the same value: cap reached: server/services/signal-orchestrator.ts:1536-1540 returns null
evidence: server/services/signal-orchestrator.ts:1523-1550, 612-627, 3146-3148 read. The null is consumed by a test, so "skipped by caller" is a consumption. The distinct counter label is an in-memory funnel count (display).

## H44 · VERDICT: CONTAINED
value after failure: the callback self-catches and resolves; signalsForwarded++ happens either way (hybrid call ignores the result)
first reader: none
evidence: server/services/signal-orchestrator.ts:2483-2486, 2516-2519; server/services/active-portfolio-manager.ts:236-240 (logs only); server/services/trading-engine.ts:290-301 and its processSignal catch (returns null, records a telemetry trade_error). The 2525 catch is not reached by the callback. The legacy TradingEngine arm was judged from the project record (runs in neither mode).

## H45 · VERDICT: CONTAINED
value after failure: GUARDRAIL_BLOCK log write lost; GUARDRAIL_BLOCK outcome returned regardless
first reader: none
evidence: server/services/active-execution-engine.ts:7744-7759.

## H46 · VERDICT: UNREACHABLE
value after failure: no value: maybeYield has no throw path
first reader: n/a
evidence: server/services/scan-yield.ts:61-68 (setImmediate promise, recordYield), scan-stall-instrument.ts:232-235, scanner.ts:910. Judgement: ensureScanStallInstrument is assumed not to throw. The catch at scanner.ts:1156 itself is reachable by other throws and is diagnostics-only (see H10).

## H47 · VERDICT: CONTAINED
value after failure: aj19b logClose diagnostic not recorded
first reader: none (logs only)
evidence: server/services/active-execution-engine.ts:6858-6872.

## H48 · VERDICT: CONTAINED
value after failure: aj19b logOpen diagnostic not recorded
first reader: none
evidence: server/services/active-execution-engine.ts:9041; server/services/aj19b-lifecycle-diagnostic.ts (disabled by default, in-memory). Judgement.

## H49 · VERDICT: CONTAINED
value after failure: balance reconciliation diagnostic lost; void
first reader: none
evidence: server/services/active-execution-engine.ts:6928-6941; server/services/c5-financial-diagnostics.ts:130-142 (console only, returns void).

## H50 · VERDICT: CONTAINED
value after failure: _refuseLevelAtFill: refusal archive row not written; the helper still returns opened:false
first reader: none for the lost row (catch logs only)
evidence: server/services/active-execution-engine.ts:2970-2986 read. The returned opened:false is the same whether the archive succeeds or not.

## H51 · VERDICT: CONTAINED
value after failure: the rest of this symbol's loop body is abandoned; log only; loop continues
first reader: none
evidence: server/services/signal-orchestrator.ts:2431-2527 read.

## H52 · VERDICT: DIFFERS
value after failure: the loser's closed_trades record stays in the database with closed_at null
first reader: storage.findOpenTradeRecord (server/storage.ts:4203-4216) at close: the winner's record plus the orphan give status many, and the close is refused (server/services/active-execution-engine.ts:6212-6217)
evidence: server/services/active-execution-engine.ts:8928-8940; storage.ts:4203-4216. An orphan open record exists only when the delete fails. Claim "dropped" is wrong. The paper balance is unaffected (comment 8928-8931).

## H53 · VERDICT: CONTAINED
value after failure: evalFailures counter for the mode incremented; void
first reader: none (getDailyLossEvalStats, server/services/daily-loss-budget.ts:237, has no caller under server/)
evidence: daily-loss-budget.ts:232-239, 330-347, 382-385, 260-295. The cited terminus 347 is the return after the kill-failed alert; fireAlert self-catches, so its own failures never reach 382.

## H54 · VERDICT: CONTAINED
value after failure: pair-correlation ablation record not emitted
first reader: none (warn only)
evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1415-1437.

## H55 · VERDICT: CONTAINED
value after failure: the callback self-catches and resolves; signalsForwarded++ happens either way (hybrid call ignores the result)
first reader: none
evidence: server/services/signal-orchestrator.ts:2483-2486, 2516-2519; server/services/active-portfolio-manager.ts:236-240 (logs only); server/services/trading-engine.ts:290-301 and its processSignal catch (returns null, records a telemetry trade_error). The 2525 catch is not reached by the callback. The legacy TradingEngine arm was judged from the project record (runs in neither mode).

## H56 · VERDICT: CONTAINED
value after failure: the helper's alert is not raised; the helper returns void and the site returns as it does when the alert succeeds
first reader: none from the handler (void)
evidence: server/services/active-execution-engine.ts:3104-3125, 6212-6217, 2381-2450 and server/services/active-portfolio-manager.ts:456-468 read. Judgement: forceClosePosition returns success:true for any resolved closePosition (2438-2440), but that does not depend on whether the alert raised.

## H57 · VERDICT: CONTAINED
value after failure: trading signal row not marked consumed
first reader: none (storage.saveTradingSignal/getTradingSignals have no caller under server/ outside storage.ts)
evidence: server/services/active-execution-engine.ts:9072; server/storage.ts:1607, 1633, 1716-1734. Judgement: client and other packages not searched.

## H58 · VERDICT: IDENTICAL
value after failure: outcomeFeedbackStore.updateEma not applied for this close; EMA unchanged
first reader: signal evaluation reading the outcome-feedback store (server/core/metrics/outcome-feedback-store.ts)
non-error producers of the same value: closes that skip updateEma by design: learn-excluded (flatten) or no regimeAtOpen (server/services/active-execution-engine.ts:6720-6780)
evidence: server/services/active-execution-engine.ts:6720-6786. server/core/metrics/outcome-feedback-store.ts:279-298, 312-387: persistence self-catches, so a throw leaves the EMA unchanged (it comes from a step before the set at :373). Claim "continuation is the success path" hides that the update is skipped. Judgement: IDENTICAL compares with a deliberate skip, not with a successful update.

## H59 · VERDICT: CONTAINED
value after failure: book-state yield alert not raised; event recording and refusal proceed
first reader: none (logs only)
evidence: server/services/active-execution-engine.ts:3710-3733, 3779-3784.

## H60 · VERDICT: DIFFERS
value after failure: trailing state for the closed position is not cleared (stays in the map; on an import failure the TRAILING_TAKE moonbag counter is also not decremented)
first reader: the concurrent-moonbag cap test server/services/trailing-exit-controller.ts:540 and state persistence
evidence: server/services/active-execution-engine.ts:6796-6806; trailing-exit-controller.ts:540, 1644-1661. A stale state or raised counter for a closed trade is produced by no success path. Judgement: reachability is narrow (failed import of an already loaded module, or a non-number currentStopPrice at :1657, which throws after the decrement but before the delete at :1659). I did not check for an orphan-state sweep. Claim "dropped/success path" is wrong.

## H61 · VERDICT: CONTAINED
value after failure: pair-exclusivity archive row not written; return null follows
first reader: none for the lost row
evidence: server/core/rtb/ready_to_buy_service.ts:2846-2853.

## H62 · VERDICT: CONTAINED
value after failure: pass ends with no claim returned; no finalize or attempt row for this candidate; finally releases the latch
first reader: none (error not passed on)
evidence: server/services/active-execution-engine.ts:7398-7400, 7486-7500. Judgement: if promoteSignal committed the claim server-side and only the response was lost, the row stays held; that is not decidable from this code.

## H63 · VERDICT: CONTAINED
value after failure: promotion attempt row not written; recordPromotionAuditLost counter incremented
first reader: none (counter exposed only via GET /api/diagnostics/rtb-metrics)
evidence: server/services/active-execution-engine.ts:566-590; server/services/rtb-metrics-service.ts:264-266, 593, 616. Judgement: the durable audit row is missing; no decision reads it in the sites checked.

## H64 · VERDICT: CONTAINED
value after failure: refusal arm returns void; thrown arm _dispatchErrors++ and log
first reader: none (voided at eval-cycle.ts:1444)
evidence: active-dispatch.ts:274-301.

## H65 · VERDICT: CONTAINED
value after failure: no pattern signal for this symbol; local patternEvalErrors++; where evaluations were planned, pattern_error / upstream_error records are emitted
first reader: none (patternEvalErrors reaches only the log line server/services/signal-orchestrator.ts:2761; the evidence records are stdout log lines, server/core/observability/entry-gate-evidence.ts:64-85)
evidence: server/services/signal-orchestrator.ts:2544-2546, 2604-2672, 2746-2761; entry-gate-evidence.ts:64-101, 267-302 read. Claim omits the [B-ENTRY-GATE-D] records (emitted only when ENTRY_GATE_EVIDENCE_WINDOWS_UTC is set, :39). Judgement: a log line, not a durable write under this task's definition; any offline parser outside server/ and shared/ was not searched.

## H66 · VERDICT: CONTAINED
value after failure: per-position catch logs; monitoring moves to the next position
first reader: none
evidence: server/services/active-execution-engine.ts:4722-4724, 4728-4752. Judgement: state written before the throw inside the try belongs to other handlers.

## H67 · VERDICT: IDENTICAL
value after failure: buildSizedSignalForStrategy returns null (not queued); post-SQE funnel counter position_cap_<why> ticks
first reader: caller presence test server/services/signal-orchestrator.ts:3148 (if sizedSignal push); buildObservedSizedSignal outcome server/services/signal-orchestrator.ts:620 (log-line evidence)
non-error producers of the same value: cap reached: server/services/signal-orchestrator.ts:1536-1540 returns null
evidence: server/services/signal-orchestrator.ts:1523-1550, 612-627, 3146-3148 read. The null is consumed by a test, so "skipped by caller" is a consumption. The distinct counter label is an in-memory funnel count (display).

## H68 · VERDICT: CONTAINED
value after failure: dispatchXstockActiveSignal resolves void; _dispatchErrors++ and a log line
first reader: none (promise voided at server/asset_classes/xstock_spot/eval-cycle.ts:1444; _dispatchErrors is served only by the diagnostics GET server/routes.ts:13340-13350)
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:59-64, 160-303 read.

## H69 · VERDICT: CONTAINED
value after failure: ladderErrors++ and log
first reader: none (ladderErrors is read only in the EVAL_EXIT log line, server/services/active-execution-engine.ts:4728)
evidence: server/services/active-execution-engine.ts:3433, 4382-4387, 4728.

## H70 · VERDICT: DIFFERS
value after failure: S arm: evaluateSymbol returns a partial signals list that has not passed the NetEV filter at signal-orchestrator.ts:3755-3778. P arm: empty list
first reader: validation test server/services/signal-orchestrator.ts:2457-2459, then onSignalCallback/forward count
evidence: server/services/signal-orchestrator.ts:2431-2527, 2800, 3148, 3732-3793. The named handler is wrong for the S arm: a throw inside evaluateSymbol is caught at 3781, never at 2525; the 2525 catch on its own is CONTAINED. Judgement on DIFFERS: only a failure can return a signal with netEV<=0; in paper the downstream callback only logs (active-portfolio-manager.ts:236-240), so the practical effect is nil (queueing already happened inside the build).

## H71 · VERDICT: CONTAINED
value after failure: scanOutcome='money_held_unavailable'; evaluateMarket returns void
first reader: none (the outcome goes only into the scan_end stdout log line; callers take no value)
evidence: server/services/signal-orchestrator.ts:2399-2410, 2781, 490-497; entry-gate-evidence.ts:64-93 read. Judgement: the failure-only marker is a log line only.

## H72 · VERDICT: CONTAINED
value after failure: per-position catch logs; monitoring moves to the next position
first reader: none
evidence: server/services/active-execution-engine.ts:4722-4724, 4728-4752. A failed closePosition may leave partial durable state, but the handler itself passes nothing on.

## H73 · VERDICT: CONTAINED
value after failure: outage arm: _recordPriceSkip self-catches; returns null either way
first reader: none from the handler
evidence: server/services/active-execution-engine.ts:5070-5095.

## H74 · VERDICT: CONTAINED
value after failure: no pattern signal for this symbol; local patternEvalErrors++; where evaluations were planned, pattern_error / upstream_error records are emitted
first reader: none (patternEvalErrors reaches only the log line server/services/signal-orchestrator.ts:2761; the evidence records are stdout log lines, server/core/observability/entry-gate-evidence.ts:64-85)
evidence: server/services/signal-orchestrator.ts:2544-2546, 2604-2672, 2746-2761; entry-gate-evidence.ts:64-101, 267-302 read. Claim omits the [B-ENTRY-GATE-D] records (emitted only when ENTRY_GATE_EVIDENCE_WINDOWS_UTC is set, :39). Judgement: a log line, not a durable write under this task's definition; any offline parser outside server/ and shared/ was not searched.

## H75 · VERDICT: CONTAINED
value after failure: getMoneyHeld failure: function returns void before sizing and dispatch
first reader: none (promise voided at server/asset_classes/xstock_spot/eval-cycle.ts:1444)
evidence: active-dispatch.ts:274-301 read.

## H76 · VERDICT: DIFFERS
value after failure: refresh arm: row pushed to bulkDeletes, droppedError++. evaluateSymbol arm: throw reaches the catch at signal-orchestrator.ts:3781 and a partial unfiltered list is returned. Pattern/xStock arms: counters and logs
first reader: durable delete ready_to_buy_service.ts:1436-1439; validation test signal-orchestrator.ts:2459
evidence: ready_to_buy_service.ts:1299-1343, 1408-1446; signal-orchestrator.ts:1388-1392, 3755-3793, 2457-2459; active-dispatch.ts:298-301. Worst arm decides. Refresh delete alone is IDENTICAL to the SQE-failure delete (ready_to_buy_service.ts:1342), although no B1 refusal archive row is written; evaluateSymbol arm DIFFERS on the same judgement as H70.

## H77 · VERDICT: CONTAINED
value after failure: _refuseLevelAtFill: refusal archive row not written; the helper still returns opened:false
first reader: none for the lost row (catch logs only)
evidence: server/services/active-execution-engine.ts:2970-2986 read. The returned opened:false is the same whether the archive succeeds or not.

## H78 · VERDICT: DIFFERS
value after failure: active_open_positions row not deleted (deleteError set, deleteSuccessful false) after the close record was written
first reader: next monitor cycle reads the remaining position; its close finds no open trade record and is refused with a critical alert (server/services/active-execution-engine.ts:3040-3048, 3104-3121, 6212-6217). logClose counts it failed (aj19b-lifecycle-diagnostic.ts)
evidence: server/services/active-execution-engine.ts:6806-6837, 6858. A failure-only state: a successful or guarded close reports deleteSuccessful true. Claim "in-memory diagnostic list" is wrong.

## H79 · VERDICT: CONTAINED
value after failure: admitted-signal archive row not written; flow continues
first reader: none (warn only)
evidence: server/services/signal-orchestrator.ts:2186-2227.

## H80 · VERDICT: CONTAINED
value after failure: scanMode returns null
first reader: none (the clock-path race value and the initial-scan await discard it)
evidence: server/services/fx5-scanner.ts:581-592, 621, 654-661, 1805-1808; scanMode callers in that file are 581, 586, 621.

## H81 · VERDICT: CONTAINED
value after failure: ENTRY_WINDOW archive row not written
first reader: none (logs only)
evidence: server/services/active-execution-engine.ts:8464-8478.

## H82 · VERDICT: DIFFERS
value after failure: evaluateSymbol arm: partial signals list, unfiltered by NetEV. Pattern arm: error counter/log. xStock arm: _dispatchErrors++
first reader: validation test server/services/signal-orchestrator.ts:2457-2459
evidence: signal-orchestrator.ts:2746-2761, 3148, 3732-3793, 2455-2486; active-dispatch.ts:298-301. Judgement, same as H70: only a failure returns signals that skipped the filter at 3767; paper effect of the list is log and stats only. A throw before the first push returns [] (IDENTICAL).

## H83 · VERDICT: DIFFERS
value after failure: trailing state for the closed position is not cleared (stays in the map; on an import failure the TRAILING_TAKE moonbag counter is also not decremented)
first reader: the concurrent-moonbag cap test server/services/trailing-exit-controller.ts:540 and state persistence
evidence: server/services/active-execution-engine.ts:6796-6806; trailing-exit-controller.ts:540, 1644-1661. A stale state or raised counter for a closed trade is produced by no success path. Judgement: reachability is narrow (failed import of an already loaded module, or a non-number currentStopPrice at :1657, which throws after the decrement but before the delete at :1659). I did not check for an orphan-state sweep. Claim "dropped/success path" is wrong.

## H84 · VERDICT: CONTAINED
value after failure: dispatchXstockActiveSignal resolves void; _dispatchErrors++ and a log line
first reader: none (promise voided at server/asset_classes/xstock_spot/eval-cycle.ts:1444; _dispatchErrors is served only by the diagnostics GET server/routes.ts:13340-13350)
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:59-64, 160-303 read.

## H85 · VERDICT: IDENTICAL
value after failure: no value; control falls through and the promotion continues
first reader: the fall-through after the AMR re-check at server/services/active-execution-engine.ts:7250-7272 (the candidate proceeds to claim at :7399)
non-error producers of the same value: gate.allowed true (server/services/active-execution-engine.ts:7250-7272), e.g. amr-gates.ts:114-115 (disabled) and :142
evidence: server/services/active-execution-engine.ts:7250-7272; server/services/amr-gates.ts:107-145.

## H86 · VERDICT: CONTAINED
value after failure: aj19b logClose diagnostic not recorded
first reader: none (logs only)
evidence: server/services/active-execution-engine.ts:6858-6872.

## H87 · VERDICT: CONTAINED
value after failure: _refuseFillEconomics: refusal archive row not written; the helper still returns opened:false
first reader: none for the lost row (catch logs only)
evidence: server/services/active-execution-engine.ts:2989-3004 read. The returned opened:false is the same whether the archive succeeds or not.

## H88 · VERDICT: CONTAINED
value after failure: dispatchXstockActiveSignal resolves void; _dispatchErrors++ and a log line
first reader: none (promise voided at server/asset_classes/xstock_spot/eval-cycle.ts:1444; _dispatchErrors is served only by the diagnostics GET server/routes.ts:13340-13350)
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:59-64, 160-303 read. The cited terminus 227 is the raiseStaleFillAlert call, which self-catches (119-133).

## H89 · VERDICT: CONTAINED
value after failure: _recordPriceSkip self-catches and returns void; caller proceeds as usual
first reader: none
evidence: server/services/active-execution-engine.ts:3540, 4722-4724.

## H90 · VERDICT: DIFFERS
value after failure: forceClosePosition: committed gives {success:true, committed, closeReason} as on success; not committed gives {success:false, error}. Exit-loop arm: logged. Outage arm: hit kept in outageHits
first reader: server/services/active-portfolio-manager.ts:457-462 (guarded: readPaperXstockFlattenOutcome with the error; otherwise status failed)
evidence: server/services/active-execution-engine.ts:2409-2450, 4722-4724, 5744-5760, 6442; active-portfolio-manager.ts:456-468. success:false is produced only by the catch (2447-2449), so the not-committed arm is failure-only. Committed arm IDENTICAL; exit arm CONTAINED; outage arm leaves the same retained hit as the still-open path (5749-5751).
