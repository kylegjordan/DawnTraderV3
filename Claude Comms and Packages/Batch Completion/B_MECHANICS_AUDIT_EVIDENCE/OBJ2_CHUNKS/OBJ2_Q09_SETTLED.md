# OBJ-2 class A — chunk Q09 settled (method r4 + amendment 1)

Pin `8c8b46bf6`. Inputs `inputs/Q09.tsv` (18 rows); reader A = `OBJ2_RERUN_PIN.md`; reader B = `OBJ2_Q09_READER_B.md`; diff `python OBJ2_DIFF.py Q09`. Every DISAGREE settled by me at the pin; losing reading verbatim.

## Counts
| class | rows |
|---|---|
| AGREE on class | 1 (A147: both RECLASS-C; differ only on the log marker, settled below, not tallied) |
| WILDCARD (w1, counted apart) | 2 (A148, A149) |
| DISAGREE, settled for A | **0** |
| DISAGREE, settled for B | **15** (A142-A146, A150-A159) |

**Running total (Q01-Q09):** 3 for A : 60 for B, 1 neither, 64 disagreements. Stop rule not triggered. **Mechanisms:** every row in this chunk sits on the MCE per-group refresh catch settled in Q08 (`market-context-engine.ts:410-417`, `keeping prior cached value`), so Q09 adds rows, not a new mechanism.

## Settled rows
| id | lead | reader B | settled | basis at the pin |
|---|---|---|---|---|
| A142-A146 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | `refreshRegimeConfig` (`:640-665`) throws on undefined; later refreshes fall to the per-group catch (`:410-417`) and the prior regime-classifier config stays served, logged. The lead's own evidence reads "refresh catch keeps the prior DB value". |
| A147 | RECLASS-C unmarked | RECLASS-C logged | **RECLASS-C logged (class agrees; marker for B on the proven path)** | Proven path: same per-group catch, logged. The lead's silent leg is the consumer literal `?? 0.4` (`signal-orchestrator.ts:2133`, `vts-runner.ts:3140`) when `getCurrentRegimeConfig()` is null, i.e. before the first successful refresh (`assembleRegimeConfig`, `:447-452`). Whether a signal reaches `:2133` in that window was not traced by either reader. **NOT RE-READ; carried to the write-up as a cold-start residual, joined to F-0.** |
| A150-A155 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | `refreshOutcomeFeedbackConfig` (`:726-745`), same catch. |
| A156-A159 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | `refreshRegimeAgeConfig` (`:763-780`), same catch. |

## Noted in passing (for the write-up, no class change)
`assembleRegimeConfig` (`:447-470`) writes coded values into the served regime config: `b68_5DbsSlopeMin: … ?? 0.0`, `momentumLookback: 30`, `adxPeriod: 14` (the comment says crypto runs on these and xStock overrides them from settings). These are not settings reads, so they sit outside the class-A population; recorded as a lead for the hard-coded-coefficient sweep.

## Losing readings, verbatim
| A142 | A-CONFIRMED | `services/market-context-engine.ts:649` `getConstant<number>('regime_classifier', 'b67_3_5_tfs_desat_min', REGIME_KEY),` ; `services/market-context-engine.ts:665` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:370 .. services/autonomy-scheduler.ts:29 |
| A143 | A-CONFIRMED | `services/market-context-engine.ts:650` `getConstant<number>('regime_classifier', 'b67_3_5_tfs_desat_max', REGIME_KEY),` ; `services/market-context-engine.ts:665` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:370 .. services/autonomy-scheduler.ts:29 |
| A144 | A-CONFIRMED | `services/market-context-engine.ts:651` `getConstant<number>('regime_classifier', 'b67_3_5_tfs_momentum_scale', REGIME_KEY),` ; `services/market-context-engine.ts:665` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:370 .. services/autonomy-scheduler.ts:29 |
| A145 | A-CONFIRMED | `services/market-context-engine.ts:652` `getConstant<number>('regime_classifier', 'b67_3_5_tfs_volatility_scale', REGIME_KEY),` ; `services/market-context-engine.ts:665` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:370 .. services/autonomy-scheduler.ts:29 |
| A146 | A-CONFIRMED | `services/market-context-engine.ts:653` `getConstant<number>('regime_classifier', 'b67_3_5_tfs_dbs_scale', REGIME_KEY),` ; `services/market-context-engine.ts:665` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:370 .. services/autonomy-scheduler.ts:29 |
| A150 | A-CONFIRMED | `services/market-context-engine.ts:729` `getConstant<number>('outcome_feedback', 'b67_4_alpha', RES_KEY),` ; `services/market-context-engine.ts:744` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:371 .. services/autonomy-scheduler.ts:29 |
| A151 | A-CONFIRMED | `services/market-context-engine.ts:730` `getConstant<number>('outcome_feedback', 'b67_4_sensitivity', RES_KEY),` ; `services/market-context-engine.ts:744` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:371 .. services/autonomy-scheduler.ts:29 |
| A152 | A-CONFIRMED | `services/market-context-engine.ts:731` `getConstant<number>('outcome_feedback', 'b67_4_min_samples', RES_KEY),` ; `services/market-context-engine.ts:744` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:371 .. services/autonomy-scheduler.ts:29 |
| A153 | A-CONFIRMED | `services/market-context-engine.ts:732` `getConstant<number>('outcome_feedback', 'b67_4_factor_min', RES_KEY),` ; `services/market-context-engine.ts:744` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:371 .. services/autonomy-scheduler.ts:29 |
| A154 | A-CONFIRMED | `services/market-context-engine.ts:733` `getConstant<number>('outcome_feedback', 'b67_4_factor_max', RES_KEY),` ; `services/market-context-engine.ts:744` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:371 .. services/autonomy-scheduler.ts:29 |
| A155 | A-CONFIRMED | `services/market-context-engine.ts:734` `getConstant<number>('outcome_feedback', 'b67_4_expiry_hours', RES_KEY),` ; `services/market-context-engine.ts:744` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:371 .. services/autonomy-scheduler.ts:29 |
| A156 | A-CONFIRMED | `services/market-context-engine.ts:766` `getConstant<number>('regime_age', 'b68_4_target_age_hours', RES_KEY),` ; `services/market-context-engine.ts:777` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:372 .. services/autonomy-scheduler.ts:29 |
| A157 | A-CONFIRMED | `services/market-context-engine.ts:767` `getConstant<number>('regime_age', 'b68_4_sensitivity', RES_KEY),` ; `services/market-context-engine.ts:777` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:372 .. services/autonomy-scheduler.ts:29 |
| A158 | A-CONFIRMED | `services/market-context-engine.ts:768` `getConstant<number>('regime_age', 'b68_4_min', RES_KEY),` ; `services/market-context-engine.ts:777` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:372 .. services/autonomy-scheduler.ts:29 |
| A159 | A-CONFIRMED | `services/market-context-engine.ts:769` `getConstant<number>('regime_age', 'b68_4_max', RES_KEY),` ; `services/market-context-engine.ts:777` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:372 .. services/autonomy-scheduler.ts:29 |
