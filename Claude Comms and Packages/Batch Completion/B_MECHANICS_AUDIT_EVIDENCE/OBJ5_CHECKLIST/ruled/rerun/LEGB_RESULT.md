# OBJ-5 step 4 · not-reached class · leg B result (Langston 1585576060496515103 R1)

**Every path:line here is at the pin `8c8b46bf6`** (the cards' pin), never at the branch head: lines have moved since.

**Record line: class confirmed, members scored under a stated 15% bound** (0 member errors in 20; one-sided 95%
upper bound 1 - 0.05^(1/20) = 13.9%). Not "verified at the pin".

## Draw
- Population: the 735 members of `LEGA_ALL.md` (leg A pass) and, for decoys, the 1179 R4a reads whose card ARRIVES
  is not `not reached`. R4b uses are in neither population.
- `legB_draw.py LEGA_ALL.md <rerun dir> --seed 3701881724 --out LEGB_DRAW.tsv --key LEGB_KEY.tsv`.
- **Reproducible at the recorded seed** 3701881724 (= 0xdca63b7c): Langston re-ran it against the committed census
  and the nine filled card files and `LEGB_DRAW.tsv` reproduced byte-identical (1585591094224355410). The seed was
  taken from the first 8 hex of a local commit id; that id was rewritten by a `pull --rebase` before the push and is
  unrecoverable (on origin the same tree is `050a5a00b`, which holds `legB_draw.py` + `LEGA_ALL.md` and not the
  draw). Draw committed at `4e3f87e4b`, before the reader ran.
- Reader: one fresh helper, given only `LEGB_READER_INPUT.md` (site, function, absent input, site code, read) and
  the pin checkout; told not to open the repo. It saw no card, fill, class or key. Answers: `LEGB_READER_ANSWERS.md`.

## Score
| item | kind | card · read | card ARRIVES | reader | score |
|---|---|---|---|---|---|
| B01 | member | C10.5#3 A2 | not reached :130 | depth config absent: not reached :130 (fee half: site does not test it) | agree |
| B02 | member | X3.4#1 A20 | not reached :234 | undefined/NaN: not reached :234 · null: reached | agree; null shape is in the card's ARM text and PATH F2-F5 |
| B03 | member | C9.4#3 A37 | not reached :303 | not reached :303 (or :287 on stale timeout) | agree |
| B04 B07 B09 B17 B21 | member | C7.9#2 A23 A45 A36 A96 A1 | not reached aee:8055 | config/book absent: not reached :8060 · verdict absent: reached | agree; verdict shape is in the card's ARM text on all 102 C7.9#2 reads and PATH F2-F5 |
| B05 B15 | member | C3.2#1 A54 A26 | not reached so:706 | knobs unreadable: not reached :676 · quote absent: not reached :706 | agree |
| B10 B12 B14 B18 | member | X4.6#1 A87 A89 A2 A101 | not reached aee:8086 | not reached :8086 | agree |
| B11 | member | C5.4#2 A9 | not reached rtb:1139 | not reached rtb:1145 (guard at 1139) | agree (cut cites the guard; latitude) |
| B16 | member | C9.3#3 A26 | not reached tec:340 | not reached tec:340 | agree |
| B19 | member | C10.5#2 A6 | not reached aee:6078 | fee absent: not reached :6078 | agree |
| B20 | member | X4.11#5 A18 | not reached aee:6216 | not reached :6214 or :6216 | agree |
| B24 | member | C10.5#1 A2 | not reached aee:5991 | fee absent: not reached :5991 | agree |
| B25 | member | C5.3#3 A11 | not reached rpr:56 | not reached rpr:56 | agree |
| B08 | decoy | C4.1#1 A27 | unaffected | reached, unaffected | agree |
| B13 | decoy | N1#1 A12 | unaffected | reached on both shapes | agree |
| B23 | decoy | C1.3#1 A11 | unaffected | reached on both shapes | agree |
| B22 | decoy | C3.3#2 A7 | typed negative vgr:219 | published grid: reached (typed reason) · derived grid: not reached so:808 | agree with the card PATH (F1 derived passthrough skips :838); ARRIVES names only the published-grid shape |
| B06 | decoy | N1#1 A32 | unaffected | row missing: reached · row present with null lqMin/vnMax: not reached fx5:967 · other fields null: reached | card-side lead: N1#1 has no fork for the vts_quant row present with null lqMin/vnMax (F4 is the active_quant row) |

Members: 20 of 20 agree, 0 errors. Decoys: the reader answered `reached` on at least one shape of all 5, so it was
not biased toward `not reached`; 3 agree fully, B22 agrees with the card's PATH, B06 found a shape the card lacks.

## What leg B shows beyond the bound
1. **ARRIVES is single-valued while an input can have several shapes.** Where the second shape reaches the read,
   the cards record it in the ARM text and the PATH, not in ARRIVES (6 of 20 members; all 102 C7.9#2 reads say
   "with only the verdict absent the read is unchanged"). A comparison against ARRIVES alone compares one shape.
2. **Card-side lead, N1#1 (C08):** the vts_quant row present with null lqMin/vnMax copies the nulls over
   (`Object.assign`, fx5-scanner.ts:709) and returns at :967; no fork carries it, so reads after :967 are
   marked unaffected on a shape that never reaches them. To confirm at the pin with the item-by-item reads.
