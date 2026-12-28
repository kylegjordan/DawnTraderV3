# OBJ-2 class A — chunk Q07 settled (method r4 + amendment 1)

Pin `8c8b46bf6`. Inputs `inputs/Q07.tsv` (20 rows); reader A = `OBJ2_RERUN_PIN.md`; reader B = `OBJ2_Q07_READER_B.md`; diff `python OBJ2_DIFF.py Q07`. Every DISAGREE settled by me at the pin; losing reading verbatim.

## Counts
| class | rows |
|---|---|
| AGREE | 10 |
| WILDCARD (w1 only, counted apart) | 1 (A108) |
| DISAGREE, settled for A | **1** (A109 — caused by my own brief wording, see below) |
| DISAGREE, settled for B | **7** (A106, A116-A120, A125) |
| DISAGREE, settled for neither | **1** (A115) |

**Running total (Q01-Q07):** 3 for A : 33 for B, 1 neither, 37 disagreements. Stop rule not triggered.

## Settled rows
| id | lead | reader B | settled | basis at the pin |
|---|---|---|---|---|
| A106 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | `amr-weather-report.ts:138` throws inside the weather cycle; `:584-586` warns and the held posture is served (`:615-622`), the seam settled for A105 in Q06. |
| A109 | A-CONFIRMED (refuses admission) | RECLASS-C logged | **A-CONFIRMED (for A)** | `exploration-lane.ts:172-175`: a missing switch is detected and the admission is **refused** with an explicit reason (`lane_disabled_or_unseeded (fail-closed)`). Reader B applied the coded-literal rule I added after Q06 A098. The difference: A098's catch returns `false` as if it were the setting's value, silently; here the code names the missing row and denies the admission. **The over-call is my wording's, not reader B's judgement**; the brief is corrected below. Counted for A (the conservative direction for the stop rule), cause recorded. |
| A115 | NOT-FAIL-CLOSED | A-CONFIRMED | **RECLASS-C logged (neither)** | A missing funding weight throws inside `fetchBinanceFunding`; the catch (`external-macro-feed.ts:403-409`) warns and returns `{}`, so no funding value is pushed this poll (`:425`). The macro modifier then runs on the existing funding window, or returns `1.0` with `fallbackActive` when a z-score is null (`macro-modifier.ts:266-275`). Not a skipped gate (lead), and not a refusal (reader B): the modifier runs on older or neutral inputs, logged. The poll-interval read at `:539` refuses (A); the row takes the least safe. |
| A116 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | `resolveFillEconInputs` (`fill-econ-inputs.ts:30-47`): the engine caller refuses (`active-execution-engine.ts:8251-8255`), but the RTB refresh caller's catch (`ready_to_buy_service.ts:1241-1244`) leaves the re-price null and the stored economics feed the SQE (`:1279-1280`), the seam settled for A082 in Q05. Reader B's w1 on `absent` recorded, not tallied. |
| A117 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | same function and callers as A116. |
| A118 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | same (`:45`). |
| A119 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | same (`:46`). |
| A120 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | same (`:47`). |
| A125 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | `maker-taker-config.ts:31`: the RTB refresh catch at `:894-895` keeps the generation-time snapshot and `fill-econ-inputs.ts:50` reaches the same `:1241` fallback; the engine, orchestrator, VTS and xStock callers refuse. Least safe = C logged. |

## Brief correction (my wording)
The coded-literal rule now reads: a literal returned **as if it were the setting's value** (a catch returning `false`/`0`/`1`, or `=== true` on a missing row) is a substitution; **a branch that detects the missing row and refuses the action, naming the reason, is fail-closed.**

