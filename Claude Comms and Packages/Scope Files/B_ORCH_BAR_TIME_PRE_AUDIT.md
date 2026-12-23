# B-ORCH-BAR-TIME — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture

**Batch:** `B-ORCH-BAR-TIME` · **Issue:** `#1274` · **Owner:** NEW Claude (CC-B) · **Plan:** `SPRINT_TO_LIVE_PLAN.md` row 99c (Kyle KD-260) · **Scope:** `B_ORCH_BAR_TIME_SCOPE.md` r1, PROCEED by Langston `1585295233279856642` (Review = Approved), conditions folded below (§6).
**Code read at:** `origin/migration/aws-supabase` **`34a23dd98`** for every `path:line` in this document, unless a line names another ref. S = `server/services/signal-orchestrator.ts`, E = `server/services/strategy-engine.ts`, V = `server/services/vts-runner.ts`. This one ref replaces the scope's two (`948c8924e` in its header, `9cdfb2734` in its footer), per the ruling's citation item.
**Edge-finding method (KD-184):** NOT TRIGGERED, as the scope judged. No threshold, gate, score, index or setting is created or changed. The batch repairs an input (bar time) and splits three decline-reason labels.

---

## 0. PREVIOUSLY STATED vs NOW

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | Index signature at `ohlc-cache.ts:42` (scope §3) | **`ohlc-cache.ts:41`**, text `[key: string]: any;  // Allow additional fields from Kraken response` | Langston's re-measure; confirmed at `34a23dd98`. |
| 2 | Higher-timeframe mapping S:2077-2085 | **S:2078-2085**, first line `const higherTfOhlc = (higherRaw?.ohlc ?? []).map((c: any) => ({` | Re-measured. |
| 3 | Multi-timeframe scanner converter `multi-timeframe-scanner.ts:142-149` | **`:148-155`**, first line `const candles: Candle[] = ohlc.map((c: any) => ({` (`:142` is the fetch) | Re-measured. |
| 4 | `market-context-engine.ts` by basename | **`server/services/market-context-engine.ts`** (distinct from `server/types/market-context.ts`) | Path pinned. |
| 5 | "Three sibling mappings" read the wrong field (scope OBJ-5: `parseCandles`, `pair-correlation.ts`, S:2078) | **Five** mappings read `c.timestamp` (or `c[0]`) off a cache bar: S:2892, S:2084, `pair-correlation.ts:124`, **V:3076** and **V:5762**; plus `parseCandles` (`strategy-helpers.ts:473`), which has no fetch. **Three more** label seconds as milliseconds: `fx5-scanner.ts:913` and `:951`, `market-scanner.ts:742`. | The census of every crypto bar fetch (§4.1). F-5 and F-6. |
| 6 | Langston Q1: "`c.timestamp` stops compiling at all four conversion sites" | **Six** sites read off a cache bar today. The fence must cover all six, so the two VTS sites (V:3076, V:5762) join the shared converter. | Same census, F-5. |
| 7 | The 2,744,785 paper declines, the VTS comparator (`price_position` 10,300 / `breakout_fail` 7,510), "0 trades since 2026-06-08", "2 of 15" first sightings | ⏳ Re-derived with object and population in §6.Q4 and §6.F2 after 16:00Z (drill window). | Langston tagged all four RULED ON REPORTED FACT. |
| 8 | 15 open rows in `DEPLOY_WINDOWS.jsonl` (Langston, at `d9bbc0977`) | **14** open rows at `34a23dd98` (§9) | `git show 34a23dd98:1-system-manual/DEPLOY_WINDOWS.jsonl \| python3 scripts/obs-windows.py census`, exit 0; the 14 are named in §9. |
| 9 | OBJ-3 mutation: "a deliberate price-parse change in the converter turns the test red" | **The time scale:** drop the `× 1000`. It must turn the ABCD test and the hybrid-clock pin red. | Fold 3. |
| 10 | OBJ-2 staging criterion (scope) | Replaced by the PASS/FAIL partition in §7.2. | Fold 2: the old text contradicted itself. |

---

## 1. Sources read

| # | Source | Read |
|---|---|---|
| 1 | **Code at the ref** | `ohlc-cache.ts` (whole), `kraken.ts:300-330`, S:1960-2130, S:2440-2470, S:2560-2615, S:2824-2930, S:3150-3172, S:3200-3240, S:3374-3425, S:3688-3712, S:3732-3755, E:333-470, E:1280-1330, `strategy-helpers.ts:30-45`, `:460-478`, the nine `parseCandles` modules' detect heads, `orb.ts:95-135`, `regime-phase.ts:60-68`, `:398-430`, `pair-correlation.ts:108-132`, `:186-196`, `multi-timeframe-scanner.ts:140-158`, V:1478-1512, V:1538-1600, V:3060-3080, V:5750-5768, `signal-eval-archiver.ts:283-306`, `market-context-engine.ts:1243-1280`, `:1710-1723`, `active-funnel-tracker.ts:405-440`, `routes.ts:13352-13400`, `unknown-strategy-counter.ts` (whole), `system-alerts.ts` exports, `vts-filter-diagnostics-panel.tsx:1575-1672`, and every crypto bar fetch site in §4.1. |
| 2 | **Runtime logs and database** | ⏳ After 16:00Z (PM's drill window, 14:35-15:25Z, and PM's DB-read request): the funnel endpoint, `vts_open_trades`, `closed_trades`, `signal_eval_archive`, and the retained stdout backfill lines. Results in §6.Q4 and §6.F2. |
| 3 | **System Impact Map** | §2.6 OHLC Cache (`SYSTEM_IMPACT_MAP.md:542-552`): one in-memory cache, 5-minute TTL, no candle sanity check (`#1153`); its own downstream list names the signal orchestrator and the VTS runner (with the BTC, pair-correlation and 240-minute uses). The FX5 scanner (§3.2, `:603`) and the IMF metrics (§3.4, `:621`) name the cache from their side, and the exit replay at `:2314`; the summary table at `:1467` names only the orchestrator and the VTS runner. **Silent on the bar's time field and its unit** (searched the map for `ohlcCache`, `OHLC Cache`, `ohlc-cache`: 18 hit lines, none states it). Flagged; OBJ-7 writes the bar contract into §2.6 and makes its consumer list complete. |
| 4 | **System Manual** | The strategy tables (`SYSTEM_MANUAL.md:1993`) define ABCD Long by its structure. **Silent on** the bar shape the detects receive and on the regime-phase backfill's input. Flagged; OBJ-7. No contradiction with the scope found. |
| 5 | **Ledger and reports** | `RUNNING_ISSUES` `#1274` (whole entry and its five annexes), `#44` (`:794`, the dead block), `#1266` (correlation skip arm has no counter; same file, different arm, not touched here), `#1178` (the null-reason global is not serial at its two readers; the new reasons use the same global, so the constraint at `active-funnel-tracker.ts:412-419` stays true and is unchanged), `#675` (the funnel read-site precedent, `:3760`). `BATCH_CATALOG` and completion reports searched for `abcd_structure_not_found`, `findPullback`, `parseCandles`, `OHLCCandle`, `timestamp: c.timestamp`: B-NEW-53 (`c2573cb93`, the VTS copy fixed 2026-06-07) is the one prior fix of this defect, and it did not sweep the orchestrator or V:3076/V:5762. No ledger entry rules any of these mappings intentional. |
| 6 | **`bridge/canonical/` and git archaeology** | The scope's provenance read stands (scope §4). New rows for the sites this audit added: `git log -S "c.timestamp || c[0] * 1000" --reverse -- server/services/vts-runner.ts` returns `98751a6cc` (2026-05-01, "B68.3 — Pair Correlation as confidence dimension (implementation)") then `cb861176f` (2026-05-03, "B68.1 — Multi-Timeframe Agreement as confidence dimension (implementation)"); the BTC fetch it sits in dates from Phase 14.1 HF8 (comment at V:5750). `fx5-scanner.ts:913` and `market-scanner.ts:742` carry B63 comments (DBS compute). The canonical corpus has no coverage of the bar time contract (consulted; that silence is itself a finding, carried to OBJ-7). |

