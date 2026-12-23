# R1 callee table · 116 callees over 723 items

## server/asset_classes/xstock_spot/active-dispatch.ts getMoneyHeld
items: 1
REACHES THE CALL: yes: throws MoneyHeldUnavailable for non-paper mode and for every failed read or check; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)

## server/asset_classes/xstock_spot/active-dispatch.ts raiseColdTickFillAlert
items: 1
REACHES THE CALL: no: catches its own throws and returns void (the alert failure is logged), letter P (server/asset_classes/xstock_spot/active-dispatch.ts:113-115)

## server/asset_classes/xstock_spot/active-dispatch.ts raiseStaleFillAlert
items: 1
REACHES THE CALL: no: catches its own throws and returns void (the alert failure is logged), letter P (server/asset_classes/xstock_spot/active-dispatch.ts:130-132)

## server/asset_classes/xstock_spot/active-dispatch.ts resolveXstockFillSafetyConfig
items: 1
REACHES THE CALL: no: catches its own throws and returns null, letter R (server/asset_classes/xstock_spot/fill-safety-config.ts:101-106)

## server/asset_classes/xstock_spot/active-dispatch.ts storage.getSystemContext
items: 1
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4955-4958)

## server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockFamilyIMF
items: 6
REACHES THE CALL: no: catches its own throws and returns a normal FamilyIMFResult with the family whose config lookup threw skipped (continue), letter S (server/asset_classes/xstock_spot/imf-evaluator.ts:130-138)

## server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockGlobalFilter
items: 6
REACHES THE CALL: partly: getConstant is awaited outside any try and rejects to the caller (server/asset_classes/xstock_spot/global-filter.ts:165, server/services/module-constants-service.ts:184) / a config lookup throw returns {passed:false, failureReason:config_lookup_failed}, letter R (server/asset_classes/xstock_spot/global-filter.ts:98-100)

## server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockPatternFilter
items: 5
REACHES THE CALL: partly: getConstant is awaited outside any try and rejects to the caller (server/asset_classes/xstock_spot/pattern-filter.ts:247, server/services/module-constants-service.ts:184) / a config lookup throw returns {passed:false, pattern_config_lookup_failed_*}, letter R (server/asset_classes/xstock_spot/pattern-filter.ts:155-165)

## server/asset_classes/xstock_spot/eval-cycle.ts import('../../services/data-archive/signal-eval-archiver.js')
items: 6
REACHES THE CALL: yes: module load can reject

## server/asset_classes/xstock_spot/fill-safety-config.ts getModuleConstants
items: 1
REACHES THE CALL: yes: loadModule awaits the database query with no try (server/services/module-constants-service.ts:235, :123-126)

## server/asset_classes/xstock_spot/scanner.ts Promise.all
items: 5
REACHES THE CALL: yes: rejects if any of the four getConstant reads rejects (server/asset_classes/xstock_spot/scanner.ts:807-812, server/services/module-constants-service.ts:184)

## server/asset_classes/xstock_spot/scanner.ts _yield46b.maybeYield
items: 10
REACHES THE CALL: no: catches its own throws and returns void (there is no catch; its only await is a setImmediate promise with no reject path), letter P (server/services/scan-yield.ts:61-68)

## server/asset_classes/xstock_spot/scanner.ts db.execute
items: 16
REACHES THE CALL: yes: a drizzle query promise rejects on a database error; nothing wraps the client call (server/db.ts:111)

## server/asset_classes/xstock_spot/scanner.ts getConstant
items: 8
REACHES THE CALL: yes: loadModule awaits the database query with no try (server/services/module-constants-service.ts:184, :123-126)

## server/asset_classes/xstock_spot/scanner.ts import('../../services/module-constants-service.js')
items: 16
REACHES THE CALL: yes: module load can reject

## server/asset_classes/xstock_spot/scanner.ts import('../../services/xstock-ohlc-cache.js')
items: 8
REACHES THE CALL: yes: module load can reject

## server/asset_classes/xstock_spot/scanner.ts import('./eval-cycle.js')
items: 1
REACHES THE CALL: yes: module load can reject

## server/asset_classes/xstock_spot/scanner.ts loadXstockFilterConfigs
items: 1
REACHES THE CALL: no: catches its own throws and returns a bundle with null rows or missing families, the same form as absent rows, letter P (server/asset_classes/xstock_spot/eval-cycle.ts:148-156)

