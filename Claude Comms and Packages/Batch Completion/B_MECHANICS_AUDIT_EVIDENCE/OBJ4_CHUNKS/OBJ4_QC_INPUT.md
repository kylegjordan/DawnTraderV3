# Q-C reader input: 71 rows

## U3 (T1) server/asset_classes/xstock_spot/availability-aggregator.ts:123
function: resultRows (:119)
throw: `throw new Error('… unexpected aggregate database result shape')` / guard: result is not an array and `.rows` is not an array
catch sites to start from (extend it): server/asset_classes/xstock_spot/availability-aggregator.ts:495

## U4 (T1) server/asset_classes/xstock_spot/availability-aggregator.ts:135
function: iso (:132)
throw: `throw new Error(`… invalid database timestamp …`)` / guard: parsed Date is not finite
catch sites to start from (extend it): server/asset_classes/xstock_spot/availability-aggregator.ts:495

## U5 (T1) server/asset_classes/xstock_spot/availability-aggregator.ts:142
function: validateInterval (:140)
throw: `throw new Error(`… interval … is unsupported; only … 15m and 60m …`)` / guard: interval is neither 15 nor 60
catch sites to start from (extend it): server/asset_classes/xstock_spot/availability-aggregator.ts:495

## U6 (T1) server/asset_classes/xstock_spot/availability-aggregator.ts:165
function: aggregateAvailableXstockOHLCInternal (:156)
throw: `throw new Error(`… invalid aggregate lookback …`)` / guard: `!Number.isFinite(lookbackHours) || lookbackHours <= 0`
catch sites to start from (extend it): server/asset_classes/xstock_spot/availability-aggregator.ts:495

## U7 (T1) server/asset_classes/xstock_spot/availability-aggregator.ts:168
function: aggregateAvailableXstockOHLCInternal (:156)
throw: `throw new Error('… invalid requested cutoff')` / guard: `requestedCutoff && !Number.isFinite(getTime())`
catch sites to start from (extend it): server/asset_classes/xstock_spot/availability-aggregator.ts:495

## U8 (T1) server/asset_classes/xstock_spot/availability-aggregator.ts:311
function: aggregateAvailableXstockOHLCInternal (:156), transaction callback
throw: `throw new Error(`… expected one read observation, received …`)` / guard: `observations.length !== 1`
catch sites to start from (extend it): server/asset_classes/xstock_spot/availability-aggregator.ts:495

## U9 (T1) server/asset_classes/xstock_spot/availability-aggregator.ts:377
function: aggregateAvailableXstockOHLCInternal (:156), transaction callback
throw: `throw new Error(`… aggregate revision exact-set mismatch …`)` / guard: eligible drafts > 0 and `recorded.length !== eligibleDrafts.length`
catch sites to start from (extend it): server/asset_classes/xstock_spot/availability-aggregator.ts:495

## U10 (T1) server/asset_classes/xstock_spot/availability-aggregator.ts:384
function: aggregateAvailableXstockOHLCInternal (:156), transaction callback
throw: `throw new Error(`… duplicate aggregate client key …`)` / guard: `revisionIds.has(record.client_key)`
catch sites to start from (extend it): server/asset_classes/xstock_spot/availability-aggregator.ts:495

## U11 (T1) server/asset_classes/xstock_spot/availability-aggregator.ts:503
function: assertEligibleXstockAggregate (:475)
throw: `throw new Error(`… ineligible xStock aggregate …`)` / guard: compound at :478-501 (state not eligible_certified, a missing identity field, bad hash or counts, bad times, non-finite OHLCV)
catch sites to start from (extend it): server/asset_classes/xstock_spot/availability-aggregator.ts:423, server/asset_classes/xstock_spot/availability-aggregator.ts:459, server/asset_classes/xstock_spot/availability-aggregator.ts:484, server/asset_classes/xstock_spot/availability-aggregator.ts:495

## U24 (T2) server/asset_classes/xstock_spot/book-state-ring-boot.ts:22
function: `timeLeft` (:20)
throw: `if (remaining <= 0) throw new Error('xStock retained-ring boot deadline expired')`
catch sites to start from (extend it): server/asset_classes/xstock_spot/book-state-ring-boot.ts:33, server/asset_classes/xstock_spot/book-state-ring-boot.ts:49, server/asset_classes/xstock_spot/book-state-ring-boot.ts:65, server/asset_classes/xstock_spot/book-state-ring-boot.ts:71, server/asset_classes/xstock_spot/book-state-ring-boot.ts:52-56, server/asset_classes/xstock_spot/book-state-ring-boot.ts:99, server/asset_classes/xstock_spot/book-state-ring-boot.ts:102

