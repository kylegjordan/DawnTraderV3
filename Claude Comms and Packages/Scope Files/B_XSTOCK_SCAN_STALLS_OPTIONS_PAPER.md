# B-XSTOCK-SCAN-STALLS (KD-266) — OPTIONS PAPER: THE COST OF BURSTS OF ALERT WRITES

> Plan item P-5 of `B_XSTOCK_SCAN_STALLS_PRE_AUDIT.md`. Owner CC-C. Goes to Kyle through PM. **Paper only: no code before row 124b's code lands (KD-266).**
> Draft r1, 2026-12-24. **The F1 result (the Dec 24 early close, read at 19:15Z) is entered in §2 before this goes to PM.**

## 1. What happens, in plain terms

The system keeps one alert file. Every time anything adds, clears, acknowledges or updates an alert, the whole file is read, changed and saved again, under a lock so that two writers can never corrupt it. That was built for safety, not speed, and for a long time it did not matter.

It matters when many writes arrive at once. On a US market holiday or early close, every open xStock VTS trade loses its price at the same moment, and each one writes its own alert row. When the market reopens, each row is cleared, again one at a time. Each write now takes about a quarter of a second, because the file holds over 6,000 alerts (6,094 and 11.6 MB on the evening of Dec 24). Two hundred writes in a row hold the engine for close to a minute, and during that time every timer waits, including crypto exit checks. In November this happened on Thanksgiving and the following days, with stalls of 20 to 91 seconds. In November nothing was lost that we know of. Tonight (Dec 24) up to 23 crypto price-ticker records were discarded, not retried, when the freeze ended (alert `0b1e0b1d`). Separately, during the frozen minute the crypto ticker snapshot captured 11 rows instead of the usual 234 to 371, so about 56 seconds of crypto prices were never sampled at all. Either way it is a real gap: an exit check that should have run did not run until the stall ended.

The cost grows with the file: about 0.14 s per write in November (3,754 rows), 0.27 s on Dec 24 (5,764 rows, the reading taken earlier that day). So the same burst gets slower every month.

## 2. What tonight's test showed

**The prediction held.** At tonight's early close (18:00Z) the xStock trades went quiet together, and from 18:25Z the system wrote 665 alert operations in 70 minutes. The two largest bursts (253 operations at 18:25Z, 110 at 18:30Z) froze the engine's clock for about **78 seconds** and **60 seconds** in total (the longest single stall within each was 69 and 58 seconds). While the clock is frozen every timer waits, including crypto exit checks. Before tonight, the longest single stall since December 1 was under 3 seconds.

