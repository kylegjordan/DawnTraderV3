# OBJ-2 class A — chunk Q06 settled (method r4 + amendment 1)

Pin `8c8b46bf6`. Inputs `inputs/Q06.tsv` (14 rows); reader A = `OBJ2_RERUN_PIN.md`; reader B = `OBJ2_Q06_READER_B.md`; diff `python OBJ2_DIFF.py Q06`. Every DISAGREE settled by me at the pin; losing reading verbatim.

## Counts
| class | rows |
|---|---|
| AGREE | 11 |
| WILDCARD | 0 |
| DISAGREE, settled for A | **1** (A098) |
| DISAGREE, settled for B | **2** (A102, A105) |

**Running total (Q01-Q06):** 2 for A : 26 for B, 28 disagreements. Stop rule not triggered.

## Settled rows
| id | lead | reader B | settled | basis at the pin |
|---|---|---|---|---|
| A098 | RECLASS-C silent | A-CONFIRMED | **RECLASS-C silent (for A)** | `active-execution-engine.ts:4957-4964`: a cold module is caught and returns the literal `false`, and a missing row also reads false (`=== true`). Reader B classed "the force-close does not happen" as safe; the class turns on substitution, not on which outcome looks safer: a DB-governed switch resolves to a coded literal with no log. Live value is `false` (seed `2026-07-24-p19-b8-5j-max-hold-switch.sql:43-44`), so today the substitution changes nothing; if the switch is turned on and the read fails, max-hold stays off silently. Second over-call by reader B in the unwatched direction. |
| A102 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | `amr-equity-feed.ts:243` has no try; its caller's `Promise.allSettled` (`:260`) and warn (`:264-265`) leave `state.fredCrossCheck` at the previous verdict, which is re-persisted (`:271`) and consumed by `amr-input-health.ts:193-200`. Stored value served, logged. |
| A105 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | throw in `getLatestEquitySnapshot` fails the AMR weather cycle (`amr-weather-report.ts:577-586`, warn); `getActiveModeForClass` then returns the held posture (`:615-621`), used at `active-execution-engine.ts:9359-9361`. Stored posture served, logged. The archive path (A) is the safer leg. |

## Spot-checks (amendment 1)
- A097 (agreement, RECLASS-C logged): NOT RE-READ.
- A094 (agreement, A-CONFIRMED, "pages at once, no number used"): NOT RE-READ.

## Losing readings, verbatim
| A098 | A-CONFIRMED | absent+throw | absent=A; throw=A; wildcard=n/a (GLOBAL_KEY) | sync | - | - | - | Site AEE:4960 `return getCachedConstant<boolean>('max_hold_switch', key, GLOBAL_KEY) === true;`. Handler `:4961-4963` `catch { return false; // module not warm → treat as OFF (fail-safe) }` (silent). Sole use `:5561` `if (maxHoldingMs !== undefined && this.isMaxHoldEnabled()) {`: the max-hold force-close (the action the switch enables) does not happen. CSV `enabled_paper`, `enabled_live` at `(*,*,*,*)`; seed `drizzle/migrations/2026-07-24-p19-b8-5j-max-hold-switch.sql:43-44` `'false'`. See Cannot see 1. |
| A102 | A-CONFIRMED | `services/amr-equity-feed.ts:243` `const tolerance = getCachedNumberRequired('amr_input_health', 'vix_divergence_max_points', _EQ_KEY);` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: services/amr-equity-feed.ts:260 .. services/autonomy-scheduler.ts:75 |
| A105 | A-CONFIRMED | `services/amr-equity-feed.ts:294` `const minObs = getCachedNumberRequired('amr_external_equity', 'min_observations_for_z', _EQ_KEY);` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: services/amr-input-health.ts:193 .. services/autonomy-scheduler.ts:75 |
