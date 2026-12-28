# KD-285: re-grade of the 20 open window rows, r2 (owners' answers merged, for Langston's ruling)

**Author:** PM Claude, 2026-12-28. **Rule used:** `KD-285_test_period_criteria_r15.md`, R2 to R5. **Supersedes:** r1 (`d8f5b7c43`).
**Owners' answers (Discord):** NEW 1587186107584356515, count corrected in 1587186159530942555 (eight confirms, six answers); ANALYST 1587178805699809331; OLD 1587173883331616879; PM below.
**What PM re-read:** the cited lines for rows 2, 3, 4, 5 and 6 (row 5 at the serving build `cb572666b`; row 4 there too; rows 2, 3 and 6 at the review branch), pre-audit lines 254, 255 and P-8 for rows 6 to 8, and the register rows for 4, 5 and 10. **Not re-run by PM:** NEW's log rates for row 5 and run count for row 4, and ANALYST's 686 an hour for row 3.
**Asked of Langston:** one ruling per row, or "all as proposed" with exceptions. No row in `1-system-manual/DEPLOY_WINDOWS.jsonl` changes until then; afterwards each owner files its own amends.

| # | row | owner | restarts | code | grade proposed | status |
|---|---|---|---|---|---|---|
| 1 | B-ENTRY-GATE-INC-D | cc-b | one process, inside each session only | one named build | **HOLD to Jan 6 21:17:00Z** | agreed |
| 2 | B-XSTOCK-INTAKE-SELF-RECOVERY | cc-c | one process, 14:30Z to 15:30Z each drill date, then until that day's D3 tally is read | any outside that span | **HOLD, about one hour plus the tally read** | agreed; note A |
| 3 | B-EXIT-TICKER-LEG-ADAPTER-SIDES | cc-c | any, once the redesign is in | instrument fixed | **REDESIGN, no hold** | note B |
| 4 | B-WS-RECONNECT-BACKOFF-RESET | cc-b | one process, from the deploy's boot to the capture | instrument fixed | **HOLD, about one hour, never past boot + 24 h** | note C, PM narrows NEW's length |
| 5 | B-RTB-PROMOTION-RETRY-STORM | cc-b | any | instrument fixed | no hold | note D |
| 6 | B-RTB-REFRESH-INCARNATION | cc-b | any | count per build, once P-8 serves | no hold | note E |
| 7 | B-PAPER-LANE-PROVENANCE | cc-b | see note F | count per build | no hold on others' releases | note F |
| 8 | B-ORCH-BAR-TIME | cc-b | see note F | count per build | no hold on others' releases | note F |
| 9 | B-ENTRY-GATE-INC-E | cc-b | any | count per build | no hold | agreed |
| 10 | B-DB-UNREACHABLE-POSTURE | cc-b | any | any that does not touch a close path | no hold | note G |
| 11 | B-BALANCE-CORRECTNESS-PROOF | cc-c | any | instrument and money-held evaluator fixed | no hold | agreed |
| 12 | B-VTS-REPLAY-GAPS | cc-a | any outside 03:55Z to the end of the 04:00Z run | count per build | no hold | agreed |
| 13 | B-OUTCOME-CORPUS-CAPTURE | cc-b | any | any | no hold | agreed |
| 14 | B-EXCURSION-RECORD | cc-b | any | any | no hold | agreed |
| 15 | B-MEASUREMENT-BUILD-STAMP | cc-b | any (it needs one) | any | no hold | agreed |
| 16 | B-DB-REACHABILITY-ALERT | cc-b | any | any | no hold | agreed |
| 17 | B-RECORDER-BOOT-SET | cc-c | any | any | no hold | agreed; its `expected_by` of Dec 30 falls before any deploy, so an amend is owed |
| 18 | B-TEC-PRIME-BOOT-RACE | cc-b | any (it needs them) | any | no hold | agreed |
| 19 | B-VTS-CRYPTO-DI-CARRY | cc-b | any | any | no hold | agreed |
| 20 | B-WORKFLOW-TRIM | pm-claude | any | any | not on staging | PM confirms |

## Notes

**A, row 2.** The outcomes are the module-level object at `server/services/passive-archive/ohlc-batch-writer.ts:414-420`; `acceptedInputFrames` is at `:981`. Only a process start zeroes them. The D3 tally is logged once, at clean shutdown (`:1588-1592`), so a crash before then loses it. Nothing cheaper serves: the drill is itself the deliberate recreation.

**B, row 3.** Counters are memory only (`rest-rtt-telemetry.ts:97-98`). A restart does not change the latency being measured, so a hold fails R2.3. ANALYST adds an hourly and at-shutdown snapshot line of the histograms, keyed by build, pid and start time, to the error log (30 days kept); the read sums them across boots of one build. Length: one daily cycle, with 1,000 samples per leg first. It lands before row 65's deploy, through Step 4, inside the agreed batch.

**C, row 4.** The report runs every 5 minutes and the ring holds 12 snapshots, one hour (`feed-integrity-auto-check.ts:291`, `feed-integrity-monitor.ts:178`). NEW proposes capturing between boot + 10 min and boot + 24 h. **PM proposes the hold ends at the first complete capture, and that the capture is taken as soon as the ring is full, about boot + 60 min; 24 h is only the latest time.** The capture waits for no event, so nothing is gained by holding longer.

**D, row 5.** The count rides the `[PROMOTION_SUMMARY]` log line (`active-execution-engine.ts:5799`), so a restart splits it and loses nothing. Logs hold about 4 to 5 days, so the read is copied off inside 4 days. The row's text still says "no other deploy inside it" and must be amended to `restarts: any; code: instrument fixed`. **Correction to the rate:** promotion passes run only while a position slot is free. NEW saw no pass from 17:01Z to 19:08Z; PM found the last one at 16:43:46Z with `remainingSlots=0`, and 20 positions open at 19:11Z (16 xStock, 4 crypto). So "about 70 refused-claim passes in a session" holds only when slots are free. PM proposes the read ends on a count of refused-claim passes, with the 72 h as its backstop and UNEXERCISED as the result if the count is not met.

**E, row 6.** The three arms are already checkpointed every 60 seconds (`active-funnel-tracker.ts:150-154`, `:371`). The checkpoint is one running total, so two builds inside the 48 h merge. Build-stamp P-8 writes one segment per boot, keyed by build. **Until P-8 serves, take a snapshot of the total right before any planned deploy.**

**F, rows 7 and 8.** Both counters are on the build-stamp list (its pre-audit, lines 254 and 255), but their saves ship in a follow-up after each row's own deploy. Row 106's join reads per-row stamps, which survive a restart; its drop counter is read by snapshot before a planned restart. Row 99c's refusal counter has no other carrier, and NEW states its 7 days "stays one-build until then". **PM does not accept that as a hold: 7 days on one build needs R5.** Proposed: the same snapshot before each planned restart, with the unplanned-restart loss stated in the read, or the save lands before row 99c's window starts. Langston to choose.

**G, row 10.** NEW proposes: a deploy whose diff touches a close path (the close writer, the exit monitor, or the union at `trade-close-reason.ts:26`) ends 2(b) at that deploy. Closes before it are graded alone, under the existing rule that fewer than 30 exit-monitor closes per class is UNDER-POPULATED, and are never pooled with later ones. Every other deploy and restart stays welcome. PM supports it.

## Result if accepted

Three rows hold, each for about an hour or, for row 1, inside its own trading sessions to Jan 6. One is redesigned so it needs no hold. Sixteen hold nothing.
