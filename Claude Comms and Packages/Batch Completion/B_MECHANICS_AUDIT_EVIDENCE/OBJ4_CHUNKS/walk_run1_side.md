# OBJ-4 re-walk, blind side-by-side (head 8c8b46bf6ca88ab29d0cc719d508b5a646192ded, program 1469, excluded 178)

stop tally: {"INSIDE TRY WITH CATCH": 82, "TOP LEVEL": 4, "TEST FILE": 123, "SEEN": 6, "NO REFERENCES in the program": 4, "ANONYMOUS": 8, "INTERFACE MEMBER DECLARATION": 3}

## CTL services/trade-record-restore.ts:80
- walk own_try: None
```
- restoreOpenTradeRecord @ server/services/trade-record-restore.ts:77  (+17 test-file refs, not walked)
  <- server/routes.ts:12481 try@server/routes.ts:12479  [INSIDE TRY WITH CATCH at server/routes.ts:12479: that handle]
  <- server/scripts/restore-trade-record.ts:38
  - main @ server/scripts/restore-trade-record.ts:22  text_only={'count': 2, 'first': ['server/scripts/sync-canonical-bridge.ts:338', 'server/scripts/sync-canonical-bridge.ts:340']}
    <- server/scripts/restore-trade-record.ts:51  [TOP LEVEL: module load or registration]
```

## L02 asset_classes/xstock_spot/book-state-ring-boot.ts:53
- reader A (OBJ4_L1_READER_A.md): class `LOUD` | evidence: Up: connect called in transaction (:62) -> claimAndRestoreRings (:86 or :102; :99 catch rethrows or retries) -> restoreFromClaim catch book-state-ring-store.ts:399-400 -> restoreFailed :375-378 -> raiseRestoreFailedAlert -> addAlert :356-369.
- reader B (OBJ4_L1_READER_B.md): class `LOUD` | evidence: rethrow :56 → transaction :62 → claimAndRestoreRings (:86, L03 :99-100 rethrows with no attempted commit; or recovery transaction :102) → book-state-ring-store.ts:398-400 catch → restoreFailed :375-378 → raiseRestoreFailedAlert :354, addAlert :357
- walk own_try: server/asset_classes/xstock_spot/book-state-ring-boot.ts:51
```
- connect @ server/asset_classes/xstock_spot/book-state-ring-boot.ts:48  text_only={'count': 57, 'first': ['server/db-pool-instrument.ts:5', 'server/db-pool-instrument.ts:15', 'server/db-pool-instrument.ts:19', 'server/db-pool-instrument.ts:20', 'server/db-pool-instrument.ts:32', 'server/db-pool-instrument.ts:181', 'server/db-pool-instrument.ts:203', 'server/db-pool-instrument.ts:216', 'server/db-pool-guards.ts:15', 'server/db-pool-alerts.ts:714', 'server/exchanges/kraken/kraken-websocket-adapter.ts:705', 'server/exchanges/kraken/kraken-websocket-adapter.ts:1811', 'server/exchanges/kraken/kraken-websocket-adapter.ts:3947', 'server/exchanges/kraken/kraken-websocket-adapter.ts:4677', 'server/services/passive-archive/xstock-db-snapshot.ts:72']}
  <- server/asset_classes/xstock_spot/book-state-ring-boot.ts:62
  - transaction @ server/asset_classes/xstock_spot/book-state-ring-boot.ts:61  text_only={'count': 17, 'first': ['server/storage.ts:1074', 'server/storage.ts:3369', 'server/storage.ts:3397', 'server/storage.ts:3535', 'server/storage.ts:3600', 'server/storage.ts:3646', 'server/storage.ts:4165', 'server/storage.ts:5263', 'server/services/passive-archive/xstock-bar-availability.ts:48', 'server/services/passive-archive/xstock-bar-availability.ts:80', 'server/asset_classes/xstock_spot/availability-aggregator.ts:179', 'server/asset_classes/xstock_spot/availability-aggregator.ts:568', 'server/services/portfolio-anchor-service.ts:167', 'server/services/task-queue.ts:90', 'server/services/drift-dashboard-aggregator.ts:955']}
    <- server/asset_classes/xstock_spot/book-state-ring-boot.ts:86 try@server/asset_classes/xstock_spot/book-state-ring-boot.ts:85  [INSIDE TRY WITH CATCH at server/asset_classes/xstock_spot/bo]
    <- server/asset_classes/xstock_spot/book-state-ring-boot.ts:102
    - claimAndRestoreRings @ server/asset_classes/xstock_spot/book-state-ring-boot.ts:41  (+3 test-file refs, not walked)
      <- server/asset_classes/xstock_spot/book-state-ring-store.ts:396
      - restoreFromClaim @ server/asset_classes/xstock_spot/book-state-ring-store.ts:389
        <- server/asset_classes/xstock_spot/book-state-ring-store.ts:386
        - restoreRingsAtBoot @ server/asset_classes/xstock_spot/book-state-ring-store.ts:385  (+16 test-file refs, not walked)
          <- server/index.ts:603 try@server/index.ts:601  [INSIDE TRY WITH CATCH at server/index.ts:601: that handler d]
      <- server/asset_classes/xstock_spot/book-state-ring-store.ts:398 try@server/asset_classes/xstock_spot/book-state-ring-store.ts:397  [INSIDE TRY WITH CATCH at server/asset_classes/xstock_spot/bo]
```

## L03 asset_classes/xstock_spot/book-state-ring-boot.ts:99
- reader A (OBJ4_L1_READER_A.md): class `LOUD` | evidence: Rethrow (:100), proof failure (:109) and recovery-transaction failure all reject to book-state-ring-store.ts:399-400 -> :375-378 -> addAlert :356-369. Only caller of claimAndRestoreRings outside tests: book-state-ring-store.ts:398.
- reader B (OBJ4_L1_READER_B.md): class `LOUD` | evidence: rethrow :100 and recovery throws :109 → book-state-ring-store.ts:399-400 → :377 → addAlert :357
- walk own_try: server/asset_classes/xstock_spot/book-state-ring-boot.ts:85
```
- claimAndRestoreRings @ server/asset_classes/xstock_spot/book-state-ring-boot.ts:41  [SEEN: expanded earlier at server/asset_classes/xstock_spot/book-state-]
```

