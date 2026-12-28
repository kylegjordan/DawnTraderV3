# XSTOCK VALUE REBOUND: undervalued, dropped, turning up; sell at a target or ratchet a stop (exploratory)

- **Study id:** S-XSTOCK-VALUE-REBOUND-1, follows S-HOLD-TO-TARGET-1. **Owner:** PM Claude. **Reviewer:** none (exploratory; a confirmatory version needs Langston and the edge-finding method).
- **Asked by:** Kyle, Desktop chat, 2026-12-28 about 16:00Z: "trying to find a criteria where we can see ones that are undervalued based on their current price and the price that it's been trading at over the last, I don't know, could be a few days, a week, few weeks, a month... And then see if we could catch it on a rebound"; and "Once we've made our target profit, we allow it to ratchet up, and then we keep adjusting the stop so that we're always making additional money."
- **Plan written before any result was read.** Past prices only. Changes no trading number, no code, no staging.

## Plan
- **Prices:** the Kraken daily xStock bars already pulled for the first study. **Company figures:** SEC filings (XBRL company facts), each used only from its filing date. Funds, metals, preferred shares, companies reporting in another currency and companies whose latest figures are over 200 days old get no score.
- **Value score A (simple):** average of two ranks on the day across scored companies: profit over price (inverse of price to earnings, loss-makers rank lowest) and sales over price (inverse of price to sales).
- **Value score B (fair price):** each day fit log(price to sales) on profit margin and year-on-year sales growth across scored companies; the gap below the fit is "undervalued". Needs 25 scored companies on the day.
- **Undervalued** = best third of the score on the day. **Expensive** = worst third.
- **Dropped:** close at least 10% (also 20%) below its highest close of the last 5, 20 or 60 days.
- **Turning up:** close above its 5-day average AND at least 3% above the lowest close of the last 5 days. Compared with buying the drop without waiting.
- **Entry:** next day's open. **Costs:** 0.10% buy, 0% resting target sell, 0.10% stop or drop sell, 0.10% slippage on each market order; sensitivity at 0.30% slippage.
- **Part 1, is the pick any good:** return over the next 10, 20 and 40 trading days minus the average of all scored companies on the same day, for undervalued / middle / expensive, by drop window, with and without the turn.
- **Part 2, five equal positions:** cheapest qualifying first. Targets 5, 7, 10, 15%. Losers: never sell; sell at 20% down; sell after 30 days.
- **Part 3, exits on the same entries:** (a) sell everything at the target; (b) at the target, start a stop that only moves up: 3% or 5% under the highest close since, or one average daily range (14 days) under it, never below the target less one step of 2 points. Daily bars cannot show the order of prices inside a day, so on the day the target is touched the stop applies only if the close is under it, and a gap through the stop fills at the open.
- **Luck check:** shuffle the company figures between companies 200 times and rerun; state where the real result falls. Show both halves of the period. Count every setting tried.
- **Compare with:** holding all scored companies equally, and holding SPYx.
- **Worth a full study if:** undervalued beats expensive after a drop in both halves, beats at least 95% of the shuffles, makes money after costs in both halves, and does not hang on one setting.
- **Known limits before starting:** at most 15 months of prices and about 50 companies until spring 2026; delisted xStocks missing; most xStocks trade under $2,000 a day on Kraken; a stock split between two filings would distort a score.

## Plan amendment 1 (2026-12-28, still before any result)
- **Data check found:** 112 companies get a 12-month sales and profit figure; many trade so rarely on Kraken that their price sits unchanged for weeks (AAOI, HUT, CLSK). A price that never moved cannot be bought, and its later jump looks like a drop. So a name can be scored only if it traded in the last 5 days, and can be bought only if its median daily value traded over 30 days is at least $2,000 (12 to 24 names on a typical day).
- **Also left out:** STRC and SATA (preferred shares), TSM and ASML (other currency), any company whose share count jumps by more than 1.5 times between filings until checked by hand for a split.
- **Main setting, named in advance:** score A; best third; 10% below the 20-day high; turning up; target 10%; losers never sold, and sold at 20% down. Everything else is a variation and is counted.
- **Horizons** are 14, 28 and 56 calendar days, because these xStocks print a bar every day of the week.
- **Shuffle:** each company is given another company's daily value rank for the whole period.
- **Not used:** our own archived one-minute prices (from 2026-04-30, about 470 names, far better quality). They need a Supabase download, which Kyle's approval of Dec 27 does not cover; noted as the better data for a second pass.
