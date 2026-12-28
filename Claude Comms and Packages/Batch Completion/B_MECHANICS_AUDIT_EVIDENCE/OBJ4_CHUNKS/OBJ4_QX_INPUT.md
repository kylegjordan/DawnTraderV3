# Q-X reader input: 56 rows

## U38 (T2) server/core/trading/level-build-config.ts:56
function: `assertLevelBuildKnobsAtBoot` (:46)
throw: `if (name not expected or value/exchange/strategy/regime differ) throw new Error(`unexpected name, dimensions or value for …`)`
exit kinds named: boot exit
cited sites to start from (extend it): (none extracted)

## U54 (T3) server/exchanges/kraken/obj5-reconnect-host.ts:31
function: `parseGrant`
throw: `throw Error('invalid recorder grant')` when any grant field, key set or time ordering check fails
exit kinds named: module load
cited sites to start from (extend it): server/exchanges/kraken/obj5-reconnect-host.ts:117, server/exchanges/kraken/kraken-websocket-adapter.ts:4734, server/exchanges/kraken/kraken-websocket-adapter.ts:4732

## U61 (T3) server/routes.ts:132
function: IIFE initialising `JWT_SECRET`
throw: `throw new Error('FATAL: JWT_SECRET environment variable is not set. …')` when `!process.env.JWT_SECRET`
exit kinds named: module load
cited sites to start from (extend it): server/index.ts:8

## U90 (T4) server/services/amr-equity-feed.ts:218
function: pollFrankfurter
throw: `throw new Error('frankfurter payload incomplete')` if no date, no rates, or a rate not > 0
exit kinds named: module load
cited sites to start from (extend it): server/services/amr-equity-feed.ts:260, server/services/amr-equity-feed.ts:264-266, server/services/amr-equity-feed.ts:283, server/services/amr-equity-feed.ts:284, server/services/autonomy-scheduler.ts:54

## U127 (T4) server/services/market-context-engine.ts:715
function: refreshRegimeConfig
throw: ``throw new Error(`[B.4] crypto regime-lookback parity FAILED ...`)`` if resolved crypto momentum/ADX lookbacks differ from DEFAULT_REGIME_CONFIG
exit kinds named: module load
cited sites to start from (extend it): server/services/market-context-engine.ts:370, server/services/market-context-engine.ts:401, server/services/market-context-engine.ts:311, server/services/market-context-engine.ts:314, server/services/market-context-engine.ts:1913, server/services/autonomy-scheduler.ts:29, server/services/autonomy-scheduler.ts:1922

## U143 (T4) server/services/system-alerts.ts:102
function: assertCategoryCreatable
throw: ``throw new Error(`addAlert: category (...) is not creatable ...`)`` if not in ALERT_CATEGORIES
exit kinds named: module load, script exit
cited sites to start from (extend it): (none extracted)

## U144 (T4) server/services/system-alerts.ts:357
function: assertAlertActor
throw: `throw new AlertActorError(typeof by === 'string' ? by.length : 0)` if normaliseAlertActor(by) is null
exit kinds named: exitcode, script exit
cited sites to start from (extend it): server/scripts/restore-trade-record.ts:33, server/scripts/restore-trade-record.ts:34, server/scripts/b-cron-missed-catchup-harness.ts:90, server/scripts/b-cron-missed-catchup-harness.ts:341, server/services/system-alerts.ts:661

## U145 (T4) server/services/system-alerts.ts:628
function: resolveAlert
throw: `throw new Error('Watchdog resolution requires the receipt-gated watchdog-recover command')` if actor === 'staging-liveness-watchdog'
exit kinds named: script exit
cited sites to start from (extend it): (none extracted)

## U147 (T4) server/services/system-alerts.ts:663
function: callback in resolveReceivedWatchdogAlert
throw: `throw new Error('Invalid durable watchdog recovery evidence')` if recovery evidence invalid
exit kinds named: script exit
cited sites to start from (extend it): (none extracted)

## U150 (T4) server/services/telemetry-aggregator.ts:163
function: TelemetryAggregatorService constructor
throw: ``throw new Error(`... needs a valid scanClass; got ...`)`` if !isValidAssetClass
exit kinds named: boot exit, script exit
cited sites to start from (extend it): server/services/asset-class-instances.ts:147, server/services/asset-class-instances.ts:170, server/services/asset-class-instances.ts:186, server/services/telemetry-aggregator.ts:1295, scripts/b-db-regime-enum-align-proof.ts:106, scripts/b-db-regime-enum-align-proof.ts:142, server/index.ts:1032-1034, server/index.ts:1036, server/asset_classes/xstock_spot/scanner.ts:224, server/index.ts:1049, server/index.ts:1050

