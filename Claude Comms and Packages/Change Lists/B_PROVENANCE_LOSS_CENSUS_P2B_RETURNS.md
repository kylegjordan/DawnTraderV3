# B-PROVENANCE-LOSS-CENSUS (row 123) — SECOND-PASS RETURNS, VERBATIM

Companion to `B_PROVENANCE_LOSS_CENSUS_P2_READ.md` §10 and §12. Each section below is one helper's full return for the second pass (Langston ruling (c), `1585413437242998846`): the five widened site lists F-J (including the five (h) leads JH1-JH5), the 60-hit random sample RS of the 217 residual hits, and the three lists K, L and M that read every other residual hit. Only headings are demoted so they nest here; nothing else is edited. **Every outcome below is a helper lead.** Only the items re-derived in the census doc §10.2 and §12 are CC-B's reads. Line numbers are at `6c5527cc1` (blocks F and I read at `7dc6e6ed3`, whose server and shared code differ from `6c5527cc1` only by new `server/scripts/w20c/` files, as each return states).

Recorded because Langston's second-pass ruling (`1585429691706253365`, point 4) found that the 519-hit pass rested on a summary table with no retrievable per-site record.

## List F (63 sites)

#### P2 batch F: 63 sites read. Outcome 1 = 3 (F2, F5 latent, F13 record-only); 2 = 2 (F11, F30); 3 = 1 (F9); N = 57; not read = 0

Code read in the working tree at HEAD 7dc6e6ed3. `git diff 6c5527cc1 --stat -- server shared` shows 6 changed files (tail showed only w20c scripts/tests). I did not list all six names; none of the cited paths appeared in the tail shown.
Short names: AEE = server/services/active-execution-engine.ts; RTB = server/core/rtb/ready_to_buy_service.ts; WSA = server/exchanges/kraken/kraken-websocket-adapter.ts; XS = server/asset_classes/xstock_spot.
"Provenance" is the first line of `git log -S "<text>" --reverse` on that file.

| site | path:line | value | mechanism found | consumer(s) | consumer guard | provenance | outcome | reason |
|---|---|---|---|---|---|---|---|---|
| F1 | XS/availability-aggregator.ts:409 | aggregateRevisionId | scanner false positive: per-call Map<string,string>, no time field | same file :409 bar object | exact-set and missing-key throws :374-392 | d0ded2877 2026-10-14 "B-XSTOCK-BAR-AVAILABILITY Step 3: add exact aggregate provenance" | N | no age involved |
| F2 | XS/book-state-tracker.ts:227, :232 | comparator priorMid/Bid/Ask/spreads; riLastMiss | comparator returned with no age check on priorAtMs; :232 is a log read | tracker :689 assessBookStateNow -> AEE:1271 entry gate, :3630 exit, :6026; AEE:1276 (seedImplausible only); AEE:3910 log | none for age - read tracker :678-716, book-state.ts :216-348, AEE:1255-1295; only seedImplausible is screened (AEE:1277) | 3b2c4966c 2026-09-03 "B-XSTOCK-FEED-SANITY Step 3: the book-state guard on the xStock exit path (#943, closes #567)..."; :232 546cda86e 2026-10-10 | 1 (:227); N (:232) | an arbitrarily old reference judges a current tick |
| F3 | XS/book-state-tracker.ts:285 | seedRet, tb | pure read for a log line | AEE:3969 frame log | log only | 565e784ce 2026-09-30 "B-XSTOCK-BID-TRIGGER-RELAND inc-1 amendment: the frame line carries what its threshold was built from (...)" | N | log |
| F4 | XS/eval-cycle.ts:1408,1410,1416 | assetClass | constant in an xStock-only file | recordCorrelationSkip counter | n/a | ee641ca41 2026-12-13 "B-VTS-REPLAY-GAPS: count every pair-correlation skip..." | N | the constant is the true class; counter |
| F5 | XS/imf-evaluator.ts:150-152 (also lqMin/vnMax :148-149) | corrMax 0.95, diMin 0, diMax 100 | NULL DB threshold replaced by a literal, silently (corr_max column default is 0.92, di_min 55; shared/schema.ts:582-583, no notNull) | pass/fail :158-175 -> XS/eval-cycle.ts:437, :461-462, lanes :478-481 -> VTS/signal lanes | none - read imf-evaluator.ts :100-175 | 89adc97f6 2026-05-11 "B79.0m.b: per-metric IMF attribution + strategy null-reason capture" | 1 (latent) | a literal gates admission as if configured; whether any live row is NULL is NOT VERIFIED (seeded family rows carry values) |
| F6 | server/audit/generate-phase30-fx4-6-report.ts:31,35,48 | report labels, avg weight | display defaults | markdown file; caller server/startup/lazy-loader.ts:47-48 | n/a | da64d308c 2025-10-29 "Update system health and cache statistics in memory" | N | report only |
| F7 | server/config/canonical-regime-strategy-map.ts:696,710 | signal type, pattern type | scanner false positive: static lookup cache, no time field. (Adjacent: unknown -> 'HYBRID' with a warn, :702-703) | canonical-validation.ts:107; routes.ts:751; telemetry-aggregator.ts:1061 | n/a | 993d09e79 2026-01-12 "Saved progress after completing a task" | N | static map |
| F8 | same :930 | drop counter | counter | signal-orchestrator.ts:2791 log | n/a | 52adcdf6f 2026-06-17 "P19-B6.5c Step-3: ..." | N | counter |
| F9 | server/core/adaptive-manager.ts:109,126 | weight 0 | getWeight/adjustWeight have no non-test caller (grep `.getWeight(`/`.adjustWeight(` over server: none) | none | n/a | 99f75413b 2026-01-08 "Improve adaptive learning weight persistence and rehydration" | 3 | dead methods |
| F10 | server/core/cache/cost-cache.ts:153 | spread, slippage | scanner false positive: isExpired reads t (:154) | cost-model, fx5, telemetry-aggregator, cost-environment-writer | TTL :154 | 5c478bd16 2026-01-09 "Add new diagnostics for TEC costs and improve cost caching" (function line) | N | age checked |
| F11 | same :211 | retained spread | TTL is checked (:212); on a crossed book the old spread is re-stored with a fresh t; source and spreadMeasuredAt are kept in prov | server/core/math/cost-model.ts:232 -> friction (values only, no prov) | expiry :212; consumer reads neither source nor spreadMeasuredAt (cost-model.ts:225-238) | 4560a415e 2026-06-12 "B-5.1 Step-3 ...: ... #223 setCostMetrics crossed-quote field-drop (prior retained...)"; cache comment "Values are unchanged" | 2 | deliberate retain, marked by P3; consumer use of an old or default spread is unaddressed; repeated crossed quotes can extend it past 300s |
| F12 | same :270 | provenance marks | TTL checked :271 | getOrSetCostProvenance (diagnostic routes) | :271 | 9a2f6ca7f 2026-12-23 "B-PROVENANCE-LOSS-CENSUS Step-3 P3-P5: ..." | N | age checked, carries provenance |
| F13 | server/core/calculations/expectancy.ts:503 (also :492-494, :499-500, :511) | mean correlation 0 | missing pair, missing matrix or error -> 0; matrix read with no isStale (covariance-engine.ts:249 vs isStale :256) | :535 correlationFactor -> score :625 -> AEE:8876 persisted expectancyScore; AEE:7993 refusal metadata; AEE:8002 log. Not used by isTradeable (:627 netEV>0) | none - read expectancy.ts :488-540; no reader of expectancyScore found beyond storage.ts:3581 preserve list | 11032bf90 2026-02-03 "Remove legacy trading systems and streamline to predictive learning" | 1 (record only) | "unknown" recorded as "uncorrelated" (best score) |
| F14 | server/core/calculations/level-basis.ts:519 | per-source count | counter | funnel writer/diagnostics | comment :515-517 | 716017107 2026-09-13 "3n row 8c P1 r2: ..." | N | counter |
| F15 | same :661 | renamed refusal counts | accumulator seed | level-basis funnel rows | n/a | 716017107 (same) | N | counter |
| F16 | server/core/learning/adjustment-stability.ts:207 | consecutiveAdjustments | scanner false positive: real count starting at the first item | :245-251 flags; server/routes/vts-predictive-adjustments.ts; client machine-learning.tsx | n/a | ada70cd22 2026-01-29 "Saved progress after completing a task" | N | computed value |
| F17 | server/core/logging/vts-telemetry.ts:233,234,237 | winRate, avgPnL, tradeCount | per-run replace of 7-day window; `||1` only guards zero; tradeCount is this window's count | score-calculator.ts:222-231 getPredictiveConfidence -> SQE :541, vts-runner.ts:2060, XS/eval-cycle.ts:712 | missing cell -> 0.5 counted (score-calculator.ts:223-228); comment :218-221 says no live decision reads it (NOT VERIFIED by me) | 5c95f5612 2026-01-22 "Add telemetry endpoints and update audit reports" | N | the hit lines are not stale carries |
| F18 | server/core/metrics/outcome-feedback-store.ts:357,368-371 | epoch, Welford w_* | legacy zero-fill; epoch mismatch resets the stream | peek: signal-orchestrator.ts:1946, vts-runner.ts:2954 | reset :359-366; expiry eviction market-context-engine.ts:759 | becf000dc 2026-06-10 "Item 4 Phase B step 2: ..." | N | accumulator |
| F19 | server/core/observability/entry-gate-evidence.ts:61 | dropped-record count | counter | stdout loss line :70-71 | n/a | 1deac6de4 2026-11-25 "B-ENTRY-GATE implement increment D prospective evidence" | N | counter |
| F20 | same :107,111 | scanSequence | real counter, 0 = no scan yet | evidence log lines | n/a | 497533ac2 2026-11-25 "B-ENTRY-GATE reconcile full scans..." | N | log |
| F21 | same :258 | expected census count | counter | scan_end log | n/a | 1deac6de4 | N | counter |
| F22 | server/core/observability/unknown-strategy-counter.ts:30 | hit count | counter | getUnknownStrategyCounts, alert metadata | n/a | 7b5512ec4 2026-06-27 "reorg-B2.3 [Step-3]: ..." | N | counter |
| F23 | RTB:709,713 | refresh state (priceBreach etc.), isRefreshing | state returned without reading queuedAtMs/nextRefreshAt | refresh loop -> server/core/rtb/rtb-price-retirement.ts:43-69 decideRetirement | ask age checked (:58-59); breach resets on any non-refusing or unpriced pass; dropped with the row (:721) | 8901a4e2c 2026-06-15 "P19-B4b D5 (split-brain isolation): ..." | N | pass-counted state, not a timed measurement |
| F24 | RTB:1167 | status 'active' | label | trace log :1204 area | n/a | 278322f5e 2025-12-18 "Improve RTB signal lifecycle management..." | N | log |
| F25 | RTB:1465 | lastCostRefresh 0 | 0 means never refreshed | RTB:378-384 shouldRecalculateGeometry | 0 forces recalculation | 534d9471a 2026-07-19 "B-RTB-REFRESH-CONSOLIDATE staging step 1/2: ..." | N | honest "never" |
| F26 | RTB:1645 | tally | counter | pass log | n/a | 40306a0a0 2026-10-12 "B-RTB-REFRESH-LIVE-PRICE Step-3: ..." | N | counter |
| F27 | RTB:1848 | blockReason 'UNKNOWN' | stats label | getQueueStats -> routes.ts:9123 | n/a | a6984bb28 2025-12-14 "Improve trading guardrails..." | N | display |
| F28 | RTB:2061-2062 | parkMs, cap 0 | 0 = setting OFF; unreadable already refused (:2049-2054) | finalizePromotion / _disposeRow | OFF handled and logged once (:2313-2320) | 51f680711 2026-12-04 "B-RTB-PROMOTION-RETRY-STORM Step 4: ..." | N | config, guarded |
| F29 | RTB:2147,2149,2172,2187 | claim.parkMs | scanner false positive: a configured duration, not a measurement aged by queuedAt | _park / _memoryPark | >0 checks | 51f680711 | N | config |
| F30 | RTB:2708 | sqeVerdict 'pass' | no writer of metadata.sqeVerdict found (grep server: only reads at RTB:2708/2739/2769 and the store columns), so every row records the default | RTB:2739,2769 -> rtb-shadow-store.ts:123-165 (shadow pairing and pool-member records) | none - read RTB:2660-2740 | 153cc4235 2026-06-26 "reorg-B4.1: shadow-trading visibility tab + per-cycle pool-membership record"; comment at RTB:2740: "In-queue => this member already passed SQE" | 2 | deliberate inference stored as a verdict |
| F31 | server/core/telemetry/cost-telemetry.ts:188 | symbolCount 0 | NULL -> 0 in history read | routes.ts:8592 diagnostic | n/a | 840c5226c 2026-01-09 "Add new diagnostics endpoints and update cost pressure calculations" | N | display |
| F32 | same :214 | symbolCount 0 | same, latest snapshot | no caller of this getLatestSnapshot found by grep (routes hits are other services) | n/a | 840c5226c | N | display |
| F33 | server/core/trading/paper-maker-refusal-evidence.ts:121 | periodMs | scanner false positive: monitor period constant of the epoch | clockAllowanceMs :53 | period validated :59 | 043cc70b7 2026-11-26 "B-VTS-REST-DEADLINE place the independently reviewed #1073 implementation" | N | config |
| F34 | server/db-pool-alerts.ts:520 | restart count | alert metadata from this check's own verdict; 'blind' handled :502-506 | addAlert | blind/suppress :501-506 | 885f1a314 2026-11-07 "B-DB-POOL-GUARD Step-3 increment 3b P4: ..." | N | fresh value, sourced |
| F35 | server/exchanges/kraken/kraken-pair-metadata-service.ts:249,270,288 | symbol names | scanner false positive: static symbol maps | WSA:2053, :2145 | null on unknown | e814461d6 2026-05-07 "B78 - Modularization phase: ..." | N | static map |
| F36 | WSA:472 | bookEpoch | counter | book-gap ring :1472 | n/a | aa09a8bec 2026-12-13 "B-STALE-BOOK-DEPTH-REFUSAL: Step 3 - records-only feed readings..." | N | counter |
| F37 | WSA:822 | socketGeneration | scanner false positive: counter passed with its open time | obj5.opened | n/a | cdb410191 2026-11-29 "B-PRICE-FEED-COVERAGE: ..." | N | counter |
| F38 | WSA:1071 | pending book subscribe | lookup by req_id to blame a rejection | :1073-1078 counters/log | n/a | cdf74ab5d 2026-10-20 "B-BOOK-CHECKSUM-CIRCUIT-BREAKER Step-3: ..." | N | correlation id |
| F39 | WSA:1392 | book counters | counter | integrity counters | n/a | 592a555e2 2026-08-22 "B-BOOK-TRUNCATE-HOTFIX (#507): ..." | N | counter |
| F40 | WSA:1472 | bookConnEpoch | scanner false positive: counter | book-gap-ring.ts:59 | n/a | aa09a8bec | N | counter |
| F41 | WSA:2022, :2029 | pending subscribe; counter | settle by req_id; bump | same class | n/a | cdf74ab5d | N | bookkeeping/counter |
| F42 | WSA:2613 | acked flag | ack read without its time, in a diagnostic map | getI7SubscriptionMap -> routes.ts:9394 | n/a | bcbea1896 2026-05-07 "B78.1 - DI inversion: ws-adapter <-> live-pricing cycle break..." | N | diagnostic |
| F43 | WSA:2704 | has_ack | same | auditWebSocketCoverage -> routes.ts:9595; report also has last_tick_age_ms | n/a | bcbea1896 | N | diagnostic |
| F44 | WSA:2952 | acked | same | getI7CoverageMap -> routes.ts:9552; carries last_tick_age_ms | n/a | bcbea1896 | N | diagnostic |
| F45 | WSA:3090 | tick intervals | rolling average over intervals, no age | classifyTickFrequency :3106-3135; metrics | frozen checked first from lastTickTimestamp (:3112-3123) | bcbea1896 | N | age guarded |
| F46 | WSA:3146 | correction state | resubscribe action state | triggerCorrectiveAction | attempts filtered by timestamp :3150 area | bcbea1896 | N | feed control, windowed |
| F47 | WSA:3187 | channel state | same | switchToBookChannel | book trust gate | bcbea1896 | N | state, not a measurement |
| F48 | WSA:3235 | channel state | same | scheduleBookChannelRevert | classification rechecked in timer | bcbea1896 | N | state |
| F49 | WSA:3329-3330 | min/max interval 0 | empty -> 0 beside intervalCount | routes.ts:10434 diagnostic | intervalCount shown | bcbea1896 | N | display |
| F50 | WSA:4507 | episode '-' | log text | console | alert path requires episodeStartIso :4508 | cdf74ab5d | N | log |
| F51 | server/jobs/feed-integrity-auto-check.ts:34 | 'none' | log text for null | log line | prints threshold present/absent | 3a549e3a9 2026-10-07 "B-FEED-HEALTH-GRADE-ARM Step-3: ..." | N | says it is absent |
| F52 | server/jobs/learning-feedback.ts:67-68 | 'N/A' | self-describing absence in an LLM prompt | gpt-4o-mini narrative | n/a | d143d0d10 2025-10-17 "Improve AI learning and system repair capabilities" | N | visibly absent |
| F53 | server/jobs/learning-feedback.ts:128-129 | realizedPL "0" | a closed trade with NULL PL counts as a non-win of $0 | learning_fragments insert (narrative/reasoning) | none - read :40-175 | 96d6681aa 2025-10-17 "Update trading feedback and add memory management API endpoints" | N | narrative memory, not calibration. Reads the `trades` table, not paper_trades; whether it holds any paper closes with NULL PL is NOT VERIFIED (possible legacy - hypothesis) |
| F54 | server/markets/kraken-asset-pairs-service.ts:465 | error text | fallback message | unmappable list :547 | n/a | e2f1850ab 2025-12-09 "Add automatic symbol mapping for Kraken trading pairs" | N | log/diagnostic |
| F55 | server/optimization/analyzer.ts:245-253 | proposal fields | scanner false positive: proposals handed to the logger, copied into the log row | storage.createOrchestratorLog | n/a | 99442756c 2025-10-11 "Add new task to schedule optimization analysis runs" | N | log. That the proposals are generated in the same run was not traced |
| F56 | server/routes.ts:4669 | symbol (adjacent lastScanned = now) | watchlist reshapes the pool; lastScanned is stamped at request time, not scan time | GET /api/watchlist -> client use-trading.tsx:284 | none; grep of client *.tsx for lastScanned showed no use | 6f6fadd0d 2025-11-30 "Update trading engine to use Active Filtered Pool..." | N | display only (the lastScanned stamp is fabricated) |
| F57 | server/routes.ts:5037 | PL || 0 | null PL adds 0 | earnings chart | n/a | 0d4d04741 2025-10-22 "Improve system performance and fix calculation errors" | N | display |
| F58 | server/routes.ts:7556-7557 | COUNT | COUNT cannot be NULL | xstock diagnostics panel | n/a | 5569e9cc7 2026-05-13 "B-NEW-9 path A: ..." | N | counter |
| F59 | server/routes.ts:12800,12810 | 'unknown' | grouping label | analytics response | n/a | dedb0f88c 2025-12-04 "Add WebSocket integration and improve trade history display" | N | visibly absent |
| F60 | server/routes.ts:15734,15738 | counts 0 | count default | cross-check response | n/a | 25ef09a0d 2025-10-09 "Add endpoint for cross-checking user data with database records" | N | diagnostic |
| F61 | server/routes.ts:16132,16155 | weight 1.0; name 'DHMA' | display default; name branch is a scanner false positive | /metrics/strategies response | n/a | 930d86771 2025-10-08 "Improve application performance and stability with code splitting and logging" | N | display (no weights -> confidence 1.0 shown) |
| F62 | server/routes.ts:16216,16238 | same | same, paper | /paper/metrics/strategies | n/a | 930d86771 | N | display |
| F63 | server/routes.ts:16329,16350,16352 | PL '0', weight '1.0' | display defaults | strategy details response | n/a | 930d86771 | N | display |