## U26 (T2) server/asset_classes/xstock_spot/book-state-ring-boot.ts:76
function: `transaction` (:61) inside `claimAndRestoreRings`
throw: `if (commit.command !== 'COMMIT') throw new Error('… boot transaction did not commit')`
catch sites to start from (extend it): server/asset_classes/xstock_spot/book-state-ring-boot.ts:74, server/asset_classes/xstock_spot/book-state-ring-boot.ts:98, server/asset_classes/xstock_spot/book-state-ring-boot.ts:99, server/asset_classes/xstock_spot/book-state-ring-boot.ts:102

## U27 (T2) server/asset_classes/xstock_spot/book-state-ring-boot.ts:94
function: work callback of the first `transaction` (:86)
throw: `if (typeof generation !== 'string') throw new Error('… boot claim lost to another writer')`
catch sites to start from (extend it): server/asset_classes/xstock_spot/book-state-ring-boot.ts:70, server/asset_classes/xstock_spot/book-state-ring-boot.ts:86, server/asset_classes/xstock_spot/book-state-ring-boot.ts:99, server/asset_classes/xstock_spot/book-state-ring-boot.ts:100

## U29 (T2) server/asset_classes/xstock_spot/book-state-ring-boot.ts:109
function: recovery work callback (:102)
throw: `if (generation or boot_id mismatch) throw new Error('… boot COMMIT could not be proved')`
catch sites to start from (extend it): (none extracted)

## U30 (T2) server/asset_classes/xstock_spot/book-state-tracker.ts:767
function: `restoreRetainedRings` (:765)
throw: `if (_comparators.size > 0) throw new Error(`restoreRetainedRings is boot-only: …`)`
catch sites to start from (extend it): server/asset_classes/xstock_spot/book-state-ring-store.ts:335, server/asset_classes/xstock_spot/book-state-ring-store.ts:410, server/asset_classes/xstock_spot/book-state-ring-store.ts:413, server/asset_classes/xstock_spot/book-state-ring-store.ts:375-378, server/asset_classes/xstock_spot/book-state-ring-store.ts:385, server/index.ts:603

## U35 (T2) server/core/metrics/calibration-epoch.ts:68
function: `getCalibrationEpoch` (:60)
throw: `if (!finite \|\| !integer \|\| epoch < 1) throw new Error('[ITEM4][calibration-epoch] no valid … epoch row …')`
catch sites to start from (extend it): server/services/active-execution-engine.ts:6764, server/services/active-execution-engine.ts:6781, server/services/data-archive/refusal-capture.ts:261, server/services/data-archive/refusal-capture.ts:262, server/services/excursion/excursion-cron.ts:60, server/services/excursion/excursion-job.ts:436, server/services/cron-occurrence-runner.ts:861, server/services/vts-service.ts:1130, server/services/vts-service.ts:1134, server/services/vts-trade-persistence.ts:71, server/services/vts-trade-persistence.ts:189, server/services/vts-runner.ts:1208, server/services/vts-runner.ts:1246, server/services/vts-runner.ts:2738, server/services/vts-runner.ts:2741, server/services/vts-runner.ts:5411, server/services/vts-runner.ts:5414, server/services/vts-runner.ts:5565, server/services/vts-runner.ts:5579, server/services/vts-runner.ts:513, server/storage.ts:3366, server/services/active-execution-engine.ts:8682, server/services/active-execution-engine.ts:9161

## U40 (T2) server/exchanges/kraken/kraken-websocket-adapter.ts:350
function: `readAssetPairsPrecision` (:347, async)
throw: `if (!mappings.some(…internalSymbol)) throw new Error(`… is not in our pair map — the venue was not asked`)`
catch sites to start from (extend it): server/exchanges/kraken/kraken-websocket-adapter.ts:4379, server/services/active-execution-engine.ts:4539

## U41 (T2) server/exchanges/kraken/kraken.ts:102
function: `checkMaintenanceMode` (:99, private)
throw: `if (this.isMaintenanceMode()) throw new Error('Kraken API is disabled during maintenance mode')`
catch sites to start from (extend it): (none extracted)

## U42 (T2) server/exchanges/kraken/kraken.ts:128
function: `checkRateLimitLockout` (:121, private)
throw: `if (state.isLocked && now < state.lockoutUntil) throw new Error(`Kraken API in cooldown mode. Retry in …`)`
catch sites to start from (extend it): (none extracted)

## U44 (T2) server/exchanges/kraken/kraken.ts:203
function: `makePrivateRequest` (:198)
throw: `if (!this.config.apiKey \|\| !this.config.apiSecret) throw new Error("Kraken API credentials not configured")`
catch sites to start from (extend it): (none extracted)

