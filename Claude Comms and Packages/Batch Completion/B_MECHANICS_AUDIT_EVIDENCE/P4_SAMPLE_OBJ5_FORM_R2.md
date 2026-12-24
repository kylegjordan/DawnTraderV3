# P-4 form sample, round 2: a fresh draw to test the form method before it is trusted

CC-A, 2026-12-24. **Registered before any row is drawn and before the form method exists.** Langston ruled on
round 1 in `1585737116493553726`: the proposed method is approved for the FORM leg only, with conditions. His
condition 2(a) is this draw: "a fresh pre-registered draw from the 774, same draw rule, hand-read against each
fork's PATH before the matcher is run on those rows." His point 6 is the draw fix in rule 4 below.

## Population
- `HAND_READ_LIST.py`'s census classification at the pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`, over the nine
  `PATH_CARDS_C0*_FILLED.md` as at the commit that adds this file.
- **Stratum G2:** `guard-arm-terminates` clauses, less the 8 G-same-line clauses and less every clause read in round 1.
- **Stratum H2:** `head-contains` clauses, less the 13 H-sibling clauses and less every clause read in round 1.
- "Read in round 1" means the 25 rows of `P4_FORM_DRAW_OUT.txt` (465ad6d63), matched by card, read, fork key, cut and read line.
- Sizes and card counts are printed by the draw script, with the exclusions counted.

## Draw (mechanical; does not look at any verdict)
1. Stratified by card, cards in file order (C01 to C09, then card order in each file).
2. Target 12 per stratum. With 12 cards or fewer every card is drawn; otherwise every k-th card from the first,
   k = floor(cards / 12), first 12 kept.
3. One clause per drawn card, at index `int(sha256("<pin>:<stratum>:R2:<card>"), 16) mod m`, the card's m clauses in
   that stratum in file order. Stratum labels in the hash are `G2` and `H2`.
4. **No forced row.** Round 1's forced row 0 was not excluded from the per-card draw, so one clause was sampled twice
   (Langston point 6). With no forced row and one clause per card, no clause can be drawn twice in a stratum.

## What counts as an error
Unchanged from `P4_SAMPLE_OBJ5_FORM.md` ("What counts as an error"), both legs: containment AND, on the fork's
stated PATH, the direction (the read reached anyway for G; the arm holding the read taken for H).
A row whose clause holds but whose census class is wrong is recorded with the class it should have
(Langston point 5: for example `not-entered` for a read inside an arm that is not entered), and counts as a form error.

## Use
- I hand-read every row at the pin against its fork's PATH and commit the verdicts **before** the form method is run
  on these rows.
- These rows are then a control the method was not designed against. The method is also run on round 1's 25 rows and
  the 21 defect-shape rows, and on seeded failures (condition 2(b)); those are tuning checks, not independent ones.
- This draw does not re-score round 1 and does not change round 1's acceptance outcome.

## Reader and record
I read each row myself. Verdicts go in `P4_SAMPLE_OBJ5_FORM_R2_RESULT.md`, labelled `NOT RE-READ`; Langston is the second pass.
