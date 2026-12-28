# P-4 form sample, round 2: hand-read verdicts (before the form method exists)

CC-A, 2026-12-24. Rule `P4_SAMPLE_OBJ5_FORM_R2.md` (ce7030516); draw `P4_FORM_DRAW_R2_OUT.txt` (c4219cb1e). Read at the
pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`. Each row: the cut line and its arm read to the arm's close, the read
line, and the fork's PATH and exit on its card. **These verdicts are committed before the form method is written or
run on these rows.** `NOT RE-READ`; Langston is the second pass.

## Result
| stratum | rows | clause holds | form holds | direction holds | form errors |
|---|---|---|---|---|---|
| G2 | 12 | 12 | 11 | 12 | 1 (G2-8) |
| H2 | 12 | 12 | 12 | 12 | 0 |

**G2-8 is a form error** under the registered definition ("a cut and read that are in different functions"); its census
class is wrong and the right class is `call-throw`. The clause itself holds.

## Rows
Line numbers are at the pin. "Arm" means the block the cut line opens, read to its close.

| row | card · cell | cut → arm | read | fork PATH and exit | verdict |
|---|---|---|---|---|---|
| G2-1 | C3.2#1 A24 F2 | signal-orchestrator.ts:706 one-line `return _cbRefuse(...)` | :1481, outside | → :706 → E2: arm taken, leaves | holds |
| G2-2 | C3.3#2 A10 F2 | :838 reject arm, `return null` at :858 at its top level | :884, in the sibling `else` arm (:859) | → :838 → :846 → :849 → E1: reject arm taken | holds |
| G2-3 | C5.8#1 A22 F3 | ready_to_buy_service.ts:2403 one-line return | :2416, outside | :2403 returns → E3 | holds |
| G2-4 | C5.8#2 A1 F3 | :2397 one-line return | :2418, outside | :2397 returns → E3 | holds |
| G2-5 | C6.5#2 A8 F1 | active-execution-engine.ts:7400, `continue` at :7408 at its top level | :7489, in the outer `catch` | :7400 true → :7405 → E1 (`continue` :7408) | holds |
| G2-6 | C7.9#1 A4 F4 | :1206 one-line return | :1316, outside | :1192 false; :1206 → E4 | holds |
| G2-7 | C7.9#2 A33 F1 | :8055, `return` at :8060 at its top level, arm closes :8069 | :8335, outside | :8055 true → E1 | holds |
| **G2-8** | C9.1#2 A4 F1 (other error) | **:3270 `throw readErr` is in `_outageFallbackPositions`**, called at :3329 inside `checkOpenPositions`' `catch` (no enclosing `try` from :3317) | **:3346, in `checkOpenPositions`** | the PATH states other errors leave at :3270 | **clause holds; FORM ERROR: cut and read in different functions; right class `call-throw`** |
| G2-9 | X1.2#1 A3 F4 | scanner.ts:849 one-line `continue`, in the DBS pre-loop | :864, same pre-loop, outside | PATH lists only the eval loop (:911-:914); the pre-loop runs first under the same test on the same bars (`minOhlcHistoryBars`, `ohlcBatch.get(symbol)`) | holds; note: the cut is upstream of the PATH's first listed line |
| G2-10 | X2.5#1 A2 F10 | eval-cycle.ts:895, `continue` at :930 at its top level | :1234, outside | → :895 → E10 | holds |
| G2-11 | X3.4#1 A22 F3 | active-dispatch.ts:279 one-line `throw e` in the `catch` | :294, after the `catch` | :233 → :279 → E3 | holds |
| G2-12 | X3.9#2 A2 F1 | signal-orchestrator.ts:1261, `return null` at :1297 at its top level | :1702, outside | → :1261 → E2 | holds |
| H2-1 | C1.5#1 A2 F2 | fx5-scanner.ts:1082 opens the block; nested :1084, :1090, :1092 | :1094, inside | :1082 false, or :1082 true and :1084 false (atr 0); the clause names both tests | holds |
| H2-2 | C2.1#2 A4 F4 | signal-orchestrator.ts:2942 | :2943, inside | strategies run: test false | holds |
| H2-3 | C2.16#2 A36 F3 | :3610 `orbAssetClass === 'xstock_spot'` | :3626, inside (nested :3622) | :3128 → :3129 → E1 (`return signals` :3793), passing :3610 false on the crypto pipe | holds |
| H2-4 | C3.2#1 A11 F19 | :996 `!_regime.inputs` | :1006, inside | :706 → :712 → :1793 → E19: inputs present, test false | holds |
| H2-5 | C3.3#2 A4 F3 | :808 passthrough arm | :832, inside | → :838 → :849 → E1: the reject arm, not the passthrough | holds |
| H2-6 | C3.5#1 A2 F4 | active-position-sizing.ts:197 | :198, inside | starts :226 → E5: entry valid, test false | holds |
| H2-7 | C3.10#2 A6 F9 | signal-orchestrator.ts:1601 `else if (volume24h ?? 0) > 0` | :1602, inside | symbol not in pool: `0 > 0` false | holds |
| H2-8 | C4.5#2 A3 F2 | signal_quality_evaluator.ts:234 `if (filters)` | :236, inside | :234 (false) → E2 | holds |
| H2-9 | C5.8#2 A2 F1 | ready_to_buy_service.ts:2418 | :2419, inside | :2418 condition false → E1 | holds |
| H2-10 | C6.5#1 A2 F6 | :1904 `else if (_p11 === 'invalid_limit' \|\| 'age_unknown')` | :1905, inside | plan not stale, plan age resolved (`_p11` from `decidePlanAge` at :1897); the fork's invalid value is the price age at :1928 | holds |
| H2-11 | C6.7#1 A2 F2 | active-execution-engine.ts:7652 dry-run flag | :7653, inside | :7702 → E2: flag off | holds |
| H2-12 | C7.2#1 A7 F4 | expectancy.ts:585 levelGeometry test | :586, inside | :557 false; :566, :567 → E3 (`return result` :653), passing :585 false | holds |

## What this establishes for the method
- The form method must report G2-8 as **not** `guard-arm-terminates`: the cut and the read are in different functions.
  If it says PASS on G2-8, it fails this control.
- It must report the other 23 as holding in their census class.
- This sample is not used to re-score round 1, and its single error is not an acceptance event for round 1's strata.

## Observed, not counted
- The PATHs list key lines, not every line executed (G2-9, H2-3, H2-6, H2-12 pass the cut line without listing it).
  Every case was checked against the code between the listed lines; none changed a verdict.
