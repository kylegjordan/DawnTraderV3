# Strategy Ideas Register

KD-297. The on-duty PM records the daily review of new strategy ideas from the DawnTrader copy of Kyle's podcast report. Filing an idea records a lead for future research. Testing or implementation requires Kyle's approval and a placed batch.

## Review checkpoint

Add a row after each completed review, including days with no new ideas. Use the latest completed row for the next review. Capture the date in Warsaw and the UTC time of the check.

| Warsaw date | Reviewed UTC | PM | Last reviewed ID | Result |
|---|---|---|---|---|
| 2027-01-02 | 2027-01-02T11:35Z | PM Codex | JeZ9xx5EQcI-3 | 15 new IDs: one research lead to pursue when calibration is scoped, one already covered, 13 parked. |

## Idea verdicts

Use the source's stable ID. Approved verdicts are **pursue**, **park**, **reject**, and **already covered**. When useful, tag the lead **testable now**, **needs adapting**, or **for when we trade that asset**. Link the original source and any existing DawnTrader plan or research it overlaps.

| Source ID | Idea | Original source | Verdict | Applicability | Reason and related work |
|---|---|---|---|---|---|
| n4JLDt9dqNw-1 | Holdings-based crowding stress test | [Episode](https://www.youtube.com/watch?v=n4JLDt9dqNw&t=1344s) | park | needs adapting | Needs historical holdings and factor exposures, plus a clear test against simple concentration limits. |
| n4JLDt9dqNw-2 | Active extension to restore stock-selection risk | [Episode](https://www.youtube.com/watch?v=n4JLDt9dqNw&t=2647s) | park | for when we trade that asset | Needs benchmark holdings, the ability to short, and borrowing and financing costs to compare against a long-only portfolio. |
| WvGy-u9QsUE-1 | Symmetric walk-forward rule ensemble | [Episode](https://www.youtube.com/watch?v=WvGy-u9QsUE&t=3511s) | pursue | needs adapting | The Study Framework already retains failed trials and separates research from validation. Carver adds a comparison of a blend of settings, including inverted rules where executable, against the historical winner and an equal-weight blend under identical dates, risk and costs. Consider when calibration scope is set. See [Carver's written method](https://qoppac.blogspot.com/2026/11/introducing-true-backtesting.html). |
| 113D5iVK6Mc-1 | Cross-sectional trend on equity baskets | [Episode](https://www.youtube.com/watch?v=113D5iVK6Mc&t=3475s) | already covered | for when we trade that asset | [Strategic Directions and AI Edge](../STRATEGIC_DIRECTIONS_AND_AI_EDGE.md) records cross-sectional ranking and its short-side prerequisite. Keep the cash-equity basket example as source evidence. |
| 113D5iVK6Mc-2 | Trend speed versus crisis protection | [Episode](https://www.youtube.com/watch?v=113D5iVK6Mc&t=2441s) | park | for when we trade that asset | Needs a portfolio hedging goal and futures history spanning downturns. Trend speed already has an adaptive-lookback research direction. |
| 113D5iVK6Mc-3 | No long stock indexes in defensive trend | [Episode](https://www.youtube.com/watch?v=113D5iVK6Mc&t=3063s) | park | for when we trade that asset | Useful as a comparison for a future defensive futures portfolio with a stated hedging goal. |
| dIMNQb975sE-1 | Expensive small caps without a durable moat | [Episode](https://www.youtube.com/watch?v=dIMNQb975sE&t=438s) | park | for when we trade that asset | Needs point-in-time fundamentals, repeatable quality criteria and borrow evidence. The source gives no validated trade rule. |
| dIMNQb975sE-2 | Three valuation gaps in international small-cap value | [Episode](https://www.youtube.com/watch?v=dIMNQb975sE&t=1996s) | park | for when we trade that asset | Long-horizon international small-cap allocation needs a broader equity universe and dated fundamentals. |
| 3mVzznXgkCo-1 | MBO event zones with ATR confirmation | [Episode](https://www.youtube.com/watch?v=3mVzznXgkCo&t=1796s) | park | needs adapting | Needs venue order events and a reproducible zone definition. Opening Range uses a scheduled opening event and cannot validate the original feed-based setup. |
| 3mVzznXgkCo-2 | Low-volume five-minute snapbacks | [Episode](https://www.youtube.com/watch?v=3mVzznXgkCo&t=1175s) | park | needs adapting | Needs a time-matched volume baseline and verified five-minute data. Possible mean-reversion comparison after calibration data is verified. |
| 3mVzznXgkCo-3 | Buy iceberg at a gamma level | [Episode](https://www.youtube.com/watch?v=3mVzznXgkCo&t=1702s) | park | for when we trade that asset | Needs dated gamma levels and CME order-event history. The source gives no setup results. |
| bOi2_gTbvEI-1 | Paired leveraged ETF shorts with staggered rebalancing | [Episode](https://www.youtube.com/watch?v=bOi2_gTbvEI&t=464s) | park | for when we trade that asset | Borrow and recall costs matter for both legs. Reported gains concentrated in a small set of volatility events. |
| JeZ9xx5EQcI-1 | Liquidation sweep and range reversal | [Episode](https://www.youtube.com/watch?v=JeZ9xx5EQcI&t=596s) | park | needs adapting | Needs historical liquidation-map snapshots as known at signal time, plus a repeatable rule and data check. |
| JeZ9xx5EQcI-2 | Breakout retest after a failed breakout | [Episode](https://www.youtube.com/watch?v=JeZ9xx5EQcI&t=534s) | park | needs adapting | Failed-breakout retest is a distinct hypothesis, but specified liquidation-cluster confirmation needs independent dated inputs. |
| JeZ9xx5EQcI-3 | Short semiconductor bounces after export news | [Episode](https://www.youtube.com/watch?v=JeZ9xx5EQcI&t=1230s) | park | for when we trade that asset | One unfilled proposal with ambiguous instruments. Needs a defined event population, confirmation rule, attributable prices and short costs. |