## server/asset_classes/xstock_spot/scanner.ts xstockOhlcCache.getOHLCDataBatch
items: 8
REACHES THE CALL: yes: snapshot read and live aggregation are awaited with no try; also throws for unsupported intervals (server/services/xstock-ohlc-cache.ts:343, :346, :272, :372)

## server/core/filters/signal_quality_evaluator.ts getSQEThresholdsFromConfig
items: 2
REACHES THE CALL: no: catches its own throws and returns the module_constants or static default thresholds, letter S (server/core/filters/signal_quality_evaluator.ts:206-247)

## server/core/rtb/ready_to_buy_service.ts signalQualityEvaluator.evaluate
items: 1
REACHES THE CALL: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)

## server/core/rtb/ready_to_buy_service.ts storage.getRtbSignalById
items: 1
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:5150-5153)

## server/core/rtb/ready_to_buy_service.ts this.acquireRefreshedInputs
items: 2
REACHES THE CALL: yes: unwrapped synchronous calls reject the async method, e.g. computeNetGeometry throws (server/core/rtb/ready_to_buy_service.ts:817, server/core/math/cost-model.ts:313); the regime fetch itself is caught inside computeRefreshRegimeInputs (server/core/metrics/regime-inputs.ts:161-163)

## server/core/rtb/tcl_watchdog.ts this.getLivePoolCount
items: 1
REACHES THE CALL: yes: two storage.getRtbSignals reads are awaited with no try (server/core/rtb/tcl_watchdog.ts:157-158)

## server/services/active-execution-engine.ts _park
items: 2
REACHES THE CALL: no: catches its own throws and returns 'not_disposed' (a parkUnclaimed throw is counted), letter R (server/services/active-execution-engine.ts:7299-7303)

## server/services/active-execution-engine.ts addAlert
items: 1
REACHES THE CALL: yes: no try around the category assert or the locked file write (server/services/system-alerts.ts:514, :524-540)

## server/services/active-execution-engine.ts aj19bDiagnostic.logClose
items: 1
REACHES THE CALL: yes: storage.getActiveOpenPositions is awaited with no try (server/services/aj19b-lifecycle-diagnostic.ts:245)

## server/services/active-execution-engine.ts awaited value _openFillPromise
items: 10
REACHES THE CALL: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)

## server/services/active-execution-engine.ts buildSettingsFromGuardrails
items: 3
REACHES THE CALL: yes: guardrails read unwrapped, throws on no row, and rethrows non-MoneyHeldUnavailable errors (server/services/guardrail-settings.ts:261, :263, :274)

## server/services/active-execution-engine.ts checkGuardrailRisk
items: 14
REACHES THE CALL: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)

## server/services/active-execution-engine.ts emitCloseLearningAndArchive
items: 4
REACHES THE CALL: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)

## server/services/active-execution-engine.ts evaluateTECExit
items: 2
REACHES THE CALL: yes: async with no try; resolveTECConstants calls resolveTECConfig, which throws (server/services/tec-evaluator.ts:280, :252; server/services/trailing-exit-controller.ts:338)

## server/services/active-execution-engine.ts evaluateXstockPriceLiveness
items: 12
REACHES THE CALL: no: catches its own throws and returns {live:false, reason: liveness_timeout / liveness_query_error / liveness_error}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-245)

## server/services/active-execution-engine.ts getActivePositions
items: 2
REACHES THE CALL: yes: storage read awaited with no try (server/services/trade-safety.ts:99, :107)

## server/services/active-execution-engine.ts getDepthSnapshot
items: 8
REACHES THE CALL: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212)

## server/services/active-execution-engine.ts getRatioStampInputs
items: 7
REACHES THE CALL: yes: getAnchorState and the anchor-event query are awaited with no try (server/services/portfolio-anchor-service.ts:84, :86-91)

## server/services/active-execution-engine.ts getTickerWitness
items: 5
REACHES THE CALL: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276)

## server/services/active-execution-engine.ts import('../core/governance/amr-gates.js')
items: 3
REACHES THE CALL: yes: module load can reject

## server/services/active-execution-engine.ts import('../core/governance/strategy-modes.js')
items: 1
REACHES THE CALL: yes: module load can reject

## server/services/active-execution-engine.ts import('../core/metrics/calibration-epoch.js')
items: 1
REACHES THE CALL: yes: module load can reject

