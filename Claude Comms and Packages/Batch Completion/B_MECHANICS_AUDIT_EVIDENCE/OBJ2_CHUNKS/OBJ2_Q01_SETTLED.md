# OBJ-2 class A — chunk Q01 settled (method r3, `Langston Design Asks/B_MECHANICS_AUDIT_OBJ2_METHOD_r3.md`)

Pin `8c8b46bf6`. Inputs: `inputs/Q01.tsv` (20 rows); reader A = the lead `OBJ2_RERUN_PIN.md`; reader B = `OBJ2_Q01_READER_B.md`; diff = `python OBJ2_DIFF.py Q01`. Every DISAGREE row was settled by me at the pin; the losing reading is kept verbatim. AGREE rows are not re-read here (third-reader sample, method r2 §5).

## Counts

| class | rows |
|---|---|
| AGREE | 4 (A005 A010 A014 A020) |
| WILDCARD (lead never read this failure; r3 §4, counted apart) | 7 |
| DISAGREE, settled for A | **0** |
| DISAGREE, settled for B | **9** |
| DISAGREE, settled for neither | 0 |

**Stop rule (r2 §2):** running total 0 for A : 9 for B, under 20 disagreements; the rule fires only when the total runs worse than 2:1 toward A, so it is not triggered.

**What the nine have in common:** every one is a Required reader the lead marked A-CONFIRMED on "the accessor throws" (`module-constants-service.ts:498`), with no catch walk. The catch walk is new in r6; in all nine a handler between the site and the entry point catches the throw and either skips a gate (6) or uses a stored value (3). **This is a method difference, not lead carelessness, and it predicts the same for the rest of the R stratum:** the lead's 150 R A-CONFIRMED rows were all classed without a catch walk.

## Settled rows

| id | lead | reader B | settled | basis at the pin |
|---|---|---|---|---|
| A004 | A-CONFIRMED | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED** (for B) | book-state-tracker.ts:679-683 catches the throw and returns `knobs_missing`; the ENTRY depth gate active-execution-engine.ts:1271 reads it, both book-state arms test `bs.ok` (:1284, :1296) and are skipped, and :1316 returns `pass: true` with no log at that seam (the only `knobs_missing` branch in the engine is the exit loop, :3632). Read at the pin. |
| A011 | A-CONFIRMED | RECLASS-C | **RECLASS-C logged** (for B) | market-indicators.ts:298-299 calls computeXstockFrictionFromStore inside the try; :394-395 calls getXstockFrictionSample; friction-sample-store.ts:153/:160/:169 call all three readers; the catch at market-indicators.ts:380-383 `console.warn` and returns `s.cachedGlobalFriction` (earlier stored score). Read at the pin. PARTIAL (4 sites not walked) can only make the row less safe, not more. |
| A012 | A-CONFIRMED | RECLASS-C | **RECLASS-C logged** (for B) | same path and handler as A011 (minFreshNames at friction-sample-store.ts:169). |
| A013 | A-CONFIRMED | RECLASS-C | **RECLASS-C logged** (for B) | same path and handler as A011 (warmupCycles at friction-sample-store.ts:153). |
| A015 | A-CONFIRMED | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED** (for B) | rtb-retirement-ask.ts:74 calls readXstockMarkStalenessConfig inside the try; the catch :88-91 returns `{ ok: false, reason: read_error:... }`; at birth server/core/filters/signal_quality_evaluator.ts:357 sets `skip_price_refused` and EntryWindow is not judged. Exit (:3528-3535) and VTS select arms refuse (A); the row takes the least safe. Read at the pin. |
| A016 | A-CONFIRMED | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED** (for B) | same function (readXstockMarkStalenessConfig) and same three callers as A015. |
| A017 | A-CONFIRMED | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED** (for B) | same function (readXstockMarkStalenessConfig) and same three callers as A015. |
| A018 | A-CONFIRMED | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED** (for B) | same function (readXstockMarkStalenessConfig) and same three callers as A015. |
| A019 | A-CONFIRMED | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED** (for B) | same function (readXstockMarkStalenessConfig) and same three callers as A015. |

## Wildcard rows (r3 §4) — two kinds, and the split is for your ruling

Reader B applied the brief literally: a broader row is seeded and no explicit-row check guards the site, so `wildcard=C`. I confirmed every seed at the pin. They are not all the same thing:
- **w1 (A009):** a class row AND a broader row exist; losing the class row silently changes the value. A genuine silent substitution.
- **w2 (A001-A003, A006-A008):** only the broader row exists. Today the broader row IS the setting for this key; nothing is missing. Whether that is a substitution depends on whether the setting was meant to be per-class (`CLAUDE.md` rule 15: per-class configuration is the default for behavioural knobs, no silent fallbacks) or global by design. A001 and A002 have no reader anywhere (both readers agree).
Settled here as RECLASS-C per the r3 rule as written, w1/w2 marked; **not counted for A or B.**

