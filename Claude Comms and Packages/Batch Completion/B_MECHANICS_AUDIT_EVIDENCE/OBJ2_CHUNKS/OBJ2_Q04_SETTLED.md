# OBJ-2 class A — chunk Q04 settled (method r4 + amendment 1)

Pin `8c8b46bf6`. Inputs `inputs/Q04.tsv` (18 rows); reader A = `OBJ2_RERUN_PIN.md`; reader B = `OBJ2_Q04_READER_B.md`; diff `python OBJ2_DIFF.py Q04`. Every DISAGREE settled by me at the pin; losing reading verbatim.

## Counts
| class | rows |
|---|---|
| AGREE | 11 (A056-A058, A060, A061, A068-A073) |
| WILDCARD (w1 only, counted apart) | 2 (A062, A065) |
| DISAGREE, settled for A | **1** (A059) |
| DISAGREE, settled for B | **4** (A063, A064, A066, A067) |
| DISAGREE, settled for neither | 0 |

**Running total (Q01-Q04):** 1 for A : 19 for B, 20 disagreements. Stop rule (worse than 2:1 toward A at 20+) not triggered.

## Settled rows
| id | lead | reader B | settled | basis at the pin |
|---|---|---|---|---|
| A059 | RECLASS-C logged | RECLASS-C silent (absent=C w1; throw=A) | **RECLASS-C logged (for A)** | On the throw leg reader B stopped at the AMR gate's `enforce` branch. `active-execution-engine.ts:9356-9367`: the overlay read throws, the catch warns (`AMR posture read failed`), `modeOverlay` stays null. Under `enforce` the gate's own floor read throws and `amr-gates.ts:177` blocks; but `execution` is `dry_run` whenever the flag is not `active` (`amr-gates.ts:117`), and then `allowed` is true (`:187`), the floor check is skipped (`:9413` needs a non-null overlay) and the trade opens with no posture multipliers, logged. Least safe = C logged. **Corrections (Langston 1586415509199523880 item 1, re-pinned at `8c8b46bf6`, `amr-gates.ts` byte-identical to his ref):** `active-execution-engine.ts:9366` is the **posture-read** catch, a different failure from the floor; the floor's catch is `amr-gates.ts:173-180`, whose fail-closed action is the push at `:178`, gated on enforce (`:177-179`). Under dry_run nothing is pushed, `blocks` stays empty and `recordWouldBlock` never runs (gated on `blocks.length > 0`, `:182-183`), so shadow's own ledger is blind to this class while enforce is loud. The dry_run allow has two distinct arms: `:142` (null mode, nothing recorded) and the resolution-error arm (catch `:173-180`, allowed by the return at `:186-192`); five allow paths in all (`:111-112` flag read throws, `:115` disabled, `:142`, the resolution-error arm, the normal return `:186-192`). *(Edges corrected per Langston 1586419865630023836.)* Reader B's w1 on the absent leg (normal/defensive/survival floors have class and all-`*` rows) is recorded, not tallied. |
| A063 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | `resolveFeeRates` (`cost-model.ts:115-119`) under `getFrictionForAssetClass`; the friction path's catch at `market-indicators.ts:380-383` warns and returns `cachedGlobalFriction` (the seam settled for A011-A013 in Q01), and `ready_to_buy_service.ts:894-895` keeps the generation-time decision. Many other callers refuse; the row takes the least safe. |
| A064 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | same function and callers as A063 (maker fee, `:119`). |
| A066 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | `directional-bias-store.ts:58` is read inside `publishSnapshot` (`:270`); on the crypto path the throw reaches `market-indicators.ts:544-545` (warn) and `:550` skips the cache write, so the previous cycle's `cachedGlobalDBSCategory`/`Score` and the store's previous snapshot keep serving. xStock: `scanner.ts:1156-1161` (error log), previous snapshot stays. |
| A067 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | **Catch corrected (Langston 1586415509199523880 item 3, re-pinned):** `getSectorCoverageFloor` (`:62-71`) is reached only inside `publishSnapshot()` on the xStock arm, whose one production caller is the scanner's end-of-cycle publish (`xstock_spot/scanner.ts:958`), inside `runCycle`'s try, caught by the cycle handler at `:1156-1162` (`:1161` is its `SCAN_CYCLE_ERROR` log line; `directional-bias-store.ts` has no try/catch, so nothing below absorbs it). **So the xStock scan cycle aborts at the publish point every tick** (the rest of the cycle is skipped), and `market-indicators.ts:517-523` keeps serving the prior snapshot. Loud at the scanner; `market-indicators.ts:544` cannot catch it (that arm never calls `publishSnapshot`). Class unchanged; consequence larger. **Intent vs behaviour:** its own comment (`:65-68`) says a deleted row "would correctly bring the system to a halt rather than silently running with a stale default"; false on both arms: the scan cycle aborts and the previous snapshot runs on, logged. **Labelled a mechanism-claim correction, not a stale comment: the code asserts a fail-closed outcome it does not have.** Disposition (Langston): fold the correction into whatever work next touches that file; no slot proposed. |

