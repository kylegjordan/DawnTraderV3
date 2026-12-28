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
REACHES THE CALL: no: catches its own throws and returns null (cached 5 s), letter P; the same null is assigned by the non-throwing missing-keys arm (server/asset_classes/xstock_spot/fill-safety-config.ts:101-106; compared arm server/asset_classes/xstock_spot/fill-safety-config.ts:88-92) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]

## server/asset_classes/xstock_spot/active-dispatch.ts storage.getSystemContext
items: 1
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4955-4958)

## server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockFamilyIMF
items: 6
REACHES THE CALL: no: the only catch (storage.getScreenerFilters lookup) does `continue`, skipping that family, letter P; same as the non-throwing `if (!row) continue` arm (server/asset_classes/xstock_spot/imf-evaluator.ts:130-140). The other code (depth LQ, VolNoise, Correlation, DI) is pure arithmetic with no throw on its inputs (server/asset_classes/xstock_spot/imf-evaluator.ts:113-122, server/asset_classes/xstock_spot/imf-liquidity.ts:52-61, server/core/metrics/imf-metrics.ts:74-84) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]

## server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockGlobalFilter
items: 6
REACHES THE CALL: partly: `await getConstant` is outside any try and rejects if the module_constants select fails on a cache miss (server/asset_classes/xstock_spot/global-filter.ts:165, server/services/module-constants-service.ts:116-126, server/services/module-constants-service.ts:184) / a getScreenerFilters rejection is caught and returns {passed:false, failureReason:'config_lookup_failed'}, letter R (server/asset_classes/xstock_spot/global-filter.ts:98-100; compared non-throw arm 'config_row_missing' at server/asset_classes/xstock_spot/global-filter.ts:103-105) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]

## server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockPatternFilter
items: 5
REACHES THE CALL: partly: `await getConstant` is outside any try and rejects if the module_constants select fails on a cache miss (server/asset_classes/xstock_spot/pattern-filter.ts:247, server/services/module-constants-service.ts:116-126, server/services/module-constants-service.ts:184) / a getScreenerFilters rejection is caught and returns {passed:false, failureReason:'pattern_config_lookup_failed_<msg>'}, letter R (server/asset_classes/xstock_spot/pattern-filter.ts:155-164; compared non-throw arm 'pattern_config_row_missing' at server/asset_classes/xstock_spot/pattern-filter.ts:167-175) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]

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
REACHES THE CALL: no: both throw sources are inside try blocks that do not rethrow. getSQEModuleDefaults throw: the catch assigns the static mirror SQE_DEFAULT_THRESHOLDS into mcDefaults, letter S (server/core/filters/signal_quality_evaluator.ts:204-230; compared normal arm server/core/filters/signal_quality_evaluator.ts:205). getScreenerFilters rejection: the catch logs and falls through to return mcDefaults, letter P, the same return as the no-row arm (server/core/filters/signal_quality_evaluator.ts:232-247) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]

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
REACHES THE CALL: no: the local closure catches a parkUnclaimed throw, logs, bumps preClaimNotDisposed.threw and returns 'not_disposed', letter P; the same value is returned by the non-throwing claimed_elsewhere/missing arm (server/services/active-execution-engine.ts:7297-7303; compared arm server/services/active-execution-engine.ts:7309-7312). The code after the try is logging, Set/object updates and returns (server/services/active-execution-engine.ts:7304-7313, server/services/active-execution-engine.ts:7034-7041) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]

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
REACHES THE CALL: partly: yes for the guardrails read (awaited unwrapped), the no-row throw and any error other than MoneyHeldUnavailable, which is rethrown (server/services/guardrail-settings.ts:261, server/services/guardrail-settings.ts:263, server/services/guardrail-settings.ts:274) / no for MoneyHeldUnavailable: caught, logged, and the builder returns its settings with portfolioValue null, letter P (the path goes on; readers of the field refuse on null) (server/services/guardrail-settings.ts:271-277) [re-pass C correction: a fresh reader (part 3) found the contained arm; confirmed at the pin by CC-A]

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
REACHES THE CALL: no: two arms. A throw inside the config resolver is caught there and returns null, so the gate returns {live:false, kind:'liveness_config_missing'}, letter P, the same value as missing or mistyped rows (server/asset_classes/xstock_spot/price-liveness.ts:132-135, server/asset_classes/xstock_spot/price-liveness.ts:228; compared server/asset_classes/xstock_spot/price-liveness.ts:117-122). A stats-read throw or any other throw returns {live:false, kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R, reasons only a throw produces (server/asset_classes/xstock_spot/price-liveness.ts:233-244) [re-pass C correction: a fresh reader (part 2) found this row wrong; confirmed at the pin by CC-A]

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
REACHES THE CALL: partly: keyOf is called outside any try and assetSymbolKey throws AssetSymbolKeyRefusal on an unknown asset class, an empty symbol, or a symbol containing the key separator (server/services/live-pricing-adapter.ts:1445, server/services/live-pricing-adapter.ts:1162-1164, server/markets/asset-symbol-key.ts:53-68) / a fetchPrice rejection is caught, only logged, and execution continues to the stale-cache reserve or null, letter P, the same tail a non-throwing fetch with no cache entry reaches (server/services/live-pricing-adapter.ts:1501-1518; compared arm server/services/live-pricing-adapter.ts:1503-1515 and the shared return server/services/live-pricing-adapter.ts:1526-1545) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]

## server/services/active-execution-engine.ts marketVolumeCache.getVolume
items: 5
REACHES THE CALL: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]

