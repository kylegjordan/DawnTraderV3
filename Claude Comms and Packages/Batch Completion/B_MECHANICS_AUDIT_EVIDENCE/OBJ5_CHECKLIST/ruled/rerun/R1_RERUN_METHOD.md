# OBJ-5 R1 re-run — method, written before any reader starts

**Why:** draw 1 found 2 errors in class R1 (D04, D09), so under pre-audit §3.2 row 3 the class is re-run in full by a method other than the original helper's. **Method approved by Langston (`1585439822535729264`), conditions R1-a, R1-b and the structural condition, all recorded here.** Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`. The original method read item by item, chunk by chunk, grouping by the reader's own judgement. This one replaces that grouping with machine-derived keys and reads each deciding object once.

## Step 1 — the join (done; `r1_join.py`)
Each of the 723 R1 items gets two keys from its script-printed text and its section's PIN line, never from a reader:
- **callee key:** the file of the call plus the awaited expression up to its argument list; `await import('m')` keys as `import('m')`; an `await` of a value keys as `awaited value <name>`; a `throw` item keys as `throw <path:line>`.
- **handler key:** `catch <path:line>` from the item's own try/catch text; `finally of try <path:line>, then boundary <function>` for a try with only a finally; `boundary <function @ path:line>` for `none to function boundary`.

**Result, printed by the join: 723 of 723 joined, 0 unjoined · 116 callees · 66 handlers (53 catch lines, 13 boundary or finally-then-boundary).** Negative control: one R1 item removed from a copy of C09 → refuses `722 R1 items joined, ruled.json declares 723` and writes nothing.
**PREVIOUSLY STATED: 103 handlers. NOW: 66. REASON:** the 103 was my own pre-join count, keyed the boundary by ANCHOR. The join keys it by FUNCTION, because a throw leaving a function lands through that function's callers whichever anchor it came from. Langston ruled the 103 unquotable until the join printed; the join's count is the one of record.

## Step 2 — the callee table (`R1_CALLEES.md`, one fresh reader)
For each callee, `REACHES THE CALL:` can a throw or rejection from it reach the call site?
- `yes: <how it throws or rejects> (path:line)`.
- `no: catches its own throws and returns <what>, letter <T|P|S|R> (path:line)` — D04's shape.
- `partly: <the paths that throw> / <the paths that return, with letter>` (path:line each).
- A `throw` key: `yes: throw statement`. An `import(...)` key: `yes: module load can reject` unless the reader finds otherwise.

