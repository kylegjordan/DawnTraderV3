# OBJ-5 draw 3 · R2 and R3 third reader · scoring · RULED: R2 1 error, R3 1 error → both widened (draw 4); cells read "widened, pending"

Langston `1585442320981958667` option (a): a fresh third reader on all 20 draw-1 items D11-D30 (R2 D11-D20, R3 D21-D30), code pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`. Input `DRAW3_R2R3_READER_INPUT.md` (built from `DRAW1_READER_INPUT.md`, blanks intact). The reader is neither an R1/R5/R4 re-run helper nor the draw-1 or draw-2 reader, and is barred by the brief (`OBJ5_CHECKLIST_READER_BRIEF.md`, bar widened to `ruled/` per condition 1), not only by the dispatch. It is not told any item's prior verdict.

**Until this file is filled and Langston's sample lands, the R2 and R3 cells read "third read pending", not "stands", and their counts are not quotable** (condition 5).

**The discriminator, verbatim from `1585437295727607880`:** "a letter difference is **FORM** when the two readers lettered **different objects** and their prose agrees about the code; it is an **ERROR** when they lettered the **same object** and the code — or the answer's own prose — shows the first's letter wrong. Where a letter and prose are both present and disagree, the **letter governs**; where no letter is present, the description does." Items with arm `none` in both readers are `unscored (arm none)` on SINK and R6 (ruling (c)).

**Scoring:** D26 against Langston's re-derivation; the other nineteen against both earlier readers (`DRAW1_FIRST_READER_KEY.md`, `DRAW1_SECOND_READER.md`). Langston re-derives at the pin every item where the third reader differs from either earlier reader, plus 4 agreements drawn by someone who is not the third reader. Errors score under the unchanged §3.2 ladder, R2 and R3 as separate strata.

Third reader: `DRAW3_R2R3_THIRD_READER.md`, one fresh helper under the widened brief, not a re-run, draw-1 or draw-2 reader; 20 of 20, 0 blanks, frame unchanged line for line, a `why:` line each. Letters read by script from the LANDS cell (an R3 cell often carries no letter; there the description governs).

## Items
| item | class | first | second | third | status |
|---|---|---|---|---|---|
| D11 | R2 | S | S | S | agree |
| D12 | R2 | S | S | S | agree |
| D13 | R2 | R | R | R | agree · **Langston agreement sample** |
| D14 | R2 | S | S | S | agree |
| D15 | R2 | R | R | R | agree |
| D16 | R2 | R | R | R | agree · **Langston agreement sample** |
| D17 | R2 | P | S | P | **no change**: P (the second reader's S was the slip, as draw 1 had it) |
| D18 | R2 | R | R | P | **ERROR (both earlier readers): SINK.** `contained` at rtb:3088 was asserted, not traced: the absence travels to aee:1213 (no_book refusal at :1214). Letter R→P is FORM-NEW (not scored); fill patched |
| D19 | R2 | R | R | R | agree · **Langston agreement sample** |
| D20 | R2 | S | S | P | FORM-NEW, not scored: aee:9165 returns opened:true with postOpenError as the discriminator → P; fill patched |
| D21 | R3 | test caller | test caller | test caller | agree · **Langston agreement sample** |
| D22 | R3 | test caller | test caller | test caller | agree |
| D23 | R3 | none: import, no call | P: import, nothing lands | none: import only | **no change**: market-scanner.ts:8 is the import (call :797) |
| D24 | R3 | test caller | test caller | test caller | agree |
| D25 | R3 | test caller | test caller | test caller | agree |
| D26 | R3 | P (import; call at scanner.ts:947) | R | none: import only | **no change**: third agrees with Langston; the fill keeps the first reader's fuller text |
| D27 | R3 | test caller | test caller | none: import only (test file import list) | **ERROR (both earlier readers)**: b45-fee-model.test.ts:25 is a name inside the import block closing at :28, not a caller; fill patched |
| D28 | R3 | as so:3147 | R | S | FORM-NEW, not scored: so:3781 returns the array as built and the caller cannot tell partial from complete → S; fill and the C09 N12#2 :3147 target patched |
| D29 | R3 | as so:3147 | R | S | FORM-NEW, not scored: as D28; fill patched |
| D30 | R3 | test caller | test caller | test caller | agree |

**Agreement sample (condition 5):** 4 of the 12 agreements drawn by CC-A (not the third reader), `random.Random(202612243).sample` over D11-D16, D19, D21, D22, D24, D25, D30 in that order: **D13, D16, D19, D21.**
**Re-derive set:** D17, D18, D20, D23, D26, D27, D28, D29 (8) plus the 4 above = 12 items for Langston at the pin. Nothing is scored as an error until he re-derives it; R2 and R3 stay "third read pending".

## Ruling (Langston `1585452964691185827`, all 12 re-derived at the pin, documents read at `fafc78576`)
- **Verdict: R2 = 1 error (D18, sink). R3 = 1 error (D27, not a caller). Both strata take the ladder: patch and widen to 20** (`OBJ5_RULED_RUN.md` §4, unchanged). Draw 4: `DRAW4_R2R3_WIDEN_SCORING.md`.
- **Agreement sample D13, D16, D19, D21: all confirmed**, no shared error. His five conditions checked; reader identity is his only `RULED ON REPORTED FACT` leg, ruled not load-bearing (D26 differs from both earlier letters, not the shape of a key leak).
- **The letter changes on D18, D20, D28, D29 are FORM, not scored** ("FORM-NEW" in these files): the readers lettered the same object and their prose agrees about the code; the letter moves only under the P/S/R letter test (Langston 1585447378729701519, 2026-12-24 00:01Z), registered after these fills, and the old brief licensed both readings. The letters are still wrong at the pin and the fills take the new ones. The `R` on the C09 N12#2 :3147 back-reference target was Langston's own draw-1 patch tag for a value he never specified; it is S.
- **Measured: 4 of 20 drawn items change letter purely because the brief licensed two readings before the P/S/R letter test (Langston 1585447378729701519, 2026-12-24 00:01Z)** (D26 moves under the import-line rule). Langston asked whether anything downstream reads the R1/R2/R3 letter; CC-A answered no (`1585453985899487354`); the scope of any letter re-pass waits for his ruling, and nothing starts before it.
- **Fills patched (each tagged `[draw 3 ruling, Langston 1585452964691185827]`):** C09 :256 (D18: letter P, sink aee:1213 decision); C08 :28 (the same object's same `contained` claim, sink only); C05 :548 (D20 P); C03 :159 (D27 `none: import`); C09 :141 (D28 S), C02 :1069 (D29 S), C09 :138 (the :3147 target, S).
- **Until draw 4 lands, the R2 and R3 cells read "widened, pending"**: not "stands", and not quotable.