## server/services/active-execution-engine.ts import('../core/metrics/outcome-feedback-store.js')
items: 1
REACHES THE CALL: yes: module load can reject

## server/services/active-execution-engine.ts import('./amr-weather-report.js')
items: 1
REACHES THE CALL: yes: module load can reject

## server/services/active-execution-engine.ts import('./data-archive/signal-eval-archiver.js')
items: 21
REACHES THE CALL: yes: module load can reject

## server/services/active-execution-engine.ts import('./market-context-engine.js')
items: 1
REACHES THE CALL: yes: module load can reject

## server/services/active-execution-engine.ts import('./portfolio-anchor-service.js')
items: 7
REACHES THE CALL: yes: module load can reject

## server/services/active-execution-engine.ts import('./system-alerts.js')
items: 1
REACHES THE CALL: yes: module load can reject

## server/services/active-execution-engine.ts import('./trailing-exit-controller.js')
items: 9
REACHES THE CALL: yes: module load can reject

## server/services/active-execution-engine.ts livePricingAdapter.getPriceWithFallback
items: 1
REACHES THE CALL: no: catches its own throws and returns the cached quote tagged source 'last_known_good', or null when nothing is cached, letter R (server/services/live-pricing-adapter.ts:1516-1535; the exit monitor rejects that source, server/services/active-execution-engine.ts:4030)

## server/services/active-execution-engine.ts marketVolumeCache.getVolume
items: 5
REACHES THE CALL: no: catches its own throws and returns a usable-looking volume (0 on a fetch error, VERY_LOW on a key or class refusal), letter S (server/services/market-volume-cache.ts:175-177, :110-115, :94)

## server/services/active-execution-engine.ts readyToBuyService.getRankedSignals
items: 2
REACHES THE CALL: yes: getQueuedSignals is awaited outside any try (server/core/rtb/ready_to_buy_service.ts:2435)

## server/services/active-execution-engine.ts readyToBuyService.promoteSignal
items: 1
REACHES THE CALL: yes: the outer try has only a finally, so a storage read throw propagates (server/core/rtb/ready_to_buy_service.ts:1858-1859, :1970)

## server/services/active-execution-engine.ts resolveCloseFillContractConfig
items: 8
REACHES THE CALL: no: catches its own throws and returns null, letter R (server/services/execution/close-fill-contract-config.ts:98-103)

## server/services/active-execution-engine.ts resolveEngineRestFallback
items: 1
REACHES THE CALL: partly: takeToken and the parsing of the ticker payload are outside the try and can throw (server/services/market-data/engine-rest-fallback.ts:52, :67-70) / a getTicker rejection returns {kind:skip, reason, error}, letter R (:58-60)

## server/services/active-execution-engine.ts resolveFillDepthGateConfig
items: 8
REACHES THE CALL: no: catches its own throws and returns null, letter R (server/services/execution/depth-gate-config.ts:88-96)

## server/services/active-execution-engine.ts storage.closePaperXstockTrade
items: 4
REACHES THE CALL: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)

## server/services/active-execution-engine.ts storage.createActiveTradeLog
items: 30
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)

## server/services/active-execution-engine.ts storage.createClosedTrade
items: 5
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)

## server/services/active-execution-engine.ts storage.deleteActiveOpenPosition
items: 1
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4492)

## server/services/active-execution-engine.ts storage.getActiveOpenPosition
items: 19
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)

## server/services/active-execution-engine.ts storage.getActiveOpenPositions
items: 25
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)

## server/services/active-execution-engine.ts storage.getGuardrailsV2
items: 2
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:1007-1010)

## server/services/active-execution-engine.ts storage.getLastClosedAtForSymbol
items: 1
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4275-4279)

## server/services/active-execution-engine.ts storage.getSystemContext
items: 1
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4955-4958)

## server/services/active-execution-engine.ts storage.updateActiveOpenPosition
items: 3
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)

## server/services/active-execution-engine.ts storage.updateClosedTrade
items: 2
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)

## server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow
items: 14
REACHES THE CALL: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)

## server/services/active-execution-engine.ts this._countCloseRefusal
items: 32
REACHES THE CALL: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)

