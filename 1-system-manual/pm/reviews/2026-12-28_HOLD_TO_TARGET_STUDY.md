# HOLD-TO-TARGET: five slots, no fixed stop, daily hold-or-drop review (exploratory)

- **Study id:** S-HOLD-TO-TARGET-1. **Owner:** PM Claude. **Reviewer:** none yet (exploratory; a confirmatory version needs Langston).
- **Asked by:** Kyle, Desktop chat, 2026-12-28 about 15:25Z: "I want you to run a test or start a study or, I don't know, investigate."
- **Plan written before any result was read.** Changes no trading number, no code, no staging. Nearest earlier idea: `STRATEGIC_DIRECTIONS_AND_AI_EDGE.md` item H (buy-and-hold sleeve, after a bigger portfolio); never tested.

## Plan
- **Question:** does buying from a list of about 50 steady movers, five at a time, and holding to +5/7/10/15% after fees make money, and how should the daily hold-or-drop review work?
- **Data:** Kraken public daily bars, up to 720 days, every online USD crypto pair (stablecoins, fiat, wrapped BTC, gold tokens excluded) and every USD xStock. **Known bias: pairs already delisted are missing, which flatters results.**
- **List, rebuilt daily from past data only:** top 100 by 30-day median dollar volume, then the 50 with the steadiest daily range (lowest spread of range relative to its average) among those with a median daily range of at least 2% (crypto) or 1% (xStock).
- **Pick when a slot is free:** random (many seeds, the baseline); biggest 3-day fall; biggest 7-day rise.
- **Trade:** buy at next day's open. Target order rests at the price giving the target after fees; counts as filled only if the day's high goes 0.1% past it. Drop decisions made on the daily close, sold at the next open.
- **Costs:** crypto 0.80% to buy, 0.40% resting target sell, 0.80% drop sell; xStock 0.10%, 0% (rebate ignored), 0.10%. Plus 0.10% slippage on every market order; sensitivity at 0.30%.
- **Review rules:** never drop; drop at 5/10/15/20% down; drop after 7/14/30 days if not at target; drop when losing and below the 10-day average.
- **Size:** one fifth of the account per slot. Open trades valued at the last close, so stuck losers count.
- **Compare with:** holding the whole list equally, holding BTC, and cash; and the same picks with no target.
- **Report:** account result, worst fall, win rate, days held, worst trade, share of start dates that made money, first half against second half.
- **What would make it worth a full study:** positive after costs in both halves, better than holding the list, and not dependent on one setting.

## Results (2026-12-28T15:48Z, exploratory, not reviewed)
Median of 60 random-pick runs, after costs, open trades marked at the last close. Crypto 2025-02-06 to 2026-12-27; xStock and the mixed list 2025-10-07 to 2026-12-27.

| target | crypto, never drop | crypto, drop at 20% down | xStock, never drop | xStock, drop at 20% down | mixed, never drop | mixed, drop at 20% down |
|---|---|---|---|---|---|---|
| 5% | -48.2% | -87.7% | -22.6% | -3.3% | -51.5% | -48.8% |
| 7% | -46.2% | -84.9% | -16.7% | -4.9% | -49.3% | -45.2% |
| 10% | -51.3% | -80.8% | -22.5% | -3.8% | -52.9% | -40.5% |
| 15% | -52.0% | -77.1% | -24.3% | -3.4% | -51.9% | -33.8% |
| holding the whole list | -76.4% | | -20.2% | | -57.2% | |

- Same span: BTC -49.0%, ETH -43.4% (crypto); SPYx +11.0%, QQQx +11.9% (xStock).
- **Targets are reached often.** Share within 30 days, 5/7/10/15%: crypto 75.3/68.6/59.9/48.6% (33,050 entries); xStock 64.4/53.5/39.9/25.7% (8,017). Entries overlap, so they are not independent.
- **What loses is the remainder.** With no drop rule all closed trades win, and the five slots fill with losers: median open trade -83% (crypto, about 516 days held) and -44% to -51% (xStock).
- **Dropping.** Crypto drop rules lose more; with zero costs the 20% rule at a 5% target still loses 63.7%, against 87.7% with costs. After a fall of 20% from entry, 23.1% (crypto, n 4,602) and 9.2% (xStock, n 413) reached +7% in the next 30 days, and their next 30 days were no better than the rest of the list.
- **Market direction decides.** 120-day starts, 5% target, never drop: crypto +7.9% when the list rose (list +17.7%), -25.3% when it fell (list -22.8%); xStock +8.0% (list +6.3%) and -6.1% (list -19.2%).
- xStock 120-day starts (22, overlapping), never drop: 64% to 73% made money, median +2.5% to +4.7%. This does not carry to the full span, where stuck trades build up.
- Fall and rise picks, one path each, not medians: 1 of 40 xStock settings (+2.2%) and 1 of 40 crypto settings (+5.4%) ended above zero. Both lost over 33% in the second half, so this is read as chance. Slippage of 0.30% on the mixed list changes no conclusion.
- **Verdict against the plan's bar: not met.** No random-pick setting had a positive median over the full span in either class, after costs.

## Differences from the plan
- Kraken volume floors of $20,000 (crypto) and $2,000 (xStock) a day; a 7-day wait before rebuying a dropped name.
- The steady list held 50 crypto names but only 14 to 31 xStocks: too few traded enough on Kraken.
- Five pairs removed after the first run for bad prints: PPLTx, OPENx, BRK.Bx, CFG, RIZE. Conclusions did not change.
- The mixed list (25 and 25) was added because the question was about both together.

## Checks and limits
Three hand-computed cases pass; four real trades traced to the raw bars. Not done: a second reader, order-book depth, hourly paths. Delisted pairs are missing, which flatters the result. The crypto span was a falling market and there is no second period to compare. Scripts are in PM's scratch folder, not committed.
