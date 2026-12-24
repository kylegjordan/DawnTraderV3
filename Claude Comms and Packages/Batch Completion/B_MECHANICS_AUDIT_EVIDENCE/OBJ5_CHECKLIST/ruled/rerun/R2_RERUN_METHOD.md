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
    - Separately, the `registerOpenVtsTrade` docblock (vts-runner.ts:5252-5253) says the caller "aborts", but the active dispatch at eval-cycle.ts:1444 fires regardless, by design (:1442-1443). That is a doc correction, not a defect.
  - **Y draw: CLEARED** (seed 202612246, letter Y). It waits only on his answer to the diff method question (1585498630545088513), so that a confirmation pass, if he asks for one, cannot be steered by the drawn ids.
