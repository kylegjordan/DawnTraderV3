# R-OPENING-RANGE-DEJABREW-EDGE — plan-P6 rung-2/3 pricing: design, BEFORE anything runs

UTC 2026-12-14 · author CC-INFRA · reviewer Langston · row 19c (KD-237) · STEP 3 of 11

**Numbering, corrected.** This is **the remainder of plan-P6** (pre-audit Part 3 `:297`, "Build rung 2 and rung 3 on the same
fills and opportunity IDs …"). My P6 receipt (`step3_p6_20261213/P6_RECEIPT.md`, `851a416e2`) and my memory called this work
"P7". That was wrong: **plan-P7 = run the controls** (`:298`). The quote re-extraction that receipt covers is the
precondition AMD-4 names at its last sentence (`:282`), carried out under plan-P6. MISTAKE: wrong-object [R-OPENING-RANGE-DEJABREW-EDGE] — the fill pricing was labelled P7; it is plan-P6, and P7 is the controls.

**Results visible when this was written: none.** No rung-2 or rung-3 return has been computed. No holdout row is read or
priced by anything below — the AMD-3 pooled holdout (Dec 7-11) waits for P9.

**What I ask Langston to rule on:** §1-§9 as a whole, and the four open questions in §10, before I write or run the script.

---

## 0. Inputs, all already held

| object | where | what it is |
|---|---|---|
| frozen discovery longs | `step3_p4_20261213/p4_cover989.csv` (989 rows: xStock spot 444, xStock perp 371, crypto spot 128, crypto perp 46) | the opportunity IDs: (tbl, sym, date, signal_t) |
| 19a trade fields | `step3_p2_20261213/rerun2_trades.csv` (sha `9cf7bc7bb11a3788…`, = 19a byte for byte, P2 §5a) | hi, lo, entry, a_gross, b_status, b_gross per opportunity |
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

## 3. Decision instants — one per leg, per variant

Write X for the bar that decides a leg: entry → the signal bar L; A exit → entry bar + 9; B exit → the hit bar k, or o+89 at
expiry.

| variant | decision instant for bar X | applies to |
|---|---|---|
| **label-time** (19a-comparable) | label(X) | xStock spot (as P4 applied the frozen row `:232`, `p4_cover.py:34`) |
| **end of minute** | label(X) + 60 s | crypto spot, crypto perp, xStock perp (A-5.2's assumption) |
| **availability, MEASURED arm** | entry: t = first `visible_by` of bar L+1 (AMD-4). A exit: t + 10 min. B: see below | xStock spot, the 105 longs on the 29 warm dates |
| **availability, ASSUMED arm** | the same, with every "first `visible_by` of bar Y" replaced by label(Y) + 904.5 s (the measured per-date p50 first-arrival lag, AMD-4); sensitivity at label(Y) + 962.9 s (the largest measured decision lag, 1,022.9 s, less the 60 s to the next label) | xStock spot, the other 339 |

The label-time and end-of-minute rows keep the 10-minute A hold exactly: entry and A exit move together.

**Availability B (both arms).** The trader is in from t. The walk uses bars k with label(k) ≥ t (the bar containing t is
skipped: part of its range is before the entry). Bar k's stop/target test is made once, at D(k) = first `visible_by` of
bar k+1 (ASSUMED: label(k+1) + lag), on bar k read **as-of D(k)** — its latest revision with `visible_by ≤ D(k)`,
inclusive (AMD-4). The exit is the first D(k) at which a test hits, or the expiry at o+90 (content time) if that comes
first. ASSUMED reads final bars: nothing in that arm can be read as-of (AMD-4; the column first exists 2026-10-14). The
signal, range high and range low are re-read as-of t for the MEASURED arm and must equal the final record (P5 found
105/105); a mismatch is reported per cell, not silently used.

Variants are reported side by side and never pooled. The MEASURED and ASSUMED arms are never pooled (AMD-4).

## 4. The quote lookup

For a leg with decision instant d, on product (table, symbol), with offset O (Part 2 `:228`: xStock spot 900, crypto spot 0,
crypto perp −10, xStock perp per symbol AAPLX −50, GOOGLX −20, NVDAX −10, QQQX −30, SPYX −30, TSLAX −20):

1. Candidate quotes: same table and symbol only (a perp never fills spot, nor the reverse), **`bid > 0 AND ask > 0`**
   (Langston condition 1; the rows this rejects are **counted and printed per group** — at least one is expected,
   `xstock_perp_ticker_snap` 2026-05-20 PF_AAPLXUSD 13:51:19.171Z, bid 0, ask 302).
2. Content time = `captured_at` − O. The fill is the **first** candidate with content time in **[d, d + 10 s]**, both
   ends inclusive (as `p4_cover.py:60-62`).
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

## 6. Residual gate, bands, and returns

- **Residual gate (`:230`).** A symbol whose residual exceeds 1.0 bps has its trades reported uncovered. The script reads
  `resid_bps.txt` and applies it: the primary uses `resid@ownfit` (worst 0.64 bps, SPCX/USD), the sensitivity arm
  `resid@class` (worst 0.90 bps, PF_SPYXUSD). **It binds nothing today** in either; the script prints the per-symbol
  value beside the trades anyway.
- **Bands (`:240`).** Each trade takes the band of the quote objects it reads, from the label(s) on its (table, symbol,
  date) rows joined to `completeness_basis`: **hot** (a hot key) · **proven** (`source-count-matched`) ·
  **unverified-legacy** · **gate-deployed-unrecorded** (#1195). If a key reads more than one object, the worst band wins.
  The primary population is hot + proven; the other two are separate bands, never pooled into it.
- **Rung 2 gross** = bid_exit / ask_entry − 1.
- **Rung 3 net** = rung-2 gross − 2 × fee per side, the 19a formula (kd179 `:153-154`), fees as 19a holds them (`:27-31`):
  crypto spot 0.80% (#1010; provenance still open on #1011, and the read-out says so), xStock spot 0.10% taker (the
  conservative arm — the −0.02% maker rebate is not counted), crypto perp and xStock perp 0.05% (Kraken's published taker,
  external, **NOT RE-READ**). Each trade also carries its break-even fee (gross / 2), which is what a "fee-blocked"
  verdict names.

## 7. Exit fills are priced at the decision instant, not at the level

A B stop or target exit sells at the **bid of the first quote in [d, d + 10 s]** after the bar that crossed the level —
the frozen fill rule, applied to the exit. It is not a resting stop order filled at the level; simulating one would be a
Part 2 change, and I am not proposing it. The read-out says that a stop exit can fill beyond its level.

## 8. What the script writes, and what the receipt reports

- `p6b_trades.csv` — one row per opportunity × variant × arm: ids, band, decision instants, the fill quotes' `captured_at`,
  ask and bid, gaps, covered flags, refusal class per leg, rung-2 gross, rung-3 net, break-even fee.
- `p6b_summary.txt` — per group × variant × arm × band: n, covered, uncovered by cause (window, extraction, residual), the
  cadence/gap/no-quote split, the rejected zero-side rows, and the control result.
- The **receipt reports coverage, refusals and the control**. Returns sit in the file; **I narrate none until P7's controls
  have passed** (`:298`).

## 9. Run plan

Staging, under `/home/deploy/ic19c_p6b/`, one Python process, reading the objects in §0 by path, every input's sha256
printed first. Nothing is written to any database; the app is not touched. The committed copy of the script is the one
that runs (its blob printed). Removed at row close with `ic19c_p6` and `ic19c_keep`.

## 10. Four questions for Langston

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
