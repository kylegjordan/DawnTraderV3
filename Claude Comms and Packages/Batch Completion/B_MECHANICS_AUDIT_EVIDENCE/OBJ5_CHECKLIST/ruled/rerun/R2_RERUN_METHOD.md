# OBJ-5 R2 re-run: method, written before any reader starts

**Why:** class R2 took 4 errors in 20 items across draws 3 and 4 (D18 sink, V01 R6, V06 sink, V10 sink). Under pre-audit §3.2 the class is re-run in full by a method other than the original helper's. **Approved by Langston (`1585459897389293690`, 2026-12-24 00:51Z), "scoped as R1's":** machine join → callee table → handler table → per-item reads under the exception predicate → diff. Every difference is confirmed at the pin, his letter and sink rulings are binding, and the §3.2 check is drawn over all 1,579 items by a reader who is neither re-run reader. Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`.

**The R1 method (`R1_RERUN_METHOD.md`) applies step for step**: the keys, the table forms, the exception predicate E1-E4, the per-item rule and the diff. Only what differs for R2 is written here.

## Step 1: the join (done; `r1_join.py ... R2`)
`r1_join.py` takes a class argument (default R1). The R2 run uses the same code path, keys and refusal.
- **Printed by the join: 1,579 of 1,579 joined, 0 unjoined · 154 callees · 91 handlers (73 catch lines, 18 boundary or finally-then-boundary).** Files: `R2_ITEMS.tsv`, `R2_CALLEES.md`, `R2_HANDLERS.md`.
- **Negative control:** one R2 item removed from a copy of C09 → refuses with `1578 R2 items joined, ruled.json declares 1579` and writes nothing.
- **Positive control for the edit:** the R1 run with the edited script reproduces `R1_ITEMS.tsv`, `R1_CALLEES.md` and `R1_HANDLERS.md` byte for byte.
- **Overlap with R1, measured from the two item files:** 90 of the 154 callees and 60 of the 91 handlers also occur in R1. That covers 1,244 R2 items on shared callees and 1,375 on shared handlers.

## Step 2: the callee table (`R2_CALLEES.md`)
**PROPOSED, for Langston's ruling:** carry the 90 shared callee rows over from `R1_CALLEES_FILLED.md`, and have one fresh reader read only the 64 new ones. The reason: a callee row describes the called function itself (does a throw from it reach the call?), which does not depend on which class the call was listed under. Of those 90 rows, the E1 rows (`no`/`partly`) were confirmed at the pin in `c392eaebc`. The `yes` rows were not confirmed one by one; a wrong `yes` surfaces as a handler-answer difference in the diff. **Fallback if he rules against it:** one fresh reader reads all 154.

## Rulings, Langston `1585465971458576556`
- **(a) Callee carry: the reasoning is accepted, and the carry is conditioned.** A carried row cannot disagree with itself, so the R2 diff is blind to a carried error by construction (now measured: 3 wrong rows). So: carry the shared `yes` rows now; the shared E1 rows (`no`/`partly`, 32 by his count) carry only after the R1 re-pass has re-lettered and confirmed them. Do not re-read all 154.
- **(b) The check draw: registration CLEARED.** Seed `202612246` (letter `Y`) is fresh; he will reproduce the draw at the ref when it is made.
- **FORM-E1 ruled:** the E1 answer is what the returned value does at the call. A throw form on an E1 item is not scored and is rewritten.