## U159 (T5) server/services/trailing-exit-controller.ts:1570
function: primeTECConfig
throw: `throw new Error(aggregate)` (`[TEC_BOOTSTRAP_FAIL] … App must not start with a partial TEC config cache.`); guard `failures.length > 0` (:1561)
exit kinds named: boot exit, script exit
cited sites to start from (extend it): server/index.ts:355

## U163 (T5) server/startup/b72-warmup.ts:286
function: warmModuleConstantsForSyncCallers
throw: `if (railViolation) throw new Error(railViolation)`; guard: feeRailViolation returns a message (:285)
exit kinds named: boot exit, script exit
cited sites to start from (extend it): server/index.ts:314, server/index.ts:316, server/index.ts:293, server/index.ts:1792, server/unhandled-rejection-backstop.ts:154, server/unhandled-rejection-backstop.ts:161

## U164 (T5) server/startup/b72-warmup.ts:293
function: warmModuleConstantsForSyncCallers
throw: `if (makerAboveTaker) throw new Error(makerAboveTaker)`; guard: makerAboveTakerViolation returns a message (:290)
exit kinds named: boot exit
cited sites to start from (extend it): (none extracted)

## U168 (T5) server/storage.ts:4198
function: restoreOpenTradeRecordForPosition
throw: `throw new Error(…Restore could not link record to position ${position.id}…)`; guard `!updated` (:4198), inside db.transaction
exit kinds named: script exit
cited sites to start from (extend it): server/scripts/restore-trade-record.ts:38, server/scripts/restore-trade-record.ts:51

## U169 (T5) server/storage.ts:4229
function: setScoreboardEpoch
throw: `throw new Error('[setScoreboardEpoch] startedAt is not a valid date')`; guard `!(startedAt instanceof Date) \|\| Number.isNaN(startedAt.getTime())`
exit kinds named: script exit
cited sites to start from (extend it): server/scripts/paper-reset-3000.ts:355

## U170 (T5) server/storage.ts:4243
function: setScoreboardEpoch
throw: `throw new Error('[setScoreboardEpoch] the epoch row did not read back')`; guard `!row?.ts`
exit kinds named: script exit
cited sites to start from (extend it): server/scripts/paper-reset-3000.ts:294, server/scripts/paper-reset-3000.ts:355

## K1 (T6) server/asset_classes/xstock_spot/availability-aggregator.ts:390
function: `aggregateAvailableXstockOHLCInternal` (`:156`), inside its `db.transaction` callback (`:179`)
throw: `throw new Error('[B-XSTOCK-BAR-AVAILABILITY] missing aggregate revision …')`; guard `!revisionIds.has(draft.clientKey)`, under `eligibleDrafts.length > 0` (`:349`)
exit kinds named: script exit
cited sites to start from (extend it): scripts/b-new-34b-prewarm-snapshot.ts:495

## K2 (T6) server/asset_classes/xstock_spot/book-state-config.ts:63
function: `assertBookStateKnobsAtBoot` (`:54`)
throw: `throw new Error('[B-XSTOCK-FEED-SANITY][warmup] book_state must hold EXACTLY the fourteen … rows …')`; guard `liveNames.length !== 14 \|\| wanted.length !== 14 \|\| names differ`
exit kinds named: boot exit
cited sites to start from (extend it): server/startup/b72-warmup.ts:415, server/tests/unit/b-xstock-feed-sanity-fence.test.ts:70

## K3 (T6) server/asset_classes/xstock_spot/book-state-config.ts:66
function: arrow `fail` inside `assertBookStateKnobsAtBoot`
throw: `const fail = (msg) => { throw new Error('[B-XSTOCK-FEED-SANITY][warmup] book_state … refusing to start …') }`; guard: any range check `:67-82` fails
exit kinds named: boot exit
cited sites to start from (extend it): server/startup/b72-warmup.ts:415