| id | kind | seed at the pin |
|---|---|---|
| A001 | w2 | only `('pattern_pool_gates','*','crypto_spot','*','*','pattern_rsi_min','15')` (initial-seed :230, b72 :222); key strategy `pattern` |
| A002 | w2 | only crypto_spot/`*` `pattern_rsi_max` 85 (initial-seed :231, b72 :223); key strategy `pattern` |
| A003 | w2 | only crypto_spot/`*` `pattern_final_score_min` 0.45 (initial-seed :232, b72 :224); key strategy `pattern` |
| A006 | w2 | only all-`*` `pwin_floor` 0.40 (initial-seed :163, b72 :38); key xstock_spot |
| A007 | w2 | only all-`*` `pwin_ceiling` 0.60 (initial-seed :164, b72 :39); key xstock_spot |
| A008 | w2 | only all-`*` `di_pwin_factor` 200 (initial-seed :198, b72 :142); key xstock_spot |
| A009 | w1 | xstock_spot 0.317 AND all-`*` 0.307 (p19-b8-5a :21, :22): deleting the class row would silently resolve 0.307 |

## Live re-check of the wildcard leg (method r4, Langston 1586399007469609084 item 4)
Reader B read the seeds only. I re-read every Q01 key against `OBJ2_LIVE_KEYS.csv` (1,092 live rows, 15:05Z; the count matches Langston's live read, which is the control). **No Q01 classification changes:** pattern_pool_gates rsi_min/rsi_max/final_score_min live = crypto_spot and xstock_spot rows only, strategy `*` (A001-A003 stay w2); pwin_floor, pwin_ceiling, di_pwin_factor live = the all-`*` row only (A006-A008 stay w2); flat_pwin_base live = crypto_spot, xstock_spot and all-`*` (A009 stays w1); book_state (14 rows), amr_friction_sample, mark_staleness, entry_gate entry_window_worse_side_frac, xstock_spot min_ohlc_history_bars live = class rows only, no broader row (every "none seeded" holds live).

## Amendment 1 (Langston 1586402383418626201): w2 is fail-closed, not a substitution
Deleting the only matching row leaves nothing for `scoreRowForKey` to accept, so the Required reader throws (`module-constants-service.ts:489-498`). **w2 comes out of RECLASS-C; wildcard never enters the A:B tally (permanently).** Re-classed: **A001-A003** stay A-CONFIRMED, w2 with only `strategy: pattern` dropped (pattern_pool_gates is seeded per class): no line. **A006-A008** stay A-CONFIRMED, w2 with **asset class dropped**: a configuration line (below). **A009** w1: RECLASS-C under `absent`.
**Configuration-state line (bug-taxonomy outcome 2, working as designed and unaddressed; folded into OBJ-2's output):** the xStock key reads `expectancy_kernel.pwin_floor` (live all-`*` row only, 0.40 seeded), `expectancy_kernel.pwin_ceiling` (all-`*` only, 0.60 seeded) and `directional_integrity.di_pwin_factor` (all-`*` only, 200 seeded), so crypto and xStock share the EV gate's pWin bounds and the DI factor. Recording only; anything more is a proposal for Kyle's list.
Q01 verdicts after amendment: A-CONFIRMED 9 (A001-A003, A005-A008, A010, A020), RECLASS-C 5 (A009 w1, A011-A013, A014), NOT-FAIL-CLOSED 6 (A004, A015-A019). Tally unchanged at 0:9.

## Losing readings, verbatim

| A001 | A-CONFIRMED | `asset_classes/crypto_spot/pattern-pool-filters.ts:34` `get RSI_MIN(): number { return getCachedNumberRequired('pattern_pool_gates', 'pattern_rsi_min', _PATTERN_KEY);…` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | UNREACHED: no importer of PATTERN_POOL_THRESHOLDS; .RSI_MIN read nowhere (server grep) |
| A002 | A-CONFIRMED | `asset_classes/crypto_spot/pattern-pool-filters.ts:35` `get RSI_MAX(): number { return getCachedNumberRequired('pattern_pool_gates', 'pattern_rsi_max', _PATTERN_KEY);…` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | UNREACHED: no importer of PATTERN_POOL_THRESHOLDS; .RSI_MAX read nowhere (server grep) |
| A003 | A-CONFIRMED | `asset_classes/crypto_spot/pattern-pool-filters.ts:44` `get FINAL_SCORE_FLOOR(): number { return getCachedNumberRequired('pattern_pool_gates', 'pattern_final_score_mi…` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: via pattern-pool-dispatch.ts:75 -> core/filters/signal_quality_evaluator.ts:500 |
| A004 | A-CONFIRMED | `asset_classes/xstock_spot/book-state-config.ts:21` `for (const k of BOOK_STATE_KNOBS) out[k] = getCachedNumberRequired(BOOK_STATE_MODULE, k, KEY);` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: asset_classes/xstock_spot/book-state-config.ts:65 .. index.ts:310 |
| A006 | A-CONFIRMED | `asset_classes/xstock_spot/eval-cycle.ts:874` `minPWin: getCachedNumberRequired('expectancy_kernel', 'pwin_floor', _XSTOCK_GK),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws; enclosing catch at :886 supplies no value | REACHED: asset_classes/xstock_spot/scanner.ts:753 .. index.ts:1049 |
| A007 | A-CONFIRMED | `asset_classes/xstock_spot/eval-cycle.ts:875` `maxPWin: getCachedNumberRequired('expectancy_kernel', 'pwin_ceiling', _XSTOCK_GK),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws; enclosing catch at :886 supplies no value | REACHED: asset_classes/xstock_spot/scanner.ts:753 .. index.ts:1049 |
| A008 | A-CONFIRMED | `asset_classes/xstock_spot/eval-cycle.ts:876` `diPWinFactor: getCachedNumberRequired('directional_integrity', 'di_pwin_factor', _XSTOCK_GK),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws; enclosing catch at :886 supplies no value | REACHED: asset_classes/xstock_spot/scanner.ts:753 .. index.ts:1049 |
| A009 | A-CONFIRMED | `asset_classes/xstock_spot/eval-cycle.ts:881` `signalStrength: getCachedNumberRequired('scoring_base', 'flat_pwin_base',` ; `services/module-constants-service.ts:498` `throw new Error(` | throws; enclosing catch at :886 supplies no value | REACHED: asset_classes/xstock_spot/scanner.ts:753 .. index.ts:1049 |
| A011 | A-CONFIRMED | `asset_classes/xstock_spot/friction-sample-store.ts:88` `return getCachedNumberRequired('amr_friction_sample', 'freshness_window_seconds', _FS_KEY) * 1000;` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: asset_classes/xstock_spot/friction-sample-store.ts:160 .. index.ts:1647 |
| A012 | A-CONFIRMED | `asset_classes/xstock_spot/friction-sample-store.ts:91` `return getCachedNumberRequired('amr_friction_sample', 'min_fresh_names', _FS_KEY);` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: asset_classes/xstock_spot/friction-sample-store.ts:169 .. index.ts:1647 |
| A013 | A-CONFIRMED | `asset_classes/xstock_spot/friction-sample-store.ts:94` `return getCachedNumberRequired('amr_friction_sample', 'warmup_cycles', _FS_KEY);` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: asset_classes/xstock_spot/friction-sample-store.ts:153 .. index.ts:1647 |
| A015 | A-CONFIRMED | `asset_classes/xstock_spot/mark-staleness-config.ts:23` `budgetK: getCachedNumberRequired('mark_staleness', 'budget_k', XSTOCK_KEY),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: services/active-execution-engine.ts:3528 .. index.ts:620 |
| A016 | A-CONFIRMED | `asset_classes/xstock_spot/mark-staleness-config.ts:24` `nullStopBudgetPct: getCachedNumberRequired('mark_staleness', 'null_stop_budget_pct', XSTOCK_KEY),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: services/active-execution-engine.ts:3528 .. index.ts:620 |
| A017 | A-CONFIRMED | `asset_classes/xstock_spot/mark-staleness-config.ts:25` `floorMs: getCachedNumberRequired('mark_staleness', 'floor_ms', XSTOCK_KEY),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: services/active-execution-engine.ts:3528 .. index.ts:620 |
| A018 | A-CONFIRMED | `asset_classes/xstock_spot/mark-staleness-config.ts:26` `capMs: getCachedNumberRequired('mark_staleness', 'cap_ms', XSTOCK_KEY),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: services/active-execution-engine.ts:3528 .. index.ts:620 |
| A019 | A-CONFIRMED | `asset_classes/xstock_spot/mark-staleness-config.ts:29` `sigmaFullCreditMs: getCachedNumberRequired('mark_staleness', 'sigma_refresh_after_ms', XSTOCK_KEY),` ; `services/module-constants-service.ts:498` `throw new Error(` | throws | REACHED: services/active-execution-engine.ts:3528 .. index.ts:620 |
