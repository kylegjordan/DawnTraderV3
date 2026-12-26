# OBJ-2 class A — chunk Q14 settled (method r4 + amendments 1 and 2)

Pin `8c8b46bf6`. Inputs `inputs/Q14.tsv` (20 rows); reader A = `OBJ2_RERUN_PIN.md`; reader B = `OBJ2_Q14_READER_B.md`; diff `python OBJ2_DIFF.py Q14`. Live-key legs from `OBJ2_DEPLOY_GAP.tsv` (deployed `bf656884c`, read 2026-12-26T16:09:38Z): 8 READABLE, 12 STAMPED (A237, A242-A252; files changed in the gap, all with live rows), none UNREADABLE. Every DISAGREE settled by me at the pin; losing reading verbatim.

## Counts
| class | rows |
|---|---|
| AGREE | 18 (A233, A234, A236-A250, A252) |
| WILDCARD (w1, not tallied) | 1 (A251) |
| DISAGREE, settled for A | **0** |
| DISAGREE, settled for B | **1** (A235) — 1 handler |

**Running total (Q01-Q14, amendment 2 basis):** 5 for A : 99 for B, 1 neither, over 105 scored disagreements (rows); 2 unreadable live-key legs excluded (A083, A085). Stop rule not triggered.

## Settled rows
| id | lead | reader B | settled | handler · basis at the pin |
|---|---|---|---|---|
| A235 | NOT-FAIL-CLOSED ("effect per key not traced") | A-CONFIRMED | **A-CONFIRMED (for B)** | **Handler: none — partial-map read, undefined comparison.** `detectBullishReversal`, `strategy-engine.ts:1264-1276`: both keys are PASS conditions (`pullbackDepthATR <= c['bullish_reversal_near_vwap_atr']`, `(currentPrice - low24h) >= atr * c['bullish_reversal_above_low_atr']`); `undefined` makes each false, the function returns false and no reversal (so no signal) is found. The same mechanism as Q13's guard skip, with the opposite polarity: where the missing key is a pass condition it fails closed, where it is an exclusion it is skipped. The lead did not trace the polarity. |

## Mechanism note
The partial-map undefined-comparison mechanism (Q13 A222-A232) is **polarity-dependent**: each key must be read for whether it gates a pass (fails closed) or an exclusion (skipped). The write-up's handler column carries it as one mechanism with a per-row polarity, not as one verdict.

## Spot-check (amendment 1)
A247 (agreement, RECLASS-C silent, `max_hold_switch.enabled_vts`): the same family as Q06 A098 (the switch catch returns a coded literal). NOT RE-READ at this site.

## Losing reading, verbatim
| A235 | NOT-FAIL-CLOSED | `services/strategy-engine.ts:1264` `const c = getCachedNumbersForModule('strategy.vwap_pullback', _SE_KEY('vwap_pullback', assetClass));` | bulk read omits a missing key (module-constants-service.ts getCachedNumbersForModule); this site has no presence check, so the lever is undefined. Cold module throws. Effect per key not traced | REACHED: services/strategy-engine.ts:195 .. index.ts:620 |
