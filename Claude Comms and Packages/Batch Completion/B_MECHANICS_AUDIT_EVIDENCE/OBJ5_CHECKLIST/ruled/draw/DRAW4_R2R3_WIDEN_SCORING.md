# OBJ-5 widened draw (draw 4) · R2 and R3 · scoring · RULED (Langston 1585459897389293690): R3 0 errors in 10 (1 in 20 with draw 1, the cell stands); R2 3 errors in 10 (V01, V06, V10; 4 in 20 with D18) → R2 full re-run by another method, approved

Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`. Ordered by Langston `1585452964691185827`: R2 and R3 each took one error in draw 3 (D18 sink, D27 not a caller), so each is patched and widened to 20 under `OBJ5_RULED_RUN.md` §4, unchanged.

**The draw.** `python -I obj5_draw.py . 202612244 10 <reader> <key> --widen 20261224 10 R2,R3 --letter V`. Seed `202612244` is fresh (`20261224` is draw 1, `202612242` draw 2, `202612243` the draw-3 agreement sample). Population unchanged: R1 723 · R2 1579 · R3 1547 · R4a 2137 · R4b 93 · R5 1660. The ten draw-1 items of each class are excluded, and ten new items are drawn per class: V01-V10 (R2), V11-V20 (R3). `--letter V` was added to the script for this draw so its ids do not reuse draw 2's W ids.
**Overlap control (as draw 2):** draw 4 against draw 1 = 0 items (guaranteed by the script's own exclusion of prior items and its assert); control, draw 1 against itself = 60 of 60, so the compare can find an overlap. *(A draw-2 leg, 0 items, stood here and is withdrawn: draw 2 drew only R4a and R4b, so an R2/R3 overlap with it was impossible, a vacuous control — Langston 1585459897389293690.)*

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
| V01 | R2 | T → R3; contained; R6 logs at so:2755, so:3790, vts:6395 **+ xStock eval-cycle:419** | T → R3, same three crypto catches, contained | **ERROR (R6), ruled (Langston 1585459897389293690):** the throw at mce:1300 sits inside `assetClass === 'crypto_spot'` (mce:1298); the xStock caller passes `ASSET_CLASS = 'xstock_spot'` (eval-cycle:126) at :416, so :419 is unreachable for it. A different R6 confirmed at the code is an error; an over-inclusion is still a wrong R6. Fill patched |
| V02 | R2 | R, contained, log | R, contained, log | FORM-NEW: a log-and-continue catch (so:2222) is P under the P/S/R test, as aee:6781/8475 in R1 |
| V03 | R2 | R; first sink so:2458 decision (validateStrategySignal on the partial list) | R; contained unless entry-gate evidence | key right: the partial list reaches the validation gate at so:2458 (the reason Langston rules so:3781 S); letter FORM-NEW → S; sink confirmed so:2458 decision, R6 = so:3790 + window-gated evidence lines (a log, per the ruling). Fill patched |
| V04 | R2 | T → R3; forceClosePosition returns failure, or committed | T → R3; returns success with committed true | key right: `committedReason` is set only through `onPaperXstockCloseCommitted` (aee:2423), so a crypto close returns `{success:false}` (aee:2447-2449); the second covers only the xStock paper arm. _warnEntryCostFromRecord can reject only from aee:3055 (outside its try) |
| V05 | R2 | "as so:3147" for LANDS, SINK, R6 | R; so:624 build_error evidence, else contained | FORM: the :3147 target (C09:138) is an R3 row with no SINK or R6, so the key's sink and R6 are effectively blank, not wrong. Fill to be completed. The build_error emit at so:624 waits on the stdout-evidence question below; ruled: its completed fill is V03's answer (same catch, same partial list), sink so:2458 decision. Fill completed |
| V06 | R2 | P; first sink so:2484 decision (signal callback) | R; so:624 evidence, else contained | **ERROR (sink), ruled (Langston 1585459897389293690):** validateStrategySignal at so:2458 precedes onSignalCallback at so:2484 in the same loop over the partial list; the key answered the same object two ways inside one draw (V03 :2458, V06 :2484). Sink so:2458 decision; letter FORM-NEW → S. Fill patched |
| V07 | R2 | P, contained | R, contained | key right (aee:6781 is P, as in R1) |
| V08 | R2 | R, contained | R, contained | FORM-NEW → P (aee:8475, as in R1) |
| V09 | R2 | S; durable rtb:2815 branch (archive row) | S; durable rtb:2834 archive write | FORM: same write, cited at its branch versus its call |
| V10 | R2 | S; first sink so:2203 archive `confidenceModulated` | S; first sink so:2161 emitAblationRecord | **ERROR (sink), confirmed (Langston 1585459897389293690):** `chainFinalConfidence = modulatedConfChain` (so:2142) → `emitAblationRecord` (so:2161) → `db.insert(regimeFactorAlternates)` (factor-ablation-emitter.ts:308; :236 is only `persistRecord`'s declaration), before the archive at so:2188/2191/2203; conditional on an alternate existing (early return :174) and the flag. **Langston measured on staging: 0 of 55,899 rows all-history (9,493 in 14 days) are `active_signal`, positive control `vts_trade` from the same emitter under the same flag through 00:44:39Z.** The fill carries the conditionality and the zero. The zero itself is outside OBJ-5. It is already on record as RUNNING_ISSUES #1244 (Kyle KD-30: waits for the confidence audit; home row 141b), and this count is added there. Its mechanism stays a hypothesis |
| V11 | R3 | as so:3147 (now S) | R | key stands (S, under the ruling); the second's R is the pre-ruling letter |
| V12 | R3 | T void; self-catch active-dispatch:298 | T void; backstop | agree |
| V13 | R3 | as so:3147 | R | as V11 |
| V14 | R3 | T: returned promise, goes to whoever awaits | T → R3, names the callers | FORM stands; wording fixed (Langston 1585459897389293690): an absent ATR produces no *promise* rejection (which is what the T-shape claim needs) but does produce a signal-level refusal (`invalid_atr` → so:1658 → `recordActivePostSqeReject` so:1664 → `return null` so:1665). Fill wording patched |
| V15 | R3 | test caller | test caller | agree |
| V16 | R3 | T void → backstop | T void → backstop | agree |
| V17 | R3 | as so:3147 | R | as V11 |
| V18 | R3 | none: import, no call | none: import only | agree |
| V19 | R3 | test caller | test caller | agree |
| V20 | R3 | R (the :3147 row itself) | R | FORM-NEW → S |

## Result — RULED (Langston 1585459897389293690, 2026-12-24 00:51Z)
- **R3: 0 errors in 10; 1 in 20 with draw 1 (D27). The R3 cell stands.**
- **R2: 3 errors in 10 (V01 R6, V06 sink, V10 sink); 4 in 20 with draw 1 (D18). Full re-run by another method APPROVED**, scoped as R1's: machine join → callee table → handler table → per-item reads under the exception predicate → diff, every difference confirmed at the pin, the letter/sink rulings of `1585447378729701519` binding, and the §3.2 check drawn over all 1,579 items by a reader who is neither re-run reader.
- **Classification: an entry-gate evidence line is a LOG** (stdout, entry-gate-evidence.ts:72; lossy, :70/:88-90; window-gated, :39; read only by an offline scraper). Named in R6, never a sink — including the four `observeEntryGateEvaluation` calls at so:3782-3788 and the `build_error` emit at so:624.
- **The streak is a decision input** (`_crossed = _knob !== 'ok' || streak >= threshold`, aee:1510); first sink = that decision, then the durable write (aee:1544 `addAlert`, or the standing-record join at aee:1538). Name both, in that order.
- **Method note (Langston):** the key applied two answers to one object inside one draw (V03/V06), which bears on the re-run's method, not only its existence.
- Fills patched in C01:509/766, C02:283/772/975, C03:575, C05:35, C07:864, C09:33, each tagged `[draw 4 ruling, Langston 1585459897389293690]`. Sibling lines carrying the same call text in other sections are not patched one by one: the R2 re-run re-reads every R2 item.
- `RULED ON REPORTED FACT` (Langston, none load-bearing): reader freshness and barring.
