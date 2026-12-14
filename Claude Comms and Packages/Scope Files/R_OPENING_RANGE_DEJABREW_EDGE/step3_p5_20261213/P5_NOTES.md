# R-OPENING-RANGE-DEJABREW-EDGE — P5 working notes (row 19c, Step 3)

Owner Infra Claude. Written 2026-12-13. Holdout dates (Dec 7–11) appear here as clock/availability reads only — no
price path, signal or return is computed from them (AMD-3, pre-audit §F).

## 1. Does the P4 quote window cover availability-variant exits? (count; P6 fold-in)

Object: `step3_p2_20261213/rerun2_trades.csv`, xStock spot longs after the P4 filter (side 1; basis not
`unverified-legacy` / `gate-deployed-unrecorded`; not 2026-12-03) = **444**. k = signal_t − NY open in minutes
(open 13:30Z through 2026-11-01, 14:30Z from 2026-11-02; US DST rules hand-coded because the laptop Python has no
tzdata). Window end (`p4_window.py`) = signal + 100 min captured.

| exit kind | worst captured time | outside the window when | trades with k in that band |
|---|---|---|---|
| clock expiry (close of open+89) | open + 90 min + 900 s + 10 s = open + 105.2 min | k < 5.2 — impossible (k ≥ 15) | **0 of 444** |
| stop / target on bar L, availability variant | label L + 1,024 s + 900 s + 10 s; last bar ⇒ open + 121.2 min | k < 21.2 | **235 of 444** (k 15:86, 16:45, 17:35, 18:21, 19:19, 20:15, 21:14) |
| stop / target, label-time variant | label L + 900 s + 10 s ⇒ open + 104.2 min | k < 4.2 — impossible | **0 of 444** |

By the label-time path's B status, the 235 are 135 expiry, 46 stop, 54 target. The availability path enters later
and can resolve differently, so all 235 are exposed, not only the 100 stop/target ones. 235 is an **upper bound on
exposure, not a count of failures**: a trade is affected only if its availability-variant exit is a stop or target
on a bar labelled later than signal + 67.8 min. 1,024 s is the Dec 7–11 maximum decision lag
(`visible_perdate_traded.out`); the 29 ledger dates (warm archive) are not yet read and could exceed it — P6 uses
open + 125 min to leave room.

**DISPOSITION: folded into P6 (disposition 1).** Before any availability-variant exit is priced, re-extract those
235 keys' quotes over [signal + 100 min, open + 125 min] and refuse (never mid-fill) any exit still outside. The P4
receipt §5 carries the correction.

> ⚠️ **CORRECTION (appended 2026-12-13, P6 design).** This section counted only the signal + 100 min cut. **Both P4
> extractors also cut captured time at 16:00Z daily** (`step3_p4_20261213/p4_filter.py` drops `hm >= 16*60`;
> `hot_quotes_split.sql` reads `< 16:00:00`). On EST dates (from 2026-11-02, open 14:30Z) 16:00Z is open + 90 min, so
> the table's first and third rows are wrong there: a clock expiry needs open + 105.2 min and a label-time exit
> open + 104.2 min, both past 16:00Z. **PREVIOUSLY STATED: 235 of 444 xStock spot longs exposed; clock expiry 0 of 444.
> NOW: 304 of 444 xStock spot longs exposed (229 EDT by signal + 100, 75 EST by 16:00Z), and 93 more in the other three
> groups (xStock perp 64, crypto spot 14, crypto perp 15) — 397 of 989. REASON: the 16:00Z extractor cut was not in the
> count.** The 1,024 s bound is also superseded: the 29 ledger dates are read (§3), `dec_max` max 1,022.9 s (10-23),
> under it; open + 125 min stands. P6 key list and design: `step3_p6_20261213/P6_NOTES.md`.

## 2. Record correction — commit `50a553daf`

`50a553daf` carries the wrong commit message: it repeats `4e78eae24`'s subject ("P4 receipt (978/989 rung-2
covered) + P5 clock reads on visible_by"). What it actually adds:
- `visible_perdate_traded.sql` + `.out` — per-date availability on `visible_by`, Dec 7–11 hot holdout, the 8 traded
  symbols: `viol_nr` 0 on every date; every within-1 s pair is an exact tie; decision instant p50 963–965 s, p99
  994–1,009 s, max 1,018–1,024 s; header corrected from "every date the ledger holds" to the hot-table population.
- `late_revisions_dec08_dec11.sql` — the 149 (12-08) and 866 (12-11) all-revision ordering violations are 1,035
  batch re-certifications ~9–11 h after the session, all `payload_repeated_from_winner`, close and `payload_hash`
  identical to the revision they supersede (0 changed).
The file contents are correct; only the message is wrong. Not amended (pushed commit).

## 3. Warm-ledger read — the 29 discovery dates Oct 15–Dec 2, the 105 exact cells (AMD-4 evidence)

**Object.** `xstock_bar_revision_event` warm archive, restored ONE object at a time on staging by the B75 rehydrate
command (`p5w_job.sh`; `p5w_need.csv` = the 47 arrival-day objects 10-15..12-03 covering the 29 dates and their next
arrival day), each object checksum-proven (`p5w_out/objects.csv`: 47/47 rc 0, checksum yes, lines read = manifest
rows, 31,468,293 rows streamed), filtered by `p5w_filter.py` to the 8 traded xStock spot symbols and bar labels
open..open+90 min. **Population: 239,570 accepted revision rows** (0 rejected, 0 duplicate) — `p5w_out/revisions.csv.gz`,
sha256 of the uncompressed CSV `1bde772b…348508`. Analysis: `p5w_analyze.py revisions.csv objects.csv p5w_cells.csv out`
→ `p5w_out/summary.txt`, `perdate.csv`, `persym.csv`, `cells.csv`, `violations.csv`. Holdout dates are not in it.

