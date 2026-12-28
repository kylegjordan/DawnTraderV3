# OBJ-2 class A — chunk Q13 settled (method r4 + amendments 1 and 2)

Pin `8c8b46bf6`. Inputs `inputs/Q13.tsv` (19 rows); reader A = `OBJ2_RERUN_PIN.md`; reader B = `OBJ2_Q13_READER_B.md`; diff `python OBJ2_DIFF.py Q13`. Live-key legs from `OBJ2_DEPLOY_GAP.tsv` (deployed `bf656884c`, read 2026-12-26T16:09:38Z): 12 READABLE, 7 STAMPED (A214-A220, `signal-orchestrator.ts` changed in the gap), none UNREADABLE. Every DISAGREE settled by me at the pin; losing reading verbatim.

## Counts
| class | rows |
|---|---|
| AGREE | 12 (A214-A216, A221, A223-A227, A229-A231) |
| WILDCARD (w1, not tallied) | 1 (A217) |
| DISAGREE, settled for A | **0** |
| DISAGREE, settled for B | **3** (A222, A228, A232) — 1 mechanism |
| **DOMINATED, out of the denominator** (Langston 1586427255968764059) | **3** (A218-A220, folded into A214-A216) |

**Running total (Q01-Q13, amendment 2 basis):** 5 for A : 98 for B, 1 neither, over 104 scored disagreements (rows); 2 unreadable live-key legs excluded (A083, A085). **Re-cut by the dominance ruling and correction 1: 5 for A : 96 for B, 1 neither, over 102; 1 unreadable (A085); 3 dominated (A218-A220).** Stop rule not triggered.

## Settled rows
| id | lead | reader B | settled | handler · basis at the pin |
|---|---|---|---|---|
| A218-A220 | A-CONFIRMED | NOT-FAIL-CLOSED | **DOMINATED — not scored; folded into A214-A216 (agreed A-CONFIRMED)** | **Re-cut (Langston 1586427255968764059, re-derived at the pin):** `:1213` `_mtGlobalKey` is all-`*`, and `:1243-1245` read the same three tuples the callback reads at `:3762-3764`. Every `signals.push` is gated on a build that passes `:1243`, so the filter's `if (signals.length > 0)` (`:3727`) entails the earlier read succeeded. With the row missing, the first build throws, the catch at `:3781` fires with `signals` empty and `:3793` returns `[]`: no signal. The callback leg is reachable only if the cache entry is lost between build and filter, a race, not the missing-row population. The first reading (NFC on the callback leg) is kept below for the record. |
| *(superseded)*  A218-A220 | A-CONFIRMED ("enclosing catch at :3781 supplies no value") | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED (for B)** | **Handler: `evaluateSymbol` catch, `signal-orchestrator.ts:3781-3793`.** The three pWin reads sit inside the NetEV pre-filter callback (`:3731-3772`) with no try. A throw leaves the callback before `signals.length = 0; signals.push(...evFilteredSignals)` (`:3777-3778`), the catch logs, and `return signals;` (`:3793`) returns the **unfiltered** sized signals: the NetEV>0 filter is skipped. The lead stopped at "supplies no value", the A082 pattern. **Reach caveat (for Langston):** the same three keys are read at `:1243-1245` in `buildSizedSignalForStrategy`, which runs first in the same evaluation, so under a steady absence that read fails first; this site's skip needs the row or cache to change between the two reads. Class is the site's handler behaviour; the reach is recorded, not netted. Reader B's note that these signals were already queued inside the build (`:1793`) before this filter: NOT RE-READ. |
| A222 | RECLASS-C silent | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED (for B)** | **Handler: none — `getCachedNumbersForModule` returns a partial map and a missing key reads `undefined`.** `strategy-engine.ts:172` `(indicators.dbsScore ?? 0) <= c['counter_trend_long_dbs_floor']` is false for `undefined`, so the counter-trend long exclusion is skipped; `:199` the history guard likewise. The `?? DEFAULT_MAX_HOLDING_MS` (`:188`) and `?? 1` (`:222`) substitutions the lead saw are real but not the least safe leg. |
| A228 | RECLASS-C silent | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED (for B)** | same mechanism, breakout: `:629` `priceHistory.length < minConsolidationBars + 5` is false when the bar count is `undefined` (NaN), so the minimum-history guard is skipped; detectRange then runs on its own parameter defaults. |
| A232 | RECLASS-C silent | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED (for B)** | same mechanism, vwap bounce: `:948` `priceHistory.length < c['min_history_bars']` false for `undefined`, guard skipped. |

