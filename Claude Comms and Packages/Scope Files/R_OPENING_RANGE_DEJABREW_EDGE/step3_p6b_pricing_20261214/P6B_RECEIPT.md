# R-OPENING-RANGE-DEJABREW-EDGE — plan-P6 remainder (pricing) — RUN RECEIPT

> Row 19c, KD-237. STEP 3 of 11. Coverage, refusals and controls only. **No returns are stated here and none will be until P7 (controls) passes** (PRICING_NOTES r3).
> Design: `PRICING_NOTES.md` r3 at `77da67f1f` (Langston PROCEED `1581835658492780696`). Script: `p6b_price.py` at `996a226b1`.
> Run output: `p6b_summary.txt` (this folder) — byte-identical to the run's stdout log on staging (both sha256 `ec374afd…5c53b`, 19,907 B).
> NOT RE-READ: every count below is quoted from the run's own summary; none was routed to a fresh reader. Langston is the second pass.

## 1. What ran, where, on what

| item | value |
|---|---|
| host / user | staging `188.245.193.8`, as `deploy`, `/home/deploy/ic19c_p6b/` |
| time | 2026-12-14 03:03:14Z → 03:03:46Z (32 s wall, max RSS 705 MB, rc 0) |
| script | git blob `78d23005d653286dbedf4ca5179ba71b7517cf4c` = the blob at `996a226b1`; `git hash-object` on the staging copy returned the same blob; sha256 `2965b1ce…023c4`, 43,437 B (summary line 2) |
| inputs | every committed input copied from `HEAD` by `git cat-file blob` and hashed in the summary, lines 4–21 |
| uncommitted inputs | kd179 bar files (`/home/deploy/kd179/*`, summary lines 16, 18–21) and the merged quote file `/home/deploy/ic19c_keep/quotes_merged.csv.gz` (content sha256 `2603a07e…b629`, = the P6 receipt's file; line 15) |
| outputs | `out/p6b_summary.txt` (committed here), `out/p6b_trades.csv` sha256 `4260ea3f…aff`, 1,573,531 B (line 205) |
| EXPECT checks | **0 mismatches** (line 206). The script exits 3 on any mismatch; it exited 0. |

`p6b_trades.csv` is **not committed in this receipt**: it holds the return columns. It stays on staging at the path above with its hash recorded, and is committed with the P7 receipt. It is reproducible from the committed script and inputs plus the two uncommitted staging inputs named above.

## 2. Population (S0)

- 989 trades: xStock spot 444 · xStock perp 371 · crypto spot 128 · crypto perp 46 (line 25).
- Bar basis from 19a: source-count-matched 830 · live-table 159 (line 26).
- Quote keys: 867 archive + 122 hot = 989, disjoint, equal to the cover989 keys (lines 27–29).

## 3. Controls (S2) — both had to pass before anything was priced

| control | expected | got | line |
|---|---|---|---|
| C1 re-walk reproduces rerun2 (signal_t, entry, hi, lo, a_gross, b_status, b_gross), string-equal | 0 mismatches | 0 | 37 |
| 19a b_status over the 989 | stop 199 / target 200 / expiry 590 | same | 38 |
| C2 no crossing bar in [entry bar, exit bar) for stop/target trades | 0 | 0 | 39 |
| expiry trades with a missing o+89 bar | — | 0 | 40 |

Bar load: 0 rows dropped for an unexpected exchange; 544,653 rows outside the 989 keys not loaded; 0 duplicate minutes inside the keys (lines 32–34).

## 4. Quote surface (S4, S5, S6)

- Spans reconstructed from the P4 and P6 records: 18 products, 1,386 spans, 989 merged intervals; 0 p4 archive keys without a covering object; 0 p6 keys whose object is missing (lines 56–59).
- Merged rows read 2,320,283 = the P6 receipt; **0 quote rows outside the spans** (lines 62–64).
- Zero-side rejects: 1 — PF_AAPLXUSD 2026-05-20 13:51:19.171Z, bid 0 — equal to Langston's census (lines 66–68).
- Locked/crossed (bid ≥ ask), xStock spot only: 534 locked / 483 crossed, equal to the census; worst TSLA/USD 2026-06-11 14:05:17.806Z, 8.83 bps (lines 69–78). These are not candidates.
- 0 products needed re-sorting (line 79).
- Median gap between candidates, by group: xStock spot 1.064 s · xStock perp 4.000 s · crypto spot 4.652 s · crypto perp 10.154 s; per-symbol medians at lines 81–84. The refusal class threshold is 2× these.
- Residual gate (> 1.0 bps ⇒ uncovered): every product ≤ 0.90 bps at the class offset and ≤ 0.64 bps at its own fit; **0 gate failures** (lines 87–104, 147).

## 5. P4 cross-check

The P4 coverage rule re-run on the merged file: 0 decision-instant mismatches, 0 covered-flag mismatches against cover989, 0 gap mismatches on covered legs, 0 gap differences on uncovered legs (lines 107–110).

## 6. Availability (S3)

**MEASURED arm** (29 warm dates, 105 xStock spot longs; line 113, 130):
- revisions 239,570 rows, 0 rejected, 0 duplicates (line 114);
- 0 refusals; as-of-t re-read of signal, hi and lo equal to final for 105 of 105; 0 non-monotone D(k) steps (lines 131–133);
- C-6: 3,227 tested walk bars; 0 as-of revisions differing from final; 0 as-of bars differing from final; 0 exits that would move on final bars (line 136);
- the walk's exit-type counts differ from 19a's for the same trades, and 13 of 19a's stop/target exit bars are not tested by the walk (target 12, stop 1; lines 134–135). That is the availability rule doing what it was designed to do — the walk ends at E = label(o+89)+60 and tests only bars visible by then — not a defect. Counts only; no outcome is read from it here.

**ASSUMED arm** (339 longs on the other dates; lines 117–125, 138–140):
- reach, all 444 xStock spot longs: at the p50 lag 904.5 s, 19 trades have ≤ 5 reachable bars and 6 have none; at the 986 s bound, 26 and 9 (EXPECTs met);
- 19a stop/target exit bars not tested: p50 target 27 / stop 27; 986 s target 27 / stop 28.

## 7. Coverage (counts only)

- Trade rows 2,587 = 989 × variants × arms (line 143; per-cell rows line 144).
- **Legs: 7,761 = 2,587 × 3 (entry, rule-A exit, rule-B exit). Covered 7,731; uncovered 30** (line 145). 0 legs outside the extraction; 0 residual failures (lines 146–147). 0 refusals in any cell; every uncovered leg is a window miss.
- Reconciling the per-cell table (lines 148–202): its leg-class columns count **per pair**, and the entry leg belongs to both pair A and pair B, so an uncovered entry leg appears in both cells. Summing those columns gives 44 = 30 unique legs + 14 entry legs counted twice. Recount from the trades file by leg (status columns only, read 2026-12-14): 30 uncovered, of which 14 entry, 7 rule-A exit, 9 rule-B exit (A cells 14 + 7 = 21, B cells 14 + 9 = 23, 21 + 23 = 44).

Uncovered legs by group (unique legs):

| group · variant · arm | entry | A exit | B exit | class | band |
|---|---|---|---|---|---|
| xStock spot · label · primary | 1 | 0 | 0 | gap | unverified-legacy |
| xStock spot · avail · ASSUMED_p50 | 1 | 0 | 0 | gap | source-count-matched |
| xStock spot · end, MEASURED, ASSUMED_986 | 0 | 0 | 0 | — | — |
| xStock perp · end · primary | 3 | 1 | 1 | 4 no quote, 1 gap | unverified-legacy |
| xStock perp · end · sens_m10 | 2 | 1 | 2 | 4 no quote, 1 gap | unverified-legacy |
| crypto spot · end · primary | 4 | 5 | 4 | gap | 10 unverified-legacy, 3 source-count-matched |
| crypto perp · end · primary | 3 | 0 | 2 | cadence | 2 hot, 3 source-count-matched |

Displaced legs (first in-window quote under the zero-side filter alone was locked or crossed, so a later candidate was used): 7 across all rows (line 203).

## 8. What this receipt does not establish

- **No return, rung or break-even figure.** They exist in `p6b_trades.csv` and are read only after P7.
- Perp rung 3 stays PROVISIONAL (PRICING_NOTES r3).
- The MEASURED arm covers 29 warm dates only; the ASSUMED arms rest on two lag figures, not on measured visibility.
- Bands are carried per leg exactly as the design sets them (worst wins); this receipt reports them and does not grade them.

## 9. Next

Langston reviews this receipt. On PROCEED: P7 (controls), then P11, P8, P10, P9, P12, P13.
Carried housekeeping: the P6 receipt's b75 cite `:30-35` becomes `~30-37` at its next touch; at row close remove `/home/deploy/ic19c_p6`, `ic19c_keep` and `ic19c_p6b` on staging.
