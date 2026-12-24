## D01 · VERDICT: SINK CORRECT
value after failure: void from _warnEntryCostFromRecord; the warning alert row is missing; close continues
first reader: none
evidence: server/services/active-execution-engine.ts:3054-3072 (addAlert inside its own try, no flag or state set); server/services/active-execution-engine.ts:6237 return value unused

## D02 · VERDICT: SINK WRONG
value after failure: lastError/lastErrorAt/errorCount set, isScanning cleared; the rest of the cycle is skipped, including publishSnapshot() at scanner.ts:958
first reader: server/services/market-indicators.ts:520 reads the previous xStock DBS snapshot (not marked stale), caches score/category at :548-551; eval-cycle.ts:1295-1296 writes them to VTS rows; amr-weather-report.ts:428-429 reads score and stale flag
evidence: scanner.ts:1150-1164; scanner.ts:958 publishSnapshot inside the same try; directional-bias-store.ts:435-445 returns latestSnapshot unchanged. Applies when the throw is before :958. The cell's 'diagnostic fields only' covers the recorded error, not the skipped publish

## D03 · VERDICT: SINK CORRECT
value after failure: warning; the correlation ablation record for this trade is missing
first reader: none
evidence: eval-cycle.ts:1435-1437 then dispatch at :1444; nothing else reads it

## D04 · VERDICT: SINK WRONG
value after failure: null returned; if the throw is before fx5-scanner.ts:1687, updateCurrentBatch is skipped and the previous scan batch stays in currentBatch
first reader: server/services/vts-runner.ts:3310 (getCurrentScanBatch('paper')) uses the old batch as the VTS pool when it holds 10 or more pairs
evidence: fx5-scanner.ts:1687, :1806-1808, :1844-1845, :1895. The callers do discard the null, but the skipped publish is read. The normal refusal returns leave the same old batch (not judged)

## D05 · VERDICT: SINK CORRECT
value after failure: ENTRY_GEOMETRY archive row missing
first reader: none
evidence: server/services/active-execution-engine.ts:8446-8458; same refusal returned

## D06 · VERDICT: SINK CORRECT
value after failure: AJ19-B close diagnostic record missing
first reader: none (in-memory diagnostic counters only)
evidence: server/services/active-execution-engine.ts:6857-6873; aj19b-lifecycle-diagnostic.ts:241-281

## D07 · VERDICT: SINK CORRECT
value after failure: void; no critical alert row; position kept
first reader: none
evidence: server/services/active-execution-engine.ts:3104-3125 (no flag set, so the next close attempt retries); server/services/active-execution-engine.ts:6215-6216

## D08 · VERDICT: SINK CORRECT
value after failure: void; no critical alert row; position kept
first reader: none reads the missing alert
evidence: server/services/active-execution-engine.ts:3104-3125; server/services/active-execution-engine.ts:6215-6216. forceClosePosition (server/services/active-execution-engine.ts:2381ff) returns success:true with or without the alert, so that follows from the refusal, not from this failure

## D09 · VERDICT: SINK CORRECT
value after failure: ladderErrors++ and a log; this walk is not accumulated
first reader: none (ladderErrors is printed in the EVAL_EXIT log only)
evidence: server/services/active-execution-engine.ts:4375-4388; exit evaluation continues

## D10 · VERDICT: SINK CORRECT
value after failure: FILL_ECONOMICS refusal unchanged; archive row missing
first reader: none
evidence: server/services/active-execution-engine.ts:2990-3006

## D11 · VERDICT: SINK CORRECT
value after failure: counters.errors++; this pair's remaining fan-out skipped
first reader: none beyond diagnostic counters
evidence: eval-cycle.ts:1496-1499; scanner.ts lifetime counters accumulate errors for diagnostics

## D12 · VERDICT: SINK CORRECT
value after failure: 'admitted' archive row missing
first reader: none
evidence: server/services/signal-orchestrator.ts:2175-2226 (the try holds only the archive call)

## D13 · VERDICT: SINK CORRECT
value after failure: TCL duplicate-reject archive row missing
first reader: none
evidence: server/services/active-execution-engine.ts:8530-8565; DUP_POSITION still counted and returned

