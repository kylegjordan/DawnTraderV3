# OBJ-5 step 4 · leg A fails and ARM-outside rows, item by item

Every path:line is at the pin `8c8b46bf6`. Input `LEGA_ALL.md` (150 fails, union of legs; 5 ARM-outside rows).

## Population split
- **99 rows are classified mechanically, not read:** they fail F-R6 only, and every R6 line the fill names is the
  read's own line. A read that is not reached never runs its own code, so its own log cannot fire: the fill is wrong
  by construction on R6, and the card's ARM/SINK stand. (Mostly C8.1#1 and C8.2#2, the fee-row reads.)
- **56 rows were read item by item** (51 other fails + 5 ARM-outside): `LEGA_IBI_INPUT.md` → one fresh reader at the
  pin → `LEGA_IBI_ANSWERS.md`. The reader saw card and fill side by side and was asked which is right per field.

## Result (56)
| field | card | fill | both | neither | differs by shape |
|---|---|---|---|---|---|
| ARM | 1 | 6 | 46 | 0 | 3 |
| SINK | 18 | 10 | 25 | 0 | 3 |
| R6 | 2 | 5 | 7 | 42 | 0 |

ARRIVES: 27 confirmed, 29 wrong. The 29 sit on six cards, all with a multi-member absent input:
| card | absent input | reads | what the reader found |
|---|---|---|---|
| C3.5#1 | guardrails / price / stop / portfolio value | 7 | :194 is portfolio value only; price :199, stop :204, zero distance :210, guardrail after :232 |
| C10.3#1 | bids, flatten or outage | 5 of 13 | :6094 holds for flatten/outage; with neither, the close is rejected and the read at :6100 is reached |
| C10.3#2, C10.3#3 | bids, flatten or outage | 1 + 6 | outage leaves at :6142, flatten at :6151, no-flatten/no-outage returns at :6102 |
| C10.12#2 | guardrail row or value | 9 | an absent row or value returns at trade-safety.ts:255 (test :246); the card's :245 is the read itself, left only if it throws |
| C5.4#1 | regime inputs | 1 of 2 | a regime miss with a valid class reaches the read at :780 |

Re-derived at the pin by me before recording: C3.5#1 (:192-:194, :197-:199, :203-:204, :209-:210, :232-:233),
C10.3#2 (:6100-:6102, :6141-:6142, :6151), C10.12#2 (:244-:255). All three hold.
`REVIEWER: object handed (card + fill + pin) · which side is right per field · 29 ARRIVES wrong-in-part, R6 neither 42 · re-derived y (3 cards)`

## What it shows
1. **Same finding as leg B, larger:** ARRIVES and R6 are single-valued while the absent input has several members or
   shapes. The card names one member's exit and that member's log; the fill says "nothing"; the reader's R6 is the
   log of the path each member actually takes. 42 of 56 R6 cells are right on neither side.
2. **One card-side error on the named input, not only a missing shape: C10.12#2.** Its input is "guardrail row or
   value" and its cut cites the read (:245); the absent row returns at :255 with its log at aj16-rtb-diagnostic.ts:208.
   This sharpens the earlier site-attribution note on C10.12#2 (Langston 1585582510719373334, limb 2).
3. **ARM is not in dispute:** 46 both, 0 neither. The 6 `fill` rows are card R letters on paths that do not stop.
