# Pass 3c verdicts (pin 8c8b46bf6)

Convention used: SINK WRONG only where something behaves or persists differently because the failure happened (including a skipped state update that a later reader consumes). A lost alert whose latch/streak is identical to the success case is SINK CORRECT, noted in the evidence.

## S01 · VERDICT: SINK CORRECT
value after failure: the .catch at server/services/fx5-scanner.ts:860-863 puts [] into activeTrades; activePoolCount=0; the scan continues
first reader: none that acts (activePoolCount only goes into scanResult)
evidence: server/services/fx5-scanner.ts:860-876, 1805; callers 581/586/621 discard; stage3 uses activeFilteredPoolEntries.length at 1710, not this value

## S02 · VERDICT: SINK CORRECT
value after failure: evaluateSymbol returns [] (throw at 2808 or at the first push site 3147, before any signals.push)
first reader: none that acts
evidence: server/services/signal-orchestrator.ts:2806-2812, 3147-3148 (first push), 3781-3793. Note: symbolsEvaluated and strategiesRun are still incremented for this symbol; only signalsGenerated gets +0

## S03 · VERDICT: SINK CORRECT
value after failure: onSignalCallback resolves void (paper callback only logs; processSignal catches)
first reader: none
evidence: server/services/signal-orchestrator.ts:2518; server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, 290-301. processSignal's own catch awaits telemetry; I did not check whether that can reject

## S04 · VERDICT: SINK CORRECT
value after failure: one signal-eval shadow archive row absent; void
first reader: none
evidence: server/services/active-execution-engine.ts:2930-2967; calls at 8273, 8422

## S05 · VERDICT: SINK CORRECT
value after failure: boolean dropped; refusal streak already counted; alert row not written
first reader: none that behaves differently because of the failure
evidence: server/services/active-execution-engine.ts:5596-5621, 5990-5991. The strict streak===1 test means the lost alert is not retried in this streak, but the streak is the same whether the alert succeeded or not

## S06 · VERDICT: SINK CORRECT
value after failure: boolean dropped; streak counted; alert row not written
first reader: none that behaves differently because of the failure
evidence: server/services/active-execution-engine.ts:6050-6051, 5590-5665. Same note on no retry as S05

## S07 · VERDICT: SINK CORRECT
value after failure: boolean dropped; streak counted; alert row not written
first reader: none that behaves differently because of the failure
evidence: server/services/active-execution-engine.ts:6077-6078, 5590-5665. Same note as S05

## S08 · VERDICT: SINK CORRECT
value after failure: boolean dropped; streak counted; alert row not written
first reader: none that behaves differently because of the failure
evidence: server/services/active-execution-engine.ts:6101-6102, 5590-5665. Same note as S05

## S09 · VERDICT: SINK CORRECT
value after failure: evalFailures count +1 and a log; no verdict; no budget state changed
first reader: none (getDailyLossEvalStats has no caller; grep of server/ *.ts found only the definition)
evidence: server/services/daily-loss-budget.ts:232-239, 300-385

## S10 · VERDICT: SINK CORRECT
value after failure: the call has nothing that fails in practice (timer check, setImmediate, counter); void
first reader: none
evidence: server/services/scan-yield.ts:61-67; server/asset_classes/xstock_spot/scanner.ts:847, 910

## S11 · VERDICT: SINK CORRECT
value after failure: the call has nothing that fails in practice (timer check, setImmediate, counter); void
first reader: none
evidence: server/services/scan-yield.ts:61-67; server/asset_classes/xstock_spot/scanner.ts:847, 910

## S12 · VERDICT: SINK CORRECT
value after failure: cold-tick alert not written; void; _coldSkips already incremented
first reader: none
evidence: server/asset_classes/xstock_spot/active-dispatch.ts: raiseColdTickFillAlert try/catch and the call followed by return; no flag or dedupe state is set

