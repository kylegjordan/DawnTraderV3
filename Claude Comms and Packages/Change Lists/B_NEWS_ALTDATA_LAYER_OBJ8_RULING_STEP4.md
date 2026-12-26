# B-NEWS-ALTDATA-LAYER (row 124c) objective 8 — Step 4 change list: the condition (iv) ruling coded (A, B, C)

**(i) DECLARED CHANGE-CLASS:** `architecture` (scope header, `B_NEWS_ALTDATA_LAYER_SCOPE.md`).
**(ii) DOC SET for `architecture`:** SCOPE present · PRE_AUDIT present (`Scope Files/B_NEWS_ALTDATA_LAYER_PRE_AUDIT.md`, objective 8 = S-124c) · study record present (`Scope Files/B_NEWS_ALTDATA_LAYER_STUDY_RECORD.md`, §2.3 appended in this commit) · COMPLETION_REPORT absent (Step 11) · BATCH_CATALOG, PHASE_HISTORY, SYSTEM_MANUAL, SYSTEM_IMPACT_MAP absent (Step 10; offline analysis scripts, no running component changes) · MEMORY files at Step 10.
**(iii) STEP-2 REFERENCE:** `Scope Files/B_NEWS_ALTDATA_LAYER_PRE_AUDIT.md` objective 8; both scripts PROCEED (study r5 `59b0204da`, extract `98bac712b`); this change is Langston's ruling 1586432477331726347 on the condition (iv) return.

**Not run on real outcomes.** Offline scripts; no deploy, no database write. No outcome has been computed.

## B — the scans gate (`scripts/analysis/s124c-quotes-extract.py`)
BEFORE:
```python
    if counts['scan_labelled'] and scan_overlap < SYMBOL_OVERLAP_MIN:
        raise SystemExit(f'REFUSED: only {scan_overlap:.1%} of bar symbols appear in the scans - check the symbol form '
```
AFTER (refuses on a form fault only; the all-unknown refusal later in `build` is untouched):
```python
    if counts['scan_labelled'] and not (bar_syms & scan_syms):
        raise SystemExit(f'REFUSED: no bar symbol appears in the scans - check the symbol form '
```
Sidecar key `symbol_overlap_scans` → `symbol_overlap_scans_windowed` (comment says why). New test: right form, scans label 1 of 3 quoted coins (0.333) → passes, share recorded. **Mutation:** the old condition makes that test FAIL. Extract selftest 27/27.

## C — the market-cap input (`scripts/analysis/s124c-macro-retest.py`)
- `COLUMNS` (stored, read and counted) split from `INPUTS` (features): `INPUTS = ('btc_dominance_pct', 'mcap_change_60m', 'funding_rate')`.
- `load_macro` adds `total_mcap = snapshot.totalMarketCapUsd`; the two-file disagreement check and P8-2 null counts cover it.
```python
def mcap_change_at(times, series, t):
    now, why = feature_at(times, series, t, 'total_mcap')
    if now is None: return None, f'{why}_now'
    then, why = feature_at(times, series, t - dt.timedelta(seconds=MCAP_WINDOW_S), 'total_mcap')
    if then is None: return None, f'{why}_60m_ago'
    if then <= 0: return None, 'nonpositive_60m_ago'
    return now / then - 1, None
```
Tests: ratio exact (0.05); null total at t → `null_now`; a gap at t−60 min → `gap_60m_ago` (no splice). Synthetic data carries a random-walk total with nulls; the null-world and per-input negative controls run on the new input.

## A / B(2) / B(3) — population and denominators
- `look()` publishes `n_coin_hours` and `n_coin_hours_per_day` on every look (overall and regime arms).
- `table(..., scanned_only=True)` keeps coin-hours with a known regime label.
- `Study.sensitivity(name, b, primary)`: decision look at blocks 1 and 2 on scanned coin-hours; refuses below `SENS_MIN_DAYS = 20` or `SENS_MIN_COIN_HOURS = 2000`; reading `consistent` iff both blocks share the primary's sign and the block-1 intervals overlap. Run in the test phase only when not void; never changes `decisions`.
- `headline_population(quotes)` in the test entry: in-universe, serving snapshot quote, substituted close, unpriced, share, with the condition (ii) distinction in its label.
- Tests: headline sums; sensitivity per input reads consistent on the planted input; every regime arm carries the denominator; one scanned coin (days met, coin-hours short) REFUSES. **Mutation:** removing the coin-hour minimum makes that test FAIL. Study selftest 31/31.

## Judgement calls — attack these
1. **C: I dropped my "fewer than 50 rows" rule.** The direct ratio reads two endpoints; each must pass `feature_at`'s freshness test (row within 300 s, lag ≤ 300 s, non-null). Should a minimum row count between them stay?
2. **B: no near-zero floor at the extract.** It refuses only at zero shared symbols; a near-empty export is caught by the sensitivity's own minimum, per your amendment 2. A 1-symbol overlap passes the extract.
3. **The minimum values** 20 test days / 2,000 coin-hours, and the reading rule (sign on both blocks + block-1 interval overlap).
4. **The primary compared against** is the decision's block-1 spread look (`decide()`'s `looks[0]`).
5. **`serving_snapshot_quote` excludes substituted closes**; they are reported separately.