**Coverage.** 29/29 dates FULL — every symbol present has all 91 bars. ANT/USD has no rows on the 21 dates before
11-19 in this window and has no cell on those dates. 11-27 (half-day session) is FULL; 11-26 had no session. **Not read:** a revision whose arrival day is later than the next arrival-day object (D+1; D+3 over a
weekend) — none can be seen here.

**The three clocks (BLOCKING-1).** On all 239,570 rows `arrived_at ≤ created_at ≤ visible_by`: created − arrived
0.13–49.0 s, visible − created 0.077–42.1 s, 0 negative either way. `arrived_at` is the app host clock; `created_at`
and `visible_by` are the database clock. **Everything below is computed on `visible_by`** — the reader's gate.

**How `visible_by` is written (BLOCKING-2, mechanism, cited).** `certify_xstock_bar_revision_events`
(`drizzle/migrations/2026-11-05-b-xstock-bar-availability-guard-wait.sql`): one `observed_at := clock_timestamp()`
taken after the singleton clock-guard row lock (`:53`), a regression against the prior call raises (`:60-62`), and the
UPDATE stamps that ONE `observed_at` on every revision id in the call (`:80-87`). ⇒ **Calls are time-ordered by
construction; revisions certified in the same call share an instant exactly.** ⛔ **Nothing in the writer requires a
bar's last revision to be certified before its successor's first** — a later call may re-certify an earlier bar.
So the order is a property of how revisions are batched into calls, not an enforced invariant, and it is measured:
- adjacent bar pairs (bar k last vs bar k+1 first): 18,990; **exact ties 13,895 (all revisions) / 14,045 (repeats
  excluded)**; every within-1 s pair is an exact tie (`within1s_nr` = `ties_nr` on every date); per-date p1 of
  (k+1 first − k last) = 0.0 s, p50 0.0–4.6 s.
- **violations (k+1 first visible BEFORE k's last), repeats excluded: 11** — NVDA 10-26 14:14 (−5.2 s), GOOGL 10-29
  13:45 (−1,897.6 s) and 14:09 (−490.4 s), SPCX 11-03 14:59 (−4.8 s), SPCX 11-06 14:39 (−9,466.6 s), NVDA 11-23 14:51
  (−6,452.5 s) and 15:00 (−5,911.5 s), ANT 11-25 14:35 (−9,641.7 s) and 14:39 (−9,401.6 s), TSLA 12-01 14:54 (−5.0 s),
  NVDA 12-02 14:44 (−5.5 s). All revisions: 290, of which 279 are `payload_repeated_from_winner` (270 on 11-30).
  Every row in `violations.csv`.
⇒ **The availability variant must READ AS-OF, never assume the order:** bar j is taken as its latest revision with
`visible_by ≤ t`. That read is observable at `t` by construction whatever the order, so the 11 violations cost nothing
but cannot be assumed away.

**Decision lag on `visible_by` (b)(i), per date over the 29 (`perdate.csv`).** Decision instant = first `visible_by`
of bar L+1, measured from bar L's label.
| figure | min | p50 of dates | max | sd (sample) | OLS slope s/calendar-day |
|---|---|---|---|---|---|
| dec p50 | 962.0 | 964.5 | 978.0 | 3.61 | −0.14 |
| dec p99 | 963.8 | 972.7 | 1,012.5 | 10.72 | −0.39 |
| dec max | 966.6 | 973.4 | 1,022.9 (10-23) | 11.6 | −0.38 |
| first-visible p50 | 902.1 | 904.5 | 918.0 | 3.59 | −0.14 |
EDT dates (open 13:30Z, n 11) dec p50 median 966.9; EST dates (14:30Z, n 18) 963.7. No date exceeds the Dec 7–11
maximum of 1,024 s used for the P6 window (§1). Per symbol: `persym.csv` (max 1,022.9 AAPL).

**What the first revision is worth (FINDING-4/5), per bar, `IS DISTINCT FROM`.** Close of a bar's first revision vs
its final: per-date p50 4.24–13.12 bps (median 6.71, sd 2.43, slope +0.11/day). On the 105 cells, signal bar: p50 16.73, p90 46.13, max 86.82 bps.

**The 105 cells (`cells.csv`).**
- **Control 105/105:** the final-revision rule reproduces the recorded signal bar and range high on every cell.
- **Availability variant** (every bar read as-of the first `visible_by` of the bar after it): **signal bar, range high
  and signal-bar close equal the final record on 105/105.** Decision instant 960.8–1,001.5 s after the signal bar's
  label, p50 964.0. One cell (SPCX 11-30 14:50) read a non-final revision (15:06:00Z, close 136.46); the
  final is its `payload_repeated_from_winner` re-certification at 12-01 01:34Z, same `payload_hash`.
- **Retired reading, shown because FINDING-5 asked:** taking every bar at its OWN first revision (not observable as a
  decision rule) moves the signal on 84 of 105 (42 earlier, 41 later, 1 loses it); its first-visible close crosses the
  recorded high on 8. That is why the first revision must never be read as the bar.

**What this settles for the plan.** On the 105 exact cells the availability variant and the label-time variant take
the SAME trade; they differ only in WHEN — the availability decision lands ~964 s after the signal bar's label (cell p50
964.0), while the label-time variant decides at the label itself (pre-audit `:232`), so it is ≈ 964 s later and the
entry price moves. That difference is priced in P6/P7 from quotes, never assumed.
The other 339 of the 444 xStock spot longs fall on dates with no warm ledger and stay **ASSUMED** at this
distribution, labelled so wherever graded (Langston (c)).
