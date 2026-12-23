# OBJ-4 catch triage at the pin — HELPER'S LEAD, not a finding

Commit `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`. Population: `catch-census-pin-hopmap.json` (2,148 sites, 250 hop-map files). Written by a helper (Sonnet); every row needs a re-read before it counts. No defect or design verdicts here.

## Method and limits
- Contract throws: a TypeScript-program walk of every `throw` statement in the hop-map files (339), then a keyword filter on the throw text (hard-fail, contract, missing, required, refus, unresolved, not warm, asset class, B63/B67/B72, etc.; `routes.ts` and test-only excluded) giving **162 candidates**. The keyword filter can both miss a contract throw and include a lesser one.
- Caller walk: up to 5 call levels, unioned over all callers; a catch containing `throw` is treated as passing the error on. **Known misses:** calls through a destructured `await import()`, an arrow passed into a constructor, and some DI/callback edges show as "no caller"; rows below that depend on such an edge were completed by hand and say so. A union of callers means "some path is absorbed here", not "every path".
- Decision-path classes are **file-level** plus a text heuristic on the handler body (throw => LOUD; counter/`record*`/alert call => COUNTED; console/log only => LOG-ONLY; none => SILENT). Whether anyone reads a counter was checked only where stated. NON-DECISION files: routes.ts, index.ts, context-bridge, system-alerts, observability, passive-archive, data-archive, startup, autonomy-scheduler, external-macro-feed, heartbeat, mode-registry, lib, market-events, guard-eval-tracker.
- Not read: the individual LOG-ONLY bodies, the void/floating/async sites, NON-DECISION handlers, and anything outside the hop map.

## (3) The four seed rows at this commit
1. **#530 site.** The scope's `signal-orchestrator.ts:1720-1721` is now metadata, not a catch: `services/signal-orchestrator.ts:1720` `metadata: {` / `services/signal-orchestrator.ts:1721` `strategyWeight,`. The per-symbol pattern catch is `services/signal-orchestrator.ts:2746` `} catch (err) {`, with `services/signal-orchestrator.ts:2754` `patternEvalErrors++;` and `services/signal-orchestrator.ts:2755` `console.error(`[14.5][ORCHESTRATOR][B-ATR-BAD-PRINT][PATTERN_EVAL_ERROR] Pattern pool eval failed for ${symbol}:`, err);`. Shape: does not rethrow; a per-scan count that goes to a log line (`PATTERN_EVAL_ERRORS`). The quant-side per-symbol catch is `signal-orchestrator.ts:3781`, log + entry-gate observation, `services/signal-orchestrator.ts:3790` `console.error(`[37.A][SIGNAL] Error evaluating strategies for ${symbol}:`, error);`. The `#530` identification of 2746 as the successor is from the entry's description (pattern loop, per-symbol), not from git history.
2. **Un-awaited I8C resubscribe.** `exchanges/kraken/kraken-websocket-adapter.ts:863` `void this.i8cResubscribeAllOpenPositions(work).then(() => {` (`.then` with no `.catch`). The callee's own catch absorbs: `exchanges/kraken/kraken-websocket-adapter.ts:3496` `console.error('[I8C-WS-RESUBSCRIBE][ERROR] Failed to resubscribe:', error);`, log-only. The periodic audit (`I8C_AUDIT_INTERVAL_MS`, stale threshold) is the repair path; the constant values were not re-read.
3. **B3b queue fire-and-forget.** `services/signal-orchestrator.ts:1793` `readyToBuyService.queueSQESignal(sqeSignalInput).catch(err => {`, then `services/signal-orchestrator.ts:1795` `readyToBuyService.recordQueueFailure(rawSignal.symbol, strategyId, err);`. `recordQueueFailure` (`core/rtb/ready_to_buy_service.ts:588-600`) increments an in-memory `queueFailureCount` and logs `[RTB_QUEUE_DROP][CRITICAL]`. Its getter `getQueueFailureStats()` (`:603`) has **no caller** in `server/` or `client/src` (grep), so counted here as LOG-ONLY. `observeEntryGateEvaluation(..., 'rtb_error')` also fires; whether that evidence is durable or read was not settled.
4. **Open-position-count fetch.** `services/active-execution-engine.ts:9379` `const _gateOpenPositions = await storage.getActiveOpenPositions(this.mode);` / `services/active-execution-engine.ts:9382` `console.warn(`[B-5][Paper] open-position count fetch failed (slot gate skips this signal): ${countErr instanceof Error ? countErr.message : countErr}`);`. Log-only; `_sameClassCount` stays `undefined` and is passed to `evaluateAmrGates` (`site: 'execution_entry'`).

## (1) Contract throws and the nearest absorbing catch
Of 162 candidates, **112 have at least one absorbing catch** on a traced non-route path (108 by the walk, plus 4 completed by hand: `exploration-lane.ts:148,152` and `active-execution-engine.ts:1156,1161`). **50 have none found**: they surface at boot or module load (`b72-warmup` x11, rethrown at `index.ts:316`; boot asserts for book_state / level_build; `db.ts`), or are route/script-only (portfolio anchor, guardrail policy, universe loader via `crypto-perp-archiver`), or had no resolvable caller.

