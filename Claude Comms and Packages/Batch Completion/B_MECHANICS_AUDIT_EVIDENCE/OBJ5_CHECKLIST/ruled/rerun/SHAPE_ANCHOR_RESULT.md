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

## Langston 1585602804150575227 applied to the tools (R1/R2 rulings; conditions 2 and 4)

- **Condition 2:** `fanout_check.py` now includes F1, and its docstring states the predicate the code runs: at least one read. Result: **59 cards / 1098 reads / 34 not multi-member**. That matches his counterfactual exactly; my earlier 52 / 1033 / 31 is reproduced only with F1 excluded. `FANOUT_SET.md` has been regenerated.
- **Condition 4:** the throw clause now needs the code to agree. The card must still state the throw, and the cut statement must also be a call that can reject (await, new, or a call expression). On this corpus it still flags 0, because all 13 earlier candidates cite an awaited call. So the 0 is not a pass signal, as he said; amendment 2 is the check that does the work. A cited file that does not resolve to exactly one pin file now refuses (fail closed). Before, it passed. That escape was latent: 0 instances.
- **Amendment 2 (UNLISTED, derived by the machine):** `path_check` refuses any card whose own text says "<exit word> [early/first/…] at|from <path:line>" where that line can leave the path and is not in the exit table. It fires on 4 cards: **C10.12#2** (the acceptance test, and it fires without help: "returns at trade-safety.ts:246"), C10.12#3 (the same parenthesis), C5.8#2 (rMultipleCore "return earlier at ready_to_buy_service.ts:2397"), and X3.7#3 ("the target gate returns at signal-orchestrator.ts:1665 before this site"). Lexical limit: only that phrase form is read. A wider form (an exit word, then up to 40 characters, then a path:line) hit 72, and most of those were fork-condition brackets ("[... throws]: <first path line>"), so they are not scored.
- **The recipe line** for `NR_ALL.json.gz` now reads `gzip -dc NR_ALL.json.gz > nr_all.json`, so the producer's line-1 input name matches.
- **Run:** `path_check --pin` gives 218 cards, **41 FAIL** (37 condition-3 leads + 4 UNLISTED). The bare run gives 0. See `PATH_CHECK_PIN.txt`.
- **Citation drift:** of the files this result cites, `signal-orchestrator.ts` moved at the ref (+105 lines; per his map :2708→:2745, :3130→:3197, :3147→:3215, :1702→:1722, :392→:402). That affects H011 G1, H012 G1, H012 G3 and H019 G1. crypto-birth-levels, expectancy, signal-target-normalizer and trade-safety are byte-identical. Citations stay at the pin (PATH_CARD_METHOD opening line).
- **R1 ruled:** the fill gets a DIFFERENCE when the falsifying fork is on the card's own PATH, or when the card declares a class or mode its PATH does not fork for. A fill falsified only from outside the card's function and path is shape (c): recorded, not scored. Under that bound, C3.2#1, C7.2#1 and X2.9#1 are kind (i) one level up. H019 G1 is the true kind (ii): C3.10#3 declares `asset class shared` and forks for no class, so the card gains the class fork before the fill gains the condition. Second blind spot: `SHAPES:` cannot see a missing fork of a different input.

## Condition 3: the 37 FAIL rows, re-derived at the pin, and the four UNLISTED cards fixed

**Instrument changes, each with its control.** (a) A read's own cut is its diverting test. A cited line on the path from the cut to the exit is inside the branch. C9.4#1 A10 is the case: cut :5329 → exit :5568, counter :5455 lies between them. (b) A caller line that runs on a value-carrying exit's returned value is classed WARN `after`, not FAIL. This applies when the caller calls the exit's function within the 15 lines above the cited line. Same-function lines and the definition line are excluded, so the C10.12#1 :240 control still FAILs. Before that exclusion it had wrongly read as `after`.

**Re-derived and corrected (12 reads, 1 exit):**
- **C10.12#1 A1-A6 and E1:** the old R6 was log :240 + buffer aj16:199. Now it is buffer **:248** (`aj16Diagnostic.logCooldownCheck`). :240 runs for every check.
- **X1.2#1 A1-A5:** R6 is now `nothing` at the DBS-pass exit :849. The :913 counter and the :1136 log belong to the later eval pass, which is exit E4.
- **N3#1 A1:** R6 is now `nothing` at the prefetch exit :892. The :974 log is the later drop, exit E10.

**C7.9#1 A1-A4 (4) are now WARN `after`:** the depth gate returns `{pass:false}` at aee:1178, and its caller logs at :8056 (the call is at :8054).