## D14 · VERDICT: SINK WRONG
value after failure: void; this position is not listed in the standing record (or the merge is lost), but _priceSkipEscalated was already set at :1512
first reader: server/services/active-execution-engine.ts:1511 '!this._priceSkipEscalated.has(position.id)' blocks a re-join or page on later skips (until a venue price or the sweep's clearLatch)
evidence: server/services/active-execution-engine.ts:1511-1539, :1566-1602, :1658, :4180-4182

## D15 · VERDICT: SINK CORRECT
value after failure: unsized-signal alert missing; SIZING_INVALID returned
first reader: none
evidence: server/services/active-execution-engine.ts about 9465-9487; no flag set, so the next unsized signal tries again

## D16 · VERDICT: SINK CORRECT
value after failure: same refusal; archive row missing
first reader: none
evidence: server/services/active-execution-engine.ts:2990-3006

## D17 · VERDICT: SINK CORRECT
value after failure: void; no critical alert row; position kept
first reader: none
evidence: server/services/active-execution-engine.ts:3080-3101; server/services/active-execution-engine.ts:6234-6235. No flag set, retried next attempt. success:true on a forced close does not depend on the alert

## D18 · VERDICT: SINK CORRECT
value after failure: entry-gate 'pattern_error' evidence line, patternEvalErrors++; symbol skipped
first reader: none that decides or persists (evidence goes to stdout lines)
evidence: server/services/signal-orchestrator.ts:2746-2756, :2761; entry-gate-evidence.ts flushEvidence writes stdout only. The sizingContext fields are re-stamped per pattern symbol

## D19 · VERDICT: SINK CORRECT
value after failure: same level refusal; archive row missing
first reader: none
evidence: server/services/active-execution-engine.ts:2972-2988

## D20 · VERDICT: SINK CORRECT
value after failure: void; dispatch skipped with a warning
first reader: none
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:278-282; eval-cycle.ts:1444 voids the promise

## D21 · VERDICT: SINK CORRECT
value after failure: trade_rejected log row missing
first reader: none
evidence: server/services/active-execution-engine.ts:7743-7757; GUARDRAIL_BLOCK outcome still returned

## D22 · VERDICT: SINK CORRECT
value after failure: scanOutcome='error' to the entry-gate log; void
first reader: none
evidence: server/services/signal-orchestrator.ts:2777-2782, :490-496. Skipped hybrid sweep is harmless (findCompatiblePatterns filters by TTL, hybrid-confluence-buffer.ts); skipped this.stats has no decision reader found

## D23 · VERDICT: SINK CORRECT
value after failure: _dispatchErrors++; void
first reader: none beyond the diagnostic count
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:298-302

## D24 · VERDICT: SINK CORRECT
value after failure: log; next symbol
first reader: none
evidence: server/services/signal-orchestrator.ts:2525-2527

## D25 · VERDICT: SINK CORRECT
value after failure: log; this position's remaining checks skipped this tick
first reader: none reads the error; next cycle re-reads the position from the database
evidence: server/services/active-execution-engine.ts:4722-4724. Generic catch: a throw from inside closePosition can leave half-done close state, which this verdict does not judge site by site

## D26 · VERDICT: SINK CORRECT
value after failure: scanOutcome='error'; gate scan ended
first reader: none
evidence: server/services/signal-orchestrator.ts:2777-2782

## D27 · VERDICT: SINK CORRECT
value after failure: void; dispatch skipped
first reader: none
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:278-282; eval-cycle.ts:1444; guardrail-settings.ts:191-227

## D28 · VERDICT: SINK WRONG
value after failure: void; position.metadata was updated in memory but the row write of bookState (the yield) did not happen
first reader: next cycle re-fetches the row and server/services/active-execution-engine.ts:1709 builds on the old bookState; the close carries that copy into the closed row (server/services/active-execution-engine.ts:4271, :6486-6488)
evidence: server/services/active-execution-engine.ts:1703-1720, :3733, :3783. The yield entry is missing from the durable record

## D29 · VERDICT: SINK CORRECT
value after failure: AJ19-B close diagnostic record missing
first reader: none
evidence: server/services/active-execution-engine.ts:6857-6873

## D30 · VERDICT: SINK CORRECT
value after failure: ENTRY_WINDOW archive row missing
first reader: none
evidence: server/services/active-execution-engine.ts:8467-8478

## D31 · VERDICT: SINK CORRECT
value after failure: scanOutcome='money_held_unavailable'; void
first reader: none beyond the entry-gate evidence line
evidence: server/services/signal-orchestrator.ts:2405-2410, :2781

## D32 · VERDICT: SINK CORRECT
value after failure: log; the trading_signals row stays status 'active'
first reader: none that acts on this trade: the only reader found is trading-signals-cleanup.ts:17-21, which expires it by expiresAt
evidence: server/services/active-execution-engine.ts about 9066-9073; storage.ts:1716-1734. getTradingSignals and saveTradingSignal have no callers found outside storage.ts (non-test grep of server/)

## D33 · VERDICT: SINK CORRECT
value after failure: shadow archive row missing; open continues
first reader: none
evidence: server/services/active-execution-engine.ts:2925-2968

## D34 · VERDICT: SINK WRONG
value after failure: log; no alert row and no rail index, but _noTriggerStreak has already been stored at the threshold
first reader: server/services/active-execution-engine.ts:5382 '_ntStreak === NO_TRIGGER_STREAK_ALERT_AT' is false on every later refusal in this streak, so the alert is never retried
evidence: server/services/active-execution-engine.ts:5377, :5382, :5425-5427, :5438 (reset only when a cycle decides). The cell's 'dropped' misses that the one-shot is spent

## D35 · VERDICT: SINK CORRECT
value after failure: patternEvalErrors++ and log; no pattern signal for the symbol
first reader: none
evidence: server/services/signal-orchestrator.ts:2746-2761

## D36 · VERDICT: SINK CORRECT
value after failure: log; next position; position stays pending
first reader: none reads the error; paper crypto and xStock fills commit in one transition, so the next cycle retries from the database
evidence: server/services/active-execution-engine.ts:2652-2870, :4722-4724. Edge case: in the unguarded branch (not paper crypto/xStock) a throw at updateClosedTrade after state='open' was written would leave the entry stamp unwritten for good

## D37 · VERDICT: SINK CORRECT
value after failure: log; no hollow-book alert
first reader: none
evidence: server/services/active-execution-engine.ts:3718-3733; streak was already reset independently, so a later run of hollow ticks raises again

## D38 · VERDICT: SINK CORRECT
value after failure: rethrown to the outer catch; scanOutcome='error'
first reader: none
evidence: server/services/signal-orchestrator.ts:2405-2410, :2777-2782

## D39 · VERDICT: SINK CORRECT
value after failure: void (or rethrow to the dispatch catch)
first reader: none
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:278-282

## D40 · VERDICT: SINK CORRECT
value after failure: void; trip-FAILED alert surfaces lost
first reader: none
evidence: daily-loss-budget.ts:264-295, :338-347: killInProgress was rolled back before the call and this alert sets no flag

## D41 · VERDICT: SINK WRONG
value after failure: void from _recordPriceSkip; on an alert failure _priceSkipEscalated is already set (a knob failure instead changes _knob)
first reader: server/services/active-execution-engine.ts:1511 '!this._priceSkipEscalated.has' suppresses any retry; a knob failure is read at :1508-1511 (_crossed)
evidence: server/services/active-execution-engine.ts:1486-1557, :5092-5096

## D42 · VERDICT: SINK CORRECT
value after failure: void; dispatch never reached
first reader: none
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:278-282; eval-cycle.ts:1444

## D43 · VERDICT: SINK CORRECT
value after failure: void; no critical alert row; close refused
first reader: none
evidence: server/services/active-execution-engine.ts:3104-3125, :5902-5906; retried on the next attempt

## D44 · VERDICT: SINK WRONG
value after failure: log; no price-skip alert, but _priceSkipEscalated was added at :1512 before the raise
first reader: server/services/active-execution-engine.ts:1511 reads the flag on the next skip and does not raise again
evidence: server/services/active-execution-engine.ts:1511-1556, :4180-4182

## D45 · VERDICT: SINK WRONG
value after failure: log; pass abandoned; claim released by promoteSignal's finally; settlePromotionGlobalStreaks is skipped
first reader: server/services/active-execution-engine.ts:7003-7014 on a later pass reads promotionGlobalStreak that was neither ended nor bumped (can affect the 20-pass alert)
evidence: server/services/active-execution-engine.ts:6993-7015, :7399, :7488-7499; ready_to_buy_service.ts:1844-1975. Conditional: matters only if a streak exists or an earlier candidate in this pass recorded a global cause (lost with passGlobalCauses)

## D46 · VERDICT: SINK CORRECT
value after failure: _dispatchErrors++; CRITICAL log; void
first reader: none beyond the diagnostic count
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:298-302; eval-cycle.ts:1444

## D47 · VERDICT: SINK CORRECT
value after failure: exit-decision archive row missing
first reader: none
evidence: server/services/active-execution-engine.ts:6345-6418 (archive is the last statement in its try)

## D48 · VERDICT: SINK CORRECT
value after failure: log; no hollow-book alert; yield event still recorded
first reader: none
evidence: server/services/active-execution-engine.ts:3718-3733

## D49 · VERDICT: SINK CORRECT
value after failure: 'admitted' archive row missing
first reader: none
evidence: server/services/active-execution-engine.ts about 8985-9007

## D50 · VERDICT: SINK CORRECT
value after failure: rethrown to the dispatch catch; count and log
first reader: none beyond the diagnostic count
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:278-302

## D51 · VERDICT: SINK CORRECT
value after failure: count and log; void
first reader: none
evidence: server/asset_classes/xstock_spot/active-dispatch.ts:298-302; eval-cycle.ts:1444

## D52 · VERDICT: SINK CORRECT
value after failure: void; no critical alert row; close refused
first reader: none
evidence: server/services/active-execution-engine.ts:3080-3101, :6234-6235

## D53 · VERDICT: SINK CORRECT
value after failure: log; pass abandoned before any claim; latch released
first reader: none reads the failure
evidence: server/services/active-execution-engine.ts:7110-7112, :7488-7499. Note: the streak settle is also skipped, which leaves promotionGlobalStreak as the no-signals early exit does (server/services/active-execution-engine.ts:7113-7116). See D45 for the case where causes can be lost

## D54 · VERDICT: SINK WRONG
value after failure: lastError/errorCount set; isScanning cleared; publishSnapshot() at scanner.ts:958 skipped when the throw is earlier
first reader: server/services/market-indicators.ts:520 serves the old xStock DBS snapshot as not stale; cached score goes to VTS rows (eval-cycle.ts:1295-1296) and amr-weather-report.ts:428-429
evidence: scanner.ts:958, :1156-1164; directional-bias-store.ts:435-445. Same as D02

## D55 · VERDICT: SINK CORRECT
value after failure: scanOutcome='error'; void
first reader: none
evidence: server/services/signal-orchestrator.ts:2777-2782

## D56 · VERDICT: SINK CORRECT
value after failure: AJ19-B open diagnostic record missing
first reader: none
evidence: server/services/active-execution-engine.ts about 9022-9043

## D57 · VERDICT: SINK CORRECT
value after failure: same level refusal; archive row missing
first reader: none
evidence: server/services/active-execution-engine.ts:2972-2988

## D58 · VERDICT: SINK CORRECT
value after failure: void; balance observation log lost
first reader: none
evidence: c5-financial-diagnostics.ts:81-142 (observes and logs only); server/services/active-execution-engine.ts:6938 then the TRADE_CLOSED emit

## D59 · VERDICT: SINK CORRECT
value after failure: void; audit row lost, counted in rtbMetricsService.recordPromotionAuditLost
first reader: only the diagnostics route (/api/diagnostics/rtb-metrics, per the comment at active-execution-engine.ts:567-570); no decision or durable write found
evidence: server/services/active-execution-engine.ts:578-592. The cell says 'dropped' and omits the counter

## D60 · VERDICT: SINK WRONG
value after failure: log and return; the position is already in _priceSkipEscalated
first reader: server/services/active-execution-engine.ts:1466 '!this._priceSkipEscalated.has(position.id)' blocks every retry of the critical stamp-missing alert
evidence: server/services/active-execution-engine.ts:1465-1482. The flag clears only on the sweep's clearLatch or a venue price (server/services/active-execution-engine.ts:4180-4182)

## D61 · VERDICT: SINK CORRECT
value after failure: warning; pair-exclusivity archive row missing
first reader: none
evidence: ready_to_buy_service.ts:2801-2853; observe + return null follow

## D62 · VERDICT: SINK CORRECT
value after failure: log; next symbol
first reader: none
evidence: server/services/signal-orchestrator.ts:2525-2527

## D63 · VERDICT: SINK CORRECT
value after failure: void return
first reader: none
evidence: server/services/signal-orchestrator.ts:2405-2410, :2781, :490-496

## D64 · VERDICT: SINK CORRECT
value after failure: evidence line, patternEvalErrors++, next symbol
first reader: none
evidence: server/services/signal-orchestrator.ts:2746-2761