---

## 2. Entry points enumerated first (repo-wide, tests excluded)

Every scheduler that starts work against the crypto bar cache, found by the census aid (§11) and by `git grep` of every `getOHLCData(` call:

| Entry | Reaches the cache through |
|---|---|
| Trading engine cycle → `evaluateMarket` → `evaluateSymbol` (S:2465) | S:2847 (quant loop), S:2576 (pattern loop), S:2074 (higher-TF, behind `#44`) |
| VTS autonomous loop (`setInterval` V:6495, `vtsService.start()` V:6568) | V:1485 (`fetchOHLCForPair`), V:3066 (higher-TF), V:5754 (BTC reference) |
| VTS → `pair-correlation.ts:116` crypto reference source | `pair-correlation.ts:116` |
| FX5 scanner (`routes.ts:698`) | `fx5-scanner.ts:895`, `:935` |
| Market scanner (`routes.ts:17`) | `market-scanner.ts:733` |
| RTB service → `regime-inputs.ts:149` | `regime-inputs.ts:149` |
| VTS service → exit-strategy replay | `exit-strategy-replay-service.ts:188` |
| Cache housekeeping (`setInterval` `ohlc-cache.ts:63`) | cleanup only, no bar read |

**The cache has exactly one writer:** `ohlc-cache.ts:106` (`this.cache.set`), storing `krakenService.getOHLCData`'s result unchanged; its only producer is `kraken.ts:318-327` (`time: candle[0]`, prices as strings, no finiteness check). `ohlcCache` has one public read method used outside the file (`getOHLCData`, 15 call lines in 8 files; census §11).

---

## 3. Findings

**F-1 (the defect, re-confirmed at the ref).** S:2848 takes cache bars (`time` in seconds, string prices, no `timestamp`). S:3156 passes them raw (`ohlcAsAny`) to the eighteen detect calls (S:3204, :3224, :3244, :3265, :3286, :3307, :3334, :3363, :3494, :3518, :3540, :3560, :3584, :3608, :3628, :3648, :3674, ORB :3705). ABCD's `findPullback` (E:1307) and `findHigherLow` (E:1321) compare `new Date(point.timestamp)`; on these bars both sides are Invalid Date, every comparison is false, and E:365 declines. ORB (:3705) is unreachable here: `evaluateSymbol` runs only with `sizingContext.assetClass = 'crypto_spot'` (S:2441) and ORB is gated on `xstock_spot` (S:3697).

**F-2 (the MCE input).** S:2886-2893 maps with `timestamp: parseFloat(c.timestamp || c[0]) || Date.now()`: every bar is stamped with the wall clock. MCE passes it to the regime-phase store (`market-context-engine.ts:1432`), whose first-observation backfill filters by `c.timestamp <= cutoffMs` (`regime-phase.ts:420`); with every bar at "now" the first slice is empty and the walk stops at `age_minutes=0 (history-cap)` (`:422-427`). MCE's own VWAP is computed from high, low, close and volume (`market-context-engine.ts:1710-1723`) and reads no bar `vwap`, so adding `vwap` to this input changes nothing in MCE.

**F-3 (who reads bar time at all).** Repo-wide, the bar-time readers on the crypto paths are: ABCD (E:1307, E:1321, and its metadata `time:` fields E:430-432), the regime-phase backfill (`regime-phase.ts:420`), the pattern candles and the hybrid clock built from them (S:3380 `parseInt(c.time || c[0]) * 1000`, S:3738, `hybrid-integration.ts:149/:166`), `pair-correlation.ts:135-151` (its timestamp alignment runs for xStock only; crypto is index-aligned, `:189-194`), and ORB (`orb.ts:128`, xStock only). `parseCandles` writes a `timestamp` that no strategy reads (census: the only `.timestamp` reads in `server/strategies` are `orb.ts:128` and the type). `computeMultiTfAgreement` reads no time (scope OBJ-5, re-checked).

**F-4 (the type hides it).** `OHLCCandle` (`ohlc-cache.ts:32-42`, unexported) carries `[key: string]: any` at `:41`. **Probe A (tsc at the ref, local, reverted):** removing that line leaves the error set identical, 313 errors before and after, compared by `file(line,col): code`. So no typed read relies on it today; every reliance hides behind `(c: any)` or `as any[]`. Removing it is necessary but not sufficient: the fence is removing it **and** the `(c: any)` annotations at the converters (Langston Q1).

