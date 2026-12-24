# B-XSTOCK-SCAN-STALLS (KD-266) — OPTIONS PAPER: THE COST OF BURSTS OF ALERT WRITES

> Plan item P-5 of `B_XSTOCK_SCAN_STALLS_PRE_AUDIT.md`. Owner CC-C. Goes to Kyle through PM. **Paper only: no code before row 124b's code lands (KD-266).**
> Draft r1, 2026-12-24. **The F1 result (the Dec 24 early close, read at 19:15Z) is entered in §2 before this goes to PM.**

## 1. What happens, in plain terms

The system keeps one alert file. Every time anything adds, clears, acknowledges or updates an alert, the whole file is read, changed and saved again, under a lock so that two writers can never corrupt it. That was built for safety, not speed, and for a long time it did not matter.

It matters when many writes arrive at once. On a US market holiday or early close, every open xStock VTS trade loses its price at the same moment, and each one writes its own alert row. When the market reopens, each row is cleared, again one at a time. Each write now takes about a quarter of a second, because the file holds 5,769 alerts (11.2 MB). Two hundred writes in a row hold the engine for close to a minute, and during that time every timer waits, including crypto exit checks. In November this happened on Thanksgiving and the following days, with stalls of 20 to 91 seconds. Nothing was lost that we know of, but it is a real gap: an exit check that should have run did not run until the stall ended.

The cost grows with the file: about 0.14 s per write in November (3,754 rows), 0.27 s today (5,764 rows). So the same burst gets slower every month.

## 2. What tonight's test showed

**The prediction held.** At tonight's early close (18:00Z) the xStock trades went quiet together, and from 18:25Z the system wrote 665 alert operations in 70 minutes: 284 new alerts, 291 escalation lines, 44 marks and 46 clears. The two largest bursts (253 operations at 18:25Z, 110 at 18:30Z) froze the engine's clock for **69 seconds** and **58 seconds**. While the clock is frozen every timer waits, including crypto exit checks. Before tonight, the worst freeze since December 1 was under 3 seconds. Smaller freezes of 10-20 seconds followed at 18:35-18:37Z.

What we pre-registered: a burst of at least 100 operations with a freeze of at least 10 seconds within two minutes of it. Both big bursts met that, and none of the 12 bursts of 10+ operations passed without a freeze. **So the forecast was not refuted.**

**One thing is still open, and Langston rules on it.** The second burst (110 new alerts) roughly matches what the alert-file saves are expected to cost. The first burst does not: it was mostly escalation lines with only 6 new alerts, and its 78-second freeze is far bigger than its estimated save cost (about 1.4 seconds). The database also reported long connection waits at the same time. So the save cost explains part of tonight's freeze, not necessarily all of it. That affects how much options A and B below would fix. It does not change the recommendation, but it is why the freeze must be re-measured after the fix.

Evidence: grader output `Batch Completion/B_XSTOCK_SCAN_STALLS_EVIDENCE/F1_GRADE_2026-12-24.txt` (grader sha256 `f50c4bfd`, process start 2026-12-07T08:39:34Z, restart count 730, build `bf656884c`), and every clock-drift line over 1 second in the window, `F1_DRIFT_GE1S_2026-12-24.txt`.

## 3. The options

| option | what it changes | what it fixes | what it does not fix |
|---|---|---|---|
| **A. Batch each family's writes** | The VTS rail, the venue-quiet sweep and the active engine's mark-ceiling row write their whole pass in one read-and-save, instead of one per trade | The largest bursts we have seen (holiday mints and clears) | Any other writer that bursts later; the per-write cost still grows with the file |
| **B. Make one write cheap** | The store stops re-saving its whole history on every write: resolved alerts move out of the live file, or the store becomes append-only with an index | Every burst, from any writer, now and later, because the narrowest point every writer passes through is the save itself | Nothing by itself — but a very large burst is still many small writes |
| **C. A US holiday calendar** (`#392`, parked by Kyle 2026-09-03) | The system knows the market is shut, so the trades do not go quiet all at once | Holiday bursts only | Any other burst; it also changes how VTS trades behave on holidays, which is a separate decision |
| **D. Pause between writes** | Each write yields to the clock | Shorter individual stalls | The total time is the same; the engine still spends it |

**Clearing matters as much as creating.** Clearing N alerts is N whole-file saves today, because every clear goes through the same save. A fix placed only where alerts are created misses half the burst. That is why B sits at the save itself.

## 4. Recommendation

**A and B together.** B fixes the class: any burst from any writer stops costing a whole-file save per row. A removes the largest known bursts at their source, so B is not carrying hundreds of writes on a holiday. **C stays your parked decision:** this paper adds one new fact to it — the cost of not knowing holidays is no longer only alert noise, it is engine stalls — but A and B fix the stall without it. D is not recommended.

**Order:** after row 124b's code lands (KD-266), as this batch's Step 3. B first (it covers every writer), then A.

## 5. What we need from you

1. Approve A + B as this batch's fix, or choose otherwise.
2. Whether the new cost changes your `#392` decision (leave it parked is a fine answer; A + B do not depend on it).

## 6. Evidence

`B_XSTOCK_SCAN_STALLS_PRE_AUDIT.md` §2.1-§2.7 (mechanism, replays, provenance), §3 (pre-registered forecast and grade), plan items P-3 and P-5; grader `scripts/kd266/f1-grade.py`.
