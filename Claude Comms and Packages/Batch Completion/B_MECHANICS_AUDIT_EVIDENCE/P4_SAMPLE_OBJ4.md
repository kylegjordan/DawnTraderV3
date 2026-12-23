# P-4 sample — OBJ-4 catch census and triage

- Table under test: `OBJ4_CATCH_TRIAGE_PIN.md` (helper's lead). Pin: `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`, read from the clean `pin101m` checkout.
- Reader: a second helper, not the table's author. All paths below are under `server/` unless stated.
- Question per row: is the TABLE ROW accurate? No judgment on whether any handler or behavior is right.

## Rule as applied
- Systematic draw: k = floor(size / target), rows 1, 1+k, ... up to the target. A stratum at or under target is read in full.
- Acceptance (pre-audit §3.2): 0 errors stands; 1 patch and widen to 2x; 2 or more, re-run in full by another method.
- **No stratum had exactly 1 error, so nothing was widened.**

## Populations (re-derived)
- Every `throw` statement in `hopmap-files.txt` files (own TypeScript parse): **339**. The helper's selection filter, reproduced only to subtract its set: **162**. Not selected: **177**.
- CLEARED: 162 minus 108 that the helper's saved trace marks absorbed, minus 4 hand-completed rows (`exploration-lane.ts:148,152`, `active-execution-engine.ts:1156,1161`) = **50**. The table gives only families, not the 50 rows, so "table order" does not exist; order used is `hopmap-files.txt` order, then line. The 50 set rests on the helper's trace output (`throwtrace.json` in the session scratchpad).
- Triage: table list order. LOUD 41 (k=13), COUNTED 41 (k=13), LOG-ONLY 402 (k=134), SILENT 128 = 88 + 40 (k=42).

## Stratum 1 — CLEARED (size 50, k=5, drawn 10): 2 errors, RE-RUN IN FULL
"Absorbing" here means a non-route, non-script catch, matching the table's declared "route/script-only" category. Route and script catches are noted per row; under a stricter "any catch anywhere" reading, rows 1, 21 and 36 would be errors too.

| row | throw | verdict | evidence |
|---|---|---|---|
| 1 | `asset_classes/xstock_spot/availability-aggregator.ts:390` | OK (script-caught; helper's walk missed that catch) | Callers are `services/xstock-ohlc-cache.ts:410` (`getAvailabilityDataBatch`, reached only by `getAvailabilityData:439`, no caller) and `:456` (`prewarmAvailabilitySnapshot`). The latter is bound at `scripts/b-new-34b-prewarm-snapshot.ts:444` and called at `:484` inside `} catch (err) {` `:495` `symbolErrors++; console.warn(...)`. Script only. |
| 6 | `core/metrics/outcome-feedback-store.ts:217` | OK | `throw new Error(` inside the load catch `:212`; constructor `:121` `this.loadFromDisk();`; singleton `:431`. Statically imported: `index.ts` -> `routes.ts` -> `trading-engine.ts` -> `signal-orchestrator.ts` -> store. Module load, no catch. |
| 11 | `db.ts:10` | OK | `throw new Error("DATABASE_URL must be set...` at module top; `index.ts` -> `routes.ts` -> `db.ts` static. |
| 16 | `services/asset-class-instances.ts:272` | OK | `getAssetClassInstances` (`:253`) has no caller in `server/`, `shared/` or `scripts/` (grep, tests excluded); the other hits are comments. |
| 21 | `services/guardrail-policy.ts:214` | OK (route-caught) | `throw new Error('Coherency rules not loaded');`; only caller `routes.ts:1548` `guardrailPolicy.validate(validationPayload)`, route catch `routes.ts:1650`. |
| 26 | `services/passive-archive/universe-loader.ts:474` | **ERROR** | `loadCryptoPerpUniverse` -> `recomputeCryptoPerpUniverse` (`universe-loader.ts:717`) is passed as `loadUniverse` (`crypto-perp-archiver.ts:30`), awaited at `kraken-futures-archiver.ts:244` `this.symbols = await this.cfg.loadUniverse();` from `start()`, called via `startup/passive-archive-bootstrap.ts:308` `startCryptoPerpArchiver().catch(err => {` `:309` `console.error('[B74][bootstrap] crypto-perp archiver failed to start:', ...)`, no rethrow. Boot reaches the bootstrap at `index.ts:1261`. |
| 31 | `services/passive-archive/universe-loader.ts:584` | **ERROR** | Same chain; `.catch` at `passive-archive-bootstrap.ts:308-310` absorbs. |
| 36 | `services/portfolio-anchor-service.ts:163` | OK (script-only) | Fires only for `measurement_override`; the one caller passing it is `scripts/paper-reset-3000.ts:266`, whose top `main().catch` `:355` logs and `process.exit(1)`. |
| 41 | `startup/b72-warmup.ts:348` | OK | `index.ts:312` `withBootRetry(... warmModuleConstantsForSyncCallers())` (`startup/db-boot-wait.ts:114` rethrows non-connection errors), `index.ts:316` `throw b72Err;`, boot terminal `index.ts:1792` `.catch(handleBootFailure)` (exits). |
| 46 | `startup/b72-warmup.ts:401` | OK | Same path as row 41. |

Also seen, not counted: the table's note "route/script-only (... universe loader via `crypto-perp-archiver`)" is what rows 26 and 31 contradict. Other `universe-loader.ts` rows in the 50 share this chain and should be re-read in the re-run.

## Stratum 2 — UNREACHED (size 177, k=17, drawn 10): 6 errors, RE-RUN IN FULL
| row | throw | code text | verdict |
|---|---|---|---|
| 1 | `asset_classes/xstock_spot/active-dispatch.ts:234` | `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`)` | **ERROR** — missed invariant refusal |
| 18 | `asset_classes/xstock_spot/availability-aggregator.ts:591` | `[B-XSTOCK-BAR-AVAILABILITY] expected one manifest read observation, received ${observations.length}` (`:590` `length !== 1`) | **ERROR** — missed invariant |
| 35 | `core/metrics/calibration-epoch.ts:68` | `[ITEM4][calibration-epoch] no valid (whole-number, >= 1) epoch row ... No fallback (fail-hard by design).` | **ERROR** — missed DB-governed value absent |
| 52 | `exchanges/kraken/kraken.ts:551` | `SAFETY BLOCK: Leverage trading is prohibited.` | **ERROR** — missed deliberate refusal |
| 69 | `routes.ts:21680` | `Portfolio state not found for ${mode} mode` | Not counted: a missing-input throw, but the table declares `routes.ts` excluded. Counting it would make 7. |
| 86 | `services/active-position-sizing.ts:353` | `Invalid paper portfolio value: ${balance}. Cannot size positions.` | **ERROR** — missed refusal (its sibling `:346` was selected) |
| 103 | `services/autonomy-scheduler.ts:568` | `throw error;` (rethrow in catch `:566`) | OK — not a contract throw |
| 120 | `services/context-bridge.ts:220` | `throw error;` (send retries exhausted) | OK — rethrow |
| 137 | `services/price-cache.ts:483` | `if (!(err instanceof AssetSymbolKeyRefusal)) throw err;` | OK — rethrow |
| 154 | `services/trailing-exit-controller.ts:361` | `throw new Error(msg);` where `msg` = `[TEC_STALE_FAIL_CLOSED] ... Refusing to honor a stale kill-switch snapshot.` | **ERROR** — missed fail-closed refusal (message held in a variable) |

## Stratum 3 — triage classes
Definitions applied: LOUD = raises an alert or paged critical surface, or rethrows to one. The table's heuristic instead marks any `throw` in the handler LOUD; all three LOUD errors come from that difference.

### LOUD (drawn 3): 3 errors, RE-RUN IN FULL
| row | site | hand class | evidence |
|---|---|---|---|
| 1 | `asset_classes/xstock_spot/active-dispatch.ts:278` | **ERROR: LOG-ONLY** | `if (!(e instanceof MoneyHeldUnavailable)) throw e;` `:280` `console.warn(...XSTOCK_DISPATCH_REFUSED...); return;`. The rethrown branch goes to `:298-301` (`_dispatchErrors++` + console), not an alert. |
| 14 | `services/active-engine-service.ts:1023` | **ERROR: not LOUD** (log + rethrow) | `console.error('[ENGINE_ERROR] Manager start failed:'...)` `:1025` `throw new Error(...)`; next catches `:1073` (rollback, `throw error` `:1088`) and `:1110` (returns `success: false`). No `addAlert` on this path. |
| 27 | `services/execution/position-close-latch.ts:104` | **ERROR: not LOUD** (rethrow to a log) | `this.exclusiveWaiting--; this.wakeAll(); throw error;`; via `withModeExclusive` -> `storage.ts:5266-5268` -> `active-session-reset.ts:288-290` -> `:309-318` `console.error` + result returned (route answers 409/500). No alert. |

### COUNTED (drawn 3): 0 errors
| row | site | verdict and reader |
|---|---|---|
| 1 | `active-dispatch.ts:298` | OK — `_dispatchErrors++` (`:300`), read by `getXstockActiveDispatchStats` (`:64`) at `routes.ts:13349`. |
| 14 | `asset_classes/xstock_spot/scanner.ts:1156` | OK — `this.diag.errorCount += 1` (`:1160`), read at `routes.ts:7893`. |
| 27 | `services/active-execution-engine.ts:9509` | OK — `:9514` `rtbMetricsService.recordOpenFailed(...)` (`rtb-metrics-service.ts:245` `openFailedTotal++`), read via `getSummary()` at `routes.ts:8683`. Note: counts only `if (i3.attempted)`; a pre-attempt throw is log-only. |

### LOG-ONLY (drawn 3): 0 errors
| row | site | evidence |
|---|---|---|
| 1 | `active-dispatch.ts:113` | OK — `console.error(... failed to raise cold-tick alert ...)` only. |
| 135 | `active-execution-engine.ts:1872` | OK — `.catch((err: any) => console.error('[DailyLossBudget] hook dispatch error:', ...))`. |
| 269 | `services/market-volume-cache.ts:175` | OK — `console.error(...)` `:177` `return this.setVolume(key, 0);` (no counter, no alert). |

### SILENT (drawn 3): 0 errors
| row | site | evidence |
|---|---|---|
| 1 | `asset_classes/xstock_spot/book-state-ring-boot.ts:55` | OK — `void pending.then(client => client.release(true), () => {});` |
| 43 | `services/fx5-scanner.ts:1222` | OK — `} catch { /* leave at 0 */ }` |
| 85 | `storage.ts:1647` | OK — `} catch (error) { // Non-critical, continue with query }` |

## Result
| stratum | drawn | errors | result |
|---|---|---|---|
| CLEARED | 10 | 2 | re-run in full |
| UNREACHED | 10 | 6 | re-run in full |
| LOUD | 3 | 3 | re-run in full |
| COUNTED | 3 | 0 | stands |
| LOG-ONLY | 3 | 0 | stands |
| SILENT | 3 | 0 | stands |

Limits: caller walks used the helper's saved trace as a lead, then grep and reading; a dynamic or callback edge missed by both is possible. Zero errors on three rows is weak evidence for a list of 402.