| contract family (throw lines) | nearest absorbing catch(es) on decision paths | shape |
|---|---|---|
| MCE hard contract, incl. DBS not propagated (`market-context-engine.ts:1300,1333,1368,1389,1396,1421`) | `signal-orchestrator.ts:2746`, `:3781`; `eval-cycle.ts:417`; `vts-runner.ts:6394` | counted-to-log / log-only / `counters.errors++` / log-only |
| MCE config groups (`market-context-engine.ts:511-1006`) | `:389` first refresh ("will retry"); later refreshes per group "keeping prior cached value" (below `:410`) | log-only |
| module_constants missing row (`module-constants-service.ts:416,455,498,503,525-535`) | very wide: `eval-cycle.ts:612,886,1496`; `signal-orchestrator.ts:676` (refuse `knobs_unreadable`), `:1081` (empty), `:1309` (`_flMin = null`), `:1578` (empty), `:3076` (`_lbKnobs = null`), `:3781`; RTB `:894,:1241,:1408`; `active-execution-engine.ts:1490,:1530,:2749,:3394,:3531,:4643,:4658,:5987,:8251,:8284,:9161,:9509`; `vts-runner.ts:275,1415,1838,5293,6394`; `amr-gates.ts:111,173`; `signal_quality_evaluator.ts:206,366`; `trade-safety.ts:746,825`; `settings-staleness-gate.ts:55`; `strategy-engine.ts:85`; `orb.ts:187,208` | mixed: see (2) |
| SQE weights / static mirror (`module-constants` via `signal_quality_evaluator`) | `signal_quality_evaluator.ts:206` "fall back to static mirror" | counted (`_b79nScoringStaticMirrorFallbackCount++`), substitutes a value |
| entry-window / birth-live (`entry-window.ts:23,50`) | `signal_quality_evaluator.ts:366`; `active-execution-engine.ts:9509`; RTB `:1241,:1408`; `eval-cycle.ts:1496`; `vts-runner.ts:5579,6394` | log + refusal / log-only / counted |
| cost model (`cost-model.ts:90,100,313`) | `signal-orchestrator.ts:1578` (empty), `:2746`, `:3781`; RTB `:894` ("keeping gen-time snapshot"), `:1241`, `:1408`; `active-execution-engine.ts:5987,8251,9161,9509`; `vts-runner.ts:4242,4964,5293,6394` | empty / log-only / counted |
| expectancy geometry (`expectancy.ts:586`) | `active-execution-engine.ts:7391` (rank stamp), `:7488`, `:9509`; RTB `:2525` | log-only / counted |
| level basis (`level-basis.ts:497`) | `signal-orchestrator.ts:2746,3781`; `active-execution-engine.ts:2723,4382`; `vts-runner.ts:3951,4108` (empty), `:6394` | log-only / empty |
| maker-taker (`maker-taker-decision.ts:206,321,326`; `maker-taker-config.ts:65,85`) | `signal-orchestrator.ts:2746,3781`; RTB `:894,:1241`; `eval-cycle.ts:886,1496`; `vts-runner.ts:6394`; `active-execution-engine.ts:9161,9509,4643` | log-only / counted |
| fill economics / entry-gate settings (`fill-economics.ts:130,132,244`; `fill-econ-inputs.ts:38`; `ready_to_buy_service.ts:854,1226`) | RTB `:894,:1241` ("no decision on price this pass"); `active-execution-engine.ts:8251,9509` | log-only / counted |
| fee unpriced (`active-execution-engine.ts:1156,1161`, hand-traced via comment at `:382`) | order-port call sites, e.g. `:5987` (`_countCloseRefusal`, position left OPEN) | counted |
| money held (`guardrail-settings.ts:169-224`) | `signal-orchestrator.ts:2777` (whole market-eval pass); `active-execution-engine.ts:1981,7088,9161,9509`; `trade-safety.ts:825`; `active-dispatch.ts:298` | log-only / counted / returns |
| exit trigger (`exit-trigger.ts:81`) | `active-execution-engine.ts:4722` (per-position), `vts-runner.ts:5624,6488,6513` | log-only |
| exit/TEC (`trailing-exit-controller.ts:431,455,1487`) | `trailing-exit-controller.ts:317` (.catch), `:1546` | log + status map |
| AMR mode / gates (`amr-weather-report.ts:144`; `amr-gates.ts:75,83`) | `amr-gates.ts:111` returns `{ allowed: true, ... executed: 'skipped' }` with no log; `:173` log, blocks only when enforcing | SILENT / log-only |
| per-underlying cap (`per-underlying-cap.ts:125,128`) | `signal-orchestrator.ts:1542`; `vts-runner.ts:2451` | counted refusal (fail-closed) |
| phase preference weight (`regime-phase.ts:540`) | `signal-orchestrator.ts:1898`; `vts-runner.ts:2935` | log-only, processing continues |
| asset-symbol key refusals (`asset-symbol-key.ts:55-118`) | many, incl. `fx5-scanner.ts:1806`, `cost-cache.ts:95,152`, `price-cache.ts:383,752`, `micro-execution-service.ts:216`, `instrument-alert-keys.ts:63,99` (empty/null) | mixed |
| queue insert refusals (`ready_to_buy_service.ts:2764,2774`) | `signal-orchestrator.ts:1793` | log-only (seed 3) |
| SQE orchestrator contracts (`signal-orchestrator.ts:917,1621`) | `:2746`, `:3781`, `.then` at `:618` | log-only |
| exploration lane counter missing (`exploration-lane.ts:148,152`, hand) | `signal-orchestrator.ts` catch `laneErr` after `:1412` (`EXPLORATION_ERR`, falls through to normal reject) | log-only |
| close/storage transitions (`storage.ts:3639`) | `active-execution-engine.ts:2441,4722,5752`; `active-engine-service.ts:676,1266,1345` | log-only / returns / counted |
| xStock scanner / OHLC (`scanner.ts:819`, `xstock-ohlc-cache.ts:272`) | `scanner.ts:1156` (`diag.errorCount`, exposed in routes); `regime-inputs.ts:161` (returns miss) | counted / silent-with-reason |

## (2) Decision-path catch sites (try-catch, .catch, then-reject)
| class | count |
|---|---|
| LOUD | 41 |
| COUNTED | 41 |
| LOG-ONLY | 402 |
| SILENT | 128 (40 pass a reason/error value or refusal onward; 88 do not) |

Separately, **not classified** (no handler at the site): all-settled 2, async-callback 31, floating 21, void-call 53. An unhandled rejection is caught process-wide by `server/unhandled-rejection-backstop.ts` (installed `index.ts:291`): logs, counts, raises one deduped critical alert, process keeps running. A synchronous throw in a timer callback is not covered by it.

Counters seen read outside the process log: `_dispatchErrors` (`routes.ts:13349`), `diag.errorCount` (routes), `rtbMetricsService` summary (`routes.ts:8683,12134`). Others: per-cycle log lines or memory only, not verified.

Notable substitutions among SILENT: `vts-runner.ts:1427` returns portfolio `1000`, `:1436` returns risk `0.02`; `market-context-engine.ts:1141,1358` set `macroModifierValue = 1.0`; `amr-gates.ts:111` allows.

