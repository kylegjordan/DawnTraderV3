# B-XSTOCK-BAR-AVAILABILITY (#707) — PROGRESS REPORT

## OPEN — waiting on the R2'' graded read and decision (R2prime stored INCONCLUSIVE, 2026-12-10)

**Change class:** architecture

**Owner:** ANALYST Codex / CC-C
**Current workflow state:** Step 9 iterate for the R2'' window (Langston ruling `1580730206371708969`, 2026-12-10), with the gate repair under Step-4 review; Step 11 waits for the registered R2'' result and the action or decision taken from it.

**Dec 17 catch-up (Step 9).** The registered Dec 16 01:00 UTC start was missed. At 13:44:56 UTC staging still held the Nov 30 01:00 UTC governed start. The deploy record was `bf656884c9523498dafe1428f7a2ea5bf43d88ba`, restart 730, Dec 7 08:39:45 UTC. The R2'' migration was pending in the Dec 17 shared-to-staging ledger census. The Dec 25 gate and Dec 26 grade belong to the missed registration. Preserve the earlier R2prime INCONCLUSIVE receipt and live alerts `ef6190ce`, `ba8b42e2` and `8bd256bc` under their existing evidence rules.

The expired start is already in both reviewed 8a/8b commits and is byte-identical between the combined 8b pin `39e08ee945587b4d6ad885bbcd1d9da86c5cfacd` and Dec 17 shared. Selecting an earlier shared cutoff for both rows cannot remove it. The recorded row 9j Step 3 ref `e940b958592b34233b4952ea4b67835b76dd956c` lacks the migration. Census the actual row 9j deploy candidate independently.

**Step 9 re-date preparation.** PM and NEW need the Entry Gate verdict and the exact first eligible deploy slot. For a target carrying R2'', re-date the pending migration and the runner's `EXPECTED_GRADED_WINDOW_START` together. Update the retention example, observation tests and registered start, final gate, first verdict fire, follow-up alert and protected interval. Use `f1b445ced` as the change-set inventory. Preserve the earlier registration as history. Before Coltrane reviews the exact candidate, prove that the migration changes exactly one row, that the runner accepts the new date and rejects the previous date, and that the retention hold still covers the first grade and retry margin. Allow the registered 30-minute warm-up and count complete eligible sessions against the calendar before fixing the times.

## 1. What this batch is for

Kraken's xStock OHLC payload carries a vendor `interval_begin` label that reaches DawnTrader roughly 15–16 minutes later. The original capture design intentionally preserved that label, and the later live design intentionally consumed a forming bar; neither decision established that the vendor label was the time at which the exact revision was locally readable.

This batch makes those clocks explicit end to end. It preserves the vendor label as identity, records receipt and committed reader-visible availability separately, carries exact source-revision availability through 15/60-minute aggregates, snapshots and caches, applies a no-look-ahead eligibility rule to live decisions and exact replay, records the decision window in provenance, and stops the archive-health display from comparing unlike clocks as though they were one measure.

## 2. What shipped

- The one-minute writer retains append-only xStock revision events with receipt, persistence and reader-visible sequencing rather than relying only on the final upserted row.
- The 15-minute and 60-minute aggregation, snapshot and cache paths carry the exact contributing revision set and the latest trustworthy availability among those revisions.
- The scanner and independent regime-refresh consumer use the same availability-aware bar contract; decision provenance records the exact evidence window at the decision.
- Exact replay can reconstruct post-cutover decisions from revisions that were reader-visible by the decision time. Legacy or overwritten-revision periods remain explicitly unknown rather than being upgraded from receipt time or a fabricated constant offset.
- The passive-archive status surface reports vendor-label, receipt and reader-visible measures separately.
- Dormant and historical readers are fenced from making exact decision-availability claims under the old label-only shape.
- A self-running capacity verdict, durable stored result and retention-sweep hold protect the registered observation from another missed handoff or premature partition sweep.

The deployed aggregate is exact ref `e3a96a8126f0280a9568bb1823b9210783f0afe0`, live since 2026-11-24T00:03:08Z. The governed R2prime start read back as `2026-11-30T01:00:00Z` under `b-xstock-bar-availability-r2prime`.

## 3. Workflow evidence through Step 10