## U47 (T2) server/exchanges/kraken/kraken.ts:315
function: `fetchBatch` inside `getOHLCData` (:269/:296)
throw: `if (!pairData \|\| !Array.isArray(pairData)) throw new Error(`No OHLC data found for pair …`)`
catch sites to start from (extend it): server/exchanges/kraken/kraken.ts:334, server/exchanges/kraken/kraken.ts:349, server/exchanges/kraken/kraken.ts:346, server/exchanges/kraken/kraken.ts:395, server/exchanges/kraken/kraken.ts:407

## U49 (T2) server/exchanges/kraken/kraken.ts:459
function: `getAccountBalance` (:442)
throw: `if (rateLimitState.isLocked)` and no cached balance: `throw new Error('Kraken API in cooldown mode and no cached data available')`
catch sites to start from (extend it): (none extracted)

## U54 (T3) server/exchanges/kraken/obj5-reconnect-host.ts:31
function: `parseGrant`
throw: `throw Error('invalid recorder grant')` when any grant field, key set or time ordering check fails
catch sites to start from (extend it): server/exchanges/kraken/obj5-reconnect-host.ts:94, server/exchanges/kraken/obj5-reconnect-host.ts:87-97, server/exchanges/kraken/obj5-reconnect-host.ts:105

## U55 (T3) server/exchanges/kraken/obj5-reconnect-host.ts:39
function: `verifyDirectory`
throw: `throw Error('invalid recorder directory')` when not a directory, wrong uid or gid, or mode differs
catch sites to start from (extend it): server/exchanges/kraken/obj5-reconnect-host.ts:75, server/exchanges/kraken/obj5-reconnect-host.ts:84, server/exchanges/kraken/obj5-reconnect-host.ts:105, server/exchanges/kraken/obj5-reconnect-host.ts:116, server/exchanges/kraken/obj5-reconnect-host.ts:117

## U56 (T3) server/exchanges/kraken/obj5-reconnect-host.ts:90
function: `poll` (inside `createObj5HostRecorder`)
throw: `throw Error('untrusted recorder grant')` when grant file is not a root-owned, gid-matched, 0640, single-link file of 1..2048 bytes
catch sites to start from (extend it): server/exchanges/kraken/obj5-reconnect-host.ts:95, server/exchanges/kraken/obj5-reconnect-host.ts:105, server/exchanges/kraken/obj5-reconnect-host.ts:117

## U57 (T3) server/exchanges/kraken/obj5-reconnect-host.ts:93
function: `poll`
throw: `throw Error('recorder grant changed during read')` when `bytesRead !== stat.size`
catch sites to start from (extend it): (none extracted)

## U63 (T3) server/routes.ts:148
function: `issueTokens`
throw: `throw new Error('Cannot issue token: user has no role assigned')` when `!user.role`
catch sites to start from (extend it): server/routes.ts:978, server/routes.ts:946, server/routes.ts:995, server/routes.ts:1036, server/routes.ts:1021, server/routes.ts:1044

## U65 (T3) server/routes.ts:4185
function: `coalesce` callback in `GET /portfolio/overview`
throw: `throw new Error('Paper portfolio state not found')` when paper mode and `!portfolioState || !portfolioState.balance`
catch sites to start from (extend it): server/services/cache.ts:73-85, server/routes.ts:4170, server/routes.ts:4319

## U68 (T3) server/routes.ts:8027
function: `GET /xstocks/freshness` handler
throw: `throw new Error('[B79.0i.a] freshness query returned non-array shape')` when `!Array.isArray(rawRows)`
catch sites to start from (extend it): server/routes.ts:8070

## U69 (T3) server/routes.ts:21680
function: `handleUpdateTradingPace`
throw: `throw new Error(`Portfolio state not found for ${mode} mode`)` when `!portfolioState || !portfolioState.balance` (inside the paper/live loop)
catch sites to start from (extend it): server/routes.ts:21732, server/routes.ts:21664-21665

## U70 (T3) server/services/active-engine-service.ts:730
function: `closeLeftoverSessionRow`
throw: `throw new Error(`leftover running session … could not be closed: …`)` after two failed `updateActiveEngineSession` attempts
catch sites to start from (extend it): server/services/active-engine-service.ts:854, server/services/active-engine-service.ts:1073, server/services/active-engine-service.ts:1110, server/services/active-engine-service.ts:716-729

## U90 (T4) server/services/amr-equity-feed.ts:218
function: pollFrankfurter
throw: `throw new Error('frankfurter payload incomplete')` if no date, no rates, or a rate not > 0
catch sites to start from (extend it): (none extracted)

## U121 (T4) server/services/execution/position-close-latch.ts:96
function: acquireExclusive
throw: `throw new CloseGateTimeoutError(...)` when `left <= 0` while exclusive held or shared > 0
catch sites to start from (extend it): server/services/execution/position-close-latch.ts:178, server/storage.ts:5263, server/services/active-session-reset.ts:283, server/routes.ts:10980, server/routes.ts:11277, server/routes.ts:104-108, server/services/active-session-reset.ts:309