### COUNTED
| site | function | handler text (comments stripped, truncated) |
|---|---|---|
| `asset_classes/xstock_spot/active-dispatch.ts:298` | dispatchXstockActiveSignal | `{ _dispatchErrors++; console.error('[P19-B4a][C2][DISPATCH_ERR][CRITICAL] ${input.symbol}/` |
| `asset_classes/xstock_spot/eval-cycle.ts:417` | evaluateXstockPairForVTS | `{ counters.errors++; console.warn('[B79.0m.b2][EVAL_MCE_FAIL] ${symbol}: ${mceErr instance` |
| `asset_classes/xstock_spot/eval-cycle.ts:612` | evaluateXstockPairForVTS | `{ counters.errors++; console.warn('[B79.0m.b2][EVAL_DETECT_FAIL] ${symbol}/${strategyKey} ` |
| `asset_classes/xstock_spot/eval-cycle.ts:670` | evaluateXstockPairForVTS | `{ counters.archiveFailures++; }` |
| `asset_classes/xstock_spot/eval-cycle.ts:811` | evaluateXstockPairForVTS | `{ counters.archiveFailures++; }` |
| `asset_classes/xstock_spot/eval-cycle.ts:886` | evaluateXstockPairForVTS | `{ counters.errors++; console.warn('[B79.0m.b2][EVAL_KERNEL_FAIL] ${symbol}/${strategyKey} ` |
| `asset_classes/xstock_spot/eval-cycle.ts:929` | evaluateXstockPairForVTS | `{ counters.archiveFailures++; }` |
| `asset_classes/xstock_spot/eval-cycle.ts:983` | evaluateXstockPairForVTS | `{ counters.archiveFailures++; }` |
| `asset_classes/xstock_spot/eval-cycle.ts:1031` | evaluateXstockPairForVTS | `{ counters.archiveFailures++; }` |
| `asset_classes/xstock_spot/eval-cycle.ts:1086` | evaluateXstockPairForVTS | `{ counters.archiveFailures++; }` |
| `asset_classes/xstock_spot/eval-cycle.ts:1122` | _xRefuseBooking | `{ counters.archiveFailures++; }` |
| `asset_classes/xstock_spot/eval-cycle.ts:1391` | evaluateXstockPairForVTS | `{ counters.archiveFailures++; }` |
| `asset_classes/xstock_spot/eval-cycle.ts:1496` | evaluateXstockPairForVTS | `{ counters.errors++; console.error('[B79.0m.b2][EVAL_PAIR_ERROR] ${symbol}:', err instance` |
| `asset_classes/xstock_spot/scanner.ts:1156` | runCycle | `{ const msg = err instanceof Error ? err.message : String(err); this.diag.lastError = msg;` |
| `asset_classes/xstock_spot/vts-xs-select.ts:48` | selectVtsXstockSide | `{ const k = knobLog[side]; k.missed++; if (nowMs - k.lastMs >= 60_000) { console.error('[8` |
| `core/filters/signal_quality_evaluator.ts:206` | getSQEThresholdsFromConfig | `{ _b79nScoringStaticMirrorFallbackCount++; _b79nScoringStaticMirrorLastFireMs = Date.now()` |
| `core/rtb/ready_to_buy_service.ts:1408` | refreshAndRank | `{ console.error('[T3][SIGNAL_PROCESS_ERROR] signal=${signal.id}:', err); if (_fCls) record` |
| `services/active-engine-service.ts:676` | reconcileIncompleteTrades | `{ console.error('[8.8.3-I3][STOP_FLOW] Error reconciling trade ${trade.id}:', tradeErr); e` |
| `services/active-engine-service.ts:684` | reconcileIncompleteTrades | `{ console.error('[8.8.3-I3][STOP_FLOW] Error in reconcileIncompleteTrades:', err); errors+` |
| `services/active-execution-engine.ts:586` | writePromotionAttemptRow | `{ const decision = row?.decision ?? (outcome === null ? 'REFUSED' : outcome.opened ? 'OPEN` |
| `services/active-execution-engine.ts:3531` | checkOpenPositions | `{ console.error('[P19-B8.5e][EQUITY_MARK] mark_staleness knobs unavailable — xstock mark N` |
| `services/active-execution-engine.ts:4166` | checkOpenPositions | `{ const _reason = classifyEngineRestFailure(krakenError); if (_reason === 'rest_venue_rate` |
| `services/active-execution-engine.ts:4382` | checkOpenPositions | `{ ladderErrors++; console.error('[8a-P1][LADDER_SHADOW_ERROR] ${position.symbol}:', err in` |
| `services/active-execution-engine.ts:5987` | _closePositionBody | `{ const _why = feeErr instanceof Error ? feeErr.message : String(feeErr); console.error('[` |
| `services/active-execution-engine.ts:8251` | executeSimulatedTrade | `{ const why = 'entry_gate_settings_unresolved: ${settingsErr instanceof Error ? settingsEr` |
| `services/active-execution-engine.ts:9161` | executeSimulatedTrade | `{ if (_openedTradeId !== null) { console.error('[OPEN][POST_OPEN_THROW] ${signal.symbol} t` |
| `services/active-execution-engine.ts:9509` | processSignal | `{ console.error('[PaperExecution:${this.mode}] Error processing signal for ${signal.symbol` |
| `services/active-portfolio-manager.ts:532` | forceCloseAllOpenPositionsOnStop | `{ const errorMessage = err instanceof Error ? err.message : String(err); console.error('[E` |
| `services/active-portfolio-manager.ts:809` | closeAllPositions | `{ failed++; console.error('[PaperPortfolio:${this.userId}] Error closing position ${positi` |
| `services/daily-loss-budget.ts:331` | evaluateDailyLossBudgetOnClose | `{ st.killInProgress = false; recordEvalFailure(mode, killErr); await fireAlert( 'critical'` |
| `services/daily-loss-budget.ts:382` | evaluateDailyLossBudgetOnClose | `{ recordEvalFailure(mode, err); }` |
| `services/friction-divergence-evaluator.ts:117` | evaluateDivergenceAtOpen | `{ _evalSkips++; _lastError = 'mirror unavailable: ${mirrorErr?.message ?? mirrorErr}'; ret` |
| `services/friction-divergence-evaluator.ts:198` | evaluateDivergenceAtOpen | `{ _evalErrors++; _lastError = err?.message ?? String(err); console.error('[B8.2][divergenc` |
| `services/market-indicators.ts:454` | getMarketIndicators | `{ recordMceVoteFailure(assetClass, s, error); }` |
| `services/micro-execution-service.ts:163` | updatePrice | `{ this.recordKeyRefusal('updatePrice', String(assetClass), symbol, error); return false; }` |
| `services/micro-execution-service.ts:216` | microCheck | `{ cycleRefusals++; this.recordKeyRefusal('microCheck', String(pair.assetClass), symbol, er` |
| `services/signal-orchestrator.ts:1542` | buildSizedSignalForStrategy | `{ const why = classifyPerUnderlyingCapFailure(err); console.error('[B-SIZING-DEC-RESTORE][` |
| `services/signal-orchestrator.ts:2746` | evaluateMarket | `{ observeEntryGateEvaluation(patternChild, 'evaluation_end', { outcome: 'pattern_error' })` |
| `services/telemetry-aggregator.ts:259` | recordPairTelemetry | `{ this._refusedNoClassCount++; console.warn('[B-SYMBOL-CLASS-IDENTITY][Telemetry][REFUSED]` |
| `services/venue-quiet-alerting.ts:300` | tryResolve | `{ out.failed++; if (!state.failingSince.has(key)) state.failingSince.set(key, nowMs); cons` |
| `shared/asset-classes.ts:851` | safeResolveAssetClass | `{ const msg = err instanceof Error ? err.message : String(err); _classifyFallthroughCount+` |