**15 still FAIL, judged correct as written; ruling asked:**
- **C9.4#1 (5) and C9.4#2 (5):** the counter at aee:5455 increments only when `noDecisionReason === 'no_usable_mark'`, the absent-price shape. It sits on the card's stated PATH ("5455 counts it"), but before the diverting test at :5457. So the signal is specific to the shape and comes before the test.
- **C2.12#1 (3):** the counters are canonical-regime-strategy-map.ts:977/:986, inside the resolver, before the :2669 test. The R6 already carries "[recognized pattern only]": the unrecognized-pattern shape (:972) returns null silently. Specific to the shape, upstream in the callee.
- **C5.4#1 (2):** the caller logs at rtb:1140 on `refreshedRegimeWeight === null`, which is the value returned at :926. That call is more than 15 lines above the log, so the `after` test cannot see it.

**UNLISTED cards fixed (amendments 2 and 3).** Each card gains the pre-site exit its own text named, plus a fork for its shape. The exit is tagged "pre-site exit, not in the R5 enumeration". `path_diff` now lists such exits as card-only (6) instead of refusing, because no fill answer exists for them.
- **C10.12#2** E6 and **C10.12#3** E3, at trade-safety.ts:255 `return { ok: true }`, S. Members are enumerated from the guard at :246: row absent / field null / field undefined. Every read now carries one clause per shape: F1 not reached at :245 with R6 log :339; F2 not reached from :246 (cut :246 → :255) with R6 buffer :248. The catch exits are now `taken [F1]`.
- **C5.8#2** E3/E4/E5, at rtb:2397/:2400/:2403 `return { r: -Infinity, … }`, S (ranks last).
- **X3.7#3** E3, at signal-orchestrator.ts:1665 `return null`, P: target gate `invalid_atr`; R6 log :1658 + counter :1664.

**Run:** `path_check --pin` gives 218 cards, 1,666 exits, **15 FAIL** (all in the ruling-asked list above). The bare run gives 0. `path_diff` reads 1,660 exits compared + 6 card-only. 2,296 differences: −1 because C2.7#1 E1 now agrees with its fill, and C6.7#1 E2 now differs (fill S, card P per K021). That is a fill change still to record in FILL_CHANGES.tsv.

## Condition 3 replaced (Langston 1585608070942425122: R1-R3 PASS)

The span ("between the diverting test and the exit token") is kept as a fast PASS. It stands in for the property that actually decides, and it is no longer the decider: does the cited signal fire on this shape and on no other shape the card enumerates? A line that fails the span can now pass in three ways, each stated in the R6 so the checker can see it:
- **(a) `[gated: <loc>]`:** the line runs only under a condition that entails the shape. It must come with **(d)**: `[contract: <loc>]` citing where that entailment is carried, or the word HYPOTHESIS.
- **(b) `[unique: …]`:** a census of the signal's own write sites and of the call sites of its enclosing function.
- **(c) `[granularity: …]`:** a per-event line or a per-cycle aggregate. This is required with (a) or (b).

**Caller-line rule.** A caller line that observes a returned value now passes when it sits inside a caller branch whose condition tests a value carried from the call; the 15-line window is dropped. The checker traces that value through plain and destructured assignments from the call. It also requires the R6 to state the census ("assigned only at"); without it the result is a WARN.
⚠️ **Limit:** the trace follows the returned object, not the field. A branch that tests a *different* field of the same object also passes. For example, C5.4#1's `if (_acq.policyRejection)` at :1118 would pass, while the field this card needs is tested at :1139. The census clause names the field, so the field is checked by hand.

**Instrument fix found while building this.** The position test now ignores bracketed annotations. C5.4#1's new census cites the exit line (:926), and that citation alone had satisfied the span test. Control: remove "assigned only at" from C5.4#1 and the result is WARN. Control: remove one `[granularity:` from C9.4#1 and the result is FAIL.

**R6s rewritten:**
- **C9.4#1 A23-A27, C9.4#2 A2-A6:** gated at :5455. The contract is tec-evaluator.ts:303, whose bare-false stale-mark branch is stated at aee:5450-5453 and fenced at runtime by `EVAL_PARTITION_BROKEN` (:4743-4749). Granularity: a per-cycle aggregate, read at :4728/:4743/:4746 and reset at :4771. It names no position.
- **C2.12#1 A1-A3:** "recognized pattern, mapping-or-match unresolved" (:977 and :986 make the same call with the same arguments). Unique: the counter has two write sites, both in the resolver, and the resolver has one production caller, signal-orchestrator.ts:2664. Granularity: a cumulative per (pattern, regime, class) aggregate, logged once per cycle at :2761.
- **C5.4#1 A2/A4:** the caller branch at :1139. The value is assigned only at :924, returned only at :926, and declared `number | null` at :741.
- **C7.9#1 A1-A4:** the caller branch at :8055. `_gate` is assigned only at :8054.

