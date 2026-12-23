# B-PROVENANCE-LOSS-CENSUS — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**change-class: architecture** (unchanged from the scope; Langston Q1 `1585376751117140061`: keep it, re-declare only before close, never at close)

**Row** `SPRINT_TO_LIVE_PLAN.md` 123 · **issues** `#976`, `#624` · **owner** CC-B · **reviewer** Langston · **scope** r1 `cc318d898`, ruled PROCEED twice: `1585376751117140061` (C-1..C-4 + §13 fold) and `1585379010458947635` (D-1, D-2).
**Audit ref:** every `path:line` below is read at `ede64c5afeb6a536d888d18b803519c14acb9108` with `git show` / `git grep`; the committing ref is checked to leave every cited file unchanged (§9).
**Step 2 is offline:** no staging read was taken. OBJ-3's rate read is placed at Step 7 (P7).

---

## 0. PREVIOUSLY STATED → NOW

| # | previously stated | now | reason |
|---|---|---|---|
| Δ1 | scope §1: `#976` recorded **six** ways a return-site search misses a site | **seven, (a)-(g)**; `#976` labels its list "THE SIX" and lists seven | Langston Q3 `1585376751117140061`, re-read at `RUNNING_ISSUES.md:7059` |
| Δ2 | scope §2 stamped HEAD `47e66df3a` | audit ref `ede64c5af`; the next scope revision carries the graded ref | Langston hygiene note |
| Δ3 | scope §2: price-cache fresh stamp over stale sides **"probably dissolved"** | **OPEN pending the consumer read.** The age half is carried on a stated-sides write; the KIND half survives: an unstated-sides write leaves `bid === ask === price` (`price-cache.ts:523-524`) with `sidesCapturedAtMs` null | Langston D-1 `1585379010458947635`; my own `B_PRICE_SIDE_BY_JOB_OBJ8_CHANGE_LIST.md:285` names the hazard |
| Δ4 | Langston's read-side relabel lines `live-pricing-adapter.ts:1143` / seed `:994` | **`:1526-1539`** (`last_known_good_reserve`) / seed **`:1342-1386`**; the `:350` comment confirmed; the file's own comments at `:128`, `:132` still cite the old numbers | census helper, re-read at the ref |
| Δ5 | scope §2: `getCachedPrice` consumers "owed" | **11 occurrences in 7 files, one of them the `getCached` wrapper body ⇒ 10 consumer sites + 6 wrapper reachers = 16 sites, 17 uses counting `orch:3072` twice** (Step-2 note, Langston `1585389956170391824`); a second no-age accessor `priceCache.get()` (`:1067-1069`) adds 2 | §3 below; Langston's floor of 11 confirmed and the wrapper's 6 enumerated |
| Δ6 | scope OBJ-1: a repo-wide regex census | **regex is a lower bound only — three of its searches missed their own planted instance** (§1). The census instrument is a syntax-tree scanner built in this batch (P1) | mutation proof, §1 |

---

## 1. THE CENSUS INSTRUMENT — A REGEX CANNOT DO THIS (feeds P1)

A first pass ran one `git grep -E` per mechanism over `server/` (tests excluded), each with a planted instance written a new way in a scratch file:

| search | planted shape | result |
|---|---|---|
| (e) carry-forward, two regexes | `beforeRow\n?.depth ?? 0` (prior-row access split across lines) | **MISSED** |
| (e) fresh-stamp proximity (`awk`, 14 lines) | `stampedAt: Date.now()` | matched |
| (default-seed) | `halfWidth:\n NOMINAL_BOOK` (constant on the next line) | **MISSED** |
| (g) parameter boundary, name-based | `quotedLevel: number,` | **MISSED** (the name carries none of `price/spread/bid/ask/mark/mid`) |
| (g) any-name `: number` parameter | same | matched — **1,124 hits**, untriageable by hand |

Also: the carry-forward regex misses underscore names (`_prev`, `_prevRow`) because `\b` does not fire after `_`.

**#976's blind spots against a write-side search:** (a) different file — independent (whole population); (b) synchronous — independent (no regex keys on `Promise`); (c) `Promise<number>` without `| null` — the write-side and parameter searches are independent, the (f) object-return search is not (inline object types only); (d) field not named `price` — the write-side search is independent of the FIELD name but depends on the SOURCE variable's name. ⇒ **only a name-independent, multi-line, type-aware scan answers (e), (default-seed) and (g).** That is P1.