## S13 · VERDICT: SINK CORRECT
value after failure: void; streak/reason maps updated as normal; position skipped by the following continue
first reader: none from the return value
evidence: server/services/active-execution-engine.ts:1450-1560. An inner alert failure happens after _priceSkipEscalated.add, so there is no retry, but the latch is the same as after success. The standing-record inner failure is judged at S45

## S14 · VERDICT: SINK CORRECT
value after failure: void; streak/reason maps updated as normal; position skipped by the following continue
first reader: none from the return value
evidence: server/services/active-execution-engine.ts:1450-1560. An inner alert failure happens after _priceSkipEscalated.add, so there is no retry, but the latch is the same as after success. The standing-record inner failure is judged at S45

## S15 · VERDICT: SINK CORRECT
value after failure: void; streak/reason maps updated as normal; position skipped by the following continue
first reader: none from the return value
evidence: server/services/active-execution-engine.ts:1450-1560. An inner alert failure happens after _priceSkipEscalated.add, so there is no retry, but the latch is the same as after success. The standing-record inner failure is judged at S45

## S16 · VERDICT: SINK CORRECT
value after failure: void; streak/reason maps updated as normal; position skipped by the following continue
first reader: none from the return value
evidence: server/services/active-execution-engine.ts:1450-1560. An inner alert failure happens after _priceSkipEscalated.add, so there is no retry, but the latch is the same as after success. The standing-record inner failure is judged at S45

## S17 · VERDICT: SINK CORRECT
value after failure: void; streak/reason maps updated as normal; position skipped by the following continue
first reader: none from the return value
evidence: server/services/active-execution-engine.ts:1450-1560. An inner alert failure happens after _priceSkipEscalated.add, so there is no retry, but the latch is the same as after success. The standing-record inner failure is judged at S45

## S18 · VERDICT: SINK WRONG
value after failure: void, but the DB write of metadata.bookState for this YIELD event did not happen (the in-memory merge is lost when the next cycle re-fetches the row)
first reader: server/services/active-execution-engine.ts:1711 — the next _recordBookStateEvent builds on the row lacking this yield and writes it back; that undercounted record is what reaches the closed row
evidence: server/services/active-execution-engine.ts:1703-1725 (next call merges position.metadata.bookState re-read from the row), and the close carry of bookState onto the closed row (options.exitProvenance.bookStateRecord ?? _pm.bookState); call at server/services/active-execution-engine.ts:3733

## S19 · VERDICT: SINK WRONG
value after failure: void, but when a write was due (streak 1 or every 10th) the row's bookState misses the skip count/lastSkip
first reader: server/services/active-execution-engine.ts:1711 — the next _recordBookStateEvent builds on the stale row value and writes it forward to the row and the closed trade
evidence: server/services/active-execution-engine.ts:1703-1725 (next call merges position.metadata.bookState re-read from the row), and the close carry of bookState onto the closed row (options.exitProvenance.bookStateRecord ?? _pm.bookState); call at server/services/active-execution-engine.ts:3806; on non-due streaks no write is attempted

## S20 · VERDICT: SINK CORRECT
value after failure: void; streak/reason maps updated as normal; position skipped by the following continue
first reader: none from the return value
evidence: server/services/active-execution-engine.ts:1450-1560. An inner alert failure happens after _priceSkipEscalated.add, so there is no retry, but the latch is the same as after success. The standing-record inner failure is judged at S45

## S21 · VERDICT: SINK CORRECT
value after failure: counters.errors +1; remaining strategies for this pair not evaluated
first reader: none that acts (counters are diagnostics and a log line)
evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1496-1499; server/asset_classes/xstock_spot/scanner.ts:972-1120. maybeOpenTwin (the last call after an open) catches its own errors

## S22 · VERDICT: SINK CORRECT
value after failure: one reject-archive row absent; archiveFailures +1
first reader: none that acts (diagnostics and log)
evidence: server/asset_classes/xstock_spot/eval-cycle.ts:653-671; server/asset_classes/xstock_spot/scanner.ts:1016, 1117

