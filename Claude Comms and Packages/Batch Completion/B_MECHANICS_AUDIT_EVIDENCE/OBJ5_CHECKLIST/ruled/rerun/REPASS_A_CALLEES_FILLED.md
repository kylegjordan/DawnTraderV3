# R1 re-pass A · 18 callee rows, read fresh (Langston 1585465971458576556)

## server/asset_classes/xstock_spot/active-dispatch.ts resolveXstockFillSafetyConfig
items: 1
REACHES THE CALL: no: catches its own throws and returns null (cached 5 s), letter P; the same null is assigned by the non-throwing missing-keys arm (server/asset_classes/xstock_spot/fill-safety-config.ts:101-106; compared arm server/asset_classes/xstock_spot/fill-safety-config.ts:88-92)

## server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockFamilyIMF
items: 6
REACHES THE CALL: no: the only catch (storage.getScreenerFilters lookup) does `continue`, skipping that family, letter P; same as the non-throwing `if (!row) continue` arm (server/asset_classes/xstock_spot/imf-evaluator.ts:130-140). The other code (depth LQ, VolNoise, Correlation, DI) is pure arithmetic with no throw on its inputs (server/asset_classes/xstock_spot/imf-evaluator.ts:113-122, server/asset_classes/xstock_spot/imf-liquidity.ts:52-61, server/core/metrics/imf-metrics.ts:74-84)

## server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockGlobalFilter
items: 6
REACHES THE CALL: partly: `await getConstant` is outside any try and rejects if the module_constants select fails on a cache miss (server/asset_classes/xstock_spot/global-filter.ts:165, server/services/module-constants-service.ts:116-126, server/services/module-constants-service.ts:184) / a getScreenerFilters rejection is caught and returns {passed:false, failureReason:'config_lookup_failed'}, letter R (server/asset_classes/xstock_spot/global-filter.ts:98-100; compared non-throw arm 'config_row_missing' at server/asset_classes/xstock_spot/global-filter.ts:103-105)

## server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockPatternFilter
items: 5
REACHES THE CALL: partly: `await getConstant` is outside any try and rejects if the module_constants select fails on a cache miss (server/asset_classes/xstock_spot/pattern-filter.ts:247, server/services/module-constants-service.ts:116-126, server/services/module-constants-service.ts:184) / a getScreenerFilters rejection is caught and returns {passed:false, failureReason:'pattern_config_lookup_failed_<msg>'}, letter R (server/asset_classes/xstock_spot/pattern-filter.ts:155-164; compared non-throw arm 'pattern_config_row_missing' at server/asset_classes/xstock_spot/pattern-filter.ts:167-175)

## server/core/filters/signal_quality_evaluator.ts getSQEThresholdsFromConfig
items: 2
REACHES THE CALL: no: both throw sources are inside try blocks that do not rethrow. getSQEModuleDefaults throw: the catch assigns the static mirror SQE_DEFAULT_THRESHOLDS into mcDefaults, letter S (server/core/filters/signal_quality_evaluator.ts:204-230; compared normal arm server/core/filters/signal_quality_evaluator.ts:205). getScreenerFilters rejection: the catch logs and falls through to return mcDefaults, letter P, the same return as the no-row arm (server/core/filters/signal_quality_evaluator.ts:232-247)

## server/services/active-execution-engine.ts _park
items: 2
REACHES THE CALL: no: the local closure catches a parkUnclaimed throw, logs, bumps preClaimNotDisposed.threw and returns 'not_disposed', letter P; the same value is returned by the non-throwing claimed_elsewhere/missing arm (server/services/active-execution-engine.ts:7297-7303; compared arm server/services/active-execution-engine.ts:7309-7312). The code after the try is logging, Set/object updates and returns (server/services/active-execution-engine.ts:7304-7313, server/services/active-execution-engine.ts:7034-7041)

## server/services/active-execution-engine.ts evaluateXstockPriceLiveness
items: 12
REACHES THE CALL: no: catches its own throws and returns {live:false, reason and kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-244; compared non-throw arms server/asset_classes/xstock_spot/price-liveness.ts:228 and server/asset_classes/xstock_spot/price-liveness.ts:241)

