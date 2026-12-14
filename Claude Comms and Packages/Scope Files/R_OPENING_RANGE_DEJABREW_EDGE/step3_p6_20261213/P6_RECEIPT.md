# R-OPENING-RANGE-DEJABREW-EDGE — P6 RECEIPT (exit-window quote re-extract, 397 keys)

Row 19c, Step 3, phase P6. Freeze 19c-FREEZE-1 + AMD-1 + AMD-4. Owner Infra Claude. Written 2026-12-14.
Design: `P6_NOTES.md` (Langston PROCEED `1581797703073923114`, corrections (a)+(b) at `d64368258`). Hot leg landed at
`9d5ede43f`. This receipt covers the archive leg, the merge, and the coverage that P7's refusals will rest on.
Computes no signal, return or outcome.

## 0. Previously stated vs now

**PREVIOUSLY STATED (`P6_NOTES.md` §5): P4's signal + 100 cut is inclusive, "so the 229 signal + 100 archive keys overlap
P6 by that second's rows". NOW: the overlap is one instant, not one second, and it held 0 rows. REASON:
`step3_p4_20261213/p4_window.py:27` keeps `a <= c <= b` on millisecond timestamps, and P6's `win_from` is that same
`b` (signal + 100 min, e.g. `p6_keys.csv` row 95: signal 13:50:00, win_from 15:30:00). Only a row captured at exactly
HH:MM:00.000 could sit on both sides; the merge found none (§3).** De-duplication on (table, symbol, captured_at) still
ran as Langston required, with a control showing it fires.

**PREVIOUSLY STATED (my in-session note while the job ran): one B75 rehydrate showed `rows_unproven=7882550`, read as
the archive's unproven figure. NOW: 74 of 113 objects are unproven and 39 proven (§1). REASON: that figure was the
last object's log line only, not the population.**

**Correction (c) (Langston): NO-WINDOW-ROWS on EST archive keys, counted by cause per group → 0 in every group.**
NO-WINDOW-ROWS is an object class; every one of the 113 objects kept rows (minimum 29). Per key, the equivalent is
class EMPTY in `p6_cover.csv`: 0 of 397.

## 1. Archive extraction — 113 objects

| check | result | object |
|---|---|---|
| rehydrate exit code | 0 on 113 of 113 | `job.log` on staging, `rehydrate rc=` lines |
| checksum mismatch | 0 on 113 of 113 | `p6_objects.csv` `checksum_ok=yes` ×113 |
| lines read = manifest rows | 113 of 113 (0 differ) | `p6_instrument.csv` |
| rows kept > 0 | 113 of 113 (min 29) | `p6_instrument.csv` `kept` |
| instrument class | OK ×113 | `p6_instrument.csv` |

Objects by table: `xstock_spot_ticker_snap` 107, `crypto_perp_ticker_snap` 6. Total lines read 460,048,977; kept 70,914.

