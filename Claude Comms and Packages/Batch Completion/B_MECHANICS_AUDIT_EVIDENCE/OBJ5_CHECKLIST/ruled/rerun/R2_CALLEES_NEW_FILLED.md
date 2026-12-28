# R2 callee table, NEW callees only (64 of 154; the other 90 are shared with R1)

## server/asset_classes/xstock_spot/active-dispatch.ts orch.dispatchExternalSignal
items: 7
REACHES THE CALL: yes: returns buildSizedSignalForStrategy, which has a STAMP_MISSING throw and unguarded awaits outside any try (server/services/signal-orchestrator.ts:917, server/services/signal-orchestrator.ts:1378, server/services/signal-orchestrator.ts:1388)

## server/asset_classes/xstock_spot/active-dispatch.ts storage.getGuardrailsV2
items: 6
REACHES THE CALL: yes: awaited db select with no try; a query rejection propagates (server/storage.ts:1007)

## server/asset_classes/xstock_spot/eval-cycle.ts maybeOpenTwin
items: 6
REACHES THE CALL: no: catches its own throws and returns void after logging TWIN_FAIL, letter P (server/services/vts-runner.ts:5579)

## server/asset_classes/xstock_spot/eval-cycle.ts registerOpenVtsTrade
items: 6
REACHES THE CALL: no: catches its own throws (the awaited persist) and returns null, letter R (server/services/vts-runner.ts:5414)

## server/asset_classes/xstock_spot/eval-cycle.ts resolveCorrelationInputs
items: 6
REACHES THE CALL: yes: no try; the awaited reference-bar reads (DB or exchange fetch) reject through it (server/core/metrics/pair-correlation.ts:180, server/core/metrics/pair-correlation.ts:189)

## server/asset_classes/xstock_spot/scanner.ts evaluateXstockPairForVTS
items: 7
REACHES THE CALL: no: catches its own throws and returns void after counting and logging EVAL_PAIR_ERROR, letter P (server/asset_classes/xstock_spot/eval-cycle.ts:1496)

## server/core/filters/signal_quality_evaluator.ts import('../governance/amr-gates.js')
items: 5
REACHES THE CALL: yes: module load can reject

## server/core/filters/signal_quality_evaluator.ts storage.getScreenerFilters
items: 1
REACHES THE CALL: yes: awaited db select with no try; a query rejection propagates (server/storage.ts:1212)

## server/core/rtb/ready_to_buy_service.ts computeRefreshRegimeInputs
items: 1
REACHES THE CALL: no: catches its own throws and returns {inputs: null, miss: 'mce_context_absent'}, letter R (server/core/metrics/regime-inputs.ts:163)

## server/core/rtb/ready_to_buy_service.ts db.execute
items: 1
REACHES THE CALL: yes: drizzle query rejects on a database error (server/db.ts:111)

## server/core/rtb/ready_to_buy_service.ts import('../../db.js')
items: 1
REACHES THE CALL: yes: module load can reject

## server/core/rtb/ready_to_buy_service.ts import('../../exchanges/kraken/kraken-websocket-adapter.js')
items: 2
REACHES THE CALL: yes: module load can reject

## server/core/rtb/ready_to_buy_service.ts import('../../services/data-archive/signal-eval-archiver.js')
items: 1
REACHES THE CALL: yes: module load can reject

## server/core/rtb/ready_to_buy_service.ts import('../../services/module-constants-service.js')
items: 1
REACHES THE CALL: yes: module load can reject

## server/core/rtb/ready_to_buy_service.ts import('drizzle-orm')
items: 1
REACHES THE CALL: yes: module load can reject

## server/core/rtb/ready_to_buy_service.ts storage.deleteRtbSignals
items: 1
REACHES THE CALL: yes: awaited db delete with no try (server/storage.ts:5180)

## server/core/rtb/ready_to_buy_service.ts storage.getActiveOpenPositions
items: 1
REACHES THE CALL: yes: awaited db select with no try (server/storage.ts:4484)

## server/core/rtb/ready_to_buy_service.ts storage.getSystemContext
items: 1
REACHES THE CALL: yes: awaited db select with no try (server/storage.ts:4955)

## server/core/rtb/ready_to_buy_service.ts storage.upsertRtbSignal
items: 2
REACHES THE CALL: yes: awaited db upsert with no try (server/storage.ts:5039)

