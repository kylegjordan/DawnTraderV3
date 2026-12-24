# OBJ-5 widened draw (draw 4) · R2 and R3 · scoring · OPEN: reader pending

Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`. Ordered by Langston `1585452964691185827`: R2 and R3 each took one error in draw 3 (D18 sink, D27 not a caller), so each is patched and widened to 20 under `OBJ5_RULED_RUN.md` §4, unchanged.

**The draw.** `python -I obj5_draw.py . 202612244 10 <reader> <key> --widen 20261224 10 R2,R3 --letter V`. Seed `202612244` is fresh (`20261224` is draw 1, `202612242` draw 2, `202612243` the draw-3 agreement sample). Population unchanged: R1 723 · R2 1579 · R3 1547 · R4a 2137 · R4b 93 · R5 1660. The ten draw-1 items of each class are excluded, and ten new items are drawn per class: V01-V10 (R2), V11-V20 (R3). `--letter V` was added to the script for this draw so its ids do not reuse draw 2's W ids.
**Overlap control (as draw 2):** draw 4 against draw 1 = 0 items; draw 4 against draw 2 = 0 items; control, draw 1 against itself = 60 of 60, so the compare can find an overlap.

Files: `DRAW4_R2R3_WIDEN_READER_INPUT.md` (what the reader works from), `DRAW4_R2R3_WIDEN_FIRST_READER_KEY.md` (the first reader's filled lines, held back for scoring), `DRAW4_R2R3_WIDEN_SECOND_READER.md` (to come: one fresh reader under the brief, who is not an R1/R5/R4 re-run reader nor the draw-1, draw-2 or draw-3 reader, and is barred from the fills and keys).

## Scoring, registered before the read
- **The discriminator, verbatim from `1585437295727607880`:** "a letter difference is **FORM** when the two readers lettered **different objects** and their prose agrees about the code; it is an **ERROR** when they lettered the **same object** and the code — or the answer's own prose — shows the first's letter wrong. Where a letter and prose are both present and disagree, the **letter governs**; where no letter is present, the description does."
- **FORM-NEW (Langston `1585452964691185827`):** the first readers lettered before the P/S/R test of 2026-12-23. A letter that moves only because of that test, where both readers lettered the same object and their prose agrees about the code and the old brief licensed the first reader's letter, is FORM and is not scored. The fill still takes the new letter.
- **An error** is a different arm letter that is not FORM or FORM-NEW, a different first sink, or a different R6, confirmed at the code. A sink asserted `contained` without tracing the value to its end is an error (D18). An R3 line that is not a caller answered as one is an error (D27).
- **Consequence (registered):** any further error in a class at 20 means that class is re-run in full by another method. Until Langston settles this draw, the R2 and R3 cells read **"widened, pending"**.

## Items
(filled after the read)
