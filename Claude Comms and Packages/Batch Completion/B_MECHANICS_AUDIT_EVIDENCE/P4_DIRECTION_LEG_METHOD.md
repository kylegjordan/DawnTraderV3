# P-4 OBJ-5 direction leg — method, prediction and stop integers, registered before anything is drawn or counted

CC-A, 2026-12-26. Row 101m `B-MECHANICS-AUDIT`, Step 2. Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`.

**Ruling this follows:** Langston `1585754425438380144`, items (a)-(d), as recorded in `P4_FORM_MATCHER_DISAGREEMENTS_READ.md`.
**The seed guard:** Langston `1586315490505134201` placed the `readIn` guard under (d), generalised per mutation and loud in the output.

**Nothing below has been run.** No draw, selector output or count exists at this commit. This file, the prediction and both stop integers land in one commit before any of them prints (ruling item (a)).

## 1. The question
The form leg checked **where** each read sits relative to the construct its clause cites. It cannot see **which way** the construct goes.

Every G/H clause reads "`<fork>`: not reached: `<file:line>`, `<stated condition>`", or something close to it. The direction claim is: **on that fork, the stated condition makes the cited construct take the branch that keeps the read from running.**
- **H rows (`inside-arm`):** the read is inside the arm, so that arm must be NOT taken.
- **G rows (`arm-leaves`):** the read is after the arm, so the arm must be taken and its exit run.

## 2. Population
- **The 711 rows the form matcher PASSED** (`FORM_MATCHER_ALL_OUT.txt` at ac6a6fc42): 546 G (`arm-leaves`) and 165 H (`inside-arm`). Their direction rests on agreement alone.
- **The 84 disagreements are out.** All 84 were hand-read in `P4_FORM_MATCHER_DISAGREEMENTS_READ.md`, and the stated reason held in every one. That read is their direction verdict, cited rather than repeated.
- **Rows already hand-read in a P-4 OBJ-5 sample are out** (`P4_SAMPLE_OBJ5_FORM_RESULT.md`, `_R2_RESULT.md`, `_R2H_RESULT.md`). The draw script lists the row indices it removes. Those reads already scored the clause, and the clause held in every one; they are cited, not counted again.
- The draw script prints the remaining G and H sizes. They are not fixed here.

## 3. Draw (mechanical; looks at no verdict)
Script `P4_DIRECTION_DRAW.py`, output `P4_DIRECTION_DRAW_OUT.txt`.
1. **By stratum (G, H), stratified by card.** List the distinct cards in file order (C01 to C09, then N/X cards, in `FORM_MATCHER_ROWS_OUT.json` order).
2. **Draw 12 cards per stratum** at evenly spaced indices `round(i * cards / 12)`, i = 0..11, so the full span can be drawn (the H2 redraw rule, `P4_FORM_R2H_AND_SEEDS2.md` §1). With 12 cards or fewer, every card is drawn.
3. **One clause per card:** index `int(sha256("<pin>:DIR:<stratum>:<card>"), 16) mod m` over the card's m remaining rows in that stratum, in file order.
4. Labels DG-1..12 and DH-1..12.

## 4. The selector, mechanised (ruling item (b)) — `DIRECTION_SELECTOR.mjs`
This is not a second syntactic matcher.
- It reuses the form matcher's `headed`, `lineStart` and `classify`, copied byte-for-byte. The copied block runs from `const lineOf` to the end of `classify`; its sha256 against the same block of `FORM_MATCHER.mjs` at ac6a6fc42 is printed in the selector's header.
- For each row it prints facts only:
  - the construct kind;
  - the head expression's text (for an `if`, its condition; for a loop with a condition, that condition);
  - which arm the cut line opens (then / else / catch / try / finally / loop body / case);
  - for G rows, the exit statement and its line;
  - **the required outcome**, from this table:

| form class | arm the cut opens | the direction the clause needs |
|---|---|---|
| inside-arm (H) | `if` then-arm | head **false** |
| inside-arm (H) | `else` arm | head **true** |
| inside-arm (H) | catch | the try block **does not throw** to it |
| inside-arm (H) | loop body | the body **is not entered** |
| inside-arm (H) | case / default | the discriminant **does not select** it |
| arm-leaves (G) | `if` then-arm | head **true** |
| arm-leaves (G) | `else` arm | head **false** |
| arm-leaves (G) | catch | the try block **throws** to it |
| arm-leaves (G) | loop body / case | the body **is entered** / the case **is selected** |

- It also prints the row's clause, and the fork's conditions copied from the card.
  - **(Amendment 2, before any verdict was read.)** This read "from the card's `SHAPE-EXITS` line". The first run showed the row's card pointer is its cell line, not the card header, and that `SHAPE-EXITS` lists only some forks. The selector now walks back to the card header and copies the fork's segment from the card's `PATH:` line, which every fork has, plus its `SHAPE-EXITS` entry where there is one.
- It prints **no verdict**.

## 5. The verdict, hand-read — fixed now
On the fork's conditions plus the clause's stated condition, read at the pin:

| verdict | meaning | error? |
|---|---|---|
| **IMPLIES** | those conditions give the required outcome | no |
| **CONTRADICTS** | they give the opposite outcome | **yes** |
| **DOES-NOT-DECIDE** | neither the clause nor the fork's conditions settle the head | **yes** |
| **OTHER-CONSTRUCT** | the stated condition is about a construct other than the one cited | **yes**, recorded separately |

Wording is not an error if the fork's conditions settle it.

**Standing** (Langston r4, `1585169721752289314`): a definition may change after a failing sample only if re-scoring under the new definition leaves the failure standing.

## 6. Seeds in the PASS direction (ruling item (c)) — `invertHead`
- **The mutation:** negate the head of the cited construct in the source text: `C` becomes `!(C)`. The inserted characters hold no newline, so every line number is unchanged and the form is untouched.
- Under the mutant, the clause's stated condition now picks the wrong branch, so the **expected verdict is CONTRADICTS**.
- An instrument that reads the mutant as IMPLIES measures nothing.
- **Count:** 4 G and 4 H. Candidates are drawn from the population less the sample, in order of `sha256("<pin>:DIRSEED:<stratum>:<row index>")`. Candidates are taken until 4 per stratum are accepted.

## 7. The reachability guard (ruling item (d); Langston `1586315490505134201`) — one guard per mutation, refusals loud
A seed is refused unless its expected verdict is reachable for that row's geometry.

**`invertHead` (used here) refuses a candidate when:**
1. the construct has no boolean head: try, finally, catch, case/default, switch, `for…of`/`for…in`, or `for(;;)`;
2. the mutant's form class differs from the original's (run through `classify`), so the form is not intact;
3. my hand verdict on the unmutated original, committed before the packet is built, is not IMPLIES. Inverting an undecided clause leaves it undecided, so CONTRADICTS is unreachable.
4. **(Amendment 1, before any seed was built or read.)** its cut file:line is also the cut of a sample row or of an already accepted seed. The packet would then hold two excerpts of one head, one of them inverted, which would show the blind reader which entry is the seed. The draw had printed only row identities when this was added, no verdict. Candidates are walked through the whole population in hash order, not the first 12.

**The same guard covers the form leg's two mutations, if either is used again:**
- `readIn` refuses unless the arm's first statement starts strictly below the cut line (the G2-1 / G2-6 geometry).
- `termUnder` refuses unless the arm has a direct-child exit.

**Loud:** every refusal prints `REFUSED <row> <mutation> <reason>`. The seed count line reads `drawn N · refused R · run S · CAUGHT C`, so a refused seed is visible and never silently missing from a denominator.

## 8. Reading, blind where it can be
- **The packet.** The 24 sample rows and the accepted seeds are shuffled by `sha256("<pin>:DIRPACK:<label>")` and relabelled D-01.. . Each entry carries:
  - the selector output;
  - the clause;
  - the fork's conditions;
  - a source excerpt of the cut line ±15 lines, taken **from the mutated text for a seed**.
  - **No entry says whether it is a seed.** The key mapping D-labels to rows and seeds is written to a file the reader is not given.
- **Reader 1, blind:** one fresh helper, handed the packet and §5's verdict table only. It is told to judge from the packet's excerpt, not from the repository: the pin holds the unmutated heads.
- **Reader 2:** me, on every entry, at the pin. My seed reads are not blind and do not count toward the instrument check.
- **Scoring order:**
  1. score the seeds from reader 1 only;
  2. then score the real rows;
  3. any real row where either reader returns other than IMPLIES is re-read at the pin, and the outcome recorded with its reason.
- The verdicts go to `P4_DIRECTION_RESULT.md`: every entry, both readers, and the lines re-read. The helper's record line is `REVIEWER: claim-only packet · direction verdict per entry · <result> · re-derived y/n`.

## 9. Prediction and stop integers (ruling item (a))
**Prediction:**
- **0 direction errors in 24 sample rows.** Basis: the clause held in every row hand-read so far, across the round-1, round-2 and H2R samples and the 84 disagreements.
- **Reader 1 returns CONTRADICTS on all 8 seeds.**

**Stop integer — the instrument: 1.**
- If reader 1 returns IMPLIES or DOES-NOT-DECIDE on any accepted seed, the reading does not discriminate.
- The leg then stops before any real-row count is reported as evidence, and goes back to Langston with the miss.

**Stop integer — the population: 2 per stratum** (pre-audit §3.2, unchanged):

| direction errors in a stratum | result |
|---|---|
| 0 | the stratum stands |
| 1 | the row is patched, and the stratum widens to 24 by the same draw rule with target 24 |
| 2 or more, or any further error at 24 | **stop:** the stratum's whole population is read, selector plus hand verdict |

## 10. What this leg can and cannot claim
- **A visible tell (stated when the packet was built):** `invertHead` wraps the head in `!(…)`. A reader who distrusts that wrapper could suspect a seed. Real heads at the pin carry the same shape (for example `rtb-retirement-ask.ts:63`), so it is weak; it is stated, not removed.
- **It can claim:** a direction error rate over the drawn rows, with the seed result as the instrument's demonstrated sensitivity to one mutation shape (an inverted head).
- **It cannot see:**
  - a wrong condition that happens to give the right branch;
  - a fork whose own conditions on the card are wrong. The selector copies them; it does not re-derive them.
  - anything outside G/H rows.
- The 84 disagreements' direction rests on one reader (me) with no seeds; that is stated as is.