##### OUTCOME 1 CANDIDATES

**F2 - xStock book-state comparator has no age limit.**
- Site: XS/book-state-tracker.ts:227 returns the stored comparator; it carries `priorAtMs` (:538).
- Consumer: assessBookStateNow (:689-707) feeds priorMid/priorBid/priorAsk/priorLast and the trailing median spread into assessBookState, never reading priorAtMs. book-state.ts:269-348 uses them for bid_collapsed / mark_deviation.
- Missing guard: `priorAtMs` is used only for ring snapshots (:631, :745). The only non-test advance call is the exit loop (AEE:3839). The only clears found are :389, :451 (escapes) and AEE:3706 (hollow yield). None on position close.
- Decision: AEE:1271 entry gate refuses as hollow_book (about AEE:1286-1292) when the old comparator is not seedImplausible; AEE:3630 exit path uses the same read.
- Already written in the code: AEE:1272-1275 says an implausible chain "outlives a closed position for the process lifetime" and drops only that kind. AEE:1262-1268 records that the raw tick's age is not checked, and names B-XSTOCK-ENTRY-COMPARATOR (for the no-comparator asymmetry). I saw no statement covering an old but plausible comparator. The AEE:1246-1248 comment "_comparators only ever holds symbols we ALREADY HOLD" conflicts with that.
- Hypothesis (not traced in a run): a symbol re-entered hours or days later is judged against the earlier position's prices.

**F5 - xStock family IMF thresholds default silently (latent).**
- Site: XS/imf-evaluator.ts:148-152, `row.X ?? literal`.
- Consumer: the pass/fail ladder :158-175, then XS/eval-cycle.ts:461-481 builds the family lanes from passedFamilies.
- Missing guard: none; no log or mark when a literal is used. The literals differ from the schema defaults (shared/schema.ts:582-583).
- Latent: the seeded family rows I read carry values (drizzle/migrations/2026-04-22b-initial-seed-data.sql:603-610). Current DB rows NOT VERIFIED (no database access in this task).

**F13 - unknown correlation recorded as zero (record only).**
- Site: expectancy.ts:503, plus returns of 0 at :492-494, :499-500, :511.
- Consumer: :535 `correlationFactor = 1 - meanCorrelation` -> score -> AEE:8876 `expectancyScore` in the persisted paper-trade metadata.
- Missing guard: no isStale call and no "unknown" mark; meanCorrelation itself is not persisted on the trade.
- Decision effect: none found (isTradeable is netEV>0, :627). No reader of expectancyScore found in server or shared.
- Related: the score also uses kernel defaults DI=50 and VolNoise=0.3 (:521), as AEE's own comment near :7850 notes for VolNoise.
- Hypothesis: xStock symbols are never in the covariance engine, so they always read 0 (not verified).

##### Seen outside the listed hits (not classified)
- RTB:849 `currentVol ... : 0.3` is persisted as metadata.volatility at RTB:1463.
- XS/imf-evaluator.ts VolNoise and Correlation fall to 0.5 when ohlc < 10 (about :134-135) and gate on it.

SITES NOT READ: none. Depth limits: F17's "no live reader" claim and F55's generation path were not independently traced.

## List G (61 sites)

P2b census, batch G: 61 sites read at 6c5527cc1 (server/ and shared/ per the rubric) - outcome 1: 0, outcome 2: 1, outcome 3: 7, N: 53