## L04 core/metrics/outcome-feedback-store.ts:212
- reader A (OBJ4_L1_READER_A.md): class `LOG-ONLY (uncaught module-load crash)` | evidence: Up: constructor :120-121 -> `new OutcomeFeedbackStore()` at module level :431. Static import chain: index.ts:8 -> routes.ts:16 -> services/trading-engine.ts:5 -> services/signal-orchestrator.ts:272 (also :240 -> market-context-engine.ts:109). This evaluates before index.ts's body, so before installUnhandledRejectionBackstop (index.ts:291) and `.catch(handleBootFailure)` (:1792). `uncaughtException` is not handled (unhandled-rejection-backstop.ts:15-16).
- reader B (OBJ4_L1_READER_B.md): class `LOG-ONLY (uncaught module-load crash)` | evidence: rethrow :217 → constructor :120-121 → module singleton :431. Static import chain: index.ts → routes.ts → services/trading-engine.ts → services/signal-orchestrator.ts → this module, so it throws at module evaluation, before the boot function and its `.catch(handleBootFailure)` (index.ts:1792)
- walk own_try: server/core/metrics/outcome-feedback-store.ts:173
```
- loadFromDisk @ server/core/metrics/outcome-feedback-store.ts:169  text_only={'count': 1, 'first': ['server/core/metrics/regime-phase.ts:150']}
  <- server/core/metrics/outcome-feedback-store.ts:121
  - new OutcomeFeedbackStore @ server/core/metrics/outcome-feedback-store.ts:120
    <- server/core/metrics/outcome-feedback-store.ts:431  [TOP LEVEL: module load or registration]
```

## L05 core/metrics/regime-phase.ts:161
- reader A (OBJ4_L1_READER_A.md): class `LOG-ONLY (uncaught module-load crash)` | evidence: constructor regime-phase.ts:149-150 -> `new RegimePhaseStore()` :494. Static chain: index.ts:8 -> routes.ts:16 -> trading-engine.ts:5 -> signal-orchestrator.ts:267. Same handler position as L04.
- reader B (OBJ4_L1_READER_B.md): class `LOG-ONLY (uncaught module-load crash)` | evidence: rethrow :165 → constructor :149-150 → singleton :494; same static chain as L04
- walk own_try: server/core/metrics/regime-phase.ts:158
```
- loadFromDisk @ server/core/metrics/regime-phase.ts:153  text_only={'count': 1, 'first': ['server/core/metrics/outcome-feedback-store.ts:121']}
  <- server/core/metrics/regime-phase.ts:150
  - new RegimePhaseStore @ server/core/metrics/regime-phase.ts:149
    <- server/core/metrics/regime-phase.ts:494  [TOP LEVEL: module load or registration]
```

## L06 core/metrics/regime-phase.ts:178
- reader A (OBJ4_L1_READER_A.md): class `LOG-ONLY (uncaught module-load crash)` | evidence: Same chain as L05 (:150, :494).
- reader B (OBJ4_L1_READER_B.md): class `LOG-ONLY (uncaught module-load crash)` | evidence: rethrow :179 → constructor :150 → singleton :494; same static chain
- walk own_try: server/core/metrics/regime-phase.ts:176
```
- loadFromDisk @ server/core/metrics/regime-phase.ts:153  [SEEN: expanded earlier at server/core/metrics/regime-phase.ts:153]
```

## L07 core/metrics/regime-phase.ts:264
- reader A (OBJ4_L1_READER_A.md): class `LOG-ONLY` | evidence: Three callers: (1) :177 -> catch :178 rethrows -> module-load crash (L06); (2) :204 -> catch :213 console.warn :214-217, returns :219; (3) :296 _hydrateForTests, used by tests/unit/b67-2-phase-dimension.test.ts:340-342 (expect toThrow).
- reader B (OBJ4_L1_READER_B.md): class `LOG-ONLY` | evidence: callers: :177 → :178 rethrow → module-load crash (L06); :204 (legacy) → catch at :213 console.warn "nothing loaded, cold start"; :296 _hydrateForTests (tests only, b67-2-phase-dimension.test.ts:306-380)
- walk own_try: server/core/metrics/regime-phase.ts:262
```
- stageHydrate @ server/core/metrics/regime-phase.ts:244
  <- server/core/metrics/regime-phase.ts:177 try@server/core/metrics/regime-phase.ts:176  [INSIDE TRY WITH CATCH at server/core/metrics/regime-phase.ts]
  <- server/core/metrics/regime-phase.ts:204 try@server/core/metrics/regime-phase.ts:198  [INSIDE TRY WITH CATCH at server/core/metrics/regime-phase.ts]
  <- server/core/metrics/regime-phase.ts:296
  - _hydrateForTests @ server/core/metrics/regime-phase.ts:295  (+9 test-file refs, not walked)
```

## L08 core/rtb/ready_to_buy_service.ts:3049
- reader A (OBJ4_L1_READER_A.md): class `COUNTED-NO-READER` | evidence: Only non-test caller: signal-orchestrator.ts:1793 `.catch` -> observeEntryGateEvaluation 'rtb_error' (:1794), recordQueueFailure (:1795) -> `queueFailureCount++` ready_to_buy_service.ts:589, console.error :596-599. Reader getQueueFailureStats :603-604: no caller. Searched `getQueueFailureStats` and `queueFailure` over client/src, server, shared, scripts (tests excluded). The evidence record goes to stdout only (entry-gate-evidence.ts:64-94).
- reader B (OBJ4_L1_READER_B.md): class `COUNTED-NO-READER` | evidence: rethrow :3054 → only production caller services/signal-orchestrator.ts:1793-1796 `.catch` → observe 'rtb_error' :1794 + recordQueueFailure :1795 → `queueFailureCount++` ready_to_buy_service.ts:589, console.error :596. Sole read is getQueueFailureStats :603; searched `getQueueFailureStats` over server, shared, scripts, client: only tests/unit/b3b-landmine-rtb-drop-counter.test.ts and the definition
- walk own_try: server/core/rtb/ready_to_buy_service.ts:3047
```
- queueSQESignal @ server/core/rtb/ready_to_buy_service.ts:2738  (+9 test-file refs, not walked)
  <- server/services/signal-orchestrator.ts:1793
  - buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
    <- server/services/signal-orchestrator.ts:607
    - dispatchExternalSignal @ server/services/signal-orchestrator.ts:601  [NO REFERENCES in the program (script zero; not an UNREACHED-ASSERTED b]  text_only={'count': 1, 'first': ['server/asset_classes/xstock_spot/active-dispatch.ts:296']}
    <- server/services/signal-orchestrator.ts:616
    - buildObservedSizedSignal @ server/services/signal-orchestrator.ts:610
      <- server/services/signal-orchestrator.ts:2724 try@server/services/signal-orchestrator.ts:2546  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
      <- server/services/signal-orchestrator.ts:3449 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
      <- server/services/signal-orchestrator.ts:3512 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
      <- server/services/signal-orchestrator.ts:3598 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
      <- server/services/signal-orchestrator.ts:3709 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:618
    - buildObservedSizedSignal @ server/services/signal-orchestrator.ts:610  [SEEN: expanded earlier at server/services/signal-orchestrator.ts:610]
    <- server/services/signal-orchestrator.ts:3147 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:3166 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:3185 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:3205 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:3225 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:3251 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:3271 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:3299 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:3424 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:3468 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:3487 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:3533 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:3552 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:3571 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:3629 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
```