## S23 · VERDICT: SINK WRONG
value after failure: diag.lastError/errorCount set, AND the rest of the cycle is skipped: publishSnapshot of the xStock global DBS does not run (updatePair may be half done)
first reader: server/services/market-indicators.ts:520-523 — getMarketIndicators reads the PREVIOUS xstockDirectionalBiasStore snapshot, with its old isStale flag (feeds weather report, AMR shadow, routes)
evidence: server/asset_classes/xstock_spot/scanner.ts:895-960, 1156-1164; server/core/metrics/directional-bias-store.ts:228, 435-446. The diag fields themselves are diagnostics only, as the cell says

## S24 · VERDICT: SINK WRONG
value after failure: deleteError set, deleteSuccessful false; the position row is NOT deleted (the trade record is already closed) and the WS intent release/unsubscribe is skipped
first reader: the next exit cycle reads the surviving active_open_positions row and evaluates it; a close attempt then hits _resolveOpenTradeRecord -> no open record -> _refuseUnresolvedRecord (critical alert). Immediately, server/services/active-execution-engine.ts:6838 also counts it in slotCountAfter
evidence: server/services/active-execution-engine.ts:6806-6838, 6212-6216, 3021-3051, 3104-3125. aj19b logClose (disabled returns at aj19b-lifecycle-diagnostic.ts:242) is only the reader of the deleteError string. Hypothesis: I did not trace a second consumer of the slot count

## S25 · VERDICT: SINK CORRECT
value after failure: evalFailures +1, log, void; the next close recomputes from scratch
first reader: none
evidence: server/services/daily-loss-budget.ts:232-239, 300-385; grep for getDailyLossEvalStats returns only the definition

## S26 · VERDICT: SINK WRONG
value after failure: null (discarded), plus the skipped writes: for a throw before 1687 the previous currentBatch stays; pool/stage-3/scan-completion writes are skipped
first reader: server/services/vts-runner.ts:3310 — getCurrentScanBatch('paper') returns the previous cycle's batch and VTS evaluates it (if >=10 pairs); also server/routes/vts.ts:1417 (display)
evidence: server/services/fx5-scanner.ts:1687 (updateCurrentBatch), 1806-1808, 1844-1846 (no age check); server/services/vts-runner.ts:3305-3315

## S27 · VERDICT: SINK WRONG
value after failure: null (discarded); every listed call (707-821) is before updateCurrentBatch, so the previous batch is left in currentBatch
first reader: server/services/vts-runner.ts:3310 — reads the stale batch and evaluates it (if >=10 pairs)
evidence: server/services/fx5-scanner.ts:1687 (updateCurrentBatch), 1806-1808, 1844-1846 (no age check); server/services/vts-runner.ts:3305-3315

## S28 · VERDICT: SINK CORRECT
value after failure: the .catch at server/services/fx5-scanner.ts:860-863 puts [] into activeTrades; activePoolCount=0; the scan continues
first reader: none that acts (activePoolCount only goes into scanResult)
evidence: server/services/fx5-scanner.ts:860-876, 1805; callers 581/586/621 discard; stage3 uses activeFilteredPoolEntries.length at 1710, not this value

## S29 · VERDICT: SINK CORRECT
value after failure: updateStage3Cache's returned state is not assigned; the call has no failing step
first reader: none
evidence: server/services/fx5-scanner.ts:1697; server/services/stage3-state-cache.ts updateStage3Cache -> updateState. No failure can actually occur at this call

## S30 · VERDICT: SINK CORRECT
value after failure: emitStage3Events returns void; the broadcast is not awaited, so it cannot reach this try
first reader: none
evidence: server/services/fx5-scanner.ts:1719; server/services/stage3-emitter.ts, server/services/context-bridge.ts:143. An async broadcast rejection would be unhandled, not caught at 1806