## U124 (T4) server/services/guardrail-settings.ts:263
function: buildSettingsFromGuardrails
throw: ``throw new Error(`[8.8.3-H4] No guardrails_v2 configured for mode=${mode}`)`` if `!guardrails`
catch sites to start from (extend it): server/routes.ts:1249, server/routes.ts:11779, server/routes.ts:12102, server/routes.ts:12405, server/routes.ts:13723, server/routes.ts:13837, server/routes.ts:14596, server/routes.ts:14682, server/routes.ts:16935, server/routes.ts:17008, server/services/active-engine-service.ts:250, server/services/active-engine-service.ts:314, server/services/active-execution-engine.ts:1956, server/services/active-execution-engine.ts:1981, server/services/active-execution-engine.ts:7085, server/services/active-execution-engine.ts:9289, server/services/active-execution-engine.ts:9511, server/services/pre-execution-validator.ts:93, server/services/pre-execution-validator.ts:289, server/routes.ts:3980, server/services/historic-signal-generator.ts:115, server/routes.ts:17987, server/services/stage-b-validator.ts:186, server/routes.ts:14743, server/routes.ts:14775, server/services/trade-safety.ts:883, server/services/trade-safety.ts:43, server/services/active-execution-engine.ts:7700, server/services/active-execution-engine.ts:9506, server/services/pre-execution-validator.ts:139, server/services/trading-engine.ts:257, server/services/trading-engine.ts:290, server/services/trading-engine.ts:233, server/services/trading-engine.ts:318, server/services/trading-engine.ts:528, server/services/trading-engine.ts:231, server/services/trading-engine.ts:522, server/services/trading-engine.ts:70, server/routes.ts:3556, server/services/trading-engine.ts:692, server/services/trading-engine.ts:705, server/services/command-router.ts:132

## U127 (T4) server/services/market-context-engine.ts:715
function: refreshRegimeConfig
throw: ``throw new Error(`[B.4] crypto regime-lookback parity FAILED ...`)`` if resolved crypto momentum/ADX lookbacks differ from DEFAULT_REGIME_CONFIG
catch sites to start from (extend it): server/services/market-context-engine.ts:370, server/services/market-context-engine.ts:401, server/services/market-context-engine.ts:311, server/services/market-context-engine.ts:314, server/services/market-context-engine.ts:1913, server/services/autonomy-scheduler.ts:29, server/services/autonomy-scheduler.ts:1922, server/services/autonomy-scheduler.ts:389, server/services/autonomy-scheduler.ts:412

## U131 (T4) server/services/paper-entry-publication.ts:20
function: PaperEntryPublication.startRun
throw: `throw new Error('The previous paper run has not stopped and settled its entry writes.')` if `activeRun \|\| hasPendingWriters()`
catch sites to start from (extend it): server/services/active-execution-engine.ts:2037, server/services/active-portfolio-manager.ts:216, server/services/active-engine-service.ts:801, server/services/active-engine-service.ts:867, server/services/active-engine-service.ts:958, server/services/active-engine-service.ts:1023, server/services/active-engine-service.ts:1073, server/services/active-engine-service.ts:1110, server/services/active-engine-service.ts:1718, server/services/active-engine-service.ts:1719, server/services/active-engine-service.ts:1777, server/index.ts:1781, server/index.ts:628

## U136 (T4) server/services/price-cache.ts:336
function: PriceCache.safeFetch
throw: `throw new Error('[A4.R10R-1] Rate limit budget exhausted after max retries')` if `retries >= maxRetries`
catch sites to start from (extend it): server/services/price-cache.ts:378, server/services/price-cache.ts:352, server/index.ts:484, server/services/price-cache.ts:745, server/services/rtb-refresh-service.ts:472, server/services/vts-runner.ts:3789, server/services/vts-runner.ts:383, server/services/vts-runner.ts:752

## U143 (T4) server/services/system-alerts.ts:102
function: assertCategoryCreatable
throw: ``throw new Error(`addAlert: category (...) is not creatable ...`)`` if not in ALERT_CATEGORIES
catch sites to start from (extend it): server/index.ts:113, server/index.ts:118, server/index.ts:74, server/services/xstock-universe-cron.ts:59, server/services/excursion/excursion-cron.ts:87, server/services/cron-occurrence-runner.ts:1027, server/services/cron-occurrence-runner.ts:1050, server/services/cron-occurrence-runner.ts:1058, server/services/cron-occurrence-runner.ts:1081, scripts/system-alerts.ts:211, scripts/system-alerts.ts:222, scripts/system-alerts.ts:414-417, server/scripts/b-xstock-bar-availability-verdict-runner.ts:462, server/scripts/b-xstock-bar-availability-verdict-runner.ts:481, server/scripts/b-xstock-bar-availability-verdict-runner.ts:625, server/scripts/b-cron-missed-catchup-harness.ts:142, server/scripts/b-cron-missed-catchup-harness.ts:341