**F-5 (two more VTS copies — new).** V:3066-3077 (VTS higher-timeframe agreement) and V:5754-5763 (VTS BTC reference for `defensive_hedge`) read `c.timestamp || c[0] * 1000`, which is `NaN` on a cache bar. Both are inert today: `computeMultiTfAgreement` reads no time, and the BTC bars go through `parseCandles`, whose `timestamp` nobody reads. B-NEW-53 fixed V:1491 and left these two. They are the same defect class at a converter, so they join the shared converter (plan P2).

**F-6 (seconds labelled milliseconds — new).** `fx5-scanner.ts:913`, `:951` and `market-scanner.ts:742` write `timestamp: typeof c.time === 'number' ? c.time : (c.time ? Date.parse(c.time) : 0)`. Kraken's `time` is a number (`kraken.ts:319`), so these store seconds under `OHLCData.timestamp`, whose every other producer stores milliseconds. Their consumers (`computeATR14`, `computeDirectionalBias`) read no time, so this is inert. Same class, a unit mislabel at a converter, so they also take the shared converter (plan P2). The `Date.parse` arm is unreachable.

**F-7 (the correct sites, kept as they are).** S:2595-2602 (`timestamp: d.time * 1000`, typed `d`, no `any`), `regime-inputs.ts:158` (`d.time * 1000`), `exit-strategy-replay-service.ts:197` (`c.time * 1000`), `multi-timeframe-scanner.ts:149` (`parseInt(c.time) * 1000`, fetches Kraken directly), `signal-eval-archiver.ts:289-303` (accepts `timestamp` in ms first, else `time * 1000`), and the `PriceData` builders that use `new Date(candle.time * 1000)` (`routes.ts:14673`, `active-scan-diagnostic.ts:438`, `stage-b-validator.ts:261`, `historic-signal-generator.ts:259`). The parity comment at S:2592-2594 claims the scan-path mapping has the same shape; it does not. Corrected in P4.

**F-8 (the detect parameter type).** The strategy-engine detects take `priceHistory: PriceData[]` (the database row type: table `shared/schema.ts:977`, type `:3125`; `timestamp` a `Date`, prices decimal strings), and the nine module detects take `candles: any[]`. Neither the cache bar nor a converted bar satisfies `PriceData`. Langston Q1: the detect signatures do not move in this batch (`strategy-engine.ts` has 62 lines calling `parseFloat(`, most of them bar reads); one named, typed cast at one site replaces `ohlcAsAny`.

**F-9 (value equivalence for the non-time detects).** Converted bars carry numbers where the raw bars carry strings. Every bar price read in `strategy-engine.ts` goes through `parseFloat`, and `parseFloat(String(x)) === x` for every finite double, so prices are unchanged. Two reads depend on truthiness rather than the value: `parseFloat(<bar>.volume || '0')` gives 0 either way; and **E:369 `!current.vwap`**: the raw string `"0.00000"` is truthy, the converted value is `undefined` when Kraken's `vwap` is zero (the VTS converter's `parseFloat(...) || undefined`, V:1500). This affects ABCD only, which never reaches E:369 on paper today, and it makes paper match the VTS. The nine module detects go through `parseCandles`, which parses every field, and read no `vwap`. ⏳ Whether Kraken sends `vwap = 0` for a zero-trade hour is measured at Step 7 from the converted series, not assumed.

