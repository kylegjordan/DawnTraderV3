> **OUTSIDE SOURCE, OPTIONAL INPUT (KD-187).** Written 2026-12-04 by a separate Claude session (Fable 5.2, browser, no repo access) that Kyle briefed. Its DawnTrader numbers come from PM Claude's answers to its 24 questions that day. Kyle: Coltrane and Langston may incorporate anything useful into the KD-184 method; they do not have to. It is not a plan, and nothing in it is slotted.

# DawnTrader: predictive modeling and edge-validation framework

Dec 4, 2026 · @Kyle

## Bottom line

The system has no measured edge yet, and it cannot yet measure one reliably. Fix measurement and costs first, then model.

1. **Costs decide feasibility more than models do.** Crypto spot at Kraken's entry tier costs 0.8–1.6% per round trip in fees. A realistic price-based signal is worth roughly 0.25% per trade at a 6-hour horizon (section 3). Kraken perpetuals cost 0.04–0.10%.
2. **The crypto "gross edge" is not established.** +0.36% over 717 trades is about 1.8 standard errors, before adjusting for correlated trades, market direction and midpoint-booked exits.
3. **xStock entries do worse than a coin flip.** Targets are hit 13 points less often than random entries with the same stop and target distances would hit them. That points at execution mechanics as much as at signals.
4. **The best asset is unused.** The 312 million stored signal evaluations can be joined to 1-minute bars to give a forward outcome for every signal, including rejected ones.
5. **The method in one line:** build one labeled event panel, beat three baselines, model with simple tools, count every trial, and confirm only on data nobody has seen.

This document is written for the project manager session. Numbers about DawnTrader come from its answers of 2026-12-04. Figures marked *illustrative* are my estimates and should be replaced with measured values.

## What the current numbers say

Three readings of the results change the plan.

**The crypto gross edge is unproven.** Crypto trades end near +5.9% or −4.9%, so the per-trade standard deviation is about 5.3%. Over 717 trades the standard error is about 0.20%, which puts +0.36% at 1.8 standard errors. Three things push the true figure lower:

- Up to 20 positions run at once in correlated coins, so the independent sample is far smaller than 717.
- The book is long-only and has no market baseline, so the figure may be market drift.
- 1,459 of 2,034 paper exits carry a midpoint stamp, which overstates exit prices.

**xStock results are reliably negative before fees.** −0.62% gross over 1,317 trades is about nine standard errors below zero on a naive count. The virtual book agrees at −0.44% over 6,811 trades.

**Targets are hit less often than chance.** A price with no drift reaches a target before a stop with probability stop ÷ (stop + target).

| Population | Avg stop | Avg target | Chance target rate | Actual target rate |
| --- | --- | --- | --- | --- |
| Paper crypto | 4.9% | 5.9% | 45% | 38% |
| Paper xStock | 2.0% | 3.9% | 34% | 21% |
| Virtual crypto | 6.0% | 9.7% | 38% | 19% |
| Virtual xStock | 1.8% | 2.7% | 40% | 24% |

A gap this size usually has a mechanical cause. Candidates, in the order I would check them:

