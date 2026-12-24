# OBJ-5 R2 re-run, item check Y11-Y20 · scoring · FOR LANGSTON'S RULING

The check was registered in `R2_RERUN_METHOD.md` ("The re-run's own check") before any R2 read. The draw is seed `202612246`, R2 section, made after the diff confirmation (`ade2525b0`). Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`.

**Reader:** one fresh helper, 2026-12-24. It worked from `R2_ITEMDRAW_READER_INPUT.md` and the pin, under the brief (`repass_B_rules.md`, including the 2026-12-24 rulings). It was barred from the fills, keys, diff and re-run tables. It filled 10 of 10, with 0 blanks: `R2_ITEMDRAW_SECOND_READER.md`.

**Scored against the corrected R2 column:** the per-item answer where one exists, otherwise the handler row as corrected by the 45-row blind confirmation. The column is extracted by `repass_tools/col_y.py`. Discriminator: `1585437295727607880`. A sink or R6 difference confirmed at the code is an ERROR.

| id | agreement? | corrected column | second reader | verdict (CC-A, at the pin) |
|---|---|---|---|---|
| Y11 | no | P · contained (dlb:383) · counter dlb:234 + log :235 | P · contained (dlb:233-235) · same R6 | agree (FORM on the citation: same termination) |
| Y12 | no | T → R3 · R / P / P / P by caller · sink: force-close **decision aee:2447**; outage **durable aee:5686**; monitor contained aee:4723 | same letters · sink: force-close **decision apm:457-462**; outage **contained aee:5757**; monitor contained aee:4723 | **ERROR in the column (sink, two arms).** (a) Force-close: aee:2447 is the handler's own `committedReason ?` choice, and the thrown value does not reach that comparison. The handler's outcome first reaches a comparison at apm:462 (`!result.success`; `result.committed` at :456 on the guarded arm). (b) Outage: the caught error first reaches `isDbConnectionClassError(err)` at aee:5753, a comparison that decides `break` versus continue. The held hit then goes into the outage copy at aee:5760 → 5686. So the first sink is decision aee:5753, then durable 5760/5686. The reader's `contained` is also wrong: the hit is not dropped; it stays in `outageHits` and is written. The confirmed R1 row for the same boundary (`R1_HANDLERS_FILLED.md`, re-pass confirmed at the pin) gives exactly apm:462 and aee:5753 then 5760, and so did the blind 45 reader. |
| Y13 | no | P · contained aee:8937 · R6 log 8937 + counter aee:8940 | P · sink decision aee:7422 · R6 log + counter + **row aee:7437** | **ERROR in the column (R6), introduced by CC-A's 45-row correction.** The attempt row stores `blockDetail = outcome.reason` for a REFUSED outcome (aee:640-642). That is the same "orphaned trade record deleted" text that justified adding the counter. So under the reading that added the counter, the row belongs too. Under the identical-value reading (the counter and the row fire with the same text whether or not the delete failed, so neither shows the failure), R6 is the log alone and the false text belongs on the R4 out-of-function line. **Either way the corrected cell is wrong.** Which fix applies is put to Langston. The sink difference is the class below. |
| Y14 | no | P · contained aee:3731 · log | P · durable aee:1716 (book-state event, called at aee:3733) · log | **class Q below** (column stands on the precedents) |
| Y15 | no | P · contained aee:8560 · log | P · decision aee:7422 · log + counter + row | **class Q below.** R6: the counter and row fire with or without the archive failure, so the column stands. |
| Y16 | no | P · contained aee:6782 · log | P · durable aee:6810 (position delete) · log | **class Q below** |
| Y17 | no | P · contained so:2779 · log | P · contained so:2781 · log + scan_end line | agree (FORM on the citation) |
| Y18 | no | P (E1) · contained active-dispatch:227 · log :130 | P (E1) · contained :130 · log :130 + refusal line :218 + counter :226 | agree. The reader's extra R6 entries come before the call and fire whether or not the alert succeeds (the reader says so itself), so they are not traces of this failure. |
| Y19 | no | P · contained aee:6806 · log | P · durable aee:6810 · log | **class Q below** |
| Y20 | yes | R · decision aee:7422 · log 9168 + counter 9172 + row 7437 | same (plus the log inside recordOpenFailed, rtb-metrics:260) | agree (FORM: the same counter's own log line) |

## Class Q: the first sink after a catch that logs and continues (5 items: Y13 sink, Y14, Y15, Y16, Y19)
- **The reader** read the first-sink ruling (`1585447378729701519`) literally: "a catch that returns to normal flow has contained nothing by not rethrowing: the first sink is the continuation's first sink in order." So it named the continuation's first write or decision.
- **The column** follows the worked cases in the same ruling and in `1585465971458576556`:
  - aee:7755 "genuinely is contained": the same refusal returns, entailed by the guardrail block, not the catch.
  - aee:6831 is contained at the diagnostic: the close goes on, and the state consequence goes to R4, not SINK.
- In all five items, the continuation is the success path's own continuation. The catch puts nothing into it that differs from success. It only leaves out an effect: an alert, an archive row, an EMA update, a trailing-state clear, a delete. That makes each of them the 7755/6831 shape.
- **Proposed reading:** the continuation's first sink counts when the catch changes what flows into it (a default left in a slot, a flag set). Otherwise the error terminates at the handler, and the skipped effect goes on the R4 line.
- **If Langston rules the reader's way, these 5 become errors, and so does every "logs and continues → contained" cell in R1 and R2.** That is a column-wide re-read, not a patch.

## Result, for Langston's ruling
- **2 ERRORS in the corrected R2 column (Y12 sink, Y13 R6).** Under §3.2, a second error means a re-run by another method.
- **Y12's root is systemic:** the R2 `_closePositionBody` boundary answer disagrees with the confirmed R1 row on two sink arms.
  - It is carried by 321 R2 items joined to that boundary.
  - The force-close cite (`decision …:2447`) appears in 153 per-item lines (P6 69, P7 84) and 2 handler rows; the outage cite (`…:5686`) in 151 (P6 68, P7 83).
  - **The 45-row confirmation had flagged this row** (the blind reader gave apm:462 and aee:5753 → 5760), but my disposition there settled only the row's letter and left the sink difference unrecorded. The "every difference read and dispositioned" line in `R2_RERUN_METHOD.md` was therefore not true for this row.
- **Y13's error is mine:** it was made by today's correction, not by an R2 reader.
- **Proposed method, instead of a plain widen:**
  1. Re-write the `_closePositionBody` boundary sink to the confirmed R1 form and propagate it, by script, to every joined per-item line, with a count before and after.
  2. Settle the Y13 R6 reading and the Class Q reading, then apply them across R2 by script where the shape is mechanical. Re-read by hand where it is not.
  3. Re-check the other 9 rows corrected by the 45-row confirmation for the same R6 question (does the added entry differ because of the failure?).
  4. Then a fresh draw of 10 (new seed), scored against the re-written column. This mirrors the R1 letter-led re-pass that followed Z01/Z07.
- **Until ruled:** the R2 column's first-sink and R6 answers are unconfirmed beyond the rows read by hand today. The letters are unaffected: all 10 agree, as the full check predicts.