## K4 (T6) server/config/canonical-regime-strategy-map.ts:461
function: `findStrategyDefinition` (`:456`)
throw: `throw new Error('[B-4.7 #163] ASSET_CLASS_OVERRIDES adds unknown strategyKey …')`; guard: key not found in any base mapping
exit kinds named: module load, script exit
cited sites to start from (extend it): server/config/canonical-regime-strategy-map.ts:478, server/config/canonical-regime-strategy-map.ts:491, server/config/canonical-regime-strategy-map.ts:492, server/scripts/b70-b62-relabel-runner.ts:50, server/scripts/b70-b62-relabel-runner.ts:147, server/scripts/b70-b62-relabel-runner.ts:148-150

## K6 (T6) server/core/metrics/outcome-feedback-store.ts:217
function: `loadFromDisk` (`:169`), in its catch `:212`
throw: `throw new Error('[B67.4][outcomeFeedbackStore][load-corrupt] new-path JSON … is unparseable …')`; guard: the new-path file exists (`:172`) and the try from `:173` threw
exit kinds named: module load
cited sites to start from (extend it): server/core/metrics/outcome-feedback-store.ts:121, server/core/metrics/outcome-feedback-store.ts:431, server/services/active-execution-engine.ts:6739, server/services/vts-service.ts:1081, server/scripts/diagnostic-11.4G.ts:15, server/scripts/audit_bluechip_inclusion.ts:10

## K7 (T6) server/core/metrics/regime-phase.ts:165
function: `RegimePhaseStore.loadFromDisk` (`:153`), in catch `:161`
throw: `throw new Error('[B67.2][regimePhaseStore][load-corrupt] new-path JSON … is unparseable …')`; guard: new-path file exists and read or `JSON.parse` threw
exit kinds named: module load
cited sites to start from (extend it): server/core/metrics/regime-phase.ts:150, server/core/metrics/regime-phase.ts:494, server/scripts/diagnostic-11.4G.ts:15, server/scripts/audit_bluechip_inclusion.ts:10

## K8 (T6) server/core/metrics/regime-phase.ts:179
function: `RegimePhaseStore.loadFromDisk`, in catch `:178`
throw: `throw new Error('[B67.2][regimePhaseStore][load-key-refused] … a persisted instrument key was refused …')`; guard: `stageHydrate` (`:177`) threw
exit kinds named: module load
cited sites to start from (extend it): server/core/metrics/regime-phase.ts:150, server/core/metrics/regime-phase.ts:494

## K9 (T6) server/core/trading/level-build-config.ts:50
function: `assertLevelBuildKnobsAtBoot` (`:46`)
throw: `throw new Error('expected exactly … crypto_spot rows, found …')`; guard `rows.length !== REQUIRED_BOOT_ROWS.size`
exit kinds named: boot exit
cited sites to start from (extend it): server/core/trading/level-build-config.ts:61-65, server/startup/b72-warmup.ts:433, server/tests/unit/b8c-off-removal-boot.test.ts:22, server/tests/unit/b8c-off-removal-boot.test.ts:40

## K10 (T6) server/core/trading/level-build-config.ts:62
function: `assertLevelBuildKnobsAtBoot`
throw: `throw new Error('[8c][warmup] level_basis crypto_spot contract failed — refusing to start. …')`; guard: anything in try `:47-60` threw
exit kinds named: boot exit
cited sites to start from (extend it): server/startup/b72-warmup.ts:433

## K11 (T6) server/db.ts:10
function: module top level
throw: `throw new Error("DATABASE_URL must be set. …")`; guard `!process.env.DATABASE_URL`
exit kinds named: module load, script exit, unhandled rejection
cited sites to start from (extend it): scripts/b79-0n-rtb-backfill-asset-class.ts:38, scripts/b-new-33-parity-check.ts:45, server/scripts/diagnostic-11.4G.ts:15, server/scripts/diagnostic-11.4G.ts:582, server/scripts/perpfeed-monthly-recompute.ts:36, server/scripts/b70-b62-relabel-runner.ts:239-242, server/scripts/b70-b62-relabel-runner.ts:150

## K12 (T6) server/db.ts:84
function: module top level
throw: `throw new Error('[DB_POOL_INIT] statement_timeout must be below query_timeout …')`; guard `!(POOL_STATEMENT_TIMEOUT_MS < POOL_QUERY_TIMEOUT_MS)` (constants 25_000 and 30_000, `:81-82`)
exit kinds named: module load, script exit, unhandled rejection
cited sites to start from (extend it): scripts/b-new-34b-prewarm-snapshot.ts:555, server/scripts/perpfeed-monthly-recompute.ts:36