**What the regex pass did find (leads, not the census):**
- **(e)** `cost-cache.ts:169` → `:178`; `price-cache.ts` REST builder `:523-537` (stamp `:542`), `updateFromWebSocket` `:933-955` (stamp `:963`), `updateFromRest` `:1005-1016` (stamp `:1020`); carriers that keep their own age: `price-cache.ts:229-230` `carryLastTrade`, `live-pricing-adapter.ts:643-645`, `:1243-1244`, `:1369-1370`. Classify at P2: `live-pricing-adapter.ts:656` (`observedAt ?? Date.now()`), `equity-spot-archiver.ts:381` (new price, old `tsMs`), `trailing-exit-controller.ts:1308`, `adaptive-scan-manager.ts:68`, `micro-execution-service.ts:363`, `outcome-feedback-store.ts:373`, `regime-phase.ts:343`.
- **(default-seed)** `cost-cache.ts:194-197` (callers `cost-model.ts:232`, `telemetry-aggregator.ts:1032`, `routes.ts:8467`, `:8504`, `tec-costs.ts:62`, `:91`); `cost-cache.ts:175` (every spread-only write); `fx5-scanner.ts:1011` (`let spread = 0.001; // Default fallback`, stored `:1030`); `market-scanner.ts:792` (0 when `bidPrice <= 0`, stored `:796`); `market-volume-cache.ts:155,162,177`; `active-filter-pool.ts:577-578`; `unified-filter-gateway.ts:174-175,182`; `price-cache.ts:493-495`.
- **(g)** `vts-service.ts:311 updateMarketPrice(symbol, price: number)` — **three** callers: `vts-runner.ts:5999`, `:6579`, **and `routes/vts-audit.ts:99`** (Langston named two); `micro-execution-service.ts:159 updatePrice` (callers `server/index.ts:1203-1204`); `live-pricing-adapter.ts:1342 seedLastKnownGoodPrice` (caller `active-execution-engine.ts:9036`); `ready_to_buy_service.ts:375 currentSpread: number` fed by `getCachedSpread` `:799`; `vts-runner.ts:6577 updateVTSPrice` has no caller found (rule 18 candidate, P2).
- **(f)** `server/exchanges/kraken/kraken-websocket-adapter.ts:4088 getLatestPriceData(): { bid; ask; mid; trust } | null` beside `getBookForFill`'s `ageMs` at `:4140` — caller `mini-book-integrity-monitor.ts:154` (Langston C-1 item 1: the file moved directory, so a `server/services` scope misses it); `vts-runner.ts:3829`; `ohlc-cache.ts:102` (drops `fetchedAt`); `xstock-ohlc-cache.ts:229`; `active-filter-pool.ts:708`, `:739`; `market-volume-cache.ts:120`; `cost-cache.ts:120` (`return item.v`, drops `t`).
- **read-side relabel** `live-pricing-adapter.ts:1526-1539` (`last_known_good_reserve`), seed `:1342-1386`, `:350` *"UNBOUNDED IN AGE BY DESIGN"*; siblings carrying `observedAt`: `:703-713`, `:766-775`, `:804-813`, `:895-896` (served under `source: 'kraken_rest'` at `:742`); `cost-metrics.ts:81-86 getCachedSpread` returns a default on a miss as a bare number.
- **TTL-less reads** `price-cache.ts:615` `getCachedPrice`, `:667`, `:1067` `get`, `:1071` `snapshot`; `live-pricing-adapter.ts:557` `peekCachedPrice`; `micro-execution-service.ts:228`, `:246`; `vts-service.ts:321` (`lastPrices`, no stamp); `kraken-websocket-adapter.ts:4089`; `market-context-engine.ts:1064` (by design, returns `asOf`); `rtb-refresh-service.ts:486,511` (`validPrices: Map<string, number>`).

---

## 2. THE COST CACHE (feeds P3-P5) — `server/core/cache/cost-cache.ts`

**Census (§9.5(a)), at the ref:**
- **Writers:** exactly two production writers, `market-scanner.ts:796` and `fx5-scanner.ts:1030`, both pass `{ spread }` only; plus the seeder `getOrSetCostMetrics` `:194`. (`code-refs setCostMetrics`, §8.)
- **Readers:** 23 sites (helper table, kept in the change list at Step 3): the trading readers are `cost-model.ts:232 getCachedCostMetrics` → `orch:1219` (`decideMakerTaker`), `orch:2257` (`computeNetGeometry`), `orch:3838` and `expectancy.ts:584` (net-expectancy kernel; callers `ready_to_buy_service.ts:2502`, `active-execution-engine.ts:7851`), `ready_to_buy_service.ts:869`, `fill-econ-inputs.ts:42` (RTB `repriceAtAsk`, engine `:2900`), `trailing-exit-controller.ts:1124` (break-even and target floor), `vts-runner.ts:2157`, `:5278`; aggregators `market-indicators.ts:306/:325` (global friction) and `cost-environment-writer.ts:116/:118` (`B-COST-ENV-CAPTURE`, labels its output `'cache_unmarked'` at `:125`); display/diagnostic `tec-costs.ts:44/47/62/91`, `routes.ts:8450-8504`, `getCacheStats` (`cost-model.ts:282`, 4 readers), the observability loop `:266`.
- **Mutators:** `setCostMetrics` only. **Deleters:** `pruneExpiredEntries` (`:106-113`, run by the 60 s loop `:264`), `getCostMetrics` on expiry (`:122-124`), `clearCostCache` (`:256`). **Schedulers:** one, the observability `setInterval` `:264` (census, §8).
- **Guard at every reader:** the 5-minute TTL (`:63`, `:119`) and nothing else. No reader can tell a measurement from a default, a retained value or a clamp — the entry is `{ v: {slippage, spread}, t, assetClass, symbol }` (`:43-56`).

