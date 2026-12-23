# P-4 sample — OBJ-4 UNREACHED re-run (`OBJ4_RERUN_UNREACHED_PIN.md`)

Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded` (`pin101m` checkout, HEAD confirmed). Rule: pre-audit §3.2. Reader: a checker that did not write the table. Method: file reads and grep only; no TypeScript program walk. Paths are under `server/` unless they start with `scripts/`.

## Stratum 1 — CONTRACT (96 rows; k = floor(96/12) = 8; rows 1,10,18,27,40,52,63,86,135,149,160,168)

| row | throw | result | re-read |
|---|---|---|---|
| 1 | asset_classes/xstock_spot/active-dispatch.ts:234 | CORRECT | `throw new Error(\`predictiveConfidence ... out of [0,1]` inside `try` at :171; `catch` :298 does `_dispatchErrors++` and `console.error`. Caller eval-cycle.ts:1444 `void dispatchXstockActiveSignal({`. |
| 10 | asset_classes/xstock_spot/availability-aggregator.ts:384 | **ERROR** (entry point is not one; verdict) | The catch the row cites (scripts/b-new-34b-prewarm-snapshot.ts, bind :444, call :484) is inside `runAvailabilityPrewarm` (:397). `git grep runAvailabilityPrewarm` excluding tests and `.md` returns only its definition and its own error strings. The CLI `main()` calls `runPrewarm` (legacy aggregation), as does services/session-lifecycle-controller.ts:148-149. The only other route, xstock-ohlc-cache.ts:456 inside `prewarmAvailabilitySnapshot` (:448), is bound only by that uncalled function. The hot path :410 has no caller, as the row says. By the table's own method this is NOT ABSORBED (no caller found). |
| 18 | availability-aggregator.ts:591 | CORRECT | `persistSettledXstockWindowManifest` (:515) is called only at :646 in `buildEligibleXstockWindowEvidence` (:624), which has no non-test caller. NOT ABSORBED. |
| 27 | asset_classes/xstock_spot/book-state-ring-boot.ts:94 | CORRECT | boot.ts `if (!attemptedCommit) throw error;`; book-state-ring-store.ts:398-400 `catch (err) { return restoreFailed(...)` (warns and raises an alert, :375-379). Caller index.ts:603. |
| 40 | exchanges/kraken/kraken-websocket-adapter.ts:350 | CORRECT | `:494 precisionReader = readAssetPairsPrecision`; called :4379 (catch :4382) and :4539 (catch :4543). No other reference found. |
| 52 | exchanges/kraken/kraken.ts:551 | **ERROR** (a listed catch sits on a chain with no caller) | Verdict ABSORBED holds through trading-engine.ts:290 (processSignal) and routes.ts:4646 `engine.closeTrade`. But the listed `trading-engine.ts:705` is in `checkTradeExitConditions`, reached only from `monitorActiveTrades` (:677/:684), which a repo-wide grep of ts/js/mjs/tsx shows has no caller; the row does not say so. The trailing `routes.ts:5173` is also guarded by `engine?.buildTrade` (:5164); no `buildTrade` definition was found in `server/`. The weakest of the three errors. |
| 63 | routes.ts:148 | CORRECT | `issueTokens` (:146) called at :978 (catch :994, log + 500) and :1036 (catch :1043, 401 response). |
| 86 | services/active-position-sizing.ts:353 | CORRECT | `validateActivePortfolioValue` is only imported (active-execution-engine.ts:300); no call found. |
| 135 | services/per-underlying-cap.ts:140 | CORRECT | signal-orchestrator.ts:1531 call, catch logs, counts, `return null`; vts-runner.ts:2445 call, catch logs, sets null reason, `return null`. |
| 149 | services/tec-evaluator.ts:274 | CORRECT | `resolveSentinelLane` called :404 and :641; vts-runner.ts:4125 (catch :4242), :4936 (catch :4964); active-execution-engine.ts:5074/:5156 are inside `checkExitConditions` (:4966), called at :4445 under catch :4722. |
| 160 | services/vts-runner.ts:4220 | **ERROR** (wrong description of the catch) | Row says `(log,alert)`. The body at :4238-4240 is `catch (alertErr) { console.error(\`... addAlert failed for ...\`, alertErr); }`. It logs only and raises no alert. |
| 168 | storage.ts:4198 | **ERROR** (missed server caller; wrong verdict) | Row says `NOT ABSORBED ... script only`. routes.ts:12477 `apiRouter.post('/active-engine/positions/:id/restore-record'` imports and calls `restoreOpenTradeRecord` (:12480-12481), which calls `storage.restoreOpenTradeRecordForPosition` (services/trade-record-restore.ts:101). `catch` routes.ts:12484 logs and returns HTTP 500. Verdict should be ABSORBED. |

**Stratum 1: drawn 12, errors 4 (rows 10, 52, 160, 168; 3 without row 52). Acceptance row fired: "2 or more at the original size". The stratum fails: re-run in full by another method; its counts may not be quoted.** No widening applies.

## Stratum 2 — OTHER (81 rows; k = floor(81/6) = 13; first six draws: rows 2,60,80,98,111,126)

Class check only.

| row | throw | result | re-read |
|---|---|---|---|
| 2 | asset_classes/xstock_spot/active-dispatch.ts:279 | CORRECT | `if (!(e instanceof MoneyHeldUnavailable)) throw e;` |
| 60 | markets/kraken-asset-pairs-service.ts:486 | CORRECT | `catch (error) { console.error(...); throw error;` |
| 80 | services/active-execution-engine.ts:6075 | CORRECT | `if (!(feeErr instanceof FeeUnpricedError)) throw feeErr;` |
| 98 | services/autonomy-scheduler.ts:342 | CORRECT | catch, log, `throw error;` |
| 111 | services/autonomy-scheduler.ts:911 | CORRECT | catch, log, `throw error;` |
| 126 | services/live-pricing-adapter.ts:1225 | CORRECT | `if (!(err instanceof AssetSymbolKeyRefusal)) throw err;` |

**Stratum 2: drawn 6, errors 0. Acceptance row fired: "0 errors". The stratum stands** (for the class column only).

## Row 150 (UNSETTLED), outside the draw — `services/telemetry-aggregator.ts:163`

- Settled: a grep of `server/` (tests excluded) finds four construction sites, each passing a literal: telemetry-aggregator.ts:1295 `'crypto_spot'`; asset-class-instances.ts:147 `'xstock_spot'`, :170 `'xstock_perp'`, :186 `'crypto_perp'`. The guard is `!isValidAssetClass(scanClass)` (:162), a registry own-property test (shared/asset-classes.ts:162).
- Also: the row's caller list covers only `getTelemetryAggregator`. The three constructions in asset-class-instances.ts (bootstrap functions, :142/:169/:185) are separate paths to the constructor that it does not list.
- Not settled here: the catch or lack of one on each path to the four constructions (market-indicators.ts:439 callers, adaptive-scan-manager.ts:369 via market-scanner.ts:584, the asset-class-instances getters).

## Seen outside the draw (not counted, NOT RE-READ row by row)

The catch cited for row 10 is also cited by the other rows that name `b-new-34b-prewarm-snapshot.ts:444` (list from grep, below). The re-run should re-check each. Rows carrying `alert` as a catch action are pattern-matched (the table's method, line 9) and row 160 shows that match can be wrong.

Rows citing the prewarm script: 3,4,5,6,7,8,9,10,11,162
Rows with an `alert` action: 38,160