## K18 (T6) server/services/external-macro-feed.ts:248
function: module top level
throw: `throw new Error('[B67.1] COINGECKO_API_TIER env var is required. …')`; guard `!COINGECKO_API_TIER_RAW`
exit kinds named: module load
cited sites to start from (extend it): server/services/market-context-engine.ts:81-84, server/services/autonomy-scheduler.ts:19, server/services/market-snapshot.ts:13, server/services/amr-weather-report.ts:49, server/services/amr-context-bonus-shadow.ts:94, server/scripts/diagnostic-11.4G.ts:15, server/scripts/audit_bluechip_inclusion.ts:10

## K19 (T7) server/services/external-macro-feed.ts:256
function: module top level
throw: `throw new Error(`[B67.1] invalid COINGECKO_API_TIER='…'. Must be 'demo' or 'pro'.`)`; guard `:255` lower-cased tier is neither `demo` nor `pro`
exit kinds named: module load
cited sites to start from (extend it): (none extracted)

## K20 (T7) server/services/guardrail-policy.ts:190
function: `GuardrailPolicyService.loadCoherencyRules` (`:182`)
throw: `throw new Error('Cannot initialize GuardrailPolicy without coherency rules')`; in the `catch` `:188-191` around reading and parsing `audit/coherency_rules.yaml`
exit kinds named: module load
cited sites to start from (extend it): server/services/guardrail-policy.ts:143-144, server/services/guardrail-policy.ts:583, server/index.ts:8, server/routes.ts:16, server/services/trading-engine.ts:5, server/services/signal-orchestrator.ts:77, server/core/rtb/ready_to_buy_service.ts:53, server/services/autonomy-controller.ts:21, server/routes.ts:1526, server/routes.ts:1672, server/routes.ts:3401, server/routes.ts:14537

## K22 (T7) server/services/module-constants-service.ts:394
function: `getCachedModuleRowsForAssetClass` (`:388`)
throw: `throw new Error(`module_constants: module '${moduleName}' is not warm. …`)`; guard `:393` `!cached`
exit kinds named: boot exit
cited sites to start from (extend it): server/startup/b72-warmup.ts:432, server/startup/b72-warmup.ts:222, server/index.ts:312, server/startup/db-boot-wait.ts:113-114, server/index.ts:314-316

## K24 (T7) server/services/passive-archive/universe-loader.ts:467
function: `fetchKrakenFuturesInstruments` (`:464`)
throw: `throw new Error(`[perpfeed][universe] instruments fetch degraded (HTTP ${resp.status}) — REFUSING …`)`; guard `:466` `!resp.ok`
exit kinds named: script exit
cited sites to start from (extend it): server/services/passive-archive/universe-loader.ts:605, server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K25 (T7) server/services/passive-archive/universe-loader.ts:471
function: `fetchKrakenFuturesInstruments`
throw: `throw new Error(`[perpfeed][universe] instruments fetch degraded (venue result=…, error=…) — REFUSING the recompute`)`; guard `:470` `result` present and not `success`
exit kinds named: script exit
cited sites to start from (extend it): server/services/passive-archive/universe-loader.ts:605, server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K26 (T7) server/services/passive-archive/universe-loader.ts:474
function: `fetchKrakenFuturesInstruments`
throw: `throw new Error('[perpfeed][universe] instruments fetch degraded (missing/empty instrument list) — REFUSING the recompute')`; guard `:473`
exit kinds named: script exit
cited sites to start from (extend it): server/services/passive-archive/universe-loader.ts:605, server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K27 (T7) server/services/passive-archive/universe-loader.ts:496
function: `assertClassifiedPlausible` (`:494`)
throw: `throw new Error(`[perpfeed][universe] classified crypto set imploded: … — REFUSING the recompute; …`)`; guard `:495` previous count > 0 and current < ceil(prev/2)
exit kinds named: script exit
cited sites to start from (extend it): server/services/passive-archive/universe-loader.ts:631, server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K28 (T7) server/services/passive-archive/universe-loader.ts:556
function: `fetchSpotAssetAltnames` (`:553`)
throw: `throw new Error(`[perpfeed][universe] Assets altname fetch degraded (HTTP ${resp.status}) — REFUSING …`)`; guard `:555` `!resp.ok`
exit kinds named: script exit
cited sites to start from (extend it): server/services/passive-archive/universe-loader.ts:592, server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K29 (T7) server/services/passive-archive/universe-loader.ts:560
function: `fetchSpotAssetAltnames`
throw: `throw new Error(`[perpfeed][universe] Assets altname fetch degraded (venue error: …) — REFUSING the recompute`)`; guard `:559` non-empty `error` array
exit kinds named: script exit
cited sites to start from (extend it): server/services/passive-archive/universe-loader.ts:592, server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K30 (T7) server/services/passive-archive/universe-loader.ts:567
function: `fetchSpotAssetAltnames`
throw: `throw new Error('[perpfeed][universe] Assets altname fetch degraded (empty result) — REFUSING the recompute')`; guard `:566` `map.size === 0`
exit kinds named: script exit
cited sites to start from (extend it): server/services/passive-archive/universe-loader.ts:592, server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K31 (T7) server/services/passive-archive/universe-loader.ts:584
function: `recomputeCryptoPerpUniverse` (`:578`)
throw: `throw new Error(`[perpfeed][universe] ${PERP_CAP_KEY} missing/invalid in module_constants — …`)`; guard `:582` `cap == null \|\| cap <= 0`
exit kinds named: script exit
cited sites to start from (extend it): server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K32 (T7) server/services/passive-archive/universe-loader.ts:602
function: `recomputeCryptoPerpUniverse`
throw: `throw new Error('[perpfeed][universe] crypto_spot universe came back EMPTY — REFUSING the recompute; …')`; guard `:601` `cryptoSpotBases.size === 0`
exit kinds named: script exit
cited sites to start from (extend it): server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K33 (T7) server/services/passive-archive/universe-loader.ts:642
function: `recomputeCryptoPerpUniverse`
throw: `throw new Error(`[perpfeed][universe] ${candidates.length} classified candidates EXCEEDS the sanity bound …`)`; guard `:641` `candidates.length > cap`
exit kinds named: script exit
cited sites to start from (extend it): server/services/passive-archive/universe-loader.ts:56, server/services/passive-archive/universe-loader.ts:60-63

