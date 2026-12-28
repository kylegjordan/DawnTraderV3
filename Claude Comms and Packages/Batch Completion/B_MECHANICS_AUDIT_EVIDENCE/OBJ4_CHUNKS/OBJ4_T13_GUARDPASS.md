# B-MECHANICS-AUDIT OBJ-4: the T1-T3 guard pass (remediation outside the P-4 sample)

Registered before it started at `1b44be174` (`OBJ4_PREREG_AND_REACH.md` §5), with the scope Langston set (`1585385943928676553`). **Its results move the P-4 widening count in neither direction.**

**Population.** The 33 T1-T3 rows whose settled verdict asserts the throw can fire (30 ABSORBED, 3 NOT ABSORBED). The 24 UNREACHED-ASSERTED rows are excluded for the reason the prereg gives.

**Reader.** One claim-only reader. It was given the 33 sites, the brief (with both 13:39Z additions) and the pin; not the settled records. It was told to ask the guard question of every row and to follow every script leg to its exit code. Its table is appended below, unedited.

**Pin.** `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`, clean checkout (the reader recorded HEAD and an empty `git status --porcelain`).

## Result

- **24 agree with the record.** The three NOT ABSORBED rows (U38, U61, U62) and 21 ABSORBED rows. No script leg with a non-zero exit was found, so no row moved to PARTIAL.
- **9 disagree, and OLD re-derived all 9 at the pin: the record was wrong on all 9.** Each was settled ABSORBED and is `UNREACHED-ASSERTED / guard-unreachable`. The catch the record named is real and live for other throws on the same path; it is never reached by this throw, because every caller fixes the value the guard tests.

| id | file:line | the fixed value, and where it is fixed (re-derived by OLD) |
|---|---|---|
| U1 | `asset_classes/xstock_spot/active-dispatch.ts:234` | `predictiveConfidence` in [0,1]. Sole non-test caller `eval-cycle.ts:1444` passes the const from `getPredictiveConfidence` (`:712`). That returns 0.5 when there is no cell (`score-calculator.ts:227`) or `Math.min(Math.max(sigmoid(...),0),1)` (`:233`); the win rate feeding it is `m.wins / (m.total \|\| 1)` over integer counts (`vts-telemetry.ts:157-159`, `:233`), so it cannot be NaN. 1 hop. |
| U32 | `core/calculations/level-basis.ts:283` | Every call passes a literal role (`crypto-birth-levels.ts:53`, `:70` ternary of two literals, `:156`, `:166`, `:167`, `:168`); the default arm is a `never` exhaustiveness check. 0 hops. |
| U34 | `core/math/maker-taker-decision.ts:225` | `policy` comes from `resolveFillPolicy` at every caller (`eval-cycle.ts:893`, `ready_to_buy_service.ts:879`, `signal-orchestrator.ts:1259`, `vts-runner.ts:2236`; `fill-economics.ts:268` gets it from `ready_to_buy_service.ts:1227`/`:1234`, its only caller). `resolveFillPolicy` reads `getCachedStringRequired(..., FILL_POLICIES)` (`maker-taker-config.ts:18`, `:83-93`), which throws on a value outside {maker_only, maker_preferred} (`module-constants-service.ts:534-537`). After the `maker_only` arm returns, `maker_preferred` is the only value left. 1 hop (2 via fill-economics). |
| U36 | `core/rtb/ready_to_buy_service.ts:2784` | Sole non-test caller `signal-orchestrator.ts:1793` (`.catch`). The input is a const built at `:1671`, never mutated before the call. Mode and EV come from `_mtPolicyDecision` (const, `:1260`); the not-admitted case returns at `:1261-1298`; the admitted arms return only `'maker'` or `'taker'` with an EV checked finite (`maker-taker-decision.ts:209-221`, `:227-246`). Policy is `resolveFillPolicy` (`:1259`), as U34. 1 hop. |
| U52 | `exchanges/kraken/kraken.ts:551` | No call site sets `leverage`: `venue-validate.ts:148` (an object literal without it, passed through `active-execution-engine.ts:8201`); `trading-engine.ts:327`, `:542`, `:554`, `:633` (no `leverage` or `oflags` key in any of the four literals). The other references are the interface (`venue-validate.ts:110`) and a comment. 0-1 hops. |
| U53 | `exchanges/kraken/kraken.ts:556` | No call site sets `oflags` (same five calls). 0-1 hops. |
| U83 | `services/active-portfolio-manager.ts:198` | The throw sits in the `mode !== 'paper'` branch. `this.mode` is set only in the constructor (`:91`), and the three constructions pass `'paper'`: `active-engine-service.ts:864` and `:948` use `const mode = 'paper'` (`:778`, no other `mode` binding in that scope), `:1715` a literal. 1 hop. |
| U84 | `services/active-portfolio-manager.ts:677` | `startingCapital` is `await this.getStartingCapitalOrThrow()` (`:671`), which returns the anchor balance only after `!(anchorState.balance > 0)` has thrown for anything else (`:826-833`). Nothing reassigns it before `:676`. 0 hops beyond that helper. |
| U85 | `services/active-portfolio-manager.ts:838` | Sole call `:730` (`checkPortfolioHealth`), value from the same helper at `:727`. `strategy-analytics.ts:191` is a different private method of the same name. 1 hop. |