## L09 core/trading/level-build-config.ts:61
- reader A (OBJ4_L1_READER_A.md): class `LOUD` | evidence: Up: startup/b72-warmup.ts:432-433 (inside warmModuleConstantsForSyncCallers, :222) -> withBootRetry index.ts:312 rethrows non-connection errors (startup/db-boot-wait.ts:114) -> catch index.ts:314-316 rethrows -> boot function :293 `.catch(handleBootFailure)` :1792 -> addAlert critical, exit(1) (unhandled-rejection-backstop.ts:135-149, :154-163).
- reader B (OBJ4_L1_READER_B.md): class `LOUD` | evidence: rethrow :62 → startup/b72-warmup.ts:433 (warmModuleConstantsForSyncCallers) → index.ts:312 withBootRetry (startup/db-boot-wait.ts:114 rethrows non-connection errors) → index.ts:314-316 log + rethrow → index.ts:1792 `.catch(handleBootFailure)` → critical alert and exit(1), unhandled-rejection-backstop.ts (BOOT_FAILURE_DEDUPE_KEY section)
- walk own_try: server/core/trading/level-build-config.ts:47
```
- assertLevelBuildKnobsAtBoot @ server/core/trading/level-build-config.ts:46  (+2 test-file refs, not walked)
  <- server/startup/b72-warmup.ts:433
  - warmModuleConstantsForSyncCallers @ server/startup/b72-warmup.ts:222
    <- server/index.ts:312
    - anonymous function passed to withBootRetry @ server/index.ts:312  [ANONYMOUS: no name to search; the reader walks it]
```

## L10 exchanges/kraken/kraken.ts:237
- reader A (OBJ4_L1_READER_A.md): class `COUNTED` | evidence: Strongest path found: makePrivateRequest (:562) <- addOrder <- active-execution-engine.ts:8201 <- execution/venue-validate.ts:148, caught :152-156 -> outcome rejected -> recordOpenFailed (engine :8205) -> `openFailedTotal++` rtb-metrics-service.ts:245, read by getSummary :573 from routes.ts:8683. The `skipped` outcome -> recordValidateSkipped (:8209, rtb-metrics :272), which getSummary (:566-594) does not return; getStats (:513) has no `rtbMetricsService.getStats()` caller found. Other chains, none raising an alert on failure: getAccountBalance (:463) <- routes.ts:4202, :14785; startup/portfolio-initializer.ts:33 (warn :40); services/trading-state-sync.ts:280 (warn :302); kraken-mirror-balance.ts:78 (wrapped rethrow :80) <- routes.ts:10937 (502, :941), :11013 (502, :11015), friction-divergence-evaluator.ts:116 (`_evalSkips++` :120; getDivergenceStats :66 has no caller found), portfolio-anchor-service.ts:222 <- friction-evaluator :194, catch :198. addOrder/cancelOrder <- trading-engine.ts:327, :542-:633 (catches :290, :572, :585, :621, :628).
- reader B (OBJ4_L1_READER_B.md): class `COUNTED` | evidence: rethrow :239 → addOrder :562 → services/active-execution-engine.ts:8201 → services/execution/venue-validate.ts:147-157 catch returns 'rejected'/'skipped' → engine recordOpenFailed (active-execution-engine.ts, VALIDATE_REJECTED) → rtb-metrics-service.ts:245-246, or recordValidateSkipped :272-274; reader rtbMetricsService.getSummary at routes.ts:8683, 12134, i1-rtb-diagnostics-service.ts:155. Other paths are weaker: getAccountBalance :465 → kraken-mirror-balance.ts:78-82 (rethrows; friction-divergence-evaluator.ts:117-121 counts `_evalSkips`, routes respond with an error), portfolio-initializer.ts warn, trading-engine.ts order calls. No alert found on any path followed
- walk own_try: server/exchanges/kraken/kraken.ts:206
```
- makePrivateRequest @ server/exchanges/kraken/kraken.ts:198
  <- server/exchanges/kraken/kraken.ts:463
  - getAccountBalance @ server/exchanges/kraken/kraken.ts:442
    <- server/services/kraken-mirror-balance.ts:78 try@server/services/kraken-mirror-balance.ts:77  [INSIDE TRY WITH CATCH at server/services/kraken-mirror-balan]
    <- server/services/trading-state-sync.ts:280 try@server/services/trading-state-sync.ts:277  [INSIDE TRY WITH CATCH at server/services/trading-state-sync.]
    <- server/routes.ts:4202 try@server/routes.ts:4200  [INSIDE TRY WITH CATCH at server/routes.ts:4200: that handler]
    <- server/routes.ts:14785 try@server/routes.ts:14783  [INSIDE TRY WITH CATCH at server/routes.ts:14783: that handle]
    <- server/startup/portfolio-initializer.ts:33 try@server/startup/portfolio-initializer.ts:31  [INSIDE TRY WITH CATCH at server/startup/portfolio-initialize]
  <- server/exchanges/kraken/kraken.ts:494
  - getOpenOrders @ server/exchanges/kraken/kraken.ts:473  [NO REFERENCES in the program (script zero; not an UNREACHED-ASSERTED b]
  <- server/exchanges/kraken/kraken.ts:525
  - getClosedOrders @ server/exchanges/kraken/kraken.ts:504  [NO REFERENCES in the program (script zero; not an UNREACHED-ASSERTED b]
  <- server/exchanges/kraken/kraken.ts:562
  - addOrder @ server/exchanges/kraken/kraken.ts:535  text_only={'count': 2, 'first': ['server/services/execution/venue-validate.ts:109', 'server/services/execution/venue-validate.ts:148']}
    <- server/services/active-execution-engine.ts:8201
    - addOrder @ server/services/active-execution-engine.ts:8201  text_only={'count': 5, 'first': ['server/services/execution/venue-validate.ts:109', 'server/services/trading-engine.ts:327', 'server/services/trading-engine.ts:542', 'server/services/trading-engine.ts:554', 'server/services/trading-engine.ts:633']}  (+4 test-file refs, not walked)
      <- server/services/execution/venue-validate.ts:110  [INTERFACE MEMBER DECLARATION (not a call; calls through the ]
      <- server/services/execution/venue-validate.ts:148 try@server/services/execution/venue-validate.ts:146  [INSIDE TRY WITH CATCH at server/services/execution/venue-val]
    <- server/services/trading-engine.ts:327
    - executeTrade @ server/services/trading-engine.ts:305  text_only={'count': 2, 'first': ['server/routes.ts:5164', 'server/routes.ts:5168']}
      <- server/services/trading-engine.ts:282 try@server/services/trading-engine.ts:231  [INSIDE TRY WITH CATCH at server/services/trading-engine.ts:2]
    <- server/services/trading-engine.ts:542 try@server/services/trading-engine.ts:522  [INSIDE TRY WITH CATCH at server/services/trading-engine.ts:5]
    <- server/services/trading-engine.ts:554 try@server/services/trading-engine.ts:522  [INSIDE TRY WITH CATCH at server/services/trading-engine.ts:5]
    <- server/services/trading-engine.ts:633
    - closeTrade @ server/services/trading-engine.ts:599  text_only={'count': 2, 'first': ['server/services/vts-service.ts:348', 'server/services/trading-engine.ts:649']}
      <- server/services/trading-engine.ts:703 try@server/services/trading-engine.ts:689  [INSIDE TRY WITH CATCH at server/services/trading-engine.ts:6]
      <- server/services/command-router.ts:240
      - handleAction @ server/services/command-router.ts:150
        <- server/services/command-router.ts:128 try@server/services/command-router.ts:125  [INSIDE TRY WITH CATCH at server/services/command-router.ts:1]
      <- server/routes.ts:4646 try@server/routes.ts:4638  [INSIDE TRY WITH CATCH at server/routes.ts:4638: that handler]
  <- server/exchanges/kraken/kraken.ts:566
  - cancelOrder @ server/exchanges/kraken/kraken.ts:565
    <- server/services/trading-engine.ts:583 try@server/services/trading-engine.ts:582  [INSIDE TRY WITH CATCH at server/services/trading-engine.ts:5]
    <- server/services/trading-engine.ts:619 try@server/services/trading-engine.ts:618  [INSIDE TRY WITH CATCH at server/services/trading-engine.ts:6]
    <- server/services/trading-engine.ts:626 try@server/services/trading-engine.ts:625  [INSIDE TRY WITH CATCH at server/services/trading-engine.ts:6]
```