## K34 (T7) server/services/portfolio-anchor-service.ts:155
function: `executeReanchor` (`:152`)
throw: `throw new Error(`[B8.2][anchor] Refusing re-anchor (${reason}): invalid newBalance ${newBalance}`)`; guard `:154` not finite or `<= 0`
exit kinds named: script exit
cited sites to start from (extend it): server/scripts/paper-reset-3000.ts:263, server/scripts/paper-reset-3000.ts:355-359

## K35 (T7) server/services/portfolio-anchor-service.ts:160
function: `executeReanchor`
throw: `throw new Error(`[B8.2][anchor] Refusing measurement_override for mode='${mode}' — paper-only …`)`; guards `:158` reason `measurement_override` and `:159` `mode !== 'paper'`
exit kinds named: script exit
cited sites to start from (extend it): server/scripts/paper-reset-3000.ts:263, server/scripts/paper-reset-3000.ts:355-359

## K36 (T7) server/services/portfolio-anchor-service.ts:163
function: `executeReanchor`
throw: `throw new Error(`[B8.2][anchor] Refusing measurement_override without substantive provenance in 'note' …`)`; guards `:158` and `:162` `!input.note \|\| input.note.trim().length < 20`
exit kinds named: script exit
cited sites to start from (extend it): server/scripts/paper-reset-3000.ts:263, server/scripts/paper-reset-3000.ts:355-359

## K38 (T8) server/startup/b72-warmup.ts:213
function: `assertCalibrationEpochRows` (:209)
throw: `throw new Error(`[ITEM4][warmup] calibration_epoch row for source='${source}' missing or invalid — … Apply migration before starting server.`)`; guard `!Number.isFinite(v) \|\| !Number.isInteger(v) \|\| v < 1` (:212), per source vts / paper_sim / live (:210)
exit kinds named: boot exit
cited sites to start from (extend it): (none extracted)

## K39 (T8) server/startup/b72-warmup.ts:231
function: `warmModuleConstantsForSyncCallers` (F:222)
throw: `throw new Error(`[B72][warmup] module '${moduleName}' has zero rows — … has not been applied to this database. …`)`; guard `rowCount === 0` (:228), in the PREFETCH_MODULES loop (:224)
exit kinds named: boot exit
cited sites to start from (extend it): (none extracted)

## K40 (T8) server/startup/b72-warmup.ts:277
function: `warmModuleConstantsForSyncCallers` (F:222)
throw: `throw new Error(`[B45][warmup] fee_model.${constant} for asset_class='${assetClass}' missing or non-numeric — … (${(err as Error).message})`)`; inside `catch (err)` (:276-282) of `getCachedNumberRequired('fee_model', …)` (:273)
exit kinds named: boot exit
cited sites to start from (extend it): (none extracted)

