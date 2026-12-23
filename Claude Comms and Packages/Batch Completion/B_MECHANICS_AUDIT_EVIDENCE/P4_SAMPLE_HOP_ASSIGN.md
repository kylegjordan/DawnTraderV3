# P-4 sample: hop assignment table (HOP_ASSIGN_PIN.md)

Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`, checkout `pin101m` (HEAD = pin, `git status --porcelain` empty). Checker did not write the table. Rule: pre-audit section 3.2. Method: `git grep` over server, shared, scripts, tests, client/src, and file reads. No program walk. No judgement on whether code is right.

Selection: every k-th row in table order from the first. Stratum 1 (hop assigned) N=1686, k=140, rows 1, 141, ... 1681 = 13 drawn. Stratum 2 (UNSURE) N=331, k=27, rows 1, 28, ... 325 = 13 drawn. (Every k-th from the first gives 13, not 12.)

## Result

| stratum | drawn | errors | acceptance row fired |
|---|---|---|---|
| 1 hop assigned | 13 | 3 (A1, A9, A13) | **2 or more at the original size: re-run in full by another method.** No widening. Counts not quotable. |
| 2 UNSURE | 13 | 0 | **0 errors: the stratum stands.** The 1-error row did not fire. |

## Stratum 1

| id | row (path under server/) | hop | verdict | re-read citation |
|---|---|---|---|---|
| A1 | asset_classes/crypto_spot/friction.ts (whole) | ctl | **ERROR: wrong hop** | Table rule: "`ctl` or `VTS` wins only when no pipeline hop calls it". Pipeline hops do: core/filters/signal_quality_evaluator.ts:543 `getFrictionForAssetClass(input.assetClass).feeRateTaker`, reached from services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, ...` (D->E). core/math/cost-model.ts:52, the cited line, is an `import`. Hop map labels the file A-B,D-E. Which single hop is earliest was not settled; it is not ctl. |
| A2 | core/calculations/net-expectancy-kernel.ts (whole) | B->D | CORRECT | services/signal-orchestrator.ts:3755 `computeNetExpectancyKernel({` in evaluateSymbol; asset_classes/xstock_spot/eval-cycle.ts:859 `decideMakerTaker({`, which calls core/math/maker-taker-decision.ts:350. |
| A3 | ready_to_buy_service.ts isSignalRefreshing 658-660 | E->F | CORRECT | :1880 `if (this.isSignalRefreshing(mode, signal.signalId)) {` in promoteSignal; :2443 in getRankedSignals, called at active-execution-engine.ts:7111. |
| A4 | kraken-websocket-adapter.ts validateSymbolMapIntegrity 2866-2910 | ctl | CORRECT | routes.ts:9600 `await krakenWebSocketAdapter.validateSymbolMapIntegrity(activeSymbols)`. |
| A5 | active-execution-engine.ts cryptoDepthKindTakesFeedReadings 418-420 | E->F | CORRECT | :8066 `: _openClass === 'crypto_spot' && cryptoDepthKindTakesFeedReadings(_gate.kind)`. |
| A6 | active-portfolio-manager.ts getStartingCapitalOrThrow 823-833 | ctl | CORRECT | :671 (getPortfolioMetrics, routes.ts:12900) and :727 (checkPortfolioHealth, from start :186/:194 and routes.ts:12977). |
| A7 | hybrid-confluence-buffer.ts (whole) | B->D | CORRECT | signal-orchestrator.ts:2489, :2531, :2734; vts-runner.ts:6308 is VTS. |
| A8 | passive-archive/crypto-spot-archiver.ts makeShardConnection 402-418 | H0 | CORRECT | :436 `s.conn = makeShardConnection(s);`. Hop map labels the file H0,G. |
| A9 | signal-orchestrator.ts SignalOrchestrator.getStats 584-586 | ctl | **ERROR: cited evidence does not exist; no caller found** | Evidence is "root set from hop map s2 / the function body role"; hop map section 2 does not name getStats. No orchestrator `.getStats` caller found: the orchestrator is obtained via getOrchestratorByMode (active-dispatch.ts:188, active-session-reset.ts:83/:197, trading-state-sync.ts:810, routes.ts:10276) and none of the `.getStats` hits in the search is on it. Under the table's own method this is UNSURE. The absence is a search result, not proof. |
| A10 | vts-runner.ts getCalibratedProfit 6595-6600 | VTS | CORRECT (borderline) | Only the definition at :6595 in code; no caller. The hop rests on module membership and the evidence claims no caller. Other no-caller functions are UNSURE, so the table is inconsistent here. Scoring it an error would not change the stratum result. |
| A11 | storage.ts DatabaseStorage.updateClosedTrade 3379-3390 | G | CORRECT | active-execution-engine.ts:2852 `await storage.updateClosedTrade(this.mode, _fillTradeId, entryStamp)` in _processPendingMaker (hop map: G). |
| A12 | core/logging/skipped-signals-logger.ts getSkippedSignalsForDate 122-132 | VTS | CORRECT | :156 `const entries = await getSkippedSignalsForDate(dateStr);`; routes/vts.ts:1118, :1141 (via summary), :1164, :1287. |
| A13 | vts-live-comparison-audit.ts compareLatestSessions 277-289 | VTS | **ERROR: cited evidence does not call it** | routes/vts.ts:53 is `  compareLatestSessions` inside an import list, and routes/vts.ts has no other reference. Real callers: services/m5d-validation-service.ts:200 and services/vts-runner.ts:6697. |

