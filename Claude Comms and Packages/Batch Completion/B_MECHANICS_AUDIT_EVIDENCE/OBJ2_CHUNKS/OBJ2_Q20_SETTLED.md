# OBJ-2 class A — chunk Q20 settled (stratum DS, A313-A323)

Pin `8c8b46bf6`. Stratum DS = scheduled scripts that read the `module_constants` table directly. Q20 has **no lead row** (method r3 section 2): readers B and C read it independently under the same brief (`OBJ2_Q20_READER_B.md`, `OBJ2_Q20_READER_C.md`; C never opened B's file). Diff: `OBJ2_DIFF_NEW.py Q20`. Counted apart from the lead chunks' A:B tally.

## Counts

| class | rows |
|---|---|
| AGREE (verdict, and log mark for RECLASS-C) | **11** (A313-A323) |
| DISAGREE | **0** |

Per-row: A-CONFIRMED 8 (A313-A318, A321, A323) · RECLASS-C 3 (A319, A320, A322, all silent).

## Handler per row

| id | settled | handler at the pin |
|---|---|---|
| A313 | A-CONFIRMED | `server/scripts/b75-retention-sweep.ts:330-336` selects non-`*` rows; zero rows is the pass state, a throw stops the sweep |
| A314 | A-CONFIRMED | `b75-retention-sweep.ts:357-360` `loadConfig` refuses on a missing key |
| A315 | A-CONFIRMED | `server/scripts/b-disk-file-tiering.ts:68-69` `loadConfig` refuses |
| A316 | A-CONFIRMED | `server/scripts/b75-cold-audit.ts:150-157` `loadAuditConfig` refuses |
| A317 | A-CONFIRMED | `server/scripts/b75-cold-liveness.ts:44-50` throws `missing or non-string data_lifecycle.cold_bucket` |
| A318 | A-CONFIRMED | `server/scripts/b75-cold-rotator.ts:76-81` `loadConfig` refuses on required keys (the per-table override is optional by design) |
| A319 | RECLASS-C silent | `server/scripts/b-xstock-bar-availability-capacity-gate.ts:536-539` `plan_cap_mb`; `num()` (`:472-476`) turns an absent value into **0** with no log. Consequence, read at the pin: the ceiling `planCapMb * MIB * criticalThreshold` (`:357`) becomes 0, so `governedCapacityConstants` (`:406-411`, which also requires the expected values) and `capacityAdmission` (`:412-413`) both come out false and the gate reports FAIL. C by the method (a different value is used, silently); the script's own checks then refuse it. The refusal is non-vacuous: the expected values are 204_800, 0.80 and 60 (`:56-58`), so an absent-to-0 can satisfy none of the three equality checks (Langston 1586445019479277660) |
| A320 | RECLASS-C silent | same script `:540-543` `critical_threshold_pct`, same `num()` zero, same downstream refusal (`:863`, `:891`) |
| A321 | A-CONFIRMED | same script `:544-547`, `parseLifecycleNumber` null throws `governed xStock revision hot retention is absent or invalid` (`:561-564`) |
| A322 | RECLASS-C silent | same script `:548-552` `venue_session_max_gap_seconds` via `num()` to 0 (`:560`); `governedCapacityConstants` requires the expected value (`:408`), so that check fails. It is also passed to the session-gap leg (`:787`) |
| A323 | A-CONFIRMED | same script `:553-557`, an invalid `graded_window_start` throws (`:566-569`) |

**Spot-checked at the pin by me:** A319, A320, A322 (`capacity-gate.ts:472-476`, `:528-575`, `:400-413`). Others NOT RE-READ beyond the two readers.
**For the write-up:** A319/A320/A322 are the "substituted value, then refused by a later equality check" shape: C under the method, safe in effect only because the gate compares the read values to expected constants. Configuration lines, not decision inputs to trading.

**Running totals:** lead chunks Q01-Q17: 5 A : 102 B : 1 neither over 108 scored (amendment 4). No-lead strata: Q18 10/0, Q19 10/0, Q20 11/0 (agree/disagree). **All 20 chunks settled.**