## L11 exchanges/kraken/kraken.ts:395
- reader A (OBJ4_L1_READER_A.md): class `COUNTED (via the batch-1 retry-failure rethrow)` | evidence: Rethrow at :409: see L12. The other two arms (retry succeeds; batch > 1 break) are LOG-ONLY (:396, :406, :413).
- reader B (OBJ4_L1_READER_B.md): class `COUNTED (batch-1 retry-failure arm); batch>1 arm LOG-ONLY` | evidence: rethrow :409 → services/historic-signal-generator.ts catch :209-211 `errorCount++`, returned :227 and reported in the response at routes.ts (/backfill handler after :17979). Other paginated caller: exit-strategy-replay-service.ts:188-193 (via ohlc-cache.ts:90-91) → replayAndPersist (no try round the fetch) → vts-service.ts `.catch` console.warn (log only)
- walk own_try: server/exchanges/kraken/kraken.ts:346
```
- getOHLCData @ server/exchanges/kraken/kraken.ts:269  text_only={'count': 17, 'first': ['server/core/metrics/volume-regime.ts:38', 'server/core/metrics/pair-correlation.ts:116', 'server/core/metrics/pair-correlation.ts:129', 'server/core/metrics/regime-inputs.ts:145', 'server/core/metrics/regime-inputs.ts:149', 'server/services/exit-strategy-replay-service.ts:188', 'server/services/market-scanner.ts:733', 'server/services/market-scanner.ts:836', 'server/services/fx5-scanner.ts:895', 'server/services/fx5-scanner.ts:935', 'server/services/vts-runner.ts:1485', 'server/services/vts-runner.ts:3066', 'server/services/vts-runner.ts:5754', 'server/utils/adaptive-kalman.ts:44', 'server/services/signal-orchestrator.ts:2060']}
  <- server/exchanges/kraken/kraken.ts:636 try@server/exchanges/kraken/kraken.ts:634  [INSIDE TRY WITH CATCH at server/exchanges/kraken/kraken.ts:6]
  <- server/exchanges/kraken/kraken.ts:864 try@server/exchanges/kraken/kraken.ts:859  [INSIDE TRY WITH CATCH at server/exchanges/kraken/kraken.ts:8]
  <- server/services/strategy-features.ts:331 try@server/services/strategy-features.ts:329  [INSIDE TRY WITH CATCH at server/services/strategy-features.t]
  <- server/services/active-scan-diagnostic.ts:424
  - checkPairForSignals @ server/services/active-scan-diagnostic.ts:385
    <- server/services/active-scan-diagnostic.ts:310 try@server/services/active-scan-diagnostic.ts:308  [INSIDE TRY WITH CATCH at server/services/active-scan-diagnos]
  <- server/services/ohlc-cache.ts:91
  - getOHLCData @ server/services/ohlc-cache.ts:77  text_only={'count': 22, 'first': ['server/exchanges/kraken/kraken.ts:636', 'server/exchanges/kraken/kraken.ts:864', 'server/services/strategy-features.ts:331', 'server/services/active-scan-diagnostic.ts:424', 'server/core/metrics/volume-regime.ts:38', 'server/services/ohlc-cache.ts:91', 'server/services/ohlc-cache.ts:103', 'server/core/metrics/pair-correlation.ts:129', 'server/core/metrics/regime-inputs.ts:145', 'server/services/market-scanner.ts:836', 'server/utils/adaptive-kalman.ts:44', 'server/services/multi-timeframe-scanner.ts:142', 'server/services/risk-concentration.ts:302', 'server/services/active-execution-engine.ts:2144', 'server/services/reb-2-12-test-harness.ts:340']}
    <- server/core/metrics/pair-correlation.ts:116
    - crypto @ server/core/metrics/pair-correlation.ts:114  text_only={'count': 9, 'first': ['client/src/hooks/useBiometricAuth.ts:27', 'client/src/hooks/useBiometricAuth.ts:76', 'client/src/components/goals/portfolio-tab.tsx:98', 'client/src/components/trading/portfolio-overview.tsx:193', 'server/core/observability/entry-gate-evidence.ts:145', 'server/core/observability/entry-gate-evidence.ts:151', 'server/services/trading-state-sync.ts:722', 'server/services/active-execution-engine.ts:4728', 'server/scripts/b-xstock-bar-availability-capacity-gate.ts:99']}  (+1 test-file refs, not walked)
      <- server/core/metrics/pair-correlation.ts:109  [INTERFACE MEMBER DECLARATION (not a call; calls through the ]
      <- server/core/metrics/pair-correlation.ts:189
      - resolveCorrelationInputs @ server/core/metrics/pair-correlation.ts:169  (+6 test-file refs, not walked)
        <- server/services/vts-runner.ts:3021 try@server/services/vts-runner.ts:3020  [INSIDE TRY WITH CATCH at server/services/vts-runner.ts:3020:]
        <- server/services/signal-orchestrator.ts:1995 try@server/services/signal-orchestrator.ts:1994  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
        <- server/asset_classes/xstock_spot/eval-cycle.ts:1412 try@server/asset_classes/xstock_spot/eval-cycle.ts:1403  [INSIDE TRY WITH CATCH at server/asset_classes/xstock_spot/ev]
    <- server/core/metrics/regime-inputs.ts:149 try@server/core/metrics/regime-inputs.ts:142  [INSIDE TRY WITH CATCH at server/core/metrics/regime-inputs.t]
    <- server/services/exit-strategy-replay-service.ts:188
    - fetchOhlcForReplay @ server/services/exit-strategy-replay-service.ts:142
      <- server/services/exit-strategy-replay-service.ts:338
      - replayAndPersist @ server/services/exit-strategy-replay-service.ts:324
        <- server/services/vts-service.ts:1168
        - anonymous function passed to import('./exit-strategy-replay-service').then @ server/services/vts-service.ts:1147  [ANONYMOUS: no name to search; the reader walks it]
    <- server/services/market-scanner.ts:733 try@server/services/market-scanner.ts:732  [INSIDE TRY WITH CATCH at server/services/market-scanner.ts:7]
    <- server/services/fx5-scanner.ts:895 try@server/services/fx5-scanner.ts:894  [INSIDE TRY WITH CATCH at server/services/fx5-scanner.ts:894:]
    <- server/services/fx5-scanner.ts:935 try@server/services/fx5-scanner.ts:934  [INSIDE TRY WITH CATCH at server/services/fx5-scanner.ts:934:]
    <- server/services/vts-runner.ts:1485 try@server/services/vts-runner.ts:1482  [INSIDE TRY WITH CATCH at server/services/vts-runner.ts:1482:]
    <- server/services/vts-runner.ts:3066 try@server/services/vts-runner.ts:3065  [INSIDE TRY WITH CATCH at server/services/vts-runner.ts:3065:]
    <- server/services/vts-runner.ts:5754 try@server/services/vts-runner.ts:5752  [INSIDE TRY WITH CATCH at server/services/vts-runner.ts:5752:]
    <- server/services/signal-orchestrator.ts:2060 try@server/services/signal-orchestrator.ts:2058  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:2556 try@server/services/signal-orchestrator.ts:2546  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
    <- server/services/signal-orchestrator.ts:2808 try@server/services/signal-orchestrator.ts:2806  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
  <- server/services/ohlc-cache.ts:103
  - getOHLCData @ server/services/ohlc-cache.ts:77  [SEEN: expanded earlier at server/services/ohlc-cache.ts:77]
  <- server/services/multi-timeframe-scanner.ts:142 try@server/services/multi-timeframe-scanner.ts:141  [INSIDE TRY WITH CATCH at server/services/multi-timeframe-sca]
  <- server/services/risk-concentration.ts:302 try@server/services/risk-concentration.ts:301  [INSIDE TRY WITH CATCH at server/services/risk-concentration.]
  <- server/services/active-execution-engine.ts:2144 try@server/services/active-execution-engine.ts:2141  [INSIDE TRY WITH CATCH at server/services/active-execution-en]
  <- server/services/reb-2-12-test-harness.ts:340 try@server/services/reb-2-12-test-harness.ts:339  [INSIDE TRY WITH CATCH at server/services/reb-2-12-test-harne]
  <- server/services/reb-2-14-historical-test.ts:256 try@server/services/reb-2-14-historical-test.ts:255  [INSIDE TRY WITH CATCH at server/services/reb-2-14-historical]
  <- server/services/reb-2-14-historical-test.ts:488 try@server/services/reb-2-14-historical-test.ts:487  [INSIDE TRY WITH CATCH at server/services/reb-2-14-historical]
  <- server/services/stage-b-validator.ts:102 try@server/services/stage-b-validator.ts:101  [INSIDE TRY WITH CATCH at server/services/stage-b-validator.t]
  <- server/services/stage-b-validator.ts:245 try@server/services/stage-b-validator.ts:243  [INSIDE TRY WITH CATCH at server/services/stage-b-validator.t]
  <- server/services/historic-signal-generator.ts:133 try@server/services/historic-signal-generator.ts:122  [INSIDE TRY WITH CATCH at server/services/historic-signal-gen]
  <- server/routes.ts:14622 try@server/routes.ts:14621  [INSIDE TRY WITH CATCH at server/routes.ts:14621: that handle]
  <- server/scripts/diagnostic-11.4G.ts:62 try@server/scripts/diagnostic-11.4G.ts:61  [INSIDE TRY WITH CATCH at server/scripts/diagnostic-11.4G.ts:]
```

