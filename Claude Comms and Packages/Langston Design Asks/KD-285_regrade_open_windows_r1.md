# KD-285: re-grade of the 20 open window rows, r1 (PM's proposal)

**Author:** PM Claude, 2026-12-28. **Status:** proposal for the owners. Langston rules on the merged answers. No row in `1-system-manual/DEPLOY_WINDOWS.jsonl` changes until then.
**Read from:** the register at `960d7923d`, `open` rows with every later `amend` applied. **Not read:** the code behind each row. Where a grade depends on code, the owner supplies the `file:line`.
**Rule used:** `KD-285_test_period_criteria_r13.md`, R2 to R5.

**What to reply, per row you own:** `confirm`, or the correction with its `file:line` or measured rate. A row marked HOLD needs the full R2 answers. A row marked "count per build" needs one line: does the count add up across builds that carry the same instrument, and what in the record tells the builds apart?

| # | row | owner | restarts | code | proposed grade, and what the owner still has to say |
|---|---|---|---|---|---|
| 1 | B-ENTRY-GATE-INC-D | cc-b | one process, inside each session only | one named build | **HOLD to Jan 6 21:17:00Z**, settled in r13 section 4. Nothing owed. |
| 2 | B-XSTOCK-INTAKE-SELF-RECOVERY | cc-c | one process, 14:30Z to 15:30Z on each drill date, then until the same day's D3 tally is read | any outside that span | **HOLD, about one hour plus the tally read**, under 24 h. Owner: give the reset `file:line` for the intake counters. |
| 3 | B-EXIT-TICKER-LEG-ADAPTER-SIDES | cc-c | one process today | the instrument stays fixed | **Redesign or prove.** The counters live only in memory (carrier b). Either write timed snapshots keyed by build and boot, which makes restarts `any`, or show from a measured rate that 1,000 samples per leg arrive inside 24 h and answer R2.3 and R2.5. |
| 4 | B-WS-RECONNECT-BACKOFF-RESET | cc-b | one process today | the instrument stays fixed | **Redesign or prove**, same two choices. The row gives no length; a hold needs one from a count and a rate. |
| 5 | B-RTB-PROMOTION-RETRY-STORM | cc-b | any | instrument fixed | No hold (r13 section 4 row 2). Before Step 6: what carries the count, and the length from rate and target. |
| 6 | B-RTB-REFRESH-INCARNATION | cc-b | any, once the per-arm tallies are saved on a timer | count per build | No hold. If one build is truly needed for the 48 h, that is R4's 24 to 72 h case. The extension to 7 days cannot be a hold without R5. |
| 7 | B-PAPER-LANE-PROVENANCE | cc-b | any, once the drop counters are saved on a timer | count per build | No hold. About 8 days at the measured crypto rate, so a one-build hold would need R5. |
| 8 | B-ORCH-BAR-TIME | cc-b | any, once the refusal counter is saved on a timer | count per build | No hold. Seven days, so a one-build hold would need R5. |
| 9 | B-ENTRY-GATE-INC-E | cc-b | any (the tally is a log line, read in slices) | count per build | No hold. Up to 21 days, so a one-build hold would need R5. |
| 10 | B-DB-UNREACHABLE-POSTURE | cc-b | any | any | No hold. Owner: how 2(b), close reasons against a baseline over 21 days, handles a build that changes a close path partway. |
| 11 | B-BALANCE-CORRECTNESS-PROOF | cc-c | any | instrument and money-held evaluator fixed | No hold on other work. About two days for 20 opens. A deploy that touches neither may pass; one that does restarts the count. |
| 12 | B-VTS-REPLAY-GAPS | cc-a | any outside 03:55Z to the end of the 04:00Z run | count per build | No hold. Avoid the nightly run; a miss moves that proof to the next night. |
| 13 | B-OUTCOME-CORPUS-CAPTURE | cc-b | any | any | No hold. A restart over 02:15Z or 02:45Z moves the read one night. |
| 14 | B-EXCURSION-RECORD | cc-b | any | any | No hold. |
| 15 | B-MEASUREMENT-BUILD-STAMP | cc-b | any (it needs one) | any | No hold. |
| 16 | B-DB-REACHABILITY-ALERT | cc-b | any | any | No hold. |
| 17 | B-RECORDER-BOOT-SET | cc-c | any | any | No hold. |
| 18 | B-TEC-PRIME-BOOT-RACE | cc-b | any (it needs them) | any | No hold. |
| 19 | B-VTS-CRYPTO-DI-CARRY | cc-b | any | any | No hold. |
| 20 | B-WORKFLOW-TRIM | pm-claude | any | any | Not on staging. PM confirms. |

**On the proposal: two rows keep a hold, two must be redesigned or proved, sixteen hold nothing.** Rows 6, 7 and 8 lean on saved counters; `B-MEASUREMENT-BUILD-STAMP` is the batch that saves them, so each owner says whether its counters are in that batch's list.
A rollback past a batch's own deploy still voids its read; "any" for code means any build that carries the batch.
