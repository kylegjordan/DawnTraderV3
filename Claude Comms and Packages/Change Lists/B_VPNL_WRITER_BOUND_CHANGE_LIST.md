# B-VPNL-WRITER-BOUND (row 115) — Step 4 change list

**READY AT:** `origin/migration/aws-supabase` @ `287a4a54765932f3a91fbf3c7676c9dbb39605cb` (contains both batch commits `4f6f6bc55` writer, `287a4a547` reader + page).
**Diff:** `git diff 4f6f6bc55^ 287a4a547 -- server/services/exit-strategy-replay.ts server/services/exit-strategy-replay-service.ts server/services/exit-strategy-ablation-aggregator.ts client/src/pages/analytics.tsx server/tests/unit/b-vpnl-writer-bound.test.ts server/tests/unit/b-vpnl-reader.test.ts client/src/pages/exit-strategy-ablation-section.test.tsx` (7 files; no untracked file in the change set — `git status --porcelain` shows only `.claude/launch.json`, local config).

## Dispatch header
| # | field | value |
|---|---|---|
| i | DECLARED CHANGE-CLASS | `non_architecture` (scope header line 3) |
| ii | DOC SET | SCOPE present `Scope Files/B_VPNL_WRITER_BOUND_SCOPE.md` · PRE_AUDIT present `Scope Files/B_VPNL_WRITER_BOUND_PRE_AUDIT.md` · COMPLETION_REPORT absent (Step 11) · BATCH_CATALOG absent (Step 10) · PHASE_HISTORY absent (Step 10) · PHASE_19_PLAN absent (Step 10) · shared MEMORY + MEMORY_CC_B present (position block, `4f6f6bc55`) · Langston MEMORY absent (Step 10) · SYSTEM_MANUAL / SYSTEM_IMPACT_MAP judged at Step 10 (SIM: the writer's new row contract; SysManual: the ablation reading rule) |
| iii | STEP-2 REFERENCE | `Claude Comms and Packages/Scope Files/B_VPNL_WRITER_BOUND_PRE_AUDIT.md` r0.5 `842df58ad`; PROCEED `1586452681814446277` |

PM terms for Steps 3-5 (`1586458191036944487`): offline, no deploy, no staging read, stops before Step 6.

## What each plan item became (back-reference → code)

**P8 — config validation** (`exit-strategy-replay-service.ts`). Only an explicit `false`/`'false'` disables. Zero module rows, a missing key, a flag that is not true/false, or a throw ⇒ `config_unreadable`; a non-numeric value ⇒ `config_non_numeric`. Only an `enabled` result is cached. A refused config writes A (realized) plus 11 rows: NULL P&L, `INSUFFICIENT_DATA`, `metadata.reason='config_refused'`, the keys and the detail.
```ts
// BEFORE
  const config = await loadReplayConfig();
  if (!config) {
    return; // disabled or config load failed
// AFTER
  const cfg = await loadReplayConfig();
  if (cfg.kind === 'disabled') {
    return; // b73_replay_enabled explicitly false — the stated off switch (P8)
  }
  if (!ctx.atr || ctx.atr <= 0) { ...skip, unchanged... }
  if (cfg.kind === 'refused') {
    try { await persistExits(ctx, buildConfigRefusedExits(ctx, cfg)); } catch (err) { console.error(...) }
    return;
  }
  const config = cfg.config;
```

**P3 — nothing reaching the INSERT can overflow** (`guardRow`, applied inside `persistExits`' row map). `|pnl| ≥ 1e6` or non-finite, `|price| ≥ 1e12`, a non-int32 duration ⇒ that value NULL, raw text in `metadata.refused_raw_values`, `exceeds_column_range`. Entry or exit price ≤ 0 ⇒ price and P&L NULL, `non_positive_price`. Baseline ≥ 1e6 ⇒ NULL plus `metadata.baseline_refusal`; the row keeps its own validity. Validity only rises (rank table `VALIDITY_RANK`).
```ts
// BEFORE (persistExits)
    virtual_exit_price: e.exitPrice,
    virtual_pnl_pct: e.pnlPct,
    virtual_duration_min: e.durationMin,
    baseline_pnl_pct: ctx.baselinePnlPct,
    metadata: e.metadata,
// AFTER
  const rows = exits.map(e => {
    const g = guardRow(ctx, e);
    return { ...,
    virtual_exit_price: g.exitPrice,
    virtual_pnl_pct: g.pnlPct,
    virtual_duration_min: g.durationMin,
    baseline_pnl_pct: g.baselinePnlPct,
    metadata: g.metadata, ... };
  });
```

**P1/P4 — the window, two clocks separate** (`computeWindowRecord`, every replayed row): `window_end_gap_s` (exit − last replay bar label), `last_bar_arrival_lag_s` (xStock `arrived_at` − label, read in the same bar SELECT; crypto NULL, `arrival_basis='arrival_unknown_rest'`; xStock NULL arrival ⇒ `arrived_at_null`), `window_bar_count`, `window_coverage` (distinct minutes in [floor(entry), floor(exit)] with a bar ÷ minutes). No refusal. `incomplete_bar_window` only when no bar is at or after entry (all 12 are `INSUFFICIENT_DATA` there — `replayAllVariants` `exit-strategy-replay.ts:136-139` makes A insufficient too, so marking A is consistent). A zero-bar fetch still writes nothing (put to you at Step 2, unruled; unchanged).
```ts
// AFTER (replayAndPersist)
  const windowRecord = computeWindowRecord(allBars, ctx.entryTime, ctx.actualExitTime, ctx.assetClass);
  ...
  const atrBranch = atrBarDerived > 0 ? 'bar_derived' : 'live_fallback';
  ...
  const baseValidity: RowValidity = replayBars.length === 0 ? 'incomplete_bar_window' : 'ok';
  const exits = attachSpikeDistances(replayAllVariants(inputs), allBars, ctx.entryPrice)
    .map(e => ({ ...e, metadata: { ...e.metadata, ...windowRecord, validity: baseValidity } }));
```

**P2 — recorder on every fired row** (`exit-strategy-replay.ts` `computeSpikeDistance`/`attachSpikeDistances`). Fired = not A, `exitTime` set, not `INSUFFICIENT_DATA`, no `metadata.source`. `spike_distance = {price, atr_multiple, pct_of_entry, neighbors: both|earlier|later|none, direction: up|down|none, bar_ts}`; up = min(high − max(open,close), high − neighbour.high), down mirrored, floored at 0; neighbours = adjacent bars within 10 min, taken from the FULL fetch (pre-entry bars included). ATR ≤ 0 / non-finite ⇒ `atr_multiple: null`, `atr_multiple_refused: 'degenerate_denominator'`. Exit bar not in the fetch ⇒ `spike_distance: null`, `spike_distance_refused: 'exit_bar_not_found'`. `atr_branch` on every row that had a bar from entry onward; ABSENT (not null) on the no-post-entry-bar rows, which `mkInsufficient` (`exit-strategy-replay.ts:185-196`) builds without the ATR metadata (Langston Step 4 riding item iii). `peak_isolated_spike` is defined in `VALIDITY_RANK` and armed by nothing — **unit-test-only by construction; its absence in data is not evidence** (#661 leg 3). Pre-audit P2 text updated to these field names in `4f6f6bc55` (the r0.4 draft names are marked superseded).

**P5 — reader** (`exit-strategy-ablation-aggregator.ts`).
```sql
-- AFTER (variant query; one population, P5c)
WITH r AS (SELECT ..., virtual_pnl_pct - baseline_pnl_pct AS diff,
                  coalesce(metadata->>'validity','ok') = 'ok' AS ok_row,
                  (metadata->>'window_end_gap_s')::float AS gap_s, (metadata->>'window_coverage')::float AS coverage
           FROM exit_strategy_alternates WHERE created_at >= $1 AND virtual_pnl_pct IS NOT NULL ...)
SELECT ..., (percentile_cont(0.5) WITHIN GROUP (ORDER BY virtual_pnl_pct))::float AS median_pnl_pct,
       count(*) FILTER (WHERE diff > 0) AS beat, ... FILTER (WHERE diff = 0) AS tie, ... (WHERE diff < 0) AS lose,
       (percentile_cont(0.5) WITHIN GROUP (ORDER BY diff) FILTER (WHERE diff <> 0))::float AS median_non_tied_diff,
       ...ok_* sensitivity aggregates..., gap p50/p90/p99, gap_known/unknown, coverage_below_one
```
- (c) trade count and exit-reason query gain `AND virtual_pnl_pct IS NOT NULL`; a fourth query counts every row by validity × exit reason × `pnl_null` ⇒ per-variant `validityCounts`, `excludedNullPnl`, response-level `excludedRows`.
- (d) `readReadinessThresholds`: throw / missing / non-numeric ⇒ `ready: null`, `minNTotal: null`, `readinessUnknownReason`. The 200/50 fallback is deleted.
- (b) score: `(mean_diff/std_diff)·√n_diff`, `n_diff = count(diff)` — the paired rows. Before this batch `n` and `n_diff` were equal (baseline was never NULL); they differ only where P3 nulls a baseline. `scoreBasis: 'mean-based'` on the wire.

**P6 — page** (`analytics.tsx` `ExitStrategyAblationSection`): Median P&L, Beat / Tie / Lose vs A, Median Δ (non-tied), Mean Δ, "Score (mean-based)", Excl.; header shows excluded count and READINESS UNKNOWN with its reason; null ⇒ `N/A` (#938). New fields are optional in the client type so an older server response renders N/A.

## Tests
- `b-vpnl-writer-bound.test.ts` (30): P8 each refusal arm incl. `{}` and throw-not-cached, disabled writes nothing; P3 each guard + all siblings inserted; P1/P4 both clocks, crypto/NULL-arrival/no-bar; P2 both units, all four neighbour cases, degenerate denominator, inherited and A untouched, exit-bar-not-found; end-to-end xStock (SQL params read through `PgDialect.sqlToQuery`).
- `b-vpnl-reader.test.ts` (7): the NULL filter is on the variant/reason/trade queries and NOT on the census; shape; all-tie ⇒ NULL median and NULL score; readiness UNKNOWN on throw, `{}`, non-numeric; regime threshold.
- `exit-strategy-ablation-section.test.tsx` (3, jsdom): both mounts (no `endpointBase` → `/api/analytics/…`; `/api/xstocks/…`), N/A for a missing median and a missing beat count, READINESS UNKNOWN.
- Related suites 85/85 locally; tsc baseline 313 = 313. CI: run for `287a4a547` pending at push; `4f6f6bc55` contained in a later run.

## ⚠ NOT RE-READ / NOT EXECUTED
- **DISCHARGED 2026-12-27, see "AGGREGATOR SQL RUN" below.** ~~The aggregator SQL has not run against Postgres~~ (no staging read under PM's terms; no local Postgres). Syntax at risk: `percentile_cont … WITHIN GROUP … FILTER` with an outer cast (parenthesised), `->>`/`::float` casts. Step 7 runs it first thing; a failure there is a Step 9 fold.

## Judgement calls — attack these
1. **Config-refused rows are written only after the ATR check passes** — a trade with no ATR still writes nothing, refused config or not (pre-batch skip kept). Should a refused config write before the ATR skip?
2. **Numeric strings.** The writer accepts a strictly numeric string for its 8 config keys (`STRICT_NUMERIC_STRING`); the reader's readiness thresholds accept only jsonb numbers (a string ⇒ UNKNOWN). Live rows are jsonb numbers. Unify, or keep the reader strict?
3. **Spike neighbours use pre-entry bars.** The bar just before entry can be the "earlier" neighbour of an exit in the first minute.
4. **`window_coverage` counts distinct minutes in [floor(entry), floor(exit)] from ALL fetched bars**, while `window_end_gap_s` uses the last bar at or after entry — so a trade whose only post-entry bars are after the exit minute still reads coverage from the in-window ones. Consistent with P1's wording; say if you read it differently.
5. **`baseline_pnl_pct` as the pair for beat/tie/lose** rather than a self-join on variant A's row. A's P&L is written from the same `ctx.baselinePnlPct`, so they are equal by construction; the join was avoided for cost.

## Round 2 — Langston CHANGES NEEDED `1586466005931004038`, folded
- **F-1** trade-count gate: `AND variant_id <> 'A'` beside the NULL filter (`exit-strategy-ablation-aggregator.ts`, the distinct-trade query). A carries the realized P&L on every path, so an A-only trade no longer counts toward `ready`. Test: the trades query carries the predicate.
- **F-2a** `nDiff` (= `count(diff)` = beat + tie + lose) on `ExitStrategyVariantStats`. Test: `nDiff` 10.
- **F-2b** `guardRow` refuses `baseline_pnl_pct` (`baseline_refusal.code = 'non_positive_price'`, raw kept) when the realized exit or the entry is not > 0 (NaN included); row validity unchanged. Signature now picks `actualExitPrice`. Test: 0, −1, NaN refuse; a positive exit keeps 0.5.
- **J-2** comment at `readReadinessThresholds` naming the live jsonb-number read and why it stays strict.
- **J-4** reading-rule comment at `computeWindowRecord` (entry-minute bar counts toward coverage, not the replay; one minute at most). SysManual reading rule at Step 10.
- **iii** change-list sentence narrowed (above). **iv** no change, per your ruling.
- Riding (i) Step 7 first act = full aggregator + `baseline_pnl_pct = 'NaN'::numeric` count; (ii) `sensitivityOkOnly` transition sentence → SysManual at Step 10. Step 10: SPRINT_TO_LIVE_PLAN row 115 is the running-plan row; your MEMORY.md row is required.

## Carried, not in this diff
- O-6: R-1/R-3/R-4 re-run by a non-author before OBJ-1 closes.
- DEPLOY_WINDOWS row lands before Step 6, after PM's release-done post (draft in pre-audit §10 O-3).
- Timing question (when the replay runs) is PM T6 item 52 for Kyle; nothing here depends on it.
## AGGREGATOR SQL RUN — ALL FOUR STATEMENTS EXECUTE ON POSTGRES (2026-12-27 11:57:13Z, PM slot 6)
- One dt-sql call (an earlier attempt failed in 1 s on my own wrong column name in the O-4 line before any aggregator statement ran). The four statements were rendered from `exit-strategy-ablation-aggregator.ts` at the ref with `windowStart` = 2026-12-26T00:00Z and no regime, class or calibration clause (the widest form), read-only, 60 s limit, 2 s wall.
- **Syntax risk discharged:** `percentile_cont … WITHIN GROUP … FILTER` with the parenthesised outer cast, and the `->>`/`::float` casts, all parse and run.
- **The population it read:** 468 rows, created Dec 26 01:01:29Z → Dec 27 06:10:34Z = 12 variants × 39 trades; distinct-trade count (non-A, P&L not NULL) 39. Every row is pre-batch: no `validity` key (all read `ok`), `window_end_gap_s` and `window_coverage` absent, so gap_unknown 39 and coverage_known 0 on every variant; 0 rows with NULL P&L. Variant A ties itself 39 of 39 (diff 0 by construction).
- This is a parse-and-run check on today's rows, not Step 7: the batch is not deployed, so nothing here exercises its writer.
