# B-ORCH-BAR-TIME — STEP 4 CHANGE LIST

**Row 99c · #1274 · KD-260 · owner CC-B · change-class: architecture (scope header line 3, unchanged).**
**Graded ref:** the Step-3 commit on `origin/migration/aws-supabase` named in the dispatch (its parent is `a7a8178e6`, the Step-2 fold).
**Plan:** `Scope Files/B_ORCH_BAR_TIME_PRE_AUDIT.md` §8 (P1-P11), Langston Step-2 PROCEED WITH CHANGES `1585331301664301089`.

## 0. What the batch does, in one paragraph

Kraken cache bars carry their time as `time`, in epoch **seconds**, with string prices. Eight readers converted them to `OHLCData`, and five read a field the cache bar does not have (`c.timestamp`): NaN, the wall clock (`Date.now()`), or seconds written into the millisecond field. The paper quant loop's detects received the raw cache bars through `ohlcAsAny`, so ABCD's time comparisons (B and C) could never pass on crypto, and the MCE's regime input carried the wall clock, which is how the regime-phase backfill could stamp a first-seen pair's age at zero. This commit puts the one correct conversion (the VTS's, B-NEW-53's `time * 1000`) in one module, `server/services/ohlc-bars.ts`, calls it from all eight sites at the fetch, refuses a whole series on any unreadable time (counted, paged once per site, readable at a route), and removes the index signature so the wrong field no longer compiles.

## 1. Files

| file | change | plan |
|---|---|---|
| `server/services/ohlc-bars.ts` | **NEW.** `toOHLCSeries`, `ohlcSeriesAsDetectBars`, the refusal counter + page, `getBarTimeContractCounts`, a test reset | P1, P2, P5, P9, §5.3 |
| `server/services/ohlc-cache.ts` | `OHLCCandle` → exported `KrakenCacheBar`; `[key: string]: any` removed; `time` documented as epoch seconds | P3 |
| `server/services/signal-orchestrator.ts` | quant loop converts at the fetch (refusal → no signals); `ohlcForRegime` and `closePrices` read the series; `detectBars` replaces `ohlcAsAny` (17 detects + ORB + provenance); pattern candles built from the series; pattern loop (P2b) and higher-timeframe converter (P2) use the shared converter | P1, P2, P2b, P4, P5 |
| `server/services/vts-runner.ts` | pair fetch, higher timeframe and BTC reference use the shared converter; BTC refusal empties the cache (new arm); `detectBars` | P2, P5 |
| `server/core/metrics/pair-correlation.ts` | shared converter; refusal → no bars → `ref` null | P2 |
| `server/services/fx5-scanner.ts` | both maps → shared converter; `ohlcFull` optional (absent on refusal) | P2 |
| `server/services/market-scanner.ts` | shared converter; refusal → no `dbsCache` entry (standard profile) | P2 |
| `server/services/strategy-engine.ts` | ABCD decline reasons split A / B / C; `price_position` is now only the VWAP test | P6, Fold 2 |
| `server/strategies/strategy-helpers.ts` | `parseCandles` typed `ReadonlyArray<OHLCData | PriceData>`; no array-index or `Date.now()` arms | P6, §5.6 |
| `client/src/components/vts/vts-filter-diagnostics-panel.tsx` | three new labels; stage B and D `keys` | P8, Fold 1 |
| `server/routes.ts` | `GET /api/diagnostics/bar-time-contract` | P9 |
| `server/tests/unit/b-orch-bar-time-converter.test.ts` | **NEW**, 20 tests | P7 |
| `server/tests/unit/b-orch-bar-time-abcd-backfill.test.ts` | **NEW**, 11 tests | P7, OBJ-1, OBJ-4 |
| `server/tests/unit/b-orch-bar-time-replay.test.ts` | **NEW**, 4 tests, needs CI's database | P7, §7.3 |
| `server/tests/types/b-orch-bar-time.type-fence.ts` | **NEW**, the P3 type fence, compiled by the TypeScript baseline gate | P3 |
| `server/tests/fixtures/b-orch-bar-time/kraken-ohlc-1h.json` | **NEW**, captured Kraken public OHLC (§6) | P7 |
| `scripts/b-orch-bar-time/mutate-ohlc-bars.mjs` | **NEW**, the §7.3 mutation harness | OBJ-3 |
| `scripts/crew-tooling/mutation-anchor-manifest.json` | harness id 51 registered | OBJ-3 |
| `server/tests/unit/b-paper-lane-provenance.test.ts` | row 106's source fence re-anchored on the line that replaced `ohlcAsAny` (§5.4) | — |