**F-10 (row 106's bar record).** `cacheCandlesToProvenanceBars` (`signal-eval-archiver.ts:289-303`) reads `timestamp` first, in ms, and `parseFloat`s prices. Fed converted bars it produces the same record as fed raw bars: `timestamp` equals `time * 1000` on both paths, and prices are unchanged per F-9. Tested in P7.

**F-11 (the client).** `vts-filter-diagnostics-panel.tsx:1596-1602` `groupDefs` is a closed key set: `:1631-1634` renders only grouped keys and `:1669` sums `sectionTotal` over them. A new reason missing from a group is not rendered and leaves the total short. The label map (`reasonLabels`, `:1575-1595`) has a fallback at `:1643`, so labels are cosmetic. `fd-sqe-rtb-sections.tsx:281-311` (paper) is open-set, and `recordActiveStrategyNull` (`active-funnel-tracker.ts:424-440`) takes any string. The VTS panel sits inside Kyle's 2026-10-19 carve-out: it is VTS diagnostics, not the main Dashboard or an AI page.

**F-12 (the reason label also reaches the VTS and four diagnostic callers).** `detectABCDLong` is shared: V:1577 (VTS), and the admin and diagnostic callers `routes.ts:10804`, `:14700`, `active-scan-diagnostic.ts:465`, `historic-signal-generator.ts:293`, `stage-b-validator.ts:297`. All of them except the VTS build `PriceData` with `new Date(time * 1000)` (F-7), so their time compares already work. Splitting the reason changes their decline labels and no decision.

---

## 4. Census at every hop

### 4.1 Every crypto bar fetch (writers into a converted series)

`git grep -n "getOHLCData(" origin/migration/aws-supabase -- server ':!server/tests'`: 38 lines. Less 4 comments (`pair-correlation.ts:43`, `volume-regime.ts:38`, `multi-timeframe-scanner.ts:11`, `adaptive-kalman.ts:44`), 3 declarations (`kraken.ts:269`, `ohlc-cache.ts:77`, `xstock-ohlc-cache.ts:219`) and 2 xStock calls (`pair-correlation.ts:129`, `regime-inputs.ts:145`): **29 crypto fetch lines, every one in this table**:

| Site | Time handling | Disposition |
|---|---|---|
| S:2847 quant loop → S:2886 | **`c.timestamp \|\| c[0]` → `Date.now()`** | **P1: shared converter** (F-1, F-2) |
| S:2576 pattern loop → S:2595 | `d.time * 1000`, typed | kept; comment fixed (F-7, P4) |
| S:2074 higher-TF (behind `#44`) → S:2084 | **`c.timestamp \|\| c[0] * 1000` → NaN** | **P2** (scope OBJ-5) |
| V:1485 `fetchOHLCForPair` → V:1491 | correct, with `[n]` fallbacks | **P2: becomes the shared converter** (Q1) |
| V:3066 VTS higher-TF → V:3076 | **NaN** | **P2** (F-5, new) |
| V:5754 VTS BTC reference → V:5762 | **NaN** | **P2** (F-5, new) |
| `pair-correlation.ts:116` → `:124` | **NaN** | **P2** (scope OBJ-5) |
| `fx5-scanner.ts:895` → `:913`; `:935` → `:951` | **seconds as ms** | **P2** (F-6, new) |
| `market-scanner.ts:733` → `:742` | **seconds as ms** | **P2** (F-6, new) |
| `regime-inputs.ts:149` → `:158` | `d.time * 1000` | kept (F-7) |
| `exit-strategy-replay-service.ts:188` → `:197` | `c.time * 1000` | kept (F-7) |
| `routes.ts:14663`, `active-scan-diagnostic.ts:424`, `stage-b-validator.ts:245` | `new Date(candle.time * 1000)` (`PriceData`) | kept (F-7) |
| `historic-signal-generator.ts:133` | compares `c.time` (s) to seconds | kept, units agree |
| `stage-b-validator.ts:102` | `timestamp: new Date()` is a report stamp, not a bar | not a bar read |
| `multi-timeframe-scanner.ts:142` | `parseInt(c.time) * 1000` | kept (F-7) |
| `active-execution-engine.ts:2144`, `risk-concentration.ts:302`, `strategy-features.ts:331`, `kraken.ts:636`, `:864` | no bar-time read in the consuming block | not relevant: no time read |
| `reb-2-12-test-harness.ts:340`, `reb-2-14-historical-test.ts:256`, `:488`, `server/scripts/diagnostic-11.4G.ts:62` | harness and diagnostic; none reads the cache | left as they are |
| `ohlc-cache.ts:91`, `:103` | the cache's own pass-through | the producer |

Wider than the scope: the scope listed three sibling mappings; this census finds five readers plus three mislabels. The plan takes all eight onto one converter, so the bar contract has **one** home (Q1: "converges both lanes on one bar contract").

### 4.2 Per hop: the five questions

| Hop | Writes / creates | Reads | Mutates | Deletes | Schedules |
|---|---|---|---|---|---|
| Kraken OHLC → cache bar | `kraken.ts:318` (exactly one producer) | `ohlc-cache.ts:103` | none | none | none |
| Cache | `ohlc-cache.ts:106` (exactly one writer) | 15 `getOHLCData` call lines, 8 files (§11) | none (entries replaced whole) | `cleanup()` `ohlc-cache.ts:120`, TTL expiry | `setInterval` `:63` (cleanup only) |
| Converted series (after P1/P2) | the shared converter (one) | the sites in §4.1 marked P1/P2 | none (readonly array) | none | none |
| Detect input | S:3156 (one site after P5) | 18 detect calls (F-1) | none | none | none |
| Regime-phase first observation | `regime-phase.ts` backfill | MCE context | the phase store | phase store eviction (unchanged) | MCE tick |
| Decline reason | `setNullReason` (E:362, :365, :369, ...) | `getNullReason` at S:3229 (paper) and V:4863 (VTS) | none | `resetNullReason` before each detect | none |
| Funnel counter | `recordActiveStrategyNull` | `getActiveFunnelStats` → `routes.ts:13352` | none | `clearQueue` path (unchanged) | checkpoint every ~60 s (unchanged) |

**Two schedulers read the cache concurrently** (the trading engine cycle and the VTS loop). The cache entry is replaced whole and never mutated, and each converter call copies by value, so no mutual-exclusion check beyond that is needed. The converter writes only its own counter (§5.3).

### 4.3 Deletion-time state-write census (§9.5(a-ii))

What this batch removes, and whether any reader survives:
- **The `[key: string]: any` index signature:** a type, writes no state. Probe A: no typed reader relies on it.
- **`ohlcAsAny` (S:3156):** a local; its eighteen readers move to the named cast (P5), and its nineteenth reader, `cacheCandlesToProvenanceBars` (S:3169), moves to the converted series (F-10).
- **The `Date.now()` arm at S:2892 and at `strategy-helpers.ts:473`:** write a bar time that is read by `regime-phase.ts:420` (S:2892, the defect) and by nobody (`:473`, F-3).
- **The `[n]` array-form fallbacks in the moved converters** (`candle.open || candle[1]` etc.): a cache bar is always an object (`kraken.ts:318`), so the `[n]` arm runs only when the named field is falsy, and then it reads `undefined` today too. Same output.
- **The `Date.parse(c.time)` arms (F-6):** unreachable; no reader.
No state any of these writes has a surviving reader that loses input.

---

## 5. Design

### 5.1 One converter, at the fetch, shared (Q1)

The VTS converter (V:1491-1506) moves to **`server/services/ohlc-bars.ts`** as `toOHLCSeries(bars, ctx)`: the cache bar's type is exported from `ohlc-cache.ts` as **`KrakenCacheBar`** (renamed from the unexported `OHLCCandle`, so it no longer shares a name with the different `OHLCCandle` in `strategy-helpers.ts:35-42`; that second type is named in the change list), and the index signature is removed. Output: `OHLCData` with number prices, `vwap` (`undefined` when zero, as today in the VTS), and `timestamp = time * 1000`. Callers: S:2848 (P1) and the seven P2 sites. V:1491's byte-identical output on readable bars is pinned by a test (P7).

### 5.2 The time field's name (Q1)

**Criterion:** the unit goes in the name **where this batch creates a name, and at the boundary where the unit changes**; an existing name with a wide blast radius is not renamed in this batch, and its unit is written into its declaration.
- **Probe B (tsc at the ref, local, reverted):** renaming `OHLCData.timestamp` to `timestampMs` adds **62** errors in **13** files (xStock: `xstock-ohlc-cache.ts` 6, `eval-cycle.ts` 2, `ohlc-aggregator.ts` 1; replay: `exit-strategy-replay.ts` 23, `exit-strategy-replay-service.ts` 4; `pair-correlation.ts` 7, V 8, S 4, `fx5-scanner.ts` 2, `regime-inputs.ts` 1, `regime-phase.ts` 1, `market-scanner.ts` 1, `diagnostic-11.4G.ts` 2). `OHLCData` is imported by 43 files (code search, §11). That is the xStock bar contract and the exit replay, outside this batch's objectives, so it is homed with the detect-signature migration (§10, proposal for Kyle's list).
- **What this batch names:** the converter's input field stays the venue's own `time` (it mirrors Kraken's wire field at `kraken.ts:319`), declared `time: number; /** epoch SECONDS, Kraken OHLC index [0] */`; the output is `OHLCData.timestamp`, declared `/** epoch MILLISECONDS */`. The converter is the one place the unit changes, so its name says so: **`toOHLCSeries`** converts and its doc names both units, and its refusal counter is **`unreadableBarTimeSec`**.
- **Honest limit:** a doc comment is not a fence. The fence is the compiler: with the index signature and every `(c: any)` gone from the eight converters, `c.timestamp` on a `KrakenCacheBar` does not compile (P3 type test). **Langston rules whether this criterion meets his Q1, or whether the rename rides this batch.**

### 5.3 A bar with no readable time: refuse the series, count it, page (Q2)

- A bar's time is readable when `Number.isFinite(time) && time > 0 && Number.isInteger(time)`. The converter checks **every** bar. If any fails, it returns **no series** (`{ ok: false, unreadable: n, total: m }`); it never drops bars and never stamps one.
- **Each caller treats a refusal as "no bars"** at its existing short-history branch: S:2850 returns no signals for the symbol (the `< 20` branch); `fetchOHLCForPair` returns `[]` and V:5834 (`ohlcData.length < 10`) skips the pair and counts `pairsSkippedInsufficientOHLC`; the higher-TF sites (S:2074, V:3066) pass no higher-TF bars (the cold-start arm); the BTC reference leaves `btcOhlcCache = []`; `pair-correlation` returns no bars, so `ref` is `null` (`pair-correlation.ts:192`, the below-`minSamples` arm); FX5 skips the symbol at its `ohlc.length >= 10` test (`fx5-scanner.ts:896`, falls back to ticker data) and the market scanner at `!ohlc || ohlc.length < 20` (`market-scanner.ts:734`). Langston's list of length- and order-sensitive consumers (S:2850, `findSpike`'s `< 3`, `findHigherLow`'s slice, `BACKFILL_MIN_CANDLES = 30` at `regime-phase.ts:65`, the walk's order assumption at `:414-418`) never sees a gapped series.
- **This is stricter than refusing only the time-dependent consumers:** the whole symbol's cycle is refused. Reason: one series feeds every consumer; partial use would need a gate per consumer, which is new surface. A fire means the venue contract broke, and refusing is fail-closed.
- **Counter with a reader:** `ohlc-bars.ts` counts refusals by `(site, interval)`, plus unreadable bars and the last offending symbol. **Reader:** a read-only route `GET /api/diagnostics/bar-time-contract` (pid, uptime, counts), modelled on the process-local route precedent at `routes.ts:13380` (`/active-engine/diagnostics/xstock-dispatch`). Step 7 reads it (expected all zero, with the positive control in P7).
- **Page:** the first refusal per `(site)` per process raises a system alert through `addAlert` (`system-alerts.ts:499`; precedent `regime-inputs.ts:256`), dedupe key `bar-time-contract:<site>`, severity `critical`, category per `assertCategoryCreatable`. Fire-and-forget off the hot path, like `unknown-strategy-counter.ts:47-50`. It lands in the §10.5 queue that every session reads.
- **VTS behaviour change, stated:** today the VTS proceeds on a series with an unreadable time (`timestamp = NaN`). After this batch it refuses the pair. Identical on every series whose times are all readable.

