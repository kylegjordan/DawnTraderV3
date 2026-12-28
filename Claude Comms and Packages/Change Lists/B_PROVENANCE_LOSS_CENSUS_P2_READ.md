# B-PROVENANCE-LOSS-CENSUS — P2: THE CENSUS READ (three outcomes per site)

**Row 123 · owner CC-B · Step 3, plan item P2 · for the P2a checkpoint (Langston C-4)** · pre-audit `Scope Files/B_PROVENANCE_LOSS_CENSUS_PRE_AUDIT.md` §7 · scanner output `Change Lists/B_PROVENANCE_LOSS_CENSUS_TABLE.md` (generated; this file is hand-written and is never overwritten by a re-run).

## 0. OBJECT, POPULATION, METHOD

- **Ref:** every `path:line` here is at `6c5527cc1` (`git status` clean under `server/` and `shared/` when read). The scanner was run at that ref: `node scripts/provenance-census/scan.mjs --json`, head `6c5527cc1ff6e611adde5656d3d9e467794873b1`, `dirty: false`, 726 files scanned, fixtures and both real-program controls passed.
- **Population:** 1,278 hits — e 171 · default-seed 246 · g 75 · f 50 · relabel 19 · ttl-less 90 · default-read 627.
- **Triage by value kind (the step this read adds):** a hit whose field, detail or line names a trading value (price, spread, bid, ask, depth, volume, regime, DBS, DI, friction, slippage, fee, ATR, score, EV, confidence, stop, target, entry, exit, P&L, balance, size, IMF/LQ/VN) was read site by site. **536 hits, grouped into 286 sites** (hits in one file within 25 lines form one site): e 113/18 · default-seed 72/49 · g 54/24 · f 50/44 · relabel 7/6 · ttl-less 16/16 · default-read 224/129.
- **The other 742 hits were not read site by site.** A random sample of 60 (seed 123) was checked for misclassification (§4). That is the honest limit of this read: a non-trading hit outside the sample is unread.
- **Who read what:** the sites were split into five lists (A: e, relabel, ttl-less · B: default-seed · C: g, f · D and E: default-read), each read by a separate helper against one rubric (consumer one or two hops on, the consumer's guard or its absence with the lines read, the introducing commit from `git log -S`, one of rule 24's outcomes). The named items (§2) and every outcome-1 candidate (§3) were re-derived by CC-B at the ref. **A helper's outcome is a lead; only §2 and §3 are CC-B's reads.**
- **Outcome codes:** **1** real defect (a stale, default or relabelled value reaches a trading decision or a calibration record as though measured, with no guard) · **2** working as designed but unaddressed (deliberate, the choice is the owner's) · **3** legacy (no caller, or superseded) · **N** not a provenance loss (display, config, counter, log, carries its provenance, guarded, or a scanner false positive).


## 1. RESULT IN ONE TABLE

| read | sites | 1 | 2 | 3 | N |
|---|---|---|---|---|---|
| A — carry-forward, relabel, ttl-less | 40 | 2 rows, one mechanism | 2 | 3 | 33 |
| B — default-seed | 49 | 2 rows, one mechanism (same as A's) | 4 | 6 | 37 |
| C — parameter boundary, returns | 68 | 3 | 2 | 5 | 58 |
| D — default-read, part 1 | 64 (65 rows) | 1 | 0 | 13 | 51 |
| E — default-read, part 2 | 65 | 2 mechanisms (one is A's) | 3 mechanisms, 5 rows | 0 | 57 |
| named items (CC-B) | 10 | 0 | 3 | 3 items, 2 mechanisms | 4 (N10 already repaired by P3) |

**After CC-B's re-derivation and one fresh-reader round (§3, §8), the helpers' outcome-1 rows collapse to four mechanisms, and the fresh reader added two more (V-1b, V-3's second source); one is re-graded to 2 and one to 3.** The counts above are the helpers' own grades and are leads; §3-§6 are the grades this document proposes.

## 2. THE NAMED ITEMS (pre-audit §1-§4, read by CC-B at `6c5527cc1`)

| # | item | what the code does at the ref | consumer and its guard | outcome |
|---|---|---|---|---|
| N1 | **(f) `kraken-websocket-adapter.ts:4088` `getLatestPriceData`** — book top with no age | returns best bid/ask/mid and the book's trust state, no capture time | one caller, `mini-book-integrity-monitor.ts:154`, which skips an untrusted book (`:160`, #1220) but not an old trusted one, and compares it with a fresh REST ticker. **Drift is log-only by ruling** (`:209-219`, B-MBIM-SWITCH-ON blocker 3: book integrity is the checksum breaker's) | **N** — no decision reads it. An aged trusted book can only add a false drift log line |
| N2 | **(g) the VTS service's price store** — `vts-service.ts:311` `updateMarketPrice`, writers `vts-runner.ts:5999`, `:6579` (`updateVTSPrice`, no caller at the ref) and `routes/vts-audit.ts:99` | writes `{high, low, close}` with no time into `lastPrices` | the only reader is `getMarketOutcome` (`:320`), called only inside `updateOpenTrades` (`:337`), which loops over `virtualTrades`. **Nothing adds to `virtualTrades`**: its only writes are `delete` (`:372`) and `clear` (`:576`, `:591`); `:268`, `:290` and `:365` record that Directive 11.6D stopped adding to it (`e0ddd42dc`, 2026-01-20, *"Complete the deprecation of the legacy random simulation pathway for VTS"*). Its timer is disabled (`:244-246`); the only remaining call is the manual audit route `vts-audit.ts:106` | **3 — legacy.** The store is written on every VTS evaluation and read by a loop that cannot iterate. Rule 18 removal proposed at P2a (§6) |
| N3 | **relabel, `live-pricing-adapter.ts:1526-1539`** | a stale re-serve is relabelled `last_known_good` with producer `last_known_good_reserve`, its original timestamp and observed time passed through | the engine's actionable gate and skip rail read the label (P19-B8.9a; #743) | **N — scanner false positive by intent.** The relabel is the provenance, deliberately more honest than the venue tag it replaced, and the time is kept |
| N4 | **price-cache KIND, `price-cache.ts:523-524`** (pre-audit §3, Δ3) | a REST write with no stated sides keeps the previous sides, or on the first write sets `bid = ask = price` with `sidesCapturedAtMs: null` and `sidesWriter: null` (`:529-531`) | 11 read sites (`git grep "getCachedPrice("`). Ladder readers refuse the fabricated book: `age_unknown` on the null stamp (`touch-price.ts:225`, `level-basis.ts:222`) and `locked_or_synthetic_book` on the null writer (`touch-price.ts:236-240`). Record-only readers: `orch:3031` and `vts-runner.ts:1789` read stamps only; `orch:3072` passes `bid`/`ask` with `sidesWriter` to `recordFeedAgreement` (`level-basis.ts:1240`), which counts a null writer as `bothPresentTickerUnknown` (`:1262`) **but still adds its bps to the shared buckets and the crossed count** (`:1269-1281`). The three no-age readers (N6, N9) read `price` only | **N for trading.** One record-only blemish: a fabricated zero-spread book lands in the feed-agreement buckets. Countable but pooled. **2** for the owner of `3n.l` (whether unknown-writer rows should stay out of the buckets); no decision reads it |
| N5 | **the slippage finding** (pre-audit §2, §13) | every live cost-cache write books `DEFAULT_SLIPPAGE`; neither scanner supplies slippage | P3 (`9a2f6ca7f`) now marks it `slippage: 'default'` on every write (`fx5-scanner.ts:1016`, `market-scanner.ts`), and P4 reports it. Trading readers unchanged (KD-207 r4 outcome-neutral) | **2 — working as designed, unaddressed.** The code and its own charter (`cost-cache.ts:36`, *"slippage default"*) agree; SIM `:510` is wrong and is corrected at Step 10 (P9). Whether any reader should refuse a default slippage is a P8 successor, not this batch |
| N6 | **`orch:2854`** — signal-generation price | reads `getCachedPrice` with no age test; refuses only a zero price (`:2858`) | feeds the Kalman smoother (`:2876`, keyed on the row's write time so a re-read does not advance it), the MCE (`:2921`, price and 24 h volume) and strategy evaluation. **The same evaluation's entry, stop and target are rebuilt through the ladder and refused when stale** (`orch:691-722`, `:716`) | **2 — working as designed, unaddressed.** The price cache was built for writer-side freshness (`c8db04ced`, fixed refresh cadences; pre-audit §3 intent). An outage that stops the writer leaves regime and strategy evaluation on an aged mark, while the levels refuse. Whether evaluation should refuse an aged mark is a decision, not a defect |
| N7 | **`vts-runner.ts:6577`** `updateVTSPrice` | wrapper with no caller (`git grep updateVTSPrice` returns only its definition) | — | **3 — legacy**, part of N2 |
| N8 | **the five `currentRegime` substitutions**, `telemetry-aggregator.ts:311`, `:334`, `:923` (+ `regimeScore ?? 50` `:929`), `:1044` | substitute `this.currentRegime` for an absent pair regime; `currentRegime` is the constructor default (`:143`) because `updateMarketRegime` (`:576`) has no caller (#1263) | **the two writers always pass a regime:** `vts-runner.ts:4527` (`trade.regime`) and `:6273` (`tradeRecord.regime`), typed required (`MarketRegimeType`, `:698`, `:842`). The shadow close never writes telemetry (`:4689`). So `:311` and `:334` fire only on an untyped runtime absence, and `:923`/`:1044` read the value `:311` already wrote | **3 — legacy.** A fallback to a default nothing sets, behind a type that makes it unreachable for both writers. The risk is the silent case it would hide. Rule 18 removal of `currentRegime`, `updateMarketRegime` and the four fallbacks proposed at P2a (§6), replaced by refusing the write. `regimeScore ?? 50` at `:929` goes with it |
| N9 | **live balance valuation**, `routes.ts:4223` and `trading-state-sync.ts:296` (pre-audit §3, Langston note) | value the Kraken account's crypto at the cached price with no age test, live mode only | **consumer trace closed:** `trading-state-sync.ts` puts it in the `portfolioOverview` broadcast (`:337`), read by `client/src/pages/dashboard.tsx:65-72`; `routes.ts` returns it from `/portfolio/overview`, read by `client/src/hooks/use-portfolio-balance.tsx:29` (goals card) and `use-trading.tsx:229`. **Sizing does not read it:** money held comes from `getMoneyHeld` (`active-execution-engine.ts:9146`), and `daily-loss-budget.ts:160` uses `getPortfolioBalanceV2` | **N for trading — display only.** Live mode is Phase 21; a repair is fenced by Kyle's 2026-10-19 main-Dashboard directive until the cleanup phase. Noted beside it: the reconcile broadcast's live leg is a placeholder zero (`trading-state-sync.ts:682-685`), also display-only and live-only |
| N10 | **`fx5-scanner.ts:1017` (C-3)** | now `:1016`, the P3-repaired write: `setCostMetrics(…, { spread }, { spread: spreadSrc, slippage: 'default' })` with the branch logic moved unchanged to `core/cache/scanner-spread.ts` | covered by P3/P4 | **repaired in this batch** (`9a2f6ca7f`) |

## 3. OUTCOME-1 CANDIDATES — RE-DERIVED BY CC-B AT `6c5527cc1`

Each was re-read at the cited lines by CC-B. **Reach (how often it fires on staging) is measured for none of them** — rule 24.a: the mechanism is established, the frequency is not, so each is a candidate for P2a, not an announced defect.

**V-1. Unknown 24-hour volume becomes a measured 0, or a stale value with no age (A9b/A10b, B30/B31, E26/E27 — three readers found it independently).**
- `price-cache.ts:940` (`updateFromWebSocket`, method at `:900`) and `:1007` (`updateFromRest`, `:986`) store `volume24h: existing?.volume24h ?? 0`. The third writer, the REST ticker row (`:525`), stores `parseFloat(ticker.v?.[1] || '0')`, so a reply with no `v` is also 0. `CachedPrice` has no volume time or source, and the two `?? 0` writers advance `lastUpdatedAt`, which is what `getBatch`'s freshness test reads.
- `signal-orchestrator.ts:2856` reads `cachedPrice?.volume24h || 0`, unguarded, into `mce.computeContext` (`:2921`).
- `market-context-engine.ts:1522-1528` passes it, for crypto only, as the pair's weight to `directionalBiasStore.updatePair`; `directional-bias.ts:161` uses `volumes.get(symbol) ?? 1`, which catches only a missing key — a stored 0 adds no weight to the median while the pair still counts in `pairCount` and the store's samples; if every weight is 0 the median returns the lowest score (`:189-198`).
- Records: the same value is `indicators.volume` and is archived as `ind_current_volume` (`signal-orchestrator.ts:3170`, archiver `:622`, which promises an "honest NULL"). The VTS open guards its own use (`vts-runner.ts:2632-2633`, `> 0`), but a carried stale value passes that guard.
- **The MCE context cache (60 s) short-circuits** (`market-context-engine.ts:1269-1272`): the volume a call passes is ignored on a hit, so the weight and the archived value are those of whichever caller built the context.
- Provenance: `d414ed482` 2025-12-22, "Update system performance and cache hit rates" (Replit era; no directive attached).
- **Exposure, hypothesis:** a symbol written by WebSocket or the adapter before any REST row (0), or one REST stops serving (old value kept). Unmeasured.

**V-1b. The same DBS weight and the same archive column receive volume in two different units (found by the fresh reader, re-derived by CC-B).**
- The quant path passes the price-cache value (`signal-orchestrator.ts:2856`), which is Kraken `v[1]` in **base-currency coins** (`price-cache.ts:525`).
- The pattern path passes `poolPair?.volume24h ?? 0` (`signal-orchestrator.ts:2589`), which the scanner converted to **USD** (`market-scanner.ts:783-787`, Batch 19F HF2: "Kraken ticker.v[1] returns volume in BASE CURRENCY (coins), not USD … Must compare like units").
- Both reach `computeContext`, so which unit weights a pair in the global DBS median, and which unit is archived as `ind_current_volume`, depends on which caller missed the MCE cache first. The VTS lane also passes the coin value (`vts-runner.ts:1668`, `:5863`, from the price cache at `:5735`, `:5815`); all callers share one MCE key per instrument (`market-context-engine.ts:1266`). Proposed as one repair with V-1 (one unit, stated, with a source and an age).

**V-2. xStock: no ticker row in the last 30 minutes ⇒ volume 0, persisted as a measurement (D5b, with D3).**
- `xstock_spot/scanner.ts:930`: `enrich?.volume24hShares ?? 0`, commented `0 volume = skip-check`; a null `volume_24h` also becomes 0 (`COALESCE`, `:640`). The archived value is dollars (shares × bar close, `:935-937`). The filters honour the sentinel (`global-filter.ts:125`, `> 0`).
- The same 0 reaches `mce.computeContext` (`eval-cycle.ts:416`), becomes `indicators.volume`, is passed as `currentVolume` (`eval-cycle.ts:635`) and written as `ind_current_volume` (archiver `:622`, `?? null` lets 0 through). **The sentinel is respected by the gates and lost in the record.**
- **Record-only:** this zero does not weight the xStock DBS median (that weight is top-of-book depth, `scanner.ts:883-896`; the crypto store excludes xStock, `market-context-engine.ts:1523`). A second conversion site makes the same 0 (`scanner.ts:877-881`).
- Same class as V-1 (an unknown volume recorded as 0); proposed as one repair with V-1.

**V-3. Crypto DBS that was never computed enters the pool as a measured NEUTRAL 0 (E7).**
- `market-scanner.ts:923-926` emits `dbsScore: finalDbs?.score` (undefined when the pre-pass had no usable series).
- `fx5-scanner.ts:1056-1059`: `survivorAny.dbsScore ?? 0`, category `?? 'NEUTRAL'`, slope and ATR `?? 0`. The local recompute (`:1061`) runs only when this scan's own series has ≥ 20 bars; otherwise the zeros stay. The code comment says the miss "shouldn't happen when strong_trend filters were provided".
- `market-context-engine.ts:1299` enforces the crypto DBS hard contract with `Number.isFinite(propagatedDbs.score)`; 0 passes it. The contract's own comment cites Langston's Step-2 Q1, "contract does not loosen for crypto", and the B63 directive against fallbacks becoming the default.
- **A second source of the same zero (found by the fresh reader, re-derived by CC-B):** `computeDirectionalBias` returns `score 0, sentinelZero: true` when the series is shorter than `max(lookbackPeriod, emaPeriods.slow + 1)` (`directional-bias.ts:64-70`). The scanner pre-pass computes with as few as 20 bars (`market-scanner.ts:736`, `:746`), so a short series yields a **defined** 0, the `fx5` fallback (which runs only on `undefined`) never runs, and the sentinel flag is not carried; MCE then sets `sentinelZero: false` for crypto (`market-context-engine.ts:1305`), so the global median — which is built to drop sentinel zeros — counts it as a real score.
- Downstream (from read E; CC-B re-read `:1299` and `:1056-1061` only): MCE regime input, the global DBS store, the maker/taker EV kernel, `dbsScoreAtQueue` re-read by the open gate, family routing.
- Provenance: `1fa915054` 2026-04-20, "B63.3 — Pre-global DBS routing + distinct strong_trend global filters". Related, not the same: `#530` (pattern DBS computed then dropped in transit).
- A third source: the pattern-only path starts at 0 and keeps it on a short series, ATR ≤ 0 or a throw (`fx5-scanner.ts:1182-1207`). And the pre-pass runs only when `strongTrendFilters` is set (`market-scanner.ts:718`); otherwise every `finalDbs` is undefined.
- **Exposure, hypothesis:** a 20-47 bar series alone produces the zero (second source); the first source needs the pre-pass to miss while the local series is too short. Unmeasured.

**V-4. An ask the refresh has just declared expired still re-prices the queued plan (C36).**
- `rtb-refresh-service.ts:521-523` reads every ask up front. `ready_to_buy_service.ts:1256` runs `decideRetirement`, whose condition 1 (`rtb-price-retirement.ts:58-59`) returns `unpriced / ask_expired` when the ask's age NOW exceeds its ceiling. Only `retire` short-circuits (`:1259-1272`).
- `:1285` then tests only `_rpAsk.ok` and calls `repriceAtAsk` with that ask (`:1292-1296`); `fill-economics.ts` carries no age test (grep for `ageMs|ceilingMs`, none). The result replaces the plan-price re-decide for the SQE sign check and the stored snapshot (comment `:1280-1283`), so it can evict or keep a plan (an exploration-stamped row failing only on NetEV is kept, `:1365`). The same expired ask also goes to the SQE as `ok: true` with its read-time age (`:1275`), where `EntryWindow` can refuse a taker plan on it, and it stamps `lastPricedAt` and resets the unpriced counter (`:1423-1424`). It cannot open a trade by itself.
- Provenance: `229a9fff3` 2026-11-05, "B-ENTRY-GATE Step-3 (inc B) P6: the queue refresh re-prices every plan at the live ask" — **my own batch, still open (parent at Step 11).** The age rule it skips is row 59e's (`40306a0a0`).
- **Exposure, hypothesis:** an ask fresh at read that ages past its ceiling before its signal is reached in the same pass. Unmeasured.

**Re-graded by CC-B:**
- **C29 / B4 / B26 (a seeded or scanner-default spread reaches the crypto VTS EV gate): 2, not 1.** This census's own P3 (pre-audit `:137`, Langston C-3) deliberately keeps values unchanged and exposes the mark through `getCostProvenance`, whose only non-test callers are diagnostics routes (`routes.ts:8443-8518`). P6 (`:140`) hands ANALYST only `B-COST-ENV-CAPTURE`'s `'cache_unmarked'` label; **whether the EV gate should refuse a seeded spread has no owner yet**, and it is a decision, not a defect the census may repair — proposed for Kyle's list via PM (§7 f).
- **C34 (the RTB refresh's "current spread" is a constant): 3, not 1.** `getCurrentSpread` (`cost-metrics.ts:51`) holds the only `spreadCache.set` (`:71`) and has no caller (`git grep`, server, tests excluded), so `getCachedSpread` (`ready_to_buy_service.ts:799`) always returns the default and the refresh writes it back as `metadata.spread` (`:1464`). The throttle compares it with the row's stored `metadata.spread ?? 0.001` (`:380`), so on rows written by current code the shift is 0 and the spread-shift arm cannot fire; a row persisted by older code with a different stored spread could still trip it once (not queried). The second store is in this census as its own instance (pre-audit `:73`); the parent issue is `#976` (`RUNNING_ISSUES.md:7062`, pre-audit `:5`). The geometry still refreshes on its age arm and on a missing volatility (`ready_to_buy_service.ts:382-385`, `:848`, `:862`).

## 4. THE NON-TRADING SAMPLE — THE FILTER MISSES ABOUT ONE IN FIVE

60 of the 742 hits the value-kind filter set aside (random, seed 123) were checked for one question: does the value reach a trading decision, a trade record or a calibration/learning record? **12 of 60 do** (8 carry trading, record or learning content; 4 only an identity or flag into a record). Wilson 95% interval ≈ 12%-32%, i.e. roughly **90 to 235 of the 742 unread hits may be relevant.** The sample judged classification only, not outcome.
⇒ **This read does not cover the population the pre-audit named.** Proposed at P2a: a second pass over the 742 with the filter widened by the terms the misses carried (`ttl`, `writer`, `refresh`, `atr`, `edge`, `mean`, `weight`, `tally`), the sample re-run on what remains, before P2 is called complete.

## 5. OUTCOME 3 — LEGACY, WITH RULE 18 PROPOSALS

**Re-derived by CC-B (named items N2, N7, N8 and C34):**
1. **The VTS service's own price store and open-trade loop** — `vts-service.ts` `lastPrices` (`:311`), `updateMarketPrice`, `getMarketOutcome` (`:320`), `updateOpenTrades` (`:328`) over `virtualTrades`, which nothing adds to (only delete `:372` and clear `:576/:591`); its writers `vts-runner.ts:5999`, `:6577-6579` (`updateVTSPrice`, no caller) and the manual route `routes/vts-audit.ts:99`. Retired by Directive 11.6D (`e0ddd42dc`, 2026-01-20); timer disabled (`:244-246`).
2. **The telemetry aggregator's own regime** — `currentRegime` and its four fallbacks (`telemetry-aggregator.ts:311`, `:334`, `:923`, `:1044`) plus `regimeScore ?? 50` (`:929`); `updateMarketRegime` has no caller (`#1263`). Both writers pass a regime typed as required, so the fallback should refuse rather than substitute.
3. **The orphan cost store** — `cost-metrics.ts` `getCurrentSpread` / `getCachedSpread` / `spreadCache` and the RTB throttle's spread-shift arm (C34, `#976`).

**Helper leads, NOT RE-READ by CC-B (each needs the §9.5(a-ii) state-write census before any cut):** `addFamilyPoolSurvivors` (A2/B17/D47; comment already homes it to `#1052`) · `strategy-analyzer.ts` (B7) · `retraining-freeze-controller.ts` (B32) · `cost-drift-monitor` and the cost-telemetry loop, no starter found (C16/D13) · `telemetry-repository.saveTelemetryBatch` (A12) · `market-events.getLastKnownState`, test-only (A39) · storage paper-trade methods (C68) · `awareness-core` getters (D53/D54) · `storage-client.listWarm` (D61) · `imf-metrics.calculateLogLiquidity` (D7) · xStock `volume24hUSD` (D4) · `dbsSlopeMin` legacy field (B22/B23) · `archive-regime-metrics`, deprecated 2026-05-05 (D34) · one-off audit and diagnostic scripts (B13/D35, D37-D39) · `ai-summary-task` (D49, already `#1264`).

## 6. OUTCOME 2 — WORKING AS DESIGNED, A DECISION IS OWED (not repaired by this census)

| item | what | whose decision |
|---|---|---|
| C29/B4/B26 | seed and scanner-default spread reach EV and friction unguarded; the mark exists (P3) but no decision path reads it | no owner yet — Kyle's list via PM; ANALYST holds only the `cache_unmarked` label (P6) |
| B42/B44, E52-E54, A17, E21 | retired `finalScore` written as 0, not absent, into the VTS trade file, pair telemetry (composite weight 0.4 → ideal pool) and ML calibration (`#558` A2: "zero decision change") | owner of `#558`; the composite term is uniform once every sample is 0 |
| C55 | the active filter pool's DI/DBS/volume are a routing-time snapshot up to 5 minutes old, read without an expiry test (comment `:747-750` makes "at-queue" deliberate) | Phase-25 calibration owner |
| C19 | TEC's DI and VolNoise fall back to constants 50 and 0.3 when no open-time value exists | TEC owner |
| E24 | an absent futures-bar volume is archived as '0' (`#1033`, already ledgered) | `#1033` |
| A19 | the live CLE copies the latest paper filter row as `paper-fallback` with no age bound | CLE owner (live mode, Phase 21) |
| N4, N5, N6, N9 | named items (pre-audit) — see §2 | as stated there |
| D2 (re-graded from N) | xStock IMF and pattern filter read `lqMin ?? '0'`, `vnMax ?? '999'` (`imf-evaluator.ts:148-149`, `pattern-filter.ts:281-282`): a missing DB value disables the gate, against `CLAUDE.md` §11. **Dormant today:** staging `screener_filters`, read 2026-12-23 via `dt-sql` — every `vts_*` row the evaluator reads is populated; the 6 null rows are the two `active_quant` rows (the global filter, which reads other columns) and 4 rows with no `filter_path` | Kyle's list via PM (a §11 fail-hard change) |

## 7. PROPOSED DISPOSITIONS FOR P2a (Langston rules; a new batch or row needs Kyle)

| # | item | proposed disposition |
|---|---|---|
| a | V-1 + V-1b + V-2, unknown volume recorded as 0, and two units in one weight | **Measure first** (one PM-cleared `dt-sql` read each: share of crypto `ind_current_volume = 0` and of xStock rows with no ticker row, last 7 days). If non-trivial, the repair is a volume source/age on the cache row and NULL-not-0 in the record — a P3-sized change. **Fold into this batch only with Langston's ruling and PM confirming it sits inside row 123's agreed scope; otherwise a proposal for Kyle's list.** |
| b | V-3, uncomputed DBS as NEUTRAL, and a short-series sentinel recorded as real | Measure first (the `fx5` default branch has no counter today — reach needs a log read or a counter). The repair is refusing the survivor, which the B63 contract already intends. Same fold-or-propose rule as (a). |
| c | V-4, expired ask re-prices | **Disposition 2: add to B-ENTRY-GATE** (mine, still open; the defect is in its own P6). One-line guard: re-price only on a `decideRetirement` result that is not `ask_expired`. Rides B-ENTRY-GATE's next review, never a separate deploy. |
| d | §5 items 1-3 | Rule 18: removal proposals, each with its state-write census, as one legacy-removal item **proposed to Kyle's list via PM**. |
| e | §5 helper leads | Same item as (d), each verified before it is cut. |
| f | §6 | No work in this batch; each owner named above. C29 (does the EV gate refuse a seeded spread?) and D2 (§11 fail-hard) go to Kyle's list via PM as decisions. |
| g | §4 coverage gap | Second pass over the 742 before P2 closes (in this batch, no new scope). |
| h | Leads outside the site lists, NOT RE-READ | `vts-runner.ts:3369` hard-codes `sourcePool: 'quant-trend'` on the pool fallback, and VTS branches on it (`:1765`, `:2318`, `:2354`) · `routes/vts.ts:221` exports spread `'0.001500'` when absent · `routes.ts:727` serves `frictionScore: 50` · the entry-price seed re-cached as `last_known_good` (`live-pricing-adapter.ts:1357-1365`) · the refresh's ask map is keyed `mode:symbol:strategy` with no asset class (`rtb-refresh-service.ts:523`), against the one-instrument rule (`#1024`, KD-25). Fold into pass (g). |

## 8. REVIEWER RECORD

`REVIEWER: object handed (five site lists + rubric) · per-site mechanism/consumer/guard/provenance/outcome · 286 sites graded, 0 not read · outcome-1 rows re-derived y (V-1..V-4), re-graded 2 (C29) and 3 (C34)`
`REVIEWER r1: claim-only (V-1..V-4, C34) · what states of the world are consistent with the objects · two hits re-derived and folded (units mix V-1b; lost sentinel in V-3), four narrowings folded (third writer, MCE cache short-circuit, "adds no weight" not "removes", C34 old-row case), one lead added to (h) · re-derived y`
`REVIEWER r2: object handed (§3 at HEAD, which equals 6c5527cc1 for server/ and shared/) · citation-by-citation match + other consistent states · all V-1..V-4 citations MATCH; two pointer errors (C29's P6 scope, C34's #976 line) fixed; narrowings folded (V-1b VTS coin callers, V-2 record-only, V-3 third source + pre-pass switch, V-4 SQE/lastPricedAt reach) · re-derived y (pre-audit :5/:140 read)`
`REVIEWER: object handed (60 sampled non-trading hits) · does the value reach a decision or record · 12/60 misclassified · re-derived n (classification only; §4 states the limit)`

## 9. P2a RULING (Langston, `1585413437242998846`, graded ref `76575343d`) AND WHAT FOLLOWS

Langston re-read the V-citations at `76575343d`; all matched. His rulings, each with its effect on this document:

| # | ruling | effect |
|---|---|---|
| a | **V-1 / V-1b / V-2 / V-3: PROPOSE, do not fold.** P2a says P3 is the only repair this plan authorises, and row 123 is declared KD-207 r4 outcome-neutral; V-1 and V-3 change a value that weights or enters the global DBS median, a calibration stream, so a fold would make the batch epoch-resetting and needs a re-scope (Kyle's). **The three reach reads are AUTHORISED inside P2** (one PM-cleared `dt-sql` each) and are required before the proposal goes to Kyle's list. | §7 (a)/(b) become: measure, then propose via PM. Two measurement corrections taken: (i) `ind_current_volume = 0` measures the **record leg only**; the weight leg (the in-memory `volume24h ?? 0` handed to `updatePair` inside `computeContext`) stays **unmeasured** and is stated so; (ii) V-1b is decided by its own discriminator: per symbol over time, the archived volume is bimodal by about that symbol's price if both units occur. Folded from his re-derivation: the MCE key is per (asset class, symbol) (`market-context-engine.ts:1266`) and `updatePair` fires inside `computeContext`, so **pairs in the same DBS median can carry different units at the same moment**, and a USD-weighted pair outweighs a coin-weighted one by its own price (frequency unmeasured). V-3 is filed beside `RUNNING_ISSUES` #114 (`:962`, the crypto floor counts sentinel zeros): MCE `:1304` restamping `sentinelZero: false` is why the median's sentinel filter (`directional-bias.ts:158`) cannot see the second source. One account, not two. |
| b | **V-4: APPROVED, disposition 2, added to B-ENTRY-GATE as increment E** with its own Step 2 and Step 4. Reach is measured: `xstock_spot:unpriced:ask_expired` appears 17 times across 9 of the 40 eligible out-logs in `Batch Completion/B_ENTRY_GATE_EVIDENCE/r6_eligible_records.txt` (paper, Nov 24 - Dec 15; the per-pass tally from `_tallyPriceOutcome` `ready_to_buy_service.ts:1258`); `ask_expired` is emitted only by `decideRetirement` condition 1 (`rtb-price-retirement.ts:58-59`), reachable only with `ask.ok === true`, and none of the ask supplier's eleven refusals (`rtb-retirement-ask.ts:45-90`) is `ask_expired`, so each of the 17 is a pass that re-priced on an ask the same block had declared expired. | §3 V-4 "unmeasured" is struck. Conditions: (1) gate on the decision's `action` (`inside` or `hold_breach`), never on the reason string; (2) its own increment, E, not appended to D (D is at Step 5); (3) it may not deploy inside the registered prospective P6 whole-queue window (KD-125): its Step 2 places the deploy outside it or re-registers. Also for E's Step 2: `_tallyPricedHour(..., _rpAsk.ok)` at `:1276` counts an expired ask as priced in the per-symbol record P7 seeds from; E's Step 2 states which of rule 24's outcomes that is, quoting P7's definition of "priced". |
| c | **§4 widened second pass: REQUIRED, not proposed.** P2 is not complete until it runs and the sample is re-run on what remains; (h)'s five leads fold into it. | Done (§10): all 736 set-aside hits read; five outcome-1 items re-derived. |
| d | **§5 legacy: APPROVED as one removal item to Kyle via PM, split in two.** Propose the **deletion** of `currentRegime` / `updateMarketRegime` / the four fallbacks; propose **refuse-the-write** separately (a behaviour change, its own disposition and blast-radius read). Check first whether `#1263` already disposes of it. Each component carries its §9.5(a-ii) state-write census before any cut; the helper leads stay NOT RE-READ. | `#1263` checked at `origin/migration/aws-supabase`: its after-live residue is the enum residue (`strategy_type`, `trading_mode`, `tuning_status`, walter types) and the KD-119 limbs (`B-JANUARY-LIMB-CLEANUP`); neither names `currentRegime` or `updateMarketRegime`. The 2026-12-04 telemetry removal (`DELETED_COMPONENTS_LOG.md`, B-SYMBOL-CLASS-IDENTITY follow-up 2) left the telemetry writer in place pending Kyle's decision on `#1024`; the proposal cites that decision as related. |
| e | **§6: APPROVED, to Kyle via PM.** C29 as framed. D2 framed as: a null disables the gate and nothing prevents a null; "dormant today" is context, never the answer. | §6 D2 row stands, reframed in the PM post. |

Not ruled: whether anything beyond P3 landed in Step 3 (graded at Step 4 against the diff).

## 10. SECOND PASS OVER THE SET-ASIDE HITS (ruling c) — COMPLETE

**Population, recovered at `6c5527cc1` (the scanner output saved from §0's run):** the site lists A-E cover 542 hits by (rule, file, line); the other **736** are the set-aside population (§0 said 742: six hits share a (rule, file, line) with a read hit, so the line was read). Server and shared code are unchanged from `6c5527cc1` to HEAD except this batch's new `server/scripts/w20c/` files, which are not in the population.
**Widened selection:** a hit is read site by site when its text or detail names any of the widened terms (the 12 sample misses' terms — `ttl`, `writer`, `refresh`, `atr`, `edge`, `mean`, `weight`, `tally` — plus record and trading-path words: symbol, twin, revision, digest, metadata, record, archive, outcome, calibration, learning, sample, win, loss, P&L, fill, trade, position, signal, strategy, pool, queue, rank, gate, cost, quote, book, tick, bar, candle, OHLC, fresh, age, stale, accepted, source) **or** its file is on the trading or record path (core trading, active-*, RTB, VTS, orchestrator, paper, price cache, live pricing, fill, SQE, strategy, MCE, DBS, FX5, scanner, exit, position, trade, sizing, money held, portfolio, balance, EV, expectancy, calibration, outcome, excursion, level, archive, IMF, cost, learning, Kraken, entry gate, guardrail, pattern, tuner, optimizer, training, feedback).
**Control:** the selection catches **12 of the 12** sample misses (the word filter alone caught 11; the miss was `active-execution-engine.ts:190`, caught by the file rule).
**Result of the selection:** 519 hits in 286 sites, read in five lists (F-J) by separate helpers on the §0 rubric, plus the five (h) leads as sites JH1-JH5. The remaining **217** hits (largest: `routes.ts` 74, `daily-brief.ts` 14, `routes/vts.ts` 14) get a fresh random sample of 60 (seed 124) on §4's question.

### 10.1 RESULT — ALL 736 SET-ASIDE HITS READ (519 SITE BY SITE, 217 RESIDUAL); FIVE OUTCOME-1 ITEMS SURVIVE RE-DERIVATION, ONE LATENT AND ONE RECORD-ONLY

| list | population | filter missed it (misclassified) | outcome-1 candidates the helper named |
|---|---|---|---|
| F | 63 sites | — | 3 (F2, F5, F13) |
| G | 61 sites | — | 0 |
| H | 60 sites | — | 1 (H41) |
| I | 64 sites | — | 2 (I15, I42) |
| J | 43 sites incl. the five (h) leads JH1-JH5 | — | 2 (JH1, JH4) |
| RS — random sample of the 217 residual | 60 hits | 2 (RS1, RS23) | 0 |
| K, L, M — every other residual hit | 52 + 52 + 50 = 154 hits (152 lines) | 2 (K2, K3) + 0 + 0 | 0 |

**Residual accounting:** §10 above states 217 residual hits; the rebuild from the saved scanner output recovers 214 rows (the 60 sampled and the 154 others), and every one was read. The other 3 share a (file, line) key with a recovered row, so their line was read; that overlap is inferred from the keying and was NOT re-checked hit by hit. **This key is weaker than §0's:** the six hits excluded at §0 matched a read hit on (rule, file, line), while these three match only on (file, line), so a different rule firing on the same line would count as read without its own question being asked (Langston, `1585429691706253365`, point 4).
**The four misclassified residual hits are all outcome N** (helper reads, not re-derived by CC-B): RS1 and K2 are the xStock liveness count (`price-liveness.ts:174-175`), which blocks the open on 0 and cannot be 0 on a successful `count(*)`; K3 (`sigma-rate.ts:119`) takes the class-wide rate or null on 0 observations; RS23 (`tcl_watchdog.ts:72`) is the TCL latch, which has no expiry by design.

### 10.2 EACH CANDIDATE, RE-DERIVED BY CC-B AT `6c5527cc1`

| id | what the code does (line at `6c5527cc1`) | measured reach | outcome | proposed disposition |
|---|---|---|---|---|
| **I42** | xStock bars carry no VWAP: the bar builder `xstock-ohlc-cache.ts:566-585` has no VWAP field and the only `vwap` line under `server/asset_classes/xstock_spot/` is the indicator at `eval-cycle.ts:630` (control: the same search finds it). So the vwap_bounce slope test `strategy-engine.ts:964-967` divides 0 by 0: the slope is NaN, `NaN < minVWAPSlope` is false, and the "VWAP trending up" filter never refuses an xStock. Crypto runs the other way: a last bar with VWAP 0 reads −100% and refuses (314 of the 1,357 "not trending up" lines in the current staging log, which starts 2026-12-23 18:02Z). Line from `30586d66f` (2025-10-12), before xStock existed. | xStock vwap_bounce on 2026-12-22: 8,593 evaluations, 81 with a resolved stop (`signal_eval_provenance_2026_12_22`); vwap_bounce is switched on for both classes (`module_constants` `strategy_gates`). | 1 | **Propose, do not fold.** Making the filter refuse (or giving xStock a real bar VWAP) changes which xStock trades vwap_bounce admits, and Kyle ruled the strategies run until calibration (2026-10-17) — so it goes to Kyle through PM. The two exit checks that read a stored VWAP the same way (`strategy-engine.ts:1189`, `:1248`) are on the trading-engine path (`trading-engine.ts:696`); their reach was not measured. |
| **JH1** | The VTS "cold start" fallback `vts-runner.ts:3349-3378` relabels every active-pool pair as pool `rotational`, source `quant-trend`. The pool already carries each pair's real source and pool type (`active-filter-pool.ts:41`, `:346`, `:354`, `:480`), so a known value is replaced by a default. ⚠️ **It is not a cold-start path:** it fires mid-run whenever the scan batch is too small. | 10 fallback cycles from 2026-12-22 02:18Z to 2026-12-23 19:19Z with the app up since 2026-12-07 08:39Z, relabelling 486 pair entries (the per-pair warnings in the two staging error logs); about one normal cycle a minute otherwise (276 normal hand-off lines 18:02-22:38Z on 12-23). VTS only. | 1 | **Propose:** carry the pool's own values. It changes which detects run on pattern-pool pairs in those cycles, so it is a VTS behaviour change. |
| **I15** | The active-path quant loop takes the crypto price cache row at any age (`signal-orchestrator.ts:2854-2865`; only `price > 0` is tested) and it feeds the smoothed detection price and the MCE. Downstream, the open re-prices at a fresh touch price and the Entry Gate refuses a worse fill beyond 0.25%. | NOT MEASURED (the share of evaluations reading an old row). | 1 | **Propose, measure first** (as ruling (a) did for V-1 to V-3). Not homed by row 38 `B-CRYPTO-MARK-AGE-GATE`, which is the exit side. |
| **F5** | The xStock IMF replaces a NULL threshold with a literal (`imf-evaluator.ts:148-152`: LQ 0, VN 999, correlation 0.95, DI 0-100) — a hard-coded fallback for a database setting (rule 15). | Unreached today: 6 of 30 xStock `screener_filters` rows hold NULL LQ, VN and DI, all on path `active_quant` or no path; the evaluator reads only the five `vts_*` family paths (`imf-evaluator.ts:62`); 0 of 28 crypto rows. | 1 (latent) | **Propose folding into row 123** (fix-on-find): refuse on NULL. No behaviour changes today, by the count above. |
| **H41** | A failed volume fetch is cached as volume 0, bucket "Very Low", with a fresh timestamp (`market-volume-cache.ts:155-177`), and persisted on the open position. Importers: the engine (record) and `routes.ts` (display). From `2e01fd0e7` (2026-12-02). | Record only; no decision reads it. | 1 (record) | **Propose:** record unknown as null. Low priority. |
| **F13** | Unknown correlation is scored as 0, the best case (`expectancy.ts:492-511`), into `expectancyScore`, persisted at engine `:8876`. Its only reader is the storage preserve list (`storage.ts:3581`). | Record only; written, never read. | 3 | **Add to the rule-18 list** going to Kyle via PM (ruling (d)). |
| **JH4** | A seeded entry price re-served as `last_known_good` cannot drive a crypto exit: the exit check takes the venue chain only (`active-execution-engine.ts:4011-4030`). The one booking path is the engine-stop cleanup (`active-engine-service.ts:540-562`), which records source, producer, observed time and fill arm `synthetic_reference`, outside every learning capture. | — | N | No work. Residual: the producer names the re-serve leg rather than the seed; the observed time still shows it. |
| **F2** | The xStock entry seam judges a held name's tick against its book comparator, whose age is never compared to anything. | — | known | **Cross-reference `#996` `B-XSTOCK-ENTRY-COMPARATOR`** (owner CC-C, `PHASE_19_PLAN` row 3b.b-b). The comment at `active-execution-engine.ts:1242-1271` already names a comparator outliving a closed position and a pass that is not a freshness claim. No new finding. |

**Two things the helpers found outside the census hits, both for the rule-18 list (ruling (d)):** `/goals/apply` (`routes.ts:17153`) calls `storage.updateTradingSettings`, which is commented out (`storage.ts:999-1005`), so a request with settings changes would fail after the goals were saved, and no client caller was found; and `strategic-drive-service.ts:212-262` saves hard-coded mock telemetry to both drive tables every hour as if measured (started from `lazy-loader.ts:91-103`), read only by display routes. Both are helper reads, not re-derived.

**REVIEWER:** object handed (the site lists, the rubric, the ref) · "follow each hit to its consumer and say whether a missing value reaches a decision" · F-J, RS, K, L, M as tabled · re-derived y (the eight candidates above, by CC-B at the ref; the four misclassified residual hits and the two incidentals were not).

## 11. THE THREE REACH READS (ruling (a)) — RESULTS

**Clearance:** PM `1585422065354277028` (Dec 23), conditions taken: daily partitions named, Dec 22 run alone first and its runtime posted (`1585423862835847340`), one call at a time, start and finish posted (`1585423693906190487`, `1585424434506768535`), outside 02:00-03:00Z and the Dec 24 window. **Object:** `signal_eval_provenance`, partitions `_2026_12_16` … `_2026_12_22` (seven days). **Instrument:** `dt-sql` as `dt_reader`; five calls, every one exit 0, 1.9-11.8 s; scripts kept in the CC-B scratchpad (`r123_q1.sql`, `r123_q1w.sql`, `r123_q3.sql`, `r123_q3w.sql`, `r123_q3p.sql`).

**Read 1 — crypto `ind_current_volume = 0` (V-1, record leg).** 0 of 697,146 crypto rows. 696,714 (99.94%) record NULL; 432 carry a volume, all above 0. **Positive control:** the same query on the same column finds 650,535 zeros on xStock, so a zero is visible to it.
- **Why NULL, read at the ref:** a VTS crypto row whose detect returned nothing is written with the forming bar only and no indicator values (`vts-runner.ts:6148` and `:6242`, both `buildBarProvenance(ohlcData)`, commented B-NEW-53 "forming bar only"); only the signal path writes the values (`vts-runner.ts:3205-3212`). Day one by strategy: every strategy's NULL count equals its NULL-`ind_vwap` count, so the whole indicator set is absent together, not volume alone. Design, not a finding; it is the same B-NEW-53 shape and is recorded here only because it bounds what this read can see.
- **So V-1's record leg is not reached in this table for crypto:** the unknown-as-0 volume does not land in this column on 99.94% of rows (absent), and on the 432 detect-fired rows it is never 0. **The weight leg (`volume24h ?? 0` handed to the DBS store, `market-context-engine.ts:1524-1528`) remains unmeasured, as ruling (a)(i) said it would.**

**Read 2 — xStock rows recording volume 0 (V-2).** 650,535 of 4,021,247 xStock rows, **16.18%**. By day: Dec 16 111,474 / 723,702 (15.40%); Dec 17 121,726 / 788,025 (15.45%); Dec 18 151,748 / 851,446 (17.82%); Sat Dec 19 6,332 / 36,256 (17.46%); Sun Dec 20 no xStock rows; Dec 21 120,181 / 815,572 (14.74%); Dec 22 139,074 / 806,246 (17.25%). **This is an UPPER BOUND on V-2, not V-2 itself:** the record cannot tell "no ticker row in 30 minutes" from a ticker that reported 0, which is the defect V-2 describes. Record-only, as §3 V-2 states.

**Read 3 — V-1b discriminator (one instrument, two units).** Population: the 432 crypto rows with a volume, 57 symbols with three or more rows.
- **Control (single unit visible):** the seven symbols priced above about $20 (`ln px` ≥ 3.2: SOL/EUR, TAO/EUR, ZEC/EUR, ZEC/USD, VVV/EUR, VVV/USD, DASH/EUR) show a volume spread of 0.26-0.84 in log terms against a price of 3.2-6.5 — one unit each, and their magnitudes are coin counts (ZEC/EUR 3,166-5,831; TAO/EUR 4,409-6,465).
- **HIT, re-derived row by row:** PIEVERSE/USD (12 rows, price $3.73-4.76) sits in two clusters, 85,735-148,631 and 338,613-528,694, alternating within hours: Dec 16 17:02 430,607 then 23:09 85,735; Dec 17 03:27 90,988, 09:13 476,583, 11:06 112,807. The closest pair (09:13 → 11:06, prices 4.376 and 4.278) has ratio 4.22 against a price of 4.28-4.38 — the small cluster is coins and the large is USD. A real 24-hour volume does not jump about four-fold and back inside two hours repeatedly.
- **Mechanism, cited:** the serving build does not yet carry row 106's paper writers (row 106 is held at Step 6), so every row here is a VTS signal-path row, archived from `mceContext.indicators.volume` (`vts-runner.ts:1861`, `:3211`), which is the `volume24h` of the call that built the cached context (`market-context-engine.ts:1456`). The MCE key is per (asset class, symbol) (`:1266`), so a context built by the orchestrator's pattern path (USD, `signal-orchestrator.ts:2589`) is read by the VTS lane (coins). **The same call hands the same `volume24h` to the DBS store (`:1524-1528`), so the weight leg very likely carried both units at those moments too — inferred from the code, not measured.**
- **Ambiguous, not counted:** LIGHTER/USD (835,623 and 633,341 on Dec 16-17, then 120,089-124,451 on Dec 20-21) and UNI/USD (455,268 then 1.51-1.67 M a day later) change across days, where a genuine volume change cannot be excluded.
- **Reach:** 1 symbol of 57 measurable; the record population is 0.06% of crypto rows, so this proves V-1b occurs and says nothing about how often.

**Effect on §7 (a), for the proposal PM carries to Kyle:** V-1b is now MEASURED (one instrument, both units, ratio matching price); V-1's crypto record leg is not reachable from this table; V-2's upper bound is 16.18% of xStock rows; the weight leg of V-1/V-1b stays unmeasured. Disposition unchanged: propose, not fold (ruling (a)).

## 12. SECOND-PASS RULING (Langston, `1585429691706253365`, graded ref `0b5eeadb4`) AND WHAT FOLLOWS

Langston re-derived I42, JH1, I15, F5, H41 and F13 at `0b5eeadb4` and confirmed each; he spot-checked two residual N grades (`sigma-rate.ts`, `price-liveness.ts`) and confirmed them.

| # | ruling | effect |
|---|---|---|
| 1 | **F5: fold into row 123,** on two conditions: (i) the refusal is a NAMED arm with its own counter, never a silent `continue` into the existing not-evaluated bucket; (ii) the NULL census (6 of 30 xStock rows, none on a family path; 0 of 28 crypto) is a read-site, not a value: re-read `screener_filters` at Step 4 and quote it there. Outcome-neutrality is measured against today's rows only, and the ledger says so. | F5 joins P3-P5 as fold item P6 (§12.1). |
| 2 | **I42, JH1, I15, H41: propose via PM, all four.** I42 must carry the two exit legs NAMED, not as an unmeasured aside, with the discriminator: does that exit loop run in paper today. I15 carries its partial mitigation (the P-7j comment keys the smoother on the row's write time, so a stale re-read does not advance the filter; the stale price still enters the levels and the MCE). | §12.2 answers the discriminator; the four go to PM after this round. |
| 3 | **F13: the rule-18 list, as ONE cut** naming the writer (AEE `:8876`), the `storage.ts:3581` preserve entry and the two fixtures, with its §9.5(a-ii) state-write census. **`/goals/apply` is not a rule-18 item:** `updateTradingSettings` has four live call sites against a commented-out implementation, all four carried in `.tsc-baseline.json` as TS2339; it needs the rule-24 history-and-intent read, the three-outcome statement and per-site reach, and the question of whether a baseline should ever carry a TS2339 on a call folds into it (disposition 1, no new batch, no plan row). **The strategic-drive mock** is display-only, so it is off-limits until the cleanup phase: record it in `RUNNING_ISSUES` with that home, not on Kyle's list. | §12.3 is the rule-24 read. The mock is `RUNNING_ISSUES` #1276. |
| 4 | **P2 not yet complete:** JH2, JH3 and JH5 had no stated outcome; lists F-J, RS and K/L/M had no retrievable per-site record; and §10.1's residual key is weaker than §0's. | §12.4; the returns are committed verbatim in `B_PROVENANCE_LOSS_CENSUS_P2B_RETURNS.md`; §10.1 now states the key difference. |

### 12.1 F5 FOLD — P6 (to be built at Step 3, reviewed at Step 4)

`imf-evaluator.ts:147-152` reads a family path's thresholds with literal fallbacks (`lq ?? '0'`, `vn ?? '999'`, `corr ?? '0.95'`, `di ?? '0'`/`'100'`), each of which makes the filter pass. P6 replaces them with a refusal: a family-path row whose threshold is NULL refuses that family with a named reason and its own counter, distinct from the existing not-evaluated (`!row`) bucket. Today no family-path row is NULL (FAMILY_PATHS `:62` is the five `vts_*` paths; the six NULL xStock rows sit on `active_quant` or an empty path), so the change is outcome-neutral **against today's rows**; Step 4 re-reads `screener_filters` and quotes the count.

### 12.2 I42 — THE EXIT LEGS, AND WHETHER THEY RUN

`checkVWAPPullbackExit` (`strategy-engine.ts:1183`) and `checkVWAPBounceExit` (`:1242`) read the stored VWAP as `parseFloat(latestData.vwap || '0')` and return `currentPrice < currentVWAP`; with VWAP 0 that is always false, so if they ran, those exits would never fire. **They do not run in any mode today.** Their only caller is `strategyEngine.checkExitConditions` (`strategy-engine.ts:1138`, dispatching at `:1155` and `:1173`), whose only production caller is `trading-engine.ts:696`, inside `checkTradeExitConditions` (`:688`), whose only caller is `monitorActiveTrades` (`:677-685`). `monitorActiveTrades` has **no caller** in `server/`, `client/` or `shared/` (`git grep monitorActiveTrades origin/migration/aws-supabase`: one hit, the definition; the same grep returns the definition, so the instrument sees the name). `TradingEngine.start()` (`:46-75`) starts the signal orchestrator and schedules nothing else (the file has no timer or cron call); both engines are constructed at `routes.ts:113-114`. The one string-indexed use of the strategy engine (`routes.ts:10800`, an admin health check) tests `typeof` over a list of detect methods and then calls them by a switch; it names no exit method. The active exit path is the active execution engine's own `checkExitConditions` (`active-execution-engine.ts:4966`, called at `:4445`), a different method.
**So the exit legs are outcome 3 (dead code), not a live-mode reach question,** and they match the helper's I43 and I44 leads (list I, "legacy engine reading an unwritten table"). The I42 proposal to PM names them that way: the entry leg is outcome 1 on the live xStock path; the two exit legs are a rule-18 removal with `monitorActiveTrades`, each with its state-write census.
**I15** carries the mitigation as Langston stated it.

### 12.3 `updateTradingSettings` — THE RULE-24 READ

**History and intent.** The implementation and its interface line were commented out by the Phase 41F-L purge (`storage.ts:386-390`, `:999-1005`, introduced in `059986ed6`, 2025-11-03, a Replit-era commit whose message does not describe the purge); the comment states the intent: *"Trading settings methods REMOVED - Use mode-level guardrails_v2 + portfolio_state."* User-level settings were replaced by mode-level guardrails. The callers were left behind. **The ledger already met this path once:** B-SIZING-DEC-RESTORE increment 2a removed the "set max open trades" chat command because it fed this call and could only fail, and left the generic path (still fed by the max-exposure command) *"for 2b's `#1090` family"* (`B_SIZING_DEC_RESTORE_INC2A_CHANGE_LIST.md:96`; `intent-parser.ts:108-111`). Increment 2b deleted `#1090`'s orchestrator route (`DELETED_COMPONENTS_LOG.md:1120`) and the batch closed 2026-10-09; its completion report does not mention this path. The hand-off was not carried. Recorded on `#1090` as amendment 2.

**Per-site reach (at `origin/migration/aws-supabase`):**
| site | entry | reached today? |
|---|---|---|
| `routes.ts:17153` | `POST /api/goals/apply` (`:17094`, authenticated) | **Live route, no client caller** (`git grep goals/apply` over `client/`: 0; control: the same search for `api/goals` finds the summary and update calls). A direct POST with a non-empty `goals` array and a non-empty `configChanges` first writes the goals and their audit rows (`:17100-17150`), then throws `TypeError` at `:17153` and returns 500: a half-applied write reported as an error. |
| `alert-action-handler.ts:136` | `POST /api/alerts/:id/action` (`routes.ts:18630`), called by the client (`actionable-alert-modal.tsx:44`) | **Live route, unreached branch.** It reaches `:136` only for an alert of type `parameter_change` or `risk_adjustment` (`alert-action-handler.ts:37-39`). No alert writer produces either type: the literal `risk_adjustment` does appear in three server files (`predictive-adjustments.ts:118`, `bias-mitigation.ts:104`, `schema.ts:3730`), but each is a different field (an adjustment type, a decision type) that never reaches `system_alerts.alert_type`. The claim rests on the `alertType:` writer census, which is literal-keyed (a writer passing a variable would be invisible to it), and that gap is covered by the database read, not the grep; and the handler also refuses any alert without a matching action button (`alert-action-handler.ts:25-30`), which no alert writer supplies; staging's `system_alerts` holds 6,276 rows of seven other types and none of these two (read-only `dt-sql`, 2026-12-23; control: 6,260 `feed_health` rows, so the table is readable). |
| `command-router.ts:300`, `:316` | `CommandRouter` methods | **Unreachable.** The one instance (`routes.ts:117`) is never used (the only `commandRouter` hit in `routes.ts` is its construction); the file itself says it is never invoked (`command-router.ts:290-291`, citing `#136`). |

**Three-outcome statement: outcome 3, legacy that no longer fits** — user-level settings are gone by design and these are callers of the removed API. It is not outcome 1 because no site is reached in normal operation; the `/goals/apply` half-write is the one live hazard and it needs a direct authenticated POST. **Removal, not repair:** the four calls go with their dead surfaces (the `CommandRouter` class, the `parameter_change`/`risk_adjustment` branch, the `configChanges` leg of `/goals/apply`), each with its state-write census; that removal is a proposal for Kyle's list via PM, because it is outside P3-P6.
**The baseline question:** `.tsc-baseline.json` accepts `TS2339 Property 'updateTradingSettings' does not exist` at four call sites (`:129`, `:235`, `:300`). A TS2339 on a call expression is a guaranteed runtime throw, not a typing gap, so a baseline that accepts it lets CI stay green on code that cannot run. **Proposal (disposition 1, folded here as a Step-4 question, not built):** the baseline gate refuses to accept a NEW TS2339 whose node is a call; the existing four are retired by the removal above rather than grandfathered. Whether that gate change lands in this batch or with the removal is Langston's call at Step 4.

### 12.4 THE GAP CLOSED — JH2, JH3, JH5 AND THE RETURNS

| lead | site | helper's outcome | reason (helper, not re-derived) |
|---|---|---|---|
| JH2 | `routes/vts.ts:221` | N | CSV export only: `spread \|\| '0.001500'` applies when spread is undefined, and real-price records carry `spread: 0` (`vts-service.ts:926`), exported as "0.000000" under a "Slippage" header. Both numbers are unmarked non-measurements in a download; no other reader of `signal.spread` found. |
| JH3 | `routes.ts:727`, `:745` | N | display only: placeholder benchmark rows score friction 50, and `:745` defaults a telemetry row lacking a score to 50; the client shows it as a measured-looking 50. |
| JH5 | `rtb-refresh-service.ts:523` | N | the ask map key omits asset class (`mode:symbol:strategy`), but the RTB upsert conflict target is `(mode, symbol, strategy)` (`storage.ts:5049`; unique index in the initial schema), so two classes cannot both hold a row and the map cannot collide. The class-less identity itself is open `#1006`. **Live index read by Langston (`1585433984505225278`): `rtb_signals_symbol_strategy_idx` is `UNIQUE btree (mode, symbol, strategy)` on staging.** |

JH3's display-only 50 falls under the same §9.4 rule as the strategic-drive mock: AI and dashboard display, off-limits until the cleanup phase; it is noted in `#1276` with it.

**The returns:** all nine second-pass returns (F, G, H, I, J, RS, K, L, M) are committed verbatim in `Claude Comms and Packages/Change Lists/B_PROVENANCE_LOSS_CENSUS_P2B_RETURNS.md`, with headings demoted only.
**Outcome 2 and 3 leads in those returns (helper leads, NOT RE-READ by CC-B):** 25 sites — outcome 3: F9, G7, G16, G35, G37, G48, G49, G56, H11, H38, H48, H51, I12, I13, I35, I39, I40, I41, I43, I44, I45 (21); outcome 2: F11, F30, G36, I31 (4). §10.1 listed only outcome-1 candidates, so these had no disposition in the document. **Proposed:** the 21 outcome-3 leads join §5's rule-18 removal item as its second list, each re-derived and given its state-write census before any cut (I43/I44 are the exit legs of §12.2; folded into row 68 per §12.5); the 4 outcome-2 leads join §6's decision items for Kyle via PM, after CC-B re-derives each. G35 is already homed by its own comment at `#1052`, which the proposal cites rather than re-files.

REVIEWER r1: claim-only · §12.2 (exit legs never run) and §12.3 (no `updateTradingSettings` site reached in normal operation): which objects settle these, and what other states are consistent · leads: the action-button gate (added), the end line of `start()` (corrected to `:75`), the string-indexed admin use at `routes.ts:10800` (read: detect methods only); not excluded and stated: a name assembled at run time, a stale client bundle or external tool calling `/goals/apply`, and alert rows written by older code (staging holds none, read above) · re-derived y. A clean on the rest is not evidence; Langston grades the claims.

### 12.5 LANGSTON'S RULING ON THE FOLD (`1585433984505225278`, re-read at `73c8388e7`)

- **(a) P2 is COMPLETE.** JH2/JH3/JH5 stated, the nine returns committed verbatim, §10.1's key difference stated; the three-hit residual overlap stands as a stated limit.
- **(b) The baseline gate goes WITH THE REMOVAL, not into row 123.** It is an item ON the `updateTradingSettings` removal proposal, carried here and citing `#1090` amendment 2; no separate slot. Reasons: it is a CI-gate change, not runtime provenance; shipped first it would grandfather exactly the four sites it exists to catch; and the baseline is keyed (file, code, message) with no node kind (`routes.ts` 1, `alert-action-handler.ts` 1, `command-router.ts` 2 entries), so "whose node is a call" needs the diagnostic position plus a source read, which is design work.
- **(c) The 25 leads go as proposed, with one correction and one added step.** **I43, I44 and §12.2's exit legs are FOLDED into the agreed removal `SPRINT_TO_LIVE_PLAN.md` row 68 "Remove the second exit implementation" (plan row 3h.b, owner CC-C, QUEUED)**, which already names the limb from `monitorActiveTrades` to the six per-strategy exit helpers; they are cited there, not proposed again. **Added step:** each remaining outcome-3 lead (19) and each outcome-2 lead (4) gets a HOME CHECK against `RUNNING_ISSUES` and the running plan before it enters a proposal, as G35 cites `#1052`. I45 checked by Langston: definition-only at the ref, independent of the limb, a separate item.
- **(d) Reach claims confirmed**, with the two edits now made above: JH5's live index cited from his read; the alert-type claim states its discriminator (different field) and its literal-keyed limit.

### 12.6 THE HOME CHECK ON THE 23 LEADS (Langston's added step, §12.5 (c))

A helper re-read each lead and searched `RUNNING_ISSUES`, `SPRINT_TO_LIVE_PLAN`, `MASTER_PLAN`, `PRE_LIVE_SPRINT`, `POST_AUDIT_ROADMAP`, `DELETED_COMPONENTS_LOG` and the site comments at `0c5f4fa54`, by file name and symbol. Its results are leads; the two that changed a lead's standing (G7, H51) CC-B re-derived at the ref.

| lead | re-read | home | goes to |
|---|---|---|---|
| G7 `archive-regime-metrics.ts` | **NOT dead (CC-B re-derived):** the scheduler is commented out, but `routes/regime-archive.ts:226` calls `archiveRegimeMetrics` and the client posts to that trigger | `#1254` | **cite `#1254`**, no new item |
| G35 `active-filter-pool.ts` dailyRange/firstSeen | dead writer, live reader of an unwritten set | `#1052`, plan row 137 | **cite**, no new item |
| G37 `getAdaptiveLearningStats` | dead | plan row 77 covers the file (row 77's pre-audit sits on another branch; not this function by name) | **cite row 77**; Langston to confirm it is inside that cut |
| G49 `cle-orchestrator.ts` actualOutcome | legacy-only writers (`trading-engine.ts`, and `storage.closeTrade` `storage.ts:1909` whose only caller is the legacy engine) | `#578` / plan row 79 own the WRITER; the CLE read has no home | rule-18 list, cross-citing `#578` |
| I35 `signal-weight-optimizer.ts` | partly refuted: the optimizer is reachable (`routes.ts:16710`); its input is fed only by the legacy close | writer under `#578` / row 79 | decision note on `#578`, not a new item |
| F11 `cost-cache.ts:215` retained spread | confirmed | `#976` (row 123's own scope cites it) | **cite `#976`** |
| H51 `cost-drift-monitor.ts` | the monitor is never started, and its list is read by `getCostPressureFactor` (`dynamic-sizing-engine.ts:123-128`) — **but that feeds only `computeDynamicSize` (`:198`), which has no caller at the ref (`git grep computeDynamicSize`: the definition only; control: the same search finds it)** (CC-B re-derived). Dead on dead: no live sizing effect | none | rule-18 list, together with the sizing engine limb it feeds |
| H11 `fx5-24h-window.ts` | partly refuted: `getDiagnostics` (`:337-350`) is dead, `persistWindowState` (`:364`) is live | none | rule-18 list, `getDiagnostics` only |
| F9, G16, G48, G56, H38, H48, I12, I13, I39, I40, I41, I45 | confirmed dead (definition-only, or a discarded result) | none | rule-18 list, each with its state-write census |
| F30 `ready_to_buy_service.ts:2708` sqeVerdict default `'pass'` | confirmed; no writer of `meta.sqeVerdict` found | none | decision item (outcome 2) |
| G36 `active-filter-pool.ts:685-702` cached pool entry, no age | confirmed; the design comment cites reorg-B3 `#233` | none for the missing age | decision item (outcome 2), citing `#233` |
| I31 `signal-orchestrator.ts:2118-2120` dbs 0 / macro 1.0 defaults | confirmed | none (`#906`, row 147 are xStock macro, not this label) | decision item (outcome 2) |

**So (19 outcome-3 + 4 outcome-2 = 23):** 4 cite an existing home and are not proposed again (G7 `#1254`, G35 `#1052`, G37 row 77, F11 `#976`); 15 join §5's rule-18 removal item as its second list (F9, G16, G48, G49's read cross-citing `#578`, G56, H11's `getDiagnostics`, H38, H48, H51 with the dead sizing limb, I12, I13, I39, I40, I41, I45), each after its state-write census; 3 join §6's decision items (F30, G36, I31); I35 is a note on `#578`.
REVIEWER: object handed (the 23 leads, the six governance files, the ref) · "confirm or refute, then find an existing owner" · 3 partly refuted (G7, H11, I35), 5 with a home · re-derived y for G7 and H51, the rest NOT RE-READ by CC-B.

### 12.7 P6 BUILT — THE xSTOCK FAMILY-IMF NULL-THRESHOLD REFUSAL (F5, Step 3)

`server/asset_classes/xstock_spot/imf-evaluator.ts`: the five threshold fallbacks (`lqMin ?? '0'`, `vnMax ?? '999'`, `corrMax ?? '0.95'`, `diMin ?? '0'`, `diMax ?? '100'`; each makes its gate pass) are replaced by `readFamilyThresholds`, which refuses a missing or non-finite threshold. A refused family is counted as evaluated, never passed, on its own arm: `perMetric.refusedNullThreshold`, `perFamily[path].refusedNullThreshold` and counter `<path>_refused_null_threshold`, apart from the `!row` not-evaluated path. It warns once per (mode, path) per process. The counter is threaded through `eval-cycle.ts` (cycle totals) and `scanner.ts` (lifetime totals); the diagnostics route and client still read the old fields, so the new arm is in the cycle and lifetime counters but not yet drawn on the Filter Diagnostics panel.
- **Outcome-neutral claim, to be re-proved at Step 4 (Langston condition (ii)):** no `screener_filters` row on the five `vts_*` family paths holds a NULL threshold. Step 4 re-reads `screener_filters` and quotes the count.
- **Condition (ii) read, 2026-12-23 ~23:20Z (staging `dt-sql`, read-only):** `select asset_class, mode, filter_path, count(*), count(*) filter (where lq_min is null or vn_max is null or corr_max is null or di_min is null or di_max is null) from screener_filters where asset_class='xstock_spot' group by 1,2,3`. **The five `vts_*` family paths: 9 rows, 0 with any NULL threshold** (both modes for vts_trend, vts_reversal, vts_breakout and vts_oscillator; paper only for vts_strong_trend). **Positive control in the same result:** `active_quant` 2 rows with a NULL (one per mode) and the blank-path rows 4 of 4, i.e. the 6 known NULL xStock rows; the instrument sees NULLs. ⇒ P6 refuses nothing today; outcome-neutral holds at this read.
- **Seen in the same read, NOT changed by P6:** there is **no `live` row for `vts_strong_trend`** (and no `paper` row for `active_strong_trend`). In live mode that family takes the `!row` path (DB fallback returns nothing ⇒ `continue`, not evaluated), which P6 leaves as it was. Live mode is Phase 21; recorded for Langston's home call, not acted on.
- **Tests:** `server/tests/unit/b-provenance-loss-census-p6-imf-null-threshold.test.ts`, 7 cases: the reader (finite, missing, zero is a value), the wide-open control, refusal of one family with every counter, warn-once with every refusal counted, and a real VN failure staying on the VN arm. Mutation: making the reader fall back to 999 again fails 3 of 7. The 26 suites touching the eval cycle, scanner or evaluator pass (459), tsc baseline 313 = 313.

### 12.8 READ 4 — V-3 PROXY (PM-cleared `1585439682739834893`, 2026-12-23 ~23:33Z, 3 of 8 calls)

**Object:** crypto rows of `pair_scan_archive_2026_12_16` … `_22` (named daily partitions, no joins), `dbs_score = 0 AND dbs_category = 'NEUTRAL'`, over all crypto rows with a score. Dec 22 alone first (5.5 s), Dec 16-21 as one union (14.3 s), then one symbol read of Dec 21.
**Result:** **8 of 843,791 (0.00095%)**, all on Dec 21, one pair (FIDD/USD, 14:25-14:35Z, MCE series 721 bars, so the zero arrived from the scanner side, not an MCE-internal short series). **Positive control, same result:** nonzero count = row count on every day (e.g. Dec 22 93,450 of 93,450); zero with a non-NEUTRAL category 0.
**Standing:** an UPPER bound on V-3's per-pair leg as this table records it. Rows are MCE recomputes (one per pair per 60 s cache window), not evaluations; `numeric(10,6)` rounds a real |score| < 5e-7 to 0 (inflates only); the scanner-missed and short-series sentinel zeros are not separable here (the counter in the proposal would be). Reported to PM `1585440068619739318`. I15 has no record that can show it (`noteLevelRead` counts mid/last, not age); the age count rides I15's proposal.

### 12.9 STEP 4 ON P6 — PROCEED (Langston `1585440264712093898`, at `6681ff396`) AND ITS FOLD

**Ruled:** P6 and H51 only. The other 22 leads of §12.6 were ruled on reported fact and are not covered by this PROCEED. The suite and tsc figures are reported fact; the instrument is CI Test Suite green at Step 5.
**Condition applied (Q1, route yes, panel no):** `refusedNullThreshold` now passes through `buildImfFromCounters` (from `perMetric`) and `buildFamilyPaths` (per family) in `server/routes.ts`, so `GET /api/xstocks/filter-diagnostics` carries it. No client change (the extra field is ignored by the client types). Test: two route-source cases added to the P6 test file (a positive control on a field both builders already carry, then the new field in each); removing the per-family line fails the second case (9 cases, 1 failed under that mutation, file restored).
**Decision items (§6), added by this ruling, no new batch:**
- **D-4, strong_trend rows on xStock are a crossed pair.** `xstock_spot` carries `active_strong_trend|live` and `vts_strong_trend|paper` only; every other xStock family path has both modes on both prefixes, and crypto has all four (Langston's read). Live effect: `FAMILY_PATHS` (`imf-evaluator.ts:65`) is `vts_*` only and mode-independent, so in live mode the strong_trend family takes `!row` (Phase 21). The mirror half has no reader (no `active_*` family path read in `server/asset_classes` except `active_quant` and `active_pattern`). With it: the pattern lane switches `vts_`/`active_` by mode while the family gate does not. Live mode needs one answer before row 183. Not discharged by any per-mode seeding row (none names this; row 174 / `#619` is adjacent).
- **D-5, the Filter Diagnostics panel item (deferred, same file, same visit):** a panel column for `refusedNullThreshold`, and `vts-filter-diagnostics-panel.tsx:552`, which divides Family IMF Passed by `quantGlobalPassed * 4` (note at `:562`, "sum across 4 families") while the xStock family gate fans out to five paths, so that percentage can read over 100% on the xStocks tab; `imf.total` is already the right denominator in the same object. Display-only, pre-existing; whether crypto's fan-out is 4 is not established. Not fenced by the 2026-10-19 off-limits rule (the panel is on the ML page's xStocks tab, not AI Transparency; Langston checked).
**H51 home corrected:** not a fresh rule-18 entry. Its read site `getCostPressureFactor` sits inside the Dynamic Sizing Engine, whose deletion KD-119 already approved after hold and placement (`B_DB_REGIME_ENUM_ALIGN_KD119_PROVENANCE.md` row 7 `computeDynamicSize`, row 8 its weight feed). H51 points there, so the sweep does not re-propose it. Whether the never-started `cost-drift-monitor.ts` itself is covered by row 9's cost-telemetry duty repair is not established here; the rule-18 sweep checks it in its state-write census. §12.6's rule-18 list is now 14 leads.
**Test gaps named, not blocking:** no case exercises the `!row` path beside the refusal arm (the separation was read in code); the warn-once case relies on the module-level `warnedNullThresholdPaths` with no exported reset, so it depends on per-file isolation.

## APPENDIX — THE FIVE SITE READS AND THE SAMPLE, VERBATIM AS RETURNED

Each appendix is one helper's full return; only its headings are demoted so they nest here. Its outcomes are leads; only §2 and §3 above are CC-B's reads. Line numbers are at `6c5527cc1`.

### Appendix A

P2 site read, list A, code at 6c5527cc1. Counts by site (40): outcome 1 = 5 (A9, A10 for volume24h only; A21, A22, A23 narrow, entry-seed case only), outcome 2 = 2 (A17, A19), outcome 3 = 3 (A2, A12, A39), N = 30.

Path short names (all under server/): PC = services/price-cache.ts, LPA = services/live-pricing-adapter.ts, VR = services/vts-runner.ts, AEE = services/active-execution-engine.ts, SO = services/signal-orchestrator.ts. Provenance hashes are expanded in the key below the table.

| site | path:line | value | mechanism found | consumer(s) | consumer guard, or none | provenance | outcome | reason |
|---|---|---|---|---|---|---|---|---|
| A1 | optimization/analyzer.ts:249 | complexity | Scanner false positive: a proposal built in this run, not a prior row | orchestrator log, analyzer.ts:237 | not needed (log metadata) | 99442756c | N | log only |
| A2 | services/active-filter-pool.ts:577-578 | price, volume24h (`?? 0`) | `addFamilyPoolSurvivors` has no production caller (comment :234-239; grep of server) | getFamilyPool, SO:2375-2376 reads symbol only | n/a, never written | c5fa3286c | 3 | dead writer; comment cites #1052 |
| A3 | services/drift-detector.ts:134 | sigma (`stdError \|\| 0`) | calibration-file value stamped with check time; file lastUpdate not used; missing stdError becomes 0 | computeDriftScore :199-247; log, broadcast :142-155 | none (read :123-248); triggerRecalibration :280-288 is a logged no-op | a6a518876 | N | display/log only |
| A4 | services/health-monitor.ts:893,904 | queue depth | Scanner false positive: depth from this heartbeat's checkQueueHealth :398-425 | anomaly buffer :368, auto-recovery :373-375 | same cycle | 89fdb733f | N | current value |
| A5 | services/introspection-engine.ts:98 | bias confidence | computed in this detectBiases run, stamped at emit | bias-mitigation.ts:27-53 | threshold 0.6 at :44 | 30dff75c5 | N | not carried from a prior row |
| A6 | LPA:1268 | lastTradePrice | carried, with its own lastTradeReceivedAtMs (:1243-1244) | none found reading it from PriceQuote; priceCache gets the call's own print (:1290,:1295) | age travels | c501bded3 | N | provenance carried |
| A7 | LPA:1369 | lastTradePrice | entry seed carries print plus original receipt time (:1369-1370) | as A6 | age travels | ba36cc5ad | N | provenance carried (seed's own `price` is a separate matter, see A21-A23) |
| A8 | services/micro-execution-service.ts:274 | currentPrice | snapshot price broadcast with send time; snapshot time is forwarder time (:170), not observation time | contextBridge broadcast :267-278 | none (read :206-298); forwarder filters cachedAt <= 1000 ms (LPA:579-580) | cdb80a4f0 | N | display event only |
| A9a | PC:938-939,955 | ask, bid, sideSizes | carried with their own sidesCapturedAtMs/writer (:947-955); cold `?? price` with null stamp | touch ladder (core/calculations/touch-price.ts:225-244); SO:3079-3080 agreement probe | ladder dates sides by sidesCapturedAtMs/venue stamp; the probe SO:3075-3087 has no age check (shadow only) | 77b171d90; d414ed482 (`?? price`); 44caa1894 (sideSizes) | N | decision readers get the side stamp |
| A9b | PC:940-942 | volume24h (`?? 0`), high24h/low24h (`?? price`) | carried with no stamp of its own; only restTickerRow :525-527 writes real values | volume24h: SO:2856 -> computeContext SO:2921; VR:1668, VR:5863 -> market-context-engine.ts:1456 and DBS weight :1524-1529 -> core/metrics/directional-bias.ts:161-162. high/low: no cache-row reader found (MCE computes from OHLC :1278) | none (read SO:2852-2865, MCE:1524-1529, directional-bias.ts:156-200) | d414ed482 | 1 (volume24h) | a cold 0 or old volume weights global DBS and is archived as current volume |
| A10 | PC:1005-1006,1015 | ask, bid, sideSizes | same rules as A9a in updateFromRest; venue stamp nulled with new sides | as A9a | as A9a | 69c9d8d1b; 44caa1894 | N | stamped |
| A10 | PC:1007-1009 | volume24h, high24h, low24h | same as A9b | as A9b | none | d414ed482 | 1 (volume24h) | same chain |
| A11 | services/telemetry-aggregator.ts:317-318 | volZ/trendZ history | rolling array, no per-sample time; lastUpdated refreshes even when the sample had no volZ (:285-290) | computeMappingDrift :442-467; routes.ts:1813,1876 | none per sample (read :281-319, :440-471) | f62573413 | N | only API/CSV readers found |
| A12 | services/telemetry-repository.ts:185-202 | telemetry fields | saveTelemetryBatch has zero callers (grep of whole repo, *.ts, excluding node_modules: only the definition) | none | n/a | d4227c5e3 | 3 | dead |
| A13 | VR:3902-3911 | regime, limit, mode, policy, fee rate | the trade's own at-open values; openedAt and droppedAt both passed | persistNeverFilledRecord (services/vts-service.ts:684) | openedAt dates them | b48aef51f; 40b438847 (branch reason) | N | event record of one trade |
| A14 | VR:3963 | transactablePrice, limit | Scanner false positive: not a row; price is re-read per tick (crypto touch with max age :3926-3929, xStock guarded ask :3946), limit is the resting order | evaluatePendingMaker :3961 | age bound :3927; quoteArrivedAtMs :3965 | 16ab0293b | N | guarded |
| A15 | VR:3989-3998 | as A13 | same, deadline drop | persistNeverFilledRecord | openedAt | b48aef51f | N | same |
| A16 | VR:4437-4454 | twin fields | trade's own values; openedAt and closedAt | persistTwinClosedRecord (vts-service.ts:747); comment VR:4423-4429: no stats/ML | openedAt | b48aef51f | N | provenance clear |
| A17 | VR:4563-4638 (finalScore :4586) | at-open snapshot; finalScore `?? 0` | at-open values with entryTime (comment :4602 "from trade OPEN snapshot"). finalScore is no longer written by producers (comment :703), so 0 is stored as a value | vts-service.ts:933,:978 (closed record, JSONL); ml-calibration.ts:152,:178-188 -> logRecommendations :234-255 | none for finalScore (read vts-service :914-1063, ml-calibration :127-200) | 254c00d8d (finalScore); 33df23802 (originalSignalId) | 2 (finalScore); other hits N | deliberate "#558 A2: coalesce"; a 0 is not distinguishable from measured 0. ML output found only as a logged suggestion |
| A18 | VR:5498-5499 | chosenSlippage, chosenSpread | chosen leg's cost fractions from the same registration, passed to planTwin | planTwin VR:5481; missing gives chosen_leg_unpriced :5509 | finite check per :5509-5510 (planTwin body NOT VERIFIED) | eea2dca65 | N | same-moment values |
| A19 | services/cle-orchestrator.ts:442-447 | filter thresholds | newest paper calibration copied into a new live row; no age check on the paper row (no maxAgeHours at :429); new row gets a fresh timestamp | staleness check :419-424; confidence input :563-575; routes.ts:3357 (display, other getter) | none (read :410-450); source 'paper-fallback' and paper id kept in reason :448-449 | 19935c1d8 | 2 | deliberate marker (comment :439); source age is lost. No scanner-filter reader found |
| A20 | services/factor-replay-core.ts:420,430 | pnl_fraction, exit_reason | copied from the trade file and labelled source 'file' | replay outcome record | file kind/conflict check :419 | 6f8eeea5d | N | label is accurate |
| A21 | LPA:706-710 | xStock cached price | relabelled 'last_known_good'/'xstock_rest_gate_reserve', observedAt carried. A prior 'entry_seed' row passes the same predicate (:700) | written back to cache (:634-665; producer cacheable, :221) -> getPriceWithFallback -> AEE:4044 rejects; active-portfolio-manager.ts:315-319 and active-engine-service.ts:448-562 accept | exit: venue-source gate AEE:4044. Flatten/reconcile: only source != 'no_reliable_price' | b95d8e708 | 1 (narrow: seed row only) | entry price can be re-served as last_known_good; real prior reads are N (age kept) |
| A22 | LPA:768-772 | crypto cached price | same relabel when all APIs fail (:763) | as A21 | as A21 | b95d8e708 | 1 (narrow: seed row only) | same |
| A23 | LPA:806-810 | cached price on fetch exception | same (:801) | as A21 | as A21 | b95d8e708 | 1 (narrow: seed row only) | same |
| A24 | VR:6228 | finalScore | Scanner false positive: the VirtualSignal omits finalScore (:2800), so this passes undefined | archiveSignalEval; signal-eval-archiver.ts:541 stores null | isFinite check signal-eval-archiver.ts:559 | 977d3ff04 | N | stored as absent |
| A25 | asset_classes/xstock_spot/book-state-tracker.ts:784 | retained ring | test-only peek; no production caller | tests | n/a | f07c86c37 | N | test hook |
| A26 | core/observability/entry-gate-evidence.ts:109 | 'start'/'end' marker | Scanner false positive: value is a state string | evidence records :107-113 | n/a | 1deac6de4 | N | not a measurement |
| A27 | core/rtb/ready_to_buy_service.ts:1518 | row from this pass | pass-local map (:1504); queuedAt is read at :1513 | _classifyUnmatched | incarnation match :1513-1514 | 8864083d1 | N | not a cache |
| A28 | ready_to_buy_service.ts:1547 | same | same | same, :1546-1548 | writer matches incarnation (comment :1545) | 8864083d1 | N | same |
| A29 | services/drift-dashboard-aggregator.ts:316 | prior regime | Scanner false positive: loop-local, value is a string | dashboard flicker % :327 | n/a | eb790763c | N | display |
| A30 | services/factor-replay-core.ts:204 | trade by id | one-run identity index; id match needs no TTL | :205-209 | class/symbol agreement :206 | 6f8eeea5d | N | not a staleness read |
| A31 | LPA:1000 | previous price for mock | used only in mock mode, set by ENABLE_MOCK_PRICING=true (server/index.ts:1108-1110); staging env NOT VERIFIED | fetchPrice cache write | AEE:4044 refuses non-venue sources; flatten gate does not | f60f958c0 | N | off unless mock env set |
| A32 | micro-execution-service.ts:228 | price snapshot | snapshot time never read; snapshot never expires | delta trigger :253-294 -> triggerSymbolCheck :390-398, log only (TODO) | none (read :227-298) | c5140ed6a | N | no decision downstream |
| A33 | services/passive-archive/equity-spot-archiver.ts:246 | equity tick | raw getter returns tsMs and observed with the price | AEE:495, :1205, :3511; book-state-tracker.ts:686; rtb-retirement-ask.ts:58; active-dispatch.ts:220 | services/execution/depth-source.ts:86-97; AEE:3537-3543; rtb-retirement-ask.ts:60-76; active-dispatch.ts:94-98. assessBookStateNow has no age check, declared at AEE:1263-1269 with stale_book/liveness downstream (those NOT VERIFIED) | 184c41881 | N | consumers guard |
| A34 | VR:3834 | crypto price | map comes from getBatch, which serves only rows younger than the bucket interval or re-fetches | VTS exits :3874-3875 | PC:715 (60000 ms, PC:242), on lastUpdatedAt | d3935c422 | N | age-filtered at source |
| A35 | VR:4860 | crypto price | same (getBatch :4820-4824) | shadow exits :4883 | PC:715 | d3935c422 | N | same |
| A36 | VR:5815 | crypto price | same (getBatch :5735) | VTS eval :5816 onward | PC:715 (the row's volume24h is covered by A9b) | d3935c422 | N | same |
| A37 | utils/market-events.ts:243 | last regime | Scanner false positive: string tracker | logMarketEvent :245-260 | idle re-seed :229-241 | 26be9a8c2 | N | event log |
| A38 | utils/market-events.ts:282 | last friction band | same | :286-294 | :269-281 | 26be9a8c2 | N | event log |
| A39 | utils/market-events.ts:315 | getLastKnownState | only callers are tests (grep of server, client, shared, scripts) | none in production | n/a | 93e05d467 | 3 | dead export |
| A40 | utils/market-events.ts:348 | regime at init | seeds only when unset | tracker | voteStatus LIVE :348 | 26be9a8c2 | N | seeding |

Provenance key (`git log -S "<line text>" --reverse --format="%h %ad %s" --date=short`, first line; where the exact line was long or generic a distinctive fragment or enclosing symbol was searched)
- 99442756c 2025-10-11 Add new task to schedule optimization analysis runs
- c5fa3286c 2026-03-23 Batch 22: Architecture B — Family-Specific Filter Paths
- a6a518876 2025-12-27 Add strategy drift detection and auto-recalibration
- 89fdb733f 2025-11-02 Add automated anomaly detection and self-recovery to system monitoring
- 30dff75c5 2025-10-18 Add self-analysis and bias mitigation capabilities for improved trading decisions
- c501bded3 2026-09-11 B-PRICE-SIDE-BY-JOB Step 3 P-7i: the venue's real last trade is kept beside the midpoint instead of being overwritten by it
- ba36cc5ad 2026-09-11 B-PRICE-SIDE-BY-JOB Step 4 r2 (chunks 2-3, chunk-1 conditions): the re-warm is current, the skip alert names the streak, the last-trade pair never splits
- cdb80a4f0 2025-10-26 Enhance trading system with micro-execution and price forwarding capabilities
- 77b171d90 2026-09-27 B-REST-SIDES-TO-CACHE Step 4 conditions met (increment 2): the WS writer stores only a named pair; discontinuities completed
- d414ed482 2025-12-22 Update system performance and cache hit rates
- 69c9d8d1b 2026-09-27 B-REST-SIDES-TO-CACHE Step 3 (increment 2): REST sides into the cache, one pairwise side rule, push field honest, writer named by channel
- 44caa1894 2026-11-07 B-PRICE-SIDE-BY-JOB KD-19 Step-3 P3 + P4 (ticker half): the top-of-book size rides with the sides it was stated with
- f62573413 2026-01-23 Add detailed strategy drift score analysis and reporting
- d4227c5e3 2026-01-08 Implement persistent intelligence for reliable telemetry storage
- 40b438847 2026-10-15 B-CLASS-LEG-FILL-MODE implement policy and fill provenance
- b48aef51f 2026-07-02 P19-B7.2c Step-3: pending maker-fill lifecycle (paper+VTS) + twins + never-filled records
- 16ab0293b 2026-09-15 B-PRICE-SIDE-BY-JOB 8a-P3 Step 3: every crypto maker fill, placement check and VTS exit on the transactable side
- 254c00d8d 2026-07-27 B-RETIRED-SCORE-REMOVAL A2: retire the VTS-persisted trade-record finalScore (both lanes, A1-mirror)
- 33df23802 2026-04-29 B67.0 follow-up #2 — thread original VTS signal id through to JSONL for replay join
- eea2dca65 2026-09-30 B-PRICE-SIDE-BY-JOB 8a-P4c Step-3, increment 3a-ii: P14 per-leg VTS friction, recomposed at close (plan §C3.8, #1118)
- 19935c1d8 2025-10-09 Implement automated learning and calibration for trading strategies
- 6f8eeea5d 2026-12-13 B-VTS-REPLAY-GAPS: match each VTS learning record to its own trade by identity and score it with that trade's result (P-1, P-2, P-3, P-5, P-6 part)
- b95d8e708 2026-08-23 B-EXIT-PROVENANCE Step-3 stage 1: the producer union, the origin time, and a narrowing that makes a fourth producer a compile error
- 977d3ff04 2026-05-05 B70.1 Commit A — VTS reject_stage signal_eval hooks
- f07c86c37 2026-09-24 B-BOOK-STATE-RESTART-DURABLE Step 3: the xStock book-state rings survive a restart (3n.q8, #1066)
- 1deac6de4 2026-11-25 B-ENTRY-GATE implement increment D prospective evidence
- 8864083d1 2026-12-23 B-RTB-REFRESH-INCARNATION Step 3: the refresh write-back, the bulk delete and the promotion claim match one incarnation (id, queued_at)
- eb790763c 2026-04-22 B64a: Regime & Strategy Drift Dashboard tab (closed-trades observation lens)
- f60f958c0 2025-10-25 Add real-time price updates and improve AI module caching
- c5140ed6a 2026-12-02 B-SYMBOL-CLASS-IDENTITY Step 3 P8: regime-phase store and micro-execution adopt the shared instrument key
- 184c41881 2026-07-16 P19-B8.5 xstock open-position marks (fix-on-find, Langston design-APPROVED + Step-4 APPROVED): the exit monitor's venue leg for xstock-class positions = the Kraken WS-EQUITIES feed's latest tick (... subject truncated here)
- d3935c422 2026-12-02 B-SYMBOL-CLASS-IDENTITY Step 3 P6b: the shared price cache is keyed by (asset class, symbol)
- 26be9a8c2 2026-06-11 B-4.7 chunk A (LOCAL, pre-Langston-diff-A): per-class dominant regime — ... (subject truncated here)
- 93e05d467 2026-01-14 Add definitions and improve entropy calculations for analytics

OUTCOME 1 CANDIDATES

1. A9b/A10, cached 24h volume (one defect, two writers).
   - Site: PC:940 and PC:1007 write `volume24h: existing?.volume24h ?? 0` while stamping lastUpdatedAt. Only the REST ticker row (PC:525) writes a real volume, and the row has no volume timestamp.
   - A row first created by a WebSocket write or an adapter write holds 0 until a REST ticker pass writes that key. After that the value is carried for as long as REST does not rewrite it.
   - Consumers: SO:2856 `cachedPrice?.volume24h || 0` -> computeContext at SO:2921; VR:1668 and VR:5863 `priceData.volume24h ?? 0`.
   - Missing guard: none at SO:2852-2865; getBatch PC:715 checks row age (lastUpdatedAt), not volume age.
   - Decision/record: market-context-engine.ts:1524-1529 passes it to directionalBiasStore.updatePair as the pair's weight; directional-bias.ts:161-162 uses it as weight in the global DBS weighted median (`?? 1` covers only a missing key, so 0 stays 0). It is also indicators.volume (MCE:1456), which SO:3170 and VR:3211 hand to the signal-eval archive.
   - Not measured: how often the value is 0 or old at read time. That global DBS then feeds regime/trading decisions was not traced here (hypothesis). The volume is REST `v[1]`; its unit was not checked.

2. A21/A22/A23, an entry price re-served as last_known_good (narrow).
   - Seed: AEE:9036 calls seedLastKnownGoodPrice; LPA:1357-1365 stores the entry price with source 'entry_seed' and observedAt = now (skipped only if a real row is under 60 s old, :1349-1354).
   - Relabel: if the next fetch cannot get a venue price (xStock: always takes the REST gate :698-713; crypto: REST failed :763 or threw :801), the only predicate is price > 0 and a finite observedAt, so the seed becomes source 'last_known_good'. fetchPrice writes that back to the cache (:634-665; LPA:221-227 marks these producers cacheable).
   - Missing guard: active-portfolio-manager.ts:315 and active-engine-service.ts:452 reject only 'no_reliable_price'.
   - Decision/record: the reconcile path books the trade row at this quote with exitPriceSource and exitObservedAtMs (active-engine-service.ts:558-562). It is stamped 'synthetic_reference' and stated to be outside learning (:440-442), and the comment at :442 says "never booked at its own entry", which this path would contradict. The paper flatten uses it as the request price (slippage reference; a book with bids is walked regardless, active-portfolio-manager.ts:375-376).
   - Guarded: the engine exit path rejects it (AEE:4044).
   - Reachability is inferred from code, NOT VERIFIED on data: it needs a flatten or reconcile after a seed and before any real price write (the xStock exit cycle overwrites at AEE:4006). The unrelabelled 'entry_seed' row is also accepted by those two gates.

Noted outside the site list: SO:3075-3087 (feed-agreement shadow probe) reads cached bid/ask with no stamp, so a cold row's bid == ask == price can enter its statistics. recordFeedAgreement itself was NOT VERIFIED.

SITES NOT READ: none. Parts not verified: the planTwin body (A18); the stale_book and liveness guards named by the comment at AEE:1263-1269 (A33); the staging value of ENABLE_MOCK_PRICING (A31); whether the fetch-all timer and drift detector are running live. Absence claims rest on greps of server/ (plus client/shared/scripts where stated); tests were excluded.

### Appendix B

**Scope.** I read all 49 sites (B1-B49) at `6c5527cc1`, read-only. `HEAD` was that commit and `git diff --stat` showed nothing under `server/` or `shared/`. Paths below are relative to `C:/DawnTraderV3-new/server/`. "Intro" is the first line of `git log -S` on the site text for that file.

| site | path:line | value | mechanism found | consumer(s) | consumer guard | provenance (intro) | outcome | reason |
|---|---|---|---|---|---|---|---|---|
| B1 | asset_classes/xstock_spot/book-state-tracker.ts:551,552,558 | run and frame counters | 0 on a new comparator chain is a true count | escape tests :372-385, :425-445; logs active-execution-engine.ts:3674,3898 | `prev &&` :372, :416 | 7b000c18d 2026-09-19 8a-P4a; 546cda86e 2026-10-10; 3ad89b699 2026-09-03 | N | counters, not measurements |
| B2 | asset_classes/xstock_spot/friction-sample-store.ts:112-113 | depth -1 | explicit absent sentinel | store map :83; no reader of the stored depth found (grep `askDepthUsd\|bidDepthUsd`, non-test) | none needed; spread readers check age :135 | 0cfd7e361 2026-06-11 | N | sentinel, no depth reader |
| B3 | asset_classes/xstock_spot/scanner.ts:712-713 | depth -1 | sentinel from a 20-minute median query | global-filter.ts:137; pattern-filter.ts:226,288; imf-evaluator.ts:116; eval-cycle.ts:1304; scanner.ts:892 | `>=0` or `>0` at those lines | 20f975441 2026-05-30 B.1.5 | N | consumers guard it |
| B4 | core/cache/cost-cache.ts:254-255 | spread 0.001, slippage 0.0005 | seed on a cache miss, marked `seed_default` (:260) | core/math/cost-model.ts:232 (`getCachedCostMetrics`), then expectancy.ts:584, signal-orchestrator.ts:1219,2257, ready_to_buy_service.ts:869, trailing-exit-controller.ts:1124, vts-runner.ts:2157 | none in trading: cost-model.ts:232-236 takes values only; the mark is read by diagnostics (routes.ts:8443-8520) | 2a0cc18bb 2026-06-10; mark added by 9a2f6ca7f | 2 | Deliberate: cost-cache.ts:64-65 says "Values are unchanged... marks are read through `getCostProvenance`... only". Owner call; an unmeasured default does reach EV |
| B5 | core/filters/signal_quality_evaluator.ts:295,301 | tally counts | counter increment | `getEntryWindowTally`, hourly log :283-292 | n/a | f140ca549 2026-11-05 | N | counter |
| B6 | core/metrics/directional-bias.ts:162 | weight 1 | `volumes.get(symbol) ?? 1` | weighted median :180-200 | both callers set a volume for every scored key (directional-bias-store.ts:314-318, :405-411) | 5bfa63bd1 2026-03-05 | N | fallback unreachable from these callers |
| B7 | core/strategy-analyzer.ts:94-95 | winRate, avg 0 | literal branch inside a non-empty group loop | none: no importer found (server, shared, client/src, scripts, package.json) | n/a | e99db62cd 2026-01-17 | 3 | dead file |
| B8 | routes.ts:3838 | reason text | default audit string | `updateSystemContext` :3834 | n/a | 017f56ffd 2025-10-23 | N | audit label |
| B9 | routes.ts:5321 | price 50000 | mock price in the dry-run route | telemetry-service.ts:73-99 buffer; health-monitor.ts:1093-1105 ignores `dryrun_trade` | event typed `dryrun_trade`, `simulated:true`; "no DB write" :5340 | 1523463e2 2025-11-02 | N | labelled simulation |
| B10 | routes.ts:12301 | balance, cumPnl | cum starts at 0; balance is null before any anchor | client mode-dashboard-tab.tsx:268-300 | null balance marks the relative segment (comment above :12283) | 9750772b9 2026-07-06 | N | display |
| B11 | routes.ts:16160 | confidence 1.0 | 1.0 when no signal weights exist | `/metrics/strategies` response; client consumer NOT VERIFIED | none; read :16129-16135 | 930d86771 2025-10-08 | N | display only, though it cannot be told from a real 1.0 |
| B12 | routes.ts:16243 | confidence 1.0 | same, paper route | `/paper/metrics/strategies` response | none; read :16213-16243 | 930d86771 (same string) | N | display |
| B13 | scripts/audit_bluechip_inclusion.ts:129,141 | volume24h 0 | `?? 0` in a manual audit | report JSON in audit/reports | `> 50M` test excludes 0 | 698266bd9 2026-01-12 | 3 | no caller found (not in package.json) |
| B14 | services/active-execution-engine.ts:1452 | skip streak | counter | threshold check :1497-1520 | n/a | 06560c299 2026-07-15 | N | counter |
| B15 | services/active-execution-engine.ts:5596 | refusal streak | counter | cap test :5626-5628 | n/a | 51e35b195 2026-09-19 | N | counter |
| B16 | services/active-execution-engine.ts:5643 | alert body text | scanner false positive: conditional prose | `addAlert` | n/a | bb31b4923 2026-09-19 | N | text |
| B17 | services/active-filter-pool.ts:577-578 | price, volume 0 | inside `addFamilyPoolSurvivors` (:546), which has no caller | `getFamilyPool` is read, but nothing writes the pool | n/a | c5fa3286c 2026-03-23 | 3 | dead writer; comment :234-240 says "ZERO CALLERS", homed `#1052` |
| B18 | services/amr-input-health.ts:174 | detail 'absent' | reason label on a `fresh:false` reading | health readings | `fresh:false` on the same object | 0e62ad97f 2026-06-11 | N | states absence |
| B19 | services/back_audit_engine.ts:723 | message | label | audit check list | `passed` flag beside it | dce46041d 2025-12-28 | N | text |
| B20 | services/circuit-breaker.ts:246-247 | counts 0 | reset on close; `undefined` otherwise leaves the column | clusterCircuitBreaker row | n/a | 96e37dc80 2025-10-18 | N | deliberate reset |
| B21 | services/health-monitor.ts:894,905 | threshold | constant recorded beside the measured `value` | anomaly list | n/a | 89fdb733f 2025-11-02 | N | config |
| B22 | services/market-context-engine.ts:460 | dbsSlopeMin 0.0 | legacy field; classifier uses the momentum gate | only regime-age-factor.ts:195 `slope_min_threshold` metadata (marked legacy) | not used for gating (market-regime.ts:315-321) | decf5b801 2026-05-05 B70.3 | 3 | superseded field, still copied into ablation metadata |
| B23 | services/market-context-engine.ts:1014 | 0.0 | same field at load | B22 | same | decf5b801 | 3 | comment: "unused at runtime" |
| B24 | services/market-context-engine.ts:1828 | regimeScore 50 | `raw` is the regimeResult (:1484), which carries regimeScore (market-regime.ts:372) | vote average :1842, then market-indicators.ts:470,567 and routes.ts:8785 | none; effectively unreachable outside test seeds | 1cc292fe9 2026-06-11 | N | fallback not reached; display |
| B25 | services/market-data/volume-classifier.ts:128 | volume 0 | `\|\| 0` on parse | `deriveTiers` | `.filter(vol > 0)` | 30b753e5b 2025-12-30 | N | zeros dropped |
| B26 | services/market-scanner.ts:797 | spread 0 when no bid | marked `scanner_default` (:799) | cost cache, then the B4 consumers; fx5 `resolveFx5Spread` | none in trading | 7660870bd 2026-01-13; mark 9a2f6ca7f | 2 | Recorded and deliberately unrepaired (core/cache/scanner-spread.ts, #976 C-3, "Kyle's list"). Same file: fx5 can re-stamp this 0 as `measured` |
| B27 | services/ohlc-bars.ts:98-99 | refusal counts | counter | `GET /diagnostics/bar-time-contract` (routes.ts:13419) | n/a | 0919b7be8 2026-12-23 | N | counter |
| B28 | services/passive-archive/equity-spot-archiver.ts:361 | snapshot epoch | counter | gap rings :359 | "Record-only: no gate reads it" :235 | aa09a8bec 2026-12-13 | N | record-only counter |
| B29 | services/passive-archive/ohlc-batch-writer.ts:722 | dedupe key | scanner false positive | `addAlert` | n/a | ad48a2841 2026-12-04 | N | identifier |
| B30 | services/price-cache.ts:940 | volume24h 0 or carried | WS write on a row with no volume stores 0 | signal-orchestrator.ts:2854-2856, then :2921 | none (:2858 checks price only) | d414ed482 2025-12-22 | 1 | see below |
| B31 | services/price-cache.ts:1007 | volume24h 0 or carried | same, in `updateFromRest` | same | none | d414ed482 | 1 | see below |
| B32 | services/retraining-freeze-controller.ts:56 | lastKnownFriction | constant seed | none: no importer found in server or shared | n/a | 29a1107d4 2026-01-02 | 3 | dead file |
| B33 | services/rtb-refresh-service.ts:506 | feedWindowMs | config recorded with the counts it describes | level-basis.ts:925,1056 snapshot | n/a | 0ee2006b4 2026-09-06 | N | config |
| B34 | services/rtb-refresh-service.ts:582 | size | scanner false positive: computed sum (:571-580) | `getBucketStats` | n/a | 8dd10c747 2026-05-27 | N | real total |
| B35 | services/signal-orchestrator.ts:3050 | feedWindowMs | config | level-basis.ts:925 | n/a | 96ffa82fe 2026-09-06 | N | config |
| B36 | services/signal-weight-optimizer.ts:295-296 | correlation, sample 0 | carries the stored row; `\|\| 0` only for empty | `upsertSignalWeight`; readers are routes (display) and the optimizer | n/a | 12b60904e 2025-10-06 | N | no trading reader found |
| B37 | services/signal-weight-optimizer.ts:326-327 | same | short leg | same | n/a | 12b60904e | N | same |
| B38 | services/strategy-validator.ts:172 | volume '1000' | synthetic test candles | `/` validation route (routes.ts:14773), writes a markdown report | no DB write seen | 53ca657f5 2025-10-12 | N | synthetic harness |
| B39 | services/vts-rail-reporting.ts:293 | sweep count | counter | stuck-member list :340-341 | n/a | 7977b2d01 2026-10-16 | N | counter |
| B40 | services/vts-runner.ts:1808 | feedWindowMs | config | level-basis.ts:925 | n/a | 96ffa82fe | N | config |
| B41 | services/vts-runner.ts:4359 | exitReason | explicit `timeout_unpriced` with null price | close loop :4397-4399 | `exitPrice === null \|\| ...` :4399 | b24b755cd 2026-10-02 | N | absence is stated |
| B42 | services/vts-runner.ts:4529 | finalScore 0 | the trade record no longer carries finalScore, so 0 is stored | telemetry-aggregator.ts:299, composite :665 (weight 0.4), ideal pool :702, adaptive-scan-manager.ts:208; persisted :344 | none | 254c00d8d 2026-07-27 | 2 | Deliberate (#558 A2: "Zero decision/admission/ranking/sizing change"). The stored 0 looks measured; I found no `telemetry_history.finalScore` reader |
| B43 | services/vts-runner.ts:4976 | exitReason | same as B41, shadow lane | `shadowClose` | null price is preserved | b24b755cd | N | stated |
| B44 | services/vts-runner.ts:6275 | finalScore 0 | same as B42, at open (literal omits it, :2834) | same as B42 | none | 254c00d8d | 2 | same |
| B45 | services/vts-runner.ts:6970,6981 | state 'open'; '+' sign | label default; the sign hit is a false positive | routes/vts.ts:949, :1074 | display | b48aef51f 2026-07-02; f5aef6aa1 2026-01-21 | N | display. Note: distance falls back to entry price when no live price (`priceForCalc`, just after :6920) |
| B46 | services/vts-runner.ts:7020,7022 | finalScore 0; expectedEdge | `expectedEdge` falls back to predictiveConfidence, a different quantity | routes/vts.ts:949, :1074 | none | 254c00d8d; 89f8bcb0c 2026-04-01 | N | display/CSV only, but it is a relabel |
| B47 | utils/export-csv.ts:222,237,244 | resting price, reason, mode | never-filled rows | routes/vts.ts:970, :998, :1096 | `never_filled`, `countsInAggregates:false`; filtered at :999-1004 | b48aef51f; 40b438847 2026-10-15 (:237) | N | typed and excluded |
| B48 | utils/export-csv.ts:318,328,329 | 'UNKNOWN'; target, stop 0 | export defaults | /ml/closed, CSV, analytics (does not use them) | none | f5aef6aa1 | N | display/export |
| B49 | utils/export-csv.ts:359,360,362 | scores 0 | export defaults; finalScore is now always absent for new trades | same | none | f5aef6aa1 | N | display/export; 0 cannot be told from measured in the CSV |

#### OUTCOME 1 CANDIDATES

**B30 and B31: unknown 24h volume is stored as 0 and used as a measured weight.**

1. **Site.** `services/price-cache.ts:940` (WebSocket write) and `:1007` (REST-adapter write) store `existing?.volume24h ?? 0`. With no prior row the volume is 0. With a prior row, the old volume is carried with no age of its own.
2. **Consumer.** `services/signal-orchestrator.ts:2854-2856` reads `cachedPrice?.volume24h || 0`. The only guard that follows is on price (:2858). The value goes into `computeContext` at :2921.
3. **Decision input.** `services/market-context-engine.ts:1522-1528` calls `directionalBiasStore.updatePair(..., volume24h ?? 0)` for crypto. `core/metrics/directional-bias-store.ts:317` passes it to `core/metrics/directional-bias.ts:137-200`, where it is the weight in the global DBS weighted median. A 0 weight silently drops the pair. If every weight were 0, the loop at :195-199 would return the lowest score.
4. **Records.** The same 0 is `indicators.volume` (`market-context-engine.ts:1456`). It is archived as `ind_current_volume` (`signal-orchestrator.ts:3170`, `services/data-archive/signal-eval-archiver.ts:622`) and as pair-scan `volume24h` (`market-context-engine.ts:1582`).
5. **Missing guard.** Nothing distinguishes "not yet fetched" from zero volume, or checks the volume's age.
6. **NOT VERIFIED.** I did not establish how often, or for how long, a row holds 0. `refreshBucket` and `getBatch` write real volume through `restTickerRow` (`price-cache.ts:525`), so it may be a short cold-start window. `getBatch` also treats a recently pushed row as fresh (:714-716). The VTS lane has the same `?? 0` shape (`vts-runner.ts:1668`, `:5863`).

**For the owner, on the outcome 2 rows.** B4 and B26 also put an unmeasured cost default into EV and friction with no guard. I graded them 2 only because the code says in writing that values were left unchanged. Under a strict reading of outcome 1 they would qualify.

**Limits.** "No importer" and "no caller" (B7, B13, B17, B32) rest on text greps over the places named in the rows, which is not proof of absence. I did not verify that the client fetches the B11 and B12 endpoints.

SITES NOT READ: none.

### Appendix C

**Scope.** All 68 sites in the C list, read at `6c5527cc1` (HEAD; `git diff --stat` on `server/` and `shared/` is empty). Read-only; no tests or network.

**Tally.** Outcome 1: 3 (C29, C34, C36). Outcome 2: 2 (C19, C55). Outcome 3: 5 (C4, C16, C24, C66, C68). The other 58 are N.

**Path keys.**
- `svc` = `server/services`, `core` = `server/core`
- `AEE` = `svc/active-execution-engine.ts`, `RTB` = `core/rtb/ready_to_buy_service.ts`, `VTS` = `svc/vts-runner.ts`
- `TEC` = `svc/trailing-exit-controller.ts`, `WSA` = `server/exchanges/kraken/kraken-websocket-adapter.ts`
- `CC` = `core/cache/cost-cache.ts`, `CM` = `core/math/cost-model.ts`

**Provenance** is the first line of the rubric's `git log -S` command (hash, date, subject). Long subjects are cut with "…".

| site | path:line | value | mechanism found | consumer(s) | consumer guard | provenance | outcome | reason |
|---|---|---|---|---|---|---|---|---|
| C1 | `core/learning/adjustment-explainability.ts:207` | weight delta | scanner false positive: the delta is a change amount; the entry time goes to `evaluationPeriod` | explanation object, same function | none needed (read :100-240) | `ada70cd22 2026-01-29 Saved progress after completing a task` | N | no age-sensitive value |
| C2 | `core/rtb/rtb-price-retirement.ts:63` | ask | the age is re-computed before the pass | retire/hold decision | :58-59 | `40306a0a0 2026-10-12 B-RTB-REFRESH-LIVE-PRICE Step-3: …` | N | guarded |
| C3 | `server/index.ts:1203-1204` | price | quote time dropped; `updatePrice` re-stamps `Date.now()` each second (`svc/micro-execution-service.ts:167-171`) | `microCheck` :228 → `triggerSymbolCheck` :293/:390 | only the adapter's cache TTL (`svc/live-pricing-adapter.ts:580`) | `c5140ed6a 2026-12-02 B-SYMBOL-CLASS-IDENTITY Step 3 P8: …` | N | relabel is real, but the end point only logs and broadcasts |
| C4 | `server/routes/vts-audit.ts:99` | price | time dropped into `lastPrices` | `svc/vts-service.ts:320` → `updateOpenTrades` :328 over `virtualTrades` | none (read :305-372) | `71bd9bc40 2025-12-28 Integrate live trading data into the simulation environment` | 3 | grep found no `virtualTrades.set`, so the loop is over an empty map |
| C5 | `server/scripts/b75-retention-sweep.ts:1160` | byte count | scanner false positive: a size, not an observation | manifest row :536 | n/a | `2cb290d6f 2026-11-11 B-XSTOCK-SNAPSHOT-RETENTION Step-3 …` | N | counter |
| C6 | `svc/active-position-sizing.ts:82,87` | `since` | the value is itself a time | log line | n/a | `cfc1d9c67 2026-10-07 B-SIZING-DEC-RESTORE inc3 r9: …` | N | log only |
| C7 | `svc/amr-equity-feed.ts:224` | DXY | pushed into a ring only on a new ECB date (:221); date kept in `dxyEcbDate` | z-score :309 → `svc/amr-weather-report.ts:196-199` | dedupe :221; reader checks only never-polled (:197) | `0e62ad97f 2026-06-11 B-5 chunks 3+3b+5b (LOCAL): …` | N | the ring needs distinct observations, not ages. Age ceiling elsewhere in AMR NOT VERIFIED |
| C8 | `svc/bias-mitigation.ts:48` | detection confidence | handled on the event as it arrives | `applyMitigation` | threshold :46-48; no age | `30dff75c5 2025-10-18 Add self-analysis and bias mitigation capabilities …` | N | event-driven, not market data |
| C9 | `svc/central-clock.ts:126` | tick number | scanner false positive: the timestamp is the second argument | `core/observability/entry-gate-evidence.ts:100` | n/a | `1deac6de4 2026-11-25 B-ENTRY-GATE implement increment D …` | N | time is passed |
| C10 | `svc/excursion/excursion-job.ts:536` | stop price | scanner false positive: a fixed trade level used as an SQL threshold over a time window | `snapStatsSql` :342 | window bounds in the query | `8c8b46bf6 2026-12-23 B-EXCURSION-RECORD Step 3: …` | N | a level has no freshness |
| C11 | `svc/feed-integrity-monitor.ts:297` | min samples | scanner false positive: a constant | `svc/market-data/feed-health-aggregate.ts:137` | n/a | `c1e5ef80c 2026-06-30 P19-B6.9 OBJ-1 (#398): …` | N | config |
| C12 | `svc/hybrid-integration.ts:175` | pattern predictive confidence | signals are matched inside a time window (:146-150); `?? 0.5` if absent (:98) | hybrid score → `svc/signal-orchestrator.ts:3756` | window :149 | `16d07f18f 2026-01-04 Saved progress after completing a task` | N | age is handled by the window and decay. Whether the pattern value is itself a default: NOT VERIFIED |
| C13 | `svc/live-pricing-adapter.ts:1649` | price | side and venue times travel as separate arguments | `updateCache` :1181 | the arguments themselves | `b6c93ab44 2026-12-02 B-SYMBOL-CLASS-IDENTITY Step 3 P6a: …` | N | provenance carried |
| C14 | `svc/market-context-engine.ts:1439-1440` | phase boundaries | scanner false positive: config hours | `core/metrics/regime-phase.ts:503` | throws if unset :1420 | `9f82f401e 2026-04-29 B67.2 — Phase dimension …` | N | config |
| C15 | `svc/market-data/book-ticker-disagreement.ts:71,84` | bid/ask/tick | validity test on the numbers; age is checked separately | record-only comparison, called at `WSA:1225` | :76 alignment window | `92a78b05e 2026-09-11 B-PRICE-SIDE-BY-JOB Step 3 P-7e: …` | N | guarded |
| C16 | `svc/monitoring/cost-drift-monitor.ts:107,122,137` | baseline fee/slippage/spread | averages of persisted snapshots | alerts → `getRecentCostDrift` :174 → `core/risk/dynamic-sizing-engine.ts:125` | none needed | `840c5226c 2026-01-09 Add new diagnostics endpoints …` | 3 | grep found no caller of `startDriftMonitor` or `startCostTelemetryLoop`, so no alert is ever produced |
| C17 | `TEC:1125,1130,1140` | entry, target, ATR | entry and target are fixed levels; ATR is set from this call's input (:1105) | break-even and floors | n/a | `089ac1bfd 2026-01-08 Update trading logic to incorporate costs …` | N | `lastUpdated` is the state-write time, not the values' age |
| C18 | `TEC:1212` | target | fixed level | `isTargetLockTriggered` | n/a | `37041af27 2026-01-01 Implement adaptive trailing exit strategy …` | N | level |
| C19 | `TEC:1278-1303` | HWM, ATR, DI, VolNoise | DI and VolNoise are open-time values, or constants 50 and 0.3 (`svc/tec-evaluator.ts:438-439`; `VTS:4134-4135`; `AEE:5088-5089`) | trailing stop :1277, :1293 | none on age or default | `37041af27 2026-01-01 …` (same) | 2 | at-open inputs look intended (the field is named `diAtOpen`); the unmarked constant fallback is the owner's call |
| C20 | `VTS:1668` | mark price | time dropped into the regime computation | `svc/market-context-engine.ts:1246` | `svc/price-cache.ts:715` (`getBatch` freshness) | `8f26369a5 2026-03-03 Batch 14: Phase 13 MCE …` | N | guarded at the read; time spent inside the loop is not re-checked |
| C21 | `VTS:5414` | entry, stop | scanner false positive: hashes levels for dedupe | `VTS:1357` | n/a | `914a25e05 2026-05-11 B79.0m.b: xstock VTS wiring …` | N | identity hash |
| C22 | `VTS:5523-5535` | twin entry, levels, dollars | the entry is the guarded ask or the level | twin record | crypto `VTS:2481-2487` (max age); xStock `eval-cycle.ts:1493` guarded ask; window :5530 | `f02e5190f 2026-09-30 B-PRICE-SIDE-BY-JOB 8a-P4c Step-3, increment 3b …` | N | guarded upstream |
| C23 | `VTS:5863` | mark price | same as C20 | MCE | `svc/price-cache.ts:715` | `8f26369a5 2026-03-03 Batch 14: …` | N | as C20 |
| C24 | `VTS:5999` | price | same sink as C4 | `svc/vts-service.ts:311` → :320 | none | `e3822f81e 2026-01-09 Update trading system to use new market regime calculations` | 3 | the only reader iterates the never-filled map |
| C25 | `server/asset_classes/xstock_spot/book-state-tracker.ts:231` | spread miss record | no time on the record | `AEE:3910` | read in the same refusal tick | `546cda86e 2026-10-10 B-XSTOCK-BID-TRIGGER-RELAND Step-3 increment A: …` | N | log only |
| C26 | `server/asset_classes/xstock_spot/vts-xs-instrument.ts:169` | counters | scanner false positive: zeroed counters | :209, :223 | n/a | `da65fda23 2026-09-22 B-PRICE-SIDE-BY-JOB 8a-P4c Step 3 …` | N | counter |
| C27 | `CC:150` | spread, slippage | returns values without the marks `getCostProvenance` holds | `svc/cost-environment-writer.ts:118`, `svc/telemetry-aggregator.ts:1025`, `svc/fx5-scanner.ts:1775`, diagnostics | TTL `CC:154`; the writer labels its row `cache_unmarked` (:121-128) | `5c478bd16 2026-01-09 Add new diagnostics for TEC costs …` | N | record is labelled; the rest is display or log. The decision path is C29 |
| C28 | `CC:185` | stored pair | return value | only `getOrSetCostMetrics`; scanner writers ignore it | n/a | `5c478bd16` (same) | N | provenance stored alongside |
| C29 | `CC:243` | spread | on a miss, seeds `DEFAULT_SPREAD` and returns it unmarked | `CM:232-238` → VTS EV gate and trade record | **none** | `5c478bd16` (same) | 1 | see below |
| C30 | `CC:330` | average spread/slippage | averages include seeds and defaults; returns the defaults when empty (`symbolCount: 0`) | `CM:282` → `server/routes.ts:8558`, `server/api/diagnostics/tec-costs.ts:120`; observability log | `symbolCount` | `5c478bd16` (same) | N | display and log. The persisting consumer has no caller (C16) |
| C31 | `CM:72` | friction model | static spread/slippage plus DB fees | grep shows consumers read fee rates; slippage goes to `cost-environment-writer.ts`, labelled `modeled_default` | labels; `spreadSource` `CM:249-251` | `260cc8cc5 2026-05-07 B79 Step 3 — xstock_spot scaffolding …` | N | config |
| C32 | `CM:276` | average costs | C30 plus class fee | as C30 | `symbolCount` | `4b9d62fc9 2026-07-02 P19-B7.2a Step-3: …` | N | display |
| C33 | `RTB:614` | failure count, last error | scanner false positive: carries `at` | `server/routes.ts:9129` | n/a | `d9b312780 2026-06-14 P19-B3b: …` | N | counter with time |
| C34 | `RTB:774` | `currentSpread`, `currentVol` | `currentSpread` is always the default constant; the stand-in vol never reaches the gate (null regime weight returns early) | `RTB:862` throttle; persisted `metadata.spread` :1464 | vol guarded; spread **none** | `86d39e00d 2026-07-21 B-REGIME-REFRESH-PIPE: …` | 1 | see below |
| C35 | `core/trading/crypto-birth-levels.ts:141` | levels | the stamp carries `capturedAtMs`, age and producer | `svc/signal-orchestrator.ts:707` | refusal on a bad quote | `1e83a320b 2026-11-07 B-PRICE-SIDE-BY-JOB 8c Step-3: …` | N | provenance carried |
| C36 | `core/trading/fill-economics.ts:242` | net EV at ask | the input ask is not re-aged here | `RTB:1292` → `chosenNetEv` :1344 → SQE; stored :1439 | **none for age** (only `_rpAsk.ok`, :1285) | `229a9fff3 2026-11-05 B-ENTRY-GATE Step-3 (inc B) P6: …` | 1 | see below |
| C37 | `WSA:347` | pair precision | venue static metadata | book checksum precision | range check | `cdf74ab5d 2026-10-20 B-BOOK-CHECKSUM-CIRCUIT-BREAKER Step-3: …` | N | not a market observation |
| C38 | `WSA:2579` | counts | scanner false positive: set sizes | `svc/active-session-reset.ts:94` | n/a | `bcbea1896 2026-05-07 B78.1 — DI inversion: …` | N | counter |
| C39 | `WSA:4088` | bid/ask/mid | no age; carries book trust | `svc/monitoring/mini-book-integrity-monitor.ts:154` | `trust` field | `bcbea1896` (same) | N | integrity monitor only |
| C40 | `WSA:4134,4138` | book levels | scanner false positive: inner mapper of `getBookForFill`, which returns `ageMs` and `updatedAtMs` | fill and depth readers | trust check in the same function | `b74526dc3 2026-06-16 P19-B4b.1 Step-3: …` | N | age is on the outer object |
| C41 | `WSA:4531` | held precision | static precision | re-check response | n/a | `2182b10fa 2026-10-20 B-BOOK-CHECKSUM-CIRCUIT-BREAKER Step-4 r2: …` | N | metadata |
| C42 | `server/exchanges/kraken/kraken.ts:269` | candles | scanner false positive: each candle has `time`; result has `last` | `svc/ohlc-cache.ts:106` and others | n/a | `e814461d6 2026-05-07 B78 — Modularization phase: …` | N | time present |
| C43 | `server/exchanges/kraken/kraken.ts:296` | candles | same | `getOHLCData` | n/a | `e814461d6` (same) | N | time present |
| C44 | `server/routes.ts:7318` | filter counters | scanner false positive: counts | diagnostics response :7440 | n/a | `039db525c 2026-05-11 B79.0m.b: …` | N | counter |
| C45 | `server/routes.ts:7393` | filter counters | same | :7453 | n/a | `8fd97b16e 2026-05-11 B79.0m.b2 follow-up: …` | N | counter |
| C46 | `server/routes.ts:7670` | null-reason counts | same | same response | n/a | `89adc97f6 2026-05-11 B79.0m.b: …` | N | counter |
| C47 | `server/routes.ts:13830` | closed-trade prices | no times in the projection | AI conversation context :13907 | none (read :13815-13912) | `7a5c56abf 2025-10-06 Update API to correctly calculate …` | N | advisory display of historical fills |
| C48 | `AEE:492` | feed ages | scanner false positive: the returned values are ages | refusal audit rows :8072, :8093 | n/a | `60a4db0d4 2026-12-13 B-OPEN-REFUSAL-DURABLE-ROW: …` | N | it is provenance |
| C49 | `AEE:541` | feed ages | same | :8074 | n/a | `aa09a8bec 2026-12-13 B-STALE-BOOK-DEPTH-REFUSAL: …` | N | same |
| C50 | `AEE:992-993` | captured levels | scanner false positive: the enclosing object has `ageMs` | recovery booking :6034 | `ageReadValid` :996 | `b3fcbdd72 2026-12-06 B-DB-UNREACHABLE-POSTURE …` | N | age carried |
| C51 | `AEE:1045` | position fields | stored position values; the file has `writtenAtMs` | outage file reload | fresh DB read before booking (comment above :1006) | `b3fcbdd72` (same) | N | records, not observations. The comment's claim was not traced in code |
| C52 | `AEE:2899` | fill-economics inputs | wrapper; costs are unmarked for crypto | `AEE:8257` | `spreadSource` is set for xStock only | `db4152691 2026-11-05 B-ENTRY-GATE Step-4 r2 (inc A): …` | N | sided crypto friction ignores spread (`core/trading/fill-economics.ts:157-159`) |
| C53 | `AEE:4966` | exit price | price passed through with no time | close path :4445-4709 | crypto `AEE:4047` `judgeExitPriceAge`; xStock ceiling about :3530-3610 | `11381597e 2026-07-03 P19-B-RENAME Wave-2: …` | N | guarded upstream |
| C54 | `AEE:5474` | exit trigger | carries cause and trigger | :4709 attaches the raw frame | frame age `AEE:4488` | `2d8635ed6 2026-11-26 B-XSTOCK-BID-TRIGGER-RELAND #961 …` | N | frame travels with it |
| C55 | `svc/active-filter-pool.ts:739` | DI, DBS, volume, price | routing-time snapshot, up to a 5-minute TTL, not refreshed while unexpired (:366-368); `findEntry` does not test `expiresAt` | `svc/signal-orchestrator.ts:1165` → maker/taker :1250, record :1712-1716 | none at read; expiry only on pool prune (:167-175) | `0b45da2f4 2025-12-16 Update trading platform to enhance signal promotion …` | 2 | comment :747-750 makes "at-queue" deliberate; the price field is not used by this consumer |
| C56 | `svc/data-archive/signal-eval-archiver.ts:268` | decision provenance | returns the provenance object itself | archive writes, `signal-orchestrator.ts:1294` | n/a | `789a67043 2026-12-23 B-PAPER-LANE-PROVENANCE Step 3: …` | N | it is provenance |
| C57 | `svc/data-archive/signal-eval-archiver.ts:379` | bar and indicators | scanner false positive: carries bar timestamps | archive | NaN handling in the function | `0350cbc69 2026-06-07 B-NEW-53 crypto-enable: …` | N | time present |
| C58 | `svc/execution/depth-source.ts:136` | DB row | scanner false positive: the row has `age_ms` | `getDepthSnapshot` | `ageReadValid` | `546cda86e 2026-10-10 …` | N | age present |
| C59 | `svc/exit-refusal-tally.ts:214` | tally | counts and durations | `AEE:6492` | n/a | `546cda86e` (same) | N | counter |
| C60 | `svc/exit-strategy-replay-service.ts:278` | virtual exit price | scanner false positive: row has `virtual_exit_time` | `exit_strategy_alternates` insert | n/a | `a747b6460 2026-04-29 B73: …` | N | time present |
| C61 | `svc/live-pricing-adapter.ts:1616` | status | scanner false positive: `cachedPrices` is a count | `server/routes.ts:5655` | n/a | `f60f958c0 2025-10-25 Add real-time price updates …` | N | no price |
| C62 | `svc/price-cache.ts:200` | REST sides | pair only | `restTickerRow` | stamps `sidesCapturedAtMs` when the sides are stated | `2dbc2b568 2026-11-26 B-KRAKEN-PRIMARY-KEY-RESOLUTION …` | N | time added by the caller |
| C63 | `TEC:1002` | new stop | decision output computed now | `svc/tec-evaluator.ts:470` | n/a | `37041af27 2026-01-01 …` | N | derived level; state is stamped :1308 |
| C64 | `VTS:3829` | price | deliberately drops the time | `VTS:3874` mark into the exit pass | `getBatch` freshness; xStock 5-minute query window; triggers read a fresh bid (:4082) | `c0a69fb7d 2026-05-11 B79.0m.b2: …` | N | comment :3824-3827 "it returns the PRICE ONLY"; triggers are guarded |
| C65 | `VTS:7039` | engine state | display mapping | open-trades UI | n/a | `48e830c4d 2026-04-23 B65.2-HF2: …` | N | display |
| C66 | `svc/vts-service.ts:320` | high/low/close | no time; returns zeros on a miss; extremes never reset (:311-318) | `updateOpenTrades` :337 | none | `c6858658d 2025-12-26 Add virtual trade simulator …` | 3 | map never filled (C4) |
| C67 | `server/storage.ts:1836,1841,1850` | trade rows | scanner false positive: returns the DB row | `svc/commitTradeAndUpdatePortfolio.ts:51`, `svc/trading-engine.ts:565,649` | n/a | `5951a3195 2025-10-02 Add AI assistant and user interface improvements …` | N | row carries its own columns. Whether these callers are live: NOT VERIFIED |
| C68 | `server/storage.ts:2643,2648,2657` | paper trade rows | the grep for the three names hits only `storage.ts` (interface and implementation) | none found | n/a | `174f79d7b 2025-10-05 Add paper trading functionality …` | 3 | no caller |

#### OUTCOME 1 CANDIDATES

**C29: a seeded default spread reaches the crypto VTS EV decision and its record.**
- **Source.** On a cache miss, `getOrSetCostMetrics` writes and returns `DEFAULT_SPREAD` (`CC:243-259`). The `seed_default` mark is stored but not returned.
- **Path.** `getCachedCostMetrics` takes it as the spread (`CM:232-238`). `VTS:2157` reads it, and VTS passes `levelGeometry: 'mid'` to `decideMakerTaker` (`VTS:2194-2201`).
- **Decision.** Under `mid`, spread is charged in friction and credited to the maker arm (`core/math/maker-taker-decision.ts:347-374`). It moves both the EV gate and the maker/taker choice.
- **Record.** It is stored as `costSpreadFraction` (`VTS:2602`, `:2848`).
- **Missing guard.** No call to `getCostProvenance` on this path. Grep found it only in `server/routes.ts` diagnostics and `CC`.
- **Limits.**
  - How often VTS hits a miss is NOT VERIFIED; scanners write measured spreads with a 5-minute TTL.
  - The sided crypto active path does not use spread.
  - This census's pre-audit P3 deliberately added the mark without changing what readers get (`B_PROVENANCE_LOSS_CENSUS_PRE_AUDIT.md:137`).

**C34: the refresh's "current spread" is a constant, persisted as if current.**
- **Source.** `RTB:799` calls `getCachedSpread`, which returns `DEFAULT_SPREAD` on a miss (`core/metrics/cost-metrics.ts:81-86`).
- **Why it always misses.** The only `spreadCache.set` is inside `getCurrentSpread` (:71), and grep found no caller of `getCurrentSpread`.
- **Decision.** The spread-shift arm of `shouldRecalculateGeometry` (`RTB:392-394`) compares the constant with the stored constant or its 0.001 fallback (`RTB:380`), so it cannot fire. I take the default to equal 0.001 from the "0.10%" comment at `cost-metrics.ts:49`.
- **Record.** `RTB:1464` writes `spread: _acq.currentSpread` to the queue row's metadata.
- **Severity.** Low. The age and volatility arms still recompute, and grep found no reader of `metadata.spread` besides the throttle.

**C36: an ask past its age ceiling can still drive the queue re-price.**
- **Path.** `decideRetirement` re-ages the ask and returns `ask_expired` (`core/rtb/rtb-price-retirement.ts:58-59`).
- **Missing guard.** The caller then tests only `_rpAsk.ok` (`RTB:1285`) and calls `repriceAtAsk` with that ask (`RTB:1292`). The SQE's `priced` input carries the read-time `ageMs`, and the SQE only logs it (`core/filters/signal_quality_evaluator.ts:356-385`; I grepped `ageMs` there).
- **Decision.** `_rpx.chosenNetEV` replaces the re-decide for the SQE sign check, which can delete or keep the row (`RTB:1344`), and is stored (`RTB:1439`).
- **Limits.** This cannot open a trade by itself. How often an ask expires between read and use is NOT VERIFIED.

#### Not settled
- C7, C12, C51 and C67 each carry a NOT VERIFIED point, stated in the row.
- "No caller" results (C4, C16, C24, C34, C66, C68) come from name greps over `server/**/*.ts`. They would miss dynamic dispatch.

SITES NOT READ: none.

### Appendix D

**P2 site read, D1 to D64, at `6c5527cc1`.** HEAD equals that commit, and `git diff --stat` on `server/` and `shared/` printed nothing. I made no edits, ran no tests and used no network. There is one outcome-1 candidate, D5b.

**Path legend** (all under `C:\DawnTraderV3-new\server\`):

| key | path |
|---|---|
| XS | `asset_classes/xstock_spot` |
| RTB | `core/rtb/ready_to_buy_service.ts` |
| R | `routes.ts` |
| AEE | `services/active-execution-engine.ts` |
| AFP | `services/active-filter-pool.ts` |
| DDA | `services/drift-dashboard-aggregator.ts` |
| SC | `scripts` |

**Provenance** is the first line of `git log -S "<line text>" --reverse --format="%h %ad %s" --date=short 6c5527cc1 -- <file>`. Long subjects are cut with "...". Rows with identical line text share one result.

| site | path:line | value | mechanism found | consumer(s) | guard, or "none, read" | provenance | out | reason |
|---|---|---|---|---|---|---|---|---|
| D1 | XS/friction-sample-store.ts:112-113 | depth | -1 sentinel stored in the sample | `services/market-indicators.ts:395` reads spread only; `services/cost-environment-writer.ts:134` reads p50/p95 only | none needed; no reader of stored depth seen in either | `0cfd7e361 2026-06-11 B-5 chunk 0a WIP...` | N | written, not read |
| D2 | XS/imf-evaluator.ts:148-149 | LQ and VN thresholds | a null DB column becomes 0 / 999, which disables the gate silently | :157, :162 | none, read :125-180; columns are nullable with defaults (`../shared/schema.ts:580-581`) | `914a25e05 2026-05-11 B79.0m.b: xstock VTS wiring...` | N | config, not a measurement; conflicts with the no-fallback rule, so the owner may want it. Null rows in the live DB NOT VERIFIED |
| D3 | XS/scanner.ts:668 | volume24h | scanner false positive for the TS default: SQL already does `COALESCE(volume_24h,0)`, so `?? '0'` cannot fire. The SQL supplies the 0 | feeds D5b | see D5b | `37dc1cee7 2026-05-12 B-NEW-1: xstock VTS global filter...` | N | the loss is real but is counted at D5b |
| D4 | XS/scanner.ts:877 | volume shares | feeds `volume24hUSD` at :879, which nothing in that loop reads (`updatePair` at :905 uses depth weight) | none; grep of `volume24hUSD` shows :879, :935, :948 | n/a | `756b64e49 2026-05-15 B-NEW-34: xstock 60-min bar parity...` | 3 | dead value |
| D5a | XS/scanner.ts:929, 945, 946 | spread, depth | -1 sentinels | XS/global-filter.ts:137,180; XS/pattern-filter.ts:226,267; XS/imf-evaluator.ts:116; XS/eval-cycle.ts:1304,1464 | those lines test `>= 0` | spread `756b64e49 2026-05-15 B-NEW-34...`; depth `20f975441 2026-05-30 B.1.5 — xStock liquidity filter...` | N | sentinel carried and guarded; the gates skip (fail open) by comment |
| D5b | XS/scanner.ts:930 | 24h volume | no ticker row gives a plain 0 | XS/eval-cycle.ts:416, then :635, then `services/data-archive/signal-eval-archiver.ts:622` | filters guard `>0` (XS/global-filter.ts:125); **the record has none** | `756b64e49` (same commit as D5a spread) | **1** | a fabricated 0 is persisted as `ind_current_volume` |
| D6 | `core/logging/vts-telemetry.ts:235-236` | skip counters | `\|\| 0` on counters initialised to 0 (:181) | SC/archive-regime-metrics.ts:224; SC/recalibrate-predictive-weights.ts:150 | n/a | `5c95f5612 2026-01-22 Add telemetry endpoints...` | N | counter; default not reachable |
| D7 | `core/metrics/imf-metrics.ts:46` | candle volume | inside `calculateLogLiquidity`, for which I found no caller | none; importers take only VolNoise and Correlation | n/a | `873827500 2026-01-15 Improve market analysis...` | 3 | dead code |
| D8 | `core/metrics/regime-inputs.ts:157` | volume | string to number with '0' | `services/market-context-engine.ts:1106` returns only volatility and ADX | n/a | `86d39e00d 2026-07-21 B-REGIME-REFRESH-PIPE...` | N | volume does not reach either output |
| D9 | `core/metrics/selection-ic.ts:146` | regime label | null grouped as 'unknown' | no non-test caller found | label identifies itself | `15cb299f2 2026-06-30 P19-B7.1 OBJ-1/2/3/4 (WIP...` | N | harness built ahead for Phase 25 (header comment) |
| D10 | RTB:1151, 1152, 1164 | confidence, finalScore, regimeWeight | 0.5 defaults. `confidence` is NOT NULL (`../shared/schema.ts:2291`); `finalScore` is nullable (:2297) | RTB:895 (`refreshedFinalScore`); RTB:1453 writes `originalFinalScore`, with no reader found | the comment near RTB:885 says nothing behavioral consumes the score; the gate's regimeWeight is recomputed live (RTB:972) | `09d751a90 2026-01-08 Update trading engine to use new FinalScore metric...` (all three) | N | reaches only a shadow or log score. All readers of the persisted column NOT VERIFIED |
| D11 | RTB:1328 | trendStrength | 0.5 put into `SQEInput` | async `evaluateSignalQuality` does not read it; the only read, `signal_quality_evaluator.ts:721`, is in the dead sync variant | n/a | `09d751a90` (same) | N | field not consumed |
| D12 | RTB:1851 | finalScore | null averaged as 0 | R:9123; `services/system-audit-engine.ts:190-191` | none, read :1835-1868 | `f52c87e17 2026-04-10 B55: Full Walter/CWQI/NGC purge...` | N | queue statistics only |
| D13 | `core/telemetry/cost-telemetry.ts:184-187, 210-213` | fee, slippage, spread, total | '0' defaults on history rows | R:8590 (display); `services/monitoring/cost-drift-monitor.ts:53` | the writer at :95-120 always sets all four | `840c5226c 2026-01-09 Add new diagnostics endpoints...` | 3 | `startDriftMonitor`, `startCostTelemetryLoop` and `getLatestSnapshot` have no caller found |
| D14 | `exchanges/kraken/obj5-reconnect-recorder.ts:50` | owner count | 0 when the symbol has no owners | limit check at :51 | n/a | `cdb410191 2026-11-29 B-PRICE-FEED-COVERAGE...` | N | a true count |
| D15 | R:745 | friction score | `?? 50` | response payload :752 | `getRankedPairs` always sets it (`services/telemetry-aggregator.ts:1034,1048`) | `7b733420f 2026-01-13 Add friction score...` | N | display. The fabricated 50 is the placeholder at R:727 |
| D16 | R:1755 | regime | 'UNKNOWN' bucket | entropy response | label identifies itself | `93e05d467 2026-01-14 Add definitions and improve entropy...` | N | diagnostic display |
| D17 | R:2603 | pool size | 0 if null | shadow-pool tab response | none, read :2590-2615 | `153cc4235 2026-06-26 reorg-B4.1...` | N | display |
| D18 | R:4279 | exit time | sort key | recent-PnL window :4278-4282 | n/a | `e67deebef 2026-08-20 B-BALANCE-TRUTH Step C (#618)...` | N | ordering only |
| D19 | R:6464 | pool size | 0 when there is no cycle | diagnostics response | `latestCycle: null` at :6463 shows it | `92d11cff3 2025-11-28 Add diagnostics endpoint...` | N | display |
| D20 | R:7374-7375 | LQ/VN fail counts | 0 | R:7470, 7503 (diagnostics panel) | n/a | `ac38ac194 2026-05-11 B79.0m.b2 followup...` | N | counters |
| D21 | R:12053, 12059 | tradeMode, state | equal the column defaults (`../shared/schema.ts:2172, 2203`) | positions response | n/a | `a9480e4f8 2026-07-01 P19-B7.2b Step-3...`; `b48aef51f 2026-07-02 P19-B7.2c Step-3...` | N | display |
| D22 | R:12187 | queue depth | a query error leaves 0 (:12188) | R:12205 response | none; the number is sent either way | `a39c72cd3 2026-07-06 P19-B8.3 Step-3...` | N | display only, though a failed read shows as 0 |
| D23 | R:17207 | fees | '0' | activity route (R:17174) | none, read :17195-17225 | `935c46200 2025-10-04 Add a dedicated reports section...` | N | display |
| D24 | R:17285 | fees | '0' | same kind of earnings summary | none, read :17270-17300 | `935c46200` (same text) | N | display |
| D25 | R:17374 | exit time | sort key | drawdown :17373-17385 | filtered to closed trades (NOT VERIFIED for this route) | `677189f18 2025-10-06 Update trading results display...` | N | ordering only |
| D26 | R:21242-21243 | fees | '0' | CSV rows from `generateTradeCSV` (caller NOT VERIFIED) | none | `5951a3195 2025-10-02 Add AI assistant...` | N | report |
| D27 | R:21313-21314 | fees | '0' | tax report, R:14361 | none | `5951a3195` (same text) | N | report; note it is a tax report |
| D28 | R:21404 | fees | '0' | performance report, R:14365 | none | `935c46200` (same text as D23) | N | report |
| D29 | R:21520-21522 | stop, target, exit price | '-' | journal CSV, R:14369 | '-' is distinguishable | `248ccf062 2025-10-05 Update trade journal report...` | N | reader can tell |
| D30 | R:21558-21559, 21579-21580 | fees | '0' | fees report, R:14373 | none | `935c46200 2025-10-04 ...` | N | report |
| D31 | R:21642 | fees | '0' | P&L reports, R:14377-14385 | none | `935c46200` (same text as D23) | N | report |
| D32 | `routes/vts.ts:210, 213, 220` | exit price, result, fees | 0 / 'open' / 0 | CSV export | `status` column is also exported | `57175efd4 2025-12-27 Integrate virtual trade simulator calibration...` | N | export. :221 (not listed) writes spread `'0.001500'` when absent, which a reader cannot tell apart |
| D33 | `routes/vts.ts:1304` | regime | 'UNKNOWN' | passive-decisions response | label identifies itself | `00f4672e3 2026-01-28 Add passive decision traceback...` | N | display |
| D34 | SC/archive-regime-metrics.ts:223, 229-231 | avgPnL, weights | 0 / 0.33 / 0.34 written into archive records | only trigger found is manual, `routes/regime-archive.ts:222-226` | none, read :205-280 | `a1b44622d 2026-01-23 Improve regime archive data handling...` | 3 | `index.ts:1229-1236`: "DEPRECATED 2026-05-05" |
| D35 | SC/audit_bluechip_inclusion.ts:119 | volume | 0 | audit report | n/a | `698266bd9 2026-01-12 Saved progress...` | 3 | one-off script, no caller found |
| D36 | SC/b75-retention-sweep.ts:1242 | rows marked | 0, then `!== 1` throws | :1243 | fails closed | `2cb290d6f 2026-11-11 B-XSTOCK-SNAPSHOT-RETENTION...` | N | guarded |
| D37 | SC/diagnostic-11.4G-2.ts:172 | volatility | 0 in an average | recommendation text | none | `2716edac9 2026-01-12 Add new audit reports...` | 3 | one-off diagnostic |
| D38 | SC/diagnostic-11.4G-4.ts:106 | volatility | 0 | report JSON | none | `b1f054560 2026-01-12 Implement comprehensive diagnostics...` | 3 | one-off diagnostic |
| D39 | SC/diagnostic-11.4G.ts:288 | count | accumulator seed | report JSON | n/a | `7a1fa0d82 2026-01-12 Update system diagnostics...` | 3 | one-off; also a counter |
| D40 | SC/recalibrate-predictive-weights.ts:149 | avgPnL | 0, with a warning at :145 | weekly `services/autonomy-scheduler.ts:646-657`, writes `bridge/canonical/phase9_predictive-learning.json` | the telemetry writer always sets avgPnL (`vts-telemetry.ts:234`) | `958fe26c5 2026-01-23 Update system logs and trading data...` | N | default not reached in normal writes; only archive and calibration routes read the file |
| D41 | SC/replay-rescore.ts:332 | closedAt | 'unknown' in text | console report | label identifies itself | `6f8eeea5d 2026-12-13 B-VTS-REPLAY-GAPS...` | N | log |
| D42 | AEE:1689 | closeReason | 'null' string | log line | n/a | `b75214481 2026-10-11 B-PRICE-STALENESS-BOUND...` | N | log |
| D43 | AEE:4634 | tradeMode | 'TARGET' | :4655, resting-exit placement | column default is 'TARGET' (`schema.ts:2203`); comment "D2 (Langston): the TEC guard" | `06560c299 2026-07-15 P19-B8.6 maker TARGET-exits...` | N | same as the DB default. No writer of an explicit null checked |
| D44 | AEE:7238 | finalScore | '0' | log at :7239 only | n/a | `11381597e 2026-07-03 P19-B-RENAME Wave-2...` | N | log |
| D45 | AFP:346 | sourcePool | 'quant-trend'. Survivors carry no sourcePool (`services/fx5-scanner.ts:1340-1347`, :1387), so by inference this fires for quant entries | no reader of the pool entry's sourcePool found (orchestrator, VTS runner, watchlist route, gateway) | n/a | `b7d4e0f82 2026-04-20 B63 Phase 1 — Strong Bull Trend...` | N | fabricated but unread; see the extra lead below |
| D46 | AFP:381 | sourcePool | as D45 | as D45 | n/a | `b7d4e0f82` (same) | N | as D45 |
| D47 | AFP:577 | price | 0 | `addFamilyPoolSurvivors` | comment at AFP:234: "ZERO CALLERS" (#1052) | `c5fa3286c 2026-03-23 Batch 22: Architecture B...` | 3 | dead writer |
| D48 | `services/active-portfolio-manager.ts:352` | state | 'open', the column default | R:13084 flatten precheck | price is resolved for non-pending rows (:357) | `b8d3c6e5e 2026-09-29 B-SIZING-DEC-RESTORE...` | N | matches the default |
| D49 | `services/ai-summary-task.ts:110` | quantity | 0 | daily brief | n/a | `1590221f7 2025-10-09 Add AI transparency panel...` | 3 | task unregistered (`index.ts:826-828`) |
| D50 | `services/asset-capabilities.ts:116` | tick size | '0.01' persisted as a venue fact | API reads (R:18180-18191) | none; no trading reader found | `ed250cadd 2025-10-10 Add management for actuation policies...` | N | display through a manual sync (R:18210) |
| D51 | `services/asset-name-resolver.ts:188` | market cap | 0 | name disambiguation :191-205 | a null leader fails the floor; a null runner-up lets the leader win | `f0cee92e7 2026-06-15 B-NAMES Step-3 (crypto)...` | N | display names only |
| D52 | `services/autonomy-controller.ts:1257-1258` | health, cognitive score | 0 | `services/awareness-core.ts:69-70`; R:18769 | none; `?? 0.8` downstream does not catch 0 | `54d694252 2025-10-17 Introduce autonomous system checks...` | N | status and awareness only; no trading reader seen |
| D53 | `services/awareness-core.ts:349` | confidence | 0 | `getCurrentState` | n/a | `7fd748d84 2025-10-17 Update system monitoring...` | 3 | no caller found |
| D54 | `services/awareness-core.ts:377` | confidence | 0 | `getStateHistory` | n/a | `7fd748d84` (same) | 3 | no caller found |
| D55 | `services/c13-validation-service.ts:143, 146` | score, confidence | scanner false positive: the filter at :141 requires both | validation snapshot | :141 | `f52c87e17 2026-04-10 B55...` | N | unreachable default |
| D56 | `services/c13-validation-service.ts:243, 249` | finalScore | 0 | validation report file | none | `f52c87e17` | N | manual report (R:11520) |
| D57 | `services/c14-validation-service.ts:214-220` | score, confidence | scanner false positive: same truthy filter | validation snapshot | the `rtbWithMetrics` filter | `f52c87e17` | N | unreachable default |
| D58 | `services/cognitive-weight-adjuster.ts:268, 280` | accuracy | '0.5' | R:17923 | column default is 0.5000 (`schema.ts:1385`) | `3d44d0ae5 2025-10-10 Add functionality to manage and adjust learning sources...` | N | display |
| D59 | `services/daily-loss-budget.ts:157` | live PnL | '0' | kill-switch verdict (:167, :315) | `closeTrade` always writes `realizedPL` (`storage.ts:1860-1871`) | `a2112069d 2026-06-17 P19-B6 Step-3 chunks B-F...` | N | live leg only (Phase 21). Other close writers not exhaustively checked |
| D60 | `services/data-archive/signal-eval-archiver.ts:298` | candle volume | '0' | provenance bars (orchestrator :3164) | the cache candle's volume is a normal field | `789a67043 2026-12-23 B-PAPER-LANE-PROVENANCE Step 3...` | N | not expected to fire; an absent volume would not be distinguishable |
| D61 | `services/data-archive/storage-client.ts:569` | object size | 0 | `listWarm` | n/a | `f4e6a73f6 2026-05-06 B75 Step 3 ship...` | 3 | no caller in `server/` or `scripts/` |
| D62 | `services/database-monitor.ts:71` | DB size | "0" | log row :77, alert level :87 | the `SELECT` returns one row or throws | `649a29824 2025-10-02 Add database size monitoring...` | N | default not reachable |
| D63 | DDA:309, 313 | DBS score | 0 | drift dashboard (R:8841) | none | `eb790763c 2026-04-22 B64a: Regime & Strategy Drift Dashboard...` | N | display; a missing DBS counts as "not contaminated" |
| D64 | DDA:600 | avg PnL lost | SQL null becomes 0 | `client/src/pages/analytics.tsx:2576` | **defeated**: the client's `!= null ? … : '—'` never sees null | `105d2b535 2026-04-28 B67.0 — Factor ablation framework...` | N | display under the rubric, but "no rows" shows as $0.00 |

#### OUTCOME 1 CANDIDATES

**D5b (with D3): xStock 24h volume of 0 is persisted as a measurement.**
1. The SQL at XS/scanner.ts around :634 turns a null `volume_24h` into 0 with `COALESCE`. A symbol with no ticker row in the last 30 minutes gets 0 from `enrich?.volume24hShares ?? 0` at :930.
2. :935-937 makes `volume24hUSD = 0`, which goes to `evaluateXstockPairForVTS` at :948.
3. XS/eval-cycle.ts:416 passes it to `mce.computeContext`, and `services/market-context-engine.ts:1456` sets `indicators.volume = volume24h`.
4. XS/eval-cycle.ts:629-636 records `currentVolume: detectIndicators.volume`.
5. `services/data-archive/signal-eval-archiver.ts:622` writes `ind_current_volume: p.indicators?.currentVolume ?? null`. A 0 passes through, although the comment at :616-617 promises "Honest NULL where the hook had no indicators in scope".

- **Missing guard:** nothing between steps 1 and 5 turns "no ticker" into null. The filters skip on 0 (XS/global-filter.ts:125), but the record does not.
- **Decision affected:** the decision-time provenance record used for replay and learning. I found no in-repo reader of `ind_current_volume` other than the writer.
- **NOT VERIFIED:** whether xStock provenance capture is switched on, how often the ticker row is missing, and whether any xStock detector makes a decision on `indicators.volume`.

#### Leads outside the site list
- `services/vts-runner.ts:3369` hard-codes `sourcePool: 'quant-trend'` on the fallback from the Active Filter Pool. Unlike D45/D46, VTS does read this value (:1765, :2318, :2354 branch on `sourcePool`). The warning at :3375 calls it a cold-start default. This deserves a row of its own.
- `routes/vts.ts:221` (spread `'0.001500'`) and R:727 (`frictionScore: 50`) are fabricated values shown or exported as measured.

#### Limits
- "No caller" and "no reader" rest on greps of `server/` (tests excluded), and `scripts/`, `shared/` or `client/src` where noted. That is not proof against dynamic use.
- No database or staging reads were made.

SITES NOT READ: none. Every site D1 to D64 has a row; the individual items marked NOT VERIFIED above are open.

### Appendix E

Commit read: `6c5527cc1` (`git diff --stat` against `server/` and `shared/` was empty). Read-only; no edits or tests. All 65 sites have a row.

**Totals:** outcome 1 = 2 (E7, E26/E27 counted as one mechanism); outcome 2 = 3 mechanisms in 5 rows (E21, E24, E52, E53, E54); outcome 3 = 0; the rest are N.

Paths are under `C:\DawnTraderV3-new\server\`. `svc/` means `services/`. "-" in the guard column means none was needed for the reason given. Provenance subjects are quoted verbatim in the key under the table.

| site | path:line | value | mechanism found | consumer(s) | guard | provenance | outcome | reason |
|---|---|---|---|---|---|---|---|---|
| E1 | svc/ethics-consensus-orchestrator.ts:199 | ethics confidence | missing → 0.5 in conflict vote | verdict → svc/autonomy-controller.ts:364 | none (read :186-222) | 7e5eb9e18 2025-10-18 | N | not a trading or calibration record |
| E2 | same:234 | confidence | missing → 0 in average (inconsistent with E1) | row insert, same file ~:128 | none (:230-236) | 7e5eb9e18 2025-10-18 | N | ethics log only |
| E3 | svc/fx5-24h-window.ts:264 | ineligible count | field always set (svc/fx5-scanner.ts:1709, 1737) | filter breakdown | - | a90470311 2025-11-25 | N | counter |
| E4 | svc/fx5-scanner.ts:412,431,442-446 | IMF fail counts | counter defaults | 24h diagnostics, routes/vts.ts:1485 | - | 4396c105d 2026-03-31; :442 2b1198660 2026-03-23 | N | counters |
| E5 | svc/fx5-scanner.ts:907 | bar volume | string field, typed required (svc/ohlc-cache.ts:43) | LQ average :909 | none (:899-919) | f82b7b663 2026-03-10 | N | fallback not expected to fire |
| E6 | same:940 | bar volume | same as E5 | same | same | f82b7b663 2026-03-10 | N | same |
| E7 | svc/fx5-scanner.ts:1056-1059 | DBS score, category, slope, ATR | uncomputed DBS becomes 0 / NEUTRAL / 0 | pool → orchestrator → MCE, EV, rtb row (below) | none: svc/market-context-engine.ts:1299 tests only finite, so 0 passes | 1fa915054 2026-04-20 | **1** | "not computed" is stored as a measured neutral |
| E8 | svc/fx5-scanner.ts:1241-1243 | LQ, VN, DI | never fires: every classified row sets all three (:1094-1113, :1203) | pattern IMF gate | defaults fail LQ and DI thresholds | 1b917598a 2026-03-17 | N | unreachable default |
| E9 | same:1272-1274 | LQ, VN, DI | same as E8 | failure counters | - | 05de177b7 2026-03-21 | N | counters, unreachable |
| E10 | same:1305,1314-1316 | DBS, LQ, VN, DI | never fires: E7 already filled them | family IMF routing :1306-1323 | - | b7d4e0f82 2026-04-20 | N | the real default is E7 |
| E11 | same:1352 | DI | never fires | diagnostic count :1351 | - | c5fa3286c 2026-03-23 | N | unreachable |
| E12 | same:1393-1394 | price, volume24h | scanner always sets both (svc/market-scanner.ts:914-917) | pattern pool, svc/active-filter-pool.ts:465 | - | 1b917598a 2026-03-17 | N | unreachable |
| E13 | same:1474 | DBS | never fires (E7) | diagnostics :1474-1488 | - | 3514859b0 2026-04-20 | N | diagnostic |
| E14 | same:1617 | DBS | never fires (E7) | VTS pool tagging :1618 | - | b7d4e0f82 2026-04-20 (first occurrence of the same string) | N | inherits E7 |
| E15 | svc/hybrid-integration.ts:201 | ML component | missing → 0.5 in `componentScores.ml` | attached at svc/signal-orchestrator.ts:3783, 3816 | no reader found (grep of server non-test, client/src, shared) | 16d07f18f 2026-01-04 | N | unread field |
| E16 | svc/introspection-engine.ts:143 | integrity score | query excludes NULL (:133), so only a real 0 becomes 0.5 | confidence_drift_log insert :159 | - | 4c0496498 2025-10-18 | N | relabels a real 0, but self-monitoring only |
| E17 | same:383 | integrity score | null → 0, not counted as high | bias record | none (:381-396) | 4c0496498 2025-10-18 | N | not trading |
| E18 | svc/live-pricing-adapter.ts:844 | price | log text | console | - | 30b753e5b 2025-12-30 | N | log |
| E19 | svc/market-context-engine.ts:1828 | regimeScore | populated: `raw: regimeResult` (:1484), set at core/metrics/market-regime.ts:372 | class vote → svc/market-indicators.ts:458, 470 | - | 1b917598a 2026-03-17 | N | fallback not expected to fire |
| E20 | svc/meta-reasoning-engine.ts:211 | integrity score | null → 0, so priority "high" | stored correctionPlan :227 | none (:210-228) | 54d694252 2025-10-17 | N | not trading |
| E21 | svc/ml-calibration.ts:152-154,164 | finalScore, confidence, regimeWeight, regime count | missing → 0; finalScore is 0 by retirement (E54) | performance score → logged suggestion and in-memory weight :237-256 | only a 0.5-1.5 clamp on the multiplier | dc83c1bbc 2026-01-10 | 2 | retired score averages into a calibration suggestion as 0; I found no trading reader of that weight |
| E22 | svc/multi-timeframe-scanner.ts:228 | regimeWeight | assigned just above (:223-225) | cascade filter | - | f5102ff56 2026-01-05 | N | unreachable |
| E23 | svc/ohlc-bars.ts:77,98,99 | bar volume; refusal counters | typed string; counter accumulators | OHLC series; diagnostics | bad time refused :69-71 | 0919b7be8 2026-12-23 | N | type contract; counters |
| E24 | svc/passive-archive/kraken-futures-archiver.ts:130 | futures bar volume | absent volume stored as '0' | archive write :139-153 | none: svc/passive-archive/ohlc-frame-validator.ts:38 says "An absent volume is defaulted to '0' by the producer BEFORE this runs (J6; the conflation is `#1033`)" | 12d1bd1cd 2026-09-11 | 2 | known and ledgered; archived as measured |
| E25 | svc/portfolio-aggregator.ts:124 | exitTime | input filtered to exitTime present (:71) | equity curve | :71 | cd5a077d2 2025-10-15 | N | unreachable |
| E26 | svc/price-cache.ts:940 | volume24h | a row created by WS has volume 0 | orchestrator → MCE → global DBS weight and pair-scan archive (below) | none on that path; svc/vts-runner.ts:2632 guards `> 0` for liquidity only | d414ed482 2025-12-22 | **1** | placeholder 0 recorded as a measured volume |
| E27 | same:1007 | volume24h | same for a cold REST-sides write | same | same | d414ed482 2025-12-22 | **1** | same mechanism as E26 |
| E28 | svc/reasoning-orchestrator.ts:78,85 | confidence | missing → 0.5 | aggregate object | none (:68-99) | 811a707b0 2025-10-17 | N | not trading |
| E29 | same:435 | retryCount | counter | log | - | 4c0a2a9aa 2025-10-17 | N | log |
| E30 | svc/reserve-row-tripwire.ts:121-122 | close_reason | alert text | alert | - | b75214481 2026-10-11 | N | label says it is absent |
| E31 | svc/signal-orchestrator.ts:2589,2594 | volume24h, DBS category | pair comes from the same pattern list; category is set with score | MCE :2614 | score `!== undefined` :2592 | b7d4e0f82 2026-04-20 | N | the fallbacks cannot fire; upstream 0 is E7 |
| E32 | same:2904 | DBS category | category always accompanies score | MCE :2930 | :2902 | b7d4e0f82 2026-04-20 | N | upstream issue is E7 |
| E33 | same:3742-3748 | prices, confidence | required signal fields | hybrid confluence :3756 | zeros dropped at :3830-3834 | 16d07f18f 2026-01-04 | N | guarded downstream |
| E34 | same:3830-3832 | prices | 0 is a rejection sentinel | NetEV filter | :3834 `<= 0` returns false | 4b0ca91ca 2026-01-02 | N | fail-closed |
| E35 | svc/signal-weight-optimizer.ts:128,153 | prediction confidence | column is NOT NULL (shared/schema.ts:1421) | signal_weights upsert :208 | schema | ede061422 2025-10-06 | N | cannot fire. The writer itself defaults 0.5 (svc/trading-engine.ts:503), outside this list |
| E36 | same:238-239 | correlation, sample size | null → 0 | insights route, routes.ts:16622 | none (:229-253) | ede061422 2025-10-06 | N | display |
| E37 | svc/strategic-memory.ts:105 | successScore | null → 0 | lesson confidence level :105 | actualOutcome filtered non-null | 6c1fb6a34 2025-10-17 | N | no trading reader found (not every reader traced) |
| E38 | svc/strategy-analytics.ts:196 | exitTime | filtered at :116 | max drawdown | :116 | cd5a077d2 2025-10-15 | N | unreachable |
| E39 | svc/strategy-engine.ts:214 | bar volume | invalid values excluded from the sum | VWAP volume average | total 0 returns null :218 (partial gaps still divide by full lookback) | 1daa1395f 2025-10-10 | N | typed bar field |
| E40 | svc/strategy-filters.ts:185 | bar volume | typed bar field | stop-zone volume | none (:180-187) | 39eddba91 2025-10-12 | N | not expected to fire |
| E41 | svc/task-queue-diagnostics.ts:229 | taskType | report placeholder | markdown report | - | cc461dac0 2025-10-31 | N | display |
| E42 | svc/telemetry-aggregator.ts:923,929 | pair regime, regimeScore | regime is always filled at write (:314); score can be absent → 50 | class vote → market-indicators.ts:460, routes.ts:763 | none (:920-942) | 20dc74999 2026-01-14 | N | score reaches display and log only; trading readers use `.regime` |
| E43 | same:1002-1003 | signal type, strategy | visible "—" | Top Batch UI | value is self-marking | 2d21dd207 2026-01-10 | N | display |
| E44 | same:1044,1046 | regime, source | both already filled at write (:309,:314) | ranked-pairs UI | - | 85ac69f16 2026-01-10 | N | unreachable |
| E45 | svc/telemetry-repository.ts:187,192,197 | pool, sampleCount, source | only caller (telemetry-aggregator.ts:343) passes no source; VTS is the sole writer | telemetry_history insert | - | 5bfa63bd1 2026-03-05 | N | 'vts' is correct for that writer; others already set |
| E46 | svc/unified-core.ts:104 | successScore | null → 0 | optimization score → autonomy audit record, autonomy-controller.ts:1181 | none (:99-108) | 456f80872 2025-10-18 | N | not trading |
| E47 | same:467 | accuracyScore | null → 0.5 | learning score | none (:465-475) | 456f80872 2025-10-18 | N | not trading |
| E48 | svc/validation-session-service.ts:216,218 | risk, confidence | null → 0 | console statistics | - | 6aa0c97a5 2025-12-15 | N | log |
| E49 | svc/vts-runner.ts:529,544 | counters | aggregation | diagnostics | - | 3f4cf6b72 2026-03-25 | N | counters |
| E50 | same:3956 | askQty | log text "none" | warn log | - | e01d63329 2026-10-17 | N | self-marking |
| E51 | same:4124,4135 | ATR, volNoise | ATR 0 is a recognised "unavailable" | TEC exit | svc/tec-evaluator.ts:366-383, :393 | 0fcd19b14 2026-04-23 | N | guarded; volNoise is set to a constant 0.3 at open anyway (:2675), so the `??` adds nothing |
| E52 | same:4479 | finalScore | open trades no longer carry it, so always 0 | closed record → phase10SessionTrades :4501 | none | 254c00d8d 2026-07-27 | 2 | comment "#558 A2: coalesce (field now optional/unwritten)" |
| E53 | same:4529 | finalScore | same | pair telemetry → composite score, telemetry-aggregator.ts:663-668 (weight 0.4, config/system-guards.ts:171) → ideal pool, svc/adaptive-scan-manager.ts:208; also `telemetry_history.final_score` | none (read :656-670, :688-723) | 254c00d8d 2026-07-27 | 2 | deliberate retirement, but a 0 now enters pair ranking and a stored column; owner decision |
| E54 | same:4586 | finalScore | same, persisted to the VTS trade file | svc/vts-service.ts:415 → E21 | none | 254c00d8d 2026-07-27 | 2 | written as 0, not absent, so the reader cannot tell |
| E55 | same:4934,4945 | ATR, volNoise | shadow lane, as E51 | TEC exit | tec-evaluator.ts:366, :393 | 0fcd19b14 2026-04-23 | N | guarded |
| E56 | same:5064-5065 | final, hybrid score | 0 for display | open-trade list ("Expose finalScore for ML page", :5046) | - | e0b51b437 2026-03-19 | N | display |
| E57 | same:5858,5863 | DBS category, volume24h | category cannot be absent when score exists; volume is never nullish | MCE :5863 | :5852 | b7d4e0f82 2026-04-20; :5863 cbc32d956 2026-03-06 | N | the fallbacks do not fire; the placeholders are E7 and E26 |
| E58 | same:6970 | trade state | null → 'open' | open-trades view | - | b48aef51f 2026-07-02 | N | display |
| E59 | same:7017,7020 | friction, finalScore | null → 0 | display ranking score | none (:7010-7020) | 25c9991e0 2026-04-03 | N | display only |
| E60 | svc/vts-service.ts:306 | finalScore | averages zeros | session metric | - | 254c00d8d 2026-07-27 | N | metric display |
| E61 | svc/vts-trade-persistence.ts:433 | state | null → 'open' | rehydrate | code comment says "DB CHECK guarantees"; column nullability NOT VERIFIED | 4a997eae2 2026-05-20 | N | lifecycle default, not a measurement |
| E62 | storage.ts:4149 | pnl | unknown pnl → 0, counts as not-a-win | win rate, routes.ts:4262 | none (:4139-4150) | e67deebef 2026-08-20 | N | display; whether closed rows can have null pnl NOT VERIFIED |
| E63 | strategies/strategy-helpers.ts:476-480 | OHLCV | inputs are converted bars or price-data rows | strategy detects | bar conversion, svc/ohlc-bars.ts:69 (time only) | 0919b7be8 2026-12-23 | N | typed fields |
| E64 | utils/export-csv.ts:222,237,244 | limit price, exit reason, entry mode | never-filled rows, flagged `countsInAggregates:false` | routes/vts.ts:65 (CSV/UI) | row carries `resultType` | b48aef51f 2026-07-02 | N | labelled |
| E65 | same:362 | regimeWeight | missing → 0 | CSV/UI export | none (:358-365) | f5aef6aa1 2026-01-21 | N | display |

**Provenance key (from `git log -S ... --reverse`, first line):**
- 7e5eb9e18 "Improve system monitoring and add ethics consensus features"
- a90470311 "Update filter breakdown to use REST and aggregate 24h data"
- 4396c105d "Batch 43: Remove redundant global quant IMF stage, unify family-qualified survivor flow"
- 2b1198660 "Batch 22 HF2: Family path 24h rolling aggregation"
- f82b7b663 "Batch 18G: FX5 OHLC-based LQ — per-candle volume liquidity"
- 1fa915054 "B63.3 — Pre-global DBS routing + distinct strong_trend global filters"
- 1b917598a "Integrate pattern pool scanning and refine signal quality evaluation"
- 05de177b7 "Batch 19H: Filter Pipeline Diagnostics tab — per-filter rejection visibility for dual-path scanner"
- b7d4e0f82 "B63 Phase 1 — Strong Bull Trend strategy (Path D) + pre-filter DBS routing"
- c5fa3286c "Batch 22: Architecture B — Family-Specific Filter Paths"
- 3514859b0 "B63.2 — DBS Pair Tracking tab + accurate family routing diagnostics"
- 16d07f18f "Saved progress after completing a task"
- 4c0496498 "Improve system monitoring and AI analysis capabilities"
- 30b753e5b "Improve system stability by managing WebSocket connections and API rate limits"
- 54d694252 "Introduce autonomous system checks and optimization capabilities"
- dc83c1bbc "Update trading simulator to use new phase-10 metrics and isolate data"
- f5102ff56 "Saved progress after completing a task"
- 0919b7be8 "B-ORCH-BAR-TIME Step 3: one crypto bar converter, at the fetch, for all eight readers"
- 12d1bd1cd "B-OHLC-FRAME-GUARD Step 3: one malformed price bar is skipped and counted instead of dropping its whole write chunk"
- cd5a077d2 "Add strategy analytics and portfolio performance aggregation"
- d414ed482 "Update system performance and cache hit rates"
- 811a707b0 "Improve system health monitoring and AI analysis capabilities"
- 4c0a2a9aa "Add UX Monitor tab and enhance system monitoring capabilities"
- b75214481 "B-PRICE-STALENESS-BOUND Step-4 gate 2 conditions: the tripwire gains its age arm; the zero counter goes"
- 4b0ca91ca "Saved progress after completing a task"
- ede061422 "Improve automated trading strategy performance by optimizing signal weights"
- 6c1fb6a34 "Update system performance metrics and add strategic memory functionality"
- 1daa1395f "Improve signal detection by providing more historical data"
- 39eddba91 "Add specialized strategy filters and improve system monitoring and logging"
- cc461dac0 "Improve task queue reliability and optimize rendering performance"
- 20dc74999 "Update market regime display and rename tabs for clarity"
- 2d21dd207 "Update strategy and signal type logging to prevent legacy inference"
- 85ac69f16 "Update trading platform to correctly track simulation and active trading modes"
- 5bfa63bd1 "Update trading regime definitions and analytics display"
- 456f80872 "Add unified cognitive core for autonomous system optimization"
- 6aa0c97a5 "Enable automated logging of trading performance statistics"
- 3f4cf6b72 "Add new rejection reasons and tracking for trading pairs"
- e01d63329 "B-XSTOCK-BID-TRIGGER-RELAND increment B Step-3: the xStock trigger on the bid (gated) and the top-of-book size test"
- 0fcd19b14 "B65.2: Functional trailing exits — engaged in VTS + paper, Phase-11 TEC deleted"
- 254c00d8d "B-RETIRED-SCORE-REMOVAL A2: retire the VTS-persisted trade-record finalScore (both lanes, A1-mirror)"
- e0b51b437 "Update trading interface with new filter display and source tracking"
- cbc32d956 "Improve trading strategy detection and analytics display"
- b48aef51f "P19-B7.2c Step-3: pending maker-fill lifecycle (paper+VTS) + twins + never-filled records"
- 25c9991e0 "Add ranking score to open+closed trade tables"
- 4a997eae2 "B-NEW-36 sub-batch (b): off-hours session-lifecycle controller"
- e67deebef "B-BALANCE-TRUTH Step C (#618): the display leg -- three SQL aggregates, both Langston riders atomic"
- f5aef6aa1 "Add machine learning API endpoints for virtual trades and export functionality"

#### OUTCOME 1 CANDIDATES

**E7: uncomputed DBS becomes a measured NEUTRAL**
1. `svc/market-scanner.ts:923-926` emits `dbsScore: finalDbs?.score`. It is `undefined` when the pre-pass had no OHLC, fewer than 20 bars, a refused series, ATR ≤ 0 or a caught error (`:712-766`).
2. `svc/fx5-scanner.ts:1056-1059` turns that into `0 / 'NEUTRAL' / 0 / 0`. The recompute at `:1061` runs only if this scan's own series has at least 20 bars. Otherwise the zeros stay.
3. The value goes into the active pool through `:1387`, stored at `svc/active-filter-pool.ts:364` and `:397`.
4. The missing guard: `svc/signal-orchestrator.ts:2902` tests `!== undefined`, and `svc/market-context-engine.ts:1299` tests `Number.isFinite`. Both pass for 0. This defeats the crypto "DBS hard contract" stated in the `:1300` error.
5. Effects on decisions and records:
   - MCE regime input, and the per-pair global DBS store (`market-context-engine.ts:1522-1528`).
   - The maker/taker EV kernel, via `signal-orchestrator.ts:1165`, `:1187-1189` and `:1252`.
   - The stored `dbsScoreAtQueue` (`:1717`, `core/rtb/ready_to_buy_service.ts:3135`), read again by the open gate (`svc/active-execution-engine.ts:7859`).
   - Family routing at `fx5-scanner.ts:1306`: an unknown pair is treated as not strong.

**Reachability (hypothesis):** it needs both scanner passes to miss DBS while the orchestrator's later fetch returns at least 20 bars (`:2848`). I did not measure how often that happens. The pattern-only path initialises the same literal zeros at `fx5-scanner.ts:1190-1193`, which is not on this list.

**E26/E27: placeholder volume 0**
1. `svc/price-cache.ts:940` and `:1007` set `volume24h: existing?.volume24h ?? 0`. Only the REST ticker row (`:525`) supplies a real volume among the writers I read.
2. `svc/signal-orchestrator.ts:2861` reads `cachedPrice?.volume24h || 0` with no guard and passes it to `computeContext` (`:2930`).
3. `market-context-engine.ts:1522-1528` stores it as the pair's weight in global DBS. `core/metrics/directional-bias.ts:161` uses `?? 1`, so 0 stays 0 and the pair is silently weighted out.
4. `market-context-engine.ts:1582` writes `volume24h: 0` into the pair-scan archive features as if measured.

**Reachability (hypothesis):** only a row not yet touched by the REST poller. The orchestrator's symbols are normally REST-refreshed, so this is probably rare. I did not verify the frequency.

#### Not settled
- Frequency of E7 and E26 on staging (not queried, per the brief).
- E61 column nullability, and E62 whether a closed row can have null pnl.
- For E53, I traced the ideal pool only to `adaptive-scan-manager.ts:208`, not into what the market scanner does with it.
- The "no reader" findings (E15, E21) rest on grep of the paths named. That is not proof of absence.

SITES NOT READ: none. Some N rows rest on the site's surrounding lines and the type contract rather than a full caller trace.

### Appendix NM

**Result: 12 of 60 are misclassified.** Eight carry a trading, record or learning value. The other four are only an identity or flag written into a record. All reads are at the working tree, which the rubric says equals `6c5527cc1`. Nothing was edited or run.

The test I applied: "MISCLASSIFIED" means the value reaches a trading decision, a trade record, or a calibration/learning record. Display, log, config and counter-only uses are "correct". "Correct*" marks a borderline call. Paths are under `C:\DawnTraderV3-new\server\`.

| # | value | where it goes | verdict |
|---|---|---|---|
| NM1 | report sampleCount | calibration report and its JSON file, routes only | correct |
| NM2 | module-constant rows | boot assertion on level-build settings (`core/trading/level-build-config.ts:48`) | correct* |
| NM3 | evaluation failure count | stats getter; no caller found | correct |
| NM4 | pattern null counter | diagnostics | correct |
| NM5 | cached price row via `get()` | only callers found: open-VTS display (`vts-runner.ts:6913`, freshness-checked) and a latency check | correct* |
| NM6 | stdError in `details[]` | display; no reader of `details` found | correct |
| NM7 | requiresApproval | orchestrator log of optimization proposals | correct |
| NM8 | expectedEdge default 0 | ML calibration | **MISCLASSIFIED** |
| NM9 | cron reason | alert | correct |
| NM10 | calibration sigma | drift history and routes; recalibration is a no-op | correct* |
| NM11 | refusal count | level-basis funnel diagnostics | correct |
| NM12 | mean net P&L | persisted outcome-feedback store | **MISCLASSIFIED** |
| NM13 | mode default `'paper'` | `strategy_settings` write; the signal gate reads other rows, and no producer of this alert type was found | correct* |
| NM14 | SLO current value | routes | correct |
| NM15 | price freshness TTL | `getBatch` | **MISCLASSIFIED** |
| NM16 | knowledge relevance | AI knowledge table | correct |
| NM17 | source counts | diagnostics reconciliation | correct |
| NM18 | oversight status | audit report | correct |
| NM19 | archive row count | retention manifest | correct |
| NM20 | audit domain count | awareness state | correct |
| NM21 | sidesWriter (source of bid/ask) | price cache, then touch quote | **MISCLASSIFIED** |
| NM22 | lastCostRefresh | RTB row metadata and refresh throttle | **MISCLASSIFIED** |
| NM23 | strategy label | VTS export and response | correct |
| NM24 | adjustment impact | summary route | correct |
| NM25 | tick interval | metrics route | correct |
| NM26 | symbol | VTS never-filled record | **MISCLASSIFIED** (identity) |
| NM27 | seed spread median, basis flag | exit frame log line only (`xstock-exit-frame-log.ts:110`) | correct* |
| NM28 | accepted price-source tally | position metadata and closed row | **MISCLASSIFIED** |
| NM29 | refresh fail count | TEC status route | correct |
| NM30 | failed retrievals | AI knowledge table | correct |
| NM31 | VTS win rate | reports and routes | correct |
| NM32 | realized P&L | `/trading/results` | correct |
| NM33 | benchmark iteration | AI benchmark | correct |
| NM34 | alert text | alert | correct |
| NM35 | mtTwin | VTS never-filled record | **MISCLASSIFIED** (flag) |
| NM36 | last ATR and its time | exit archive `atr_at_exit` | **MISCLASSIFIED** |
| NM37 | sourcePool | console log | correct |
| NM38 | training sample count | status route | correct |
| NM39 | realized P&L | metrics core, routes only | correct |
| NM40 | sidesWriter census | log line | correct |
| NM41 | security type | stock search | correct |
| NM42 | estimatedBenefit | orchestrator log | correct |
| NM43 | refusal reason | unpriced-close alert | correct |
| NM44 | daily P&L | dashboard chart | correct |
| NM45 | strategy trade count | drive metrics, routes only | correct |
| NM46 | realized P&L | metrics core | correct |
| NM47 | P&L status label | `/metrics/strategies` | correct |
| NM48 | skipRatio | regime archive; scheduler off, manual route only (`index.ts:1238-1243`) | correct* |
| NM49 | realized P&L | performance snapshot route | correct |
| NM50 | AI summary text | reasoning plan | correct |
| NM51 | previous predictive weight, default 0.33 | canonical weights file | **MISCLASSIFIED** |
| NM52 | spread near-miss | log line, which its comment says is used to tune the ceiling | correct* |
| NM53 | mtTwin | VTS never-filled record | **MISCLASSIFIED** (flag) |
| NM54 | dailyRange | pattern pool; the orchestrator reads only symbols from it | correct* |
| NM55 | realized P&L | strategy route | correct |
| NM56 | realized P&L | paper metrics routes | correct |
| NM57 | signalType default `'QUANT'` | ranking score on the open-VTS display | correct* |
| NM58 | winning bar revision id | excursion record digest | **MISCLASSIFIED** (identity) |
| NM59 | cost sample count | `getLatestSnapshot`; no caller found | correct (see note) |
| NM60 | realized P&L | performance snapshot route | correct |

**Misclassified, with evidence**

Value carries trading, record or learning content (8):
- **NM8:** `services/ml-calibration.ts:159-163` accumulates expectedEdge and the edge delta. `services/vts-service.ts:380-383` runs it and logs the resulting weight adjustments.
- **NM12:** `core/metrics/outcome-feedback-store.ts:369-378` persists `w_mean`. It is fed from `services/vts-service.ts:1120` and `services/active-execution-engine.ts:6754`. I found no reader of `w_mean` outside the store.
- **NM15:** `services/price-cache.ts:697` sets the TTL that `:714-718` uses to decide whether a cached price is served. Callers include `services/rtb-refresh-service.ts:472` and `services/vts-runner.ts:5735`.
- **NM21:** `services/price-cache.ts:1013` carries `sidesWriter` forward. `core/calculations/touch-price.ts:240` uses it as the quote's producer.
- **NM22:** `core/rtb/ready_to_buy_service.ts:1465` writes it. `:378-384` reads it to decide whether to recalculate geometry (called at `:862`).
- **NM28:** `services/active-execution-engine.ts:190` builds the tally. It is persisted at `:1747-1749` and carried to the closed row at `:6483`.
- **NM36:** `services/market-context-engine.ts:1065` feeds `services/active-execution-engine.ts:6374` and `services/vts-runner.ts:3445`, which build the ATR-at-exit record.
- **NM51:** `scripts/recalibrate-predictive-weights.ts:171-173` blends the value into the canonical weights file. It is scheduled at `services/autonomy-scheduler.ts:657`. I found no trading-path reader of that file.

Identity or flag only (4):
- **NM26, NM35, NM53:** `services/vts-runner.ts:3899`, `:3999` and `:3913` pass into `persistNeverFilledRecord` (`services/vts-service.ts:703-734`). That record is marked `countsInAggregates: false`.
- **NM58:** `services/excursion/excursion-compute.ts:406-445` builds the digest input, stored at `services/excursion/excursion-job.ts:415` and `:618`.

**Note on NM59:** line 214 itself has no caller. The same `symbolCount` pattern at `core/telemetry/cost-telemetry.ts:188`, in `getCostHistory`, does have one: `services/monitoring/cost-drift-monitor.ts:67` averages it. Check whether your list covers that line separately.

**Limits**
- "No reader" and "no caller" rest on greps of `server/*.ts` excluding tests. They miss dynamic or indirect access, so they are not proof of absence.
- I did not check on staging whether the scheduled jobs (NM51) or the routes actually run.