## 2. The load-bearing code

**The converter** (`ohlc-bars.ts`):
```ts
export function toOHLCSeries(bars: ReadonlyArray<KrakenCacheBar>, ctx: BarConversionContext): OHLCSeriesResult {
  let unreadable = 0;
  for (const b of bars) {
    if (!isReadableBarTimeSec(b.time)) unreadable++;          // positive, finite, whole number of seconds
  }
  if (unreadable > 0) {
    recordRefusal(ctx, unreadable, bars.length);              // count by site|interval, console.error, page once per site
    return { ok: false, unreadable, total: bars.length };
  }
  const series: OHLCData[] = bars.map((b) => ({
    open: parseFloat(b.open), high: parseFloat(b.high), low: parseFloat(b.low), close: parseFloat(b.close),
    vwap: parseFloat(b.vwap || '0') || undefined,
    volume: parseFloat(b.volume || '0'),
    timestamp: b.time * 1000,
  }));
  return { ok: true, series };
}
```
The page is `addAlert` through a dynamic `import('./system-alerts.js')` (category `breakage`, severity `critical`, dedupe `bar-time-contract:<site>`), so the converter adds no import edge to the alert store for its eight callers.

**The quant loop, at the fetch** (P1; BEFORE then AFTER):
```ts
// BEFORE
const ohlcData = ohlcResponse.ohlc;
if (!ohlcData || ohlcData.length < 20) { return signals; }
...
const ohlcForRegime: OHLCData[] = ohlcData.map((c: any) => ({ ..., timestamp: parseFloat(c.timestamp || c[0]) || Date.now() }));
...
const ohlcAsAny = ohlcData as any[];
// AFTER
const ohlcConverted = toOHLCSeries(ohlcResponse.ohlc ?? [], { site: 'orchestrator_quant_loop', symbol, interval: 60 });
if (!ohlcConverted.ok) { return signals; }
const ohlcData = ohlcConverted.series;
if (ohlcData.length < 20) { return signals; }
...
const ohlcForRegime: OHLCData[] = ohlcData;
...
const detectBars = ohlcSeriesAsDetectBars(ohlcData);
```
Pattern candles keep the same millisecond value (`timestamp: b.timestamp`, was `parseInt(c.time) * 1000`), so `latestCandleTimestamp` (the hybrid clock) reads what it read before.

**ABCD** (`strategy-engine.ts`, P6 / Fold 2):
```ts
if (!aPoint) { setNullReason('abcd_a_point_not_found'); return null; }
if (!bPoint) { setNullReason('abcd_b_point_not_found'); return null; }
if (!cPoint) { setNullReason('abcd_c_point_not_found'); return null; }
if (!current.vwap || parseFloat(cPoint.close) < parseFloat(current.vwap)) { setNullReason('price_position'); return null; }
```

**The new BTC arm** (`vts-runner.ts`, §5.3): on refusal `btcOhlcCache = []`. Before this, only the `catch` emptied it, so a refusal would have left the previous cycle's bars standing.

## 3. Refusal arms, as built (pre-audit §5.3)

| site | on refusal |
|---|---|
| quant loop | no signals for the symbol this cycle (existing no-bars arm) |
| pattern loop | the symbol's pattern work is skipped this cycle |
| orchestrator / VTS higher timeframe | `[]`, the multi-timeframe cold-start arm |
| VTS pair fetch | `[]`, the caller's `< 10` test skips and counts it (`pairsSkippedInsufficientOHLC`) |
| VTS BTC reference | cache emptied (**new arm**) |
| pair correlation | `[]`, `ref` null, the below-`minSamples` arm |
| FX5 scanner | `ohlcFull` absent; closes and average volume kept |
| market scanner | no `dbsCache` entry: standard filter profile |