## K41 (T8) server/startup/b72-warmup.ts:348
function: `warmModuleConstantsForSyncCallers` (F:222)
throw: `throw new Error(`[B-5][warmup] spy_trend_lookback_bars=${spyLookback} outside [2, 600] … refusing to start.`)`; guard `!(spyLookback >= 2 && spyLookback <= 600)` (:347)
exit kinds named: boot exit
cited sites to start from (extend it): (none extracted)

## K42 (T8) server/startup/b72-warmup.ts:374
function: `warmModuleConstantsForSyncCallers` (F:222)
throw: `throw new Error(`[P19-B8.5e][warmup] mark_staleness.${c} for asset_class='xstock_spot' missing — … (${(err as Error).message})`)`; inside `catch (err)` (:373-379) of `getCachedNumberRequired('mark_staleness', c, k)` (:372)
exit kinds named: boot exit
cited sites to start from (extend it): (none extracted)

## K43 (T8) server/startup/b72-warmup.ts:386
function: `warmModuleConstantsForSyncCallers` (F:222)
throw: `throw new Error(`[P19-B8.5e][warmup] mark_staleness cap_ms=${capMs} must exceed floor_ms=${floorMs} — refusing to start.`)`; guard `!(capMs > floorMs)` (:385)
exit kinds named: boot exit
cited sites to start from (extend it): (none extracted)

## K44 (T8) server/startup/b72-warmup.ts:392
function: `warmModuleConstantsForSyncCallers` (F:222)
throw: `throw new Error(`[B-PRICE-STALENESS-BOUND][warmup] mark_staleness cold_mark_max_ms=${coldMs} outside (0, cap_ms=${capMs}] — refusing to start.`)`; guard `!(coldMs > 0 && coldMs <= capMs)` (:391)
exit kinds named: boot exit
cited sites to start from (extend it): (none extracted)

## K45 (T8) server/startup/b72-warmup.ts:396
function: `warmModuleConstantsForSyncCallers` (F:222)
throw: `throw new Error(`[P19-B8.5e][warmup] mark_staleness budget_k=${budgetK} outside (0,1) — … Refusing to start.`)`; guard `!(budgetK > 0 && budgetK < 1)` (:395)
exit kinds named: boot exit
cited sites to start from (extend it): (none extracted)

## K46 (T8) server/startup/b72-warmup.ts:401
function: `warmModuleConstantsForSyncCallers` (F:222)
throw: `throw new Error(`[P19-B8.5e][warmup] mark_staleness sigma_max_age_ms=${maxAgeMs} must exceed sigma_refresh_after_ms=${refreshMs}, … Refusing to start.`)`; guard `!(maxAgeMs > refreshMs)` (:400)
exit kinds named: boot exit
cited sites to start from (extend it): (none extracted)

## K47 (T8) server/startup/b72-warmup.ts:452
function: `warmModuleConstantsForSyncCallers` (F:222)
throw: `throw new Error(`[reorg-B2][warmup] expectancy_gates.${c} for asset_class='${assetClass}' missing — … (${(err as Error).message})`)`; inside `catch (err)` (:451-457) of `getCachedNumberRequired('expectancy_gates', c, k)` (:450)
exit kinds named: boot exit
cited sites to start from (extend it): (none extracted)

## K48 (T8) server/startup/b72-warmup.ts:463
function: `warmModuleConstantsForSyncCallers` (F:222)
throw: `throw new Error(`[reorg-B2][warmup] roi_gating.min_roi for asset_class='${assetClass}' regime='${regime}' missing — … (${(err as Error).message})`)`; inside `catch (err)` (:462-467) of `getCachedNumberRequired('roi_gating', 'min_roi', …)` (:461)
exit kinds named: boot exit
cited sites to start from (extend it): (none extracted)

## K50 (T8) server/storage.ts:4230
function: `setScoreboardEpoch` (server/storage.ts:4228)
throw: `if (!updatedBy \|\| !updatedBy.trim()) throw new Error('[setScoreboardEpoch] updatedBy is required (it is the audit trail)');` (guard is the `if` on the same line)
exit kinds named: script exit
cited sites to start from (extend it): server/scripts/paper-reset-3000.ts:294, server/scripts/paper-reset-3000.ts:163, server/scripts/paper-reset-3000.ts:355-359