## server/core/rtb/ready_to_buy_service.ts tclWatchdog.checkSignalThresholdLive
items: 2
REACHES THE CALL: yes: no try; awaits getLivePoolCount, whose storage.getRtbSignals reads reject through (server/core/rtb/tcl_watchdog.ts:157)

## server/core/rtb/ready_to_buy_service.ts this.getPoolSize
items: 2
REACHES THE CALL: yes: no try; awaits getQueuedSignals, whose storage.getRtbSignals reads reject through (server/core/rtb/ready_to_buy_service.ts:1686)

## server/services/active-execution-engine.ts aj19bDiagnostic.logOpen
items: 19
REACHES THE CALL: yes: awaited storage.getActiveOpenPositions with no try, when the diagnostic is enabled (server/services/aj19b-lifecycle-diagnostic.ts:193)

## server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation
items: 18
REACHES THE CALL: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)

## server/services/active-execution-engine.ts getMoneyHeld
items: 19
REACHES THE CALL: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)

## server/services/active-execution-engine.ts import('./data-archive/decision-provenance.js')
items: 19
REACHES THE CALL: yes: module load can reject

## server/services/active-execution-engine.ts import('./data-archive/exit-decision-archiver.js')
items: 1
REACHES THE CALL: yes: module load can reject

