# OBJ-2 class A — chunk Q17 settled (method r4 + amendments 1 and 2, correction 1)

Pin `8c8b46bf6`. Inputs `inputs/Q17.tsv` (3 rows); reader A = `OBJ2_RERUN_PIN.md`; reader B = `OBJ2_Q17_READER_B.md`; diff `python OBJ2_DIFF.py Q17`. Live-key legs from `OBJ2_DEPLOY_GAP.tsv`: all 3 READABLE.

## Counts
| class | rows |
|---|---|
| AGREE | 3 (A290 NFC, A291 NFC, A292 A-CONFIRMED) |
| DISAGREE | **0** |

**Running total (Q01-Q17):** unchanged at 5 for A : 104 for B, 1 neither, over 110 scored disagreements (rows); 1 unreadable (A085). Stop rule not triggered.

## For the write-up
A290 (`support-bounce.ts:172`) and A291 (`volatility-edge.ts:80`) are the partial-map exclusion skip again — both readers agree NFC, so they enter the mechanism column as agreed rows, not as settled disagreements. A291 also carries a w1 for `target_exit_atr_multiplier` on crypto_spot (not tallied). A292 (`volatility-edge.ts:100`, `getCachedNumberRequired`, no catch in the detector) is fail-closed, like A278.
