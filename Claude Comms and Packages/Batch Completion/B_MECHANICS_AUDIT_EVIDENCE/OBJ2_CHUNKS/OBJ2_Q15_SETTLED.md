# OBJ-2 class A — chunk Q15 settled (method r4 + amendments 1 and 2)

Pin `8c8b46bf6`. Inputs `inputs/Q15.tsv` (17 rows); reader A = `OBJ2_RERUN_PIN.md`; reader B = `OBJ2_Q15_READER_B.md`; diff `python OBJ2_DIFF.py Q15`. Live-key legs from `OBJ2_DEPLOY_GAP.tsv` (deployed `bf656884c`, read 2026-12-26T16:09:38Z): all 17 STAMPED (site files changed in the gap, live rows present), none UNREADABLE.

## Counts
| class | rows |
|---|---|
| AGREE | 16 (A253-A256, A258-A269) |
| WILDCARD (w1, not tallied) | 1 (A257: three of the four mode confidence floors have a class row and a broader row) |
| DISAGREE | **0** |

**Running total (Q01-Q15, amendment 2 basis):** unchanged at 5 for A : 99 for B, 1 neither, over 105 scored disagreements (rows); 2 unreadable live-key legs excluded (A083, A085). Stop rule not triggered.

## Spot-checks (amendment 1)
- A262 (agreement, A-CONFIRMED): `b72-warmup.ts:383` reads `mark_staleness.floor_ms` inside `warmModuleConstantsForSyncCallers` (`:222`), no inner catch; a throw fails boot. Consistent with the F-0 narrowing in method r4 section 6 (the warmup has no try/catch and boot does not start with a cold module). Holds.
- A269 (agreement, A-CONFIRMED): `:461-467` catches and rethrows with a named message; boot chain. Holds.

## For the write-up
Q15 is the boot-warmup cluster (`b72-warmup.ts`): Required readers on the boot chain, all fail-closed. No disagreement to settle.
