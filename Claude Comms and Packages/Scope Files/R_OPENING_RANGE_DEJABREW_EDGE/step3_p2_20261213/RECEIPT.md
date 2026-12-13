# R-OPENING-RANGE-DEJABREW-EDGE (row 19c) — Step 3, plan item P2 receipt

Author CC-INFRA, 2026-12-13. Plan item P2 (pre-audit Part 3): reproduce the 19a archive bars `cb868ed8…` and basis `d3b3b920…`; a mismatch stops the study.

## 1. Result: PASS on both hashes, re-derived twice

| object | expected (19a `RESULTS.md`) | ANALYST pull (`1581699749763874957`) | CC-INFRA re-read on staging `/home/deploy/kd179/` |
|---|---|---|---|
| `archive_bars.csv` (712,417 rows + header) | `cb868ed8d20369a80212367616a1664eff1496e43c0d1a61f67686edca14bbf9` | same | same |
| `basis.csv`, CRLF form (117 objects) | `d3b3b92070c8d38e7ce2c120b80d01d0f96fa4bac25dfcd817a4cbedc4a34fce` | same; LF form `75e1bf97…` = the git blob | same |

Live-table pull by ANALYST, `interval_begin < 2026-12-12`, `dt-sql --csv` (LF): xstock_spot 73,236 rows `eceed082…`; xstock_perp 67,500 `e3148603…`; crypto_spot 21,611 `96a6d3ae…`; crypto_perp 15,750 `1d118968…`. Re-hashed by CC-INFRA on staging: all four equal.
The 19a live-table hashes (`a78f303d…`, `f2ae1e9b…`, `f805e263…`, `bc2313fe…`) are of Nov 1 – Dec 3 pulls and are **not** expected to reproduce from a pull through Dec 11; section 2 is the check that replaces them.

## 2. Control: the 19a trade list re-derived from today's bars

The unchanged 19a script (`scripts/analysis/kd179_bt1_wide_opening_range_backtest.py`, blob sha256 `318c4e47…` LF, read from `origin/migration/aws-supabase`) was run on staging over today's archive + live pulls with `--basis basis.csv`. Output `rerun_trades.csv` (this folder), 2,391 product-sessions, sha256 `b7796533…` as written on staging (CRLF, the csv writer's default); the committed blob is LF, `5b7ed7e9…`. Compared field by field with the committed 19a `trades.csv` (blob, CRLF form `8822f940…` = `RESULTS.md`), keyed on (table, symbol, date): `diff_trades.py`, output `diff_result.txt`.

- **2,367 of 2,391 product-sessions are identical in every field.**
- **16 differ, all crypto perp, Nov 3 – Nov 12, basis `live-table`:** today they read `data_gap`, because hot retention moved crypto_perp Nov 3–12 out of the live table after Dec 3 and the 19a archive pass stopped at Nov 2. ~~so those bars are in neither source today~~ — **WRONG, corrected in §5: warm archive objects hold every one of those days, and all 16 re-derive identically from them.**
- **8 differ, all on Dec 3** (6 xStock perp, 2 crypto perp): Dec 3 was still under revision when 19a ran and is outside the discovery window (A-2). Expected.

So every discovery session outside the crypto-perp gap reproduces exactly from bars held today. That is a positive control on the pull, the basis file and the script together: had any of the three drifted, sessions outside the gap would differ.

## 3. The gap, sized against the frozen population

The frozen discovery population is **989 verified longs through 12-02** (pre-audit A-1 and §F; 1,011 long events in 19a, less 12 unverified bases — 10 `unverified-legacy`, 2 `gate-deployed-unrecorded` — less 10 on Dec 3). By group: xStock spot 444, xStock perp 371, crypto spot 128, crypto perp 46.

**8 of the 989 (all crypto perp, 8 of 46) sit in the gap**, basis `live-table`, on 5 mornings:
PF_ETHUSD 11-04, 11-09, 11-10, 11-11 · PF_XBTUSD 11-04, 11-06, 11-09, 11-10.

~~Their rung-1 (mid-marked bar) figures exist today only as recorded in the committed 19a `trades.csv`; they cannot be re-derived from bars.~~ **Superseded by §5: they re-derive from warm archive bars, identical in every field.** Their rung-2/3 inputs (crypto perp ticker bid/ask) are expected in the warm ticker archive (08-18 → 11-13, `step2_reads_20261213/warm_archive.csv`) — to be confirmed at P4, where a missing object counts as uncovered.

The content-offset fit and test windows (11-17 → 12-02) do not touch the gap.

## 4. Proposed disposition — ~~WITHDRAWN~~ (§5: no gap exists, so no coverage note is owed)

The freeze is registered (19c-FREEZE-1, 2026-12-13T15:35:21Z), so any change is an appended amendment. Proposed **19c-AMD-2 (coverage note, no population change):**
- the 8 stay in the 989 and are scored at every rung like the rest;
- crypto perp is reported twice: all 46, and the 38 whose rung 1 re-derives from bars today, with the 8 named as "rung 1 from the recorded 19a list, not re-derivable from bars";
- if P4 finds their ticker objects missing or incomplete, they are "uncovered" at rungs 2/3 under the existing P4 rule;
- no other group is affected.