## server/services/active-execution-engine.ts this._evaluateOpenDepthGate
items: 14
REACHES THE CALL: no: catches its own throws and returns {pass:false, reason} when the config is unresolved or the depth read is null; the callees do the catching (a failed yardstick read instead lets the entry pass, letter S, :1308-1310); synchronous helpers were not traced, letter R (server/services/active-execution-engine.ts:1177-1178, :1213-1217; server/services/execution/depth-gate-config.ts:88-96; server/services/execution/depth-source.ts:209-212; server/asset_classes/xstock_spot/entry-spread-plausibility.ts:62-64)

## server/services/active-execution-engine.ts this._outageCycleTransition
items: 5
REACHES THE CALL: no: catches its own throws and returns the open-positions list (a failed recovery booking is logged and the hit stays held; a file-write failure is logged), letter P (server/services/active-execution-engine.ts:5752-5761, :5688-5689, :3314)

## server/services/active-execution-engine.ts this._recordBookStateEvent
items: 2
REACHES THE CALL: no: catches its own throws and returns void (the persist failure is logged), letter P (server/services/active-execution-engine.ts:1718-1720)

## server/services/active-execution-engine.ts this._recordPriceSkip
items: 14
REACHES THE CALL: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)

## server/services/active-execution-engine.ts this._refuseFillEconomics
items: 14
REACHES THE CALL: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)

## server/services/active-execution-engine.ts this._refuseLevelAtFill
items: 7
REACHES THE CALL: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)

## server/services/active-execution-engine.ts this._refuseMissingEntryCost
items: 5
REACHES THE CALL: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)

## server/services/active-execution-engine.ts this._refuseUnresolvedRecord
items: 5
REACHES THE CALL: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)

## server/services/active-execution-engine.ts this._resolveOpenTradeRecord
items: 5
REACHES THE CALL: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)

## server/services/active-execution-engine.ts this._warnEntryCostFromRecord
items: 2
REACHES THE CALL: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)

## server/services/active-execution-engine.ts this.orderPlacer.closeOrder
items: 6
REACHES THE CALL: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)

## server/services/active-execution-engine.ts validatePaperOrderWithVenue
items: 12
REACHES THE CALL: partly: pair lookup and decimal formatting are outside the try and can throw (server/services/execution/venue-validate.ts:123, :144-145) / an addOrder rejection or timeout returns {outcome: rejected or skipped}, letter R (:152-156)

## server/services/daily-loss-budget.ts computeDailyLossVerdict
items: 1
REACHES THE CALL: yes: guardrails read and 24h snapshot are awaited with no try (server/services/daily-loss-budget.ts:168, :175)

## server/services/daily-loss-budget.ts storage.getGuardrailsV2
items: 1
REACHES THE CALL: yes: the database query is awaited with no try (server/storage.ts:1007-1010)

## server/services/fx5-scanner.ts Promise.race
items: 8
REACHES THE CALL: partly: the context race at server/services/fx5-scanner.ts:692 has no .catch, so a query rejection or the 5s timeout rejects to the call site (the try at :691-696 takes it) (:685-692) / the scan race (:591-593) catches, logs and resolves void, letter P; the active-trades race (:860-863) catches and returns [], letter S

## server/services/fx5-scanner.ts collectAdaptiveBatch
items: 2
REACHES THE CALL: yes: ticker/pairs Promise.all and the active-trades read are awaited with no try (server/services/market-scanner.ts:551, :664)

## server/services/fx5-scanner.ts ohlcCache.getOHLCData
items: 4
REACHES THE CALL: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103)

## server/services/fx5-scanner.ts storage.getScreenerFilters
items: 24
REACHES THE CALL: yes: the database query is awaited with no try (server/storage.ts:1212-1219)

## server/services/signal-orchestrator.ts cascadingScan
items: 2
REACHES THE CALL: no: catches its own throws and returns partial scan results (a symbol whose fetch threw is left out), letter S (server/services/multi-timeframe-scanner.ts:163-165)

## server/services/signal-orchestrator.ts checkExplorationAdmit
items: 8
REACHES THE CALL: yes: the count queries are awaited with no try here or in cachedCount (server/services/execution/exploration-lane.ts:189, :197, :58, :83, :130)

## server/services/signal-orchestrator.ts checkPerUnderlyingCap
items: 8
REACHES THE CALL: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)

## server/services/signal-orchestrator.ts getMoneyHeld
items: 6
REACHES THE CALL: yes: throws MoneyHeldUnavailable; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)

