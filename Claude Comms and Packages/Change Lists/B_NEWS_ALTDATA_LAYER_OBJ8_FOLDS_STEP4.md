# B-NEWS-ALTDATA-LAYER (row 124c) objective 8 — Step 4 change list: your two PROCEED rulings folded

**(i) DECLARED CHANGE-CLASS:** `architecture` (scope header).
**(ii) DOC SET:** SCOPE present · PRE_AUDIT present (objective 8) · study record present (§2.5 and §2.6 in this commit, §2.4 corrected in place with strikes) · COMPLETION_REPORT, BATCH_CATALOG, PHASE_HISTORY, SYSTEM_MANUAL, SYSTEM_IMPACT_MAP absent (Step 10/11; offline scripts).
**(iii) STEP-2 REFERENCE:** `Scope Files/B_NEWS_ALTDATA_LAYER_PRE_AUDIT.md` objective 8. This commit folds ruling 1 (1586448153580675083, F1-F6, graded at 6ef1b1bb6) and ruling 2 (1586451867813285961, calls 1-7, graded at 0014e82af); disposition (1) for both.

**Not run on real data.** No download, no deploy, no database write, no database read. The band dry-run reads only the six macro objects already held on the laptop.

## Ruling 1 — F1 to F6 (`s124c-macro-retest.py`, `s124c-quotes-extract.py`)
- F1 `coverage()` per day: `mcap_change_60m_known`, `_exact_zero`, `_exact_zero_share`. Synthetic vendor total holds 10 min (2 h on day 4). Selftest compares 05-19 (frozen, zeros > 0) with **05-21** (05-20's first hour still reaches back into the frozen day, so it is not a clean control; found when the first run failed on it).
- F2 `inconsistent` exercised three ways (real interval consistent; sign flip overlapping inconsistent; disjoint same sign inconsistent). Label: consistent = not contradicted at this precision.
- F3 refusal on another input list; F4 label; F5 `symbol_overlap_min_snapshots`; F6 None guard.
- **Mutation proof:** overlap leg ignored + exact-zero counter forced to 0 ⇒ F1 and F2 FAIL (33/35 at 6ef1b1bb6; 34/36 at c3172dff2, same two checks).

## Ruling 2
- **Call 1** `outcome_of(s1, s2, va, s1o, s2o, vao, a_all, a_obs)`: retain on min(lo) > hurdle at both block lengths, retire on max(hi) < hurdle at both, sign agreement under both versions; eight-look missing refusal. `spread_union` and `spread_observed_only` are DECISION-BEARING in the record. Seven-case selftest. **Mutation proof:** union dropped (all-quotes interval only) ⇒ the call-1 check FAILS.
- **Call 3** record: `run_controls`/`void` added to the recompute list; the bounds sentence struck (bar-driven hours; snapshot/scan loss cannot move them).
- **Call 4** `s124c-warm-filter.py` bar pass keeps [min, max, n] per (symbol, bar-begin hour) over EVERY bar ⇒ `<csv>.hourrange.csv` + sha. Extract `load_hour_range()`: move = max/min − 1, keyed to the hour that ends after the bars; a bar input without the file gives no move and is named in `move_basis`; duplicate hour with different values refuses. Selftests: filter 3 → 5 → 2 → 3 round trip (range 1.5, two of four bars not in the CSV); extract reads one file and names the missing one.
- **Calls 2/5** new `s124c-loss-band.py` (band + macro dry-run). Rule as registered; undefined days counted apart; family null probability computed from each test's exact discrete tail. Dry run, record §2.6 table: **07-15 flags nothing (p 0.40)**; in-window May (05-16 → 31) flags on gaps > 90 s and missing minutes; family null 0.041 for the 28 tests. Modal threshold from proven days (0.9951-0.9997 on macro).
- **Call 5** July/August prediction registered: expected (a) activity, not (b) universe or (c) loss.
- **Call 6** edge truncation stated as pre-satisfied (your figures).
- **Call 7** interpolated quantile in both scripts (extract selftest `scan_age_s_p50_p90` 80 → 78); docstring fixed.

## Added by me, same fold — attack this
**Fleet silence in L1.** Snapshots are update-driven, throttled to 1 s per coin (`ticker-batch-writer.ts:127`, `b74_ticker_snapshot_min_interval_ms` = 1000, unchanged in git), so a coin's modal may be unstable and the multiple-of-modal leg may fail its precondition everywhere. Per day: `fleet_max_gap_s`, `fleet_gaps_gt60s`, `fleet_silent_s_gt60s` (stretches with NO coin's row). Selftest: two coins silent together = one 310 s fleet gap; a third coin covering it = none. Is 60 s the right fleet threshold, and should it join the band as the primary L1 statistic for snapshots?

## Tests at this ref
warm-filter 4/4 · quotes-extract 30/30 · macro-retest 36/36 (see commit) · loss-band 4/4.