## L12 exchanges/kraken/kraken.ts:407
- reader A (OBJ4_L1_READER_A.md): class `COUNTED` | evidence: Pagination is turned on by two callers. (1) historic-signal-generator.ts:133-138 (PAGINATION_ENABLED = true :59) -> catch :209-211 `errorCount++` -> returned result, read at routes.ts:18002 (entry: route, catch :18005). (2) exit-strategy-replay-service.ts:188-189 via ohlc-cache.ts:90-91 (no catch) -> fetchOhlcForReplay <- replayAndPersist :338 (outside its try at :382) -> vts-service.ts:1194-1195 console.warn. The strongest is (1).
- reader B (OBJ4_L1_READER_B.md): class `COUNTED` | evidence: same downstream as L11: historic-signal-generator.ts:211, :227; replay path ends in a log
- walk own_try: server/exchanges/kraken/kraken.ts:402
```
- getOHLCData @ server/exchanges/kraken/kraken.ts:269  [SEEN: expanded earlier at server/exchanges/kraken/kraken.ts:269]
```

## L13 markets/kraken-asset-pairs-service.ts:484
- reader A (OBJ4_L1_READER_A.md): class `LOG-ONLY` | evidence: Up: initialize :502 <- index.ts:661 -> catch :692-694 console.error. refresh() <- routes.ts:10008 -> catch :10026-10032 (console.error, 500). Also scripts/diagnostic-11.4G-2.ts:101 (manual script).
- reader B (OBJ4_L1_READER_B.md): class `LOG-ONLY` | evidence: rethrow :486 → initialize :502-506 → index.ts:661 inside try whose catch logs "Non-fatal"; routes.ts:10008 → route catch console.error + 500; scripts/diagnostic-11.4G-2.ts:101
- walk own_try: server/markets/kraken-asset-pairs-service.ts:305
```
- refresh @ server/markets/kraken-asset-pairs-service.ts:296  text_only={'count': 4, 'first': ['server/services/config-change-handler.ts:47', 'server/services/config-change-handler.ts:94', 'server/routes.ts:6039', 'server/routes.ts:10543']}  (+10 test-file refs, not walked)
  <- server/markets/kraken-asset-pairs-service.ts:502
  - initialize @ server/markets/kraken-asset-pairs-service.ts:495  text_only={'count': 12, 'first': ['server/services/trailing-exit-controller.ts:1415', 'server/services/cognitive-tuner.ts:242', 'server/services/unified-filter-gateway.ts:65', 'server/index.ts:322', 'server/index.ts:437', 'server/index.ts:440', 'server/index.ts:484', 'server/index.ts:640', 'server/index.ts:707', 'server/index.ts:746', 'server/index.ts:774', 'server/index.ts:1131']}  (+1 test-file refs, not walked)
    <- server/index.ts:661 try@server/index.ts:657  [INSIDE TRY WITH CATCH at server/index.ts:657: that handler d]
  <- server/routes.ts:10008 try@server/routes.ts:10004  [INSIDE TRY WITH CATCH at server/routes.ts:10004: that handle]
  <- server/scripts/diagnostic-11.4G-2.ts:101
  - runBlueChipAudit @ server/scripts/diagnostic-11.4G-2.ts:91
    <- server/scripts/diagnostic-11.4G-2.ts:215 try@server/scripts/diagnostic-11.4G-2.ts:214  [INSIDE TRY WITH CATCH at server/scripts/diagnostic-11.4G-2.t]
```

