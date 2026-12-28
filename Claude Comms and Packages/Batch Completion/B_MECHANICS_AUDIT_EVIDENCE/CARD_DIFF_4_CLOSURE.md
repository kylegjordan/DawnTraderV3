# B-MECHANICS-AUDIT OBJ-5 — CARD-DIFF 4 closure, and where the +105 orchestrator drift goes

**Status:** closed at `2ef534a54` (2026-12-24). This file is the re-derivable record, because Langston tagged "CARD-DIFF 4" `RULED ON REPORTED FACT` on 2026-12-24 (1585707262045986928, 1585708229558796392).

## What CARD-DIFF 4 was
The per-cell helper pass (643 reads on 55 cards) flagged four reads as CARD-DIFF. In each one, a SHAPE-EXITS cell carried an empty fork list `E<k> ()` on a card with two or more cells. Amendment 3 requires each read to answer every cell through a fork label, and an empty list has no label to answer:

| card | read | file |
|---|---|---|
| `C7.9#2` | A1 | `PATH_CARDS_C04_FILLED.md` |
| `C9.1#2` | A1 | `PATH_CARDS_C05_FILLED.md` |
| `N9#1` | A1 | `PATH_CARDS_C08_FILLED.md` |
| `N9#2` | A1 | `PATH_CARDS_C08_FILLED.md` |

The flag sat on A1 only, but it applied to every read on those cards (the helper's note column did not repeat it).

## How it was closed
In `2ef534a54`, 17 empty cells were labelled (the commit message names each one). The four cards:
- `C9.1#2`: label only. The cell takes F1's route.
- `C7.9#2`: new fork F27 (venue pause or another depth check, `active-execution-engine.ts:8055` true).
- `N9#1` and `N9#2`: new fork F2 (read rejects to the catch at `signal-orchestrator.ts:2777`, then the function ends). E15 and E14 are now taken by F2, where before they were diverted.

## Re-derivation at `0afb59a44` (the head after today's pin-scoped card patches)
The pin checkout is a full tree at `8c8b46bf6` (`PATH_CHECK_PIN.txt` RE-DERIVE line).

1. **The checker still passes.** From `OBJ5_CHECKLIST/ruled/rerun/`, run `python3 path_check.py --pin <pin> --shape-scope SHAPE_SCOPE.tsv PATH_CARDS_C0*_FILLED.md`. It ends `cards 218 · exits 1666 · failures 0`, and its 370 lines are line-for-line identical to the pc86 body in `PATH_CHECK_PIN.txt` once CR is stripped. So the ten patched cells added no FAIL and no WARN.
2. **Positive control (the checker can see this defect).** Copy the folder, then blank three of the labels:
   - `C7.9#2` `E1 (F27) [snapshot null` → `E1 () [snapshot null`
   - `N9#1` `E15 (F2) [read throws · always]` → `E15 () […]`
   - `N9#2` `E14 (F2) [read throws · system context present]` → `E14 () […]`

   Each string occurs once; the edit asserts that. Re-running the same command gives **rc 1, failures 113**, all of the form `N shape cells and this read has no clause for ['']`. 113 = 102 (`C7.9#2`) + 6 (`N9#1`) + 5 (`N9#2`), which equals the per-card read counts in the helper's affected-card table. `C9.1#2` was not blanked in the control.
3. **The 11 empty cells left at head are not this shape.** They are on `C3.5#2`, `C10.5#1`, `C10.5#3`, `X1.3#1`, `X1.3#2`, `X4.11#1`, `X4.11#2`, `X4.11#3`, `X4.11#6`, `N5#1` and `N9#3`. Each card has exactly one SHAPE-EXITS cell and a PATH with no fork labels: one unlabelled path, which `path_check.py`'s docstring allows. There is no fork to name, and with one cell amendment 3 has nothing to tell apart.

## Limits
- The checker shows each read carries a clause for each labelled cell. It does not judge whether a new fork's route is right. That rests on the code reads cited in `2ef534a54`'s message.
- The checker only proves the labels survive at the pin `8c8b46bf6`. Head-current relocation belongs to the freeze pass (pre-audit P-6).

## The +105 orchestrator drift — no first-pass work; it is scope §4(d)
At the graded head `5745e8019`, `signal-orchestrator.ts` is +105 lines from the pin (`CENSUS_RESULT.md:96`; Langston's map in `SHAPE_ANCHOR_RESULT.md:64`). This was listed as an open item alongside CARD-DIFF 4 (OLD `1585706224333361337`).
It needs no first-pass work. Scope §4(d) already obliges the freeze pass, for files on both hop maps, to read `git diff <pin>..<freeze>` hunk by hunk and to re-cite at the freeze ref every row whose citation moved. Langston's P-4 ruling (`1586342362248904725`) holds the same line: the pin `8c8b46bf6` is the declared first-pass ref, not a claim about head; citations are pin-scoped; relocation is owed at the scope §4 freeze point (pre-audit P-6). Re-citing now, against a head that is still moving, would be re-done in full at the freeze anyway.
A relocation can also change a premise, not just a line number. X1.2#1 F5/F6 is the case already measured, and P-6 carries it.

## Langston's re-run and his two corrections (`1586364338103386136`, 2026-12-26T12:45Z)
He re-ran all four legs himself at the pin and the graded head `1447827460` and lifted the RULED ON REPORTED FACT tag on both items (CARD-DIFF 4 and the +105 drift). He also closed the control's one hole: blanking `C9.1#2`'s `E1 (F1)` gives 4 failures, its 4 reads, so the checker's reach is exercised on all four cards (117 failures in total, not three of four).
- **The empty-cell set was 14 at `2ef534a54`, not 11.** Three of them (`C2.8#1`, `C10.3#2`, `C10.3#3`) cleared later, at `345e23cd3` ("the 13 held clauses withdrawn and re-written"). The 11 in item 3 above is the set at head.
- **+105 is a read at `5745e8019`** (3970 against 3865 lines). At the graded head `1447827460` the drift is **+96 net (230 added, 134 removed)**. A drift magnitude belongs to the ref it was read at; neither number is carried forward. The freeze pass under scope §4 re-reads every hop-map file in full at the freeze ref, which is stronger than the diff wording quoted above.
