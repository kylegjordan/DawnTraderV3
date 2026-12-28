# OBJ-2 class A — chunk Q19 settled (stratum D, A303-A312)

Pin `8c8b46bf6`. Stratum D = production code that reads the `module_constants` table directly, bypassing the settings service. Q19 has **no lead row** (method r3 section 2): readers B and C read it independently under the same brief (`OBJ2_Q19_READER_B.md`, `OBJ2_Q19_READER_C.md`; C never opened B's file). Diff: `OBJ2_DIFF_NEW.py Q19`. Counted apart from the lead chunks' A:B tally.

## Counts

| class | rows |
|---|---|
| AGREE (verdict, and log mark for RECLASS-C) | **10** (A303-A312) |
| DISAGREE | **0** |

Per-row: A-CONFIRMED 9 (A303-A309, A311, A312) · RECLASS-C 1 (A310, silent).

## Handler per row

| id | settled | handler at the pin |
|---|---|---|
| A303 | A-CONFIRMED | `xstock_spot/qd-probe-service.ts:63-65` `loadQdProbeConfig` refuses on a missing row |
| A304 | A-CONFIRMED | `data-archive/cold-limits.ts:29-31` `loadColdLimits` refuses |
| A305 | A-CONFIRMED | `data-archive/hot-horizon.ts:34` (top-level read): the excursion job refuses, the dashboard reports unknown |
| A306 | A-CONFIRMED | `data-archive/xstock-revision-verdict-hold.ts:60` (top-level read) refuses |
| A307 | A-CONFIRMED | `database-monitor.ts:33-35` `loadConfig` refuses |
| A308 | A-CONFIRMED | `execution/exploration-lane.ts:129-142` refuses |
| A309 | A-CONFIRMED (judgment call, settled) | `startup/calibration-epoch-ledger-check.ts:199-210` `readLive`. A missing cell is reported as drift (`:114-116`, warn plus alert), never as reconciled. A connection-class failure is rethrown to the boot retry (`:270-272`); any other failure logs "could NOT run (not a clean read)" (`:299`, the line reads: console.warn( "[B-EPOCH-PARITY-FENCE][warmup] calibration-epoch ledger check could NOT run (not a clean read): ..."; corrected from `:298`, a blank line, Langston 1586440932478156802) and raises a blind alert. The check is warn-only **by design** (header `:25-26`: "does NOT refuse boot"), so it gates nothing; nothing is substituted and the skip is announced as not clean. A, not NFC: there is no guard to skip. |
| A310 | RECLASS-C silent | `storage.ts:3985-3989` `getLifetimeScoreboard`: no epoch row gives `COALESCE(..., '-infinity')` (`:4006`) and skips the `opened_at` floor (`:4020`), so the lifetime figures run over all booked closes with no log. The comment `:3967-3969` states "No row => null" is intended; the intent goes to the write-up (the scoreboard is a display read, not a trading gate) |
| A311 | A-CONFIRMED | `storage.ts:4228-4239` `setScoreboardEpoch` read-back refuses |
| A312 | A-CONFIRMED | `guardrail-settings.ts:159-175` throws `MoneyHeldUnavailable`; every `getMoneyHeld` caller refuses (dispatch, sizing, trade safety). One path writes `portfolioValue = null` to the attempt-audit row after an open (`active-execution-engine.ts:9133-9139`, with a warn); that is an audit-record field, not a decision input |

**Spot-checked at the pin by me:** A309 (`calibration-epoch-ledger-check.ts:1-30` header, `:266-300`). Others NOT RE-READ beyond the two readers.

**Running totals:** lead chunks Q01-Q17: 5 A : 102 B : 1 neither over 108 scored (amendment 4). No-lead strata: Q18 10 agree / 0 disagree; Q19 10 agree / 0 disagree.