## Wildcard rows (w1, live table)
| id | live rows |
|---|---|
| A062 | `governance_modes` normal/defensive/survival floors: crypto_spot, xstock_spot AND all-`*`; aggressive: the two class rows only (w1 for three modes) |
| A065 | `calibration_epoch`: w1 for vts and paper_sim (both classes) and live on xstock_spot; **w2 with asset class dropped for live on crypto_spot** — a configuration line (crypto live mode reads the global epoch row) |

## Spot-checks (amendment 1)
- A056-A058 (agreement, RECLASS-C logged): the same null-overlay path as A059 (literal multiplier of 1 via the caller's catch, `:9366`). Holds.
- A061 (agreement, A-CONFIRMED, slot cap): NOT RE-READ.

## Losing readings, verbatim
| A059 | RECLASS-C | absent | absent=C (w1); throw=A; wildcard=w1 for NORMAL/DEFENSIVE/SURVIVAL, none live for AGGRESSIVE | sync | silent | - | - | Site server/core/governance/strategy-modes.ts:160 `confidenceFloor: getCachedNumberRequired('governance_modes', FLOOR_CONST_BY_MODE[mode], k)`; concrete dimension: asset class. Live rows: `normal_`, `defensive_`, `survival_mode_confidence_floor` each have (*,crypto_spot,*,*), (*,xstock_spot,*,*) AND (*,*,*,*): losing a class row silently resolves the (*) value. `aggressive_mode_confidence_floor` has the two class rows only. No explicit-row check: server/startup/b72-warmup.ts:330 uses `getCachedNumberRequired`, which accepts the broad row. Throw walk: server/services/active-execution-engine.ts:9362 catch :9364-9366 (warn, overlay null); then the gate server/services/active-execution-engine.ts:9385 calls `meetsConfidenceFloorForClass` on the same row (server/core/governance/amr-gates.ts:164), which throws into server/core/governance/amr-gates.ts:174-179 `if (execution === 'enforce') blocks.push({ gate: 'hard_pause', ..., reason: 'gate_resolution_error (fail-closed under active)' })`, so no open (returns at :9393-9397). server/routes.ts:2049-2051 dials null; server/services/amr-weather-report.ts:495 `wouldDials = null`. |
| A063 | A-CONFIRMED | `core/math/cost-model.ts:118` `feeRateTaker: getCachedNumberRequired('fee_model', 'spot_taker_fee', key),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: core/math/cost-model.ts:81 .. index.ts:1647 |
| A064 | A-CONFIRMED | `core/math/cost-model.ts:119` `feeRateMaker: getCachedNumberRequired('fee_model', 'spot_maker_fee', key),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: core/math/cost-model.ts:81 .. index.ts:1647 |
| A066 | A-CONFIRMED | `core/metrics/directional-bias-store.ts:58` `return getCachedNumberRequired('dbs_calculation', 'min_sample_count',` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: core/metrics/directional-bias-store.ts:270 .. index.ts:1049 |
| A067 | A-CONFIRMED | `core/metrics/directional-bias-store.ts:69` `return getCachedNumberRequired('dbs_calculation', 'sector_coverage_floor',` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: core/metrics/directional-bias-store.ts:271 .. index.ts:1049 |
