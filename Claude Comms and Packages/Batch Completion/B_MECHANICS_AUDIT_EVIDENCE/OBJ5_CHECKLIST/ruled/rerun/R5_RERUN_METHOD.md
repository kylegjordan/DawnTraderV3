# OBJ-5 R5 re-run — method, written before any reader starts

**Why:** draw 1 found 2 errors in class R5 (D51, D56). Both wrote `unreachable` while their own prose named the diverting line. Under pre-audit §3.2 row 3 the class is re-run in full by a method other than the original helper's. **Method approved by Langston (`1585439822535729264`), with conditions R5-a, R5-b, R5-c and the structural condition, all recorded here.** Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`.
The original read each exit as an item, in textual order, so an exit's class was judged without a stated path. This method reads the **path first**: once per anchor, before any exit is classed, and then classes every exit against that stated path. That also repairs the declared instrument limit at `OBJ5_RULED_RUN.md:62`: R5 lists exits by text position, not by reachability.

## Step 1 — the join (done; `r5_join.py`)
Each R5 item is joined to exactly one card, keyed by its anchor, and numbered E1..En in item order. **Fallthrough is listed as an exit**, as the script lists it (condition R5-b).
**Result, printed by the join: 1,660 of 1,660 joined, 0 unjoined, 0 joined twice · 218 cards · by kind: return 857, continue 458, fallthrough 218, throw 115, break 12.** One fallthrough per card.
**Negative control:** removing one R5 item from a copy of C09 makes the join refuse, `1659 R5 items joined, ruled.json declares 1660`, and write nothing.
The 218 is now measured, matching the earlier count (condition R5-c). Cards are in `R5_CARDS_C01.md`..`C09.md`, one file per chunk and one reader per file.

## Step 2 — the card read (one fresh reader per chunk file, one at a time)
For each card:
1. **`PATH:`** first, before any exit. Follow the function from the site with the absent input, naming every line that **tests the absent input** (or a value derived from it) and what that test does. Where the path splits on something other than the input (a mode, a flag, a second input), write the splits as forks, `F1 [<condition>]: <lines> → E<k> | F2 [<condition>]: <lines> → E<k>`. A single path needs no label. Each fork ends at the exit it takes.
2. Then each exit's **`CLASS:`**, exactly one of:
   - `taken [F<n>]: <letter>: <what reaches the consumer>`. Use `taken: ...` when there is one path, or `[F1,F2]` when several forks take it. The letter is P/S/R/T under the brief's draw-1 form rules.
   - `diverted at <path:line> (<what that line tests>) → takes E<k>`, where the line is on the PATH and E<k> is a taken exit.
   - `unreachable: <path:line> <the cut>, which holds with the input present`, where the cut is **not** on the PATH. A line that tests the absent input cannot be an unconditional cut: if the stopping line tests the absent input, the exit is diverted, not unreachable (the brief's rule, and D51/D56's shape).
3. **`R6:`** for each exit, under the brief's R6 rule. For a not-taken exit, give what the absence actually produces.

## Step 3 — the mechanical check (`r5_check.py`), conditions R5-a and R5-b
The script refuses a card unless:
- no blank is left;
- each fork, or the single path, has **exactly one taken exit**, fallthrough counted;
- every `diverted at` cites a line that appears in the PATH and takes an exit that is taken;
- and, the mirror Langston required: every `unreachable` names a cut that does **not** appear in the PATH and states that the cut holds with the input present.

Tested on synthetic cards before any read. A good card and a shared-exit card pass. A bad card raises all six failures: a blank, two taken exits on one path, a diverted line off the PATH, a diverted that takes a non-taken exit, an unreachable whose cut is on the PATH, and an unreachable missing the input-present statement.
**What it cannot check, stated:** whether the PATH is right. It checks that the classes agree with the stated path, not that the path agrees with the code. That residual goes to step 4 and the sample.

## Step 4 — the diff
A script lays each item's re-run class and R6 beside its fill answer and lists every difference: arm (taken/diverted/unreachable, and the letter on a taken exit) and R6. **Each difference is confirmed at the pin before any fill line changes.**

## The re-run's own check (structural condition)
The §3.2 sample on this re-run is drawn over **items** (exits), not over cards, by someone who is neither a card reader nor a step-4 confirmer. Drawing over items reaches a join error or a wrong PATH, not only a misclassed exit.

## R4a / R4b — pending
The widened draw put a further error in each class (`DRAW2_WIDEN_SCORING.md`, W09 and W14), which triggers a full re-run. Folding that re-run into these cards is a **proposal awaiting Langston's ruling** (`1585439628079665295`). Until he rules, nothing in this file covers R4a or R4b.

All reads at the pin, one helper at a time.