### 5.4 The detect input: one named cast (Q1)

S:3156's `const ohlcAsAny = ohlcData as any[];` becomes **`const detectBars = ohlcSeriesAsDetectBars(ohlcData);`**, declared in `ohlc-bars.ts` as the single documented cast from `readonly OHLCData[]` to `PriceData[]`, with its reason in its doc (the detects are typed on the database row and are not moved in this batch; their numeric reads `parseFloat` every field, and ABCD's time compares go through `new Date()`, which accepts a millisecond number). The eighteen calls take `detectBars`. V:1930's `ohlcAsAny` moves to the same function. **Two sites, one function**, so the cast has one home.

### 5.5 Decline reasons (Fold 2, rider 1 of the scope)

- E:362 (`findSpike` returned null): **`abcd_a_point_not_found`**.
- E:365 (`findPullback` returned null, the time-dependent one): **`abcd_b_point_not_found`**.
- E:369 split: `!cPoint` (time-dependent structure) becomes **`abcd_c_point_not_found`**; `!current.vwap || close < vwap` keeps **`price_position`**. Both remaining causes are the VWAP position test (an absent VWAP and a close below it) and neither reads time, so they stay pooled.
- `abcd_structure_not_found` is retired from the detect. It stays in the client label map and in `groupDefs` so historical counts still render (the funnel checkpoint and the VTS archive hold old rows). Listed in §15.

### 5.6 `parseCandles` (Q3, the fourth hole)

`parseCandles(rawCandles: any[])` (`strategy-helpers.ts:466`) becomes `parseCandles(rawCandles: ReadonlyArray<OHLCData | PriceData>)`, and its time line becomes `timestamp: toEpochMs(c.timestamp)`: a number passes, a `Date` gives `getTime()`, anything else is `NaN`. No wall-clock arm. **Honest limit:** the nine callers pass `candles: any[]`, and `any` is assignable to the typed parameter, so typing it fences the function body (its own `c.timestamp` read now type-checks against a real field), not its callers. The callers are fenced at the converter (5.1). The output `timestamp` is still read by no strategy (F-3).

---

## 6. Langston's conditions, folded

