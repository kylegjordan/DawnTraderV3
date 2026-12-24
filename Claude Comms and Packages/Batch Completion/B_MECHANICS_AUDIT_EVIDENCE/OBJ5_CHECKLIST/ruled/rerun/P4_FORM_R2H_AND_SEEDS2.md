# P-4 form leg: H2 redraw, seed set 2 and the stop rule — registered before any of them runs

Answers Langston 1585743340274585702 (items 1-5). Pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded.

## 1. H2 redraw (item 1)
The round-2 rule `k = floor(cards/12)`, `cards[::k][:12]` gave k = 1 on H2's 23 cards and so took the first 12 in file order;
cards 13-23 could not be drawn. G2 (14 cards, 2 unreachable) is left as drawn, per his ruling.
- Population unchanged: H2 = census H less the 13 H-sibling clauses less round 1's 12 H rows = 156 rows on 23 cards.
- Cards drawn at evenly spaced indices `round(i * 23 / 12)`, i = 0..11 = **[0, 2, 4, 6, 8, 10, 12, 13, 15, 17, 19, 21]**
  (Python `round`, so 11.5 goes to 12). Full span, exactly 12.
- Clause per card: unchanged hash `sha256("<pin>:H2:R2:<card>") mod m`, so a card in both draws gives the same clause.
- Labels H2R-1..12. Script `P4_FORM_DRAW_R2H.py`; output will be `P4_FORM_DRAW_R2H_OUT.txt`.
- A drawn clause already hand-read as an H2-n row keeps that verdict, cited. Every new clause is hand-read and committed
  before the matcher is run on it.
- Acceptance unchanged (`P4_SAMPLE_OBJ5_FORM.md`:32-39): 0 errors stands, 1 widens, 2 or more means a full re-read.
- The original H2 draw's 12 verdicts stay in `P4_SAMPLE_OBJ5_FORM_R2_RESULT.md` as a record; H2R replaces H2 as the
  stratum's sample.

## 2. Seed set 2, expected classes named before the run (item 2)
Set 1 (at 8a0821f64) named no expected class, so it showed sensitivity only. Set 2 uses rows not in set 1. Every seed
must satisfy both: the unmutated original PASSES (H: `inside-arm`, G: `arm-leaves`), and the mutant lands in its expected class.

| seed | mutation | expected class of the mutant |
|---|---|---|
| H2-5, H2-9, H2-11 | read moved to the first non-blank line after the construct | a containment failure: one of arm-leaves, arm-does-not-leave, sibling-arm, all-branches-leave, read-before-cut, in-head (never inside-arm) |
| G2-4, G2-9, G2-11 | the arm's first direct-child exit wrapped as `if (__seed) { ... }`, line count unchanged | arm-does-not-leave |
| G2-1, G2-6 | read moved to the arm's first statement | inside-arm |

A mutant in any other class is a MISS. Run: `node FORM_MATCHER.mjs <pin> FORM_MATCHER_ROWS_OUT.json --only tagged --seeds --seedset 2`.

## 3. No sink class (item 3)
The matcher has no catch-all class: every row gets one of the named classes in the header of `FORM_MATCHER.mjs`, and
`FORM_MATCHER_ALL_OUT.txt` lists every row with its class. Each disagreement gets a reason per clause in the hand-read file.

## 4. The stop threshold (item 4), and what already happened
The population count was printed and committed at ac6a6fc42 before any integer threshold existed. So for that run the
threshold carries no weight, and I say so rather than set one after the fact. The count was 59 un-read rows in three clauses.
For the direction leg's method: its prediction and its stop integer go in one commit before its count is printed.

## 5. The census row dump (item 5)
`FORM_MATCHER_ROWS_OUT.json`, built by `FORM_MATCHER_ROWS.py` at the pin: every census G and H row with index, class,
card, cell, fork key, card file, cut and read locations (pin-relative), round tags, defect-shape flag and clause text.
The exclusions and index arithmetic above can be checked from it alone. The matcher reads source files; with no tree,
the same bytes come from the pin's blobs (`git show` at 8c8b46bf6 of each path).
