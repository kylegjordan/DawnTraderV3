# The 11 SHARED warnings: hand-read

CC-A, 2026-12-24, at the pin `8c8b46bf6`. **NOT RE-READ.**

**What the warning says.** A card's exit-shape table holds a cell whose fork labels are a subset of other cells'
labels (for example `F1`, `F2` and a member cell `F1,F2`). A read with no clause for the member cell is cleared by
the `F1` or `F2` clause, which was written for different members. path_check lists these and does not fail them
(`path_check.py`, the `SHARED` block; Langston `1585670289881178133` R1 condition 1 makes only IDENTICAL label sets an error).

**Method.** For each of the three cards, every read row: is the member cell either given its own member-qualified
clause, or covered in substance by the clause that clears it? Checked against the code at the pin.

| card · cell | members in the cell | rows without their own clause | verdict |
|---|---|---|---|
| C1.5#1 cells 1-3 (`F1`, `F2`, `F1,F2`) | `F1,F2`: dbsScore null; category, slope nullish; atr nullish otherwise | A3 (fx5-scanner.ts:1104, the log line) | ✓ A3's `F1` clause names the null-dbsScore member (0 from `:1077`) and the category, slope and atr members (unaffected). A1, A2, A4 carry the member clause. |
| C7.2#1 cells 1-3 (`F3`, `F4`, `F3,F4`) | `F3,F4`: DI null, VolNoise null, class and geometry valid | A5-A12, A15-A17, A20, A21 | ✓ A5-A12, A15-A17 read levelGeometry, prices, sourcePool, dbsScore or a spread whose DI/VolNoise keys are overwritten at `:624`: unaffected for the null members. A20/A21's `F3`/`F4` clauses name the `:566`/`:567` default for a null value. The `:566`/`:567`/`:605`/`:606`/`:624` reads that do read DI or VolNoise carry the member clause. |
| C2.17#1 cells 1-4 (`F1`, `F2`, `F3`, `F1,F2`) | `F1,F2`: target not a number, entry or stop invalid | A1, A2 | ✓ validation returns at the first failure (`signal-orchestrator.ts:3847-3852`); `F1`'s clause states the entry-invalid case and `F2`'s reason (`:3850`) is the one returned when only stop is invalid. |
| **C2.17#1 cell 6 (`F1,F2,F3`)** | confidence not a number, prices **invalid or misordered** | A1, A2 | ✗ **fixed.** With valid but misordered prices the validator returns at `:3854` (stop at or above entry) or `:3856` (target at or below entry), before confidence at `:3857`. No clause cited either line; the `F1`/`F2`/`F3` clauses cite `:3848`/`:3850`/`:3852`. The outcome (typed negative, dropped at E1) was right; the cited line was not, and no fork's PATH reached `:3853`-`:3856`. A member-qualified clause alone was refused by path_check (pc85: 2 FAIL, the cited line is not on any PATH), so the card now has two forks: **F5** (prices valid, stop at or above entry: `:3853 → :3854 → E1`) and **F6** (stop below entry, target at or below entry: `:3855 → :3856 → E1`); cell 6 narrows to "a price invalid"; E1's taken list and A1/A2's clauses gain F5 and F6. |

**Result: 11 cells on 3 cards. 10 hold. 1 had an unreached sub-member, now its own two forks in `PATH_CARDS_C02_FILLED.md`; path_check re-run as pc86.**
A clause-level miss of this shape is invisible to path_check by design: it checks that a clause exists per cell label, not that the clause speaks for every member in the cell.