**Correction to pre-audit §5.3 (FX5):** it says *"The pattern path computes its own DBS (`:1207`)"*, implying a refusal does not reach it. At the ref, the pattern-path DBS (`fx5-scanner.ts:1199-1206`) reads the same `ohlcEntry.ohlcFull`, so a refused pair gets no DBS on the pattern path either: both FX5 DBS computations take the same no-`ohlcFull` arm (the initial `0` / `'NEUTRAL'`). Same outcome class as short history; the counter tells the two apart.

## 4. Verification (local, this clone; CI is the gate)

| check | result |
|---|---|
| `node scripts/check-tsc-baseline.mjs` | 313 = 313, OK |
| converter tests | 20/20 |
| ABCD + backfill tests | 11/11 |
| row 106 provenance tests (after re-anchor) | 28/28 |
| the 88 test files that read a changed file by name | 1,575 of 1,580 tests pass; 1 failure and 1 file that does not load, both shown unrelated below |
| mutation harness (§5) | 3 PASS, 0 FAIL; converter restored byte-identical (sha256 before = after) |
| `node scripts/crew-tooling/mutation-anchor-check.mjs` | 0 findings; #51 entries 1/1, EXACTLY-ONCE 1 |
| type fence, positive control | putting `[key: string]: any` back on `KrakenCacheBar` turns the baseline gate red with `TS2578 Unused '@ts-expect-error'` at the fence file; restored, OK |
| replay test | run locally against a scratch copy seeded from the module constants in the migration files (§6); 4/4. The committed file reads CI's database |

The two unrelated local results: `b-formula-health-audit-freshness` fails one test only when run in parallel (21/21 alone; it writes a file another test also writes). `b-tsc-baseline-fix` fails to load locally (`SyntaxError: Invalid or unexpected token`); this commit touches neither it nor `check-tsc-baseline.mjs`. Database-backed strategy tests (b63 and similar) do not run locally (no Postgres); CI runs them.

**Replay result (local scratch run, three pairs, 163 windows of up to 300 bars, stepping 6):** every detect except `abcd_long` returned the identical outcome (signal, decline reason or error) on raw and converted bars; no detect threw on either arm; nine detects emitted signals on the converted arm (`support_bounce` 88, `range_trade` 54, `vwap_pullback` 15, `strong_bull_trend` 12, `adaptive_flow` 11, `sma_trend_ride` 7, `vwap_bounce` 7, `inside_bar_reversal` 4, `pivot_shift` 4), so equality covers emitting paths too. `abcd_long`: raw never got past B in any of the 163 windows; converted got past B in all 163. The row 106 provenance record is identical for raw and converted bars on all three pairs.

## 5. OBJ-3 — the mutation (pre-audit §7.3)

Harness `scripts/b-orch-bar-time/mutate-ohlc-bars.mjs`, container `MUTS`, one arm: `'    timestamp: b.time * 1000,'` → `'    timestamp: b.time,'`. It runs a CONTROL (unmutated suite green) first, writes the mutation in place with a backup that refuses a second run, runs the two test files with the JSON reporter, requires both named tests in the failed set, and restores in a `finally` with a byte compare.

| required red | result |
|---|---|
| ABCD reaches C (`reaches C and emits; A, B and C times are the venue times × 1000 and increase in ms`) | RED |
| the hybrid-clock value pin (`writes timestamp in MILLISECONDS: every bar equals its venue time (seconds) × 1000`; the orchestrator reads that value at `latestCandleTimestamp`, pinned at source in the ABCD/backfill file) | RED |