- **Q1** → §5.1 (VTS converter extracted and shared), §5.4 (no signature move; one named cast), §5.2 (name criterion and probe B; the ruling is his). The fence covers **six** cache-bar readers, not four (F-5).
- **Q2** → §5.3 (series refusal, counter, reader route, page).
- **Q3** → F-4 and P3 (index signature removed; probe A); the second `OHLCCandle` named (§5.1, change list); `parseCandles` typed (§5.6).
- **Q4 — no new `calibration_epoch`; re-derivations:**
  - ⏳ **"0 crypto `abcd_long` trades since 2026-06-08":** object `vts_open_trades` and `vts_closed_trades` (crypto, `strategy = 'abcd_long'`, opened since 2026-06-08T00:00Z), plus `closed_trades` and open paper trades (`mode = 'paper'`, crypto, `abcd_long`, ever). Population and counts to be filled from `dt-sql` after 16:00Z. **If any count is non-zero, ground (b) collapses and OBJ-6 reopens with Langston.**
  - ⏳ **First sightings, enumerated:** every `[regime-phase][backfill]` line in retained stdout over the retained span, each listed with symbol, time, lane, bars and `age_minutes`, and each `age_minutes=0 (history-cap)` from the orchestrator quant loop listed by name with its disposition. Proposed disposition for each listed record: **named, not rewritten**. The phase stamp persists only in the in-memory phase store (`regime-phase.ts`), which row 100's restart clears; whatever it wrote into archived rows (`modulatedConfChain` inputs in the ablation and signal archives, PM census on `#1274`) is listed in `RUNNING_ISSUES #1274` by row identity, so a study can exclude it.
- **Fold 1 (client)** → P8: the three new reasons join stage B's `keys` (`abcd_a_point_not_found`, `abcd_b_point_not_found`) and stage D's (`abcd_c_point_not_found`, beside `price_position`), with labels. §15 lists the rest of the client surface left as it is. In bounds: VTS diagnostics, inside Kyle's 2026-10-19 carve-out.
- **Fold 2 (OBJ-2)** → §7.2: exhaustive PASS/FAIL partition, read-site named, `price_position` split.
- **Fold 3 (OBJ-3 mutation)** → §7.3.
- **Citations** → §0 rows 1-4; one ref throughout.
- **Deploy sequencing** → §9.
- **RULED ON REPORTED FACT** → §0 row 7 and the ⏳ items here. The stores, named now: the 2,744,785 paper declines are the funnel tracker's checkpointed counter (`GET /api/active-engine/diagnostics/funnel?mode=paper`, `byAssetClass.crypto_spot.strategyNullReasons.abcd_long`, counting since its `startedAt`, 2026-07-14T14:48Z), **not** `filter_diagnostics` (which ends 2026-02-14). The VTS comparator is `signal_eval_archive`, `mode = 'vts'`, stage `strategy_internal`, crypto `abcd_long`, the 3 days to 2026-12-23 07:20Z. The 0 trades is `vts_open_trades` and `closed_trades`. The 2 of 15 is retained stdout.

---

## 7. Objectives, revised where the ruling required

### 7.1 OBJ-1 to OBJ-7: unchanged in intent; text changes

OBJ-1 now reads "the shared converter (§5.1) at the fetch; one named cast (§5.4)". OBJ-5 covers the eight converters of §4.1, not three. OBJ-7 adds the System Impact Map's bar contract and its full consumer list (§1 source 3).

### 7.2 OBJ-2 — exhaustive PASS/FAIL partition

