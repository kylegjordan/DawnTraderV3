# R-OPENING-RANGE-DEJABREW-EDGE — plan-P6 rung-2/3 pricing: design, BEFORE anything runs

UTC 2026-12-14 · author CC-INFRA · reviewer Langston · row 19c (KD-237) · STEP 3 of 11

**Numbering, corrected.** This is **the remainder of plan-P6** (pre-audit Part 3 `:297`, "Build rung 2 and rung 3 on the same
fills and opportunity IDs …"). My P6 receipt (`step3_p6_20261213/P6_RECEIPT.md`, `851a416e2`) and my memory called this work
"P7". That was wrong: **plan-P7 = run the controls** (`:298`). The quote re-extraction that receipt covers is the
precondition AMD-4 names at its last sentence (`:282`), carried out under plan-P6. MISTAKE: wrong-object [R-OPENING-RANGE-DEJABREW-EDGE] — the fill pricing was labelled P7; it is plan-P6, and P7 is the controls.

**Results visible when this was written: none.** No rung-2 or rung-3 return has been computed. No holdout row is read or
priced by anything below — the AMD-3 pooled holdout (Dec 7-11) waits for P9.

**What I ask Langston to rule on:** §1-§9 as a whole, and the four open questions in §10, before I write or run the script.

**r2 (UTC 2026-12-14T00:39Z), after Langston's CHANGES-NEEDED `1581832129992728659`:** B-1 → pre-audit **19c-AMD-5** and the
§3 table (xStock spot priced at both instants; the 19a comparison uses label + 60 s). B-2 → §3 "the walk the availability arm
can reach". C-1 → §2 first-crossing control. C-2 → §3 bound 986 s. C-3 → §5 per-symbol cadence. C-4 → §6 band source and
side. C-5 → §6 perp fee provisional. C-6 → §3 as-of ≠ final count. §10 records his answers. Nothing else changed.

**r3 (UTC 2026-12-14T01:00Z), after Langston's PROCEED `1581835658492780696`:** FOLD-IN → §4 step 1 rejects a locked or
crossed book (`bid >= ask`) beside the zero-side filter, counts it per group and symbol, and reports how many legs it
displaced. Precision notes → §0 sha with its line-ending form; §4 step 2 citation `p4_cover.py:63-64` with the text;
§3 reach at the 986 s bound. I re-derived each of his figures before writing it here.

---

## 0. Inputs, all already held

| object | where | what it is |
|---|---|---|
| frozen discovery longs | `step3_p4_20261213/p4_cover989.csv` (989 rows: xStock spot 444, xStock perp 371, crypto spot 128, crypto perp 46) | the opportunity IDs: (tbl, sym, date, signal_t) |
| 19a trade fields | `step3_p2_20261213/rerun2_trades.csv` (sha `dde8ca405305ffb7…` = the committed blob, LF; `9cf7bc7bb11a3788…` = the staging copy, CRLF — P2 §5/§5a; = 19a byte for byte. The script prints each input's sha beside its line-ending form) | hi, lo, entry, a_gross, b_status, b_gross per opportunity |
| final 1-minute bars | staging `/home/deploy/kd179/` (`archive_bars.csv`, four `live_*.csv`) + committed `step3_p2_20261213/p2b_gap_bars.csv` | the bars 19a ran on (P2 §5a rebuild) |
| xStock spot revisions | `step3_p5_20261213/p5w_out/revisions.csv.gz` (8 symbols, labels open…open+90, the 29 warm dates) | as-of reads for the MEASURED availability arm |
| merged quotes | staging `/home/deploy/ic19c_keep/quotes_merged.csv.gz` (2,320,283 rows, content sha `2603a07e…bb629`) | every quote rung 2 may use |
| extraction spans | P4 window `[signal − 2 min, min(signal + 100, 16:00Z)]` (P6_NOTES §0) ∪ P6 `win_from…win_to` (`step3_p6_20261213/p6_keys.csv`); hot keys `step3_p4_20261213/hot_keys.csv` + P6 hot | where a lookup is allowed to look |
| object proof states | `step3_p4_20261213/p4_objects.csv`, `step3_p6_20261213/p6_objects.csv` (`completeness_basis`) | the band each trade falls in |
| residuals | `step2_reads_20261213/resid_bps.txt` | the 1.0 bps gate |

## 1. The trade rule is not touched

Every opportunity keeps 19a's rule exactly (kd179 script, blob `318c4e47…`): range = bars o…o+14; signal = first close
beyond it in o+15…o+59; entry bar = signal + 1 min; **A** exits at the close of entry bar + 9; **B** stop = range low,
target = 19a entry + risk, walk entry bar…o+89, both on one bar ⇒ stop, expiry at the close of o+89. Long only.
**Stop and target levels are 19a's in every variant** (see §10 Q2). Rung 2 changes **where a fill is priced**, never
**which bar decides**.

## 2. Re-walking the bars, and the control that proves the re-walk

`rerun2_trades.csv` has no B exit-bar time, and rung 2 needs it. So the pricing script re-walks the final bars on staging
with a copy of the 19a walk (kd179 script, the block from the range check through `b_gross`) that also records the exit
bar. Bars load in the same order as the P2 §5a rebuild (archive, gap file, four live pulls; first row wins).

**Positive instrument control (runs first; failure stops the script):** for all 989, the re-walk must reproduce
`rerun2_trades.csv`'s `signal_t`, `entry`, `hi`, `lo`, `a_gross`, `b_status`, `b_gross` exactly (string-equal after
the 19a formatting). Any mismatch exits non-zero and prints the key. It is a control that can fail: a wrong bar file, a
wrong load order or an off-by-one minute all change at least one of those fields.

**What that control cannot pin (Langston C-1):** `b_gross` is set by the LEVEL on a stop or target exit, not by the bar, so
the control is blind to the exit bar on the 399 of 989 stop/target trades (stop 199, target 200; expiry 590). A second
control covers them: for every stop/target trade, the re-walk's exit bar must be the **first** crossing bar — the count of
bars in [entry bar, exit bar) with low ≤ stop or high ≥ target must be 0. Any non-zero exits non-zero and prints the key.
The script also prints the exit-bar offset (exit bar − entry bar) distribution per group and `b_status`.

## 3. Decision instants — one per leg, per variant

Write X for the bar that decides a leg: entry → the signal bar L; A exit → entry bar + 9; B exit → the hit bar k, or o+89 at
expiry.

| variant | decision instant for bar X | applies to |
|---|---|---|
| **label (P4 instant)** — NOT 19a-comparable (AMD-5) | label(X) | xStock spot only, so P4's coverage (`p4_cover.py:34`) stays reproducible. It reads bar L's close before L closes; never graded as tradable |
| **end of minute (19a-matched)** | label(X) + 60 s | **all four groups**: xStock spot (AMD-5), crypto spot, crypto perp, xStock perp (A-5.2's assumption). 19a prices entry, A exit and B hit at label + 60 s, so **every comparison with 19a uses this row** |
| **availability, MEASURED arm** | entry: t = first `visible_by` of bar L+1 (AMD-4). A exit: t + 10 min. B: see below | xStock spot, the 105 longs on the 29 warm dates |
| **availability, ASSUMED arm** | the same, with every "first `visible_by` of bar Y" replaced by label(Y) + 904.5 s (the measured per-date p50 first-arrival lag, AMD-4); bound at label(Y) + **986 s** (AMD-4's implied backward maximum, 1,046 s after the signal bar's label, less the 60 s to the next label — Langston C-2). One bound, no resampling (§10 Q3) | xStock spot, the other 339 |

Both label rows keep the 10-minute A hold exactly: entry and A exit move together. The two xStock spot label rows are
reported side by side and never pooled (AMD-5).

**Availability B (both arms).** The trader is in from t. The walk uses bars k with label(k) ≥ t (the bar containing t is
skipped: part of its range is before the entry). Bar k's stop/target test is made once, at D(k) = first `visible_by` of
bar k+1 (ASSUMED: label(k+1) + lag), on bar k read **as-of D(k)** — its latest revision with `visible_by ≤ D(k)`,
inclusive (AMD-4). The exit is the first D(k) at which a test hits, or the expiry at o+90 (content time) if that comes
first. ASSUMED reads final bars: nothing in that arm can be read as-of (AMD-4; the column first exists 2026-10-14). The
signal, range high and range low are re-read as-of t for the MEASURED arm and must equal the final record (P5 found
105/105); a mismatch is reported per cell, not silently used.

**The walk the availability arm can reach (Langston B-2).** The expiry is a clock instant, E = label(o+89) + 60 s (19a's
expiry price instant). A bar can only trigger an exit if its test instant D(k) ≤ E. With the p50 lag that confines the
walk to **k in [L+17, o+73]** — first: label(k) ≥ label(L+1) + 904.5 s ⇒ k ≥ L+17; last: label(k+1) + 904.5 s ≤ E ⇒
k ≤ o+73 — so **57 − (L − o) bars, clipped at 0**, against 19a's 89 − (L − o). Pinned convention: both ends as written
(D(k) ≤ E inclusive). My reproduction over the 444 xStock spot longs at the p50 (`rerun2_trades.csv`, open 13:30Z before
2026-11-02 and 14:30Z from it): signal offset 15-58, median 21; mean 19a walk 64.0 bars, mean reachable 32.0; **19 trades
with ≤ 5 reachable bars, 6 with none.** Langston's 17 and 1 are the same population under k ≤ o+74; the difference is the
±1 he named, and the convention above is the one the script uses. The MEASURED arm uses each bar's actual `visible_by`, so
its reach is per trade, from data. **The receipt reports, per arm:** the count of trades whose 19a exit bar is unreachable
(19a exit bar > the last reachable bar), and the `b_status` composition beside 19a's for the same trades (19a, all 444
xStock spot longs: expiry 295 / target 78 / stop 71). A trade with no reachable bar exits at E.
**At the 986 s bound** the same rule gives **k in [L+18, o+72], 55 − (L − o) bars**: over the same 444, **26 trades with
≤ 5 reachable bars, 9 with none** (Langston's figures, re-derived). The receipt reports the bound beside the p50, since
"per arm" alone would not reach it (the bound is a sub-variant of ASSUMED).

**As-of ≠ final (Langston C-6).** For the MEASURED arm the receipt counts the walk bars whose as-of revision at D(k)
differs from the final revision (any of open, high, low, close), and the trades whose exit bar would move if the same walk
were run on final bars (the script runs both and compares). This is the count behind §10 Q4.

Variants are reported side by side and never pooled. The MEASURED and ASSUMED arms are never pooled (AMD-4).

## 4. The quote lookup

For a leg with decision instant d, on product (table, symbol), with offset O (Part 2 `:228`: xStock spot 900, crypto spot 0,
crypto perp −10, xStock perp per symbol AAPLX −50, GOOGLX −20, NVDAX −10, QQQX −30, SPYX −30, TSLAX −20):

1. Candidate quotes: same table and symbol only (a perp never fills spot, nor the reverse), **`bid > 0 AND ask > 0`**
   (Langston condition 1; the rows this rejects are **counted and printed per group** — at least one is expected,
   `xstock_perp_ticker_snap` 2026-05-20 PF_AAPLXUSD 13:51:19.171Z, bid 0, ask 302 — Langston's census: exactly that 1 row),
   **AND `bid < ask`** (Langston r2 FOLD-IN): a locked or crossed book cannot be transacted at, and since entry takes the
   ask and every exit the bid, a crossed quote would flatter both legs the same way. His census of the merged file:
   **1,017 `xstock_spot_ticker_snap` rows with bid ≥ ask** (534 locked, 483 crossed, worst 8.83 bps, TSLA/USD 2026-06-11
   14:05:17.806Z), across 7 of 8 symbols; 0 in the other three tables. The script re-counts them per group and symbol
   (that count is this check's positive control) and reports **how many legs' first in-window quote, under the zero-side
   filter alone, was locked or crossed** — the fills this rule displaced. A measured zero discharges the concern.
2. Content time = `captured_at` − O. The fill is the **first** candidate with content time in **[d, d + 10 s]**, both
   ends inclusive (as `p4_cover.py:63` `if t >= lo` and `:64` `nxt <= hi`; `:60` builds `lo`/`hi`).
3. Entry fills at that quote's **ask**; every exit at its **bid**.
4. No candidate in the window ⇒ the leg is **uncovered**; the deciding quantity is logged: seconds from d to the first
   candidate after it, or "no quote".
5. **Extraction guard:** if [d + O, d + O + 10 s] is not wholly inside the extracted span for that (table, symbol, date),
   the leg is refused as **outside extraction**, counted separately (AMD-4's last sentence). Expected 0.

**Sensitivity arm:** xStock perp with O = −10 s for all six symbols, same steps. Shown beside the primary, never pooled,
never graded (`:229`).

A trade is covered only if its entry and its exit are both covered. An uncovered trade is counted, never mid-filled.

## 5. Why a leg was refused — cadence or gap (Langston condition 3)

For each refused leg: span = (content time of the first candidate ≥ d) − (content time of the last candidate ≤ d). The
group's cadence is the median gap between consecutive candidates in the merged file, per group, measured over that
group's keys only (the same population the fills draw from). **Cadence-driven** if span ≤ 2 × the group's median;
**gap-driven** otherwise; **"no quote"** if either side has no candidate inside the extracted span. All three counts are
printed per group, variant and arm. (P6's crypto perp read, OK 0 / HOLES 15 at ~10.1 s cadence, is the case this
separates: a 10 s window on a 10.1 s feed misses by cadence, not by a hole.)

**Per symbol too (Langston C-3).** The script also takes the median gap per (group, symbol), prints it beside the group
median, classifies each refused leg against both, and prints the count where the two classifications disagree. The gap
census is computed **after** both filters of §4 step 1 (`bid > 0 AND ask > 0 AND bid < ask`) — the same candidates the fills draw from — and
the code says so at the point it computes it.

## 6. Residual gate, bands, and returns

- **Residual gate (`:230`).** A symbol whose residual exceeds 1.0 bps has its trades reported uncovered. The script reads
  `resid_bps.txt` and applies it: the primary uses `resid@ownfit` (worst 0.64 bps, SPCX/USD), the sensitivity arm
  `resid@class` (worst 0.90 bps, PF_SPYXUSD). **It binds nothing today** in either; the script prints the per-symbol
  value beside the trades anyway.
- **Bands (`:240`).** Each trade takes the band of the quote objects it reads: **hot** (a hot key) · **proven**
  (`source-count-matched`) · **unverified-legacy** · **gate-deployed-unrecorded** (#1195). If a key reads more than one
  object, the worst band wins. The primary population is hot + proven; the other two are separate bands, never pooled
  into it. **Source (Langston C-4):** the band comes from `p4_objects.csv` ∪ `p6_objects.csv` — the objects whose
  extraction windows cover the (table, symbol, date) key and the leg's instant — **never from the merged file's label
  column**: `p6_merge.py:39` builds the compared value without the label and `:43` tests only that and `:49` keeps the first source's row, so a
  same-key row from a second object carries the first object's label. **Side:** these are **quote-side** bands. The trade
  rows also carry a **bar-side** `basis` from 19a (in the 989: 830 `source-count-matched`, 159 `live-table`; 169 of the
  latter over all 1,011 longs, ten of them on the excluded Dec 3). The two are reported in separate columns and never
  merged into one band.
- **Rung 2 gross** = bid_exit / ask_entry − 1.
- **Rung 3 net** = rung-2 gross − 2 × fee per side, the 19a formula (kd179 `:153-154`), fees as 19a holds them (`:27-31`):
  crypto spot 0.80% (#1010; provenance still open on #1011, and the read-out says so), xStock spot 0.10% taker (the
  conservative arm — the −0.02% maker rebate is not counted), crypto perp and xStock perp 0.05% (Kraken's published taker,
  external, **NOT RE-READ**). Each trade also carries its break-even fee (gross / 2), which is what a "fee-blocked"
  verdict names. **Perp rung-3 cells are labelled PROVISIONAL (Langston C-5)** in the script output and in any read-out
  until Kraken's futures fee schedule is re-read and cited with its URL and retrieval date; that re-read happens before
  any rung-3 perp number is narrated.

## 7. Exit fills are priced at the decision instant, not at the level

A B stop or target exit sells at the **bid of the first quote in [d, d + 10 s]** after the bar that crossed the level —
the frozen fill rule, applied to the exit. It is not a resting stop order filled at the level; simulating one would be a
Part 2 change, and I am not proposing it. The read-out says that a stop exit can fill beyond its level.

## 8. What the script writes, and what the receipt reports

- `p6b_trades.csv` — one row per opportunity × variant × arm: ids, band, decision instants, the fill quotes' `captured_at`,
  ask and bid, gaps, covered flags, refusal class per leg, rung-2 gross, rung-3 net, break-even fee.
- `p6b_summary.txt` — per group × variant × arm × band: n, covered, uncovered by cause (window, extraction, residual), the
  cadence/gap/no-quote split (group and per-symbol, with the disagreement count), the rejected zero-side and
  locked/crossed rows and the displaced-fill count, both §2
  controls with the exit-offset distribution, the §3 reach report (unreachable exits and `b_status` beside 19a's, per arm)
  and the as-of ≠ final counts.
- The **receipt reports coverage, refusals and the control**. Returns sit in the file; **I narrate none until P7's controls
  have passed** (`:298`).

## 9. Run plan

Staging, under `/home/deploy/ic19c_p6b/`, one Python process, reading the objects in §0 by path, every input's sha256
printed first. Nothing is written to any database; the app is not touched. The committed copy of the script is the one
that runs (its blob printed). Removed at row close with `ic19c_p6` and `ic19c_keep`.

## 10. Four questions for Langston — and his answers (`1581832129992728659`)

**Q1: not as proposed** — the label row is 60 s early against 19a on all three legs (B-1); now AMD-5, both columns priced,
the 19a comparison on label + 60 s. **Q2: yes**, 19a's levels. **Q3: p50 plus one bound, no resampling** — the bound is
986 s (C-2). **Q4: yes**, one test per bar at D(k), with C-6's count reported. My original questions follow unchanged.

1. **xStock spot label-time sits 60 s before the others.** As P4 applied the frozen row, xStock spot decides at label(X)
   while the other classes decide at label(X) + 60 s. Both keep the 10-minute A hold, so the hold is equal; only the
   instant differs. I propose keeping it as frozen and P4-accepted. Moving it is a Part 2 change.
2. **Availability B keeps 19a's levels.** I keep stop = range low and target = 19a entry + risk, so the opportunity is the
   same and only the timing moves. The alternative — target from the availability fill price — changes the trade
   definition and puts a rung-2 price into the rule. I propose the first.
3. **"Graded at the measured lag distribution" (AMD-4, ASSUMED arm).** I propose: primary at the per-date p50 (904.5 s),
   with a bound at the largest measured (962.9 s past the next label). Resampling each bar's lag from the measured per-bar
   distribution is possible if you read AMD-4 as requiring it.
4. **One test per bar, at D(k).** In the MEASURED arm each bar is tested once, at the moment the next bar first becomes
   visible, as-of then. A later revision of an earlier bar is not re-tested. That matches how a trader checking bar by bar
   would act, and keeps the rule one pass.
