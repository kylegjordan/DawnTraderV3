# Holiday note: Christmas (Fri 2026-12-25) and New Year (Fri 2027-01-01)

One-off preparation under **KD-262** (Kyle, 2026-12-23). `B-XSTOCK-HOLIDAY-CALENDAR` (row 166b1, KD-122) stays where it is in the sprint. This note changes no trading rule.

**Why it is needed.** The system knows the weekend but not holidays (`market-hours.ts:79` `isInXstockWeekendClose`, serving `bf656884c`). On a closed weekday it expects xStock prices and raises alarms when none arrive.

## When xStocks go quiet (UTC)
| from | to | basis |
|---|---|---|
| Thu Dec 24 18:00 (early close, 13:00 ET): thin and wide; last prices about 22:15 | Mon Dec 28 01:00 | NYSE calendar; Nov 27 2026 early close, prices stopped 22:15:19Z (Discord 1576006399723307240) |
| Fri Jan 1 about 01:15 | Mon Jan 4 01:00 | NYSE calendar; Thanksgiving, last data about 01:18Z Nov 26 (alert 186e8711) |

Dec 31 is not listed as a holiday or early close. Kraken's page says US xStocks do not trade on US holidays; it gives no early-close times. It lists ten names as 24/7 (TSLA, QQQ, SPY, NVDA, CRCL, AAPL, HOOD, MSTR, GLD, GOOGL) and does not say what happens to them on a holiday; our feed showed no genuine updates in the measured Thanksgiving wave (1575531028192436256). Crypto trades normally: four crypto paper trades opened on Thanksgiving.

## What will happen if nothing is done
Alert-file counts, rows merged by id, by `triggers_at`:
| when | what | Thanksgiving count |
|---|---|---|
| Thu Dec 24, 18:20-21:00Z | VTS "exit decisions unavailable", after the early close (`no-trigger-vts-*`) | 350 on Nov 27 |
| Fri Dec 25 and Jan 1, about 14:55Z | the same, one per open VTS xStock trade, all at once | 450 in the 14:50 slot; 505 trades open now |
| whole closure | paper "exit checks skipped" (`price-skip-paper-*`) | 94 rows, 17 symbols; 12 xStock paper positions open now |
| whole closure | one critical `xstock-equity-feed-stall`, with reconnects about every 5 minutes | 330 reconnects, 1 alert row |

**The repeat is the larger problem.** An unresolved warning is posted again after 6 h, then 12 h, then every 24 h, and names Kyle from the second repeat (`system-alerts.ts` `RESURFACE_TTL_MS`, `computeResurfaceStale`). These alarms clear only when prices return, which is Monday. Thanksgiving had a trading day after it; these two do not.
**No existing setting stops the VTS flood.** `venue_quiet.thin_ticking_min` = 0 would hold the paper rows, but a held VTS trade still pages after 30 minutes (`vts-rail-reporting.ts` `MEMBER_ESCALATE_AFTER_MS`).

**Engine freezes are also expected (ANALYST c29ef2960 §3, Langston 1585644710662504592).** Every alert write saves the whole 11 MB alert file and blocks the engine, so a burst freezes it for 10 to 90 s or more. Windows (UTC): Dec 24 18:05-18:50; Dec 25 and Jan 1 14:53-15:00; Dec 28 and Jan 4 about 01:00-01:40 and 14:44-14:48. The Discord hold does not prevent them. A freeze outside these windows, or without a burst of new rows, marks or resolves in that minute, is real.

## What is a real alarm on these days (act on it)
- Crypto prices also stop. **Crypto is the control.**
- Database, server, disk, bridge, kill-switch or loss-limit alarms.
- An xStock trade that OPENS or CLOSES on a price during the closure.
- xStock prices still missing at 01:45Z on a reopening day (Mon Dec 28, Mon Jan 4), the end of the stall-read window in the table below. Quote sizes are judged at 03:00Z.

## What is not (do not chase, restart or announce it)
The four rows in the table, inside their windows, while crypto is still updating. Do not ack them: an ack blocks the next alarm with the same key.

## Rules for the crew
1. No xStock drill, live-price read or graded observation from Thu Dec 24 18:00Z to Mon Dec 28 14:45Z, or from Fri Jan 1 01:00Z to Mon Jan 4 14:45Z. **Exception (PM, Dec 23 15:27Z):** the registered KD-183 drill on Mon Dec 28 and Mon Jan 4, 14:35 to 15:25Z, preflight included. It waives this calendar rule only: every drill gate, the NO-GO volume test included, still applies, and rule 2 still binds the result. **Clearing reads are allowed (PM, Dec 26 20:08Z, on Langston 1586475446978084927):** this rule bars drills, studies, calibration and graded reads. It does not bar the checks this note itself assigns for the reopening on Dec 28 and Jan 4: the returning-price read from 01:25Z, Langston's 02:00Z backup, the 03:00Z quote-size read and the hourly watch. Their results close or raise alarms only and are never used as evidence for a batch.
2. Any study, calibration read or observation window that covers those hours says so beside its result.
3. About 87 open VTS xStock trades (ANALYST re-count Dec 23, was 91; some close at stops or targets first) reach their 7-day limit between Dec 24 22:00Z and Dec 26 01:00Z and close with no price. Each is archived and kept out of outcomes; count them, do not treat them as losses. Their `vts-unpriced-close-` warnings (xStock only) are held too (PM 1585332173102260487).

