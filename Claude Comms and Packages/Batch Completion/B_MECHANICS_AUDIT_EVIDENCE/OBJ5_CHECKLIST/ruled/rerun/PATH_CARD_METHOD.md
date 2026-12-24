# OBJ-5 path-card re-run (R5, R4a, R4b) — method, written before any reader starts

**THE PIN IS NOT THE GRADED REF (Langston `1585600374897909880`, measured 2026-12-24).** Every path:line on a card, in a fill and in every rerun artifact is at the pin `8c8b46bf6`. Of the 73 cited file names that resolve to exactly one pin file, **18 differ at `origin/migration/aws-supabase`**: xstock_spot active-dispatch, eval-cycle, imf-evaluator and scanner; cost-cache; active-funnel-tracker; ready_to_buy_service; rtb-price-retirement; routes; active-execution-engine; active-filter-pool; data-aggregator; fx5-scanner; market-scanner; signal-orchestrator; strategy-engine; vts-runner; storage (27 cited names do not resolve to one pin file and were not compared). Every mechanism Langston re-read across that drift was unchanged, so the cards are not re-pointed. **Re-read rule:** to check a citation at the ref, open the pin; to find it at the ref, search for the quoted token, never the line number.

**Why:** draw 1 found 2 errors in class R5 (D51, D56). Both wrote `unreachable` while their own prose named the diverting line. Under pre-audit §3.2 row 3 the class is re-run in full by a method other than the original helper's. **Method approved by Langston (`1585439822535729264`), with conditions R5-a, R5-b, R5-c and the structural condition, all recorded here.** Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`.
The original read each exit as an item, in textual order, so an exit's class was judged without a stated path. This method reads the **path first**: once per anchor, before any exit is classed, and then classes every exit against that stated path. That also repairs the declared instrument limit at `OBJ5_RULED_RUN.md:62`: R5 lists exits by text position, not by reachability.

**R4a and R4b joined this method on Langston's ruling `1585441342115418196`** (W09 and W14 confirmed as errors; W18 is `P`), with conditions a, b, c and the totality print, recorded below. The files were renamed from `R5_*` / `r5_*` to `PATH_*` / `path_*` because the cards now carry all three classes.

