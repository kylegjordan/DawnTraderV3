# B-XSTOCK-ATR-RECORD (KD-165, row 196a) — Step 7 first-pass verification record (CC-C)

Build under test: `864127d7c896435dedc9c39d2f502f2481b81605`, `dt-deploy` record `deployed_at` 2026-12-05T03:20:57Z, pm2 `restart_time` 728 (Step-6 record: `B_XSTOCK_ATR_RECORD_STEP4.md`, commit `330c828ec`). Every read below re-checked `restart_time` = 728 and `dist/BUILD_SHA` = the sha above at the moment of reading. All database reads via `dt-sql` (`dt_reader`).

## Interim reads, Saturday 2026-12-05 (xStock market shut until ~2026-12-07 01:00Z)

### Objective 4 — `exit_decision_archive`, rows `captured_at > 2026-12-05T03:20:57Z`

Positive control: the table's whole-population `count(*)` / `max(captured_at)` read 9043 / 02:31:58Z at 03:25Z, 9044 / 05:44:51Z at 06:24Z, 9045 / 08:03:51Z at 10:25Z, so the reader sees new rows as they land.

| read at | cell (source × class) | rows | `atr_at_exit` non-null | source `mce_context` | `atr_at_exit` ≠ `atrAtOpen` |
|---|---|---|---|---|---|
| 04:24Z | all four | 0 | — | — | — |
| 10:25Z | vts-runner × crypto_spot | 2 | 2 | 2 | 2 |
| 10:25Z | active-execution-engine × crypto_spot | 0 | — | — | — |
| 10:25Z | vts-runner × xstock_spot | 0 (market shut) | — | — | — |
| 10:25Z | active-execution-engine × xstock_spot | 0 (market shut) | — | — | — |

Row detail (first row): `vts_NEAR_EUR_mean_reversion_1796448052055`, SL_hit, held 23.98 min, `atr_at_exit` 0.1460785714 vs `atrAtOpen` 0.1455142857, `atrAtExitAsOf` 2026-12-05T05:43:51.660Z (60 s before the 05:44:51Z capture), `atrAtExitStaleValue` null.

**Status: PARTIAL.** The vts × crypto cell is filled (2/2, fresh `mce_context`) and meets the discriminator. The other three cells have no post-deploy population yet. The active crypto cell needs a paper crypto exit (8 in the 48 h before deploy; 0 since). Both xStock cells wait for the reopen.

### Objective 1 — opens after deploy

- `vts_open_trades` crypto opened after deploy: 4 of 4 had `context.atrAtOpen > 0` at 04:24Z. This is the crypto control and was already true before the fix.
- `closed_trades` opened after deploy: 0 rows at 04:24Z and 10:25Z, in either class. All 20 `active_open_positions` rows predate the deploy: 16 xStock with `atr_at_open` 0 (the pre-fix baseline) and 4 crypto with `atr_at_open` > 0.
- **Status: not yet readable** for xStock.

### Objectives 2, 3, 5, 6, 7

These need xStock opens and closes on this build, so the earliest read is after the 2026-12-07 ~01:00Z reopen. Objective 5 needs closes of xStock positions **opened after deploy**, so it is due after the first such close; the read window stays [03:20:57Z, read] on restart 728. I make no restart or build change of my own before these reads.

## Producer per leg — Langston's fold (KD-186 r1 ruling, Discord 1578770475318779915, relayed by PM Claude 2026-12-05)

Since the `864127d7c` deploy (03:20:57Z) there are **zero ACTIVE opens and zero ACTIVE closes in either class** (re-read 10:25Z: `closed_trades` opened after deploy 0; `exit_decision_archive` active-execution-engine rows 0). **The VTS crypto 2-of-2 above is a VTS-producer result and does not stand for the ACTIVE arm.** So every objective that has both legs states its producer:

| objective | VTS leg (producer `vts-runner`) | ACTIVE leg (producer `active-execution-engine`) |
|---|---|---|
| 1 — ATR at open recorded | crypto 4/4 (control, pre-fix true) · xStock owed after reopen | **unproven: 0 opens since deploy**, either class |
| 4 — ATR at exit recorded | crypto 2/2 filled from `mce_context` · xStock owed | **unproven: 0 closes since deploy**, either class |
| 5 — xStock closes of positions opened after deploy | owed after reopen | owed after reopen, **and it needs an ACTIVE xStock open on this build first** |

Query key, for every leg: ATR at open is `vts_open_trades.context->>'atrAtOpen'` (VTS), `active_open_positions.metadata->>'atr_at_open'` / `closed_trades.metadata->>'atr_at_open'` (ACTIVE), and `state_snapshot->>'atrAtOpen'` in the exit archive — **never `atr`, which reads as a false zero.** An ACTIVE leg with no post-deploy population at the deciding read is reported **NOT EXERCISED**, never PASS.

## Read 2026-12-05 ~16:30Z (restart 728, `dist/BUILD_SHA` = `864127d7c…`, re-checked at the read)

Positive control: `exit_decision_archive` whole table 9056 rows, `max(captured_at)` 16:01:11Z (was 9045 at 10:25Z).

| cell (source × class), `captured_at > 03:20:57Z` | rows | `atr_at_exit` non-null | source `mce_context` | ≠ `atrAtOpen` |
|---|---|---|---|---|
| vts-runner × crypto_spot | 12 | 12 | 12 | 12 |
| **active-execution-engine × crypto_spot** | **1** | **1** | **1** | **1** |
| vts-runner × xstock_spot | 0 (market shut) | — | — | — |
| active-execution-engine × xstock_spot | 0 (market shut) | — | — | — |

**The ACTIVE crypto exit cell is now exercised:** ALGO/USDT, trade `7ee67b3a-…`, TP_target_hit at 16:01:11Z, `atr_at_exit` 0.0048871429 vs `atrAtOpen` 0.0035135714, `atrAtExitAsOf` 1796486395472 = 15:59:55.472Z (76 s before capture), `atrAtExitStaleValue` null. That position opened 2026-12-03 11:51Z, **before** the deploy, so it proves the exit writer on this build, not an open on this build.

**Objective 1, ACTIVE leg (crypto):** one ACTIVE open since deploy — ZEC/USD 16:01:12Z, `active_open_positions.metadata.atr_at_open` = 48.5443 (> 0). Crypto was already > 0 before the fix, so this is the crypto control on the ACTIVE producer; the xStock ACTIVE leg is still owed after the reopen.
**Instrument note (measured, not a claim of cause):** the ACTIVE objective-1 object is `active_open_positions.metadata.atr_at_open`, not `closed_trades`. Over the last 10 days `closed_trades.metadata.atr_at_open` is present on **0 of 18** still-open rows (crypto 0/4, xStock 0/14) and on **42 of 186** closed rows (crypto 7/27, xStock 35/159), so its absence on a `closed_trades` row cannot grade objective 1. The new ZEC `closed_trades` row (id `632c4b0e-…`) shows it absent, like every other open row in the window.