**Stated honestly:** an earlier manual run of the same mutation killed 5 of 31 tests (the two above plus parse, VTS byte-identity and P6). **The OBJ-4 backfill test SURVIVES it:** with seconds-scale timestamps every bar is older than the cutoff in milliseconds, so the walk reaches `window-cap`, which that test accepts as correct (it only refuses `history-cap` at age 0). The test pins the defect's signature, not the time scale; the scale is pinned by the two reds above.

## 6. Fixture and replay-seed provenance

`kraken-ohlc-1h.json` (185,344 B): Kraken public OHLC, interval 60, captured 2026-12-23 about 17:55Z, mapped exactly as `kraken.ts getOHLCData` builds a cache bar (time as the wire's index [0] in seconds, prices as strings). XXBTZUSD 720 bars, XETHZUSD 300, SOLUSD 300; last bar time 1798041600.

The local replay seed was every `INSERT INTO module_constants` line for the 22 modules the test prefetches, parsed from `drizzle/migrations/*.sql` (rollbacks excluded; 245 lines, 0 unparsed), plus one row the line-based read missed (`strategy_dbs_routing_guards.dbs_min_threshold` for `volatility_edge`, 0.35, from `2026-11-05-b-xstock-dbs-to-strategies.sql:23`, a multi-row VALUES). The seed is scratch, not committed; CI reads its own migrated database.

## 7. Notes for the reviewer

1. **`vwap` = 0 behaviour.** The shared converter maps a zero or absent `vwap` to `undefined` (the VTS behaviour). The quant loop's old raw bars carried the string `'0.0'`, which ABCD's `!current.vwap` treated as present. Now ABCD declines `price_position` on a zero-vwap bar, pinned by test. **Zero vwap does occur on readable venue bars** (Langston, Step 4, measured 2026-12-23: Kraken public OHLC `NODEUSD` interval 60, 661 of 721 bars carry `vwap == "0.00000"`; control, same instrument on this batch's fixture pairs: 0 of 1,320), so the replay's population structurally excludes the case. In that sample `vwap == 0` coincides with `volume == 0` and `count == 0` on all 661 bars, and ABCD's volume confirmation (`currentVolume >= avgVolume * volumeMultiplier`) cannot pass on a zero-volume last bar, so **the trade decision is unchanged and only the recorded decline reason moves.** Equality on the vwap leg rests on Langston's enumeration of every bar-`vwap` read (`strategy-engine.ts:373` is the only truthiness test on a bar `vwap` on any live path — a second, `active-execution-engine.ts:9196`, sits in a private `calculateVWAP` with no caller, so it is unreachable; `:964`, `:1189`, `:1248` read `parseFloat(p.vwap || '0')`, where `undefined` and `'0.0'` both give 0), not on the replay. `price_position` sits after the `!cPoint` return, so a zero-vwap decline still proves the structure cleared (OBJ-2 Claim B cannot take a false PASS).
2. **The type fence lives in a compiled file, and the reason is a finding.** `tsconfig.json` excludes `**/*.test.ts`, so an `@ts-expect-error` in a test file is never type-checked (vitest strips types). I moved the P3 fence to `server/tests/types/b-orch-bar-time.type-fence.ts` and proved it fires (§4). **Out-of-scope consequence:** the `@ts-expect-error` fences in the ten tracked test files that carry one (`git grep -l "@ts-expect-error" -- "*.test.ts" "*.test.tsx"` at the parent ref; the `b79-0n-*-required-assetclass` family, `b-symbol-class-identity-feed-carried-brand` and others), and vitest has no type-check mode configured, have never been compiled; their own headers claim *"this file's tsc check is part of CI"*. The exclusion dates from `5951a3195` (2025-10-02); the fences from `af99bd5dd` (2026-05-24) onward. DISPOSITION: decision required — a proposal for Kyle's list, own batch (move the fences into compiled files or give tests a type-check pass), owner CC-B, for PM to place; no work in this batch.
3. **Vitest: two concurrent dynamic imports of a `vi.mock`ed module let the second reach the real module.** That leaked two rows into a local alert file during development (laptop only, cleaned). The converter test now drives the two page sites sequentially, points `SYSTEM_ALERTS_FILE` at a throwaway directory before any import, and has a CONTROL test that the throwaway file stays empty.
4. **Row 106's fence** anchored its search on `const ohlcAsAny = ohlcData as any[];`, which this batch removes. Re-anchored on `const detectBars = ohlcSeriesAsDetectBars(ohlcData);` with a `> 0` guard so a future rename fails loudly instead of slicing from index -1. It still counts 18 births.
5. **`parseCandles` limit:** callers holding `any[]` still compile; they are fenced at the converter, not here.
6. **Not in this commit:** P10 governance (Step 10) and P11 daily backfill capture (starts at deploy).

## 8. No calibration impact

Lands before row 100's learning-record restart (case: pre-restart prerequisite; pre-audit §6 Q4). The regime-phase residual is checked at row 100.

## 9. Step 4 fold (Langston PROCEED WITH CHANGES `1585350260258242622`)

- **Diff range (corrected at re-review, C-5):** the CODE range is `0919b7be8^..e98fa2e01` (the range the `GOVERNANCE_EXCEPTIONS` open row names, and the one run `51401100813` at `22550c7d4` graded 4/4 green); the GRADED range for Step 5 is `0919b7be8^..d63eb45b7`. Three code commits, `0919b7be8` (Step 3, 20 files, 8 added), `1934b7038` (first Step-4 fold, 4 files) and `e98fa2e01` (re-review fold, 3 files), with other sessions' commits between them on the branch, plus the Step-5 commit `d63eb45b7` (test hardening plus the two declared-`open` rows in `GOVERNANCE_EXCEPTIONS`, no server code); `7ca0ebcaa` touches only this change list. `a7a8178e6` is an ancestor, not the parent of `0919b7be8`.
- **C-1:** §7 note 1 corrected in place (above).
- **C-2:** the refusal log line is now once per site per process, with the page (`ohlc-bars.ts`, `recordRefusal`); new test: 26 refusals at two sites give 2 lines while the counter keeps 25 at the first site.
- **C-3:** converter test header names `scripts/b-orch-bar-time/mutate-ohlc-bars.mjs` (manifest #51).
- **Found while folding C-2:** the throwaway-file CONTROL went red once — a page for `vts_higher_tf`, which only the counts test pages, reached the real alert module (vitest concurrent dynamic import, §7 note 3). That test paged two sites in the same tick. The first fold (`1934b7038`) memoised the import in the converter; Langston's re-review (C-4) measured that its retry comment was false (a failed ESM import is not re-evaluated) and that it was unfenced, so it is REMOVED and the converter is back to a plain `await import()`. The fix is in the tests: every test that pages two sites now waits for the first page before triggering the second (the counts test, and the C-2 log-cap test). Five consecutive clean runs after. Honest limit: the leak was intermittent, so its absence over five runs is not proof it cannot recur; the sequencing removes the same-tick condition that produced it.
- **Letter-gap (OBJ-1):** the type fence gains a positive leg, `takesSeries(converted.series)` on `Extract<OHLCSeriesResult, { ok: true }>`; still two directives.
- **Recommended, not folded:** a numeric `age_minutes` assertion in the OBJ-4 backfill test. The value depends on where `calculatePairRegime` puts the regime boundary in the 720-bar fixture, which I cannot predict by hand, so asserting the observed value would be circular. CARRIED to the Step-10 ledger as a named residual: the backfill test cannot separate the right time scale from a wrong one; the scale is pinned by the two required reds.
- **Re-verified locally after the fold:** batch tests 32/32 (×5 after the C-4 revert), mutation harness 3 PASS 0 FAIL with the converter restored, anchor check 0 findings, tsc baseline 313 = 313.
- **Step-10 ledger nit (Langston):** manifest entry 51 has `"introduced": null`; stamp the sha at close (the anchor check is presence-only).
- **Step-4 residual folded at Step 5 (Langston `1585359120817463318`):** the seven parameterized refusal cases each fired an unawaited page from a synchronous body, the first alert-module imports in the file's run order, so a page could cross a test boundary. Each case now awaits its own page. Test-only.