## Step 1 — the join (done; `path_join.py`)
Each R5, R4a and R4b item is joined to exactly one card row, keyed by (anchor, class, position in the anchor's list). Exits are E1..En and **fallthrough is listed as an exit**, as the script lists it (condition R5-b). R4a reads are A1..An and R4b this-field uses are B1..Bn. If the same line is listed twice in one anchor's R4 list (two names read on one line, or a binding write and a read), each listing is its own item and its own row.
**Result, printed by the join: R5 1,660 of 1,660 · R4a 2,137 of 2,137 · R4b 93 of 93 · 0 unjoined · 0 joined twice · 218 cards · R5 by kind: return 857, continue 458, fallthrough 218, throw 115, break 12.** One fallthrough per card. The two anchors with no R5 exit also have no R4 item, so they get no card.
**The exit total on the cards is 1,666, not 1,660 (recorded 2026-12-24, Langston `1585670289881178133`).** The join above counts the R5 items, 1,660, and its negative controls are stated against that number. Six exits were later added to the cards only, as pre-site exits under amendments 2 and 3 (`c7dd31d47`): C5.8#2 E3, E4, E5 (`ready_to_buy_service.ts:2397`, `:2400`, `:2403`), C10.12#2 E6 and C10.12#3 E3 (`trade-safety.ts:255`), and X3.7#3 E3 (`signal-orchestrator.ts:1665`). `path_diff` lists them as card-only (6). So `path_check`'s 1,666 = the 1,660 R5 items joined + 6 card-only; a totality check of the cards is against 1,666, and of the join against 1,660.
**Negative controls:** removing one R5 item from a copy of C09 makes the join refuse (`1659 … declares 1660`). Removing one R4a item makes it refuse (`R4a: 2136 joined, ruled.json declares 2137`) and **write nothing**.
⚠️ **The first version wrote the card files before running the totality check, so its R5 control refused but left files behind.** The ec6e3d28e commit message's "writes nothing" was wrong for that version. The join now writes only after every check passes, re-proved with the R4a control.
The 218 is now measured (condition R5-c). Cards are in `PATH_CARDS_C01.md`..`C09.md`, one file per chunk and one reader per file.

## Step 2 — the card read (one fresh reader per chunk file, one at a time)
For each card:
1. **`PATH:`** first, before any exit. Follow the function from the site with the absent input, naming every line that **tests the absent input** (or a value derived from it) and what that test does. Where the path splits on something other than the input (a mode, a flag, a second input), write the splits as forks, `F1 [<condition>]: <lines> → E<k> | F2 [<condition>]: <lines> → E<k>`. A single path needs no label. Each fork ends at the exit it takes.
2. Then each exit's **`CLASS:`**, exactly one of:
   - `taken [F<n>]: <letter>: <what reaches the consumer>`. Use `taken: ...` when there is one path, or `[F1,F2]` when several forks take it. The letter is P/S/R/T under the brief's draw-1 form rules.
   - `diverted at <path:line> (<what that line tests>) → takes E<k>`, where the line is on the PATH and E<k> is a taken exit.
   - `unreachable: <path:line> <the cut>, which holds with the input present`, where the cut is **not** on the PATH. A line that tests the absent input cannot be an unconditional cut: if the stopping line tests the absent input, the exit is diverted, not unreachable (the brief's rule, and D51/D56's shape).
3. **`R6:`** for each exit, under the brief's R6 rule. For a not-taken exit, give what the absence actually produces.
4. Then each R4 read (A<n>) and this-field use (B<n>), against the same PATH:
   - **`ARRIVES:`**, the form in which the absence reaches this read (Langston's condition a), exactly one of: `raw absence: <path:line>` · `substituted value: <path:line>` · `typed negative: <path:line>` · `throw: <path:line>` · `hole: <path:line>` · `not reached: <path:line>` · `unaffected: <why>`. The line is the one that sets that form.
     - **`hole`** is the (f) cell (condition c). The absent input never reaches the read, yet the read's output changes, as with an entry missing from a collection (W14, W18). Under Langston's (f) ruling a hole is `P`, provided the read is positional with nothing to compare against and nothing at the read substitutes or types the absence. Once the read tests the collection against an expected roster, count or keyed slot, the hole is detectable and the letter changes; say which.
     - **`not reached`**: the read does not run when the input is absent, because the path returns or throws before it. Cite that line.
   - **`ARM:`**, **`SINK:`**, **`R6:`** in the brief's form, with the draw-1 form rules. A **`SINK: log (<path:line>)`** is declared for a read whose only consumer is a log line: the cited line must hold the console call, and `path_check.py --pin` fails it otherwise (Langston 1585683906525528136, R3 rider 1). `unaffected` goes with `ARM: none: <why>` and `SINK: n/a (arm none) · R6: n/a (arm none)`, and only with them.
   - For a **B** row (this-field use outside the function), follow the field: what the site writes to it when the input is absent, then what this use reads.

## Step 2b — the SHAPE-EXITS line (condition 1; amendments 1-3; R2 carries; R3 pre-site)
*(Added 2026-12-24. Until now the line's rules lived only in `path_check.py` and Langston's rulings: `1585597293019529228` condition 1, `1585602804150575227` the form and amendments 1-3, `1585639065028399186` R2, `1585644929391267973` the file-wide carry read, `1585641377415561257` R3.)*

A card in the shape scope (`SHAPE_SCOPE.tsv`) carries one line:
`SHAPE-EXITS: <cell> | <cell> | ... · members: <name> (<loc> <guard text>), ... · total: yes`

- **A cell** is `E<k> (F<n>[,F<m>]) [member · condition; member · condition]`: the members whose shape takes exit E<k>, by the fork(s) named. E<k> must be in the card's exit table (an exit not in the table is UNLISTED and refused).
- **A pre-site cell** (R3) is for a shape that leaves BEFORE the site, so no exit on the card can hold it:
  `PRE-SITE (PS<n>) [member · condition; ...] {guard: <loc> `<predicate, verbatim>` · exit: <loc> <throw|return>[ via <callee loc>] · entails: <one line>}`.
  The check FAILS when the guard is not in the site's file, or its statement does not contain the predicate verbatim; when the exit line is not a throw or return of the stated verb; when the callee line is not a return or throw; or when the guard and the exit are not before the site in that order. Textual order is necessary, not sufficient (line order is not path dominance), so the cell is printed `VERIFIED` only when the predicate names the member's own property (an identifier from that member's guard text in the members list) **and** the guard sits at the site's block depth or shallower, its block is not left before the site, and no block opens between them at a depth below the site's. Anything else prints `INFERRED`: not a failure, but not stamped verified, and the `entails` line carries the link. A read's clause for a pre-site cell says `not reached`.
- **Members** come from the guard, not the prose (amendment 1): each names the code line that distinguishes it, and that line must be a guard at the pin. A member no line distinguishes is written `carry <loc> <field>` (R2) and fails if any gating line on the card's PATH names the field; a gating line elsewhere in the site's file that names it needs a hand disposition in `CARRY_WIDE.tsv` (other-object, downstream-value or log-only, with an evidence line). Every carry and every disposition is printed.
- The members named in the cells must equal the members list, and `total` must be `yes`.
- **Per-cell clauses (amendment 3).** With two or more cells, every read carries one clause per cell, by fork label (`PS` for a pre-site cell), inside its ARRIVES field as `[per-cell: F1: ... · F2: ... · PS: not reached: ...]`, or names where the shapes converge (`converges at <loc>`). No ARRIVES form is exempt: an `unaffected` read carries the clause too, naming the cells it does not run on as `not reached` (Langston `1585660563525206130` R1, which removed the checker's `unaffected` exemption). `unaffected` stays with `ARM: none`; the clause is inside ARRIVES, as at X4.8#1.
- **Each cell owns its fork labels** (Langston `1585670289881178133` R1 condition 1). A clause is matched to a cell by its fork label, so two cells with an identical label set are cleared by one clause, and the check FAILS such a pair (pre-site cells included). Cells that share an exit and a label set are one cell: their member lists are joined. A cell whose labels are all also carried by other cells (overlap, not identical) is printed `SHARED` and counted, not failed. A cell's exit must be taken by its own fork(s) per the exit table.
- **Reads that run on no cell** (R2, same ruling) stay on the card. Their `unaffected` why says `runs on no cell of this card; each cell is off this read at <labels>: <line>` and cites the line per cell, and every per-cell segment is `not reached` on that line. The check prints each one as `NOCELL` and counts the class. An off-cell line that is neither on the card's PATH nor in its exit table, and is not the read's own line (a field initialiser or a method off the cycle path), is an anchor finding: it is tagged `ANCHOR-FINDING` in `PERCELL_UNAFFECTED_NOTES.tsv`.
- **Pre-site stamp, fail-closed** (Langston `1585672389973385311`). The exit verb is matched with a word boundary, so `returnComponent:` is not a `return`. A braceless conditional (`if|for|while (...) stmt` on one line) from the guard to the site, the site line included, makes the cell INFERRED, as does any tab-indented line in that span, because depth is a count of leading whitespace characters. Controls on copies: an exit cited at `market-context-engine.ts:1540` FAILS field 2; with the stamp shown able to print VERIFIED on the unmodified pin, a pin copy with `:1374` replaced by a braceless `if` prints `INFERRED (braceless branch at :1374)`.

## Step 3 — the mechanical check (`r5_check.py`), conditions R5-a and R5-b
The script refuses a card unless:
- no blank is left;
- each fork, or the single path, has **exactly one taken exit**, fallthrough counted;
- every `diverted at` cites a line that appears in the PATH and takes an exit that is taken;
- and, the mirror Langston required: every `unreachable` names a cut that does **not** appear in the PATH and states that the cut holds with the input present.

- every R4 row has a form from the fixed list; every form but `unaffected` cites a line that is on the PATH, is the site, or is a taken exit, so the form is derived from the card (condition b);
- `unaffected` if and only if `ARM: none:`, and `ARM: none:` carries the `n/a (arm none)` cells;
- a `hole` never carries `ARM: none:` (W14's shape). A hole lettered other than `P` is printed as a WARN for me to confirm at the code.

Tested on synthetic cards before any read. A good card and a shared-exit card pass. A bad card raises all six failures: a blank, two taken exits on one path, a diverted line off the PATH, a diverted that takes a non-taken exit, an unreachable whose cut is on the PATH, and an unreachable missing the input-present statement.
The R4 checks were tested the same way: a good card (not reached, unaffected, hole as P) passes. A bad card raises an unknown form, `unaffected` with a letter, a form line off the PATH, a hole with `none`, and a blank, and warns on a hole lettered R.
**What it cannot check, stated:** whether the PATH is right. It checks that the classes agree with the stated path, not that the path agrees with the code. That residual goes to step 4 and the sample.

## Step 4 — the diff
A script lays each item's re-run answer beside its fill answer and lists every difference. For an exit: the arm (taken, diverted or unreachable, plus the letter on a taken exit) and R6. For an R4 read: the arm letter or `none`, the first sink by file and function, and R6, with SINK and R6 unscored when both sides read `none`. **Each difference is confirmed at the pin before any fill line changes.**

## The re-run's own check (structural condition)
The §3.2 sample on this re-run is drawn over **items** (exits and reads), not over cards, by someone who is neither a card reader nor a step-4 confirmer. Drawing over items reaches a join error or a wrong PATH, not only a misclassed exit.

Langston noted that at n=93, R4b is small enough for a full fresh read. On the cards it gets one: every B row is read individually, against the stated PATH.

All reads at the pin, one helper at a time.