## U144 (T4) server/services/system-alerts.ts:357
function: assertAlertActor
throw: `throw new AlertActorError(typeof by === 'string' ? by.length : 0)` if normaliseAlertActor(by) is null
catch sites to start from (extend it): server/routes.ts:6330, server/routes.ts:6348, scripts/system-alerts.ts:306, scripts/system-alerts.ts:307, scripts/b-new-40-soak-verify.ts:100, scripts/b-new-40-soak-verify.ts:209, scripts/b-new-40-soak-verify.ts:225, server/scripts/restore-trade-record.ts:33, server/scripts/restore-trade-record.ts:34, server/scripts/b-cron-missed-catchup-harness.ts:90, server/scripts/b-cron-missed-catchup-harness.ts:341, server/services/system-alerts.ts:661, server/routes.ts:6329, scripts/system-alerts.ts:414, server/scripts/restore-trade-record.ts:51, server/scripts/b-cron-missed-catchup-harness.ts:661, scripts/system-alerts.ts:223

## U145 (T4) server/services/system-alerts.ts:628
function: resolveAlert
throw: `throw new Error('Watchdog resolution requires the receipt-gated watchdog-recover command')` if actor === 'staging-liveness-watchdog'
catch sites to start from (extend it): scripts/system-alerts.ts:335, scripts/system-alerts.ts:336, server/services/system-alerts.ts:874, scripts/system-alerts.ts:365, scripts/system-alerts.ts:366, server/scripts/b-cron-missed-catchup-harness.ts:276, server/scripts/b-cron-missed-catchup-harness.ts:341, server/scripts/b-xstock-bar-availability-verdict-runner.ts:616, server/scripts/b-xstock-bar-availability-verdict-runner.ts:506, server/scripts/b-xstock-bar-availability-verdict-runner.ts:625

## U146 (T4) server/services/system-alerts.ts:639
function: resolveAlert
throw: ``throw new Error(`resolveAlert: resolution_evidence rejected ...`)`` if !isValidResolutionEvidence(evidence)
catch sites to start from (extend it): (none extracted)

## U154 (T4) server/services/trailing-exit-controller.ts:361
function: resolveTECConfig
throw: `throw new Error(msg)` (TEC_STALE_FAIL_CLOSED) if lastSuccess > 0 and age > CONFIG_MAX_STALENESS_MS
catch sites to start from (extend it): server/services/tec-evaluator.ts:538, server/services/tec-evaluator.ts:415, server/services/active-execution-engine.ts:5156, server/services/active-execution-engine.ts:4722, server/services/vts-runner.ts:4125, server/services/vts-runner.ts:4242, server/services/vts-runner.ts:4936, server/services/vts-runner.ts:4964, server/services/vts-runner.ts:550, server/services/vts-runner.ts:1118, server/services/tec-evaluator.ts:4722, server/services/tec-evaluator.ts:4242, server/services/tec-evaluator.ts:4964, server/services/tec-evaluator.ts:423, server/services/tec-evaluator.ts:76

## U155 (T5) server/services/trailing-exit-controller.ts:373
function: resolveTECConfig
throw: `throw new Error(msg)` (`[TEC_CACHE_MISS_FATAL] …`); guard `!cached` (:365)
catch sites to start from (extend it): server/services/trailing-exit-controller.ts:1118, server/services/tec-evaluator.ts:423, server/services/active-execution-engine.ts:4722, server/services/vts-runner.ts:4242, server/services/vts-runner.ts:4964

## U157 (T5) server/services/trailing-exit-controller.ts:1033
function: updatePosition
throw: `throw new Error(msg)` (`[TEC_UPDATE_MISSING_TRADE_ID] …`); guard `!update.tradeId` (:1027)
catch sites to start from (extend it): (none extracted)

## U160 (T5) server/services/vts-runner.ts:4220
function: resolveOpenVirtualTrades
throw: `throw new Error('rail deps unavailable')`; guard `!_rd` (:4220), reached under `_ntStep.page && …pageSinceMs !== null` (:4211)
catch sites to start from (extend it): server/services/vts-runner.ts:4238, server/services/vts-runner.ts:5613

