# OBJ-5 widened draw (draw 4) · R2 and R3 · scoring · READ AND SCORED by CC-A, Langston rules: R3 0 errors in 10 (1 in 20 with draw 1); R2 1 error confirmed (V10) + 2 boundary cases (V06, V01)

Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`. Ordered by Langston `1585452964691185827`: R2 and R3 each took one error in draw 3 (D18 sink, D27 not a caller), so each is patched and widened to 20 under `OBJ5_RULED_RUN.md` §4, unchanged.

**The draw.** `python -I obj5_draw.py . 202612244 10 <reader> <key> --widen 20261224 10 R2,R3 --letter V`. Seed `202612244` is fresh (`20261224` is draw 1, `202612242` draw 2, `202612243` the draw-3 agreement sample). Population unchanged: R1 723 · R2 1579 · R3 1547 · R4a 2137 · R4b 93 · R5 1660. The ten draw-1 items of each class are excluded, and ten new items are drawn per class: V01-V10 (R2), V11-V20 (R3). `--letter V` was added to the script for this draw so its ids do not reuse draw 2's W ids.
**Overlap control (as draw 2):** draw 4 against draw 1 = 0 items; draw 4 against draw 2 = 0 items; control, draw 1 against itself = 60 of 60, so the compare can find an overlap.

Files: `DRAW4_R2R3_WIDEN_READER_INPUT.md` (what the reader works from), `DRAW4_R2R3_WIDEN_FIRST_READER_KEY.md` (the first reader's filled lines, held back for scoring), `DRAW4_R2R3_WIDEN_SECOND_READER.md` (to come: one fresh reader under the brief, who is not an R1/R5/R4 re-run reader nor the draw-1, draw-2 or draw-3 reader, and is barred from the fills and keys).

## Scoring, registered before the read
- **The discriminator, verbatim from `1585437295727607880`:** "a letter difference is **FORM** when the two readers lettered **different objects** and their prose agrees about the code; it is an **ERROR** when they lettered the **same object** and the code — or the answer's own prose — shows the first's letter wrong. Where a letter and prose are both present and disagree, the **letter governs**; where no letter is present, the description does."
- **FORM-NEW (Langston `1585452964691185827`):** the first readers lettered before the P/S/R letter test (Langston 1585447378729701519, 2026-12-24 00:01Z). A letter that moves only because of that test, where both readers lettered the same object and their prose agrees about the code and the old brief licensed the first reader's letter, is FORM and is not scored. The fill still takes the new letter.
- **An error** is a different arm letter that is not FORM or FORM-NEW, a different first sink, or a different R6, confirmed at the code. A sink asserted `contained` without tracing the value to its end is an error (D18). An R3 line that is not a caller answered as one is an error (D27).
- **Consequence (registered):** any further error in a class at 20 means that class is re-run in full by another method. Until Langston settles this draw, the R2 and R3 cells read **"widened, pending"**.

## Items
Second reader: one fresh helper, 2026-12-24, barred from fills and keys, pin verified clean; it filled 20 of 20 and left 0 blanks. Answers in `DRAW4_R2R3_WIDEN_SECOND_READER.md`. "Key" = the first reader's fill line (`DRAW4_R2R3_WIDEN_FIRST_READER_KEY.md`). Every difference below was re-derived by CC-A at the pin.

| id | class | key | second | verdict (CC-A, at the pin) |
|---|---|---|---|---|
| V01 | R2 | T → R3; contained; R6 logs at so:2755, so:3790, vts:6395 **+ xStock eval-cycle:419** | T → R3, same three crypto catches, contained | **BOUNDARY (R6), lean ERROR:** the throw at mce:1300 is crypto-only (`if (assetClass === 'crypto_spot')`, mce:1298); the xStock caller passes `ASSET_CLASS` at eval-cycle:416 and can never log it at :419. The key's R6 names a log site this throw cannot reach. vts:1680 rejects to :6121, under the same :6394 catch, so the VTS leg agrees |
| V02 | R2 | R, contained, log | R, contained, log | FORM-NEW: a log-and-continue catch (so:2222) is P under the P/S/R test, as aee:6781/8475 in R1 |
| V03 | R2 | R; first sink so:2458 decision (validateStrategySignal on the partial list) | R; contained unless entry-gate evidence | key right: the partial list reaches the validation gate at so:2458 (the reason Langston rules so:3781 S); letter FORM-NEW → S |
| V04 | R2 | T → R3; forceClosePosition returns failure, or committed | T → R3; returns success with committed true | key right: `committedReason` is set only through `onPaperXstockCloseCommitted` (aee:2423), so a crypto close returns `{success:false}` (aee:2447-2449); the second covers only the xStock paper arm. _warnEntryCostFromRecord can reject only from aee:3055 (outside its try) |
| V05 | R2 | "as so:3147" for LANDS, SINK, R6 | R; so:624 build_error evidence, else contained | FORM: the :3147 target (C09:138) is an R3 row with no SINK or R6, so the key's sink and R6 are effectively blank, not wrong. Fill to be completed. The build_error emit at so:624 waits on the stdout-evidence question below |
| V06 | R2 | P; first sink so:2484 decision (signal callback) | R; so:624 evidence, else contained | **BOUNDARY (sink):** the first decision input on the partial list is validateStrategySignal at so:2458, before the callback at :2484 (V03's key names :2458 for the same handler). Letter FORM-NEW → S |
| V07 | R2 | P, contained | R, contained | key right (aee:6781 is P, as in R1) |
| V08 | R2 | R, contained | R, contained | FORM-NEW → P (aee:8475, as in R1) |
| V09 | R2 | S; durable rtb:2815 branch (archive row) | S; durable rtb:2834 archive write | FORM: same write, cited at its branch versus its call |
| V10 | R2 | S; first sink so:2203 archive `confidenceModulated` | S; first sink so:2161 emitAblationRecord | **ERROR (sink), key wrong:** the skipped multi-TF factor leaves `modulatedConfChain` as if 1.0; `chainFinalConfidence = modulatedConfChain` (so:2142) goes into the ablation record at so:2161, a database insert (`persistRecord`, factor-ablation-emitter.ts:236), before the archive at so:2191/2203. Conditional: it writes when any alternate exists (pushed at so:1851-2108) and `b67_0_ablation_emit_enabled` is not false; otherwise the archive is first. The key names only the later write |
| V11 | R3 | as so:3147 (now S) | R | key stands (S, under the ruling); the second's R is the pre-ruling letter |
| V12 | R3 | T void; self-catch active-dispatch:298 | T void; backstop | agree |
| V13 | R3 | as so:3147 | R | as V11 |
| V14 | R3 | T: returned promise, goes to whoever awaits | T → R3, names the callers | FORM: the key names no callers (the T-bare shape); its claim that an absent ATR causes no rejection holds (`_b2Atr ?? NaN`, so:1645, then `return null` at so:1665) |
| V15 | R3 | test caller | test caller | agree |
| V16 | R3 | T void → backstop | T void → backstop | agree |
| V17 | R3 | as so:3147 | R | as V11 |
| V18 | R3 | none: import, no call | none: import only | agree |
| V19 | R3 | test caller | test caller | agree |
| V20 | R3 | R (the :3147 row itself) | R | FORM-NEW → S |

## Result, for Langston's ruling
- **R3: 0 errors in 10.** With draw 1, 1 error in 20 (D27). The R3 cell would stand.
- **R2: 1 error confirmed (V10, first sink), plus 2 boundary cases (V06, first sink by order; V01, an R6 log site the throw cannot reach).** With draw 1 that is at least 2 errors in 20, so under §3.2 **R2 is re-run in full by another method.** V10 alone decides it; V06 and V01 do not change the outcome.
- **Open classification, affects the sink of V03, V05 and V06:** is an entry-gate evidence line (written to stdout by `entry-gate-evidence.ts:71-72`, only inside an `ENTRY_GATE_EVIDENCE_WINDOWS_UTC` window, read back by `scripts/analysis/b-entry-gate-inc-d.mjs`) a durable write or a log? CC-A's lean: a log. The same question is open on 38+ R1 sink units at so:2777.
- **Fills to patch on his ruling:** V10's sink; V06's sink and letter; V05's sink and R6 (completed); the FORM-NEW letters V02 P, V03 S, V06 S, V08 P, V20 S.
