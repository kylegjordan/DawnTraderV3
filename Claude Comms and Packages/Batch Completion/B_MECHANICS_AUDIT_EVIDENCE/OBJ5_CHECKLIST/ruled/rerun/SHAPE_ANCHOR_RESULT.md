# Anchor-level SHAPE result (Langston 1585593704138407939 R4 (a)+(b); 1585597293019529228 conditions 1-4) · every path:line at the pin `8c8b46bf6`

Input `SHAPE_ANCHOR_INPUT.md` (built by `shape_input.py`): 65 anchors, 905 reads, 261 groups (a group = reads with identical card ARRIVES and identical fill ARM, so one determination settles every read in it). The selection was by the absent-input WORDING (several members) or a card ARM naming a further shape; condition 2 replaces that trigger with the PATH (`fanout_check.py`, below). One fresh reader, one pass: `SHAPE_ANCHOR_ANSWERS.md`.

## Reader verdicts, per group (261)

| verdict | groups |
|---|---|
| stands (fill names only the ARRIVES shape; further shapes are named unanswered cells) | 236 |
| DIFFERENCE (as returned) | 13 |
| diverges (reads inside the group behave differently on a further shape: item-by-item) | 10 |
| card wrong | 2 |

Anchors with a shape the card PATH has no fork for: **24 of 65** (H003 H006 H007 H008 H009 H011 H012 H014 H020 H035 H036 H037 H039 H041 H054 H055 H056 H057 H058 H060 H062 H063 H064 H065; each anchor's `SHAPES:` line names it). These are the cells condition 1's totality check exists to surface.

## The 15 hits, re-derived by me at the pin (a hit is a lead until this)

**(i) Fill wrong on the shape it names - confirmed, the fill line changes (R4):**
- H007 G1 (C2.8#1, 1 read): fill `absent slope is 0.0, so the Path B slope gate admits`; `market-regime.ts:234` declares `dbsSlope` and the function body never reads it (grep of the file: :216, :222, :315, :434 are comments; control = the :234 hit). Card `unaffected` is right.
- H011 G1 (C2.16#1 A1) and H012 G1 (C2.16#2 A1): fill `none: writes a different field`; `signal-orchestrator.ts:2708` / `:3130` read `propagatedDbs?.score` / `orchestratorDbs?.score`, the absent input itself.
- H050 G1 + G2 (X3.4#1): fill `unreachable from the site (:234 throws first)`; `active-dispatch.ts:233` is `!(x >= 0 && x <= 1)`, and `null >= 0 && null <= 1` is true in JavaScript, so a null confidence passes and reaches `:249`. Undefined/NaN do throw at :234.
- H055 G1 (X4.11#1 A1): fill `not reached - :5896 returns`; the read IS `active-execution-engine.ts:5896` (`if (guardedClose && position.state !== 'open') return;`), which runs on every shape.

**(ii) Fill stated without a condition, false on a fork of ANOTHER input - confirmed at the lines, classification asked (R1):**
- H014 G2 (C3.2#1): `_cbRefuse returns null` on no quote; `crypto-birth-levels.ts:151` returns ok for an already-sided signal before the quote test at `:162`.
- H019 G1 (C3.10#3): `all three written null`; `signal-orchestrator.ts:1702` writes `resolvedDbsScoreAtQueue`, which for xStock is `getXstockDbsScore()` (`:392`), not the pool.
- H028 G1, G2, G9 (C7.2#1): `absent DI becomes 50` / `VolNoise becomes 0.3`; with `prices.length >= 3` both are computed first (`expectancy.ts:557-563`), the defaults at `:566-567` only otherwise.
- H049 G3 (X2.9#1): `with absent ATR the reason is invalid_atr`; `signal-target-normalizer.ts:111` returns `rr_below_min` before the ATR test at `:116`.

**Card wrong - confirmed:**
- H012 G3 (C2.16#2, 15 reads): card `reads sizingContext.mode only`; `signal-orchestrator.ts:3147` (and the 14 siblings) pass the whole `sizingContext`, which carries `pairDbsCategory`/`pairDbsScore` (`:3129-3130`).
- H026 G2 (C6.5#2 A7, A8): card `not reached: :7408`; `:7408` is a per-row `continue` inside the loop, so `:7487 console.log(summary())` runs after the loop on a refused claim. A8 `:7489` is the catch, reached only on a throw.

**Re-classified, not a DIFFERENCE:**
- H044 G2 (C10.12#2): the fill's words (`an absent row or value returns at :255`) are TRUE for the row shape (`trade-safety.ts:246` → `:255`, log `:248-254`). The card's single PATH is the throw shape (`:245` throws → `:333` → `:339`), which the fill does not answer: a named unanswered cell, and the card defect is condition 4's, not the fill's.

Net: **12 confirmed DIFFERENCE groups (6 kind (i), 6 kind (ii)), 2 card wrong, 1 re-classified.** No fill line or card is changed yet: kind (i) changes go into `FILL_CHANGES.tsv` with the card fixes after R1.

## Condition 2 - the PATH trigger, measured (`fanout_check.py` → `FANOUT_SET.md`)

Over all 218 cards: a card is in the set when the forks whose condition describes an absence (lexical list in the script; F1 and throw-forks excluded) take more than one distinct exit and the card carries reads. **52 cards, 1033 reads; 31 of the 52 are NOT multi-member-input cards** - the class the wording trigger misses. Of the 52, 29 were not in the 65-anchor shape set; 42 of the 65 are not in the fan-out set (they entered on wording or a second-shape ARM, and converge). The lexical test over-reports (a fork about a different input's absence counts) and can under-report (a fork worded without an absence word); the printout lists each card's absence forks for checking.

## Condition 4 - the site-line refusal (`path_check.py --pin`)

A `not reached` cut must cite a line that can leave the path (a test, an exit token or a short-circuit, read to the end of a multi-line statement) unless the card states the line throws (in ARRIVES, ARM, or the PATH fork citing it). Over the 218 cards: **0 failures**. Before the throw clause was widened to ARM and PATH it flagged 13: C10.12#2 9, C9.8#1 3, C7.6#1 1 - each card states the throw (`:245 (the guardrail read throws)`; `the evaluation throws`; `The fetch throws at :9379`). So C10.12#2 is not caught by condition 4 as written: its PATH says the site throws. Its defect is the omitted row shape, which the card itself confesses (`a missing row or null value returns at trade-safety.ts:246 before this site, which is not a listed exit`) - that is condition 1's totality miss, and the exit-keyed SHAPE line is what catches it.

## Still to do on these anchors

- Condition 1: exit-keyed SHAPE cells (one per distinct exit, its member set, union = the named members, printed), over the 65 + the 29 fan-out-only cards.
- Condition 3: built (section below); its 37 FAIL rows re-derived before any card R6 changes.
- The 10 `diverges` groups item by item; the 24 NO-FORK anchors get their forks.

## Condition 3 - R6 inside the branch body (`path_check.py --pin` → `PATH_CHECK_PIN.txt`)

A `not reached` read whose R6 names a signal must cite a line between the diverting test (the first less-indented line above the exit token) and the token. Controls on Langston's own cases: `trade-safety.ts:255` gets the span 246-255, so R6 :248 passes and R6 :240 (the generic log before the test) fails; `active-execution-engine.ts:6102` gets 6094-6102, so :6100 passes. Over the 218 cards: **37 FAIL**: C9.4#1 10, C10.12#1 6, X1.2#1 5, C9.4#2 5, C7.9#1 4, C2.12#1 3, C5.4#1 2, N3#1 1, C7.6#1 1. There are also 232 WARN. 55 of them cite the body of a same-file function that the branch calls (the call site should be cited instead), 47 are on a throw exit (the signal is the catch, outside the branch), and 130 can't be checked (the R6 cites only other files, or no exit resolved). The 37 are leads: they are re-derived before any card R6 changes. The bare run without `--pin` still passes, 0 failures.