## S31 · VERDICT: SINK CORRECT
value after failure: scanOutcome='money_held_unavailable'; return. this.stats not updated, hybrid-buffer sweep and pattern pool skipped
first reader: only endEntryGateScan's evidence record
evidence: server/services/signal-orchestrator.ts:2403-2411, 2760-2782; server/core/observability/entry-gate-evidence.ts:241-246. Buffer reads filter by TTL (hybrid-confluence-buffer findCompatiblePatterns); no caller of the orchestrator getStats() found

## S32 · VERDICT: SINK CORRECT
value after failure: onSignalCallback resolves void (paper callback only logs; processSignal catches)
first reader: none
evidence: server/services/signal-orchestrator.ts:2518; server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, 290-301. processSignal's own catch awaits telemetry; I did not check whether that can reject

## S33 · VERDICT: SINK CORRECT
value after failure: the only call in these cells is 3147 (vwap_pullback), the first push site, so signals is [] at the throw
first reader: none that acts
evidence: server/services/signal-orchestrator.ts:3147-3148, 3781-3793; symbolsEvaluated/strategiesRun still incremented

## S34 · VERDICT: SINK CORRECT
value after failure: void; streak/reason maps updated as normal; position skipped by the following continue
first reader: none from the return value
evidence: server/services/active-execution-engine.ts:1450-1560. An inner alert failure happens after _priceSkipEscalated.add, so there is no retry, but the latch is the same as after success. The standing-record inner failure is judged at S45

## S35 · VERDICT: SINK CORRECT
value after failure: void; streak/reason maps updated as normal; position skipped by the following continue
first reader: none from the return value
evidence: server/services/active-execution-engine.ts:1450-1560. An inner alert failure happens after _priceSkipEscalated.add, so there is no retry, but the latch is the same as after success. The standing-record inner failure is judged at S45

## S36 · VERDICT: SINK CORRECT
value after failure: void; streak/reason maps updated as normal; position skipped by the following continue
first reader: none from the return value
evidence: server/services/active-execution-engine.ts:1450-1560. An inner alert failure happens after _priceSkipEscalated.add, so there is no retry, but the latch is the same as after success. The standing-record inner failure is judged at S45

## S37 · VERDICT: SINK CORRECT
value after failure: void; streak/reason maps updated as normal; position skipped by the following continue
first reader: none from the return value
evidence: server/services/active-execution-engine.ts:1450-1560. An inner alert failure happens after _priceSkipEscalated.add, so there is no retry, but the latch is the same as after success. The standing-record inner failure is judged at S45

## S38 · VERDICT: SINK CORRECT
value after failure: void; streak/reason maps updated as normal; position skipped by the following continue
first reader: none from the return value
evidence: server/services/active-execution-engine.ts:1450-1560. An inner alert failure happens after _priceSkipEscalated.add, so there is no retry, but the latch is the same as after success. The standing-record inner failure is judged at S45

## S39 · VERDICT: SINK WRONG
value after failure: void, but the DB write of metadata.bookState for this YIELD event did not happen (the in-memory merge is lost when the next cycle re-fetches the row)
first reader: server/services/active-execution-engine.ts:1711 — the next _recordBookStateEvent builds on the row lacking this yield and writes it back; that undercounted record is what reaches the closed row
evidence: server/services/active-execution-engine.ts:1703-1725 (next call merges position.metadata.bookState re-read from the row), and the close carry of bookState onto the closed row (options.exitProvenance.bookStateRecord ?? _pm.bookState); call at server/services/active-execution-engine.ts:3733

## S40 · VERDICT: SINK CORRECT
value after failure: void; streak/reason maps updated as normal; position skipped by the following continue
first reader: none from the return value
evidence: server/services/active-execution-engine.ts:1450-1560. An inner alert failure happens after _priceSkipEscalated.add, so there is no retry, but the latch is the same as after success. The standing-record inner failure is judged at S45

