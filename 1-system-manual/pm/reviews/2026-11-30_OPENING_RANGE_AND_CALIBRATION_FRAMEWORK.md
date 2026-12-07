# Opening Range and Phase 25 Calibration research framework

November 30, 2026 · KD-137 · PM research handoff for INFRA and Coltrane. The batch owner and reviewer settle the technical protocol. Apply first to the Opening Range study. Carry the resulting method into the existing Phase 25 Calibration work for all 19 strategies.

Use the [DawnTrader Study Framework](../../STUDY_FRAMEWORK.md) for the shared method and records. This note provides the Opening Range and calibration applications.

> **Superseded in part (2026-12-07, B-PM-DISCIPLINE OBJ-5).** The method framing in this note is superseded by the [edge-finding method](../../EDGE_FINDING_METHOD.md) (KD-184 r4, approved under KD-209). Its Opening Range application stays live for plan row 19a (KD-216 exception 2).

## Start with a claim, then explore why it works

- Reconstruct the public Chart Champions and Deja Brew ideas as documented hypotheses. Tag each rule as sourced, Kyle's description of the friend's setup, or our interpretation. Use public material and existing market data. The friend's private rules are unknown.
- Start with the US cash open in New York time and the range of actual trades from 09:30:00 up to 09:45:00. A close-confirmed break in the first one-minute bar can be known at 09:46 or later. Define trade direction, entry cutoff, size, stop, target, time exit, and halt handling up front. Use the actual exchange calendar and document treatment of missing or late records.
- Compare a completed close outside, the whole candle body outside, the whole candle outside, and break-and-retest. Treat them as distinct rules. As a public comparator, published US-equity research studied multiple durations and used a boundary-touch entry. Its measured results apply to its own universe and cost assumptions. [Opening-range research](https://alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content) · [NYSE calendar](https://www.nyse.com/trade/hours-calendars)

## Development test matrix

| Dimension | Trials and measurements |
| --- | --- |
| Range and timing | Test a few nearby durations and break distances around the 15-minute starting rule. Check entry timing, time cutoffs, and delayed entry. Measure how much signal frequency and after-cost return change as the settings move. |
| Regime | Test opening relative traded volume against prior sessions, trade count, opening gap and range, trailing volatility and prevailing trend. Build thresholds from data available before the decision. Test a small set of justified interactions after single-variable tests. |
| Liquidity | Measure traded volume near the opening-range high and low, plus the bid/ask spread, quote age and size available when an order would arrive. Record quote coverage, missed or partial fills and capacity at the planned sizes, including $40 and $50. Opening volume and ability to fill an order answer separate questions. |
| Payoff and risk | Test fixed and volatility-adjusted stops and sizing, target and time exits, and separate long and short behavior where permitted. Hold comparable risk and capital across tests. Retain current account fees as the base case and stress spread, latency and fees. Apply funding or borrowing where relevant. |
| Instrument and benchmark | Key by venue, product and market ID so spot xStock and perpetuals cannot collide. Compare index products and large single-name xStocks. Treat a US cash-open rule for crypto as a separate hypothesis. Where data permits, compare timing and direction against the underlying or index future and measure fills on the intended Kraken product. Compare against the initial rule, a simple time- and risk-matched control, and cash for the portfolio result. |
| Robustness | Look for similar results across neighboring settings and enough independent dates. Remove the strongest day and symbol as diagnostics. Report a narrowly concentrated result and ask what could account for it before testing a frozen follow-up. |

## Use data and fills that could actually have been observed

Audit the longest defensible, point-in-time window by market from existing staging-server data, including accessible archives. Record dates and gaps for finalized bars, trade prints and book data separately. Distinguish quiet minutes from missed data. Use the same observation path for all daily checks, including abstentions. Kraken's latest spot REST bar is provisional. Its downloadable history omits no-trade minutes. [Kraken spot candles](https://docs.kraken.com/api-reference/market-data/get-ohlc-data) · [Kraken downloadable historical data](https://support.kraken.com/articles/360047124832-downloadable-historical-ohlcvt-open-high-low-close-volume-trades-data)

Model the entry and exit from the correct traded market at executable bid or ask after the decision and delay. Include quote depth, partial fills, and fees. Avoid double counting spread. Where depth, quote freshness, fill ordering, or execution data is unavailable, report a bound or label that result signal-only. Use separate accounting for missed orders and data failure. [Trading cost research](https://www.aqr.com/insights/research/working-paper/trading-costs-of-asset-pricing-anomalies)

## Check that the result travels beyond the dates used to build it

1. Keep every tried rule, parameter range, trial, data window and result in the record, including failures. Distinguish the initial tests from follow-up hypotheses with dates and rationale. Compare nearby settings and several regimes before spending new dates on one candidate.
2. Use early dates for discovery and repeatedly test on the following dates. Keep outcomes that cross a test boundary out of its training set. Freeze rule, parameters, candidate markets, cost model and success criteria before opening untouched dates. If any of those are revised after seeing results, the revised rule needs genuinely fresh confirmation.
3. Measure net expectancy per filled trade and net results per eligible opportunity and session, including no-trade sessions. Show payoff sizes, win rate, fill rate, fees and break-even fee, drawdown, worst periods and sample coverage. Set the minimum worthwhile net result, cost and risk limits, and sample size with the owner and reviewer before confirmation.
4. Keep same-day shocks intact across instruments and strategies by estimating uncertainty using blocks of consecutive sessions sampled together. Account for the number of versions tried and the comparisons across 19 strategies. Use a predeclared family-level test or a justified adjustment such as Holm on valid, dependence-aware p-values. Judgement at a scheduled read distinguishes promising follow-up, insufficient evidence, an economic miss, and support for paper validation.
5. Observe roughly one month forward under a frozen version. Preserve pre-freeze observations as discovery evidence. Check daily timing, data gaps, reason for each signal/skip and execution against historical replay. Extend if independent opportunities are too few. A shadow or paper result is not exchange-fill proof. Live mode would require its own approval and controls.

[Arnott, Harvey and Markowitz, Backtesting Protocol](https://people.duke.edu/~charvey/Research/Published_Papers/SSRN-id3275654.pdf) · [Sullivan, Timmermann and White, Data-Snooping and Trading Rules](https://onlinelibrary.wiley.com/doi/abs/10.1111/0022-1082.00163) · [Holm, Multiple Testing Procedure](https://www.ime.usp.br/~abe/lista/pdf4R8xPVzCnX.pdf) · [NIST sample-size guidance](https://www.itl.nist.gov/div898/handbook/prc/section2/prc222.htm) · [FINRA algorithm testing practices](https://www.finra.org/rules-guidance/notices/15-09)

## Carry into Phase 25 Calibration

Register a testable claim for each strategy and judge it with today's fees. Run the survivors together under shared capital, liquidity, concurrency and risk constraints. Measure what the portfolio gains or loses with each strategy included at the same risk, including duplicate signals. A strategy can earn in isolation and add little alongside an existing one. The number that earns a live-mode recommendation follows the evidence.

Example only. Winning $1 on 60 out of 100 trades and losing $2 on the other 40 loses $20 before fees. Winning $2 on 45 out of 100 trades and losing $1 on the other 55 makes $35 before fees. With an illustrative $0.15 round-trip cost, the totals would be −$35 and +$20.
