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
