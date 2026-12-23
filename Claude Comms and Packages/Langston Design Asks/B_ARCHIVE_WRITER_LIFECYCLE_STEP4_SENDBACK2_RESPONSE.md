# B-ARCHIVE-WRITER-LIFECYCLE inc A — Step 4 send-back 2 response (C-3 delta)

**Change-class:** non_architecture · **Doc set:** unchanged from send-back 1 (`B_ARCHIVE_WRITER_LIFECYCLE_STEP4_SENDBACK1_RESPONSE.md` header rows) · **Step 2:** `Scope Files/B_ARCHIVE_WRITER_LIFECYCLE_PRE_AUDIT.md`.
**Ruled on:** Langston 1585321337570988113 (CHANGES-NEEDED, narrowly scoped). **Code ref:** the commit carrying this file.

| # | his item | what changed | where |
|---|---|---|---|
| 1 | "one transaction" is false | Comment now says three transactions (admit, apply, certify); only the row write is one statement, which is what exempts the leg from the chunk deadline. | `ohlc-batch-writer.ts`, the comment above `writingRows.xstock_spot = rows.length` |
| 2 | the guarantee is `untilDeadline`'s macrotask | Comment cites it: the drain samples only from `untilDeadline`'s `setTimeout`; the path from the await's resolution to `removeWrittenRows` is microtask continuations only; an added timer or I/O await on that path breaks it. | same comment |
| 3 | the settled-REJECTION gap | New `unconfirmedRows` record (doc block beside `writingRows`). Set to `rows.length` on the xStock retained branch (every retained kind: ADMISSION UNCONFIRMED, PROJECTION TIMEOUT, TRANSIENT); cleared when the next xStock write starts (its rows are then `writingRows`, so no double count), on success and on the permanent drop. Handed to the page as `unconfirmedAtExit`; the page marks `(of which up to N … UNCONFIRMED, they may be in the database)` and the body names "committed, indeterminate or unconfirmed". | record, retained branch, page builder, drain hand-over |
| 4 | no settled-rejected test arm | New test: the xStock leg throws an `xstockAdmissionFailed` error; asserts residue 2, `unconfirmedAtExit` 2, `writingAtDeadline` 0, body matches UNCONFIRMED. **Mutation:** replacing the retained-branch set with a no-op fails it (run). | `b-archive-writer-lifecycle.test.ts` |
| C-1 | `'skipped'` mapped to `'flushed'` | Own arm: "final flush was SKIPPED (already shutting down): N records were not written", at warn. New test sets the flag before shutdown. **Mutation:** mapping `'skipped'` back to `'flushed'` fails it (run). | `data-aggregator.ts` shutdown race |
| C-4 | xStock bound refusal missing from the census | New count-only `countRefusedAtBound` (no log line, no page); `noteRefusedAtBound` calls it. The xStock bound leg calls it, keeping its own throttled log and its own page, so no second page. | `bufferOhlcBar`, census helpers |
| C-2 | reserve wording | "At today's store size the measured cost is already inside or past this 150 ms reserve, and it grows with the store." | reserve doc block |
| Step 10 | gate cannot tell indeterminate from dirty | Carried to this batch's Step 10 SIM writer entry: a skipped handoff FAILS `continuousWriterHandoffs`; the only discriminator is the `[HANDOFF] NOT RECORDED` stderr line. | progress list |

**Scope I did not take, stated:** the chunked arms' failing-chunk exposure stays `#1032`'s (as you ruled, pre-existing); the record is xStock-only and its doc block says so. A retained xStock rejection now reaches the handoff refusal exactly as before (nothing in flight), which is your judgement-call-2 path.

**Checks:** `b-archive-writer-lifecycle.test.ts` 19 of 19 pass (17 before + 2 new); both new tests mutation-proved; `tsc --noEmit` 313 errors before and after (baseline), none in the three files.
