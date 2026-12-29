# S-BUY-HOLD-TARGET-2: buy, hold to a target, ratchet or stop. Test and analysis plan, r1

- **Owner:** PM Claude. **Reviewer:** Langston (plan only). **Status:** plan; no result has been computed for it.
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
- **Prices:** 1-minute bars, `xstock_spot_ohlc_1m` and `crypto_spot_ohlc_1m`. Hot from early November; September and October from the archive (about 0.9 GB), May to August xStock (about 0.6 GB) for section 7 only. Downloaded to a laptop folder, never back into hot storage (KD-277). Row counts checked against `data_archive_manifest`.
- **Spreads:** the ticker snapshots, one 20-minute sample per hour of day over ten sampled days per name, never a whole-table read. Earlier months use the same name's sampled spread; stated as an assumption.
- **Company figures:** the SEC filings already held, each used only from its filing date.
- **Window:** 90 days = 2026-09-30 to 2026-12-28. 15 weeks = Monday 2026-09-15 week to the week ending 2026-12-28.

## 4. Who can be bought
- **Fixed on 2026-09-14 from data before it,** then rechecked daily: 50 xStocks and 50 coins, by lowest median spread among names with a median daily range of at least 1% (xStock) or 2% (crypto), quoted on at least 95% of open hours, at least $500 offered at the ask. Funds are allowed and labelled.
- Names delisted during the window stay in and are closed at their last price.
- A bar that jumps more than 25% and comes back within the hour is a false print and is dropped; the count is reported.

## 5. The two accounts
| | A | B |
|---|---|---|
| slots | 5 | 20 |
| size of each buy | $45 fixed (asked: $40 to $50) | $40 fixed |
| starting money | $225 | $800 |
- Fixed size, no compounding, so each line can be checked by hand. If losses leave less than a full buy, the slot stays empty.
- One position per name. A name sold at a loss waits 7 days. A free slot is filled at the next hour's open.
- xStocks only, crypto only, and a mix, each shown separately.
- **Buys and sells:** at the ask and the bid. Target sales rest at the target price as maker orders and fill only if the bid trades through it by 0.05%. Stop sales are market orders at the next bar's open, so a gap costs what the gap cost. If one bar touches both, the stop counts.
- **Fees (our own settings):** crypto 0.80% market, 0.40% resting; xStock 0.10% market, resting rebate ignored. **Targets are after fees and spread.** Stops are measured from the entry price.

## 6. The matrix
- **Target:** 2, 5, 7, 10% (15% kept as a reference column).
- **Stop:** none, 20, 30, 40, 50%. **= 20 cells** per account and class.
- **Exit at target:** sell everything; or ratchet: the stop moves to the target and trails 2% or 4% under the highest hourly close, never lower. Same entries in both arms. (Ours is switched off today and capped at 4 hours; that is a build question, not part of this test.)
- **Pick for a free slot:** (a) random, 500 seeds, the baseline; (b) cheap on price to earnings and price to sales, xStock only; (c) down at least 10% from its 20-day high and up at least 3% from its 5-day low; (d) b and c together.
- **Named in advance as the main cell:** xStock, account A, target 5%, stop 20%, random pick, sell at target. Everything else is a variation and the total number tried is printed on the first sheet.

**Reported for every cell:** profit in dollars and percent after fees, split into closed trades and open trades at today's bid; share of days and weeks that made money; worst fall; trades, win rate, average win and loss, days held; money tied up; number still open at the end and their loss. For random picks: the median and the 5th to 95th percentile.
**Weekly has two views:** one account running through all 15 weeks (positions carry over), and 15 fresh starts, one each Monday, each followed to today.
**Compared with:** the same names held equally; SPYx; BTC; cash.

## 7. Winners and losers
- **Per name:** all 100 alone, buy, hold to target, buy again next day: trades, hit rate, days to target, deepest fall on the way, profit after fees, at each target.
- **Traits, all known at entry:** daily range; steadiness of range; fall from 20- and 60-day high; 5-, 20- and 60-day direction; distance from 50-day average; spread; how closely it follows SPYx or BTC; price to earnings, price to sales, profit margin, sales growth; sector; days to the next filing; hour and weekday.
- **Find on one period, test on another:** traits are looked for on 2026-05-01 to 2026-09-14 (xStock 1-minute; crypto from the Kraken daily bars already held) and then checked, unchanged, on the 15 weeks. A trait counts only if it points the same way in both and beats 95% of 1,000 shuffles, after correcting for the number of traits tried.
- **More of the winners:** any trait that survives is applied to all 471 xStocks, giving a list, not a result.

## 8. Crypto gate
Run the main cell and the 2% column on crypto first. Continue with crypto only if the median account is above zero over the 90 days AND in both halves of it. If not, crypto gets one sheet with that result and the rest is xStocks only.

## 9. How the answer will be read
"Promising" needs all of: median above zero after costs in both accounts; above zero in both halves; at least 60% of the fresh weekly starts above zero with open losers counted; neighbours of the cell agree; better than simply holding the same names. Anything less is reported as it is, with the reason. **Limits to print on the first sheet:** one 15-week market, mostly the same names moving together, so the weeks are not independent; paper fills; many settings tried, so the best cell is flattered.

## 10. Checks before Kyle sees it
Ten trades from different cells re-derived by hand from raw bars; the sum of trade profits equals the account change in every cell; a second script, written separately, reproduces the main cell; a price series with a known answer passes; workbook recalculated with no formula errors.

## 11. The workbook
Summary and limits · settings (fees, sizes, with formulas driven from them) · matrix A · matrix B · daily 90 days · weekly 15 weeks · fresh weekly starts · target against ratchet · every trade of the main cells · per name · winners and losers · trait check · crypto gate.

## 12. Asked of Langston
1. Is anything here able to look ahead, or to flatter the result?
2. Are the fill rules fair to a resting target and a gapped stop?
3. Is the trait step's find-then-check split sound, and is the bar in section 9 the right one?
4. What would you add or drop, keeping it one run?