## server/services/signal-orchestrator.ts import('../config/canonical-regime-strategy-map.js')
items: 7
REACHES THE CALL: yes: module load can reject

## server/services/signal-orchestrator.ts import('../core/governance/regime-stability.js')
items: 9
REACHES THE CALL: yes: module load can reject

## server/services/signal-orchestrator.ts import('./data-archive/signal-eval-archiver.js')
items: 1
REACHES THE CALL: yes: module load can reject

## server/services/signal-orchestrator.ts import('./execution/exploration-lane.js')
items: 8
REACHES THE CALL: yes: module load can reject

## server/services/signal-orchestrator.ts import('./ohlc-cache.js')
items: 1
REACHES THE CALL: yes: module load can reject

## server/services/signal-orchestrator.ts ohlcCache.getOHLCData
items: 11
REACHES THE CALL: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103)

## server/services/signal-orchestrator.ts resolveCorrelationInputs
items: 1
REACHES THE CALL: yes: the reference-bar fetch is awaited with no try, including in the default sources (server/core/metrics/pair-correlation.ts:180, :189, :116, :129)

## server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate
items: 8
REACHES THE CALL: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)

## server/services/signal-orchestrator.ts storage.getActiveOpenPositions
items: 8
REACHES THE CALL: yes: the database query is awaited with no try (server/storage.ts:4484-4487)

## server/services/signal-orchestrator.ts storage.getGuardrailsV2
items: 6
REACHES THE CALL: yes: the database query is awaited with no try (server/storage.ts:1007-1010)

## server/services/signal-orchestrator.ts storage.getScreenerFilters
items: 19
REACHES THE CALL: yes: the database query is awaited with no try (server/storage.ts:1212-1219)

## server/services/signal-orchestrator.ts storage.getSystemContext
items: 10
REACHES THE CALL: yes: the database query is awaited with no try (server/storage.ts:4955-4958)

## server/services/signal-orchestrator.ts this._birthPriced
items: 8
REACHES THE CALL: no: catches its own throws and returns {ok:false, reason: ask_read_threw}, letter R (server/services/signal-orchestrator.ts:402-403)

## server/services/signal-orchestrator.ts this.buildObservedSizedSignal
items: 4
REACHES THE CALL: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)

## server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy
items: 23
REACHES THE CALL: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)

## server/services/signal-orchestrator.ts this.evaluateSymbol
items: 6
REACHES THE CALL: no: catches its own throws and returns the signals array as built so far (partial or empty), letter S (server/services/signal-orchestrator.ts:3781-3793)

## server/services/signal-orchestrator.ts this.onSignalCallback
items: 12
REACHES THE CALL: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)

## server/services/trade-safety.ts storage.getGuardrailsV2
items: 1
REACHES THE CALL: yes: the database query is awaited with no try (server/storage.ts:1007-1010)

## server/services/trailing-exit-controller.ts hasExplicitAssetClassRow
items: 1
REACHES THE CALL: yes: loadModule awaits the database query with no try (server/services/module-constants-service.ts:280, :123-126)

## throw server/asset_classes/xstock_spot/active-dispatch.ts:279
items: 1
REACHES THE CALL: yes: throw statement (server/asset_classes/xstock_spot/active-dispatch.ts:279)

## throw server/core/rtb/ready_to_buy_service.ts:1226
items: 1
REACHES THE CALL: yes: throw statement (server/core/rtb/ready_to_buy_service.ts:1226)

## throw server/services/active-execution-engine.ts:5031
items: 1
REACHES THE CALL: yes: throw statement (server/services/active-execution-engine.ts:5031)

## throw server/services/active-execution-engine.ts:6075
items: 6
REACHES THE CALL: yes: throw statement (server/services/active-execution-engine.ts:6075)

## throw server/services/active-execution-engine.ts:8327
items: 10
REACHES THE CALL: yes: throw statement (server/services/active-execution-engine.ts:8327)

## throw server/services/market-context-engine.ts:1300
items: 1
REACHES THE CALL: yes: throw statement (server/services/market-context-engine.ts:1300)

## throw server/services/signal-orchestrator.ts:1621
items: 7
REACHES THE CALL: yes: throw statement (server/services/signal-orchestrator.ts:1621)

## throw server/services/signal-orchestrator.ts:2407
items: 6
REACHES THE CALL: yes: throw statement (server/services/signal-orchestrator.ts:2407)

