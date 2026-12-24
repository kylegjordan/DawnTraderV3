# Pass-2 class N verdicts, pin101m (8c8b46bf6); every path:line is from that checkout

Counts: total 85 arms
- IDENTICAL: 16
- DIFFERS: 17
- CONTAINED: 51
- UNREACHABLE: 1
- UNSETTLED: 0

## G01.a · VERDICT: IDENTICAL
value after failure: only the warning alert row is missing; the close goes on with unchanged values (server/services/active-execution-engine.ts:3069-3071)
first reader: continuation to the trade-log write (server/services/active-execution-engine.ts:6655); the failed alert is not consumed
non-error producers of the same value: server/services/active-execution-engine.ts:6635 (when _fromRecord is empty no alert is raised); the trade-log row has the same columns as a successful run
evidence: server/services/active-execution-engine.ts:3048-3072, 6306-6340, 6600-6680

## G01.b · VERDICT: IDENTICAL
value after failure: the exit-decision archive row is missing; the close goes on (AEE catch after the archive block)
first reader: trade-log write (server/services/active-execution-engine.ts:6655); nothing from the failed archive is consumed
non-error producers of the same value: trade-log row is byte-identical to a successful run. Note: a reader of the archive table also sees no row on the learning-fenced / unclassifiable skips (fallback arms)
evidence: server/services/active-execution-engine.ts:6306-6420, 6600-6680