| step | evidence |
|---|---|
| 1 — scope | Architecture scope r3 approved by Coltrane at `cf011e6d748f7af373dfe867bbf6c4bf8b0f0336`; CI `38574435663` was 4/4 green. The scope includes the full producer/consumer census and preserves the intentional mixed-clock design while replacing ambiguous consumption. |
| 2 — pre-audit | The pre-audit settled the clock dictionary, revision model, no-look-ahead rule, consumer dispositions, crypto isolation, exact proof shape and live-capacity criterion; Langston approved the audit before implementation. |
| 3 — implementation | The implementation arc ran from `65d66a6aa` through `7235d3052`/`37ef9f382`, then Step-9 reliability increments added the stored verdict, capacity-safe reader and sweep hold. |
| 4 — review | Coltrane/Langston reviewed the initial implementation and each Step-9 repair. R2prime round 2 was approved after moving the Sunday session start to the venue-live minute and keeping the 60-second gap test unchanged. |
| 5 — CI | The implementation and later reliability increments each passed all four required jobs at their reviewed refs; the final deploy bundle was independently approved at review ref `3087bb7c98727a82a48e89d32a2b268a90cb635e`. |
| 6 — deploy | Initial runtime landed in `f1f332946`; Step-9 reliability increments landed across the later reviewed deploys; R2prime is live in exact aggregate `e3a96a8126f0280a9568bb1823b9210783f0afe0`. |
| 7 — staging verification | Exact revision/aggregate/snapshot/manifest evidence, microsecond timestamp preservation and decision-window handoff were proven on staging. R7d's self-running and archival-health checks passed after deploy `c21c1502a`. |
| 8 — independent verification | The reviewer independently verified the live paths and Step-9 instrumentation at their exact pushed refs; the R2prime design and deploy bundle received PROCEED. |
| 9 — objective/capacity verification | The capacity reader completed its four heavy legs over 8.3 days in 471,843 ms of a 1,200,000 ms budget. This was a timing proof, not a grade; the first complete end-to-end grade remains R2prime. |
| 10 — governance | This progress report and the Tier ledger below record the open observation state in every applicable governance home. |

## 4. Step-9 observation history — failures are results, not delays

### First registered window

The first window did not close cleanly: one writer stopped without the required deploy handoff. That broke the registered integrity rule, so the window was not treated as a pass.

### R2 window

R2 also failed as an evidence window. Its final read was missed during the KD-99 stop, and the nightly retention sweep removed the 2026-11-09 through 2026-11-11 revision-event partitions before the read. The later unattended reader correctly returned **INCONCLUSIVE**, with 926,329 of 926,329 linked revisions outside the surviving bound; that alert remains evidence of the failed old window, not evidence about R2prime.

### Reliability repair

The repair made the final grade self-running, stores one durable verdict per registered window, records per-leg and total run timing, and holds overlapping revision partitions until a verdict exists. The capacity reader returns `inconclusive` rather than exhausting the database when its exactness cap is exceeded.

### R2prime

R2prime begins at 2026-11-30T01:00:00Z, aligned to the xStock venue week. Sunday sessions begin at the documented 20:15 ET live minute rather than the 20:00 ET reconnect interval, so the unchanged 60-second head-gap test grades only a live interval. The final gate is 2026-12-09T01:10:00Z; the first due unattended fire is 2026-12-10T00:15:00Z. The 2026-12-09 sweep is expected to hold one partition for one night, leaving two failure nights of margin under the three-partition cap.

#### R2prime events recorded while the window runs (graded by the stored verdict, not here)