## U162 (T5) server/services/xstock-ohlc-cache.ts:620
function: XstockOHLCCache.writeBackAvailabilitySnapshot
throw: `throw new Error('… snapshot map key/symbol mismatch')`; guard `bar.symbol !== symbol` (:619)
catch sites to start from (extend it): server/services/xstock-ohlc-cache.ts:423, server/services/xstock-ohlc-cache.ts:382, server/services/xstock-ohlc-cache.ts:459, server/services/xstock-ohlc-cache.ts:448, scripts/b-new-34b-prewarm-snapshot.ts:444, scripts/b-new-34b-prewarm-snapshot.ts:484, scripts/b-new-34b-prewarm-snapshot.ts:495, scripts/b-new-34b-prewarm-snapshot.ts:397, scripts/b-new-34b-prewarm-snapshot.ts:570, server/services/session-lifecycle-controller.ts:149

## U165 (T5) server/storage.ts:3443
function: transitionPaperXstockPendingMaker
throw: `throw new Error(…Pending maker trade ${tradeId} changed during its position transition…)`; guard `!written` (:3443), inside db.transaction
catch sites to start from (extend it): server/services/active-execution-engine.ts:2802, server/services/active-execution-engine.ts:2652, server/services/active-execution-engine.ts:4208, server/services/active-execution-engine.ts:4722, server/services/active-execution-engine.ts:3152, server/services/active-execution-engine.ts:3141, server/services/active-execution-engine.ts:2674, server/services/active-execution-engine.ts:2882, server/services/active-execution-engine.ts:3248, server/services/active-execution-engine.ts:3253

## U166 (T5) server/storage.ts:3590
function: transitionPaperCryptoPendingMaker
throw: `throw new Error(…Pending crypto maker trade ${tradeId} changed during its position transition…)`; guard `!written` (:3590), inside db.transaction
catch sites to start from (extend it): server/services/active-execution-engine.ts:2821, server/services/active-execution-engine.ts:4208, server/services/active-execution-engine.ts:4722, server/services/active-execution-engine.ts:3169, server/services/active-execution-engine.ts:3141, server/services/active-execution-engine.ts:2674, server/services/active-execution-engine.ts:2882, server/services/active-execution-engine.ts:3248, server/services/active-execution-engine.ts:3253

## U167 (T5) server/storage.ts:3638
function: closePaperXstockTrade
throw: `throw new Error(…Trade ${trade.id} changed during its close transition…)`; guard `!closed` (:3638), inside db.transaction
catch sites to start from (extend it): server/services/active-execution-engine.ts:6627, server/services/active-execution-engine.ts:6442, server/services/active-execution-engine.ts:6698, server/services/active-execution-engine.ts:5808-5809, server/services/active-execution-engine.ts:2419, server/services/active-execution-engine.ts:2441, server/services/active-portfolio-manager.ts:456, server/services/active-portfolio-manager.ts:4583, server/services/active-portfolio-manager.ts:4706, server/services/active-portfolio-manager.ts:4722, server/services/active-portfolio-manager.ts:5714, server/services/active-portfolio-manager.ts:5752, server/services/active-engine-service.ts:565, server/services/active-engine-service.ts:425, server/services/active-engine-service.ts:426, server/services/active-engine-service.ts:672, server/services/active-engine-service.ts:676, server/services/active-engine-service.ts:1352, server/services/active-engine-service.ts:1258, server/services/active-engine-service.ts:1266, server/services/active-engine-service.ts:1298, server/services/active-engine-service.ts:1345

## U168 (T5) server/storage.ts:4198
function: restoreOpenTradeRecordForPosition
throw: `throw new Error(…Restore could not link record to position ${position.id}…)`; guard `!updated` (:4198), inside db.transaction
catch sites to start from (extend it): server/routes.ts:12481, server/routes.ts:12484

## U174 (T5) shared/asset-classes.ts:706
function: resolveAssetClass
throw: `throw new Error(…[B69][resolver] empty symbol; exchange=${exchange}…)`; guard `!symbol`
catch sites to start from (extend it): shared/asset-classes.ts:850, shared/asset-classes.ts:851, shared/asset-classes.ts:869, scripts/b79-0n-rtb-backfill-asset-class.ts:111, scripts/b79-0n-rtb-backfill-asset-class.ts:116

## U176 (T5) shared/asset-classes.ts:788
function: resolveAssetClass
throw: `throw new Error(…[B69][resolver] kraken spot symbol=${symbol} did not match any registered pattern…)`; guard: fall-through of the kraken-spot pattern checks (:767-787)
catch sites to start from (extend it): shared/asset-classes.ts:850, shared/asset-classes.ts:851, scripts/b79-0n-rtb-backfill-asset-class.ts:111, scripts/b79-0n-rtb-backfill-asset-class.ts:116