## L14 services/active-engine-service.ts:1023
- reader A (OBJ4_L1_READER_A.md): class `LOG-ONLY` | evidence: -> catch :1073 rethrows :1088 -> job runner: either operation-queue.ts:160-194 (one retry, then reject) or direct `job()` (:754) -> catch :1110-1116 does not rethrow, console.error :1111.
- reader B (OBJ4_L1_READER_B.md): class `LOG-ONLY` | evidence: rethrow :1025 → L15 catch :1073 (rethrows :1088) → operation-queue.ts:155-190 (one retry, then reject) → :1110-1116 console.error, returns {success:false}. Callers: routes.ts:3514 (result returned without a success check), routes.ts:11074 and :11147 (400/409). No alert on the path
- walk own_try: server/services/active-engine-service.ts:956
```
- anonymous function passed to run @ server/services/active-engine-service.ts:771  [ANONYMOUS: no name to search; the reader walks it]
```

## L15 services/active-engine-service.ts:1073
- reader A (OBJ4_L1_READER_A.md): class `LOG-ONLY` | evidence: Rethrow :1088 -> (queue retry/reject) -> :1110-1116, same as L14.
- reader B (OBJ4_L1_READER_B.md): class `LOG-ONLY` | evidence: rethrow :1088 → queue (one retry) → :1110-1116 log + {success:false}; callers as L14
- walk own_try: server/services/active-engine-service.ts:774
```
- anonymous function passed to run @ server/services/active-engine-service.ts:771  [ANONYMOUS: no name to search; the reader walks it]
```

## L17 services/active-engine-service.ts:1499
- reader A (OBJ4_L1_READER_A.md): class `LOG-ONLY` | evidence: -> queue operation-queue.ts:160-194 (one retry, reject) -> catch :1540-1546, console.error, no rethrow.
- reader B (OBJ4_L1_READER_B.md): class `LOG-ONLY` | evidence: rethrow :1501 → queue (one retry, then reject) → :1540-1545 log + {success:false}. Callers: routes.ts:3711 and :3810 (check only `refusal`), :11197 (400/409), services/guardrail-policy.ts:433 (result ignored)
- walk own_try: server/services/active-engine-service.ts:1139
```
- anonymous function passed to activeOperationQueue.enqueue @ server/services/active-engine-service.ts:1138  [ANONYMOUS: no name to search; the reader walks it]
```