## S41 · VERDICT: SINK WRONG
value after failure: void, but when a write was due (streak 1 or every 10th) the row's bookState misses the skip count/lastSkip
first reader: server/services/active-execution-engine.ts:1711 — the next _recordBookStateEvent builds on the stale row value and writes it forward to the row and the closed trade
evidence: server/services/active-execution-engine.ts:1703-1725 (next call merges position.metadata.bookState re-read from the row), and the close carry of bookState onto the closed row (options.exitProvenance.bookStateRecord ?? _pm.bookState); call at server/services/active-execution-engine.ts:3806; on non-due streaks no write is attempted

## S42 · VERDICT: SINK CORRECT
value after failure: void; streak/reason maps updated as normal; position skipped by the following continue
first reader: none from the return value
evidence: server/services/active-execution-engine.ts:1450-1560. An inner alert failure happens after _priceSkipEscalated.add, so there is no retry, but the latch is the same as after success. The standing-record inner failure is judged at S45

## S43 · VERDICT: SINK CORRECT
value after failure: void; streak/reason maps updated as normal; position skipped by the following continue
first reader: none from the return value
evidence: server/services/active-execution-engine.ts:1450-1560. An inner alert failure happens after _priceSkipEscalated.add, so there is no retry, but the latch is the same as after success. The standing-record inner failure is judged at S45

## S44 · VERDICT: SINK CORRECT
value after failure: void; streak/reason maps updated as normal; position skipped by the following continue
first reader: none from the return value
evidence: server/services/active-execution-engine.ts:1450-1560. An inner alert failure happens after _priceSkipEscalated.add, so there is no retry, but the latch is the same as after success. The standing-record inner failure is judged at S45

## S45 · VERDICT: SINK WRONG
value after failure: void; the position is missing from the standing record's members (or no record exists), while _priceSkipEscalated is already set so it is not retried
first reader: server/services/venue-quiet-alerting.ts:346-367 — the sweep reads row.metadata.members: the position gets no duration escalation, and a record left with no members is resolved on a not_quiet verdict
evidence: server/services/active-execution-engine.ts:1506-1539, 1565-1605

## S46 · VERDICT: SINK CORRECT
value after failure: void; checkExitConditions then returns null
first reader: none from the return value
evidence: server/services/active-execution-engine.ts:5092-5096; server/services/active-execution-engine.ts:1450-1560. An inner alert failure happens after _priceSkipEscalated.add, so there is no retry, but the latch is the same as after success. The standing-record inner failure is judged at S45

## S47 · VERDICT: SINK CORRECT
value after failure: boolean dropped; refusal streak already counted; alert row not written
first reader: none that behaves differently because of the failure
evidence: server/services/active-execution-engine.ts:5596-5621, 5990-5991. The strict streak===1 test means the lost alert is not retried in this streak, but the streak is the same whether the alert succeeded or not

## S48 · VERDICT: SINK CORRECT
value after failure: boolean dropped; streak counted; alert row not written
first reader: none that behaves differently because of the failure
evidence: server/services/active-execution-engine.ts:6050-6051, 5590-5665. Same note on no retry as S05

## S49 · VERDICT: SINK CORRECT
value after failure: boolean dropped; streak counted; alert row not written
first reader: none that behaves differently because of the failure
evidence: server/services/active-execution-engine.ts:6077-6078, 5590-5665. Same note as S05

## S50 · VERDICT: SINK CORRECT
value after failure: boolean dropped; streak counted; alert row not written
first reader: none that behaves differently because of the failure
evidence: server/services/active-execution-engine.ts:6101-6102, 5590-5665. Same note as S05

## S51 · VERDICT: SINK CORRECT
value after failure: void; the entry-cost warning alert not written; close continues
first reader: none
evidence: server/services/active-execution-engine.ts:3054-3072, 6635

