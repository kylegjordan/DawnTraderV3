# Hop map of the ACTIVE trading pipeline (paper mode, crypto_spot and xstock_spot)

**Commit `8c8b46bf6ca88ab29d0cc719d508b5a646192ded` | generated 2026-12-23 | produced by a helper (Sonnet). THIS IS A LEAD PENDING RE-DERIVATION, not a verified finding.**

Population searched: `server/` and `shared/` at the pinned checkout, excluding `*.test.ts`, `tests/`, `__tests__/`, by grep for `setInterval`, `setTimeout`, cron (`scheduleJob`, `cron.createTask`, `cronRegistry.register`), `.subscribe(`/`.on(`, `.start*()`, and by reading the boot sequence in `server/index.ts`. `census.mjs --path` was run on the engine and RTB service only (lead only; by its own header it cannot see setTimeout chains or listeners). No database or server access, so no live config value or running state was checked. Comment-only grep hits were dropped by a line-prefix filter. No judgement on defects.

Reach key: **yes** = on the active path or writes state it reads; **input** = supplies a price, setting or gate the path reads; **no** = observability / unrelated; **VTS** = virtual trading only; **unclear**. A trailing **(name)** means classified from file and function name only, body not opened.

## 1. Entry points

### 1a. Boot-time starts and calls (`server/index.ts` order, plus what it starts indirectly)

| path:line | quoted line | runs | interval / trigger | active path |
|---|---|---|---|---|
| `server/index.ts:76` | `const initResult = await xstockUniverseService.initializeFromDB();` | xStock universe load | boot | input |
| `server/index.ts:113` | `await registerXstockUniverseCron();` | universe discovery cron | boot | input |
| `server/index.ts:118` | `await registerExcursionRecordCron();` | excursion record job | boot | no |
| `server/index.ts:128` | `await registerXstockQdProbeCron();` | quote-depth probe cron | boot | no (capture only per comment) |
| `server/index.ts:144` | `startAssetNameResolver();` | crypto name backfill | boot | no |
| `server/index.ts:312` | `await withBootRetry('settings warm-up (B72)', () => warmModuleConstantsForSyncCallers(), bootWaitDeps);` | module_constants warm-up | boot | input |
| `server/index.ts:354` | `await primeTECConfig();` | TEC config prime | boot | yes |
| `server/index.ts:363` | `loadTrailingStates();` | trailing state restore | boot | yes |
| `server/index.ts:440` | `await bootOrchestrator.initialize();` | VTS runner init / autostart | boot | VTS |
| `server/index.ts:455` | `systemHealth.start();` | health sampler | boot | no |
| `server/index.ts:477` | `miniBookIntegrityMonitor.start();` | book mid vs REST audit | boot | no (audit) |
| `server/index.ts:484` | `priceCache.initialize();` | PriceCache loops | boot | input |
| `server/index.ts:495` | `centralClock.start();` | Central Clock (drives FX5, xStock scanner, RTB refresh, TCL, market events) | boot | yes |
| `server/index.ts:511` | `rtbRefreshService.start();` | RTB refresh subscriber; NOT engine-gated | boot | yes |
| `server/index.ts:552` | `return bootstrapFX5Scanner(true); // Force reinit` | FX5 scanner start | boot (async, not awaited) | yes |
| `server/index.ts:603` | `await restoreRingsAtBoot();` | xStock book-state ring restore | boot | yes |
| `server/index.ts:604` | `startRingSnapshots();` | ring snapshot timers | boot | input |
| `server/index.ts:628` | `await resumeActiveEngines();` | resume paper engine if `isEngineActive` | boot | yes |
| `server/index.ts:645` | `const success = await krakenPairMetadataService.loadAssetPairs();` | pair metadata load | boot | input |
| `server/index.ts:661` | `await krakenAssetPairsService.initialize();` | symbol mapping | boot | input |
| `server/index.ts:707` | `await tradingStateSync.initialize(user.id);` | trading state recovery + reconciliation guard | boot | input |
| `server/index.ts:719` | `await initRunModeController();` | run mode controller | boot | input |
| `server/index.ts:738` | `await bootstrapTradingServices();` | Central Clock + TCL watchdog start if engine active (second TCL starter) | boot | yes |
| `server/index.ts:769` | `import('./db').then(() => import('./db-pool-alerts')).then((m) => m.startProductionDbPoolAlerts('dawntrader_main'))` | db pool alerts | boot | no |
| `server/index.ts:774` | `memoryLifecycle.initialize().catch((error) => {` | memory lifecycle | boot | no (name) |
| `server/index.ts:932` | `await schedulerRegistry.startAllTasks();` | starts registered tasks (1f) | boot | see 1f |
| `server/index.ts:1049` | `await xstockSpotScanner.start();` | xStock scanner (VTS and active generation) | boot | yes |
| `server/index.ts:1068` | `await sessionLifecycleController.init();` | weekend state reconcile (VTS open trades) | boot | VTS (and scanner pause) |
| `server/index.ts:1110` | `await livePricingAdapter.start(useMockMode);` | live pricing poll | boot | yes |
| `server/index.ts:1131` | `activeFilterPool.initialize();` | survivor pool init | boot | yes |
| `server/index.ts:1145` | `await krakenWebSocketAdapter.start();` | crypto WS (also started by the engine) | boot | yes |
| `server/index.ts:1222` | `await lazyLoadServices();` | lazy loader (health check, DB monitor, drive, SQE log, market events) | +1.5s | mixed |
| `server/index.ts:1226` | `startAdaptiveProfiler();` | adaptive profiler | after lazy load | no (name) |
| `server/index.ts:1250` | `initMLCalibrationScheduler();` | ML calibration cron | after lazy load | unclear |
| `server/index.ts:1262` | `await passiveArchiveBootstrap();` | price/OHLC archivers; the equity-spot one feeds the xStock in-memory mark | after lazy load | yes |
| `server/index.ts:1272` | `await bootstrapDataArchive();` | decision/exit archive writers, refusal resolver | after lazy load | no (sinks) |
| `server/index.ts:1567` | `await healthReportScheduler.start();` | hourly health report | boot | no |
| `server/index.ts:1578` | `activeEngineHeartbeat.start();` | 30s orphan-manager heal (can stop a manager) | boot | yes (stop only) |
| `server/index.ts:1602` | `await initAutonomyScheduler();` | autonomy tasks; module load also starts MCE, macro feed, AMR equity feed + weather cycle, drift detector | boot | input |
| `server/index.ts:1611` | `await initializeAwarenessScheduler();` | awareness crons | boot | no (name) |
| `server/index.ts:1623` | `scheduleSmokeTestRuns();  // boot + boot+5min via setTimeout` | cron smoke test | boot, +5m | no |
| `server/index.ts:1626` | `startCronFireEvidenceVerifier();  // 15-min setInterval loop` | cron verifier | 15m | no |
| `server/index.ts:1637` | `startLevelBasisFunnelWriter();` | funnel file writer | 15m | no |
| `server/index.ts:1648` | `const outcome = await startCostEnvironmentWriter();` | cost-environment rows | 5m | no (record) |
| `server/index.ts:1688` | `healthMonitor.start();` | engine health heartbeat (auto-recovery hooks; not opened) | `heartbeatIntervalMs` (value not checked) | unclear |

### 1b. `setInterval` loops that are on, or feed, the active path