## Losing readings, verbatim
| A106 | A-CONFIRMED | `services/amr-weather-report.ts:138` `return getCachedNumberRequired('amr_weather_rules', name, ruleKey(assetClass));` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: services/amr-weather-report.ts:410 .. services/autonomy-scheduler.ts:75 |
| A109 | RECLASS-C | absent | absent=C; throw=A; wildcard: none live | sync | logged: console.log (EXPLORATION_DECLINE, signal-orchestrator.ts:1421) | - | - | Site `exploration-lane.ts:172` `getCachedConstant<boolean>('exploration_lane', 'enabled', key)`, key (*, assetClass, *, *); live crypto_spot and xstock_spot only. `:173-175` `if (enabled !== true) { return { admit: false, reason: 'lane_disabled_or_unseeded (fail-closed)', ...` : a missing row reads as the switch OFF (brief's coded-literal rule). Throw: only production caller `signal-orchestrator.ts:1412`, catch `:1424-1425` `console.warn(...EXPLORATION_ERR... falling through to normal reject`. Warmed by `b72-warmup.ts`. |
| A115 | NOT-FAIL-CLOSED | `services/external-macro-feed.ts:75` `const v = await getConstant<T>('macro_modifier', name, RESOLUTION_KEY as any);` ; `services/external-macro-feed.ts:408` `return {};` | missing funding weight: throw caught, logged, funding rate omitted (the poll-interval use at :539 does refuse) | REACHED: services/external-macro-feed.ts:539 .. services/autonomy-scheduler.ts:35 |
| A115 | A-CONFIRMED | absent+throw | absent=A; throw=A | await | - | - | - | Site `external-macro-feed.ts:75` `await getConstant<T>('macro_modifier', name, RESOLUTION_KEY)`, key all `*` (wildcard not applicable); `:76-81` undefined throws. Live global rows exist for the three names read. Uses: `:396-397` funding weights inside `fetchBinanceFunding`; its catch (`:403-409`) `console.warn('[B67.1][feed] Binance fetch failed:'` returns `{}`, so no weighted funding rate is computed, the snapshot is partial (downstream `computeMacroModifier` returns its own value 1.0 with fallbackActive when a z-score is null, `macro-modifier.ts:269-275`). `:539` `pollIntervalSec = await readConstStrict<number>('b67_1_external_feed_cache_seconds')` in `initExternalMacroFeed`; only caller `autonomy-scheduler.ts:35-36` `.catch(... console.error('[B67.1][SCHEDULER] External macro feed init failed:'`; no timer is started. `restoreFeedState()` has already run, so a snapshot persisted on disk stays readable (not a substitute for the setting). |
| A116 | A-CONFIRMED | `services/fill-econ-inputs.ts:36` `const base = getCachedNumberRequired('scoring_base', 'flat_pwin_base', ck);` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: core/rtb/ready_to_buy_service.ts:1222 .. index.ts:511 |
| A117 | A-CONFIRMED | `services/fill-econ-inputs.ts:37` `const frictionCoverageK = getCachedNumberRequired('entry_gate', 'entry_friction_coverage_k', ck);` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: core/rtb/ready_to_buy_service.ts:1222 .. index.ts:511 |
| A118 | A-CONFIRMED | `services/fill-econ-inputs.ts:45` `minPWin: getCachedNumberRequired('expectancy_kernel', 'pwin_floor', gk),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: core/rtb/ready_to_buy_service.ts:1222 .. index.ts:511 |
| A119 | A-CONFIRMED | `services/fill-econ-inputs.ts:46` `maxPWin: getCachedNumberRequired('expectancy_kernel', 'pwin_ceiling', gk),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: core/rtb/ready_to_buy_service.ts:1222 .. index.ts:511 |
| A120 | A-CONFIRMED | `services/fill-econ-inputs.ts:47` `diPWinFactor: getCachedNumberRequired('directional_integrity', 'di_pwin_factor', gk),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: core/rtb/ready_to_buy_service.ts:1222 .. index.ts:511 |
| A125 | A-CONFIRMED | `services/maker-taker-config.ts:31` `const g = (constant: string) => getCachedNumberRequired('maker_taker', constant, key);` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: asset_classes/xstock_spot/eval-cycle.ts:884 .. index.ts:1049 |