**The five ways an entry is not a fresh measurement:**
1. **Seeded default** — `getOrSetCostMetrics` `:184-197` writes `DEFAULT_SLIPPAGE`/`DEFAULT_SPREAD` with a fresh `t` on a miss.
2. **Retained spread** — a crossed book keeps `existing.v.spread` (`:169`) under a fresh `t` (`:178`). The retained value may itself be a seed.
3. **Scanner-side defaults** — `fx5-scanner.ts:1011` 0.001 when no ask/bid/spread field; `market-scanner.ts:792` 0 when `bidPrice <= 0`. The cache receives them as ordinary spreads.
4. **Clamp** — `:175-176` `Math.min(…, MAX_COST_BOUND)`.
5. **Slippage on every live write** — `:175` `data.slippage ?? DEFAULT_SLIPPAGE`, and neither live writer supplies slippage. (Langston §13.)

**§13, the slippage finding, with its provenance (rule 24.0) — I am not pre-labelling it:**
- The code's own header, written by P19-B7.2a, says the charter is *"per-symbol MEASURED microstructure (spread; slippage default)"* (`cost-cache.ts:36`). So the batch that last re-chartered the cache recorded slippage as a default.
- The introducing directive (`5c478bd16`, attached `Pasted--Directive-11-3B-Cost-Engine-Consolidation-Diagnostics-_1767941909857.txt:23`) defined `DEFAULT_SLIPPAGE = 0.0005` alongside the cache; nothing in it supplies a measured slippage.
- Against that, SIM `:510` says *"Per-symbol MEASURED-microstructure cache (spread + slippage) … `setCostMetrics` merges partial writes onto existing entries"*. At the ref it merges neither field except the negative-spread retain.
- ⇒ the code and its own charter agree with each other and disagree with the System Impact Map. Which of rule 24's outcomes applies is P2's to state with the consumer read; the mark (P3) records `slippage: 'default'` on every live write whichever it is, and Step 10 corrects SIM `:510` either way.