**Losing readings kept.** Each corrected cell keeps the old verdict in the row (`was ABSORBED`), and the 12:49Z counts stay above the new counts.

REVIEWER: claim-only (33 sites + brief, no record) · the guard question and the script-exit question on every row · 24 agree, 9 disagree, record wrong on all 9 · re-derived y (all 9 at the pin by OLD)

## Corrected counts (counted row by row from the settled files, not by column position)

| chunk | ABSORBED | PARTIAL | NOT ABSORBED | UNREACHED-ASSERTED |
|---|---|---|---|---|
| T1 | 1 -> 0 | 0 | 0 | 18 -> 19 (+U1) |
| T2 | 15 -> 12 | 0 | 1 | 3 -> 6 (+U32, U34, U36) |
| T3 | 14 -> 9 | 0 | 2 | 3 -> 8 (+U52, U53, U83, U84, U85) |

These are working figures for the three files. Per Langston, no OBJ-4 count is published at Step 10/11 except from one normalised enumeration.

## Residual, stated as thin

This pass asked one question exhaustively. The rest of the T1-T3 record (the paths, the absorber kinds, the non-guard verdicts) rests on the six rows the P-4 sample third-read (U15, U10, U47, U26, U65, U68), all of which matched. Six rows is thin, and it is reported as thin, not as a clean bill.

Together with the T4+T5 re-read (`OBJ4_T45_REREAD.md`), 20 of the 71 rows read in the two passes (33 in T1-T3, all 38 in T4-T5) were guard-unreachable, and the record had every one of the 20 as firing.

## The reader's table, unedited

# Reader A blind pass, 33 rows

Pin checkout: scratchpad\pin101m. `git rev-parse HEAD` = 8c8b46bf6ca88ab29d0cc719d508b5a646192ded. `git status --porcelain` empty (clean) at start and before writing.
Method: grep and file reads only. Paths are under `server/` unless they start with `scripts/`.

Counts: ABSORBED 21; NOT ABSORBED 3; UNREACHED-ASSERTED / guard-unreachable 9; PARTIAL 0. Total 33.

## Shared leg sets (Kraken rows U41, U42, U44, U47, U49)

All in `exchanges/kraken/kraken.ts` (`services/kraken.ts` is an `export *` shim).

**K-hops.** checkMaintenanceMode called :179 (makePublicRequest), :199 (makePrivateRequest); checkRateLimitLockout :200. makePublicRequest called :245 getServerTime, :249 getAssetInfo, :253 getTradablePairs, :262 getTicker, :300 getOHLCData>fetchBatch, :432 getOrderBook, :438 getRecentTrades. makePrivateRequest called :463, :494, :525, :562, :566. getAssetPairs :257, getTickers :266. fetchBatch called :334, :349, :403 (all awaited).