## server/services/active-execution-engine.ts readyToBuyService.finalizePromotion
items: 4
REACHES THE CALL: no: catches its own throws and returns a typed FinalizeOutcome ('delete_pending', 'parked_memory' and similar), letter R (server/core/rtb/ready_to_buy_service.ts:2003, server/core/rtb/ready_to_buy_service.ts:2029; the pending-delete retry loop's catch only logs and continues, P, server/core/rtb/ready_to_buy_service.ts:2191)

## server/services/active-execution-engine.ts resolveEntryYardstick
items: 1
REACHES THE CALL: no: catches its own throws and returns {median: null, basis: 'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63)

## server/services/active-execution-engine.ts storage.consumeSignalBySymbol
items: 19
REACHES THE CALL: yes: awaited db update with no try (server/storage.ts:1717)

## server/services/active-execution-engine.ts storage.createActiveOpenPosition
items: 14
REACHES THE CALL: partly: throws on a malformed carried epoch, rethrows a failed insert that is not the lost-race duplicate (or has no winner row), and the winner select inside the catch can reject (server/storage.ts:4424, server/storage.ts:4461, server/storage.ts:4445) / a lost-race duplicate returns {position: winner, created: false}, letter R (server/storage.ts:4455)

## server/services/active-execution-engine.ts storage.deleteClosedTrade
items: 19
REACHES THE CALL: yes: awaited db delete with no try (server/storage.ts:4518)

## server/services/active-execution-engine.ts this._joinVenueQuietStanding
items: 1
REACHES THE CALL: no: catches its own throws and returns void after logging, letter P (server/services/active-execution-engine.ts:1600)

## server/services/active-execution-engine.ts this._ladderFlushIfDue
items: 7
REACHES THE CALL: no: catches its own throws and returns void after logging, letter P (server/services/active-execution-engine.ts:1755)

## server/services/active-execution-engine.ts this._processPendingMaker
items: 7
REACHES THE CALL: yes: awaited drop and storage calls sit outside any try (server/services/active-execution-engine.ts:2674, server/services/active-execution-engine.ts:2802, server/services/active-execution-engine.ts:2835)

## server/services/active-execution-engine.ts this.checkExitConditions
items: 7
REACHES THE CALL: yes: throw statement outside try and unguarded awaits (server/services/active-execution-engine.ts:5031, server/services/active-execution-engine.ts:5153)

## server/services/active-execution-engine.ts this.closePosition
items: 14
REACHES THE CALL: yes: withPositionClose has try/finally with no catch, and the body awaits storage.getActiveOpenPosition outside any try (server/services/execution/position-close-latch.ts:158, server/services/active-execution-engine.ts:5890)

## server/services/active-execution-engine.ts this.executePromotedSignal
items: 4
REACHES THE CALL: no: catches its own throws and returns {opened: false, stage: 'OTHER', reason: 'promoted_signal_exception: ...'}, letter R (server/services/active-execution-engine.ts:7605)

## server/services/active-execution-engine.ts this.executeSimulatedTrade
items: 4
REACHES THE CALL: partly: awaits before the outer try reject through, and a non-FeeUnpricedError is rethrown (server/services/active-execution-engine.ts:7700, server/services/active-execution-engine.ts:8526, server/services/active-execution-engine.ts:8327) / the outer catch returns {opened: false, stage: 'TRADE_INSERT_ERROR'}, letter R (server/services/active-execution-engine.ts:9173), or after the open was counted {opened: true, postOpenError}, letter P (server/services/active-execution-engine.ts:9165)

## server/services/active-execution-engine.ts this.processSignal
items: 1
REACHES THE CALL: no: catches its own throws and returns {opened: false, stage: 'OTHER', reason}, letter R (server/services/active-execution-engine.ts:9515)

## server/services/active-execution-engine.ts this.recordPromotionAttemptRow
items: 4
REACHES THE CALL: no: its callee writePromotionAttemptRow catches, counts the lost row, logs and returns void, letter P (server/services/active-execution-engine.ts:586)

## server/services/daily-loss-budget.ts compute24hSnapshot
items: 1
REACHES THE CALL: yes: awaited imports and database reads with no try (server/services/daily-loss-budget.ts:138, server/services/daily-loss-budget.ts:151)

## server/services/daily-loss-budget.ts doKill
items: 1
REACHES THE CALL: yes: awaited import and tripKillSwitch with no try (server/services/daily-loss-budget.ts:396)

## server/services/daily-loss-budget.ts fireAlert
items: 3
REACHES THE CALL: no: catches its own throws and returns void after logging, letter P (server/services/daily-loss-budget.ts:271, server/services/daily-loss-budget.ts:292)

## server/services/daily-loss-budget.ts import('./active-execution-engine.js')
items: 1
REACHES THE CALL: yes: module load can reject

## server/services/fx5-scanner.ts emitStage3Events
items: 9
REACHES THE CALL: no: no catch; synchronous in-memory emit with no await or throw (the broadcast promise is not awaited), returns void, letter P (server/services/stage3-emitter.ts:268)

## server/services/fx5-scanner.ts updateStage3Cache
items: 9
REACHES THE CALL: no: no catch; synchronous in-memory state merge with no await or throw, returns the new Stage3State, letter P (server/services/stage3-state-cache.ts:145)

## server/services/rtb-retirement-ask.ts resolveEntryYardstick
items: 2
REACHES THE CALL: no: catches its own throws and returns {median: null, basis: 'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63)

## server/services/trade-safety.ts storage.getLastClosedAtForSymbol
items: 2
REACHES THE CALL: yes: awaited db select with no try (server/storage.ts:4275)

## server/services/trailing-exit-controller.ts getModuleConstants
items: 1
REACHES THE CALL: yes: no try; loadModule awaits a db select that can reject (server/services/module-constants-service.ts:123)

## throw server/asset_classes/xstock_spot/active-dispatch.ts:234
items: 4
REACHES THE CALL: yes: throw statement

## throw server/asset_classes/xstock_spot/active-dispatch.ts:239
items: 5
REACHES THE CALL: yes: throw statement

## throw server/core/calculations/expectancy.ts:586
items: 1
REACHES THE CALL: yes: throw statement

## throw server/core/math/cost-model.ts:100
items: 1
REACHES THE CALL: yes: throw statement

## throw server/core/math/cost-model.ts:90
items: 1
REACHES THE CALL: yes: throw statement

## throw server/core/rtb/ready_to_buy_service.ts:3054
items: 2
REACHES THE CALL: yes: throw statement

## throw server/core/rtb/ready_to_buy_service.ts:854
items: 1
REACHES THE CALL: yes: throw statement

## throw server/core/trading/exit-trigger.ts:81
items: 1
REACHES THE CALL: yes: throw statement

## throw server/services/active-execution-engine.ts:9136
items: 19
REACHES THE CALL: yes: throw statement

## throw server/services/market-context-engine.ts:1333
items: 3
REACHES THE CALL: yes: throw statement

## throw server/services/market-context-engine.ts:1368
items: 5
REACHES THE CALL: yes: throw statement

## throw server/services/market-context-engine.ts:1389
items: 6
REACHES THE CALL: yes: throw statement

## throw server/services/market-context-engine.ts:1396
items: 6
REACHES THE CALL: yes: throw statement

## throw server/services/market-context-engine.ts:1421
items: 6
REACHES THE CALL: yes: throw statement

## throw server/services/signal-orchestrator.ts:917
items: 2
REACHES THE CALL: yes: throw statement