## K1 (T6) server/asset_classes/xstock_spot/availability-aggregator.ts:390
function: `aggregateAvailableXstockOHLCInternal` (`:156`), inside its `db.transaction` callback (`:179`)
throw: `throw new Error('[B-XSTOCK-BAR-AVAILABILITY] missing aggregate revision …')`; guard `!revisionIds.has(draft.clientKey)`, under `eligibleDrafts.length > 0` (`:349`)
catch sites to start from (extend it): server/services/xstock-ohlc-cache.ts:456, scripts/b-new-34b-prewarm-snapshot.ts:443-444, scripts/b-new-34b-prewarm-snapshot.ts:466, scripts/b-new-34b-prewarm-snapshot.ts:495-500, server/services/session-lifecycle-controller.ts:149, server/services/session-lifecycle-controller.ts:377, server/services/session-lifecycle-controller.ts:430, server/asset_classes/xstock_spot/scanner.ts:465, server/asset_classes/xstock_spot/scanner.ts:473, server/asset_classes/xstock_spot/scanner.ts:294, server/asset_classes/xstock_spot/scanner.ts:249, server/index.ts:1049, scripts/b-new-34b-prewarm-snapshot.ts:495

## K4 (T6) server/config/canonical-regime-strategy-map.ts:461
function: `findStrategyDefinition` (`:456`)
throw: `throw new Error('[B-4.7 #163] ASSET_CLASS_OVERRIDES adds unknown strategyKey …')`; guard: key not found in any base mapping
catch sites to start from (extend it): server/scripts/b70-b62-relabel-runner.ts:201, server/scripts/b70-b62-relabel-runner.ts:50, server/scripts/b70-b62-relabel-runner.ts:147, server/scripts/b70-b62-relabel-runner.ts:148-150

## K12 (T6) server/db.ts:84
function: module top level
throw: `throw new Error('[DB_POOL_INIT] statement_timeout must be below query_timeout …')`; guard `!(POOL_STATEMENT_TIMEOUT_MS < POOL_QUERY_TIMEOUT_MS)` (constants 25_000 and 30_000, `:81-82`)
catch sites to start from (extend it): server/scripts/b70-b62-relabel-runner.ts:201, server/index.ts:699, server/routes.ts:12119

## K13 (T6) server/exchanges/kraken/kraken-websocket-adapter.ts:349
function: `readAssetPairsPrecision` (`:347`)
throw: `throw new Error('pair map not loaded — the venue was not asked')`; guard `mappings.length === 0`
catch sites to start from (extend it): server/exchanges/kraken/kraken-websocket-adapter.ts:4379, server/exchanges/kraken/kraken-websocket-adapter.ts:4382-4385, server/index.ts:4539, server/index.ts:4543-4547

## K21 (T7) server/services/guardrail-policy.ts:214
function: `GuardrailPolicyService.validate` (`:210`)
throw: `throw new Error('Coherency rules not loaded')`; guard `:213` `!this.rulesConfig`
catch sites to start from (extend it): server/routes.ts:1548, server/routes.ts:1425, server/routes.ts:1427, server/routes.ts:1650-1653

## K23 (T7) server/services/passive-archive/universe-loader.ts:48
function: `loadStaticUniverse` (`:43`)
throw: `throw new Error(`[B74][universe-loader] ${filename}: 'symbols' must be an array`)`; guard `:47`
catch sites to start from (extend it): server/services/passive-archive/equity-perp-archiver.ts:26, server/services/passive-archive/kraken-futures-archiver.ts:244, server/services/passive-archive/equity-perp-archiver.ts:33, server/startup/passive-archive-bootstrap.ts:275-277, server/index.ts:1262

