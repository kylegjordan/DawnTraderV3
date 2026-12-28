# OBJ-2 class A — chunk Q10 settled (method r4 + amendment 1)

Pin `8c8b46bf6`. Inputs `inputs/Q10.tsv` (18 rows); reader A = `OBJ2_RERUN_PIN.md`; reader B = `OBJ2_Q10_READER_B.md`; diff `python OBJ2_DIFF.py Q10`. Every DISAGREE settled by me at the pin; losing reading verbatim.

## Counts
| class | rows |
|---|---|
| AGREE | 0 |
| WILDCARD | 0 (A160-A169 carry a w1 part on xStock, recorded not tallied; their tallied leg is the stored prior below) |
| DISAGREE, settled for A | **0** |
| DISAGREE, settled for B | **18** (A160-A177) |

**Running total (Q01-Q10):** 3 for A : 78 for B, 1 neither, 82 disagreements. Stop rule not triggered. **Mechanisms:** no new one; every row is the MCE per-group refresh catch settled in Q08 (`market-context-engine.ts:410-417`). Q08-Q10 together put 46 rows on that single handler.

## Settled rows
| id | lead | reader B | settled | basis at the pin |
|---|---|---|---|---|
| A160-A169 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | `refreshPairCorrelationConfig` (`:796-831`) throws on undefined; later refreshes fall to the per-group catch (`pair_correlation`, `:406`, handler `:410-417`) and the prior per-class map stays served, logged. No local catch in the function (read `:796-860`). |
| A170-A177 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | `refreshMultiTfAgreementConfig` (`:880-905`), group `multi_tf_agreement` (`:407`), same handler. |

## Spot-check
Reader B's first-refresh leg (H1 = A): `:389-393` logs and retries with nothing set; consistent with Q08. Holds.

## Losing readings, verbatim
| A160 | A-CONFIRMED | `services/market-context-engine.ts:807` `getConstant<number>('pair_correlation', 'b68_3_lookback_bars', RES_KEY),` ; `services/market-context-engine.ts:830` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:375 .. services/autonomy-scheduler.ts:29 |
| A161 | A-CONFIRMED | `services/market-context-engine.ts:808` `getConstant<string>('pair_correlation', 'b68_3_btc_reference_symbol', RES_KEY),` ; `services/market-context-engine.ts:830` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:375 .. services/autonomy-scheduler.ts:29 |
| A162 | A-CONFIRMED | `services/market-context-engine.ts:809` `getConstant<number>('pair_correlation', 'b68_3_factor_min', RES_KEY),` ; `services/market-context-engine.ts:830` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:375 .. services/autonomy-scheduler.ts:29 |
| A163 | A-CONFIRMED | `services/market-context-engine.ts:810` `getConstant<number>('pair_correlation', 'b68_3_factor_max', RES_KEY),` ; `services/market-context-engine.ts:830` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:375 .. services/autonomy-scheduler.ts:29 |
| A164 | A-CONFIRMED | `services/market-context-engine.ts:811` `getConstant<number>('pair_correlation', 'b68_3_sensitivity', RES_KEY),` ; `services/market-context-engine.ts:830` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:375 .. services/autonomy-scheduler.ts:29 |
| A165 | A-CONFIRMED | `services/market-context-engine.ts:812` `getConstant<number>('pair_correlation', 'b68_3_min_samples', RES_KEY),` ; `services/market-context-engine.ts:830` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:375 .. services/autonomy-scheduler.ts:29 |
| A166 | A-CONFIRMED | `services/market-context-engine.ts:813` `getConstant<number>('pair_correlation', 'b68_3_drifting_threshold', RES_KEY),` ; `services/market-context-engine.ts:830` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:375 .. services/autonomy-scheduler.ts:29 |
| A167 | A-CONFIRMED | `services/market-context-engine.ts:814` `getConstant<number>('pair_correlation', 'b68_3_idiosyncratic_threshold', RES_KEY),` ; `services/market-context-engine.ts:830` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:375 .. services/autonomy-scheduler.ts:29 |
| A168 | A-CONFIRMED | `services/market-context-engine.ts:815` `getConstant<boolean>('pair_correlation', 'b68_3_compute_correlation_enabled', RES_KEY),` ; `services/market-context-engine.ts:830` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:375 .. services/autonomy-scheduler.ts:29 |
| A169 | A-CONFIRMED | `services/market-context-engine.ts:816` `getConstant<boolean>('pair_correlation', 'b68_3_apply_factor', RES_KEY), // B-XSTOCK-CORRELATION-COLLECT` ; `services/market-context-engine.ts:830` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:375 .. services/autonomy-scheduler.ts:29 |
| A170 | A-CONFIRMED | `services/market-context-engine.ts:892` `getConstant<number>('multi_tf_agreement', 'b68_1_higher_tf_interval_minutes', RES_KEY),` ; `services/market-context-engine.ts:911` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:376 .. services/autonomy-scheduler.ts:29 |
| A171 | A-CONFIRMED | `services/market-context-engine.ts:893` `getConstant<number>('multi_tf_agreement', 'b68_1_min_higher_tf_samples', RES_KEY),` ; `services/market-context-engine.ts:911` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:376 .. services/autonomy-scheduler.ts:29 |
| A172 | A-CONFIRMED | `services/market-context-engine.ts:894` `getConstant<number>('multi_tf_agreement', 'b68_1_factor_min', RES_KEY),` ; `services/market-context-engine.ts:911` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:376 .. services/autonomy-scheduler.ts:29 |
| A173 | A-CONFIRMED | `services/market-context-engine.ts:895` `getConstant<number>('multi_tf_agreement', 'b68_1_factor_max', RES_KEY),` ; `services/market-context-engine.ts:911` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:376 .. services/autonomy-scheduler.ts:29 |
| A174 | A-CONFIRMED | `services/market-context-engine.ts:896` `getConstant<number>('multi_tf_agreement', 'b68_1_sensitivity', RES_KEY),` ; `services/market-context-engine.ts:911` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:376 .. services/autonomy-scheduler.ts:29 |
| A175 | A-CONFIRMED | `services/market-context-engine.ts:897` `getConstant<number>('multi_tf_agreement', 'b68_1_compatible_score', RES_KEY),` ; `services/market-context-engine.ts:911` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:376 .. services/autonomy-scheduler.ts:29 |
| A176 | A-CONFIRMED | `services/market-context-engine.ts:898` `getConstant<number>('multi_tf_agreement', 'b68_1_confirmed_score', RES_KEY),` ; `services/market-context-engine.ts:911` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:376 .. services/autonomy-scheduler.ts:29 |
| A177 | A-CONFIRMED | `services/market-context-engine.ts:899` `getConstant<number>('multi_tf_agreement', 'b68_1_conflicted_score', RES_KEY),` ; `services/market-context-engine.ts:911` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:376 .. services/autonomy-scheduler.ts:29 |
