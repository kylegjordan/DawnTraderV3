# B-ORCH-BAR-TIME (row 99c, #1274) — STEP 10 GOVERNANCE TEXT, DRAFT

> **DRAFT — NOT APPLIED. This text goes into the System Impact Map and the System Manual only after 99c is live on staging and its Step 7 read is done (P10).** Written offline 2026-12-24 at PM's request, so Step 10 starts from reviewed text rather than from memory. Code cited at `origin/migration/aws-supabase` (code range `0919b7be8^..e98fa2e01`). Change-class: **architecture**, so both documents are REQUIRED rows.

## 1. System Impact Map — new sub-entry after §2.6 (OHLC Cache)

### 2.6d Crypto cache-bar conversion — the one bar time contract (`B-ORCH-BAR-TIME`, `#1274`; live <DEPLOY SHA, DATE>)
- **File**: `server/services/ohlc-bars.ts` (NEW). `toOHLCSeries` converts the cache's `KrakenCacheBar` (`time` in epoch **seconds**, string prices) to `OHLCData` (`timestamp` in milliseconds, numbers): `time * 1000`, the conversion the VTS has used since B-NEW-53. `ohlcSeriesAsDetectBars` hands the converted series to the strategy detects.
- **What changed**: eight readers did their own conversion and five read `c.timestamp`, a field the cache bar does not have, getting NaN, the wall clock or seconds in the millisecond field. The paper quant loop passed raw cache bars to the detects, so ABCD's B and C time comparisons could never pass on crypto, and the MCE's regime input carried the wall clock (how the regime-phase backfill could stamp a first-seen pair's age at zero). Every reader now calls the one converter at the fetch.
- **Upstream**: `ohlc-cache.ts` (`OHLCCandle` renamed `KrakenCacheBar`, exported; its `[key: string]: any` index signature removed, so reading a field the bar does not have no longer compiles).
- **Downstream — the nine conversion sites** (`BarConversionSite`): `orchestrator_quant_loop`, `orchestrator_pattern_loop`, `orchestrator_higher_tf`, `vts_pair_fetch`, `vts_higher_tf`, `vts_btc_reference`, `pair_correlation`, `fx5_scanner`, `market_scanner`.
- **Refusal rule**: one unreadable bar time refuses the WHOLE series, never a single bar, and the reader takes its existing no-bars arm: quant loop no signals that cycle; pattern loop skips the symbol; higher timeframe `[]` (cold-start arm); VTS pair fetch `[]` (counted in `pairsSkippedInsufficientOHLC`); VTS BTC reference cache emptied (**new arm**); pair correlation `[]` with `ref` null; FX5 `ohlcFull` absent (both FX5 DBS computations take the initial `0` / `NEUTRAL`); market scanner no `dbsCache` entry (standard filter profile).
- **Shared state**: a process-local refusal counter keyed `site|interval` and a once-per-site page set. Read at `GET /api/diagnostics/bar-time-contract`. **Every count zero is the healthy reading**; the counter restarts with the process.
- **Alert**: critical `bar-time-contract:<site>`, one per site per process, plus one log line `[B-ORCH-BAR-TIME][bar-time-contract] REFUSED series …`. A page means the venue bar contract changed.
- **Also changed**: `strategy-helpers.ts` `parseCandles` typed `ReadonlyArray<OHLCData | PriceData>` (no array-index or `Date.now()` arms); `strategy-engine.ts` ABCD decline reasons split A / B / C, `price_position` now only the VWAP test; VTS Filter Diagnostics gains three labels.
- **Blast radius**: HIGH on correctness, nil on settings — every crypto strategy input passes through it; no threshold or constant moved.
- **Tests**: `b-orch-bar-time-converter.test.ts`, `b-orch-bar-time-abcd-backfill.test.ts`, `b-orch-bar-time-replay.test.ts` (CI database); type fence `server/tests/types/b-orch-bar-time.type-fence.ts` (compiled by the TypeScript baseline gate); mutation harness `scripts/b-orch-bar-time/mutate-ohlc-bars.mjs` (manifest #51; stamp its `introduced` sha at close).
- **Residual, named**: the backfill test cannot separate the right time scale from a wrong one; the scale is pinned by the two required red runs of the mutation harness.

## 2. System Manual — added under "OHLC Cache"

**The bar time contract (B-ORCH-BAR-TIME, live <DEPLOY SHA, DATE>).** A crypto cache bar carries its time as `time` in epoch seconds with string prices. Every strategy, regime and scanner input receives it converted once, by `toOHLCSeries` in `ohlc-bars.ts`: `timestamp = time × 1000` (milliseconds), prices as numbers, zero or absent `vwap` as absent. **A series with any unreadable time is refused whole** and its reader behaves exactly as if the pair had no bars; a refusal is counted per site and pages once per site. Strategies therefore see real bar times: ABCD's point-order tests (B after A, C after B) can pass on crypto, and the MCE's regime input carries bar time, not the wall clock. ABCD now records a zero-VWAP last bar as a `price_position` decline; on the venue's zero-VWAP bars volume is also zero, so its volume confirmation already failed and **the trade decision is unchanged, only the recorded reason moves.** xStock bars come from a separate cache and are not affected.

## 3. Other Step 10 rows already known (judged at close)
- `RUNNING_ISSUES #1274`: the enumerated records (Q4) and the close; `#44`: the mapping is now correct for a reconnect.
- **No calibration impact** line in the completion report (lands before row 100's learning-record restart; the regime-phase residual is checked at row 100).
- `GOVERNANCE_EXCEPTIONS`: retire 99c's declared-`open` row at close, push, then resolve its alert.
- P11 daily backfill capture runs from deploy into `B_ORCH_BAR_TIME_BACKFILL_CAPTURE.md`.
- Out-of-scope finding still awaiting Kyle's slot (change list §7 note 2): `@ts-expect-error` fences in ten test files are never compiled.