**Read-site:** `GET /api/active-engine/diagnostics/funnel?mode=paper`, field `byAssetClass.crypto_spot.strategyNullReasons.abcd_long`, read through `dt-api`; snapshot **before** the deploy and after. The VTS panel is not the read-site.
Two claims, graded separately:
- **Claim A — the split shipped:** after the deploy, the `abcd_long` reasons include at least one of `abcd_a_point_not_found`, `abcd_b_point_not_found`, `abcd_c_point_not_found`. PASS if one appears with a non-zero count; FAIL if the post-deploy reasons are only `abcd_structure_not_found` (its count rising) or no reason moves after one full trading cycle; UNEXERCISED if no crypto `abcd_long` evaluation ran (the funnel's crypto `evaluated` did not move).
- **Claim B — the structure step was cleared:** PASS if `price_position` or `breakout_fail` appears for crypto `abcd_long` with a non-zero count, or a crypto `abcd_long` signal reaches the SQE; FAIL if, over the window, there are ≥ 1,000 post-deploy crypto `abcd_long` declines and every one is `abcd_a_point_not_found`, `abcd_b_point_not_found` or `abcd_c_point_not_found`; INCONCLUSIVE below 1,000 declines.
- **Partition check:** every post-deploy `abcd_long` decline is one of the five reasons above or `guard_fail` / `insufficient_data` (pre-existing, outside both claims). Any other key fails the read as an unregistered reason.
- **Baseline:** the pre-deploy snapshot must show `price_position`, `breakout_fail` and the three new keys at zero for crypto `abcd_long` (the PM 07:41Z read shows only `abcd_structure_not_found`). If it does not, the partition uses deltas.
- **No paper trade is expected** (the entry rule is row 139's question).

### 7.3 OBJ-3 — mutation is the time scale

Replay test over captured cache bars: every detect's output is identical raw versus converted except `abcd_long`; the row 106 record is identical (F-10); the hybrid clock (S:3738) and the cascade's preloaded candles (S:3398-3409) are pinned. **Mutation:** remove the `× 1000` in `toOHLCSeries`. Required red: the ABCD reaches-C test (A then B in time fails at the wrong scale only if the series is mis-scaled against the comparison; the test asserts the converted `timestamp` equals `time × 1000` and that A, B and C times are increasing in ms) **and** the hybrid-clock pin (`latestCandleTimestamp` equals the last bar's `time × 1000`). The mutation is recorded in `mutation-anchor-manifest.json` per the anchor-check tooling.

### 7.4 OBJ-4 — unchanged

Unit test: a first observation with 720 bars of converted history backfills a non-zero age; positive control: the same bars stamped "now" reproduce `age_minutes=0 (history-cap)`. Staging: every quant-loop backfill line in the window either derives an age or names genuinely short history; with about 2 sightings a week, none in the window is UNEXERCISED, never passed.

---

## 8. Implementation plan (each item points at its finding)

| # | Item | Falls out of |
|---|---|---|
| **P1** | S:2847-2893: fetch, then `toOHLCSeries`; refusal returns no signals; `ohlcForRegime` becomes the series itself (the map is deleted); `closePrices` (S:2870) reads the series. | F-1, F-2, §5.1, §5.3 |
| **P2** | The seven other converters (§4.1: S:2084, V:1491, V:3076, V:5762, `pair-correlation.ts:124`, `fx5-scanner.ts:913/:951`, `market-scanner.ts:742`) call `toOHLCSeries`; each refusal goes to the existing short-history arm. | F-5, F-6, scope OBJ-5, Q1 |
| **P3** | `ohlc-cache.ts`: export `KrakenCacheBar` (from the unexported `OHLCCandle`), remove `:41`; declare the units. Type test (`@ts-expect-error`): `bar.timestamp` on a `KrakenCacheBar` does not compile; a `KrakenCacheBar[]` is rejected where `toOHLCSeries`'s output is required. | F-4, Q3 |
| **P4** | Pattern candles (S:3379-3387) build from the series (`timestamp: b.timestamp`), so the hybrid clock reads the same ms value as today; the S:2592-2594 comment is corrected. | F-3, F-7 |
| **P5** | `ohlcAsAny` → `detectBars = ohlcSeriesAsDetectBars(...)` at S:3156 and V:1930; the provenance call (S:3169) takes the series. | F-8, F-10, §5.4 |
| **P6** | ABCD reasons split (§5.5); `parseCandles` typed with no wall-clock arm (§5.6). | F-1, F-12, Fold 2, Q3 |
| **P7** | Tests: converter (units, refusal on NaN / 0 / non-integer / missing time, counter, page called once, VTS byte-identity on readable bars); ABCD on cache-shaped bars reaches C, with negatives at A, B and C under their own reasons; the replay test (§7.3) and its mutation; the backfill test (§7.4); the route returns the counts; the type test (P3). | §7, OBJ-1 to OBJ-5 |
| **P8** | Client: stage B and D `keys` plus labels (Fold 1). | F-11 |
| **P9** | Reader route `GET /api/diagnostics/bar-time-contract` (§5.3). | Q2 |
| **P10** | Governance (Step 10): System Impact Map §2.6 bar contract and consumer list; System Manual: the converted bar as strategy input and the refusal rule; `RUNNING_ISSUES #1274` (the enumerated records, Q4) and `#44` (the mapping is now correct for a reconnect). | OBJ-7, §1 sources 3-4 |

No item lacks an audit finding; none is `UNAUDITED`.

---

## 9. Deploy sequencing and the observation window

**Open windows at `34a23dd98` (14):** B-DB-REACHABILITY-ALERT, B-DB-UNREACHABLE-POSTURE, B-EXCURSION-RECORD, B-OUTCOME-CORPUS-CAPTURE, B-PAPER-LANE-PROVENANCE, B-RECORDER-BOOT-SET, B-RTB-PROMOTION-RETRY-STORM, B-RTB-REFRESH-INCARNATION, B-TEC-PRIME-BOOT-RACE, B-VTS-CRYPTO-DI-CARRY, B-VTS-REPLAY-GAPS, B-WORKFLOW-TRIM, B-WS-RECONNECT-BACKOFF-RESET, B-XSTOCK-INTAKE-SELF-RECOVERY.
**Expected closed before this batch's Step 6:** B-XSTOCK-INTAKE-SELF-RECOVERY (drill today, ends 15:25Z), B-VTS-REPLAY-GAPS (expected by 12-24 06:00Z), B-WORKFLOW-TRIM (expected by 12-26). **Expected still open:** the deploy-anchored windows of batches held behind the same release under KD-185 (the other eleven, including 99b's own and row 106's). `dt-deploy` refuses a deploy that does not name every open window, so this batch's deploy names each one, with its owner told, as row 106's D-3 did.
**Proposed path:** this batch rides **the same build as row 99b**. Both must be live before row 106 Step 7 and row 100; one build keeps 99b's 48-hour read on one build. Effect on 99b's read: this batch adds crypto `abcd_long` decisions that may enter the RTB pool, which changes pool content but not the three incarnation arms 99b counts. Effect on row 106: its window starts at its own Step 6 and has not started. If 99b deploys first on its own, this batch waits for its 48-hour read rather than splitting it.
**This batch's window (filed in this commit):** from this batch's Step-6 deploy, 7 days on that one build, for OBJ-2 (§7.2) and OBJ-4 (§7.4); OBJ-4 with no sighting is UNEXERCISED.

---

## 10. Out-of-scope findings and their dispositions (§9.4)

- **F-5, F-6:** DISPOSITION: folded into this batch (P2). Same defect class at a converter; one bar contract.
- **The `OHLCData.timestamp` → `timestampMs` rename and the detect-signature migration (47 sites):** DISPOSITION: a proposal for Kyle's list, own batch, owner CC-B, to be placed by PM after row 139 (the ABCD entry-rule item, which touches the same detects). Not started without Kyle's slot.
- **`#1266` (the correlation skip arm has no counter):** same file, different arm; not touched; no work here.

---

## 11. AUDIT AIDS RUN

Working tree clean at `34a23dd98c5a9572d305cf05498f4399be70db3b` (`git rev-parse HEAD`, `git status --porcelain` showing only the untracked `.claude/launch.json`), the code search's recorded ref.

| Aid | Exact command | Header / ref | Result | Every hit |
|---|---|---|---|---|
| code search | `node scripts/crew-tooling/code-refs.mjs OHLCCandle --file server/services/ohlc-cache.ts` | `git rev-parse HEAD` = `34a23dd98`, tree clean | 3 references: 1 definition (`:32`), 2 uses, 1 file | all in `ohlc-cache.ts`; the type flows out only through `getOHLCData`'s return type → §4.1 followed each caller |
| code search | `node scripts/crew-tooling/code-refs.mjs parseCandles --file server/strategies/strategy-helpers.ts` | same | 20 references: 1 definition (`:466`), 19 uses in 9 files | 9 modules × (import + call), `defensive-hedge` ×2 calls → §5.6 |
| code search | `node scripts/crew-tooling/code-refs.mjs cacheCandlesToProvenanceBars` | same | 16 references: 1 definition (`:289`), 15 uses in 2 files | S ×2 (import, :3169) → F-10, P5; `b-paper-lane-provenance.test.ts` ×13 → P7 keeps it green |
| code search | `node scripts/crew-tooling/code-refs.mjs fetchOHLCForPair --file server/services/vts-runner.ts` | same | 2 references: definition V:1481, 1 use | def V:1481, use in V → P2 |
| code search | `node scripts/crew-tooling/code-refs.mjs OHLCData --file server/types/market-regime.types.ts` | same | 176 references: definition `market-regime.types.ts:20`, 175 uses in 43 files | the rename's blast radius → §5.2 and probe B; no use changes type under the plan |
| code search | `node scripts/crew-tooling/code-refs.mjs recordActiveStrategyNull` | same | 20 references: definition `active-funnel-tracker.ts:424`, 19 uses, all in S | 19 S call sites; any string accepted (F-11) |
| census | `node scripts/crew-tooling/census.mjs --symbol ohlcCache --file server/services/ohlc-cache.ts` | `CENSUS ohlcCache at 34a23dd98 (working tree)` | 17 uses in 8 files, 8 reached; entry point `[setInterval] ohlc-cache.ts:63` | each file in §4.1; matches the `git grep` count |
| census | `node scripts/crew-tooling/census.mjs --symbol parseCandles --file server/strategies/strategy-helpers.ts` | `CENSUS parseCandles at 34a23dd98 (working tree)` | 19 uses, 10 files, all reached via V:171/172 → E; 0 entry points | §5.6 |
| census | `node scripts/crew-tooling/census.mjs --symbol fetchOHLCForPair --file server/services/vts-runner.ts` | `CENSUS fetchOHLCForPair at 34a23dd98 (working tree)` | 1 use; entry points `[setInterval] V:6495`, `[start] V:6568` | §2 |
| census | `node scripts/crew-tooling/census.mjs --symbol detectABCDLong --file server/services/strategy-engine.ts` | refused: `ERROR: code-refs: no top-level declaration of "detectABCDLong" found in server/services/strategy-engine.ts` | a class method; the symbol modes take top-level declarations only | replaced by `git grep -n "detectABCDLong" origin/migration/aws-supabase -- server ':!server/tests'`: 7 call sites → F-12 |
| history | `node scripts/crew-tooling/history.mjs <path> --ref origin/migration/aws-supabase` for `ohlc-cache.ts`, S, V, E, `strategy-helpers.ts`, `pair-correlation.ts`, `fx5-scanner.ts`, `market-scanner.ts`, `active-funnel-tracker.ts`, `vts-filter-diagnostics-panel.tsx` | `HISTORY <path> at origin/migration/aws-supabase (34a23dd98c5a; no fetch performed)` | ledger rows followed: `#1274`, `#81` (closed, load-test policy, not relevant), `#690`, `#1153` (ATR, not this field), `#1266` (§10), `#682`, `#921`, `#1178` (§1), `#1275` (99b), `#482`, `#934`, `#938` (panel display rows, not stage B keys) | §1 source 5 |

**"Cannot see" lines, quoted from the census output:** "raw SQL strings (table and column names in sql`...` or text queries)" · "string-keyed access (obj[name], route strings, config keys, JSON)" · "dynamic import() with a computed path, require() of a computed path" · "JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files" · "TypeScript outside both tsconfig includes (client/src, shared, server): scripts/ is the largest" · "routes reached by HTTP string" · "systemd units and cron on a host but not in this repo" · "entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register (setTimeout chains, event listeners, queue consumers)". History: "not covered: batch-ids only in commit bodies; issues citing the component by prose name, not file name; history before the first commit of the path".
**`scripts/` is excluded from both aids** (not stated in the census output): covered by hand with `git grep -n "getOHLCData\|ohlcCache" origin/migration/aws-supabase -- scripts`: **0 hits**. Positive control on the same pathspec: `git grep -c "import"` returns hits (e.g. `scripts/analysis/b-entry-gate-inc-d.mjs:6`), so the search reaches `scripts/`. (`server/scripts/diagnostic-11.4G.ts` is inside the TypeScript program and is in §4.1.)

**The eight blind-spot lines:**
1. *Two value lists agreeing (type vs enum, literal list or `Set`):* the decline-reason strings appear in E (`setNullReason`) and in the client's closed `groupDefs` and `reasonLabels`; compared by hand (F-11), P8 adds the three new keys; no server allowlist exists (`recordActiveStrategyNull` takes any string).
2. *Literal copies of a list:* the eight converters are literal copies of one mapping (§4.1), found by `git grep` of every fetch, not by the aids; P2 collapses them.
3. *Properties and fields:* `OHLCData.timestamp`, `KrakenCacheBar.time` and `.vwap` are fields; their readers were found by `git grep` (F-3, F-9) and by tsc probes A and B, not by the symbol modes.
4. *Sibling producers of one label or panel:* the VTS panel and the paper funnel section both show decline reasons; both read (F-11).
5. *What a site MEANS (before or after a filter; empty versus failed read):* a refused series and a short series both mean "no bars" at each caller; the counter and the page distinguish them (§5.3).
6. *Error paths:* each caller's refusal arm is its existing short-history or catch arm, named per site (§5.3).
7. *A library's own behaviour:* `new Date(number)`, `new Date(undefined)` (Invalid Date, comparisons false) and `parseFloat(String(x)) === x` were relied on; checked in F-1 and F-9; P7 asserts them.
8. *Files outside the TypeScript programs (`scripts/`):* `git grep` above, 0 hits with a positive control.

---

## 12. Plain-language summary

**What the audit found:** the fault is wider than the scope said, but it is the same fault. Eight places turn the venue's price bars into the shape the rest of the system uses, and five of them read the bar's time under a name it does not have. Two of those are in the VTS, which was partly fixed in June. Three more store seconds where milliseconds belong. Only two of these change anything today: ABCD Long on paper crypto, and the regime age of a newly seen coin. The rest are harmless now but would break the next time someone reads them.

**The plan:** one converter, the one the VTS already uses, shared by all eight places. It reads time correctly. If any bar's time is unreadable, it refuses the whole series, counts it and raises an alert instead of guessing. The type override that let the wrong name compile is removed. ABCD Long's "structure not found" splits into three reasons, so the funnel shows which step stops it. The VTS diagnostics panel learns the new reasons. Nothing else should change its output, and a replay test proves that.