## Mechanism note
A222/A228/A232 are one mechanism across the strategy detectors: a non-required module read plus a comparison against a missing key evaluates false and skips the guard, silently. The agreeing rows A223, A225, A229 and A231 are the same mechanism (both readers NFC). For the write-up's handler column: **"strategy-engine undefined-comparison guard skip"**, 7 rows in Q13.

## Configuration line (rule 15)
A221 (agreement, `strategy.<name>.max_holding_ms`): for vwap_pullback and breakout only a strategy row with the asset class dropped exists (w2). Same pattern on the detector keys in A222-A232 (`(*,*,<strategy>,*)` only). Recorded for the write-up.

## Spot-check (amendment 1)
A224 (agreement, RECLASS-C silent): `strategy-engine.ts:337` `getCachedConstant(... 'exit_type_default' ...) ?? 'target'`, a coded literal on miss, silent. Holds.

## Losing readings, verbatim
| A218 | A-CONFIRMED | `services/signal-orchestrator.ts:3762` `minPWin:      getCachedNumberRequired('expectancy_kernel',     'pwin_floor',     { exchange: '*', assetClass: …` ; `services/module-constants-service.ts:498` `throw new Error(` | throws; enclosing catch at :3781 supplies no value | REACHED: services/signal-orchestrator.ts:2445 .. index.ts:620 |
| A219 | A-CONFIRMED | `services/signal-orchestrator.ts:3763` `maxPWin:      getCachedNumberRequired('expectancy_kernel',     'pwin_ceiling',   { exchange: '*', assetClass: …` ; `services/module-constants-service.ts:498` `throw new Error(` | throws; enclosing catch at :3781 supplies no value | REACHED: services/signal-orchestrator.ts:2445 .. index.ts:620 |
| A220 | A-CONFIRMED | `services/signal-orchestrator.ts:3764` `diPWinFactor: getCachedNumberRequired('directional_integrity', 'di_pwin_factor', { exchange: '*', assetClass: …` ; `services/module-constants-service.ts:498` `throw new Error(` | throws; enclosing catch at :3781 supplies no value | REACHED: services/signal-orchestrator.ts:2445 .. index.ts:620 |
| A222 | RECLASS-C | `services/strategy-engine.ts:171` `const c = getCachedNumbersForModule('strategy.vwap_pullback', _SE_KEY('vwap_pullback', assetClass));` ; `services/strategy-engine.ts:188` `: (c['max_holding_ms'] ?? DEFAULT_MAX_HOLDING_MS);` ; `services/strategy-engine.ts:222` `const volConfirmEnabled = (c['volume_confirmation_enabled'] ?? 1) !== 0;` | silent | REACHED: services/signal-orchestrator.ts:3139 .. index.ts:620 |
| A228 | RECLASS-C | `services/strategy-engine.ts:616` `const c = getCachedNumbersForModule('strategy.breakout', _SE_KEY('breakout', assetClass));` ; `services/strategy-engine.ts:627` `: (c['max_holding_ms'] ?? DEFAULT_MAX_HOLDING_MS);` ; `services/strategy-engine.ts:659` `const volConfirmEnabled = (c['volume_confirmation_enabled'] ?? 1) !== 0;` | silent | REACHED: services/signal-orchestrator.ts:3197 .. index.ts:620 |
| A232 | RECLASS-C | `services/strategy-engine.ts:941` `const c = getCachedNumbersForModule('strategy.vwap_bounce', _SE_KEY('vwap_bounce', assetClass));` ; `services/strategy-engine.ts:975` `const volConfirmEnabled = (c['volume_confirmation_enabled'] ?? 1) !== 0;` | silent | REACHED: services/signal-orchestrator.ts:3263 .. index.ts:620 |