Results visible when this was written: none beyond what §F already lists — no rung-2 or rung-3 return exists for any symbol, and no holdout outcome has been computed. The gap was found by a date census and a re-run of the discovery script; neither reads a holdout date's outcome.

## 5. Clean-up

Staging working folder `/home/deploy/ic_19c_p2/` (the script copy, its output and run log) is removed after this commit. ANALYST's `/home/deploy/kd179/` stays for P4/P6 reuse and is removed at the study's close.

## 5. Correction (2026-12-13 ~17:00Z, after Langston `1581716187249778789`): the 16 sessions re-derive from the warm archive

**Live table first (his time-critical ask).** `crypto_perp_ohlc_1m` hot at 16:56Z: min `interval_begin` 2026-11-13 00:00, max 2026-12-13 16:55, 8,133,572 rows. Nov 3–12 were already out of hot; nothing could be pulled live.

**Manifest census, table `crypto_perp_ohlc_1m`.** `data_archive_manifest` (via `dt-sql`) holds one warm, active, `source-count-matched` object for **every** label 2026-11-03 … 2026-11-12 (created 12-04 … 12-13 by the nightly archive pass, hot partition dropped ~30 s after each). **Positive control:** the same query returns the labels 2026-10-24 … 2026-11-02 that the 19a archive pass did read (`basis.csv`). My §2 claim came from the 19a pass's END date, not from the manifest — the archive kept growing after 19a ran.

**Re-derivation.** `p2b_gap_job.sh` (this folder) rehydrated those 10 objects with `b75-rehydrate` on staging: 10 downloaded, 0 cold, rows_proven 2,649,248, 0 unproven, 0 checksum mismatches (`p2b_job_log.txt`); kept PF_ETHUSD + PF_XBTUSD, weekdays 09:45–16:00Z, the same filter as the 19a archive job → `p2b_gap_bars.csv`, 6,000 rows (3,000 per symbol = 8 weekdays × 375 minutes; sha256 `65793f18…` as written on staging, LF). `basis.csv` + the 10 manifest rows (`d77c9c28…`) → the unchanged 19a script over the 19a archive bars + `p2b_gap_bars.csv` + ANALYST's four live pulls → 2,391 product-sessions (sha `9cf7bc7b…`). `diff_trades.py` against the committed 19a `trades.csv` (`R_KRAKEN_OPENING_RANGE_BT1_WIDE/trades.csv`) → `p2b_diff2.txt`:
- **2,367 identical in every field** (unchanged from §2);
- **all 16 Nov 3–12 crypto-perp sessions now differ ONLY in `basis`** (`live-table` → `source-count-matched`, a true relabel: the bars came from the archive this time). Status, side, entry, exit and every return field are identical, including **the 8 longs** PF_ETHUSD 11-04, 11-09, 11-10, 11-11 and PF_XBTUSD 11-04, 11-06, 11-09, 11-10;
- the 8 Dec 3 sessions **differ from committed 19a** in value fields (Dec 3 was under revision when 19a ran; outside discovery, A-2) — they are unchanged only between the §2 and §5 re-runs.

**§5a. The re-run trades file, committed and field-named (after Langston `1581721432952668181`, which ruled the basis-only leg ON REPORTED FACT).** The §5 output lived only in the deleted staging folder, so it was rebuilt on staging (`/home/deploy/ic19c_r5/`) from committed objects alone: `basis2.csv` = ANALYST's `/home/deploy/kd179/basis.csv` (the P2-verified `d3b3b920…`) + one LF row per `COMPLETENESS` line of the committed `p2b_job_log.txt` (table, label, basis, row_count, min_ts, max_ts) → 128 lines, sha256 **`d77c9c28…`, equal to §5**; the 19a script blob `318c4e47…` over `archive_bars.csv`, the committed `p2b_gap_bars.csv` blob and the four live pulls → `rerun2_trades.csv` (this folder), 2,391 product-sessions, sha256 **`9cf7bc7bb11a3788…`, equal to §5 byte for byte**. `diff_fields.py` (this folder) prints, for every differing key, the NAMES of the differing fields with old → new values; against the committed 19a `trades.csv` blob → `p2b_diff_fields.txt`: same 2,391 keys, same 24 columns; **2,367 identical; the 16 Nov 3–12 crypto-perp sessions differ in `['basis']` only (`live-table` → `source-count-matched`); the 8 Dec 3 sessions differ in value fields (`signal_t`, `entry`, `hi`, `atr`, `range_atr`, returns).**

**Consequence.** All 989 frozen discovery longs re-derive from bars held today. **19c-AMD-2 as a coverage note is withdrawn; §F needs no amendment for this.** Rung-2/3 coverage of the 8 is still a P4 question (ticker objects), unchanged.

Results visible when this was written: none beyond §2 — no rung-2/3 return, no holdout outcome. Staging copies under `/home/deploy/ic19c_p2b/` are deleted after this receipt lands.