| path:line | quoted line | runs | interval / trigger | active path |
|---|---|---|---|---|
| `server/services/active-execution-engine.ts:1934` | `this.continuousPromotionInterval = setInterval(async () => {` | RTB promotion loop `checkRtbPromotion` | `CONTINUOUS_PROMOTION_INTERVAL_MS` | yes |
| `server/services/active-execution-engine.ts:2192` | `this.monitoringInterval = setInterval(async () => {` | `monitoringCycle` -> exits, pending maker, tripwires | DB `active_execution.monitoring_interval_ms` | yes |
| `server/services/signal-orchestrator.ts:494` | `this.evaluationTimer = setInterval(async () => {` | crypto `evaluateMarket` | 30000 ms (set at active-portfolio-manager) | yes |
| `server/services/signal-orchestrator.ts:499` | `this.weightsRefreshTimer = setInterval(async () => {` | strategy weights / exposure bias cache | DB `weights_cache_refresh_ms` | input |
| `server/services/micro-execution-service.ts:107` | `this.microLoopInterval = setInterval(async () => {` | `microCheck` over watchlist (started per engine; no open/close call found by grep) | `intervalMs` | unclear |
| `server/index.ts:1189` | `setInterval(async () => {` | forwards live prices to micro-execution | 1000 ms | input (micro only) |
| `server/services/central-clock.ts:71` | `this.intervalId = setInterval(() => {` | the Central Clock tick itself | 1 s tick (by subscriber comments) | yes |
| `server/services/active-engine-heartbeat.ts:47` | `this.heartbeatInterval = setInterval(() => {` | `healOrphanManagerQueued` | 30 s | yes (stop only) |
| `server/services/price-cache.ts:288` | `this.weightResetInterval = setInterval(() => {` | REST weight reset | 1 s | input |
| `server/services/price-cache.ts:292` | `this.refreshLoopInterval = setInterval(() => {` | `refreshBuckets` REST poll | 1 s | input |
| `server/services/price-cache.ts:298` | `this.healthLogInterval = setInterval(() => this.logHealthLine(), 60000);` | health log | 60 s | no |
| `server/services/live-pricing-adapter.ts:468` | `this.refreshInterval = setInterval(async () => {` | `fetchAllPrices` | `REFRESH_INTERVAL_MS` | input |
| `server/services/market-context-engine.ts:313` | `this.macroRefreshTimer = setInterval(() => {` | `refreshAllConfigs` (regime config) | `cacheTTLMs` | input |
| `server/services/external-macro-feed.ts:547` | `pollTimer = setInterval(() => {` | macro feed read by MCE | own | input |
| `server/services/module-constants-service.ts:552` | `setInterval(() => {` | module_constants cache refresh (all DB knobs) | own | input |
| `server/services/amr-equity-feed.ts:284` | `pollTimer = setInterval(() => void pollOnce(), pollSeconds * 1000);` | AMR equity input | DB seconds | input |
| `server/services/autonomy-scheduler.ts:59` | `const cycle = setInterval(() => {` | `runAmrWeatherCycle` (posture the engine reads) | 30 s | input |
| `server/core/cache/cost-cache.ts:264` | `observabilityInterval = setInterval(() => {` | cost-cache log | 60 s | no |
| `server/core/governance/strategy-modes.ts:235` | `setInterval(() => {` | zeroes per-class hourly mode counters | 1 h | input |
| `server/core/governance/governance-persistence.ts:50` | `persistInterval = setInterval(persistGovernanceState, 60 * 1000);` | persist governance state (importer on path not found) | 60 s | unclear |
| `server/asset_classes/xstock_spot/book-state-ring-store.ts:242` | `_timer = setInterval(() => { void snapshotTick(); }, RING_SNAPSHOT_INTERVAL_MS);` | ring snapshot | `RING_SNAPSHOT_INTERVAL_MS` | input |
| `server/asset_classes/xstock_spot/book-state-ring-store.ts:244` | `_warningTimer = setInterval(() => { void monitor.checkWarning(); }, RING_SNAPSHOT_INTERVAL_MS);` | ring warning check | same | no |
| `server/markets/xstock-grid-refresher.ts:131` | `timer = setInterval(run, REFRESH_MS);` | xStock price-grid refresh | `REFRESH_MS` | input |
| `server/services/passive-archive/equity-spot-archiver.ts:555` | `setInterval(() => {` | archiver housekeeping (body not opened) | own | unclear |
| `server/services/passive-archive/equity-spot-archiver.ts:682` | `setInterval(() => { void runStallWatchdogTick(); }, STALL_WATCHDOG_CHECK_MS);` | feed stall watchdog for the xStock WS | `STALL_WATCHDOG_CHECK_MS` | input |
| `server/services/passive-archive/crypto-spot-archiver.ts:441` | `setInterval(() => {` | archiver housekeeping (body not opened) | own | unclear |
| `server/services/passive-archive/recorder-connection.ts:691` | `_watchTimer = setInterval(() => {` | crypto recorder watch (second Kraken socket) | own | input |
| `server/services/passive-archive/ticker-batch-writer.ts:234` | `flushTimer = setInterval(async () => {` | ticker_snap flush (read by xStock entry depth and scanner) | own | input |
| `server/services/passive-archive/ohlc-batch-writer.ts:1144` | `flushTimer = setInterval(async () => {` | OHLC flush (read by xStock bars) | own | input |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:632` | `this.priceTickRateInterval = setInterval(() => {` | tick-rate log | own | no |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:1774` | `this.heartbeatInterval = setInterval(() => {` | WS heartbeat | own | input |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:2381` | `this.priceTickHealthInterval = setInterval(async () => {` | price-tick health (started by engine start route path) | own | no (name) |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:2815` | `if (this.subscriptionHealthInterval) {` | subscription health (started from a route) | own | input |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:3264` | `if (this.tickFrequencyMonitorInterval) {` | tick frequency monitor | own | no (name) |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:3511` | `this.i8cAuditInterval = setInterval(async () => {` | open-position subscription audit | 5 s (engine comment) | input |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:3851` | `if (this.globalHeartbeatMonitorInterval) {` | global WS heartbeat monitor | own | input |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:3955` | `if (this.healthMetricsLoggerInterval) {` | health log | own | no |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:4592` | `if (this.heartbeat90Interval) {` | 90s heartbeat | own | input (name) |
| `server/exchanges/kraken/obj5-reconnect-host.ts:117` | `.then(() => setInterval(() => { void poll(armState); }, 250).unref()).catch(() => {});` | reconnect restore poll | 250 ms | input |
| `server/services/rtb-metrics-service.ts:632` | `this.invariantCheckInterval = setInterval(() => {` | RTB invariant check (started only on the API start path) | own | no (observer) |
| `server/services/trading-state-sync.ts:738` | `setInterval(async () => {` | state reconciliation broadcast | own | no (broadcast) |
| `server/services/active-filter-pool.ts:112` | `this.telemetryInterval = setInterval(() => {` | pool telemetry | own | no |
| `server/services/trailing-exit-controller.ts:231` | `resolveAggrTimer = setInterval(() => {` | LOG aggregator only; it does not drive TEC exits | 60 s | no |
| `server/core/observability/active-funnel-tracker.ts:357` | `const _ckptTimer = setInterval(_writeCheckpoint, 60_000);` | funnel checkpoint | 60 s | no |
| `server/strategies/guard-eval-tracker.ts:169` | `const _ckptTimer = setInterval(_writeCheckpoint, 60_000);` | guard-eval checkpoint | 60 s | no |
| `server/services/scan-stall-instrument.ts:174` | `timer = setInterval(flush, LOG_INTERVAL_MS);` | scan stall log | own | no |
| `server/services/scan-stall-instrument.ts:177` | `beatTimer = setInterval(() => {` | stall beat | own | no |
| `server/services/ohlc-cache.ts:63` | `this.cleanupInterval = setInterval(() => this.cleanup(), 600_000);` | crypto OHLC cache eviction | 600 s | input |
| `server/services/xstock-ohlc-cache.ts:197` | `this.cleanupInterval = setInterval(() => this.cleanup(), 600_000);` | xStock OHLC cache eviction | 600 s | input |
| `server/services/data-archive/archive-config.ts:142` | `refreshTimer = setInterval(refreshArchiveConfig, REFRESH_INTERVAL_MS);` | archive config | own | no |
| `server/services/aj17-diagnostic-runner.ts:189` | `this.flushInterval = setInterval(() => {` | diagnostic flush (engine start) | own | no |

### 1c. All other `setInterval` sites (classified by file name only; bodies and start callers NOT checked) - active path: no (name)

| path:line | quoted line |
|---|---|
| `server/core/diagnostics/performance_monitor.ts:70` | `this.intervalId = setInterval(() => {` |
| `server/core/diagnostics/trace_service.ts:83` | `this.flushTimer = setInterval(() => this.flushBufferAsync(), BUFFER_FLUSH_INTERVAL_MS);` |
| `server/core/telemetry/cost-telemetry.ts:229` | `snapshotInterval = setInterval(async () => {` |
| `server/db-pool-alerts.ts:403` | `timers.push(setInterval(() => {` |
| `server/db-pool-alerts.ts:427` | `timers.push(setInterval(() => {` |
| `server/db-pool-alerts.ts:456` | `timers.push(setInterval(() => {` |
| `server/db-pool-alerts.ts:523` | `timers.push(setInterval(() => { void check(); }, 5 * MIN));` |
| `server/db-pool-alerts.ts:647` | `timers.push(setInterval(mintOff, UNREACH_BLIND_POLL_MS));` |
| `server/db-pool-alerts.ts:649` | `timers.push(setInterval(() => {` |
| `server/db-pool-instrument.ts:295` | `const timer = setInterval(flush, opts.intervalMs ?? 60_000);` |
| `server/exchanges/kraken/kraken-pair-metadata-service.ts:185` | `this.refreshInterval = setInterval(async () => {` |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:2822` | `this.subscriptionHealthInterval = setInterval(() => {` |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:3271` | `this.tickFrequencyMonitorInterval = setInterval(() => {` |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:3859` | `this.globalHeartbeatMonitorInterval = setInterval(() => {` |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:3962` | `this.healthMetricsLoggerInterval = setInterval(() => {` |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:4599` | `this.heartbeat90Interval = setInterval(() => {` |
| `server/scripts/b75-cold-proof.ts:88` | `const timer = setInterval(sample, deps.sampleMs ?? 250);` |
| `server/scripts/phase7-observation-logger.ts:80` | `setInterval(logObservation, intervalMs);` |
| `server/services/asset-name-resolver.ts:436` | `_sweepTimer = setInterval(() => { void runCryptoNameSweep('interval'); }, SWEEP_INTERVAL_MS);` |
| `server/services/c13-validation-service.ts:82` | `this.session.intervalHandle = setInterval(async () => {` |
| `server/services/c14-validation-service.ts:99` | `this.session.intervalHandle = setInterval(async () => {` |
| `server/services/cache.ts:127` | `setInterval(cleanExpired, 10000);` |
| `server/services/cache.ts:131` | `setInterval(() => {` |
| `server/services/cle-orchestrator.ts:44` | `this.orchestratorIntervalId = setInterval(() => {` |
| `server/services/cluster-registry.ts:222` | `this.heartbeatTimer = setInterval(async () => {` |
| `server/services/context-bridge.ts:400` | `setInterval(() => {` |
| `server/services/cost-environment-writer.ts:294` | `_timer = setInterval(() => { void writeOnce(deps, build.sha as string); }, COST_ENV_INTERVAL_MS);` |
| `server/services/cron-fire-evidence-verifier.ts:542` | `_verifierIntervalId = setInterval(() => {` |
| `server/services/daily-brief.ts:141` | `this.updateIntervalId = setInterval(async () => {` |
| `server/services/data-aggregator.ts:90` | `this.aggregateTimer = setInterval(() => this.aggregate(), this.aggregateInterval);` |
| `server/services/data-aggregator.ts:91` | `this.flushTimer = setInterval(() => this.flush(), this.flushInterval);` |
| `server/services/data-archive/archive-batch-writer.ts:292` | `flushTimer = setInterval(async () => {` |
| `server/services/data-archive/outcome-corpus-ledger.ts:360` | `ledgerTimer = setInterval(() => tickOutcomeCorpusLedger(), TICK_MS);` |
| `server/services/data-archive/refusal-capture.ts:518` | `ledgerTimer = setInterval(() => tickRefusalLedger(), TICK_MS);` |
| `server/services/data-archive/refusal-outcome-resolver.ts:866` | `passTimer = setInterval(() => void timedPass(), PASS_INTERVAL_MS);` |
| `server/services/database-monitor.ts:168` | `this.timer = setInterval(() => {` |
| `server/services/drift-detector.ts:104` | `this.checkInterval = setInterval(() => this.runDriftCheck(), this.config.checkIntervalMs);` |
| `server/services/fx5-24h-window.ts:407` | `persistTimer = setInterval(persistWindowState, 5 * 60 * 1000);` |
| `server/services/gemini-adaptive-profiler.ts:100` | `this.intervalId = setInterval(() => this.tick(), 60000);` |
| `server/services/gemini-profiler.ts:72` | `this.statsIntervalId = setInterval(() => this.logStats(), 60000);` |
| `server/services/health-monitor.ts:270` | `this.heartbeatTimer = setInterval(() => {` |
| `server/services/health-report-scheduler.ts:30` | `this.interval = setInterval(async () => {` |
| `server/services/level-basis-funnel-writer.ts:77` | `_timer = setInterval(() => { void writeOnce(); }, LEVEL_BASIS_FUNNEL_INTERVAL_MS);` |
| `server/services/m5d-validation-service.ts:133` | `activeSession.metricsInterval = setInterval(() => {` |
| `server/services/market-data-health-check.ts:44` | `this.intervalId = setInterval(async () => {` |
| `server/services/metrics-service.ts:101` | `setInterval(() => {` |
| `server/services/monitoring/cost-drift-monitor.ts:201` | `driftMonitorInterval = setInterval(async () => {` |
| `server/services/monitoring/mini-book-integrity-monitor.ts:71` | `this.interval = setInterval(() => this.runAudit(), this.CHECK_INTERVAL_MS);` |
| `server/services/passive-archive/kraken-futures-archiver.ts:255` | `this.restPollTimer = setInterval(() => {` |
| `server/services/passive-archive/kraken-futures-archiver.ts:262` | `this.healthTimer = setInterval(() => {` |
| `server/services/passive-archive/xstock-bar-timing.ts:120` | `reporter = setInterval(() => {` |
| `server/services/rate-control.ts:65` | `setInterval(() => {` |
| `server/services/reasoning-orchestrator.ts:524` | `this.workerInterval = setInterval(() => {` |
| `server/services/retraining-freeze-controller.ts:62` | `this.checkInterval = setInterval(() => this.checkExpiry(), 60000);` |
| `server/services/risk-concentration.ts:336` | `this.updateInterval = setInterval(() => {` |
| `server/services/scheduler-registry.ts:47` | `const intervalId = setInterval(async () => {` |
| `server/services/signal-weight-optimizer.ts:48` | `this.optimizerIntervalId = setInterval(() => {` |
| `server/services/strategic-drive-guardrail-service.ts:43` | `this.hourlyResetTimer = setInterval(() => {` |
| `server/services/system-health.ts:62` | `this.sampleInterval = setInterval(() => {` |
| `server/services/system-health.ts:66` | `this.lagCheckInterval = setInterval(() => {` |
| `server/services/telemetry-aggregator.ts:1303` | `telemetryPersistTimer = setInterval(() => persistTelemetryState(telemetryInstance!), 60 * 1000);` |
| `server/services/telemetry-compression.ts:126` | `this.flushTimer = setInterval(() => {` |
| `server/services/telemetry-compression.ts:210` | `setInterval(() => {` |
| `server/services/telemetry-trace.ts:69` | `this.flushInterval = setInterval(() => {` |
| `server/services/validation-session-service.ts:54` | `this.reportInterval = setInterval(() => {` |
| `server/services/validation-session-service.ts:193` | `this.sqeDistributionInterval = setInterval(async () => {` |
| `server/services/verification-test-protocol.ts:267` | `this.healthInterval = setInterval(() => {` |
| `server/services/verification-test-protocol.ts:300` | `this.midpointCheckInterval = setInterval(async () => {` |
| `server/services/vts-runner.ts:6495` | `autonomousLoopInterval = setInterval(async () => {` |
| `server/startup/lazy-loader.ts:96` | `setInterval(async () => {` |

Note: `server/services/signal-weight-optimizer.ts`, `cle-orchestrator.ts`, `reasoning-orchestrator.ts`, `gemini-*`, `autonomy` family are in this list on name alone. `cost-telemetry` `startCostTelemetryLoop` and `cost-drift-monitor` `startDriftMonitor`: grep found the definition and no caller.

### 1d. Central Clock and in-process event subscriptions

| path:line | quoted line | runs | interval / trigger | active path |
|---|---|---|---|---|
| `server/services/fx5-scanner.ts:602` | `centralClock.subscribe('FX5Scanner', this.clockTickHandler);` | crypto scan (`scanMode`) | every 30 ticks | yes |
| `server/asset_classes/xstock_spot/scanner.ts:249` | `centralClock.subscribe('XstockSpotScanner', this.clockTickHandler);` | xStock `handleTick` -> `runCycle`, weekend reconcile | `SCAN_INTERVAL_SECONDS` | yes (and VTS) |
| `server/services/rtb-refresh-service.ts:222` | `centralClock.subscribe('RTBRefreshService', (tick: ClockTick) => {` | bucketed `refreshAndRank` | bucket cycle | yes |
| `server/core/rtb/tcl_watchdog.ts:119` | `centralClock.subscribe(`TCL_${mode}`, tickHandler);` | TCL failsafe activation | per tick | yes |
| `server/utils/market-events.ts:411` | `centralClock.subscribe('MarketEventScheduler', (tick) => {` | regime/friction transition events | per tick (cadence not checked) | unclear |
| `server/services/central-clock.ts:141` | `this.on('tick', handler);` | generic subscribe plumbing | - | plumbing |
| `server/services/active-execution-engine.ts:1883` | `eventBus.onTCLActivated(this.tclActivatedHandler);` | `checkRtbPromotion` | TCL_ACTIVATED | yes |
| `server/services/active-execution-engine.ts:1884` | `eventBus.onTradeClosed(this.tradeClosedHandler);` | daily-loss check, then `checkRtbPromotion` | TRADE_CLOSED | yes |
| `server/startup/trading-bootstrap.ts:43` | `eventBus.onTCLActivated((event) => {` | log only | TCL_ACTIVATED | no |
| `server/core/rtb/ready_to_buy_service.ts:100` | `poolBus.on('POOL_UPDATE', (size: number) => {` | pool size cache | POOL_UPDATE | input |
| `server/core/rtb/tcl_watchdog.ts:32` | `poolBus.on('POOL_UPDATE', (size: number) => {` | pool size cache | POOL_UPDATE | input |
| `server/services/live-pricing-adapter.ts:1637` | `krakenWebSocketAdapter.on('priceTick', (evt: PriceTickEvent) => {` | writes crypto price cache from WS ticks | per tick | yes |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:788` | `sock.on('message', (data: WebSocket.Data) => { if (this.ws !== sock) return; this.handleMessage(data); });` | `handleMessage` (ticker, book) | per frame | yes |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:787` | `sock.on('open', () => { if (this.ws !== sock) return; this.handleOpen(); });` | subscribe | connect | input |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:789` | `sock.on('close', (code: number, reason: Buffer) => {` | reconnect | close | input |
| `server/services/passive-archive/equity-spot-archiver.ts:525` | `ws.on('message', (raw) => {` | xStock frame -> `latestEquityTick` + archive rows | per frame | yes |
| `server/services/passive-archive/recorder-connection.ts:262` | `ws.on('message', (raw) => {` | crypto recorder frames | per frame | input |
| `server/routes.ts:381` | `wss.on('connection', (ws: WebSocket, request) => {` | UI websocket | client | no |

### 1e. `setTimeout` used as recurring / delayed driver (others are request timeouts and retries)

| path:line | quoted line | runs | interval / trigger | active path |
|---|---|---|---|---|
| `server/index.ts:1217` | `setTimeout(async () => {` | lazy-load block | +1.5 s once | mixed |
| `server/startup/lazy-loader.ts:78` | `setTimeout(async () => {` | DB monitor | +4 s once | no |
| `server/startup/lazy-loader.ts:89` | `setTimeout(async () => {` | strategic drive (then hourly) | +6 s once | no (name) |
| `server/startup/lazy-loader.ts:112` | `setTimeout(async () => {` | SQE distribution logging, paper | +8 s once | no (observer) |
| `server/startup/lazy-loader.ts:124` | `setTimeout(async () => {` | market event scheduler | +10 s once | unclear |
| `server/services/data-archive/refusal-outcome-resolver.ts:863` | `firstTimer = setTimeout(() => {` | first resolver pass | once then interval | no |
| `server/services/asset-name-resolver.ts:435` | `setTimeout(() => { void runCryptoNameSweep('boot'); }, SWEEP_INITIAL_DELAY_MS);` | name sweep | +delay once | no |
| `server/core/schedulers/ml-calibration-scheduler.ts:149` | `setTimeout(async () => {` | initial calibration | +5 s | unclear |
| `server/services/vts-runner.ts:6684` | `setTimeout(async () => {` | delayed VTS autostart | once | VTS |
| `server/exchanges/kraken/kraken-websocket-adapter.ts:1809` | `this.reconnectTimer = setTimeout(() => {` | WS reconnect | backoff | input |
| `server/services/passive-archive/recorder-connection.ts:408` | `this.reconnectTimer = setTimeout(() => {` | recorder reconnect | backoff | input |
| `server/services/trailing-exit-controller.ts:648` | `persistenceTimer = setTimeout(async () => {` | trailing-state persistence debounce | 5 s debounce | yes (state) |

### 1f. node-cron, node-schedule and scheduler-registry registrations

| path:line | quoted line | runs | interval / trigger | active path |
|---|---|---|---|---|
| `server/services/xstock-universe-cron.ts:34` | `_cronTask = cron.createTask(` | xStock universe discovery | 06:00 UTC | input |
| `server/services/crypto-universe-refresh-cron.ts:37` | `_cronTask = cron.createTask(` | crypto universe refresh (registered after crypto archiver start) | 03:00 UTC | input |
| `server/services/excursion/excursion-cron.ts:35` | `_cronTask = cron.createTask(` | excursion record | hourly :17 | no |
| `server/services/xstock-qd-probe-cron.ts:63` | `_cronTask = cron.createTask(` | xStock quote-depth probe | module_constants | no |
| `server/services/awareness-scheduler.ts:30` | `stateUpdateTask = cron.createTask('0 * * * *', async (context) => {` | awareness state | hourly | no (name) |
| `server/services/awareness-scheduler.ts:35` | `reflectionTask = cron.createTask('0 */6 * * *', async (context) => {` | awareness reflection | 6 h | no (name) |
| `server/jobs/feed-integrity-auto-check.ts:296` | `job = cron.createTask(` | feed integrity check | own | no (alerts) |
| `server/jobs/formula-auto-audit.ts:220` | `const _task = cron.createTask(SCHEDULE, async (context) => {` | formula audit | 03:00 | no |
| `server/core/schedulers/ml-calibration-scheduler.ts:131` | `calibrationJob = schedule.scheduleJob(CALIBRATION_CRON, async () => {` | ML calibration | 8 h | unclear |
| `server/core/archival/archival-scheduler.ts:100` | `archiveJob = schedule.scheduleJob('45 0 * * 0', async () => {` | archival (boot init is commented out in index.ts) | weekly | no (dormant) |
| `server/core/archival/archival-scheduler.ts:115` | `verifyJob = schedule.scheduleJob('0 2 * * *', async () => {` | verify (same) | daily | no (dormant) |
| `server/core/archival/archival-scheduler.ts:130` | `compressJob = schedule.scheduleJob('0 3 1 * *', async () => {` | compress (same) | monthly | no (dormant) |

Scheduler-registry tasks (one row each; all **no (name)** except where noted; run bodies not opened; `screener-recalibration` writes `storage.createCalibration` only per grep):

- `server/index.ts:806` `name: screenerRecalibrationTask.name,`
- `server/index.ts:817` `name: marketScanTask.name,`
- `server/index.ts:832` `name: cleTask.name,`
- `server/index.ts:843` `name: cwaTask.name,`
- `server/index.ts:854` `name: cachePurgeTask.name,`
- `server/index.ts:865` `name: semanticIngestionTask.name,`
- `server/index.ts:876` `name: diagnosticAnalysisTask.name,`
- `server/index.ts:887` `name: optimizationAnalysisTask.name,`
- `server/index.ts:898` `name: weeklyExpertInsightsTask.name,`
- `server/index.ts:909` `name: tradingSignalsCleanupTask.name,`
- `server/index.ts:921` `name: auditAnomalyTask.name,`
- `server/jobs/learning-feedback.ts:179` `name: "learning_feedback",`
- `server/services/autonomy-scheduler.ts:91` `name: 'autonomy_self_check',`
- `server/services/autonomy-scheduler.ts:128` `name: 'autonomy_optimization',`
- `server/services/autonomy-scheduler.ts:159` `name: 'strategy_evaluation',`
- `server/services/autonomy-scheduler.ts:203` `name: 'learning_updates',`
- `server/services/autonomy-scheduler.ts:263` `name: 'simulation_evaluation',`
- `server/services/autonomy-scheduler.ts:349` `name: 'reflection_analysis',`
- `server/services/autonomy-scheduler.ts:403` `name: 'collaboration_maintenance',`
- `server/services/autonomy-scheduler.ts:461` `name: 'learning_feedback_sync',`
- `server/services/autonomy-scheduler.ts:508` `name: 'meta_cognition_scan',`
- `server/services/autonomy-scheduler.ts:541` `name: 'strategic_memory_sync',`
- `server/services/autonomy-scheduler.ts:575` `name: 'vts_telemetry_aggregation',`
- `server/services/autonomy-scheduler.ts:612` `name: 'canonical_bridge_sync',`
- `server/services/autonomy-scheduler.ts:646` `name: 'predictive_weight_recalibration',`
- `server/services/autonomy-scheduler.ts:677` `name: 'cognitive_core_cycle',`
- `server/services/autonomy-scheduler.ts:706` `name: 'safety_sweeper',`
- `server/services/autonomy-scheduler.ts:773` `name: 'perf_snapshot',`
- `server/services/autonomy-scheduler.ts:811` `name: 'ethics_audit',`
- `server/services/autonomy-scheduler.ts:853` `name: 'federated_ethics_sync',`
- `server/services/autonomy-scheduler.ts:918` `name: 'ethics_conflict_mediation',`
- `server/services/autonomy-scheduler.ts:1103` `name: 'introspection_cycle',`
- `server/services/autonomy-scheduler.ts:1146` `name: 'bias_mitigation_cycle',`
- `server/services/autonomy-scheduler.ts:1189` `name: 'knowledge_sync',`
- `server/services/autonomy-scheduler.ts:1213` `name: 'trust_audit',`
- `server/services/autonomy-scheduler.ts:1237` `name: 'cluster_heartbeat',`
- `server/services/autonomy-scheduler.ts:1266` `name: 'cluster_rebalance',`
- driver: `server/services/scheduler-registry.ts:47` `const intervalId = setInterval(async () => {`

### 1g. Request-driven (operator) and code-driven entry points that mutate the active path

| path:line | quoted line | runs | interval / trigger | active path |
|---|---|---|---|---|
| `server/routes.ts:3381` | `apiRouter.post('/trading/start', authenticateToken, requireEditor, async (req: AuthenticatedRequest, res) => {` | start paper (`startActiveEngine`) or live (`globalLiveEngine`, Phase-21 gated) | HTTP | yes |
| `server/routes.ts:3688` | `apiRouter.post('/trading/stop', authenticateToken, requireEditor, async (req: AuthenticatedRequest, res) => {` | stop | HTTP | yes |
| `server/routes.ts:3787` | `apiRouter.post('/trading/force-stop', authenticateToken, requireAdmin, async (req: AuthenticatedRequest, res) => {` | stop + clear manager | HTTP | yes |
| `server/routes.ts:10945` | `apiRouter.post('/active-engine/start', authenticateToken, async (req: AuthenticatedRequest, res) => {` | `startActiveEngine` (second start route) | HTTP | yes |
| `server/routes.ts:11184` | `apiRouter.post('/active-engine/stop', authenticateToken, async (req: AuthenticatedRequest, res) => {` | `stopActiveEngine`, flattens | HTTP | yes |
| `server/routes.ts:11227` | `apiRouter.post('/active-engine/reset', authenticateToken, async (req: AuthenticatedRequest, res) => {` | reset | HTTP | yes |
| `server/routes.ts:11326` | `apiRouter.post('/active-engine/clear-data', authenticateToken, async (req: AuthenticatedRequest, res) => {` | deletes rtb rows etc. | HTTP | yes |
| `server/routes.ts:11580` | `apiRouter.delete('/active-engine/clear-rtb', authenticateToken, async (req: AuthenticatedRequest, res) => {` | clears RTB | HTTP | yes |
| `server/routes.ts:11598` | `apiRouter.delete('/active-engine/clear-trades', authenticateToken, async (req: AuthenticatedRequest, res) => {` | clears trades | HTTP | yes |
| `server/routes.ts:12446` | `apiRouter.post('/active-engine/close-trade/:id', authenticateToken, async (req: AuthenticatedRequest, res) => {` | `closeOnePositionByOperator` -> `forceClosePosition` -> `closePosition` | HTTP | yes |
| `server/routes.ts:12985` | `apiRouter.post('/active-engine/close-all', authenticateToken, async (req: AuthenticatedRequest, res) => {` | `closeAllPositions` (same chain) | HTTP | yes |
| `server/routes.ts:12477` | `apiRouter.post('/active-engine/positions/:id/restore-record', authenticateToken, async (req: AuthenticatedRequest, res) => {` | rewrites a position record link | HTTP | yes |
| `server/routes.ts:12948` | `apiRouter.post('/active-engine/book-recheck/:symbol', authenticateToken, async (req: AuthenticatedRequest, res) => {` | xStock book-state recheck | HTTP | yes |
| `server/routes.ts:1658` | `apiRouter.post('/guardrails-v2/kill-switch/trip', authenticateToken, requireEditor, async (req: AuthenticatedRequest, res) => {` | `tripKillSwitch` -> stops engine | HTTP | yes |
| `server/routes.ts:20090` | `apiRouter.post('/safety/kill-switch', authenticateToken, requireAdmin, async (req: AuthenticatedRequest, res) => {` | safety guardrails kill switch | HTTP | yes |
| `server/routes.ts:14565` | `apiRouter.post('/kill-switch/reset', authenticateToken, requireEditor, async (req: AuthenticatedRequest, res) => {` | reset | HTTP | yes |
| `server/routes.ts:3883` | `apiRouter.post('/trading/set-mode', authenticateToken, async (req: TracedRequest, res) => {` | mode change | HTTP | yes |
| `server/services/daily-loss-budget.ts:396` | `await guardrailPolicy.tripKillSwitch(mode, reason, verdict.lossPercent, verdict.killThreshold);` | automatic kill on daily-loss breach (from TRADE_CLOSED) | event | yes |
| `server/services/guardrail-policy.ts:433` | `await stopActiveEngine('system'); // System-initiated stop` | kill switch stops paper | call | yes |

HTTP routes that change settings read by the path (guardrails, screener filters, strategy settings, module constants) exist but were NOT enumerated.

VTS entry points (NOT on the active path): boot orchestrator autostart (1a); `server/services/vts-runner.ts:6495` `autonomousLoopInterval = setInterval(async () => {`; delayed autostart (1e); `server/routes/vts.ts:539` `router.post('/run-passive', requireAuth, async (req: AuthenticatedRequest, res: Response) => {`; `server/routes/vts.ts:655` `router.post('/validation/run-vts', requireAuth, async (req: AuthenticatedRequest, res: Response) => {`; the xStock scanner tick (1d) also drives VTS through `evaluateXstockPairForVTS`.

Process hooks: `ecosystem.config.cjs:19` `script: 'dist/index.js',` (PM2 app `dawntrader`); SIGTERM/SIGINT at `server/index.ts:1787` `process.on('SIGTERM', () => shutdownHandler('SIGTERM'));` and `server/core/boot_orchestrator.ts:51-52`. Systemd units in the repo were not matched to the trading app. Host crontab / systemd on staging: not visible.

## 1h. Components driven by two or more entry points (need a mutual-exclusion check; no judgement made here)

1. **Promotion `checkRtbPromotion`**: three triggers - 30s-class interval (`active-execution-engine.ts` promotion loop), `TCL_ACTIVATED`, `TRADE_CLOSED`; plus a self re-invoke at `active-execution-engine.ts:7497` `void this.checkRtbPromotion();`.
2. **TCL watchdog `start(mode)`**: engine start (`active-execution-engine.ts:2127`) and `trading-bootstrap.ts` (both at boot when engine active: resume runs first, then bootstrap). Activation itself has three triggers: clock failsafe (`tcl_watchdog.ts:114`), pool threshold from `queueSQESignal` (`ready_to_buy_service.ts:3112`) and from `refreshAndRank` (`:1490`).
3. **Paper engine start**: boot resume (`active-engine-service.ts` `resumeActiveEngines`), `/trading/start`, `/active-engine/start`. **Stop**: two stop routes, force-stop, kill switch, heartbeat orphan heal.
4. **Crypto WebSocket adapter `start()`**: boot (`index.ts`) and engine start (`active-execution-engine.ts:2060`).
5. **Central Clock `start()`**: index.ts, trading-bootstrap, TCL watchdog, FX5 (`fx5-scanner.ts:513`), xStock scanner.
6. **Crypto price cache slot**: WS `priceTick` listener, live-pricing poll, PriceCache bucket loop (ACTIVE_PATH_FLOW section 6 says one slot, last writer wins; not re-verified).
7. **`rtb_signals`**: written by admission (`queueSQESignal`) and refresh (`updateRtbSignalsBatch`); deleted by refresh, expire, claim/finalize, park, clear routes; refresh is clock-driven while promotion is interval/event-driven.
8. **Position close**: monitoring loop (stop/target/trail/max-hold), pending-maker evaluator, outage-hit booking, operator routes, stop/kill flatten. All reach `closePosition` in the engine, except the orphan cleanup delete in `active-engine-service.ts:1325` `deleteActiveOpenPosition` and the never-filled maker drop (`active-execution-engine.ts:3227`). Startup/stop reconciliation also writes `closed_trades` (`active-engine-service.ts:570` `updateClosedTrade`).
9. **Legacy `TradingEngine`** (`routes.ts:113-114` `new TradingEngine('live'|'paper')`, `command-router.ts:213` `engine.start()`): a separate older engine with its own `processSignal`; marked **unclear** whether anything still drives it in paper.

## 2. Hop map (verified against this checkout; hop letters follow `ACTIVE_PATH_FLOW.md` section 5, which has no hop "C")

### H0 - price and bar inputs (not a named hop in section 5; section 6 covers price)

- crypto frames: `server/exchanges/kraken/kraken-websocket-adapter.ts:788` `sock.on('message', (data: WebSocket.Data) => { if (this.ws !== sock) return; this.handleMessage(data); });`
- crypto WS -> price cache: `server/services/live-pricing-adapter.ts:1637` `krakenWebSocketAdapter.on('priceTick', (evt: PriceTickEvent) => {`
- exit price read: `server/services/live-pricing-adapter.ts:1443` `async getPriceWithFallback(symbol: string, assetClass: AssetClass, staleThresholdMs: number = 5000): Promise<PriceQuote \| null> {`
- xStock latest mark: `server/services/passive-archive/equity-spot-archiver.ts:245` `export function getLatestEquityTick(symbol: string): EquityTick \| null {`
- xStock book-state guard read: `server/asset_classes/xstock_spot/book-state-tracker.ts:686` `const tick = getLatestEquityTick(symbol);`
- crypto bars: `server/services/ohlc-cache.ts:77` `async getOHLCData(`
- xStock bars: `server/services/xstock-ohlc-cache.ts:267` `async getOHLCDataBatch(`
- **Hands on:** prices and bars to scanners, generation, refresh, open and exit
- **Per class:** **different files**: crypto = Kraken v2 adapter + price-cache/live-pricing; xStock = equities archiver + DB `xstock_spot_ticker_snap`.

### A->B - scanner -> survivor pool

- crypto driver: `server/services/fx5-scanner.ts:602` `centralClock.subscribe('FX5Scanner', this.clockTickHandler);`
- crypto scan: `server/services/fx5-scanner.ts:654` `private async scanMode(mode: 'paper' \| 'live'): Promise<ScanResult \| null> {`
- universe batch (`market-scanner.ts`): `server/services/fx5-scanner.ts:821` `const batchResult: BatchResult = await collectAdaptiveBatch(`
- quant pool write: `server/services/fx5-scanner.ts:1408` `const poolStats = activeFilterPool.addSurvivors(mode, familyQualifiedUnion);`
- pattern pool write: `server/services/fx5-scanner.ts:1412` `const patternStats = activeFilterPool.addPatternPoolSurvivors(mode, patternPoolSurvivors.map(s => ({`
- family pool writer (ZERO callers found: grep of server/ outside tests; its own comment at :234 says the same): `server/services/active-filter-pool.ts:546` `addFamilyPoolSurvivors(mode: 'paper' \| 'live', family: string, survivors: any[]): void {`
- xStock cycle: `server/asset_classes/xstock_spot/scanner.ts:483` `private async runCycle(tick: ClockTick): Promise<void> {`
- xStock per-pair hand-off (no survivor pool): `server/asset_classes/xstock_spot/scanner.ts:947` `await evaluateXstockPairForVTS(`
- **Hands on:** crypto: `ActiveFilteredPair` in per-mode pools; xStock: per-pair inputs passed directly to eval-cycle
- **Per class:** **different**: xStock never enters `activeFilterPool`; its filters are `global-filter.ts`, `pattern-filter.ts`, `imf-evaluator.ts` inside eval-cycle.

### B->D - generation (regime, strategy detect, pattern)

- crypto driver: `server/services/signal-orchestrator.ts:2299` `private async evaluateMarket(): Promise<void> {`
- pool read: `server/services/signal-orchestrator.ts:2347` `const patternPoolPairs = activeFilterPool.getPatternPool(this.mode);`
- per survivor: `server/services/signal-orchestrator.ts:2445` `const signals = await this.evaluateSymbol(`
- MCE: `server/services/signal-orchestrator.ts:2889` `const mceContext = mce.computeContext(symbol, ohlcForRegime, currentPrice, currentVolume, settings.smaLength \|\| 20, orchestra...`
- strategy selection: `server/services/signal-orchestrator.ts:2898` `const regimeStrategies = new Set(mceContext.regime.allowedStrategies);`
- pattern detector: `server/services/signal-orchestrator.ts:2616` `const patternSignals = getPatternRecognizer().scanPatterns(candles, symbol, 'crypto_spot');`
- hybrid buffer: `server/services/signal-orchestrator.ts:2734` `hybridConfluenceBuffer.addPatternSignal({`
- outer forward (callback is log-only for paper, see APM): `server/services/signal-orchestrator.ts:2484` `await this.onSignalCallback(signal);`
- callback definition: `server/services/active-portfolio-manager.ts:236` `await this.signalOrchestrator.start(async (signal: StrategySignal) => {`
- xStock generation: `server/asset_classes/xstock_spot/eval-cycle.ts:331` `export async function evaluateXstockPairForVTS(`
- MCE: `server/asset_classes/xstock_spot/eval-cycle.ts:416` `mceContext = mce.computeContext(symbol, ohlc, lastPrice, volume24h, undefined, propagatedDbs, ASSET_CLASS);`
- strategy membership: `server/asset_classes/xstock_spot/eval-cycle.ts:508` `const regimeStrategies = getStrategiesForRegime(ASSET_CLASS, regime); // B-4.7 (#163): per-class membership`
- pattern detector: `server/asset_classes/xstock_spot/eval-cycle.ts:505` `const detectedPatterns = scanPatterns(candles, symbol, ASSET_CLASS);`
- active hand-off: `server/asset_classes/xstock_spot/eval-cycle.ts:1444` `void dispatchXstockActiveSignal({`
- dormancy + fill-safety pre-gate: `server/asset_classes/xstock_spot/active-dispatch.ts:170` `export async function dispatchXstockActiveSignal(input: XstockActiveDispatchInput): Promise<void> {`
- into the shared builder: `server/asset_classes/xstock_spot/active-dispatch.ts:296` `await orch.dispatchExternalSignal(rawSignal, mappedStrategy as StrategyType, sizingContext, marketContext);`
- public seam: `server/services/signal-orchestrator.ts:601` `async dispatchExternalSignal(`
- **Hands on:** a raw strategy signal plus sizing context to `buildSizedSignalForStrategy`
- **Per class:** **different front-ends** (`signal-orchestrator.ts` vs `xstock_spot/eval-cycle.ts` + `active-dispatch.ts`), shared tail. Note xStock dispatch borrows the running orchestrator instance.

### D->E - size, decide maker/taker, SQE, admit to RTB

- shared builder: `server/services/signal-orchestrator.ts:639` `private async buildSizedSignalForStrategy(`
- per-class strategy gate: `server/services/signal-orchestrator.ts:933` `if (!isStrategyEnabledForAssetClass(_canonicalStrategy, _stampedAssetClass)) {`
- sizing: `server/services/signal-orchestrator.ts:961` `const sizingResult = sizeActivePositionForSignal({`
- maker/taker: `server/services/signal-orchestrator.ts:1223` `const _mtDecision = decideMakerTaker({`
- generation SQE: `server/services/signal-orchestrator.ts:1388` `const sqeResult = await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowS...`
- exploration lane: `server/services/signal-orchestrator.ts:1410` `const { checkExplorationAdmit, isNetEvOnlyFailure } = await import('./execution/exploration-lane.js');`
- enqueue (fire-and-forget): `server/services/signal-orchestrator.ts:1793` `readyToBuyService.queueSQESignal(sqeSignalInput).catch(err => {`
- admission: `server/core/rtb/ready_to_buy_service.ts:2738` `async queueSQESignal(input: SQESignalInput): Promise<RtbSignal \| null> {`
- write: `server/core/rtb/ready_to_buy_service.ts:3048` `signal = await storage.upsertRtbSignal(insertData);`
- TCL poke: `server/core/rtb/ready_to_buy_service.ts:3112` `await tclWatchdog.checkSignalThresholdLive(input.mode);`
- DB: `server/storage.ts:5036` `async upsertRtbSignal(data: InsertRtbSignal): Promise<RtbSignal> {`
- **Hands on:** an `rtb_signals` row (policy, mode, EV, levels, class)
- **Per class:** same code for both.

### E->E - RTB refresh and re-rank

- driver: `server/services/rtb-refresh-service.ts:222` `centralClock.subscribe('RTBRefreshService', (tick: ClockTick) => {`
- call: `server/services/rtb-refresh-service.ts:536` `await readyToBuyService.refreshAndRank(mode, bucketKeysAtIndex, asks);`
- refresh: `server/core/rtb/ready_to_buy_service.ts:945` `async refreshAndRank(mode: TradingMode, bucketSignalKeys?: Set<string>, asks?: Map<string, RetirementAsk>): Promise<void> {`
- refresh SQE: `server/core/rtb/ready_to_buy_service.ts:1291` `const sqeResult = await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, phase: 'refresh' }); // B-ENTRY-GATE P2`
- xStock ask for price retirement: `server/services/rtb-retirement-ask.ts:58` `const tick = getLatestEquityTick(signal.symbol);`
- update: `server/core/rtb/ready_to_buy_service.ts:1456` `const updated = await storage.updateRtbSignalsBatch(bulkUpdates);`
- delete: `server/core/rtb/ready_to_buy_service.ts:1439` `const deleted = await storage.deleteRtbSignalsByIds(bulkDeletes);`
- **Hands on:** updated / removed queue rows
- **Per class:** same service; price source differs by class inside `rtb-retirement-ask.ts`.

### E->E2 - TCL activation (named in your pipeline; section 5 has no hop for it)

- threshold check: `server/core/rtb/tcl_watchdog.ts:181` `async checkSignalThresholdLive(mode: TradingMode, _rtbRefreshComplete?: boolean): Promise<void> {`
- activate: `server/core/rtb/tcl_watchdog.ts:217` `private activateTCL(mode: TradingMode, reason: '5min' \| '100signals', poolSize: number): void {`
- event: `server/core/rtb/tcl_watchdog.ts:243` `eventBus.emitTCLActivated({`
- read by the promotion loop: `server/core/rtb/tcl_watchdog.ts:251` `isActive(mode: TradingMode): boolean {`
- **Hands on:** an `isActive(mode)` flag and `TCL_ACTIVATED`
- **Per class:** same code.

### E->F - promotion, gates, sizing, open

- loop: `server/services/active-execution-engine.ts:1929` `private startContinuousPromotionLoop(): void {`
- promotion: `server/services/active-execution-engine.ts:7053` `private async checkRtbPromotion(): Promise<void> {`
- ranked read: `server/services/active-execution-engine.ts:7111` `const rankedSignals = await readyToBuyService.getRankedSignals(this.mode, openSlots);`
- ranking: `server/core/rtb/ready_to_buy_service.ts:2430` `async getRankedSignals(mode: TradingMode, limit: number = 15, assetClass?: AssetClass): Promise<RtbSignal[]> {`
- AMR gate at promotion: `server/services/active-execution-engine.ts:7256` `const { evaluateAmrGates } = await import('../core/governance/amr-gates.js');`
- claim: `server/services/active-execution-engine.ts:7399` `const _claim = await readyToBuyService.promoteSignal(signal.id);`
- open attempt: `server/services/active-execution-engine.ts:7421` `outcome = await this.executePromotedSignal(signal, admittingRun);`
- settle claim: `server/services/active-execution-engine.ts:7428` `const _fin = await readyToBuyService.finalizePromotion(signal.id, verdict);`
- open-side gates: `server/services/active-execution-engine.ts:9232` `private async processSignal(signal: StrategySignal, admittingRun: symbol \| undefined): Promise<OpenOutcome> {`
- AMR gate at open: `server/services/active-execution-engine.ts:9384` `const { evaluateAmrGates } = await import('../core/governance/amr-gates.js');`
- sizing, depth, placement, records: `server/services/active-execution-engine.ts:7618` `private async executeSimulatedTrade(`
- capital truth: `server/services/guardrail-settings.ts:191` `export async function getMoneyHeld(mode: 'live' \| 'paper'): Promise<number> {`
- freshness: `server/services/execution/depth-source.ts:307` `export function assessConsumptionFreshness(`
- placement: `server/services/active-execution-engine.ts:8316` `const _openFillPromise = this.orderPlacer.openOrder({`
- paper fill: `server/services/execution/order-placer.ts:64` `async openOrder(req: OpenOrderRequest): Promise<FillResult> {`
- trade record created AT OPEN: `server/services/active-execution-engine.ts:8682` `const trade = await storage.createClosedTrade(this.mode, {`
- position row: `server/services/active-execution-engine.ts:8811` `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, {`
- DB (exactly one `insert(activeOpenPositions)`): `server/storage.ts:4407` `async createActiveOpenPosition(`
- **Hands on:** an `active_open_positions` row plus an open `closed_trades` row
- **Per class:** same functions, class branches inside; xStock depth is read from `xstock_spot_ticker_snap` (`depth-source.ts`), crypto from the WS book (`getBookForFill`).

### G - open position -> TEC exit, trailing, stops

- driver (NOT the trailing-exit-controller timer): `server/services/active-execution-engine.ts:2192` `this.monitoringInterval = setInterval(async () => {`
- cycle: `server/services/active-execution-engine.ts:2525` `private async monitoringCycle(attempt?: PaperMakerMonitorAttempt): Promise<void> {`
- per position: `server/services/active-execution-engine.ts:3317` `private async checkOpenPositions(attempt?: PaperMakerMonitorAttempt): Promise<void> {`
- resting maker entries: `server/services/active-execution-engine.ts:4208` `await this._processPendingMaker(position, currentPrice, {`
- evaluate: `server/services/active-execution-engine.ts:4445` `const exitCondition = await this.checkExitConditions(`
- trigger price choice: `server/services/active-execution-engine.ts:5058` `const exitTrigger = selectExitTrigger(`
- rule: `server/core/trading/exit-trigger.ts:69` `export function selectExitTrigger(input: ExitTriggerInput): ExitTriggerSelection {`
- TEC: `server/services/active-execution-engine.ts:5156` `const decision = await evaluateTECExit({`
- evaluator (shared with VTS): `server/services/tec-evaluator.ts:278` `export async function evaluateTECExit(input: TECExitInput): Promise<TECExitDecision> {`
- trailing state persistence: `server/services/trailing-exit-controller.ts:648` `persistenceTimer = setTimeout(async () => {`
- restore: `server/services/trade-safety.ts:1040` `export function loadTrailingStates(): void {`
- **Hands on:** an exit condition plus price to `closePosition`
- **Per class:** same engine; price acquisition and guards differ (crypto `getPriceWithFallback`; xStock equity tick + `book-state*`, `price-liveness`, `mark-staleness`, `sigma-rate`).

### F->closed - close and trade record

- monitor close: `server/services/active-execution-engine.ts:4706` `await this.closePosition(position.id, currentPrice, exitCondition, priceSource, {`
- resting-target fill close: `server/services/active-execution-engine.ts:4583` `await this.closePosition(position.id, _exitRestLimit, {`
- close body: `server/services/active-execution-engine.ts:5812` `private async _closePositionBody(`
- record finalised: `server/services/active-execution-engine.ts:6638` `_persistedTrade = await storage.updateClosedTrade(this.mode, trade.id, close);`
- position removed: `server/services/active-execution-engine.ts:6810` `if (!guardedClose) await storage.deleteActiveOpenPosition(this.mode, positionId);`
- event -> daily-loss + promotion: `server/services/active-execution-engine.ts:6955` `eventBus.emitTradeClosed({`
- DB: `server/storage.ts:3379` `async updateClosedTrade(mode: TradingMode, id: string, updates: ClosedTradeUpdate): Promise<ClosedTrade \| undefined> {`
- flatten chain: `server/services/active-portfolio-manager.ts:456` `const result = await this.executionEngine.forceClosePosition(position.id, price, label, provenance, closeType);`
- loss breaker: `server/services/daily-loss-budget.ts:303` `export async function evaluateDailyLossBudgetOnClose(mode: TradingMode): Promise<void> {`
- **Hands on:** a finalised `closed_trades` row
- **Per class:** same code.

### Section 5 claims not matching this checkout (leads)
- Every `file:line` sampled from section 5 has drifted: e.g. orchestrator tick `:342` -> `:494`, `dispatchExternalSignal` `:449` -> `:601`, builder `:458` -> `:639`, `fx5-scanner.ts:611` -> `:602`, promotion `:344` -> `:1934`, monitoring `:545` -> `:2192`, `closePosition` `:1695` -> `:5808`, create/insert `storage.ts:3910` -> `:4430`, `rtbRefreshService.start()` `index.ts:348` -> `:511`.
- Section 4b lists `trailing-exit-controller.ts:207` as a driver and HOP G names `resolveAggrTimer` as the driver: at this checkout that timer only logs resolve counts (`trailing-exit-controller.ts:229-243`). The exit driver is the engine monitoring interval.
- HOP D->E says the orchestrator emits "ONE best signal per cycle"; the HOP B->D note in the same document says it emits all passing candidates. Code at `signal-orchestrator.ts:1793` queues per candidate.
- Named in section 5 and NOT FOUND as code: `rtb_queue_refresher` (retired; `server/index.ts:1586` comment, file deleted). All other function names sampled (getFX5DataForSymbol, getPatternPool, getFamilyPool, dispatchExternalSignal, checkExplorationAdmit, classifyOpenOutcome, getMoneyHeld, assessConsumptionFreshness, createClosedTrade, updateClosedTrade) were found. Section 5 prose names not individually checked beyond those.
- On the path but not mentioned by section 5 (examples): `active-portfolio-manager.ts`, `active-engine-service.ts`, `tcl_watchdog.ts` as a hop, `active-position-sizing.ts`, `amr-gates.ts`, `strategy-modes.ts`, `exit-trigger.ts`, `tec-evaluator.ts`, `order-placer.ts`, `depth-source.ts`, `daily-loss-budget.ts`, `guardrail-policy.ts`, the xStock book-state family. Section 3 lists them below.

## 3. File list (active path, both classes)

250 files listed with a role; UNSURE marked with reason. Hop tags: H0 inputs, A-B, B-D, D-E, E-E (refresh), E-E2 (TCL), E-F, G, F-closed, ctl (start/stop/operator), drv (driver), boot. Roles for files not opened come from the file name plus the importer.

| file | hops | role | unsure |
|---|---|---|---|
| `server/asset_classes/crypto_spot/friction.ts` | A-B,D-E | crypto friction | UNSURE: import chain not traced |
| `server/asset_classes/crypto_spot/index.ts` | A-B,D-E | class barrel | UNSURE: import chain not traced |
| `server/asset_classes/crypto_spot/pattern-pool-filters.ts` | A-B,D-E | crypto pattern filters |  |
| `server/asset_classes/crypto_spot/regime-thresholds.ts` | A-B,D-E | crypto regime thresholds | UNSURE: import chain not traced |
| `server/asset_classes/xstock_spot/active-dispatch.ts` | B-D | active hand-off |  |
| `server/asset_classes/xstock_spot/availability-aggregator.ts` | B-D? | bar availability | UNSURE: not traced |
| `server/asset_classes/xstock_spot/book-state-config.ts` | E-F,G | config |  |
| `server/asset_classes/xstock_spot/book-state-ring-boot.ts` | G,boot | ring boot |  |
| `server/asset_classes/xstock_spot/book-state-ring-monitor.ts` | G | ring warning |  |
| `server/asset_classes/xstock_spot/book-state-ring-store.ts` | G,boot | ring persistence |  |
| `server/asset_classes/xstock_spot/book-state-tracker.ts` | E-F,G | guard state |  |
| `server/asset_classes/xstock_spot/book-state.ts` | E-F,G | book-state rule |  |
| `server/asset_classes/xstock_spot/calendar.ts` | B-D? | calendar | UNSURE: not traced |
| `server/asset_classes/xstock_spot/detect-indicators.ts` | B-D | detect inputs |  |
| `server/asset_classes/xstock_spot/entry-spread-plausibility.ts` | E-F | entry spread |  |
| `server/asset_classes/xstock_spot/eval-cycle.ts` | B-D | generation |  |
| `server/asset_classes/xstock_spot/fill-safety-config.ts` | B-D,E-F | fill safety |  |
| `server/asset_classes/xstock_spot/friction-sample-store.ts` | B-D? | spread samples |  |
| `server/asset_classes/xstock_spot/friction.ts` | B-D? | xStock friction | UNSURE: reach via cost-model not traced |
| `server/asset_classes/xstock_spot/global-filter.ts` | A-B | global filter |  |
| `server/asset_classes/xstock_spot/imf-evaluator.ts` | A-B | family IMF |  |
| `server/asset_classes/xstock_spot/imf-liquidity.ts` | B-D? | IMF liquidity | UNSURE: import chain not traced |
| `server/asset_classes/xstock_spot/index.ts` | B-D? | class barrel | UNSURE: not traced |
| `server/asset_classes/xstock_spot/lane-eligibility.ts` | B-D | lanes |  |
| `server/asset_classes/xstock_spot/macro-snapshot.ts` | B-D | macro |  |
| `server/asset_classes/xstock_spot/mark-staleness-config.ts` | G | config |  |
| `server/asset_classes/xstock_spot/mark-staleness.ts` | G | mark staleness |  |
| `server/asset_classes/xstock_spot/market-hours.ts` | A-B,G | 24/5 window |  |
| `server/asset_classes/xstock_spot/pattern-filter.ts` | A-B | pattern filter |  |
| `server/asset_classes/xstock_spot/pattern-pool-filters.ts` | B-D? | pattern thresholds | UNSURE: not traced |
| `server/asset_classes/xstock_spot/price-liveness.ts` | G | liveness |  |
| `server/asset_classes/xstock_spot/regime-thresholds.ts` | B-D? | regime thresholds | UNSURE: not traced |
| `server/asset_classes/xstock_spot/scanner.ts` | A-B | xStock scan |  |
| `server/asset_classes/xstock_spot/sigma-rate-cache.ts` | G | sigma cache |  |
| `server/asset_classes/xstock_spot/sigma-rate.ts` | G | sigma |  |
| `server/asset_classes/xstock_spot/sp500-backstop.ts` | B-D? | universe backstop | UNSURE: not traced |
| `server/asset_classes/xstock_spot/time-of-day.ts` | B-D? | time of day | UNSURE: not traced |
| `server/asset_classes/xstock_spot/transactable-sides.ts` | G | sides |  |
| `server/asset_classes/xstock_spot/universe-bootstrap.ts` | B-D? | bootstrap universe | UNSURE: fallback only |
| `server/asset_classes/xstock_spot/universe-service.ts` | H0 | universe |  |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | B-D? | instrumentation | UNSURE: VTS |
| `server/asset_classes/xstock_spot/vts-xs-select.ts` | B-D? | VTS select | UNSURE: VTS |
| `server/config/benchmark-regex.ts` | A-B | benchmarks |  |
| `server/config/canonical-regime-strategy-map.ts` | B-D | regime->strategy |  |
| `server/config/hybrid-compatibility-registry.ts` | B-D | hybrid map |  |
| `server/config/ranking-weights.ts` | E-F | ranking |  |
| `server/config/score-weights.config.ts` | D-E,E-E | weights |  |
| `server/config/strategy-governance.ts` | D-E,E-F | strategy gates |  |
| `server/config/system-guards.ts` | A-B,B-D | guards |  |
| `server/core/cache/cost-cache.ts` | A-B,D-E | spread/cost cache |  |
| `server/core/calculations/expectancy.ts` | D-E | EV |  |
| `server/core/calculations/level-basis.ts` | D-E,E-E | level basis |  |
| `server/core/calculations/net-expectancy-kernel.ts` | D-E | EV kernel |  |
| `server/core/calculations/signal-target-normalizer.ts` | D-E | targets |  |
| `server/core/calculations/touch-price.ts` | G,D-E | touch |  |
| `server/core/calculations/true-range-atr.ts` | A-B,B-D | ATR |  |
| `server/core/calculations/venue-price-grid.ts` | D-E,E-F | tick rounding |  |
| `server/core/filters/signal_quality_evaluator.ts` | D-E,E-E | SQE |  |
| `server/core/governance/amr-gates.ts` | E-F | AMR gates |  |
| `server/core/governance/regime-stability.ts` | D-E,E-F | regime stability |  |
| `server/core/governance/strategy-eligibility.ts` | E-F | eligibility |  |
| `server/core/governance/strategy-modes.ts` | E-F | posture overlays/slot caps |  |
| `server/core/math/cost-model.ts` | D-E,E-F,G | fees/friction |  |
| `server/core/math/friction-divergence.ts` | G | divergence | UNSURE: reached via friction-divergence-evaluator only |
| `server/core/math/maker-taker-decision.ts` | D-E | maker/taker |  |
| `server/core/math/trade-pnl.ts` | E-F,F-closed | P&L and fill costs |  |
| `server/core/metrics/calibration-epoch.ts` | E-F | epoch stamp |  |
| `server/core/metrics/cost-metrics.ts` | D-E,E-E | cost |  |
| `server/core/metrics/directional-bias-store.ts` | B-D | DBS store |  |
| `server/core/metrics/directional-bias.ts` | A-B,B-D | DBS |  |
| `server/core/metrics/macro-modifier.ts` | B-D | macro |  |
| `server/core/metrics/market-metrics.ts` | E-E | metrics |  |
| `server/core/metrics/market-regime.ts` | B-D | regime |  |
| `server/core/metrics/multi-tf-agreement.ts` | B-D | MTF |  |
| `server/core/metrics/outcome-feedback-store.ts` | B-D,F-closed | outcome feedback |  |
| `server/core/metrics/pair-correlation.ts` | B-D | correlation |  |
| `server/core/metrics/quality_index.ts` | B-D | quality |  |
| `server/core/metrics/regime-age-factor.ts` | B-D | age |  |
| `server/core/metrics/regime-inputs.ts` | B-D,E-E | inputs |  |
| `server/core/metrics/regime-phase.ts` | B-D | phase |  |
| `server/core/metrics/volume-regime.ts` | B-D | volume regime |  |
| `server/core/observability/active-funnel-tracker.ts` | all | funnel counters | UNSURE: observability |
| `server/core/observability/entry-gate-evidence.ts` | D-E,E-E | gate evidence | UNSURE: observability |
| `server/core/rtb/plan-age-limit.ts` | E-E,E-F | plan age |  |
| `server/core/rtb/ready_to_buy_service.ts` | D-E,E-E,E-F | queue |  |
| `server/core/rtb/rtb-dedup-survivor.ts` | E-E | dedup |  |
| `server/core/rtb/rtb-price-retirement.ts` | E-E | price retirement |  |
| `server/core/rtb/tcl_watchdog.ts` | E-E2 | TCL |  |
| `server/core/trading/crypto-birth-levels.ts` | D-E | birth levels |  |
| `server/core/trading/crypto-touch.ts` | G,E-F | touch |  |
| `server/core/trading/entry-booking.ts` | E-F | booking |  |
| `server/core/trading/entry-window.ts` | D-E,E-F | window |  |
| `server/core/trading/exit-price-age.ts` | G | price age |  |
| `server/core/trading/exit-trigger.ts` | G | trigger rule |  |
| `server/core/trading/fill-economics.ts` | D-E,E-F | economics |  |
| `server/core/trading/level-build-config.ts` | D-E | level config |  |
| `server/core/trading/level-rebase.ts` | D-E,E-F | rebase |  |
| `server/core/trading/paper-maker-refusal-evidence.ts` | G | evidence |  |
| `server/core/trading/pending-maker-logic.ts` | G | maker fill |  |
| `server/core/trading/venue-mark-actionable.ts` | G | venue gate |  |
| `server/core/trading/witness-vouch.ts` | G | witness |  |
| `server/db-outage.ts` | G | outage handling |  |
| `server/db.ts` | all | DB client |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | H0,E-F,G | crypto WS and book |  |
| `server/exchanges/kraken/kraken.ts` | H0,E-F | REST client |  |
| `server/exchanges/kraken/obj5-reconnect-host.ts` | H0 | reconnect restore |  |
| `server/index.ts` | boot | boot sequence and starters |  |
| `server/lib/event-bus.ts` | E-E2,F-closed | engine events |  |
| `server/markets/asset-symbol-key.ts` | all | instrument key |  |
| `server/markets/kraken-asset-pairs-service.ts` | boot | mapping |  |
| `server/markets/kraken-symbol-map.ts` | all | symbol map |  |
| `server/markets/kraken-symbol-resolver.ts` | all | symbol mapping |  |
| `server/markets/venue-grid-resolver.ts` | D-E,E-F | tick grid |  |
| `server/markets/xstock-grid-refresher.ts` | H0 | grid refresh |  |
| `server/routes.ts` | ctl | operator routes (start/stop/close/clear/kill) |  |
| `server/services/active-engine-heartbeat.ts` | ctl | orphan backstop |  |
| `server/services/active-engine-service.ts` | ctl | start/stop/resume, orphan heal |  |
| `server/services/active-execution-engine.ts` | E-F,G,F-closed | promotion, open, exits, close |  |
| `server/services/active-filter-pool.ts` | A-B,B-D | survivor pools |  |
| `server/services/active-portfolio-manager.ts` | ctl,B-D,F-closed | wires engine + orchestrator; flatten |  |
| `server/services/active-position-sizing.ts` | D-E,E-F | position sizing |  |
| `server/services/active-session-reset.ts` | ctl | session reset | UNSURE: not opened |
| `server/services/adaptive-pool-config.ts` | E-E | refresh concurrency |  |
| `server/services/amr-equity-feed.ts` | E-F | AMR input |  |
| `server/services/amr-weather-report.ts` | E-F | AMR posture |  |
| `server/services/asset-class-instances.ts` | B-D | per-class telemetry/ARM |  |
| `server/services/atr-record.ts` | E-F | ATR at open |  |
| `server/services/autonomy-scheduler.ts` | drv | starts MCE/AMR/macro at import |  |
| `server/services/central-clock.ts` | drv | tick source |  |
| `server/services/context-bridge.ts` | all | UI broadcast | UNSURE: sink |
| `server/services/correlation-skip-recorder.ts` | B-D | recorder | UNSURE: observability |
| `server/services/daily-loss-budget.ts` | F-closed | daily loss breaker |  |
| `server/services/data-archive/decision-provenance.ts` | D-E,E-F | provenance |  |
| `server/services/data-archive/exit-decision-archiver.ts` | G | exit archive |  |
| `server/services/data-archive/outcome-corpus-ledger.ts` | E-F,G | ledger |  |
| `server/services/data-archive/refusal-capture.ts` | D-E,E-F | refusal records |  |
| `server/services/data-archive/signal-eval-archiver.ts` | D-E,E-E | decision archive |  |
| `server/services/ev-block-disposition.ts` | E-F | EV block handling |  |
| `server/services/execution/book-gap-ring.ts` | E-F | book gaps |  |
| `server/services/execution/close-fill-contract-config.ts` | F-closed | close contract |  |
| `server/services/execution/crypto-touch-readers.ts` | G,E-F | touch reads |  |
| `server/services/execution/depth-gate-config.ts` | E-F | depth config |  |
| `server/services/execution/depth-source.ts` | E-F,G | depth and freshness |  |
| `server/services/execution/depth-walk.ts` | E-F | VWAP walk |  |
| `server/services/execution/exploration-lane.ts` | D-E | exploration admit |  |
| `server/services/execution/order-placer.ts` | E-F | order port / paper fill |  |
| `server/services/execution/paper-xstock-exit-quote.ts` | G | xStock exit quote |  |
| `server/services/execution/position-close-latch.ts` | F-closed | close mutual exclusion |  |
| `server/services/execution/types.ts` | E-F | port types |  |
| `server/services/execution/venue-validate.ts` | E-F | venue validation |  |
| `server/services/exit-refusal-tally.ts` | G | exit refusals |  |
| `server/services/external-macro-feed.ts` | B-D | macro input to MCE |  |
| `server/services/fill-econ-inputs.ts` | D-E,E-F | fill economics inputs |  |
| `server/services/friction-divergence-evaluator.ts` | F-closed | friction divergence | UNSURE: observability? |
| `server/services/fx5-scanner.ts` | A-B | crypto scanner and filter funnel |  |
| `server/services/guardrail-policy.ts` | E-F,ctl | kill switch and policy |  |
| `server/services/guardrail-settings.ts` | D-E,E-F | guardrails, balance, money held |  |
| `server/services/hybrid-confluence-buffer.ts` | B-D | hybrid buffer |  |
| `server/services/hybrid-integration.ts` | B-D | hybrid signal types/integration |  |
| `server/services/input-provenance.ts` | G | provenance |  |
| `server/services/instrument-alert-keys.ts` | ctl | alert keys | UNSURE: alerts |
| `server/services/live-pricing-adapter.ts` | H0,G | price adapter |  |
| `server/services/maker-taker-config.ts` | D-E,E-F | fill policy config |  |
| `server/services/market-context-engine.ts` | B-D | regime / MCE |  |
| `server/services/market-data/book-ticker-disagreement.ts` | H0 | check | UNSURE: not opened |
| `server/services/market-data/engine-rest-fallback.ts` | G | REST fallback |  |
| `server/services/market-data/kraken-v2-translator.ts` | H0 | v2 to v1 |  |
| `server/services/market-data/mark-kind.ts` | H0,G | mark kind |  |
| `server/services/market-data/price-basis.ts` | H0,G | basis |  |
| `server/services/market-data/rest-rate-limiter.ts` | H0,G | limiter |  |
| `server/services/market-data/stated-sides.ts` | H0 | sides | UNSURE: import not confirmed |
| `server/services/market-data/volume-classifier.ts` | H0 | volume tiers | UNSURE: tiering only? |
| `server/services/market-indicators.ts` | B-D | indicators |  |
| `server/services/market-scanner.ts` | A-B | adaptive universe batch |  |
| `server/services/market-volume-cache.ts` | E-F | volume input |  |
| `server/services/micro-execution-service.ts` | E-F? | micro loop | UNSURE: no open/close call found |
| `server/services/mode-registry.ts` | ctl | engine registry |  |
| `server/services/module-constants-service.ts` | all | DB knobs |  |
| `server/services/multi-timeframe-scanner.ts` | B-D | imported by orchestrator | UNSURE: use in evaluate path not traced |
| `server/services/ohlc-cache.ts` | H0,B-D | crypto bars |  |
| `server/services/operator-close-response.ts` | F-closed | operator close response |  |
| `server/services/paper-entry-publication.ts` | E-F,ctl | entry admission/drain |  |
| `server/services/paper-no-trigger-clear.ts` | G | no-trigger rail |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | H0,G | second crypto socket / witness |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | H0 | xStock WS feed and in-memory mark |  |
| `server/services/passive-archive/ohlc-batch-writer.ts` | H0 | bar rows |  |
| `server/services/passive-archive/recorder-connection.ts` | H0 | socket wrapper |  |
| `server/services/passive-archive/ticker-batch-writer.ts` | H0 | ticker rows |  |
| `server/services/passive-archive/universe-loader.ts` | H0 | universe |  |
| `server/services/pattern-recognizer.ts` | B-D | pattern detector |  |
| `server/services/per-underlying-cap.ts` | D-E,E-F | exposure cap |  |
| `server/services/pool-broadcast.ts` | E-E2 | pool size bus |  |
| `server/services/portfolio-anchor-service.ts` | E-F | anchor balance |  |
| `server/services/price-cache.ts` | H0,G,E-E | crypto price cache |  |
| `server/services/price-discontinuity-detector.ts` | G | price jump guard |  |
| `server/services/price-trace-service.ts` | H0,G | trace | UNSURE: observability |
| `server/services/promotion-outcome-class.ts` | E-F | promotion verdicts |  |
| `server/services/reserve-row-tripwire.ts` | G | tripwire |  |
| `server/services/risk-concentration.ts` | D-E | concentration scores |  |
| `server/services/rtb-metrics-service.ts` | E-F | counters and invariants |  |
| `server/services/rtb-refresh-service.ts` | E-E | refresh driver |  |
| `server/services/rtb-retirement-ask.ts` | E-E | ask price for retirement |  |
| `server/services/rtb-shadow-store.ts` | E-E | shadow pairings | UNSURE: imported by RTB service; side effect only? |
| `server/services/run-mode-controller.ts` | all | run mode |  |
| `server/services/scan-yield.ts` | B-D | scan yielding |  |
| `server/services/session-lifecycle-controller.ts` | B-D | xStock weekend pause (suspends VTS trades) |  |
| `server/services/settings-staleness-gate.ts` | E-F | stale settings refusal |  |
| `server/services/signal-orchestrator.ts` | B-D,D-E | crypto generation + shared builder/SQE/enqueue |  |
| `server/services/strategy-engine.ts` | B-D,F | strategy dispatch, signal types |  |
| `server/services/strategy-features.ts` | B-D | detector features |  |
| `server/services/strategy-filters.ts` | B-D | detector filters |  |
| `server/services/system-alerts.ts` | all | alerts | UNSURE: sink |
| `server/services/tec-evaluator.ts` | G | TEC decision |  |
| `server/services/telemetry-aggregator.ts` | A-B,B-D | telemetry | UNSURE: may feed selection; not traced |
| `server/services/trade-close-reason.ts` | F-closed | reason codes |  |
| `server/services/trade-record-restore.ts` | F-closed | position to record link |  |
| `server/services/trade-safety.ts` | G,boot | state persistence |  |
| `server/services/trading-state-sync.ts` | all | active flags per class |  |
| `server/services/trailing-exit-controller.ts` | G | trailing state and config |  |
| `server/services/venue-quiet-alerting.ts` | G | price skip alerts |  |
| `server/services/vts-runner.ts` | B-D,D-E? | imported by orchestrator, RTB, eval-cycle | UNSURE: VTS module; which of its exports the active path calls was not traced |
| `server/services/xstock-exit-frame-log.ts` | G | xStock exit frames |  |
| `server/services/xstock-ohlc-cache.ts` | H0,B-D | xStock bars |  |
| `server/startup/b72-warmup.ts` | boot | config warmup |  |
| `server/startup/fx5-scanner-bootstrap.ts` | boot | FX5 boot |  |
| `server/startup/passive-archive-bootstrap.ts` | boot | archiver boot |  |
| `server/startup/trading-bootstrap.ts` | boot | TCL boot |  |
| `server/storage.ts` | E,F,G,H | all DB reads/writes of queue, positions, trades |  |
| `server/strategies/adaptive-flow.ts` | B-D | strategy detector/helpers |  |
| `server/strategies/defensive-hedge.ts` | B-D | strategy detector/helpers |  |
| `server/strategies/guard-eval-tracker.ts` | B-D | guard counters | UNSURE: observability |
| `server/strategies/inside-bar-reversal.ts` | B-D | strategy detector/helpers |  |
| `server/strategies/morning-star.ts` | B-D | strategy detector/helpers |  |
| `server/strategies/orb.ts` | B-D | strategy detector/helpers |  |
| `server/strategies/pivot-shift.ts` | B-D | strategy detector/helpers |  |
| `server/strategies/reverse-impulse.ts` | B-D | strategy detector/helpers |  |
| `server/strategies/strategy-helpers.ts` | B-D | strategy detector/helpers |  |
| `server/strategies/strong-bull-trend.ts` | B-D | strategy detector/helpers |  |
| `server/strategies/support-bounce.ts` | B-D | strategy detector/helpers |  |
| `server/strategies/volatility-edge.ts` | B-D | strategy detector/helpers |  |
| `server/utils/adaptive-kalman.ts` | B-D | filter |  |
| `server/utils/analysis-utils.ts` | B-D | utils |  |
| `server/utils/covariance-engine.ts` | D-E | covariance |  |
| `server/utils/market-events.ts` | drv | market events |  |
| `server/utils/null-reason-tracker.ts` | B-D | null reasons |  |
| `server/utils/signal-id.ts` | D-E | ids |  |
| `server/utils/strategyBias.ts` | D-E | bias |  |
| `server/utils/strategyWeights.ts` | D-E | weights |  |
| `shared/asset-classes.ts` | all | asset class resolution |  |
| `shared/schema.ts` | all | tables |  |

### 3b. UNSURE - directly imported by a core path file but not classified above (40; mostly diagnostics/sinks by name; later legs should decide)

- `server/asset_classes/pattern-pool-dispatch.ts` (imported by signal_quality_evaluator.ts)
- `server/core/diagnostics/performance_monitor.ts` (imported by ready_to_buy_service.ts, signal_quality_evaluator.ts, tcl_watchdog.ts)
- `server/core/diagnostics/trace_service.ts` (imported by ready_to_buy_service.ts, signal-orchestrator.ts, signal_quality_evaluator.ts)
- `server/core/logging/skipped-signals-logger.ts` (imported by signal_quality_evaluator.ts)
- `server/core/trading/vts-friction.ts` (imported by eval-cycle.ts)
- `server/core/utils/score-calculator.ts` (imported by eval-cycle.ts, ready_to_buy_service.ts, signal_quality_evaluator.ts)
- `server/core/utils/vts-real-score.ts` (imported by eval-cycle.ts)
- `server/exchanges/kraken/kraken-pair-metadata-service.ts` (imported by kraken-websocket-adapter.ts)
- `server/exchanges/kraken/obj5-reconnect-recorder.ts` (imported by kraken-websocket-adapter.ts)
- `server/services/active-scan-diagnostic.ts` (imported by signal-orchestrator.ts)
- `server/services/aj16-rtb-diagnostic.ts` (imported by active-execution-engine.ts)
- `server/services/aj17-diagnostic-runner.ts` (imported by active-execution-engine.ts)
- `server/services/aj19-max-position-diagnostic.ts` (imported by active-execution-engine.ts)
- `server/services/aj19b-lifecycle-diagnostic.ts` (imported by active-execution-engine.ts)
- `server/services/b4-diagnostics.ts` (imported by active-engine-service.ts, active-execution-engine.ts)
- `server/services/b5-sizing-audit.ts` (imported by active-execution-engine.ts, signal-orchestrator.ts)
- `server/services/c5-financial-diagnostics.ts` (imported by active-engine-service.ts, active-execution-engine.ts, signal-orchestrator.ts)
- `server/services/cluster-bus.ts` (imported by active-engine-service.ts)
- `server/services/data-aggregator.ts` (imported by active-execution-engine.ts, fx5-scanner.ts, rtb-refresh-service.ts, signal-orchestrator.ts, signal_quality_evaluator.ts, tcl_watchdog.ts)
- `server/services/data-archive/pair-scan-archiver.ts` (imported by market-context-engine.ts)
- `server/services/data-archive/switch-on-evidence-sink.ts` (imported by signal-orchestrator.ts, signal_quality_evaluator.ts)
- `server/services/factor-ablation-builders.ts` (imported by signal-orchestrator.ts)
- `server/services/factor-ablation-emitter.ts` (imported by eval-cycle.ts, signal-orchestrator.ts)
- `server/services/fx5-24h-window.ts` (imported by active-engine-service.ts, fx5-scanner.ts)
- `server/services/i1-rtb-diagnostics-service.ts` (imported by active-execution-engine.ts)
- `server/services/i1-trade-lifecycle-diagnostics.ts` (imported by active-engine-service.ts, active-execution-engine.ts, active-portfolio-manager.ts)
- `server/services/market-data/kraken-price-source-diagnostics.ts` (imported by price-cache.ts)
- `server/services/market-data/rest-write-keys.ts` (imported by price-cache.ts)
- `server/services/phase15b-dbs-telemetry.ts` (imported by market-context-engine.ts, signal-orchestrator.ts)
- `server/services/scan-stall-instrument.ts` (imported by eval-cycle.ts)
- `server/services/stage3-emitter.ts` (imported by fx5-scanner.ts)
- `server/services/stage3-state-cache.ts` (imported by fx5-scanner.ts)
- `server/services/system-health-service.ts` (imported by live-pricing-adapter.ts)
- `server/services/telemetry-service.ts` (imported by strategy-engine.ts)
- `server/services/telemetry-trace.ts` (imported by signal-orchestrator.ts)
- `server/services/vts-live-comparison-audit.ts` (imported by active-execution-engine.ts)
- `server/types/directional-bias.types.ts` (imported by market-context-engine.ts, scanner.ts)
- `server/types/market-context.ts` (imported by market-context-engine.ts)
- `server/types/market-regime.types.ts` (imported by eval-cycle.ts, fx5-scanner.ts, market-context-engine.ts, scanner.ts, signal-orchestrator.ts)
- `server/utils/operation-queue.ts` (imported by active-engine-service.ts)

## 4. Not determined
- Live values of every interval/knob, engine flags, and whether any loop is actually running (no server/DB access).
- Bodies of files marked "(name)", of scheduler-registry tasks, `health-monitor` recovery hooks, `micro-execution-service` effect beyond a grep, `market-events` consumers.
- Which `vts-runner` exports the active path calls; whether legacy `TradingEngine` is driven in paper.
- Transitive imports beyond one level from the core files; `import()` with computed paths; string-keyed dispatch.
- Settings-mutating HTTP routes and scheduled tasks that change filters/strategy settings the path reads.

