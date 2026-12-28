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

## Results (2026-12-28T16:20Z, exploratory, not reviewed)
**Period** 2025-09-27 to 2026-12-28; halves split at 2026-05-14. Buyable names 8 at the start, 19 at the end. Same period: holding the buyable list -8.7% (first half +6.9, second -14.6); holding SPYx +12.2%.

**Main setting (cheap, 10% below the 20-day high, turning up, five positions).** Some name qualified on only 61 of 458 days.

| target | never sell a loser | never, rising stop 5% | sell at 20% down | sell at 20% down, rising stop 5% |
|---|---|---|---|---|
| 5% | +7.4% | 0.0% | +10.1% | -2.9% |
| 7% | +10.0% | +7.8% | +13.1% | +9.7% |
| **10% (named in advance)** | **-8.7%** | -6.2% | **-13.4%** | -17.3% |
| 15% | -4.0% | +1.8% | -6.4% | -4.2% |

- The main setting closed 5 trades, all winners, and ended with 5 open losers averaging -18.2%. Sandisk won twice, was bought again on 2026-07-10 and sits at -62.6%.
- **Luck check:** the main setting beats 67% (never sell) and 71% (sell at 20% down) of 200 shuffles; the bar was 95%. **Fails.**
- **After a drop, cheap against expensive** (cheap minus expensive, no turn): 14 days +2.2 points, 28 days +2.5, 56 days +1.3; beats 85%, 78%, 65% of shuffles. With the turn: +1.1, +0.3, -4.4. **Waiting for the turn made it worse, not better.**
- **Fair-price score B is worse than useless here:** cheap minus expensive is negative at every horizon.
- **Grid:** 1,152 settings, 841 with at least 10 trades; 219 (26%) above zero, 143 in both halves, median -8.7%. The best (+37.1%) rests on 13 trades.
- **Cheap with no drop needed** did best of the picks: +32.4% never sell, +35.1% sell at 20% down (beats 93.5% and 90.5% of shuffles). All of it came in the first half (+36.6%); second half -5.7% and -3.8%. No single name explains it (+19.2% at worst with one name removed). A hint, not a finding.
- **Random picks from dropped names:** median -28.9%, 0 of 60 above zero (never sell).

**Rising stop against selling at the target, same entries** (599 entries on any day, 307 after a drop, one per name per 14 days; floor 2 points under the target): the rising stop ended below the plain sale in 66 to 87% of trades. Average difference, dropped names: 5% target -0.15 to -1.10 points; 10% target -1.66 to -2.53. In the second half it was close to even (+0.85 to -0.82).

## Checks
- Kraken daily closes for SNDK and ORCL match our own one-minute prices for Dec 14 to 23 within about 2%, except one false Kraken opening print (SNDK 109.99 on Dec 14 against about 87).
- Because of such prints, everything was rerun counting a target as hit only if the day CLOSED there: main setting -8.7% and -19.1%; cheap without a drop +15.8% and +25.6%; random any-day picks fall from +33.7% to -3.0%. **The plain results are flattered.**
- Splits corrected by hand: NFLX, KLAC (10 for 1), CRWD (4 for 1), HON (1 for 2). ONDS, BMNR, SBET, DFDV, TONX left out for unusable share counts. The 10% trail was added after the plan and is counted as exploratory.

## Reading
Does not meet the bar set before the test. Buying cheap, dropped xStocks as they turn up is not supported by the data we have; the data is thin (15 months, 8 to 19 buyable names, one market period), so it is not disproved either. A fair test needs years of prices on the underlying shares, which is a new data source and Kyle's call.

**Our own rising stop, read live 2026-12-28:** built (target lock, then a trailing stop), switched off for paper and for VTS on every asset class (`trailing_enabled_active`, `trailing_enabled_vts` false), and capped at 4 hours (`moonbag_max_duration_ms`), so it could not serve a hold of days or weeks as set.
