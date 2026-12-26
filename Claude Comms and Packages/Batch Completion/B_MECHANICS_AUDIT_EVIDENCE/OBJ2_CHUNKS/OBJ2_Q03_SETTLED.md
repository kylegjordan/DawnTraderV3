# OBJ-2 class A — chunk Q03 settled (method r4 + amendment 1)

Pin `8c8b46bf6`. Inputs `inputs/Q03.tsv` (17 rows); reader A = `OBJ2_RERUN_PIN.md`; reader B = `OBJ2_Q03_READER_B.md`; diff `python OBJ2_DIFF.py Q03` (amendment-1 form).

## Counts
| class | rows |
|---|---|
| AGREE | **17** (A039-A055) |
| WILDCARD | 0 |
| DISAGREE | 0 |

**Running total (Q01-Q03):** 0 for A : 15 for B, 15 disagreements. Stop rule not triggered.

## Spot-checks at the pin (amendment 1: reader B's calls re-read at the same rate as A's)
- **A042 (agreement, A-CONFIRMED; a catch-walk row like Q01's).** `isSignalProfitable` is called at `signal_quality_evaluator.ts:544` with no try; reader B's walk sends the throw to the RTB per-signal catch (row deleted) and the orchestrator catches (no signal built). Unlike Q01's `rtb-retirement-ask` catch, nothing returns a value that skips the gate. Holds.
- **A049 (agreement, RECLASS-C logged; reader B's C-call).** `signal_quality_evaluator.ts:205-216`: the catch around `getSQEModuleDefaults()` substitutes `SQE_DEFAULT_THRESHOLDS` (0.35 / 0.30, `:93-95`) and counts; the warn is rate-limited. Holds.
- **A053 (agreement, A-CONFIRMED).** `amr-gates.ts:173-180`: the catch pushes a `hard_pause` block under `enforce`; under `dry_run` the AMR allows by construction with or without the value. Holds.
- **Wildcard cell absent** on A042, A043, A046-A050, A055: each key is all-`*` (reader B cites the key line), so the leg does not apply. Holds for A042 and A049 by the cited key lines; the rest NOT RE-READ.
