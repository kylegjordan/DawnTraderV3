# Hop assignment table, pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`

Generated 2026-12-23 by a helper (Sonnet). A reference table, not a finding about any code. Clean checkout verified (HEAD = pin, `git status --porcelain` empty). Files covered: every file in sections 3 and 3b of `HOP_MAP_PIN_8c8b46bf6.md` (290).

## How it was built

- Functions and class methods with line ranges come from a regex and brace-matching script (not a TypeScript program walk). Nested functions belong to the enclosing listed function.
- Callers were found by name matching in `server/` and `shared/` (excluding tests, `server/scripts`, `server/audit`), restricted to importers for short or shared names. Entry points (timers, subscriptions, listeners) were set by hand from hop map section 2 and the body role; evidence reads `root set from hop map s2 ...`. Other functions inherit from their callers.
- **A function called from several hops is assigned the earliest pipeline hop** (H0, A->B, B->D, D->E, E->E, E->E2, E->F, G, F->closed); the other calling hops are listed in the evidence. `ctl` or `VTS` wins only when no pipeline hop calls it.
- Path column is repo-relative; evidence paths omit the leading `server/`. `caller x.ts:N` is the line of the reference.
- `differs from hop map` holds the hop map's label when the assigned hop is not among the map's labels for that file (blank for 3b files, which the map did not label).
- Caller lines were not each opened and read; treat a single-row assignment that decides a finding as worth a direct check.

## How a leg uses this table

A leg assigns a site's hop by looking up the file, then the function containing the line; the table, not the leg, decides. If the file has one `(whole file)` row, that row applies. If the file is split, take the function row whose line range contains the line (the innermost, if ranges overlap); a line in no range takes the file's `(outside any listed function)` row. An `UNSURE` row is reported as UNSURE, not re-guessed.

## Counts

Rows: 2017. Files: 290, of which 84 are split by function. Rows by hop: A->B 70, B->D 189, D->E 142, E->E 48, E->E2 3, E->F 181, F->closed 67, G 137, H0 222, UNSURE 331, VTS 118, ctl 509. UNSURE rows: 331 (no caller found by grep 163; only callers are off-map or themselves unreached 102; test-only helper by name; no production caller 39; constructor; instance creation not traced 22; no function has a traced caller; importers 3; barrel file; no importer found under server/ or shared/ 1; barrel file; no importer found by grep 1). Rows differing from the hop map: 721 (in 128 files).

## Table