### SILENT, nothing passed onward
| site | function | handler text (comments stripped, truncated) |
|---|---|---|
| `asset_classes/xstock_spot/book-state-ring-boot.ts:55` | connect | `() => {}` |
| `asset_classes/xstock_spot/book-state-ring-monitor.ts:92` | checkWarning | `{ row = ledger.readAllAlerts().find(alert => alert.dedupe_key === RING_SNAPSHOT_ALERT_KEY ` |
| `asset_classes/xstock_spot/eval-cycle.ts:148` | loadXstockFilterConfigs | `() => null` |
| `asset_classes/xstock_spot/eval-cycle.ts:150` | loadXstockFilterConfigs | `() => null` |
| `asset_classes/xstock_spot/eval-cycle.ts:153` | loadXstockFilterConfigs | `() => null` |
| `asset_classes/xstock_spot/eval-cycle.ts:780` | evaluateXstockPairForVTS | `{ }` |
| `asset_classes/xstock_spot/imf-evaluator.ts:136` | evaluateXstockFamilyIMF | `{ continue; }` |
| `core/cache/cost-cache.ts:95` | keyOf | `{ return null; }` |
| `core/filters/signal_quality_evaluator.ts:647` | evaluateSignalQuality | `() => {}` |
| `core/governance/amr-gates.ts:111` | evaluateAmrGates | `{ return { allowed: true, blocks: [], mode: null, flagState: null, executed: 'skipped' }; ` |
| `core/rtb/ready_to_buy_service.ts:1589` | _maybeArchivePriceShadow | `{ st.rrFloor = { value: null, unresolved: true }; }` |
| `exchanges/kraken/kraken-websocket-adapter.ts:775` | connect | `{ }` |
| `exchanges/kraken/kraken-websocket-adapter.ts:3931` | reconnectWithBackoff | `{ }` |
| `exchanges/kraken/kraken-websocket-adapter.ts:4647` | softResubscribeAll | `{ }` |
| `exchanges/kraken/kraken.ts:798` | getEligiblePairs | `{ }` |
| `exchanges/kraken/obj5-reconnect-host.ts:49` | atomicOutput | `() => {}` |
| `exchanges/kraken/obj5-reconnect-host.ts:61` | createObj5HostRecorder | `{ return; }` |
| `exchanges/kraken/obj5-reconnect-host.ts:75` | createObj5HostRecorder | `() => {}` |
| `exchanges/kraken/obj5-reconnect-host.ts:117` | start | `() => {}` |
| `services/active-engine-service.ts:294` | populateWatchlistAsync | `{ }` |
| `services/active-engine-service.ts:597` | instrumentKeyOrNull | `{ return null; }` |
| `services/active-engine-service.ts:977` | startActiveEngineWith | `{ return []; }` |
| `services/active-execution-engine.ts:1504` | _recordPriceSkip | `{ }` |
| `services/active-execution-engine.ts:1530` | _recordPriceSkip | `{ _verdict = null; }` |
| `services/active-execution-engine.ts:2150` | start | `{ }` |
| `services/active-execution-engine.ts:3328` | checkOpenPositions | `{ const fallback = this._outageFallbackPositions(readErr); if (fallback === null) return; ` |
| `services/active-execution-engine.ts:4961` | isMaxHoldEnabled | `{ return false; }` |
| `services/active-execution-engine.ts:5784` | _recoverOutagePositionsFileAtBoot | `{ }` |
| `services/active-execution-engine.ts:6340` | emitCloseLearningAndArchive | `() => {}` |
| `services/active-execution-engine.ts:7198` | checkRtbPromotion | `{ globalCause = 'guardrail_read'; globalDetail = 'state read threw: ${readErr instanceof E` |
| `services/active-execution-engine.ts:7336` | checkRtbPromotion | `{ this.notePromotionGlobal(passGlobalCauses, restoredGlobal, 'guardrail_read', 'cooldown r` |
| `services/active-execution-engine.ts:7803` | executeSimulatedTrade | `{ observed = typeof stamp; }` |
| `services/active-execution-engine.ts:8605` | executeSimulatedTrade | `{ return null; }` |
| `services/amr-equity-feed.ts:141` | persistState | `{ }` |
| `services/amr-weather-report.ts:480` | computeClassReport | `() => { }` |
| `services/amr-weather-report.ts:495` | writeLedgerRow | `{ wouldDials = null; }` |
| `services/amr-weather-report.ts:618` | getActiveModeForClass | `{ return null; }` |
| `services/execution/book-gap-ring.ts:109` | stats | `{ return { expectedMs: null, samples: 0, excluded: 0 }; }` |
| `services/friction-divergence-evaluator.ts:160` | evaluateDivergenceAtOpen | `{ }` |
| `services/fx5-scanner.ts:145` | isBenchmarkSymbol | `{ return false; }` |
| `services/fx5-scanner.ts:917` | scanMode | `{ }` |
| `services/fx5-scanner.ts:956` | scanMode | `{ }` |
| `services/fx5-scanner.ts:1222` | scanMode | `{ }` |
| `services/fx5-scanner.ts:1580` | scanMode | `() => {}` |
| `services/instrument-alert-keys.ts:63` | instrumentAlertKey | `{ }` |
| `services/instrument-alert-keys.ts:99` | parseInstrumentAlertKey | `{ return null; }` |
| `services/market-context-engine.ts:1141` | computeRegimeInputsOnly | `{ macroModifierValue = 1.0; }` |
| `services/market-context-engine.ts:1358` | computeContext | `{ macroModifierValue = 1.0; }` |
| `services/market-context-engine.ts:1596` | computeContext | `{ }` |
| `services/market-scanner.ts:758` | collectAdaptiveBatch | `{ }` |
| `services/price-cache.ts:207` | skippedTickerMayStateSides | `{ return true; }` |
| `services/rtb-refresh-service.ts:295` | refreshBucket | `() => {}` |
| `services/rtb-refresh-service.ts:306` | refreshBucket | `() => {}` |
| `services/rtb-refresh-service.ts:316` | refreshBucket | `() => {}` |
| `services/signal-orchestrator.ts:1081` | buildSizedSignalForStrategy | `{ }` |
| `services/signal-orchestrator.ts:1138` | buildSizedSignalForStrategy | `{ }` |
| `services/signal-orchestrator.ts:1309` | buildSizedSignalForStrategy | `{ _flMin = null; }` |
| `services/signal-orchestrator.ts:1501` | strategyConstantsVersion | `{ }` |
| `services/signal-orchestrator.ts:1574` | buildSizedSignalForStrategy | `{ }` |
| `services/signal-orchestrator.ts:1578` | buildSizedSignalForStrategy | `{ }` |
| `services/signal-orchestrator.ts:1653` | buildSizedSignalForStrategy | `{ }` |
| `services/signal-orchestrator.ts:2294` | buildSizedSignalForStrategy | `() => {}` |
| `services/signal-orchestrator.ts:3076` | evaluateSymbol | `{ _lbKnobs = null; }` |
| `services/strategy-engine.ts:85` | stampMaxHoldingMs | `{ resolved = undefined; }` |
| `services/trade-safety.ts:731` | affordableNowFrom | `{ return null; }` |
| `services/trading-state-sync.ts:600` | broadcastUserUpdate | `() => []` |
| `services/trading-state-sync.ts:797` | checkLivenessInvariants | `{ }` |
| `services/trading-state-sync.ts:830` | checkLivenessInvariants | `{ }` |
| `services/venue-quiet-alerting.ts:290` | sweepVenueQuiet | `{ continue; }` |
| `services/vts-runner.ts:383` | (module) | `() => { }` |
| `services/vts-runner.ts:434` | persistVtsEvalSnapshot | `{ existing = []; }` |
| `services/vts-runner.ts:1415` | isVtsMaxHoldEnabled | `{ return false; }` |
| `services/vts-runner.ts:1427` | getPortfolioValue | `{ return 1000; }` |
| `services/vts-runner.ts:1436` | getRiskPerTrade | `{ return 0.02; }` |
| `services/vts-runner.ts:1838` | generatePhase10Signal | `{ _lbKnobs = null; }` |
| `services/vts-runner.ts:2014` | generatePhase10Signal | `{ }` |
| `services/vts-runner.ts:2656` | globalRegime | `{ return undefined; }` |
| `services/vts-runner.ts:3951` | resolveOpenVirtualTrades | `{ }` |
| `services/vts-runner.ts:4108` | resolveOpenVirtualTrades | `{ }` |
| `services/vts-runner.ts:5293` | registerOpenVtsTrade | `{ return undefined; }` |
| `services/vts-runner.ts:6162` | runPhase10SimulationCycle | `{ }` |
| `services/vts-runner.ts:6256` | runPhase10SimulationCycle | `{ }` |
| `services/vts-runner.ts:6639` | generateValidationReport | `{}` |
| `services/vts-runner.ts:6763` | getLatestVTSTradesFile | `{ return null; }` |
| `storage.ts:1647` | getTradingSignals | `{ }` |
| `strategies/orb.ts:187` | detectORB | `{ enabled = undefined; }` |
| `strategies/orb.ts:208` | detectORB | `{ return null; }` |
| `shared/asset-classes.ts:869` | safeResolveAssetClass | `{ }` |

