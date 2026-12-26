# OBJ-2 class A — chunk Q02 settled (method r4, `Langston Design Asks/B_MECHANICS_AUDIT_OBJ2_METHOD_r4.md`)

Pin `8c8b46bf6`. Inputs `inputs/Q02.tsv` (18 rows); reader A = `OBJ2_RERUN_PIN.md`; reader B = `OBJ2_Q02_READER_B.md` (read the live keys); diff `python OBJ2_DIFF.py Q02`. Every DISAGREE settled by me at the pin; losing reading verbatim. Wildcard rows re-checked against `OBJ2_LIVE_KEYS.csv` by me.

## Counts

| class | rows |
|---|---|
| AGREE | 5 (A027 A031 A032 A033 A038) |
| WILDCARD (counted apart) | 7 |
| DISAGREE, settled for A | **0** |
| DISAGREE, settled for B | **6** |
| DISAGREE, settled for neither | 0 |

**Running total (Q01+Q02):** 0 for A : 15 for B, 15 disagreements. Stop rule (worse than 2:1 toward A at 20+) not triggered.

**Same pattern as Q01:** the six are Required readers the lead classed on "the accessor throws" without a catch walk; the RTB retirement-ask catch turns the throw into a refused price, and the SQE then skips the EntryWindow gate.

## Settled rows

| id | lead | reader B | settled | basis at the pin |
|---|---|---|---|---|
| A021 | A-CONFIRMED | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED** (for B) | readXstockSigmaCacheConfig is called inside the try at rtb-retirement-ask.ts:66 (try :43, catch :88 returns `{ ok: false }`); at birth server/core/filters/signal_quality_evaluator.ts:357 sets `skip_price_refused` and the EntryWindow gate is not judged (the same seam settled for A015 in Q01). The exit, VTS and sigma-kick callers refuse (A); the row takes the least safe. Read at the pin. |
| A022 | A-CONFIRMED | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED** (for B) | same function (readXstockSigmaCacheConfig, mark-staleness-config.ts:44-52) and same callers as A021. |
| A023 | A-CONFIRMED | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED** (for B) | same function (readXstockSigmaCacheConfig, mark-staleness-config.ts:44-52) and same callers as A021. |
| A024 | A-CONFIRMED | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED** (for B) | same function (readXstockSigmaCacheConfig, mark-staleness-config.ts:44-52) and same callers as A021. |
| A025 | A-CONFIRMED | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED** (for B) | same function (readXstockSigmaCacheConfig, mark-staleness-config.ts:44-52) and same callers as A021. |
| A026 | A-CONFIRMED | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED** (for B) | same function (readXstockSigmaCacheConfig, mark-staleness-config.ts:44-52) and same callers as A021. |

## Wildcard rows (live table)

Classed RECLASS-C per C-2, kind marked; not counted for A or B; w2 awaits Langston's ruling (r4 §2).

| id | kind | live rows |
|---|---|---|
| A028 | w2 | xstock_spot pattern_rsi_min, class row with strategy `*` only; key strategy `pattern` |
| A029 | w2 | xstock_spot pattern_rsi_max, same shape |
| A030 | w2 | xstock_spot pattern_final_score_min, same shape |
| A034 | w1 | min_rr_unknown_floor: crypto_spot, xstock_spot AND all-`*` |
| A035 | w1 | reach_atr_max_unknown_floor: crypto_spot, xstock_spot AND all-`*` |
| A036 | w1/w2 | min_rr: 9 crypto and 6 xStock strategy rows plus each class `*` row; w1 for those strategies, w2 for any other |
| A037 | w1/w2 | reach_atr_max: crypto strong_bull_trend, xStock strong_bull_trend and vwap_pullback, plus each class `*` row; w1 for those, w2 otherwise |

## Amendment 1 (Langston 1586402383418626201): w2 is fail-closed, not a substitution
**A028-A030** stay A-CONFIRMED: w2 with only `strategy: pattern` dropped, class matches: no line. **A034, A035** w1: RECLASS-C under `absent`. **A036, A037** w1 for the strategies with their own row (losing it silently resolves the class row), class matches throughout: RECLASS-C under `absent`. Tally unchanged.