## Stratum 2

| id | row | verdict | re-read |
|---|---|---|---|
| U1 | crypto_spot/index.ts barrel | CORRECT | No import of `crypto_spot/index` or a `.../crypto_spot` specifier found. |
| U2 | cost-model.ts clearCostMetricsCache 286-288 | CORRECT | Definition only. |
| U3 | ready_to_buy_service.ts getFinalScoreDecayFactor 347-352 | CORRECT | Definition only (:347). |
| U4 | kraken.ts KrakenService.getRecentTrades 435-439 | CORRECT | Other hits are vts-service.ts:394, a different method (bound at :234). |
| U5 | position-close-latch.ts ModeGate.inFlight :73 | CORRECT | `.inFlight` hits at :51-52 and the latch test :104 are CloseGateTimeoutError's own field. |
| U6 | crypto-spot-archiver.ts _makeShardForTests 638-643 | CORRECT | Callers are tests only, as stated. |
| U7 | signal-orchestrator.ts getRegimeAllowedStrategies 3806-3814 | CORRECT | Only a comment (:2893) and the definition. |
| U8 | trailing-exit-controller.ts _testClearEngineConfigCache 623-639 | CORRECT | Callers are tests only. |
| U9 | storage.ts updateWatchlistPair 1591-1598 | CORRECT | Caller active-portfolio-manager.ts:635 is in refreshWatchlistData (:580), which has no reference beyond its definition. The file is on the map, so "unreached" is the applicable half of the reason. |
| U10 | storage.ts getTradingAuditLogs 2454-2461 | CORRECT | Interface and definition only. |
| U11 | storage.ts createPortfolioAdjustment 2904-2907 | CORRECT | Caller cle-orchestrator.ts:285 is off-map (chain from :124; cle-task is registered at index.ts:832-836). Off-map is true; no pipeline hop follows. |
| U12 | storage.ts checkExpertUpdateDuplicate 4869-4876 | CORRECT | Caller weekly-expert-insights-task.ts:280 is off-map (scheduled at index.ts:898-902). Same note. |
| U13 | i1-trade-lifecycle-diagnostics.ts logSignal 98-119 | CORRECT | Definition only. |

Limit on U2-U13: each "no caller" is a text-search result (Langston r5: an asserted "no caller" is uncontrolled). "CORRECT" means this search found no counter-example.