1. **Stops read against a thin bid.** Buying at the ask and stopping on the bid moves the stop one spread closer and the target one spread further. Kraken states that xStock liquidity is lower outside US market hours ([Kraken support](https://support.kraken.com/gb/articles/market-hours-explained)).
2. **Adverse selection on maker entries.** A resting buy fills when price falls through it. The 285 unfilled orders were likely the ones that ran upward.
3. **Entries that chase.** Breakout and trend signals buy after a rise, and short-horizon prices often give part of it back.
4. **Signals that are anti-predictive.**

The random-entry baseline in step 3 separates causes 1–2 from causes 3–4.

**Scale.** At $40 a position and about 15 trades a day, a net edge of 0.3% per trade earns roughly $65 a year. The product of this work is a validated method. Returns need more capital.

## Cost arithmetic: what can be profitable at all

Crypto spot at 3–6 hour holds cannot break even at any realistic forecast quality. Perpetuals and multi-day holds can.

**The rule of thumb.** Expected gross return of a selected trade ≈ IC × σ × z.

- IC is the correlation between forecast and outcome. Good price-based signals reach about 0.02–0.05 (*illustrative*, a common practitioner range).
- σ is the standard deviation of returns over the holding period.
- z measures selectivity. Trading only the top 10% of signals gives z ≈ 1.75.

Setting that equal to round-trip cost gives the IC needed to break even.

| Instrument and fee tier | Fees, round trip | Assumed spread | IC needed, 6-hour hold | IC needed, 3-day hold |
| --- | --- | --- | --- | --- |
| Crypto spot, Tier 1, maker in, taker out | 1.20% | 0.20% | 0.29 | 0.08 |
| Crypto spot, Tier 4 | 0.55% | 0.20% | 0.16 | 0.05 |
| Crypto perps, Tier 1 | 0.07% | 0.10% | 0.04 | 0.01 |
| xStock spot, configured fees | 0.08% | 0.30% | 0.20 | 0.06 |
| xStock perps, current promo schedule | 0.07% | 0.20% | 0.14 | 0.04 |

*Illustrative.* Assumes σ of 2.75% (6 hours) and 9.5% (3 days) for a liquid altcoin, 1.1% and 3.8% for a large US stock. Spreads are guesses. Fee rates are from [Kraken Pro fees](https://www.kraken.com/en-gb/pro/fees) and [Kraken derivatives fees](https://support.kraken.com/au/articles/360048917612-fee-schedule), read 2026-12-04.

**What follows from the table**

1. **Make this a gate.** Rebuild the table from measured volatility and spread, by symbol and hour. Reject any candidate whose break-even IC exceeds 0.05 before modeling it.
2. **Research crypto on perps.** A long position at 1× on a perp gives the same exposure for about a tenth of the fee. Funding must be modeled first, and perp fee rows added to the configuration.
3. **Lengthen holds where spot is the only route.** Cost is fixed per trade and σ grows with the square root of time.
4. **Check the fee tier.** Paper turnover is about 14 trades a day at $40, or roughly $35k of volume per 30 days. That is Tier 4 (0.20% / 0.35%), not Tier 1, if xStock volume counts toward the spot tier. Crypto alone reaches Tier 3. Verify against the account.
5. **Measure the xStock spread.** The 5-minute probe already records it. That one number decides whether xStock spot is viable at short holds.

**Open question for Kyle:** is derivatives trading available and acceptable on this account? Kraken runs a separate arrangement for EEA residents ([Kraken EEA derivatives fees](https://support.kraken.com/en-es/articles/fees-for-derivatives-trading-eea)).

## Step 1: make the measurements trustworthy

A model is only as good as the outcomes it is trained and scored on, and several of those outcomes are currently wrong or missing.

| Problem | Evidence from the answers | Fix |
| --- | --- | --- |
| Exits booked at midpoint | 1,459 of 2,034 paper exits stamped; still open for xStocks | Flag every affected trade. Reprice from stored bid where snapshots exist. Exclude the rest from edge estimates. |
| Maker fills the market never reached | 539 maker take-profit exits | Count a maker fill only when a later trade prints through the limit, not at it. |
| Look-ahead | Signals read the forming 60-minute bar; xStock bars arrive a median 954 s late; replay agreement is 80% against a 99% target | Stamp every input with an available-at time. Features use only data available before the decision. Lag pre-Nov 24 xStock bars by one full bar. |
| Missing P&L | 32% of virtual trades closed since Nov 1 have none | Find the cause. If the gaps correlate with outcome, every virtual-book number is biased. |
| No trade path | Max favorable and adverse excursion not stored | Store both per trade. Rebuild history from 1-minute bars. |
| Costs incomplete | Funding not modeled; no perp fee rows; xStock volume looks like the underlying's | Add funding and perp fees. Compute xStock volume from Kraken's own bars. |

**Four additions**

1. **Test the simulator on synthetic signals.** Random entries must lose about the cost of trading. A planted signal with a known edge must be recovered at its true size. Any other result is a bug.
2. **Price from quotes, not last trades.** Crypto bars exist for about 300 of 1,440 minutes a day. Build labels from bid and ask in the ticker snapshots.
3. **Shrink the research universe.** The median crypto symbol trades $36k a day. Work on symbols above a floor such as $1M a day: 61 spot and 28 perps today.
4. **Rebuild universe membership by date** from the daily refresh runs. Score each day only on symbols that were in the universe that day.

**Seal a forward period now.** From a fixed date, record everything and let nobody query outcomes by candidate until a pre-registered evaluation date. It is the only clean data the project will ever have.

## Step 2: build one research panel

Stop evaluating strategies as trade lists. Build one table of events, each with features known at the time and outcomes measured afterwards. Every later step reads this table.

**Rows are events.** One row per symbol, time and strategy where a signal first fires, whether or not any gate passed it. The source is the 312 million archived evaluation rows.

- Collapse repeats. The loop runs every 30 seconds, so a signal alive for an hour is about 120 near-identical rows. Keep the first. Allow a new event for the same symbol and strategy only after the previous outcome window closes.
- Add a control set of random symbol-and-time draws from the same universe and hours, about as many as the real events.

**Feature columns** hold what was knowable, each with an available-at time:

- What is already recorded: strategy feature values, each gate's observed value, regime, scores.
- Recent returns and realized volatility at several lookbacks, spread, relative volume, hour and weekday.
- Market return over the same lookbacks (BTC, and an equal-weight basket).
- For perps: funding rate and change in open interest.
- For xStocks: whether the US market is open, and the gap from the last US close.

**Label columns** are computed from quotes after the event:

1. Forward return at 1, 4, 12, 24 and 72 hours: mid to mid, and executable (ask in, bid out) net of fees.
2. The same returns in excess of the market basket.
3. Triple-barrier outcome: which comes first of target, stop or a time limit ([López de Prado, 2018, ch. 3](https://www.oreilly.com/library/view/advances-in-financial/9781119482086/c04.xhtml)). Compute it with the strategy's own barriers and with volatility-scaled barriers.
4. Maximum favorable and adverse excursion inside each window.

**The statistical unit is the day.** Events on one day share the same market move. Group every standard error, bootstrap and data split by calendar day. Eight months is about 240 days for crypto and about 170 sessions for xStocks. That is the sample size, whatever the row count.

**Tooling.** Turn the Parquet export on. Analyze in Python with DuckDB or Polars, scikit-learn and LightGBM. The laptop is enough. Production stays in TypeScript and loads a frozen model as a small scoring file.

**First payoff.** Every rejected signal gets an outcome, so each gate can be scored on one question: do signals that pass it earn more, net, than signals that fail it? That is unknowable today.

## Step 3: baselines every candidate must beat

An edge exists only relative to something, and none of these comparisons exist today. Build them before any model.

| Baseline | Question it answers | How to build it |
| --- | --- | --- |
| Chance barrier rate | Are entries better than no information? | Stop ÷ (stop + target). Free, already shown above. |
| Random entry, same exits | Does the signal add anything beyond the exit rules? | Draw random entry times for the same symbols, days and hours. Run them through the identical fill and exit code. Repeat 1,000 times. |
| Market-matched hold | Is it only market drift? | For each trade, the return of BTC, an equal-weight basket, or the US index over the same window. |
| Simple known factors | Is it something documented and free? | Rank by trailing 1–4 week return, and a market trend filter. |
| Standing aside | Is trading better than not trading? | Zero, net of all costs. |

A three-factor description of coin returns (market, size, momentum) comes from [Liu, Tsyvinski and Wu](https://www.nber.org/papers/w25882), which is why momentum rank belongs in the baseline set.

**Report two numbers per candidate.** Gross excess over random entry isolates the signal. Net return over standing aside decides whether to trade. A candidate must clear the 95th percentile of the random-entry distribution on the first and zero on the second.

**Run the random-entry baseline on the 19 existing strategies first.** The result sorts them three ways:

- **Strategy matches random entries.** No signal. The loss is cost and exit mechanics. Stop tuning its gates.
- **Random entries also fall far below the chance rate.** The simulator or the stop logic is the problem.
- **Strategy is worse than random.** Entry timing is harmful. Waiting for a pullback after the signal becomes a hypothesis to test.

## Step 4: the modeling ladder

Climb only as far as the data supports. With about 240 days of history, that is rung 3 at most, and each rung must beat the one below out of sample.

1. **Single-feature screens.** Sort events into five buckets by one feature and compare mean forward excess return across buckets. Compute the daily IC and its t-statistic across days. Keep features with ordered buckets and a stable sign month to month.
2. **Regularized linear model.** Ridge or elastic-net on the few features that survive rung 1. Logistic regression for barrier outcomes.
3. **Shallow gradient-boosted trees.** LightGBM at depth 3–4 with strong regularization. Add monotone constraints where a mechanism implies a direction.
4. **Meta-labeling on the existing strategies.** Keep the 19 strategies as proposers of side and timing. Train a second model to predict whether a proposed trade is profitable net of costs, then trade and size by that probability ([overview with López de Prado's method](https://hudsonthames.org/does-meta-labeling-add-to-signal-efficacy/)).

Meta-labeling is where the hand-set gates go. One calibrated model replaces the 0.35 score floor, the 0.55 confidence floor, the ADX minimums and the expected-return floor. A filter cannot create an edge its proposer lacks, so skip any strategy that step 3 shows to be no better than random.

**No neural networks.** Trees and neural networks came out best in [Gu, Kelly and Xiu's](https://www.nber.org/papers/w25398) comparison on US stocks, but on a far longer history than this project has. Eight months and no GPU rule them out.

**Predict the right target.** Use volatility-scaled excess return, or the barrier outcome. Raw return mostly teaches a model market direction and volatility.

**From forecast to trade**

- Calibrate the forecast on held-out data so that a stated 60% happens about 60% of the time.
- Convert it to expected net return per trade. Trade only above a hurdle fixed in advance.
- Size in proportion to expected return over variance, capped at a fraction of the Kelly size.

**Large wins and small losses come from exits, and exits do not create expectancy.** With no entry edge, a 3-to-1 payoff simply produces a 25% win rate and zero gross return. Expectancy comes from the forecast. Exit design then keeps costs and noise stop-outs low.

**Study exits separately, with few options.** Once excursion data exists, compare three pre-declared exits: the current one, a wider volatility-scaled stop with a time limit, and a time limit alone. A 2% stop with 73–78% stop-outs on xStocks suggests the stop sits inside normal noise.

## Step 5: validation and overfitting control

The main risk here is finding an edge that is not there. Agents can run hundreds of variants a day against 240 days of data, and with enough tries something always looks good.

**Three zones of data**

| Zone | Dates | Use |
| --- | --- | --- |
| Discovery | Apr 1 – Sep 30, 2026 | Explore freely. Every run is logged. |
| Validation | Oct 1, 2026 – seal date | Touched only through the fixed harness, a limited number of times. |
| Forward | After the seal date | Untouched until a pre-registered evaluation date. |

All history has already been looked at, so the first two zones are soft. Only the forward zone is a real test.

**Split rules**

- Walk forward in time: train on earlier months, test on the next, roll on. Never shuffle.
- Purge and embargo. Outcomes reach 72 hours ahead, so drop training events whose window overlaps the test period and leave a gap of at least 3 days after it ([purged cross-validation](https://en.wikipedia.org/wiki/Purged_cross-validation)).
- Split by day. Every symbol's events for a day go to the same side.
- Use the combinatorial version only to compare a few finalists across several out-of-sample paths.

**Count every trial**

- The harness writes the trial ledger itself on every run: hypothesis, code hash, data range, features, parameters, result. No evaluation runs outside it.
- Feed the trial count into the Deflated Sharpe Ratio, which adjusts for selection among many trials and for non-normal returns ([Bailey and López de Prado](https://papers.ssrn.com/abstract=2460551)).
- For a family of variants, compute the probability of backtest overfitting ([Bailey, Borwein, López de Prado and Zhu](https://escholarship.org/uc/item/4w1110bb)) or run White's Reality Check, which judges the best rule against everything tried ([Sullivan, Timmermann and White](https://cepr.org/publications/DP1976)).
- Require a t-statistic of 3 on day-level returns for anything found by search. That is the bar [Harvey, Liu and Zhu](https://www.nber.org/papers/w20592) argue a newly found factor should clear.

**What a t of 3 costs in data.** Trades needed ≈ (3σ ÷ edge)². For σ of 5% and an edge of 0.3% per trade, that is 2,500 independent trades. Correlated trades count for less.

**Placebo checks**

- Shuffle a feature across days. The model must lose its skill.
- Replace the outcome with a past return. The model must show none.
- If placebos pass the gate more than about 5% of the time, the pipeline leaks.

**Promotion ladder**

1. Passes the cost gate.
2. Beats random entry and the market-matched hold in discovery.
3. Net positive in most purged walk-forward folds on validation, with a Deflated Sharpe probability of at least 0.95.
4. Frozen: features, model file, thresholds, exits, universe. Pre-registered: metric, hurdle, minimum trades and days, evaluation date.
5. Forward paper period on sealed data, with one look on the registered date.
6. Live at minimum size. Live fills are compared with paper fills for the same signals, and a set divergence pauses it.

A candidate that fails a stage returns to discovery as a new trial. It is never re-tuned on the data that failed it.

**Running 24 hours a day**

- New events enter the panel continuously, and labels fill in as their windows close.
- Frozen models are scored daily on a fixed scorecard: calibration, daily IC, cumulative net excess over each baseline, live-versus-paper slippage.
- Watching the scorecard is monitoring. Promotion decisions happen only on registered dates.
- Scheduled retraining under the frozen recipe is the same candidate. Changing the recipe is a new trial.

## Where to look for edge

These are hypotheses ranked by my prior, not findings. Prefer ideas that name who loses on the other side and why they keep doing it.

| Lead | Mechanism | Data needed | Prior |
| --- | --- | --- | --- |
| Crypto momentum and trend, multi-day holds, liquid coins, on perps | Momentum is a documented crypto factor ([Liu, Tsyvinski and Wu](https://www.nber.org/papers/w25882)). Long-only captures one leg, so pair it with a market trend filter. | Have it | Moderate |
| Perp positioning: funding extremes, open-interest change, perp-to-spot basis | Crowded leverage unwinds | Captured since Aug 18; under 4 months | Moderate, unproven |
| xStock off-hours dislocation | Thin books outside US hours push token prices away from fair value | Underlying pre-market, after-hours and closing prices | Moderate |
| Liquidity provision in thin xStock hours | Resting bids below the market earn the spread and the maker rebate | Have it | Uncertain; exposed to news |
| Session and time-of-day effects | US open and close for xStocks; funding times for perps | Have it | Low to moderate |
| Candlestick and harmonic patterns | None established | Have it | Low |
| Short-horizon reversal in illiquid coins | Mostly bid-ask bounce, which vanishes when priced at quotes | Have it | Low |

**On xStocks, the published evidence cuts both ways.** A study of tokenized-stock trades reports larger token-to-underlying price gaps in extended hours than in the regular session ([Mannheim working paper](https://madoc.bib.uni-mannheim.de/72419/1/1-s2.0-S1042443126000715-main.pdf)). Off-hours earnings news also shows up in token prices, according to [Cong and co-authors](https://www.suomenpankki.fi/globalassets/bof/fi/ajankohtaista/tapahtumat/kalenteri/rabetti_sra2026.pdf). Some off-hours moves are noise and some are information. Telling them apart is the modeling task. This is the project's most distinctive angle, because small size is no handicap there.

**On candlestick patterns, the evidence is against.** [Marshall, Young and Rose](https://econpapers.repec.org/RePEc:eee:jbfina:v:30:y:2006:i:8:p:2303-2323) tested them on US stocks and concluded they do not have value. Six of the 19 strategies are pattern-based. Keep them as inputs to the meta-label model and spend no research budget tuning them.

**The time-of-day cells found so far are noise.** Each of the best cells (05, 06 and 21 UTC) has a standard error larger than its mean, out of 52 cells examined.

## How to use the AI agents

Agents propose and build. A deterministic harness judges. No agent chooses its own metric, slice or data range.

**The harness is ordinary code, written once and reviewed hard.** It owns the data splits, the labels, the baselines, the cost model, the scorecard and the trial ledger. An agent submits a feature definition or a model recipe and receives a standard scorecard back.

| Role | Does | Must not |
| --- | --- | --- |
| Hypothesis writer | States mechanism, expected sign, horizon, instrument and the result that would refute it, before seeing outcomes | Read validation or forward results |
| Builder | Implements features with available-at times and unit tests | Run evaluations outside the harness |
| Adversarial reviewer | Hunts look-ahead, leakage, cost omissions and survivorship; tries to kill the result | Suggest tweaks that would rescue it |
| Placebo runner | Submits shuffled and nonsense features on a schedule to measure the false-pass rate | Be skipped when results look good |
| Project manager | Enforces the ladder, the weekly trial budget and the registered dates | Promote on an unregistered look |

**Rules that matter most with language models**

- **Budget trials.** Set a weekly number of hypotheses. Model usage caps are the binding limit, and each extra trial also raises the bar every other result must clear.
- **Log automatically.** The answers describe "hundreds of informal slices" with no ledger. An agent's enthusiasm for one more cut is the overfitting mechanism.
- **Write the hypothesis before the query.** A pattern noticed in data that was already searched is a lead for forward testing. It is not evidence.
- **Keep the model out of the forecast loop.** A language model reading a chart and predicting price is not a tested signal. Its place is writing code, proposing mechanisms and reviewing.
- **Use a fresh session for review.** A reviewer that watched the work being built tends to approve it.

**A later use worth testing:** language models can turn text into features, such as earnings or news tone for xStocks during off-hours. Treat each such feature as one more trial through the same harness.

## Review of the research lead's draft r1

The draft's principles are sound and its order of work is wrong. It designs how to score forecasts before establishing that outcomes are measured correctly or that any trade can clear costs.

**Keep**

- Recording each forecast with what was knowable at the time.
- Simplest model first, fitted on earlier data, then frozen.
- Comparison against standing aside.
- A hurdle declared in advance, and every look logged.
- Counting effective independent session-days.
- Judging the method itself forward against a frozen simple alternative.

**Change**

| Draft element | Problem | Change |
| --- | --- | --- |
| Path starts at "an observed contrast" | Invites a theory fitted to a pattern already seen | State the mechanism first, or treat the contrast as a lead that only forward data can confirm |
| No measurement or cost step | Midpoint fills, look-ahead and 0.8–1.6% fees dominate every result | Put step 1 and the cost gate ahead of everything |
| Baselines are standing aside and the current strategy | The current strategies lose, so beating them proves little | Add random entry and the market-matched hold |
| Calibration and Brier scores as the confidence measure | A forecast of 25% on every trade is well calibrated and useless | Also score the net return of the trades a forecast selects, against baselines |
| Alpha-spending of 1/\[j(j+1)\] | It governs repeated looks at one hypothesis, not picking the best of many. By look 10 the threshold is about 0.0005 | Keep it for forward looks. Add trial-count corrections for selection. Batch looks into a few registered dates |
| Borrowing from weather, epidemiology, credit and reliability | Adds vocabulary more than tests | Use the standard finance set in step 5 |
| No tooling plan | Analysis runs in TypeScript and SQL with no statistics library | Python research stack |

**One agreement worth stressing.** The draft asks for alternative explanations after a negative result. The first alternative to test here is mechanical: the gap between actual and chance target rates.

## Sequence for the next 30 days

Do these in order, and pause gate tuning and new strategy ideas until item 6 is done.

1. **Day 1.** Seal the forward period and record the date.
2. **Week 1.** Work through the measurement table in step 1. Flag every contaminated trade.
3. **Week 1.** Verify the fee tier. Add perp fees and funding to the cost model.
4. **Week 1.** Stand up the Python research stack and the Parquet export.
5. **Weeks 1–2.** Run the chance-rate and random-entry baselines on the 19 strategies with the existing simulator. This gives the first decision: which strategies carry any signal.
6. **Weeks 2–3.** Build the event panel for the liquid universe, the harness with its automatic ledger, and the placebo checks.
7. **Weeks 2–3.** Rebuild the cost table from measured volatility and spread. Choose the instruments and holding periods that pass.
8. **Week 3.** Run single-feature screens on the stored features and gate values.
9. **Week 4.** Take two candidates through purged walk-forward: one meta-label model on the surviving strategies, one momentum-and-trend model on perps. Freeze and register both.
10. **After week 4.** Forward paper test on sealed data, evaluated once on the registered date.

**Decisions for Kyle**

- Whether derivatives trading is available and acceptable on the account. It sets the crypto path.
- Intended live capital. At the current size the result is a method, not income.
- Whether to add underlying US stock reference prices for the xStock off-hours lead.
- Whether to accept that most of the 19 strategies may be retired after item 5.

## Sources

DawnTrader figures come from the project manager session's answers dated 2026-12-04. External sources:

- [Kraken Pro fee tiers](https://www.kraken.com/en-gb/pro/fees) and [Kraken derivatives fee schedule](https://support.kraken.com/au/articles/360048917612-fee-schedule)
- [Kraken: xStocks market hours explained](https://support.kraken.com/gb/articles/market-hours-explained)
- [Bailey and López de Prado, The Deflated Sharpe Ratio (2014)](https://papers.ssrn.com/abstract=2460551)
- [Bailey, Borwein, López de Prado and Zhu, The Probability of Backtest Overfitting](https://escholarship.org/uc/item/4w1110bb)
- [Harvey, Liu and Zhu, … and the Cross-Section of Expected Returns](https://www.nber.org/papers/w20592)
- [Sullivan, Timmermann and White, Data-Snooping, Technical Trading Rule Performance, and the Bootstrap](https://cepr.org/publications/DP1976)
- [Purged cross-validation](https://en.wikipedia.org/wiki/Purged_cross-validation), after López de Prado, Advances in Financial Machine Learning (2018)
- [Triple-barrier labeling and meta-labeling, Hudson and Thames](https://hudsonthames.org/does-meta-labeling-add-to-signal-efficacy/)
- [Liu, Tsyvinski and Wu, Common Risk Factors in Cryptocurrency](https://www.nber.org/papers/w25882)
- [Gu, Kelly and Xiu, Empirical Asset Pricing via Machine Learning](https://www.nber.org/papers/w25398)
- [Marshall, Young and Rose, Candlestick technical trading strategies (2006)](https://econpapers.repec.org/RePEc:eee:jbfina:v:30:y:2006:i:8:p:2303-2323)
- [Tokenized stock trading study, University of Mannheim repository](https://madoc.bib.uni-mannheim.de/72419/1/1-s2.0-S1042443126000715-main.pdf)
- [Cong, Landsman, Rabetti, Zhang and Zhao, Tokenized Stocks (slides)](https://www.suomenpankki.fi/globalassets/bof/fi/ajankohtaista/tapahtumat/kalenteri/rabetti_sra2026.pdf)

The paper sources were read from abstracts and search excerpts, not in full. The IC range, volatility figures and spread assumptions in the cost table are my estimates.