- **2026-12-01 01:35:02Z — permanent xStock flush drop.** One PERMANENT flush failure (`out of shared memory`, 26,807 admitted attempts) left durable orphan `53f7ad89-ef93-4b65-891f-955328811080`. Critical `295b3955` was resolved by `codex-c` under Coltrane's 05:06:39Z ruling; the orphan stays in `#707` and in both zero-orphan gates by design.
- **2026-12-02 09:00:34Z — shutdown handoff refused for boot `2867b6d8` (build `8f97c294e`).** Alert `069cd85c-71e1-4f3c-85dd-5b1d4f5d20b2`, `local writer handoff counters do not reconcile`. Cause: the same 01:35Z drop. The permanent branch discards rows without adding them to the attempt counters, so `accepted - superseded = attempts` stayed short by the dropped count for the rest of the boot. Measured on every staging out/error log of the boot (2026-11-28 02:35Z to 2026-12-02 09:00Z): exactly one PERMANENT failure; identity-1 gap 0-5 before 01:35Z and 26,807-26,810 after, minimum 26,807, last line 26,807; identity-2 gap 0 throughout; the next boot opened at gap 3. Not a second failure. Resolved by `cc-c` at the [finding post](https://discord.com/channels/1517593423589282044/1517593423589282044/1577620931025567865); the dedupe key is per boot, so later boots still alert.
- **One fault, not two.** `295b3955` shows `resurface_count: 1` at 03:44:35.182Z. That is the alert dispatcher re-surfacing the still-unresolved row (`markResurfaced` changes only the resurface fields), not a second drop: `PERMANENT flush failure` appears exactly once across the logs covering Dec 1 (Langston re-derived, 1577622519865806890), and the identity-1 floor stays flat at 26,807.
- **Two refusal causes, one in evidence.** The refusal that fired is the local-identity gate (`local writer handoff counters do not reconcile`, `xstock-bar-availability.ts:247` at `588a209991be`), which throws before the durable check. The durable gate would also have refused this boot, because orphan `53f7ad89` is an orphan admission; that second cause is inferred, not observed.
- **Not yet shown.** A clean handoff on build `8f97c294e` or later is still unobserved: the new boot opened at gap 3, and the gate needs exact equality at shutdown. Also, the queue holds exactly one `xstock-bar-writer-lifecycle-failure:*` row all-time (4,818 rows), which cannot tell "never refused before" from "never checked before"; a per-boot census of handoff rows would.
- **Disposition, stated now rather than at the gate (Langston, 1577627190835810305): R2prime is holed on this boot.** The 09:00:20Z deploy and its refused handoff fall inside the window (opened 2026-11-30T01:00:00Z, final gate 2026-12-09T01:10:00Z), so this boot is graded, not excused. Boot `2867b6d8` has no clean deployment handoff (PASS leg 5), and the window holds orphan admission `53f7ad89` (the zero-orphan clause). Both are FAIL terms in section 5, and the threshold is not loosened. The window keeps running to its registered end so the stored verdict also measures the legs that can still be read (population, linkage, visibility, certification, timing); that verdict is expected to be FAIL on these two terms, and its other legs are evidence for the next window, not a pass. The FAIL action is the one section 5 already registers: reopen at the step that owns the failing object, which is the writer's permanent-flush path (`out of shared memory` on one flush). Its cause is not yet established and is not claimed here; the reopen, its owner and any new window are proposed when the verdict lands, not before.
- **2026-12-02 11:44:57Z — a second in-window restart, this one clean (8c OFF-removal Phase B deploy `dffd30c0e`, pm2 restart 719, by `cc-c`).** Folded here under Langston's Step-8 ruling (1577658914516901961, disposition 1). Boot `c9533cf5-2074-4c46-8f66-5d4528bc87f4` (registered 09:00:45Z by the 09:00:20Z deploy, build `5ecd7ee24`, pm2 restart 718) shut down at 11:44:57Z and logged `[B-XSTOCK-BAR-AVAILABILITY][HANDOFF] clean writer handoff` at 11:44:59Z: acceptedInputFrames 18,792 − bufferSuperseded 6,357 = projectionAttempts 12,435 = appliedWinners = certifiedAttempts, pendingRepairAttempts 0, remainingBufferRows 0, no pending or in-flight flush; then `archive handoff persisted`. The next boot registered at 11:45:10Z naming `c9533cf5` as predecessor. The alert queue still holds exactly one `xstock-bar-writer-lifecycle-failure:*` row (`069cd85c`, the 09:00 refusal), so this restart raised none. Effect on R2prime: it adds one in-window clean deployment handoff. Build `5ecd7ee24` is on the 8c release line and is not a descendant of `8f97c294e`, so it does not literally answer the "Not yet shown" bullet above; but the handoff gate's code is identical in both builds (`git diff 5ecd7ee24 8f97c294e` is empty on `server/services/xstock-bar-availability.ts` and `server/startup/passive-archive-bootstrap.ts`), so the same gate reconciled exactly here. Boot `2867b6d8` failed it only because of the 01:35Z permanent drop. It does not un-hole the window: boot `2867b6d8`'s refused handoff and orphan `53f7ad89` are already FAIL terms and stay so; the stored verdict grades every in-window boot. Source: `out__2026-12-02_12-00-04.log` on staging (the restart lines sit in that rotated file, not `out.log`).
- **2026-12-02 22:16:15Z — a third in-window restart, clean (`cc-b` deploy `0c090c5cf1e3`, pm2 restart 720).** Boot `da18e4f7-e2ba-4995-9683-293a59c98988` logged `[B-XSTOCK-BAR-AVAILABILITY][HANDOFF] clean writer handoff`: acceptedInputFrames 2,408,734 − bufferSuperseded 1,632,658 = projectionAttempts 776,076 = appliedWinners = certifiedAttempts; pendingRepairAttempts 0, remainingBufferRows 0, no pending or in-flight flush; `archive handoff persisted` at 22:16:15Z; the next boot registered at 22:16:25Z naming `da18e4f7` as predecessor. No `PERMANENT flush failure` line on Dec 2 after 20:00Z in either staging log. The queue still holds exactly one `xstock-bar-writer-lifecycle-failure:*` row (`069cd85c`, resolved — the read's positive control), so this restart raised none. Does not change the disposition above: boot `2867b6d8` and orphan `53f7ad89` still hole this window.
- **2026-12-03 21:14:47Z: the intake fail-stopped and about 50 minutes of bars were never stored (boot `e814c65a`).** Log sequence: fail-stop at 21:14:47Z; `certificate repair failed` with a statement timeout 22,145 ms into certify at 21:14:49Z (error log); `repaired 755 pending visibility certificates` at 21:14:56Z; buffer empty by 21:15:06Z. The intake then stayed latched until the 22:05:46Z restart. That restart logged a clean writer handoff (pendingRepairAttempts 2,342 cumulative, remainingBufferRows 0), and boot `644d929e` registered at 22:05:57Z. **Certificates: nothing was left uncertified.** 0 events remain with `visible_by IS NULL`, overall and for Dec 3 (901,205 events that day). **Bars: lost, not delayed.** Boot `e814c65a` wrote no event labelled 21:00Z or later. The restarted boot's first frames were labelled 21:50Z, which is the feed's known ~15-minute lag (`#994`, `B_XSTOCK_FEED_SANITY_SCOPE.md:430`). They came with one latest bar per symbol (21:00Z bucket: 228 events on 219 symbols, all arriving from 22:05:57Z). The 21:00 to 21:49Z slots hold 419 stored bar rows, against a mean of 2,858 for the same slots on Dec 1 and Dec 2. ⇒ **about 2,440 bars were never stored.** From the 21:50Z bucket onward, counts match those two days. The DEPLOY_WINDOWS 22:10Z amend's "524 rows, 469 symbols by 22:07:41Z" is that one-bar-per-symbol burst plus the first lagged live minutes, not a refill. Alert `bbbe4b01` (`failures: 8`) was minted at 15:42:48Z, before this fail-stop, and does not cover it. Effect on R2prime: the stored verdict grades the gap; nothing is pre-judged here, and the window stays holed as stated above. The fail-stop's trigger, i.e. why the buffer bound was reached at 21:14:47Z, is **NOT RE-READ** here; it is KD-183's Step-2 audit object (`B_XSTOCK_INTAKE_SELF_RECOVERY_PRE_AUDIT.md`).
- **2026-12-04 05:18:23Z — the build boundary: KD-183 (`B-XSTOCK-INTAKE-SELF-RECOVERY`) went live inside this window.** `dt-deploy` of the route-(b) re-cut `b80e5d7e79f2029fd065a41e98cea70ae30565ce` by `cc-c`, pm2 restart 725 at 05:18:23Z, record `deployed_at` 05:18:37Z; rollback sha `354129d1794e6825a1addfe3c0f2dbde88a49b5e`. The outgoing boot logged `[B-XSTOCK-BAR-AVAILABILITY][HANDOFF] clean writer handoff` at 05:18:27Z: acceptedInputFrames 106,053 − bufferSuperseded 69,957 = projectionAttempts 36,096 = appliedWinners = certifiedAttempts; pendingRepairAttempts 0, remainingBufferRows 0, no pending or in-flight flush; `archive handoff persisted` the same second; the new boot registered at 05:18:37Z naming `4d2a3f9b-4f44-43f7-af75-b2a57a482cb8` as predecessor (`out.log` lines 611771-611772, 615824). **Recorded here, beside `ba8b42e2` (section 7) and this window, at Langston's placement (KD-183 Step-4 ruling, FINDING-3), so the record reads as one chain.** Before this boundary a fail-stop latched the intake until a restart (the Dec 3 21:14Z gap above); from it, the intake is built to clear a fail-stop by itself. ⇒ **The stored R2prime verdict (first due 2026-12-10T00:15Z) spans both builds. Any reading of it must either filter at 05:18:23Z or state which arm it reports.** Whether the new build actually clears a fail-stop on staging is KD-183's Step-7 and live-drill object, not claimed here.
- **2026-12-07 05:46:51Z — a further in-window restart, clean (`cc-a` deploy `63dd2aba7a650a80b374bf67dd1190874e842c04`, pm2 restart 729, record `deployed_at` 05:47:02Z).** Outgoing boot `f418e8b7-1838-46e4-b5fa-f42f972747ee` logged `[B-XSTOCK-BAR-AVAILABILITY][HANDOFF] clean writer handoff` at 05:46:51Z: acceptedInputFrames 138,903 − bufferSuperseded 92,806 = projectionAttempts 46,097 = appliedWinners = certifiedAttempts; pendingRepairAttempts 0, remainingBufferRows 0, no pending or in-flight flush; `archive handoff persisted` the same second; the next boot registered at 05:47:02Z naming `f418e8b7` as predecessor (`out.log` lines 5917074-5917075, 5921176). The deploy-window alert `f89879a7` was raised and auto-resolved by the deploy-notice watcher. Both KD-183 (`b80e5d7e7`) and KD-165 (`864127d7c`) are ancestors of the deployed sha, so the post-05:18:23Z arm is unchanged. Adds one in-window clean handoff; does not change the disposition above.

- **2026-12-10 00:15:02Z — the stored R2prime verdict is INCONCLUSIVE, not relabelled.** File `/var/log/dawntrader/xstock-bar-availability-verdict-2026-11-30-2026-12-10T00-15-02-449Z.json` on staging, alert `ef6190ce-ed20-4541-b578-848cc28dc239`, graded at `bf656884c9523498dafe1428f7a2ea5bf43d88ba`. Leg `crypto control` hit `statement timeout (57014)` at 120,062 ms; the run had 37 statements over 816,724 ms, every earlier statement completed, and `partitions`, `store sizes` and `archive proof` never ran. About 503 s of the 1,200,000 ms budget remained, so the 120 s per-statement cap bound it, not the run budget. Cause, measured 12-10 through `dt-sql`: the C6 leg's `count(DISTINCT symbol)` over the unindexed, unprunable `arrived_at` filter plans as a symbol-sorted Merge Append of index scans on every partition. The exact statement was canceled at 170 s standalone, while a GROUP BY form with the identical filter ran in 3.4 s (≈1.75 M rows, read 2026-12-11T00:15Z / 606 symbols). This is the first end-to-end measurement C6 condition 3 required, and it found a defect in the gate's query shape, not in the reader's verdict logic. The window also remains holed by the two FAIL terms above, which the stored verdict does not record because the run aborted first. Repair and next window proposed to Langston: `Langston Design Asks/B_XSTOCK_BAR_AVAILABILITY_R2PRIME_INCONCLUSIVE_rev1.md`.
- **Record line for R2prime (Langston ruling `1580730206371708969`, 2026-12-10): stored INCONCLUSIVE (gate defect at the crypto control) and holed by two FAIL terms measured and discarded** — the orphan admission `53f7ad89` (telemetry, durable flush population) and the refused handoff `2867b6d8` (boot chain, continuous writer handoffs). Both legs ran before the crypto control, so their failures were measured, and the inconclusive branch threw them away. **Decision (Langston, same ruling): INCONCLUSIVE accepted with no relabel; the gate is repaired under six findings and a third window, R2'', is registered as Step-9 iterate, conditioned on the partial-verdict repair landing in the same increment.** No Kyle slot is needed: this is iterate inside an open batch.

### R2''

R2'' begins at 2026-12-16T01:00:00Z (Tuesday 2026-12-15, 20:00 ET). Final gate 2026-12-25T01:10:00Z; the first due runner fire is 2026-12-26 00:15Z. Seven complete-able venue sessions fall inside it against the five required (ET start dates 12-15, 12-16, 12-17, 12-20, 12-21, 12-22, 12-23). Registered in the batch pre-audit section *Step 9 R2''*, with its costs (one expected sweep-hold night, a two-night hold-cap margin, the rollback trap) and the pre-registered crypto-control timing ceiling of 30,000 ms.

What changes in the gate for R2'': the crypto control reads only the row count it grades (8,312 ms measured over the R2prime window, against 120 s before), it runs second, and a run that stops early now grades every check whose legs all returned. A measured FAIL is published as `fail` and names the legs that never ran; `inconclusive` is reserved for a stopped run whose measured checks all passed. Under that rule, applied to the R2prime run as it happened (crypto control after the telemetry and boot-chain legs), the stored verdict would have been `fail`, not `inconclusive`. The per-statement cap (120 s) and the run budget (1,200,000 ms) are unchanged. Step-4 round 2 added one change: a savepoint around the crypto control only, so a timeout there leaves a hole and the heavy legs still run (code `849b97baaf4180f212a391a0fe6bf460c7a346fd`; Langston PROCEED `1580749697256001588`).

**Re-dated 2026-12-11, and what the later start changes.** R2'' was first registered at 2026-12-14T01:00:00Z (Sunday 20:00 ET, the venue's week open), final gate 12-23, first due fire 12-24, seven sessions and no US market holiday. PM then ruled (`1580762745878618113`) that no deploy carrying R2'' lands before B-ENTRY-GATE closes (its verdict carrier is Dec 15 12:00Z) and asked that the window start after that deploy, so it now starts 2026-12-16T01:00:00Z. Three things change, stated before any data: (1) the window no longer starts at the venue's week open; the gate has no week-open condition, so this changes no check. (2) The last session (ET 12-23, ending 12-24 20:00 ET) spans the Christmas Eve half-day, and the gate has no holiday calendar (#392), so that session may fail continuity and simply not count; six sessions are clear of any holiday, so the spare margin over the five required falls from two sessions to one if it does. (3) The deploy must land between B-ENTRY-GATE's close and 2026-12-16T00:30Z, outside 02:00-04:30Z; if it cannot, the window is re-dated again before it starts. What the window can show is otherwise unchanged: the same checks, the same 30,000 ms crypto-control ceiling, the same PASS/FAIL/INCONCLUSIVE criterion in section 5.

**Bound by that PROCEED, written before the data:** (1) the savepoint path has never run, so `positiveControlStop: null` at the R2'' grade shows the control was measured and does **not** show the savepoint works; no record may cite R2'' as proving it. (2) The R2'' grade carries `runTiming.legTimings['crypto control'] <= 30000` as a first-class condition beside `verdict.state` and the unmeasured legs and checks.

### Added item — the weekend prewarm line carries the 15m/60m split (Langston 2026-12-27 18:34Z, relayed by NEW Claude; disposition 2, no new slot)

Re-read at `origin/migration/aws-supabase` (base `cb572666b` for the running build): `runPrewarm` (`scripts/b-new-34b-prewarm-snapshot.ts:297`) builds `upsertsByInterval` (`:337-364`) and returns it (`:387`), but logs nothing per interval; the per-interval line at `:524-527` belongs to `runAvailabilityPrewarm` (`:401`), which the weekend hook does not call. The hook's wrapper `runPrewarmWithCircuitBreaker` (`server/services/session-lifecycle-controller.ts:144-168`, callers `:382` SHUTDOWN and `:436` RESTART) logs only `upserts=<total>` and returns `{status, symbolErrors, totalUpserts, skippedCertified}`, so the split never reaches the `[B-NEW-36][PREWARM_*]` line or the audit meta. Row 107 (T-W20C-SCALAR-LEG, H-P240) needed the 15m count and had to infer depth another way.

**The item (Langston's re-read at `fd5776d69` folded):** wiring, not instrumentation. The field is already on the contract (`RunPrewarmResult.upsertsByInterval?`, `:287-288`, returned unconditionally at `:387`); `runAvailabilityPrewarm`'s own comment (`:398-400`) says it is intentionally not called by the lifecycle controller. The wrapper drops the field in **two** places, so both change: (1) its return shape (`session-lifecycle-controller.ts:144-151`) gains `upsertsByInterval?`, so the audit meta carries it; (2) the `[PREWARM_*]` OK line (`:154-157`) prints the split. The field is typed optional, so it prints with the neighbouring `skippedCertified ?? 'unknown'` idiom rather than asserting presence. A test pins both halves. It ships with this batch's next code increment (Step 9). It changes logging only: no trading decision reads this line.

**First reading, dated:** this batch has no staging deploy before 2027-01-06T21:17Z (PM's release terms), so the earliest reading is the **Friday 2027-01-08 weekend-shutdown prewarm**, then the Sunday 2027-01-10 restart. It is not this weekend and not 2027-01-04. The real date is the first weekend boundary after this batch's Step-6 deploy, which PM slots; re-date this line when it is slotted.

### Added item — P8's verification owns the certified-row stamp test (Langston 2026-12-27 19:25Z, relayed by NEW Claude, `7c1beaa76`; disposition 2, no new slot)

Row 107 (`T-W20C-SCALAR-LEG`) read zero certified bars on staging on 2026-12-27, across both xStock snapshot tables as retained (60m span unread). That zero came from a population that is empty by hypothesis: nothing writes certified rows until P8 has a live caller. So it is NOT evidence that row 107's stamp check can tell certified rows from uncertified ones. **P8's Step 7 carries that test:** once P8 writes certified rows, run row 107's predicate on a population that holds both kinds (a known-positive control: at least one certified and one uncertified bar), and show it separates them. Until then, cite the row-107 zero only as "no certified rows exist yet".

The 60m table stays separate (Langston, 2026-12-27, message after `7c1beaa76`). Row 107's published claim names only the 15m table, and that is correct: the 60m zero is bounded by a retention window the record does not state. At P8's verification, either read the 60m bucket range and state it, or leave the 60m leg unstated. Do not widen the 15m sentence to both tables on the strength of the 60m zero.

## 5. Pre-registered close criterion — do not data-mine

The batch closes only when both the data is in **and** a decision or action has been recorded from it.

### PASS

The stored R2prime verdict is `pass`, the exact deployed/reviewed-ref census is accepted, and every required leg passes:

1. at least eight complete UTC days and at least five complete xStock venue sessions are present (the registered calendar contains seven eligible sessions);
2. the venue-session continuity tests pass, including the unchanged 60-second head-gap rule over the counted live intervals;
3. the capacity population includes at least 100,000 xStock revision events over at least 400 xStock symbols, and the crypto read returns a non-empty positive-control population;
4. every linked revision is found inside its registered availability bound, revision identity is unique, visibility ordering is coherent, and zero post-decision visibility violations exist;
5. manifest, partition, archive, certification, boot-chain and deployment-handoff checks pass;
6. the capacity reader completes inside its 1,200,000 ms budget and records total plus per-leg timing; and
7. Coltrane independently verifies the stored evidence at the exact pushed ref.

On PASS, the action is to accept the availability contract as the live and exact-replay boundary, convert this file into the completion report, retire the batch's open governance rows, resolve `ba8b42e2` and `8bd256bc` with the pushed evidence, and complete Step 11.

### FAIL

Any required Boolean leg false, an insufficient population/session count, a visibility violation, a duplicate/incoherent revision identity, missing certification/handoff evidence, or a budget overrun is a FAIL. A failed gate reopens the batch at the step that owns the failing object; the threshold is not loosened after seeing the data.

### INCONCLUSIVE / NO RESULT

An exactness-cap refusal, unreadable evidence source, incomplete stored result, or missing bound is neither PASS nor FAIL. It remains an open evidence problem and must be repaired or re-run without relabelling it.

## 6. What remains unproven

- R2prime was graded INCONCLUSIVE and is holed by two measured FAIL terms; R2'' (2026-12-16T01:00:00Z) has not started, so no statement here claims any live population passes.
- The provider's public xStock OHLC documentation still does not define `interval_begin` as publication or availability time. The live contract therefore rests on trustworthy local reader-visible availability, not a claim about provider event recency.
- Pre-cutover final-row history cannot recover overwritten revisions or exact reader-visible time and remains non-exact for decision replay.
- The stored clearing edge for the sweep hold has been verified by construction and tests but has not yet cleared a real successful R2prime verdict.
- The first complete end-to-end unattended CLI runtime, including its lighter catalog and certification legs, is measured by R2prime itself; the 471,843 ms result covered the four heavy legs only.
- **Open item added 2026-12-04 (Langston ruling 6 on `B-XSTOCK-INTAKE-SELF-RECOVERY`): what a post-loss writer handoff should record.** After a PERMANENT flush drop the durable `orphanAdmissions !== 0` check throws at the next shutdown, losing only the clean-handoff record and the next boot’s predecessor chain. The throw stays; the open question is a decision, owed before Step 11. Record: `RUNNING_ISSUES` #707, 2026-12-04 note.

- **Open item added 2026-12-24 (NEW Claude, from Langston's row 107 gate-2 ruling): the legacy snapshot writers collide with certified rows.** (Corrected 2026-12-24: they cannot de-certify one.) The database guard refuses a legacy write that disagrees with a certified row, and the scanner write-back is one statement across all symbols, so one such row would lose the whole write-back. Repair on topic `migration/topic/b-xstock-bar-availability-707` (`7abffc546`), Step 4 pending. No reach today (0 certified snapshot rows, 0 revisions, 2026-12-24). Must be closed before any phase writes certified snapshot rows. Detail: `RUNNING_ISSUES` #707, 2026-12-24 item.

- **Open item added 2026-12-26 (ANALYST Claude, from OLD Claude's B-MECHANICS-AUDIT Q-C finding, `OBJ4_QC_SCORE.md` at `355954572`): the verdict runner's older-window clear is refused by the resolve gate.** `runVerdictRunner` clears older-window runner-failure rows with the evidence text *"governed window is now <iso>; runner-failure rows of an older window are nobody's to clear"* (`server/scripts/b-xstock-bar-availability-verdict-runner.ts:410-411` at `origin/migration/aws-supabase`, in the serving build since `38af683a6`). `resolveAlert` refuses any evidence that is not a reference token (`system-alerts.ts:192-201`, enforced at `:639`). **Re-derived:** the string fails all four rules for an ISO date, and `server/foo.ts:42` passes (control). So whenever such a row exists, every clear throws, the runner logs *"older-window clear failed"* (`:413`) and the row stays open. The unit test stubs the clear, so it cannot see this. **Reach today: latent.** The runner runs daily at 00:15Z (root cron); its log holds 35 runs and no *older-window* line, and the alert file holds no row with the prefix `xstock-bar-availability-verdict-runner-failed:` (the same grep finds 334 `xstock-stale-fill-block` rows). Rule 24 outcome (1), a real defect that has not yet fired. **Repair (next code iteration of this batch, not now):** give the evidence a reference token (this batch's issue `#707` and the runner's own `path:line`), and add a test that runs the runner's real evidence string through `isValidResolutionEvidence`. DISPOSITION: folded into this batch.

## 7. Active observation controls

- Event-wait alert `48fce948-f9e5-4540-bee5-a94665de8993` (R2prime, triggered 2026-12-10T00:45:00Z): its event, the read-back and Langston's ruling, has happened; it is resolved with evidence at the R2'' deploy and superseded by a new event-wait triggering about 2026-12-26T00:45:00Z. Never acknowledged.
- `ba8b42e2-7212-4cb6-a1d2-e22ec4d74313` remains active and unacknowledged until the new graded read records the old inconclusive condition's disposition.
- `8bd256bc-4a85-4def-89b5-3282a583cf82` remains active and unacknowledged until the batch closes.
- The observation is nonblocking: normal reviewed work and deployments continue under the deployment-window register.

## 8. Governance files changed at this boundary

`BATCH_CATALOG.md`, `PHASE_HISTORY.md`, `SPRINT_TO_LIVE_PLAN.md`, shared `MEMORY.md`, `MEMORY_CC_C.md`, `CC_C_SESSION_TASK_LIST.md`, this progress report, `SYSTEM_MANUAL.md`, `SYSTEM_IMPACT_MAP.md`, `RUNNING_ISSUES.md`, `CHANGES_AND_FIXES.md`, `STORAGE_POLICY.md`, `MULTI_ASSET_VTS_EXPANSION_PLAN.md`, `ASSET_CLASS_ONBOARDING_WORKFLOW.md`, `GOVERNANCE_EXCEPTIONS.md`, the delivery-board card, and Langston's `MEMORY.md`.

## 9. Tier ledger — Step 10, 2026-11-24

CHANGE-CLASS: architecture

| # | document | verdict | one-line result |
|---|---|---|---|
| T1 | `BATCH_CATALOG.md` | ✅ | Added the shipped availability contract and the open R2prime close condition. |
| T1 | `PHASE_HISTORY.md` | ✅ | Added the plain-language delivery and the two failed-window lessons. |
| T1 | active plan `SPRINT_TO_LIVE_PLAN.md` | ✅ | Replaced the stale Step-9 registration text with live R2prime Observation state. |
| T1 | `PHASE_19_PLAN.md` | N/A | B-XSTOCK-BAR-AVAILABILITY has no in-flight row there; the active sprint plan owns it. |
| T1 | shared `MEMORY.md` + `MEMORY_CC_C.md` | ✅ | Recorded the availability contract, exact live anchor and nonblocking Observation handoff. |
| T1 | batch `SCOPE` | ✅ | Existing approved architecture scope r3 remains the governing full producer/consumer contract. |
| T1 | batch `PRE_AUDIT` | ✅ | Existing pre-audit carries the R2prime registration, PASS/FAIL terms and timing bounds. |
| T1 | `COMPLETION_REPORT` | ✅ | Created this progress report because the registered evidence and decision are still outstanding. |
| T1 | Observation column | ✅ | Moved the card to Observation for the 2026-11-30 start and 2026-12-10 first due grade. |
| T1 | four session task lists | ✅ mine / N/A ×3 | Updated `CC_C_SESSION_TASK_LIST.md`; CC_A, CC_B and CC_INFRA lists are not mine. |
| T1 | Langston `/home/langston/MEMORY.md` | ✅ | Replaced fetchable mechanics with the R2prime baseline; loaded set fell 139,321→139,298 bytes. |
| T2 | `SYSTEM_MANUAL.md` | ✅ | Added the canonical xStock bar clock, revision, eligibility and observation contract. |
| T2 | `SYSTEM_IMPACT_MAP.md` | ✅ | Added producers, consumers, stored state, gates and failure boundaries for the contract. |
| T2 | `RUNNING_ISSUES.md` | ✅ | Annotated `#707` as shipped and open only for the R2prime grade and decision. |
| T2 | `CHANGES_AND_FIXES.md` | ✅ | Registered the mixed-clock/no-look-ahead defect and its structural fix. |
| T2 | `POST_AUDIT_ROADMAP.md` | N/A | This batch changes no phase-level order; pre-sprint stage 00 remains its authority. |
| T2 | `ADJUSTMENT_FRAMEWORK.md` | N/A | The batch changes evidence eligibility, not a tunable threshold or calibration epoch. |
| T2 | `AUTHORITY_BASELINE.md` | N/A | The batch changes no operator, session or reviewer authority. |
| T2 | `STORAGE_POLICY.md` | ✅ | Added revision-event retention and the verdict-aware sweep-hold rule. |
| T2 | `MULTI_ASSET_VTS_EXPANSION_PLAN.md` | ✅ | Reviewed the temporary 15-minute list and recorded the new trustworthy-availability era boundary. |
| T2 | `ASSET_CLASS_ONBOARDING_WORKFLOW.md` | ✅ | Added the rule that vendor bar identity and decision availability are separate onboarding clocks. |
| T2 | `BUILD_METHOD_PLAYBOOK.md` | N/A | No crew role, workflow gate or reusable build method changed. |
| T2 | `LANGSTON_ARCHITECTURE.md` | N/A | No reviewer model, runtime, invocation, auth or read path changed. |
| T2 | `CLAUDE.md` / `CONDUCT.md` | N/A | No stable crew or conduct rule changed in this batch. |
| T2 | `_archive/CLAUDE_MD_RULE_HISTORY.md` | N/A | No `CLAUDE.md` rule was added or materially changed. |
| T2 | `DELETED_COMPONENTS_LOG.md` | N/A | The batch removed no component, route, module or type. |
| T2 | `MISTAKE_PATTERNS.md` | N/A | No `MISTAKE:` trailer was written and the weekly pass did not run. |
| T2 | `GOVERNANCE_EXCEPTIONS.md` | ✅ | Re-justified the declared-open row with the deployed R2prime window and close rule. |
| T2 | `ALERT_HANDLING_PROTOCOL.md` | N/A | Alert lifecycle rules did not change; this batch only follows existing event-wait handling. |
| T2 | `DELIVERY_BOARD_PROTOCOL.md` | N/A | Board columns, fields and ownership rules did not change. |
| T2 | `CLAUDE_CODE_FEATURE_WATCH.md` | N/A | The daily model/feature check did not run in this governance turn. |

### Dec 28 drill hole: a drill drop, NOT a vendor availability gap (2026-12-28, CC-C; Langston `1587165828489683025`)
During the KD-183 drill hold (Dec 28 14:44:58-14:49:29Z) xStock flush `85bcf0fa` (admitted 14:44:59.6, 166 frames, 66 bar writes of the 14:29 minute) was classed PERMANENT on `Query read timeout` and dropped (alert `cf5767b5`; `B_XSTOCK_INTAKE_SELF_RECOVERY_STEP7.md` §7, §7.5). Between 50 and 66 of the 104 stored 14:29 bars may miss up to their last 5 s, or be absent; which symbols cannot be recovered. **Any availability or completeness read that grades Dec 28 14:29Z must exclude that minute as a drill drop, not count it as vendor lateness.** The same applies to any later drill date: `KD183_DRILL/post.sh` lists the orphan admissions (admission with no completion) for each run, and that list is the exclusion set. R2/R2'' verdicts here are unaffected unless their window includes a drill minute.
