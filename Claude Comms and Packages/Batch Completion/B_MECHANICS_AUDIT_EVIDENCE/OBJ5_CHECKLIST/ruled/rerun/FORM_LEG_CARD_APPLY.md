# P-4 form leg: the 25 errors checked against the cards, and applied

Pin `8c8b46bf6`. Carried from the Step 2 close (pre-audit §3.4): "checking all 25 form-leg errors against the cards (3 known not applied, 22 unknown) and applying what is missing, keyed on the class token." The class token is the mechanism `path_check.py`'s `nr_mech` derives from a cell's cited cut. Source of the 25 and their right classes: `P4_FORM_MATCHER_DISAGREEMENTS_READ.md` (ruled, Langston `1585754425438380144`).

## Application state, measured
All 25 cells were found on the cards with their round-1 anchors. **None had been applied: 25 of 25 not applied** (3 known plus 22 now checked). The `:7400` cell's `[card corrected per SHAPE_ANCHOR_RESULT H026 G2]` tag covers its reason text, not its anchor.

## What each needed. The checker's class at the pin before and after; `nr_mech` run per cell, with the cited cut and read
| cells | error (ruled) | path_check before | fix | after |
|---|---|---|---|---|
| 12 H one-line guards: C5.8#1 A5 F3; X1.2#1 A1 F1/F4; X3.4#1 A16/A17 F3; X4.2#1 A3 F1, A4 F2, A5/A6 F3, A7 F4; N3#1 A1 F1/F2 | the census called them `head-contains`; the read is after the one-line guard | `guard-arm` (right) | none: the anchor is right and the checker already classes it right. The error was in the census instrument (`nr_mech.py`/`HAND_READ_LIST.py`) only | `guard-arm` |
| 3 G-same-line: C1.6#1 A2 F2/F3/F4 at `fx5-scanner.ts:1342` | census `guard-arm-terminates`; the read is inside the arm | `same-line` (right) | none, as above | `same-line` |
| 1 G-same-line: C3.2#1 A2 F19 at `signal-orchestrator.ts:706` | as above | `same-line` (right) | none | `same-line` |
| 4 G-same-line: C3.2#1 A1 F2/F3/F4/F19 at `signal-orchestrator.ts:676` (`try { … } catch { return _cbRefuse(…); }`, the read in the catch) | the read is in the catch arm, which is not entered | `guard-arm` (wrong: it treats the catch's return as the cut) | **checker rule:** a read on a one-line try/catch's own line is `same-line`, as `if (c) read();` already is. The anchor cannot move: cut and read share the line | `same-line` |
| 4 cells of the `:3270` clause: C9.1#2 A1, A2, A3, A4, fork "F1 (read throws other error)" | cut (`_outageFallbackPositions`) and read (`checkOpenPositions`) in different functions; right class `call-throw` | `other-function` (listed, NOT checked) | **card anchor** `:3270` → `:3329` (`const fallback = this._outageFallbackPositions(readErr);`, inside the catch at `:3328` with no enclosing try) | `call-throw` |
| 1: C6.5#2 A8 F2 | cut `:7400` does not select whether the catch runs; right class `not-entered` at the catch | `guard-arm` (wrong) | **card anchor** `:7400` → `:7488` (`} catch (error) {`) | `not-entered` |

12 + 3 + 1 + 4 + 4 + 1 = **25**. Card edits: 5 cells (`PATH_CARDS_C05_FILLED.md` C9.1#2 A1-A4; `PATH_CARDS_C04_FILLED.md` C6.5#2 A8), each tagged `[form corrected per P4_FORM_MATCHER_DISAGREEMENTS_READ.md, Langston 1585754425438380144]`. Each reason was re-stated to its new anchor (a new line needs a reason about that line), so re-read the reasons; they are not the round-1 text. Checker edit: one rule, `path_check.py` `nr_mech`.

## The re-run (pc87, `PATH_CHECK_PIN.txt`)
- **Baseline first:** a fresh run of the unedited checker on the unedited cards reproduced pc86 line for line (370 lines, line endings aside).
- **Then the diff, all at cell level.** Read-level counts did not change; that is a measurement, not a clean bill (see the residual below). Langston diffed pc87 against his own pc86: exactly these hunks, every other line byte-identical (1586464113998041223).

  | class | pc86 | pc87 |
  |---|---|---|
  | other-function | 23 (12 throw-stated) | 19 (8) |
  | call-throw | 114 | 118 |
  | guard-arm | 619 | 614 |
  | not-entered | 237 | 238 |
  | same-line | 20 | 24 |

  The guard-arm drop of 5 is exactly the 4 `:676` cells plus the `:7400` cell, so the new rule moved nothing else. The 4 OTHERFN `:3270` pairs left the work list (21 → 17 pairs).
- **Still 1,649 cell clauses, 1,472 checked lexically; failures 0.**
- **Not gained:** the 4 moved cells go from "other-function, listed NOT checked" to "call-throw HYPOTHESIS, listed NOT checked". The 108 includes them, and the callees resolved go from 2 of 8 to 2 of 9. The callee's throw is the one-line `if (!isDbConnectionClassError(readErr)) throw readErr;` at `:3270`, and `callee_throw` reads only a `throw` that opens a line. So coverage is unchanged. The classes are now right; the checked set is not larger.
- **Carried figure moved:** the not-entered direction blind spot (pre-audit §3.4: "237 cell clauses checked lexically") is now **238**, because the `:7400` cell joined it.

## Read-level residual, carried to the freeze pass (beside the 238)
C6.5#2 A8's read-level ARRIVES is still anchored at `:7400`. There, by the code, `nr_mech` classes it guard-arm off the `continue` at `:7408` (`path_check.py:703-708`: `HEAD_RE` at `:703`, `_arm_terminator` at `:706`, and the `guard-arm` return at `:708`). That terminator is not on the selection chain of the outer catch at `:7488`. The verdict holds. The ruled population was cell clauses only, so the read level was out of scope by construction. **HYPOTHESIS until the freeze pass prints it** (Langston 1586464113998041223, disposition 2).

## Measured by Langston (was NOT RE-READ)
At the pin, `try {.*catch` over `server client shared` returns 90 lines; its positive control is that the 90 include `so:676`. Four of them are cited on a card. Only `so:676` is a cut with its read on its own line. The other three:
- `so:1653` is a read anchor;
- `aee:8605` is a cut whose reads are on other lines;
- `eval-cycle.ts:780` appears only in PATH prose.

So the new rule's reach is enumerated, not just inferred from the delta.

## NOT RE-READ
- That `callee_throw` misses a guarded throw in general (stated from its regex at `path_check.py`, `callee_throw`; not measured over the other 104).