## G01.c · VERDICT: IDENTICAL
value after failure: {success:true, committed:true, closeReason} (server/services/active-execution-engine.ts:2447-2448)
first reader: server/services/active-portfolio-manager.ts:458 (result.committed) for guarded force-close; inside the engine the error is dropped
non-error producers of the same value: server/services/active-execution-engine.ts:2436-2437 (the try's committed return)
evidence: server/services/active-execution-engine.ts:2420-2450, server/services/active-portfolio-manager.ts:456-462

## G01.d · VERDICT: CONTAINED
value after failure: nothing passed on; the error is logged and the loop goes to the next position
first reader: none (server/services/active-execution-engine.ts:4722-4723)
evidence: server/services/active-execution-engine.ts:4440-4450, 4700-4725

## G01.e · VERDICT: DIFFERS
value after failure: the hit stays in outageHits (not deleted, not added to settled), and is re-written to the outage file (server/services/active-execution-engine.ts:5752-5761)
first reader: server/services/active-execution-engine.ts:5753 (error class test), then the outage-copy write (server/services/active-execution-engine.ts:5761)
evidence: server/services/active-execution-engine.ts:5700-5762. Identical only with a refusal/failure arm: server/services/active-execution-engine.ts:5747-5749 (close refused, hit kept held) or the original capture during an outage

## G01.f · VERDICT: CONTAINED
value after failure: nothing passed on; the error is logged and the loop goes to the next position
first reader: none (server/services/active-execution-engine.ts:4722-4723)
evidence: server/services/active-execution-engine.ts:4440-4450, 4700-4725

## G01.g · VERDICT: DIFFERS
value after failure: the hit stays in outageHits (not deleted, not added to settled), and is re-written to the outage file (server/services/active-execution-engine.ts:5752-5761)
first reader: server/services/active-execution-engine.ts:5753 (error class test), then the outage-copy write (server/services/active-execution-engine.ts:5761)
evidence: server/services/active-execution-engine.ts:5700-5762. Identical only with a refusal/failure arm: server/services/active-execution-engine.ts:5747-5749 (close refused, hit kept held) or the original capture during an outage

## G01.h · VERDICT: IDENTICAL
value after failure: {success:true, committed:true, closeReason} (server/services/active-execution-engine.ts:2447-2448)
first reader: server/services/active-portfolio-manager.ts:458 (result.committed) for guarded force-close; inside the engine the error is dropped
non-error producers of the same value: server/services/active-execution-engine.ts:2436-2437 (the try's committed return)
evidence: server/services/active-execution-engine.ts:2420-2450, server/services/active-portfolio-manager.ts:456-462

## G01.i · VERDICT: CONTAINED
value after failure: nothing passed on; the error is logged and the loop goes to the next position
first reader: none (server/services/active-execution-engine.ts:4722-4723)
evidence: server/services/active-execution-engine.ts:4440-4450, 4700-4725

## G01.j · VERDICT: DIFFERS
value after failure: the hit stays in outageHits (not deleted, not added to settled), and is re-written to the outage file (server/services/active-execution-engine.ts:5752-5761)
first reader: server/services/active-execution-engine.ts:5753 (error class test), then the outage-copy write (server/services/active-execution-engine.ts:5761)
evidence: server/services/active-execution-engine.ts:5700-5762. Identical only with a refusal/failure arm: server/services/active-execution-engine.ts:5747-5749 (close refused, hit kept held) or the original capture during an outage

## G02.a · VERDICT: CONTAINED
value after failure: counters.errors incremented, returns void (server/asset_classes/xstock_spot/eval-cycle.ts:1496-1498)
first reader: none (counter and log only)
evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1440-1500, server/asset_classes/xstock_spot/scanner.ts:1005-1030

## G03.a · VERDICT: DIFFERS
value after failure: _b82RatioStamp stays {} so the three balance-ratio columns are NULL (server/services/active-execution-engine.ts:8659, 8670-8671)
first reader: createClosedTrade (server/services/active-execution-engine.ts:8682) and the open-position row
evidence: server/services/active-execution-engine.ts:8650-8682, server/services/portfolio-anchor-service.ts:81-96. Identical only with a missing-data/fallback arm: server/services/portfolio-anchor-service.ts:85 (no anchor state or balance <= 0), server/services/portfolio-anchor-service.ts:92 (no anchor event, the "legacy-continue" state), server/services/portfolio-anchor-service.ts:94 (bad anchor balance). Judgment call: that arm returns without error, but it is a missing-setup state, not normal setup

## G03.b · VERDICT: DIFFERS
value after failure: _b82RatioStamp stays {} so the three balance-ratio columns are NULL (server/services/active-execution-engine.ts:8659, 8670-8671)
first reader: createClosedTrade (server/services/active-execution-engine.ts:8682) and the open-position row
evidence: server/services/active-execution-engine.ts:8650-8682, server/services/portfolio-anchor-service.ts:81-96. Identical only with a missing-data/fallback arm: server/services/portfolio-anchor-service.ts:85 (no anchor state or balance <= 0), server/services/portfolio-anchor-service.ts:92 (no anchor event, the "legacy-continue" state), server/services/portfolio-anchor-service.ts:94 (bad anchor balance). Judgment call: that arm returns without error, but it is a missing-setup state, not normal setup

## G04.a · VERDICT: IDENTICAL
value after failure: modulatedConfChain unchanged and no b68_3 alternate pushed (server/services/signal-orchestrator.ts:2015-2025)
first reader: emitAblationRecord (server/services/signal-orchestrator.ts:2161)
non-error producers of the same value: server/services/signal-orchestrator.ts:2029 (series_short: ordinary data gate, factor not applied and nothing pushed; only a counter records it); also server/services/signal-orchestrator.ts:1999 (interval_unsupported). server/services/signal-orchestrator.ts:2036 config_null and server/services/signal-orchestrator.ts:2041 symbol_ctx_null give the same value but are missing-data arms
evidence: server/services/signal-orchestrator.ts:1975-2045, 2130-2165; server/services/factor-ablation-emitter.ts:166-192

## G05.a · VERDICT: IDENTICAL
value after failure: no b68_1 factor and no alternate (server/services/signal-orchestrator.ts:2088-2092)
first reader: emitAblationRecord (server/services/signal-orchestrator.ts:2161)
non-error producers of the same value: server/services/signal-orchestrator.ts:2057 false branch (crypto pair with no ohlc attached: silent skip, no factor, no push), successful run
evidence: server/services/signal-orchestrator.ts:2045-2095

## G06.a · VERDICT: IDENTICAL
value after failure: holdingStrategy stays null (server/core/rtb/ready_to_buy_service.ts:2825)
first reader: archiveSignalEval row (server/core/rtb/ready_to_buy_service.ts:2834-2846)
non-error producers of the same value: server/core/rtb/ready_to_buy_service.ts:2824 `.find(...) ?? null` when it misses without throwing: the position closes between hasActivePair and this read (race window; inference, not observed). The other miss cause, the legacy trades-table fall-through (server/storage.ts:1814-1826), is a fallback arm. The code calls a miss an anomaly (server/core/rtb/ready_to_buy_service.ts:2831-2832), so this verdict rests on a narrow path
evidence: server/core/rtb/ready_to_buy_service.ts:2800-2850, server/storage.ts:1789-1827, shared/schema.ts:2141 (strategyName notNull). _lookupFailed only suppresses a log

## G07.a · VERDICT: IDENTICAL
value after failure: cooldown guard skipped; queueing proceeds (server/core/rtb/ready_to_buy_service.ts:2946-2947)
first reader: upsertRtbSignal (server/core/rtb/ready_to_buy_service.ts:3048)
non-error producers of the same value: server/core/rtb/ready_to_buy_service.ts:2939-2944 (no recent stop_hit: falls through to the same upsert); also knob absent or <= 0
evidence: server/core/rtb/ready_to_buy_service.ts:2870-3050

## G08.a · VERDICT: DIFFERS
value after failure: finalizeResult stays null (server/services/active-execution-engine.ts:7431-7432)
first reader: promotion attempt row finalize_result (server/services/active-execution-engine.ts:7437)
evidence: server/services/active-execution-engine.ts:578-660, 7405-7437, server/core/rtb/ready_to_buy_service.ts:1991-2040: a successful finalize always yields a string (String(_fin)); null is failure-only

## G09.a · VERDICT: DIFFERS
value after failure: portfolioValue null on the OPENED audit row (server/services/active-execution-engine.ts:9135-9143)
first reader: promotion attempt row (server/services/active-execution-engine.ts:7437)
evidence: server/services/active-execution-engine.ts:9095-9145. On OPENED rows the initial null (server/services/active-execution-engine.ts:9098) is always overwritten by a successful read; null survives only through this catch or another failure. Other NULLs are on non-OPENED rows, which differ by decision

## G10.a · VERDICT: CONTAINED
value after failure: signals list empty ([]), as at the early exit (server/services/signal-orchestrator.ts:2812)
first reader: none: the loop over it runs zero times (server/services/signal-orchestrator.ts:2457); only a stats add of 0
evidence: server/services/signal-orchestrator.ts:2440-2530, 2810-2812, 3775-3795

## G11.a · VERDICT: CONTAINED
value after failure: signals list empty ([]), as at the early exit (server/services/signal-orchestrator.ts:2812)
first reader: none: the loop over it runs zero times (server/services/signal-orchestrator.ts:2457); only a stats add of 0
evidence: server/services/signal-orchestrator.ts:2440-2530, 2810-2812, 3775-3795

## G12.a · VERDICT: CONTAINED
value after failure: signals list empty ([]), as at the early exit (server/services/signal-orchestrator.ts:2812)
first reader: none: the loop over it runs zero times (server/services/signal-orchestrator.ts:2457); only a stats add of 0
evidence: server/services/signal-orchestrator.ts:2440-2530, 2810-2812, 3775-3795

## G12.b · VERDICT: CONTAINED
value after failure: _dispatchErrors incremented, returns void
first reader: none (server/asset_classes/xstock_spot/active-dispatch.ts:298-301; call is void-ed at server/asset_classes/xstock_spot/eval-cycle.ts:1444)
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:290-303, server/asset_classes/xstock_spot/eval-cycle.ts:1440-1470

## G12.c · VERDICT: CONTAINED
value after failure: patternEvalErrors counted, evaluation evidence recorded, logged
first reader: none beyond the cycle log count (server/services/signal-orchestrator.ts:2761)
evidence: server/services/signal-orchestrator.ts:2740-2765

## G12.d · VERDICT: CONTAINED
value after failure: _dispatchErrors incremented, returns void
first reader: none (server/asset_classes/xstock_spot/active-dispatch.ts:298-301; call is void-ed at server/asset_classes/xstock_spot/eval-cycle.ts:1444)
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:290-303, server/asset_classes/xstock_spot/eval-cycle.ts:1440-1470

## G12.e · VERDICT: CONTAINED
value after failure: signals list empty ([]), as at the early exit (server/services/signal-orchestrator.ts:2812)
first reader: none: the loop over it runs zero times (server/services/signal-orchestrator.ts:2457); only a stats add of 0
evidence: server/services/signal-orchestrator.ts:2440-2530, 2810-2812, 3775-3795

## G12.f · VERDICT: CONTAINED
value after failure: patternEvalErrors counted, evaluation evidence recorded, logged
first reader: none beyond the cycle log count (server/services/signal-orchestrator.ts:2761)
evidence: server/services/signal-orchestrator.ts:2740-2765

## G12.g · VERDICT: CONTAINED
value after failure: _dispatchErrors incremented, returns void
first reader: none (server/asset_classes/xstock_spot/active-dispatch.ts:298-301; call is void-ed at server/asset_classes/xstock_spot/eval-cycle.ts:1444)
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:290-303, server/asset_classes/xstock_spot/eval-cycle.ts:1440-1470

## G12.h · VERDICT: CONTAINED
value after failure: patternEvalErrors counted, evaluation evidence recorded, logged
first reader: none beyond the cycle log count (server/services/signal-orchestrator.ts:2761)
evidence: server/services/signal-orchestrator.ts:2740-2765

## G13.a · VERDICT: IDENTICAL
value after failure: {outcome:'skipped', detail} and the open goes on to the fill (VV: catch at end of validatePaperOrderWithVenue)
first reader: server/services/active-execution-engine.ts:8203 (outcome tested; only "rejected" branches)
non-error producers of the same value: VV validatePaperOrderWithVenue `if (!entry)` return {outcome:'skipped'} (no pair mapping). Per the VV header this is every xStock open by design (that xStocks never resolve is read from the comment, not tested). For crypto the same arm would be a missing-mapping case
evidence: VV (whole file), server/services/active-execution-engine.ts:8195-8211. detail differs but only reaches a log/counter. No durable row records the validate outcome (VV header, #922), so open rows match a venue-accepted run

## G13.b · VERDICT: IDENTICAL
value after failure: {outcome:'skipped', detail} and the open goes on to the fill (VV: catch at end of validatePaperOrderWithVenue)
first reader: server/services/active-execution-engine.ts:8208 (skipped -> recordValidateSkipped, a counter)
non-error producers of the same value: VV validatePaperOrderWithVenue `if (!entry)` return {outcome:'skipped'} (no pair mapping). Per the VV header this is every xStock open by design (that xStocks never resolve is read from the comment, not tested). For crypto the same arm would be a missing-mapping case
evidence: VV (whole file), server/services/active-execution-engine.ts:8195-8211. detail differs but only reaches a log/counter. No durable row records the validate outcome (VV header, #922), so open rows match a venue-accepted run

## G14.a · VERDICT: CONTAINED
value after failure: rejection propagates out of checkExitConditions; nothing passed on
first reader: none: per-position catch logs and drops it (server/services/active-execution-engine.ts:4722-4723)
evidence: server/services/active-execution-engine.ts:4445 (only call site, by grep), 4700-4725

## G14.b · VERDICT: CONTAINED
value after failure: rejection propagates out of checkExitConditions; nothing passed on
first reader: none: per-position catch logs and drops it (server/services/active-execution-engine.ts:4722-4723)
evidence: server/services/active-execution-engine.ts:4445 (only call site, by grep), 4700-4725

## G14.c · VERDICT: CONTAINED
value after failure: rejection propagates out of checkExitConditions; nothing passed on
first reader: none: per-position catch logs and drops it (server/services/active-execution-engine.ts:4722-4723)
evidence: server/services/active-execution-engine.ts:4445 (only call site, by grep), 4700-4725

## G14.d · VERDICT: CONTAINED
value after failure: rejection propagates out of checkExitConditions; nothing passed on
first reader: none: per-position catch logs and drops it (server/services/active-execution-engine.ts:4722-4723)
evidence: server/services/active-execution-engine.ts:4445 (only call site, by grep), 4700-4725

## G14.e · VERDICT: CONTAINED
value after failure: rejection propagates out of checkExitConditions; nothing passed on
first reader: none: per-position catch logs and drops it (server/services/active-execution-engine.ts:4722-4723)
evidence: server/services/active-execution-engine.ts:4445 (only call site, by grep), 4700-4725

## G14.f · VERDICT: CONTAINED
value after failure: rejection propagates out of checkExitConditions; nothing passed on
first reader: none: per-position catch logs and drops it (server/services/active-execution-engine.ts:4722-4723)
evidence: server/services/active-execution-engine.ts:4445 (only call site, by grep), 4700-4725

## G14.g · VERDICT: CONTAINED
value after failure: rejection propagates out of checkExitConditions; nothing passed on
first reader: none: per-position catch logs and drops it (server/services/active-execution-engine.ts:4722-4723)
evidence: server/services/active-execution-engine.ts:4445 (only call site, by grep), 4700-4725

## G14.h · VERDICT: UNREACHABLE
value after failure: the missing-class throw cannot fire
first reader: n/a
evidence: server/services/active-execution-engine.ts:3505-3509 skips (continue) any position whose asValidAssetClass is null; the throw at server/services/active-execution-engine.ts:5028-5035 tests the same predicate on the same position object; checkExitConditions has one call site (server/services/active-execution-engine.ts:4445) in that loop. shared/asset-classes.ts:175-177

## G14.i · VERDICT: CONTAINED
value after failure: rejection propagates out of checkExitConditions; nothing passed on
first reader: none: per-position catch logs and drops it (server/services/active-execution-engine.ts:4722-4723)
evidence: server/services/active-execution-engine.ts:4445 (only call site, by grep), 4700-4725

## G15.a · VERDICT: DIFFERS
value after failure: an error row: eventType 'error', message 'Monitoring cycle error: ...' (server/services/active-execution-engine.ts:2568-2578)
first reader: createActiveTradeLog (server/services/active-execution-engine.ts:2568)
evidence: server/services/active-execution-engine.ts:2555-2583; grep for the message/eventType found only this producer

## G15.b · VERDICT: CONTAINED
value after failure: _outageFallbackPositions returns null and checkOpenPositions returns early (server/services/active-execution-engine.ts:3330)
first reader: none (no exit check, no write this cycle)
evidence: server/services/active-execution-engine.ts:3266-3335

## G15.c · VERDICT: CONTAINED
value after failure: _outageFallbackPositions returns null and checkOpenPositions returns early (server/services/active-execution-engine.ts:3330)
first reader: none (no exit check, no write this cycle)
evidence: server/services/active-execution-engine.ts:3266-3335

## G16.a · VERDICT: CONTAINED
value after failure: cached snapshot and last-success time unchanged; only tecRefreshFailCount and a log (server/services/trailing-exit-controller.ts:317-330)
first reader: none: nothing awaits the raced promise
evidence: server/services/trailing-exit-controller.ts:290-345, 455-492. Note outside the recorded sink: resolveTECConfig keeps serving the stale snapshot to its callers

## G16.b · VERDICT: CONTAINED
value after failure: cached snapshot and last-success time unchanged; only tecRefreshFailCount and a log (server/services/trailing-exit-controller.ts:317-330)
first reader: none: nothing awaits the raced promise
evidence: server/services/trailing-exit-controller.ts:290-345, 455-492. Note outside the recorded sink: resolveTECConfig keeps serving the stale snapshot to its callers

## G16.c · VERDICT: IDENTICAL
value after failure: after the retry succeeds, the same snapshot, expiry, last-success time and fail count 0 are written (server/services/trailing-exit-controller.ts:485-491)
first reader: tecConfigCache write (server/services/trailing-exit-controller.ts:485)
non-error producers of the same value: server/services/trailing-exit-controller.ts:1466 first-attempt success of the same refreshTECConfigForClass call
evidence: server/services/trailing-exit-controller.ts:1462-1490, 455-492. An exhausted or non-transient error rethrows and is not this arm

## G16.d · VERDICT: CONTAINED
value after failure: cached snapshot and last-success time unchanged; only tecRefreshFailCount and a log (server/services/trailing-exit-controller.ts:317-330)
first reader: none: nothing awaits the raced promise
evidence: server/services/trailing-exit-controller.ts:290-345, 455-492. Note outside the recorded sink: resolveTECConfig keeps serving the stale snapshot to its callers

## G16.e · VERDICT: IDENTICAL
value after failure: after the retry succeeds, the same snapshot, expiry, last-success time and fail count 0 are written (server/services/trailing-exit-controller.ts:485-491)
first reader: tecConfigCache write (server/services/trailing-exit-controller.ts:485)
non-error producers of the same value: server/services/trailing-exit-controller.ts:1466 first-attempt success of the same refreshTECConfigForClass call
evidence: server/services/trailing-exit-controller.ts:1462-1490, 455-492. An exhausted or non-transient error rethrows and is not this arm

## G17.a · VERDICT: DIFFERS
value after failure: settings.portfolioValue = null (server/services/guardrail-settings.ts:271-277)
first reader: server/services/active-execution-engine.ts:7170-7173: parseFloat gives NaN -> money_held_unavailable
evidence: server/services/guardrail-settings.ts:251-320, server/services/active-execution-engine.ts:7165-7207. Only the MoneyHeldUnavailable catch produces null. If the pass returns earlier (capacity or empty queue) the value is never read

## G18.a · VERDICT: IDENTICAL
value after failure: {success:true, committed:true, closeReason} (server/services/active-execution-engine.ts:2447-2448)
first reader: server/services/active-portfolio-manager.ts:458 (result.committed) for guarded force-close; inside the engine the error is dropped
non-error producers of the same value: server/services/active-execution-engine.ts:2436-2437 (the try's committed return)
evidence: server/services/active-execution-engine.ts:2420-2450, server/services/active-portfolio-manager.ts:456-462

## G18.b · VERDICT: CONTAINED
value after failure: nothing passed on; the error is logged and the loop goes to the next position
first reader: none (server/services/active-execution-engine.ts:4722-4723)
evidence: server/services/active-execution-engine.ts:4440-4450, 4700-4725

## G18.c · VERDICT: DIFFERS
value after failure: the hit stays in outageHits (not deleted, not added to settled), and is re-written to the outage file (server/services/active-execution-engine.ts:5752-5761)
first reader: server/services/active-execution-engine.ts:5753 (error class test), then the outage-copy write (server/services/active-execution-engine.ts:5761)
evidence: server/services/active-execution-engine.ts:5700-5762. Identical only with a refusal/failure arm: server/services/active-execution-engine.ts:5747-5749 (close refused, hit kept held) or the original capture during an outage

## G19.a · VERDICT: DIFFERS
value after failure: an error row in the trade log (server/services/active-execution-engine.ts:2568-2578)
first reader: createActiveTradeLog (server/services/active-execution-engine.ts:2568)
evidence: server/services/active-execution-engine.ts:2555-2583; only producer of this message (grep)

## G19.b · VERDICT: DIFFERS
value after failure: an error row in the trade log (server/services/active-execution-engine.ts:2568-2578)
first reader: createActiveTradeLog (server/services/active-execution-engine.ts:2568)
evidence: server/services/active-execution-engine.ts:2555-2583; only producer of this message (grep)

## G20.a · VERDICT: CONTAINED
value after failure: error logged; refresh-complete already set true before the call
first reader: none (server/core/rtb/ready_to_buy_service.ts:1492-1497)
evidence: server/core/rtb/ready_to_buy_service.ts:1480-1500, server/core/rtb/tcl_watchdog.ts:181-215

## G20.b · VERDICT: CONTAINED
value after failure: in-memory queueFailureCount and lastQueueFailure (a failure-only marker)
first reader: none that decides (server/core/rtb/ready_to_buy_service.ts:589-599)
evidence: server/services/signal-orchestrator.ts:1793-1795, server/core/rtb/ready_to_buy_service.ts:585-600, 3100-3112. Note: at server/core/rtb/ready_to_buy_service.ts:3112 the row has already been upserted (server/core/rtb/ready_to_buy_service.ts:3048), so the "dropped before insert" log is wrong on this path

## G21.a · VERDICT: CONTAINED
value after failure: counters.errors counted, warn, returns void
first reader: none (server/asset_classes/xstock_spot/eval-cycle.ts:417-420)
evidence: server/asset_classes/xstock_spot/eval-cycle.ts:412-422

## G21.b · VERDICT: CONTAINED
value after failure: patternEvalErrors counted, evaluation evidence recorded, logged
first reader: none beyond the cycle log count (server/services/signal-orchestrator.ts:2761)
evidence: server/services/signal-orchestrator.ts:2740-2765

## G21.c · VERDICT: CONTAINED
value after failure: warn; next pair
first reader: none (server/services/vts-runner.ts:6394-6395)
evidence: server/services/vts-runner.ts:6390-6398

## G21.d · VERDICT: CONTAINED
value after failure: counters.errors counted, warn, returns void
first reader: none (server/asset_classes/xstock_spot/eval-cycle.ts:417-420)
evidence: server/asset_classes/xstock_spot/eval-cycle.ts:412-422

## G21.e · VERDICT: CONTAINED
value after failure: patternEvalErrors counted, evaluation evidence recorded, logged
first reader: none beyond the cycle log count (server/services/signal-orchestrator.ts:2761)
evidence: server/services/signal-orchestrator.ts:2740-2765

## G21.f · VERDICT: CONTAINED
value after failure: warn; next pair
first reader: none (server/services/vts-runner.ts:6394-6395)
evidence: server/services/vts-runner.ts:6390-6398

## G22.a · VERDICT: CONTAINED
value after failure: in-memory evalFailures count and a log; returns void
first reader: none: getDailyLossEvalStats has no caller found (grep over server/, tests excluded)
evidence: server/services/daily-loss-budget.ts:230-239, 378-384. Note: the kill switch simply stays untripped, as after a no-breach verdict; that is outside the recorded sink

## G22.b · VERDICT: CONTAINED
value after failure: in-memory evalFailures count and a log; returns void
first reader: none: getDailyLossEvalStats has no caller found (grep over server/, tests excluded)
evidence: server/services/daily-loss-budget.ts:230-239, 378-384. Note: the kill switch simply stays untripped, as after a no-breach verdict; that is outside the recorded sink

## G23.a · VERDICT: CONTAINED
value after failure: patternEvalErrors counted, evaluation evidence recorded, logged
first reader: none beyond the cycle log count (server/services/signal-orchestrator.ts:2761)
evidence: server/services/signal-orchestrator.ts:2740-2765

## G23.b · VERDICT: CONTAINED
value after failure: _dispatchErrors incremented, returns void
first reader: none (server/asset_classes/xstock_spot/active-dispatch.ts:298-301; call is void-ed at server/asset_classes/xstock_spot/eval-cycle.ts:1444)
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:290-303, server/asset_classes/xstock_spot/eval-cycle.ts:1440-1470

## G23.c · VERDICT: CONTAINED
value after failure: signals list empty ([]), as at the early exit (server/services/signal-orchestrator.ts:2812)
first reader: none: the loop over it runs zero times (server/services/signal-orchestrator.ts:2457); only a stats add of 0
evidence: server/services/signal-orchestrator.ts:2440-2530, 2810-2812, 3775-3795

## G23.d · VERDICT: CONTAINED
value after failure: patternEvalErrors counted, evaluation evidence recorded, logged
first reader: none beyond the cycle log count (server/services/signal-orchestrator.ts:2761)
evidence: server/services/signal-orchestrator.ts:2740-2765

## G23.e · VERDICT: CONTAINED
value after failure: _dispatchErrors incremented, returns void
first reader: none (server/asset_classes/xstock_spot/active-dispatch.ts:298-301; call is void-ed at server/asset_classes/xstock_spot/eval-cycle.ts:1444)
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:290-303, server/asset_classes/xstock_spot/eval-cycle.ts:1440-1470

## G23.f · VERDICT: DIFFERS
value after failure: {finalScoreMin, regimeWeightMin} = mcDefaults (server/core/filters/signal_quality_evaluator.ts:240-246)
first reader: server/core/filters/signal_quality_evaluator.ts:492 -> finalScore shadow test (server/core/filters/signal_quality_evaluator.ts:509) and regimeWeight gate
evidence: server/core/filters/signal_quality_evaluator.ts:198-248, 488-535. Identical only with a fallback arm: server/core/filters/signal_quality_evaluator.ts:244-246 reached with no row, or the per-field fallback at server/core/filters/signal_quality_evaluator.ts:236-237. A stored row could coincidentally hold the same numbers; that depends on DB data I did not read

## G23.g · VERDICT: CONTAINED
value after failure: patternEvalErrors counted, evaluation evidence recorded, logged
first reader: none beyond the cycle log count (server/services/signal-orchestrator.ts:2761)
evidence: server/services/signal-orchestrator.ts:2740-2765

## G23.h · VERDICT: CONTAINED
value after failure: _dispatchErrors incremented, returns void
first reader: none (server/asset_classes/xstock_spot/active-dispatch.ts:298-301; call is void-ed at server/asset_classes/xstock_spot/eval-cycle.ts:1444)
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:290-303, server/asset_classes/xstock_spot/eval-cycle.ts:1440-1470

## G24.a · VERDICT: IDENTICAL
value after failure: latch released: promotionInProgress=false (server/services/active-execution-engine.ts:7492-7497)
first reader: server/services/active-execution-engine.ts:7492 (run-token test in finally)
non-error producers of the same value: the same finally after any successful or early-return pass (server/services/active-execution-engine.ts:7485-7499)
evidence: server/services/active-execution-engine.ts:7480-7500

## G24.b · VERDICT: IDENTICAL
value after failure: claim removed from claimedRows (held=false) (server/core/rtb/ready_to_buy_service.ts:1970-1973)
first reader: server/core/rtb/ready_to_buy_service.ts:1971
non-error producers of the same value: any non-claiming return of promoteSignal such as 'refreshing' or 'unpriced' (server/core/rtb/ready_to_buy_service.ts:1870-1950), and the release after a successful open in finalizePromotion's finally (server/core/rtb/ready_to_buy_service.ts:2041 onward)
evidence: server/core/rtb/ready_to_buy_service.ts:1844-1973, 1991-2041

## G25.a · VERDICT: DIFFERS
value after failure: _takerFeePercent stays NaN, _feeWhy carries the error; trade left open with an alert naming it
first reader: server/services/active-engine-service.ts:502-509 (_cantPrice)
evidence: server/services/active-engine-service.ts:470-520, server/core/math/cost-model.ts:72-100. NaN arises only from the throw (or missing class, a failure arm); the alert text carries the reason

## G26.a · VERDICT: DIFFERS
value after failure: {opened:true, tradeId, audit, postOpenError} (server/services/active-execution-engine.ts:9165, passed through server/services/active-execution-engine.ts:9507)
first reader: server/services/active-execution-engine.ts:7422 classifyOpenOutcome
evidence: server/services/active-execution-engine.ts:9155-9166, 9495-9515, 578-660. postOpenError is set only by the failure and reaches error_text on the attempt row, although the classifier treats it as opened

## G27.a · VERDICT: IDENTICAL
value after failure: pass aborted, latch released in finally
first reader: server/services/active-execution-engine.ts:7492, then rerun test
non-error producers of the same value: the same finally after a normal pass (e.g. nothing promoted). The skipped summary is log-only
evidence: server/services/active-execution-engine.ts:7480-7500, server/core/rtb/ready_to_buy_service.ts:2500-2530

## G27.b · VERDICT: CONTAINED
value after failure: shadow capture rejects into its own .catch: a warn only
first reader: none (server/core/rtb/ready_to_buy_service.ts:2525-2527)
evidence: server/core/rtb/ready_to_buy_service.ts:2520-2530, 2600-2612

## G27.c · VERDICT: DIFFERS
value after failure: rankAtPromote absent from signal.metadata (server/services/active-execution-engine.ts:7391-7393)
first reader: server/services/active-execution-engine.ts:7398 onward; metadata then spread into the persisted row
evidence: server/services/active-execution-engine.ts:7378-7398, server/core/rtb/ready_to_buy_service.ts:2331-2450; grep shows no other reader of rankAtPromote. Identical only with an unpriceable-input fallback: server/core/rtb/ready_to_buy_service.ts:2338 (key -Infinity -> null, from server/core/rtb/ready_to_buy_service.ts:2394-2402 missing entry/stop/target/class)

## G28.a · VERDICT: CONTAINED
value after failure: nothing passed on; loop goes to next position
first reader: none (server/services/active-execution-engine.ts:4722-4723)
evidence: server/services/active-execution-engine.ts:1450-1530, 4095-4180, 4700-4725

## G28.b · VERDICT: DIFFERS
value after failure: REST-fallback catch records an 'upstream_refusal' look with the classified failure reason, then calls _recordPriceSkip again (server/services/active-execution-engine.ts:4166-4175)
first reader: server/services/active-execution-engine.ts:2617 (shouldPersistPaperMakerRefusal), then recordPaperMakerRefusal (server/services/active-execution-engine.ts:2626)
evidence: server/services/active-execution-engine.ts:4095-4180, 2588-2645. Identical only with failure/refusal arms (server/services/active-execution-engine.ts:4118 skip path with the same reason); no successful pricing path writes a refusal look. Dropped if the first call left writePending set (server/services/active-execution-engine.ts:2605)

## G29.a · VERDICT: CONTAINED
value after failure: rtb_error observation and in-memory queue failure count; signal not written
first reader: none that decides (server/core/rtb/ready_to_buy_service.ts:589-599)
evidence: server/services/signal-orchestrator.ts:1793-1795, server/core/rtb/ready_to_buy_service.ts:585-600

## G30.a · VERDICT: CONTAINED
value after failure: nothing passed on; the error is logged and the loop goes to the next position
first reader: none (server/services/active-execution-engine.ts:4722-4723)
evidence: server/services/active-execution-engine.ts:4440-4450, 4700-4725

## G30.b · VERDICT: CONTAINED
value after failure: VTS cycle rejects and is caught and logged
first reader: none (server/services/vts-runner.ts:6486-6489, 6511-6519)
evidence: server/core/trading/exit-trigger.ts:69-95, server/services/vts-runner.ts:6480-6520; call at server/services/vts-runner.ts:4115

## G30.c · VERDICT: CONTAINED
value after failure: shadow resolve error caught and logged
first reader: none (server/services/vts-runner.ts:5621-5625)
evidence: server/services/vts-runner.ts:5618-5628; call at server/services/vts-runner.ts:4921