## Losing readings, verbatim

| A021 | A-CONFIRMED | `asset_classes/xstock_spot/mark-staleness-config.ts:46` `windowMs: getCachedNumberRequired('mark_staleness', 'sigma_window_ms', XSTOCK_KEY),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: services/active-execution-engine.ts:3529 .. index.ts:620 |
| A022 | A-CONFIRMED | `asset_classes/xstock_spot/mark-staleness-config.ts:47` `refreshAfterMs: getCachedNumberRequired('mark_staleness', 'sigma_refresh_after_ms', XSTOCK_KEY),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: services/active-execution-engine.ts:3529 .. index.ts:620 |
| A023 | A-CONFIRMED | `asset_classes/xstock_spot/mark-staleness-config.ts:48` `maxAgeMs: getCachedNumberRequired('mark_staleness', 'sigma_max_age_ms', XSTOCK_KEY),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: services/active-execution-engine.ts:3529 .. index.ts:620 |
| A024 | A-CONFIRMED | `asset_classes/xstock_spot/mark-staleness-config.ts:49` `minObservations: getCachedNumberRequired('mark_staleness', 'sigma_min_observations', XSTOCK_KEY),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: services/active-execution-engine.ts:3529 .. index.ts:620 |
| A025 | A-CONFIRMED | `asset_classes/xstock_spot/mark-staleness-config.ts:50` `classwidePercentile: getCachedNumberRequired('mark_staleness', 'sigma_classwide_percentile', XSTOCK_KEY),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: services/active-execution-engine.ts:3529 .. index.ts:620 |
| A026 | A-CONFIRMED | `asset_classes/xstock_spot/mark-staleness-config.ts:51` `queryTimeoutMs: getCachedNumberRequired('mark_staleness', 'sigma_query_timeout_ms', XSTOCK_KEY),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: services/active-execution-engine.ts:3529 .. index.ts:620 |
| A028 | A-CONFIRMED | `asset_classes/xstock_spot/pattern-pool-filters.ts:54` `get RSI_MIN(): number { return getCachedNumberRequired('pattern_pool_gates', 'pattern_rsi_min', _PATTERN_KEY);…` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | UNREACHED: no importer of XSTOCK_PATTERN_POOL_THRESHOLDS (server grep) |
| A029 | A-CONFIRMED | `asset_classes/xstock_spot/pattern-pool-filters.ts:55` `get RSI_MAX(): number { return getCachedNumberRequired('pattern_pool_gates', 'pattern_rsi_max', _PATTERN_KEY);…` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | UNREACHED: no importer of XSTOCK_PATTERN_POOL_THRESHOLDS (server grep) |
| A030 | A-CONFIRMED | `asset_classes/xstock_spot/pattern-pool-filters.ts:70` `get FINAL_SCORE_FLOOR(): number { return getCachedNumberRequired('pattern_pool_gates', 'pattern_final_score_mi…` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: via pattern-pool-dispatch.ts:77 -> core/filters/signal_quality_evaluator.ts:500 |
| A034 | A-CONFIRMED | `core/calculations/expectancy.ts:254` `minRR:       getCachedNumberRequired('expectancy_gates', 'min_rr_unknown_floor',        _classKey),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: asset_classes/xstock_spot/eval-cycle.ts:773 .. index.ts:1049 |
| A035 | A-CONFIRMED | `core/calculations/expectancy.ts:255` `reachAtrMax: getCachedNumberRequired('expectancy_gates', 'reach_atr_max_unknown_floor', _classKey),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: asset_classes/xstock_spot/eval-cycle.ts:773 .. index.ts:1049 |
| A036 | A-CONFIRMED | `core/calculations/expectancy.ts:269` `minRR:       getCachedNumberRequired('expectancy_gates', 'min_rr',        _strategyKey),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: asset_classes/xstock_spot/eval-cycle.ts:773 .. index.ts:1049 |
| A037 | A-CONFIRMED | `core/calculations/expectancy.ts:272` `reachAtrMax: getCachedNumberRequired('expectancy_gates', 'reach_atr_max', _strategyKey),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: asset_classes/xstock_spot/eval-cycle.ts:773 .. index.ts:1049 |