| site | path:line | value | mechanism found | consumer(s) | consumer guard | provenance | outcome | reason |
|---|---|---|---|---|---|---|---|---|
| G1 | server/routes.ts:17381 | realizedPL | null treated as 0 in drawdown sum over closed, exit-timed trades | server/routes.ts:17399 (results response) | status/exitTime filter server/routes.ts:17350-17352; no null check | 9bff84372 2025-10-06 Add strategy performance metrics to track trading success | N | display-only performance figure |
| G2 | server/routes.ts:21271 | realizedPLR | null R treated as 0, so CSV risk-dollar column prints 0.00 | server/routes.ts:21276 (CSV string) | none - read server/routes.ts:21236-21276 | 5951a3195 2025-10-02 Add AI assistant and user interface improvements for trading app | N | CSV export only; the raw R column beside it is blank when null |
| G3 | server/routes.ts:21524-21529 | riskAmount, realizedPLR, notes | missing shown as '-' in trade-journal CSV | server/routes.ts:21533 (CSV) | visible marker | 935c46200 2025-10-04 Add a dedicated reports section for generating and exporting trading data | N | absence is visibly marked |
| G4 | server/routes/vts.ts:230-237 | strategy, netProfit, grossProfit | per-strategy CSV aggregate; missing profit counted as 0 and as a trade | server/routes/vts.ts:242-266 (CSV file and download) | none - read server/routes/vts.ts:181-266 (period filter only) | a2fc5db33 2025-12-27 Enhance trading simulation with per-strategy calibration and data export | N | export only; whether exportTrades returns open trades NOT VERIFIED |
| G5 | server/routes/vts.ts:277-282 | strategy, netProfit | same as G4 in the JSON branch | server/routes/vts.ts:292 (JSON response) | none - read server/routes/vts.ts:267-300 | a2fc5db33 2025-12-27 Enhance trading simulation with per-strategy calibration and data export | N | display/export only |
| G6 | server/routes/vts.ts:1302-1303 | signalType, strategy | skipped-signal rows labelled UNKNOWN/unknown | client/src/pages/analytics.tsx:3292-3293 | visible marker | 00f4672e3 2026-01-28 Add passive decision traceback to analytics and API | N | display; the label says unknown |
| G7 | server/scripts/archive-regime-metrics.ts:222-248 | winRate, skipRatio, tradeCount | missing metrics archived as 0 | server/core/archival/archival-scheduler.ts:52,73,103,213 only | init commented out at server/index.ts:1237-1244; grep triggerManualArchive finds only its definition (archival-scheduler.ts:210) | a1b44622d 2026-01-23 Improve regime archive data handling and reporting | 3 | archiver deprecated ("B70 supersedes"), not started |
| G8 | server/scripts/b-disk-file-tiering.ts:206 | cursorContract | the job's own contract constant written into archive evidence | server/scripts/b75-cold-rotator.ts:305; server/scripts/b75-rehydrate.ts:159-201 | the constant is the contract of the code writing it | 8f59fce0d 2026-11-04 B-DISK-FILE-TIERING Step-3 increment 1a: P1 migration (...) (#1233) | N | states which writer produced the evidence |
| G9 | server/scripts/b-disk-file-tiering.ts:249 | folder name | scanner false positive: Map of sourceTable to folder string, no time field | server/scripts/b-disk-file-tiering.ts:250-251 | missing key guarded :250 | 955e671c1 2026-11-04 B-DISK-FILE-TIERING Step-4 part 1 r2 (increment 1a-r2) (...) (#1233) | N | static config lookup |
| G10 | server/scripts/b-xstock-bar-availability-verdict-runner.ts:348 | verdict state | outcome.state copied into alert metadata; source names the runner that computed it | server/scripts/b-xstock-bar-availability-verdict-runner.ts:335-365 (alert) | metadata carries window_start, graded_ref, evidence file | 31678a602 2026-11-20 B-XSTOCK-BAR-AVAILABILITY R7: unattended verdict runner (root cron, one-shot verdict alert) | N | provenance is carried |
| G11 | server/scripts/b-xstock-bar-availability-verdict-runner.ts:471 | no-verdict reason | reason copied into alert metadata with window and evidence file | server/scripts/b-xstock-bar-availability-verdict-runner.ts:462-473 | same | 31678a602 2026-11-20 B-XSTOCK-BAR-AVAILABILITY R7: unattended verdict runner (root cron, one-shot verdict alert) | N | provenance is carried |
| G12 | server/scripts/b75-retention-sweep.ts:762 | skip reason | typed reason from decideExistingCopy returned as kind 'skipped' | server/scripts/b75-retention-sweep.ts:702-704 (outcome type) | typed union | 817f1a262 2026-10-17 B-B75-EXPORT-COMPLETENESS Step-3 (...) (#1195) | N | not a relabel of a measurement |
| G13 | server/scripts/b75-retention-sweep.ts:854-855 | rowCount, bytesCompressed | scanner false positive: this run's export counts written to its manifest row | server/scripts/b75-retention-sweep.ts:538-549 | equality assert :849 | f4e6a73f6 2026-05-06 B75 Step 3 ship: tiered hot/warm/cold storage architecture | N | counts of the object just exported |
| G14 | server/scripts/b75-retention-sweep.ts:1155-1156 | rowCount, bytesCompressed | as G13 (snapshot lane) | server/scripts/b75-retention-sweep.ts:538-549 | assert :1151; proof and observation time required :1032-1035 and kept as rankingObservedAt :1039 | 2cb290d6f 2026-11-11 B-XSTOCK-SNAPSHOT-RETENTION Step-3 enforce exact snapshot lifecycle (query on the adjacent bytesUncompressed line) | N | observation time is recorded in the evidence |
| G15 | server/scripts/context-bridge-log-ttl.ts:407-410 | sourceTable, tier, cursorContract | tier starts 'warm' and is reassigned 'cold' on the fallback; the others are the job's constants | server/scripts/context-bridge-log-ttl.ts:405-415 | tier follows the upload path :323,374 (comment :401 "where the object actually landed") | 817f1a262 2026-10-17 B-B75-EXPORT-COMPLETENESS Step-3 (...) (#1195) | N | value matches what happened |
| G16 | server/scripts/diagnostic-11.4G-2.ts:60-62 | high24h, low24h, volume24h | missing ticker fields become 0 | server/scripts/diagnostic-11.4G-2.ts:69-78 | vol<=0 guard :70 catches high/low; volume 0 reads as LOW_VOLUME :78 | 2716edac9 2026-01-12 Add new audit reports and improve data analysis capabilities | 3 | one-off script; no importer or runner found (grep of server, scripts, package.json, .github) |
| G17 | server/scripts/diagnostic-11.4G.ts:125-126 | symbol, pool | scanner false positive: identity of the pair being scanned, not a carried reading | server/scripts/diagnostic-11.4G.ts:146 (trace list) | n/a | 7a1fa0d82 2026-01-12 Update system diagnostics and reporting to improve accuracy and efficiency | N | identity fields (script also has no caller) |
| G18 | server/scripts/paper-reset-3000.ts:185 | constraint definition | 'absent' used only in a refusal message | server/scripts/paper-reset-3000.ts:184-185 refuse() | !floor?.def refuses :184 | 6f97cdc2c 2026-09-29 B-SIZING-DEC-RESTORE Step-3 inc 3: the PAPER-RESET-3000 script (P1) + the paper size band alert (P4) | N | error text only |
| G19 | server/scripts/paper-reset-3000.ts:293 | prior epoch, updated_by | '(none)' in a log line | server/scripts/paper-reset-3000.ts:293 | visible marker | 6f97cdc2c 2026-09-29 (same commit as G18) | N | log only |
| G20 | server/scripts/recalibrate-predictive-weights.ts:148,171 | winRate, previous weight | missing winRate counted as 0 in the mean; missing prior weight blended as 0.33; written to the canonical weights file | server/routes/calibration.ts:174,220 (file stats); server/scripts/archive-regime-metrics.ts (dead, G7) | none at read (:144 warns only for avgPnL/skipRatio); no trading reader found (grep predictive-learning and bridge/canonical in server, shared); producer always computes winRate, server/core/logging/vts-telemetry.ts:233 | 958fe26c5 2026-01-23 Update system logs and trading data to reflect recent activity | N | weekly job is live (autonomy-scheduler.ts:1067) but no trading decision or learning record reads its output |
| G21 | server/scripts/replay-ablation.ts:357 | sourceType | counter key 'unknown' | server/scripts/replay-ablation.ts:358-376 (log, alert) | visible marker | 0d10596bb 2026-12-13 B-VTS-REPLAY-GAPS: Step-4 round 2 (...) | N | counter only |
| G22 | server/scripts/seed-expert-corpus.ts:157 | sourceAuthor | 'Unknown' when source has no author | expert_principles insert server/scripts/seed-expert-corpus.ts:151 | visible marker | adbbf2a12 2025-10-12 Improve expert context system and AI analysis logging | N | seed script; label says unknown |
| G23 | server/scripts/sync-canonical-bridge.ts:225 | patternType | dash in a generated markdown table | server/scripts/sync-canonical-bridge.ts:238 | visible marker | 9cf1d15be 2026-01-23 Add mapping drift tab to analytics and update canonical mapping | N | documentation output |
| G24 | server/scripts/sync-canonical-bridge.ts:263 | patternType | as G23 | server/scripts/sync-canonical-bridge.ts:269+ | visible marker | 9cf1d15be 2026-01-23 (same line form as G23) | N | documentation output |
| G25 | server/services/active-execution-engine.ts:190,197 | ladder counters | counter increments | server/services/active-execution-engine.ts:205+ (periodic flush) | n/a | d023c3ff6 2026-09-14 B-PRICE-SIDE-BY-JOB 8a-P1 Step 3 (2/2): the exit-lane ladder shadow - records, decides nothing | N | counter |
| G26 | server/services/active-execution-engine.ts:1217 | warmth.reason | reason passed with kind 'no_book' in a type-guard arm the comment calls unreachable | server/services/active-execution-engine.ts:1217 return | comment :1215-1216 | aa09a8bec 2026-12-13 B-STALE-BOOK-DEPTH-REFUSAL: Step 3 (...) (#1085, row 8b, increment 1) | N | snapshot null does mean no book |
| G27 | server/services/active-execution-engine.ts:1454 | skip-reason count | counter increment | server/services/active-execution-engine.ts:1516 (alert detail) | n/a | ba36cc5ad 2026-09-11 B-PRICE-SIDE-BY-JOB Step 4 r2 (...) | N | counter |
| G28 | server/services/active-execution-engine.ts:3374 | assetClass | missing stamp would read crypto_spot for the openTrade refresh membership | server/services/active-execution-engine.ts:3370 priceCache.setReasonMembers | column is notNull with no default, shared/schema.ts:2140 (active_open_positions) | 0314c00e4 2026-09-11 B-PRICE-SIDE-BY-JOB Step 3 P-7g (...) | N | default unreachable for database rows |
| G29 | server/services/active-execution-engine.ts:3579-3580 | cold-mark tick count | 0 when no pending entry exists; log and counter | server/services/active-execution-engine.ts:3579 log, :3593 log | n/a | 0a82d2a24 2026-10-11 B-PRICE-STALENESS-BOUND Step-3 part 1: route B (P1, P1b) and the watchdog (P2) | N | counter/log |
| G30 | server/services/active-execution-engine.ts:3786 | hollow-skip streak | streak counter | server/services/active-execution-engine.ts:3675 (read back) | n/a | 3b2c4966c 2026-09-03 B-XSTOCK-FEED-SANITY Step 3 (...) (#943, closes #567) | N | counter |
| G31 | server/services/active-execution-engine.ts:4392 | symbol | scanner false positive: identity beside the log time of a tick-log ring | server/services/active-execution-engine.ts:4401 push; server/routes.ts:6904-6905 (diagnostics) | n/a | 11381597e 2026-07-03 P19-B-RENAME Wave-2 (...) (rename; earlier origin NOT VERIFIED) | N | identity field |
| G32 | server/services/active-execution-engine.ts:5223 | suppressed tick count | 0 in a release log line | server/services/active-execution-engine.ts:5220-5226 log | min/max print 'none' when no range | 5f98bfd17 2026-11-28 B-XSTOCK-BID-TRIGGER-RELAND place reviewed retained-ring increment 1 | N | log only |
| G33 | server/services/active-execution-engine.ts:5377 | no-trigger streak | streak counter keyed by position id | server/services/active-execution-engine.ts:5382 (alert) | cleared :5438 | 293cf8375 2026-09-14 8a-P2 Step 4 r2 (...) | N | counter |
| G34 | server/services/active-execution-engine.ts:7456-7458 | symbol, strategy, signalId | scanner false positive: identity of the promoted signal on a promotion event stamped now | server/services/active-execution-engine.ts:7454 eventBus.emitPromotion (subscribers NOT VERIFIED) | n/a | 11381597e 2026-07-03 P19-B-RENAME Wave-2 (...) (rename; earlier origin NOT VERIFIED) | N | identity fields; event time is the promotion time |
| G35 | server/services/active-filter-pool.ts:579-580 | dailyRange, firstSeen | dead writer: missing dailyRange becomes 0; firstSeen carried from existing entry without expiry read | none - addFamilyPoolSurvivors has no caller (grep server) | own comment server/services/active-filter-pool.ts:234: "ZERO CALLERS" | c5fa3286c 2026-03-23 Batch 22: Architecture B - Family-Specific Filter Paths | 3 | dead writer (live reader getFamilyPool signal-orchestrator.ts:2375 therefore reads an unwritten set; comment homes it at #1052) |
| G36 | server/services/active-filter-pool.ts:688-701 | pool entry: price, volume24h, dbsScore, di, pool | findEntry returns an entry without reading expiresAt; values are the scan-time snapshot (not refreshed while unexpired, :368) | server/services/signal-orchestrator.ts:1165 (di/dbs at queue -> maker/taker and rtb_signals -> ready_to_buy_service.ts:922-924); engine :8798 (volume24h on position row, only if signal metadata lacks it); server/routes.ts:11980 | none in findEntry (read :685-702); bounded only by purges on getActivePool/getPatternPool (signal-orchestrator.ts:2360,2367) | 2e01fd0e7 2026-12-02 B-SYMBOL-CLASS-IDENTITY Step 3 P9: trade-time volume and FX5 reads answer per instrument | 2 | deliberate, comment signal-orchestrator.ts:1155-1162 ("5-min TTL ... AT-QUEUE EV inputs"); no age is stored with di_at_queue from this read |
| G37 | server/services/adaptive-learning-repository.ts:218 | per-strategy count | counter in a function with no caller | none - grep getAdaptiveLearningStats finds only the definition | n/a | 99f75413b 2026-01-08 Improve adaptive learning weight persistence and rehydration | 3 | dead function |
| G38 | server/services/aj16-rtb-diagnostic.ts:288 | failure-reason count | counter | server/services/aj16-rtb-diagnostic.ts:302; server/routes.ts:2711 | n/a | 056ea1c35 2025-12-03 Add diagnostic tools to analyze trading signal flow and performance | N | counter |
| G39 | server/services/alert-action-handler.ts:170 | mode | alert with no mode writes the strategy setting to paper | storage.ts:1539 upsertStrategySettings; route server/routes.ts:18659 | none - read alert-action-handler.ts:164-180 (message at :178 prints the raw mode) | 8540c5efb 2025-10-13 Enhance alert system with actionable notifications and improved user settings | N | config write target, not a measurement; who creates such alerts NOT VERIFIED |
| G40 | server/services/asset-capabilities.ts:119 | minNotional | missing Kraken costmin stored as 5.00, unmarked, in asset_capabilities | display server/routes.ts:18182,18194; calculatePositionSize (asset-capabilities.ts:254) reads it but no outside caller found | none - read :100-140 | ed250cadd 2025-10-10 Add management for actuation policies and asset capabilities | N | relabelled default in a table, but no trading consumer found (grep assetCapabilitiesService, getAssetCapability) |
| G41 | server/services/asset-name-resolver.ts:239 | asset name | resolved name returned with source 'coingecko' | server/services/asset-name-resolver.ts:383 | source carried; ambiguous/miss separate | f0cee92e7 2026-06-15 B-NAMES Step-3 (crypto) (...) (#298 backfill half) | N | source is true |
| G42 | server/services/back_audit_engine.ts:274,281 | check message | conditional message text beside passed=false | server/routes/back_audit.ts:15 | passed flag carried | dce46041d 2025-12-28 Implement comprehensive back-audit system for trading platform integrity | N | audit report text |
| G43 | server/services/back_audit_engine.ts:391 | check message | as G42 | server/routes/back_audit.ts:15 | passed flag | dce46041d 2025-12-28 (same commit) | N | audit report text |
| G44 | server/services/back_audit_engine.ts:447,455 | check message | as G42 | server/routes/back_audit.ts:15 | passed flag | dce46041d 2025-12-28 (same commit) | N | audit report text |
| G45 | server/services/back_audit_engine.ts:772 | check message | as G42 | server/routes/back_audit.ts:15 | passed flag | dce46041d 2025-12-28 (same commit) | N | audit report text |
| G46 | server/services/cache.ts:52-53 | cache TTL | TTL default 90 s | server/services/cache.ts:31 | expiry checked on read :31 | c4c053670 2025-11-07 Commit and Push for 5B, 5C, and 6 | N | TTL config, enforced |
| G47 | server/services/calibration_report_service.ts:74-100 | beta, stdError, sampleCount | missing stdError read as 0 (raises reliability); uncalibrated strategies get alpha 0, beta 1, reliability 0.5, lastUpdate=now | server/routes/calibration.ts:60,89-90 (report, saved file) | none - read :55-140 | cfdab6999 2025-12-28 Improve trading platform with extended validation and reporting features | N | report/display only; nothing but getLatestReport reads it (grep calibrationReportService) |
| G48 | server/services/circuit-breaker.ts:148 | retryCount | missing retry count read as 0 for backoff | server/services/circuit-breaker.ts:149 | n/a | 96e37dc80 2025-10-18 Enhance system reliability and security with circuit breakers and audit logs | 3 | only importers are admin routes (routes.ts:19061,19079); no caller of this recordFailure found |
| G49 | server/services/cle-orchestrator.ts:186 | actualOutcome (PnL) | unclosed predictions (null outcome) counted as 0 PnL in the variance | server/services/cle-orchestrator.ts:156-164 (pattern detect), :203-205 (learning pause) | none - isNaN filter :187 runs after the '0' default; getPredictionOutcomes (storage.ts:2796+) filters user/mode/strategy/date | 19935c1d8 2025-10-09 Implement automated learning and calibration for trading strategies | 3 | superseded input: only writer is the legacy TradingEngine (trading-engine.ts:509), not the active engine; table rows NOT VERIFIED (see note) |
| G50 | server/services/cle-orchestrator.ts:462 | calibrationId | paper calibration id logged with source 'paper-fallback' | server/services/cle-orchestrator.ts:440-466 | source and origin id carried (:448-449) | 19935c1d8 2025-10-09 Implement automated learning and calibration for trading strategies | N | provenance is explicit |
| G51 | server/services/cognitive-tuner.ts:136 | loop index | scanner false positive: loop index in an error record | benchmark errors list | n/a | 203bd0f60 2025-10-17 Add system to test and tune AI cognitive performance and accuracy | N | not a carried value |
| G52 | server/services/cognitive-tuner.ts:195 | loop index | scanner false positive: loop index in an error record | benchmark errors list | n/a | 203bd0f60 2025-10-17 Add system to test and tune AI cognitive performance and accuracy | N | not a carried value |
| G53 | server/services/cognitive-tuner.ts:305 | loop index | scanner false positive: loop index in an error record | benchmark errors list | n/a | 203bd0f60 2025-10-17 Add system to test and tune AI cognitive performance and accuracy | N | not a carried value |
| G54 | server/services/cognitive-tuner.ts:445 | loop index | scanner false positive: loop index in an error record | benchmark errors list | n/a | 203bd0f60 2025-10-17 Add system to test and tune AI cognitive performance and accuracy | N | not a carried value |
| G55 | server/services/cognitive-tuner.ts:601-604 | avgLatencyMs, memoryChecksumStatus, queueThroughput | null log columns read as 0 / UNVERIFIED | cognitive status; server/routes.ts:6085; autonomy-controller.ts:103-104 uses accuracyScore only | none - read :575-629 | 203bd0f60 2025-10-17 (same commit) | N | AI self-benchmark display; no trading consumer |
| G56 | server/services/context-refresh-coordinator.ts:606,616 | timestamp | fetch time copied with source 'live-api' (timestamp set :361); method has no caller | none - grep ensureFreshDualContext finds only its definition :586 | n/a | 298a257fe 2025-10-15 Enforce live data sources and verify system integrity | 3 | dead method |
| G57 | server/services/cost-environment-writer.ts:148 | spread read status | failed/non-OK read stored as null values with provenance 'measured' and reason = status kind | cost_environment_snapshots rows (writer :158+) | values null and reason carried :136-151 | fb3ec4554 2026-12-03 B-COST-ENV-CAPTURE Step 3 (...) (KD-142) | N | null plus reason is distinguishable (the word measured on a failed read is loose) |
| G58 | server/services/cost-environment-writer.ts:289 | dedupe key | constant | system alerts | n/a | fb3ec4554 2026-12-03 (same commit) | N | not a measurement |
| G59 | server/services/crypto-universe-refresh.ts:393 | alert title | fixed title at rung 3 | system alerts | comment :391-392: live count is on the run row | b6f9c94c2 2026-11-22 B-UNIVERSE-REFRESH-ACTS Step 4 Gate A r2: rung-3 title carries no count (...) | N | deliberate text, carries no value |
| G60 | server/services/curiosity-engine.ts:99 | queueThroughput | zero rows filtered first, so the \|\| 0 is inert | server/services/curiosity-engine.ts:101; server/routes.ts:18841 | filter :98 (note: divides by all tests, not the filtered ones) | 54d694252 2025-10-17 Introduce autonomous system checks and optimization capabilities | N | exploration prompt only |
| G61 | server/services/data-aggregator.ts:197-198 | symbol, strategy | missing keys grouped under UNKNOWN | server/services/data-aggregator.ts:204-230 (aggregate records) | visible marker | e2a1a2054 2025-12-24 Saved progress after completing a task | N | labelled unknown |

OUTCOME 1 CANDIDATES

None. Closest calls, not graded 1:
- G36: active-filter-pool.ts:685-702 returns an entry without reading expiresAt, and signal-orchestrator.ts:1165 freezes its DI/DBS into the at-queue EV inputs. Graded 2: the TTL snapshot is deliberate (signal-orchestrator.ts:1155-1162) and purges run on getActivePool/getPatternPool.
- G49: cle-orchestrator.ts:186 counts null outcomes as 0 PnL ahead of the learning pause at :205. Graded 3 because the only writer found is the legacy TradingEngine. That engine can still be started for paper by command-router.ts:213 (engine.start() on resume); whether prediction_outcomes holds recent rows is NOT VERIFIED (no database read).

OFF-LIST, seen while reading (not traced):
- data-aggregator.ts:208,213: avg() and rate() return 0 when no record has the field (consumer NOT VERIFIED).
- context-refresh-coordinator.ts:352-359: hard-coded risk settings returned with source live-api (inside the dead G56 path; its only caller is :595).

Method limits: provenance is the first git log -S hit for the quoted line; for rename commits the earlier origin was not followed. Absence claims rest on grep over server/ (plus client/, scripts/ where stated).

SITES NOT READ: none.

## List H (60 sites)

P2b H census at 6c5527cc1: 60 sites | outcome 1: 1 | outcome 2: 0 | outcome 3: 4 | N: 55

| site | path:line | value | mechanism found | consumer(s) path:line | consumer guard path:line, or "none — read <what>" | provenance | outcome | reason |
|---|---|---|---|---|---|---|---|---|
| H1 | server/services/data-archive/archive-batch-writer.ts:283 | buffer lastFlushAt | Enqueue looks up the table buffer; lastFlushAt is a flush diagnostic (set :485, reported :664), not an age of the row | enqueueArchiveRow push, same function | none needed | 0dc7c470b 2026-05-05 B70 Step 3.2-3.6 — archive batch writer + 4 archivers + macro hook | N | scanner false positive: no value is read from the buffer by age |
| H2 | server/services/data-archive/archive-count-estimate.ts:114 | analyzedAt | Note text prints 'unknown' when a leaf has no analyse time; the figure is already labelled estimate | server/services/drift-dashboard-aggregator.ts:952/971 (panel) | never-analysed leaf is excluded as lower_bound (archive-count-estimate.ts:115-117) | f8fc53153 2026-11-14 B-DB-SIZE-RELIEF Step 9 iterate (KD-80): the Data Archive panel's two large tables read labelled estimates | N | display note, honest label |
| H3 | server/services/data-archive/archive-count-estimate.ts:150 | analyzedAt | Same as H2, window arm | server/services/drift-dashboard-aggregator.ts:952/971 | archive-count-estimate.ts:142-145 | f8fc53153 2026-11-14 B-DB-SIZE-RELIEF Step 9 iterate (KD-80): the Data Archive panel's two large tables read labelled estimates | N | display note, honest label |
| H4 | server/services/data-archive/xstock-snapshot-retention.ts:100 | keepFloorRows | Passes a config integer to a floor assertion | server/services/xstock-snapshot-policy.ts:58 | refuses below liveCapRows (xstock-snapshot-policy.ts assertSnapshotFloorCoversLiveCap) | a1e460031 2026-11-11 B-XSTOCK-SNAPSHOT-RETENTION Step-3 add exact snapshot proof | N | scanner false positive: cutoffAt is unrelated to the row count |
| H5 | server/services/drift-dashboard-aggregator.ts:362 | strategy name | Missing strategy bucketed as 'unknown' | server/services/drift-dashboard-aggregator.ts:416 (dashboard) | the label itself says unknown | eb790763c 2026-04-22 B64a: Regime & Strategy Drift Dashboard tab (closed-trades observation lens) | N | display, self-describing |
| H6 | server/services/drift-detector.ts:132-133 | calibration alpha/beta | Snapshot stamps now beside coefficients read from the calibration file (server/utils/calibration.ts:169-190 falls back to DEFAULT_COEFFICIENTS) | server/services/drift-detector.ts computeDriftScore; server/routes/health.ts:360; server/routes/vts.ts:438 | none on file age — read drift-detector.ts:120-182 and calibration.ts:169-190; action is a logged no-op (drift-detector.ts:280-289) | a6a518876 2025-12-27 Add strategy drift detection and auto-recalibration | N | status/log/broadcast only; no retrain or trading decision (grep found no drift_recalibrate listener in server/) |
| H7 | server/services/excursion/excursion-compute.ts:406 | winningRevisionId | 'null' is a token inside the revision digest input string | excursion-compute.ts:445; excursion-job.ts:151 (sha256) | n/a | 8c8b46bf6 2026-12-23 B-EXCURSION-RECORD Step 3: the record table, its computation, the hourly job and the VTS fill time | N | scanner false positive: hash input encoding |
| H8 | server/services/excursion/excursion-job.ts:525 | makerLimit | Passes the recorded maker limit price to the bar-through scan | server/services/excursion/excursion-compute.ts:476 | excursion-compute.ts:126 refuses fill_time_unrecoverable when makerLimit or makerPlacedAtMs is null | 8c8b46bf6 2026-12-23 B-EXCURSION-RECORD Step 3: the record table, its computation, the hourly job and the VTS fill time | N | scanner false positive; null guarded |
| H9 | server/services/federated-ethics-hub.ts:172 | deltaType | The delta being applied now is recorded with appliedAt | server/services/federated-ethics-hub.ts insert federatedEthicsState | n/a | 7e5eb9e18 2025-10-18 Improve system monitoring and add ethics consensus features | N | scanner false positive: not a carried prior value |
| H10 | server/services/fx5-24h-window.ts:247 | per-filter failure count | Absent filter key in a cycle counts as 0 failures, so survivedCount includes that cycle | server/routes.ts:13350 get24hSummary (panel) | none — read fx5-24h-window.ts:230-260 | a90470311 2025-11-25 Update filter breakdown to use REST and aggregate 24h data | N | display counter |
| H11 | server/services/fx5-24h-window.ts:347,364 | cycle history size | getDiagnostics(); git grep of fx5-24h-window importers shows no production import of getDiagnostics | none | n/a | a61b0ae9a 2025-11-25 Update FX5 scanner to use native 24h window module | 3 | dead export |
| H12 | server/services/fx5-scanner.ts:448,452 | family survivors / unique counts | Rolling 24h sum of diagnostic counters | filter diagnostics panel (fx5-scanner.ts:354-460 return shape) | n/a | 2b1198660 2026-03-23 Batch 22 HF2: Family path 24h rolling aggregation | N | counters |
| H13 | server/services/fx5-scanner.ts:982 | dailyRange | Default in stable-volatility test | fx5-scanner.ts:983-994 forceInclude | fx5-scanner.ts:966-967 drops pairs with undefined/null dailyRange first | 698266bd9 2026-01-12 Saved progress at the end of the loop | N | default unreachable |
| H14 | server/services/fx5-scanner.ts:1333 | evaluated count | total = a counter started at 0 and incremented in the loop | familyImfDiagnostics (panel/log) | n/a | 3514859b0 2026-04-20 B63.2 — DBS Pair Tracking tab + accurate family routing diagnostics | N | scanner false positive: counter |
| H15 | server/services/fx5-scanner.ts:1395 | dailyRange | Default in map into activeFilterPool.addPatternPoolSurvivors | active-filter-pool.ts:413 | upstream fx5-scanner.ts:966-967 excludes missing dailyRange (inferred that patternPoolSurvivors all pass through it, per comment at :1397-1400) | 1b917598a 2026-03-17 Integrate pattern pool scanning and refine signal quality evaluation | N | default unreachable on the read path (inference noted) |
| H16 | server/services/fx5-scanner.ts:1555 | avgDailyRange | Average for a telemetry capture | fx5-scanner.ts:1545 dataAggregator.capture(FX5_SCAN) | upstream :966-967 | 295480cdb 2025-12-24 Add data aggregation for learning and performance monitoring | N | telemetry; default unreachable |
| H17 | server/services/fx5-scanner.ts:1687-1688 | cycleFrequencyMs / nextScanInMs | Constant interval written to the stage-3 cache | server/routes.ts:13509-13529 (recomputes countdown) | n/a | ea013108a 2025-11-21 Update trading platform to include advanced filter metrics and data | N | config/display |
| H18 | server/services/fx5-scanner.ts:1853 | poolType | 'ideal' substituted when poolType is absent; batch pool is copied to VTS records | server/services/vts-runner.ts:3297,3332 | market-scanner.ts:601,616 assign poolType to every batch pair and fx5 spreads it (:1090-1091, :1563) | 16cfa4162 2026-01-10 Update trading strategies and data logging for improved performance tracking | N | default unreachable (spread chain traced, not run) |
| H19 | server/services/guardrail-policy.ts:279 | override conflict counter | Increment from 0 | guardrail-policy.ts:527 getMetrics | n/a | dd2a33455 2025-10-28 Improve caching efficiency and introduce guardrail policy service | N | counter |
| H20 | server/services/guardrail-policy.ts:321,323 | rule name / error text | Fallback text when RULE_011 is absent from the rules config; pass/fail is computed independently | validation failure list | the check itself does not depend on the text | 4acaae1ba 2026-06-17 P19-B6 Step-3 chunk A: per-mode daily-loss warning guardrails (data layer) | N | message text only |
| H21 | server/services/guardrail-policy.ts:449 | kill-switch trip counter | Increment from 0 | guardrail-policy.ts:527; event tripCount | n/a | dd2a33455 2025-10-28 Improve caching efficiency and introduce guardrail policy service | N | counter |
| H22 | server/services/guardrail-policy.ts:521 | rule failure counter | Increment from 0 | guardrail-policy.ts:527 | n/a | dd2a33455 2025-10-28 Improve caching efficiency and introduce guardrail policy service | N | counter |
| H23 | server/services/health-monitor.ts:919-931 | queue job age / threshold | Value measured in this check, threshold is a constant | anomaly list in the same monitor | null guard above (health-monitor.ts, executingJobAgeMs !== null) | 89fdb733f 2025-11-02 Add automated anomaly detection and self-recovery to system monitoring | N | scanner false positive |
| H24 | server/services/health-monitor.ts:1035-1036 | anomaly component/message | Copies the anomaly just handled into a recovery action | server/services/health-monitor.ts:1042 | n/a | 89fdb733f 2025-11-02 Add automated anomaly detection and self-recovery to system monitoring | N | scanner false positive |
| H25 | server/services/hybrid-integration.ts:167 | pattern strength | Strength is decayed by candle age from the record timestamp | signal-orchestrator.ts:3756 | age applied: hybrid-integration.ts:166-167; match window :145-150 | 40833b9b3 2026-01-04 Update trading signals to include decay and add new evaluation logs | N | scanner false positive: the age is used |
| H26 | server/services/introspection-engine.ts:97 | bias type | Event for a bias just detected | eventBus introspection_event | n/a | 30dff75c5 2025-10-18 Add self-analysis and bias mitigation capabilities for improved trading decisions | N | scanner false positive |
| H27 | server/services/knowledge-retrieval.ts:297-308 | averageRelevance | NULL (schema.ts:4239 has no default) becomes 0 and is written back; only caller passes success=true with a score (:179), so the first write equals the score | trust record (routes.ts:20417 display) | none on null — read knowledge-retrieval.ts:279-311 | 80dbc491a 2025-10-18 Improve knowledge retrieval and semantic correlation capabilities | N | non-trading knowledge store; the 0 branch is not reached by the only caller |
| H28 | server/services/knowledge-retrieval.ts:404 | trustLevel | Newly derived level written with audit date, only when it changed | knowledgeTrustRecord | knowledge-retrieval.ts:401 (changed only) | 80dbc491a 2025-10-18 Improve knowledge retrieval and semantic correlation capabilities | N | scanner false positive |
| H29 | server/services/kraken-mirror-balance.ts:111 | asset kind label | Classification of the asset code | dynamic-sizing-engine.ts:288 / routes breakdown (display) | n/a | 71c9d81bd 2026-07-05 P19-B8.2 Step-7 pin revision: mirror deployable set widened to allowedQuotes parity (USD+USDT+USDC) — LIVE evidence: real account = 824.11 USDC, zero free ZUSD; strict pin refused every start. #435 revised+narrowed; tests cover the real-account shape | N | scanner false positive: derived label, not a default |
| H30 | server/services/live-pricing-adapter.ts:955-957 | REST bid/ask/last | Missing field parses to 0 | priceCache.updateFromRest (live-pricing-adapter.ts, after :966) | midpoint<=0 returns null; last>0 test; pairwiseStatedSides at :979 states neither side unless both positive | 5ae10a70e 2025-12-30 Align REST pricing with WebSocket midpoint calculations | N | 0 is rejected before use |
| H31 | server/services/live-pricing-adapter.ts:1228 | key refusal tally | Counter of refused writes | log line only (:1229-1231) | n/a | be5a79b7b 2026-12-02 B-SYMBOL-CLASS-IDENTITY G3a r2 (B): a refused instrument key skips one item, it no longer aborts its neighbours | N | counter |
| H32 | server/services/live-pricing-adapter.ts:1527 | stale cached price | Stale re-serve is relabelled source/producer last_known_good, keeping timestamp and observedAt | callers of the price read | the label and original observedAt travel with it (:1526-1540) | b95d8e708 2026-08-23 B-EXIT-PROVENANCE Step-3 stage 1: the producer union, the origin time, and a narrowing that makes a fourth producer a compile error | N | relabel states staleness honestly |
| H33 | server/services/m5d-validation-service.ts:248-249 | snapshot trade counts | Missing count printed as 0 in a markdown summary | server/routes/vts.ts:823-826 (validation run API) | n/a | 75ca09232 2025-12-29 Implement a new M5D validation service for trading strategy analysis | N | report text |
| H34 | server/services/market-context-engine.ts:1065 | last ATR | getLastContextAtr deliberately ignores expiresAt and returns asOf ("this IGNORES `expiresAt` on purpose: the 60s TTL governs whether a context may DRIVE a decision") | server/services/active-execution-engine.ts:6374 -> atr-record.ts buildAtrAtExitRecord | atr-record.ts:77 age bound; stale value kept separately labelled mce_context_stale | a85026321 2026-12-04 B-XSTOCK-ATR-RECORD Step 3: xStock opens carry the MCE ATR; exits record ATR with as-of | N | age carried and enforced |
| H35 | server/services/market-data-health-check.ts:137 | last working timestamp | The value read IS a timestamp, reported as lastKnownWorking | report text (:261-269) | n/a | c3fac144e 2025-10-05 Add daily health checks for market data services to ensure reliability | N | scanner false positive |
| H36 | server/services/market-data/book-ticker-disagreement.ts:101,105 | disagreement streak / fire counts | Counters | routes.ts:5 stats; websocket adapter alert | n/a | 92a78b05e 2026-09-11 B-PRICE-SIDE-BY-JOB Step 3 P-7e: a record-only check that our order book still matches Kraken's own top of book | N | counters, record-only check |
| H37 | server/services/market-data/kraken-price-source-diagnostics.ts:310-321 | accepted-source counts | Absent counter key = 0 in reconciliation | diagnostic snapshot | n/a | 2dbc2b568 2026-11-26 B-KRAKEN-PRIMARY-KEY-RESOLUTION integrate reviewed pricing diagnostics | N | counters |
| H38 | server/services/market-data/rest-rate-limiter.ts:129 | blocked reason | getBlockedReason; only caller found is tests/unit/b-price-side-p7h-engine-rest-limiter.test.ts:36 | none in production | n/a | 30b753e5b 2025-12-30 Improve system stability by managing WebSocket connections and API rate limits | 3 | no production caller |
| H39 | server/services/market-data/volume-classifier.ts:126 | 24h volume | Missing v[1] becomes 0 | volume-classifier.ts deriveTiers | deriveTiers filters vol > 0 | 30b753e5b 2025-12-30 Improve system stability by managing WebSocket connections and API rate limits | N | 0 excluded from tiering |
| H40 | server/services/market-data/volume-classifier.ts:223 | volume tier | Tier map read; unknown symbol -> 'LOW'; refresh time not checked | routes.ts:10683 and scripts/diagnostic-11.4G-2.ts:148; getWarnTimeout/getResetTimeout have no caller found | none — read volume-classifier.ts:221-236 | 30b753e5b 2025-12-30 Improve system stability by managing WebSocket connections and API rate limits | N | diagnostic display only |
| H41 | server/services/market-volume-cache.ts:168-169 (and :155,:162,:177) | 24h USD volume and bucket | Missing fields parse to 0, and API error / empty result / exception call setVolume(key,0): cached with a fresh timestamp as volume 0, bucket 'Very Low' | server/services/active-execution-engine.ts:8806-8808 -> persisted on the open position :8834-8835 | none on write (read active-execution-engine.ts:8787-8835); display read at routes.ts:11974 tests >0 then falls back to the pool, else shows 0 / Very Low | 99ec7c692 2025-12-10 Add volume data to trading positions with Kraken fallback; setVolume(key,0): 2e01fd0e7 2026-12-02 B-SYMBOL-CLASS-IDENTITY Step 3 P9: trade-time volume and FX5 reads answer per instrument | 1 | a failed fetch is stored on a trade record indistinguishably from a measured zero; low severity, no decision consumer found |
| H42 | server/services/meta-oversight.ts:337 | flag severity | Non-finite severity -> 0 in summary | meta-oversight.ts:437 summary (routes.ts:19986) | sanitizeScore meta-oversight.ts:53 | 0f73c97a4 2025-10-18 Add self-monitoring and adjustment capabilities for trading agents | N | scanner false positive; agent-oversight display |
| H43 | server/services/meta-oversight.ts:421 | log severity | Same as H42 | routes.ts:19969 | sanitizeScore meta-oversight.ts:53 | 0f73c97a4 2025-10-18 Add self-monitoring and adjustment capabilities for trading agents | N | scanner false positive; display |
| H44 | server/services/metrics-core.ts:130 | realizedPL | NULL P/L on a closed trade sums as 0 | metrics-core.ts:403 -> routes.ts:547 /system/health | none — read metrics-core.ts:128-135 | 00f86c10a 2025-10-25 Improve metrics calculation and mode separation for trading applications | N | health display only |
| H45 | server/services/metrics-core.ts:189-218 | realizedPL | NULL reads as breakeven (neither win nor loss, stays in denominator) | routes.ts:547-575 /system/health | none — read metrics-core.ts:180-225 | 00f86c10a 2025-10-25 Improve metrics calculation and mode separation for trading applications | N | health display only |
| H46 | server/services/metrics-service.ts:263 | event loop lag | Last recorded sample (0 if none) beside a fresh timestamp | metrics-service.ts:244 getSystemMetrics -> routes.ts:421,513 | none — read :245-270 | c4c053670 2025-11-07 Commit and Push for 5B, 5C, and 6 | N | system telemetry display |
| H47 | server/services/ml-calibration.ts:155,159 | expectedEdge | Absent expectedEdge -> 0; feeds edgeDelta, which goes into the adjustment log reason string, not the suggestion or weight step | ml-calibration.ts:179,239-260 (scheduler; vts-service.ts:1208); core/learning/adjustment-explainability.ts:69 parses edgeDelta | none; writer stamps expectedEdge (vts-service.ts:906,938). NOT VERIFIED that every historical VTS log row carries it | dc83c1bbc 2026-01-10 Update trading simulator to use new phase-10 metrics and isolate data | N | reporting field; suggestion driven by win rate |
| H48 | server/services/mode-registry.ts:133 | trade counter | incrementTradeCount; grep of server/ finds only the definition | none | n/a | 214188b4a 2025-10-25 Integrate real-time telemetry and dual-mode support across the trading system | 3 | no caller |
| H49 | server/services/module-constants-service.ts:392,414 | cached settings | Sync readers serve rows past expiresAt on purpose (swap-on-success / stale-while-revalidate, :363-371) | all sync-read callers | settings-staleness-gate.ts:58 (oldest lastRefreshedAt vs settings_max_age_ms), used before opens at active-execution-engine.ts:1944,7165,7787; serve-stale warns at module-constants-service.ts:70-82. VTS-lane gating NOT VERIFIED | maybeWarnStaleServe: d64cca40d 2026-07-04 P19-B8.1 C2-server: defect fixes — (d) module-constants swap-on-success + SWR w/ bounded+logged staleness + expire-not-delete invalidate + admin re-warm; (d2) scanner lastError lifecycle (lastErrorAt/errorCount/clear-on-success); (a) DB-backed 24h tradesOpened24h emission in /api/vts/filter-diagnostics (schema v1.6) | N | config; age is measured and gates new opens (#1260) |
| H50 | server/services/module-constants-service.ts:453 | cached settings | Same as H49 (bulk numeric reader) | per-strategy detect() callers | settings-staleness-gate.ts:58 (oldest lastRefreshedAt vs settings_max_age_ms), used before opens at active-execution-engine.ts:1944,7165,7787; serve-stale warns at module-constants-service.ts:70-82. VTS-lane gating NOT VERIFIED | 8b8172f45 2026-04-23 B65.1: module_constants infrastructure (migrations + service + tests) | N | same as H49 |
| H51 | server/services/monitoring/cost-drift-monitor.ts:152 | baseline total cost | checkForDrift runs only from startDriftMonitor, for which git grep finds no caller | none reached | n/a | 840c5226c 2026-01-09 Add new diagnostics endpoints and update cost pressure calculations | 3 | monitor never started (see note below) |
| H52 | server/services/multi-timeframe-scanner.ts:240 | patternStrength | Computed for every result just above (:236); default is for type only | signal-orchestrator.ts:3402 | computed at :235-236 | f5102ff56 2026-01-05 Saved progress after completing a task | N | default unreachable |
| H53 | server/services/paper-metrics.ts:51 | realizedPL | NULL P/L / R on a closed row reads as 0 | routes.ts:4958 portfolio | none — read paper-metrics.ts:40-420 | ad5a3b227 2025-10-05 Add daily briefing service for paper trading simulations | N | dashboard display only (PaperMetricsService imported only by routes.ts:4927,4958) |
| H54 | server/services/paper-metrics.ts:96-106 | realizedPL | NULL P/L / R on a closed row reads as 0 | routes.ts:4927 win rate | none — read paper-metrics.ts:40-420 | ad5a3b227 2025-10-05 Add daily briefing service for paper trading simulations | N | dashboard display only (PaperMetricsService imported only by routes.ts:4927,4958) |
| H55 | server/services/paper-metrics.ts:161-195 | realizedPL / realizedPLR | NULL P/L / R on a closed row reads as 0 | routes.ts:4927 earnings / statistics | none — read paper-metrics.ts:40-420 | ad5a3b227 2025-10-05 Add daily briefing service for paper trading simulations | N | dashboard display only (PaperMetricsService imported only by routes.ts:4927,4958) |
| H56 | server/services/paper-metrics.ts:245-266 | realizedPL / realizedPLR | NULL P/L / R on a closed row reads as 0 | routes.ts:4927 per-strategy | none — read paper-metrics.ts:40-420 | ad5a3b227 2025-10-05 Add daily briefing service for paper trading simulations | N | dashboard display only (PaperMetricsService imported only by routes.ts:4927,4958) |
| H57 | server/services/paper-metrics.ts:317 | realizedPL | NULL P/L / R on a closed row reads as 0 | routes.ts:4927 equity curve | none — read paper-metrics.ts:40-420 | ad5a3b227 2025-10-05 Add daily briefing service for paper trading simulations | N | dashboard display only (PaperMetricsService imported only by routes.ts:4927,4958) |
| H58 | server/services/paper-metrics.ts:363 | realizedPL | NULL P/L / R on a closed row reads as 0 | routes.ts:4927 average daily earnings | none — read paper-metrics.ts:40-420 | ad5a3b227 2025-10-05 Add daily briefing service for paper trading simulations | N | dashboard display only (PaperMetricsService imported only by routes.ts:4927,4958) |
| H59 | server/services/paper-metrics.ts:398 | realizedPL | NULL P/L / R on a closed row reads as 0 | routes.ts:4927 7-day trend | none — read paper-metrics.ts:40-420 | ad5a3b227 2025-10-05 Add daily briefing service for paper trading simulations | N | dashboard display only (PaperMetricsService imported only by routes.ts:4927,4958) |
| H60 | server/services/paper-no-trigger-clear.ts:86,89,114 | alert row id | Map positionId -> alert row id (a string); rebuilt from the alert file | mergeAlertMetadata / resolve in the same class | index reloaded after each sweep | 7977b2d01 2026-10-16 B-XSTOCK-BID-TRIGGER-RELAND Step-3: increment (4a) - the VTS and paper no-decision rails clear themselves; plan r5 (Coltrane r4 blocker folded) | N | scanner false positive: no age-bearing value |

OUTCOME 1 CANDIDATES

H41 — 24h volume / volume bucket stored as measured zero (low severity).
- Site: server/services/market-volume-cache.ts:155, :162, :177 (API error, empty result, exception -> setVolume(key,0)) and :168-169 (missing v[1]/c[0] -> '0'). The entry is cached with a fresh timestamp as volume 0, bucket 'Very Low'.
- Consumer: server/services/active-execution-engine.ts:8806-8808 (third-choice fallback, after signal metadata and the active filter pool) -> persisted on the open position at :8834-8835 as volume24h '0', volumeBucket 'Very Low'. The outer catch leaves the same initial values (:8787-8788).
- Missing guard: nothing on the record says whether the zero was measured or a failed fetch. The only reader found, server/routes.ts:11974, treats 0 as absent, tries the pool, and otherwise displays 0 / Very Low.
- Decision: none found. It is a stored trade-record value and a display. Searched server/ *.ts (non-test) for `.volumeBucket`, `volume_bucket` and `(pos|position|p|openPosition).volume24h`; client/ and direct SQL readers not searched. Whether this counts as outcome 1 rather than N turns on whether the open-position row is a record anyone learns from; none seen.

ADJACENT OBSERVATION (not a listed hit)
- cost-drift monitor: git grep finds no caller of startDriftMonitor, so getRecentCostDrift() (server/services/monitoring/cost-drift-monitor.ts:174) returns 0 and server/core/risk/dynamic-sizing-engine.ts:123-128 computes costPressure = 1, applied at :228-229 as if "no drift" had been measured. Whether that DSE sizing function is on a live sizing path: NOT VERIFIED.

METHOD LIMITS
- "No caller" claims are grep over server/ (and git grep where stated), non-test; dynamic string-based dispatch would not show.
- Provenance is `git log -S` first hit on one distinctive string per site; where a site has several hits the first is used.

SITES NOT READ: none.

## List I (64 sites)

P2b block I: 64 sites read; outcome 1 = 2, outcome 2 = 1, outcome 3 = 9, N = 52 (read at HEAD 7dc6e6ed3; cited files unchanged from 6c5527cc1)

Note: the working tree is at 7dc6e6ed3; the diff against 6c5527cc1 under server/ and shared/ lists only 6 added files (w20c scripts and one test, 796 insertions), none of them in my sites, so the cited line numbers hold at 6c5527cc1.

| site | path:line | value | mechanism found | consumer(s) | consumer guard | provenance | outcome | reason |
|---|---|---|---|---|---|---|---|---|
| I1 | server/services/passive-archive/crypto-recorder-boot-record.ts:249 | alert body | scanner false positive: text branch choosing inline list vs "see metadata" | addAlert :242 | n/a (read :226-265) | 82398cdfd 2026-12-23 B-RECORDER-BOOT-SET Step 3: every crypto recorder boot writes its coin list (row 118, #1072) | N | alert text only |
| I2 | server/services/passive-archive/crypto-spot-archiver.ts:485 | HTTP status | missing status printed as "throw" | console.log :483 | n/a | 3a85372e5 2026-11-22 B-UNIVERSE-REFRESH-ACTS Step 3 P6-P12: ... | N | log only |
| I3 | server/services/passive-archive/kraken-futures-archiver.ts:158 | last bar time | scanner false positive: watermark stores max accepted bar time | same file :110,:117 (dedupe skip) | n/a | 35be745ac 2026-08-17 P19-B-PERPFEED Step-3 chunk 1: ... | N | a real timestamp (aside: :130 volume ?? "0", not in my list) |
| I4 | server/services/passive-archive/ohlc-batch-writer.ts:1101 | buffered bar | scanner false positive: arrival time IS read, arrivalMs(prev) :1102 | flush dedupe :1094-1105 | :1102 latest arrival wins | 4f9df55e1 2026-09-29 F-G-1 reopen Step-3: ... (#1031) | N | time is the tie-break |
| I5 | server/services/passive-archive/ohlc-frame-skip-tracker.ts:48 | suppressed count | first-ever line counts 0 | console.warn :51 | n/a | 12d1bd1cd 2026-09-11 B-OHLC-FRAME-GUARD Step 3: ... | N | log counter |
| I6 | server/services/passive-archive/recorder-connection.ts:310 | pending add | ack routing by req_id; sentAtMs not needed here | same file :311-324 | timeout on sentAtMs at :390-391 | a232b7132 2026-11-22 B-UNIVERSE-REFRESH-ACTS Step 3 P3+P4+P5: ... | N | age enforced elsewhere |
| I7 | server/services/passive-archive/recorder-connection.ts:593 | alert body | scanner false positive: descriptive text branch | addAlert :588 | n/a | 208e824a6 2026-11-04 B-CRYPTO-FEED-WATCHDOG Step-3: ... (#1232) | N | alert text |
| I8 | server/services/passive-archive/universe-loader.ts:615,:619 | perp quote/base/category | quote defaults USD for crypto perp candidates; "?" only in a warn line | registry shared/asset-classes.ts:266; setConstant :655 | candidates require base in cryptoSpotBases :444 (so base non-empty); no quote check (read :428-446,:612-620) | 6496e4b72 2026-08-17 P19-B-PERPFEED Step-4 r2: ... | N | naming metadata; no price/score |
| I9 | server/services/passive-archive/universe-loader.ts:664 | open interest | missing OI = 0, used to sort candidates | sort :669, log :676 | members re-sorted by name :670 | 35be745ac 2026-08-17 P19-B-PERPFEED Step-3 chunk 1: ... | N | OI order is discarded; membership unaffected |
| I10 | server/services/passive-archive/xstock-bar-availability.ts:667 | dedupe key | scanner false positive: constant | addAlert :652 | n/a | b7b421552 2026-11-05 B-XSTOCK-BAR-AVAILABILITY Step-9 R4: ... | N | identifier |
| I11 | server/services/pattern-recognizer.ts:399,:405 | swing index | scanner false positive: real loop index | detectABCD :409+ | n/a (read :378-407) | bd40aa666 2026-03-19 Batch 19F: Phase 14.5 completion ... | N | measured value |
| I12 | server/services/portfolio-aggregator.ts:75 | realizedPL | null P/L summed as 0 | context-refresh-coordinator.ts:459-477 builds cortexData and never stores or returns it | none; no reader (read :440-482; grep found no other caller) | cd5a077d2 2025-10-15 Add strategy analytics and portfolio performance aggregation | 3 | computed result is discarded |
| I13 | server/services/portfolio-aggregator.ts:131-168 | realizedPL curve/vol/Sharpe | same as I12 | same discarded object | same as I12 | cd5a077d2 2025-10-15 Add strategy analytics and portfolio performance aggregation | 3 | dead output |
| I14 | server/services/portfolio-anchor-service.ts:191 | anchor version | first anchor = 0+1 | insert portfolioState :194 | n/a | 3ac778d0c 2026-07-05 P19-B8.2 Step-3: ... | N | sequence number |
| I15 | server/services/price-cache.ts:616 | cached crypto price + volume24h | getCachedPrice returns the row at any age | signal-orchestrator.ts:2854-2865 -> smoother :2876 -> strategy/MCE price :2896,:2921 | none for age at :2854-2865 (only price>0 :2858); lastUpdatedAt is only a Kalman key :2876. Other consumers guard or record: engine :4299-4351 and orchestrator :691 go through selectTouchPrice; :3031,:3072, vts-runner :1789,:1823 are recorders | d414ed482 2025-12-22 Update system performance and cache hit rates (consumer line: 4b6b2fa9b 2026-03-07) | 1 | mark of unbounded age drives detection and regime |
| I16 | server/services/price-cache.ts:697 | refresh interval | 30 s if bucket missing; used as the age limit | getBatch :715 | age check :715; stale rows are not returned (result set only :718/:748) | 5effed499 2025-12-22 Improve price cache by adding batch retrieval functionality | N | a configured limit, not a measurement |
| I17 | server/services/price-cache.ts:819 | sidesWriter census | counts writers, ignores age | HEALTH line :390 | n/a | be5a79b7b 2026-12-02 B-SYMBOL-CLASS-IDENTITY G3a r2 (B): ... | N | log census |
| I18 | server/services/price-cache.ts:953 | sidesWriter carried | moves with the sides and their stamp (:947-955, comment :952 "`3n.l` OBJ-10: moves with the sides it names") | touch-price.ts:225-240 | stamp is sides stamp :225, never lastUpdatedAt | 77b171d90 2026-09-27 B-REST-SIDES-TO-CACHE Step 4 conditions met ... | N | provenance travels with value |
| I19 | server/services/price-cache.ts:1013 | sidesWriter carried | same rule for REST writer (:1011-1015) | touch-price.ts:225-240 | same | 69c9d8d1b 2026-09-27 B-REST-SIDES-TO-CACHE Step 3 (increment 2): ... | N | same |
| I20 | server/services/price-cache.ts:1068 | cached row | get() returns row | m5d-validation-service.ts:69-76 | the consumer reads lastUpdatedAt as latency :71 | d3935c422 2026-12-02 B-SYMBOL-CLASS-IDENTITY Step 3 P6b: ... | N | age is the measured quantity (aside: :75 returns 50 when no rows) |
| I21 | server/services/price-discontinuity-detector.ts:497 | symbol entry | test-only accessor (comment :487-489) | tests only | n/a | d8e0f5885 2026-05-17 B-NEW-42b: ... | N | test hook |
| I22 | server/services/rate-control.ts:224 | refill rate | 0 if bucket unknown | parity-gate.ts:67, system-health-monitor.ts:302 | n/a; default bucket names | 8f1911909 2025-10-15 Improve real-time trading simulation ... | N | config echo |
| I23 | server/services/reasoning-orchestrator.ts:444 | error text | label for non-Error throw | reasoningQueue update :441 | n/a | f9c0c061b 2025-10-17 Update system metrics and add reasoning orchestration service | N | message |
| I24 | server/services/reb-2-14-historical-test.ts:300-360 | candle index | scanner false positive: loop index (:291) | anomaly list; routes.ts:6623 | n/a | 42c4fe93d 2025-11-28 Add new endpoints for data integrity ... | N | measured |
| I25 | server/services/rtb-refresh-service.ts:495 | asset class | explicit "unknown" label (comment :446) | recordSideAgeAttempt, core/calculations/level-basis.ts:909 | labelled | d3935c422 2026-12-02 ...P6b | N | honest label |
| I26 | server/services/self-optimizer.ts:87-124 | latency/throughput/pass counts | missing = 0, divided by all rows | runOptimizationCycle (routes.ts:18855, autonomy-scheduler.ts:140) | none (read :72-140) | 54d694252 2025-10-17 Introduce autonomous system checks ... | N | cognitive-test stats, not a trading or calibration record |
| I27 | server/services/semantic-guardrail.ts:221 | word count | scanner false positive: counter | getStats :224 | n/a | 734694a4e 2025-10-15 Improve conversational understanding ... | N | counter |
| I28 | server/services/semantic-ingestion-task.ts:127 | strategy tag | "general" tag when none | semanticMemory insert :132 | none | 59eb2d199 2025-10-10 Add system for creating AI-powered text embeddings ... | N | AI memory tag, not trading |
| I29 | server/services/semantic-ingestion-task.ts:311 | calibration source tag | "system" tag when source empty (relabel) | semanticMemory insert :315 (sourceId kept :319) | none; original row reachable by sourceId | 59eb2d199 2025-10-10 (same) | N | tag only; source row retrievable |
| I30 | server/services/signal-orchestrator.ts:1909 | strategy | "unknown" fallback (:1884) | ablation input | applyPhasePreference throws on a missing weight key before the push :1901,:1914 | 9f82f401e 2026-04-29 B67.2 ... | N | unreachable as a record at this push |
| I31 | server/services/signal-orchestrator.ts:2127 | macro modifier (also dbs ?? 0 :2118-2119) | 1.0 when macro absent, unlabelled, into B68.5 counterfactual | factor-ablation-builders.ts:204-213 (b68_5 alternate) | none; :2116 does not test macro. Live side also defaults neutral 1.0 (market-context-engine.ts:1132-1134; its comment at :1130 covers a different method) | 24c887023 2026-05-01 B67.4 cheap-tier bundle ... | 2 | neutral default mirrors live, but the record cannot say macro was absent |
| I32 | server/services/signal-orchestrator.ts:2644 | match count | scanner false positive: counter | observeEntryGateEvaluation :2649 | n/a | 1deac6de4 2026-11-25 B-ENTRY-GATE implement increment D ... | N | counter |
| I33 | server/services/signal-orchestrator.ts:2767-2772 | pattern type/strength/metadata | same-cycle pattern values; "UNKNOWN" needs an empty pattern name (typed field) | hybrid-confluence-buffer.ts:44 -> orchestrator :2509-2532 | TTL 5 min and decay (buffer :52-63, orchestrator :2514) | bd40aa666 2026-03-19 Batch 19F ... | N | not a prior row (aside: timestamp is detection time, not bar time) |
| I34 | server/services/signal-orchestrator.ts:3719 | pattern name | "none" in a log | console.log | n/a | 67afdc1e0 2026-03-03 Update trading platform ... | N | log |
| I35 | server/services/signal-weight-optimizer.ts:114,:132 | signalType/actualOutcome | defaults in optimizer grouping | upsertSignalWeight :205 (routes.ts:16710) | filter correct!==null :93; nothing sets correct (updatePredictionOutcome has no caller; only writer trading-engine.ts:509 omits it and userId) | ede061422 2025-10-06 Improve automated trading strategy performance ... | 3 | input set can only be empty from current code (DB content NOT VERIFIED) |
| I36 | server/services/signal-weight-optimizer.ts:237 | weight | 1.0 is also the column default (shared/schema.ts:1404) | getWeightInsights -> routes.ts:16622 | display only | ede061422 2025-10-06 (same) | N | display |
| I37 | server/services/stocks.ts:185 | company name | name from search match, may fall back to searchResults[0] :181 | fallback quote; routes.ts:14127 | price null and note :186,:194 | d91355dee 2025-10-05 Improve stock data fetching ... | N | display name (aside: change/high/low = 0 :187-192; first-result name can be another ticker) |
| I38 | server/services/strategic-drive-service.ts:70 | total trades | missing = 0 | strategyDriveMetrics :66; dashboard routes.ts:5734-5858 | none | 1f1f21dfd 2025-10-30 Introduce strategic drive ... | N | display metrics; no trading reader found by grep |
| I39 | server/services/strategy-analytics.ts:102-129 | strategy/realizedPL | "Unknown"/0 defaults | context-refresh-coordinator.ts:458,:470 (discarded) | none; no reader | cd5a077d2 2025-10-15 Add strategy analytics and portfolio performance aggregation | 3 | dead output |
| I40 | server/services/strategy-analytics.ts:171 | realizedPL | null = 0 in Sharpe | same | none; no reader | cd5a077d2 2025-10-15 Add strategy analytics and portfolio performance aggregation | 3 | dead output |
| I41 | server/services/strategy-analytics.ts:204 | realizedPL | null = 0 in drawdown | same | none; no reader | cd5a077d2 2025-10-15 Add strategy analytics and portfolio performance aggregation | 3 | dead output |
| I42 | server/services/strategy-engine.ts:964 | bar vwap | absent bar vwap becomes 0 inside the slope | vwap_bounce gate :965-971; vwapSlope recorded :1005; callers signal-orchestrator.ts:3329, vts-runner.ts:1580 | only the CURRENT vwap is checked :961; history bars unchecked; toOHLCSeries yields undefined for absent/zero vwap (ohlc-bars.ts:76) | 30586d66f 2025-10-12 Add more trading strategies ... | 1 | a zero first bar makes slope Infinity/NaN and passes the trend filter |
| I43 | server/services/strategy-engine.ts:1189,:1208 | stored vwap/sma | null = 0 | strategy-engine.ts:1155,:1161, only caller trading-engine.ts:696 | price_data has no writer: savePriceData (storage.ts:2235) has no caller, so length 0 returns false :1186 | 5951a3195 2025-10-02 Add AI assistant ... | 3 | legacy engine reading an unwritten table |
| I44 | server/services/strategy-engine.ts:1248 | stored vwap | same | strategy-engine.ts:1173 | same | 5951a3195 2025-10-02 (same) | 3 | same |
| I45 | server/services/strategy-features.ts:148-150 | volume/bid/ask | missing = 0 (also hard-coded depthRatio 0.7 :156) | applyStrategyFeatures :295, which has no caller (strategy-engine.ts:7 imports only confirmMultiTimeframe) | none needed | 14ccfe2a0 2025-11-28 Restore DHMA strategy ... | 3 | no caller |
| I46 | server/services/strategy-filters.ts:202,:207 | swing index | scanner false positive: loop index | cluster code :211+ | n/a (aside: volume \|\| "0" :198) | 39eddba91 2025-10-12 Add specialized strategy filters ... | N | measured |
| I47 | server/services/strategy-sync.ts:94 | context id | scanner false positive: constant; row seeded enabled=false | upsertStrategySettings :93 | n/a | c6a2bc748 2025-10-16 Migrate strategy and portfolio data ... | N | identifier |
| I48 | server/services/trading-engine.ts:297 | error reason | label for non-Error | recordTradeEvent :294 | n/a | 639896d3d 2025-11-02 Improve system monitoring ... | N | message |
| I49 | server/services/trading-state-sync.ts:805 | settling constant | scanner false positive: passes a duration constant; flip time read :804 | isFlipSettled :38 | compares now - flippedAt :39 | 24cc9447e 2026-06-15 P19-B4b D5 ... | N | age is used |
| I50 | server/services/trailing-exit-controller.ts:319 | fail count | counter | log :323, status :604 | n/a | 01fa39912 2026-05-08 B79.TEC: Per-asset-class TEC configuration architecture (Phase 24) | N | counter |
| I51 | server/services/trailing-exit-controller.ts:486 | config expiry | sets TTL expiry; last-success stamped :490 | config cache | staleness ceiling :606 | 01fa39912 2026-05-08 B79.TEC: Per-asset-class TEC configuration architecture (Phase 24) | N | expiry bookkeeping |
| I52 | server/services/trailing-exit-controller.ts:604 | fail count | 0 = none recorded | diagnostic snapshot :609 | lastSuccess reported beside it :602-606 | 6a70b45c4 2026-05-17 B-NEW-40: ... | N | counter |
| I53 | server/services/trailing-exit-controller.ts:993 | trailing state | per-trade latch state, not a sampled price | vts-runner.ts:4031; TEC seed | n/a | 8ace0b859 2026-05-13 BATCH_80 Phase 1: TEC per-trade keying ... | N | state has no expiry by nature |
| I54 | server/services/trailing-exit-controller.ts:1052,:1065 | tradeMode/ladderRung | market-closed branch returns PROTECT_GAINS / 0 when no state exists | tec-evaluator.ts:548 -> vts-runner.ts:4294-4295 writes ladderRungsHit | priceLevelChecksDeferred true :1064; state reloaded at boot (index.ts:320-327); whether VTS/engine reach this branch with a closed market and no state: NOT VERIFIED | 260cc8cc5 2026-05-07 B79 Step 3 - xstock_spot scaffolding ... | N | edge case only; not shown reachable (open item) |
| I55 | server/services/trailing-exit-controller.ts:1399-1400 | fail count / staleness | -1 = never succeeded (:1515-1516) | TEC bootstrap status accessor :1403 | distinct sentinel | 01fa39912 2026-05-08 B79.TEC: Per-asset-class TEC configuration architecture (Phase 24) | N | labelled sentinel |
| I56 | server/services/trailing-exit-controller.ts:1522-1555 | same | same | tecBootstrap status :1518-1557 | sentinel plus ready flag | 01fa39912 2026-05-08 B79.TEC: Per-asset-class TEC configuration architecture (Phase 24) | N | labelled sentinel |
| I57 | server/services/trailing-exit-controller.ts:1619 | trailing state | stop comparison against latched stop | shouldClosePosition :1635 | discontinuity gate :1626; state does not age | 37041af27 2026-01-01 Implement adaptive trailing exit strategy ... | N | not a provenance loss |
| I58 | server/services/trailing-exit-controller.ts:1646,:1654 | symbol | "UNKNOWN" in a log, guarded by has() :1645 | console.log :1653 | n/a | 8ace0b859 2026-05-13 BATCH_80 Phase 1 ... | N | log |
| I59 | server/services/training-audit-service.ts:106 | training session | in-memory session | recordEpoch :109-129 | n/a | 28c5acd38 2025-12-28 Add training loop validation ... | N | no age question |
| I60 | server/services/training-audit-service.ts:140 | training session | same | recordModelChecksum :144 | n/a | 28c5acd38 (same) | N | same (aside: :162 fabricates a checksum from Date.now() when the model file is unreadable) |
| I61 | server/services/training-audit-service.ts:201-202 | epoch/sample count | 0 when no session | getStatus :198 | lastRetrain null beside it :199 | 28c5acd38 (same) | N | status display |
| I62 | server/services/unified-core.ts:433 | emotional state | missing = "stable" | coherence score :444; unifiedCore (routes.ts:20081, autonomy-controller.ts:1181) | none | 456f80872 2025-10-18 Add unified cognitive core ... | N | AI self-score; no trading reader found by grep |
| I63 | server/services/unified-core.ts:487 | performance delta | missing = 0 | memory score :492 | none | 456f80872 (same) | N | same |
| I64 | server/services/vts-rail-reporting.ts:144,:147 | alert row id | scanner false positive: Map of string ids | mergeAlertMetadata :146 | n/a | 7977b2d01 2026-10-16 B-XSTOCK-BID-TRIGGER-RELAND Step-3 ... | N | no time on the value |

##### OUTCOME 1 CANDIDATES

**I15 - crypto quant-lane price has no age check.**
- Site: `server/services/price-cache.ts:615-617` (`getCachedPrice` returns the row at any age).
- Consumer: `server/services/signal-orchestrator.ts:2854-2856` takes `price` and `volume24h`; the only guard is price != 0 (:2858).
- Flow: `:2876` smoother (`lastUpdatedAt` is used only as its update key) -> `:2896` `currentPrice` -> `:2921` `mce.computeContext` (indicators, regime, detector inputs).
- Missing guard: I read :2836-2935 and grepped the file for `lastUpdatedAt|maxAge|stale` between :2850 and :3200; no age test on this row.
- Limit on the claim: crypto level prices are later rebuilt from an age-bounded touch read (`:691-700`), so the exposure is which strategies fire and the indicator/regime inputs, not the booked entry. How old rows get in practice: NOT VERIFIED (bucket refresh is nominally 30 s; a failed or missed refresh keeps the old row).
- Related: a row first created by the WebSocket writer carries `volume24h = 0` (`price-cache.ts:940`, `existing?.volume24h ?? 0`), which reaches the same `currentVolume`.
- Also: `routes/vts-audit.ts:91-99` feeds the same unaged price to `vtsService.updateMarketPrice` (downstream use NOT VERIFIED).

**I42 - missing bar VWAP read as 0 defeats the vwap_bounce trend filter.**
- Site: `server/services/strategy-engine.ts:964` `parseFloat(p.vwap || '0')`.
- Source: `server/services/ohlc-bars.ts:76` gives `vwap: undefined` when the bar's vwap is absent or zero.
- Guard present: `:961` checks only the current indicator vwap, not the history bars.
- Decision: `:965` slope = (last - first) / first. First = 0 and last > 0 gives Infinity; both 0 gives NaN. `:967` `vwapSlope < minVWAPSlope` is false in both cases, so the filter passes. (Last = 0 with first > 0 gives -1 and rejects.)
- Record: the value is stored as `vwapSlope` (`:1005`). Lookback is DB `vwap_slope_lookback` (seeded 10). Callers: active `signal-orchestrator.ts:3329`, VTS `vts-runner.ts:1580`.
- How often a lookback window starts on a zero-vwap bar: NOT VERIFIED (hypothesis: zero-trade hours on thin pairs).

SITES NOT READ: none. Open NOT VERIFIED items: I54 reachability, I35 database content, I15 and I42 frequency. Provenance for multi-line sites is the `git log -S` first hit on one representative line.

## List J (43 sites, J1-J38 and the (h) leads JH1-JH5)

#### P2b part J: 43 sites (J1-J38, JH1-JH5). Outcomes: 1 = 2 (JH1, JH4); 2 = 0; 3 = 0; N = 41

Code read in the working tree at HEAD 7dc6e6ed3 (`git diff --name-status 6c5527cc1 -- server shared` lists 6 ADDED files only, five under server/scripts/w20c and one test; no cited file differs). Provenance = first line of `git log -S"<text>" --reverse --format="%h %ad %s" --date=short -- <file>`.
Short names: VR = server/services/vts-runner.ts, VS = server/services/vts-service.ts, RR = server/services/vts-rail-reporting.ts, XC = server/utils/export-csv.ts, LPA = server/services/live-pricing-adapter.ts.

| site | path:line | value | mechanism found | consumer(s) | consumer guard | provenance | outcome | reason |
|---|---|---|---|---|---|---|---|---|
| J1 | RR:191 | dedupe_key | false positive: a key constant | addAlert RR:184 | n/a | 7977b2d01 2026-10-16 B-XSTOCK-BID-TRIGGER-RELAND Step-3 | N | not a data value |
| J2 | RR:233 | memberRecord.get | false positive: map holds alert record ids (strings), no time | RR:236 tombstone | n/a | 7977b2d01 (same) | N | no timestamped value |
| J3 | RR:368 | dedupe_key | false positive: key constant | addAlert RR:362 | n/a | 7977b2d01 | N | not a data value |
| J4 | VR:502-560 | rolling-24h eval counters ?? 0 | sums snapshots; a snapshot lacking a field adds 0 | routes/vts.ts:1500 diagnostics | none needed (read VR:452-580) | ccbb2fc3c 2026-04-04 Batch 51 | N | counters |
| J5 | VR:1115 | shadowOpenBySignal.get | false positive: map<string,string> of trade ids (VR:984) | VR:1116 dedupe | n/a | f3cbe2d14 2026-06-25 reorg-B4 | N | no timestamp |
| J6 | VR:2796 | patternStrength | detectedPattern is this evaluation's own detection, not a prior row; undefined when none | VR:6309 (J21) | n/a | 95559d03b 2026-01-10 | N | false positive on "prior row" |
| J7 | VR:3096,3103 | macroModifier ?? 1.0 | neutral modifier when macro context is null, into the b68_5 counterfactual stash | factor-ablation-builders.ts:204-212 | none at the site; MCE classification uses the same identity default (market-context-engine.ts:1132-1142; 1357-1360 other class) | 24c887023 2026-05-01 B67.4 cheap-tier bundle | N | counterfactual mirrors the value the real path uses when macro is absent (the row itself does not mark it absent) |
| J8 | VR:3899-3914 | identity fields into never-filled record | copies the trade's own identity; droppedAt is the drop instant | VS:684-735 persistNeverFilledRecord (countsInAggregates:false, no `signal`, so VS:519 drops it from history) | typed exclusion | 40b438847 2026-10-15 B-CLASS-LEG-FILL-MODE | N | identity, not time-varying |
| J9 | VR:3951 | trade.dollarValue | false positive: the order's notional fixed at placement, used as size-test notional; the quote row is gated (VR:3946-3949) | vtsXstockSideSize | ask selected by selectVtsXstockEntryAsk VR:3946 | e01d63329 2026-10-17 B-XSTOCK-BID-TRIGGER-RELAND increment B | N | not an observation |
| J10 | VR:3986-4000 | identity fields | as J8 | VS:684-735 | as J8 | b48aef51f 2026-07-02 P19-B7.2c Step-3 (from the log line at VR:4002) | N | identity |
| J11 | VR:4042 | ladderRungsHit ?? 0 | TEC rehydrate seed, used only when no engine state (VR:4035-4036); engine state is persisted and reloaded (trade-safety.ts:1027-1048, index.ts:362-363) | trailing-exit-controller.ts:925-942 | existingTecState check VR:4036 | 8ace0b859 2026-05-13 BATCH_80 Phase 1 | N | fallback only. Note: vts_open_trades context is not updated with rung/mode (grep of UPDATE vts_open_trades in vts-trade-persistence.ts:252-342), so if the state file were lost the seed would be 0/TARGET |
| J12 | VR:4403 | _vtsLastRefusal.get | string reason; set on refusal (VR:4173), not cleared on a later decided tick, so it can be old | RR:377-388 alert text/metadata "last refusal reason" | none (read VR:4173, 4381, 4403-4404) | 7cb8e79eb 2026-10-16 increment (4a) r2 | N | alert text only, worded "last" |
| J13 | VR:4580 | ladderRungsHit ?? 0 | written back from engine every evaluated tick (VR:4294-4295) | VS persistRealPriceTrade -> VS:1025 | writeback VR:4294 | 37beb18c6 2026-04-25 B65.4 | N | 0 is the true count when never latched |
| J14 | VR:4769 | shadowOpenBySignal.get | as J5 | VR:4769 delete | n/a | f3cbe2d14 | N | false positive |
| J15 | VR:4918 | ladderRung ?? 0 | shadow-lane seed only when no engine state (VR:4915-4916) | evaluateTECExit VR:4923 | VR:4916 | 8ace0b859 | N | as J11 |
| J16 | VR:4994 | _vtsShadowLastRefusal.get | as J12 | RR:405-420 count row metadata | none | 7cb8e79eb | N | count row/alert metadata only |
| J17 | VR:5060-5063 | signalType/sourcePool/pool defaults | getOpenVirtualTradesStatus display list | status reader (callers not traced, NOT VERIFIED) | none | e0b51b437 2026-03-19 (signalType line) | N | display |
| J18 | VR:5471 | openVirtualTrades.get | reads the just-built chosen leg; identity fields only | planTwin VR:5481 | absent check VR:5472 | 127c6d845 2026-07-03 P19-B7.2d | N | same-call record |
| J19 | VR:5568,5587 | '?' in log; lastSetupHash.get | log placeholder; hash string compare | VR:5589 suppression | entries pruned VR:1375-1379 | 914a25e05 2026-05-11 B79.0m.b (5587) | N | not a market value (see Incidental) |
| J20 | VR:5996 | sourcePool ?? 'quant' | log line | console | n/a | e0b51b437 2026-03-19 | N | log |
| J21 | VR:6298,6309 | symbol; strength ?? 0.5 | 0.5 when the VTS signal carried no detected strength; buffered | hybridConfidence VR:6337 -> only totalFinalScore/log (VR:6372-6374); not put on the hybrid record (VR:6340-6367) | none | 5c388acbd 2026-07-25 #558 A0 FIX (6309) | N | reaches a cycle average and log only |
| J22 | VR:6432 | sourcePool ?? 'quant' | DI distribution log | console | n/a | bf2919921 2026-03-23 Batch 21 (from the log tag) | N | log |
| J23 | VR:6964,6984 | sourcePool "unknown"; '+' prefix | open-trades UI row; honest placeholder; sign formatting | ML page | n/a | f342fbafa 2026-03-27 (6964) | N | display; '+' is a false positive |
| J24 | VR:7010,7016,7018 | '+' prefix; expectedEdge ?? 0; signalType ?? 'QUANT' | display rankingScore computed from defaults | open-trades UI | none | f5aef6aa1 2026-01-21 (7010); 25c9991e0 2026-04-03 (rankingScore) | N | display. Adjacent, unlisted: VR:7022 shows predictiveConfidence under `expectedEdge` when edge is absent (display) |
| J25 | VS:413 | netProfit \|\| 0 | getRecentTrades; history filtered to records with signal.source='vts' (VS:519), so never-filled/twin records are excluded; priced closes always carry netProfit (VS:974) | ml-calibration.ts:114 -> logRecommendations only (VS:378-383) | VS:519 | b141cbfdf 2026-01-04 | N | no null reaches it on the paths read; output is logged |
| J26 | VS:451 | strategy \|\| 'unknown' | calibration grouping; filter requires netProfit defined (VS:447) | calibration.ts group fit | VS:447 | a2fc5db33 2025-12-27 | N | labelled unknown |
| J27 | VS:479-495 | stats defaults | in-memory closedTrades aggregates; 0 when no trades (unreachable per-group) | routes/vts.ts:131, calibration_report_service.ts:59, VR:6619 | n/a | a2fc5db33 (winRate line) | N | report/display |
| J28 | VS:535-548 | netProfit/grossProfit \|\| 0 | getStats over closedTrades | status/export | n/a | c6858658d 2025-12-26 | N | display |
| J29 | VS:657 | netProfit \|\| 0 | volatility index | getLearningParams VS:639 -> routes/vts-audit.ts:50 | n/a | 6a59dd3ec 2025-12-28 | N | display |
| J30 | vts-trade-persistence.ts:514 | epoch ?? 0, source ?? 'vts' | bootstrap of in-memory records; comment VTS-persistence :511-512: "a record with none is honestly unstamped (0), never stamped with today's epoch" | insertOpenTrade | epoch 0 is the unstamped marker | ecd3f720c 2026-12-07 B-EPOCH-PARITY-FENCE | N | deliberate, identifiable |
| J31 | startup/calibration-epoch-ledger-check.ts:90,102 | duplicate counters | false positive: counting | break report | n/a | 3f6c7a67f 2026-12-07 (102) | N | counter |
| J32 | utils/calibration.ts:260,278 | 'unknown' key; sampleCount | group size of this fit, stamped with fit time | saveFullCalibration | n/a | a2fc5db33 2025-12-27 | N | false positive (current count). Note: the fit's data window is not recorded; groups with n<10 or zero variance get DEFAULT coefficients (calibration.ts:58-59,78-79) under a fresh timestamp |
| J33 | XC:216-220 | never-filled row defaults | display/CSV passthrough of never-filled records | routes/vts.ts:970,998,1096 | /analytics excludes them (routes/vts.ts:999-1003) | 7fab93069 2026-05-04 B69.1 (216); b48aef51f (220) | N | display |
| J34 | XC:314-323 | 'UNKNOWN' / 'crypto_spot' defaults | closed-trades display/CSV/analytics; comment at 315-316 "pre-B69 truth" | same routes | none | f5aef6aa1 2026-01-21 (314) | N | display. 'crypto_spot' is a relabel on any old record without assetClass (VS:996-1005 comment records xStock rows mislabelled before B-NEW-26) |
| J35 | XC:361,379 | expectedEdge ?? 0; rungs 0 | display/CSV | same routes | none | 89f8bcb0c 2026-04-01 Batch 45 (361) | N | display |
| J36 | XC:408 | countsInAggregates | derived from the typed mtTwin tag | routes/vts.ts:999-1001 | typed | b48aef51f | N | false positive |
| J37 | utils/strategyWeights.ts:113-137 | beta, stdError \|\| 0 | weights from the calibration file; its timestamp is not checked; stdError 0 (absent or degenerate fit) scores as best | getWeightSync -> signal-orchestrator.ts:1570-1572 -> metadata.strategyWeight/exposureBias 1736-1737 -> routes.ts:4737 display | none for age (read strategyWeights.ts:77-160) | d7d8f6b00 2025-12-27 | N | stored as metadata/display; no gate or rank reader found (grep of server for strategyWeight/exposureBias) |
| J38 | shared/asset-names.ts:301 | name overlay get | false positive: asset display names | UI | n/a | f0cee92e7 2026-06-15 B-NAMES | N | not a market value |
| JH1 | VR:3369 | sourcePool 'quant-trend' | cold-start fallback overwrites every pool survivor's sourcePool | VR:5636, VR:1765/2318/2354, persisted VR:2662, 4511, 4600 | none (read VR:3350-3378) | 93eb49724 2026-03-27 "family-qualified tagging for quant strategies" | 1 | see below |
| JH2 | routes/vts.ts:221 | spread \|\| '0.001500' | fallback only when spread is undefined. Real-price records carry a constant spread:0 (VS:926), which exports as "0.000000" under the "Slippage" header | CSV download; grep found no other reader of signal.spread | none | 57175efd4 2025-12-27 (line); b1f9fcf5f 2026-01-19 (`spread: 0,`) | N | export only; both numbers are unmarked non-measurements |
| JH3 | routes.ts:727, 745 | frictionScore 50 | placeholder benchmark rows (source 'placeholder'); 745 also defaults any telemetry row lacking a score | client top-batch.tsx:365-367, benchmark-list.tsx:227 | none on the score itself | 812200efe 2026-01-14 (727); 7b733420f 2026-01-13 (745) | N | display only; shows as a measured-looking 50 |
| JH4 | LPA:1357-1365 | entry price as price | seed stored as 'entry_seed' with observedAt = now; a later failed or skipped REST read re-caches it as 'last_known_good' | flatten and stop-time reconcile | exit loop rejects it (active-execution-engine.ts:4019); flatten/reconcile do not | eff82572e 2025-12-06 | 1 | see below |
| JH5 | rtb-refresh-service.ts:523 | ask map key without class | key is mode:symbol:strategy | ready_to_buy_service.ts:1250 | upsert conflict target (mode,symbol,strategy), storage.ts:5049; unique index drizzle/migrations/2026-04-22-initial-schema.sql:16425 | 40306a0a0 2026-10-12 B-RTB-REFRESH-LIVE-PRICE | N | two classes cannot both hold a row, so the map cannot collide. The class-less identity itself is open #1006 (schema.ts:2370 / snapshot disagreement; live index NOT VERIFIED here) |

##### OUTCOME 1 CANDIDATES

###### JH4: entry price becomes a "last known good" price
1. Write: active-execution-engine.ts:9036 calls seedLastKnownGoodPrice(symbol, class, actualEntryPrice). LPA:1357-1370 caches it: source/producer 'entry_seed', observedAt = Date.now() (no venue observation took place). Skipped only if a non-mock, non-seed row under 60 s old exists (LPA:1348-1355).
2. Relabel: when a later read finds the cache past its freshness window and no new venue price arrives (crypto: Kraken REST fails, LPA:759-775; xStock: REST is skipped by design, LPA:698-713), the quote is returned as source 'last_known_good' with the seed's price and observedAt, and fetchPrice writes it back into the cache (LPA:631-669) under producer last_known_good_all_apis_failed or xstock_rest_gate_reserve. 'entry_seed' is gone. The last-resort return LPA:1526-1539 relabels the same way without writing.
3. Guard present: exit evaluation rejects both sources (active-execution-engine.ts:4003-4030).
4. Guard missing: active-portfolio-manager.ts:314-320 (resolveFlattenPrice) and active-engine-service.ts:448-470 (stop-time close of a record with no position) accept any source except 'no_reliable_price'. Both state the price is never the entry price (active-portfolio-manager.ts:366-376; active-engine-service.ts ~434-442).
5. Decision/record: reconcile books it as the exit reference (active-engine-service.ts ~523-540: referenceFillPrice, realized net P/L, closed row; comment says stamped synthetic_reference and outside learning capture). Flatten passes it to forceClosePosition with its provenance (active-portfolio-manager.ts ~460); per its comment the price decides the fill only on a cold book (booked minus penalty, synthetic_reference, fenced from learning), otherwise it is the slippage reference.
Bounds: only when no venue price has replaced the seed since the open. Not reaching learning (per the comments; the fence itself not traced beyond active-execution-engine.ts:6321). Reaching: the closed trade row, realized P/L and the slippage reference, labelled as an observed re-serve. Whether this has happened on staging: NOT VERIFIED.

###### JH1: cold-start fallback overwrites the pool's family tag
1. VR:3352-3377: when the FX5 scan batch is under 10 and the paper active pool holds 10 or more, each pair is rebuilt with sourcePool: 'quant-trend'; the survivor's own p.sourcePool is discarded. Pool entries carry one (active-filter-pool.ts:381, "honor caller-supplied sourcePool", itself defaulting to 'quant-trend').
2. Consumers: isQuantPool routing VR:5636; strong-trend lane geometry and lane arbitration VR:1765, 2318, 2354 (a 'quant-strong_trend' survivor loses them); the value is persisted on the VTS trade (VR:2662), closed archive (VR:4511) and closed-trade record (VR:4600).
3. Guard: none; only a console warning (VR:3375). No field marks the tag as defaulted. Family eligibility is separate (vtsSymbolFamilies from the scanner diagnostics), so eligibility gating is not driven by this value.
4. Arguable as outcome 2: the warning says it is a deliberate "cold-start default". Graded 1 because a real tag exists and is replaced, and the default is recorded as though it were the pair's family.
Frequency on staging: NOT VERIFIED (the comment at VR:3297-3298 says the active pool is empty during passive learning).

##### Incidental (not provenance loss; seen while reading)
- xStock setup-hash suppression is keyed `class:symbol:strategy` (VR:5413-5414, 5586), but pruneReentryMaps deletes any hash whose key is not in recentCloses (VR:1375-1379), and the recentCloses lookup at VR:2331 uses `symbol:strategy`. Hypothesis: xStock hashes are dropped at the next cycle prune. The recentCloses writers were not read.
- VS:400 concatenates log history with this.closedTrades, which logTrade has also written to today's file (VS:1067), so getRecentTrades can count a trade twice.

SITES NOT READ: none. Limits: J17's callers and the client renderers were not traced beyond what is cited; provenance for some rows was taken from a distinctive neighbouring line (noted or evident in the row).

## RS — random sample of 60 of the 217 residual hits (seed 124)

| # | value | where it goes (path:line) | verdict |
|---|---|---|---|
| RS1 | snapCount of xStock liveness window | price-liveness.ts:174 -> assessPriceLiveness :196-211 -> fill gate active-execution-engine.ts:8087-8093 (blocks open; reason/kind to openFailed and refusal). count(*) always returns a row, so the 0 is unreachable in practice and fail-closed | MISCLASSIFIED |
| RS2 | failedDI count | filter-diagnostics response, routes.ts:7373-7385 | correct |
| RS3 | zero-run counter | db-pool-alerts.ts:487-489, clears an alert | correct |
| RS4 | alert dedupe key | book-state-ring-store.ts:368 addAlert | correct |
| RS5 | audit-log domain count | awareness-core.ts:418-443, awareness state/log mission focus | correct |
| RS6 | summary text | reasoning-orchestrator.ts:93-95 plan summary string | correct |
| RS7 | row.mode label | dump-settings-registry.ts:114 markdown | correct |
| RS8 | reason text | generate-phase30-fx4-6-report.ts:35 markdown | correct |
| RS9 | realizedPL | metrics-core.ts:215-251 drawdown/Sharpe KPIs; routes.ts:547 getCachedOrCompute (metrics/display) | correct |
| RS10 | alert dedupe key | correlation-skip-recorder.ts:128 | correct |
| RS11 | realizedPL sort key | daily-brief.ts:251-270 top winners/losers, narrative | correct |
| RS12 | alert dedupe key | unhandled-rejection-backstop.ts:140 | correct |
| RS13 | totalProfitUSD | strategy_drive_metrics insert strategic-drive-service.ts:66-75; summary read only by routes.ts:5734-5857 | correct |
| RS14 | realizedPL sort key | daily-brief.ts:247-249 | correct |
| RS15 | alert reason | cron-occurrence-runner.ts:1081-1089 decision alert | correct |
| RS16 | alert counter | mode-registry.ts:140-143 (no caller of incrementAlertCount found); routes.ts:563 status | correct |
| RS17 | shadow summary count | routes.ts:2668 response | correct |
| RS18 | avgDI | m5d-validation-service.ts:264 markdown report | correct |
| RS19 | system_count | routes.ts:15757 response | correct |
| RS20 | expectedReturn of RTB signals | validation-session-service.ts:217-235 console stats only | correct |
| RS21 | alert dedupe key | factor-ablation-emitter.ts:222 | correct |
| RS22 | cached username->userId | system-user-cache.ts:22; imported at routes.ts:258 but no SystemUserCache. call found | correct |
| RS23 | TCL state (isActive) | tcl_watchdog.ts:72 getState -> isActive :251-253 -> gates promotion, active-execution-engine.ts:1938-1939 and :7064-7069. The missing expiry is a latch by design; the value still reaches a trading decision | MISCLASSIFIED |
| RS24 | netProfitPercent string | export-csv.ts:358 -> routes/vts.ts:970,998,1096 API/CSV; vts-telemetry.ts:150 reads its own JSON files, not this function | correct |
| RS25 | avgRMultiple | strategic-drive-service.ts:72, same path as RS13 | correct |
| RS26 | realizedPL sort key | daily-brief.ts:247-249 | correct |
| RS27 | engine instance handle | mode-registry.ts:67; users routes.ts:6896,13551 (diagnostics) and trading-state-sync.ts:177-190 (resets stale isEngineActive flag) | correct* |
| RS28 | requiresApproval default true | routes.ts:15259-15267 upsert; only reader found is the config GET routes.ts:15225 | correct |
| RS29 | avgRMultiple | strategic-drive-service.ts:61-64 drive score -> strategy_drive_metrics, display only | correct |
| RS30 | exclusion reason count | diagnostic-11.4G-2.ts:164 script | correct |
| RS31 | realizedPL | routes.ts:16207 strategy metrics response | correct |
| RS32 | realizedPL | command-router.ts:402 chat response | correct |
| RS33 | cycles_evaluated | routes.ts:2666 response | correct |
| RS34 | realizedPL | daily-brief.ts:44-57 brief win rate | correct |
| RS35 | hitRate | strategic-drive-service.ts:71, display-only table | correct |
| RS36 | alert dedupe key | db-boot-wait.ts:139 | correct |
| RS37 | changedBy label | routes.ts:3735 system_context audit field | correct |
| RS38 | plan completionPercent | awareness-core.ts:134-215 awareness state/log | correct |
| RS39 | netProfit | routes/vts.ts:272 export summary | correct |
| RS40 | count | routes.ts:15751 response | correct |
| RS41 | realizedPL | routes.ts:16285 strategy details response | correct |
| RS42 | changedBy label | routes.ts:3837 system_context audit field | correct |
| RS43 | hitRate | strategic-drive-service.ts:61-64, display-only table | correct |
| RS44 | row.total | routes.ts:7805 diagnostics response | correct |
| RS45 | pattern_count | routes/vts.ts:1552 diagnostics response | correct |
| RS46 | avgGSI | m5d-validation-service.ts:265 markdown | correct |
| RS47 | realizedPL | routes.ts /trading/activity response (~17202-17240) | correct |
| RS48 | total_count | routes.ts:15755 response | correct |
| RS49 | emotionalState count | adaptive-objective-engine.ts:127-170 recommendations; no external caller of the analysis found (unified-core.ts:81 calls getCurrentProfile only) | correct |
| RS50 | event loop lag | system-health.ts:104 -> routes/health.ts:249 | correct |
| RS51 | portfolio value point | routes.ts:4538 chart response | correct |
| RS52 | realizedPL | routes.ts:17029 goals AI prompt, advice to user | correct |
| RS53 | realizedPL | routes.ts /trading/activity response | correct |
| RS54 | proposal lookup | cross-domain-reasoning.ts:343 reject/delete | correct |
| RS55 | segment count | b75-cold-bind.ts:236 report | correct |
| RS56 | realizedPL | routes.ts /trading/activity response | correct |
| RS57 | realizedPL | routes.ts /trading/activity response | correct |
| RS58 | command count | command-logger.ts:207 stats | correct |
| RS59 | coeffs.stdError as drift sigma | drift-detector.ts:134 -> drift score; history/event log files, routes health.ts:361, vts.ts:438; recalibration is a logged no-op. Borderline: it is a calibration-monitoring record | correct* |
| RS60 | realizedPLR | routes.ts:21395 CSV export | correct |

Result: 2 of 60 misclassified
NOT READ: none

Method notes: consumers were traced one or two hops by grep over server/ and shared/ (tests excluded); "no caller found" is a search result, not proof of absence. Short paths are under server/.

## List K — 52 residual hits

#### Residual list K — 52 hits, read at 6c5527cc1

Verdict is the RS question: does the value reach a trading decision, trade record, or calibration/learning record.

| # | value | where it goes (server/…) | verdict |
|---|---|---|---|
| K1 | ring alert dedupe_key | system-alert row, asset_classes/xstock_spot/book-state-ring-monitor.ts:82-99 | correct |
| K2 | move_count ?? 0 | price-liveness.ts:175 -> assessPriceLiveness :203 -> open gate services/active-execution-engine.ts:8087-8093 | MISCLASSIFIED (outcome N) |
| K3 | obs ?? 0 | sigma-rate.ts:119 -> resolveSigmaRate :213 -> sigma cache -> staleness ceiling in exit monitor, active-execution-engine.ts:3546-3556 | MISCLASSIFIED (outcome N) |
| K4 | status 'unknown' | audit markdown report, audit/generate-phase30-fx4-6-report.ts:70-79 | correct |
| K5 | acc[status] 0 | same report, counter | correct |
| K6 | adj.impact 0 | core/logging/predictive-adjustments.ts:327-340 getAdjustmentsSummary -> only routes/vts-predictive-adjustments.ts:104 | correct |
| K7 | alert category | db-pool-alerts.ts:751 -> system alert | correct |
| K8 | row.total '0' | diagnostics/expert-insights-metrics.ts:173,194 -> metrics/health (routes.ts:15385, 15415; same file :244) | correct |
| K9 | row.successes '0' | same | correct |
| K10 | promoted_was_best 0 | routes.ts:2667 shadow-pool diagnostics response | correct |
| K11 | changedBy 'unknown' | routes.ts:3598 system_context audit label | correct |
| K12 | portfolio value at start (50000 fallback upstream) | routes.ts:4447 /portfolio/history response | correct |
| K13 | currentValue | routes.ts:4456 same response | correct |
| K14 | currentValue | routes.ts:4465 same response | correct |
| K15 | portfolioValueAtStart (|| 50000, :4485) | routes.ts:4530 /portfolio/value-history response | correct |
| K16 | currentValue | routes.ts:4546 same response | correct |
| K17 | failedCorr 0 | routes.ts:7377 filter-diagnostics response | correct |
| K18 | passed 0 | routes.ts:7378 same | correct |
| K19 | evaluated 0 | routes.ts:7379 same | correct |
| K20 | survivors 0 | routes.ts:7382 same | correct |
| K21 | passed 0 | routes.ts:7382 same | correct |
| K22 | coingecko_pct 0 | routes.ts:8236 universe health response | correct |
| K23 | kraken_ws_pct 0 | routes.ts:8237 same | correct |
| K24 | finnhub_pct 0 | routes.ts:8238 same | correct |
| K25 | pos.side 'buy' | routes.ts:11947 distance-to-TP/SL dollars in GET /active-engine/active-trades | correct |
| K26 | maxImpactThreshold '50.00' | routes.ts:15265 upsertExecutionConfig; only reader found is list route routes.ts:15225 | correct |
| K27 | intraday count 0 | routes.ts:15743 cross-check response | correct |
| K28 | lessons count 0 | routes.ts:15747 same | correct |
| K29 | user_count 0 | routes.ts:15756 same | correct |
| K30-K32 | realizedPL '0' | routes.ts:15837-15841 performance-snapshot response (:15899) | correct |
| K33-K36 | realizedPL / PLR '0' | routes.ts:16117-16149 /metrics/strategies response; client widget | correct |
| K37 | status label | routes.ts:16165 same response | correct |
| K38-K40 | realizedPL / PLR '0' | routes.ts:16204-16232 /paper/metrics/strategies response | correct |
| K41 | status label | routes.ts:16248 same | correct |
| K42-K43 | realizedPL / PLR '0' | routes.ts:16287-16289 strategy details response | correct |
| K44 | runningPL | routes.ts:16332 equity curve in same response | correct |
| K45 | realizedPL '0' | routes.ts:17032->17040 LLM goal prompt; result saved as goal-analysis record :17081; /goals/apply config write calls storage.updateTradingSettings (:17153), which is commented out (storage.ts:999-1005) | correct |
| K46-K47 | realizedPL '0' | routes.ts:17204-17205 /trading/activity response | correct |
| K48 | realizedPL '0' | routes.ts:17274 /trading/averages response | correct |
| K49-K52 | realizedPL '0' | routes.ts:17354-17358 /trading/results response (:17396) | correct |

##### Evidence chains for the misclassified hits

K2: price-liveness.ts:175 (`Number(r?.move_count ?? 0)`) -> :180 moveCount -> assessPriceLiveness :203 `stats.moveCount < config.minMoves` -> evaluateXstockPriceLiveness :232-241 -> active-execution-engine.ts:8087-8093 blocks the xStock open (`opened: false, stage: 'LIVENESS_GATE'`) and records open-failed (:8091).
Guard: the default direction is fail-closed (0 moves blocks, price-liveness.ts:203-205); query errors and timeouts block (:233-239). The SQL is a bare aggregate (`count(*)`, :160-164), so it returns one row with a non-null count and the `?? 0` is not reachable on a successful query (inference from SQL semantics, not run).
Outcome N. Provenance: 2398702e8 2026-06-26 "P19-B6.6 Step-3: xStock price-discovery-liveness fill gate (#236)".

K3: sigma-rate.ts:119 (`Number(r?.obs ?? 0)`) -> :130 observations -> sigma-rate-cache.ts:133-137 resolveSigmaRate (sigma-rate.ts:213-219) -> cache -> active-execution-engine.ts:3546-3555 computeStalenessCeiling (exit-monitor mark staleness); also rtb-retirement-ask.ts:66 and vts-xs-select.ts:61 read the same cache.
Guard: 0 observations cannot earn 'self' (sigma-rate.ts:213); falls to class-wide, labelled source 'classwide' (:217), or null, which the comment at active-execution-engine.ts:3545 says lands on the floor. Bare aggregate (:102-106), so the default is not reachable on a successful query (inference).
Outcome N. Provenance: e48a623da 2026-07-22 "P19-B8.5e Step-3: risk-derived per-symbol mark-staleness ceiling (#548)".

Result: 2 of 52 misclassified (both outcome N; no outcome-1 candidates).
NOT READ: none.

##### Limits
- Server-side consumers were searched by git grep over server/ and shared/ (tests excluded) and client/src where noted; callers outside the repo were not checked.
- K12-K16, K30-K52: judged by the route body ending in a JSON response; client rendering was not read.
- Incidental, not a provenance item: /goals/apply (routes.ts:17153) calls a method that storage.ts has commented out, so a non-empty configChanges would throw after goals were saved (read only, not run).

## List L — 52 residual hits

#### Residual list L results (code at 6c5527cc1)

| # | value | where it goes | verdict |
|---|---|---|---|
| L1 | `realizedPL\|\|'0'` | server/routes.ts:17366 -> avgReturnPercent -> res.json 17396-17401 (GET /trading/results), display | correct |
| L2 | `realizedPL\|\|'0'` | server/routes.ts:17432 calculateEarnings -> res.json 17465-17475 (GET /earnings/summary; client earnings-widget.tsx:34) | correct |
| L3 | `realizedPL\|\|'0'` | server/routes.ts:17439 allTime -> avgDailyEarnings -> res.json 17465-17475 | correct |
| L4 | `adePercent\|\|'0'` | server/routes.ts:17458 -> avgDailyEarningsPct -> res.json 17473 | correct |
| L5 | `realizedPL\|\|'0'` | server/routes.ts:21007 winningTrades -> hitRate, GET /strategy/dhma/telemetry response | correct |
| L6 | `realizedPL\|\|'0'` | server/routes.ts:21014 totalPL -> avgPLPerTrade, same telemetry response | correct |
| L7 | `realizedPLR\|\|'0'` | server/routes.ts:21394 calculateMetrics wins -> CSV export rows (callers 21427-21462) | correct |
| L8 | `realizedPLR\|\|'0'` | server/routes.ts:21397 avgR -> same CSV export | correct |
| L9 | `realizedPLR\|\|'0'` | server/routes.ts:21637 wins -> period CSV export rows (21635+) | correct |
| L10 | `realizedPLR\|\|'0'` | server/routes.ts:21638 losses -> period CSV export | correct |
| L11 | `cal.stdError\|\|0` | server/routes/health.ts:296 -> stratWarning 303-312 -> health response 390 | correct |
| L12 | `netProfit\|\|0` | server/routes/vts.ts:192 winRate -> CSV footer 252, download / logs/vts_exports 262 (no reader found) | correct |
| L13 | `gross/netProfit\|\|0` | server/routes/vts.ts:194 avgGross -> CSV footer 252 | correct |
| L14 | `gross/netProfit\|\|0` | server/routes/vts.ts:195 avgNet -> CSV footer 252 | correct |
| L15 | `gross/netProfit\|\|0` | server/routes/vts.ts:218 CSV row GrossProfit% | correct |
| L16 | `gross/netProfit\|\|0` | server/routes/vts.ts:219 CSV row NetProfit% | correct |
| L17 | `cal.stdError\|\|0` | server/routes/vts.ts:248 CSV per-strategy section | correct |
| L18 | `gross/netProfit\|\|0` | server/routes/vts.ts:270 summary.winRate -> export res.json 292-301 | correct |
| L19 | `gross/netProfit\|\|0` | server/routes/vts.ts:271 summary.avgGrossProfit -> export res.json 292-301 | correct |
| L20 | `gross/netProfit\|\|0` | server/routes/vts.ts:286 strategyAggregates.avgGross -> export res.json 292-301 | correct |
| L21 | `gross/netProfit\|\|0` | server/routes/vts.ts:287 strategyAggregates.avgNet -> export res.json 292-301 | correct |
| L22 | `row.total??0` | server/routes/vts.ts:1550 tradesOpened24h -> res.json 1575 only (filter-diagnostics) | correct |
| L23 | `row.quant_count??0` | server/routes/vts.ts:1551 -> res.json 1575 only | correct |
| L24 | `pair.dailyRange??0` | audit_bluechip_inclusion.ts:120 -> report file 174 (no reader found) | correct |
| L25 | `original_label??'NULL'` | b70-b62-relabel-runner.ts:299 console.log | correct |
| L26 | `h.due??0` | b75-cold-audit.ts:392 -> stall alert page 393-394 | correct |
| L27 | `h.readback_ok??0` | b75-cold-audit.ts:392 -> same alert page | correct |
| L28 | `result?.kind??'skipped'` | b75-rehydrate.ts:292 -> snapshot run-index labels 288-298 (run manifest; row_count uses result, 295) | correct |
| L29 | `completeness_basis??'null'` | b75-rehydrate.ts:401 -> console.warn 402-405 | correct |
| L30 | `deleted_row_count??-1` | b75-retention-sweep.ts:1238 -> gate 1239-1245 refuses on mismatch (fail-closed) | correct |
| L31 | `current_row_count??-1` | b75-retention-sweep.ts:1240 -> same refusal gate | correct |
| L32 | `exclusionReason\|\|'UNKNOWN'` | diagnostic-11.4G-2.ts:163 -> counts in diagnostic report (read by diagnostic-11.4G-4.ts:86, a tool) | correct |
| L33 | `greenTier?.count??0` | diagnostic-11.4G-4.ts:140 -> report greenPct | correct |
| L34 | `redTier?.count??0` | diagnostic-11.4G-4.ts:141 -> report redPct | correct |
| L35 | `updatedBy??'_(null)_'` | dump-settings-registry.ts:102 -> markdown output | correct |
| L36 | `perf.skipRatio??0` | recalibrate-predictive-weights.ts:150 -> canonical weights file 268-269 -> archive-regime-metrics.ts:179,232-234 (see chain) | correct* |
| L37 | `deleteError\|\|'Unknown error'` | aj19b-lifecycle-diagnostic.ts:436 -> getSummary -> routes.ts:3016 display | correct |
| L38 | `deleteError\|\|'Unknown error'` | aj19b-lifecycle-diagnostic.ts:505 -> same summary display | correct |
| L39 | `ordermin\|\|'0.00000001'` | asset-capabilities.ts:113 -> lotSize persisted 122-126 (asset_capabilities); only trading-shaped reader calculatePositionSize :254 has no caller | correct* |
| L40 | `userHours count\|\|0` | audit-anomaly-detection.ts:70 counter -> anomaly 76-87 (alert/display) | correct |
| L41 | `newValue\|\|'null'` | audit-anomaly-detection.ts:151 anomaly metadata | correct |
| L42 | `missionFocus\|\|'Unknown'` | awareness-core.ts:346 getCurrentState return; no caller found | correct |
| L43 | `missionFocus\|\|'Unknown'` | awareness-core.ts:374 getStateHistory return; no caller found | correct |
| L44 | `relevance\|\|'0'` | cle-orchestrator.ts:688 -> boost 694-712 -> confidenceIndex 498 -> transparency log 513-524; drop -> log-only rollback 505-508, 594-630 | correct* |
| L45 | `similarity\|\|'0'` | cle-orchestrator.ts:689 -> same chain as #44 | correct* |
| L46 | `APP_VERSION\|\|'1.0.0'` | cluster-registry.ts:51 -> cluster_node row version (node metadata) | correct |
| L47 | `totalPredictions\|\|0` | cognitive-weight-adjuster.ts:281 -> getHealthMetrics -> routes.ts:17923 display | correct |
| L48 | `realizedPL\|\|'0'` | command-router.ts:401 -> command response 405-414; commandRouter instantiated routes.ts:117, no commandRouter.* call found | correct |
| L49 | `samplingCounters\|\|0` | context-bridge.ts:90 log-sampling counter -> logBroadcast gate 188 | correct |
| L50 | `sessionContexts.get` | context-bridge.ts:249 -> WS payload 128-135 / session update; intent history only | correct |
| L51 | `sessionContexts.get` | context-bridge.ts:312 getSessionContext; no caller found | correct |
| L52 | `proposals.get` | cross-domain-reasoning.ts:312 approveProposal; no caller found (routes.ts:18141 is actuationPolicyService) | correct |

Result: 0 of 52 misclassified (4 borderline correct*: L36, L39, L44, L45)

##### Evidence chains for correct* hits

**L36** site `server/scripts/recalibrate-predictive-weights.ts:150` (`acc.trend += 1 - (perf.skipRatio ?? 0)`)
-> weights written to `bridge/canonical/phase9_predictive-learning.json` (:266-269)
-> consumer `server/scripts/archive-regime-metrics.ts:179` (loadCanonicalWeights :121-135), copied into archive metrics :232-234.
Guard: :144-146 warns when skipRatio/avgPnL is null (does not skip); the writer always computes skipRatio (`server/core/logging/vts-telemetry.ts:235`) and :110 checks the key is present, so the default is dormant.
Record: an archive record only; the archival scheduler is disabled (`server/index.ts:1232-1245`), manual route `server/routes/regime-archive.ts:226`. Recalibration itself is scheduled weekly (autonomy-scheduler `predictive_weight_recalibration`). No trading reader of the file found (grep for CANONICAL_PATH / predictive-learning over server, shared, client/src, scripts).
Outcome N. Introduced: 958fe26c5 2026-01-23 "Update system logs and trading data to reflect recent activity".

**L39** site `server/services/asset-capabilities.ts:113` -> persisted as lotSize :122-126
-> consumer `calculatePositionSize` :254-277 -> `calculateFractionalSize` :306-310 (no guard: read :245-320; staleness check :245-249 is on lastSynced only and only triggers a re-sync).
No caller of calculatePositionSize found (git grep over server, shared, client/src); other readers of the table are the GET routes `server/routes.ts:18180-18194`; sync is the manual route :18208-18210. No trading decision. A missing ordermin would be stored unlabelled.
Outcome 3 (dead sizing path). Introduced: ed250cadd 2025-10-10 "Add management for actuation policies and asset capabilities".

**L44 / L45** site `server/services/cle-orchestrator.ts:688-689` -> weighted mean :694-704 -> boost :708
-> confidenceIndex :493-498 -> transparency log :513-524; a drop over threshold calls rollbackBadCalibrations :505-508, which only writes logs :594-630 (no calibration row changed). getConfidenceIndex :748 has no external caller found. cleTask is registered (`server/index.ts:832-836`).
Guard: none on NULL relevance (column nullable, default "0.50", `shared/schema.ts:952`; read :676-697).
Record: log only. Outcome N. Introduced: e3aac2d86 2025-10-10 "Improve trading confidence with semantic memory integration".

##### Outcome 1 candidates
None.

NOT READ: none. "No caller / no reader found" statements are git grep over server, shared, client/src at 6c5527cc1, not proof of absence.

## List M — 50 residual hits

#### Residual list M, second pass (row 123). Code at 6c5527cc1. All 50 hits read.

Paths are under server/services/ unless written with server/.

| # | value | where it goes (path:line) | verdict |
|---|---|---|---|
| M1 | ADD_FLAP_KEY dedupe key | alert queue, crypto-universe-refresh.ts:362-375 | correct |
| M2 | realizedPL or '0' (sum) | daily-brief.ts:19-31 -> brief metrics :284-291 (daily_briefs, UI) | correct |
| M3-M5 | realizedPL or '0' (win/loss) | daily-brief.ts:50-56 -> win_rate :286 | correct |
| M6-M10 | realizedPL / Percent or '0' | top winners/losers, daily-brief.ts:254-295 (brief display) | correct |
| M11 | realizedPL or '0' | brief closed list, daily-brief.ts:296-299 | correct |
| M12 | failure counter | daily-loss-budget.ts:237-238 getter; no caller found | correct |
| M13 | assetClass or crypto_spot | dashboard-metrics.ts:255-262 -> server/routes.ts:12869 | correct |
| M14-M16 | patch proposal lookup | diagnostic-controller.ts:212-214, :256, :271; approval gate for diagnostic patches, not trading | correct |
| M17 | row counter | drift-dashboard-aggregator.ts:387 average denominator | correct |
| M18-M23 | alert threshold constants | anomaly objects, health-monitor.ts:835-962 | correct |
| M24 | traceId per symbol:mode | trading-engine.ts:440 -> trade metadata :470 and lineage events (commitTradeAndUpdatePortfolio.ts:55-57, :95-97) | correct* |
| M25 | usd_24h_change or 0 | market-data.ts:156 -> stocks.ts:393/:433 -> server/routes.ts:14164 (display). trade-safety.ts:598 is inside a commented block (:566-643) and reads atr only | correct |
| M26 | recommendation counter | meta-oversight.ts:323-332 -> server/routes.ts:19986 | correct |
| M27-M29 | realizedPL / PLR or '0' | execution KPIs, metrics-core.ts:298+ -> :329-362 cache and websocket broadcast | correct |
| M30-M31 | SLO current / status | metrics-service.ts:231-241 -> server/routes.ts:423, :441 | correct |
| M32 | vwap or '0' | ohlc-bars.ts:76: absent or zero ends as undefined (absence kept) | correct |
| M33 | refusal counter entry | ohlc-bars.ts:97-102 (counter/log) | correct |
| M34-M35 | price trace lookup | price-trace-service.ts:54-66; diagnostic route server/routes.ts:9465 | correct |
| M36 | maxTokens or 0 | rate-control.ts:250 log; parity-gate.ts:68-78 and system-health-monitor.ts:311 read backpressure only | correct |
| M37 | yield counter | scan-stall-instrument.ts:234 | correct |
| M38 | search item type or 'Stock' | stocks.ts:301-307 symbol search result (UI) | correct |
| M39 | avgToxicity or 0 in driveScore | strategic-drive-service.ts:64 -> insert :66-76 -> summary :129-195 -> server/routes.ts drive endpoints | correct* |
| M40 | alphaStrength or 0 | strategic-drive-service.ts:73 -> strategy_drive_metrics | correct* |
| M41 | avgToxicity or 0 as riskExposure | strategic-drive-service.ts:74 -> strategy_drive_metrics | correct* |
| M42 | resurface count + 1 | system-alerts.ts:762 -> alert dispatch | correct |
| M43 | duration or 0 | telemetry-trace.ts:325-330 markdown report | correct |
| M44 | mode or 'paper' | trading-state-sync.ts:207 -> server/routes.ts:5916/:5932 display; :220, :487 write lastSafeState, read back only by restoreLastSafeState (:522), no caller found; :628 status; :856 getDiagnostics, no caller found | correct |
| M45 | dailyRange or 0 | unified-filter-gateway.ts:176 -> pool entry (active-filter-pool.ts:341/:376); no .dailyRange read in signal-orchestrator, vts-runner or the engine; server/routes.ts:4677 display. kraken.ts:761/:847 always computes it | correct |
| M46-M47 | admin id or 'system' | transparency log and alert, weekly-expert-insights-task.ts:37-52, :129 | correct |
| M48 | SQL pl ?? '0' (COALESCE at storage.ts:4119) | server/routes.ts:4367 chart | correct |
| M49 | dedupe key constant | alert, server/unhandled-rejection-backstop.ts:70-75 | correct |
| M50 | sign prefix '+' | CSV export row, server/utils/export-csv.ts:332 (format only) | correct |

##### Evidence chains for correct*

M24: lineage.ts:46-55 (site) -> trading-engine.ts:440 -> trade metadata :470 + lineage events. Guard: none. clearTrace (lineage.ts:61) is the only reset and `git grep clearTrace` at 6c5527cc1 returns its definition only, so one id is reused for a symbol:mode for the process lifetime although the comment (:44) says one evaluation cycle. It is a correlation id, not a measurement. The path is the legacy TradingEngine (trade-safety.ts:794 comment: live only, never started in paper); server/routes.ts:5161-5168 also reaches executeTrade via mode-registry (reachability NOT VERIFIED). Outcome 3. Introduced: 1abab7f0c 2025-11-03 "Update system reports with latest generated timestamps and event logs".

M39-M41: strategic-drive-service.ts:64/:73/:74 -> insert strategy_drive_metrics :66 -> summarizeDriveMetrics :93-195 -> strategy_drive_summary -> display routes only (git grep for strategyDriveSummary / strategicDriveService at 6c5527cc1 finds no trading consumer). The `|| 0` never fires: the source is a hardcoded mock (:212-262, comment "Mock telemetry data for now"). Guard: none. Run hourly by server/startup/lazy-loader.ts:91-103 (lazyLoadServices imported at server/index.ts:1221). Outcome N for the listed fallbacks (inert, no trading/learning consumer). Introduced: 1f1f21dfd 2025-10-30 "Introduce strategic drive and profit optimization engine".

##### Outside the listed hits (observations)
- The mock telemetry itself (strategic-drive-service.ts:214-260) is written to two tables hourly as though measured.
- M32 downstream: strategy-engine.ts:964, :1189, :1248 re-default an absent vwap to '0'. These are separate lines, not classified here.

##### Result
Result: 0 of 50 misclassified (4 correct*: M24, M39, M40, M41).
Outcome-1 candidates: none.
NOT READ: none.
