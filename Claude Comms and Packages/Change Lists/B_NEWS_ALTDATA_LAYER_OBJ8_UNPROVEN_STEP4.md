# B-NEWS-ALTDATA-LAYER (row 124c) objective 8 — Step 4 change list: the unproven-objects ruling folded (L1, L2, both-ways legs)

**(i) DECLARED CHANGE-CLASS:** `architecture` (scope header).
**(ii) DOC SET:** SCOPE present · PRE_AUDIT present (objective 8) · study record present (§2.4 added in this commit) · COMPLETION_REPORT, BATCH_CATALOG, PHASE_HISTORY, SYSTEM_MANUAL, SYSTEM_IMPACT_MAP absent (Step 10/11; offline scripts).
**(iii) STEP-2 REFERENCE:** `Scope Files/B_NEWS_ALTDATA_LAYER_PRE_AUDIT.md` objective 8; this change is your ruling 1586439733205143574 (disposition: fold into the work in hand). Builds on the ruling A/B/C diff under review at `6ef1b1bb6`.

**Not run on real data.** No download, no deploy, no database write; one `dt-sql` read of the manifest (output committed).

## The finding that sizes it (study record §2.4) — please check
Every unproven object is May-August. `split_days` puts train at 05-16 → 09-05, validation 09-06 → 10-31, test 11-01 → 12-27 for a 12-28 cutoff (validation starts in September for any cutoff from 12-18). **So the unproven objects reach only train** (frozen bounds via which hours carry a row, sigma_d, placebo MDG, train looks/baselines, drop-one model); **no decision leg reads a May-August quote.** The registered consequence of a flag is built on that.

## L1 — `scripts/analysis/s124c-warm-filter.py` (your preferred check)
Same streaming pass; every snap row and every crypto scan row is kept as an epoch in `array('d')` per symbol; after the pass, per (symbol, UTC day): modal interval (whole s), modal share (±10%), intervals binned by `round(iv/modal)` into 1, 2, 3, 4, 5+, longest gap, head/tail gap; rolled up per day (`excess_multiple_share`, gap p50/p90, modal-share p10/p50). Cross-midnight intervals dropped (daily and monthly objects measured alike). Written to `OUT.csv.intervals.json`; path + sha256 go into the per-object `.done` record. Selftest 4/4: a dropped row = one 2×, a lost 5-row chunk = one 6× (60 s), a cut tail = tail gap 100 s, a next-day row joins no interval.

## L2 — `scripts/analysis/s124c-quotes-extract.py`
`load_bars` also returns `move = |close_last / close_first − 1|` per (hour, coin) over bars beginning in [hour−1h, hour). Per-month cutpoints at 1/3 and 2/3 (ties low). In the hour loop each in-universe coin-hour adds to (month, tertile), (month, all), (day, tertile): real / substituted / unpriced counts, regime unknown, snapshot and scan serving ages. Sidecar `loss_by_move_tertile` gives shares and age p50/p90. Selftest 29/29 (two new: cells sum to the month and equal `per_month_real_share`; helper cutpoints/assignment/shares/ages).

## Both-ways legs — `scripts/analysis/s124c-macro-retest.py`
`decide()` adds `spread_observed_only`: test spread blocks 1 and 2 and validation with `exclude_sub=True`. **Reported only; the decision is unchanged.** New selftest check: three looks per decided input, right splits, results present.

## Registration (study record §2.4): band = above the largest proven-day value; month FLAGGED when binomial(n_days, p0 = 1/(n_proven+1)) upper tail < 0.01; >20% degraded days (modal-share p10 < 0.5) ⇒ L1 blind for that month; flag ⇒ publish, and recompute sigma_d / placebo MDG / train looks on unflagged train months, both versions.

## Judgement calls — attack these
1. **Should the spread and validation legs DECIDE on the worse of all / observed-only, as the absolute leg does?** I left them report-only: changing a decision rule is yours.
2. The band rule (proven max + binomial 0.01 per month per statistic, ~8 statistics × 4 months × 2 stores, so about 0.6 chance flags expected; a flag only adds published sensitivities).
3. The consequence: since no decision leg reads May-August, I re-run train-derived quantities, not the primary.
4. Move = last close / first close within the hour (from the bars the filter keeps), not high-low range.
5. Modal-share 0.5 / 20% degraded thresholds for L1's precondition.