**Run:** `--pin` gives 218 cards, 1,666 exits, **0 FAIL** (was 15). The bare run gives 0. §13 disposition for R1: **5, no work**. Langston's citation (the runtime fence) dissolves it.

### Content, not presence (Langston 1585610696329138237, folded as disposition 1)
- **Each clause is now checked for content:**
  - (c) must name a granularity (per-event / per-cycle / per-class / aggregate / per-call).
  - (b) must cite write sites AND callers, each with a line.
  - (a) must cite a gate line in the exit's own file, at or before the exit.
  - (d) must cite its contract line. A `[contract: HYPOTHESIS]` passes route (a) only as a **WARN**, never silently.
- **Decided per exit.** One exit's pass no longer carries another exit of the same row. This produced one new FAIL, at C5.3#1 A2: the counter at :1193 passed E4 by the span but not E3. The R6 now carries the census for the tally: one write site, :1554; one caller, :1193; the key holds the decision action that :1194 tests. Granularity: per cycle, logged at :1452.
- **Routes run before the cross-file return.** C2.12#1's counter lives in another file. Its read returned "not checkable" before the census was ever consulted, so route (b) had been passing nothing. Now it passes on the census.
- **Controls:**

  | mutation | result |
  |---|---|
  | `[unique: ]` | WARN |
  | unique with write sites but no caller | WARN |
  | granularity unstated | WARN |
  | every C9.4 contract set to HYPOTHESIS | 10 WARN |
  | gate moved to :9999, past the exit | 10 FAIL |

  A cross-file signal with no valid census reads WARN, not FAIL, because the span test cannot reach it. That is the existing classification, and it is stated here rather than changed.
