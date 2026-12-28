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