## Progress, 2026-12-24
- **Step 2, the 64 new callees, read** (one fresh reader; they are needed under either ruling): yes 46 · no 16 · partly 2 · UNTRACED 0, in `R2_CALLEES_NEW_FILLED.md`. **The 16 `no` rows were confirmed at the pin with `outside.py`:** none of the 16 functions has an `await` or a `throw` outside a try. `recordPromotionAttemptRow` has one `await` outside a try (aee:7512), but the function it awaits, `writePromotionAttemptRow`, has none, so `no` holds. Positive control: `_closePositionBody` (aee:5812) prints 19 `await` lines outside a try. The 90 shared rows wait on ruling (a).
- **Step 3, the 91 handlers, read** (one fresh reader, E2-E4 assessed): 91 filled, 36 with an EXCEPTION other than `no`, in `R2_HANDLERS_FILLED.md`. **The reader abbreviated file names** (`ae`, `so`, `rtb`, `ec`, `ad`, `fx`, `dl`, `sc`, `ts`, `ra`, `sqe`). CC-A expanded all 449 by a fixed map (active-execution-engine, signal-orchestrator, ready_to_buy_service, eval-cycle, active-dispatch, fx5-scanner, daily-loss-budget, xstock scanner, trade-safety, rtb-retirement-ask, signal_quality_evaluator). Every expanded line exists in its file at the pin, and ten spot cites land on the catch or line named. Headings and item counts match `R2_HANDLERS.md` exactly. **One partial UNTRACED:** `boundary getFrictionForAssetClass` (cost-model.ts:72), whose wrapper chains beyond cost-model.ts:132 were not traced. Its items go to the per-item reads.
- **Step 3 started before step 2 completes**, as a deliberate change of order: the handler reader assesses E2-E4 only. **E1 is added afterwards by script** from the callee rows (an item's callee row reads `no`/`partly`), which is the predicate's own definition and needs no reading. That lets the 91-handler read run while ruling (a) is open.

## Step 3: the handler table (`R2_HANDLERS.md`, one fresh reader, after step 2)
**All 91 handlers are read fresh, including the 60 shared with R1.** Whether a handler is an exception (E2 partial effect, E4 landing-path order) depends on which calls are joined to it, and R2 joins different calls. Draw 4 also showed one key giving two answers for one catch inside a single draw (V03/V06, so:3781), so the handler answers are the part of the method that most needs a single fresh reading.

## Binding rulings, on every read and on the diff
- **The P/S/R letter test and the first-sink rule** (Langston `1585447378729701519`, 2026-12-24 00:01Z), as written in `R1_RERUN_METHOD.md`.
- **An entry-gate evidence line is a log**, named in R6 and never a sink. **A streak compared against a limit is a decision sink**, named before the alert write that follows it (Langston `1585459897389293690`).
- **SINK is the first sink in order along the landing path:** a validation gate that comes before a callback is the sink (so:2458 before so:2484, V06). **An insert that happens only under a condition is named with that condition**; if it has been measured, the measurement goes with it (V10).
- **The E1 answer form is OPEN.** I proposed to Langston (`1585458786787922121`, FORM-E1) that for a callee that catches its own errors, the item's answer is what the returned value does at the call. That is the R1 method's E1 rule. The proposal also asks that a fill which instead described a throw that cannot occur be marked FORM-E1 and not scored. The re-run uses the E1 rule either way; the ruling decides only how those differences are scored.
- All rulings are written into `OBJ5_CHECKLIST_READER_BRIEF.md` ("Rulings from 2026-12-24"), so every reader receives them through the brief.

## Step 4: the per-item reads and the diff
As R1: items joined to an EXCEPTION handler, or to an E1 callee, are read one by one by a fresh reader who is not the step 2 or step 3 reader. `r1_diff.py` gains the same class argument, and its R1 output is re-checked byte for byte before the R2 run. **Each difference is confirmed at the pin before any fill line changes.** A cell where both sides are overturned is re-read and re-written whole.

## The re-run's own check, registered now, before any R2 read
- **Drawn over all 1,579 R2 items, agreements included:** `python -I obj5_draw.py . 202612246 10 <in> <key> --letter Y`, keeping only the R2 section. Seed `202612246` is fresh (draws so far: `20261224`, `202612242`, `202612243`, `202612244`, `202612245`). The draw is made only after the diff is confirmed, so no re-run reader can see which items it picked.
- **Reader:** one fresh reader who is none of the step 2, 3 or 4 readers and no earlier OBJ-5 reader. It works from the input file and the pin alone, under the brief.
- **Scored against the corrected R2 column** by the discriminator (`1585437295727607880`), with FORM-NEW as ruled (`1585452964691185827`). A sink or R6 difference confirmed at the code is an ERROR.
- **Consequence, §3.2 unchanged:** 0 errors, the corrected R2 column stands; 1 error, patch it and widen to 20 with a fresh seed; any further error, re-run again by another method.
- **Until it lands, the claim is bounded:** the corrected R2 column is single-rule only across the items where the fill and the re-run disagreed and the difference was confirmed. The agreements carry both readers' answers, unconfirmed.

## Scale and order
One helper at a time (PM order). Order: step 2 reader (64 or 154 callees), then step 3 reader (91 handlers), then per-item readers in parts, then the diff, confirmation, the draw and the check reader.

## Progress after the R1 re-pass (2026-12-24)
- **Step 2 done, ruling (a): `R2_CALLEES_FILLED.md`.** It holds 90 rows carried from the re-passed `R1_CALLEES_FILLED.md` (tagged) and the 64 new rows. Built by `repass_tools/r2_callee_carry.py`, which refuses a missing or doubly-sourced callee.
  - Carried: yes 59, no 29, partly 2.
  - New: yes 46, no 16, partly 2.
- **PREVIOUSLY STATED: 32 shared E1 rows (Langston's count). NOW: 31. REASON:** the re-pass moved fx5 `Promise.race` from partly to yes.
  - Two shared rows changed kind but stay E1: `getPriceWithFallback` (no → partly) and `validatePaperOrderWithVenue` (partly → no).
- **Step 4 forms built: `r1_peritem.py` gained the class argument** (default R1). Run as `r1_peritem.py . R2`.
  - Totals: 1,579 items; 1,061 read individually (36 exception handlers, 49 non-yes callees); 518 take the handler answer.
  - The forms are in 8 parts: 118 / 178 / 124 / 112 / 150 / 194 / 175 / 10. Part 6 exceeds 180 because one handler group is not split.
  - The callee answer shown on each item has its bracketed provenance tags stripped. The forms hold 0 tags, against 90 in the source table.
- The R2 handler table was read at 01:24Z, after the 00:01Z letter test.
- **R2 handler rows aligned to the re-passed R1 rows: 10 of the 60 shared handlers.**
  - Their R2 letters differed from the R1 row for the same catch or boundary, which fresh readers had re-passed and I had confirmed at the pin. Examples: fx5:1806 R, so:1542 R, fx5:693 S, aee:6074 R, aee:3328 R on the no-list arm, and so:3781 P.
  - Each was rewritten whole, LANDS, SINK and R6 from the R1 row (letter-led, condition (2)), keeping the R2 EXCEPTION. Tagged with the letter the R2 reader gave. Script: `repass_tools/r2_handler_align.py`; it reports 0 to align afterwards.
  - The 31 R2-only handlers have no R1 row to compare. Their letters stand as read (at 01:24Z, under the letter test) and meet the diff.
- **Forms 2-8 rebuilt** against the aligned rows. Form 1 was already read and is kept as the reader saw it.
  - `r1_peritem.py` now strips provenance tags from the handler-row context as well. Forms 2-8 contain 0 tags.
- **Part 1 (118 items):** fresh reader, 0 UNTRACED. Raw output: `REPASS_R2_PART1_RAW.md`. Written: `R2_PERITEM_P1_FILLED.md`.
  - `consC.py` (class argument R2) gives 0 mismatches after two notes:
    - 7 `evaluateSymbol` answers have a pre-push P sub-arm. Kept as a note; it is the so:3781 question already with Langston.
    - 6 fx5:860 answers were lettered S, where the call's own `.catch` puts `[]`. Written P: a successful read with no trades returns the same `[]`, and the R1 re-pass letters the same items P. The reader itself flagged this as a judgement on whether a non-throw "arm" must be an explicit branch. **Put to Langston.**
- **Part 2 (178 items):** fresh reader, 0 UNTRACED. Raw output: `REPASS_R2_PART2_RAW.md`. Written: `R2_PERITEM_P2_FILLED.md`.
  - The reader lettered every so:3781 answer P alone (164), on the ground that the partial list is a consequence. **Langston's Q3 (1585487865020809227) rules S and P by arm.** `q3_arms.py` applied it:
    - 7 so:3147 answers stay P alone, tagged;
    - 137 later calls gain the S arm;
    - 20 buildSized calls gain the S arm.
  - The Q3-aware check gives 0 mismatches; the raw file gives 157.
  - The reader's other differences: SINK at the next symbol's OHLC guard for so:3147, and SINK at so:3347 for the contained arm at so:3333. Both are per-item first-sink readings and are kept.
- **Part 1, re-applied under Q3:** its 7 `evaluateSymbol` answers now carry a named P arm in place of the generic note. Still 0 mismatches.
- **The readers' rules file gained the per-item arm rule from Q3** before part 3 was read. It is general, with no named site.
- **Part 3 (124 items):** fresh reader, 0 UNTRACED items. Raw output: `REPASS_R2_PART3_RAW.md`. Written: `R2_PERITEM_P3_FILLED.md`.
  - `q3_arms.py` found nothing to change. The reader's so:588 items already carry the empty-list P arm beside S.
  - The check gave 4 mismatches, all on `finalizeAfterOpen`-type E1 items under the aee:7431 catch. The reader added a P sub-arm for an inner helper's retry catch (rtb:2191), which leaves the returned outcome unchanged. FORM-E1 letters the returned value, so the answer is R alone; the sub-arm is kept as a CC-A note. After that, 0 mismatches.
  - Two SINK paths are UNTRACED past a point: cost-model.ts:132, and market-indicators.ts:382 in the friction substitute path, on 2 items. This is the `getFrictionForAssetClass` boundary partial already listed as owed. It is carried to the diff as UNTRACED, never as an answer.
- **Part 4 (112 items):** fresh reader, 0 UNTRACED. Raw output: `REPASS_R2_PART4_RAW.md`. Written: `R2_PERITEM_P4_FILLED.md`, unchanged from the reader.
  - The check gave 64 mismatches, all under the aee:9161 catch, whose row has P ("already opened") and R ("nothing opened") arms. `_openedTradeId` is set at aee:9092, and the catch tests it at aee:9162.
    - The calls at aee:8682 (12), :8811 (14) and :9046 (19) come before that line, so they reach only R.
    - The :9136 throw items (19) come after it, so they reach only P.
    - Same per-item-arm principle as Q3; the R1 aee:9161 items were accepted on it earlier.
  - `consC.py` now encodes that arm split, with the line cited. Re-run over every file: R1 P1/P2/P4/P5 0, P3 6 (the aee:6074 pattern case already accepted); R2 P1-P4 0.
  - **Leads for the findings stage (not findings yet, NOT RE-READ):**
    - (a) a throw from `createActiveTradeLog` at aee:9046 comes after the trade row exists but before aee:9092, so the open returns `{opened:false, TRADE_INSERT_ERROR}` while the rows exist;
    - (b) the reader judges the `getMoneyHeld` T arm unreachable (guardrail-settings.ts:222-224 wraps every failure) and the aee:9136 throw unreachable as written;
    - (c) the import items at aee:9509 fire no open-failure counter because `i3.attempted` is still false.
  - **Letter question for Langston:** `resolveEntryYardstick` (C7.9#1 item 2) returns the typed failure `basis:'read_failed'`, but the caller only warns and lets the entry through (aee:1308-1310). Kept R per the callee row and FORM-E1. It is the same shape as the 8 `_birthPriced` answers made R: a typed refusal whose consumer does not stop.
- **Langston 1585492108897161278 (02:59Z), each point re-derived at the pin:**
  - **fx5:860 is P.** A non-throwing outcome need not be an explicit branch. The test is the value in the slot and whether a consumer can tell it from a success value; `getActiveTrades` (storage.ts:1763-1772) returns the same `[]` on an empty read. SINK `contained` holds (`activePoolCount` goes nowhere past the :865 log). The 6 R2 part 1 items already read P.
  - **R alone stands at aee:7431, with one condition, now met.** The retained `pendingDeletes` entry is a real state difference, so it is now in those 4 items' SINK and R6 (rtb:2185 retained entry, retried at the next finalize; rtb:2192 `DELETE_RETRY_FAILED`), not only a note.
  - **The 8 `_birthPriced` corrections are accepted.** None of the 20 widen-drawn items is among them: the call line so:1378 appears 0 times in either draw input, against a control of 4 so: lines in each. Condition (4) stands.
  - **FORWARD-BINDING:** the deterministic full-population check is the instrument of record for this column; a sample checks the checker, not the column. **Condition on the Y draw: run `consC.py` over every R2 answer file before the Y draw, and read the Y result against a column that check has already swept.**
- **Part 5 (150 items):** fresh reader, 0 UNTRACED. Raw output: `REPASS_R2_PART5_RAW.md`. Written: `R2_PERITEM_P5_FILLED.md`, unchanged from the reader. The check gives 0 mismatches.
  - The reader generated the answers by a script keyed on section and call line. Measured: 150 items over 32 distinct (handler, call) pairs, one answer per pair, all 32 distinct. Items sharing a handler and a call share a failure path, so identical answers are expected.
  - The reader also added `R4 out-of-function:` and `Cannot see:` lines per section (10 and 6), as the rules file asks. The check ignores them.
  - Differences the reader recorded, kept as per-item first-sink readings:
    - `observePendingMaker` (aee:2617/2626) comes before the skip-streak test for a pending maker;
    - the boot-path decision at tec:1474 comes before tec:1561;
    - `getPriceWithFallback` with a stale cache returns it tagged `last_known_good`, P because the venue test at aee:4044 tells the tag apart;
    - the aee:5031 missing-class throw is answered but unreachable in practice (the caller skips a null class at aee:3506);
    - the hit counters move before the close throws (aee:4581, :4689-4690).
  - **The reader did not settle the `_recordPriceSkip` callee row ("no"), so I checked it at the pin.** Its statements outside a try are: the streak and reason map updates; `asValidAssetClass` (shared/asset-classes.ts:175, returns null); `classifyKnobError`; `xstockCountColdHoldsEscalation`; `buildPriceSkipAlertCopy` (aee:786, no `throw` in aee:786-860); `reasonFamilyOf`/`familiesOf`/`measureXstockTicking`/`joinsStandingRecord` (venue-quiet-alerting.ts, which contains no `throw` statement); and `_joinVenueQuietStanding`, whose body is its own try/catch.
    - Worded per Langston 1585487865020809227: **no throw site found at the pin across these enumerated calls.** A runtime fault inside them (a property read on undefined) is not excluded by this read. NOT RE-READ.
- **Part 6 (194 items):** fresh reader, 0 UNTRACED. Raw output: `REPASS_R2_PART6_RAW.md`. Written: `R2_PERITEM_P6_FILLED.md`, unchanged from the reader. The check gives 0 mismatches. The reader prompt now forbids reusing one answer across different call sites.
  - Reader points, each checked or kept:
    - the aee:6837 already-committed flatten is P: the catch returns `{success:true, committed:true}` (aee:2447-2448), the same as the normal return (aee:2438-2439);
    - the aee:6789 committed arm is unreachable (`guardedSlotCountBefore` is set at aee:6626);
    - handler-row cites corrected to the pin: the outage catch is at aee:5752-5757, the force-close log at aee:2443.
  - **Outage-arm SINK is durable aee:5760, not contained (the reader asked for a check; I read it at the pin).** The catch logs and breaks or continues (aee:5752-5757). The loop then reaches `_writeOutagePositionsFile()` at aee:5760, which writes the still-held hit to the outage copy (aee:5685-5687). That is the first sink on the path. Accepted for the 68 throwing items.
- **Part 7 (175 items):** fresh reader, 0 UNTRACED. Raw output: `REPASS_R2_PART7_RAW.md`. Written: `R2_PERITEM_P7_FILLED.md`. The check gave 13 mismatches.
  - **6 items at `eval-cycle.ts:1393` (`registerOpenVtsTrade`, callee row "no"), re-lettered P→R by CC-A, tagged.** The reader wrote P because the persist-failure null equals the venue-pause and duplicate refusals' null (vts-runner.ts:5266, :5273). Those are refusals, not successes. The caller tests the slot (eval-cycle.ts:1402, :1468), and the correlation record and open counters do not run. Per Langston 1585492108897161278 the test is whether a consumer can tell the value from a success value, so R.
    - The active dispatch at eval-cycle.ts:1444 still runs, but its arguments do not read `tradeId`. A grep of eval-cycle.ts:1398-1470 finds lines 1402, 1424 (inside the :1402 block) and 1468, none of them in the dispatch arguments at eval-cycle.ts:1444-1466. (MISTAKE: count-not-reread [B-MECHANICS-AUDIT]: the first wording said "only :1402 and :1468"; the count of 3 shows :1424 too.)
    - The part 8 reader prompt words the identical-value test as "what a successful, non-throwing outcome produces". That is my reading, pending Langston's answer to this question; part 8 is re-checked if he rules otherwise.
    - **Letter question for Langston:** does "the value a normal, non-throwing outcome produces" include a REFUSAL outcome? If it does, these 6 are P.
  - **7 items under the aee:6074 catch (expect PT, got PRT): accepted.** This is the same case accepted in R1 part 3: the R is the handler row's own caller arm (force-close returns `{success:false}`, aee:2441-2449), reached through the T rethrow.
  - Reader points, kept:
    - `daily-loss-budget.ts:330`: first SINK is the durable alert write (:341);
    - aee:6655: a committed paper xStock force-close is P;
    - T-arm SINK is given per caller (outage booking durable aee:5686; exit monitor contained aee:4723);
    - aee:6063 T arm: no thrower in `closeOrder` other than `FeeUnpricedError` was found, so the arm is structural only;
    - `raiseStaleFillAlert`: catch cite corrected to active-dispatch.ts:129-131.
- **Part 8 (10 items):** fresh reader, 0 UNTRACED. Raw output: `REPASS_R2_PART8_RAW.md`. Written: `R2_PERITEM_P8_FILLED.md`, unchanged from the reader.
  - The 2 `upsertRtbSignal` items (call rtb:3048, inside the try at rtb:3047) are accepted as continuations: the T rethrow (rtb:3054) lands at the only production caller's `.catch` (so:1793-1795; the other `queueSQESignal(` hits are tests), which counts the drop and returns void, so P.
  - The 6 `getMoneyHeld` items are P only: `getMoneyHeld` wraps every read failure as `MoneyHeldUnavailable` (guardrail-settings.ts:192-194, 222-224), so the handler's rethrow arm is unreachable. The check agreed.
  - The 2 retirement-ask items also record the signal-birth path (so:393 via :1378; first decision sqe:357) beside the refresh path.
- **FULL-POPULATION CHECK, the instrument of record (Langston 1585492108897161278), run before the Y draw over every answer file.**
  - R2: 8 files, 1,061 items (118+178+124+112+150+194+175+10), 0 unaccepted, 9 accepted.
  - R1: 5 files, 532 items, 0 unaccepted, 6 accepted.
  - The 15 accepted items are listed by key with their reason in `ACCEPTED_MISMATCHES.tsv`, which `consC.py` now reads and counts separately. All 15 are the same continuation shape: a T rethrow whose landing at the caller carries a further letter.
  - Control: the check without the list (`consC_preacc`) still reports the same 15 as mismatches.
  - The check compares letters, not citations. It cannot see a wrong line number or a wrong first sink.
- **The diff, step 4.** `r1_diff.py` has a class argument (`R1|R2`, default R1) and `--out`.
  - **Re-check first:** the old and new scripts, run on a copy of the current R1 inputs, give byte-identical diff files and byte-identical `--units-json` dumps (723 compared, 703 differ). With `--out` given, the copy's `R1_DIFF.md` was not written. The committed `R1_DIFF.md` (559 differ) is left untouched: it predates the re-pass.
  - **`R2_DIFF.md`: 1,579 compared, 1,491 differ** (letter 1,412 · first sink 711 · R6 445; 536 confirmation units). Breakdown: letter only 624; letter + first sink 356; all three 285; letter + R6 147; first sink only 66; R6 only 9; R6 + first sink 4.
  - Of the 1,412 letter differences, 1,343 have the fill's leading letter absent from the re-run's letter set, so they are real differences, not arm order. 69 could be arm order alone: the diff's `letter()` reads only the first arm.
  - **PROPOSED, for Langston's ruling:** discharge the letter dimension by the full check (every letter traces to a callee or handler row confirmed at the pin; 0 unaccepted, 15 listed), not by 536 unit reads. Bound the column as R1's: it stands on its letters; first sink and R6 are sampled by the Y draw, which scores all three. The "confirmed: ___" slots stay blank pending the ruling.
- **Langston 1585499489169309789 (03:28Z), re-derived at the pin; he re-ran the full check himself (1,593 / 0 / 15).**
  - **Q1, eval-cycle:1393: R stands, and the rule generalises.** The identical-value test compares against SUCCESS, never against another refusal: `registerOpenVtsTrade`'s only non-null return is `tradeId` (vts-runner.ts:5434). A failure value shared only with refusals or deliberate skips does not become P on that ground; the conflation goes to SINK/R6 (the caller cannot tell a failed insert from a deliberate skip, and the only `PERSIST_FAIL` line is the callee's, vts-runner.ts:5416). The part 8 wording "successful" stands, and part 8 is not re-checked.
  - **Q2, resolveEntryYardstick: R stands.** `read_failed` is its own member of a discriminated union (entry-spread-plausibility.ts:34-36), and the caller branches at aee:1301. **"And the path stops" in R is the handler's own return at that boundary**, not whether a downstream consumer honours it. `under_window` takes the same letter.
  - Both rulings are added to the readers' rules file (`repass_B_rules.md`, letter-test line).
  - **Outage sink qualifier:** `_writeOutagePositionsFile` catches its own write failure and only logs (aee:5688-5690). The SINK letter holds, but any finding that calls it "durable" carries the qualifier.
  - **Finding in the instrument, folded: `consC.py` could not see the brief's `T → R3` form** (16 of 91 R2 and 12 of 66 R1 handler rows), and it compared without T, which hid that. The arrow is now read (`LETA`). Control: those 16 and 12 rows are exactly the ones whose T only the arrow pattern finds. Re-run: the same 0 unaccepted / 15 accepted over all 13 files.
  - **Stated limit, replacing the earlier one:** the check compares P/S/R; T only where written `T:` or `T →`. Under the strict comparison with T included, 129 of 1,593 items disagree on T (76 on the aee:6442 finally/boundary row), unexamined. It compares no citations and no first sinks.
  - **Leads, ranked (findings stage, NOT RE-READ):**
    - (1) aee:9046 is a split-brain: both rows exist, no rollback, and `{opened:false, TRADE_INSERT_ERROR}` is returned (aee:9173). Trace what the caller does with `opened:false` (can it double-open?) before the others.
    - (2) the aee:9509 import counter.
    - (3) `_recordPriceSkip`.
    - (4) aee:8936 false evidence text (FINDING, Langston `1585512258325455081`, rule 24 outcome (1), narrow): when `deleteClosedTrade` throws on the lost-race path, the counter reason (aee:8940) and the durable `block_detail` (aee:640-642) still say the orphaned trade record was deleted. The record stays. The defect is in the evidence the path emits, not in its control flow. Disposition: fold into the work in hand (OBJ-5 findings); no batch, no plan row.
    - Separately, the `registerOpenVtsTrade` docblock (vts-runner.ts:5252-5253) says the caller "aborts", but the active dispatch at eval-cycle.ts:1444 fires regardless, by design (:1442-1443). That is a doc correction, not a defect.
  - **Y draw: CLEARED** (seed 202612246, letter Y). It waits only on his answer to the diff method question (1585498630545088513), so that a confirmation pass, if he asks for one, cannot be steered by the drawn ids.
- **Langston 1585501549549977603 (03:37Z), the diff-method ruling, read at ee72829f9.**
  - **(1) ACCEPTED with a condition:** the letter dimension is discharged by the full check, not by 536 unit reads. The check proves item-to-row consistency, so it reaches only as far as the rows that are themselves confirmed.
  - **(2) Condition, the R2-only handler rows.** He counts 25 R2-only handler rows (187 items) inside the differing units: read once, no R1 counterpart, never confirmed at the pin. My heading comparison finds **31** R2-only handler rows over the whole table (204 items), a superset of his 25. All 31 are confirmed.
  - **(4) Sink/R6.** Confirm the 23 rows behind the 33 sink/R6-only units: 9 are inside the R2-only set, so 14 more rows. The 641 first-sink differences on letter-differing items are NOT confirmed; they are published bounded, in the column's own words (below).
  - **Confirmation read as run: 45 rows (31 + 14), BLIND.** One fresh reader fills `R2_CONFIRM45.md` from the code at the pin without seeing the existing answers. Each row is then compared with `R2_HANDLERS_FILLED.md` on letter set, first sink and R6, and every difference is read at the pin.
  - **(3) The 105 `yes` callee rows.** The check cannot see a wrong `yes`: a wrong `yes` makes it expect the handler row the reader was given, so it agrees by construction. Closure: run `outside.py` over each `yes` callee and read by hand only the rows with no await or throw outside a try (the inverse of the test that confirmed the 16 new `no` rows). Script: scratch `yes_outside.py`, committed with its result.
  - **(5) WITHDRAWN: the 1,343 / 69 split.** It does not reproduce, and I stated no method. Re-run with a stated method (the diff's `letter()` on both sides; "present" means the fill's lead letter is in the re-run's letter set, read with the T arrow): 197 fill had no letter · 951 absent · 264 present (P→S 90, T→R 121, T→P 48, R→P 5). Langston's count from the same file is 197 / 1,059 / 156. The two methods differ in how arms are parsed. **No claim is made about how many of the 1,412 letter differences are substantive rather than presentational.** The letter dimension rests on the full check, not on this split.
  - **Note:** `r2_handler_align.py:19` drops T by design, so catch active-dispatch.ts:278 was not aligned (R1 `PT`, R2 `P`). This inflates the diff and changes no letter.
  - **The column's bound, as it will be published:** letters swept by the full check over all 1,061 R2 answers. First sink and R6 confirmed only on the 45 rows read blind. Elsewhere, a single reader's read, unconfirmed: 711 first-sink and 445 R6 differences from the fill. The Y draw stays as registered.
- **Condition (3) DONE: the 105 `yes` callee rows all stand.** Script: `repass_tools/yes_outside.py`; output: `repass_tools/yes_outside_out.txt`. It resolves each callee's declaration at the pin, runs `outside.py` over it, and lists the await/throw lines outside any try (or inside a catch/finally). It also checks whether a line the answer cites is among those hits. Result: escape 42 · none 5 · unresolved 58 = 105.
  - **42 with an escape site.** In 36, a line the answer cites is itself a hit (two sources agree). In 5, the hit is a different await outside any try, read at the pin: tcl_watchdog.ts:202, rtb:3124, storage.ts:3369-3375, so:625 (rethrow in the `.then` rejection handler), module-constants-service.ts:235. **1 was a false hit:** rtb:1856 matched "await" inside a trailing comment. Read by hand: promoteSignal's outer try (rtb:1858) has only a finally, so `await storage.getRtbSignalById` at :1859 propagates. `yes` stands.
  - **5 with no escape site, read by hand, all `yes`:**
    - dispatchExternalSignal returns the buildSizedSignalForStrategy promise un-awaited (so:607).
    - evaluateTECExit calls the synchronous resolveTECConstants, which calls resolveTECConfig, which throws `[TEC_CACHE_MISS_FATAL]` (tec-evaluator.ts:280, :252).
    - closePosition returns withPositionClose, whose try has only a finally (aee:5809; position-close-latch.ts:158-163).
    - closeOrder calls feePercentFor synchronously (order-placer.ts:153).
    - checkExplorationAdmit awaits closedExplorationCount outside any try (exploration-lane.ts:189).
  - **Rows the script could not resolve to one declaration (58), sorted by hand:**
    - 23 direct `throw <path:line>` rows: a throw statement reaches the call by definition. No read needed.
    - 25 dynamic `import(...)` rows: a dynamic import rejects when the module fails to load or evaluate, so `yes` holds by the language. No read needed.
    - 10 rows re-read at the pin (the cited escape line, read at that line):
      - db.execute: a pg query rejects on a database error (rtb's db is drizzle over the pg Pool, server/db.ts:106-111).
      - aj19bDiagnostic.logOpen / logClose: `await storage.getActiveOpenPositions(mode)` with no try (aj19b-lifecycle-diagnostic.ts:193, :245), once enabled.
      - awaited `_openFillPromise`: non-FeeUnpricedError rethrown from the catch (aee:8325-8326).
      - storage.closePaperXstockTrade: `db.transaction` returned with no catch (storage.ts:3600).
      - storage.consumeSignalBySymbol: awaited update with no try (storage.ts:1717).
      - storage.deleteClosedTrade: awaited delete with no try (storage.ts:4518).
      - Promise.race (fx5): rejects when a raced promise rejects first.
      - ohlcCache.getOHLCData (fx5, so): `await this.krakenService.getOHLCData(...)` with no try (ohlc-cache.ts:91, :103).
    - All 10 confirmed `yes`.
  - **`outside.py`'s limits, measured on these rows:**
    - (a) A try with only a finally counts as protected, so an escape through it is missed (rtb:1858, position-close-latch).
    - (b) A parameter list with an inline object type breaks body detection, and the script prints nothing (exploration-lane.ts:165).
    - (c) It sees only the `await` and `throw` keywords, so it misses a returned rejecting promise and a synchronous call into a throwing function.
    - (d) It matches the raw line, so a word in a trailing comment can make a FALSE hit. This is the direction that could confirm a wrong `yes`: it happened once in 42 and was caught by the citation cross-check.
    - (a)-(c) can only send a row to a hand read; (d) is why the cross-check exists.
- **Conditions (2) and (4) DONE: the 45-row blind confirmation.** The reader's fill is `R2_CONFIRM45_FILLED.md`; the comparison is `repass_tools/cmp45.py` (letter set, first sink as file:line with abbreviations normalised, R6 kinds). **Before any edit: 28 agree, 17 differ.** Each difference was read at the pin.
  - **Letters: 6 differ, and every existing letter stands.**
    - Five are settled by a confirmed R1 row on the same code: aee:6074 FeeUnpriced arm P (returns void, as a clean close does); aee:8803 P (the same values as getVolume's no-data arms); _closePositionBody committed arm P (the same success object as the try's committed arm); so:3781 by arm per item (ruling Q3; the row-level S covers the partial arm, and the items carry P/S by arm).
    - The sixth: _recordPriceSkip's 4119 call lands in catch aee:4166, which the confirmed R1 row letters P (the same steps as the non-throwing skip arm). The reader's R for it is not adopted.
    - After the edits, the full check still gives 0 unaccepted / 15 accepted on every R2 file.
  - **Sink / R6: 10 rows corrected** (tagged "blind confirmation read 2026-12-24"):
    - acquireRefreshedInputs: first sink is the rtb:1429 latch decision, before the rtb:1439 delete. The droppedError counter does not fire for this call (_fCls is set at rtb:1173, after the call at :1111).
    - sqe:240: :513 is the durable shadow emit, not a decision (the finalScore gate is retired to shadow). Otherwise the first decision is regimeWeight at :533. This differs from both reads.
    - aee:7599: R6 adds the :7430 log.
    - aee:8936: R6 adds the :8940 DUP_POSITION counter, whose reason text claims a delete that failed.
    - aee:9135: R6 adds the :7437 attempt row.
    - rtb-retirement-ask:88: adds the birth-path decision (so:401), and R6 adds the rtb:1193 tally.
    - aee:6831 and aee:7336: aligned to their confirmed R1 rows.
    - trade-safety:333: R6 adds the recordBlock counter (:940 → :910).
  - **Kept, with reason (the remaining sink/R6 differences):**
    - getFrictionForAssetClass: both reads say the first sink depends on the caller; the reader lists more caller arms and an untraced "row" it marks as a hypothesis.
    - rtb:2825: a branch that only suppresses a warning is not a decision sink.
    - daily-loss-budget:331, aee:9135 first sink, rtb-retirement-ask:88 refresh sink: the same object named at a different line (the write versus the read of one latch; the attempt-row call versus its writer; decideRetirement versus its rule).
    - so:3781: :2458 is the validate call, :2459 its test.
    - aee:8803 R6: the position row carries 0/'Very Low', the same as a no-data read, so it is not an observable sign of the failure.
  - **After the edits: 31 agree, 14 differ, every difference read and dispositioned above.**
  - **REVIEWER:** object handed (the blind rows, no prior answers) · fill each row from the code · 6 letter differences, all rejected against confirmed R1 rows, and 10 sink/R6 corrections adopted · re-derived y.
- **The Y draw is made, as registered, after the diff confirmation above.** Command: `python -I obj5_draw.py . 202612246 10 <in> <key> --letter Y`, run from OBJ5_CHECKLIST, keeping only the R2 section (Y11-Y20). The reader input is `R2_ITEMDRAW_READER_INPUT.md`; the original fill lines are held back in `R2_ITEMDRAW_FILL_KEY.md`.
  - Of the 10, 9 fall among the 1,491 differing items and 1 (Y20) among the 88 agreements. That is close to the population split (94% differ).
  - Control: the same key match over `u_R2.json` finds both classes, so it is not matching everything or nothing.
  - One fresh reader is filling it from the pin alone (none of the earlier OBJ-5 readers). It is scored against the corrected R2 column by the discriminator, and §3.2 is unchanged.
- **Correction to the 45-row disposition above:** "every difference read and dispositioned" was not true. The `_closePositionBody` boundary row also differed on its first sink: the blind reader gave apm:462 and aee:5753 → 5760, the same as the confirmed R1 row. That difference was left unrecorded because only the row's letter was settled. Y12 in the item check found the same thing. See `R2_ITEMDRAW_SCORING.md`.
- **Y check scored (`R2_ITEMDRAW_SCORING.md`): 2 errors in the corrected column.**
  - Y12: the `_closePositionBody` sink, two arms, 321 joined items.
  - Y13: the aee:8936 R6, made by the 45-row correction.
  - Class Q (5 items): the first sink after a catch that logs and continues is put to Langston.
  - All 10 letters agree. Under §3.2 two errors means a re-run by another method; a method is proposed there, and the item check waits on Langston's ruling.
- **Langston `1585508935899553924` on `_recordPriceSkip`: P stands, but not for the reason I gave.** It is an E1 item, so under FORM-E1 neither throw-form letter is scored. "The same steps as the non-throwing arm" is false for the 4119 call, because those steps have already run.
  - The 4166 arm of the boundary row is rewritten whole. It names the second run, the streak advancing by 2 per tick, and the spurious rest_failed key. First sink: :2617, conditional, then :2626, otherwise :1510. R6: log :4171 plus withoutPrice :4172 counted twice; :4170 does not fire here. The :4722 landing is carried.
  - The `catch aee:4166` handler row (12 items) had the same first-sink and R6 slip. It is aligned to the confirmed R1 row. That row's own durable cite is corrected from :2628 to :2626.
  - The per-item lines for those items already gave :2617 → :2626. Full check after the edits: R1 and R2 both 0 unaccepted, 15 accepted.
  - The 31/14 split stands on letters; two sink/R6 dispositions change. Langston's ruling covers only this item and its two handler rows. The other 44 confirmation rows, and conditions (3) and (5), are RULED ON REPORTED FACT.

## Langston `1585512258325455081` (2026-12-24): rulings on the Y check, and the re-check method APPROVED with five conditions. Registered here BEFORE any rewrite lands.
- **Class Q: the column stands; this is his aee:6831 ruling.** Per row:
  - (i) Name what the catch leaves readable downstream. If nothing, `contained` at that line.
  - (ii) If something readable leaves the catch, SINK is the first sink THAT value reaches.
  - (iii) An omitted effect goes on the R4 line.
  - Y13 sink, Y14, Y15, Y16 and Y19 are not errors. An inverse sweep (a SINK naming a continuation on a log-only catch) is part of this pass.
- **Y13 R6, the identical-value reading:** R6 is the :8937 log alone. The false "deleted" text, in the counter reason and in the durable block_detail, is a FINDING (fold into the work in hand: R4 line plus the OBJ-5 findings list).
- **Y12: ERROR on two arms.**
  - Force-close splits. Committed: contained at aee:2443, with the false success on R4. Not committed: decision apm:458 (guarded, result.committed) or apm:462 (non-guarded, !result.success).
  - Outage: decision aee:5753, then durable :5760 → :5686 (which self-catches, :5688-5690).
  - Exit loop: the column is right, and the R1 rows (`R1_HANDLERS_FILLED.md` :6 and :558, decision :3440/:4744) are wrong. Correct them in the same pass, and correct R1's apm:456 to :458.
- **Method conditions:**
  - (a) Propagate the two corrected arms only, each joined line rewritten whole.
  - (b) Counts before and after, per cite, with 0 stragglers asserted.
  - (c) The inverse Class-Q sweep is inside the pass.
  - (d) Re-check the 45-row corrections with the :8803 discriminator: does the entry differ, in presence or content, when the failure occurs?
  - (e) A fresh draw, registered before the rewrite.
- **The fresh draw, registered now:** `python -I obj5_draw.py . 202612248 10 <in> <key> --letter K`, keeping only the R2 section (all 1,579 R2 items, agreements included). It is scored on all three dimensions (letter, first sink, R6) against the column as re-written by this pass.
  - Seed `202612248` is unused (draws so far: 20261224, 202612242-202612247). The K prefix is unused under OBJ5_CHECKLIST.
  - The reader is neither re-run reader nor today's Y reader. Any error on an answer written after this ruling fires "another method" (`1585465971458576556` cond. 4).
  - Until it scores clean, first sink and R6 publish as unconfirmed beyond the hand-read rows. Letters are untouched.
- `repass_B_rules.md` (the brief every fill read under) is now in the tree beside this file.
- **The correction pass under `1585512258325455081`, as run (CC-A, 2026-12-24, at the pin `8c8b46bf6`).** Both scripts are in `repass_tools/` and run from the parent commit `3cef89659`: `python -I repass_tools/cps_pass.py . [--apply]`, then `python -I repass_tools/inv_pass.py . [--apply]`. Each asserts the old text of every cell before it writes, so a second run on the corrected tree refuses rather than double-writing.
  - **(a)+(b) the `_closePositionBody` landing (`cps_pass.py`): 230 cells rewritten whole.**
    - R2: 155 per-item cells. R1: 73 per-item cells. Plus 2 R6 rows.
    - The arms, as now written:
      - force-close: "committed, contained (terminates at aee:2443: dropped; the false success goes on R4); not committed, decision apm:458 (guarded, result.committed) or apm:462 (not guarded, !result.success)".
      - outage: "decision aee:5753 (isDbConnectionClassError: break, or log and take the next hit), then durable aee:5760 (outage copy written at aee:5686; it catches its own write failure, aee:5688-5690)".
      - exit loop: "contained (terminates at aee:4723: dropped)".
    - R6 "log aee:2441; log aee:4723; log aee:5764" became "log aee:2443; log aee:4723; log aee:5754 or aee:5757". At the pin, aee:2441 is the catch line and aee:5763-5765 is a doc comment.
    - Per cite, inside SINK cells, before → after: decision aee:2447 174 → 0 · "durable 5686 (outage copy written" 83 → 0 · aee:3440 66 → 0 · aee:4744 4 → 0 · "at :456" 1 → 0 · aee:5764 4 → 0 · log 2441 2 → 0 · "durable 5760 (the still-held" 68 → 0 · apm:458 65 → 187 · apm:462 62 → 200 · aee:5753 4 → 216.
    - Stragglers: 0 asserted. The one surviving "active-portfolio-manager.ts:456" is the R4 range apm:456-462.
    - R1 corrections in the same pass: rows :6 and :558 (exit loop → contained at aee:4723), and apm:456 → :458. The outage arm aee:5707/5680 → aee:5753 in the R1 cells.
  - **(c) the inverse Class-Q sweep (`inv_pass.py`): 205 edits.**
    - Handler rows now contained, because the catch only logs and the continuation is the success path's:
      - R1: aee:3730 (→ 3731), aee:6781 (→ 6782), aee:6804 (→ 6805), aee:6871 (→ 6872), so:2525 (→ 2526), so:2746 (→ so:2761, the cycle log count).
      - Both columns: aee:7269 (AMR gate error, promotion continues → aee:7270). The skipped gate goes on R4.
    - The so:2557 "pattern path / loop / pattern:" arm, in 3 boundary rows of both handler tables (buildSizedSignalForStrategy, computeContext, evaluateSignalQuality), plus 27 R2 per-item cells.
    - The "if none were pushed" continuation under catch so:3781 and boundary buildSizedSignalForStrategy, 164 R2 per-item cells. The returned `[]` is the same value as the no-signal success. So the "if none" arm is now the established zero-iteration form: "contained (terminates at so:2457: the loop runs zero times; 0 added to the in-memory stats so:2767)".
      - 137 + 20 cells keep the earlier-pushed arm (decision so:2459) and get the contained arm for "if none".
      - The 7 cells that said nothing was pushed before the call are now the contained form alone.
    - Afterwards, SINK cells holding so:2557, aee:7321, aee:1715, so:2811 or aee:6955 in a Class-Q arm: 0.
    - Checked and left alone, because a value leaves the catch:
      - scanner.ts:776: the fallback value stays in the slot, decision 849.
      - daily-loss-budget.ts:331: the latch rollback, decision 306.
    - **Put to Langston, not changed:** the TEC background-refresh catch (trailing-exit-controller.ts:317-327). It raises `tecRefreshFailCount`, and only status and diagnostic objects read that (604, 1399, 1522, 1543, 1555). Decision 354 reads `lastSuccessAt`, which the catch never writes. My read is contained, with the counter on R6. I have not applied that.
  - **Y13 R6 (aee:8936), the identical-value reading.**
    - R6 is now the :8937 log alone. The counter at :8940 is struck, and no row is added.
    - Reason: the counter text and the attempt row's `block_detail` (aee:640-642) are the same whether or not the delete threw, so neither one tells you the failure happened.
    - The false "deleted" text is on the row's R4 line, and it is on the findings list as lead (4).
  - **Cite normalisations:**
    - Y16 is aee:6782; the corpus carried that already.
    - Y19 :6806 → :6805; aee:6806 is the closing brace.
  - **(d) the 45-row corrections re-checked with the :8803 discriminator.** Nine more rows carry R6 corrections from the confirmation read: aee:6831, aee:7336, aee:7599, aee:9135, rtb-retirement-ask.ts:88, trade-safety.ts:333, acquireRefreshedInputs, signal_quality_evaluator.ts:240, _recordPriceSkip.
    - Eight pass: each named entry differs, in presence or content, when the failure occurs.
    - **One entry struck.** rtb-retirement-ask.ts:88: the refresh summary log (rtb-refresh-service.ts:550, cited as :549) carries only the `askAdmissible` count. Any unusable ask lowers that count the same way.
    - The counter stays, because its key carries the reason (`<class>:unpriced:read_error:<message>`, rtb-price-retirement.ts:56 → ready_to_buy_service.ts:1553).
  - **The full check after both passes:** R2 P1-P8 0 mismatches (P7 7 and P8 2 accepted, unchanged). R1 P1-P5 0 mismatches (P3 6 accepted, unchanged). The letters are untouched.
  - **(e) the K draw, made as registered after the rewrite.** From OBJ5_CHECKLIST: `python -I obj5_draw.py . 202612248 10 <in> <key> --letter K`, R2 section kept (K11-K20).
    - Reader input: `R2_KDRAW_READER_INPUT.md`. The original fill lines, held back: `R2_KDRAW_ORIGINAL_FILL.md`.
    - The corrected column for scoring: `R2_KDRAW_COLUMN_KEY.md`, built by `python -I repass_tools/col_draw.py . R2_KDRAW_READER_INPUT.md K <out>` (col_y.py, generalised).
    - Next: one fresh reader, who is neither re-run reader nor the Y reader, scored on letter, first sink and R6.
- **Langston `1585518742085963777`: the TEC background-refresh catch is CONTAINED, applied (`repass_tools/tec_pass.py`, 11 asserted edits, 0 cites of tec:354 left).** The SINK arm now names the three legs he required: termination at tec:323; nothing awaits the raced promise (tec:296 tests `.has()` only, :333 deletes, :636 clears); and on R4, the absent write (lastSuccessAt, written only at tec:490), so the ceiling at tec:355 fails the consult closed at tec:357-362. R6 cites the console site tec:323, which carries the fail count; the counter lines are struck. He ruled (a)-(e) on reported fact and asked for the `[]` citation, now in `R2_KDRAW_SCORING.md`.
- **The K check, scored: `R2_KDRAW_SCORING.md`.** Before the read, the brief gained the two rulings the column follows. Letters 10/10. First sink 0 column errors. R6 1 column error: K19, a straggler of `cps_pass.py`, with 83 sibling cells. A search for the same shape found the (d) strike missing from 2 per-item cells under rtb-retirement-ask:88. Both fixed (`repass_tools/k_fix.py`); the full check is unchanged. Put to Langston: whether condition 4 fires (my read: yes, with a scripted per-handler consistency census as the other method), and class N (K13, K17).
- **Langston `1585522800947626026` received (nothing in it ruled on reported fact) and applied, in his order.**
  - **Item 1, TEC cites:** the ceiling predicate is tec:354, R4 carries the `lastSuccess > 0` guard, and a never-primed class fails closed at tec:294 with TEC_CACHE_MISS_FATAL. 6 cells (R1 handler row 1, R1 P2 2, R2 handler row 1, R2 P5 2).
  - **Item 4, class N = contained (`repass_tools/classn_pass.py`, asserted per line, candidate lines only, 139 cells).** Candidates: every cell whose P arm sinks at a decision, 262 cells in 50 producer groups (`repass_tools/classn_cand.py` → `classn/classn_cand.tsv`, `classn/classn_producers.md`). The predicate was measured per group at the pin. **Rule as applied, for Langston to confirm:** the identity must be with a NON-ERROR path. Identity with a missing-config or fallback arm only is held as decision (N05, N07 config arm, N09, N15, N16, N18, N06/N38 config arm), and so is any marker only the catch sets (N01/N28, N19, N20/N42, N26 overlay sub-arm, N39/N47, N40, N41 last_known_good, N43, N46). **Controls unchanged:** scanner.ts:776 and daily-loss-budget.ts:331 still read decision. Each moved cell names the conflation and enumerates the non-error producers on R4, with rule 24 outcome 2 (by design, not a finding). K17 (N11): the R6 row leg is struck under the :8803 test.
  - REVIEWER: object handed · class-N predicate per producer group · 35 identical / 11 differ / 4 mixed (`classn/classn_verdicts.md`) · re-derived y (partial: N02-N04, N06, N08, N10-N12, N17, N21, N26, N45, N49 by hand at the pin before the edit).
  - **Item 3, condition 4 corrected:** it fires on the reading-failure limb. **His 12 "live" cells are 6:** `REPASS_C_PART3_FILLED.md` is the raw re-pass record that `writeC.py` copies into the live files, so it is provenance and stays as written. The 6 live `R1_PERITEM_P3` cells add aee:5754 (`repass_tools/z07_r1_fix.py`).
  - **Item 3, the census:** `CENSUS_RESULT.md`. Layer 1 failed the positive control; layer 2 (landing signatures) passes it (83 + 6 on `pre_kfix/`). 140 cells and 3 rows fixed, each lead re-derived at the pin (`repass_tools/census_fix.py`); two of the fixes (F, G) were found by CC-A outside the helper's flags. Every remaining flag carries a code-confirmed reason.
  - REVIEWER: object handed · each census flag, legitimate difference or omission · 318 legit / 43 omission / 2 row-wrong (`classn/census_judgement.md`) · re-derived y (every omission and row-wrong, and each legit group's rule).
  - **Item 3, the K draw R6:** re-scored against the key regenerated at the current tree (`R2_KDRAW_SCORING.md`, last section). Letters 10/10, first sink 0, R6 1 column error at draw time (K19, fixed), 0 against the corrected key.
  - **Census condition 3, anchors:** the 16 in-scope rows with no stamp were re-read blind (`R_ANCHOR16.md`; 13 independent, 3 whose answers the rules file carries). 7 agree, 4 differ only against a ruling, 5 fixed; 3 rows outside the 16 shared the omissions: 8 rows and 7 cells (`repass_tools/anchor_fix.py`). The main omission class (a row missing what its own cells carry) is one layer 1 cannot test. 3 questions to Langston in `CENSUS_RESULT.md` (9161 post-open sink, so:1138 under shadow mode, class N on durable sinks). consC unchanged after; control still 83 + 6.
  - REVIEWER: object handed (landing place + rules, not the rows) · fill LANDS/SINK/R6 blind · 7 agree / 4 ruled-differ / 5 wrong · re-derived y (every difference at the pin).
