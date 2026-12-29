# S-BUY-HOLD-TARGET-2, addition: conditions at the moment of each buy (KD-292)

**Fixed 2026-12-29 before any result was read.** Exploratory; changes no trading number.

- **Buys:** each of the 50 xStocks at each US-session hour it traded. Find: Jul 1 to Aug 28. Check: Sep 14 to Dec 14.
- **Result of a buy:** 5% target after costs, 20% stop, sell at target; if still open after 14 calendar days, its value then (bid, fee off). 28 days is shown beside it, not used to decide.
- **Nine conditions, all known at the buy:** (1) SPYx since yesterday's close; (2) SPYx over 5 days; (3) SPYx over 20 days; (4) SPYx mean daily range, last 10 days; (5) share of the 50 names above their 20-day average at yesterday's close; (6) the name since yesterday's close; (7) the name over 5 days; (8) first hour of the session against the rest; (9) a quarterly report filed within the next 14 days (a stand-in for earnings; companies only).
- **Strength:** rank correlation between condition and result across buys. **Luck check:** slide the results against the conditions by whole days (every possible slide), which keeps names moving together and days following days; for (8), shuffle the hours inside each day, 2,000 times.
- **Counts as found only if** the direction is the same in both periods and it beats 95% of slides in each. With nine conditions, chance alone would give about 0.1 such finds or fewer.
- **If one passes:** run the 500 accounts with it as a filter over the last 90 days, cut-off taken from the find period.
- **Regime:** our own record (regime on VTS trades opened that hour) has only about 200 name-hours in July and August, so it is shown for the check period in two halves and cannot count as found.
- **Limits known now:** about 4 separate 14-day blocks in find and 6 in check; one market stretch.
