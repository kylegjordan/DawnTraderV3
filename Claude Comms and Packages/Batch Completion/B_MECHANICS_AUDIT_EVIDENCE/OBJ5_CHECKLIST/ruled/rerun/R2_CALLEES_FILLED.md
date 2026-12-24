# R2 callee table (filled: 90 carried, 64 new) · 154 callees over 1579 items

## server/asset_classes/xstock_spot/active-dispatch.ts getMoneyHeld
items: 6
REACHES THE CALL: yes: throws MoneyHeldUnavailable for non-paper mode and for every failed read or check; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/asset_classes/xstock_spot/active-dispatch.ts orch.dispatchExternalSignal
items: 7
REACHES THE CALL: yes: returns buildSizedSignalForStrategy, which has a STAMP_MISSING throw and unguarded awaits outside any try (server/services/signal-orchestrator.ts:917, server/services/signal-orchestrator.ts:1378, server/services/signal-orchestrator.ts:1388)

## server/asset_classes/xstock_spot/active-dispatch.ts raiseColdTickFillAlert
items: 4
REACHES THE CALL: no: catches its own throws and returns void (the alert failure is logged), letter P (server/asset_classes/xstock_spot/active-dispatch.ts:113-115) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/asset_classes/xstock_spot/active-dispatch.ts raiseStaleFillAlert
items: 4
REACHES THE CALL: no: catches its own throws and returns void (the alert failure is logged), letter P (server/asset_classes/xstock_spot/active-dispatch.ts:130-132) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/asset_classes/xstock_spot/active-dispatch.ts resolveXstockFillSafetyConfig
items: 3
REACHES THE CALL: no: catches its own throws and returns null (cached 5 s), letter P; the same null is assigned by the non-throwing missing-keys arm (server/asset_classes/xstock_spot/fill-safety-config.ts:101-106; compared arm server/asset_classes/xstock_spot/fill-safety-config.ts:88-92) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A] [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/asset_classes/xstock_spot/active-dispatch.ts storage.getGuardrailsV2
items: 6
REACHES THE CALL: yes: awaited db select with no try; a query rejection propagates (server/storage.ts:1007)

## server/asset_classes/xstock_spot/eval-cycle.ts import('../../services/data-archive/signal-eval-archiver.js')
items: 6
REACHES THE CALL: yes: module load can reject [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/asset_classes/xstock_spot/eval-cycle.ts maybeOpenTwin
items: 6
REACHES THE CALL: no: catches its own throws and returns void after logging TWIN_FAIL, letter P (server/services/vts-runner.ts:5579)

## server/asset_classes/xstock_spot/eval-cycle.ts registerOpenVtsTrade
items: 6
REACHES THE CALL: no: catches its own throws (the awaited persist) and returns null, letter R (server/services/vts-runner.ts:5414)

## server/asset_classes/xstock_spot/eval-cycle.ts resolveCorrelationInputs
items: 6
REACHES THE CALL: yes: no try; the awaited reference-bar reads (DB or exchange fetch) reject through it (server/core/metrics/pair-correlation.ts:180, server/core/metrics/pair-correlation.ts:189)

## server/asset_classes/xstock_spot/scanner.ts _yield46b.maybeYield
items: 3
REACHES THE CALL: no: catches its own throws and returns void (there is no catch; its only await is a setImmediate promise with no reject path), letter P (server/services/scan-yield.ts:61-68) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/asset_classes/xstock_spot/scanner.ts evaluateXstockPairForVTS
items: 7
REACHES THE CALL: no: catches its own throws and returns void after counting and logging EVAL_PAIR_ERROR, letter P (server/asset_classes/xstock_spot/eval-cycle.ts:1496)

## server/core/filters/signal_quality_evaluator.ts getSQEThresholdsFromConfig
items: 2
REACHES THE CALL: no: both throw sources are inside try blocks that do not rethrow. getSQEModuleDefaults throw: the catch assigns the static mirror SQE_DEFAULT_THRESHOLDS into mcDefaults, letter S (server/core/filters/signal_quality_evaluator.ts:204-230; compared normal arm server/core/filters/signal_quality_evaluator.ts:205). getScreenerFilters rejection: the catch logs and falls through to return mcDefaults, letter P, the same return as the no-row arm (server/core/filters/signal_quality_evaluator.ts:232-247) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A] [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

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

## server/core/rtb/ready_to_buy_service.ts signalQualityEvaluator.evaluate
items: 2
REACHES THE CALL: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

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

## server/services/active-execution-engine.ts _park
items: 6
REACHES THE CALL: no: the local closure catches a parkUnclaimed throw, logs, bumps preClaimNotDisposed.threw and returns 'not_disposed', letter P; the same value is returned by the non-throwing claimed_elsewhere/missing arm (server/services/active-execution-engine.ts:7297-7303; compared arm server/services/active-execution-engine.ts:7309-7312). The code after the try is logging, Set/object updates and returns (server/services/active-execution-engine.ts:7304-7313, server/services/active-execution-engine.ts:7034-7041) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A] [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts addAlert
items: 15
REACHES THE CALL: yes: no try around the category assert or the locked file write (server/services/system-alerts.ts:514, :524-540) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts aj19bDiagnostic.logClose
items: 18
REACHES THE CALL: yes: storage.getActiveOpenPositions is awaited with no try (server/services/aj19b-lifecycle-diagnostic.ts:245) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts aj19bDiagnostic.logOpen
items: 19
REACHES THE CALL: yes: awaited storage.getActiveOpenPositions with no try, when the diagnostic is enabled (server/services/aj19b-lifecycle-diagnostic.ts:193)

## server/services/active-execution-engine.ts awaited value _openFillPromise
items: 6
REACHES THE CALL: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation
items: 18
REACHES THE CALL: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)

## server/services/active-execution-engine.ts checkGuardrailRisk
items: 2
REACHES THE CALL: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts emitCloseLearningAndArchive
items: 34
REACHES THE CALL: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts evaluateTECExit
items: 2
REACHES THE CALL: yes: async with no try; resolveTECConstants calls resolveTECConfig, which throws (server/services/tec-evaluator.ts:280, :252; server/services/trailing-exit-controller.ts:338) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts evaluateXstockPriceLiveness
items: 3
REACHES THE CALL: no: two arms. A throw inside the config resolver is caught there and returns null, so the gate returns {live:false, kind:'liveness_config_missing'}, letter P, the same value as missing or mistyped rows (server/asset_classes/xstock_spot/price-liveness.ts:132-135, server/asset_classes/xstock_spot/price-liveness.ts:228; compared server/asset_classes/xstock_spot/price-liveness.ts:117-122). A stats-read throw or any other throw returns {live:false, kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R, reasons only a throw produces (server/asset_classes/xstock_spot/price-liveness.ts:233-244) [re-pass C correction: a fresh reader (part 2) found this row wrong; confirmed at the pin by CC-A] [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts getDepthSnapshot
items: 7
REACHES THE CALL: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts getMoneyHeld
items: 19
REACHES THE CALL: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)

## server/services/active-execution-engine.ts getRatioStampInputs
items: 12
REACHES THE CALL: yes: getAnchorState and the anchor-event query are awaited with no try (server/services/portfolio-anchor-service.ts:84, :86-91) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts getTickerWitness
items: 10
REACHES THE CALL: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts import('../core/governance/amr-gates.js')
items: 3
REACHES THE CALL: yes: module load can reject [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts import('../core/governance/strategy-modes.js')
items: 5
REACHES THE CALL: yes: module load can reject [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts import('../core/metrics/calibration-epoch.js')
items: 18
REACHES THE CALL: yes: module load can reject [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts import('../core/metrics/outcome-feedback-store.js')
items: 18
REACHES THE CALL: yes: module load can reject [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts import('./amr-weather-report.js')
items: 1
REACHES THE CALL: yes: module load can reject [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts import('./data-archive/decision-provenance.js')
items: 19
REACHES THE CALL: yes: module load can reject

## server/services/active-execution-engine.ts import('./data-archive/exit-decision-archiver.js')
items: 1
REACHES THE CALL: yes: module load can reject

## server/services/active-execution-engine.ts import('./data-archive/signal-eval-archiver.js')
items: 49
REACHES THE CALL: yes: module load can reject [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts import('./market-context-engine.js')
items: 18
REACHES THE CALL: yes: module load can reject [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts import('./portfolio-anchor-service.js')
items: 12
REACHES THE CALL: yes: module load can reject [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts import('./system-alerts.js')
items: 15
REACHES THE CALL: yes: module load can reject [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts import('./trailing-exit-controller.js')
items: 34
REACHES THE CALL: yes: module load can reject [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts livePricingAdapter.getPriceWithFallback
items: 6
REACHES THE CALL: partly: keyOf is called outside any try and assetSymbolKey throws AssetSymbolKeyRefusal on an unknown asset class, an empty symbol, or a symbol containing the key separator (server/services/live-pricing-adapter.ts:1445, server/services/live-pricing-adapter.ts:1162-1164, server/markets/asset-symbol-key.ts:53-68) / a fetchPrice rejection is caught, only logged, and execution continues to the stale-cache reserve or null, letter P, the same tail a non-throwing fetch with no cache entry reaches (server/services/live-pricing-adapter.ts:1501-1518; compared arm server/services/live-pricing-adapter.ts:1503-1515 and the shared return server/services/live-pricing-adapter.ts:1526-1545) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A] [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts marketVolumeCache.getVolume
items: 14
REACHES THE CALL: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A] [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts readyToBuyService.finalizePromotion
items: 4
REACHES THE CALL: no: catches its own throws and returns a typed FinalizeOutcome ('delete_pending', 'parked_memory' and similar), letter R (server/core/rtb/ready_to_buy_service.ts:2003, server/core/rtb/ready_to_buy_service.ts:2029; the pending-delete retry loop's catch only logs and continues, P, server/core/rtb/ready_to_buy_service.ts:2191)

## server/services/active-execution-engine.ts readyToBuyService.promoteSignal
items: 3
REACHES THE CALL: yes: the outer try has only a finally, so a storage read throw propagates (server/core/rtb/ready_to_buy_service.ts:1858-1859, :1970) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts resolveCloseFillContractConfig
items: 4
REACHES THE CALL: no: catches its own throws and returns null (cached), letter P; null is also what the non-throwing missing-keys and out-of-range arms leave (server/services/execution/close-fill-contract-config.ts:98-103; compared arms server/services/execution/close-fill-contract-config.ts:81-93) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A] [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts resolveEngineRestFallback
items: 6
REACHES THE CALL: partly: parseFloat(tickerData.a[0]), .b[0] and .c[0] are outside any try and throw TypeError if the returned ticker row is truthy but lacks `a`, `b` or `c` (server/services/market-data/engine-rest-fallback.ts:67-69) / a getTicker rejection is caught and returns {kind:'skip', reason:'rest_venue_rate_limited' | 'rest_failed', error}, letter R (server/services/market-data/engine-rest-fallback.ts:56-61; compared non-throw arms 'rest_token_exhausted' and 'rest_no_data' at server/services/market-data/engine-rest-fallback.ts:52-65). The caller's takeToken does not throw (server/services/market-data/rest-rate-limiter.ts:92-101) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A] [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts resolveEntryYardstick
items: 1
REACHES THE CALL: no: catches its own throws and returns {median: null, basis: 'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63)

## server/services/active-execution-engine.ts resolveFillDepthGateConfig
items: 4
REACHES THE CALL: no: catches its own throws and returns null (cached 5 s), letter P; the same null is assigned by the non-throwing missing-keys arm (server/services/execution/depth-gate-config.ts:88-96; compared arm server/services/execution/depth-gate-config.ts:75-79) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A] [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts storage.closePaperXstockTrade
items: 14
REACHES THE CALL: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts storage.consumeSignalBySymbol
items: 19
REACHES THE CALL: yes: awaited db update with no try (server/storage.ts:1717)

## server/services/active-execution-engine.ts storage.createActiveOpenPosition
items: 14
REACHES THE CALL: partly: throws on a malformed carried epoch, rethrows a failed insert that is not the lost-race duplicate (or has no winner row), and the winner select inside the catch can reject (server/storage.ts:4424, server/storage.ts:4461, server/storage.ts:4445) / a lost-race duplicate returns {position: winner, created: false}, letter R (server/storage.ts:4455)

## server/services/active-execution-engine.ts storage.createActiveTradeLog
items: 40
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts storage.createClosedTrade
items: 12
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts storage.deleteActiveOpenPosition
items: 18
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4492) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts storage.deleteClosedTrade
items: 19
REACHES THE CALL: yes: awaited db delete with no try (server/storage.ts:4518)

## server/services/active-execution-engine.ts storage.getActiveOpenPosition
items: 12
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts storage.getActiveOpenPositions
items: 84
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts storage.getLastClosedAtForSymbol
items: 3
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4275-4279) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts storage.updateActiveOpenPosition
items: 35
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts storage.updateClosedTrade
items: 17
REACHES THE CALL: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow
items: 14
REACHES THE CALL: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts this._countCloseRefusal
items: 41
REACHES THE CALL: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts this._evaluateOpenDepthGate
items: 2
REACHES THE CALL: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Lettered on what the gate returns at the call. Config read throw: null, so {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw: null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw: assessBookStateNow returns ok:false, both book arms are skipped and the gate returns {pass:true, reason:'ok'}, letter P, the same value a passing book gives (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683; server/services/active-execution-engine.ts:1284, server/services/active-execution-engine.ts:1296, server/services/active-execution-engine.ts:1316). Yardstick query throw: median null, the arm passes with a NOT JUDGED log and the gate returns {pass:true}, letter P (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65; server/services/active-execution-engine.ts:1301, server/services/active-execution-engine.ts:1308-1311, server/services/active-execution-engine.ts:1316) [re-pass C correction: a fresh reader (part 2) found this row wrong; confirmed at the pin by CC-A] [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts this._joinVenueQuietStanding
items: 1
REACHES THE CALL: no: catches its own throws and returns void after logging, letter P (server/services/active-execution-engine.ts:1600)

## server/services/active-execution-engine.ts this._ladderFlushIfDue
items: 7
REACHES THE CALL: no: catches its own throws and returns void after logging, letter P (server/services/active-execution-engine.ts:1755)

## server/services/active-execution-engine.ts this._outageCycleTransition
items: 1
REACHES THE CALL: no: catches its own throws and returns the open-positions list (a failed recovery booking is logged and the hit stays held; a file-write failure is logged), letter P (server/services/active-execution-engine.ts:5752-5761, :5688-5689, :3314) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts this._processPendingMaker
items: 7
REACHES THE CALL: yes: awaited drop and storage calls sit outside any try (server/services/active-execution-engine.ts:2674, server/services/active-execution-engine.ts:2802, server/services/active-execution-engine.ts:2835)

## server/services/active-execution-engine.ts this._recordBookStateEvent
items: 11
REACHES THE CALL: no: catches its own throws and returns void (the persist failure is logged), letter P (server/services/active-execution-engine.ts:1718-1720) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts this._recordPriceSkip
items: 48
REACHES THE CALL: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts this._refuseFillEconomics
items: 15
REACHES THE CALL: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts this._refuseLevelAtFill
items: 10
REACHES THE CALL: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts this._refuseMissingEntryCost
items: 14
REACHES THE CALL: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts this._refuseUnresolvedRecord
items: 15
REACHES THE CALL: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts this._resolveOpenTradeRecord
items: 12
REACHES THE CALL: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts this._warnEntryCostFromRecord
items: 31
REACHES THE CALL: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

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

## server/services/active-execution-engine.ts this.orderPlacer.closeOrder
items: 7
REACHES THE CALL: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/active-execution-engine.ts this.processSignal
items: 1
REACHES THE CALL: no: catches its own throws and returns {opened: false, stage: 'OTHER', reason}, letter R (server/services/active-execution-engine.ts:9515)

## server/services/active-execution-engine.ts this.recordPromotionAttemptRow
items: 4
REACHES THE CALL: no: its callee writePromotionAttemptRow catches, counts the lost row, logs and returns void, letter P (server/services/active-execution-engine.ts:586)

## server/services/active-execution-engine.ts validatePaperOrderWithVenue
items: 4
REACHES THE CALL: no: the awaited venue call and timeout are inside a try whose catch classifies the error (server/services/execution/venue-validate.ts:146-157). Definitive: {outcome:'rejected'}, letter R; the call refuses the open as VALIDATE_REJECTED (server/services/active-execution-engine.ts:8203-8206). Ambiguous: {outcome:'skipped'}, letter P, the same outcome the no-pair-mapping arm returns without a throw (server/services/execution/venue-validate.ts:124-126); the call counts it and the open goes on (server/services/active-execution-engine.ts:8208-8209). The code before the try has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102) [re-pass C correction: a fresh reader (part 2) found this row wrong; confirmed at the pin by CC-A] [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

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

## server/services/fx5-scanner.ts Promise.race
items: 8
REACHES THE CALL: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A] [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/fx5-scanner.ts collectAdaptiveBatch
items: 6
REACHES THE CALL: yes: ticker/pairs Promise.all and the active-trades read are awaited with no try (server/services/market-scanner.ts:551, :664) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/fx5-scanner.ts emitStage3Events
items: 9
REACHES THE CALL: no: no catch; synchronous in-memory emit with no await or throw (the broadcast promise is not awaited), returns void, letter P (server/services/stage3-emitter.ts:268)

## server/services/fx5-scanner.ts ohlcCache.getOHLCData
items: 14
REACHES THE CALL: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/fx5-scanner.ts storage.getScreenerFilters
items: 18
REACHES THE CALL: yes: the database query is awaited with no try (server/storage.ts:1212-1219) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/fx5-scanner.ts updateStage3Cache
items: 9
REACHES THE CALL: no: no catch; synchronous in-memory state merge with no await or throw, returns the new Stage3State, letter P (server/services/stage3-state-cache.ts:145)

## server/services/rtb-retirement-ask.ts resolveEntryYardstick
items: 2
REACHES THE CALL: no: catches its own throws and returns {median: null, basis: 'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63)

## server/services/signal-orchestrator.ts cascadingScan
items: 7
REACHES THE CALL: no: the only catch is scanTimeframe's per-symbol one around the OHLC fetch, which logs and omits that symbol, letter P, same as the non-throwing empty-OHLC `continue` (server/services/multi-timeframe-scanner.ts:163-165; compared arm server/services/multi-timeframe-scanner.ts:144-146). The rest (token wait, weight and strength arithmetic) has no throw on its inputs (server/services/multi-timeframe-scanner.ts:86-98, server/services/multi-timeframe-scanner.ts:172-260) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A] [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts checkExplorationAdmit
items: 8
REACHES THE CALL: yes: the count queries are awaited with no try here or in cachedCount (server/services/execution/exploration-lane.ts:189, :197, :58, :83, :130) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts checkPerUnderlyingCap
items: 8
REACHES THE CALL: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts getMoneyHeld
items: 6
REACHES THE CALL: yes: throws MoneyHeldUnavailable; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts import('../config/canonical-regime-strategy-map.js')
items: 4
REACHES THE CALL: yes: module load can reject [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts import('../core/governance/regime-stability.js')
items: 5
REACHES THE CALL: yes: module load can reject [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts import('./data-archive/signal-eval-archiver.js')
items: 19
REACHES THE CALL: yes: module load can reject [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts import('./execution/exploration-lane.js')
items: 8
REACHES THE CALL: yes: module load can reject [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts import('./ohlc-cache.js')
items: 19
REACHES THE CALL: yes: module load can reject [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts ohlcCache.getOHLCData
items: 27
REACHES THE CALL: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts resolveCorrelationInputs
items: 19
REACHES THE CALL: yes: the reference-bar fetch is awaited with no try, including in the default sources (server/core/metrics/pair-correlation.ts:180, :189, :116, :129) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate
items: 8
REACHES THE CALL: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts storage.getActiveOpenPositions
items: 8
REACHES THE CALL: yes: the database query is awaited with no try (server/storage.ts:4484-4487) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts storage.getGuardrailsV2
items: 6
REACHES THE CALL: yes: the database query is awaited with no try (server/storage.ts:1007-1010) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts storage.getScreenerFilters
items: 3
REACHES THE CALL: yes: the database query is awaited with no try (server/storage.ts:1212-1219) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts this._birthPriced
items: 7
REACHES THE CALL: no: catches its own throws and returns {ok:false, reason:'ask_read_threw: <msg>'}, letter R (server/services/signal-orchestrator.ts:399-404; compared non-throw arm server/services/signal-orchestrator.ts:401) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A] [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts this.buildObservedSizedSignal
items: 46
REACHES THE CALL: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy
items: 112
REACHES THE CALL: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts this.evaluateSymbol
items: 7
REACHES THE CALL: no: everything that can throw is inside the outer try (server/services/signal-orchestrator.ts:2806); its catch records entry-gate evidence, logs, and falls through to `return signals` with the list as built so far, letter S: a throw after some strategies have pushed returns a partial list, which no non-throwing arm returns, and the caller uses it as the complete set (server/services/signal-orchestrator.ts:3781-3793; compared arms server/services/signal-orchestrator.ts:2812, early exit with the list still empty, and :3793 after the full loop). [CC-A: the re-pass reader gave P; not accepted. so:3781 is S per Langston draw 3, re-affirmed in 1585465971458576556. Only a throw before the first push returns what the early-exit arm returns.] [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A] [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## server/services/signal-orchestrator.ts this.onSignalCallback
items: 16
REACHES THE CALL: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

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

## throw server/asset_classes/xstock_spot/active-dispatch.ts:279
items: 6
REACHES THE CALL: yes: throw statement (server/asset_classes/xstock_spot/active-dispatch.ts:279) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## throw server/core/calculations/expectancy.ts:586
items: 1
REACHES THE CALL: yes: throw statement

## throw server/core/math/cost-model.ts:100
items: 1
REACHES THE CALL: yes: throw statement

## throw server/core/math/cost-model.ts:90
items: 1
REACHES THE CALL: yes: throw statement

## throw server/core/rtb/ready_to_buy_service.ts:1226
items: 2
REACHES THE CALL: yes: throw statement (server/core/rtb/ready_to_buy_service.ts:1226) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## throw server/core/rtb/ready_to_buy_service.ts:3054
items: 2
REACHES THE CALL: yes: throw statement

## throw server/core/rtb/ready_to_buy_service.ts:854
items: 1
REACHES THE CALL: yes: throw statement

## throw server/core/trading/exit-trigger.ts:81
items: 1
REACHES THE CALL: yes: throw statement

## throw server/services/active-execution-engine.ts:5031
items: 1
REACHES THE CALL: yes: throw statement (server/services/active-execution-engine.ts:5031) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## throw server/services/active-execution-engine.ts:6075
items: 8
REACHES THE CALL: yes: throw statement (server/services/active-execution-engine.ts:6075) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## throw server/services/active-execution-engine.ts:8327
items: 6
REACHES THE CALL: yes: throw statement (server/services/active-execution-engine.ts:8327) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## throw server/services/active-execution-engine.ts:9136
items: 19
REACHES THE CALL: yes: throw statement

## throw server/services/market-context-engine.ts:1300
items: 1
REACHES THE CALL: yes: throw statement (server/services/market-context-engine.ts:1300) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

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

## throw server/services/signal-orchestrator.ts:1621
items: 10
REACHES THE CALL: yes: throw statement (server/services/signal-orchestrator.ts:1621) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## throw server/services/signal-orchestrator.ts:2407
items: 6
REACHES THE CALL: yes: throw statement (server/services/signal-orchestrator.ts:2407) [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]

## throw server/services/signal-orchestrator.ts:917
items: 2
REACHES THE CALL: yes: throw statement