**K-public.**
- getServerTime: routes.ts:3471 -> catch :3475 warn; services reb-2-14-historical-test.ts:217 -> catch :227.
- Internal: getEligiblePairs :709/:710 <- routes.ts:14518 (catch :14526, route), active-engine-service.ts:256 (catch :314), unified-filter-gateway.ts:152 (catch :183). getPairHistoryDays :636 catch :649. History loop :864 catch :873. calculateProjectedSlippage :916 catch :945.
- getAssetPairs: scripts/audit_friction_balance.ts:63 (catch :87 simulated data; exit 0), scripts/audit_symbol_normalization.ts:77 (catch :80; exit 0), scripts/diagnostic-11.4G.ts:86 (catch :91; exit 0), services/asset-capabilities.ts:67 (catch :151 rethrows -> routes.ts:18131 catch :18133 route; asset-capabilities.ts:234 `.catch` logs).
- getOrderBook: cost-metrics.ts:60 (catch :74), scripts/audit_friction_balance.ts:70 (catch :79).
- getTicker: kraken-data-documenter.ts:181 (catch :195; callers routes.ts:20627 catch :20651, scripts/generate-kraken-docs.ts, exit 0), routes.ts:4790 (catch :4792), scripts/diagnostic-11.4G-2.ts:51 (catch :64; process.exit(0) :269), active-execution-engine.ts:4105 (-> market-data/engine-rest-fallback.ts:57 catch :58), active-portfolio-manager.ts:610 (catch :642), active-scan-diagnostic.ts:120 (<- routes.ts:2440 catch :2510, :13263 catch :13276), :393 (<- :310 catch :319), volume-classifier.ts:120 (catch :132), market-scanner.ts:552 (<- fx5-scanner.ts:821, reached via :581/:586 `.catch` and :621 await in try), mini-book-integrity-monitor.ts:174 (catch :223), price-cache.ts:379 (catch :383), :746 (catch :752), reb-2-12-test-harness.ts:125 (<- routes.ts:6571 catch :6577, :6596 catch :6602), reb-2-14 :132 (<- routes.ts:6623 catch :6626, :6674 catch :6698), reb-2-15 :252 (<- :153 catch :170; routes.ts:6648/:6678), strategy-features.ts:134 (catch :178), trading-engine.ts:609 (closeTrade; callers trading-engine.ts:703 catch, routes.ts:4646 route catch), :711 (<- :690 catch).
- getOHLCData: routes.ts:14622 (catch :14671), scripts/diagnostic-11.4G.ts:62 (catch :73), active-execution-engine.ts:2144 (catch :2150), active-scan-diagnostic.ts:424 (<- :310), historic-signal-generator.ts:133 (catch :209), multi-timeframe-scanner.ts:142 (catch :163), ohlc-cache.ts:91/:103 (no catch there; ohlcCache callers: pair-correlation.ts:116 <- eval-cycle.ts:1412 try, signal-orchestrator.ts:1995 catch :2020, vts-runner.ts:3021 catch :3046; regime-inputs.ts:149 catch :161; exit-strategy-replay-service.ts:188 <- vts-service.ts:1168 `.catch`; fx5-scanner.ts:895 catch :917, :935 catch :956; market-scanner.ts:733 catch :758; signal-orchestrator.ts:2060 catch :2088, :2556 catch :2746, :2808 catch :3781; vts-runner.ts:1485 catch :1509, :3066 catch :3093, :5754 catch :5766), reb-2-12 :340 (catch :351), reb-2-14 :256 (catch :395), :488 (catch :501), risk-concentration.ts:302 (catch :308), stage-b-validator.ts:102 (catch :112), :245 (catch :381), strategy-features.ts:331 (catch :342).
- getAssetInfo, getTickers: no callers found. getRecentTrades in vts-service is a different object.

