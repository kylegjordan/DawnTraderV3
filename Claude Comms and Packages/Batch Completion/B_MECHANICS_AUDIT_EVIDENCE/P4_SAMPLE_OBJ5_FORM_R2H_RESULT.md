# P-4 form sample, round 2 H redraw (H2R) — hand-read result

Rule registered at 01d1e2459 (`OBJ5_CHECKLIST/ruled/rerun/P4_FORM_R2H_AND_SEEDS2.md` §1), drawn at 431b6addd
(`P4_FORM_DRAW_R2H_OUT.txt`). Pin 8c8b46bf6. Error definitions and acceptance: `P4_SAMPLE_OBJ5_FORM.md`:32-39, unchanged.

**On independence from the matcher:** the matcher's class for every census row, these included, was committed at
ac6a6fc42 (`FORM_MATCHER_ALL_OUT.txt`), before this redraw was registered. I did not open those rows' lines before
writing the verdicts below. The comparison follows this commit.

## The twelve
H2R-1..6 are the same clauses as round-2 rows already hand-read (same card, same hash), so they carry those verdicts.

| row | = | card / fork | cut → read | form | clause |
|---|---|---|---|---|---|
| H2R-1 | H2-1 | C1.5#1 A2 F2 | fx5-scanner.ts:1082 → :1094 | holds | holds |
| H2R-2 | H2-3 | C2.16#2 A36 F3 | signal-orchestrator.ts:3610 → :3626 | holds | holds |
| H2R-3 | H2-5 | C3.3#2 A4 F3 | signal-orchestrator.ts:808 → :832 | holds | holds |
| H2R-4 | H2-7 | C3.10#2 A6 F9 | signal-orchestrator.ts:1601 → :1602 | holds | holds |
| H2R-5 | H2-9 | C5.8#2 A2 F1 | ready_to_buy_service.ts:2418 → :2419 | holds | holds |
| H2R-6 | H2-11 | C6.7#1 A2 F2 | active-execution-engine.ts:7652 → :7653 | holds | holds |
| H2R-7 | new | C7.9#2 A38 F24 | active-execution-engine.ts:8353 → :8355 | holds | holds |
| H2R-8 | new | C9.2#3 A1 F2 | active-execution-engine.ts:5020 → :5230 | holds | holds |
| H2R-9 | new | C10.3#1 A14 F1 | active-execution-engine.ts:6094 → :6101 | holds | holds |
| H2R-10 | new | C10.5#2 A1 F2 | active-execution-engine.ts:6087 → :6091 | holds | holds |
| H2R-11 | new | X3.4#1 A2 F3 | active-dispatch.ts:238 → :239 | holds | holds |
| H2R-12 | new | X4.8#1 A1 F3 | active-execution-engine.ts:3679 → :3779 | holds | holds |

What each new row was checked against:
- **H2R-7:** `if (!(quantity > 0)) {` at :8353; the read :8355 (`recordOpenFailed`) is inside its block, which returns at :8356.
  Same function as the cut. F24's PATH lists only :8055 false → E24, and E24 is the return at :9160 (card, SHAPE-EXITS),
  so :8353 is passed on the way; with a positive fill it is not entered.
- **H2R-8:** `if (stopLoss !== null || takeProfit !== null) {` at :5020 in `checkExitConditions` (from :4966); the block
  closes at :5538, so the read :5230 is inside it. F2's PATH says :5020 skips the block, then :5561 → E12.
- **H2R-9:** `if (_closeFill.status !== 'filled') {` at :6094; read :6101 inside, block returns at :6102. F1's PATH names
  :6094 "status filled, not taken".
- **H2R-10:** the condition at :6087 runs to :6090; the read :6091 is the block's first statement, return at :6092.
  F2's PATH goes :6081 → :6094 without naming :6087; :6087 lies between and is passed. With no depth config
  `rawExitFill` is null, so the test short-circuits false.
- **H2R-11:** `if (!(input.strategyKey in STRATEGY_DISPLAY_NAMES)) {` at :238; read :239 (the throw) inside. F3's PATH is
  :233 → :279 → E3. With confidence null, the domain test at :233 is false in JavaScript (null compares as 0), so the
  check at :238 is reached and passed before the money read at :277 throws and :279 rethrows. The PATH does not name
  :238, as elsewhere (key lines only).
- **H2R-12:** `if (_next >= _c.hollowSkipCap) {` at :3679; its then-block runs to `} else {` at :3785, so the read :3779
  (`withoutPrice++` on the yield branch) is inside the arm the cut heads. F3's PATH: :3679 false → :3788 (the else).

## Result
- **H2R: 0 form errors in 12; 12 of 12 clauses hold.** Under the registered acceptance, 0 errors stands for the stratum.
- G2 (as drawn, 14 cards, 2 unreachable, accepted by Langston): 1 form error (G2-8, a cut and read in different
  functions; `P4_SAMPLE_OBJ5_FORM_R2_RESULT.md`).
- Note carried from round 2: PATHs name key lines only. In H2R-7, H2R-10 and H2R-11 the cut is passed without being
  named; none changed a verdict.
