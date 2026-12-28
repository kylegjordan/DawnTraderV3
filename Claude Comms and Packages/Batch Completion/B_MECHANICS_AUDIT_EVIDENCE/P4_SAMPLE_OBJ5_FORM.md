# P-4 sample, OBJ-5 form claim: `guard-arm-terminates` and `head-contains`, stratified by card

CC-A, 2026-12-24. **Registered before any row is drawn.** Langston asked for this sample in `1585708229558796392` and
`1585708565987860613`, and cleared it to run in `1585724389662392443`. It is the batch's own P-4 rule (pre-audit
§3.2) applied to the two census buckets that carry the form claim.

## Population
- The census classification is `HAND_READ_LIST.py` (its classes, first match wins), run at the pin
  `8c8b46bf6ca88ab29d0cc719d508b5a646192ded` over the nine `PATH_CARDS_C0*_FILLED.md` as at `1be41f2d0`.
- **Stratum G:** `guard-arm-terminates`. The census rule: the cited line heads a construct, the read is not inside
  its block, and the arm ends in return/throw/continue/break at its top level (a word search plus an indent
  equality).
- **Stratum H:** `head-contains`. The census rule: the cited line heads a construct and the read lies inside the
  block it opens.
- Population sizes and card counts are printed by the draw script. They are not fixed here, because the cards
  changed after the census (617 / 178 at `1be41f2d0`, against 616 / 171 when Langston wrote).

## Draw (mechanical; does not look at any verdict)
1. **Stratified by card.** In each stratum, list the distinct cards in file order (C01 to C09, then card order
   within each file).
2. **Target 12 per stratum** (the pre-audit §3.2 OBJ-5 target). With 12 cards or fewer, every card is drawn.
   Otherwise every k-th card is drawn, starting from the first, with k = floor(cards / 12), and the first 12 are
   kept.
3. **One clause per drawn card:** the clause at index `int(sha256("<pin>:<stratum>:<card>"), 16) mod m`, where the
   card's m clauses in that stratum are listed in file order.
4. **Row 0, forced (Langston `1585708229558796392`):** the first clause in file order whose cut is
   `fx5-scanner.ts:1342`. Langston flagged it as a hypothesis: census says the arm terminates, but the arm may fall
   through (`if (lq < thresholds.LQ_MIN) { failedLQ++; if (isEngineActive) captureP…`). It is read in stratum G
   and **counts** toward G's errors. So G holds 12 drawn rows plus row 0.

## What counts as an error (fixed now)
- **G:** the arm the cited line opens does not leave on every path through it before the read: no
  return/throw/continue/break at the arm's top level, or one that sits only under a further condition. Also an
  error: on the fork's stated PATH, the read is reached anyway.
- **H:** the read is not inside the construct the cited line heads; or, on the fork's stated PATH, the arm that
  holds the read is the one taken. This is the direction check `not-entered` cannot make; see `HAND_READ_49.md`.
- **Both:** a citation that does not resolve at the pin, or a cut and read that are in different functions.
- **Not an error:** wording, or an anchor that names a selecting test above the one a reader would pick, provided
  the claim holds.

## Acceptance (pre-audit §3.2, unchanged)
| errors in a stratum | result |
|---|---|
| 0 | the stratum stands |
| 1 | the row is patched, and the stratum widens to 24, drawn by the same rule with target 24 |
| 2 or more, or any further error at 24 | the stratum is re-read in full, by a method other than the census rule |

Standing (Langston r4, `1585169721752289314`): an error definition may change after a failing sample only if
re-scoring that sample under the new definition leaves the failure standing.

## Reader and record
I read each row myself at the pin. Verdicts go in `P4_SAMPLE_OBJ5_FORM_RESULT.md`: every row, its verdict and the
lines re-read. They are `NOT RE-READ` by a fresh reader; Langston is the second pass.
