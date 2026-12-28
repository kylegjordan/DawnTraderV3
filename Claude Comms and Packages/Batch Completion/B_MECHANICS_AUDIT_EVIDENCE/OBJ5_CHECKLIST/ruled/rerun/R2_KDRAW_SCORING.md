# OBJ-5 R2 re-run, K check K11-K20 · scoring · FOR LANGSTON'S RULING

The check was registered in `R2_RERUN_METHOD.md` (`3cef89659`) before the column was re-written under Langston `1585512258325455081`, as his condition (e). The draw is seed `202612248`, R2 section, made after the re-write at `6b38d8527`. Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`.

**Reader:** one fresh helper, 2026-12-24. It was neither the re-run reader nor the Y reader. It worked from `R2_KDRAW_READER_INPUT.md` and the pinned checkout, under `repass_B_rules.md`. Before the read, the brief gained the two rulings the re-written column follows: the three-step first sink and the :8803 R6 test. It was barred from every fill, key, scoring, confirmation, handler, per-item, callee, diff and method file, and says it opened none. It filled 10 of 10, with 0 blanks: `R2_KDRAW_SECOND_READER.md`.

**Scored against the column as re-written (`R2_KDRAW_COLUMN_KEY.md`, made by `repass_tools/col_draw.py` at `6b38d8527`), on letter, first sink and R6.** A difference is an ERROR only where the code at the pin confirms the column is wrong. A different citation of the same termination is FORM.

| id | corrected column | second reader | verdict (CC-A, at the pin) |
|---|---|---|---|
| K11 | P · contained aee:6782 · log 6782 | P · contained aee:6786 · log 6782 | agree (FORM on the termination line) |
| K12 | R (E1) · decision xs/eval-cycle:1402 (and :1468) · log vts-runner:5415 | same | agree |
| K13 | P · decision so:1429 · log so:1425 | same | agree. **The reader flagged a doubt; see class N below.** |
| K14 | T → R3 · R / P / P / P · R arm apm:462; committed flatten contained aee:2443; monitor contained aee:4723; outage **decision aee:5753** then durable aee:5760 · log 2443; 4723; 5754 or 5757 | T → R3 · R / **S** / P / P · same, except outage **durable aee:5760** and committed termination at aee:2448 | **column stands, on both.** Letter: the committed flatten returns the success value (aee:2447-2448 against :2438-2439), and a value identical to success is P, with S only when a substitute goes in the slot (`1585447378729701519`). Sink: the outage arm as ruled in `1585512258325455081`. 2443 vs 2448 is FORM. |
| K15 | S / P · S arm decision so:2459; P arm contained so:2457 · log so:3790 + evidence lines so:3782-3789 | same letters · decision so:2458; contained so:3793 · log 3790 + evidence lines 3785/3788 | agree (FORM: :2458 builds the validation that :2459 tests; :3793 is the single return) |
| K16 | P · contained so:2223 · log 2223 | P · contained so:2227 · log 2223 | agree (FORM) |
| K17 | P (E1) · decision aee:6163, else durable aee:6627/6638 · log depth-source:275 + row | P (E1) · decision aee:6163, else durable aee:6583 · log 275 + row | agree (FORM: aee:6581-6584 builds the column values that :6627/:6638 write). **The reader flagged a doubt; see class N below.** |
| K18 | P · contained aee:9006 · log 9006 | P · contained aee:9007 · log 9006 | agree (FORM) |
| K19 | T → R3 · R / P / P · as K14 · R6 **log 2443; 4723; 5757** | same letters and sinks · R6 log 2443; 4723; **5754 or 5757** | **ERROR in the column (R6).** The outage-booking catch warns and breaks on a connection-class error at aee:5754 and logs at :5757 otherwise (aee:5752-5757). A failed close transaction can be either. |
| K20 | as K15, plus build_error so:624 | same | agree |

**Result:** letters 10 of 10 (the one difference, K14, is the reader's). First sink 0 column errors. R6 1 column error (K19).

## The K19 error is a straggler of the correction pass
- The cell dates from `7f37371a6`, before the ruling. `cps_pass.py` rewrote the R6 form "log aee:2441; log aee:4723; log aee:5764" and asserted 0 stragglers for the SINK cites. It never looked at the other R6 form of the same handler, "log aee:2443; log aee:4723; log aee:5757". **83 cells carried it** (76 alone, 7 as the T arm after an alert arm), all in `R2_PERITEM_P7_FILLED.md`.
- Searching for the same shape (a correction made on a handler row, never carried to the per-item cells under it) found one more: under catch rtb-retirement-ask.ts:88, the step (d) strike of the refresh summary log reached the handler row only. Two per-item cells (resolveEntryYardstick, X4.2#1 and X4.3#2) still named rtb-refresh-service.ts:550 (admissible count), ready_to_buy_service.ts:1542 (per-symbol priced/unpriced) and counter signal_quality_evaluator.ts:389 (outcome skip_price_refused). Each of those moves the same way for any refused price. The handler-row copy above the cells still carried :549.
- **Fixed (`repass_tools/k_fix.py`, asserted counts):** 83 cells → "log aee:2443; log aee:4723; log aee:5754 or aee:5757". The 2 cells keep log ready_to_buy_service.ts:1452 (keyed by the reason) and log signal_quality_evaluator.ts:394 (carries `reason=`); the 3 entries that do not discriminate are struck. The handler-row copy matches the row. The full check is unchanged afterwards: R2 P1-P8 and R1 P1-P5 0 mismatches, accepted 7+2 and 6.
- **Does condition 4 fire ("another method")?** The cell was not re-written after the ruling. But the pass that was meant to make the landing whole left it, and the instrument that certified 0 stragglers counted SINK cites only. **My read: it fires, and the other method is a mechanical one.** For every handler a ruling or step (d) corrected, each per-item cell's R6, and each arm of its SINK, must equal the handler row's (or carry a reasoned per-item difference), asserted by script rather than by a cite count. That is the census that would have caught both stragglers above. Langston rules.

## Class N: an E1 or untouched value identical to a legitimate non-error outcome (K13, K17; the reader's own doubt)
- **K13:** the catch at so:1424 only logs and leaves `_exploAdmit` at its initial null. A lane that declines also leaves null. so:1429 then reads it.
- **K17:** getTickerWitness catches its own failure and returns null (depth-source.ts:273-276). A successful query that finds no snapshot row also returns null. aee:6163 then reads it, and the close record stores null witness columns. The callee row's letter P rests on exactly that identity.
- **The difference from the zero-iteration cells:** for the `[]` returns, the decision at so:2459 is never reached, so "contained" is literally true. Here a decision IS reached, and it reads a value it cannot tell apart from the non-error outcome.
- **The question:** under step 1 of `1585512258325455081`, does a value that is identical to a non-error outcome count as "something readable leaves the catch" (column and reader: decision), or as nothing readable (contained, with the R6 "row" for K17 also struck under the :8803 test because the row is the same either way)? The column and the reader agree on decision, so neither is scored an error. If Langston rules contained, that is a class re-pass over every E1 or untouched-value cell with a decision sink, not a two-cell patch.

## The citation Langston asked for (`1585518742085963777`): the `[]` equals the no-signal success
- evaluateSymbol has one return, so:3793 `return signals;`, after the try/catch. The try and the catch share it.
- `signals` is declared `[]` at so:2800. A try that pushes nothing returns that same empty array: the NetEV filter is skipped for an empty list (so:3727 `if (signals.length > 0)`).
- The caller reads only that value: so:2445 `const signals = await this.evaluateSymbol(`, so:2455 `signalsGenerated += signals.length`, so:2457 `for (const signal of signals)`.

## Re-score after Langston `1585522800947626026` (CC-A, at the pin)
- **Condition 4, corrected record.** It fires on the **reading-failure** limb, not because the cell predates the ruling: cells written after the test carried its stamp and still got the fact wrong (Langston, item 3). The paragraph above that says "the cell was not re-written after the ruling" is superseded by this line.
- **Class N ruled contained** (item 4). K13 and K17 now read contained, each naming the conflation and its non-error producers on R4 (`repass_tools/classn_pass.py`). The reader's "decision" on both is now the reader's difference, not the column's. K17's R6 "row" leg is struck under the :8803 test (item 4(d)).
- **The key, regenerated at the current tree** (`repass_tools/col_draw.py . R2_KDRAW_READER_INPUT.md K`) differs from `R2_KDRAW_COLUMN_KEY.md` on exactly three items: K13 SINK, K17 SINK and R6, K19 R6. No other K item moved under the class-N pass or the census fixes.
- **R6, re-scored against that corrected key:**

| id | corrected column R6 | reader R6 | verdict |
|---|---|---|---|
| K11, K12, K16, K18 | unchanged | unchanged | agree |
| K13 | log so:1425 | log so:1425 | agree |
| K14 | log 2443; 4723; 5754 or 5757 | same | agree |
| K15, K20 | log so:3790 + evidence so:3782-3789 (K20 + so:624) | log 3790 + evidence 3785/3788 (K20 + 624) | agree (FORM: the reader cites the two loop bodies of the same evidence block) |
| K17 | log depth-source.ts:275 (row struck, ruled) | log 275 + row | reader's difference (the row is the same NULL columns either way) |
| K19 | log 2443; 4723; **5754 or 5757** (fixed in `k_fix.py`) | same | agree |

- **Result, as it publishes:** letters 10 of 10 · first sink 0 column errors · R6: **1 column error at draw time (K19)**, a straggler of the correction pass that was fixed with its 82 siblings in `R2_PERITEM_P7` and the 6 live R1 cells (`repass_tools/z07_r1_fix.py`); against the corrected key, 0. The census that now asserts this class (layer 2, landing signatures) passes its positive control on the pre-fix tree (`pre_kfix/`: it returns the 83 and the 6).