## L19 services/active-engine-service.ts:1719
- reader A (OBJ4_L1_READER_A.md): class `LOUD (conditional: connection-class error and database still unanswered after 60 s)` | evidence: Rethrow -> catch :1781; paperStarted is still false (set at :1723), so a connection-class error is rethrown (:1785-1787) -> withBootRetry index.ts:627-629 -> db-boot-wait.ts:113-122 -> waitForDatabase raises the alert after BOOT_WAIT_ALERT_AFTER_MS (:44, :87-96; raise = addAlert :135-139). Any other error ends at console.error :1789 (log only).
- reader B (OBJ4_L1_READER_B.md): class `LOUD (conditional: connection-class error only, and only if the database stays down past the alert threshold); other errors end in a log` | evidence: rethrow :1721 → :1781 → :1785-1788 rethrows connection-class while !paperStarted → index.ts:627-629 withBootRetry (db-boot-wait.ts:108-124) → waitForDatabase raises an alert after BOOT_WAIT_ALERT_AFTER_MS (db-boot-wait.ts, `if (!raised && waitedMs >= …)`; raise → addAlert in productionBootWaitDeps). Other errors: :1789 console.error
- walk own_try: server/services/active-engine-service.ts:1717
```
- resumeActiveEngines @ server/services/active-engine-service.ts:1646  (+7 test-file refs, not walked)
  <- server/index.ts:628
  - anonymous function passed to withBootRetry @ server/index.ts:627  [ANONYMOUS: no name to search; the reader walks it]
```

## L21 services/active-execution-engine.ts:1160
- reader A (OBJ4_L2_READER_A.md): class `LOUD` | evidence: Rethrow (wrapped). `feePercentFor` is the order placer's fee callback (AEE:1836; `services/execution/order-placer.ts:76`, `:153`). The only non-test callers of `openOrder`/`closeOrder` are AEE:8316 and AEE:6063. Close hop: caught AEE:6074-6077, then `_countCloseRefusal`, then `addAlert` AEE:5600-5623 (strongest). Open hop: caught AEE:8326-8331, `recordOpenFailed` (counted).
- reader B (OBJ4_L2_READER_B.md): class `LOUD (via rethrow)` | evidence: wired into the placer AEE:1836; called at services/execution/order-placer.ts:76 (open) and :153 (close). Close: placer called AEE:6063, caught AEE:6074-6077, `_countCloseRefusal` calls `addAlert` AEE:5600-5623. Open: AEE:8316/8325, caught AEE:8326-8331 (counted only)
- walk own_try: server/services/active-execution-engine.ts:1158
```
- feePercentFor @ server/services/active-execution-engine.ts:1146  text_only={'count': 4, 'first': ['server/services/execution/order-placer.ts:55', 'server/services/execution/order-placer.ts:76', 'server/services/execution/order-placer.ts:153', 'server/services/active-execution-engine.ts:5941']}
  <- server/services/active-execution-engine.ts:1836
  - anonymous function (NewExpression) @ server/services/active-execution-engine.ts:1836  [ANONYMOUS: no name to search; the reader walks it]
```

## L26 services/active-session-reset.ts:288
- reader A (OBJ4_L2_READER_A.md): class `LOG-ONLY` | evidence: Rethrow goes to the outer catch `active-session-reset.ts:309-318` (console.error, returns the result; no rethrow).
- reader B (OBJ4_L2_READER_B.md): class `LOG-ONLY` | evidence: rethrow caught in the same function, active-session-reset.ts:309-318: console.error, returns `{success:false}`; no rethrow
- walk own_try: server/services/active-session-reset.ts:282
```
- hardResetActiveEngine @ server/services/active-session-reset.ts:143
  <- server/routes.ts:10980 try@server/routes.ts:10976  [INSIDE TRY WITH CATCH at server/routes.ts:10976: that handle]
  <- server/routes.ts:11277
  - anonymous function passed to activeOperationQueue.enqueue @ server/routes.ts:11277  [ANONYMOUS: no name to search; the reader walks it]
```

## L27 services/execution/position-close-latch.ts:104
- reader A (OBJ4_L2_READER_A.md): class `LOG-ONLY` | evidence: Rethrow chain: `withModeExclusive` `position-close-latch.ts:177-178`, then `storage.ts:5263`, catch `storage.ts:5266-5268` (rethrows), then `active-session-reset.ts:283`, catch :288-290 (rethrows), then catch :309-318 (log, return). Only non-test `acquireExclusive` caller is :178.
- reader B (OBJ4_L2_READER_B.md): class `LOG-ONLY` | evidence: only caller withModeExclusive position-close-latch.ts:178; only caller of that storage.ts:5263; storage.ts:5266-5268 log + rethrow; only caller of hardResetActiveEngineTables active-session-reset.ts:283; :288-290 log + rethrow; :309-317 log and return
- walk own_try: server/services/execution/position-close-latch.ts:93
```
- acquireExclusive @ server/services/execution/position-close-latch.ts:90
  <- server/services/execution/position-close-latch.ts:178
  - withModeExclusive @ server/services/execution/position-close-latch.ts:177  (+5 test-file refs, not walked)
    <- server/storage.ts:5263 try@server/storage.ts:5258  [INSIDE TRY WITH CATCH at server/storage.ts:5258: that handle]
```

## L28 services/guardrail-policy.ts:188
- reader A (OBJ4_L2_READER_A.md): class `LOG-ONLY` | evidence: Callers: constructor :144 (module-level `new GuardrailPolicyService()` :583) and `reloadRules` :197-199. `reloadRules` has no other reference (searched `reloadRules`). Static import chain from the entry point: `index.ts`, `routes.ts`, `services/trading-engine.ts`, `services/signal-orchestrator.ts`, `core/rtb/ready_to_buy_service.ts:53`, `guardrail-policy.ts`. So a failure is a module-load crash at boot.
- reader B (OBJ4_L2_READER_B.md): class `LOG-ONLY (module-load crash)` | evidence: constructor guardrail-policy.ts:144, instance built at module load :583; static value-import chain index.ts:8 -> routes.ts:16 -> services/trading-engine.ts:5 -> services/signal-orchestrator.ts:77 -> core/rtb/ready_to_buy_service.ts:53 -> guardrail-policy. `uncaughtException` not handled (unhandled-rejection-backstop.ts header); boot `.catch(handleBootFailure)` index.ts:1792 wraps the IIFE, not static imports
- walk own_try: server/services/guardrail-policy.ts:183
```
- loadCoherencyRules @ server/services/guardrail-policy.ts:182
  <- server/services/guardrail-policy.ts:144
  - new GuardrailPolicyService @ server/services/guardrail-policy.ts:143
    <- server/services/guardrail-policy.ts:583  [TOP LEVEL: module load or registration]
  <- server/services/guardrail-policy.ts:199
  - reloadRules @ server/services/guardrail-policy.ts:197  [NO REFERENCES in the program (script zero; not an UNREACHED-ASSERTED b]
```