## Step 3 — the handler table (`R1_HANDLERS.md`, one fresh reader, after step 2)
For each landing place, read the **handler body and its try body**, both:
- `LANDS:` in the brief's form, with the draw-1 form rules (`T → R3 | <landing letter>: ...` for a boundary, read through the function's R3 callers; for a finally-then-boundary, what the finally does, then the boundary landing).
- `SINK:` **the first sink taken in order along the landing path** (D09's shape), not the first write noticed. For a boundary, this is the caller's continuation in execution order.
- `R6:` as the brief.
- `EXCEPTION:` the predicate below.

## The exception predicate (condition R1-a), fixed now
A handler is an EXCEPTION, and every item joined to it is read item by item instead of taking the handler's answer, when reading the handler and try bodies shows any of:
- **E1, self-catching callee:** an item's callee row reads `no` or `partly` (from step 2). Its answer is what the returned value does at that call, not the handler's.
- **E2, partial effect:** the try body writes a durable record or a decision input before some of its awaited calls and not others, so what has already happened when the handler runs depends on which call threw.
- **E3, error-dependent handler:** the catch branches on the error (`instanceof`, a message, a code, a property), so the landing depends on what threw.
- **E4, landing-path order:** the first sink along the landing path differs by call (for example a finally, or a caller continuation, that reads state the try set up to a different point).
The reader writes `EXCEPTION: no`, or `EXCEPTION: E<n> <path:line>` for each that applies. The predicate is applied by reading the code, never by scanning the item list.

## Step 4 — the per-item reads and the diff
Items joined to an EXCEPTION handler, or to an E1 callee, are read one by one by a fresh reader (not the step 2 or 3 reader). Every other item takes its handler row's answer. A script then writes each item's re-run answer beside its fill answer and lists every difference (arm letter, first sink by file and function, R6). **Each difference is confirmed at the pin before any fill line changes.**

## Langston's letter and sink rulings for R1 (`1585447378729701519`, 2026-12-24) — binding on every read and on the diff
- **Letter.** `S` needs a substitute put into the slot. `R` needs the absence typed at the handler, with the path stopping there. A handler that puts nothing in the slot, where the consumer then presence-tests it, is `P`, however permissive or fail-closed the consequence. **The consequence belongs to SINK and R6, never to the letter.** A design judgement ("the empty value is also a legitimate decision value") is not a letter test.
- **Worked cases, re-derived by him at the pin:** aee:8670 ratio stamp `{}` then nullable columns with no default: `P` (a non-null column default would make it `S` at the write). so:1138 regime stability left undefined, presence-tested at sqe:609: `P`, R6 nothing. so:1424 exploration lane: `P` (both earlier sides wrong; row re-written whole). aee:7755 log write fails, the same refusal returns: `P`; the refusal is entailed by the guardrail block, not the catch.
- **First sink.** `contained` is a claim that the VALUE terminates (dropped, overwritten, out of scope), allowed only after tracing it there. A catch that returns to normal flow has contained nothing by not rethrowing: the first sink is the continuation's first sink in order. (aee:7755 genuinely is contained: terminates at aee:7757, dropped.)
- **A cell where both sides are overturned is not a diff resolution:** re-read and re-write it at the pin, never patch by offset.

## The re-run's own check (structural condition)
The §3.2 sample on this re-run is drawn over **items**, not over handlers or callees, by someone who is neither re-run reader. That way it can see a join error, not only a handler or callee misread.

**Registered 2026-12-24, before the read, under Langston's condition `1585455204835393649`** (the diff shows only items where the fill and the re-run disagree, so a re-run letter wrong in the same direction as the fill would sit unseen among the agreements):
- **The sample is drawn over all 723 R1 items, agreements included** (his first option). Command: `python -I obj5_draw.py . 202612245 10 <in> <key> --letter Z`, keeping the R1 section. Seed `202612245` is fresh. Ids Z01-Z10, in `R1_ITEMDRAW_READER_INPUT.md`; the original fill lines are held back in `R1_ITEMDRAW_FILL_KEY.md`. **Of the 10, 4 fall among the 164 agreement items (Z02, Z03, Z05, Z08) and 6 among the 559 resolved differences.** Control: the same key match finds all 6 differing items in the 559-item diff list.
- **Reader:** one fresh reader who is neither re-run reader nor any earlier OBJ-5 reader, working from the input file and the pin alone, under the brief and these letter and sink rulings.
- **Scored against the corrected R1 column** (each item's re-run answer after the confirmations in `R1_DIFF.md`), by Langston's discriminator: FORM when the readers lettered different objects and their prose agrees; ERROR when they lettered the same object and the code shows the corrected answer wrong. A sink difference, or an R6 difference, confirmed at the code is an ERROR.
- **Consequence, under pre-audit §3.2 and unchanged:** 0 errors, the corrected R1 column stands; 1 error, patch it and widen to 20 items with a fresh seed; any further error, re-run again by another method.
- **Until it lands, the claim is bounded:** the corrected R1 column is single-rule across the 559 resolved items; the 164 agreements carry both readers' letter, unconfirmed.
- **Which letter test:** every letter in this re-run is scored under the P/S/R letter test (Langston `1585447378729701519`, 2026-12-24 00:01Z). `R1_DIFF.md` now cites that id and date.

All reads at the pin, one helper at a time.

## The letter-led re-pass and the widen (approved by Langston `1585465971458576556`; registered 2026-12-24, BEFORE the re-pass starts)
**Why:** the Z check found 2 errors (Z01, Z07). Both come from one root: the R1 handler table and per-item reads were done before the 00:01Z letter test, and only the answers that differed were re-checked.

**What is re-passed** (listed by `r1_repass.py`, read-only; output `R1_REPASS_INVENTORY.md`):
- **A:** 18 callee rows reading `no` or `partly` that carry an `R` or `S` letter (13 `no`, 5 `partly`; 107 items). `partly` rows also get their throw arms re-checked: the Z02 callee's throw arms (pair lookup, decimal formatting) are synchronous code whose reach is in doubt.
- **B:** 49 of 66 handler rows whose LANDS names any landing lettered `R` or `S`, secondary landings included (625 items joined).
- **C:** 386 of 530 per-item answers naming an `R` or `S` landing.
- **D:** 12 FORM-E1 items, where the callee is `no`/`partly` and the corrected answer is in throw form. These are rewritten with the E1 answer: what the returned value does at the call.
- **Also folded in:** the two BOUNDARY units as ruled (aee:6831 `P`, `contained` at aj19b-lifecycle-diagnostic.ts:242 when disabled, the default, otherwise at :255/:265, R6 counter + log, with the surviving `active_open_positions` row on the out-of-function line; active-dispatch:278 `P`, R6 log only, the gap in both exported counters named). Also the Q1 evidence lines, which go into R6 wherever the re-pass re-derives it.
- **Positive controls, all present in the inventory:** Langston's 3 wrong callee rows (fill-safety, close-fill-contract and depth-gate config); Z01 (C, plus handler rows so:2746 and active-dispatch:298 in B); Z07 (handler `_closePositionBody` in B); Z02 (D).

**Method, under the four conditions:** fresh readers, one at a time, letter-LED: each listed answer gets its letters re-read under the test, and SINK and R6 are re-derived in the same pass. Each changed letter is confirmed at the code by CC-A before any file changes. The row is then re-written whole in its `_FILLED` file, tagged `[re-pass, Langston 1585465971458576556]`; the old text stays in git. A changed handler or callee row carries to every item that takes its answer.

**The widen, registered now (§3.2 re-pointed):**
- Command: `python -I obj5_draw.py . 202612247 10 <in> <key> --widen 202612245 10 R1 --letter U`, keeping the R1 section. It re-creates the Z draw, removes Z01-Z10, and draws 10 new R1 items. Seed `202612247` and prefix `U` are unused anywhere under OBJ5_CHECKLIST (grep, 2026-12-24).
- **Drawn after the re-pass is confirmed**, so the drawn ids cannot steer the re-pass. Read by a fresh reader who is neither re-run reader nor any re-pass reader.
- **Scored on letters, agreements included,** against the re-passed column, U01-U10 together with Z01-Z10 (20 items).
- **Consequence:** any error on an answer written after 00:01Z fires "another method". The claim stays bounded until the widen lands.

### Re-pass progress
- **A done (2026-12-24).** One fresh reader (raw answers in `REPASS_A_CALLEES_FILLED.md`): yes 1 / no 13 / partly 4 / UNTRACED 0. 13 rows changed letter or form; CC-A confirmed each at the pin before writing:
  - **R to P:** the 3 config resolvers Langston found (fill-safety, close-fill-contract, depth-gate) and `_park`. Each catch returns exactly what a non-throwing arm returns.
  - **S to P:** `evaluateXstockFamilyIMF`, the catch's `continue` = `if (!row) continue`; `cascadingScan`, the omitted symbol = the empty-OHLC `continue`; `marketVolumeCache.getVolume`, `refuse()` and `setVolume(key,0)` = the wrong-class and Kraken-error arms.
  - **S to S+P:** `getSQEThresholdsFromConfig`. The static mirror is a substitute (S); the screener-read catch falls to the no-row return (P).
  - **`livePricingAdapter.getPriceWithFallback`, no R to partly P.** `assetSymbolKey` throws a designed refusal outside any try (live-pricing-adapter.ts:1445, asset-symbol-key.ts:53-68). The fetch catch reaches the same stale-reserve-or-null tail as a successful fetch with no update.
  - **`this._evaluateOpenDepthGate`, SR to PPRR.** Config and depth-source nulls match their no-row arms (P). `knobs_missing` and `read_failed` are typed, distinct from `disabled` and `under_window` (R).
  - **`validatePaperOrderWithVenue`, partly to no.** A map lookup and in-range `toFixed` do not throw.
  - **fx5 `Promise.race`, partly to yes.** The race rejects; any catch belongs to the handler.
  - **Not accepted:** the reader's `P` on `this.evaluateSymbol`. so:3781 stays `S` (Langston draw 3, re-affirmed in `1585465971458576556`): a throw after some strategies have pushed returns a partial list that no non-throwing arm returns.
- All 18 rows re-written whole in `R1_CALLEES_FILLED.md`, tagged `[re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]`.
- **Knock-on, recorded now:** three callees changed reach (`Promise.race` is now yes, `getPriceWithFallback` is now partly, `validatePaperOrderWithVenue` is now no). That moves which items are E1, so `r1_repass.py` is re-run against the re-passed callee table after B, and C and D are re-derived from it before the item reads. The registered widen is unchanged.
- **B done (2026-12-24).** One fresh reader (raw answers in `REPASS_B_HANDLERS_FILLED.md`): 49 of 49 filled, 0 UNTRACED, landings P 52 / S 1 / R 15. 39 rows changed letters. Most of those changes are R or S becoming P, the pre-test shape, and secondary landings are now lettered too. CC-A read every changed handler at the pin.
  - **Match Langston's own reading:** `_closePositionBody` (aee:2441 R; aee:4722 P; aee:5752 E3, both arms P), so:2746 P, active-dispatch:298 P, active-dispatch:278 P, aee:6831 P, fill-safety-config:101 P.
  - **Confirmed:** the rest. Each catch only logs or counts, puts nothing into the slot, or leaves exactly what a non-throwing arm leaves: eval-cycle:1496, scanner:1156 and :776, rtb:1241, aee:4166, 6074, 7269, 7488, 8803, 9365, daily-loss-budget:382, fx5:1806 and :693, so:2020, 2088, 2406, 2525, 2777, 3351, the promoteSignal finally. Also confirmed: aee:3328 (S last-good list with `positionsReadFailed`, P no list, T rethrow), aee:9161 (P post-open, R `TRADE_INSERT_ERROR`), and the boundary rows. The refresh catch at rtb:1408 stays R: it deletes the row and counts `droppedError`.
  - **Two corrections before writing.** (1) The reader filed the scanner:1156 and scanner:776 answers each under the other's heading; each answer cites its own lines, so they were swapped back. (2) The reader lettered the so:3781 landing P, on its own row and in 3 boundary rows (`buildSizedSignalForStrategy`, `computeContext`, `evaluateSignalQuality`). Set to S, as in A. The so:3781 R6 now carries its evidence lines (Q1).
- All 49 rows re-written whole in `R1_HANDLERS_FILLED.md`, tagged; 66 sections before and after.
- **C and D re-derived from the re-passed tables** (`r1_repass_items.py`): C 386, D 12, all 12 inside C, so 386 items. Blank forms `REPASS_C_PART1..5.md` (62/109/100/97/18, grouped by handler, keys in `REPASS_C_KEYS.tsv`). Each blank carries the call site and the re-passed callee answer, and no old answer text. Controls present: Z01 (part 1), Z02 (part 2, C+D).
- **C part 1 (62 items) done.** Fresh reader, 0 UNTRACED. `repass_tools/consC.py` checks each answer's letter set against the confirmed callee and handler rows. Result: 0 mismatches. As a positive control, the same check flags 106 of 143 old part-1 answers. 15 so:3781 landings were set to S. Lines were rewritten whole with a tag by `repass_tools/writeC.py`.
- **C part 2 (109 items) done.** Fresh reader, 0 UNTRACED. The first check found 39 mismatches. All of them traced to the confirmed rows, not to the reader:
  - **Three callee rows I had confirmed in A were wrong. Corrected at the pin and rewritten whole, tagged:**
    - `evaluateXstockPriceLiveness`: missed the resolver arm. A throw there returns null → `liveness_config_missing`, the same as missing rows, so P. The row is now P/R.
    - `this._evaluateOpenDepthGate`: I had lettered the inner callees' returns (R) rather than what the gate returns at the call. On a knob throw and on a yardstick throw the gate returns `{pass:true}`, the same as a pass, so P. The row is now P on every arm.
    - `validatePaperOrderWithVenue`: the ambiguous arm returns `skipped`, the same outcome as the no-pair-mapping arm, and the open goes on, so P. The row is now R/P.
  - **One reader answer folded the confirmed R arm of `refreshTECConfigForClass` (primeTECConfig records `ready:false` and throws) into T.** Restored, with a note.
  - After the corrections, both parts check at 0 mismatches.
  - These three are E1 shared rows, so R2 carries the corrected text.
- **C part 3 (100 items) done.** Fresh reader, 0 UNTRACED. The check found 12 mismatches:
  - **One was a callee row I had carried as `yes`.** `buildSettingsFromGuardrails` also contains MoneyHeldUnavailable: it logs, and the builder returns its settings with `portfolioValue` null and goes on, so P (guardrail-settings.ts:271-277). Rewritten whole as `partly`, tagged.
    - **Knock-on:** the two handler-joined items calling it at active-execution-engine.ts:7085 (C6.2#1 item 2, C6.5#2 item 2) had no per-item answer for the contained arm. They are added to part 5 (now 20 items; keys tagged `partly-knock-on`).
  - **Eleven were accepted at the pin as finer than the handler row, not contradicting it:**
    - Six `_closePositionBody` answers letter the caller arm `R:` where the row writes `R (`. Same arms.
    - Five `storage.createClosedTrade` items at :8682 answer R only. The call precedes `_openedTradeId = trade.id` (active-execution-engine.ts:9092), so the post-open P arm of the :9161 catch cannot be reached from it.
- **C part 4 (97 items) done.** Fresh reader, 0 UNTRACED. After the corrections below the check is 8 mismatches, all accepted.
  - **so:1542 handler row: R to P.** The catch returns null, the same value the cap-reached arm returns (signal-orchestrator.ts:1536-1540, :1542-1550). The `position_cap_<why>` reason is evidence only. I had confirmed R in B; that was wrong under the exact-same-value test. Rewritten whole, tagged. All 16 of its items are in this part.
  - **8 items accepted as P per item, the :9161 reasoning.** Their calls run before evaluateSymbol's first push (signal-orchestrator.ts:3148): six at :2808, and two at :3147, the first push site. The so:3781 catch can therefore only return `[]`, the early-exit value (:2812). `writeC.py` and `consC.py` now keep a P answer that states the early-exit value.
    - Scripts bug found while doing this: the test for an S arm matched the `S: ` inside `LANDS: `. Fixed to letter matching after the prefix.
    - Re-checked: no earlier part had an early-exit answer converted.
  - **31 items give S plus a P sub-arm for a throw before the first push.** S is kept per the ruling. The sub-arm is kept as a CC-A note: "sub-arm put to Langston". **Question for Langston:** is so:3781 written S alone, or S/P by arm? The part-1 answers via `buildSizedSignalForStrategy` (:1388, :1621) are reached from push sites at or after :3147 and stay S.
  - The fx5 :860 answers (C1.5#2, C1.6#1 item 9): the call's own `.catch` returns `[]`, so the :1806 handler is not reached. Letter P, consistent with the row.
- **C part 5 (20 items) done; the re-pass is complete.** Fresh reader, 0 UNTRACED, 0 mismatches against the confirmed rows.
  - 18 answers were rewritten in place.
  - The 2 `partly` knock-on items (handler aee:7088, call :7085) had no per-item line before, so they are written to a new `R1_PERITEM_P5_FILLED.md` by `repass_tools/writeC_new.py`. That script refuses a key that already exists.
  - **After the re-pass, `r1_repass.py` (no write) reports:**
    - A: 10 rows (56 items);
    - B: 18 of 66 rows;
    - C: 211 of 532 per-item answers carry an R or S landing;
    - **D: 0 FORM-E1 items** (12 before).
  - **All 211 R/S answers carry the re-pass tag, and 0 R/S answers lack it.** Control: the same pattern returns 211 on the tagged lines.
  - In total, 388 per-item answers carry the tag: 386 from the C forms plus the 2 new items.

## Langston's ruling on the re-pass and widen (1585487865020809227, 2026-12-24 02:42Z)
- **Re-pass conditions (1)-(3) ACCEPTED. Widen condition (4): the corrected R1 column stands, on its letters.** He re-ran the registered draw command and got byte-identical input. He also re-counted 211 of 211 R/S answers tagged, 0 untagged, and re-read Z03, Z06, Z08, so:1542 and U05 at the pin.
  - **Bound, carried into `R1_WIDEN_SCORING.md`:** the widen was registered as scored on letters, so it clears the letters only. It does not re-validate SINK or R6; the only independent sample scored on those is the Z draw, taken before the re-pass.
  - U05 is now worded "no throw site found at the pin across the enumerated callees". The crypto branch sits outside the try, and he closed it (`getBookForFill` has no throw).
- **Q3: so:3781 is S and P by arm, and each item letters only the arms its own call can reach.**
  - Facts at the pin: the first push is so:3148, and every push in `evaluateSymbol` is guarded (`if (sizedSignal)`). A call at so:2808 or so:3147 runs before any push, so it is P alone. Any later call can run with nothing pushed (P) or after a push (S).
  - A call through `buildSizedSignalForStrategy` (so:917, :1388, :1621) is first reached at so:3147, so it is S and P.
  - Applied by `repass_tools/q3_arms.py`, which refuses any so:3781 line that no rule matches. R1 part 1 has 54 such answers: 8 pre-push P alone, tagged; 31 generic notes replaced by a named P arm; 15 buildSized answers gain the P arm.
- **`consC.py` is now Q3-aware.** For a so:3781 line it expects S and P, or P alone at a pre-push call on the catch row.
  - Control: the part-2 reader's raw P-only output gives 157 mismatches; the R1 part-1 file before the edit gives 39.
- **First full-file check of all five R1 answer files (532 answers).** Until now the check had run only on the re-pass parts.
  - It found **8 stale P answers on `_birthPriced` (E1)**, written before the letter test and never re-read, because the re-pass took only R/S answers. Their re-passed callee row returns a typed refusal, letter R, confirmed at the pin. FORM-E1 letters the returned value, so the 8 are now R and tagged. The R2 reader gives R independently on the same callee.
  - **11 others are accepted as they stand:**
    - aee:9161 (5): each item's call runs before anything is opened, so only the R arm is reachable (the Q3 principle).
    - aee:6074 (6): the item's R is the handler row's own caller arm (aee:2447). The check's pattern misses it there because the row writes "R (" rather than "R: ".
  - After the fix: P1 0 mismatches, P4 0, P5 0; P2 5 and P3 6 are the accepted ones above.
