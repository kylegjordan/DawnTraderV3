# S-BUY-HOLD-TARGET-2: buy, hold to a target, ratchet or stop. Test and analysis plan, r2

- **Owner:** PM Claude. **Reviewer:** Langston (plan only). **Status:** r1 at `55b312437` reviewed by Langston: PROCEED WITH FOLDS (Discord 1587409508467220644). All his points are folded here; section 13 lists each one. No result has been computed. **Not started: waits for Kyle's word.**
- **Asked by Kyle**, Desktop chat, 2026-12-29 about 09:44Z: "I want you to be systematic about this, and you tell me when you're ready to run all of this... maybe run it by Langston... get him to comment on it and make suggestions. And then we run the test. And look at, a whole matrix of results." Also: "I don't want to apply our framework yet, but this is essentially a buy and hold strategy with a target and trailing exit ratcheting system applied."
- **Class:** exploratory (KD-216 preliminary form). It changes no trading number, code or setting. Nothing from it goes live without the full edge-finding method (KD-184).
- **Follows** S-HOLD-TO-TARGET-1 and S-XSTOCK-VALUE-REBOUND-1 (`1-system-manual/pm/reviews/2026-12-28_*.md`).

## 1. What was wrong with the first two, and what changes
| weakness | now |
|---|---|
| Kraken daily bars, with false prints and bars that never move | our own 1-minute bars, turned into 1-hour bars; stored 15m/60m bars are NOT used (#707 defect) |
| only 14 to 31 xStocks passed, on Kraken's own small traded volume | chosen on our own recorded bid and ask. On 2026-12-28 18:00 to 18:20Z, 343 of 471 xStocks had a median spread of 0.10% or less with at least $50 offered; crypto 97 of 281 |
| one flat cost guess | the measured spread per name and hour, plus our configured fees |
| results over 15 to 23 months, not the periods asked for | the last 90 days, daily; the last 15 weeks, weekly |
| the headline rested on 5 to 13 trades | every start day is run, plus 500 random picks, and the spread of outcomes is shown |

## 2. Questions
1. After costs, does holding a small basket to a 2, 5, 7 or 10% target make money over the last 90 days and 15 weeks, and at which stop?
2. Does a ratcheting stop after the target beat selling at the target?
3. Which names win and lose, and is there anything visible **before entry** that separates them, checked on data not used to find it?
4. Is crypto worth including now?

## 3. Data
- **Prices:** 1-minute bars, `xstock_spot_ohlc_1m` and `crypto_spot_ohlc_1m`. Hot tables hold November 1 on (crypto) and November 2 on (xStock); September and October come from the archive (xStock 509 MB, crypto 398 MB), and May to August xStock (about 0.63 GB) for section 7 only. All these archive files are marked `source-count-matched`. Crypto May to August (566 MB) is fetched only if crypto passes section 8. Downloaded to a laptop folder, never back into hot storage (KD-277). Row counts checked against `data_archive_manifest`.
- **Spreads, and who existed:** the archived quote snapshots of Wednesday to Friday September 9, 10 and 11 (xStock 563 MB, crypto 63 MB). Nothing after September 13 is used to choose names or to set a trade's cost. The spread is kept per name and hour, US session and off-session separately.
- **Cost check on the main cell only:** measured spread, twice the measured spread, and a flat 0.25% round trip.
- **What a price series is:** before any run, 200 bars per class are compared with the quotes of the same minutes. If bars are built from trades and not from the bid, half the name's spread is taken off a high before it is compared with a target.
- **Assumption, stated:** archived bars are the final version. xStock bars reach our tables 15 to 16 minutes late, so pick rules (c) and (d) read only bars that closed at least an hour before the buy. Targets and stops act on live quotes, which arrive in seconds, so they are not delayed.
- **Company figures:** the SEC filings already held, each used only from its filing date.
- **Window:** 90 days = 2026-09-30 to 2026-12-28. 15 weeks = Monday 2026-09-14 to Sunday 2026-12-27.

## 4. Who can be bought
- **The starting list is every name quoted in the September 9 to 11 snapshots,** not the names in today's tables. The sheet prints how many of them are gone today.
- **Fixed on 2026-09-13 from data before it, and never added to:** 50 xStocks and 50 coins, by lowest median spread among names with a median daily range of at least 1% (xStock) or 2% (crypto), quoted on at least 95% of open hours, at least $500 offered at the ask (median). A daily check can only block a NEW buy, when the last closed day's spread is over three times its September level. Funds are allowed and labelled.
- Names delisted during the window stay in and are closed at their last price.
- A bar that jumps more than 25% and comes back within the hour is a false print and is dropped; the count is reported.

## 5. The two accounts
| | A | B |
|---|---|---|
| slots | 5 | 20 |
| size of each buy | $45 fixed (asked: $40 to $50) | $40 fixed |
| starting money | $225 | $800 |
- Fixed size, no compounding, so each line can be checked by hand. If losses leave less than a full buy, the slot stays empty. Account A is fully invested from the first day, so its first loss costs it a slot until a win makes it up: slots in use are printed for every day.
- One position per name. No waiting time after a loss in the main cell; a 7-day wait is a variation. A free slot is filled at the next allowed hour's open.
- xStocks only, crypto only, and a mix, each shown separately.
- **Buys and sells:** at the ask and the bid. Target sales rest at the target price as maker orders and fill only if the bid trades through it by 0.05%. Stop sales are market orders at the next bar's open, so a gap costs what the gap cost. If one hourly bar touches both, the 1-minute bars decide the order; the stop counts only when both fall in the same minute. Up to an hour of further fall after a stop is charged, on purpose.
- **When xStocks can trade:** the live system refuses an xStock price older than 15 seconds, and most names go quieter than that outside US hours. So the main results buy and sell at target only in the US regular session (from the shared market-hours code). A second view allows the whole 24/5 week, and the difference is printed. Stops follow the same two views.
- $45 against at least $500 on offer: no partial fills are modelled.
- **Fees (our own settings):** crypto 0.80% market, 0.40% resting; xStock 0.10% market, resting rebate ignored. **Targets are after fees and spread.** Stops are measured from the entry price.

## 6. The matrix
- **Target:** 2, 5, 7, 10% (15% kept as a reference column), and **no target: hold to the end** inside the same slots, so it shows whether the target adds anything or only cuts winners short.
- **Stop:** none, 20, 30, 40, 50%. **= 20 cells** per account and class, plus five for no target.
- **Exit at target:** sell everything; or ratchet: the stop moves to the target and trails 2% or 4% under the highest hourly close, never lower. Same entries in both arms. (Ours is switched off today and capped at 4 hours; that is a build question, not part of this test.)
- **Pick for a free slot:** (a) random, 500 seeds, the baseline; (b) cheap on price to earnings and price to sales, xStock only; (c) down at least 10% from its 20-day high and up at least 3% from its 5-day low, both measured on bars closed before the buy; (d) b and c together.
- **Named in advance as the main cell:** xStock, account A, target 5%, stop 20%, random pick, sell at target. Everything else is a variation and the total number tried is printed on the first sheet.

**The headline of every cell is the total, with open trades valued at today's bid.** Closed trades alone are a sub-line, because this method books its winners and keeps its losers.
**Reported for every cell:** profit in dollars and percent after fees, split into closed trades and open trades at today's bid; share of days and weeks that made money; worst fall; trades, win rate, average win and loss, days held; slots in use over time; the price move the target needs before costs; number still open at the end and their loss. For random picks: the median and the 5th to 95th percentile.
**Weekly has two views:** one account running through all 15 weeks (positions carry over), and 15 fresh starts, one each Monday, each followed to today.
**Compared with:** the same names held equally; SPYx; BTC; cash.

## 7. Winners and losers
- **Per name:** all 100 alone, buy, hold to target, buy again next day: trades, hit rate, days to target, deepest fall on the way, profit after fees, at each target.
- **Five traits named now and tested:** (1) median daily range; (2) fall from the 60-day high; (3) 20-day direction; (4) how closely it follows SPYx (BTC for coins); (5) price to sales, xStock only.
- **Described, never called tested:** steadiness of range, 5- and 60-day direction, distance from the 50-day average, spread, price to earnings, profit margin, sales growth, sector, days to the next filing, hour and weekday.
- **Find on one period, test on another:** traits are looked for on 2026-05-01 to 2026-09-13 and then checked, unchanged, on the 15 weeks. Both use our own 1-minute bars, never Kraken's daily bars. The shuffle moves each trait's values between names and keeps every name's own results whole, because the names move together. A trait counts only if it points the same way in both periods and beats 99% of 10,000 shuffles (95% corrected for five tests).
- **Said on the sheet:** the check period is the same 15 weeks as the matrix, and a trait that fails may belong to one kind of market.
- **More of the winners:** any trait that survives is applied to all xStocks, giving a list marked "not a buy list". No surviving trait, no sheet.

## 8. Crypto gate
Run the main cell and the 2% column on crypto first. Continue with crypto only if the median account is above zero over the 90 days AND in both halves of it. If not, crypto gets one sheet with that result and the rest is xStocks only. The crypto main cell is on the first sheet either way.

## 9. How the answer will be read
Only the main cell can earn the word, and only with the random pick. **First test:** it beats holding the same names equally by at least 2 points over the 90 days, and is ahead in both halves. **Then all of:** median above zero after costs in both accounts; the worst fall no deeper than 15% of the account; neighbouring cells agree; still above zero at twice the measured spread. The share of fresh weekly starts above zero is described, not tested: 15 overlapping starts in one market are not 15 trials. Anything less is reported as it is, with the reason. **Limits to print on the first sheet:** one 15-week market, mostly the same names moving together, so the weeks are not independent; paper fills; many settings tried, so the best cell is flattered.

## 10. Checks before Kyle sees it
Ten trades re-derived by hand from raw bars, including a stop that gapped, a target that came close and did not fill, and a bar that touched both; the sum of trade profits equals the account change in every cell; a second script, written from this plan by another session that has not seen the first, reproduces the main cell; a price series with a known answer passes; workbook recalculated with no formula errors.

## 11. The workbook
Summary and limits · settings (fees, sizes, with formulas driven from them) · matrix A · matrix B · daily 90 days · weekly 15 weeks · fresh weekly starts · target against ratchet · every trade of the main cells · per name · winners and losers · trait check · crypto gate.

## 12. Size of the run
Downloads to a laptop folder: about 2.2 GB from the archive (bars 1.54 GB, quotes 0.63 GB), plus November and December bars for the chosen names only. Nothing goes back into hot storage. Kyle is told the size before it starts. No heavy read on staging 14:30 to 15:30Z.

## 13. What the review changed
| point | where |
|---|---|
| F1 names taken from a September source | 3, 4 |
| F2 headline includes open trades | 6 |
| F3 xStock hours | 5 (both views; the regular session is the main one) |
| F4 a "no target" row | 6 |
| F5 spread days before September 13, cost check | 3 |
| F6 both-touched bars settled by the minute | 5 |
| F7 what a bar's high means | 3 |
| F8 five traits named, shuffle by name, 10,000 shuffles | 7 |
| F9 beat holding the names; a limit on the worst fall | 9 |
| F10 no waiting time in the main cell | 5 |
| F11 hand checks, second script by another session | 10 |
| picks (b) and (d) cannot earn "promising" | 9 |
**One correction to the review:** it says no crypto 1-minute bars exist before September and drops crypto from the trait step. The archive holds May to August (566 MB, `source-count-matched`, read 2026-12-29 10:00Z), so crypto keeps the trait step on our own bars if it passes section 8.
**Checked at his request:** `xstock_fill_safety.active_fill_max_age_ms` is 15000 today (read 2026-12-29 10:00Z). How many names go quieter than that off-session is his recorded baseline, not measured again; the snapshots in section 3 will show it.