## server/services/active-execution-engine.ts readyToBuyService.getRankedSignals
items: 2
REACHES THE CALL: yes: getQueuedSignals is awaited outside any try (server/core/rtb/ready_to_buy_service.ts:2435)

## server/services/active-execution-engine.ts readyToBuyService.promoteSignal
items: 1
REACHES THE CALL: yes: the outer try has only a finally, so a storage read throw propagates (server/core/rtb/ready_to_buy_service.ts:1858-1859, :1970)

## server/services/active-execution-engine.ts resolveCloseFillContractConfig
items: 8
REACHES THE CALL: no: catches its own throws and returns null (cached), letter P; null is also what the non-throwing missing-keys and out-of-range arms leave (server/services/execution/close-fill-contract-config.ts:98-103; compared arms server/services/execution/close-fill-contract-config.ts:81-93) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]

## server/services/active-execution-engine.ts resolveEngineRestFallback
items: 1
REACHES THE CALL: partly: parseFloat(tickerData.a[0]), .b[0] and .c[0] are outside any try and throw TypeError if the returned ticker row is truthy but lacks `a`, `b` or `c` (server/services/market-data/engine-rest-fallback.ts:67-69) / a getTicker rejection is caught and returns {kind:'skip', reason:'rest_venue_rate_limited' | 'rest_failed', error}, letter R (server/services/market-data/engine-rest-fallback.ts:56-61; compared non-throw arms 'rest_token_exhausted' and 'rest_no_data' at server/services/market-data/engine-rest-fallback.ts:52-65). The caller's takeToken does not throw (server/services/market-data/rest-rate-limiter.ts:92-101) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]

## server/services/active-execution-engine.ts resolveFillDepthGateConfig
items: 8
REACHES THE CALL: no: catches its own throws and returns null (cached 5 s), letter P; the same null is assigned by the non-throwing missing-keys arm (server/services/execution/depth-gate-config.ts:88-96; compared arm server/services/execution/depth-gate-config.ts:75-79) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]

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
REACHES THE CALL: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Lettered on what the gate returns at the call. Config read throw: null, so {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw: null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw: assessBookStateNow returns ok:false, both book arms are skipped and the gate returns {pass:true, reason:'ok'}, letter P, the same value a passing book gives (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683; server/services/active-execution-engine.ts:1284, server/services/active-execution-engine.ts:1296, server/services/active-execution-engine.ts:1316). Yardstick query throw: median null, the arm passes with a NOT JUDGED log and the gate returns {pass:true}, letter P (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65; server/services/active-execution-engine.ts:1301, server/services/active-execution-engine.ts:1308-1311, server/services/active-execution-engine.ts:1316) [re-pass C correction: a fresh reader (part 2) found this row wrong; confirmed at the pin by CC-A]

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
REACHES THE CALL: no: the awaited venue call and timeout are inside a try whose catch classifies the error (server/services/execution/venue-validate.ts:146-157). Definitive: {outcome:'rejected'}, letter R; the call refuses the open as VALIDATE_REJECTED (server/services/active-execution-engine.ts:8203-8206). Ambiguous: {outcome:'skipped'}, letter P, the same outcome the no-pair-mapping arm returns without a throw (server/services/execution/venue-validate.ts:124-126); the call counts it and the open goes on (server/services/active-execution-engine.ts:8208-8209). The code before the try has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102) [re-pass C correction: a fresh reader (part 2) found this row wrong; confirmed at the pin by CC-A]

## server/services/daily-loss-budget.ts computeDailyLossVerdict
items: 1
REACHES THE CALL: yes: guardrails read and 24h snapshot are awaited with no try (server/services/daily-loss-budget.ts:168, :175)

## server/services/daily-loss-budget.ts storage.getGuardrailsV2
items: 1
REACHES THE CALL: yes: the database query is awaited with no try (server/storage.ts:1007-1010)

## server/services/fx5-scanner.ts Promise.race
items: 8
REACHES THE CALL: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]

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
REACHES THE CALL: no: the only catch is scanTimeframe's per-symbol one around the OHLC fetch, which logs and omits that symbol, letter P, same as the non-throwing empty-OHLC `continue` (server/services/multi-timeframe-scanner.ts:163-165; compared arm server/services/multi-timeframe-scanner.ts:144-146). The rest (token wait, weight and strength arithmetic) has no throw on its inputs (server/services/multi-timeframe-scanner.ts:86-98, server/services/multi-timeframe-scanner.ts:172-260) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]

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
REACHES THE CALL: no: catches its own throws and returns {ok:false, reason:'ask_read_threw: <msg>'}, letter R (server/services/signal-orchestrator.ts:399-404; compared non-throw arm server/services/signal-orchestrator.ts:401) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]

## server/services/signal-orchestrator.ts this.buildObservedSizedSignal
items: 4
REACHES THE CALL: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)

## server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy
items: 23
REACHES THE CALL: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)

## server/services/signal-orchestrator.ts this.evaluateSymbol
items: 6
REACHES THE CALL: no: everything that can throw is inside the outer try (server/services/signal-orchestrator.ts:2806); its catch records entry-gate evidence, logs, and falls through to `return signals` with the list as built so far, letter S: a throw after some strategies have pushed returns a partial list, which no non-throwing arm returns, and the caller uses it as the complete set (server/services/signal-orchestrator.ts:3781-3793; compared arms server/services/signal-orchestrator.ts:2812, early exit with the list still empty, and :3793 after the full loop). [CC-A: the re-pass reader gave P; not accepted. so:3781 is S per Langston draw 3, re-affirmed in 1585465971458576556. Only a throw before the first push returns what the early-exit arm returns.] [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]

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