**Completeness basis (#1195), from `p6_objects.csv` and confirmed against `job.log`:** source-count-matched 39,
unverified-legacy 73, gate-deployed-unrecorded 1. The B75 rehydrate prints `rows(unproven)=` for every object whose
basis is not `source-count-matched` (`server/scripts/b75-rehydrate.ts:30-35`); `job.log` carries
`unproven_objects=1` on 74 objects and `unproven_objects=0` on 39 (unbounded `grep -c`; 74 + 39 = 113). So "unproven"
here means **the archive copy cannot prove it holds every source row** (copies made 2026-05-06 → 2026-10-16 may be
missing rows inside each day). It does NOT mean the download failed: checksums verified on all 113 and the job's own
line count equals the manifest row count on all 113.

Archive keys by the basis of the object they read, and their coverage class:

| group | cut | basis | OK | HOLES |
|---|---|---|---|---|
| crypto perp | 16:00Z | source-count-matched | 0 | 9 |
| xStock spot | 16:00Z | source-count-matched | 37 | 0 |
| xStock spot | signal+100 | source-count-matched | 48 | 4 |
| xStock spot | signal+100 | unverified-legacy | 165 | 7 |
| xStock spot | signal+100 | gate-deployed-unrecorded | 5 | 0 |

**177 of the 275 archive keys (64.4%) read an object that cannot prove completeness.** As in `P4_RECEIPT.md` §3: a
quote that is present is real; a gap inside such an object cannot be told apart from a quote the archive lost, so a
refusal there is reported as "no quote held", never as a feed gap.

## 2. Coverage of each exit window — `p6_cover.csv`

`p6_cover.py` (committed `c226abbb6`) over `p6_keys.csv`, `quotes6.csv.gz` and `hot_quotes6.csv.gz`. A row counts
only if bid > 0, ask > 0 and captured is in [win_from, win_to + 1 s), de-duplicated on (table, symbol, captured_at).
Source rows read: archive 70,914, hot 24,708; kept 95,622. "Exposed seconds" = seconds of the window at which a
decision would find no two-sided quote within 10 s (the fill-window length); P7 refuses an exit decided there.

| group | source | cut | keys | rows kept | OK | HOLES | EMPTY | exposed s / window s |
|---|---|---|---|---|---|---|---|---|
| crypto perp | archive | 16:00Z | 9 | 263 | 0 | 9 | 0 | 67.4 / 2,709 (2.49%) |
| crypto perp | hot | 16:00Z | 6 | 174 | 0 | 6 | 0 | 51.5 / 1,806 (2.85%) |
| crypto spot | hot | 16:00Z | 14 | 794 | 5 | 9 | 0 | 68.2 / 4,214 (1.62%) |
| xStock perp | hot | 16:00Z | 64 | 4,326 | 64 | 0 | 0 | 0 / 19,264 |
| xStock spot | archive | 16:00Z | 37 | 19,217 | 37 | 0 | 0 | 0 / 77,737 |
| xStock spot | archive | signal+100 | 229 | 51,434 | 218 | 11 | 0 | 41.4 / 102,649 (0.04%) |
| xStock spot | hot | 16:00Z | 38 | 19,414 | 38 | 0 | 0 | 0 / 79,838 |
| **total** | | | **397** | **95,622** | **362** | **35** | **0** | |

What the 35 HOLES keys are:
- **crypto perp, 15 keys:** 29–30 rows each, 22–29 gaps just over 10 s each, max gap 10.59–11.77 s. The crypto perp
  ticker arrives every ~10.1–10.2 s (`P4_RECEIPT.md` §3), so a 10 s window sits on the feed cadence. Cadence, not a
  hole.
- **crypto spot, 9 keys:** ETH/USD 12-02, 11-25, 11-11, 12-01 carry 5, 7, 4, 2 gaps (max 22.3, 14.8, 15.6, 13.2 s;
  exposed 21.9, 17.7, 15.6, 5.5 s); the other five (BTC/USD ×4, ETH/USD 11-09) have one gap each, 10.2–16.4 s. Hot
  (live-table) data.
- **xStock spot signal+100, 11 keys:** one gap each, 10.07–17.80 s (largest QQQ/USD 09-22). 7 of the 11 read
  unverified-legacy objects.

## 3. The merge — P4 + P6 into one quote set

`p6_merge.py` (this folder) joins, in order: P4's kept window `quotes_window.csv.gz` (sha256
`0fd4318b…bdbde`, `P4_RECEIPT.md` §5), P4 hot `step3_p4_20261213/hot_quotes.csv.gz`, P6 archive `quotes6.csv.gz`, P6 hot
`hot_quotes6.csv.gz`. Key (table, symbol, captured_at). A duplicate key whose other fields differ is a conflict: the
script exits 3 and writes nothing.