### SILENT, a reason/refusal value passed onward
| site | function | handler text (comments stripped, truncated) |
|---|---|---|
| `asset_classes/xstock_spot/book-state-ring-store.ts:306` | validateRingRows | `{ skip('spreads_unparseable'); continue; }` |
| `asset_classes/xstock_spot/book-state-ring-store.ts:393` | restoreFromClaim | `{ return restoreFailed('guard config unreadable: ${err instanceof Error ? err.message : St` |
| `asset_classes/xstock_spot/book-state-ring-store.ts:399` | restoreFromClaim | `{ return restoreFailed('store unreadable: ${err instanceof Error ? err.message : String(er` |
| `asset_classes/xstock_spot/book-state-ring-store.ts:413` | restoreFromClaim | `{ return restoreFailed('restore refused by the tracker: ${err instanceof Error ? err.messa` |
| `asset_classes/xstock_spot/book-state-tracker.ts:682` | assessBookStateNow | `{ return { ok: false, reason: 'knobs_missing', error: err instanceof Error ? err.message :` |
| `asset_classes/xstock_spot/entry-spread-plausibility.ts:62` | resolveEntryYardstick | `{ return { median: null, basis: 'read_failed', n: null, error: err instanceof Error ? err.` |
| `asset_classes/xstock_spot/global-filter.ts:98` | evaluateXstockGlobalFilter | `{ counters.failed_config_missing = 1; return { passed: false, failureReason: 'config_looku` |
| `asset_classes/xstock_spot/pattern-filter.ts:155` | evaluateXstockPatternFilter | `{ counters.failed_config_missing = 1; return { passed: false, failureReason: 'pattern_conf` |
| `core/cache/cost-cache.ts:152` | setCostMetrics | `{ return refuse(String(assetClass), symbol, err instanceof Error ? err.message : String(er` |
| `core/metrics/regime-inputs.ts:161` | computeRefreshRegimeInputs | `{ return { inputs: null, miss: 'mce_context_absent' }; }` |
| `core/rtb/ready_to_buy_service.ts:1636` | logRtbTrace | `{ this.warnDiagnosticWriteFailedOnce('rtb_refresh_trace', err); }` |
| `core/rtb/ready_to_buy_service.ts:2003` | finalizePromotion | `{ return await this._owedDelete(rowId, claim, true, 'opened; delete threw: ${this._err(err` |
| `core/rtb/ready_to_buy_service.ts:2029` | finalizePromotion | `{ return await this._faultPark(rowId, claim, '${verdict}; charge threw: ${this._err(err)}'` |
| `core/rtb/ready_to_buy_service.ts:2051` | _disposeRow | `{ this._memoryPark(rowId, claim.mode, claim.parkMs, '${why}; park threw: ${this._err(err)}` |
| `core/rtb/ready_to_buy_service.ts:2059` | _disposeRow | `{ return await this._owedDelete(rowId, claim, false, '${why}; park_ms OFF; delete threw: $` |
| `core/rtb/ready_to_buy_service.ts:2091` | _owedDelete | `{ dbPark = 'threw: ${this._err(err)}'; }` |
| `core/rtb/ready_to_buy_service.ts:2139` | parkUnclaimed | `{ this._memoryPark(rowId, mode, setting.value, '${why}; park threw: ${this._err(err)}'); r` |
| `core/rtb/ready_to_buy_service.ts:2208` | _promotionSetting | `{ return { kind: 'unreadable', why: 'read threw: ${this._err(err)}' }; }` |
| `core/rtb/ready_to_buy_service.ts:2825` | queueSQESignal | `{ _lookupFailed = true; }` |
| `exchanges/kraken/kraken-websocket-adapter.ts:2697` | auditWebSocketCoverage | `{ pairResolveError = err.message // 'Unknown error resolving pair'; }` |
| `exchanges/kraken/kraken-websocket-adapter.ts:2944` | getI7CoverageMap | `{ pairResolveError = err.message // 'Unknown error'; }` |
| `exchanges/kraken/kraken.ts:873` | getEligiblePairs | `{ exclusionReasons[pair.symbol] = 'History check failed: ${error.message}'; }` |
| `exchanges/kraken/obj5-reconnect-host.ts:105` | poll | `{ if (handled // (error as NodeJS.ErrnoException).code !== 'ENOENT') recorder.localAction(` |
| `markets/kraken-asset-pairs-service.ts:462` | refresh | `{ this.unmappableSymbols.push({ symbol: krakenKey, reason: err instanceof Error ? err.mess` |
| `services/active-engine-service.ts:137` | raiseEngineFlagWriteAlert | `{ readNote = ' The flag could not be confirmed: the re-read failed (${readErr?.message ?? ` |
| `services/active-engine-service.ts:500` | closeStaleRecordAtReferenceBody | `{ _feeWhy = feeErr instanceof Error ? feeErr.message : String(feeErr); }` |
| `services/active-execution-engine.ts:1066` | parseOutagePositionsFile | `{ return { refused: 'not JSON (${e instanceof Error ? e.message : String(e)})' }; }` |
| `services/active-execution-engine.ts:1490` | _recordPriceSkip | `{ _knob = classifyKnobError(knobErr); }` |
| `services/active-execution-engine.ts:3253` | dropPendingMakerOnFlatten | `{ return { success: false, error: error instanceof Error ? error.message : String(error) }` |
| `services/active-execution-engine.ts:7088` | checkRtbPromotion | `{ slotReadFail = 'slot-count read threw: ${slotErr instanceof Error ? slotErr.message : St` |
| `services/active-execution-engine.ts:7599` | executePromotedSignal | `{ const msg = error instanceof Error ? error.message : String(error); return { opened: fal` |
| `services/active-execution-engine.ts:8284` | executeSimulatedTrade | `{ _entryFloorNote = ' floor_unresolved=${JSON.stringify(floorErr instanceof Error ? floorE` |
| `services/execution/venue-validate.ts:152` | validatePaperOrderWithVenue | `{ const c = classifyKrakenValidateError(err); return c.kind === 'rejected' ? { outcome: 'r` |
| `services/market-data/engine-rest-fallback.ts:58` | resolveEngineRestFallback | `{ return { kind: 'skip', reason: classifyEngineRestFailure(error), error }; }` |
| `services/market-volume-cache.ts:110` | getVolume | `{ return this.refuse(String(assetClass), symbol, err instanceof Error ? err.message : Stri` |
| `services/rtb-retirement-ask.ts:88` | readRetirementAsk | `{ return { ok: false, reason: 'read_error:${err instanceof Error ? err.message.slice(0, 80` |
| `services/settings-staleness-gate.ts:55` | readSettingsStaleRefusal | `{ ceilingError = err instanceof Error ? err.message : String(err); }` |
| `services/signal-orchestrator.ts:402` | _birthPriced | `{ return { ok: false, reason: 'ask_read_threw: ${err instanceof Error ? err.message : Stri` |
| `services/signal-orchestrator.ts:676` | buildSizedSignalForStrategy | `{ return _cbRefuse('knobs_unreadable'); }` |
| `services/trailing-exit-controller.ts:1546` | primeTECConfig | `{ failures.push({ cls, err }); tecBootstrap.perClassStatus[cls] = { ready: false, lastWarm` |