**K-private.**
- addOrder: active-execution-engine.ts:8201 closure -> services/execution/venue-validate.ts:148 (catch :152 returns outcome); trading-engine.ts:327 (<- :282 catch :290; routes.ts:5168 catch), :542/:554 (catch :572 rethrows -> processSignal catch :290), :633 (closeTrade callers above).
- cancelOrder: trading-engine.ts:583 (catch :585), :619 (:620), :626 (:627).
- getAccountBalance: routes.ts:4202 (catch :4235), :14785 (catch :14792), kraken-mirror-balance.ts:78 (catch :79 rethrows -> routes.ts:10937 catch :10939, :11013 catch :11015; friction-divergence-evaluator.ts:116 catch :117; portfolio-anchor-service.ts:222 <- friction-divergence-evaluator.ts:194 catch :198, evaluator called from active-execution-engine.ts:8966 fire-and-forget), trading-state-sync.ts:280 (catch :301), startup/portfolio-initializer.ts:33 (catch :39 returns; index.ts:733 at boot).
- getOpenOrders, getClosedOrders: no callers found outside kraken.ts.
- One call with no reaching entry: closeTrade via command-router.ts:240; CommandRouter is constructed at routes.ts:117 but processCommand/confirmCommand have no caller found.

## Table

| id | path:line | function | throw (quoted) + guard | kind | paths | verdict | absorber kinds |
|---|---|---|---|---|---|---|---|
| U1 | asset_classes/xstock_spot/active-dispatch.ts:234 | dispatchXstockActiveSignal | `throw new Error(\`predictiveConfidence … out of [0,1] …\`)` if not (>=0 && <=1) | CONTRACT, range check | Sole non-test caller eval-cycle.ts:1444 (`void`). Value is const eval-cycle.ts:712 = getPredictiveConfidence(); core/utils/score-calculator.ts:207-242 returns 0.5 (:227) or a value clamped by Math.min(Math.max(sigmoid,0),1), cached only at :234. 1 hop, const, not rewritten. The catch at active-dispatch.ts:298 is live for other throws, latent only with respect to this site | UNREACHED-ASSERTED / guard-unreachable: predictiveConfidence in [0,1] | — |
| U24 | asset_classes/xstock_spot/book-state-ring-boot.ts:22 | timeLeft | `throw new Error('xStock retained-ring boot deadline expired')` if remaining <= 0 | CONTRACT, deadline | Module-private; called by beforeDeadline, connect, query, transaction (:71), all under claimAndRestoreRings; catch :53 rethrows; catch :98 rethrows if !attemptedCommit, else runs the proof transaction. Sole caller book-state-ring-store.ts:398 `await` in try -> catch :399-400 restoreFailed (warn :375, `void` raise alert, returns 0). restoreFromClaim :389 <- restoreRingsAtBoot :385 <- index.ts:603 `await` in try, boot continues | ABSORBED | boot |
| U26 | same:76 | claimAndRestoreRings>transaction | `…boot transaction did not commit` if command !== 'COMMIT' | CONTRACT | First transaction after commit attempt: boot.ts:98 catch -> proof transaction; its failure or a pre-attempt failure -> book-state-ring-store.ts:399; then as U24 | ABSORBED | boot |
| U27 | same:94 | claimAndRestoreRings work callback | `…boot claim lost to another writer` if typeof generation !== 'string' | CONTRACT | attemptedCommit unset -> boot.ts:99 rethrow -> store.ts:399; then as U24 | ABSORBED | boot |
| U29 | same:109 | claimAndRestoreRings (proof) | `…boot COMMIT could not be proved` if generation or boot_id differ | CONTRACT | -> store.ts:399; then as U24 | ABSORBED | boot |
| U30 | asset_classes/xstock_spot/book-state-tracker.ts:767 | restoreRetainedRings | `restoreRetainedRings is boot-only: …` if _comparators.size > 0 | CONTRACT, ordering invariant | book-state-ring-store.ts:335 applyRestoredRings <- :410 in try, catch :413-415 restoreFailed; same chain to index.ts:603. Guard is module state, not caller-fixed | ABSORBED | boot |
| U32 | core/calculations/level-basis.ts:283 | priceForLevelRole | `unhandled LevelRole …` default arm | CONTRACT, exhaustiveness | All non-test calls in core/trading/crypto-birth-levels.ts :53, :70, :156, :166, :167, :168, each a literal (or ternary of literals). No alias or value references found. 0 hops | UNREACHED-ASSERTED / guard-unreachable: role in {entry_taker, entry_maker_resting, stop} | — |
| U34 | core/math/maker-taker-decision.ts:225 | applyMakerTakerFillPolicy | `unsupported policy …` if policy !== 'maker_preferred' (after the maker_only branch) | CONTRACT, unsupported value | Calls: eval-cycle.ts:894, ready_to_buy_service.ts:880, signal-orchestrator.ts:1260, vts-runner.ts:2237, fill-economics.ts:268 (its caller ready_to_buy_service.ts:1227, policy at :1234). Each value is from resolveFillPolicy (services/maker-taker-config.ts:83-93), allowed list :18, enforced by module-constants-service.ts:534. 1 hop (2 for fill-economics) | UNREACHED-ASSERTED / guard-unreachable: policy in {maker_only, maker_preferred} | — |
| U35 | core/metrics/calibration-epoch.ts:68 | getCalibrationEpoch | `no valid … epoch row …` if not a finite integer >= 1 | CONTRACT, DB value required | active-execution-engine.ts:6764 (try :6729, catch :6781); data-archive/refusal-capture.ts:261 (catch :262); excursion-cron.ts:60 callback -> excursion-job.ts:436 <- :408/:427 <- excursion-cron.ts:57 <- cron-occurrence-runner.ts:861 `await` (catch :868; registered index.ts:117-118); vts-service.ts:1130 (catch :1134); vts-trade-persistence.ts:71 <- insertOpenTrade :189 <- vts-runner.ts:1208 (catch :1246), :2738 (:2741), :5411 (:5414), :5565 (:5579); storage.ts:3366 <- active-execution-engine.ts:8682 (try :8578, catch :9161 returns outcome). All awaited | ABSORBED | in-app |
| U36 | core/rtb/ready_to_buy_service.ts:2784 | queueSQESignal | `[…][SNAPSHOT_INVALID] …` if mode/policy not in set or chosenNetEv not finite | CONTRACT, snapshot invariant | Sole non-test caller signal-orchestrator.ts:1793 (`.catch`). Input built :1671-1783: mode :1706, policy :1707 (resolveFillPolicy :1259), EV :1708; non-admitted return at :1261/:1297; admitted arms set literal mode and finite-checked EV. 1 hop. That `.catch` is live for other throws, latent only here | UNREACHED-ASSERTED / guard-unreachable: mode in {maker,taker}, policy in {maker_only,maker_preferred}, EV finite | — |
| U38 | core/trading/level-build-config.ts:56 | assertLevelBuildKnobsAtBoot | `unexpected name, dimensions or value for …` | CONTRACT, DB config validation | Own catch :61 wraps and rethrows <- startup/b72-warmup.ts:432-433 (no try) in warmModuleConstantsForSyncCallers <- index.ts:312 `await withBootRetry` (startup/db-boot-wait.ts:108-125 rethrows non-connection errors) -> index.ts:313-315 logs and rethrows -> index.ts:1792 `.catch(handleBootFailure)` -> unhandled-rejection-backstop.ts:128-152 exit(1) | NOT ABSORBED | boot exit (1) |
| U40 | exchanges/kraken/kraken-websocket-adapter.ts:350 | readAssetPairsPrecision | `… is not in our pair map — the venue was not asked` | CONTRACT, unknown symbol | Referenced only as field default :494 (precisionReader). Calls :4379 (try, catch :4382 count/warn, retry, confirmBookUntrusted :4390; rereadPrecisionAndJudge is `void` from :4354, catch is inside it) and :4539 (catch :4543; also routes.ts:12958) | ABSORBED | in-app |
| U41 | exchanges/kraken/kraken.ts:102 | checkMaintenanceMode | `Kraken API is disabled during maintenance mode` if env MAINTENANCE_MODE==='true' | CONTRACT, fail-closed | K-hops; K-public and K-private. Env value, not caller-fixed. Script legs exit 0 | ABSORBED | in-app, route, script, boot |
| U42 | same:128 | checkRateLimitLockout | `Kraken API in cooldown mode. Retry in …` if locked and now < lockoutUntil | CONTRACT, lockout | K-hops :200; K-private. Runtime state | ABSORBED | in-app, route, boot |
| U44 | same:203 | makePrivateRequest | `Kraken API credentials not configured` if key or secret empty | CONTRACT, required config | K-private. Value from constructor arg or env | ABSORBED | in-app, route, boot |
| U47 | same:315 | getOHLCData>fetchBatch | `No OHLC data found for pair …` if no pairData or not an array | CONTRACT, response shape | fetchBatch :334 (returns to caller), :349 (catch :395; batch 1 retries :403 and rethrows at :409; later batches break with partial data), then K-public getOHLCData legs plus internal :636, :864 | ABSORBED | in-app, route, script |
| U49 | same:459 | getAccountBalance | `Kraken API in cooldown mode and no cached data available` | CONTRACT, lockout | K-private getAccountBalance legs | ABSORBED | in-app, route, boot |
| U52 | same:551 | addOrder | `SAFETY BLOCK: Leverage trading is prohibited…` if leverage set and != 'none' | CONTRACT, prohibited input | Callers pass object literals with no `leverage`: venue-validate.ts:148 (engine closure :8201 passes it through), trading-engine.ts:327, :542, :554, :633. Other refs are an interface (venue-validate.ts:110) and a comment. 1 hop | UNREACHED-ASSERTED / guard-unreachable: leverage absent | — |
| U53 | same:556 | addOrder | `SAFETY BLOCK: Margin trading flags detected…` if oflags includes 'viqc' | CONTRACT, prohibited input | Same callers; none sets `oflags` | UNREACHED-ASSERTED / guard-unreachable: oflags absent | — |
| U54 | exchanges/kraken/obj5-reconnect-host.ts:31 | parseGrant | `invalid recorder grant` | CONTRACT, input validation | Module-private; only call in poll, inner try (finally only) inside try -> catch records localAction('host_grant_or_ack_failure'). poll is run by setInterval in start(), called at kraken-websocket-adapter.ts:4734; factory gated on linux and env DT_PFC_OBJ5_RECONNECT_RECORDER==='1' | ABSORBED | in-app |
| U55 | same:39 | verifyDirectory | `invalid recorder directory` | CONTRACT, ownership/mode | via verifyPaths: (a) recorder publish callback `void verifyPaths().then(…).catch(() => {})`; (b) `await` in poll's try; (c) start(): `void verifyPaths().then().then().catch(() => {})` | ABSORBED | in-app, boot |
| U56 | same:90 | poll | `untrusted recorder grant` | CONTRACT, file trust | poll catch, as U54 | ABSORBED | in-app |
| U57 | same:93 | poll | `recorder grant changed during read` | CONTRACT | poll catch, as U54 | ABSORBED | in-app |
| U61 | routes.ts:132 | module-load IIFE (JWT_SECRET) | `FATAL: JWT_SECRET …` if env unset | CONTRACT, required secret | Runs when routes.ts is evaluated: static import index.ts:8. No try around a static import; the backstop installs at index.ts:291, after imports evaluate. Other importer startup/rate-limiter-reset.ts:2 is loaded later (index.ts:635) | NOT ABSORBED | module-load crash (non-zero) |
| U62 | routes.ts:141 | module-load IIFE (JWT_REFRESH_SECRET) | `FATAL: JWT_REFRESH_SECRET …` | CONTRACT, required secret | As U61 | NOT ABSORBED | module-load crash (non-zero) |
| U63 | routes.ts:148 | issueTokens | `Cannot issue token: user has no role assigned` if !user.role | CONTRACT | Two calls: routes.ts:978 (login; role checked just above; catch 500) and :1036 (refresh; argument has no `role`, so the guard is reached; try, catch -> 401) | ABSORBED | route |
| U65 | routes.ts:4185 | GET /portfolio/overview, coalesce callback | `Paper portfolio state not found` | CONTRACT, required row | :4170 `await coalesce(…)` (services/cache.ts:73-84 returns fn().finally) inside try :4158 -> catch :4318 500 | ABSORBED | route |
| U68 | routes.ts:8027 | GET /xstocks/freshness handler | `[…] freshness query returned non-array shape` if !Array.isArray(rawRows) | CONTRACT, result shape | try :8003 -> catch :8069 500. Value is `result.rows ?? []` from the driver, not fixed by code | ABSORBED | route |
| U69 | routes.ts:21680 | handleUpdateTradingPace | `Portfolio state not found for … mode` | CONTRACT, required row | Sole reference routes.ts:1329 (route); try :21641 -> catch :21732 500 | ABSORBED | route |
| U70 | services/active-engine-service.ts:730 | closeLeftoverSessionRow | `leftover running session … could not be closed: …` | CONTRACT, fail-closed | Only call :854 `await` in try :774 -> catch :1073 rolls back, rethrows :1087 -> (a) startActiveEngine: utils/operation-queue.ts processQueue retries once, then rejects; (b) runPaperStartRequest start(): job() direct. Both reach `await run(` in try :769 -> catch :1110 returns {success:false}. Entries routes.ts:3514, :10973 (start() at :11073/:11146) | ABSORBED | in-app |
| U83 | services/active-portfolio-manager.ts:198 | ActivePortfolioManager.start | `Portfolio in critical state: …` in the else (mode !== 'paper') branch | CONTRACT, health gate | start() callers: active-engine-service.ts:801, :867, :958, :1718. Managers are constructed only at :864, :948 (`mode` = const 'paper', :778) and :1715 (literal 'paper'); :801 takes the registry, set only at :865, :951, :1716. `this.mode` assigned only at :91. 1 hop to the constructor | UNREACHED-ASSERTED / guard-unreachable: mode = 'paper' | — |
| U84 | services/active-portfolio-manager.ts:677 | getPortfolioMetrics | `[B8.2] portfolio metrics require a real startingCapital > 0` | CONTRACT, denominator | startingCapital is `await this.getStartingCapitalOrThrow()` :671, which throws unless anchorState.balance > 0 (:826-832) and returns that number (portfolio-anchor-service.ts:63-72, plain object). Nothing rewrites it before :676 | UNREACHED-ASSERTED / guard-unreachable: startingCapital > 0 | — |
| U85 | services/active-portfolio-manager.ts:838 | calculateMaxDrawdown | `[B8.2] calculateMaxDrawdown requires a real startingCapital > 0` | CONTRACT, denominator | Sole call :730 in checkPortfolioHealth; value from getStartingCapitalOrThrow :727. strategy-analytics.ts has a different private method of the same name. 1 hop | UNREACHED-ASSERTED / guard-unreachable: startingCapital > 0 | — |

## Cannot see

- U1: a NaN winRate would pass through the clamp; that the telemetry store cannot produce one is inferred.
- U30: whether any comparator can exist before index.ts:603 was not established (no effect on the verdict).
- U38: that the wrapped message is not classed as a connection error by db-outage.ts isDbConnectionClassError is inferred.
- U41 to U49: callers were found by text search; a computed-name call would not show. A few long chains cite the catch line without each intermediate hop. Script legs: exit 0 is read from `.catch(console.error)` / `process.exit(0)`; no script was run.
- U54 to U57: the env switch was not found set in any repo file in the lines examined, so whether the poll runs on any host is not visible. If localAction itself threw inside the catch, `void poll` would not absorb it.
- U61, U62: the exit code of an uncaught module-evaluation error is Node behavior, not run. How scripts/build-server.mjs orders the bundle was not read.
- U68: that the driver always returns an array in `rows` is a library property, not checked in this code.