| source | rows |
|---|---|
| P4 window | 1,988,383 |
| P4 hot | 236,278 |
| P6 archive | 70,914 |
| P6 hot | 24,708 |
| duplicates removed | 0 |
| conflicts | 0 |
| **merged** | **2,320,283** |

**Control (the duplicate check can fire):** the same script fed `hot_quotes6.csv.gz` twice and `quotes6.csv.gz` twice
reports duplicates 24,708 and 70,914 = every row, conflicts 0, merged 95,622. **Why 0 here:** for all 397 keys the
last P4 row lies strictly before `win_from` (no P4 row at or after it), so the two sets meet without overlapping.

**The seam** (last P4 quote → first P6 quote, per key, two-sided rows only): max 4.2–4.5 s for every xStock spot group,
6.0 s xStock perp, 6.8 s crypto spot, 10.9 s crypto perp hot, 11.2 s crypto perp archive. **15 seams exceed 10 s, all
crypto perp, at 10.00–11.20 s** — the same cadence as §2.

**Where it lives:** `/home/deploy/ic19c_keep/quotes_merged.csv.gz` on staging (deploy-owned, beside P4's window),
27,532,595 B, 2,320,284 lines (header + 2,320,283). sha256 of the gzip file
`1347765383746a6182e768d227cca621e2713fd184f13f1e54a3d20b61bbe78d`; **sha256 of its decompressed content
`2603a07e2f3e231f40bea24c5e38415f8f28f3a7d01ca5fd77d09ee6332bb629`** — use the content hash for a rebuild check:
Python's gzip writer stamps a time into the header, so the file hash will differ on a re-run. Not committed, same reason
as P4 §5 (27.5 MB). Rebuild: the four inputs above + `p6_keys.csv` → `python3 p6_merge.py …`. Removed at row 19c close.

## 4. The refusal rule P7 applies (`P6_NOTES.md` §5, unchanged)

P7 prices from the merged set only. **An exit whose required quote is not held — a decision instant with no two-sided
quote captured in [instant, instant + 10 s] — is refused, never mid-filled.** P7's receipt counts every refusal per
group and per variant (label-time, availability), and names the basis of the object behind each one. This receipt
gives the exposure those counts will come from (§2); it does not count refusals, because which instants are decision
instants is P7's work.

## 5. Files committed with this receipt

| file | what | sha256 |
|---|---|---|
| `quotes6.csv.gz` | archive leg, `gzip -9 -n` of staging `quotes6.csv` | `2fb6bc381dd434c9117b35fe7e30c1f004c108b060326579ea36b05be1aac6d1` (raw csv `967fc0fc…ccd4e7e6`) |
| `p6_objects.csv` | 113 objects, checksum, basis, manifest rows, lines read | `f64271376bd0ed867c2c28b26aa3f8afcaa7fe663f7cc144e9b619f9f850b479` (staging bytes) |
| `p6_instrument.csv` | per object: filter and stream exit codes, seen, kept, class | `270f1e15c881e11ec6279e290279fad639f1a92d7c7e3d60ea222a0d57a21ec7` (staging bytes) |
| `p6_cover.csv` | 397 keys, coverage per §2 | rebuilt by `p6_cover.py` (command in §2) |
| `p6_merge.py` | §3 | — |

The two csv hashes are of the bytes as written on staging; the git blobs are line-ending-normalized and hash
differently. `.gz` files are binary and hash the same everywhere.

## 6. Cleanup

`/root/ic_q6.gz` on staging: not present (`ls` 12-14, "No such file"). `/home/deploy/ic19c_p6/` stays until row 19c close (its `job.log` is the object
for §1). `/home/deploy/ic19c_keep/` stays to row close.

## 7. What P6 does not establish

- Fill prices, refusal counts and returns — P7.
- Whether an unverified-legacy object lost a quote inside a HOLES gap (§1) — not knowable from the archive.
- Anything about the crypto perp 10 s window beyond what P4 §3 already observed; the rule is unchanged.