## Owners and times
| item | owner | by |
|---|---|---|
| temporary hold on Discord delivery of the listed alarm families only; alarms still recorded; on and off times fixed; Langston clears it first | Infra Claude | INSTALLED Dec 23 17:10:48Z (INFRA 1585347741431763067), on Thu Dec 24 18:00Z; feed families off Mon Dec 28 01:45Z, VTS families off 15:30Z (same times Jan 4) |
| confirm the families, windows and the time-limit trades | ANALYST Claude | DONE Dec 23 16:22Z (1585331675406016663): families unchanged in both release candidates; prices return at 01:15Z as measured, so missing at 01:45Z is a real alarm. Quote SIZES are judged at 03:00Z, not 01:45Z: last week's reopening still had 41 quotes without sizes in its second hour (Langston 1586435506076516425; alert ecb1f338, no ack). The 03:00Z sizes read is PM's own timer, 03:04Z Dec 28 (35a09bab, ends if PM's session closes); if it did not run, the 04:17Z hourly guard does it |
| close the `xstock-equity-feed-stall` row on measured returning prices (at least 150 symbols a minute for 10 straight minutes, crypto alive); an open row blocks a new stall alarm. The clock only permits the read: if the prices do not meet that test, the row stays open and that is the alarm | ANALYST Claude, Langston backup 02:00Z | Mon Dec 28 and Mon Jan 4, 01:25Z to 01:45Z |
| resolve the held `vts-unpriced-close-` rows, each against its `time_stop_unpriced` archive row (all 22 past rows were resolved by hand; left open they all arrive when the hold ends) | ANALYST Claude | Mon Dec 28 and Mon Jan 4, 01:45Z to 14:30Z; fresh count Dec 31. About 101 rows, not 87: build the list from alert keys, `_twin` ones included (AMENDED 2026-12-28T01:30:23Z, 1586918981195927575: a twin never writes an archive row, so it is resolved on its `vts_open_trades` row instead: closed; `closed_at` 0 to 5 s after the alert `triggers_at` and inside the closure; `closed_at` minus `opened_at` = 7 days plus 0 to 300 s; columns per Langston 1586921946241564836). **Jan 4: re-measure the 0-5 s and 300 s bands on that population, do not inherit them, and strip the carriage return the evidence strings carried after `triggers_at` (Langston 1586927169358270469).** Dec 28 result: 70 of 70 resolved and read back 01:51Z (ANALYST 1586924584504926209; PM count agrees); resolve only, never ack; read each row back. Five scheduled staging alerts carry it, keys `kd262-holiday:` (Dec 28 01:25Z sweep, 02:00Z Langston backup, Dec 31 10:00Z recount, Jan 4 01:25Z and 02:00Z; ANALYST 1585348740665966594). No stall row and an empty list are the good case |
| remove the hold and prove alarms deliver again | Infra Claude | Mon Dec 28, after 15:30Z (after the drill hour); same for Mon Jan 4. **Dec 28: off at 15:30Z, nothing held since 15:02:14Z, an ordinary alert delivered 15:32Z; the drop-in stays installed and inactive for the New Year hold (Dec 31 21:00Z). Proof on a held family pending, INFRA, to 17:37Z.** |
| the same for New Year | Infra Claude | on by Thu Dec 31 21:00Z, off Mon Jan 4 |
| watch: crypto alive, no real alarm hidden | PM Claude | hourly, and at 18:30Z Dec 24, 15:00Z Dec 25, 15:00Z Jan 1 |
| watch, by hand in the alert file while the hold is on: new crypto `no-trigger-vts-` rows (the hold cannot tell crypto from xStock in this family; of 2,036 past rows, 263 carry a crypto trade id, 1,260 xStock and 513 none, the last of those on Oct 16; class by trade id, never by symbol, because 8 symbols trade in both classes; Langston 1585629520352907297, 2026-12-24) and whether `/var/log/dawntrader/kd262-alert-hold.tripped` exists on staging (written when an alarm tick runs past 5 min; the hold is then off and held alarms deliver) | PM Claude | every hourly check inside a hold window |