### LOG-ONLY (line numbers)
- `asset_classes/xstock_spot/active-dispatch.ts`: 113, 129
- `asset_classes/xstock_spot/book-state-ring-monitor.ts`: 103
- `asset_classes/xstock_spot/book-state-ring-store.ts`: 148, 174, 233, 266, 370
- `asset_classes/xstock_spot/eval-cycle.ts`: 1435
- `asset_classes/xstock_spot/fill-safety-config.ts`: 101
- `asset_classes/xstock_spot/price-liveness.ts`: 132, 233, 242
- `asset_classes/xstock_spot/scanner.ts`: 294, 333, 716, 730, 776
- `asset_classes/xstock_spot/sigma-rate-cache.ts`: 116, 142
- `asset_classes/xstock_spot/universe-service.ts`: 148, 187, 242
- `core/calculations/expectancy.ts`: 507
- `core/filters/signal_quality_evaluator.ts`: 240, 321, 366
- `core/governance/amr-gates.ts`: 173
- `core/metrics/cost-metrics.ts`: 74
- `core/metrics/outcome-feedback-store.ts`: 264, 292
- `core/metrics/regime-inputs.ts`: 269
- `core/metrics/regime-phase.ts`: 213, 314
- `core/rtb/ready_to_buy_service.ts`: 894, 1241, 1492, 1571, 1892, 1924, 2157, 2191, 2274, 2474, 2525, 2675, 2683, 2849, 2946, 3088
- `exchanges/kraken/kraken-websocket-adapter.ts`: 663, 725, 797, 843, 894, 970, 1243, 1284, 1541, 1684, 1733, 1762, 1787, 1903, 1965, 2390, 2779, 3226, 3451, 3495, 3604, 3795, 3907, 4029, 4382, 4456, 4492, 4513, 4543
- `exchanges/kraken/kraken.ts`: 649, 945
- `markets/xstock-grid-refresher.ts`: 123
- `services/active-engine-service.ts`: 96, 171, 204, 314, 363, 449, 466, 522, 711, 727, 936, 1013, 1019, 1050, 1083, 1104, 1110, 1154, 1225, 1266, 1315, 1332, 1345, 1355, 1405, 1429, 1453, 1469, 1534, 1540, 1600, 1626, 1630, 1693, 1707, 1763
- `services/active-execution-engine.ts`: 344, 461, 476, 523, 545, 551, 1478, 1553, 1600, 1634, 1642, 1663, 1690, 1718, 1755, 1850, 1872, 1876, 1981, 2110, 2165, 2197, 2240, 2263, 2283, 2291, 2441, 2503, 2509, 2513, 2561, 2579, 2626, 2723, 2749, 2860, 2965, 2983, 3001, 3069, 3098, 3122, 3162, 3181, 3377, 3394, 3730, 4643, 4658, 4722, 4877, 4912, 5424, 5425, 5619, 5659, 5688, 5752, 5776, 5795, 6413, 6694, 6781, 6804, 6827, 6831, 6871, 7028, 7269, 7299, 7391, 7423, 7431, 7488, 7755, 8454, 8475, 8559, 8670, 8803, 8936, 8954, 8974, 9005, 9018, 9041, 9072, 9365, 9381, 9483
- `services/active-portfolio-manager.ts`: 450, 642, 649
- `services/active-session-reset.ts`: 132, 192, 203, 243, 259, 269, 277, 309
- `services/amr-equity-feed.ts`: 152
- `services/amr-weather-report.ts`: 516, 557, 572, 584
- `services/correlation-skip-recorder.ts`: 110, 129, 143, 150
- `services/daily-loss-budget.ts`: 270, 291
- `services/execution/book-gap-ring.ts`: 93
- `services/execution/close-fill-contract-config.ts`: 98
- `services/execution/depth-gate-config.ts`: 88
- `services/execution/depth-source.ts`: 209, 273
- `services/fx5-scanner.ts`: 566, 581, 586, 591, 613, 623, 693, 860, 1097, 1806
- `services/guardrail-policy.ts`: 425, 444, 466, 467, 489, 507, 555
- `services/guardrail-settings.ts`: 139
- `services/live-pricing-adapter.ts`: 678, 791, 989, 1095, 1148, 1516, 1653
- `services/market-context-engine.ts`: 389, 412, 438
- `services/market-data/volume-classifier.ts`: 109, 132, 275
- `services/market-indicators.ts`: 380, 544
- `services/market-volume-cache.ts`: 175
- `services/micro-execution-service.ts`: 148, 307
- `services/module-constants-service.ts`: 555
- `services/multi-timeframe-scanner.ts`: 163
- `services/paper-no-trigger-clear.ts`: 76, 90, 115, 121
- `services/portfolio-anchor-service.ts`: 249
- `services/price-cache.ts`: 293, 383, 752
- `services/price-discontinuity-detector.ts`: 190
- `services/risk-concentration.ts`: 308, 332, 337
- `services/rtb-metrics-service.ts`: 377, 419
- `services/rtb-refresh-service.ts`: 241, 384
- `services/run-mode-controller.ts`: 89
- `services/session-lifecycle-controller.ts`: 127, 159, 256, 404, 457
- `services/settings-staleness-gate.ts`: 141, 177
- `services/signal-orchestrator.ts`: 122, 464, 473, 490, 507, 569, 577, 1424, 1507, 1606, 1793, 1898, 1965, 2020, 2088, 2222, 2525, 2777, 3351, 3781
- `services/strategy-engine.ts`: 1633
- `services/strategy-features.ts`: 68, 178, 269, 342
- `services/telemetry-aggregator.ts`: 360, 618, 1180, 1271, 1287
- `services/trade-record-restore.ts`: 65, 118
- `services/trade-safety.ts`: 333, 746, 825, 1032, 1050, 1064
- `services/trading-state-sync.ts`: 163, 198, 301, 306, 360, 402, 452, 687, 726, 770, 832
- `services/trailing-exit-controller.ts`: 317, 652, 689, 1320
- `services/vts-runner.ts`: 246, 275, 413, 419, 438, 683, 1246, 1320, 1509, 2451, 2741, 2935, 2992, 3046, 3093, 3286, 3396, 3611, 3643, 3686, 3714, 3831, 4200, 4238, 4242, 4419, 4472, 4655, 4771, 4786, 4795, 4867, 4964, 5010, 5414, 5579, 5624, 5766, 6394, 6488, 6513, 6572, 6673, 6708, 6914
- `services/xstock-ohlc-cache.ts`: 321, 363, 423
- `storage.ts`: 1912, 5202
- `utils/strategyBias.ts`: 126
- `utils/strategyWeights.ts`: 161