| path | function | lines | hop | evidence | differs from hop map |
|---|---|---|---|---|---|
| `server/asset_classes/crypto_spot/friction.ts` | (whole file) | 1-32 | ctl | friction constants read by core/math/cost-model.ts:52-53, used from several hops | A-B,D-E |
| `server/asset_classes/crypto_spot/index.ts` | (whole file) | 1-9 | UNSURE | barrel file; no importer found under server/ or shared/ |  |
| `server/asset_classes/crypto_spot/pattern-pool-filters.ts` | (whole file) | 1-84 | ctl | class filter settings imported by pattern-pool-dispatch.ts, active-filter-pool.ts, signal-orchestrator.ts | A-B,D-E |
| `server/asset_classes/crypto_spot/regime-thresholds.ts` | (whole file) | 1-35 | B->D | thresholds imported by core/metrics/market-regime.ts (:45, :63) | A-B,D-E |
| `server/asset_classes/xstock_spot/active-dispatch.ts` | (whole file) | 1-303 | B->D | all resolved functions in one hop; judgeDispatchTick: caller asset_classes/xstock_spot/active-dispatch.ts:216 |  |
| `server/asset_classes/xstock_spot/availability-aggregator.ts` | (whole file) | 1-674 | UNSURE | no function has a traced caller; importers: services/xstock-ohlc-cache.ts |  |
| `server/asset_classes/xstock_spot/book-state-config.ts` | (whole file) | 1-83 | ctl | config reader shared by several hops (importers: engine, rtb-retirement-ask, eval-side files) | E-F,G |
| `server/asset_classes/xstock_spot/book-state-ring-boot.ts` | (whole file) | 1-115 | G | guard-state ring persistence for the exit-side book-state guard; started at index.ts:603-604 |  |
| `server/asset_classes/xstock_spot/book-state-ring-monitor.ts` | (whole file) | 1-111 | G | guard-state ring persistence for the exit-side book-state guard; started at index.ts:603-604 |  |
| `server/asset_classes/xstock_spot/book-state-ring-store.ts` | (whole file) | 1-417 | G | guard-state ring persistence for the exit-side book-state guard; started at index.ts:603-604 |  |
| `server/asset_classes/xstock_spot/book-state-tracker.ts` | retainsRing | 217-219 | G | caller asset_classes/xstock_spot/book-state-tracker.ts:627; also called from ctl |  |
| `server/asset_classes/xstock_spot/book-state-tracker.ts` | seedWasJudged | 222-224 | G | caller asset_classes/xstock_spot/book-state-tracker.ts:287; also called from ctl |  |
| `server/asset_classes/xstock_spot/book-state-tracker.ts` | readBookStateComparator | 226-228 | E->F | caller asset_classes/xstock_spot/book-state-tracker.ts:689; also called from G |  |
| `server/asset_classes/xstock_spot/book-state-tracker.ts` | readRiLastMiss | 231-233 | G | caller services/active-execution-engine.ts:3910 |  |
| `server/asset_classes/xstock_spot/book-state-tracker.ts` | takeChainRefusalBasis | 243-263 | G | caller services/active-execution-engine.ts:3887 |  |
| `server/asset_classes/xstock_spot/book-state-tracker.ts` | readThresholdBasis | 284-288 | G | caller services/active-execution-engine.ts:3969 |  |
| `server/asset_classes/xstock_spot/book-state-tracker.ts` | advanceBookStateComparator | 304-560 | G | caller services/active-execution-engine.ts:3839 |  |
| `server/asset_classes/xstock_spot/book-state-tracker.ts` | clearBookStateComparator | 589-640 | G | caller asset_classes/xstock_spot/book-state-tracker.ts:389 |  |
| `server/asset_classes/xstock_spot/book-state-tracker.ts` | assessBookStateNow | 678-711 | E->F | caller services/active-execution-engine.ts:1271; also called from G, F->closed |  |
| `server/asset_classes/xstock_spot/book-state-tracker.ts` | snapshotRetainableRings | 739-752 | ctl | caller asset_classes/xstock_spot/book-state-ring-store.ts:191 | E-F,G |
| `server/asset_classes/xstock_spot/book-state-tracker.ts` | restoreRetainedRings | 765-780 | ctl | caller asset_classes/xstock_spot/book-state-ring-store.ts:335 | E-F,G |
| `server/asset_classes/xstock_spot/book-state-tracker.ts` | _peekRetainedRingForTest | 783-785 | UNSURE | test-only helper by name; no production caller |  |
| `server/asset_classes/xstock_spot/book-state-tracker.ts` | _resetBookStateComparatorsForTest | 788-788 | UNSURE | test-only helper by name; no production caller |  |
| `server/asset_classes/xstock_spot/book-state-tracker.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/asset_classes/xstock_spot/book-state.ts` | (whole file) | 1-353 | E->F | all resolved functions in one hop; hollowCauseIsReferenceRelative: caller services/active-execution-engine.ts:1285 |  |
| `server/asset_classes/xstock_spot/calendar.ts` | (whole file) | 1-108 | UNSURE | no function has a traced caller; importers: none |  |
| `server/asset_classes/xstock_spot/detect-indicators.ts` | (whole file) | 1-40 | B->D | all resolved functions in one hop; buildXstockDetectIndicators: caller asset_classes/xstock_spot/eval-cycle.ts:427 |  |
| `server/asset_classes/xstock_spot/entry-spread-plausibility.ts` | (whole file) | 1-71 | D->E | all resolved functions in one hop; resolveEntryYardstick: caller services/rtb-retirement-ask.ts:79; also called from E->F | E-F |
| `server/asset_classes/xstock_spot/eval-cycle.ts` | (whole file) | 1-1500 | B->D | all resolved functions in one hop; loadXstockFilterConfigs: root set from hop map s2 / the function body role; caller asset_classes/xstock_spot/scanner.ts:753, asset_classes/xstock_spot/scanner.ts:761 |  |
| `server/asset_classes/xstock_spot/fill-safety-config.ts` | (whole file) | 1-107 | ctl | config reader shared by several hops (importers: engine, rtb-retirement-ask, eval-side files) | B-D,E-F |
| `server/asset_classes/xstock_spot/friction-sample-store.ts` | freshnessWindowMs | 87-89 | B->D | caller asset_classes/xstock_spot/friction-sample-store.ts:135; also called from ctl |  |
| `server/asset_classes/xstock_spot/friction-sample-store.ts` | minFreshNames | 90-92 | ctl | caller asset_classes/xstock_spot/friction-sample-store.ts:169 | B-D? |
| `server/asset_classes/xstock_spot/friction-sample-store.ts` | warmupCycles | 93-95 | ctl | caller asset_classes/xstock_spot/friction-sample-store.ts:153 | B-D? |
| `server/asset_classes/xstock_spot/friction-sample-store.ts` | recordXstockFrictionCycle | 102-119 | A->B | caller asset_classes/xstock_spot/scanner.ts:729 | B-D? |
| `server/asset_classes/xstock_spot/friction-sample-store.ts` | resetXstockFrictionWarmup | 122-124 | A->B | caller asset_classes/xstock_spot/scanner.ts:417 | B-D? |
| `server/asset_classes/xstock_spot/friction-sample-store.ts` | getMeasuredSpreadDecimal | 132-138 | B->D | caller core/math/cost-model.ts:247 |  |
| `server/asset_classes/xstock_spot/friction-sample-store.ts` | getXstockFrictionSample | 144-185 | ctl | caller services/market-indicators.ts:395 | B-D? |
| `server/asset_classes/xstock_spot/friction-sample-store.ts` | _resetXstockFrictionStoreForTests | 188-195 | UNSURE | test-only helper by name; no production caller |  |
| `server/asset_classes/xstock_spot/friction-sample-store.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/asset_classes/xstock_spot/friction.ts` | (whole file) | 1-43 | ctl | friction constants read by core/math/cost-model.ts:52-53, used from several hops | B-D? |
| `server/asset_classes/xstock_spot/global-filter.ts` | (whole file) | 1-191 | A->B | xStock filter run inside eval-cycle before detection (hop map A->B; called from eval-cycle.ts, imports :80-82) |  |
| `server/asset_classes/xstock_spot/imf-evaluator.ts` | (whole file) | 1-199 | A->B | xStock filter run inside eval-cycle before detection (hop map A->B; called from eval-cycle.ts, imports :80-82) |  |
| `server/asset_classes/xstock_spot/imf-liquidity.ts` | (whole file) | 1-61 | B->D | all resolved functions in one hop; calculateXstockDepthLQ: caller asset_classes/xstock_spot/imf-evaluator.ts:117 |  |
| `server/asset_classes/xstock_spot/index.ts` | (whole file) | 1-21 | UNSURE | barrel file; no importer found by grep |  |
| `server/asset_classes/xstock_spot/lane-eligibility.ts` | (whole file) | 1-70 | B->D | all resolved functions in one hop; isStrategyEligibleForLane: caller asset_classes/xstock_spot/eval-cycle.ts:534 |  |
| `server/asset_classes/xstock_spot/macro-snapshot.ts` | (whole file) | 1-49 | B->D | all resolved functions in one hop; buildMacroSnapshot: caller asset_classes/xstock_spot/eval-cycle.ts:665 |  |
| `server/asset_classes/xstock_spot/mark-staleness-config.ts` | (whole file) | 1-53 | ctl | config reader shared by several hops (importers: engine, rtb-retirement-ask, eval-side files) | G |
| `server/asset_classes/xstock_spot/mark-staleness.ts` | (whole file) | 1-233 | B->D | all resolved functions in one hop; sigmaAgeInflation: caller asset_classes/xstock_spot/mark-staleness.ts:205; also called from G | G |
| `server/asset_classes/xstock_spot/market-hours.ts` | getETParts | 51-69 | H0 | caller asset_classes/xstock_spot/market-hours.ts:80; also called from VTS, E->F | A-B,G |
| `server/asset_classes/xstock_spot/market-hours.ts` | isInXstockWeekendClose | 79-85 | H0 | caller asset_classes/xstock_spot/market-hours.ts:153; also called from VTS, A->B, E->F, G | A-B,G |
| `server/asset_classes/xstock_spot/market-hours.ts` | isXstockRailPagingTime | 105-111 | VTS | caller services/vts-rail-reporting.ts:433 | A-B,G |
| `server/asset_classes/xstock_spot/market-hours.ts` | isXstockMarketOpenUTC | 130-132 | A->B | caller asset_classes/xstock_spot/scanner.ts:288; also called from B->D, ctl, D->E, G, VTS |  |
| `server/asset_classes/xstock_spot/market-hours.ts` | isXstockLiquidFillWindowET | 148-157 | H0 | caller services/passive-archive/equity-spot-archiver.ts:663; also called from E->F | A-B,G |
| `server/asset_classes/xstock_spot/market-hours.ts` | isXstockVenueTransitionPause | 203-213 | H0 | caller services/passive-archive/equity-spot-archiver.ts:639; also called from E->F, VTS | A-B,G |
| `server/asset_classes/xstock_spot/market-hours.ts` | classifyXstockVenueSession | 234-246 | E->F | caller services/active-execution-engine.ts:475 | A-B,G |
| `server/asset_classes/xstock_spot/market-hours.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/asset_classes/xstock_spot/pattern-filter.ts` | (whole file) | 1-339 | A->B | xStock filter run inside eval-cycle before detection (hop map A->B; called from eval-cycle.ts, imports :80-82) |  |
| `server/asset_classes/xstock_spot/pattern-pool-filters.ts` | (whole file) | 1-76 | D->E | thresholds imported by pattern-pool-dispatch.ts:45, which signal_quality_evaluator.ts:36 imports | B-D? |
| `server/asset_classes/xstock_spot/price-liveness.ts` | (whole file) | 1-246 | E->F | all resolved functions in one hop; resolvePriceLivenessConfig: caller asset_classes/xstock_spot/price-liveness.ts:224 | G |
| `server/asset_classes/xstock_spot/regime-thresholds.ts` | (whole file) | 1-62 | B->D | thresholds imported by core/metrics/market-regime.ts (:45, :63) |  |
| `server/asset_classes/xstock_spot/scanner.ts` | (whole file) | 1-1173 | A->B | all resolved functions in one hop; computeATRFromOHLC: root set from hop map s2 / the function body role; caller asset_classes/xstock_spot/scanner.ts:850, asset_classes/xstock_spot/scanner.ts:866 |  |
| `server/asset_classes/xstock_spot/sigma-rate-cache.ts` | getCachedSigma | 80-93 | B->D | caller asset_classes/xstock_spot/vts-xs-select.ts:61; also called from G, D->E | G |
| `server/asset_classes/xstock_spot/sigma-rate-cache.ts` | ensureSigmaFresh | 105-149 | G | caller services/active-execution-engine.ts:3392; also called from VTS |  |
| `server/asset_classes/xstock_spot/sigma-rate-cache.ts` | expireClasswideIfStale | 166-170 | G | caller asset_classes/xstock_spot/sigma-rate-cache.ts:124 |  |
| `server/asset_classes/xstock_spot/sigma-rate-cache.ts` | __seedClasswideForTests | 173-175 | UNSURE | test-only helper by name; no production caller |  |
| `server/asset_classes/xstock_spot/sigma-rate-cache.ts` | __getClasswideForTests | 178-180 | UNSURE | test-only helper by name; no production caller |  |
| `server/asset_classes/xstock_spot/sigma-rate-cache.ts` | __resetSigmaCacheForTests | 183-188 | UNSURE | test-only helper by name; no production caller |  |
| `server/asset_classes/xstock_spot/sigma-rate-cache.ts` | __seedSigmaForTests | 191-193 | UNSURE | test-only helper by name; no production caller |  |
| `server/asset_classes/xstock_spot/sigma-rate-cache.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/asset_classes/xstock_spot/sigma-rate.ts` | (whole file) | 1-220 | G | all resolved functions in one hop; getSigmaRateStats: caller asset_classes/xstock_spot/sigma-rate-cache.ts:133 |  |
| `server/asset_classes/xstock_spot/sp500-backstop.ts` | (whole file) | 1-99 | H0 | all resolved functions in one hop; getSp500BackstopCandidates: caller services/xstock-universe-discoverer.ts:551 | B-D? |
| `server/asset_classes/xstock_spot/time-of-day.ts` | (whole file) | 1-97 | G | all resolved functions in one hop; getXstockSession: caller services/venue-quiet-alerting.ts:100; also called from VTS | B-D? |
| `server/asset_classes/xstock_spot/transactable-sides.ts` | xstockTransactableSides | 18-24 | D->E | caller services/rtb-retirement-ask.ts:61; also called from VTS, G, F->closed | G |
| `server/asset_classes/xstock_spot/transactable-sides.ts` | xstockSideSize | 39-52 | B->D | caller asset_classes/xstock_spot/vts-xs-select.ts:88; also called from G | G |
| `server/asset_classes/xstock_spot/transactable-sides.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/asset_classes/xstock_spot/universe-bootstrap.ts` | (whole file) | 1-61 | H0 | xStock universe input; loaded at index.ts:76, refreshed by xstock-universe-discoverer.ts | B-D? |
| `server/asset_classes/xstock_spot/universe-service.ts` | (whole file) | 1-257 | H0 | xStock universe input; loaded at index.ts:76, refreshed by xstock-universe-discoverer.ts |  |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | bucketOf | 96-99 | VTS | caller asset_classes/xstock_spot/vts-xs-instrument.ts:138 | B-D? |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | classifyXstockVtsLook | 105-142 | VTS | caller asset_classes/xstock_spot/vts-xs-instrument.ts:231 | B-D? |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | zeros | 167-167 | VTS | caller asset_classes/xstock_spot/vts-xs-instrument.ts:172 | B-D? |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | emptyPass | 169-178 | VTS | caller asset_classes/xstock_spot/vts-xs-instrument.ts:223 | B-D? |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | emptySymbol | 180-187 | VTS | caller asset_classes/xstock_spot/vts-xs-instrument.ts:255 | B-D? |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | list | 190-190 | VTS | caller asset_classes/xstock_spot/vts-xs-instrument.ts:291 | B-D? |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | finite | 191-191 | VTS | caller asset_classes/xstock_spot/vts-xs-instrument.ts:267 | B-D? |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | spreadOf | 195-200 | VTS | caller asset_classes/xstock_spot/vts-xs-instrument.ts:308 | B-D? |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | XsVtsInstrument.constructor | 214-217 | VTS | VTS module; no active-path caller found | B-D? |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | XsVtsInstrument.beginPass | 219-225 | VTS | caller services/vts-runner.ts:3876 | B-D? |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | XsVtsInstrument.recordLook | 229-274 | VTS | caller services/vts-runner.ts:4086 | B-D? |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | XsVtsInstrument.recordPendingLook | 277-284 | VTS | caller services/vts-runner.ts:3956 | B-D? |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | XsVtsInstrument.endPass | 286-296 | VTS | caller services/vts-runner.ts:4391 | B-D? |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | XsVtsInstrument.flushSymbols | 299-313 | VTS | caller asset_classes/xstock_spot/vts-xs-instrument.ts:221 | B-D? |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | parseQuoteNumber | 317-321 | A->B | caller asset_classes/xstock_spot/scanner.ts:671; also called from VTS | B-D? |
| `server/asset_classes/xstock_spot/vts-xs-instrument.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/asset_classes/xstock_spot/vts-xs-select.ts` | selectVtsXstockSide | 39-70 | B->D | caller asset_classes/xstock_spot/vts-xs-select.ts:94; also called from VTS |  |
| `server/asset_classes/xstock_spot/vts-xs-select.ts` | selectVtsXstockExitBid | 73-79 | VTS | caller services/vts-runner.ts:4085 | B-D? |
| `server/asset_classes/xstock_spot/vts-xs-select.ts` | vtsXstockSideSize | 85-89 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:1132; also called from VTS |  |
| `server/asset_classes/xstock_spot/vts-xs-select.ts` | selectVtsXstockEntryAsk | 92-96 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:1048; also called from VTS |  |
| `server/asset_classes/xstock_spot/vts-xs-select.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/config/benchmark-regex.ts` | (whole file) | 1-47 | A->B | all resolved functions in one hop; isBenchmarkSymbolStrict: caller services/fx5-scanner.ts:124 |  |
| `server/config/canonical-regime-strategy-map.ts` | (whole file) | 1-1248 | ctl | config tables or weights imported by more than one hop | B-D |
| `server/config/hybrid-compatibility-registry.ts` | (whole file) | 1-28 | B->D | all resolved functions in one hop; findHybridMatch: caller services/signal-orchestrator.ts:2492 |  |
| `server/config/ranking-weights.ts` | (whole file) | 1-97 | VTS | all resolved functions in one hop; computeRankingScore: caller services/vts-runner.ts:7027 | E-F |
| `server/config/score-weights.config.ts` | (whole file) | 1-57 | ctl | config tables or weights imported by more than one hop | D-E,E-E |
| `server/config/strategy-governance.ts` | (whole file) | 1-121 | ctl | config tables or weights imported by more than one hop | D-E,E-F |
| `server/config/system-guards.ts` | (whole file) | 1-190 | ctl | config tables or weights imported by more than one hop | A-B,B-D |
| `server/core/cache/cost-cache.ts` | refuse | 76-84 | A->B | caller core/cache/cost-cache.ts:153 |  |
| `server/core/cache/cost-cache.ts` | getRefusalCount | 87-89 | UNSURE | no caller found by grep |  |
| `server/core/cache/cost-cache.ts` | keyOf | 92-98 | A->B | caller core/cache/cost-cache.ts:116; also called from ctl |  |
| `server/core/cache/cost-cache.ts` | isExpired | 102-104 | A->B | caller core/cache/cost-cache.ts:119; also called from ctl |  |
| `server/core/cache/cost-cache.ts` | pruneExpiredEntries | 106-113 | ctl | caller core/cache/cost-cache.ts:214 | A-B,D-E |
| `server/core/cache/cost-cache.ts` | getCostMetrics | 115-126 | A->B | caller services/fx5-scanner.ts:1796; also called from B->D, ctl |  |
| `server/core/cache/cost-cache.ts` | setCostMetrics | 148-180 | A->B | caller services/fx5-scanner.ts:1038; also called from B->D |  |
| `server/core/cache/cost-cache.ts` | getOrSetCostMetrics | 184-198 | B->D | caller core/math/cost-model.ts:232; also called from ctl | A-B,D-E |
| `server/core/cache/cost-cache.ts` | getCacheTTLRemaining | 200-211 | ctl | caller routes.ts:8443 | A-B,D-E |
| `server/core/cache/cost-cache.ts` | getCacheSize | 213-216 | ctl | caller routes.ts:8536 | A-B,D-E |
| `server/core/cache/cost-cache.ts` | getAllCachedEntries | 220-223 | ctl | caller routes.ts:8443 | A-B,D-E |
| `server/core/cache/cost-cache.ts` | getCacheStats | 230-254 | ctl | caller core/cache/cost-cache.ts:266 | A-B,D-E |
| `server/core/cache/cost-cache.ts` | clearCostCache | 256-259 | UNSURE | only callers are off-map or themselves unreached: core/math/cost-model.ts:43, core/math/cost-model.ts:287 |  |
| `server/core/cache/cost-cache.ts` | startObservabilityLoop | 261-277 | ctl | caller services/autonomy-scheduler.ts:53 | A-B,D-E |
| `server/core/cache/cost-cache.ts` | stopObservabilityLoop | 279-285 | UNSURE | no caller found by grep |  |
| `server/core/cache/cost-cache.ts` | setEntryTimestamp | 287-294 | UNSURE | no caller found by grep |  |
| `server/core/cache/cost-cache.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/calculations/expectancy.ts` | isMathematicallyProfitable | 132-143 | UNSURE | no caller found by grep |  |
| `server/core/calculations/expectancy.ts` | calculateNetExpectancy | 150-157 | UNSURE | no caller found by grep |  |
| `server/core/calculations/expectancy.ts` | getExpectancyBreakdown | 162-192 | UNSURE | no caller found by grep |  |
| `server/core/calculations/expectancy.ts` | getPerClassTargetGate | 235-274 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:773; also called from E->E, E->F, D->E, VTS | D-E |
| `server/core/calculations/expectancy.ts` | getMinROIForRegime | 277-298 | D->E | caller core/calculations/expectancy.ts:319; also called from VTS |  |
| `server/core/calculations/expectancy.ts` | getDynamicROIThreshold | 312-323 | D->E | caller core/calculations/expectancy.ts:353; also called from VTS |  |
| `server/core/calculations/expectancy.ts` | isSignalProfitable | 342-362 | D->E | caller core/filters/signal_quality_evaluator.ts:544; also called from VTS |  |
| `server/core/calculations/expectancy.ts` | getROIDetails | 367-406 | VTS | caller services/vts-runner.ts:2284 | D-E |
| `server/core/calculations/expectancy.ts` | validateROIThresholdBounds | 419-464 | UNSURE | only callers are off-map or themselves unreached: core/calculations/expectancy.ts:678 |  |
| `server/core/calculations/expectancy.ts` | getMeanCorrelation | 488-511 | E->F | caller core/calculations/expectancy.ts:527 | D-E |
| `server/core/calculations/expectancy.ts` | calculateQualityScore | 517-541 | E->F | caller core/calculations/expectancy.ts:625 | D-E |
| `server/core/calculations/expectancy.ts` | evaluateTradeExpectancy | 553-654 | E->F | caller core/rtb/ready_to_buy_service.ts:2405 | D-E |
| `server/core/calculations/expectancy.ts` | runRegressionGuardSuite | 664-696 | UNSURE | no caller found by grep |  |
| `server/core/calculations/expectancy.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/calculations/level-basis.ts` | isPositiveFinite | 179-181 | B->D | caller core/calculations/level-basis.ts:214 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | buildLevelBasis | 195-252 | B->D | caller core/calculations/touch-price.ts:112 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | priceForLevelRole | 266-286 | D->E | caller core/trading/crypto-birth-levels.ts:53 |  |
| `server/core/calculations/level-basis.ts` | emptyCell | 455-480 | B->D | caller core/calculations/level-basis.ts:510 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | keyOf | 484-504 | B->D | caller core/calculations/level-basis.ts:507 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | recordLevelBasisOutcome | 506-534 | B->D | caller core/calculations/touch-price.ts:281 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | getLevelBasisFunnel | 651-687 | H0 | caller services/market-data/kraken-price-source-diagnostics.ts:195; also called from ctl | D-E,E-E |
| `server/core/calculations/level-basis.ts` | getLevelBasisFunnelRow | 690-692 | UNSURE | no caller found by grep |  |
| `server/core/calculations/level-basis.ts` | __resetLevelBasisFunnelForTest | 695-697 | UNSURE | test-only helper by name; no production caller |  |
| `server/core/calculations/level-basis.ts` | newBuckets | 819-819 | B->D | caller core/calculations/level-basis.ts:463 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | bucketIndex | 821-824 | B->D | caller core/calculations/level-basis.ts:527; also called from E->E | D-E,E-E |
| `server/core/calculations/level-basis.ts` | bucketLabel | 826-830 | ctl | caller core/calculations/level-basis.ts:1001 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | emptySideAgeCell | 881-891 | B->D | caller core/calculations/level-basis.ts:912 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | sideAgeKey | 899-901 | B->D | caller core/calculations/level-basis.ts:910 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | recordSideAgeAttempt | 909-959 | B->D | caller services/signal-orchestrator.ts:3000; also called from G, E->E, VTS | D-E,E-E |
| `server/core/calculations/level-basis.ts` | quantileBucket | 995-1004 | ctl | caller core/calculations/level-basis.ts:1026 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | histogramOf | 1006-1010 | ctl | caller core/calculations/level-basis.ts:1025 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | getSideAgeRows | 1016-1058 | ctl | caller routes.ts:7743 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | getSymbolGapRows | 1068-1074 | ctl | caller routes.ts:7748 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | __resetSideAgeForTest | 1077-1080 | UNSURE | test-only helper by name; no production caller |  |
| `server/core/calculations/level-basis.ts` | newAgreementBuckets | 1210-1212 | B->D | caller core/calculations/level-basis.ts:1219 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | emptyAgreementCell | 1214-1224 | B->D | caller core/calculations/level-basis.ts:1242 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | agreementBucketIndex | 1226-1229 | B->D | caller core/calculations/level-basis.ts:1275 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | agreementBucketLabel | 1231-1236 | ctl | caller core/calculations/level-basis.ts:1313 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | recordFeedAgreement | 1240-1282 | B->D | caller services/signal-orchestrator.ts:3043 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | getFeedAgreementRows | 1309-1337 | ctl | caller routes.ts:7751 | D-E,E-E |
| `server/core/calculations/level-basis.ts` | __resetFeedAgreementForTest | 1340-1342 | UNSURE | test-only helper by name; no production caller |  |
| `server/core/calculations/level-basis.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/calculations/net-expectancy-kernel.ts` | (whole file) | 1-135 | B->D | all resolved functions in one hop; computeNetExpectancyKernel: caller core/math/maker-taker-decision.ts:350; also called from E->F, E->E | D-E |
| `server/core/calculations/signal-target-normalizer.ts` | (whole file) | 1-127 | B->D | all resolved functions in one hop; normalizeAndGateTarget: caller asset_classes/xstock_spot/eval-cycle.ts:774; also called from D->E, VTS | D-E |
| `server/core/calculations/touch-price.ts` | (whole file) | 1-301 | B->D | all resolved functions in one hop; assess: caller core/calculations/touch-price.ts:148 | G,D-E |
| `server/core/calculations/true-range-atr.ts` | toNum | 43-45 | A->B | caller core/calculations/true-range-atr.ts:64 |  |
| `server/core/calculations/true-range-atr.ts` | trueRange | 48-50 | A->B | caller core/calculations/true-range-atr.ts:71 |  |
| `server/core/calculations/true-range-atr.ts` | median | 52-56 | A->B | caller core/calculations/true-range-atr.ts:72 |  |
| `server/core/calculations/true-range-atr.ts` | computeAtr | 62-84 | A->B | caller core/calculations/true-range-atr.ts:88 |  |
| `server/core/calculations/true-range-atr.ts` | atrOrZero | 87-90 | A->B | caller asset_classes/xstock_spot/scanner.ts:68; also called from B->D |  |
| `server/core/calculations/true-range-atr.ts` | usableAtrOrCount | 98-102 | B->D | caller services/signal-orchestrator.ts:2647 |  |
| `server/core/calculations/true-range-atr.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/calculations/venue-price-grid.ts` | decimalsOf | 95-110 | B->D | caller core/calculations/venue-price-grid.ts:150; also called from E->F | D-E,E-F |
| `server/core/calculations/venue-price-grid.ts` | snap | 125-151 | B->D | caller core/calculations/venue-price-grid.ts:243; also called from F->closed, VTS | D-E,E-F |
| `server/core/calculations/venue-price-grid.ts` | isOnGrid | 214-217 | B->D | caller core/calculations/venue-price-grid.ts:316 | D-E,E-F |
| `server/core/calculations/venue-price-grid.ts` | roundPriceForRole | 236-248 | B->D | caller core/calculations/venue-price-grid.ts:303 | D-E,E-F |
| `server/core/calculations/venue-price-grid.ts` | roundTripleToGrid | 263-319 | B->D | caller core/calculations/venue-price-grid.ts:413; also called from D->E | D-E,E-F |
| `server/core/calculations/venue-price-grid.ts` | roundQuantityForVenue | 331-350 | E->F | caller services/active-execution-engine.ts:8168 |  |
| `server/core/calculations/venue-price-grid.ts` | evaluateGridForTagging | 406-445 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:751; also called from VTS | D-E,E-F |
| `server/core/calculations/venue-price-grid.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/filters/signal_quality_evaluator.ts` | (whole file) | 1-930 | D->E | all resolved functions in one hop; getSQEModuleDefaults: caller core/filters/signal_quality_evaluator.ts:205 |  |
| `server/core/governance/amr-gates.ts` | (whole file) | 1-193 | D->E | all resolved functions in one hop; dialKey: caller core/governance/amr-gates.ts:73 | E-F |
| `server/core/governance/regime-stability.ts` | (whole file) | 1-212 | D->E | all resolved functions in one hop; getFlipRate: caller core/governance/regime-stability.ts:160; also called from ctl |  |
| `server/core/governance/strategy-eligibility.ts` | (whole file) | 1-148 | D->E | all resolved functions in one hop; isStrategyEligible: caller core/filters/signal_quality_evaluator.ts:611 | E-F |
| `server/core/governance/strategy-modes.ts` | getConfidenceFloorForMode | 56-58 | UNSURE | no caller found by grep |  |
| `server/core/governance/strategy-modes.ts` | resolveStrategyModeFromWeather | 124-134 | ctl | caller services/amr-weather-report.ts:458 | E-F |
| `server/core/governance/strategy-modes.ts` | dialKey | 143-145 | D->E | caller core/governance/amr-gates.ts:64; also called from E->F | E-F |
| `server/core/governance/strategy-modes.ts` | getModeOverlayForClass | 153-163 | E->F | caller services/active-execution-engine.ts:9358; also called from ctl |  |
| `server/core/governance/strategy-modes.ts` | getSlotCapForMode | 166-168 | D->E | caller core/governance/amr-gates.ts:168; also called from ctl | E-F |
| `server/core/governance/strategy-modes.ts` | meetsConfidenceFloorForClass | 171-177 | D->E | caller core/governance/amr-gates.ts:164 | E-F |
| `server/core/governance/strategy-modes.ts` | classStatBucket | 185-193 | E->F | caller core/governance/strategy-modes.ts:196 |  |
| `server/core/governance/strategy-modes.ts` | recordModeExecutionForClass | 195-203 | E->F | caller services/active-execution-engine.ts:9499 |  |
| `server/core/governance/strategy-modes.ts` | recordModeOutcomeForClass | 205-214 | UNSURE | no caller found by grep |  |
| `server/core/governance/strategy-modes.ts` | getModeStatsForClass | 216-222 | ctl | caller routes.ts:1939 | E-F |
| `server/core/governance/strategy-modes.ts` | _resetClassModeStatsForTests | 224-229 | UNSURE | test-only helper by name; no production caller |  |
| `server/core/governance/strategy-modes.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/math/cost-model.ts` | getFrictionForAssetClass | 72-103 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:856; also called from D->E, ctl, E->E, F->closed, E->F, VTS | D-E,E-F,G |
| `server/core/math/cost-model.ts` | resolveFeeRates | 115-121 | B->D | caller core/math/cost-model.ts:81 | D-E,E-F,G |
| `server/core/math/cost-model.ts` | getDefaultCostComponentsForAssetClass | 128-139 | B->D | caller core/math/cost-model.ts:246; also called from ctl | D-E,E-F,G |
| `server/core/math/cost-model.ts` | computeTotalRoundTripCost | 159-161 | B->D | caller core/math/maker-taker-decision.ts:349; also called from E->F, D->E, G, ctl | D-E,E-F,G |
| `server/core/math/cost-model.ts` | composeSidedFriction | 199-201 | B->D | caller core/math/maker-taker-decision.ts:348; also called from E->F, D->E | D-E,E-F,G |
| `server/core/math/cost-model.ts` | computePairFrictionIndex | 209-212 | D->E | caller services/signal-orchestrator.ts:1576; also called from VTS |  |
| `server/core/math/cost-model.ts` | getCachedCostMetrics | 214-254 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:819; also called from E->F, D->E, E->E, ctl, G, VTS | D-E,E-F,G |
| `server/core/math/cost-model.ts` | getCostCacheStatsWithFee | 276-284 | ctl | caller routes.ts:8538 | D-E,E-F,G |
| `server/core/math/cost-model.ts` | clearCostMetricsCache | 286-288 | UNSURE | no caller found by grep |  |
| `server/core/math/cost-model.ts` | computeNetGeometry | 299-348 | D->E | caller services/signal-orchestrator.ts:2238; also called from E->E |  |
| `server/core/math/cost-model.ts` | computeNetBreakeven | 350-353 | G | caller services/trailing-exit-controller.ts:1125 |  |
| `server/core/math/cost-model.ts` | computeNetTargetFloor | 390-397 | G | caller services/trailing-exit-controller.ts:1130 |  |
| `server/core/math/cost-model.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/math/friction-divergence.ts` | (whole file) | 1-139 | E->F | all resolved functions in one hop; assertFinite: caller core/math/friction-divergence.ts:89 | G |
| `server/core/math/maker-taker-decision.ts` | (whole file) | 1-440 | B->D | all resolved functions in one hop; applyMakerTakerFillPolicy: caller asset_classes/xstock_spot/eval-cycle.ts:894; also called from E->E, D->E, VTS | D-E |
| `server/core/math/trade-pnl.ts` | (whole file) | 1-177 | F->closed | all resolved functions in one hop; computeRealizedPnl: caller services/active-engine-service.ts:531; also called from ctl |  |
| `server/core/metrics/calibration-epoch.ts` | (whole file) | 1-75 | D->E | all resolved functions in one hop; getCalibrationEpoch: caller services/data-archive/refusal-capture.ts:261; also called from F->closed, VTS, E->F | E-F |
| `server/core/metrics/cost-metrics.ts` | (whole file) | 1-393 | E->E | all resolved functions in one hop; getCachedSpread: caller core/rtb/ready_to_buy_service.ts:745 |  |
| `server/core/metrics/directional-bias-store.ts` | (whole file) | 1-499 | A->B | all resolved functions in one hop; getGlobalDbsMinSampleCount: caller core/metrics/directional-bias-store.ts:270; also called from ctl | B-D |
| `server/core/metrics/directional-bias.ts` | (whole file) | 1-346 | A->B | all resolved functions in one hop; computeDirectionalBias: caller asset_classes/xstock_spot/scanner.ts:862 |  |
| `server/core/metrics/macro-modifier.ts` | (whole file) | 1-446 | D->E | all resolved functions in one hop; clamp: caller core/metrics/macro-modifier.ts:364; also called from ctl | B-D |
| `server/core/metrics/market-metrics.ts` | (whole file) | 1-81 | ctl | all resolved functions in one hop; getVolatilityCache: caller routes/dse.ts:56 | E-E |
| `server/core/metrics/market-regime.ts` | computeVolatility | 95-113 | B->D | caller core/metrics/market-regime.ts:243 |  |
| `server/core/metrics/market-regime.ts` | computeMomentum | 115-137 | B->D | caller core/metrics/market-regime.ts:249; also called from D->E |  |
| `server/core/metrics/market-regime.ts` | computeADX | 139-184 | B->D | caller core/metrics/market-regime.ts:250; also called from D->E |  |
| `server/core/metrics/market-regime.ts` | calculatePairRegime | 231-374 | B->D | caller core/metrics/regime-phase.ts:430; also called from D->E, E->E |  |
| `server/core/metrics/market-regime.ts` | getRegimeWeight | 376-378 | B->D | caller services/market-context-engine.ts:1466 |  |
| `server/core/metrics/market-regime.ts` | calculateRegimeScore | 389-423 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:713; also called from VTS |  |
| `server/core/metrics/market-regime.ts` | getDynamicRegimeScore | 429-456 | UNSURE | no caller found by grep |  |
| `server/core/metrics/market-regime.ts` | isHighConfidenceRegime | 458-460 | UNSURE | no caller found by grep |  |
| `server/core/metrics/market-regime.ts` | getNormalizedRegime | 499-531 | UNSURE | no caller found by grep |  |
| `server/core/metrics/market-regime.ts` | getNormalizedRegimeWithDetails | 537-577 | VTS | caller services/vts-runner.ts:1685 | B-D |
| `server/core/metrics/market-regime.ts` | isRegimeStatsWarmedUp | 582-586 | UNSURE | no caller found by grep |  |
| `server/core/metrics/market-regime.ts` | resetRegimeRollingStats | 592-600 | VTS | caller routes/vts.ts:885 | B-D |
| `server/core/metrics/market-regime.ts` | logRegimeZScoreVerification | 606-617 | VTS | caller routes/vts.ts:891 | B-D |
| `server/core/metrics/market-regime.ts` | verifyRegimeInputIntegrity | 624-631 | VTS | caller routes/vts.ts:888 | B-D |
| `server/core/metrics/market-regime.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/metrics/multi-tf-agreement.ts` | (whole file) | 1-248 | D->E | all resolved functions in one hop; computeMultiTfAgreement: caller services/signal-orchestrator.ts:2072; also called from VTS | B-D |
| `server/core/metrics/outcome-feedback-store.ts` | OutcomeFeedbackStore.constructor | 120-122 | UNSURE | constructor; instance creation not traced |  |
| `server/core/metrics/outcome-feedback-store.ts` | OutcomeFeedbackStore.key | 134-136 | D->E | caller core/metrics/outcome-feedback-store.ts:397; also called from F->closed | B-D,F-closed |
| `server/core/metrics/outcome-feedback-store.ts` | OutcomeFeedbackStore.isSourceShapeKey | 143-146 | UNSURE | only callers are off-map or themselves unreached: core/metrics/outcome-feedback-store.ts:197, core/metrics/outcome-feedback-store.ts:248 |  |
| `server/core/metrics/outcome-feedback-store.ts` | OutcomeFeedbackStore.isAssetClassShapeKey | 148-152 | UNSURE | only callers are off-map or themselves unreached: core/metrics/outcome-feedback-store.ts:198, core/metrics/outcome-feedback-store.ts:250 |  |
| `server/core/metrics/outcome-feedback-store.ts` | OutcomeFeedbackStore.normalizeEntry | 159-167 | UNSURE | only callers are off-map or themselves unreached: core/metrics/outcome-feedback-store.ts:203, core/metrics/outcome-feedback-store.ts:253 |  |
| `server/core/metrics/outcome-feedback-store.ts` | OutcomeFeedbackStore.loadFromDisk | 169-277 | UNSURE | only callers are off-map or themselves unreached: core/metrics/outcome-feedback-store.ts:121 |  |
| `server/core/metrics/outcome-feedback-store.ts` | OutcomeFeedbackStore.saveToDisk | 279-298 | F->closed | caller core/metrics/outcome-feedback-store.ts:382; also called from ctl |  |
| `server/core/metrics/outcome-feedback-store.ts` | OutcomeFeedbackStore.updateEma | 312-387 | F->closed | caller services/active-execution-engine.ts:6754; also called from VTS |  |
| `server/core/metrics/outcome-feedback-store.ts` | OutcomeFeedbackStore.peek | 396-398 | D->E | caller services/signal-orchestrator.ts:1931; also called from VTS | B-D,F-closed |
| `server/core/metrics/outcome-feedback-store.ts` | OutcomeFeedbackStore.size | 401-403 | B->D | caller services/market-context-engine.ts:861; also called from ctl, G, E->F, D->E, VTS |  |
| `server/core/metrics/outcome-feedback-store.ts` | OutcomeFeedbackStore.evictExpired | 409-422 | ctl | caller services/market-context-engine.ts:759 | B-D,F-closed |
| `server/core/metrics/outcome-feedback-store.ts` | OutcomeFeedbackStore.clear | 425-427 | UNSURE | no caller found by grep |  |
| `server/core/metrics/outcome-feedback-store.ts` | computeOutcomeFeedbackFactor | 447-462 | D->E | caller services/signal-orchestrator.ts:1932; also called from VTS | B-D,F-closed |
| `server/core/metrics/outcome-feedback-store.ts` | buildB67_4Alternate | 473-514 | D->E | caller services/factor-ablation-builders.ts:164 | B-D,F-closed |
| `server/core/metrics/outcome-feedback-store.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/metrics/pair-correlation.ts` | (whole file) | 1-417 | B->D | all resolved functions in one hop; inferIntervalMinutes: caller core/metrics/pair-correlation.ts:176 |  |
| `server/core/metrics/quality_index.ts` | (whole file) | 1-336 | D->E | all resolved functions in one hop; clamp01: caller core/metrics/quality_index.ts:49 | B-D |
| `server/core/metrics/regime-age-factor.ts` | (whole file) | 1-207 | D->E | all resolved functions in one hop; computeFreshnessFactor: caller services/signal-orchestrator.ts:1911; also called from VTS | B-D |
| `server/core/metrics/regime-inputs.ts` | readRegimeInputs | 98-118 | D->E | caller services/signal-orchestrator.ts:995 | B-D,E-E |
| `server/core/metrics/regime-inputs.ts` | computeRefreshRegimeInputs | 136-191 | E->E | caller core/rtb/ready_to_buy_service.ts:777 |  |
| `server/core/metrics/regime-inputs.ts` | getRegimeInputsMissStats | 214-220 | D->E | caller core/metrics/regime-inputs.ts:235 | B-D,E-E |
| `server/core/metrics/regime-inputs.ts` | recordRegimeInputsMiss | 229-276 | D->E | caller services/signal-orchestrator.ts:1005; also called from E->E | B-D,E-E |
| `server/core/metrics/regime-inputs.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/metrics/regime-phase.ts` | RegimePhaseStore.constructor | 149-151 | UNSURE | constructor; instance creation not traced |  |
| `server/core/metrics/regime-phase.ts` | RegimePhaseStore.loadFromDisk | 153-225 | UNSURE | only callers are off-map or themselves unreached: core/metrics/regime-phase.ts:150 |  |
| `server/core/metrics/regime-phase.ts` | RegimePhaseStore.stageHydrate | 244-275 | UNSURE | only callers are off-map or themselves unreached: core/metrics/regime-phase.ts:177, core/metrics/regime-phase.ts:204 |  |
| `server/core/metrics/regime-phase.ts` | RegimePhaseStore.commitHydrate | 278-292 | UNSURE | only callers are off-map or themselves unreached: core/metrics/regime-phase.ts:186, core/metrics/regime-phase.ts:205 |  |
| `server/core/metrics/regime-phase.ts` | RegimePhaseStore._hydrateForTests | 295-300 | UNSURE | test-only helper by name; no production caller |  |
| `server/core/metrics/regime-phase.ts` | RegimePhaseStore.saveToDisk | 302-320 | B->D | caller core/metrics/regime-phase.ts:348 |  |
| `server/core/metrics/regime-phase.ts` | RegimePhaseStore.tick | 332-368 | B->D | caller services/market-context-engine.ts:1432; also called from D->E, VTS |  |
| `server/core/metrics/regime-phase.ts` | RegimePhaseStore.backfillFromHistory | 394-461 | B->D | caller core/metrics/regime-phase.ts:359 |  |
| `server/core/metrics/regime-phase.ts` | RegimePhaseStore.peekAgeMs | 476-480 | D->E | caller services/signal-orchestrator.ts:1910; also called from VTS | B-D |
| `server/core/metrics/regime-phase.ts` | RegimePhaseStore.size | 483-485 | B->D | caller services/market-context-engine.ts:861; also called from ctl, D->E, VTS |  |
| `server/core/metrics/regime-phase.ts` | RegimePhaseStore.clear | 488-490 | UNSURE | no caller found by grep |  |
| `server/core/metrics/regime-phase.ts` | computePhase | 503-512 | B->D | caller services/market-context-engine.ts:1437 |  |
| `server/core/metrics/regime-phase.ts` | applyPhasePreference | 530-548 | D->E | caller services/signal-orchestrator.ts:1886; also called from VTS | B-D |
| `server/core/metrics/regime-phase.ts` | buildB67_2Alternate | 570-604 | D->E | caller services/factor-ablation-builders.ts:154 | B-D |
| `server/core/metrics/regime-phase.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/metrics/volume-regime.ts` | (whole file) | 1-225 | D->E | all resolved functions in one hop; computeVolumeRegime: caller services/signal-orchestrator.ts:1957; also called from VTS | B-D |
| `server/core/observability/active-funnel-tracker.ts` | rtbRefreshPassResidual | 160-162 | UNSURE | no caller found by grep |  |
| `server/core/observability/active-funnel-tracker.ts` | migrateLegacyPassthroughKey | 240-256 | UNSURE | only callers are off-map or themselves unreached: core/observability/active-funnel-tracker.ts:333 |  |
| `server/core/observability/active-funnel-tracker.ts` | _blank | 258-274 | B->D | caller core/observability/active-funnel-tracker.ts:296; also called from ctl | all |
| `server/core/observability/active-funnel-tracker.ts` | _key | 282-282 | B->D | caller core/observability/active-funnel-tracker.ts:294; also called from ctl, D->E | all |
| `server/core/observability/active-funnel-tracker.ts` | _parseKey | 283-286 | UNSURE | only callers are off-map or themselves unreached: core/observability/active-funnel-tracker.ts:288 |  |
| `server/core/observability/active-funnel-tracker.ts` | _isKnownKey | 287-290 | UNSURE | only callers are off-map or themselves unreached: core/observability/active-funnel-tracker.ts:322 |  |
| `server/core/observability/active-funnel-tracker.ts` | _get | 292-298 | B->D | caller core/observability/active-funnel-tracker.ts:417; also called from D->E, E->E | all |
| `server/core/observability/active-funnel-tracker.ts` | reloadCheckpointFromDisk | 311-346 | UNSURE | only callers are off-map or themselves unreached: core/observability/active-funnel-tracker.ts:347 |  |
| `server/core/observability/active-funnel-tracker.ts` | _writeCheckpoint | 349-356 | UNSURE | test-only helper by name; no production caller |  |
| `server/core/observability/active-funnel-tracker.ts` | getActiveFunnelStartedAt | 362-362 | ctl | caller routes.ts:13313 |  |
| `server/core/observability/active-funnel-tracker.ts` | recordActiveSignalsGenerated | 371-374 | D->E | caller services/signal-orchestrator.ts:657 | all |
| `server/core/observability/active-funnel-tracker.ts` | recordActivePreSqeReject | 377-383 | D->E | caller services/signal-orchestrator.ts:672 | all |
| `server/core/observability/active-funnel-tracker.ts` | recordActivePostSqeReject | 389-392 | D->E | caller services/signal-orchestrator.ts:1539 | all |
| `server/core/observability/active-funnel-tracker.ts` | recordActiveStrategyNull | 410-427 | B->D | caller services/signal-orchestrator.ts:3144 | all |
| `server/core/observability/active-funnel-tracker.ts` | recordActiveGridPassthrough | 450-453 | D->E | caller services/signal-orchestrator.ts:817 | all |
| `server/core/observability/active-funnel-tracker.ts` | recordActiveStrategyAttrition | 455-458 | B->D | caller services/signal-orchestrator.ts:2934 | all |
| `server/core/observability/active-funnel-tracker.ts` | extractSqeGateId | 465-474 | D->E | caller core/observability/active-funnel-tracker.ts:495 | all |
| `server/core/observability/active-funnel-tracker.ts` | recordActiveSqeEvaluation | 481-504 | D->E | caller services/signal-orchestrator.ts:1392; also called from E->E | all |
| `server/core/observability/active-funnel-tracker.ts` | recordActiveRtbRefresh | 509-518 | E->E | caller core/rtb/ready_to_buy_service.ts:1174; also called from E->F | all |
| `server/core/observability/active-funnel-tracker.ts` | getActiveFunnelStats | 525-566 | ctl | caller routes.ts:13313 |  |
| `server/core/observability/active-funnel-tracker.ts` | hasActiveFunnelActivity | 570-580 | ctl | caller routes.ts:13313 |  |
| `server/core/observability/active-funnel-tracker.ts` | resetActiveFunnelStats | 583-587 | UNSURE | no caller found by grep |  |
| `server/core/observability/active-funnel-tracker.ts` | _writeRawCheckpointForTest | 591-594 | UNSURE | test-only helper by name; no production caller |  |
| `server/core/observability/active-funnel-tracker.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/observability/entry-gate-evidence.ts` | parseWindows | 15-37 | UNSURE | only callers are off-map or themselves unreached: core/observability/entry-gate-evidence.ts:39 |  |
| `server/core/observability/entry-gate-evidence.ts` | scheduleDrain | 53-57 | B->D | caller core/observability/entry-gate-evidence.ts:76 | D-E,E-E |
| `server/core/observability/entry-gate-evidence.ts` | recordLoss | 59-62 | B->D | caller core/observability/entry-gate-evidence.ts:80 | D-E,E-E |
| `server/core/observability/entry-gate-evidence.ts` | flushEvidence | 64-85 | B->D | caller core/observability/entry-gate-evidence.ts:56 | D-E,E-E |
| `server/core/observability/entry-gate-evidence.ts` | recordEvidence | 87-94 | B->D | caller core/observability/entry-gate-evidence.ts:234; also called from ctl, E->E | D-E,E-E |
| `server/core/observability/entry-gate-evidence.ts` | observeEntryGateClock | 100-114 | ctl | caller services/central-clock.ts:126 | D-E,E-E |
| `server/core/observability/entry-gate-evidence.ts` | observeEntryGateRefresh | 118-134 | E->E | caller services/rtb-refresh-service.ts:233 |  |
| `server/core/observability/entry-gate-evidence.ts` | readQueueSnapshot | 136-157 | E->E | caller core/observability/entry-gate-evidence.ts:133 |  |
| `server/core/observability/entry-gate-evidence.ts` | readEntryGateQueueSnapshot | 159-170 | E->E | caller core/observability/entry-gate-evidence.ts:141 |  |
| `server/core/observability/entry-gate-evidence.ts` | newEntryGateInstance | 223-225 | UNSURE | only callers are off-map or themselves unreached: services/signal-orchestrator.ts:221, services/signal-orchestrator.ts:408 |  |
| `server/core/observability/entry-gate-evidence.ts` | startEntryGateScan | 227-236 | B->D | caller services/signal-orchestrator.ts:2305 | D-E,E-E |
| `server/core/observability/entry-gate-evidence.ts` | endEntryGateScan | 241-246 | B->D | caller services/signal-orchestrator.ts:2781 | D-E,E-E |
| `server/core/observability/entry-gate-evidence.ts` | planEntryGateEvaluation | 248-265 | B->D | caller services/signal-orchestrator.ts:2612 | D-E,E-E |
| `server/core/observability/entry-gate-evidence.ts` | observeEntryGateEvaluation | 267-302 | B->D | caller core/observability/entry-gate-evidence.ts:263; also called from D->E | D-E,E-E |
| `server/core/observability/entry-gate-evidence.ts` | classifyEntryGateUpsertError | 306-316 | D->E | caller core/rtb/ready_to_buy_service.ts:3051 |  |
| `server/core/observability/entry-gate-evidence.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/rtb/plan-age-limit.ts` | (whole file) | 1-24 | E->F | all resolved functions in one hop; decidePlanAge: caller core/rtb/ready_to_buy_service.ts:1897 |  |
| `server/core/rtb/ready_to_buy_service.ts` | getTclWarmupThreshold | 243-250 | ctl | caller core/rtb/ready_to_buy_service.ts:3200 | D-E,E-E,E-F |
| `server/core/rtb/ready_to_buy_service.ts` | getFinalscoreDecayLambda | 257-264 | E->E | caller core/rtb/ready_to_buy_service.ts:329 |  |
| `server/core/rtb/ready_to_buy_service.ts` | rankRiskFloorPrice | 290-294 | E->F | caller core/rtb/ready_to_buy_service.ts:2302 |  |
| `server/core/rtb/ready_to_buy_service.ts` | computeRankRiskFloor | 302-308 | E->F | caller core/rtb/ready_to_buy_service.ts:293 |  |
| `server/core/rtb/ready_to_buy_service.ts` | calculateDecayPenalty | 323-341 | E->E | caller core/rtb/ready_to_buy_service.ts:836 |  |
| `server/core/rtb/ready_to_buy_service.ts` | getFinalScoreDecayFactor | 347-352 | UNSURE | no caller found by grep |  |
| `server/core/rtb/ready_to_buy_service.ts` | getGeometryVolatilityShiftThreshold | 355-357 | E->E | caller core/rtb/ready_to_buy_service.ts:388 |  |
| `server/core/rtb/ready_to_buy_service.ts` | getGeometrySpreadShiftThreshold | 358-360 | E->E | caller core/rtb/ready_to_buy_service.ts:393 |  |
| `server/core/rtb/ready_to_buy_service.ts` | getGeometryMaxAgeMs | 361-363 | E->E | caller core/rtb/ready_to_buy_service.ts:383 |  |
| `server/core/rtb/ready_to_buy_service.ts` | shouldRecalculateGeometry | 372-398 | E->E | caller core/rtb/ready_to_buy_service.ts:808 |  |
| `server/core/rtb/ready_to_buy_service.ts` | normalizePairKey | 407-419 | D->E | caller core/rtb/ready_to_buy_service.ts:2749; also called from E->E, ctl, E->F |  |
| `server/core/rtb/ready_to_buy_service.ts` | simpleHash | 427-434 | UNSURE | only callers are off-map or themselves unreached: core/rtb/ready_to_buy_service.ts:445 |  |
| `server/core/rtb/ready_to_buy_service.ts` | calculateRefreshStaggerMs | 443-447 | UNSURE | no caller found by grep |  |
| `server/core/rtb/ready_to_buy_service.ts` | chunkArray | 455-461 | E->E | caller core/rtb/ready_to_buy_service.ts:1047 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.recordQueueFailure | 588-600 | D->E | caller services/signal-orchestrator.ts:1795 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.getQueueFailureStats | 603-605 | ctl | root set from hop map s2 / the function body role | D-E,E-E,E-F |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.constructor | 607-611 | ctl | root set from hop map s2 / the function body role | D-E,E-E,E-F |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.setEngineStartTime | 617-621 | ctl | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:2122, startup/trading-bootstrap.ts:61 | D-E,E-E,E-F |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.clearEngineStartTime | 627-630 | ctl | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:2270, services/active-execution-engine.ts:2520 | D-E,E-E,E-F |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService._refreshKey | 638-640 | E->E | caller core/rtb/ready_to_buy_service.ts:668; also called from ctl, E->F |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.getSignalRefreshState | 642-656 | ctl | root set from hop map s2 / the function body role; caller core/rtb/ready_to_buy_service.ts:1002, core/rtb/ready_to_buy_service.ts:1078 | D-E,E-E,E-F |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.isSignalRefreshing | 658-660 | E->F | caller core/rtb/ready_to_buy_service.ts:1880 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.isRowClaimed | 663-665 | UNSURE | no caller found by grep |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService._dropState | 667-669 | E->E | caller core/rtb/ready_to_buy_service.ts:1012; also called from ctl, E->F |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService._dropModeState | 672-683 | ctl | caller core/rtb/ready_to_buy_service.ts:2712 | D-E,E-E,E-F |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService._memoryParked | 686-692 | E->E | caller core/rtb/ready_to_buy_service.ts:987; also called from E->F |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.acquireRefreshedInputs | 720-927 | E->E | caller core/rtb/ready_to_buy_service.ts:1111 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.refreshAndRank | 945-1499 | E->E | root set from hop map s2 / the function body role; caller services/rtb-refresh-service.ts:536 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.isRefreshComplete | 1508-1512 | E->E | caller core/rtb/ready_to_buy_service.ts:1490 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.setRefreshComplete | 1514-1517 | E->E | caller core/rtb/ready_to_buy_service.ts:949 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService._tallyPricedHour | 1532-1550 | E->E | caller core/rtb/ready_to_buy_service.ts:1211 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService._tallyPriceOutcome | 1552-1555 | E->E | caller core/rtb/ready_to_buy_service.ts:1193 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService._archiveRtbPrice | 1557-1575 | E->E | caller core/rtb/ready_to_buy_service.ts:1198 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService._maybeArchivePriceShadow | 1582-1617 | E->E | caller core/rtb/ready_to_buy_service.ts:1209 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.logRtbTrace | 1623-1639 | D->E | caller core/rtb/ready_to_buy_service.ts:3042; also called from E->E, E->F |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.warnDiagnosticWriteFailedOnce | 1643-1647 | D->E | caller core/rtb/ready_to_buy_service.ts:1637 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.getQueuedSignals | 1679-1709 | D->E | caller core/rtb/ready_to_buy_service.ts:3124; also called from E->E, ctl, E->F |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.getQueueDepth | 1725-1739 | ctl | root set from hop map s2 / the function body role | D-E,E-E,E-F |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.getQueueStats | 1744-1776 | ctl | root set from hop map s2 / the function body role; caller routes.ts:9078, routes.ts:17589 | D-E,E-E,E-F |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.expireSignal | 1782-1817 | ctl | caller core/rtb/ready_to_buy_service.ts:2247 | D-E,E-E,E-F |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.promoteSignal | 1844-1973 | E->F | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:7399 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.finalizePromotion | 1991-2044 | E->F | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:7428 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService._disposeRow | 2047-2070 | E->F | caller core/rtb/ready_to_buy_service.ts:2022 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService._faultPark | 2073-2079 | E->F | caller core/rtb/ready_to_buy_service.ts:2030 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService._owedDelete | 2085-2103 | E->F | caller core/rtb/ready_to_buy_service.ts:2004 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService._memoryPark | 2106-2110 | E->F | caller core/rtb/ready_to_buy_service.ts:2052 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService._park | 2113-2122 | E->F | caller core/rtb/ready_to_buy_service.ts:2050 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.parkUnclaimed | 2130-2172 | E->F | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:7298 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService._retryPendingDeletes | 2179-2197 | E->F | caller core/rtb/ready_to_buy_service.ts:1997 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService._promotionSetting | 2203-2225 | E->F | caller core/rtb/ready_to_buy_service.ts:1950 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService._err | 2227-2229 | E->F | caller core/rtb/ready_to_buy_service.ts:1893 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.reEvaluateQueue | 2235-2284 | ctl | caller routes.ts:9142 | D-E,E-E,E-F |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.passesGeometryFloor | 2292-2303 | E->F | caller core/rtb/ready_to_buy_service.ts:2490 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.computeRankKey | 2314-2316 | E->F | caller core/rtb/ready_to_buy_service.ts:2337 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.getDisplayRankKey | 2331-2339 | E->F | caller services/active-execution-engine.ts:7386; also called from ctl |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.signalRMultiple | 2351-2371 | E->F | caller core/rtb/ready_to_buy_service.ts:2315 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.rMultipleCore | 2382-2422 | E->F | caller core/rtb/ready_to_buy_service.ts:2357 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.getRankedSignals | 2430-2530 | E->F | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:7111 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.captureShadowPool | 2548-2687 | E->F | caller core/rtb/ready_to_buy_service.ts:2525 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.clearQueue | 2693-2721 | ctl | root set from hop map s2 / the function body role; caller routes.ts:9173, routes.ts:11342 | D-E,E-E,E-F |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.queueSQESignal | 2738-3116 | D->E | root set from hop map s2 / the function body role; caller services/signal-orchestrator.ts:1793 |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.getPoolSize | 3123-3126 | D->E | caller core/rtb/ready_to_buy_service.ts:3106; also called from ctl, E->F |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.isTCLActive | 3137-3168 | UNSURE | no caller found by grep |  |
| `server/core/rtb/ready_to_buy_service.ts` | ReadyToBuyService.getTCLStatus | 3174-3214 | ctl | root set from hop map s2 / the function body role; caller routes.ts:9112, routes.ts:9143 | D-E,E-E,E-F |
| `server/core/rtb/ready_to_buy_service.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/rtb/rtb-dedup-survivor.ts` | (whole file) | 1-56 | E->E | all resolved functions in one hop; survivorRank: caller core/rtb/rtb-dedup-survivor.ts:51 |  |
| `server/core/rtb/rtb-price-retirement.ts` | (whole file) | 1-68 | E->E | all resolved functions in one hop; decideRetirement: caller core/rtb/ready_to_buy_service.ts:1191 |  |
| `server/core/rtb/tcl_watchdog.ts` | (whole file) | 1-279 | E->E2 | all resolved functions in one hop; constructor: root set from hop map s2 / the function body role |  |
| `server/core/trading/crypto-birth-levels.ts` | levelGeometryOf | 30-33 | B->D | caller services/signal-orchestrator.ts:3742; also called from E->E, E->F, D->E | D-E |
| `server/core/trading/crypto-birth-levels.ts` | levelGeometryStampOf | 39-43 | E->F | caller services/active-execution-engine.ts:7797 | D-E |
| `server/core/trading/crypto-birth-levels.ts` | makerEntryOf | 50-54 | D->E | caller services/signal-orchestrator.ts:1215; also called from E->E, E->F |  |
| `server/core/trading/crypto-birth-levels.ts` | basisOf | 57-59 | D->E | caller core/trading/crypto-birth-levels.ts:53 |  |
| `server/core/trading/crypto-birth-levels.ts` | sidedRewardToRisk | 66-73 | D->E | caller services/signal-orchestrator.ts:1307 |  |
| `server/core/trading/crypto-birth-levels.ts` | finitePos | 131-131 | D->E | caller core/trading/crypto-birth-levels.ts:137 |  |
| `server/core/trading/crypto-birth-levels.ts` | readSidedStamp | 133-139 | D->E | caller core/trading/crypto-birth-levels.ts:52 |  |
| `server/core/trading/crypto-birth-levels.ts` | baseCryptoLevelsAtBirth | 141-206 | D->E | caller services/signal-orchestrator.ts:697 |  |
| `server/core/trading/crypto-birth-levels.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/trading/crypto-touch.ts` | selectCryptoTouch | 226-270 | D->E | caller services/rtb-retirement-ask.ts:48; also called from G, VTS | G,E-F |
| `server/core/trading/crypto-touch.ts` | transactableSide | 273-276 | G | caller services/active-execution-engine.ts:2713; also called from VTS |  |
| `server/core/trading/crypto-touch.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/trading/entry-booking.ts` | refuseTakerBooking | 34-38 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:1149; also called from E->E, E->F, VTS | E-F |
| `server/core/trading/entry-booking.ts` | bookedQuantity | 41-45 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:1198; also called from VTS | E-F |
| `server/core/trading/entry-booking.ts` | entryFillShadow | 55-63 | E->E | caller core/rtb/ready_to_buy_service.ts:1594; also called from E->F | E-F |
| `server/core/trading/entry-booking.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/trading/entry-window.ts` | entryWindowRefusal | 21-27 | B->D | caller core/trading/entry-window.ts:37; also called from E->F | D-E,E-F |
| `server/core/trading/entry-window.ts` | entryWindowRefusalAt | 34-38 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:1156; also called from D->E, E->E, VTS | D-E,E-F |
| `server/core/trading/entry-window.ts` | cheaperSideRecord | 48-55 | E->F | caller services/active-execution-engine.ts:8374 |  |
| `server/core/trading/entry-window.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/trading/exit-price-age.ts` | (whole file) | 1-42 | G | all resolved functions in one hop; judgeExitPriceAge: caller services/active-execution-engine.ts:4047 |  |
| `server/core/trading/exit-trigger.ts` | (whole file) | 1-99 | G | all resolved functions in one hop; usable: caller core/trading/exit-trigger.ts:72 |  |
| `server/core/trading/fill-economics.ts` | (whole file) | 1-285 | E->E | all resolved functions in one hop; composeAskEntryMidExitFriction: caller core/trading/fill-economics.ts:159 | D-E,E-F |
| `server/core/trading/level-build-config.ts` | (whole file) | 1-66 | B->D | all resolved functions in one hop; readCryptoLevelBuildKnobs: caller services/signal-orchestrator.ts:3076; also called from ctl, D->E, VTS | D-E |
| `server/core/trading/level-rebase.ts` | (whole file) | 1-236 | B->D | all resolved functions in one hop; isMixed: caller core/trading/level-rebase.ts:82 | D-E,E-F |
| `server/core/trading/paper-maker-refusal-evidence.ts` | (whole file) | 1-123 | G | all resolved functions in one hop; clockAllowanceMs: caller core/trading/paper-maker-refusal-evidence.ts:67 |  |
| `server/core/trading/pending-maker-logic.ts` | tradedThrough | 28-31 | B->D | caller core/trading/pending-maker-logic.ts:41; also called from G | G |
| `server/core/trading/pending-maker-logic.ts` | isMarketableAtPlacement | 39-42 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:1050; also called from E->F, VTS | G |
| `server/core/trading/pending-maker-logic.ts` | evaluatePendingMaker | 48-70 | G | caller services/active-execution-engine.ts:2757; also called from VTS |  |
| `server/core/trading/pending-maker-logic.ts` | decideTargetRestExpiry | 82-90 | G | caller services/active-execution-engine.ts:4604 |  |
| `server/core/trading/pending-maker-logic.ts` | resolveTargetExitPolicyForClose | 97-104 | F->closed | caller services/active-execution-engine.ts:6529 | G |
| `server/core/trading/pending-maker-logic.ts` | permitsTargetTakerFallback | 107-109 | G | caller services/active-execution-engine.ts:4674 |  |
| `server/core/trading/pending-maker-logic.ts` | makerFillPrice | 117-119 | G | caller services/active-execution-engine.ts:2783; also called from VTS |  |
| `server/core/trading/pending-maker-logic.ts` | planTwin | 181-270 | B->D | caller services/vts-runner.ts:5494 | G |
| `server/core/trading/pending-maker-logic.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/trading/venue-mark-actionable.ts` | (whole file) | 1-54 | G | all resolved functions in one hop; isNonActionableVenueMark: caller services/active-execution-engine.ts:4080 |  |
| `server/core/trading/witness-vouch.ts` | (whole file) | 1-48 | F->closed | all resolved functions in one hop; decideWitnessVouch: caller services/active-execution-engine.ts:6165 | G |
| `server/db-outage.ts` | (whole file) | 1-65 | G | all resolved functions in one hop; isNeverOutageCode: caller db-outage.ts:62 |  |
| `server/db.ts` | (whole file) | 1-183 | ctl | shared infrastructure or config used by several hops |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | parseVenueTimestampMs | 215-219 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1178 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | recordVenueTimestampPresence | 264-268 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1184 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | getVenueTimestampPresence | 269-275 | ctl | caller routes.ts:7741 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | __resetVenueTimestampPresenceForTest | 278-280 | UNSURE | test-only helper by name; no production caller |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | fetchAssetPairsPrecisionSnapshot | 317-338 | UNSURE | only callers are off-map or themselves unreached: exchanges/kraken/kraken-websocket-adapter.ts:351 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | readAssetPairsPrecision | 347-353 | UNSURE | only callers are off-map or themselves unreached: exchanges/kraken/kraken-websocket-adapter.ts:494 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | __resetAssetPairsPrecisionCacheForTest | 356-359 | UNSURE | test-only helper by name; no production caller |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | isBoundedPrecision | 362-364 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1313 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.emitPriceTick | 386-388 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1197 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.bumpBookEpoch | 471-473 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1404; also called from F->closed |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.constructor | 622-640 | UNSURE | constructor; instance creation not traced |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.bindTradingModeGetter | 648-651 | UNSURE | only callers are off-map or themselves unreached: services/live-pricing-adapter.ts:1658 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.resolveTradingMode | 659-676 | UNSURE | only callers are off-map or themselves unreached: exchanges/kraken/kraken-websocket-adapter.ts:1706 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.start | 678-706 | H0 | root set from hop map s2 / the function body role; caller index.ts:1145, services/active-execution-engine.ts:2060 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.stop | 708-742 | E->F | caller core/rtb/ready_to_buy_service.ts:2397; also called from ctl |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.cleanup | 744-754 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:779; also called from E->F |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.connect | 756-802 | H0 | root set from hop map s2 / the function body role; caller exchanges/kraken/kraken-websocket-adapter.ts:705, exchanges/kraken/kraken-websocket-adapter.ts:1811 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.handleOpen | 804-895 | H0 | root set from hop map s2 / the function body role; caller exchanges/kraken/kraken-websocket-adapter.ts:787 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.handleMessage | 897-974 | H0 | root set from hop map s2 / the function body role; caller exchanges/kraken/kraken-websocket-adapter.ts:788 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.handleSystemMessage | 976-1027 | H0 | root set from hop map s2 / the function body role |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.handleV2SystemMessage | 1032-1106 | H0 | root set from hop map s2 / the function body role; caller exchanges/kraken/kraken-websocket-adapter.ts:943 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.handleV2TickerUpdate | 1112-1287 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:915 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.handleInstrumentMessage | 1302-1322 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:927 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.handleV2BookUpdate | 1324-1544 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:935 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.handleTickerUpdate | 1546-1687 | UNSURE | no caller found by grep |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.throttledBroadcast | 1694-1736 | UNSURE | no caller found by grep |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.handleClose | 1738-1763 | H0 | root set from hop map s2 / the function body role; caller exchanges/kraken/kraken-websocket-adapter.ts:792 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.handleError | 1765-1767 | H0 | root set from hop map s2 / the function body role; caller exchanges/kraken/kraken-websocket-adapter.ts:794 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.handlePong | 1769-1771 | H0 | root set from hop map s2 / the function body role; caller exchanges/kraken/kraken-websocket-adapter.ts:795 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.startHeartbeat | 1773-1791 | H0 | root set from hop map s2 / the function body role; caller exchanges/kraken/kraken-websocket-adapter.ts:830 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.scheduleReconnect | 1793-1813 | H0 | root set from hop map s2 / the function body role; caller exchanges/kraken/kraken-websocket-adapter.ts:800, exchanges/kraken/kraken-websocket-adapter.ts:1751 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.subscribeToSymbols | 1815-1907 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:849; also called from ctl, D->E |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.unsubscribeFromSymbols | 1909-1969 | F->closed | caller services/active-execution-engine.ts:6821; also called from ctl | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.sendBookUnsubscribe | 1977-1990 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:4422; also called from F->closed |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.sendBookSubscribe | 1997-2017 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1892 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.settleBookSubscribe | 2020-2026 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1064 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.bumpMap | 2028-2030 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1075; also called from ctl |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.trackUnsubscribe | 2033-2041 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1988; also called from F->closed |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.normalToKrakenSymbol | 2043-2073 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1823; also called from F->closed, ctl |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.convertInternalToWsFormat | 2086-2113 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:2061 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.mapKrakenPairToInternalSymbol | 2119-2169 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:987 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.krakenToNormalSymbol | 2175-2190 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:2159 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.isHealthy | 2192-2199 | ctl | caller exchanges/kraken/kraken-websocket-adapter.ts:2489 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getSubscribedSymbols | 2201-2203 | D->E | caller core/rtb/ready_to_buy_service.ts:3085; also called from ctl | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getStaleSymbols | 2205-2216 | ctl | caller exchanges/kraken/kraken-websocket-adapter.ts:2269 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getUnrecognizedSymbols | 2221-2223 | UNSURE | no caller found by grep |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.clearUnrecognizedSymbols | 2228-2230 | UNSURE | no caller found by grep |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getDiagnostics | 2232-2275 | ctl | caller routes.ts:1902 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getPriceLogs | 2277-2279 | ctl | caller routes.ts:6948 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getPerSymbolTimingStats | 2284-2305 | ctl | caller routes.ts:6951 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.logPriceTickHealth | 2313-2366 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:2386 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.startPriceTickHealthLogging | 2372-2395 | H0 | root set from hop map s2 / the function body role; caller services/active-engine-service.ts:969 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.stopPriceTickHealthLogging | 2400-2407 | ctl | caller services/active-engine-service.ts:1371 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getI8EWsHealth | 2413-2479 | ctl | caller routes.ts:7019 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getStatus | 2481-2491 | ctl | caller routes.ts:9341 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getSymbolFrequencyInfo | 2503-2546 | ctl | caller routes.ts:11908 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.clearAllSubscriptions | 2552-2574 | H0 | feed subscription/book plumbing of the price input |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getSubscriptionStats | 2579-2586 | H0 | feed subscription/book plumbing of the price input |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getI7SubscriptionMap | 2592-2636 | H0 | feed subscription/book plumbing of the price input |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getFirstTickReceivedSymbols | 2641-2643 | ctl | caller routes.ts:9339 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getUnmappedTicks | 2651-2657 | ctl | caller routes.ts:9340 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.clearFirstTickTracking | 2662-2669 | ctl | caller routes.ts:9394 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.auditWebSocketCoverage | 2675-2732 | H0 | feed subscription/book plumbing of the price input |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.autoSubscribeMissingSymbols | 2738-2788 | H0 | feed subscription/book plumbing of the price input |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.splitByCarriedClass | 2796-2808 | ctl | caller exchanges/kraken/kraken-websocket-adapter.ts:2748 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.startSubscriptionHealthMonitoring | 2814-2849 | H0 | root set from hop map s2 / the function body role; caller routes.ts:9645 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.stopSubscriptionHealthMonitoring | 2854-2860 | H0 | feed subscription/book plumbing of the price input |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.validateSymbolMapIntegrity | 2866-2910 | ctl | caller routes.ts:9600 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getI7CoverageMap | 2915-2983 | H0 | feed subscription/book plumbing of the price input |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getSubscriptionHealthStatus | 2988-3026 | H0 | feed subscription/book plumbing of the price input |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.updateTickFrequency | 3033-3067 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1252 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.calculateRollingAverage | 3075-3084 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3061 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getRollingAverages | 3089-3101 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3110; also called from ctl |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.classifyTickFrequency | 3106-3140 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3066 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.triggerCorrectiveAction | 3145-3181 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3280 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.switchToBookChannel | 3186-3229 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3175 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.scheduleBookChannelRevert | 3234-3257 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3137 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.startTickFrequencyMonitoring | 3263-3286 | H0 | root set from hop map s2 / the function body role; caller exchanges/kraken/kraken-websocket-adapter.ts:3410, routes.ts:10446 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.stopTickFrequencyMonitoring | 3291-3297 | ctl | caller routes.ts:10463 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getTickFrequencyMetrics | 3302-3342 | ctl | caller routes.ts:10375 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.resetTickFrequencyData | 3347-3359 | ctl | caller routes.ts:10409 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getUnstableSymbols | 3364-3372 | ctl | caller routes.ts:10426 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getChannelHints | 3377-3379 | ctl | caller routes.ts:10480 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.ensureCoverageForOpenPositions | 3382-3405 | H0 | feed subscription/book plumbing of the price input |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.ensureTickMonitoringStarted | 3408-3411 | ctl | caller routes.ts:3621 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.setI8COpenPositionsProvider | 3418-3421 | ctl | caller services/active-execution-engine.ts:2065 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.i8cSubscribeAllOpenPositions | 3426-3457 | H0 | feed subscription/book plumbing of the price input |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.i8cSubscribeNewTrade | 3462-3470 | D->E | caller core/rtb/ready_to_buy_service.ts:3086; also called from E->F | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.i8cResubscribeAllOpenPositions | 3475-3498 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:863 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.startI8CSubscriptionAudit | 3503-3514 | H0 | root set from hop map s2 / the function body role; caller routes.ts:9757, services/active-execution-engine.ts:2108 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.stopI8CSubscriptionAudit | 3519-3525 | H0 | feed subscription/book plumbing of the price input |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.i8cRunSubscriptionAudit | 3530-3541 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3512 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.i8cRunOpenPositionAudit | 3543-3607 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3533 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.carriesClass | 3616-3626 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3635; also called from ctl, D->E, G, E->E |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getIntentClassRefusalCount | 3629-3631 | UNSURE | no caller found by grep |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.addIntentReason | 3634-3644 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3492; also called from D->E, ctl, E->E |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.releaseIntentReason | 3652-3663 | G | caller services/active-execution-engine.ts:3161; also called from ctl, F->closed |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.replaceIntentReasonSet | 3667-3678 | E->E | caller services/rtb-refresh-service.ts:383 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getIntentReasons | 3680-3682 | F->closed | caller services/active-execution-engine.ts:6825 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getSubscriptionIntent | 3684-3688 | UNSURE | no caller found by grep |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.restoreCandidates | 3696-3706 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3718 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.restoreIntent | 3713-3774 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:866 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getI8CSubscriptionHealth | 3779-3841 | H0 | feed subscription/book plumbing of the price input |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.startGlobalHeartbeatMonitor | 3850-3878 | H0 | root set from hop map s2 / the function body role; caller exchanges/kraken/kraken-websocket-adapter.ts:833 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.stopGlobalHeartbeatMonitor | 3883-3889 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3925 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.sendKeepalivePing | 3894-3910 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3875 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.reconnectWithBackoff | 3915-3949 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3869 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.startHealthMetricsLogger | 3954-3965 | H0 | root set from hop map s2 / the function body role; caller exchanges/kraken/kraken-websocket-adapter.ts:834 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.stopHealthMetricsLogger | 3970-3976 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3926 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.logHealthMetrics | 3981-4003 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3963 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.appendToHealthLog | 4008-4032 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:4002 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.incrementRestFallbackBlocked | 4037-4039 | H0 | caller services/live-pricing-adapter.ts:845 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.incrementRestFallbackAllowed | 4044-4046 | H0 | caller services/live-pricing-adapter.ts:901 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getHealthMetrics | 4051-4072 | ctl | caller routes.ts:10503 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.resetHealthMetrics | 4077-4083 | ctl | caller routes.ts:10602 | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getLatestPriceData | 4088-4108 | UNSURE | only callers are off-map or themselves unreached: services/monitoring/mini-book-integrity-monitor.ts:154 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getBookForFill | 4117-4141 | B->D | caller services/signal-orchestrator.ts:169; also called from G, E->F, D->E, VTS | H0,E-F,G |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getBookIntegrityCounters | 4153-4220 | H0 | feed subscription/book plumbing of the price input |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.truncateBook | 4224-4237 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1424 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.computeBookChecksumFromRaw | 4243-4262 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:4267 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.computeBookChecksum | 4263-4268 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1452 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.isBookTrusted | 4276-4278 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1224; also called from D->E, B->D, E->F, G, VTS |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getBookTrustState | 4280-4282 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:4277; also called from ctl, E->F |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.getBookGapStats | 4285-4287 | E->F | caller services/active-execution-engine.ts:563 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.countTrustedBooksUpdatedSince | 4294-4303 | E->F | caller services/active-execution-engine.ts:544 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.onBookChecksumMismatch | 4312-4358 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1459 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.rereadPrecisionAndJudge | 4366-4403 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:4354 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.requestBookResync | 4409-4429 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:885; also called from ctl |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.clearBookResync | 4431-4435 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:4325 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.onBookResyncTimeout | 4438-4449 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:4417 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.cancelBookChannel | 4452-4459 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:4328 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.confirmBookUntrusted | 4461-4493 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:4335 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.restoreBookTrust | 4496-4515 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1456 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.requestBookRecheck | 4522-4557 | H0 | feed subscription/book plumbing of the price input |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.checkSymbolKeyAgreement | 4565-4581 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:880 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.start90HeartbeatMonitor | 4591-4612 | H0 | root set from hop map s2 / the function body role; caller exchanges/kraken/kraken-websocket-adapter.ts:837 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.stop90HeartbeatMonitor | 4617-4623 | UNSURE | no caller found by grep |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.handleHeartbeatMessage | 4628-4630 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:902 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.softResubscribeAll | 4636-4693 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:4609 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.get90HealthMetrics | 4698-4704 | UNSURE | no caller found by grep |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.obj5Snapshot | 4705-4710 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:791 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.obj5ArmState | 4712-4725 | UNSURE | only callers are off-map or themselves unreached: exchanges/kraken/kraken-websocket-adapter.ts:4734 |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | KrakenWebSocketAdapter.markObj5OperatorSubscription | 4727-4729 | H0 | feed subscription/book plumbing of the price input |  |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/exchanges/kraken/kraken.ts` | makeHistoryKey | 17-19 | A->B | caller exchanges/kraken/kraken.ts:626 | H0,E-F |
| `server/exchanges/kraken/kraken.ts` | KrakenService.constructor | 87-93 | UNSURE | constructor; instance creation not traced |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.isMaintenanceMode | 95-97 | H0 | caller exchanges/kraken/kraken.ts:100 |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.checkMaintenanceMode | 99-104 | H0 | caller exchanges/kraken/kraken.ts:179; also called from E->F |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getRateLimitState | 106-119 | E->F | caller exchanges/kraken/kraken.ts:123; also called from ctl |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.checkRateLimitLockout | 121-136 | E->F | caller exchanges/kraken/kraken.ts:200 |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.handleRateLimitError | 138-150 | E->F | caller exchanges/kraken/kraken.ts:232 |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getCacheKey | 152-154 | ctl | caller exchanges/kraken/kraken.ts:443 | H0,E-F |
| `server/exchanges/kraken/kraken.ts` | KrakenService.isCacheValid | 156-162 | ctl | caller exchanges/kraken/kraken.ts:446 | H0,E-F |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getMessageSignature | 164-176 | E->F | caller exchanges/kraken/kraken.ts:215 |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.makePublicRequest | 178-196 | H0 | caller exchanges/kraken/kraken.ts:262; also called from ctl, A->B |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.makePrivateRequest | 198-241 | E->F | caller exchanges/kraken/kraken.ts:562; also called from ctl |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getServerTime | 244-246 | ctl | caller routes.ts:3471 | H0,E-F |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getAssetInfo | 248-250 | UNSURE | no caller found by grep |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getTradablePairs | 252-254 | A->B | caller services/market-scanner.ts:553; also called from ctl | H0,E-F |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getAssetPairs | 256-258 | UNSURE | only callers are off-map or themselves unreached: services/asset-capabilities.ts:67 |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getTicker | 260-263 | H0 | caller services/price-cache.ts:379; also called from ctl, G, A->B |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getTickers | 265-267 | UNSURE | no caller found by grep |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getOHLCData | 269-429 | A->B | caller exchanges/kraken/kraken.ts:636; also called from ctl, B->D, D->E, VTS | H0,E-F |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getOrderBook | 431-433 | UNSURE | only callers are off-map or themselves unreached: core/metrics/cost-metrics.ts:60, exchanges/kraken/kraken.ts:916 |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getRecentTrades | 435-439 | UNSURE | no caller found by grep |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getAccountBalance | 442-471 | ctl | caller routes.ts:4202 | H0,E-F |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getOpenOrders | 473-502 | UNSURE | no caller found by grep |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getClosedOrders | 504-533 | UNSURE | no caller found by grep |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.addOrder | 535-563 | E->F | caller services/active-execution-engine.ts:8201 |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.cancelOrder | 565-567 | UNSURE | only callers are off-map or themselves unreached: services/trading-engine.ts:583, services/trading-engine.ts:619 |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getCacheStats | 569-607 | ctl | caller routes.ts:15992 | H0,E-F |
| `server/exchanges/kraken/kraken.ts` | KrakenService.clearAllCaches | 609-615 | UNSURE | no caller found by grep |  |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getPairHistoryDays | 622-655 | A->B | caller services/market-scanner.ts:373 | H0,E-F |
| `server/exchanges/kraken/kraken.ts` | KrakenService.getEligiblePairs | 675-912 | ctl | caller routes.ts:14518 | H0,E-F |
| `server/exchanges/kraken/kraken.ts` | KrakenService.calculateProjectedSlippage | 914-949 | UNSURE | only callers are off-map or themselves unreached: services/trading-engine.ts:270 |  |
| `server/exchanges/kraken/kraken.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/exchanges/kraken/obj5-reconnect-host.ts` | (whole file) | 1-120 | H0 | crypto WS reconnect restore recorder host, created from kraken-websocket-adapter.ts:4732 (hop map s3 H0) |  |
| `server/index.ts` | (whole file) | 1-1792 | ctl | boot sequence, starts the loops of every hop |  |
| `server/lib/event-bus.ts` | (whole file) | 1-165 | ctl | shared infrastructure or config used by several hops | E-E2,F-closed |
| `server/markets/asset-symbol-key.ts` | (whole file) | 1-126 | ctl | shared infrastructure or config used by several hops |  |
| `server/markets/kraken-asset-pairs-service.ts` | (whole file) | 1-772 | ctl | shared infrastructure or config used by several hops |  |
| `server/markets/kraken-symbol-map.ts` | (whole file) | 1-179 | ctl | type or symbol declarations shared by several hops |  |
| `server/markets/kraken-symbol-resolver.ts` | (whole file) | 1-390 | ctl | shared infrastructure or config used by several hops |  |
| `server/markets/venue-grid-resolver.ts` | gcdOfIncrements | 87-104 | ctl | caller markets/xstock-grid-refresher.ts:87 | D-E,E-F |
| `server/markets/venue-grid-resolver.ts` | setDerivedGrid | 107-109 | ctl | caller markets/xstock-grid-refresher.ts:94 | D-E,E-F |
| `server/markets/venue-grid-resolver.ts` | getDerivedGridSymbols | 122-124 | ctl | caller routes.ts:7618 | D-E,E-F |
| `server/markets/venue-grid-resolver.ts` | getDerivedGridCount | 126-128 | UNSURE | no caller found by grep |  |
| `server/markets/venue-grid-resolver.ts` | gridIsDerivedForClass | 154-156 | H0 | caller markets/venue-grid-resolver.ts:225; also called from D->E, E->F | D-E,E-F |
| `server/markets/venue-grid-resolver.ts` | decideGridAction | 194-220 | D->E | caller services/signal-orchestrator.ts:807 |  |
| `server/markets/venue-grid-resolver.ts` | resolveVenueGrid | 222-239 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1232; also called from B->D, E->F, D->E, VTS | D-E,E-F |
| `server/markets/venue-grid-resolver.ts` | resolveVenueSizeLimits | 242-266 | E->F | caller services/active-execution-engine.ts:8167 |  |
| `server/markets/venue-grid-resolver.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/markets/xstock-grid-refresher.ts` | (whole file) | 1-139 | ctl | all resolved functions in one hop; refreshXstockGrids: caller markets/xstock-grid-refresher.ts:123 | H0 |
| `server/routes.ts` | (whole file) | 1-21736 | ctl | operator HTTP routes; a route body that reaches the pipeline calls a function assigned below |  |
| `server/services/active-engine-heartbeat.ts` | (whole file) | 1-73 | ctl | all resolved functions in one hop; start: caller index.ts:1578 |  |
| `server/services/active-engine-service.ts` | paperEntryDrainRefusal | 66-73 | ctl | caller services/active-engine-service.ts:775 |  |
| `server/services/active-engine-service.ts` | stopAndClearOrphanManager | 88-101 | ctl | root set from hop map s2 / the function body role; caller services/active-engine-service.ts:107, services/active-engine-service.ts:891 |  |
| `server/services/active-engine-service.ts` | healOrphanManagerQueued | 105-110 | ctl | root set from hop map s2 / the function body role; caller services/active-engine-heartbeat.ts:65 |  |
| `server/services/active-engine-service.ts` | raiseEngineFlagWriteAlert | 128-174 | ctl | caller services/active-engine-service.ts:1099 |  |
| `server/services/active-engine-service.ts` | checkBalanceConfirmationRequired | 180-209 | UNSURE | no caller found by grep |  |
| `server/services/active-engine-service.ts` | populateWatchlistAsync | 222-317 | ctl | caller services/active-engine-service.ts:936 |  |
| `server/services/active-engine-service.ts` | _activeEngineManagers | 333-338 | B->D | caller services/active-engine-service.ts:345; also called from ctl | ctl |
| `server/services/active-engine-service.ts` | getGlobalActiveEngineManager | 344-346 | B->D | caller services/active-engine-service.ts:390; also called from ctl, E->F | ctl |
| `server/services/active-engine-service.ts` | setGlobalActiveEngineManager | 348-351 | ctl | caller services/active-engine-service.ts:865 |  |
| `server/services/active-engine-service.ts` | clearGlobalActiveEngineManager | 353-357 | ctl | caller routes.ts:3809 |  |
| `server/services/active-engine-service.ts` | stopFailedPaperStart | 359-368 | ctl | caller services/active-engine-service.ts:1075 |  |
| `server/services/active-engine-service.ts` | getEngineByMode | 377-383 | ctl | caller routes.ts:10247 |  |
| `server/services/active-engine-service.ts` | getOrchestratorByMode | 389-395 | B->D | caller asset_classes/xstock_spot/active-dispatch.ts:188; also called from ctl | ctl |
| `server/services/active-engine-service.ts` | closeStaleRecordAtReference | 417-427 | F->closed | root set from hop map s2 / the function body role; caller services/active-engine-service.ts:672, services/active-engine-service.ts:1258 | ctl |
| `server/services/active-engine-service.ts` | closeStaleRecordAtReferenceBody | 429-590 | F->closed | root set from hop map s2 / the function body role; caller services/active-engine-service.ts:425, services/active-engine-service.ts:426 | ctl |
| `server/services/active-engine-service.ts` | instrumentKeyOrNull | 594-598 | F->closed | caller services/active-engine-service.ts:648 | ctl |
| `server/services/active-engine-service.ts` | reconcileIncompleteTrades | 601-690 | F->closed | root set from hop map s2 / the function body role; caller services/active-engine-service.ts:1352 | ctl |
| `server/services/active-engine-service.ts` | closeLeftoverSessionRow | 704-731 | F->closed | root set from hop map s2 / the function body role; caller services/active-engine-service.ts:854 | ctl |
| `server/services/active-engine-service.ts` | startActiveEngine | 742-746 | ctl | root set from hop map s2 / the function body role; caller routes.ts:3512, routes.ts:3514 |  |
| `server/services/active-engine-service.ts` | runPaperStartRequest | 748-757 | ctl | root set from hop map s2 / the function body role; caller routes.ts:10972, routes.ts:10973 |  |
| `server/services/active-engine-service.ts` | startActiveEngineWith | 759-1118 | ctl | root set from hop map s2 / the function body role; caller services/active-engine-service.ts:743, services/active-engine-service.ts:754 |  |
| `server/services/active-engine-service.ts` | stopActiveEngine | 1127-1548 | ctl | root set from hop map s2 / the function body role; caller routes.ts:3710, routes.ts:3711 |  |
| `server/services/active-engine-service.ts` | getActiveEngineStatus | 1556-1608 | ctl | root set from hop map s2 / the function body role; caller routes.ts:12448, routes.ts:12875 |  |
| `server/services/active-engine-service.ts` | resetActiveEngineService | 1615-1639 | ctl | root set from hop map s2 / the function body role; caller index.ts:620, index.ts:621 |  |
| `server/services/active-engine-service.ts` | resumeActiveEngines | 1646-1792 | ctl | root set from hop map s2 / the function body role; caller index.ts:620, index.ts:628 |  |
| `server/services/active-engine-service.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/active-execution-engine.ts` | _ladderAccumulate | 164-203 | G | caller services/active-execution-engine.ts:4378 |  |
| `server/services/active-execution-engine.ts` | _ladderShouldFlush | 206-208 | G | caller services/active-execution-engine.ts:1741 |  |
| `server/services/active-execution-engine.ts` | _ladderSnapshot | 215-239 | G | caller services/active-execution-engine.ts:1747; also called from F->closed |  |
| `server/services/active-execution-engine.ts` | mergeAtOpenInputsIntoClosedTrade | 339-347 | F->closed | caller services/active-execution-engine.ts:6634 |  |
| `server/services/active-execution-engine.ts` | depthKindTakesFeedReadings | 409-411 | E->F | caller services/active-execution-engine.ts:8064 |  |
| `server/services/active-execution-engine.ts` | cryptoDepthKindTakesFeedReadings | 418-420 | E->F | caller services/active-execution-engine.ts:8066 |  |
| `server/services/active-execution-engine.ts` | depthGateAges | 439-442 | E->F | caller services/active-execution-engine.ts:8065 |  |
| `server/services/active-execution-engine.ts` | readGapStats | 455-465 | E->F | caller services/active-execution-engine.ts:517 |  |
| `server/services/active-execution-engine.ts` | readXstockVenueSession | 471-480 | E->F | caller services/active-execution-engine.ts:518 |  |
| `server/services/active-execution-engine.ts` | readXstockFeedReadings | 492-529 | E->F | caller services/active-execution-engine.ts:8065 |  |
| `server/services/active-execution-engine.ts` | readCryptoFeedReadings | 541-566 | E->F | caller services/active-execution-engine.ts:8067 |  |
| `server/services/active-execution-engine.ts` | writePromotionAttemptRow | 578-592 | E->F | caller services/active-execution-engine.ts:7512 |  |
| `server/services/active-execution-engine.ts` | buildPromotionAttemptRow | 602-646 | E->F | caller services/active-execution-engine.ts:584 |  |
| `server/services/active-execution-engine.ts` | buildPriceSkipAlertCopy | 786-878 | G | caller services/active-execution-engine.ts:1517 |  |
| `server/services/active-execution-engine.ts` | outageArmCapturesHit | 954-956 | G | caller services/active-execution-engine.ts:5101 |  |
| `server/services/active-execution-engine.ts` | outageHitRestStamps | 964-980 | G | caller services/active-execution-engine.ts:5120 |  |
| `server/services/active-execution-engine.ts` | outageCaptureDepthSnapshot | 988-999 | F->closed | caller services/active-execution-engine.ts:6034 |  |
| `server/services/active-execution-engine.ts` | outagePositionsFilePath | 1017-1022 | G | caller services/active-execution-engine.ts:5678 |  |
| `server/services/active-execution-engine.ts` | numOrNull | 1033-1036 | G | caller services/active-execution-engine.ts:1050 |  |
| `server/services/active-execution-engine.ts` | buildOutagePositionsFile | 1039-1057 | G | caller services/active-execution-engine.ts:5685 |  |
| `server/services/active-execution-engine.ts` | parseOutagePositionsFile | 1064-1090 | G | caller services/active-execution-engine.ts:5781 |  |
| `server/services/active-execution-engine.ts` | getEngineSessionStart | 1109-1111 | E->F | caller services/active-execution-engine.ts:9469; also called from ctl, F->closed |  |
| `server/services/active-execution-engine.ts` | readPositionOpenedAt | 1113-1116 | G | caller services/active-execution-engine.ts:1122 |  |
| `server/services/active-execution-engine.ts` | readPositionExitRefusal | 1118-1123 | G | caller services/active-execution-engine.ts:1389; also called from F->closed |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.feePercentFor | 1146-1163 | ctl | caller services/active-execution-engine.ts:1836 | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._evaluateOpenDepthGate | 1172-1317 | E->F | caller services/active-execution-engine.ts:8054 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.MONITOR_INTERVAL_MS | 1319-1322 | ctl | caller services/active-execution-engine.ts:2185 | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._exitRefusalEvaluation | 1381-1383 | G | caller services/active-execution-engine.ts:3780 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._noteExitRefusal | 1385-1402 | G | caller services/active-execution-engine.ts:3780 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._sigmaCacheCfg | 1432-1436 | G | caller services/active-execution-engine.ts:3392 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._recordPriceSkip | 1450-1557 | G | caller services/active-execution-engine.ts:3507 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._joinVenueQuietStanding | 1565-1603 | G | caller services/active-execution-engine.ts:1538 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._flushSpreadBlownSkips | 1610-1618 | G | caller services/active-execution-engine.ts:3712; also called from F->closed |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._noTriggerRailCtx | 1620-1625 | G | caller services/active-execution-engine.ts:1633 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._noteNoTriggerRailDecision | 1630-1636 | G | caller services/active-execution-engine.ts:5441 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._runNoTriggerRailSweep | 1640-1643 | G | caller services/active-execution-engine.ts:4735 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._runVenueQuietSweep | 1645-1666 | G | caller services/active-execution-engine.ts:4733 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._runReserveRowTripwire | 1675-1693 | G | caller services/active-execution-engine.ts:4734 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._recordBookStateEvent | 1703-1721 | G | caller services/active-execution-engine.ts:3733 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._ladderFlushIfDue | 1734-1758 | G | caller services/active-execution-engine.ts:4381; also called from ctl |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.CONTINUOUS_PROMOTION_INTERVAL_MS | 1812-1815 | E->F | caller services/active-execution-engine.ts:1986 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.endXstockExitReplayHold | 1819-1824 | G | caller services/active-execution-engine.ts:3349; also called from F->closed |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.constructor | 1828-1837 | ctl | root set from hop map s2 / the function body role | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.bindTCLEventListeners | 1843-1889 | E->F | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:2132 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.createPromotionPauseTracker | 1902-1927 | E->F | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:1830 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.startContinuousPromotionLoop | 1929-1989 | E->F | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:1888 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.stopContinuousPromotionLoop | 1994-2000 | E->F | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:2015 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.unbindTCLEventListeners | 2005-2017 | E->F | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:2277 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.start | 2019-2206 | ctl | root set from hop map s2 / the function body role; caller services/active-portfolio-manager.ts:216 | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.closePaperEntryAdmission | 2208-2211 | ctl | root set from hop map s2 / the function body role; caller services/active-engine-service.ts:354, services/active-engine-service.ts:360 | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.stop | 2213-2296 | ctl | root set from hop map s2 / the function body role; caller routes.ts:3821, services/active-portfolio-manager.ts:288 | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.getEngineStatusSnapshot | 2299-2313 | ctl | root set from hop map s2 / the function body role; caller routes.ts:10281, services/active-portfolio-manager.ts:152 | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.getI7PriceStatus | 2319-2369 | ctl | root set from hop map s2 / the function body role; caller routes.ts:10317, routes.ts:10318 | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.forceClosePosition | 2381-2451 | F->closed | root set from hop map s2 / the function body role; caller services/active-portfolio-manager.ts:456 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.resetSessionState | 2458-2523 | ctl | root set from hop map s2 / the function body role; caller services/active-session-reset.ts:176, services/active-session-reset.ts:187 | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.monitoringCycle | 2525-2585 | G | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:2196, services/active-execution-engine.ts:2205 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.observePendingMaker | 2588-2632 | G | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:2770, services/active-execution-engine.ts:3539 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._processPendingMaker | 2652-2885 | G | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:4208 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._resolveFillEconInputs | 2899-2901 | E->F | caller services/active-execution-engine.ts:8250 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._fillEconRecord | 2903-2923 | E->F | caller services/active-execution-engine.ts:8272 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._archiveFrictionCoverageShadow | 2930-2968 | E->F | caller services/active-execution-engine.ts:8273 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._refuseLevelAtFill | 2971-2987 | E->F | caller services/active-execution-engine.ts:8487 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._refuseFillEconomics | 2989-3005 | E->F | caller services/active-execution-engine.ts:8275 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._reportMakerWouldCancel | 3008-3014 | G | caller services/active-execution-engine.ts:2873 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._resolveOpenTradeRecord | 3021-3048 | G | caller services/active-execution-engine.ts:3193; also called from F->closed |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._warnEntryCostFromRecord | 3054-3072 | F->closed | caller services/active-execution-engine.ts:6237 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._refuseMissingEntryCost | 3080-3101 | F->closed | caller services/active-execution-engine.ts:6234 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._refuseUnresolvedRecord | 3104-3125 | G | caller services/active-execution-engine.ts:2799; also called from F->closed |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._reportUnmatchedPaperXstockPendingMaker | 3127-3132 | G | caller services/active-execution-engine.ts:2812 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._dropUnfilledMaker | 3139-3142 | G | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:2674, services/active-execution-engine.ts:2882 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._dropUnfilledMakerBody | 3144-3232 | G | caller services/active-execution-engine.ts:3141 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.dropPendingMakerOnFlatten | 3243-3256 | G | root set from hop map s2 / the function body role; caller services/active-portfolio-manager.ts:401 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._outageFallbackPositions | 3266-3276 | G | caller services/active-execution-engine.ts:3329 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._outageCycleTransition | 3284-3315 | G | caller services/active-execution-engine.ts:3334 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.checkOpenPositions | 3317-4782 | G | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:2557 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._noteInvalidQuantity | 4860-4881 | G | caller services/active-execution-engine.ts:4478 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._runXsSizeTripwire | 4885-4915 | G | caller services/active-execution-engine.ts:4763 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._xsRestSizeGate | 4919-4946 | G | caller services/active-execution-engine.ts:2706 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.isMaxHoldEnabled | 4957-4964 | G | caller services/active-execution-engine.ts:5561 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.checkExitConditions | 4966-5577 | G | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:4445 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._countCloseRefusal | 5587-5668 | F->closed | caller services/active-execution-engine.ts:5990 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._writeOutagePositionsFile | 5677-5691 | G | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:3302, services/active-execution-engine.ts:3312 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._bookOutageHits | 5702-5762 | G | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:3305, services/active-execution-engine.ts:5794 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._recoverOutagePositionsFileAtBoot | 5771-5799 | G | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:2182 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.closePosition | 5808-5810 | F->closed | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:2419, services/active-execution-engine.ts:4583 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine._closePositionBody | 5812-6964 | F->closed | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:5809 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.settlePromotionGlobalStreaks | 6993-7014 | E->F | caller services/active-execution-engine.ts:7096 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.raisePromotionGlobalAlert | 7016-7031 | E->F | caller services/active-execution-engine.ts:7011 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.notePromotionGlobal | 7034-7041 | E->F | caller services/active-execution-engine.ts:7095 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.checkRtbPromotion | 7053-7501 | E->F | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:1849, services/active-execution-engine.ts:1875 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.recordPromotionAttemptRow | 7509-7513 | E->F | caller services/active-execution-engine.ts:7437 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.executePromotedSignal | 7515-7607 | E->F | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:7421 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.executeSimulatedTrade | 7618-9177 | E->F | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:9506 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.calculateVWAP | 9179-9185 | ctl | caller routes.ts:14643 | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.calculateSMA | 9187-9193 | ctl | caller routes.ts:14644 | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.getStatus | 9196-9202 | ctl | root set from hop map s2 / the function body role | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.getOpenPositions | 9204-9206 | ctl | root set from hop map s2 / the function body role | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.getTradeHistory | 9208-9210 | ctl | root set from hop map s2 / the function body role | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.getTradeLogs | 9212-9214 | ctl | root set from hop map s2 / the function body role | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.getStats | 9216-9218 | ctl | root set from hop map s2 / the function body role | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.getLastCycleSummary | 9221-9223 | ctl | root set from hop map s2 / the function body role; caller routes.ts:13483 | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.processSignal | 9232-9517 | E->F | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:7598 |  |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.getPriceTickLogs | 9523-9525 | ctl | root set from hop map s2 / the function body role; caller routes.ts:6904, routes.ts:6905 | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | ActiveExecutionEngine.getPriceTickDiagnostics | 9531-9573 | ctl | root set from hop map s2 / the function body role; caller routes.ts:6899, routes.ts:6900 | E-F,G,F-closed |
| `server/services/active-execution-engine.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.initialize | 104-118 | ctl | caller index.ts:1131 | A-B,B-D |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.logTelemetry | 124-131 | ctl | caller services/active-filter-pool.ts:113 | A-B,B-D |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.verifyModeContext | 136-140 | UNSURE | no caller found by grep |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.isInitialized | 145-147 | UNSURE | no caller found by grep |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.getPool | 152-154 | A->B | caller services/active-filter-pool.ts:168; also called from E->F, D->E |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.getPatternPoolMap | 159-161 | A->B | caller services/active-filter-pool.ts:191; also called from B->D, D->E |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.removeExpiredEntries | 167-185 | A->B | caller services/active-filter-pool.ts:315; also called from E->F |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.removeExpiredPatternEntries | 190-207 | A->B | caller services/active-filter-pool.ts:446; also called from B->D |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.quoteRefusalReason | 258-263 | A->B | caller services/active-filter-pool.ts:320 |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.logQuoteRefusal | 266-271 | A->B | caller services/active-filter-pool.ts:322 |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.addSurvivors | 273-406 | A->B | caller services/fx5-scanner.ts:1408 |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.addPatternPoolSurvivors | 413-504 | A->B | caller services/fx5-scanner.ts:1412 |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.getActivePool | 509-515 | A->B | caller services/fx5-scanner.ts:1436; also called from ctl, B->D, VTS |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.getPatternPool | 520-524 | B->D | caller services/signal-orchestrator.ts:2347; also called from ctl |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.getFamilyPool | 527-543 | B->D | caller services/signal-orchestrator.ts:2355 |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.addFamilyPoolSurvivors | 546-588 | UNSURE | no caller found by grep |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.getPatternPoolSize | 593-596 | UNSURE | no caller found by grep |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.getSymbolsRaw | 602-605 | A->B | caller services/market-scanner.ts:666 |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.getSymbolsAfterCleanup | 611-615 | UNSURE | no caller found by grep |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.getPoolSize | 620-624 | E->F | caller services/active-execution-engine.ts:1975; also called from ctl | A-B,B-D |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.clearPool | 631-655 | A->B | caller services/active-filter-pool.ts:669 |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.enforcePassiveModeIfStopped | 663-672 | A->B | caller services/fx5-scanner.ts:1164; also called from ctl, F->closed |  |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.findEntry | 685-702 | D->E | caller services/active-filter-pool.ts:740; also called from E->F | A-B,B-D |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.getSymbolVolumeInfo | 708-733 | E->F | caller services/active-execution-engine.ts:8791; also called from ctl | A-B,B-D |
| `server/services/active-filter-pool.ts` | ActiveFilterPoolService.getFX5DataForSymbol | 739-756 | D->E | caller services/signal-orchestrator.ts:1155 | A-B,B-D |
| `server/services/active-filter-pool.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.constructor | 90-108 | ctl | root set from hop map s2 / the function body role |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.getIsRunning | 111-113 | ctl | caller services/active-engine-service.ts:792 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.markStopInProgress | 116-120 | ctl | caller services/active-engine-service.ts:1188 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.clearStopInProgress | 122-125 | ctl | caller services/active-engine-service.ts:1364 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.getStopInProgress | 127-129 | E->F | caller services/trade-safety.ts:870 | ctl,B-D,F-closed |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.getEngine | 132-134 | ctl | caller services/active-engine-service.ts:379 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.getOrchestrator | 136-138 | B->D | caller services/active-engine-service.ts:391 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.getStatusSnapshot | 143-162 | ctl | root set from hop map s2 / the function body role; caller routes.ts:10254, routes.ts:10255 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.start | 164-248 | ctl | root set from hop map s2 / the function body role; caller services/active-engine-service.ts:867, services/active-engine-service.ts:958 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.stop | 250-290 | ctl | root set from hop map s2 / the function body role; caller services/active-engine-service.ts:95, services/active-engine-service.ts:362 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.resolveFlattenPrice | 305-340 | F->closed | root set from hop map s2 / the function body role; caller services/active-portfolio-manager.ts:357, services/active-portfolio-manager.ts:426 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.flattenPrecheck | 348-361 | F->closed | root set from hop map s2 / the function body role; caller routes.ts:13025 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.readPaperXstockFlattenOutcome | 380-390 | F->closed | root set from hop map s2 / the function body role; caller services/active-portfolio-manager.ts:405, services/active-portfolio-manager.ts:433 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager._flattenOne | 392-469 | F->closed | root set from hop map s2 / the function body role; caller services/active-portfolio-manager.ts:517, services/active-portfolio-manager.ts:791 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.forceCloseAllOpenPositionsOnStop | 473-578 | F->closed | root set from hop map s2 / the function body role; caller services/active-engine-service.ts:1205 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.refreshWatchlistData | 580-655 | UNSURE | no caller found by grep |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.getPortfolioMetrics | 657-711 | ctl | root set from hop map s2 / the function body role |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.checkPortfolioHealth | 713-767 | ctl | caller routes.ts:12977 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.closeOnePositionByOperator | 785-793 | F->closed | root set from hop map s2 / the function body role; caller routes.ts:12456 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.closeAllPositions | 795-815 | F->closed | root set from hop map s2 / the function body role; caller routes.ts:13004 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.getStartingCapitalOrThrow | 823-833 | ctl | caller services/active-portfolio-manager.ts:671 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.calculateMaxDrawdown | 835-866 | ctl | caller services/active-portfolio-manager.ts:730 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.getExecutionEngine | 869-871 | ctl | caller services/active-engine-service.ts:354 |  |
| `server/services/active-portfolio-manager.ts` | ActivePortfolioManager.getStatus | 873-878 | ctl | root set from hop map s2 / the function body role |  |
| `server/services/active-portfolio-manager.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/active-position-sizing.ts` | resolveEffectivePositionPct | 41-43 | D->E | caller services/active-position-sizing.ts:244; also called from ctl, E->F |  |
| `server/services/active-position-sizing.ts` | deriveSlotCount | 59-61 | E->F | caller services/guardrail-settings.ts:305; also called from ctl |  |
| `server/services/active-position-sizing.ts` | nextBookFullLog | 73-90 | E->F | caller services/active-execution-engine.ts:1970 |  |
| `server/services/active-position-sizing.ts` | getMaxPositionBufferFactor | 92-95 | D->E | caller services/active-position-sizing.ts:110; also called from ctl, E->F |  |
| `server/services/active-position-sizing.ts` | tradeNotional | 105-107 | D->E | caller services/active-position-sizing.ts:110; also called from E->F |  |
| `server/services/active-position-sizing.ts` | bufferedTradeNotional | 109-111 | D->E | caller services/active-position-sizing.ts:265; also called from E->F, ctl |  |
| `server/services/active-position-sizing.ts` | sizeActivePositionForSignal | 187-337 | D->E | caller services/signal-orchestrator.ts:961 |  |
| `server/services/active-position-sizing.ts` | validateActivePortfolioValue | 343-357 | UNSURE | no caller found by grep |  |
| `server/services/active-position-sizing.ts` | applyDSEMultiplier | 378-402 | UNSURE | no caller found by grep |  |
| `server/services/active-position-sizing.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/active-session-reset.ts` | (whole file) | 1-325 | ctl | all resolved functions in one hop; checkPostResetState: caller services/active-session-reset.ts:299 |  |
| `server/services/adaptive-pool-config.ts` | (whole file) | 1-39 | E->E | all resolved functions in one hop; getAdaptivePoolSize: caller core/rtb/ready_to_buy_service.ts:1034; also called from ctl |  |
| `server/services/amr-equity-feed.ts` | (whole file) | 1-334 | B->D | all resolved functions in one hop; stats: caller services/amr-equity-feed.ts:297 | E-F |
| `server/services/amr-weather-report.ts` | trackerFor | 120-131 | D->E | caller services/amr-weather-report.ts:607; also called from VTS, ctl | E-F |
| `server/services/amr-weather-report.ts` | ruleKey | 133-135 | D->E | caller services/amr-weather-report.ts:142; also called from VTS | E-F |
| `server/services/amr-weather-report.ts` | rule | 137-139 | VTS | caller services/amr-weather-report.ts:159; also called from ctl | E-F |
| `server/services/amr-weather-report.ts` | getAmrFlagState | 141-147 | D->E | caller core/governance/amr-gates.ts:110; also called from ctl | E-F |
| `server/services/amr-weather-report.ts` | feedEvGapObservation | 155-161 | VTS | caller services/vts-service.ts:1111 | E-F |
| `server/services/amr-weather-report.ts` | computeEvGapRatio | 165-173 | ctl | caller services/amr-weather-report.ts:413 | E-F |
| `server/services/amr-weather-report.ts` | clamp01 | 175-175 | ctl | caller services/amr-weather-report.ts:231 | E-F |
| `server/services/amr-weather-report.ts` | readMacro | 178-203 | ctl | caller services/amr-weather-report.ts:416 | E-F |
| `server/services/amr-weather-report.ts` | computeContinuousScore | 210-289 | ctl | caller services/amr-weather-report.ts:456 | E-F |
| `server/services/amr-weather-report.ts` | bucketScore | 291-296 | ctl | caller services/amr-weather-report.ts:457 | E-F |
| `server/services/amr-weather-report.ts` | applyModeDiscipline | 305-342 | ctl | caller services/amr-weather-report.ts:459 | E-F |
| `server/services/amr-weather-report.ts` | computeClassReport | 345-486 | ctl | caller services/amr-weather-report.ts:578 | E-F |
| `server/services/amr-weather-report.ts` | writeLedgerRow | 489-519 | ctl | caller services/amr-weather-report.ts:583 | E-F |
| `server/services/amr-weather-report.ts` | recordRankingShadow | 525-527 | UNSURE | no caller found by grep |  |
| `server/services/amr-weather-report.ts` | recordWouldBlock | 532-537 | D->E | caller core/governance/amr-gates.ts:183 | E-F |
| `server/services/amr-weather-report.ts` | drainWouldBlocks | 538-543 | ctl | caller services/amr-weather-report.ts:583 | E-F |
| `server/services/amr-weather-report.ts` | maybePruneLedger | 548-561 | ctl | caller services/amr-weather-report.ts:589 | E-F |
| `server/services/amr-weather-report.ts` | runAmrWeatherCycle | 566-591 | ctl | caller services/autonomy-scheduler.ts:52 | E-F |
| `server/services/amr-weather-report.ts` | getAmrWeatherReport | 593-595 | VTS | caller services/vts-runner.ts:2649 | E-F |
| `server/services/amr-weather-report.ts` | getAllAmrWeatherReports | 597-599 | ctl | caller routes.ts:1979 | E-F |
| `server/services/amr-weather-report.ts` | getCurrentModeForClass | 606-608 | D->E | caller core/governance/amr-gates.ts:120; also called from ctl | E-F |
| `server/services/amr-weather-report.ts` | getActiveModeForClass | 615-622 | D->E | caller core/governance/amr-gates.ts:119; also called from E->F | E-F |
| `server/services/amr-weather-report.ts` | _resetAmrWeatherForTests | 625-632 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/amr-weather-report.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/asset-class-instances.ts` | (whole file) | 1-405 | A->B | all resolved functions in one hop; bootstrapXstockSpotInstances: caller services/asset-class-instances.ts:202 | B-D |
| `server/services/atr-record.ts` | positiveFinite | 42-45 | E->F | caller services/atr-record.ts:52; also called from F->closed |  |
| `server/services/atr-record.ts` | atrAtOpenStamp | 51-54 | E->F | caller services/active-execution-engine.ts:8877 |  |
| `server/services/atr-record.ts` | buildAtrAtExitRecord | 63-87 | F->closed | caller services/active-execution-engine.ts:6373; also called from VTS | E-F |
| `server/services/atr-record.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/autonomy-scheduler.ts` | (whole file) | 1-1441 | ctl | clock or scheduler that drives several hops |  |
| `server/services/central-clock.ts` | (whole file) | 1-207 | ctl | clock or scheduler that drives several hops |  |
| `server/services/context-bridge.ts` | (whole file) | 1-449 | ctl | shared infrastructure or config used by several hops |  |
| `server/services/correlation-skip-recorder.ts` | (whole file) | 1-159 | B->D | all resolved functions in one hop; utcDayStart: caller services/correlation-skip-recorder.ts:64 |  |
| `server/services/daily-loss-budget.ts` | (whole file) | 1-406 | F->closed | all resolved functions in one hop; computeLossPercent: caller services/daily-loss-budget.ts:161 |  |
| `server/services/data-archive/decision-provenance.ts` | seKey | 27-29 | A->B | caller services/data-archive/decision-provenance.ts:55 | D-E,E-F |
| `server/services/data-archive/decision-provenance.ts` | hashResolvedSet | 38-42 | A->B | caller services/data-archive/decision-provenance.ts:57; also called from D->E | D-E,E-F |
| `server/services/data-archive/decision-provenance.ts` | resolveConstantsProvenance | 49-61 | A->B | caller services/data-archive/signal-eval-archiver.ts:421; also called from D->E | D-E,E-F |
| `server/services/data-archive/decision-provenance.ts` | recordConstantsVersion | 73-96 | A->B | caller services/data-archive/signal-eval-archiver.ts:422; also called from D->E | D-E,E-F |
| `server/services/data-archive/decision-provenance.ts` | _resetSeenHashesForTests | 99-101 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/data-archive/decision-provenance.ts` | gateConstantsVersionFor | 109-121 | D->E | caller services/signal-orchestrator.ts:1504; also called from E->F |  |
| `server/services/data-archive/decision-provenance.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/data-archive/exit-decision-archiver.ts` | (whole file) | 1-133 | F->closed | all resolved functions in one hop; ensureExitDecisionArchiverRegistered: caller services/data-archive/exit-decision-archiver.ts:108; also called from ctl | G |
| `server/services/data-archive/outcome-corpus-ledger.ts` | (whole file) | 1-393 | F->closed | all resolved functions in one hop; emptyCounters: caller services/data-archive/outcome-corpus-ledger.ts:123; also called from ctl | E-F,G |
| `server/services/data-archive/refusal-capture.ts` | finitePositiveOrNull | 120-127 | E->F | caller services/data-archive/refusal-capture.ts:380 |  |
| `server/services/data-archive/refusal-capture.ts` | emptyCounters | 152-157 | D->E | caller services/data-archive/refusal-capture.ts:192; also called from ctl |  |
| `server/services/data-archive/refusal-capture.ts` | minuteStart | 173-175 | D->E | caller services/data-archive/refusal-capture.ts:210; also called from E->F, ctl |  |
| `server/services/data-archive/refusal-capture.ts` | countersFor | 180-196 | D->E | caller services/data-archive/refusal-capture.ts:240; also called from E->F |  |
| `server/services/data-archive/refusal-capture.ts` | isClosed | 199-201 | D->E | caller services/data-archive/refusal-capture.ts:236 |  |
| `server/services/data-archive/refusal-capture.ts` | isRefusalSite | 203-205 | D->E | caller services/data-archive/refusal-capture.ts:218 |  |
| `server/services/data-archive/refusal-capture.ts` | rowMinute | 207-211 | D->E | caller services/data-archive/refusal-capture.ts:234 |  |
| `server/services/data-archive/refusal-capture.ts` | siteOfRow | 214-228 | D->E | caller services/data-archive/refusal-capture.ts:232 |  |
| `server/services/data-archive/refusal-capture.ts` | chargeOutcome | 230-245 | D->E | caller services/data-archive/refusal-capture.ts:251 |  |
| `server/services/data-archive/refusal-capture.ts` | ensureOutcomeListeners | 247-256 | D->E | caller services/data-archive/refusal-capture.ts:274; also called from E->F, ctl |  |
| `server/services/data-archive/refusal-capture.ts` | epochFor | 259-266 | D->E | caller services/data-archive/refusal-capture.ts:318; also called from E->F |  |
| `server/services/data-archive/refusal-capture.ts` | captureArchivedRefusal | 272-339 | D->E | caller services/signal-orchestrator.ts:1272; also called from E->E |  |
| `server/services/data-archive/refusal-capture.ts` | captureShadowEvReject | 342-397 | E->F | caller services/active-execution-engine.ts:7939 |  |
| `server/services/data-archive/refusal-capture.ts` | buildLedgerRows | 420-456 | ctl | caller services/data-archive/refusal-capture.ts:484 | D-E,E-F |
| `server/services/data-archive/refusal-capture.ts` | writeLedgerRows | 458-473 | ctl | caller services/data-archive/refusal-capture.ts:491 | D-E,E-F |
| `server/services/data-archive/refusal-capture.ts` | tickRefusalLedger | 476-504 | ctl | caller services/data-archive/refusal-capture.ts:518 | D-E,E-F |
| `server/services/data-archive/refusal-capture.ts` | startRefusalCaptureLedger | 510-520 | ctl | caller startup/data-archive-bootstrap.ts:66 | D-E,E-F |
| `server/services/data-archive/refusal-capture.ts` | stopRefusalCaptureLedger | 522-527 | UNSURE | only callers are off-map or themselves unreached: services/data-archive/refusal-capture.ts:543 |  |
| `server/services/data-archive/refusal-capture.ts` | getRefusalCaptureStats | 537-539 | ctl | caller routes.ts:8919 | D-E,E-F |
| `server/services/data-archive/refusal-capture.ts` | _resetRefusalCaptureForTests | 542-552 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/data-archive/refusal-capture.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/data-archive/signal-eval-archiver.ts` | ensureSignalEvalArchiverRegistered | 104-109 | A->B | caller services/data-archive/signal-eval-archiver.ts:351; also called from ctl | D-E,E-E |
| `server/services/data-archive/signal-eval-archiver.ts` | settledWindowHash | 216-226 | B->D | caller services/data-archive/signal-eval-archiver.ts:269 | D-E,E-E |
| `server/services/data-archive/signal-eval-archiver.ts` | buildBarProvenance | 228-271 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:629; also called from VTS | D-E,E-E |
| `server/services/data-archive/signal-eval-archiver.ts` | capturePreFilterReject | 312-337 | A->B | caller services/fx5-scanner.ts:1273 | D-E,E-E |
| `server/services/data-archive/signal-eval-archiver.ts` | archiveSignalEval | 339-459 | A->B | caller services/data-archive/signal-eval-archiver.ts:323; also called from B->D, E->E, ctl, D->E, E->F, VTS | D-E,E-E |
| `server/services/data-archive/signal-eval-archiver.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/ev-block-disposition.ts` | (whole file) | 1-22 | E->F | all resolved functions in one hop; resolveEvBlockDisposition: caller services/active-execution-engine.ts:7925 |  |
| `server/services/execution/book-gap-ring.ts` | BookGapRings.constructor | 52-52 | UNSURE | constructor; instance creation not traced |  |
| `server/services/execution/book-gap-ring.ts` | BookGapRings.record | 59-100 | H0 | root set from hop map s2 / the function body role; caller exchanges/kraken/kraken-websocket-adapter.ts:1472 | E-F |
| `server/services/execution/book-gap-ring.ts` | BookGapRings.stats | 103-112 | E->F | caller exchanges/kraken/kraken-websocket-adapter.ts:4286 |  |
| `server/services/execution/book-gap-ring.ts` | BookGapRings.markFailedForTest | 115-118 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/execution/book-gap-ring.ts` | BookGapRings.resetForTest | 121-124 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/execution/book-gap-ring.ts` | p95 | 128-133 | E->F | caller services/execution/book-gap-ring.ts:108 |  |
| `server/services/execution/book-gap-ring.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/execution/close-fill-contract-config.ts` | (whole file) | 1-113 | F->closed | all resolved functions in one hop; resolveCloseFillContractConfig: caller services/active-execution-engine.ts:6003 |  |
| `server/services/execution/crypto-touch-readers.ts` | (whole file) | 1-21 | ctl | shared binding of crypto touch readers: engine.ts:722, rtb-retirement-ask.ts:30, vts-runner.ts:205 | G,E-F |
| `server/services/execution/depth-gate-config.ts` | (whole file) | 1-97 | E->F | all resolved functions in one hop; resolveFillDepthGateConfig: caller services/active-execution-engine.ts:1177; also called from F->closed, VTS |  |
| `server/services/execution/depth-source.ts` | applyXstockEntryTickAge | 81-98 | E->F | caller services/active-execution-engine.ts:1205 |  |
| `server/services/execution/depth-source.ts` | getDepthSnapshot | 115-215 | E->F | caller services/active-execution-engine.ts:1189; also called from F->closed |  |
| `server/services/execution/depth-source.ts` | getTickerWitness | 245-278 | F->closed | caller services/active-execution-engine.ts:6120 | E-F,G |
| `server/services/execution/depth-source.ts` | assessConsumptionFreshness | 307-342 | E->F | caller services/active-execution-engine.ts:8291 |  |
| `server/services/execution/depth-source.ts` | assessWarmth | 348-363 | E->F | caller services/active-execution-engine.ts:1213; also called from F->closed |  |
| `server/services/execution/depth-source.ts` | recordDepthGateBlock | 370-376 | E->F | caller services/active-execution-engine.ts:8057 |  |
| `server/services/execution/depth-source.ts` | getDepthGateBlockStats | 379-381 | ctl | caller routes.ts:13364 | E-F,G |
| `server/services/execution/depth-source.ts` | recordDepthGateEvaluation | 394-398 | E->F | caller services/active-execution-engine.ts:8053 |  |
| `server/services/execution/depth-source.ts` | getDepthGateEvaluationStats | 401-403 | ctl | caller routes.ts:13364 | E-F,G |
| `server/services/execution/depth-source.ts` | _testResetDepthGateBlocks | 406-406 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/execution/depth-source.ts` | assessSufficiency | 414-429 | E->F | caller services/active-execution-engine.ts:1218 |  |
| `server/services/execution/depth-source.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/execution/depth-walk.ts` | walkBook | 44-63 | E->F | caller services/execution/depth-walk.ts:71; also called from F->closed |  |
| `server/services/execution/depth-walk.ts` | openFill | 70-72 | E->F | caller services/execution/order-placer.ts:69 |  |
| `server/services/execution/depth-walk.ts` | closeFillFull | 100-124 | F->closed | caller services/execution/order-placer.ts:133; also called from VTS | E-F |
| `server/services/execution/depth-walk.ts` | cumulativeNotional | 130-136 | E->F | caller services/execution/depth-source.ts:420 |  |
| `server/services/execution/depth-walk.ts` | validLevelCount | 139-143 | E->F | caller services/execution/depth-source.ts:358 |  |
| `server/services/execution/depth-walk.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/execution/exploration-lane.ts` | (whole file) | 1-216 | D->E | all resolved functions in one hop; KEY: caller services/execution/exploration-lane.ts:171 |  |
| `server/services/execution/order-placer.ts` | PaperOrderPlacer.constructor | 57-57 | UNSURE | constructor; instance creation not traced |  |
| `server/services/execution/order-placer.ts` | PaperOrderPlacer.openOrder | 64-92 | E->F | caller services/active-execution-engine.ts:8316 |  |
| `server/services/execution/order-placer.ts` | PaperOrderPlacer.closeOrder | 112-156 | F->closed | caller services/active-execution-engine.ts:6063 | E-F |
| `server/services/execution/order-placer.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/execution/paper-xstock-exit-quote.ts` | (whole file) | 1-81 | F->closed | all resolved functions in one hop; gradePaperXstockExitQuote: caller services/active-execution-engine.ts:6008 | G |
| `server/services/execution/position-close-latch.ts` | CloseGateTimeoutError.constructor | 51-54 | UNSURE | constructor; instance creation not traced |  |
| `server/services/execution/position-close-latch.ts` | ModeGate.wakeAll | 63-67 | G | caller services/execution/position-close-latch.ts:86; also called from ctl | F-closed |
| `server/services/execution/position-close-latch.ts` | ModeGate.park | 69-71 | G | caller services/execution/position-close-latch.ts:79; also called from ctl | F-closed |
| `server/services/execution/position-close-latch.ts` | ModeGate.inFlight | 73-73 | UNSURE | no caller found by grep |  |
| `server/services/execution/position-close-latch.ts` | ModeGate.snapshot | 74-76 | E->F | caller services/active-execution-engine.ts:441 | F-closed |
| `server/services/execution/position-close-latch.ts` | ModeGate.acquireShared | 78-88 | G | caller services/execution/position-close-latch.ts:159; also called from F->closed | F-closed |
| `server/services/execution/position-close-latch.ts` | ModeGate.acquireExclusive | 90-119 | ctl | caller services/execution/position-close-latch.ts:178 | F-closed |
| `server/services/execution/position-close-latch.ts` | gateFor | 125-129 | G | caller services/execution/position-close-latch.ts:159; also called from F->closed, ctl | F-closed |
| `server/services/execution/position-close-latch.ts` | lockPosition | 131-145 | G | caller services/execution/position-close-latch.ts:161 | F-closed |
| `server/services/execution/position-close-latch.ts` | withModeShared | 148-155 | F->closed | caller services/active-engine-service.ts:426 |  |
| `server/services/execution/position-close-latch.ts` | withPositionClose | 158-170 | G | caller services/active-execution-engine.ts:3140; also called from F->closed | F-closed |
| `server/services/execution/position-close-latch.ts` | withModeExclusive | 177-184 | ctl | caller storage.ts:5263 | F-closed |
| `server/services/execution/position-close-latch.ts` | _closeLatchStateForTests | 187-192 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/execution/position-close-latch.ts` | _resetCloseLatchForTests | 195-198 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/execution/position-close-latch.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/execution/types.ts` | (whole file) | 1-189 | E->F | port types for order-placer.ts:40 and engine.ts:59 |  |
| `server/services/execution/venue-validate.ts` | (whole file) | 1-158 | E->F | all resolved functions in one hop; classifyKrakenValidateError: caller services/execution/venue-validate.ts:153 |  |
| `server/services/exit-refusal-tally.ts` | newExitRefusalTally | 100-109 | G | caller services/active-execution-engine.ts:1392 |  |
| `server/services/exit-refusal-tally.ts` | noteRefusal | 112-167 | G | caller services/active-execution-engine.ts:1396 |  |
| `server/services/exit-refusal-tally.ts` | noteRelease | 173-203 | G | caller services/active-execution-engine.ts:5215 |  |
| `server/services/exit-refusal-tally.ts` | closeStopHold | 206-211 | G | caller services/exit-refusal-tally.ts:179; also called from F->closed |  |
| `server/services/exit-refusal-tally.ts` | snapshotExitRefusal | 214-231 | F->closed | caller services/active-execution-engine.ts:6492 | G |
| `server/services/exit-refusal-tally.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/external-macro-feed.ts` | (whole file) | 1-627 | B->D | all resolved functions in one hop; size: caller services/market-context-engine.ts:861; also called from ctl, D->E |  |
| `server/services/fill-econ-inputs.ts` | (whole file) | 1-55 | E->E | all resolved functions in one hop; resolveFillEconInputs: caller core/rtb/ready_to_buy_service.ts:1222; also called from E->F | D-E,E-F |
| `server/services/friction-divergence-evaluator.ts` | (whole file) | 1-203 | E->F | all resolved functions in one hop; pruneRolling: caller services/friction-divergence-evaluator.ts:165 | F-closed |
| `server/services/fx5-scanner.ts` | (whole file) | 1-1904 | A->B | all resolved functions in one hop; computeATRFromOHLC: root set from hop map s2 / the function body role; caller services/fx5-scanner.ts:1083, services/fx5-scanner.ts:1091 |  |
| `server/services/guardrail-policy.ts` | (whole file) | 1-583 | F->closed | all resolved functions in one hop; tripKillSwitch: caller services/daily-loss-budget.ts:396; also called from ctl | E-F,ctl |
| `server/services/guardrail-settings.ts` | getPortfolioBalanceV2 | 26-143 | F->closed | caller services/daily-loss-budget.ts:124; also called from ctl | D-E,E-F |
| `server/services/guardrail-settings.ts` | MoneyHeldUnavailable.constructor | 151-154 | UNSURE | constructor; instance creation not traced |  |
| `server/services/guardrail-settings.ts` | readClosedTradesHotRetentionDays | 159-177 | B->D | caller services/guardrail-settings.ts:204 | D-E,E-F |
| `server/services/guardrail-settings.ts` | getMoneyHeld | 191-226 | B->D | caller asset_classes/xstock_spot/active-dispatch.ts:277; also called from E->F | D-E,E-F |
| `server/services/guardrail-settings.ts` | buildSettingsFromGuardrails | 251-320 | E->F | caller services/active-execution-engine.ts:1956; also called from ctl |  |
| `server/services/guardrail-settings.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/hybrid-confluence-buffer.ts` | (whole file) | 1-95 | B->D | all resolved functions in one hop; makeKey: caller services/hybrid-confluence-buffer.ts:45 |  |
| `server/services/hybrid-integration.ts` | (whole file) | 1-247 | B->D | all resolved functions in one hop; applyPatternDecay: caller services/hybrid-integration.ts:161 |  |
| `server/services/input-provenance.ts` | stampInput | 28-36 | E->F | caller services/active-execution-engine.ts:8883; also called from VTS | G |
| `server/services/input-provenance.ts` | readMeasuredOr | 44-48 | G | caller services/active-execution-engine.ts:5016 |  |
| `server/services/input-provenance.ts` | paperAtOpenSnapshot | 69-78 | F->closed | caller services/active-execution-engine.ts:6409 | G |
| `server/services/input-provenance.ts` | paperAtOpenMetadata | 84-93 | F->closed | caller services/active-execution-engine.ts:341 | G |
| `server/services/input-provenance.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/instrument-alert-keys.ts` | (whole file) | 1-108 | ctl | shared infrastructure or config used by several hops |  |
| `server/services/live-pricing-adapter.ts` | toCachedProducer | 191-233 | H0 | caller services/live-pricing-adapter.ts:637 |  |
| `server/services/live-pricing-adapter.ts` | sidesWriterOfProducer | 243-273 | H0 | caller services/live-pricing-adapter.ts:1287 |  |
| `server/services/live-pricing-adapter.ts` | observedIso | 369-371 | H0 | caller services/live-pricing-adapter.ts:707 |  |
| `server/services/live-pricing-adapter.ts` | isKrakenVenueSource | 373-375 | G | caller services/active-execution-engine.ts:4044; also called from ctl |  |
| `server/services/live-pricing-adapter.ts` | isPriceVenueQuiet | 386-388 | ctl | caller routes.ts:4751 | H0,G |
| `server/services/live-pricing-adapter.ts` | isRestFallbackSource | 402-404 | ctl | caller routes.ts:11809 | H0,G |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.start | 453-473 | H0 | root set from hop map s2 / the function body role; caller index.ts:1110 |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.stop | 478-490 | UNSURE | no caller found by grep |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.addSymbols | 495-508 | UNSURE | no caller found by grep |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.removeSymbols | 513-519 | UNSURE | no caller found by grep |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.getPrice | 524-549 | UNSURE | only callers are off-map or themselves unreached: services/metrics-core.ts:106, services/verification-test-protocol.ts:322 |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.peekCachedPrice | 557-567 | ctl | caller routes.ts:4749 | H0,G |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.getAllPrices | 572-596 | ctl | caller index.ts:1192 | H0,G |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.fetchAllPrices | 601-615 | H0 | root set from hop map s2 / the function body role; caller services/live-pricing-adapter.ts:465, services/live-pricing-adapter.ts:469 |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.fetchPrice | 621-681 | H0 | root set from hop map s2 / the function body role; caller services/live-pricing-adapter.ts:611, services/live-pricing-adapter.ts:1502 |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.fetchLivePrice | 688-828 | H0 | root set from hop map s2 / the function body role; caller services/live-pricing-adapter.ts:628 |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.fetchFromKrakenRest | 835-993 | H0 | caller services/live-pricing-adapter.ts:731 |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.fetchMockPrice | 998-1033 | H0 | caller services/live-pricing-adapter.ts:626 |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.setTradingMode | 1039-1043 | ctl | caller routes.ts:3924 | H0,G |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.getTradingMode | 1048-1050 | ctl | caller routes.ts:5916 | H0,G |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.broadcastPriceUpdate | 1058-1098 | H0 | caller services/live-pricing-adapter.ts:673 |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.broadcastFromWebSocket | 1106-1151 | H0 | caller services/live-pricing-adapter.ts:1315 |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.normalizeSymbol | 1157-1159 | H0 | caller services/live-pricing-adapter.ts:974; also called from E->F, G |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.keyOf | 1162-1164 | H0 | caller services/live-pricing-adapter.ts:641; also called from ctl, E->F, G |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.updateCache | 1177-1335 | H0 | root set from hop map s2 / the function body role; caller services/active-execution-engine.ts:4006, services/active-execution-engine.ts:4164 |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.seedLastKnownGoodPrice | 1342-1386 | E->F | caller services/active-execution-engine.ts:9024 | H0,G |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.setWsSubscriptionChecker | 1392-1395 | ctl | caller index.ts:1115 | H0,G |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.hasWsSubscription | 1400-1411 | G | caller services/live-pricing-adapter.ts:1450; also called from ctl |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.recordRestFallback | 1416-1433 | G | caller services/live-pricing-adapter.ts:1491 |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.getPriceWithFallback | 1443-1540 | G | caller services/active-execution-engine.ts:4011; also called from ctl, F->closed |  |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.getRestFallbackMetrics | 1545-1585 | ctl | caller routes.ts:9439 | H0,G |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.clearRestFallbackMetrics | 1590-1593 | ctl | caller routes.ts:9467 | H0,G |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.clearCache | 1599-1604 | ctl | caller routes.ts:20154 | H0,G |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.getCacheSize | 1609-1611 | ctl | caller services/active-session-reset.ts:100 | H0,G |
| `server/services/live-pricing-adapter.ts` | LivePricingAdapter.getStatus | 1616-1624 | ctl | caller routes.ts:5655 | H0,G |
| `server/services/live-pricing-adapter.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/maker-taker-config.ts` | (whole file) | 1-93 | ctl | config reader shared by several hops (importers: engine, rtb-retirement-ask, eval-side files) | D-E,E-F |
| `server/services/market-context-engine.ts` | MarketContextEngine.constructor | 295-298 | ctl | root set from hop map s2 / the function body role | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.start | 305-318 | ctl | root set from hop map s2 / the function body role | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.stop | 320-340 | ctl | caller routes.ts:3821 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.refreshAllConfigs | 357-420 | ctl | root set from hop map s2 / the function body role; caller services/market-context-engine.ts:311, services/market-context-engine.ts:314 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.logDbsCalculationRowCoverage | 428-444 | ctl | caller services/market-context-engine.ts:388 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.assembleRegimeConfig | 447-472 | ctl | caller services/market-context-engine.ts:379 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.refreshMacroConfig | 482-548 | ctl | caller services/market-context-engine.ts:368 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.getMacroConfigForClass | 556-568 | D->E | caller services/signal-orchestrator.ts:1841; also called from VTS | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.refreshPhaseConfig | 577-619 | ctl | caller services/market-context-engine.ts:369 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.getPhaseWeightsForClass | 626-629 | D->E | caller services/signal-orchestrator.ts:1842; also called from VTS | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.getPhaseEarlyMaxHoursForClass | 630-633 | UNSURE | no caller found by grep |  |
| `server/services/market-context-engine.ts` | MarketContextEngine.getPhasePrimeMaxHoursForClass | 634-637 | UNSURE | no caller found by grep |  |
| `server/services/market-context-engine.ts` | MarketContextEngine.refreshRegimeConfig | 640-722 | ctl | caller services/market-context-engine.ts:370 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.refreshOutcomeFeedbackConfig | 726-760 | ctl | caller services/market-context-engine.ts:371 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.refreshRegimeAgeConfig | 763-788 | ctl | caller services/market-context-engine.ts:372 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.refreshPairCorrelationConfig | 796-853 | ctl | caller services/market-context-engine.ts:375 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.getPairCorrelationConfigForClass | 860-871 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:1404; also called from D->E, VTS |  |
| `server/services/market-context-engine.ts` | MarketContextEngine.refreshMultiTfAgreementConfig | 880-926 | ctl | caller services/market-context-engine.ts:376 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.refreshVolumeRegimeConfig | 929-975 | ctl | caller services/market-context-engine.ts:374 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.refreshPathBConfig | 985-1017 | ctl | caller services/market-context-engine.ts:373 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.isRunning | 1019-1021 | ctl | caller routes.ts:4031 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.getCurrentMacroConfig | 1030-1032 | D->E | caller services/signal-orchestrator.ts:1841; also called from VTS | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.getCachedContext | 1044-1049 | D->E | caller core/metrics/regime-inputs.ts:99; also called from E->F, VTS | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.getLastContextAtr | 1064-1071 | F->closed | caller services/active-execution-engine.ts:6374; also called from VTS | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.computeRegimeInputsOnly | 1106-1166 | E->E | caller core/metrics/regime-inputs.ts:171 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.getCurrentPhaseWeights | 1175-1177 | D->E | caller services/signal-orchestrator.ts:1842; also called from E->F, VTS | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.getCurrentMacroContext | 1191-1193 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:1297; also called from E->F, D->E, VTS |  |
| `server/services/market-context-engine.ts` | MarketContextEngine.getCurrentRegimeConfig | 1200-1202 | D->E | caller services/signal-orchestrator.ts:1866; also called from VTS | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.getCurrentOutcomeFeedbackConfig | 1205-1207 | D->E | caller services/signal-orchestrator.ts:1864; also called from F->closed, VTS | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.getCurrentRegimeAgeConfig | 1210-1212 | D->E | caller services/signal-orchestrator.ts:1865; also called from VTS | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.getCurrentPathBSustainabilityConfig | 1215-1217 | UNSURE | no caller found by grep |  |
| `server/services/market-context-engine.ts` | MarketContextEngine.getCurrentVolumeRegimeConfig | 1220-1222 | D->E | caller services/signal-orchestrator.ts:1952; also called from VTS | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.getCurrentMultiTfAgreementConfig | 1226-1228 | D->E | caller services/signal-orchestrator.ts:2051; also called from VTS | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.computeContext | 1243-1603 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:416; also called from VTS |  |
| `server/services/market-context-engine.ts` | MarketContextEngine.computeGlobalBias | 1629-1656 | ctl | caller services/market-indicators.ts:531 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.countValidEntries | 1661-1668 | B->D | caller services/market-context-engine.ts:1501 |  |
| `server/services/market-context-engine.ts` | MarketContextEngine.getAllowedStrategies | 1680-1686 | B->D | caller services/market-context-engine.ts:1467 |  |
| `server/services/market-context-engine.ts` | MarketContextEngine.getAllContexts | 1691-1700 | UNSURE | no caller found by grep |  |
| `server/services/market-context-engine.ts` | MarketContextEngine.computeVWAP | 1710-1723 | B->D | caller services/market-context-engine.ts:1275 |  |
| `server/services/market-context-engine.ts` | MarketContextEngine.computeSMA | 1728-1734 | B->D | caller services/market-context-engine.ts:1276 |  |
| `server/services/market-context-engine.ts` | MarketContextEngine.computeATR | 1744-1746 | B->D | caller services/market-context-engine.ts:1277 |  |
| `server/services/market-context-engine.ts` | MarketContextEngine.computeHigh24h | 1751-1755 | B->D | caller services/market-context-engine.ts:1278 |  |
| `server/services/market-context-engine.ts` | MarketContextEngine.computeLow24h | 1760-1764 | B->D | caller services/market-context-engine.ts:1279 |  |
| `server/services/market-context-engine.ts` | MarketContextEngine.getStatus | 1768-1783 | UNSURE | no caller found by grep |  |
| `server/services/market-context-engine.ts` | MarketContextEngine.getDominantRegimeForClass | 1803-1805 | D->E | caller services/signal-orchestrator.ts:1572; also called from ctl, VTS | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.collectClassRegimeEntries | 1813-1832 | D->E | caller services/market-context-engine.ts:1804; also called from ctl | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.tallyClassRegimeVote | 1835-1857 | D->E | caller services/market-context-engine.ts:1804; also called from ctl | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine.getRegimeVoteDumpForClass | 1865-1871 | ctl | caller routes.ts:2079 | B-D |
| `server/services/market-context-engine.ts` | MarketContextEngine._clearCacheForTests | 1879-1884 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/market-context-engine.ts` | MarketContextEngine._seedCacheForTests | 1891-1899 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/market-context-engine.ts` | initMarketContextEngine | 1907-1915 | ctl | caller services/autonomy-scheduler.ts:29 | B-D |
| `server/services/market-context-engine.ts` | getMarketContextEngine | 1917-1925 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:413; also called from D->E, E->E, ctl, F->closed, E->F, VTS |  |
| `server/services/market-context-engine.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/market-data/book-ticker-disagreement.ts` | (whole file) | 1-140 | H0 | all resolved functions in one hop; positive: caller services/market-data/book-ticker-disagreement.ts:71; also called from ctl |  |
| `server/services/market-data/engine-rest-fallback.ts` | (whole file) | 1-72 | G | all resolved functions in one hop; classifyEngineRestFailure: caller services/active-execution-engine.ts:4169 |  |
| `server/services/market-data/kraken-v2-translator.ts` | (whole file) | 1-115 | H0 | all resolved functions in one hop; translateV2ToV1: caller exchanges/kraken/kraken-websocket-adapter.ts:1151 |  |
| `server/services/market-data/mark-kind.ts` | (whole file) | 1-35 | H0 | all resolved functions in one hop; markKindOf: caller services/live-pricing-adapter.ts:961; also called from G |  |
| `server/services/market-data/price-basis.ts` | basisOfProducer | 77-79 | UNSURE | no caller found by grep |  |
| `server/services/market-data/price-basis.ts` | markKindOfProducer | 111-113 | H0 | caller services/live-pricing-adapter.ts:1290 |  |
| `server/services/market-data/price-basis.ts` | isLiveTouchBasis | 149-151 | UNSURE | no caller found by grep |  |
| `server/services/market-data/price-basis.ts` | ageExemptionOfProducer | 194-196 | G | caller services/active-execution-engine.ts:4048 |  |
| `server/services/market-data/price-basis.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/market-data/rest-rate-limiter.ts` | RestRateLimiter.constructor | 40-52 | UNSURE | constructor; instance creation not traced |  |
| `server/services/market-data/rest-rate-limiter.ts` | RestRateLimiter.check | 54-79 | H0 | caller services/live-pricing-adapter.ts:842 |  |
| `server/services/market-data/rest-rate-limiter.ts` | RestRateLimiter.takeToken | 92-101 | G | caller services/active-execution-engine.ts:4104 |  |
| `server/services/market-data/rest-rate-limiter.ts` | RestRateLimiter.refill | 103-112 | H0 | caller services/market-data/rest-rate-limiter.ts:56; also called from G, ctl |  |
| `server/services/market-data/rest-rate-limiter.ts` | RestRateLimiter.getStats | 114-126 | ctl | caller routes.ts:10563 | H0,G |
| `server/services/market-data/rest-rate-limiter.ts` | RestRateLimiter.getBlockedReason | 128-130 | UNSURE | no caller found by grep |  |
| `server/services/market-data/rest-rate-limiter.ts` | RestRateLimiter.getCooldownRemaining | 132-138 | UNSURE | no caller found by grep |  |
| `server/services/market-data/rest-rate-limiter.ts` | RestRateLimiter.reset | 140-150 | ctl | caller routes.ts:10582 | H0,G |
| `server/services/market-data/rest-rate-limiter.ts` | RestRateLimiter.clearSymbolCooldown | 152-156 | UNSURE | no caller found by grep |  |
| `server/services/market-data/rest-rate-limiter.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/market-data/stated-sides.ts` | (whole file) | 1-26 | H0 | all resolved functions in one hop; pairwiseStatedSides: caller exchanges/kraken/kraken-websocket-adapter.ts:1196 |  |
| `server/services/market-data/volume-classifier.ts` | (whole file) | 1-281 | ctl | all resolved functions in one hop; init: caller index.ts:1121 | H0 |
| `server/services/market-indicators.ts` | (whole file) | 1-618 | B->D | all resolved functions in one hop; stateFor: caller services/market-indicators.ts:594; also called from ctl |  |
| `server/services/market-scanner.ts` | (whole file) | 1-1113 | A->B | all resolved functions in one hop; computeATR14: root set from hop map s2 / the function body role; caller services/market-scanner.ts:744, services/market-scanner.ts:750 |  |
| `server/services/market-volume-cache.ts` | (whole file) | 1-191 | E->F | all resolved functions in one hop; classifyVolume: caller services/active-execution-engine.ts:8786; also called from ctl |  |
| `server/services/micro-execution-service.ts` | (whole file) | 1-421 | ctl | all resolved functions in one hop; setPaperEngine: caller services/active-portfolio-manager.ts:100 | E-F? |
| `server/services/mode-registry.ts` | (whole file) | 1-156 | ctl | shared infrastructure or config used by several hops |  |
| `server/services/module-constants-service.ts` | (whole file) | 1-613 | ctl | shared infrastructure or config used by several hops |  |
| `server/services/multi-timeframe-scanner.ts` | (whole file) | 1-347 | B->D | all resolved functions in one hop; refillTokens: caller services/multi-timeframe-scanner.ts:76 |  |
| `server/services/ohlc-cache.ts` | (whole file) | 1-157 | A->B | all resolved functions in one hop; getCacheKey: caller services/ohlc-cache.ts:94 | H0,B-D |
| `server/services/operator-close-response.ts` | (whole file) | 1-42 | ctl | all resolved functions in one hop; engineNotRunningResponse: caller routes.ts:12451 | F-closed |
| `server/services/paper-entry-publication.ts` | PaperEntryDrainIncomplete.constructor | 6-8 | UNSURE | constructor; instance creation not traced |  |
| `server/services/paper-entry-publication.ts` | PaperEntryPublication.startRun | 17-24 | ctl | caller services/active-execution-engine.ts:2037 |  |
| `server/services/paper-entry-publication.ts` | PaperEntryPublication.closeRun | 26-28 | ctl | caller services/active-execution-engine.ts:2209 |  |
| `server/services/paper-entry-publication.ts` | PaperEntryPublication.admits | 30-32 | E->F | caller services/paper-entry-publication.ts:35 |  |
| `server/services/paper-entry-publication.ts` | PaperEntryPublication.beginWrite | 34-43 | E->F | caller services/active-execution-engine.ts:8675 |  |
| `server/services/paper-entry-publication.ts` | PaperEntryPublication.hasPendingWriters | 45-47 | F->closed | caller services/paper-entry-publication.ts:50; also called from ctl | E-F,ctl |
| `server/services/paper-entry-publication.ts` | PaperEntryPublication.isQuiescent | 49-51 | F->closed | caller storage.ts:3621; also called from ctl | E-F,ctl |
| `server/services/paper-entry-publication.ts` | PaperEntryPublication.hasDrainingWriters | 53-55 | ctl | caller services/paper-entry-publication.ts:58 |  |
| `server/services/paper-entry-publication.ts` | PaperEntryPublication.allowsStart | 57-59 | ctl | caller routes.ts:11095 |  |
| `server/services/paper-entry-publication.ts` | PaperEntryPublication.acquireResetPermit | 61-65 | ctl | caller services/active-session-reset.ts:171 |  |
| `server/services/paper-entry-publication.ts` | PaperEntryPublication.holdsResetPermit | 67-69 | ctl | caller services/paper-entry-publication.ts:72 |  |
| `server/services/paper-entry-publication.ts` | PaperEntryPublication.releaseResetPermit | 71-73 | ctl | caller routes.ts:11172 |  |
| `server/services/paper-entry-publication.ts` | PaperEntryPublication.drain | 75-88 | ctl | caller services/active-engine-service.ts:1160 |  |
| `server/services/paper-entry-publication.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/paper-no-trigger-clear.ts` | (whole file) | 1-150 | G | all resolved functions in one hop; paperRailPrefix: caller services/paper-no-trigger-clear.ts:64 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | readShardSize | 56-62 | H0 | caller services/passive-archive/crypto-spot-archiver.ts:509 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | getCryptoSpotStats | 106-140 | UNSURE | only callers are off-map or themselves unreached: services/drift-dashboard-aggregator.ts:1087, services/drift-dashboard-aggregator.ts:1102 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | getCryptoRecorderSymbolAges | 148-160 | UNSURE | only callers are off-map or themselves unreached: services/feed-integrity-monitor.ts:417 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | isGradable | 162-167 | UNSURE | only callers are off-map or themselves unreached: services/passive-archive/crypto-spot-archiver.ts:156 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | getCryptoRecorderShardIds | 170-170 | UNSURE | only callers are off-map or themselves unreached: services/feed-integrity-monitor.ts:405 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | isCryptoRecorderWarm | 175-177 | UNSURE | only callers are off-map or themselves unreached: services/feed-integrity-monitor.ts:414 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | isInCryptoRecorderUniverse | 180-182 | F->closed | caller services/active-execution-engine.ts:6166 | H0,G |
| `server/services/passive-archive/crypto-spot-archiver.ts` | getCryptoRecorderRunningSymbols | 186-188 | H0 | caller services/crypto-universe-refresh.ts:268 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | isCryptoRecorderSymbolConnectionLive | 192-200 | F->closed | caller services/active-execution-engine.ts:6167 | H0,G |
| `server/services/passive-archive/crypto-spot-archiver.ts` | fnv1aHash | 211-224 | H0 | caller services/passive-archive/crypto-spot-archiver.ts:229 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | assignToShard | 226-233 | H0 | caller services/passive-archive/crypto-spot-archiver.ts:511 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | parseOhlcBar | 237-269 | H0 | caller services/passive-archive/crypto-spot-archiver.ts:325 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | parseTickerSnap | 271-294 | H0 | caller services/passive-archive/crypto-spot-archiver.ts:332 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | handleMessage | 298-344 | H0 | root set from hop map s2 / the function body role; caller services/passive-archive/crypto-spot-archiver.ts:410 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | replySymbol | 346-350 | H0 | caller services/passive-archive/crypto-spot-archiver.ts:311 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | subscribeFrames | 352-355 | H0 | caller services/passive-archive/crypto-spot-archiver.ts:609 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | unsubscribeFrames | 356-359 | H0 | caller services/passive-archive/crypto-spot-archiver.ts:386 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | forgetSymbol | 362-368 | H0 | caller services/passive-archive/crypto-spot-archiver.ts:375 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | onShardAddResult | 372-387 | H0 | caller services/passive-archive/crypto-spot-archiver.ts:416 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | subscribe | 389-399 | H0 | caller services/passive-archive/crypto-spot-archiver.ts:409 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | makeShardConnection | 402-418 | H0 | caller services/passive-archive/crypto-spot-archiver.ts:436 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | newShard | 420-431 | H0 | caller services/passive-archive/crypto-spot-archiver.ts:516 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | launchShard | 434-438 | H0 | caller services/passive-archive/crypto-spot-archiver.ts:524 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | startCryptoSpotArchiver | 457-534 | H0 | root set from hop map s2 / the function body role; caller startup/passive-archive-bootstrap.ts:285 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | applyCryptoUniverseChange | 552-625 | H0 | caller services/crypto-universe-refresh.ts:319 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | takeCryptoAddFailures | 629-634 | H0 | caller services/crypto-universe-refresh.ts:218 |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | _makeShardForTests | 638-643 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | _installShardsForTests | 647-652 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | _resetCryptoRecorderClockForTests | 654-663 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/passive-archive/crypto-spot-archiver.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | getEquitySpotStats | 93-107 | UNSURE | only callers are off-map or themselves unreached: services/drift-dashboard-aggregator.ts:1085, services/drift-dashboard-aggregator.ts:1100 |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | parseOhlcBar | 109-159 | H0 | caller services/passive-archive/equity-spot-archiver.ts:477 |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | isCurrentEquityTickerFrame | 199-201 | G | caller services/active-execution-engine.ts:4488; also called from F->closed | H0 |
| `server/services/passive-archive/equity-spot-archiver.ts` | isEquityTickingCountWarm | 240-242 | E->F | caller services/active-execution-engine.ts:498; also called from G | H0 |
| `server/services/passive-archive/equity-spot-archiver.ts` | getLatestEquityTick | 245-247 | B->D | caller asset_classes/xstock_spot/active-dispatch.ts:216; also called from E->F, G, D->E | H0 |
| `server/services/passive-archive/equity-spot-archiver.ts` | getEquityTickerUpdateAtMs | 252-254 | E->F | caller services/active-execution-engine.ts:497 | H0 |
| `server/services/passive-archive/equity-spot-archiver.ts` | countEquitySymbolsUpdatedSince | 268-274 | E->F | caller services/active-execution-engine.ts:499; also called from G | H0 |
| `server/services/passive-archive/equity-spot-archiver.ts` | getEquityTickerUpdateAges | 280-284 | UNSURE | only callers are off-map or themselves unreached: services/feed-integrity-monitor.ts:325 |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | getEquityTickGapStats | 287-289 | E->F | caller services/active-execution-engine.ts:517 | H0 |
| `server/services/passive-archive/equity-spot-archiver.ts` | countEquitySymbolsSeen | 293-295 | E->F | caller services/active-execution-engine.ts:516 | H0 |
| `server/services/passive-archive/equity-spot-archiver.ts` | _resetTickerUpdateClockForTests | 298-304 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | _getTickerSnapsByTypeForTests | 307-309 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | parseTickerSnap | 311-412 | H0 | caller services/passive-archive/equity-spot-archiver.ts:479 |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | classifyNonDataKey | 434-442 | H0 | caller services/passive-archive/equity-spot-archiver.ts:445 |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | logDiagNonDataMessage | 444-458 | H0 | caller services/passive-archive/equity-spot-archiver.ts:484 |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | _resetDiagNonDataState | 461-463 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | handleMessage | 467-486 | H0 | root set from hop map s2 / the function body role; caller services/passive-archive/equity-spot-archiver.ts:526 |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | subscribe | 488-498 | H0 | caller services/passive-archive/equity-spot-archiver.ts:522 |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | connect | 500-540 | H0 | root set from hop map s2 / the function body role; caller services/passive-archive/equity-spot-archiver.ts:549, services/passive-archive/equity-spot-archiver.ts:691 |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | scheduleReconnect | 542-552 | H0 | caller services/passive-archive/equity-spot-archiver.ts:533 |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | raiseStallAlert | 602-615 | H0 | caller services/passive-archive/equity-spot-archiver.ts:675 |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | raiseStallConfigMissingAlert | 617-630 | H0 | caller services/passive-archive/equity-spot-archiver.ts:645 |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | runStallWatchdogTick | 632-680 | H0 | root set from hop map s2 / the function body role; caller services/passive-archive/equity-spot-archiver.ts:682 |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | startEquitySpotArchiver | 684-692 | H0 | root set from hop map s2 / the function body role; caller startup/passive-archive-bootstrap.ts:265 |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | stopEquitySpotArchiver | 694-699 | ctl | caller services/passive-archive/ohlc-batch-writer.ts:1205 | H0 |
| `server/services/passive-archive/equity-spot-archiver.ts` | _setArchiverStateForTest | 703-708 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | _getArchiverClocksForTest | 718-720 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | _getArchiverCountersForTest | 722-729 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/passive-archive/equity-spot-archiver.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/passive-archive/ohlc-batch-writer.ts` | (whole file) | 1-1252 | H0 | all resolved functions in one hop; errorCodes: caller services/passive-archive/ohlc-batch-writer.ts:152 |  |
| `server/services/passive-archive/recorder-connection.ts` | (whole file) | 1-704 | H0 | all resolved functions in one hop; decideSilence: caller services/passive-archive/recorder-connection.ts:520 |  |
| `server/services/passive-archive/ticker-batch-writer.ts` | (whole file) | 1-258 | H0 | all resolved functions in one hop; acquireSlot: caller services/passive-archive/ohlc-batch-writer.ts:753 |  |
| `server/services/passive-archive/universe-loader.ts` | (whole file) | 1-737 | H0 | all resolved functions in one hop; normalizeKrakenAsset: caller services/passive-archive/universe-loader.ts:295 |  |
| `server/services/pattern-recognizer.ts` | (whole file) | 1-645 | B->D | all resolved functions in one hop; getTimeframeWeight: caller services/pattern-recognizer.ts:63 |  |
| `server/services/per-underlying-cap.ts` | assignCohortHash | 70-78 | VTS | caller services/vts-runner.ts:2710 | D-E,E-F |
| `server/services/per-underlying-cap.ts` | PerUnderlyingCapConfigError.constructor | 97-100 | UNSURE | constructor; instance creation not traced |  |
| `server/services/per-underlying-cap.ts` | classifyPerUnderlyingCapFailure | 106-108 | D->E | caller services/signal-orchestrator.ts:1546; also called from VTS |  |
| `server/services/per-underlying-cap.ts` | readPerUnderlyingCapConfig | 123-131 | D->E | caller services/per-underlying-cap.ts:146; also called from ctl |  |
| `server/services/per-underlying-cap.ts` | checkPerUnderlyingCap | 133-199 | D->E | caller services/signal-orchestrator.ts:1531; also called from VTS |  |
| `server/services/per-underlying-cap.ts` | formatDecisionLog | 208-217 | D->E | caller services/signal-orchestrator.ts:1535; also called from VTS |  |
| `server/services/per-underlying-cap.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/pool-broadcast.ts` | (whole file) | 1-18 | E->E2 | pool-size bus emitted and read by RTB/TCL (ready_to_buy_service.ts:73, tcl_watchdog.ts:27) |  |
| `server/services/portfolio-anchor-service.ts` | getAnchorState | 63-73 | B->D | caller services/guardrail-settings.ts:196; also called from ctl, E->F | E-F |
| `server/services/portfolio-anchor-service.ts` | getRatioStampInputs | 81-96 | E->F | caller services/active-execution-engine.ts:8661; also called from ctl |  |
| `server/services/portfolio-anchor-service.ts` | selectLastAnchorAt | 103-116 | E->F | caller services/portfolio-anchor-service.ts:122 |  |
| `server/services/portfolio-anchor-service.ts` | getLastAnchorAt | 118-123 | E->F | caller services/friction-divergence-evaluator.ts:106; also called from F->closed |  |
| `server/services/portfolio-anchor-service.ts` | getAnchorEventByVersion | 131-142 | B->D | caller services/guardrail-settings.ts:196 | E-F |
| `server/services/portfolio-anchor-service.ts` | executeReanchor | 152-208 | E->F | caller services/portfolio-anchor-service.ts:225; also called from ctl |  |
| `server/services/portfolio-anchor-service.ts` | reanchorToLive | 216-255 | E->F | caller services/friction-divergence-evaluator.ts:106 |  |
| `server/services/portfolio-anchor-service.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/price-cache.ts` | statedSize | 153-156 | H0 | caller services/price-cache.ts:160; also called from VTS |  |
| `server/services/price-cache.ts` | sideSizesOf | 159-162 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1212 |  |
| `server/services/price-cache.ts` | restTickerSides | 200-202 | H0 | caller services/price-cache.ts:206 |  |
| `server/services/price-cache.ts` | skippedTickerMayStateSides | 204-208 | H0 | caller services/price-cache.ts:452 |  |
| `server/services/price-cache.ts` | carryLastTrade | 221-231 | H0 | caller services/price-cache.ts:541 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.constructor | 274-280 | UNSURE | constructor; instance creation not traced |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.initialize | 282-303 | H0 | root set from hop map s2 / the function body role; caller index.ts:484 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.shutdown | 305-320 | ctl | caller index.ts:1741 | H0,G,E-E |
| `server/services/price-cache.ts` | UnifiedPriceCache.delay | 322-324 | H0 | caller services/price-cache.ts:331 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.safeFetch | 326-341 | H0 | caller services/price-cache.ts:378 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.refreshBuckets | 343-358 | H0 | root set from hop map s2 / the function body role; caller services/price-cache.ts:293 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.refreshBucket | 360-392 | H0 | root set from hop map s2 / the function body role; caller services/price-cache.ts:352 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.venueReady | 399-412 | H0 | caller services/price-cache.ts:362 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.planRestRequest | 419-428 | H0 | caller services/price-cache.ts:371 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.fileRestResponse | 439-498 | H0 | caller services/price-cache.ts:380 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.restTickerRow | 510-544 | H0 | caller services/price-cache.ts:491 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.subscribe | 546-555 | E->E | caller services/rtb-refresh-service.ts:469; also called from VTS |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.unsubscribe | 557-563 | E->E | caller services/rtb-refresh-service.ts:556 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.unsubscribeFrom | 565-568 | UNSURE | no caller found by grep |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.setReasonMembers | 576-585 | G | caller services/active-execution-engine.ts:3370 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.getBucketMembers | 588-591 | UNSURE | no caller found by grep |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.legacyOf | 593-597 | E->E | caller services/price-cache.ts:552 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.recomputeMembers | 600-609 | E->E | caller services/price-cache.ts:561; also called from G |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.getCachedPrice | 615-617 | B->D | caller services/signal-orchestrator.ts:170; also called from ctl, G, D->E, VTS | H0,G,E-E |
| `server/services/price-cache.ts` | UnifiedPriceCache.cryptoEntries | 620-625 | UNSURE | only callers are off-map or themselves unreached: services/price-cache.ts:278 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.countSymbolsWithMessageSince | 639-643 | B->D | caller services/signal-orchestrator.ts:3014; also called from E->E, VTS | H0,G,E-E |
| `server/services/price-cache.ts` | UnifiedPriceCache.countSymbolsWithWsMessageSince | 659-665 | B->D | caller services/signal-orchestrator.ts:3017; also called from E->E, VTS | H0,G,E-E |
| `server/services/price-cache.ts` | UnifiedPriceCache.getAllCachedPrices | 667-669 | UNSURE | no caller found by grep |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.has | 674-676 | ctl | caller routes.ts:6273 | H0,G,E-E |
| `server/services/price-cache.ts` | UnifiedPriceCache.getBatch | 691-764 | H0 | caller services/price-cache.ts:788; also called from E->E, VTS |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.logHealthLine | 777-790 | H0 | caller services/price-cache.ts:298 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.logWriteKeys | 795-797 | H0 | caller services/price-cache.ts:389 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.sidesWriterCensus | 800-823 | H0 | caller services/price-cache.ts:390 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.noteLevelRead | 838-843 | B->D | caller services/signal-orchestrator.ts:2828 | H0,G,E-E |
| `server/services/price-cache.ts` | UnifiedPriceCache.getMarkKindCensus | 846-857 | H0 | caller services/price-cache.ts:782 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.getHealthMetrics | 859-875 | ctl | caller routes.ts:10503 | H0,G,E-E |
| `server/services/price-cache.ts` | UnifiedPriceCache.updateFromWebSocket | 900-965 | H0 | root set from hop map s2 / the function body role; caller services/live-pricing-adapter.ts:1295 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.updateFromRest | 986-1022 | H0 | caller services/live-pricing-adapter.ts:980 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.storeRow | 1024-1058 | H0 | caller services/price-cache.ts:492 |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.getRestReceiptOrdering | 1060-1064 | ctl | caller routes.ts:7735 | H0,G,E-E |
| `server/services/price-cache.ts` | UnifiedPriceCache.get | 1067-1069 | H0 | caller services/live-pricing-adapter.ts:641; also called from ctl, E->F, G, VTS |  |
| `server/services/price-cache.ts` | UnifiedPriceCache.snapshot | 1071-1073 | ctl | caller routes.ts:10176 | H0,G,E-E |
| `server/services/price-cache.ts` | UnifiedPriceCache.clear | 1075-1077 | ctl | caller routes.ts:10223 | H0,G,E-E |
| `server/services/price-cache.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/price-discontinuity-detector.ts` | (whole file) | 1-506 | G | all resolved functions in one hop; laneKey: caller services/price-discontinuity-detector.ts:267 |  |
| `server/services/price-trace-service.ts` | PriceTraceService.generateTraceId | 29-33 | G | caller services/active-execution-engine.ts:4419; also called from ctl |  |
| `server/services/price-trace-service.ts` | PriceTraceService.recordStage | 38-67 | H0 | caller services/live-pricing-adapter.ts:1122; also called from G |  |
| `server/services/price-trace-service.ts` | PriceTraceService.getAllTraces | 72-75 | ctl | caller services/price-trace-service.ts:100 | H0,G |
| `server/services/price-trace-service.ts` | PriceTraceService.getTrace | 80-82 | UNSURE | no caller found by grep |  |
| `server/services/price-trace-service.ts` | PriceTraceService.getTraceHistory | 87-128 | ctl | caller routes.ts:9406 | H0,G |
| `server/services/price-trace-service.ts` | PriceTraceService.reset | 133-136 | ctl | caller routes.ts:9427 | H0,G |
| `server/services/price-trace-service.ts` | PriceTraceService.cleanup | 141-165 | H0 | caller services/price-trace-service.ts:66 |  |
| `server/services/price-trace-service.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/promotion-outcome-class.ts` | (whole file) | 1-159 | E->F | all resolved functions in one hop; classifyOpenOutcome: caller services/active-execution-engine.ts:7422 |  |
| `server/services/reserve-row-tripwire.ts` | (whole file) | 1-139 | G | all resolved functions in one hop; classifyReserveRow: caller services/reserve-row-tripwire.ts:110 |  |
| `server/services/risk-concentration.ts` | (whole file) | 1-418 | E->F | all resolved functions in one hop; _weights: caller services/risk-concentration.ts:99; also called from ctl | D-E |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.constructor | 168-170 | UNSURE | constructor; instance creation not traced |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.initializeBlockReasons | 172-190 | ctl | caller services/rtb-metrics-service.ts:612 | E-F |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.getInstance | 192-197 | UNSURE | only callers are off-map or themselves unreached: services/i1-rtb-diagnostics-service.ts:229, services/rtb-metrics-service.ts:685 |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.recordAttempt | 203-215 | E->F | caller services/active-execution-engine.ts:9350 |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.recordOpen | 221-231 | E->F | caller services/active-execution-engine.ts:9091 |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.recordOpenFailed | 244-261 | E->F | caller services/active-execution-engine.ts:2974 |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.recordPromotionAuditLost | 264-268 | E->F | caller services/active-execution-engine.ts:589 |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.recordValidateSkipped | 271-276 | E->F | caller services/active-execution-engine.ts:8209 |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.recordBlock | 282-302 | E->F | caller services/trade-safety.ts:877 |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.recordEvInputSample | 322-327 | E->F | caller services/active-execution-engine.ts:7863 |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.getEvInputSamples | 330-332 | UNSURE | no caller found by grep |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.recordMakerTakerDecision | 340-345 | D->E | caller services/signal-orchestrator.ts:1343 | E-F |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.getMakerTakerSamples | 347-349 | UNSURE | no caller found by grep |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.recordSizingGuardrailReadFail | 362-379 | D->E | caller services/active-position-sizing.ts:234 | E-F |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.recordSizingGuardrailReadOk | 381-384 | D->E | caller services/active-position-sizing.ts:239 | E-F |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.getSizingReadFailRail | 387-393 | UNSURE | no caller found by grep |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.recordEvRejectShadow | 405-421 | E->F | caller services/active-execution-engine.ts:7955 |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.getEvRejectShadow | 423-425 | UNSURE | no caller found by grep |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.getMakerPickProof | 435-441 | ctl | caller services/rtb-metrics-service.ts:591 | E-F |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.getEvInputThreadProof | 449-464 | ctl | caller services/rtb-metrics-service.ts:587 | E-F |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.recordBlockEvent | 466-478 | E->F | caller services/rtb-metrics-service.ts:301 |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.getBlockEventLog | 483-490 | ctl | caller routes.ts:9200 | E-F |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.normalizeBlockReason | 495-508 | E->F | caller services/rtb-metrics-service.ts:285 |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.getStats | 513-515 | UNSURE | no caller found by grep |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.getBySymbol | 520-522 | UNSURE | no caller found by grep |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.getByStrategy | 527-529 | UNSURE | no caller found by grep |  |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.getSummary | 534-595 | ctl | caller routes.ts:2805 | E-F |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.reset | 600-618 | ctl | caller routes.ts:8740 | E-F |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.startInvariantCheck | 624-635 | ctl | caller services/active-engine-service.ts:966 | E-F |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.stopInvariantCheck | 641-647 | ctl | caller services/active-engine-service.ts:1368 | E-F |
| `server/services/rtb-metrics-service.ts` | RtbMetricsService.logInvariantCheck | 653-682 | ctl | caller services/rtb-metrics-service.ts:633 | E-F |
| `server/services/rtb-metrics-service.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/rtb-refresh-service.ts` | (whole file) | 1-588 | E->E | all resolved functions in one hop; recordCpuSample: root set from hop map s2 / the function body role; caller services/rtb-refresh-service.ts:161 |  |
| `server/services/rtb-retirement-ask.ts` | (whole file) | 1-92 | D->E | all resolved functions in one hop; readRetirementAsk: caller services/signal-orchestrator.ts:400; also called from E->E | E-E |
| `server/services/rtb-shadow-store.ts` | insertShadowPairing | 115-139 | VTS | caller services/vts-runner.ts:1211 | E-E |
| `server/services/rtb-shadow-store.ts` | insertShadowPoolMember | 150-168 | E->F | caller core/rtb/ready_to_buy_service.ts:2556 | E-E |
| `server/services/rtb-shadow-store.ts` | updateShadowPairingOutcome | 175-193 | VTS | caller services/vts-runner.ts:4761 | E-E |
| `server/services/rtb-shadow-store.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/run-mode-controller.ts` | (whole file) | 1-115 | ctl | shared infrastructure or config used by several hops |  |
| `server/services/scan-yield.ts` | (whole file) | 1-73 | A->B | all resolved functions in one hop; maybeYield: caller asset_classes/xstock_spot/scanner.ts:847; also called from VTS | B-D |
| `server/services/session-lifecycle-controller.ts` | (whole file) | 1-479 | A->B | all resolved functions in one hop; writeAuditRow: caller services/session-lifecycle-controller.ts:411; also called from ctl | B-D |
| `server/services/settings-staleness-gate.ts` | (whole file) | 1-185 | E->F | all resolved functions in one hop; settingsStaleRefusal: caller services/settings-staleness-gate.ts:58 |  |
| `server/services/signal-orchestrator.ts` | alertVenuePairsServiceUnready | 104-126 | ctl | root set from hop map s2 / the function body role; caller services/signal-orchestrator.ts:847 | B-D,D-E |
| `server/services/signal-orchestrator.ts` | pickLevelStamps | 155-161 | B->D | caller services/signal-orchestrator.ts:3703; also called from D->E |  |
| `server/services/signal-orchestrator.ts` | cryptoTouchLegs | 168-189 | B->D | caller services/signal-orchestrator.ts:3078; also called from D->E |  |
| `server/services/signal-orchestrator.ts` | resolveDbsScoreAtQueue | 387-393 | D->E | caller services/signal-orchestrator.ts:1177 |  |
| `server/services/signal-orchestrator.ts` | SignalOrchestrator._birthPriced | 398-405 | D->E | caller services/signal-orchestrator.ts:1378 |  |
| `server/services/signal-orchestrator.ts` | SignalOrchestrator.constructor | 429-445 | ctl | root set from hop map s2 / the function body role | B-D,D-E |
| `server/services/signal-orchestrator.ts` | SignalOrchestrator.start | 447-516 | ctl | root set from hop map s2 / the function body role; caller services/active-portfolio-manager.ts:236, services/trading-engine.ts:68 | B-D,D-E |
| `server/services/signal-orchestrator.ts` | SignalOrchestrator.stop | 518-541 | ctl | root set from hop map s2 / the function body role; caller services/active-portfolio-manager.ts:273, services/signal-orchestrator.ts:551 | B-D,D-E |
| `server/services/signal-orchestrator.ts` | SignalOrchestrator.resetSession | 547-582 | ctl | root set from hop map s2 / the function body role | B-D,D-E |
| `server/services/signal-orchestrator.ts` | SignalOrchestrator.getStats | 584-586 | ctl | root set from hop map s2 / the function body role | B-D,D-E |
| `server/services/signal-orchestrator.ts` | SignalOrchestrator.dispatchExternalSignal | 601-608 | B->D | root set from hop map s2 / the function body role; caller asset_classes/xstock_spot/active-dispatch.ts:296 |  |
| `server/services/signal-orchestrator.ts` | SignalOrchestrator.buildObservedSizedSignal | 610-628 | B->D | caller services/signal-orchestrator.ts:2724 |  |
| `server/services/signal-orchestrator.ts` | SignalOrchestrator.buildSizedSignalForStrategy | 639-2297 | D->E | root set from hop map s2 / the function body role; caller services/signal-orchestrator.ts:607, services/signal-orchestrator.ts:616 |  |
| `server/services/signal-orchestrator.ts` | SignalOrchestrator.evaluateMarket | 2299-2783 | B->D | root set from hop map s2 / the function body role; caller services/signal-orchestrator.ts:490, services/signal-orchestrator.ts:495 |  |
| `server/services/signal-orchestrator.ts` | SignalOrchestrator.evaluateSymbol | 2785-3794 | B->D | root set from hop map s2 / the function body role; caller services/signal-orchestrator.ts:2445 |  |
| `server/services/signal-orchestrator.ts` | SignalOrchestrator.getRegimeAllowedStrategies | 3806-3814 | UNSURE | no caller found by grep |  |
| `server/services/signal-orchestrator.ts` | SignalOrchestrator.calculateVWAP | 3816-3834 | UNSURE | no caller found by grep |  |
| `server/services/signal-orchestrator.ts` | SignalOrchestrator.calculateSMA | 3836-3842 | UNSURE | no caller found by grep |  |
| `server/services/signal-orchestrator.ts` | SignalOrchestrator.validateStrategySignal | 3844-3861 | B->D | caller services/signal-orchestrator.ts:2458 |  |
| `server/services/signal-orchestrator.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/strategy-engine.ts` | (whole file) | 1-1821 | B->D | all resolved functions in one hop; _SE_KEY: caller services/strategy-engine.ts:171; also called from ctl |  |
| `server/services/strategy-features.ts` | (whole file) | 1-370 | UNSURE | no function has a traced caller; importers: services/strategy-engine.ts |  |
| `server/services/strategy-filters.ts` | (whole file) | 1-406 | B->D | all resolved functions in one hop; detectRange: caller services/strategy-engine.ts:639; also called from ctl |  |
| `server/services/system-alerts.ts` | (whole file) | 1-930 | ctl | shared infrastructure or config used by several hops |  |
| `server/services/tec-evaluator.ts` | (whole file) | 1-680 | G | all resolved functions in one hop; resolveTECConstants: caller services/tec-evaluator.ts:280 |  |
| `server/services/telemetry-aggregator.ts` | toSpotClassKey | 131-134 | ctl | caller services/telemetry-aggregator.ts:1015 | A-B,B-D |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.constructor | 161-166 | UNSURE | constructor; instance creation not traced |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getScanClass | 169-171 | UNSURE | no caller found by grep |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getRefusedNoClassCount | 174-176 | UNSURE | no caller found by grep |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getRecordCount | 193-195 | UNSURE | only callers are off-map or themselves unreached: services/asset-class-instances.ts:318, services/asset-class-instances.ts:336 |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getLastWriteAt | 201-203 | UNSURE | only callers are off-map or themselves unreached: services/asset-class-instances.ts:319, services/asset-class-instances.ts:337 |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getPairCount | 210-212 | UNSURE | only callers are off-map or themselves unreached: services/asset-class-instances.ts:320, services/asset-class-instances.ts:338 |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.recordPairTelemetry | 220-352 | VTS | caller services/vts-runner.ts:4540 | A-B,B-D |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.persistTelemetryAsync | 357-363 | VTS | caller services/telemetry-aggregator.ts:339 | A-B,B-D |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.computeMappingDrift | 381-554 | ctl | caller routes.ts:1813 | A-B,B-D |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.flushStaleTelemetry | 562-566 | D->E | caller services/telemetry-aggregator.ts:1298 | A-B,B-D |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.updateMarketRegime | 576-581 | UNSURE | no caller found by grep |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getCurrentMarketRegime | 586-588 | UNSURE | only callers are off-map or themselves unreached: services/telemetry-aggregator.ts:595, services/telemetry-aggregator.ts:633 |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.rehydrateAdaptiveLearning | 594-622 | UNSURE | no caller found by grep |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.persistAdaptiveLearning | 628-645 | UNSURE | no caller found by grep |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getCompositeScore | 651-653 | UNSURE | no caller found by grep |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.scoreOfEntries | 656-671 | ctl | caller services/telemetry-aggregator.ts:985 | A-B,B-D |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getTopPairs | 678-681 | UNSURE | only callers are off-map or themselves unreached: services/adaptive-scan-manager.ts:208, services/adaptive-scan-manager.ts:285 |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getTopPairsWithPool | 688-725 | UNSURE | only callers are off-map or themselves unreached: services/telemetry-aggregator.ts:679 |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getAvailableIdealPoolCount | 731-751 | UNSURE | only callers are off-map or themselves unreached: services/adaptive-scan-manager.ts:201 |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getRotationalPairs | 759-762 | UNSURE | only callers are off-map or themselves unreached: services/adaptive-scan-manager.ts:218 |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getRotationalPairsWithPool | 776-856 | UNSURE | only callers are off-map or themselves unreached: services/telemetry-aggregator.ts:760 |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.recordCascadeEfficiency | 861-879 | UNSURE | no caller found by grep |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getCascadeHistory | 884-886 | UNSURE | no caller found by grep |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService._clearPairTelemetryForTests | 897-902 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getDominantRegimeForClass | 911-951 | D->E | caller services/signal-orchestrator.ts:1572; also called from ctl, VTS | A-B,B-D |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getRankedPairs | 958-1054 | ctl | caller routes.ts:703 | A-B,B-D |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getPatternTypeForEntry | 1059-1064 | ctl | caller services/telemetry-aggregator.ts:1008 | A-B,B-D |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.validateSchemaSync | 1071-1108 | ctl | caller services/telemetry-aggregator.ts:1185 | A-B,B-D |
| `server/services/telemetry-aggregator.ts` | TelemetryAggregatorService.getTelemetrySummaryWithCoefficients | 1117-1232 | ctl | caller routes.ts:679 | A-B,B-D |
| `server/services/telemetry-aggregator.ts` | persistTelemetryState | 1260-1274 | D->E | caller services/telemetry-aggregator.ts:1303 | A-B,B-D |
| `server/services/telemetry-aggregator.ts` | rehydrateTelemetryState | 1276-1290 | D->E | caller services/telemetry-aggregator.ts:1300 | A-B,B-D |
| `server/services/telemetry-aggregator.ts` | getTelemetryAggregator | 1292-1308 | D->E | caller services/signal-orchestrator.ts:1572; also called from ctl, VTS | A-B,B-D |
| `server/services/telemetry-aggregator.ts` | peekTelemetryInstance | 1327-1329 | UNSURE | only callers are off-map or themselves unreached: services/asset-class-instances.ts:315 |  |
| `server/services/telemetry-aggregator.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/trade-close-reason.ts` | (whole file) | 1-65 | F->closed | close reason codes, read by storage.ts:190 and engine.ts:323 |  |
| `server/services/trade-record-restore.ts` | (whole file) | 1-188 | G | all resolved functions in one hop; stampPositionTradeId: caller services/active-execution-engine.ts:3040; also called from ctl | F-closed |
| `server/services/trade-safety.ts` | getDefaultMaxTotalExposurePct | 38-41 | E->F | caller services/trade-safety.ts:471 | G,boot |
| `server/services/trade-safety.ts` | getActivePositions | 97-114 | E->F | caller services/active-execution-engine.ts:7181; also called from ctl | G,boot |
| `server/services/trade-safety.ts` | normalizeSymbol | 119-126 | E->F | caller services/trade-safety.ts:180 | G,boot |
| `server/services/trade-safety.ts` | checkKillSwitch | 133-143 | E->F | caller services/active-execution-engine.ts:7158 | G,boot |
| `server/services/trade-safety.ts` | checkStopLossRequired | 149-167 | E->F | caller services/active-execution-engine.ts:7315 | G,boot |
| `server/services/trade-safety.ts` | checkMaxPositionsPerAsset | 173-192 | E->F | caller services/trade-safety.ts:931 | G,boot |
| `server/services/trade-safety.ts` | assetPositionConflict | 198-201 | E->F | caller services/active-execution-engine.ts:7327 | G,boot |
| `server/services/trade-safety.ts` | evaluateCooldown | 211-227 | E->F | caller services/active-execution-engine.ts:7341 | G,boot |
| `server/services/trade-safety.ts` | checkSymbolCooldown | 236-346 | E->F | caller services/trade-safety.ts:937 | G,boot |
| `server/services/trade-safety.ts` | positionSizeVerdict | 362-375 | E->F | caller services/active-execution-engine.ts:7354 | G,boot |
| `server/services/trade-safety.ts` | checkPositionSizeCap | 392-526 | E->F | caller services/trade-safety.ts:944 | G,boot |
| `server/services/trade-safety.ts` | checkLowPricedCoinProtection | 545-644 | E->F | caller services/trade-safety.ts:951 | G,boot |
| `server/services/trade-safety.ts` | exposureCap | 666-678 | E->F | caller services/active-execution-engine.ts:7180; also called from ctl | G,boot |
| `server/services/trade-safety.ts` | committedExposure | 684-702 | E->F | caller services/active-execution-engine.ts:7182; also called from ctl | G,boot |
| `server/services/trade-safety.ts` | affordableNowFrom | 714-737 | ctl | caller services/trade-safety.ts:745 |  |
| `server/services/trade-safety.ts` | affordableNowForecast | 739-750 | ctl | caller routes.ts:11783 |  |
| `server/services/trade-safety.ts` | checkMaxTotalExposure | 757-836 | E->F | caller services/trade-safety.ts:959 | G,boot |
| `server/services/trade-safety.ts` | checkGuardrailRisk | 853-992 | E->F | caller services/active-execution-engine.ts:7700 | G,boot |
| `server/services/trade-safety.ts` | calculateRiskReward | 997-1007 | UNSURE | no caller found by grep |  |
| `server/services/trade-safety.ts` | persistTrailingStates | 1027-1035 | G | caller services/trailing-exit-controller.ts:650; also called from ctl |  |
| `server/services/trade-safety.ts` | loadTrailingStates | 1040-1053 | ctl | caller index.ts:362 |  |
| `server/services/trade-safety.ts` | clearPersistedStates | 1058-1067 | UNSURE | no caller found by grep |  |
| `server/services/trade-safety.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/trading-state-sync.ts` | (whole file) | 1-878 | ctl | shared infrastructure or config used by several hops |  |
| `server/services/trailing-exit-controller.ts` | getConcurrentMoonbagCount | 63-65 | G | root set from hop map s2 / the function body role; caller services/tec-evaluator.ts:80 |  |
| `server/services/trailing-exit-controller.ts` | bumpResolveCounter | 220-227 | G | caller services/trailing-exit-controller.ts:377 |  |
| `server/services/trailing-exit-controller.ts` | startResolveAggregator | 229-242 | ctl | caller services/trailing-exit-controller.ts:1576 | G |
| `server/services/trailing-exit-controller.ts` | scheduleBackgroundRefresh | 287-336 | G | caller services/trailing-exit-controller.ts:346 |  |
| `server/services/trailing-exit-controller.ts` | resolveTECConfig | 338-379 | G | caller services/tec-evaluator.ts:252 |  |
| `server/services/trailing-exit-controller.ts` | refreshTECConfigForClass | 419-492 | G | caller services/trailing-exit-controller.ts:314; also called from ctl |  |
| `server/services/trailing-exit-controller.ts` | isMoonbagQualifier | 498-523 | G | caller services/tec-evaluator.ts:408 |  |
| `server/services/trailing-exit-controller.ts` | canEnterMoonbag | 530-543 | G | caller services/tec-evaluator.ts:415 |  |
| `server/services/trailing-exit-controller.ts` | getResolvedTECConfig | 549-551 | UNSURE | no caller found by grep |  |
| `server/services/trailing-exit-controller.ts` | getTECDiagnostics | 582-615 | ctl | caller routes.ts:6368 | G |
| `server/services/trailing-exit-controller.ts` | _testClearEngineConfigCache | 623-639 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/trailing-exit-controller.ts` | schedulePersistence | 644-656 | G | caller services/trailing-exit-controller.ts:983; also called from F->closed |  |
| `server/services/trailing-exit-controller.ts` | syncTradeModeToStorage | 661-692 | G | caller services/trailing-exit-controller.ts:1320 |  |
| `server/services/trailing-exit-controller.ts` | initializeTrailingState | 914-986 | G | caller services/trailing-exit-controller.ts:1077 |  |
| `server/services/trailing-exit-controller.ts` | getTrailingState | 992-994 | G | caller services/tec-evaluator.ts:611; also called from VTS |  |
| `server/services/trailing-exit-controller.ts` | updatePosition | 1002-1350 | G | root set from hop map s2 / the function body role; caller services/tec-evaluator.ts:76 |  |
| `server/services/trailing-exit-controller.ts` | getTECBootstrapStatus | 1385-1409 | ctl | caller routes.ts:8256 | G |
| `server/services/trailing-exit-controller.ts` | assertTECPrimedBeforeStarter | 1432-1440 | ctl | caller index.ts:436 | G |
| `server/services/trailing-exit-controller.ts` | isTransientError | 1459-1462 | ctl | caller services/trailing-exit-controller.ts:1473 | G |
| `server/services/trailing-exit-controller.ts` | primeOneAssetClass | 1464-1488 | ctl | caller services/trailing-exit-controller.ts:1533 | G |
| `server/services/trailing-exit-controller.ts` | primeTECConfig | 1507-1584 | ctl | caller index.ts:353 | G |
| `server/services/trailing-exit-controller.ts` | shouldClosePosition | 1604-1636 | G | root set from hop map s2 / the function body role; caller services/tec-evaluator.ts:77 |  |
| `server/services/trailing-exit-controller.ts` | clearTrailingState | 1644-1661 | F->closed | caller services/active-execution-engine.ts:6800; also called from VTS | G |
| `server/services/trailing-exit-controller.ts` | exportAllStates | 1666-1668 | G | caller services/trade-safety.ts:1029 |  |
| `server/services/trailing-exit-controller.ts` | importStates | 1686-1762 | ctl | caller services/trade-safety.ts:1045 | G |
| `server/services/trailing-exit-controller.ts` | getDiagnostics | 1771-1790 | ctl | caller routes.ts:1902 | G |
| `server/services/trailing-exit-controller.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/venue-quiet-alerting.ts` | (whole file) | 1-453 | G | all resolved functions in one hop; isQuietMarketReason: caller services/venue-quiet-alerting.ts:82 |  |
| `server/services/vts-runner.ts` | _vtsVenuePauseCount | 128-128 | VTS | caller services/vts-runner.ts:1123 | B-D,D-E? |
| `server/services/vts-runner.ts` | _vtsVenuePauseNow | 129-147 | VTS | caller services/vts-runner.ts:1122 | B-D,D-E? |
| `server/services/vts-runner.ts` | _vtsVenuePauseNowForTest | 149-149 | VTS | VTS module; no active-path caller found | B-D,D-E? |
| `server/services/vts-runner.ts` | _vtsVenuePauseCountForTest | 151-151 | VTS | VTS module; no active-path caller found | B-D,D-E? |
| `server/services/vts-runner.ts` | _vtsVenuePauseCountersForTest | 153-155 | VTS | VTS module; no active-path caller found | B-D,D-E? |
| `server/services/vts-runner.ts` | vtsRailDeps | 245-250 | VTS | caller services/vts-runner.ts:3752 | B-D,D-E? |
| `server/services/vts-runner.ts` | kickVtsXstockSigma | 267-278 | VTS | caller services/vts-runner.ts:3877 | B-D,D-E? |
| `server/services/vts-runner.ts` | vtsResolveClassOrLoggedDefault | 337-342 | VTS | caller services/vts-runner.ts:3203 | B-D,D-E? |
| `server/services/vts-runner.ts` | getSystemConfig | 354-360 | VTS | caller services/vts-runner.ts:6633 | B-D,D-E? |
| `server/services/vts-runner.ts` | getVtsEvalHistoryPath | 390-390 | VTS | caller services/vts-runner.ts:429 | B-D,D-E? |
| `server/services/vts-runner.ts` | hydrateVtsEvalHistory | 392-422 | VTS | VTS module; no active-path caller found | B-D,D-E? |
| `server/services/vts-runner.ts` | persistVtsEvalSnapshot | 424-441 | VTS | caller services/vts-runner.ts:6431 | B-D,D-E? |
| `server/services/vts-runner.ts` | isQuantPool | 444-446 | VTS | caller services/vts-runner.ts:1713 | B-D,D-E? |
| `server/services/vts-runner.ts` | getVTSEvalRolling24h | 451-596 | VTS | root set from hop map s2 / the function body role; caller routes/vts.ts:1499, routes/vts.ts:1500 | B-D,D-E? |
| `server/services/vts-runner.ts` | getLastVTSEvalCounters | 599-601 | VTS | VTS module; no active-path caller found | B-D,D-E? |
| `server/services/vts-runner.ts` | getLastVTSCycleSnapshot | 604-607 | VTS | caller routes/vts.ts:1499 | B-D,D-E? |
| `server/services/vts-runner.ts` | getVtsMaxConcurrentPerCombo | 632-634 | B->D | caller services/vts-runner.ts:5123; also called from VTS |  |
| `server/services/vts-runner.ts` | loadVTSConfig | 675-687 | VTS | caller services/vts-runner.ts:6469 | B-D,D-E? |
| `server/services/vts-runner.ts` | classifyVtsNullReason | 1002-1008 | VTS | caller services/vts-runner.ts:6134 | B-D,D-E? |
| `server/services/vts-runner.ts` | shadowDedupeKey | 1021-1028 | VTS | caller services/vts-runner.ts:1113 | B-D,D-E? |
| `server/services/vts-runner.ts` | nextShadowCycleKey | 1040-1042 | E->F | caller core/rtb/ready_to_buy_service.ts:2555 | B-D,D-E? |
| `server/services/vts-runner.ts` | registerOpenShadowTrade | 1104-1258 | VTS | root set from hop map s2 / the function body role; caller core/rtb/ready_to_buy_service.ts:2555, core/rtb/ready_to_buy_service.ts:2614 | B-D,D-E? |
| `server/services/vts-runner.ts` | getOpenVirtualTradesMap | 1273-1275 | A->B | caller services/session-lifecycle-controller.ts:391; also called from ctl | B-D,D-E? |
| `server/services/vts-runner.ts` | rehydrateOpenVtsTrades | 1282-1326 | VTS | root set from hop map s2 / the function body role; caller index.ts:995, index.ts:996 | B-D,D-E? |
| `server/services/vts-runner.ts` | getMaxOpenTrades | 1329-1331 | B->D | caller services/vts-runner.ts:5135; also called from VTS |  |
| `server/services/vts-runner.ts` | getVtsRecentCloseAt | 1340-1342 | VTS | VTS module; no active-path caller found | B-D,D-E? |
| `server/services/vts-runner.ts` | getReentryCooldownMs | 1344-1346 | B->D | caller services/vts-runner.ts:5116; also called from VTS |  |
| `server/services/vts-runner.ts` | getSetupHashTolerance | 1347-1349 | B->D | caller services/vts-runner.ts:1359 |  |
| `server/services/vts-runner.ts` | getSetupHashExpiryMs | 1350-1352 | VTS | caller services/vts-runner.ts:1367 | B-D,D-E? |
| `server/services/vts-runner.ts` | computeSetupHash | 1356-1362 | B->D | caller services/vts-runner.ts:5602; also called from VTS |  |
| `server/services/vts-runner.ts` | pruneReentryMaps | 1365-1380 | VTS | caller services/vts-runner.ts:5610 | B-D,D-E? |
| `server/services/vts-runner.ts` | isVtsMaxHoldEnabled | 1412-1418 | VTS | caller services/vts-runner.ts:4139 | B-D,D-E? |
| `server/services/vts-runner.ts` | getPortfolioValue | 1423-1430 | VTS | caller services/vts-runner.ts:2308 | B-D,D-E? |
| `server/services/vts-runner.ts` | getRiskPerTrade | 1432-1439 | VTS | caller services/vts-runner.ts:2309 | B-D,D-E? |
| `server/services/vts-runner.ts` | computePositionSize | 1441-1456 | VTS | caller services/vts-runner.ts:2310 | B-D,D-E? |
| `server/services/vts-runner.ts` | computeFinalScore | 1460-1473 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:719; also called from VTS |  |
| `server/services/vts-runner.ts` | fetchOHLCForPair | 1481-1513 | VTS | caller services/vts-runner.ts:5833 | B-D,D-E? |
| `server/services/vts-runner.ts` | callStrategyDetect | 1538-1561 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:602; also called from VTS |  |
| `server/services/vts-runner.ts` | callStrategyDetectRaw | 1563-1632 | B->D | caller services/vts-runner.ts:1558 |  |
| `server/services/vts-runner.ts` | generatePhase10Signal | 1634-3294 | VTS | caller services/vts-runner.ts:6121 | B-D,D-E? |
| `server/services/vts-runner.ts` | getIdealPoolPairs | 3305-3400 | VTS | root set from hop map s2 / the function body role; caller services/vts-runner.ts:5646 | B-D,D-E? |
| `server/services/vts-runner.ts` | archiveVtsExit | 3408-3617 | VTS | caller services/vts-runner.ts:3721 | B-D,D-E? |
| `server/services/vts-runner.ts` | finishVtsClose | 3624-3679 | VTS | caller services/vts-runner.ts:3724 | B-D,D-E? |
| `server/services/vts-runner.ts` | clearVtsTrailingState | 3682-3689 | VTS | caller services/vts-runner.ts:3678 | B-D,D-E? |
| `server/services/vts-runner.ts` | closeVtsTradeUnpriced | 3701-3730 | VTS | caller services/vts-runner.ts:4413 | B-D,D-E? |
| `server/services/vts-runner.ts` | resolveOpenVirtualTrades | 3737-4696 | VTS | root set from hop map s2 / the function body role; caller services/vts-runner.ts:5613 | B-D,D-E? |
| `server/services/vts-runner.ts` | computeShadowOutcomeMath | 4715-4736 | VTS | caller services/vts-runner.ts:4750 | B-D,D-E? |
| `server/services/vts-runner.ts` | shadowClose | 4738-4798 | VTS | caller services/vts-runner.ts:5001 | B-D,D-E? |
| `server/services/vts-runner.ts` | resolveOpenShadowTrades | 4813-5019 | VTS | root set from hop map s2 / the function body role; caller services/vts-runner.ts:5623 | B-D,D-E? |
| `server/services/vts-runner.ts` | formatHoldDuration | 5024-5037 | VTS | caller services/vts-runner.ts:4404 | B-D,D-E? |
| `server/services/vts-runner.ts` | getOpenVirtualTradesStatus | 5042-5089 | VTS | caller routes/vts.ts:45 | B-D,D-E? |
| `server/services/vts-runner.ts` | checkPreOpenGates | 5103-5139 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:988 |  |
| `server/services/vts-runner.ts` | registerOpenVtsTrade | 5255-5435 | VTS | root set from hop map s2 / the function body role; caller asset_classes/xstock_spot/eval-cycle.ts:63, asset_classes/xstock_spot/eval-cycle.ts:1393 | B-D,D-E? |
| `server/services/vts-runner.ts` | maybeOpenTwin | 5482-5583 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:1481; also called from VTS |  |
| `server/services/vts-runner.ts` | isIdenticalXstockSetupSuppressed | 5591-5603 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:683 |  |
| `server/services/vts-runner.ts` | runPhase10SimulationCycle | 5605-6459 | VTS | root set from hop map s2 / the function body role; caller services/vts-runner.ts:6487, services/vts-runner.ts:6512 | B-D,D-E? |
| `server/services/vts-runner.ts` | startAutonomousSimulation | 6461-6526 | VTS | root set from hop map s2 / the function body role; caller core/boot_orchestrator.ts:110, core/boot_orchestrator.ts:126 | B-D,D-E? |
| `server/services/vts-runner.ts` | stopAutonomousSimulation | 6528-6535 | VTS | root set from hop map s2 / the function body role; caller routes/vts.ts:37, routes/vts.ts:580 | B-D,D-E? |
| `server/services/vts-runner.ts` | isAutonomousSimulationRunning | 6537-6539 | VTS | caller routes/vts.ts:38 | B-D,D-E? |
| `server/services/vts-runner.ts` | getAutonomousSessionInfo | 6541-6560 | VTS | caller routes/vts.ts:39 | B-D,D-E? |
| `server/services/vts-runner.ts` | initVTSRunner | 6562-6575 | VTS | root set from hop map s2 / the function body role; caller core/boot_orchestrator.ts:94, services/vts-runner.ts:6472 | B-D,D-E? |
| `server/services/vts-runner.ts` | captureSignalForVTS | 6577-6587 | VTS | root set from hop map s2 / the function body role | B-D,D-E? |
| `server/services/vts-runner.ts` | updateVTSPrice | 6589-6593 | VTS | root set from hop map s2 / the function body role | B-D,D-E? |
| `server/services/vts-runner.ts` | getCalibratedProfit | 6595-6600 | VTS | VTS module; no active-path caller found | B-D,D-E? |
| `server/services/vts-runner.ts` | refreshCalibration | 6602-6605 | VTS | VTS module; no active-path caller found | B-D,D-E? |
| `server/services/vts-runner.ts` | getVTSStats | 6607-6609 | VTS | VTS module; no active-path caller found | B-D,D-E? |
| `server/services/vts-runner.ts` | stopVTSRunner | 6611-6616 | VTS | root set from hop map s2 / the function body role; caller core/boot_orchestrator.ts:45 | B-D,D-E? |
| `server/services/vts-runner.ts` | generateValidationReport | 6618-6662 | VTS | root set from hop map s2 / the function body role; caller routes/vts.ts:40, routes/vts.ts:607 | B-D,D-E? |
| `server/services/vts-runner.ts` | startM5CValidationSession | 6664-6714 | VTS | caller routes/vts.ts:41 | B-D,D-E? |
| `server/services/vts-runner.ts` | savePhase10SessionTrades | 6716-6738 | VTS | caller services/vts-runner.ts:6686 | B-D,D-E? |
| `server/services/vts-runner.ts` | getPhase10SessionTrades | 6740-6742 | VTS | caller services/vts-runner.ts:6769 | B-D,D-E? |
| `server/services/vts-runner.ts` | addPhase10TradeRecord | 6744-6746 | VTS | VTS module; no active-path caller found | B-D,D-E? |
| `server/services/vts-runner.ts` | resetPhase10Session | 6748-6752 | VTS | caller services/vts-runner.ts:6667 | B-D,D-E? |
| `server/services/vts-runner.ts` | getLatestVTSTradesFile | 6754-6766 | VTS | caller routes/vts.ts:44 | B-D,D-E? |
| `server/services/vts-runner.ts` | getM5CSessionTrades | 6768-6770 | VTS | caller routes/vts.ts:43 | B-D,D-E? |
| `server/services/vts-runner.ts` | addM5CTradeRecord | 6772-6776 | VTS | VTS module; no active-path caller found | B-D,D-E? |
| `server/services/vts-runner.ts` | resetM5CSession | 6778-6780 | VTS | VTS module; no active-path caller found | B-D,D-E? |
| `server/services/vts-runner.ts` | saveM5CSessionTrades | 6782-6784 | VTS | caller routes/vts.ts:42 | B-D,D-E? |
| `server/services/vts-runner.ts` | getOpenVirtualTradesForML | 6790-7083 | VTS | caller routes/vts.ts:949 | B-D,D-E? |
| `server/services/vts-runner.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/xstock-exit-frame-log.ts` | (whole file) | 1-112 | G | all resolved functions in one hop; f5: caller services/xstock-exit-frame-log.ts:85 |  |
| `server/services/xstock-ohlc-cache.ts` | XstockOHLCCache.constructor | 193-199 | UNSURE | constructor; instance creation not traced |  |
| `server/services/xstock-ohlc-cache.ts` | XstockOHLCCache.getCacheKey | 201-203 | A->B | caller services/xstock-ohlc-cache.ts:281; also called from E->E | H0,B-D |
| `server/services/xstock-ohlc-cache.ts` | XstockOHLCCache.getOHLCData | 219-236 | E->E | caller core/metrics/regime-inputs.ts:145 | H0,B-D |
| `server/services/xstock-ohlc-cache.ts` | XstockOHLCCache.getOHLCDataBatch | 267-375 | A->B | caller asset_classes/xstock_spot/scanner.ts:595; also called from E->E | H0,B-D |
| `server/services/xstock-ohlc-cache.ts` | XstockOHLCCache.getAvailabilityDataBatch | 382-430 | UNSURE | only callers are off-map or themselves unreached: services/xstock-ohlc-cache.ts:439 |  |
| `server/services/xstock-ohlc-cache.ts` | XstockOHLCCache.getAvailabilityData | 432-441 | UNSURE | no caller found by grep |  |
| `server/services/xstock-ohlc-cache.ts` | XstockOHLCCache.prewarmAvailabilitySnapshot | 448-470 | UNSURE | no caller found by grep |  |
| `server/services/xstock-ohlc-cache.ts` | XstockOHLCCache.readAvailabilitySnapshotBars | 472-592 | UNSURE | only callers are off-map or themselves unreached: services/xstock-ohlc-cache.ts:409 |  |
| `server/services/xstock-ohlc-cache.ts` | XstockOHLCCache.mergeAvailabilityBars | 594-607 | UNSURE | only callers are off-map or themselves unreached: services/xstock-ohlc-cache.ts:413 |  |
| `server/services/xstock-ohlc-cache.ts` | XstockOHLCCache.writeBackAvailabilitySnapshot | 609-677 | UNSURE | only callers are off-map or themselves unreached: services/xstock-ohlc-cache.ts:423, services/xstock-ohlc-cache.ts:459 |  |
| `server/services/xstock-ohlc-cache.ts` | XstockOHLCCache.readSnapshotBars | 696-768 | A->B | caller services/xstock-ohlc-cache.ts:301 | H0,B-D |
| `server/services/xstock-ohlc-cache.ts` | XstockOHLCCache.mergeBars | 780-791 | A->B | caller services/xstock-ohlc-cache.ts:311 | H0,B-D |
| `server/services/xstock-ohlc-cache.ts` | XstockOHLCCache.writeBackSnapshot | 806-863 | A->B | caller services/xstock-ohlc-cache.ts:321 | H0,B-D |
| `server/services/xstock-ohlc-cache.ts` | XstockOHLCCache.cleanup | 869-888 | UNSURE | only callers are off-map or themselves unreached: services/xstock-ohlc-cache.ts:197 |  |
| `server/services/xstock-ohlc-cache.ts` | XstockOHLCCache.getStats | 901-920 | A->B | caller asset_classes/xstock_spot/scanner.ts:739 | H0,B-D |
| `server/services/xstock-ohlc-cache.ts` | XstockOHLCCache._resetForTests | 926-934 | UNSURE | test-only helper by name; no production caller |  |
| `server/services/xstock-ohlc-cache.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/startup/b72-warmup.ts` | (whole file) | 1-474 | ctl | boot sequence, starts the loops of every hop |  |
| `server/startup/fx5-scanner-bootstrap.ts` | (whole file) | 1-33 | ctl | boot sequence, starts the loops of every hop |  |
| `server/startup/passive-archive-bootstrap.ts` | (whole file) | 1-319 | ctl | boot sequence, starts the loops of every hop |  |
| `server/startup/trading-bootstrap.ts` | (whole file) | 1-91 | ctl | boot sequence, starts the loops of every hop |  |
| `server/storage.ts` | stripCalibrationEpoch | 209-216 | G | caller storage.ts:3386; also called from F->closed |  |
| `server/storage.ts` | hasPaperXstockEntryFill | 228-233 | F->closed | caller services/active-engine-service.ts:433 |  |
| `server/storage.ts` | paperXstockTradeKey | 243-251 | G | caller storage.ts:3400; also called from F->closed, ctl |  |
| `server/storage.ts` | paperXstockPositionKey | 253-262 | G | caller storage.ts:3408; also called from F->closed, ctl |  |
| `server/storage.ts` | positionTradeId | 300-303 | G | caller storage.ts:3542 |  |
| `server/storage.ts` | makerAuditTime | 305-307 | E->F | caller storage.ts:3458; also called from G | E,F,G,H |
| `server/storage.ts` | linkedMakerTerminal | 309-325 | G | caller storage.ts:3423 |  |
| `server/storage.ts` | terminalMakerRefusal | 327-350 | G | caller storage.ts:3419 |  |
| `server/storage.ts` | lockOpenTradeRecord | 352-355 | E->F | caller storage.ts:3370; also called from G, ctl | E,F,G,H |
| `server/storage.ts` | closeReasonList | 363-363 | B->D | caller storage.ts:365; also called from ctl | E,F,G,H |
| `server/storage.ts` | notNonOutcomeReason | 364-366 | B->D | caller storage.ts:3826; also called from D->E, F->closed, ctl | E,F,G,H |
| `server/storage.ts` | canonicalizeMetricName | 879-884 | ctl | caller storage.ts:2952 | E,F,G,H |
| `server/storage.ts` | logUnboundedRead | 891-902 | D->E | caller storage.ts:3757 | E,F,G,H |
| `server/storage.ts` | closeOpenTradesForHardReset | 910-916 | ctl | caller storage.ts:928 | E,F,G,H |
| `server/storage.ts` | resetActiveEngineTables | 918-940 | ctl | caller storage.ts:5263 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getUser | 944-947 | ctl | caller routes.ts:219 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getUserByUsername | 949-952 | ctl | caller routes.ts:955 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getUserByEmail | 954-957 | ctl | caller routes.ts:958 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createUser | 959-962 | ctl | caller routes.ts:1137 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.updateUser | 964-967 | ctl | caller routes.ts:1074 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getGuardrailsV2 | 1006-1012 | B->D | caller asset_classes/xstock_spot/active-dispatch.ts:285; also called from ctl, E->F, F->closed | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.upsertGuardrailsV2 | 1016-1061 | ctl | caller storage.ts:1075 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.upsertGuardrailsV2WithAudit | 1073-1084 | ctl | caller routes.ts:1605 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.setKillSwitchState | 1098-1116 | F->closed | caller services/guardrail-policy.ts:407; also called from ctl |  |
| `server/storage.ts` | DatabaseStorage.getGoalsPresets | 1119-1134 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getActiveGoalsPreset | 1136-1145 | ctl | caller index.ts:1287 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getLearningSummary | 1148-1154 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.upsertLearningMetric | 1156-1182 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.updatePresetLearningStatus | 1184-1203 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getScreenerFilters | 1210-1221 | A->B | caller services/fx5-scanner.ts:658; also called from B->D, D->E, ctl, VTS | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getCanonicalScreenerConfig | 1228-1230 | VTS | caller routes/vts.ts:1384; also called from ctl | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.upsertScreenerFilters | 1240-1271 | ctl | caller routes.ts:2365 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getSystemSetting | 1274-1280 | UNSURE | only callers are off-map or themselves unreached: storage.ts:1293 |  |
| `server/storage.ts` | DatabaseStorage.setSystemSetting | 1282-1290 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getPrimaryOperatorUserId | 1292-1294 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getFilterDiagnostics | 1297-1313 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.logFilterDiagnostic | 1315-1329 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.createLineageEvent | 1332-1348 | UNSURE | only callers are off-map or themselves unreached: services/lineage.ts:94 |  |
| `server/storage.ts` | DatabaseStorage.getLineageByTraceId | 1350-1372 | UNSURE | only callers are off-map or themselves unreached: services/lineage.ts:240 |  |
| `server/storage.ts` | DatabaseStorage.getIncompleteLineageTraces | 1374-1395 | UNSURE | only callers are off-map or themselves unreached: services/lineage.ts:260 |  |
| `server/storage.ts` | DatabaseStorage.getLatestCalibration | 1398-1415 | ctl | caller routes.ts:15505 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getLatestPaperCalibration | 1417-1426 | ctl | caller routes.ts:15889 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getCalibrationWithFallback | 1428-1440 | ctl | caller routes.ts:3357 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createCalibration | 1442-1445 | UNSURE | only callers are off-map or themselves unreached: services/cle-orchestrator.ts:254, services/cle-orchestrator.ts:440 |  |
| `server/storage.ts` | DatabaseStorage.getRecentCalibrations | 1447-1464 | UNSURE | only callers are off-map or themselves unreached: services/cle-orchestrator.ts:412, services/cle-orchestrator.ts:429 |  |
| `server/storage.ts` | DatabaseStorage.getScreenerResults | 1467-1476 | UNSURE | only callers are off-map or themselves unreached: services/market-scan-task.ts:40 |  |
| `server/storage.ts` | DatabaseStorage.createScreenerResults | 1478-1482 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.deleteOldScreenerResults | 1484-1493 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getStrategySettings | 1500-1514 | ctl | caller routes.ts:17413 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.listStrategySettings | 1516-1530 | ctl | caller routes.ts:4047 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.upsertStrategySettings | 1532-1547 | ctl | caller routes.ts:17504 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.insertStrategySettingsAudit | 1549-1551 | ctl | caller routes.ts:17512 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.listStrategySettingsAudit | 1553-1560 | ctl | caller routes.ts:14830 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getWatchlist | 1563-1572 | ctl | caller routes.ts:4049 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.addWatchlistPair | 1574-1589 | ctl | caller services/active-engine-service.ts:287 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.updateWatchlistPair | 1591-1598 | UNSURE | only callers are off-map or themselves unreached: services/active-portfolio-manager.ts:635 |  |
| `server/storage.ts` | DatabaseStorage.removeWatchlistPair | 1600-1604 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.saveTradingSignal | 1607-1631 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getTradingSignals | 1633-1665 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.updateSignalStatus | 1667-1679 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.expireOldSignals | 1681-1690 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.expireAllExpiredSignals | 1693-1703 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.deleteAllTradingSignals | 1706-1713 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.consumeSignalBySymbol | 1716-1734 | E->F | caller services/active-execution-engine.ts:9068 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getTrades | 1737-1761 | F->closed | caller services/daily-loss-budget.ts:153; also called from ctl |  |
| `server/storage.ts` | DatabaseStorage.getActiveTrades | 1763-1772 | A->B | caller services/fx5-scanner.ts:856; also called from E->F, ctl | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.hasActivePair | 1789-1827 | D->E | caller core/rtb/ready_to_buy_service.ts:2800 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createTrade | 1829-1832 | UNSURE | only callers are off-map or themselves unreached: services/commitTradeAndUpdatePortfolio.ts:51 |  |
| `server/storage.ts` | DatabaseStorage.updateTrade | 1834-1841 | UNSURE | only callers are off-map or themselves unreached: services/trading-engine.ts:565 |  |
| `server/storage.ts` | DatabaseStorage.closeTrade | 1843-1917 | ctl | caller routes.ts:4646 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.cleanOldLiveTrades | 1920-1933 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.cleanStaleWatchlistPairs | 1936-1949 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getAIReports | 1952-1963 | ctl | caller routes.ts:4804 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createAIReport | 1965-1968 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getAIConversation | 1970-1978 | ctl | caller routes.ts:13501 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.updateAIConversation | 1980-1994 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getAIConversations | 1997-2003 | ctl | caller routes.ts:13621 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getAIConversationById | 2005-2012 | ctl | caller routes.ts:13632 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createAIConversation | 2014-2017 | ctl | caller routes.ts:13650 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.updateAIConversationById | 2019-2026 | ctl | caller routes.ts:13674 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.deleteAIConversation | 2028-2030 | ctl | caller routes.ts:13685 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getContextChats | 2033-2039 | ctl | caller routes.ts:13519 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.saveContextChat | 2041-2044 | ctl | caller routes.ts:13537 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.deleteContextChats | 2047-2050 | ctl | caller routes.ts:13557 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createOrchestratorLog | 2053-2056 | ctl | caller routes.ts:18275 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getOrchestratorLogs | 2058-2068 | ctl | caller routes.ts:18247 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getOrchestratorLogsByCategory | 2070-2083 | ctl | caller routes.ts:15388 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getOrchestratorLogsByStatus | 2085-2098 | ctl | caller routes.ts:18243 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.updateOrchestratorLog | 2100-2110 | ctl | caller routes.ts:18296 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createChatLog | 2113-2116 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getChatLogs | 2118-2131 | ctl | caller routes.ts:13923 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getChatCostSummary | 2133-2157 | ctl | caller routes.ts:13940 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getLatestAiMarketAnalysis | 2160-2169 | ctl | caller routes.ts:13974 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getAiMarketAnalysesByRange | 2171-2183 | ctl | caller routes.ts:13995 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.insertAiMarketAnalysis | 2185-2188 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.upsertAiMarketAnalysisByDateMode | 2190-2208 | UNSURE | only callers are off-map or themselves unreached: services/ai-market-analyzer.ts:59, services/ai-market-analyzer.ts:75 |  |
| `server/storage.ts` | DatabaseStorage.getPriceData | 2213-2226 | UNSURE | only callers are off-map or themselves unreached: services/feature-enrichment.ts:24, services/feature-enrichment.ts:155 |  |
| `server/storage.ts` | DatabaseStorage.savePriceData | 2228-2232 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.logDatabaseSize | 2235-2238 | UNSURE | only callers are off-map or themselves unreached: services/database-monitor.ts:77 |  |
| `server/storage.ts` | DatabaseStorage.getLatestDatabaseSize | 2240-2247 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getDatabaseSizeHistory | 2249-2255 | ctl | caller routes.ts:14451 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createAuditLog | 2258-2261 | ctl | caller routes.ts:14030 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getAuditLogs | 2263-2270 | ctl | caller routes.ts:13591 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getAuditLogsByAction | 2272-2279 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.updateAuditLogStatus | 2281-2288 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.createErrorLog | 2291-2294 | UNSURE | only callers are off-map or themselves unreached: services/cle-orchestrator.ts:82, services/cle-orchestrator.ts:530 |  |
| `server/storage.ts` | DatabaseStorage.getErrorLogs | 2296-2321 | ctl | caller routes.ts:13609 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.resolveErrorLog | 2323-2330 | ctl | caller routes.ts:13957 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createTransparencyLog | 2333-2336 | ctl | caller startup/rate-limiter-reset.ts:22 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getTransparencyLogs | 2338-2362 | ctl | caller routes.ts:15477 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getRecentTransparencyLogs | 2364-2370 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getSystemSchedulerLogs | 2372-2383 | ctl | caller routes.ts:15649 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createKillSwitchEvent | 2386-2389 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getKillSwitchEvents | 2391-2408 | ctl | caller routes.ts:14578 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getKillSwitchEventById | 2410-2417 | ctl | caller routes.ts:13715 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getLatestKillSwitchEvent | 2419-2427 | ctl | caller routes.ts:13716 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.resolveKillSwitchEvent | 2429-2441 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.createTradingAuditLog | 2444-2452 | ctl | caller routes.ts:3634 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getTradingAuditLogs | 2454-2461 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.createSafetyTelemetry | 2464-2467 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getSafetyTelemetry | 2469-2497 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.createAIOpportunityRun | 2500-2503 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.updateAIOpportunityRun | 2505-2512 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getLatestAIOpportunityRun | 2514-2522 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.createAIOpportunity | 2524-2527 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.updateAIOpportunity | 2529-2536 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getAIOpportunities | 2538-2561 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getAIOpportunitiesByRun | 2563-2569 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.createDailyBrief | 2572-2575 | UNSURE | only callers are off-map or themselves unreached: services/ai-summary-task.ts:69, services/daily-brief.ts:120 |  |
| `server/storage.ts` | DatabaseStorage.updateDailyBrief | 2577-2584 | ctl | caller routes.ts:4867 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getDailyBrief | 2586-2592 | ctl | caller routes.ts:4823 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getDailyBriefs | 2594-2620 | ctl | caller routes.ts:4836 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.finalizeDailyBrief | 2622-2633 | UNSURE | only callers are off-map or themselves unreached: services/daily-brief.ts:422 |  |
| `server/storage.ts` | DatabaseStorage.createPaperTrade | 2636-2639 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.updatePaperTrade | 2641-2648 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getPaperTradeById | 2650-2656 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getAllPaperTrades | 2658-2663 | ctl | caller routes.ts:4879 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getOpenPaperTrades | 2665-2671 | ctl | caller routes.ts:4893 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.deleteAllPaperTrades | 2673-2675 | ctl | caller routes.ts:4906 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getSignalWeights | 2681-2696 | ctl | caller routes.ts:16050 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getSignalWeight | 2698-2709 | UNSURE | only callers are off-map or themselves unreached: services/signal-weight-optimizer.ts:185, services/signal-weight-optimizer.ts:281 |  |
| `server/storage.ts` | DatabaseStorage.createSignalWeight | 2711-2714 | UNSURE | only callers are off-map or themselves unreached: storage.ts:2736 |  |
| `server/storage.ts` | DatabaseStorage.updateSignalWeight | 2716-2723 | UNSURE | only callers are off-map or themselves unreached: storage.ts:2734 |  |
| `server/storage.ts` | DatabaseStorage.upsertSignalWeight | 2725-2738 | UNSURE | only callers are off-map or themselves unreached: services/signal-weight-optimizer.ts:205, services/signal-weight-optimizer.ts:289 |  |
| `server/storage.ts` | DatabaseStorage.getLearningSources | 2741-2747 | UNSURE | only callers are off-map or themselves unreached: services/cle-orchestrator.ts:726, services/cognitive-weight-adjuster.ts:38 |  |
| `server/storage.ts` | DatabaseStorage.getLearningSource | 2749-2758 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.createLearningSource | 2760-2763 | UNSURE | only callers are off-map or themselves unreached: services/cognitive-weight-adjuster.ts:251 |  |
| `server/storage.ts` | DatabaseStorage.updateLearningSource | 2765-2772 | UNSURE | only callers are off-map or themselves unreached: services/cognitive-weight-adjuster.ts:126, services/cognitive-weight-adjuster.ts:167 |  |
| `server/storage.ts` | DatabaseStorage.createPredictionOutcome | 2775-2778 | UNSURE | only callers are off-map or themselves unreached: services/trading-engine.ts:509 |  |
| `server/storage.ts` | DatabaseStorage.updatePredictionOutcome | 2780-2787 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getPredictionOutcomes | 2789-2816 | ctl | caller routes.ts:15586 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getPredictionAccuracy | 2818-2836 | ctl | caller routes.ts:15833 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createIntradayAdjustment | 2839-2842 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getIntradayAdjustments | 2844-2867 | ctl | caller routes.ts:15531 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createAILesson | 2870-2873 | UNSURE | only callers are off-map or themselves unreached: services/cle-orchestrator.ts:269 |  |
| `server/storage.ts` | DatabaseStorage.getAILessons | 2875-2901 | ctl | caller routes.ts:15549 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createPortfolioAdjustment | 2904-2907 | UNSURE | only callers are off-map or themselves unreached: services/cle-orchestrator.ts:285 |  |
| `server/storage.ts` | DatabaseStorage.getPortfolioAdjustments | 2909-2932 | ctl | caller routes.ts:15565 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getGoalsLive | 2935-2940 | ctl | caller routes.ts:5637 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getGoalLive | 2942-2949 | ctl | caller routes.ts:16803 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createGoalLive | 2951-2955 | ctl | caller storage.ts:2978 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.updateGoalLive | 2957-2964 | ctl | caller storage.ts:2976 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.upsertGoalLive | 2966-2980 | ctl | caller routes.ts:16820 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.deleteGoalLive | 2982-2984 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getGoalsPaper | 2987-2992 | ctl | caller routes.ts:5638 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getGoalPaper | 2994-3001 | ctl | caller routes.ts:16804 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createGoalPaper | 3003-3007 | ctl | caller storage.ts:3030 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.updateGoalPaper | 3009-3016 | ctl | caller storage.ts:3028 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.upsertGoalPaper | 3018-3032 | ctl | caller routes.ts:16821 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.deleteGoalPaper | 3034-3036 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.createGoalAnalysisLive | 3039-3042 | ctl | caller routes.ts:17003 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getGoalAnalysisHistoryLive | 3044-3051 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.createGoalAnalysisPaper | 3054-3057 | ctl | caller routes.ts:17004 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getGoalAnalysisHistoryPaper | 3059-3066 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.createGoalAuditLog | 3069-3072 | ctl | caller routes.ts:16829 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getGoalAuditLogs | 3074-3083 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.createUserGoalsAudit | 3086-3089 | ctl | caller routes.ts:16774 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getUserGoalsAudit | 3091-3100 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.createDailyPerformanceSummary | 3103-3106 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getDailyPerformanceSummaries | 3108-3115 | ctl | caller routes.ts:17211 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getAllUsers | 3118-3120 | F->closed | caller services/daily-loss-budget.ts:277; also called from ctl |  |
| `server/storage.ts` | DatabaseStorage.getActuationPolicy | 3123-3132 | UNSURE | only callers are off-map or themselves unreached: services/actuation-policy.ts:143 |  |
| `server/storage.ts` | DatabaseStorage.getActuationPolicies | 3134-3139 | ctl | caller routes.ts:18017 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createActuationPolicy | 3141-3144 | UNSURE | only callers are off-map or themselves unreached: services/actuation-policy.ts:118 |  |
| `server/storage.ts` | DatabaseStorage.updateActuationPolicy | 3146-3153 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.createProposedAdjustment | 3156-3159 | UNSURE | only callers are off-map or themselves unreached: services/actuation-policy.ts:250 |  |
| `server/storage.ts` | DatabaseStorage.updateProposedAdjustment | 3161-3168 | UNSURE | only callers are off-map or themselves unreached: services/actuation-policy.ts:268, services/actuation-policy.ts:282 |  |
| `server/storage.ts` | DatabaseStorage.getProposedAdjustment | 3170-3176 | UNSURE | only callers are off-map or themselves unreached: services/actuation-policy.ts:296 |  |
| `server/storage.ts` | DatabaseStorage.getRecentProposedAdjustments | 3178-3191 | UNSURE | only callers are off-map or themselves unreached: services/actuation-policy.ts:194 |  |
| `server/storage.ts` | DatabaseStorage.getAllProposedAdjustments | 3193-3207 | ctl | caller routes.ts:18046 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getPendingAdjustments | 3209-3219 | ctl | caller routes.ts:18045 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getAssetCapability | 3222-3228 | ctl | caller routes.ts:18115 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getAssetCapabilities | 3230-3232 | ctl | caller routes.ts:18103 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createAssetCapability | 3234-3237 | UNSURE | only callers are off-map or themselves unreached: storage.ts:3253 |  |
| `server/storage.ts` | DatabaseStorage.updateAssetCapability | 3239-3246 | UNSURE | only callers are off-map or themselves unreached: storage.ts:3251 |  |
| `server/storage.ts` | DatabaseStorage.upsertAssetCapability | 3248-3255 | UNSURE | only callers are off-map or themselves unreached: services/asset-capabilities.ts:122 |  |
| `server/storage.ts` | DatabaseStorage.createHistoricSignal | 3258-3261 | UNSURE | only callers are off-map or themselves unreached: services/historic-signal-generator.ts:181 |  |
| `server/storage.ts` | DatabaseStorage.getHistoricSignals | 3263-3270 | ctl | caller routes.ts:17874 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getHistoricSignalsBySymbol | 3272-3281 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getHistoricSignalsByStrategy | 3283-3292 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getHistoricSignalStats | 3294-3347 | ctl | caller routes.ts:17858 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createClosedTrade | 3350-3377 | E->F | caller services/active-execution-engine.ts:8682 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.updateClosedTrade | 3379-3390 | G | caller services/active-execution-engine.ts:2852; also called from F->closed |  |
| `server/storage.ts` | DatabaseStorage.transitionPaperXstockPendingMaker | 3392-3446 | G | caller services/active-execution-engine.ts:2802 |  |
| `server/storage.ts` | DatabaseStorage.recordPaperMakerPlacement | 3448-3479 | E->F | caller services/active-execution-engine.ts:8952 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.recordPaperMakerRefusal | 3481-3522 | G | caller services/active-execution-engine.ts:2626 |  |
| `server/storage.ts` | DatabaseStorage.transitionPaperCryptoPendingMaker | 3524-3593 | G | caller services/active-execution-engine.ts:2821 |  |
| `server/storage.ts` | DatabaseStorage.closePaperXstockTrade | 3595-3642 | F->closed | caller services/active-engine-service.ts:565 |  |
| `server/storage.ts` | DatabaseStorage.removeClosedPaperXstockPosition | 3644-3657 | ctl | caller services/active-engine-service.ts:1257 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getPaperXstockTrade | 3659-3662 | G | caller services/active-execution-engine.ts:3031; also called from ctl, F->closed |  |
| `server/storage.ts` | DatabaseStorage.mergeClosedTradeMetadata | 3664-3672 | G | caller services/active-execution-engine.ts:2858; also called from F->closed |  |
| `server/storage.ts` | DatabaseStorage.getClosedTrade | 3674-3679 | F->closed | caller services/active-portfolio-manager.ts:414; also called from ctl |  |
| `server/storage.ts` | DatabaseStorage.getClosedTrades | 3695-3770 | D->E | caller services/c5-financial-diagnostics.ts:190; also called from ctl, F->closed | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getRealizedPnlSince | 3817-3833 | B->D | caller services/guardrail-settings.ts:213; also called from ctl, F->closed | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getStraddleEntryCostAt | 3842-3860 | B->D | caller services/guardrail-settings.ts:209 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getClosedTradesCount | 3906-3918 | F->closed | caller services/active-portfolio-manager.ts:563 |  |
| `server/storage.ts` | DatabaseStorage.getLifetimeScoreboard | 3980-4040 | ctl | caller routes.ts:12180 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getPortfolioMetricComponents | 4042-4076 | ctl | caller services/active-portfolio-manager.ts:670 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getRealizedPnlTotal | 4078-4093 | ctl | caller routes.ts:4261 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getDailyRealizedPnlSince | 4109-4124 | ctl | caller routes.ts:4367 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getRecentClosedPnls | 4132-4143 | ctl | caller routes.ts:4262 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.restoreOpenTradeRecordForPosition | 4154-4201 | ctl | caller services/trade-record-restore.ts:101 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.findOpenTradeRecord | 4203-4217 | G | caller services/active-execution-engine.ts:3022; also called from ctl |  |
| `server/storage.ts` | DatabaseStorage.setScoreboardEpoch | 4228-4245 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getLastClosedAtForSymbol | 4257-4281 | E->F | caller services/active-execution-engine.ts:7335 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getLatestClosedTradeForKey | 4288-4300 | ctl | caller services/trade-record-restore.ts:116 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getClosedTradesPaginated | 4304-4400 | ctl | caller routes.ts:11688 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createActiveOpenPosition | 4407-4463 | E->F | caller services/active-execution-engine.ts:8811 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.updateActiveOpenPosition | 4465-4472 | G | caller services/active-execution-engine.ts:1716 |  |
| `server/storage.ts` | DatabaseStorage.getActiveOpenPosition | 4474-4479 | G | caller services/active-execution-engine.ts:3128; also called from ctl, F->closed |  |
| `server/storage.ts` | DatabaseStorage.getActiveOpenPositions | 4481-4488 | D->E | caller core/rtb/ready_to_buy_service.ts:2822; also called from ctl, F->closed, E->F, G | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.deleteActiveOpenPosition | 4490-4493 | G | caller services/active-execution-engine.ts:3227; also called from ctl, F->closed |  |
| `server/storage.ts` | DatabaseStorage.deleteAllActiveOpenPositions | 4496-4498 | ctl | caller routes.ts:11336 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.deleteAllActiveTradeLogs | 4500-4502 | ctl | caller routes.ts:11346 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.deleteAllClosedTrades | 4504-4506 | ctl | caller routes.ts:11332 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.deleteClosedTrade | 4517-4520 | E->F | caller services/active-execution-engine.ts:8935 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createActiveTradeLog | 4524-4527 | E->F | caller services/active-execution-engine.ts:7744; also called from G, F->closed | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getActiveTradeLogs | 4529-4550 | ctl | caller routes.ts:13040 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getActiveEngineStats | 4552-4645 | ctl | caller routes.ts:12880 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createActiveEngineSession | 4648-4651 | ctl | caller services/active-engine-service.ts:916 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.updateActiveEngineSession | 4653-4659 | F->closed | caller services/active-engine-service.ts:709; also called from ctl |  |
| `server/storage.ts` | DatabaseStorage.getActiveEngineSession | 4661-4666 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getActiveEngineSessionBySessionId | 4668-4673 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.getRunningEngineSession | 4675-4686 | F->closed | caller services/active-portfolio-manager.ts:564; also called from ctl |  |
| `server/storage.ts` | DatabaseStorage.getRunningEngineSessions | 4688-4694 | ctl | caller services/trading-state-sync.ts:600 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getActiveEngineSessions | 4696-4711 | UNSURE | no caller found by grep |  |
| `server/storage.ts` | DatabaseStorage.createExecutionAttemptAudit | 4714-4717 | E->F | caller services/active-execution-engine.ts:585 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getExecutionAttemptAudits | 4719-4743 | ctl | caller routes.ts:16302 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getExecutionAttemptMetrics | 4745-4825 | ctl | caller routes.ts:16327 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getPortfolioState | 4828-4836 | D->E | caller services/c5-financial-diagnostics.ts:178; also called from ctl, F->closed | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getExpertUpdatesByWeek | 4847-4852 | UNSURE | only callers are off-map or themselves unreached: services/weekly-expert-insights-task.ts:32 |  |
| `server/storage.ts` | DatabaseStorage.createExpertUpdate | 4854-4867 | UNSURE | only callers are off-map or themselves unreached: services/weekly-expert-insights-task.ts:78 |  |
| `server/storage.ts` | DatabaseStorage.checkExpertUpdateDuplicate | 4869-4876 | UNSURE | only callers are off-map or themselves unreached: services/weekly-expert-insights-task.ts:280 |  |
| `server/storage.ts` | DatabaseStorage.getExpertSources | 4878-4887 | UNSURE | only callers are off-map or themselves unreached: services/weekly-expert-insights-task.ts:186 |  |
| `server/storage.ts` | DatabaseStorage.getTuningPolicy | 4890-4901 | ctl | caller routes.ts:5386 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.upsertTuningPolicy | 4903-4918 | ctl | caller routes.ts:5426 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getTuningEvents | 4920-4934 | ctl | caller routes.ts:5364 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.createTuningEvent | 4936-4940 | ctl | caller routes.ts:5494 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.updateTuningEvent | 4942-4950 | ctl | caller routes.ts:5491 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getSystemContext | 4954-4960 | A->B | caller services/fx5-scanner.ts:550; also called from B->D, D->E, ctl, E->F, F->closed | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.upsertSystemContext | 4962-4979 | ctl | caller services/trading-state-sync.ts:226 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.updateSystemContext | 4981-4988 | F->closed | caller services/guardrail-policy.ts:411; also called from ctl |  |
| `server/storage.ts` | DatabaseStorage.addAuditLog | 4991-4998 | ctl | caller routes.ts:2373 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getRecentAuditLogs | 5000-5025 | ctl | caller index.ts:1483 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.upsertRtbSignal | 5036-5098 | D->E | caller core/rtb/ready_to_buy_service.ts:3048 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getRtbSignals | 5100-5147 | D->E | caller core/rtb/ready_to_buy_service.ts:1686; also called from E->E2, ctl | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.getRtbSignalById | 5149-5155 | E->F | caller core/rtb/ready_to_buy_service.ts:1859; also called from ctl | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.deleteRtbSignals | 5157-5185 | E->E | caller core/rtb/ready_to_buy_service.ts:1007; also called from ctl, E->F |  |
| `server/storage.ts` | DatabaseStorage.updateRtbSignalsBatch | 5191-5207 | E->E | caller core/rtb/ready_to_buy_service.ts:1456 |  |
| `server/storage.ts` | DatabaseStorage.deleteRtbSignalsByIds | 5213-5221 | E->E | caller core/rtb/ready_to_buy_service.ts:1439 |  |
| `server/storage.ts` | DatabaseStorage.incrementPromotionAttempts | 5228-5239 | E->F | caller core/rtb/ready_to_buy_service.ts:2028 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.parkRtbSignal | 5242-5249 | E->F | caller core/rtb/ready_to_buy_service.ts:2115 | E,F,G,H |
| `server/storage.ts` | DatabaseStorage.hardResetActiveEngineTables | 5255-5270 | ctl | caller services/active-session-reset.ts:283 | E,F,G,H |
| `server/storage.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/strategies/adaptive-flow.ts` | (whole file) | 1-258 | B->D | all resolved functions in one hop; detectAdaptiveFlow: caller services/strategy-engine.ts:1751 |  |
| `server/strategies/defensive-hedge.ts` | (whole file) | 1-326 | B->D | all resolved functions in one hop; computeReturns: caller strategies/defensive-hedge.ts:188 |  |
| `server/strategies/guard-eval-tracker.ts` | _blank | 71-73 | B->D | caller strategies/guard-eval-tracker.ts:183; also called from ctl |  |
| `server/strategies/guard-eval-tracker.ts` | _key | 77-77 | B->D | caller strategies/guard-eval-tracker.ts:181; also called from D->E |  |
| `server/strategies/guard-eval-tracker.ts` | _parseKey | 78-81 | VTS | caller strategies/guard-eval-tracker.ts:258; also called from ctl | B-D |
| `server/strategies/guard-eval-tracker.ts` | _derive | 90-92 | VTS | caller strategies/guard-eval-tracker.ts:260; also called from ctl | B-D |
| `server/strategies/guard-eval-tracker.ts` | _accumulate | 96-105 | ctl | caller strategies/guard-eval-tracker.ts:244 | B-D |
| `server/strategies/guard-eval-tracker.ts` | _writeCheckpoint | 156-167 | UNSURE | test-only helper by name; no production caller |  |
| `server/strategies/guard-eval-tracker.ts` | getGuardEvalStartedAt | 175-175 | VTS | caller routes/vts.ts:1516; also called from ctl | B-D |
| `server/strategies/guard-eval-tracker.ts` | recordGuardEval | 179-211 | B->D | caller services/strategy-engine.ts:309 |  |
| `server/strategies/guard-eval-tracker.ts` | recordNormalizerAtr | 223-231 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:780; also called from D->E, VTS |  |
| `server/strategies/guard-eval-tracker.ts` | getGuardEvalStats | 238-249 | ctl | caller routes.ts:8721 | B-D |
| `server/strategies/guard-eval-tracker.ts` | getGuardEvalStatsByClass | 255-263 | VTS | caller routes/vts.ts:1516; also called from ctl | B-D |
| `server/strategies/guard-eval-tracker.ts` | getGuardEvalStatsPerClass | 268-275 | ctl | caller routes.ts:8721 | B-D |
| `server/strategies/guard-eval-tracker.ts` | resetGuardEvalStats | 277-281 | UNSURE | no caller found by grep |  |
| `server/strategies/guard-eval-tracker.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/strategies/inside-bar-reversal.ts` | (whole file) | 1-246 | B->D | all resolved functions in one hop; detectInsideBarReversal: caller services/strategy-engine.ts:1680 |  |
| `server/strategies/morning-star.ts` | (whole file) | 1-242 | B->D | all resolved functions in one hop; detectMorningStar: caller services/strategy-engine.ts:1666 |  |
| `server/strategies/orb.ts` | (whole file) | 1-331 | B->D | all resolved functions in one hop; isInOpenRangeFormation: caller strategies/orb.ts:221 |  |
| `server/strategies/pivot-shift.ts` | (whole file) | 1-247 | B->D | all resolved functions in one hop; detectPivotShift: caller services/strategy-engine.ts:1708 |  |
| `server/strategies/reverse-impulse.ts` | (whole file) | 1-255 | B->D | all resolved functions in one hop; detectReverseImpulse: caller services/strategy-engine.ts:1722 |  |
| `server/strategies/strategy-helpers.ts` | (whole file) | 1-489 | B->D | all resolved functions in one hop; calculateATR: caller strategies/strategy-helpers.ts:320 |  |
| `server/strategies/strong-bull-trend.ts` | (whole file) | 1-207 | B->D | all resolved functions in one hop; detectStrongBullTrend: caller services/strategy-engine.ts:1780 |  |
| `server/strategies/support-bounce.ts` | (whole file) | 1-336 | B->D | all resolved functions in one hop; identifySupportLevels: caller strategies/support-bounce.ts:201 |  |
| `server/strategies/volatility-edge.ts` | (whole file) | 1-304 | B->D | all resolved functions in one hop; detectVolatilityEdge: caller services/strategy-engine.ts:1765 |  |
| `server/utils/adaptive-kalman.ts` | (whole file) | 1-375 | B->D | all resolved functions in one hop; measurementNoise: caller utils/adaptive-kalman.ts:189 |  |
| `server/utils/analysis-utils.ts` | classifyVolume | 38-46 | A->B | caller services/fx5-scanner.ts:1006 | B-D |
| `server/utils/analysis-utils.ts` | formatVolumeClass | 53-59 | UNSURE | no caller found by grep |  |
| `server/utils/analysis-utils.ts` | meetsLiquidityRequirement | 67-74 | UNSURE | no caller found by grep |  |
| `server/utils/analysis-utils.ts` | calculateLogLiquidity | 91-96 | UNSURE | only callers are off-map or themselves unreached: core/metrics/imf-metrics.ts:38, utils/analysis-utils.ts:280 |  |
| `server/utils/analysis-utils.ts` | calculateDirectionalIntegrity | 107-119 | A->B | caller services/fx5-scanner.ts:1070; also called from E->F, B->D | B-D |
| `server/utils/analysis-utils.ts` | calculateVolNoise | 139-176 | A->B | caller services/fx5-scanner.ts:1056; also called from E->F, B->D | B-D |
| `server/utils/analysis-utils.ts` | calculateSigma | 188-197 | A->B | caller services/fx5-scanner.ts:1071 | B-D |
| `server/utils/analysis-utils.ts` | calculateEfficiencyRatio | 211-222 | B->D | caller services/signal-orchestrator.ts:2832 |  |
| `server/utils/analysis-utils.ts` | passesCoreMetricFilters | 243-250 | A->B | caller services/fx5-scanner.ts:1061 | B-D |
| `server/utils/analysis-utils.ts` | computeCoreMetrics | 274-289 | UNSURE | no caller found by grep |  |
| `server/utils/analysis-utils.ts` | calculateDynamicStopDistance | 314-325 | G | caller services/trailing-exit-controller.ts:1290 | B-D |
| `server/utils/analysis-utils.ts` | calculateTrailingStopPrice | 337-346 | G | caller services/trailing-exit-controller.ts:1277 | B-D |
| `server/utils/analysis-utils.ts` | isBreakEvenTriggered | 374-382 | G | caller services/trailing-exit-controller.ts:1140 | B-D |
| `server/utils/analysis-utils.ts` | isTargetLockTriggered | 392-397 | G | caller services/trailing-exit-controller.ts:1212 | B-D |
| `server/utils/analysis-utils.ts` | calculateTrendSlope | 410-419 | B->D | caller services/signal-orchestrator.ts:2842 |  |
| `server/utils/analysis-utils.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/utils/covariance-engine.ts` | (whole file) | 1-370 | E->F | all resolved functions in one hop; getCorrelationMatrix: caller core/calculations/expectancy.ts:490; also called from ctl | D-E |
| `server/utils/market-events.ts` | (whole file) | 1-448 | ctl | all resolved functions in one hop; ensureEventsDir: caller utils/market-events.ts:149 |  |
| `server/utils/null-reason-tracker.ts` | (whole file) | 1-19 | B->D | all resolved functions in one hop; setNullReason: caller services/strategy-engine.ts:173; also called from ctl, VTS |  |
| `server/utils/signal-id.ts` | (whole file) | 1-12 | D->E | all resolved functions in one hop; generateSignalId: caller services/signal-orchestrator.ts:948 |  |
| `server/utils/strategyBias.ts` | clamp | 34-36 | E->E | caller utils/strategyBias.ts:45 | D-E |
| `server/utils/strategyBias.ts` | computeExposureMultiplier | 42-46 | E->E | caller utils/strategyBias.ts:86 | D-E |
| `server/utils/strategyBias.ts` | computeExposureBias | 51-139 | E->E | caller services/rtb-refresh-service.ts:298; also called from ctl, VTS | D-E |
| `server/utils/strategyBias.ts` | getExposureMultiplierSync | 145-150 | D->E | caller services/signal-orchestrator.ts:1557 |  |
| `server/utils/strategyBias.ts` | getExposureMultiplier | 155-163 | UNSURE | no caller found by grep |  |
| `server/utils/strategyBias.ts` | getAllocatedExposure | 168-178 | UNSURE | no caller found by grep |  |
| `server/utils/strategyBias.ts` | computeAdjustedRisk | 184-187 | UNSURE | no caller found by grep |  |
| `server/utils/strategyBias.ts` | getBiasSummaryForLog | 192-202 | ctl | caller services/signal-orchestrator.ts:471 | D-E |
| `server/utils/strategyBias.ts` | getOverbiasedStrategies | 207-213 | ctl | caller routes/health.ts:351 | D-E |
| `server/utils/strategyBias.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/utils/strategyWeights.ts` | (whole file) | 1-240 | E->E | all resolved functions in one hop; clamp: caller utils/strategyBias.ts:34 | D-E |
| `shared/asset-classes.ts` | (whole file) | 1-872 | ctl | shared infrastructure or config used by several hops |  |
| `shared/schema.ts` | (whole file) | 1-5418 | ctl | shared infrastructure or config used by several hops |  |
| `server/asset_classes/pattern-pool-dispatch.ts` | (whole file) | 1-101 | D->E | thresholds imported by pattern-pool-dispatch.ts:45, which signal_quality_evaluator.ts:36 imports |  |
| `server/core/diagnostics/performance_monitor.ts` | PerformanceMonitor.constructor | 39-43 | UNSURE | constructor; instance creation not traced |  |
| `server/core/diagnostics/performance_monitor.ts` | PerformanceMonitor.createEmptyMetrics | 45-62 | ctl | caller core/diagnostics/performance_monitor.ts:166 |  |
| `server/core/diagnostics/performance_monitor.ts` | PerformanceMonitor.start | 64-75 | ctl | caller core/rtb/ready_to_buy_service.ts:610 |  |
| `server/core/diagnostics/performance_monitor.ts` | PerformanceMonitor.stop | 77-83 | E->F | caller core/rtb/ready_to_buy_service.ts:2397 |  |
| `server/core/diagnostics/performance_monitor.ts` | PerformanceMonitor.recordSQEEvaluation | 85-92 | D->E | caller core/filters/signal_quality_evaluator.ts:638 |  |
| `server/core/diagnostics/performance_monitor.ts` | PerformanceMonitor.recordRTBRefresh | 94-99 | E->E | caller core/rtb/ready_to_buy_service.ts:1484 |  |
| `server/core/diagnostics/performance_monitor.ts` | PerformanceMonitor.recordTCLActivation | 101-103 | E->E2 | caller core/rtb/tcl_watchdog.ts:233 |  |
| `server/core/diagnostics/performance_monitor.ts` | PerformanceMonitor.recordQueueAdd | 105-108 | D->E | caller core/rtb/ready_to_buy_service.ts:3094 |  |
| `server/core/diagnostics/performance_monitor.ts` | PerformanceMonitor.recordQueueRemove | 110-112 | E->E | caller core/rtb/ready_to_buy_service.ts:1021; also called from ctl, E->F |  |
| `server/core/diagnostics/performance_monitor.ts` | PerformanceMonitor.recordSymbolResolutionLatency | 117-120 | D->E | caller core/rtb/ready_to_buy_service.ts:415 |  |
| `server/core/diagnostics/performance_monitor.ts` | PerformanceMonitor.getSQECounts | 125-130 | UNSURE | no caller found by grep |  |
| `server/core/diagnostics/performance_monitor.ts` | PerformanceMonitor.emitSummary | 132-167 | ctl | caller core/diagnostics/performance_monitor.ts:71 |  |
| `server/core/diagnostics/performance_monitor.ts` | PerformanceMonitor.getMetrics | 169-190 | UNSURE | no caller found by grep |  |
| `server/core/diagnostics/performance_monitor.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/diagnostics/trace_service.ts` | DiagnosticTraceService.constructor | 53-55 | UNSURE | constructor; instance creation not traced |  |
| `server/core/diagnostics/trace_service.ts` | DiagnosticTraceService.ensureLogDirectory | 57-65 | UNSURE | only callers are off-map or themselves unreached: core/diagnostics/trace_service.ts:54 |  |
| `server/core/diagnostics/trace_service.ts` | DiagnosticTraceService.start | 67-92 | ctl | caller routes.ts:7069 |  |
| `server/core/diagnostics/trace_service.ts` | DiagnosticTraceService.stop | 94-125 | B->D | caller core/diagnostics/trace_service.ts:147; also called from ctl |  |
| `server/core/diagnostics/trace_service.ts` | DiagnosticTraceService.isActive | 127-129 | ctl | caller routes.ts:857 |  |
| `server/core/diagnostics/trace_service.ts` | DiagnosticTraceService.getStats | 131-138 | ctl | caller routes.ts:7070 |  |
| `server/core/diagnostics/trace_service.ts` | DiagnosticTraceService.trace | 140-158 | B->D | caller services/signal-orchestrator.ts:2310; also called from D->E, ctl |  |
| `server/core/diagnostics/trace_service.ts` | DiagnosticTraceService.traceOrchestrator | 160-179 | D->E | caller services/signal-orchestrator.ts:1106 |  |
| `server/core/diagnostics/trace_service.ts` | DiagnosticTraceService.traceSQE | 181-201 | D->E | caller core/filters/signal_quality_evaluator.ts:649 |  |
| `server/core/diagnostics/trace_service.ts` | DiagnosticTraceService.traceRTB | 203-223 | D->E | caller core/rtb/ready_to_buy_service.ts:3097 |  |
| `server/core/diagnostics/trace_service.ts` | DiagnosticTraceService.flushBufferAsync | 225-243 | B->D | caller core/diagnostics/trace_service.ts:156; also called from ctl |  |
| `server/core/diagnostics/trace_service.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/logging/skipped-signals-logger.ts` | ensureLogDir | 56-62 | D->E | caller core/logging/skipped-signals-logger.ts:74 |  |
| `server/core/logging/skipped-signals-logger.ts` | flushBuffer | 64-90 | D->E | caller core/logging/skipped-signals-logger.ts:100; also called from VTS |  |
| `server/core/logging/skipped-signals-logger.ts` | logSkippedSignal | 92-112 | D->E | caller core/filters/signal_quality_evaluator.ts:548; also called from VTS |  |
| `server/core/logging/skipped-signals-logger.ts` | forceFlush | 114-120 | VTS | caller routes/vts.ts:1162 |  |
| `server/core/logging/skipped-signals-logger.ts` | getSkippedSignalsForDate | 122-132 | VTS | caller core/logging/skipped-signals-logger.ts:156 |  |
| `server/core/logging/skipped-signals-logger.ts` | getSkippedSignalsSummary | 134-173 | VTS | caller routes/vts.ts:1141 |  |
| `server/core/logging/skipped-signals-logger.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/trading/vts-friction.ts` | entryPriceBasisFor | 26-29 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:1212; also called from VTS |  |
| `server/core/trading/vts-friction.ts` | composeVtsLegFriction | 49-56 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:1213; also called from VTS |  |
| `server/core/trading/vts-friction.ts` | vtsSlippageShareByLeg | 72-76 | VTS | caller services/vts-runner.ts:7012 |  |
| `server/core/trading/vts-friction.ts` | vtsSpreadShareByLeg | 88-94 | VTS | caller services/vts-runner.ts:7011 |  |
| `server/core/trading/vts-friction.ts` | vtsFeeByLeg | 102-108 | VTS | caller services/vts-runner.ts:7013 |  |
| `server/core/trading/vts-friction.ts` | finite | 139-139 | VTS | caller core/trading/vts-friction.ts:155 |  |
| `server/core/trading/vts-friction.ts` | recomposeVtsCloseFriction | 141-171 | VTS | caller services/vts-runner.ts:4428 |  |
| `server/core/trading/vts-friction.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/utils/score-calculator.ts` | sigmoid | 21-23 | B->D | caller core/utils/score-calculator.ts:231 |  |
| `server/core/utils/score-calculator.ts` | calculateFinalScore | 44-65 | D->E | caller core/metrics/quality_index.ts:319 |  |
| `server/core/utils/score-calculator.ts` | calculateRegimeWeight | 146-167 | D->E | caller core/metrics/quality_index.ts:299; also called from E->E |  |
| `server/core/utils/score-calculator.ts` | predictiveConfidenceFallbackCounts | 176-183 | ctl | caller services/autonomy-scheduler.ts:596 |  |
| `server/core/utils/score-calculator.ts` | getPredictiveConfidence | 207-242 | B->D | caller asset_classes/xstock_spot/eval-cycle.ts:712; also called from D->E, VTS |  |
| `server/core/utils/score-calculator.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/core/utils/vts-real-score.ts` | (whole file) | 1-238 | B->D | all resolved functions in one hop; computeRealHybridScore: caller asset_classes/xstock_spot/eval-cycle.ts:709; also called from VTS |  |
| `server/exchanges/kraken/kraken-pair-metadata-service.ts` | (whole file) | 1-350 | H0 | all resolved functions in one hop; getCanonicalKrakenSymbol: caller exchanges/kraken/kraken-websocket-adapter.ts:2053 |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | snapshotObj5 | 39-62 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:4706 |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | sameObj5Boot | 92-94 | UNSURE | only callers are off-map or themselves unreached: exchanges/kraken/obj5-reconnect-host.ts:99, exchanges/kraken/obj5-reconnect-recorder.ts:119 |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.constructor | 106-110 | UNSURE | constructor; instance creation not traced |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.isOpen | 112-114 | H0 | caller exchanges/kraken/obj5-reconnect-recorder.ts:175 |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.arm | 116-132 | UNSURE | only callers are off-map or themselves unreached: exchanges/kraken/obj5-reconnect-host.ts:101 |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.record | 134-146 | H0 | caller exchanges/kraken/obj5-reconnect-recorder.ts:203; also called from E->E |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.seal | 148-170 | H0 | caller exchanges/kraken/obj5-reconnect-recorder.ts:140 |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.tick | 172-177 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1232; also called from E->E |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.localAction | 179-182 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1780; also called from E->F, ctl |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.replacing | 184-190 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:769 |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.opened | 192-204 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:822 |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.closed | 206-232 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:791 |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.begin | 234-243 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:862; also called from ctl |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.beforeEffect | 245-251 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:864; also called from ctl |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.checkRestore | 253-258 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3755 |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.end | 260-262 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:865; also called from ctl |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.startRestore | 264-278 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3716 |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.finishRestore | 280-316 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3735 |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.release | 318-326 | E->E | caller exchanges/kraken/kraken-websocket-adapter.ts:3673; also called from G |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.acquire | 328-332 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:3643 |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.ticker | 334-342 | H0 | caller exchanges/kraken/kraken-websocket-adapter.ts:1063 |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | Obj5ReconnectRecorder.maybeComplete | 344-349 | H0 | caller exchanges/kraken/obj5-reconnect-recorder.ts:312 |  |
| `server/exchanges/kraken/obj5-reconnect-recorder.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/active-scan-diagnostic.ts` | (whole file) | 1-534 | ctl | all resolved functions in one hop; shouldSampleLog: caller services/active-scan-diagnostic.ts:94 |  |
| `server/services/aj16-rtb-diagnostic.ts` | (whole file) | 1-481 | E->F | all resolved functions in one hop; getCycleId: caller services/trade-safety.ts:241; also called from ctl |  |
| `server/services/aj17-diagnostic-runner.ts` | (whole file) | 1-398 | ctl | all resolved functions in one hop; generateSessionId: caller services/aj17-diagnostic-runner.ts:93 |  |
| `server/services/aj19-max-position-diagnostic.ts` | (whole file) | 1-475 | E->F | all resolved functions in one hop; isActive: caller services/active-execution-engine.ts:1938; also called from ctl |  |
| `server/services/aj19b-lifecycle-diagnostic.ts` | AJ19BLifecycleDiagnostic.constructor | 162-162 | UNSURE | constructor; instance creation not traced |  |
| `server/services/aj19b-lifecycle-diagnostic.ts` | AJ19BLifecycleDiagnostic.getInstance | 164-169 | UNSURE | only callers are off-map or themselves unreached: services/aj19b-lifecycle-diagnostic.ts:544 |  |
| `server/services/aj19b-lifecycle-diagnostic.ts` | AJ19BLifecycleDiagnostic.setEnabled | 171-180 | ctl | caller routes.ts:2825 |  |
| `server/services/aj19b-lifecycle-diagnostic.ts` | AJ19BLifecycleDiagnostic.isActive | 182-184 | E->F | caller services/active-execution-engine.ts:1938; also called from ctl |  |
| `server/services/aj19b-lifecycle-diagnostic.ts` | AJ19BLifecycleDiagnostic.logOpen | 189-212 | E->F | caller services/active-execution-engine.ts:9030 |  |
| `server/services/aj19b-lifecycle-diagnostic.ts` | AJ19BLifecycleDiagnostic.logMonitor | 217-236 | UNSURE | no caller found by grep |  |
| `server/services/aj19b-lifecycle-diagnostic.ts` | AJ19BLifecycleDiagnostic.logClose | 241-281 | F->closed | caller services/active-execution-engine.ts:6858 |  |
| `server/services/aj19b-lifecycle-diagnostic.ts` | AJ19BLifecycleDiagnostic.logSlotFreed | 286-299 | F->closed | caller services/aj19b-lifecycle-diagnostic.ts:274 |  |
| `server/services/aj19b-lifecycle-diagnostic.ts` | AJ19BLifecycleDiagnostic.runReconciliation | 305-415 | ctl | caller routes.ts:3056 |  |
| `server/services/aj19b-lifecycle-diagnostic.ts` | AJ19BLifecycleDiagnostic.getSummary | 420-463 | ctl | caller routes.ts:2805 |  |
| `server/services/aj19b-lifecycle-diagnostic.ts` | AJ19BLifecycleDiagnostic.exportData | 468-520 | ctl | caller routes.ts:2885 |  |
| `server/services/aj19b-lifecycle-diagnostic.ts` | AJ19BLifecycleDiagnostic.clear | 525-541 | ctl | caller services/aj19b-lifecycle-diagnostic.ts:175 |  |
| `server/services/aj19b-lifecycle-diagnostic.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/b4-diagnostics.ts` | (whole file) | 1-293 | E->F | all resolved functions in one hop; logMaxPositionCheck: caller services/trade-safety.ts:465 |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.constructor | 114-118 | UNSURE | constructor; instance creation not traced |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.getInstance | 120-125 | UNSURE | only callers are off-map or themselves unreached: services/active-session-reset.ts:325, services/b5-sizing-audit.ts:504 |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.enable | 127-130 | ctl | caller routes.ts:8419 |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.disable | 132-135 | ctl | caller routes.ts:8430 |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.isActive | 137-139 | E->F | caller services/active-execution-engine.ts:1938; also called from ctl |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.addEntry | 141-150 | D->E | caller services/b5-sizing-audit.ts:174; also called from E->F |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.logSignalCreated | 153-181 | D->E | caller services/signal-orchestrator.ts:950 |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.logSizingCalled | 184-214 | D->E | caller services/active-position-sizing.ts:311 |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.logSizingSkipped | 217-234 | UNSURE | no caller found by grep |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.logSignalReceivedByEngine | 237-262 | E->F | caller services/active-execution-engine.ts:9273 |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.logGuardrailCheck | 265-301 | E->F | caller services/trade-safety.ts:891 |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.getLog | 304-307 | ctl | caller routes.ts:8305 |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.getSummary | 310-422 | ctl | caller routes.ts:2805 |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.exportToJSON | 425-430 | ctl | caller routes.ts:8359 |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.exportToCSV | 433-485 | ctl | caller routes.ts:3144 |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.reset | 488-492 | ctl | caller routes.ts:8376 |  |
| `server/services/b5-sizing-audit.ts` | B5SizingAuditService.getStats | 495-501 | ctl | caller routes.ts:8398 |  |
| `server/services/b5-sizing-audit.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/c5-financial-diagnostics.ts` | C5FinancialDiagnostics.logBalanceReconciliation | 81-143 | F->closed | caller services/active-execution-engine.ts:6938; also called from ctl |  |
| `server/services/c5-financial-diagnostics.ts` | C5FinancialDiagnostics.logGuardrailInput | 149-220 | D->E | caller services/signal-orchestrator.ts:974 |  |
| `server/services/c5-financial-diagnostics.ts` | C5FinancialDiagnostics.logPnlReconciliation | 226-336 | F->closed | caller services/active-execution-engine.ts:6919 |  |
| `server/services/c5-financial-diagnostics.ts` | C5FinancialDiagnostics.logAnalyticsScope | 342-356 | ctl | caller routes.ts:12697 |  |
| `server/services/c5-financial-diagnostics.ts` | C5FinancialDiagnostics.setEnabled | 361-364 | ctl | caller routes.ts:2825 |  |
| `server/services/c5-financial-diagnostics.ts` | C5FinancialDiagnostics.isActive | 369-371 | E->F | caller services/active-execution-engine.ts:1938; also called from ctl |  |
| `server/services/c5-financial-diagnostics.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/cluster-bus.ts` | (whole file) | 1-48 | ctl | all resolved functions in one hop; publish: caller routes.ts:19127 |  |
| `server/services/data-aggregator.ts` | (whole file) | 1-292 | A->B | all resolved functions in one hop; capture: caller services/fx5-scanner.ts:1566; also called from D->E, F->closed, E->E |  |
| `server/services/data-archive/pair-scan-archiver.ts` | (whole file) | 1-105 | B->D | all resolved functions in one hop; ensurePairScanArchiverRegistered: caller services/data-archive/pair-scan-archiver.ts:79; also called from ctl |  |
| `server/services/data-archive/switch-on-evidence-sink.ts` | registerSwitchOnEvidenceSink | 41-43 | ctl | caller startup/data-archive-bootstrap.ts:55 |  |
| `server/services/data-archive/switch-on-evidence-sink.ts` | base | 65-87 | D->E | caller services/data-archive/switch-on-evidence-sink.ts:96; also called from E->F |  |
| `server/services/data-archive/switch-on-evidence-sink.ts` | emitSqeShadow | 90-104 | D->E | caller core/filters/signal_quality_evaluator.ts:513 |  |
| `server/services/data-archive/switch-on-evidence-sink.ts` | emitEvReject | 110-124 | E->F | caller services/data-archive/refusal-capture.ts:369 |  |
| `server/services/data-archive/switch-on-evidence-sink.ts` | emitMakerTaker | 127-155 | D->E | caller services/signal-orchestrator.ts:1328 |  |
| `server/services/data-archive/switch-on-evidence-sink.ts` | warnDegrade | 158-162 | D->E | caller services/data-archive/switch-on-evidence-sink.ts:102; also called from E->F |  |
| `server/services/data-archive/switch-on-evidence-sink.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/factor-ablation-builders.ts` | (whole file) | 1-244 | D->E | all resolved functions in one hop; buildOneAlternate: caller services/factor-ablation-builders.ts:239 |  |
| `server/services/factor-ablation-emitter.ts` | (whole file) | 1-336 | B->D | all resolved functions in one hop; emitAblationRecord: caller asset_classes/xstock_spot/eval-cycle.ts:1423; also called from D->E, VTS |  |
| `server/services/fx5-24h-window.ts` | (whole file) | 1-409 | A->B | all resolved functions in one hop; recordScanFor24h: caller services/fx5-scanner.ts:1749 |  |
| `server/services/i1-rtb-diagnostics-service.ts` | (whole file) | 1-229 | E->F | all resolved functions in one hop; recordAttempt: caller services/active-execution-engine.ts:9350 |  |
| `server/services/i1-trade-lifecycle-diagnostics.ts` | I1TradeLifecycleDiagnosticsService.constructor | 86-86 | UNSURE | constructor; instance creation not traced |  |
| `server/services/i1-trade-lifecycle-diagnostics.ts` | I1TradeLifecycleDiagnosticsService.getInstance | 88-93 | UNSURE | only callers are off-map or themselves unreached: services/i1-trade-lifecycle-diagnostics.ts:342 |  |
| `server/services/i1-trade-lifecycle-diagnostics.ts` | I1TradeLifecycleDiagnosticsService.logSignal | 98-119 | UNSURE | no caller found by grep |  |
| `server/services/i1-trade-lifecycle-diagnostics.ts` | I1TradeLifecycleDiagnosticsService.logOpen | 124-152 | E->F | caller services/active-execution-engine.ts:9030 |  |
| `server/services/i1-trade-lifecycle-diagnostics.ts` | I1TradeLifecycleDiagnosticsService.logUpdate | 157-170 | UNSURE | no caller found by grep |  |
| `server/services/i1-trade-lifecycle-diagnostics.ts` | I1TradeLifecycleDiagnosticsService.logClose | 175-220 | F->closed | caller services/active-engine-service.ts:578 |  |
| `server/services/i1-trade-lifecycle-diagnostics.ts` | I1TradeLifecycleDiagnosticsService.logForceClose | 225-269 | F->closed | caller services/active-execution-engine.ts:6895 |  |
| `server/services/i1-trade-lifecycle-diagnostics.ts` | I1TradeLifecycleDiagnosticsService.logHardStopSummary | 274-298 | F->closed | caller services/active-portfolio-manager.ts:566 |  |
| `server/services/i1-trade-lifecycle-diagnostics.ts` | I1TradeLifecycleDiagnosticsService.getSummary | 303-315 | ctl | caller routes.ts:2805 |  |
| `server/services/i1-trade-lifecycle-diagnostics.ts` | I1TradeLifecycleDiagnosticsService.clear | 320-332 | ctl | caller routes.ts:9257 |  |
| `server/services/i1-trade-lifecycle-diagnostics.ts` | I1TradeLifecycleDiagnosticsService.addEvent | 334-339 | E->F | caller services/i1-trade-lifecycle-diagnostics.ts:142; also called from F->closed |  |
| `server/services/i1-trade-lifecycle-diagnostics.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | increment | 37-39 | H0 | caller services/market-data/kraken-price-source-diagnostics.ts:148; also called from B->D |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | recordWalk | 41-49 | B->D | caller services/market-data/kraken-price-source-diagnostics.ts:281 |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | sameIdentity | 51-53 | H0 | caller services/market-data/kraken-price-source-diagnostics.ts:172; also called from B->D |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | identityOf | 55-57 | H0 | caller services/market-data/kraken-price-source-diagnostics.ts:130 |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | indexMappingClaims | 59-70 | H0 | caller services/market-data/kraken-price-source-diagnostics.ts:164 |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | readBuildSha | 72-75 | UNSURE | only callers are off-map or themselves unreached: services/market-data/kraken-price-source-diagnostics.ts:341 |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | KrakenPriceSourceDiagnostics.constructor | 87-87 | UNSURE | constructor; instance creation not traced |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | KrakenPriceSourceDiagnostics.bindCache | 89-91 | UNSURE | only callers are off-map or themselves unreached: services/price-cache.ts:278 |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | KrakenPriceSourceDiagnostics.observeMappingPublication | 93-114 | UNSURE | only callers are off-map or themselves unreached: services/price-cache.ts:279 |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | KrakenPriceSourceDiagnostics.lookupClaims | 116-124 | H0 | caller services/market-data/kraken-price-source-diagnostics.ts:138 |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | KrakenPriceSourceDiagnostics.identitiesForPublication | 126-134 | H0 | caller services/market-data/kraken-price-source-diagnostics.ts:167 |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | KrakenPriceSourceDiagnostics.exactIdentity | 136-144 | H0 | caller services/market-data/kraken-price-source-diagnostics.ts:178; also called from B->D |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | KrakenPriceSourceDiagnostics.markGap | 146-153 | H0 | caller services/market-data/kraken-price-source-diagnostics.ts:168; also called from B->D |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | KrakenPriceSourceDiagnostics.startIfReady | 155-201 | H0 | caller services/price-cache.ts:453; also called from B->D |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | KrakenPriceSourceDiagnostics.recordAssignment | 203-240 | H0 | caller services/price-cache.ts:1040 |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | KrakenPriceSourceDiagnostics.recordDroppedAssignment | 242-245 | H0 | caller services/price-cache.ts:454 |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | KrakenPriceSourceDiagnostics.checkRestResponseIdentity | 247-254 | H0 | caller services/price-cache.ts:464 |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | KrakenPriceSourceDiagnostics.classifyWalk | 256-271 | B->D | caller services/market-data/kraken-price-source-diagnostics.ts:275 |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | KrakenPriceSourceDiagnostics.recordWalkOutcomes | 273-291 | B->D | caller core/calculations/touch-price.ts:300 |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | KrakenPriceSourceDiagnostics.snapshot | 293-337 | UNSURE | no caller found by grep |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | captureLevelBasisDiagnostics | 347-360 | ctl | caller routes.ts:7734 |  |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/market-data/rest-write-keys.ts` | (whole file) | 1-186 | H0 | all resolved functions in one hop; buildWriteKeyLedger: caller services/price-cache.ts:389 |  |
| `server/services/phase15b-dbs-telemetry.ts` | isEnabled | 39-41 | B->D | caller services/phase15b-dbs-telemetry.ts:110; also called from D->E |  |
| `server/services/phase15b-dbs-telemetry.ts` | ratelimitedWarn | 43-50 | B->D | caller services/phase15b-dbs-telemetry.ts:74; also called from D->E |  |
| `server/services/phase15b-dbs-telemetry.ts` | ensureDir | 52-58 | B->D | caller services/phase15b-dbs-telemetry.ts:70 |  |
| `server/services/phase15b-dbs-telemetry.ts` | utcDateStamp | 60-66 | B->D | caller services/phase15b-dbs-telemetry.ts:71 |  |
| `server/services/phase15b-dbs-telemetry.ts` | appendLine | 68-76 | B->D | caller services/phase15b-dbs-telemetry.ts:133; also called from D->E |  |
| `server/services/phase15b-dbs-telemetry.ts` | isSentinelZero | 83-89 | B->D | caller services/phase15b-dbs-telemetry.ts:122 |  |
| `server/services/phase15b-dbs-telemetry.ts` | emitMceTelemetry | 109-137 | B->D | caller services/market-context-engine.ts:1534 |  |
| `server/services/phase15b-dbs-telemetry.ts` | emitConsumerTelemetry | 157-178 | D->E | caller services/signal-orchestrator.ts:1082; also called from VTS |  |
| `server/services/phase15b-dbs-telemetry.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/services/scan-stall-instrument.ts` | (whole file) | 1-242 | A->B | all resolved functions in one hop; nsToMs: caller services/scan-stall-instrument.ts:124 |  |
| `server/services/stage3-emitter.ts` | (whole file) | 1-277 | A->B | all resolved functions in one hop; nextStateVersion: caller services/stage3-emitter.ts:99 |  |
| `server/services/stage3-state-cache.ts` | (whole file) | 1-150 | A->B | all resolved functions in one hop; getState: caller services/stage3-emitter.ts:90; also called from ctl |  |
| `server/services/system-health-service.ts` | (whole file) | 1-234 | H0 | all resolved functions in one hop; trackPipelineTime: caller services/system-health-service.ts:233 |  |
| `server/services/telemetry-service.ts` | (whole file) | 1-183 | B->D | all resolved functions in one hop; recordTradeMetric: caller services/strategy-engine.ts:1629 |  |
| `server/services/telemetry-trace.ts` | (whole file) | 1-339 | B->D | all resolved functions in one hop; trace: caller services/signal-orchestrator.ts:2310; also called from ctl |  |
| `server/services/vts-live-comparison-audit.ts` | calculateCorrelation | 77-92 | VTS | caller services/vts-live-comparison-audit.ts:190 |  |
| `server/services/vts-live-comparison-audit.ts` | matchTrades | 94-149 | VTS | caller services/vts-live-comparison-audit.ts:169 |  |
| `server/services/vts-live-comparison-audit.ts` | runComparisonAudit | 151-221 | VTS | caller routes/vts.ts:48 |  |
| `server/services/vts-live-comparison-audit.ts` | getLatestComparisonReport | 223-225 | VTS | caller routes/vts.ts:49 |  |
| `server/services/vts-live-comparison-audit.ts` | startPaperTradeRecording | 227-231 | VTS | caller routes/vts.ts:50 |  |
| `server/services/vts-live-comparison-audit.ts` | recordPaperTrade | 233-235 | F->closed | caller services/active-execution-engine.ts:6692 |  |
| `server/services/vts-live-comparison-audit.ts` | savePaperSessionTrades | 237-257 | VTS | caller routes/vts.ts:51 |  |
| `server/services/vts-live-comparison-audit.ts` | getPaperSessionTrades | 259-261 | VTS | caller services/vts-runner.ts:6689 |  |
| `server/services/vts-live-comparison-audit.ts` | getLatestPaperTradesFile | 263-275 | VTS | caller routes/vts.ts:52 |  |
| `server/services/vts-live-comparison-audit.ts` | compareLatestSessions | 277-289 | VTS | caller routes/vts.ts:53 |  |
| `server/services/vts-live-comparison-audit.ts` | (outside any listed function) | all other lines | ctl | imports, constants, types, class fields and other module-level code; not individually assigned |  |
| `server/types/directional-bias.types.ts` | (whole file) | 1-162 | ctl | type or symbol declarations shared by several hops |  |
| `server/types/market-context.ts` | (whole file) | 1-120 | ctl | type or symbol declarations shared by several hops |  |
| `server/types/market-regime.types.ts` | (whole file) | 1-143 | ctl | type or symbol declarations shared by several hops |  |
| `server/utils/operation-queue.ts` | (whole file) | 1-320 | ctl | shared infrastructure or config used by several hops |  |

## Files that could not be assigned

- `server/asset_classes/crypto_spot/index.ts`: barrel file; no importer found under server/ or shared/
- `server/asset_classes/xstock_spot/availability-aggregator.ts`: no function has a traced caller; importers: services/xstock-ohlc-cache.ts
- `server/asset_classes/xstock_spot/calendar.ts`: no function has a traced caller; importers: none
- `server/asset_classes/xstock_spot/index.ts`: barrel file; no importer found by grep
- `server/services/strategy-features.ts`: no function has a traced caller; importers: services/strategy-engine.ts

Files split by function may also hold UNSURE rows; see the table.

## Cannot see

- Dynamic dispatch: calls through a variable, a registry or map of functions, an injected dependency object, or a method on an interface are not followed, or are matched to the wrong class where method names collide.
- String-keyed handlers: scheduler-registry task names, event-bus event strings, cron registrations and route tables are not resolved to their handlers.
- Name matching: a same-named method on another object can be counted as a caller (short names are restricted to importers, which lowers but does not remove this); a reference that only passes a function as a value counts as a call.
- `import()` with a computed path, re-exports through barrel files beyond one level, and code outside `server/` and `shared/` (client, root scripts, SQL, database triggers, ecosystem/cron config).
- Runtime-only routing: which branch runs for an asset class or mode, whether a flag keeps a path off, whether a timer is armed, and any live configuration value. No server or database was read.
- Lines outside listed functions, and arrow functions or object-literal methods nested inside a module-level constant, are not separated.
- Unreached (`UNSURE: no caller found`) is a search result, not proof that code is dead.
