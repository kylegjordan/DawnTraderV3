# OBJ-2 class A — chunk Q08 settled (method r4 + amendment 1)

Pin `8c8b46bf6`. Inputs `inputs/Q08.tsv` (16 rows); reader A = `OBJ2_RERUN_PIN.md`; reader B = `OBJ2_Q08_READER_B.md`; diff `python OBJ2_DIFF.py Q08`. Every DISAGREE settled by me at the pin; losing reading verbatim.

## Counts
| class | rows |
|---|---|
| AGREE | 4 (A126-A129) |
| WILDCARD | 0 |
| DISAGREE, settled for A | **0** |
| DISAGREE, settled for B | **12** (A130-A141) |

**Running total (Q01-Q08):** 3 for A : 45 for B, 1 neither, 49 disagreements. Stop rule not triggered. **Weighting note:** A131-A141 are 11 rows on ONE handler (the MCE refresh catch), so this chunk adds one independent mechanism, not eleven; the write-up reports mechanisms alongside rows.

## Settled rows
| id | lead | reader B | settled | basis at the pin |
|---|---|---|---|---|
| A130 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | `resolveFillPolicy` (`maker-taker-config.ts:87`): the RTB refresh catches (`ready_to_buy_service.ts:894-895`, `:1241-1242`) keep the generation-time snapshot / stored economics (`:1279-1282`), the seam settled for A125 (Q07). Other callers refuse; least safe = C. |
| A131-A138 | A-CONFIRMED ("refresh catch keeps the prior DB value or stays null") | RECLASS-C | **RECLASS-C logged (for B)** | `refreshMacroConfig` (`market-context-engine.ts:482-515`) throws on any undefined constant. First refresh: logged, retried, nothing set (`:389-393`). **Every later refresh: the per-group catch (`:410-417`) logs `keeping prior cached value` and the earlier macro config stays in use.** The lead's own evidence names the stored prior. Reader B marked the cell "silent"; the stored-prior path is logged (console.error), so the row is C logged. Reader B's xStock w1 leg recorded, not tallied. |
| A139-A141 | A-CONFIRMED | RECLASS-C | **RECLASS-C logged (for B)** | `refreshPhaseConfig` (`:577-600`), same per-group catch (`:410-417`): prior phase boundaries and weights kept, logged. |

## Configuration line (rule 15, for the write-up)
**crypto_spot reads the all-`*` row for every `macro_modifier` and `regime_phase` constant in this chunk** — live keys hold only `(*,*,*,*)` (2026-04-28, b67.1/b67.2 migrations) and `(*,xstock_spot,*,*)` (2026-05-25, `b79.0n.confidence-chain-seed`); there is no crypto_spot row. The code's own comment (`server/services/market-context-engine.ts:571-574` at the pin `8c8b46bf6`, the `refreshPhaseConfig` doc comment: *"per-class JSONB blob — crypto_spot has 18 strategies × 3 phases"*; at `44fae70e3` the same text sits at `:438-440`) describes "per-class JSONB blob — crypto_spot has 18 strategies × 3 phases"; the per-class seed wrote the xStock row only, so crypto runs on the pre-per-class global. Asset class dropped (w2) ⇒ a configuration line, same class as Q04 A065. NOT a defect claim: whether crypto deliberately shares the global row is a provenance question for the write-up.

## Spot-checks (amendment 1)
- A126-A129 (agreement, A-CONFIRMED): NOT RE-READ.

## Losing readings, verbatim
| A130 | A-CONFIRMED | `services/maker-taker-config.ts:87` `return getCachedStringRequired(` ; `services/module-constants-service.ts:525` `throw new Error(` | throws | REACHED: startup/b72-warmup.ts:305 .. index.ts:310 |
| A131 | A-CONFIRMED | `services/market-context-engine.ts:492` `getConstant<number>('macro_modifier', 'b67_1_btc_dominance_weight', RES_KEY),` ; `services/market-context-engine.ts:511` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:368 .. services/autonomy-scheduler.ts:29 |
| A132 | A-CONFIRMED | `services/market-context-engine.ts:493` `getConstant<number>('macro_modifier', 'b67_1_funding_weight', RES_KEY),` ; `services/market-context-engine.ts:511` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:368 .. services/autonomy-scheduler.ts:29 |
| A133 | A-CONFIRMED | `services/market-context-engine.ts:494` `getConstant<number>('macro_modifier', 'b67_1_mcap_momentum_weight', RES_KEY),` ; `services/market-context-engine.ts:511` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:368 .. services/autonomy-scheduler.ts:29 |
| A134 | A-CONFIRMED | `services/market-context-engine.ts:495` `getConstant<number>('macro_modifier', 'b67_1_modifier_min', RES_KEY),` ; `services/market-context-engine.ts:511` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:368 .. services/autonomy-scheduler.ts:29 |
| A135 | A-CONFIRMED | `services/market-context-engine.ts:496` `getConstant<number>('macro_modifier', 'b67_1_modifier_max', RES_KEY),` ; `services/market-context-engine.ts:511` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:368 .. services/autonomy-scheduler.ts:29 |
| A136 | A-CONFIRMED | `services/market-context-engine.ts:497` `getConstant<number>('macro_modifier', 'b67_1_external_feed_stale_seconds', RES_KEY),` ; `services/market-context-engine.ts:511` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:368 .. services/autonomy-scheduler.ts:29 |
| A137 | A-CONFIRMED | `services/market-context-engine.ts:498` `getConstant<number>('macro_modifier', 'b67_1_zscore_min_sample_count', RES_KEY),` ; `services/market-context-engine.ts:511` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:368 .. services/autonomy-scheduler.ts:29 |
| A138 | A-CONFIRMED | `services/market-context-engine.ts:499` `getConstant<boolean>('macro_modifier', 'b67_1_asset_class_no_op_active', RES_KEY),` ; `services/market-context-engine.ts:511` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:368 .. services/autonomy-scheduler.ts:29 |
| A139 | A-CONFIRMED | `services/market-context-engine.ts:587` `getConstant<number>('regime_phase', 'b67_2_early_phase_max_hours', RES_KEY),` ; `services/market-context-engine.ts:596` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:369 .. services/autonomy-scheduler.ts:29 |
| A140 | A-CONFIRMED | `services/market-context-engine.ts:588` `getConstant<number>('regime_phase', 'b67_2_prime_phase_max_hours', RES_KEY),` ; `services/market-context-engine.ts:596` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:369 .. services/autonomy-scheduler.ts:29 |
| A141 | A-CONFIRMED | `services/market-context-engine.ts:589` `getConstant<Record<string, number>>('regime_phase', 'b67_2_strategy_phase_weights', RES_KEY),` ; `services/market-context-engine.ts:596` `throw new Error(` | loader throws on undefined; refresh catch keeps the prior DB value or stays null | REACHED: services/market-context-engine.ts:369 .. services/autonomy-scheduler.ts:29 |