### LOUD (line numbers)
- `asset_classes/xstock_spot/active-dispatch.ts`: 278
- `asset_classes/xstock_spot/book-state-ring-boot.ts`: 53, 99
- `core/metrics/outcome-feedback-store.ts`: 212
- `core/metrics/regime-phase.ts`: 161, 178, 264
- `core/rtb/ready_to_buy_service.ts`: 3049
- `core/trading/level-build-config.ts`: 61
- `exchanges/kraken/kraken.ts`: 237, 395, 407
- `markets/kraken-asset-pairs-service.ts`: 484
- `services/active-engine-service.ts`: 1023, 1073, 1099, 1499, 1519, 1719, 1781
- `services/active-execution-engine.ts`: 1160, 2550, 6074, 8326, 9135
- `services/active-session-reset.ts`: 288
- `services/execution/position-close-latch.ts`: 104
- `services/guardrail-policy.ts`: 188
- `services/guardrail-settings.ts`: 222, 273
- `services/live-pricing-adapter.ts`: 1224
- `services/price-cache.ts`: 482, 708, 814
- `services/rtb-refresh-service.ts`: 457
- `services/signal-orchestrator.ts`: 618, 2406
- `services/trade-safety.ts`: 769
- `services/trailing-exit-controller.ts`: 1471
- `storage.ts`: 4432, 5266