## S52 · VERDICT: SINK CORRECT
value after failure: void; a failed archive/capture leaves an exit-decision row or learning capture absent
first reader: none that acts
evidence: server/services/active-execution-engine.ts:6326-6420, 6636

## S53 · VERDICT: SINK CORRECT
value after failure: void; same as S52 on the crypto arm
first reader: none that acts
evidence: server/services/active-execution-engine.ts:6326-6420, 6647

## S54 · VERDICT: SINK CORRECT
value after failure: evalFailures +1; verdict dropped, so no warn/kill action on this close; no budget state changed
first reader: none (the next close re-evaluates)
evidence: server/services/daily-loss-budget.ts:315-385. Hypothesis: the dynamic import of the already loaded engine module cannot realistically reject

## S55 · VERDICT: SINK CORRECT
value after failure: void; fireAlert catches both writes; the warn2 tier flags were consumed before the call
first reader: none that behaves differently because of the failure
evidence: server/services/daily-loss-budget.ts:250-292, 360-372

## S56 · VERDICT: SINK CORRECT
value after failure: void; fireAlert catches both writes; warn1Armed consumed before the call
first reader: none that behaves differently because of the failure
evidence: server/services/daily-loss-budget.ts:250-292, 372-381

## S57 · VERDICT: SINK CORRECT
value after failure: void (evaluateXstockPairForVTS catches its own errors)
first reader: none from the return value
evidence: server/asset_classes/xstock_spot/scanner.ts:947; server/asset_classes/xstock_spot/eval-cycle.ts:1496-1499 (that inner path is S21)

## S58 · VERDICT: SINK CORRECT
value after failure: void; maybeOpenTwin logs TWIN_FAIL; the twin is absent from the map
first reader: none that acts
evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1481; server/services/vts-runner.ts:5482-5590 (map set only after the insert succeeds)

## S59 · VERDICT: SINK CORRECT
value after failure: stale-tick alert not written; void; _staleSkips already incremented
first reader: none
evidence: server/asset_classes/xstock_spot/active-dispatch.ts: raiseStaleFillAlert try/catch, followed by return

## S60 · VERDICT: SINK CORRECT
value after failure: one reject-archive row absent; archiveFailures +1
first reader: none that acts (diagnostics and log)
evidence: server/asset_classes/xstock_spot/eval-cycle.ts:653-671; server/asset_classes/xstock_spot/scanner.ts:1016, 1117

## S61 · VERDICT: SINK CORRECT
value after failure: nothing; the config alert row is not written and escalation continues
first reader: none
evidence: server/services/active-execution-engine.ts:1495-1505

## S62 · VERDICT: SINK CORRECT
value after failure: evalFailures +1, log, void; the next close recomputes from scratch
first reader: none
evidence: server/services/daily-loss-budget.ts:232-239, 300-385; grep for getDailyLossEvalStats returns only the definition

## S63 · VERDICT: SINK WRONG
value after failure: null (discarded), plus the skipped writes: for a throw before 1687 the previous currentBatch stays; pool/stage-3/scan-completion writes are skipped
first reader: server/services/vts-runner.ts:3310 — getCurrentScanBatch('paper') returns the previous cycle's batch and VTS evaluates it (if >=10 pairs); also server/routes/vts.ts:1417 (display)
evidence: server/services/fx5-scanner.ts:1687 (updateCurrentBatch), 1806-1808, 1844-1846 (no age check); server/services/vts-runner.ts:3305-3315

## S64 · VERDICT: SINK CORRECT
value after failure: scanOutcome='money_held_unavailable'; return. this.stats not updated, hybrid-buffer sweep and pattern pool skipped
first reader: only endEntryGateScan's evidence record
evidence: server/services/signal-orchestrator.ts:2403-2411, 2760-2782; server/core/observability/entry-gate-evidence.ts:241-246. Buffer reads filter by TTL (hybrid-confluence-buffer findCompatiblePatterns); no caller of the orchestrator getStats() found