## server/services/active-execution-engine.ts livePricingAdapter.getPriceWithFallback
items: 1
REACHES THE CALL: partly: keyOf is called outside any try and assetSymbolKey throws AssetSymbolKeyRefusal on an unknown asset class, an empty symbol, or a symbol containing the key separator (server/services/live-pricing-adapter.ts:1445, server/services/live-pricing-adapter.ts:1162-1164, server/markets/asset-symbol-key.ts:53-68) / a fetchPrice rejection is caught, only logged, and execution continues to the stale-cache reserve or null, letter P, the same tail a non-throwing fetch with no cache entry reaches (server/services/live-pricing-adapter.ts:1501-1518; compared arm server/services/live-pricing-adapter.ts:1503-1515 and the shared return server/services/live-pricing-adapter.ts:1526-1545)

## server/services/active-execution-engine.ts marketVolumeCache.getVolume
items: 5
REACHES THE CALL: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)

## server/services/active-execution-engine.ts resolveCloseFillContractConfig
items: 8
REACHES THE CALL: no: catches its own throws and returns null (cached), letter P; null is also what the non-throwing missing-keys and out-of-range arms leave (server/services/execution/close-fill-contract-config.ts:98-103; compared arms server/services/execution/close-fill-contract-config.ts:81-93)

## server/services/active-execution-engine.ts resolveEngineRestFallback
items: 1
REACHES THE CALL: partly: parseFloat(tickerData.a[0]), .b[0] and .c[0] are outside any try and throw TypeError if the returned ticker row is truthy but lacks `a`, `b` or `c` (server/services/market-data/engine-rest-fallback.ts:67-69) / a getTicker rejection is caught and returns {kind:'skip', reason:'rest_venue_rate_limited' | 'rest_failed', error}, letter R (server/services/market-data/engine-rest-fallback.ts:56-61; compared non-throw arms 'rest_token_exhausted' and 'rest_no_data' at server/services/market-data/engine-rest-fallback.ts:52-65). The caller's takeToken does not throw (server/services/market-data/rest-rate-limiter.ts:92-101)

## server/services/active-execution-engine.ts resolveFillDepthGateConfig
items: 8
REACHES THE CALL: no: catches its own throws and returns null (cached 5 s), letter P; the same null is assigned by the non-throwing missing-keys arm (server/services/execution/depth-gate-config.ts:88-96; compared arm server/services/execution/depth-gate-config.ts:75-79)

## server/services/active-execution-engine.ts this._evaluateOpenDepthGate
items: 14
REACHES THE CALL: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Config read throw returns null, giving {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw returns null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw returns {ok:false, reason:'knobs_missing'}, letter R (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683, compared server/asset_classes/xstock_spot/book-state-tracker.ts:685-688). Yardstick query throw returns {median:null, basis:'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65, compared server/asset_classes/xstock_spot/entry-spread-plausibility.ts:61)

## server/services/active-execution-engine.ts validatePaperOrderWithVenue
items: 12
REACHES THE CALL: no: the awaited venue call and timeout are inside a try whose catch returns {outcome:'rejected' | 'skipped', detail}, letter R (server/services/execution/venue-validate.ts:146-157; compared non-throw arms server/services/execution/venue-validate.ts:124-126 and server/services/execution/venue-validate.ts:151). The code before the try (map lookup, number formatting with in-range decimals) has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)

## server/services/fx5-scanner.ts Promise.race
items: 8
REACHES THE CALL: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860)

## server/services/signal-orchestrator.ts cascadingScan
items: 2
REACHES THE CALL: no: the only catch is scanTimeframe's per-symbol one around the OHLC fetch, which logs and omits that symbol, letter P, same as the non-throwing empty-OHLC `continue` (server/services/multi-timeframe-scanner.ts:163-165; compared arm server/services/multi-timeframe-scanner.ts:144-146). The rest (token wait, weight and strength arithmetic) has no throw on its inputs (server/services/multi-timeframe-scanner.ts:86-98, server/services/multi-timeframe-scanner.ts:172-260)

## server/services/signal-orchestrator.ts this._birthPriced
items: 8
REACHES THE CALL: no: catches its own throws and returns {ok:false, reason:'ask_read_threw: <msg>'}, letter R (server/services/signal-orchestrator.ts:399-404; compared non-throw arm server/services/signal-orchestrator.ts:401)

## server/services/signal-orchestrator.ts this.evaluateSymbol
items: 6
REACHES THE CALL: no: everything that can throw is inside the outer try, whose catch records evidence, logs and falls through to `return signals`, letter P, the same return as the normal and early-exit arms (server/services/signal-orchestrator.ts:2806, server/services/signal-orchestrator.ts:3781-3793; compared arms server/services/signal-orchestrator.ts:2812 and server/services/signal-orchestrator.ts:3793)