### Unclassified async (void / floating / unguarded async / allSettled), line numbers
**all-settled**
- `services/amr-equity-feed.ts`: 260
- `services/live-pricing-adapter.ts`: 614
**async-callback**
- `asset_classes/xstock_spot/availability-aggregator.ts`: 179, 568
- `asset_classes/xstock_spot/book-state-ring-boot.ts`: 86, 102
- `core/rtb/ready_to_buy_service.ts`: 1051
- `exchanges/kraken/kraken-websocket-adapter.ts`: 2381, 3511, 4672
- `services/active-engine-service.ts`: 1520
- `services/active-execution-engine.ts`: 2065, 2338
- `services/active-portfolio-manager.ts`: 236
- `services/execution/exploration-lane.ts`: 82, 129
- `services/live-pricing-adapter.ts`: 468
- `services/micro-execution-service.ts`: 107
- `services/portfolio-anchor-service.ts`: 167
- `services/price-cache.ts`: 378, 745
- `services/signal-orchestrator.ts`: 494
- `services/trading-state-sync.ts`: 545, 552
- `services/vts-runner.ts`: 6495, 6684
- `storage.ts`: 1074, 3369, 3397, 3535, 3600, 3646, 4165
**floating**
- `exchanges/kraken/kraken-websocket-adapter.ts`: 1811, 3280, 3282, 3947, 4609
- `services/active-execution-engine.ts`: 2170, 7725, 8007, 8501, 9113
- `services/guardrail-policy.ts`: 551
- `services/live-pricing-adapter.ts`: 1132
- `services/micro-execution-service.ts`: 96, 267
- `services/signal-orchestrator.ts`: 974
- `services/telemetry-aggregator.ts`: 339
- `storage.ts`: 2616, 2812, 2863, 2897, 2928
**void-call**
- `asset_classes/xstock_spot/book-state-ring-boot.ts`: 55
- `asset_classes/xstock_spot/book-state-ring-store.ts`: 242, 244, 377
- `asset_classes/xstock_spot/eval-cycle.ts`: 1444
- `asset_classes/xstock_spot/sigma-rate-cache.ts`: 112, 133
- `core/metrics/regime-inputs.ts`: 240
- `core/rtb/ready_to_buy_service.ts`: 1558, 2525
- `exchanges/kraken/kraken-websocket-adapter.ts`: 863, 877, 1238, 4354, 4482, 4510
- `exchanges/kraken/obj5-reconnect-host.ts`: 75, 116, 117
- `services/active-engine-service.ts`: 1099, 1519
- `services/active-execution-engine.ts`: 1633, 1870, 2626, 4733, 4734, 4735, 4763, 4866, 5423, 7011, 7497, 8952
- `services/amr-equity-feed.ts`: 283, 284
- `services/amr-weather-report.ts`: 474, 551, 583
- `services/correlation-skip-recorder.ts`: 90, 118, 143
- `services/market-context-engine.ts`: 311, 314, 388
- `services/settings-staleness-gate.ts`: 153
- `services/signal-orchestrator.ts`: 847
- `services/vts-runner.ts`: 383, 4418, 5009, 5615
- `services/xstock-ohlc-cache.ts`: 321, 363, 423

## NON-DECISION swallow-capable sites, count per file
routes.ts 641, index.ts 62, services/passive-archive/ohlc-batch-writer.ts 16, services/passive-archive/recorder-connection.ts 14, services/passive-archive/equity-spot-archiver.ts 9, services/external-macro-feed.ts 9, startup/passive-archive-bootstrap.ts 9, services/data-archive/outcome-corpus-ledger.ts 8, utils/market-events.ts 7, services/passive-archive/ticker-batch-writer.ts 6, services/autonomy-scheduler.ts 6, services/data-archive/refusal-capture.ts 5, services/context-bridge.ts 4, core/observability/active-funnel-tracker.ts 4, services/data-archive/decision-provenance.ts 4, strategies/guard-eval-tracker.ts 3, core/observability/entry-gate-evidence.ts 3, services/passive-archive/crypto-spot-archiver.ts 3, services/active-engine-heartbeat.ts 3, services/system-alerts.ts 2, services/passive-archive/universe-loader.ts 2, services/data-archive/signal-eval-archiver.ts 2, startup/trading-bootstrap.ts 2, lib/event-bus.ts 1, services/mode-registry.ts 1, startup/fx5-scanner-bootstrap.ts 1