## K24 (T7) server/services/passive-archive/universe-loader.ts:467
function: `fetchKrakenFuturesInstruments` (`:464`)
throw: `throw new Error(`[perpfeed][universe] instruments fetch degraded (HTTP ${resp.status}) — REFUSING …`)`; guard `:466` `!resp.ok`
catch sites to start from (extend it): server/services/passive-archive/universe-loader.ts:605, server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K25 (T7) server/services/passive-archive/universe-loader.ts:471
function: `fetchKrakenFuturesInstruments`
throw: `throw new Error(`[perpfeed][universe] instruments fetch degraded (venue result=…, error=…) — REFUSING the recompute`)`; guard `:470` `result` present and not `success`
catch sites to start from (extend it): server/services/passive-archive/universe-loader.ts:605, server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K26 (T7) server/services/passive-archive/universe-loader.ts:474
function: `fetchKrakenFuturesInstruments`
throw: `throw new Error('[perpfeed][universe] instruments fetch degraded (missing/empty instrument list) — REFUSING the recompute')`; guard `:473`
catch sites to start from (extend it): server/services/passive-archive/universe-loader.ts:605, server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K27 (T7) server/services/passive-archive/universe-loader.ts:496
function: `assertClassifiedPlausible` (`:494`)
throw: `throw new Error(`[perpfeed][universe] classified crypto set imploded: … — REFUSING the recompute; …`)`; guard `:495` previous count > 0 and current < ceil(prev/2)
catch sites to start from (extend it): server/services/crypto-universe-refresh.ts:287, server/services/crypto-universe-refresh.ts:288-290, server/services/passive-archive/universe-loader.ts:631, server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K28 (T7) server/services/passive-archive/universe-loader.ts:556
function: `fetchSpotAssetAltnames` (`:553`)
throw: `throw new Error(`[perpfeed][universe] Assets altname fetch degraded (HTTP ${resp.status}) — REFUSING …`)`; guard `:555` `!resp.ok`
catch sites to start from (extend it): server/services/passive-archive/universe-loader.ts:592, server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K29 (T7) server/services/passive-archive/universe-loader.ts:560
function: `fetchSpotAssetAltnames`
throw: `throw new Error(`[perpfeed][universe] Assets altname fetch degraded (venue error: …) — REFUSING the recompute`)`; guard `:559` non-empty `error` array
catch sites to start from (extend it): server/services/passive-archive/universe-loader.ts:592, server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K30 (T7) server/services/passive-archive/universe-loader.ts:567
function: `fetchSpotAssetAltnames`
throw: `throw new Error('[perpfeed][universe] Assets altname fetch degraded (empty result) — REFUSING the recompute')`; guard `:566` `map.size === 0`
catch sites to start from (extend it): server/services/passive-archive/universe-loader.ts:592, server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K31 (T7) server/services/passive-archive/universe-loader.ts:584
function: `recomputeCryptoPerpUniverse` (`:578`)
throw: `throw new Error(`[perpfeed][universe] ${PERP_CAP_KEY} missing/invalid in module_constants — …`)`; guard `:582` `cap == null \|\| cap <= 0`
catch sites to start from (extend it): server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K32 (T7) server/services/passive-archive/universe-loader.ts:602
function: `recomputeCryptoPerpUniverse`
throw: `throw new Error('[perpfeed][universe] crypto_spot universe came back EMPTY — REFUSING the recompute; …')`; guard `:601` `cryptoSpotBases.size === 0`
catch sites to start from (extend it): server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K33 (T7) server/services/passive-archive/universe-loader.ts:642
function: `recomputeCryptoPerpUniverse`
throw: `throw new Error(`[perpfeed][universe] ${candidates.length} classified candidates EXCEEDS the sanity bound …`)`; guard `:641` `candidates.length > cap`
catch sites to start from (extend it): server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K34 (T7) server/services/portfolio-anchor-service.ts:155
function: `executeReanchor` (`:152`)
throw: `throw new Error(`[B8.2][anchor] Refusing re-anchor (${reason}): invalid newBalance ${newBalance}`)`; guard `:154` not finite or `<= 0`
catch sites to start from (extend it): server/routes.ts:11034, server/routes.ts:10945, server/routes.ts:10973, server/routes.ts:11167-11170, server/routes.ts:225, server/services/friction-divergence-evaluator.ts:194, server/services/friction-divergence-evaluator.ts:198-202, server/startup/portfolio-initializer.ts:52, server/startup/portfolio-initializer.ts:57-59, server/scripts/paper-reset-3000.ts:263, server/scripts/paper-reset-3000.ts:355-359

## K35 (T7) server/services/portfolio-anchor-service.ts:160
function: `executeReanchor`
throw: `throw new Error(`[B8.2][anchor] Refusing measurement_override for mode='${mode}' — paper-only …`)`; guards `:158` reason `measurement_override` and `:159` `mode !== 'paper'`
catch sites to start from (extend it): server/scripts/paper-reset-3000.ts:263, server/scripts/paper-reset-3000.ts:355-359

## K36 (T7) server/services/portfolio-anchor-service.ts:163
function: `executeReanchor`
throw: `throw new Error(`[B8.2][anchor] Refusing measurement_override without substantive provenance in 'note' …`)`; guards `:158` and `:162` `!input.note \|\| input.note.trim().length < 20`
catch sites to start from (extend it): server/scripts/paper-reset-3000.ts:263, server/scripts/paper-reset-3000.ts:355-359

## K37 (T7) server/services/telemetry-aggregator.ts:133
function: `toSpotClassKey` (`:131`)
throw: `throw new Error(`[B-SYMBOL-CLASS-IDENTITY][Telemetry] no canonical strategy map or fee row for assetClass=${assetClass}`)`; guard `:132` class is neither `crypto_spot` nor `xstock_spot`
catch sites to start from (extend it): server/routes.ts:703, server/routes.ts:691, server/routes.ts:776-779, server/routes.ts:1749, server/routes.ts:1743, server/routes.ts:1799-1802