## L29 services/guardrail-settings.ts:222
- reader A (OBJ4_L2_READER_A.md): class `LOG-ONLY` | evidence: All non-test callers catch `MoneyHeldUnavailable` without rethrowing: `asset_classes/xstock_spot/active-dispatch.ts:277-281` (warn, return); AEE:9134-9138 (warn, null); `guardrail-settings.ts:272-276` (warn, null); SO:2405-2410 (console.error, return); `services/trade-safety.ts:768-772` (console.error, returns a refusal code). None of these handler bodies alerts or counts.
- reader B (OBJ4_L2_READER_B.md): class `COUNTED (strongest downstream)` | evidence: callers: trade-safety.ts:768 caught :769-772, returns code `MONEY_HELD_UNAVAILABLE`, counted by `recordBlock` trade-safety.ts:962, :908-911 (rtbMetricsService.recordBlock; reader routes.ts:8683). Other callers log only: active-dispatch.ts:277-281 (asset_classes/xstock_spot); AEE:9134-9138; guardrail-settings.ts:272-276; signal-orchestrator.ts:2405-2410
- walk own_try: server/services/guardrail-settings.ts:195
```
- getMoneyHeld @ server/services/guardrail-settings.ts:191  (+10 test-file refs, not walked)
  <- server/services/guardrail-settings.ts:272 try@server/services/guardrail-settings.ts:271  [INSIDE TRY WITH CATCH at server/services/guardrail-settings.]
  <- server/services/signal-orchestrator.ts:2405 try@server/services/signal-orchestrator.ts:2404  [INSIDE TRY WITH CATCH at server/services/signal-orchestrator]
  <- server/services/active-execution-engine.ts:9134 try@server/services/active-execution-engine.ts:9133  [INSIDE TRY WITH CATCH at server/services/active-execution-en]
  <- server/services/trade-safety.ts:768 try@server/services/trade-safety.ts:767  [INSIDE TRY WITH CATCH at server/services/trade-safety.ts:767]
  <- server/asset_classes/xstock_spot/active-dispatch.ts:277 try@server/asset_classes/xstock_spot/active-dispatch.ts:276  [INSIDE TRY WITH CATCH at server/asset_classes/xstock_spot/ac]
```

## L36 services/signal-orchestrator.ts:618
- reader A (OBJ4_L2_READER_A.md): class `COUNTED` | evidence: Handler's own record: `core/observability/entry-gate-evidence.ts:301`, `recordEvidence` :87-94, which is drained only to stdout (:64-78). Rethrow: call sites SO:2724 (catch :2746: `patternEvalErrors++` :2754 and console.error; read in the log line :2761), and SO:3449, :3512, :3598, :3709 (catch :3781: evidence records and console.error). Strongest is the counter at :2754, whose only reader is a log line.
- reader B (OBJ4_L2_READER_B.md): class `COUNTED (strongest downstream; local counter that is only printed)` | evidence: callers :2724 (caught :2746-2755, `patternEvalErrors++` :2754, read in log :2761); :3449, :3512, :3598, :3709 (inside evaluateSymbol, caught :3781-3791, console.error only; evaluateSymbol's caller also has a log-only catch :2525-2527). No alert in any of these handlers
- walk own_try: None
```
- buildObservedSizedSignal @ server/services/signal-orchestrator.ts:610  [SEEN: expanded earlier at server/services/signal-orchestrator.ts:610]
```

## L39 services/trailing-exit-controller.ts:1471
- reader A (OBJ4_L2_READER_A.md): class `LOG-ONLY` | evidence: Retry arm :1478-1483 (warn). Throw arm: caught by `primeTECConfig` around :1533, which pushes to `failures` and sets `perClassStatus` without rethrowing, then throws an aggregate at :1560-1570; `index.ts:355-358` console.error and `process.exit(1)`. `primeTECConfig` has one non-test caller (`index.ts:354`).
- reader B (OBJ4_L2_READER_B.md): class `LOG-ONLY (handled transient-retry arm)` | evidence: trailing-exit-controller.ts:1473-1483
- walk own_try: server/services/trailing-exit-controller.ts:1467
```
- primeOneAssetClass @ server/services/trailing-exit-controller.ts:1464
  <- server/services/trailing-exit-controller.ts:1533 try@server/services/trailing-exit-controller.ts:1532  [INSIDE TRY WITH CATCH at server/services/trailing-exit-contr]
```

## L40 storage.ts:4432
- reader A (OBJ4_L2_READER_A.md): class `LOG-ONLY` | evidence: Handled arm :4439-4456.
- reader B (OBJ4_L2_READER_B.md): class `LOG-ONLY (handled duplicate arm)` | evidence: storage.ts:4439-4456
- walk own_try: server/storage.ts:4429
```
- createActiveOpenPosition @ server/storage.ts:4407  text_only={'count': 3, 'first': ['shared/schema.ts:2131', 'shared/schema.ts:2197', 'shared/schema.ts:2221']}  (+22 test-file refs, not walked)
  <- server/storage.ts:768  [INTERFACE MEMBER DECLARATION (not a call; calls through the ]
  <- server/services/active-execution-engine.ts:8811 try@server/services/active-execution-engine.ts:8578  [INSIDE TRY WITH CATCH at server/services/active-execution-en]
```

## L41 storage.ts:5266
- reader A (OBJ4_L2_READER_A.md): class `LOG-ONLY` | evidence: Only non-test caller `active-session-reset.ts:283`; catch :288-290 rethrows; catch :309-318 logs and returns.
- reader B (OBJ4_L2_READER_B.md): class `LOG-ONLY` | evidence: sole caller active-session-reset.ts:283; :288-290 log + rethrow; :309-318 log, return `{success:false}`
- walk own_try: server/storage.ts:5258
```
- hardResetActiveEngineTables @ server/storage.ts:5255  (+1 test-file refs, not walked)
  <- server/services/active-session-reset.ts:283 try@server/services/active-session-reset.ts:282  [INSIDE TRY WITH CATCH at server/services/active-session-rese]
```