What we pre-registered: a burst of at least 100 operations with a freeze of at least 10 seconds within two minutes of it. Both big bursts met that. **So the forecast was not refuted** (Langston re-derived the grader's identity and the grade himself).

**What caused each big freeze.** Every alert write rewrites the whole alert file, which held about 6,100 alerts (11.6 MB) that evening (6,094 at the evening reading in §1), and the engine waits while it does. The first burst was mostly xStock trades being added, one by one, to the standing record "VTS xStock exits waiting on wide or quiet books". That record was created at the burst's first millisecond and by 20:40Z held about 200 different trades. Each addition reads and rewrites the whole file. The grader logged those additions but priced them at zero (it costs only new alerts, marks and clears), so its first estimate (1.4 seconds) was wrong. The VTS rail's own once-a-minute counters show 242 additions and 5 new alerts between 18:24:41Z and 18:27:02Z. Langston timed one addition separately on staging, against tonight's file: about 0.3 seconds, made of two whole-file reads (0.09 seconds each), building the new file (0.06) and saving it (0.05). That predicts about 74 seconds for 242 additions and 5 new alerts, against 78.3 seconds observed, leaving about 4.2 seconds (5.4% of the observed time) unaccounted for. (Per crossing, that is about 0.32 seconds observed against 0.30 seconds timed; the same comparison per unit, not a second measurement.) Because the grader priced additions at zero, the only grade it could print for this burst was a pass, so that pass meant nothing. 50 of those additions were for trades already on the record (242 additions, 192 different trades), so they rewrote the whole file to change nothing but a counter.

The second burst was the same thing in reverse. Between 18:28:04Z and 18:31:03Z the counters show 107 trades leaving the standing record because their reason changed, and each one then raising its own alert (the sweep itself escalated none). Each of those is two reads and two saves, about 0.41 seconds by the same separate timing, so about 45.5 seconds predicted for 110 departures against 59.7 seconds observed, leaving about 14.2 seconds (23.8% of the observed time) unaccounted for. 110 trades left the record in that window, matching the grader's 110 new alerts; 107 of them through a reason change, the other 3 through the sweep's own clean-up. **So both freezes are mostly explained by whole-file reads and saves.** The grader counted the first burst's 242 additions but priced them at zero. It counted and priced the second burst's 110 new alerts, but not the extra whole-file save each departure from the standing record also made.

**The database waits came after the freeze, not before it.** The database connection log's five-minute window before the first burst (18:19:32Z to 18:24:32Z) shows 24 waits over 1 second, the longest 1.26 seconds (the single minute just before the burst peaked at 0.25 seconds). Then there is a missing entry for the frozen minute, and one wait of 69 seconds at 18:28:00Z: a connection that was parked for the length of the freeze. That one wait was a result of the freeze, not a cause. The hard timeouts mostly cluster the same way: the application log has 13 query or connect timeouts stamped in the single second the clock resumed (18:31:01Z), and the connection pool counted 24 timed-out requests at 18:31:02Z. Not all of them sit there: 10 slow-query timeouts fired mid-freeze at 18:25:50Z, another connect timeout came at 18:35:17Z, and the pool counted one more at 18:36:02Z (a 13.5-second wait). Waits over 1 second also appear later in the evening (most minutes from 20:30Z to 20:55Z, longest 3.7 seconds) with no burst anywhere near them. So the freeze explains the 69-second wait and the cluster at 18:31:01Z, but not every database wait tonight; the later ones are a separate question for the database-wait alert, not this batch.

**What this changes for the options below:** the cost is in *reading* the whole file as well as *saving* it, and the read is the larger part (in a timed test on staging, about 0.18 of the 0.3 seconds an addition takes). Even an alert that turns out to be a duplicate, and saves nothing, reads the whole file. A fix that makes only the save cheaper would still leave about 60% of the cost. Option B must make the read cheap too, and option A should skip an addition for a trade already on the record.

**What does not count as evidence.** The ten smaller bursts all start a few seconds after each minute, when a once-a-minute sweep runs, and so do the small freezes. Two once-a-minute jobs line up by construction, so those ten prove nothing either way. One small burst (18:54Z) scored "does not fit" because it logged less freeze than estimated. The clock only logs an overrun above 0.1 seconds per tick, so a few writes spread across ticks log little or nothing. That was predicted before the test, and it is not a refutation. The grader's span-against-freeze cross-check is for reference only: the span is timed by the same frozen clock, so it agrees by construction. **The small freezes are still covered by the fix.** Freezes of 1 to 5 seconds kept landing a few seconds after each minute through the evening (19:22Z: 5.2 seconds). They line up with the once-a-minute sweep's alert writes, though lining up is not proof. They cannot test the forecast, but option B covers them, because it makes every write cheap whichever job makes it.

Evidence: grader output `Batch Completion/B_XSTOCK_SCAN_STALLS_EVIDENCE/F1_GRADE_2026-12-24.txt` (grader sha256 `f50c4bfd`, process start 2026-12-07T08:39:34Z, restart count 730, build `bf656884c`), every clock-drift line over 1 second in the window, `F1_DRIFT_GE1S_2026-12-24.txt`, and the VTS rail sweep counters 18:24-18:33Z, `F1_RAIL_SWEEP_2026-12-24.txt`.

## 3. The options

| option | what it changes | what it fixes | what it does not fix |
|---|---|---|---|
| **A. Batch each family's writes** | The VTS rail, the venue-quiet sweep and the active engine's mark-ceiling row write their whole pass in one read-and-save, instead of one per trade. For the VTS rail this must cover trades joining and leaving the standing record, not only new alerts and clears | The largest bursts we have seen (holiday mints and clears) | Any other writer that bursts later; the per-write cost still grows with the file |
| **B. Make one write cheap** | The store stops re-reading and re-saving its whole history on every write (today even a duplicate that saves nothing reads the whole file): resolved alerts move out of the live file, or the store becomes append-only with an index | Every burst, from any writer, now and later, because the narrowest point every writer passes through is the store's whole-file read and save | Nothing by itself — but a very large burst is still many small writes |
| **C. A US holiday calendar** (`#392`, parked by Kyle 2026-09-03) | The system knows the market is shut, so the trades do not go quiet all at once | Holiday bursts only | Any other burst; it also changes how VTS trades behave on holidays, which is a separate decision |
| **D. Pause between writes** | Each write yields to the clock | Shorter individual stalls | The total time is the same; the engine still spends it |

**Clearing matters as much as creating.** Clearing N alerts is N whole-file saves today, because every clear goes through the same save. A fix placed only where alerts are created misses half the burst. That is why B sits at the store itself, covering the read as well as the save.

## 4. Recommendation

**A and B together.** B fixes the class: any burst from any writer stops costing a whole-file read and save per row. A removes the largest known bursts at their source, so B is not carrying hundreds of writes on a holiday. **C stays your parked decision:** this paper adds one new fact to it — the cost of not knowing holidays is no longer only alert noise, it is engine stalls — but A and B fix the stall without it. D is not recommended.

**Order:** after row 124b's code lands (KD-266), as this batch's Step 3. B first (it covers every writer), then A.

## 5. What we need from you

1. Approve A + B as this batch's fix, or choose otherwise.
2. Whether the new cost changes your `#392` decision (leave it parked is a fine answer; A + B do not depend on it).

## 6. Evidence

`B_XSTOCK_SCAN_STALLS_PRE_AUDIT.md` §2.1-§2.7 (mechanism, replays, provenance), §3 (pre-registered forecast and grade), plan items P-3 and P-5; grader `scripts/kd266/f1-grade.py`.