- **Run:** 218 cards, 1,666 exits, **0 FAIL**. Two NOTE lines decompose the zero: **14** exit verdicts pass by an annotation route (C9.4#1/#2: 10; C2.12#1: 3; C5.3#1: 1), and **6** by the caller-branch route (C5.4#1: 2; C7.9#1: 4). Every other pass is by the span. There are 232 WARN.

## The confirmed groups applied (R1 ruled by Langston 1585599923179487276; R4 by 1585593704138407939)

- **`FILL_CHANGES.tsv` gained 38 rows**, one per read:
  - **kind (i), 27 reads:** H007 G1 1, H011 G1 1, H012 G1 1, H050 G1 22, H050 G2 1, H055 G1 1.
  - **kind (ii), 10 reads:** H014 G2 1, H019 G1 1 (the class fork), H028 G1/G2/G9 2+2+1, H049 G3 3.
  - **K021 C6.7#1 E2: 1 row**, S → P per the K-letter ruling.
  - Each read's fill line is located by its read location AND the group's fill ARM text inside the anchor's section (`$SP/fillrows.py`, not committed; the rule is stated here).
  - The K021 ARM text matched two fill lines. The second is C6.7#2's copy of the same exit, which that card answers `unreachable`, so only line 430 changes.
  - Every evidence path was checked against the pin's file list. Four were first written under the wrong folder, and that was fixed before the rows landed.
- **Card wrong, corrected:**
  - **H026 G2 (C6.5#2):** A7 :7487 `summary()` is now `typed negative` at :7400. The refusal is tallied at :7403-:7404, the row `continue`s at :7408, and the pass summary prints the tally after the loop. A8 (the catch) is `not reached`, cut :7400: a refusal is a value, never a throw.
  - **H012 G3 (C2.16#2, 15 reads):** `raw absence` at :3129. The whole sizingContext is passed, and buildObservedSizedSignal also reaches buildSizedSignalForStrategy (:616/:618). ARM is P: the display stamp omits both DBS keys (:1569-1570), spread at :1781. SINK is rtb:3048. R6 is the row, aligned with the fill.
  - **Residual:** the diff still scores 15 sink differences on these reads. The fill cites the queueSQESignal call (:1793); the card cites the upsert inside it (rtb:3048). It is the same write keyed at two depths, an existing scoring class, and it is left scored.
- **Lead, not acted on:** the 4 G4 reads on that card (A21 A27 A35 A38) carry R6 `log :2461`. That line is the malformed-StrategySignal drop and says nothing about DBS. It goes into the diverging-groups pass with the other items.
- **Run:** path_check --pin gives 218 / 1,666 / 0 FAIL. path_diff gives 1,660 exits, 2,230 reads, 2,296 items differing (unchanged in total: 15 arm differences became 15 sink differences). The ARM-convention count is 948 (was 949, C6.5#2 A7).

## The 24 NO-FORK anchors and the 10 `diverges` groups: where they stand at `072085953` (2026-12-24)

**NO-FORK 24.** Each of the 24 anchors (line 14) maps to one card, and all 24 are in `SHAPE_SCOPE.tsv` (`shape:H0nn`, eight also `fanout`). Each card carries a `SHAPE-EXITS` line ending `total: yes`. `path_check --pin` checks those lines for totality, members from the guard, the members-list equality and per-cell clauses (amendment 3). It passes on 22 of the 24. The other two are C10.3#2 (H036) and C10.3#3 (H037), whose 13 amendment-3 clauses are held for R3 (the pre-site form, Langston `1585638363484917800`). So no NO-FORK anchor is open except those two, and they close when the held rows land. **SUPERSEDED: both closed at `345e23cd3`; see Outcome below.**

**The 10 `diverges` groups, one by one** (answers file line, anchor, card, and reads carrying a `[per-cell:` clause / reads on the card):

| line | anchor · card | state |
|---|---|---|
| 349 | H015 G2 · C3.5#1 | 7/21. The 14 without a clause are `unaffected` reads of the global `Number` / `console` token. The checker exempts `unaffected` from amendment 3 (`path_check.py:490`). **Open: R below.** **SUPERSEDED: 21/21 at `f7d107834`; see Outcome below.** |
| 653 | H030 G1 · C7.9#1 | 4/4 per-cell |
| 1000 | H040 G1 · C10.5#2 | 25/25 per-cell |
| 1081 | H045 G1 · X1.2#1 | 10/11. **Now 11/11 at `f7d107834`.** The one without a clause, A8 `:912`, is `unaffected` (a per-cycle constant). Every read the group names (`:850`, `:862-878`) has a clause. |
| 1174, 1175 | H051 G2, G3 · X4.2#1 | 8/8 per-cell |
| 1208 | H054 G1 · X4.8#1 | 6/6 per-cell |
| 1232 | H056 G1 · X4.11#2 | 0/19, one cell. The further shape (replay quote absent) is the `:6004` precondition, and the card's only cell states it: `[replay policy absent · replay quote supplied]`. With no quote the site `:6006` is never reached, so the absent policy is never read. That is a different input's absence, not a fork of this one. Nothing is owed. |
| 1346 | H063 G1 · N9#1 | 6/6 per-cell |
| 1359 | H064 G1 · N9#2 | 5/5 per-cell |

**The one open question (C3.5#1 G2).** The 14 global-token reads are reached on different shapes: `:198` only on the entry shape, `:203` only on stop, `:233` only on a guardrail row/field, and `:209/:270/:290` on no absence shape. Their `unaffected` holds on every shape, because none of them carries the absent input whether it runs or not. But the exemption at `path_check.py:490` is in the code and not in the docstring or `PATH_CARD_METHOD.md`, so it has never been ruled as a stated rule. Put to Langston: does `unaffected` answer amendment 3 per cell, or must a read that is not reached on some shapes say `not reached` there? **RULED AND CLOSED: see Outcome below.**

## Outcome (2026-12-24): what closed the open items above, and at which sha

The section above records the state at `072085953`. Its three open items are closed:

- **C10.3#2 (H036) and C10.3#3 (H037)** closed at `345e23cd3`. Langston ruled R3 (`1585641377415561257`, the pre-site form). The 13 held clauses were withdrawn, each citing §9.4 disposition 5 and his ruling (`WITHDRAWN_CLAUSES.tsv`), and re-written in the `PRE-SITE` form. He re-derived all three pre-site cells at the pin in `1585672389973385311` (0 VERIFIED, 3 INFERRED, which is correct there).
- **The `unaffected` exemption (C3.5#1 G2, and X1.2#1 A8)** closed at `f7d107834`. Langston ruled R1 (`1585660563525206130`): no ARRIVES form is exempt from amendment 3. The exemption was removed from `path_check.py`, and 253 unaffected reads now carry per-cell clauses (`PERCELL_UNAFFECTED_NOTES.tsv`). He counted C3.5#1 G2 at 21 of 21 at that sha.
- **Check at `f7d107834`:** `path_check --pin` prints 218 cards, 1,666 exits, 0 failures (`PATH_CHECK_PIN.txt`).
- **Still open, and folded into the same pass** (Langston `1585670289881178133`): the 1,660 vs 1,666 exit count in `PATH_CARD_METHOD.md`; the duplicate fork-label vacuity; the cache-hit/cache-miss forks on C2.8#2, C2.8#3, C2.16#1 and C2.16#2; the R2 why text on reads that run on no cell; and the R3 counterfactual re-lettering of the 27 log-carrying reads. The commit that lands each one names it.