**Intent (1.b, tier 1):** `5c478bd16` (2026-01-09) *"Add new diagnostics for TEC costs and improve cost caching"*; its directive: *"consolidating all cost parameters into a single canonical in-memory cache … ensuring safe bounds and observability"*, with `return setCostMetrics(symbol, DEFAULT_COST_BUNDLE)` in `getOrSetCostMetrics` (`cost-cache.ts:66` **at `5c478bd16`**, historical; the `?? setCostMetrics(…)` form is the attached directive's text, `attached_assets/Pasted--Directive-11-3B-…1767941909857.txt`) — the seed on a miss was the design from day one. Directive 11.4H.4 then widened scanner writes to remove *"the '50 Moderate Liquidity' artifact caused by cache-miss defaults"* (`market-scanner.ts:794-795`): the design treats a default as an artifact to minimise, never as a measurement. `bridge/canonical/DawnTrader_Core_System_Files_Reference.md:79` lists the file as *"Cost caching for performance"* — no further intent recorded there. **Disposition: (2) relevant, needs updating** — the default may stay; its indistinguishability goes.

**A second, separate cost store** exists at `core/metrics/cost-metrics.ts:95-101`; its `getCachedSpread` (`:81-86`) returns a default as a bare number on a miss and feeds `ready_to_buy_service.ts:799`. It is in the P1/P2 census as its own instance, not covered by the P3 mark.

**Uncached return (`:197`):** an unkeyable symbol gets `{ slippage: DEFAULT_SLIPPAGE, spread: DEFAULT_SPREAD }` with no cache entry at all (Langston §13). The provenance reader must answer it as `default`, uncached.

---

## 3. THE PRICE CACHE — `getCachedPrice` CONSUMERS (feeds P2, P9)

**Guard traced at every consumer before any consequence (`#976` amendment 1).** 17 uses (Δ5). The shared guard is the crypto touch / level-basis ladder: stamp `venueObservedAtMs ?? sidesCapturedAtMs ?? null` (`core/calculations/touch-price.ts:225`), refused `age_unknown` (`level-basis.ts:222`), negative age (`:230`), `stale_book` over `maxAgeMs` (`:231`).

| group | sites | guard |
|---|---|---|
| ladder-guarded | `active-execution-engine.ts:4299` (exit trigger, 2000 ms), via `getCached`: `active-execution-engine.ts:2709` (entry fill, 8000 ms), `rtb-retirement-ask.ts:48`, `vts-runner.ts:2482`, `:3926`, `:4082`, `:4891` (90 000 ms), `orch:691` (birth levels, DB knobs) | age ceiling at the selection |
| record-only | `orch:3031`, `vts-runner.ts:1789` (timestamps recorded) · `orch:3072` use 2 and `vts-runner.ts:1823` (ladder guards a record-only selection) · **`orch:3072` use 1 → `recordFeedAgreement` (`level-basis.ts:1240-1282`) compares book and ticker prices with no age test** | none on use 1; record-only telemetry, no decision reads it |
| **no age check** | `routes.ts:4223` and `trading-state-sync.ts:296` (**live-mode valuation of the Kraken account balance** — `routes.ts:4205-4224` and `trading-state-sync.ts:280-297` iterate `krakenBalance`) · `routes/vts-audit.ts:91` → `vtsService.updateMarketPrice` `:99` (writes the stampless `lastPrices`, mechanism (g)) · `orch:2854` (signal-generation price → Kalman smoother `:2876` keyed on `lastUpdatedAt`, strategy evaluation `:2896`, volume to MCE `:2921`; its `|| 0` is refused at `:2858`, so the defect is the missing **age** bound only) | none at the site |

**On `orch:2854`, the guard reaches the levels, not the evaluation:** the same evaluation's birth entry/stop/target are built at `orch:691-722` through the ladder and refused when stale (`:716`); the strategy evaluation and the MCE volume read the unbounded row. Whether evaluating on an aged mark is acceptable is P2's three-outcome question, not settled here.
**`routes.ts:4223` and `trading-state-sync.ts:296` value the live Kraken balance** — they run only in live mode, which is Phase 21. **P2 closes their consumer trace before P8** (Langston note): they feed `/portfolio/overview` and the reconcile broadcast (`trading-state-sync.ts:337`, `:709`). If display-only, a repair is fenced by Kyle's 2026-10-19 off-limits directive until the cleanup phase, not a Kyle-list item; if the value reaches live sizing or risk, it is reported to Kyle at once as the more urgent case. Other readers of the same store under other names: `priceCache.get` at `vts-runner.ts:6913` applies its own 120 s limit (`:6914`); `m5d-validation-service.ts:69` reads timestamps only; `snapshot()` at `routes.ts:10217` serves every row with its age shown.

**Intent (1.b, tier 1):** `c8db04ced` (2025-12-22) *"Introduce a unified price caching system for trading data"*; its directive: *"decouples RTB Refresh from FX5, and ensures sub-second accuracy for live trades"* with per-bucket `refreshIntervalMs` 2 s / 15 s / 30 s / 60 s (`:56-58`). `bridge/canonical/DawnTrader_Current_State_Reference.md` §3.1.1 records the same four buckets and cadences. ⇒ **freshness was the WRITER's job (a fixed refresh cadence); readers were built never to check age.** The design assumption is that the refresh never stops — which a feed outage breaks, and which nothing in a no-age reader can see. Disposition per consumer at P2.

**The price-cache KIND half (Δ3, Langston D-1):** `price-cache.ts:523-524` `ask: sides ? sides.ask : (existing?.ask ?? price)` — a first write with no stated sides fabricates a zero-spread book (`bid === ask === price`) with `sidesCapturedAtMs` null. SIM `:441` *"NEVER RE-DERIVE THE KIND DOWNSTREAM"*. Rider (`B-REST-SIDES-TO-CACHE` FINDING-3): consumers read `sidesWriter`, never `lastSource`. **OPEN pending the consumer read at P2.** The ladder's `age_unknown` refusal catches the null stamp on its own path; the three no-age consumers above do not read sides.

---

## 4. `#624` — THE MECHANISM STANDS AFTER THE 2026-12-04 RE-KEY (feeds P7)

- The genesis stamp reads `getTelemetryAggregator().getDominantRegimeForClass?.(_dcClass)?.regime` and writes `globalRegime` only when present (`signal-orchestrator.ts:1587-1588`).
- The vote (`telemetry-aggregator.ts:911-950`) counts pairs of the class with an entry inside `historyWindowMs` (`:141`, `SCANNER_PARAMS.TELEMETRY.HISTORY_WINDOW_MS`) and returns null below `MIN_CLASS_VOTE_PAIRS = 5` (`:912`, `:933`).
- The store is cleared on restart (`flushStaleTelemetry` `:562-566`) and, since B-SYMBOL-CLASS-IDENTITY follow-up 2, *"never reloaded from SQL (the SQL rehydrate method was removed, rule 18); it refills from fresh VTS telemetry on this process lifetime only"* (`:557-560`).
- The store is built and flushed lazily on the first `getTelemetryAggregator()` call (`:1292-1307`); its persist/rehydrate (`:1260-1289`) carries `cascadeHistory` only, never `pairTelemetry`. Writers: `vts-runner.ts:6273` (open) and `:4527` (close). **Two narrowings to test at P7:** a VTS trade opened before a restart and closed after it writes its stored `trade.regime` into the fresh store (hypothesis — the open-trade rehydrate is not read here); and the xStock vote appears fed by the close write alone (the crypto generate path refuses non-crypto symbols near `vts-runner.ts:1648-1660`), so its cold window may be longer than crypto's.
- **★ FIVE MORE INSTANCES OF THIS BATCH'S OWN CLASS IN THE SAME FILE (Langston C-1, re-derived at `3955a7f05`):** `updateMarketRegime` (`telemetry-aggregator.ts:576`) has **no caller** (`git grep updateMarketRegime` over `server`, `shared`, `client` returns only its definition — the same form finds the definition, so it reaches the file; its own comment `:577` records the no-caller state under `#1263`), so `currentRegime` stays the constructor default `RANGE_BOUND_STABLE` (`:143`). It is substituted for a missing pair regime at the write (`:311`), the read (`:334`), the class vote (`:923`, with `regimeScore ?? 50` at `:929`) and the publish (`:1044`). **A defaulted regime is indistinguishable from a measured one in the store §4 audits.** All five go to P2.
- ⇒ **CC-C's 2026-07-31 cause (`RUNNING_ISSUES.md:2586`) still holds:** the vote rebuilds from empty on every restart. The re-key changed the key, not the cold start. Intent: `26be9a8c2` B-4.7 *"per-class dominant regime … idle/cold null semantics"*; the code comment *"Returns null below MIN_CLASS_VOTE_PAIRS — CLASS_IDLE semantics"* (`:909`). The rate is owed (P7); the repair options are Kyle's (scope §6).

---

## 5. ARCHITECTURAL READ — SIM AND SYSTEM MANUAL (§9 rule 1)

- **SIM cost cache `:509-527`** — *"A READER CANNOT TELL A SEEDED DEFAULT FROM A MEASUREMENT HERE … The fix is a provenance mark on the entry, homed at `B-PROVENANCE-LOSS-CENSUS`"*. Blast radius MEDIUM. **Contradiction flagged:** `:510`'s "spread + slippage" measured and "merges partial writes" (§2).
- **SIM price cache `:477`** — *"(~448 lines)"*; the file is 1,080 lines at the ref, and *"2-second stale threshold with REST fallback"* predates the per-field provenance model. **Stale — content update at Step 10 (Langston D-2).** `:441`'s kind rule stands, but **its pointer `price-cache.ts:402-416` is dead** (the venue-ready guard at the ref) and it quotes the pre-`B-REST-SIDES-TO-CACHE` form; the live line is `:523-524` (§3). A reader checking the hazard there finds it absent and reads it as fixed (Langston C-6).
- **SIM telemetry store `:237`, `:948`** — per-pair maps keyed `class|ticker`; silent on the cold-start vote gap. **Gap flagged.**
- **System Manual `:927`** — assigns the cache-side mark here. **Stale path:** it names `server/services/cost-cache.ts`; the file is `server/core/cache/cost-cache.ts` (SIM `:509` already corrected).
- **Silences flagged as governance gaps:** neither map lists `getCachedPrice`'s consumers with their guards; neither records that the price cache's readers rely on the writer cadence for freshness (§3 intent).
- **The owner conflict is at two sites:** `PHASE_19_PLAN.md:73` row `3b.m` and `RUNNING_ISSUES.md:7062` (`#976`'s HOME line) both read *owner CC-C* against sprint row 123's CC-B; `3b.m` also cites `cost-cache.ts:106-115` for the retain, which at the ref is the prune. Reconcile all three at Step 10 (Langston C-6).

**Ledger (§9.5(b-ii)):** `#976` (`:7059-7117`, amendments 1-2), `#624` (`:2586-2630`), `#627` (`:2531`, cites `tec-costs.ts`), `#607` (withdrawn, not this shape), `#951` (scope). None records a decision that makes any instance above deliberate except: the B-5.1 retain (`#223`, deliberate, its own comment `:133-147`) and the canonical writer-cadence design (§3). Both are recorded as INTENT, not dissolved: the defect class is the missing mark, not the retain or the cadence.

---

## 6. KD-207 r4, EDGE-FINDING METHOD, OBSERVATION WINDOW

- **KD-207 r4: OUTCOME-NEUTRAL.** The repair is mark-only (Langston Q2/C-4): every consumer keeps reading the same `CostMetrics` values; no trading reader reads the mark. Streams unchanged: `chosen_net_ev`, `decideMakerTaker`, the RTB refresh, the net-expectancy kernel, trailing floors, VTS friction, global friction, cost-environment capture. Cells: none. Only the diagnostics route's `source` field and the observability log line change (display, read by no calibration stream). **If Langston or Kyle later routes a consumer to refuse a marked default, that successor is epoch-resetting and loads the method then.**
- **Edge-finding method: not loaded** — no threshold, gate, score or calibration value is created or changed.
- **No observation window → no `DEPLOY_WINDOWS.jsonl` row.** Step 7 reads the diagnostics route once after deploy, and OBJ-3's rate is a retrospective read of rows that already exist. If P7's read is scoped to look forward over a window, this pre-audit is amended and the `open` row filed first (Langston's KD-56 note).

---

## 7. IMPLEMENTATION PLAN — every item points back at its finding

| # | item | from |
|---|---|---|
| **P1** | **The census scanner** — `scripts/provenance-census/scan.mjs`, TypeScript compiler API over the server program (the same program `code-refs.mjs` builds), name-independent and multi-line. Rules: (e) a store write (`Map.set`, object written into a cache/store) whose time field is a fresh time while a value field is read from a prior-row binding **found by data flow, not by name**; (default-seed) a store write whose value field resolves to a module constant or literal fallback; (g) a function parameter of scalar `number` type whose call sites pass a property of an object type that also carries a time-like field (`*At`, `*AtMs`, `t`, `timestamp`, `observedAt`, `lastUpdated*`); (f) a function returning an object type with a price-like field and no time/source field while a sibling in the same file returns one; read-side relabel; TTL-less reads (getters over a timestamped store that never compare its time); **(default-read, Langston C-2) a default substituted at READ or AGGREGATE time over a store with no provenance field** — a `??` / `||` fallback to a module constant, instance field or literal on a value read out of a keyed store (the `:923`/`:929`/`:1044` shapes, which the store-write rule cannot see). **Fixtures:** the three shapes the regex missed (§1), one per rule, and **a default-read fixture built from `telemetry-aggregator.ts:923`/`:929` that a run must hit or abort**, run on every invocation; a fixture miss aborts the run. Output: `Change Lists/B_PROVENANCE_LOSS_CENSUS_TABLE.md` with ref, command, per-rule counts and every hit `path:line`. ⚠️ `scripts/` is outside both TypeScript programs, so the aids cannot see the scanner itself. | §1, C-2 |
| **P2** | **The census table and the three-outcome read** — every P1 hit plus the §1 leads, each with consumer(s), the consumer's guard `path:line` (or its absence with presence-evidence), its provenance and one of rule 24's outcomes. Covers explicitly: mechanism (f) `kraken-websocket-adapter.ts:4088`, (g) `vts-service.ts:311` with all three callers, the read-side relabel `live-pricing-adapter.ts:1526-1539` (provenance **overwritten**, not absent), the price-cache kind half, the §2 slippage finding, `orch:2854`, `vts-runner.ts:6577` (no caller), **the five `currentRegime` substitutions (§4, C-1)**, **`fx5-scanner.ts:1017` (C-3: `else if (s.spread)` tests a number for truthiness, so a genuine zero spread reads as missing and falls through to `0.001` at `:1011`; the defect is established by the line, its rate is a hypothesis P2 measures if it can; the repair changes a trading input, so it loads the edge-finding method and goes to Kyle's list as a proposal, no row placed)**, and **the live-balance consumer trace (§3)**. The table publishes the mechanism → search mapping for all seven, with subsumption stated per mechanism. | §1-§3, C-1, C-2, D-1 |
| **P2a** | **★ CHECKPOINT (Langston C-4): P2's table returns to Langston BEFORE any repair beyond P3 is implemented.** P3 is the only repair this plan authorises; a second outcome-1 instance P2 finds gets its disposition at that checkpoint, under §13's no-new-batch rule — never decided mid-Step 3. | C-4 |
| **P3** | **The cost-cache provenance mark, per field (C-3).** `CacheEntry` gains `src: { spread: 'measured' \| 'retained' \| 'scanner_default' \| 'seed_default'; slippage: 'measured' \| 'default' }`, `spreadMeasuredAt: number \| null`, and `clamped: { spread: boolean; slippage: boolean }`. `setCostMetrics` takes a **required** provenance argument so each writer states it (no default — CLAUDE.md §11): `fx5-scanner.ts:1030` passes `scanner_default` when `:1011`'s fallback survived and `measured` otherwise; `market-scanner.ts:796` passes `scanner_default` when `bidPrice <= 0`; the seeder passes `seed_default`. A crossed-book retain copies the EXISTING entry's `src.spread` and `spreadMeasuredAt` (so a retained seed stays a seed and keeps its age); `t` stays the TTL clock. Slippage is `default` unless a writer supplies it. **Values do not change**: every existing reader keeps `getCostMetrics → CostMetrics`. New reader `getCostProvenance(assetClass, symbol)` returns the marks or null; the `:197` uncached return is answered by `getOrSetCostProvenance` as `seed_default`, `cached: false`. | §2, C-3, §13 |
| **P4** | **The mark gets a reader in this batch** — `tec-costs.ts` `/costs/:symbol` (`:91`, today `source: 'memory'` for a seed it just created, `:104`) and `/costs` report per-field `src`, `spreadMeasuredAt` and `clamped`; `routes.ts:8443-8504` the same; the observability line (`:266`) adds counts by spread source. No trading reader changes (C-4). | §2, C-4 |
| **P5** | **Tests** — one that fails on today's entry (no `src`) and passes after; one per source (measured, retained-of-measured, retained-of-seed keeps `seed_default` and its age, scanner default from each writer, seed, uncached `:197`, clamp flag); the existing numeric tests in `cost_cache.test.ts`, `b5-amr-body.test.ts:500-514`, `p19-b7-2a-fee-consolidation.test.ts`, `cost_telemetry.test.ts` keep their values; a positive control that a consumer's computed `chosen_net_ev` is unchanged by the mark. | §2, §6 |
| **P6** | **Handoff to ANALYST Claude, one post:** `getCostProvenance` exists for `B-COST-ENV-CAPTURE`'s `'cache_unmarked'` label (`cost-environment-writer.ts:125`). Switching that label, or filtering its samples, is their batch's call — it is mid-observation (read armed 2027-01-04) and changing its population there would cross their window. | §2 |
| **P7** | **`#624` rate (OBJ-3), at Step 7, one PM-cleared `dt-sql` read:** share of paper opens with `globalRegime` absent, per class, against minutes since the preceding process start (boot markers from the deploy record), over the last 30 days — object, population and denominator stated, as CC-C's 07-31 table did. Then the options paper (a-d) to Kyle. | §4, scope §6 |
| **P8** | **Consumer refusals are successors, not this batch (C-4):** for each trading reader of a marked default (`decideMakerTaker`, `computeNetGeometry`, the kernel, RTB reprice, trailing floor, global friction, VTS friction), P2 states whether a refusal is wanted. Any that is, goes to Kyle as a proposal for his list (KD rule 2026-10-19) — no row is placed here. | §2, §6, C-4 |
| **P9** | **Step 10 content updates:** SIM `:510` (slippage default, no merge except the retain, the mark), SIM `:477` price-cache body (size, per-field provenance model, the writer-cadence freshness assumption, and the `getCachedPrice` consumer-guard table), SIM telemetry store (cold-start vote gap), System Manual `:927` (path; the mark landed), `PHASE_19_PLAN.md:73` owner and its `:106-115` citation, `RUNNING_ISSUES.md:7062` owner, SIM `:441`'s dead pointer, `RUNNING_ISSUES` `#976` (census result, per-instance outcomes; it labels seven mechanisms "THE SIX") and `#624` (rate, plus the five `currentRegime` instances). **The Step-10 ledger names `SPRINT_TO_LIVE_PLAN.md` row 123 by name** — the governance checker's `DOCS` map has no entry for it, so nothing else grades it. | §5, D-2 |
| **P9a** | **Added from row 108 (Langston `1585404769973833800`, 2026-12-23; §9.4 disposition 2): the System Manual names the capture instant PER FIELD for the paper genesis stamps.** Friction, DBS and regime are stamped at signal genesis by design (`signal-orchestrator.ts:1584-1599`); entry liquidity (`:1612-1619`) is depth or volume at genesis, not at fill, so it is not the same instant as the VTS open stamp. Content only, no code. | row 108 record `ROW_108_515_STEP1_DISPOSITION.md` §2 row 3, §4a |

**UNAUDITED:** none. The P1 scanner's rules are audited only to the extent §1 shows the shapes; the scanner's own completeness is proved by its fixtures at Step 3, not here.

---

## 8. AUDIT AIDS RUN

Code search and census read the working tree: recorded at `git rev-parse HEAD` = `ede64c5afeb6a536d888d18b803519c14acb9108` on a clean tree (`git status --porcelain --untracked-files=no` empty).

| aid | command | header as printed | hits and disposition |
|---|---|---|---|
| code search | `node scripts/crew-tooling/code-refs.mjs getCachedPrice --file server/services/price-cache.ts` | `code-refs.mjs 1.0`, ts 5.6.3, 1482 program files | **error:** *"no top-level declaration of "getCachedPrice" found"* — it is a class method (the "properties and fields" blind spot). Replaced by `git grep -n -E "\.getCachedPrice\(" <ref>`: 11 direct sites, every one in §3, plus the wrapper's 6 traced by hand |
| code search | `… code-refs.mjs setCostMetrics --file server/core/cache/cost-cache.ts` | same | production: `cost-cache.ts:148` decl, `:194` seeder, `fx5-scanner.ts:1030`, `market-scanner.ts:796` (+ their imports) → §2 writers; tests `cost_cache.test.ts` (12), `cost_telemetry.test.ts:47`, `b5-amr-body.test.ts:500-514`, `p19-b7-2a-fee-consolidation.test.ts` (3) → P5 keeps them |
| code search | `… code-refs.mjs getOrSetCostMetrics --file server/core/cache/cost-cache.ts` | same | `tec-costs.ts:62`, `:91` → P4; `cost-model.ts:232` → §2 trading readers; `routes.ts:8443`, `:8500` → P4; `telemetry-aggregator.ts:1032` → §2 (ranked-pairs friction score); tests → P5 |
| census | `node scripts/crew-tooling/census.mjs --path server/core/cache/cost-cache.ts` | `CENSUS cost-cache at ede64c5af (working tree)` | reached from `server/index.ts:1601` → `autonomy-scheduler.ts:53` (dynamic imports); one entry point, `[setInterval] cost-cache.ts:264` (the observability loop) → §2 scheduler, exactly one |
| census | `… census.mjs --path server/api/diagnostics/tec-costs.ts` | `CENSUS tec-costs at ede64c5af (working tree)` | **NOT REACHED by a resolvable import**; entry points 0. A route module mounted by string path is the stated blind spot; P4 confirms the mount from `routes.ts` at Step 3 before relying on it |
| history | `node scripts/crew-tooling/history.mjs server/core/cache/cost-cache.ts --ref ede64c5af…` | `8 commits, 5 attributed to 4 batches, 3 unattributed` | B-SYMBOL-CLASS-IDENTITY, P19-B7.2a, B-5.1, B-4.5 → §2 intent; unattributed `5c478bd16`, `840c5226c`, `7660870bd` → `5c478bd16` read (§2); ledger rows `#607`, `#214`, `#976` ×2, `#1024`, `#1075`; DELETED_COMPONENTS_LOG `:682`, `:1846` → read, none reverses §2 |
| history | `… history.mjs server/api/diagnostics/tec-costs.ts --ref ede64c5af…` | `4 commits, 3 attributed to 2 batches, 1 unattributed` | `#627` (`:2531`) and DELETED_COMPONENTS_LOG `:1846` → read; no decision on the `source` label |

**"cannot see" lines quoted from the runs:** code search — *"raw SQL strings … string-keyed access … dynamic import() with a computed path … JavaScript (.mjs/.js/.cjs) anywhere … TypeScript outside both tsconfig includes … scripts/ is the largest"*. Census — *"type-aware uses: --path and --table run no language-server search … string-keyed access … import() with a computed path … routes reached by HTTP string … entry points not using .start / setInterval / cron.schedule …"*. History — *"batch-ids only in commit bodies; issues citing the component by prose name, not file name; … ledger rows are matched by BASENAME"*. **Not stated by the census, written here: `scripts/` is outside both TypeScript programs, so the P1 scanner is invisible to every aid.**

**The eight blind-spot lines:**
1. **Two value lists agreeing:** the new `src` value sets are compared by hand at P3 against every writer's call (two writers + seeder); no database enum is involved — N/A for a DB type.
2. **Literal copies of a list:** P4 reports the same source values in two routes; both read the one exported type. Compared by hand at Step 3.
3. **Properties and fields:** **touched** — `getCachedPrice` is a method; replaced by `git grep` + the helper's consumer trace (§3, §8 row 1).
4. **Sibling producers of one label or panel:** the `source` label has two producers (`tec-costs.ts`, `routes.ts:8443-8504`); both in P4.
5. **What a site MEANS:** each consumer's guard is traced to its line (§3); the slippage meaning is set against its charter (§2).
6. **Error paths:** the `:197` uncached return and the crossed-book `null` return are both in P3/P5.
7. **A library's own behaviour:** N/A — no library behaviour is relied on.
8. **Files outside the TypeScript programs (`scripts/`):** **touched** — the P1 scanner lives there; its proof is its fixtures.

---

## 9. REVIEWER AND REF RECORD

- REVIEWER r1: claim-only · *"name the objects, then what other states are consistent"* on three claims (slippage always default in production; `#624` cold start unchanged; exactly four unguarded `getCachedPrice` consumers) · hits: (a) a fifth no-age value use, `orch:3072` → `recordFeedAgreement`, record-only; (b) `routes.ts:4223` and `trading-state-sync.ts:296` are live-mode branches; (c) two `#624` narrowings (pre-restart VTS close; xStock close-only feed); (d) a second cost store at `cost-metrics.ts:95-101` · re-derived y for (a) `level-basis.ts:1240-1256` and (b) `routes.ts:4205-4224`, `trading-state-sync.ts:280-297`; (c) recorded as P7 hypotheses; (d) folded into §2 and the census. Folded in §2-§4.
- **Step-2 ruling:** Langston PROCEED with six conditions (`1585389956170391824`, at `bf27fab8a`). C-1, C-2, C-3, C-4, C-6 folded above; C-5 folded for `pruneExpiredEntries` `:106-113`, the expiry delete `:122-124`, `clearCostCache` `:256` and the historical seed line (re-derived at `3955a7f05`; the four cited files show no diff `bf27fab8a..3955a7f05`). **C-5's birth-refusal correction is not folded:** at both refs `orch:714` is `knobs: _cbKnobs,` and `orch:716` is `if (!_cb.ok) return _cbRefuse(_cb.reason);`, so `:716` stands. Reported back to Langston.
- Ref check before commit: `git diff --stat ede64c5af..HEAD -- <every cited file>` empty, or the moved lines re-read.

---

## 10. PLAIN-LANGUAGE SUMMARY

Several places in the system keep a value and pass it on without saying how old it is or where it came from, so the code reading it cannot tell a fresh market reading from an old or made-up one. The audit found the clearest case is the cost cache that the SQE, the EV gate and the RTB read for spread and slippage: it cannot tell a real spread from a default, and its slippage is always the default. The plan builds a proper scanner to find every such place (simple text searches missed cases we planted on purpose), labels each cost-cache value with where it came from without changing any number trading uses, shows that label on the cost diagnostics page, and brings anything that needs a trading decision to Kyle.
