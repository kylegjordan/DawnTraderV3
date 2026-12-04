# DawnTrader — answers to the research session's 24 questions

Prepared 2026-12-04 from the code, the configuration tables and read-only database queries. Each number names what was counted. **NOT ESTABLISHED** means nobody has measured it, or the data cannot support it.

**A correction to the brief first.** "Fees around 0.20% round trip" is true only for tokenized stocks (xStocks) traded with taker orders on both sides. Crypto is configured at **0.40% maker / 0.80% taker per side**, which is **0.8–1.6% round trip** before spread.

---

## A. Data

**1. Bar resolutions, coverage, gaps**
- **1-minute bars, kept in the live database for 30 days:**

  | product | window | symbols |
  |---|---|---|
  | crypto spot | Nov 1 – Dec 4 | 543 on Dec 1; 618 over the last 14 days |
  | xStock spot | Nov 2 – Dec 3 | 469 |
  | crypto perps | Nov 3 – Dec 4 | 184 |
  | xStock perps | 30 days | 10 |

- **xStock snapshots:** 15-minute from May 21, 2026 (497 symbols); 60-minute from Jun 9, 2026.
- **Compressed archive of 1-minute bars** (365 days, then cold storage):

  | product | from | to | rows |
  |---|---|---|---|
  | crypto spot | Apr 1, 2026 | Nov 1, 2026 | 23.7M |
  | xStock spot | Apr 1, 2026 | Nov 1, 2026 | 25.2M |
  | crypto perps | Aug 18, 2026 | Nov 3, 2026 | 19.4M |
  | xStock perps | (odd start date, unexplained) | | 2.7M |

  So there are **about 8 months of 1-minute history** at most.
- **Gaps:**
  - Crypto bars exist only for minutes that had a trade, about 300 of 1,440 minutes per symbol per day.
  - Perp data is missing minutes on Nov 16, 17, 23 and 24.
  - Completeness beyond that is **NOT ESTABLISHED**.

**2. Universe.** One venue, Kraken (spot) and Kraken Futures (perps).
- Crypto spot: about 411 subscribed (range 397–445), refreshed daily with a $10k/day volume floor.
- xStocks (tokenized US stocks, traded 24 hours a day, Sunday to Friday): 499 in the universe, 474 active and 25 delisted.
- Crypto perps: 184 captured of about 300 listed. xStock perps: 10.
- **Perps are captured for data only and never traded.**
- Symbols actually traded in the paper book: 199 crypto, 375 xStock.

**3. Survivorship.** Partly handled, but not survivorship-free.
- xStocks keep their 25 delisted names, but the universe history only starts May 21, 2026.
- Crypto has no delisted flag. Bars of dropped symbols remain in the data, and past membership could be rebuilt from the daily refresh runs, but nobody has done it.
- Both universes are volume-filtered by design.

**4. Data beyond bars**
- **Ticker snapshots:** best bid and ask with their sizes, last price, and 24-hour volume, VWAP, high and low. Perps also carry funding rate and open interest.
- **Order book:** top of book only. There is no depth history, except an xStock probe recording spread and top-level depth every 5 minutes (90-day retention).
- **No trade prints and no liquidations.**
- **Internal labels and logs:** per-signal evaluation records (Q19), regime and per-pair scan outputs (regime label, ATR, an internal strength score), a macro feed archive, and an allocator decision ledger.

**5. Daily dollar volume** (Nov 20 – Dec 3; volume × VWAP per day, averaged over 14 days)

| class | symbols | median $/day | over $1M/day | over $10M/day |
|---|---|---|---|---|
| crypto spot | 618 | $36k | 61 | 12 |
| xStock spot | 469 | $77.3M ⚠️ | 456 | 417 |
| crypto perps | 184 | $24k | 28 | 5 |

- ⚠️ The xStock figure looks like the underlying US-listed stock's consolidated volume, not Kraken's own tokenized-stock volume. **Treat it as unreliable.**
- The crypto figure is a floor, because minutes without a trade have no bar.

---

## B. Simulation realism

There are **two simulators**:
- **The paper book** takes one best signal per cycle, with real sizing. It includes a small "exploration lane" that admits some trades at or below zero expected value, to learn from them.
- **The virtual trading system (VTS)** opens many virtual trades in parallel, for learning only.

**6. Costs**
- **Fees per side, from the configuration table:**
  - crypto: 0.40% maker, 0.80% taker;
  - xStock: a 0.02% maker rebate, 0.10% taker;
  - perps: no fee rows exist.
- **Paper spread and slippage:**
  - Entries fill at the ask-side VWAP from a walk through the live order book, and exits walk the bid, so the spread is paid by filling on the side.
  - An order larger than the book's depth takes a 50 bp penalty.
  - Crypto entries are maker-only; xStock entries prefer maker.
- **VTS:** a per-leg friction charge of 0.10% spread on crypto and 0.12% on xStock, plus 0.05% slippage. It is charged only on legs not already booked at a bid or ask price.
- **Funding is not modeled.**

**7. Fills and delay**
- Prices come from the live order book or ticker at the moment of booking, not from a bar's open or close.
- Maker orders rest and fill only when the market trades through the limit price. They expire after 60 minutes unfilled; 285 of 2,339 paper orders never filled.
- Signal-to-entry: the promotion loop runs every 30 s. The exit monitor checks every 1.5 s. Stops close as taker orders.
- ⚠️ **Known contamination.** Until a fix in mid-September, crypto VTS exits and maker fills were booked at the midpoint. For paper trades:
  - 1,459 of 2,034 filled trades carry a midpoint exit stamp.
  - 539 maker take-profit exits may be booked at prices the bid never reached.
  - The issue is still open for xStocks, so **there is no clean cutoff date**.

**8. Shorting and leverage.** Long only; shorting is deferred indefinitely. No leverage. Perps are not traded before live.

**9. Look-ahead**
- The signal logic deliberately reads the still-forming 60-minute bar.
- A formal "was this bar available yet" rule exists only for xStock bars, and only since Nov 24, 2026. xStock bar data arrives late: a median of 954 s, against 43 s for crypto.
- **History before that cannot support an exact no-look-ahead claim.**
- One check found the forming bar did not distort the regime label.
- A replay-matching test reached 80% agreement against a 99% target.
- **There is no general look-ahead audit.**

---

## C. Results

**Populations used below:**
- **Paper:** 2,339 closed trades, Jul 15 – Dec 3, 2026. After dropping 285 unfilled and 20 without P&L, **2,034 filled trades** remain: 717 crypto, 1,317 xStock.
- **VTS:** the only source of P&L is an exit archive starting Nov 1, 2026: **7,851 priced trades** (1,040 crypto, 6,811 xStock). That is about 68% of the 11,496 trades closed since Nov 1; why the rest are missing is NOT ESTABLISHED.
- **VTS P&L before Nov 1 is NOT ESTABLISHED.**
- All percentages are of trade notional. "Net" is after fees and slippage.

**10. Trade counts**
- **Paper, filled trades by strategy (crypto / xStock):**
  - vwap_pullback 11 / 529
  - morning_star 219 / 168
  - strong_bull_trend 152 / 199
  - sma_trend_ride 63 / 224
  - pivot_shift 60 / 124
  - inside_bar_reversal 70 / 0
  - reverse_impulse 64 / 0
  - vwap_bounce 8 / 47
  - support_bounce 36 / 0
  - range_trading 0 / 22
  - volatility_edge 15 / 0
  - mean_reversion 9 / 4
  - defensive_hedge 10 / 0
- **By lane:** exploration 242, organic 1,792.
- **VTS:** 288,872 closed virtual trades since May 10, 2026: 39,136 in the main lane and 249,736 in a "shadow" lane of near-miss candidates. Only the 7,851 above have recorded P&L.

**11. Performance**

| population | n | win % | exp net | exp gross | PF net | PF gross |
|---|---|---|---|---|---|---|
| paper, all | 2,034 | 28.2 | −0.67% | −0.27% | 0.76 | 0.99 |
| paper, crypto | 717 | 40.2 | −0.44% | **+0.36%** | 0.89 | 1.28 |
| paper, xStock | 1,317 | 21.7 | −0.79% | −0.62% | 0.64 | 0.79 |
| VTS, all | 7,851 | 24.8 | −0.96% | −0.60% | 0.47 | 0.61 |
| VTS, crypto | 1,040 | 19.4 | −2.95% | −1.68% | 0.39 | 0.56 |
| VTS, xStock | 6,811 | 25.7 | −0.65% | −0.44% | 0.52 | 0.63 |

- Paper average win is **$4.67** and average loss **−$2.43**, on about $40 positions.
- **Paper by strategy** (n ≥ 20, net expectancy, net profit factor):
  - vwap_pullback 540, −0.70%, 0.98
  - morning_star 387, −0.17%, 0.85
  - strong_bull_trend 351, −1.24%, 0.72
  - sma_trend_ride 287, −1.13%, 0.53
  - pivot_shift 184, −0.61%, 0.48
  - inside_bar_reversal 70, +0.24%, 0.89
  - reverse_impulse 64, +0.10%, 0.83
  - vwap_bounce 55, −1.10%, 0.18
  - support_bounce 36, −1.08%, 0.17
  - range_trading 22, −0.19%, 0.69
- **Every VTS strategy is negative net.**
- **What the gross-to-net gap shows:** crypto has a small gross edge that fees remove.

**12. Positive pockets after costs.** None distinguishable from zero.
- **Paper:** 52 overlapping cells were examined (strategy × class, class, UTC entry hour, regime).
  - The best cells: entry hour 05 UTC (n=56, +1.00%, standard error 0.98), 06 UTC (+0.68%, SE 1.13), 21 UTC (+0.51%, SE 0.70), and the unstable high-volatility regime (n=132, +0.29%, SE 0.39).
  - Every one has a standard error larger than its mean.
- **VTS:** no positive cell among 59; the best is −0.43%.

**13. Holding time and exits**
- **Median hold:** paper 349 min crypto and 257 min xStock; VTS 598 and 347. The 90th percentile is 33–70 hours.
- **Share of stop-outs:**

  | population | stop-outs (avg) | target hits (avg) | other |
  |---|---|---|---|
  | paper crypto | 59% (−4.9%) | 38% (+5.9%) | trailing 2% |
  | paper xStock | 78% (−2.0%) | 21% (+3.9%) | |
  | VTS crypto | 80% (−6.0%) | 19% (+9.7%) | |
  | VTS xStock | 73% (−1.8%) | 24% (+2.7%) | |

- There are no time-based exits in paper beyond a handful.

**14. Naive baselines.** **NOT BUILT.**
- No random-entry run through the same exits, and no buy-and-hold comparison.
- The closest thing is a 2026-09 crypto grid of 120 target/stop/horizon cells on random entries. All were negative at a 4-hour horizon, but it was not a same-exit comparison against the strategies.

---

## D. Strategy development

**15. The 19 strategies**
- **Trend:** sma_trend_ride; strong_bull_trend (Donchian breakout); dhma (Hull moving average).
- **Momentum and breakout:** breakout; orb (opening-range breakout, xStock-only, currently off).
- **Mean reversion:** vwap_pullback; vwap_bounce; mean_reversion (RSI); range_trade (Bollinger and ADX).
- **Price patterns:** morning_star; inside_bar_reversal; reverse_impulse (pin bar); support_bounce; abcd_long (harmonic); liquidity_trap.
- **Hybrid and other:** pivot_shift; adaptive_flow; volatility_edge; defensive_hedge (decorrelation from BTC).
- **What is switched on:** 18 on for crypto, 10 on for xStocks; orb is off in both.
- Two new ideas are under review and not yet coded: an opening-range idea, and "DejaBrew" (repeating intraday patterns).

**16. How parameters were chosen**
- Crypto parameters are original design values with no recorded provenance. xStocks inherited the crypto values.
- **Sweeps that ran:**
  - a 7-candidate liquidity sweep on about 1.4 days of data;
  - a 70/30 geometry sweep over 5 strategies × 2 settings, where only one setting held up out of sample (vwap_bounce stop multiple 0.75: train +0.19R, test +0.125R);
  - regime and volatility recalibration studies;
  - a factor backtest;
  - opening-range variants (2 per study; the largest covered 154 mornings and 2,391 product-sessions);
  - an xStock retrospective.
- **Tuning and evaluation mostly used the same data.**
- **There is no trial ledger.** At least about 20 named variants were tried; hundreds of informal slices are likely.

**17. Out-of-sample practice**
- A written study rule requires labelling work exploratory or confirmatory, with confirmation on later dates.
- **Executed splits:**
  - the opening-range study: discovery Nov 2–20, holdout Nov 23–27, forward Nov 30 – Dec 3; a later study reused the same splits;
  - the 70/30 geometry sweep.
- **No walk-forward is running.**
- **No data is sealed and unseen.** Only future data is truly held out.

**18. Gates and filters, in pipeline order**
1. **Screener:** minimum volume $250–500k, a liquidity score floor, a volatility ceiling.
2. **Signal quality engine:**
   - minimum final score 0.35 and regime weight 0.30;
   - ADX/DI minimums: crypto 25/25 with momentum 0.005, xStock 18/18 with momentum 0.002 (possibly shadow-only since July; unverified).
3. **Return gate:**
   - minimum expected return by regime, 1.25–3.0%;
   - minimum reward-to-risk about 1.0–2.9;
   - a cap on target distance of about 6 ATR;
   - a 1.1× cost safety buffer.
4. **Ready-to-buy pool:** refreshed every 30 s, minimum confidence 0.55, prices no older than 300 s.
5. **Order-book depth check:** crypto needs 3 levels covering 3× the order; xStock needs 1 level covering 2×.
6. **Caps:** at most 2 positions per underlying.
- **Several thresholds were tuned on results:** a multi-model consensus round, the liquidity-score floor, the target-reach limit and the sizing parameters.

---

## E. Stored records

**19. Per-signal records: yes.**
- **Volume:** 1.8–2.5 million evaluation rows per day; 15 days kept hot and 312 million archived since May 5, 2026.
- **Each row records:**
  - the stage where the signal stopped: pre-filter, strategy-internal, risk/cost, quality score, price check, fill, or admitted;
  - the feature values;
  - each gate's observed value against its threshold;
  - the regime and the strategy.
- **Rejected signals' forward outcomes are NOT stored.**
- **Counterfactuals that do exist:**
  - 98,889 near-miss candidates with simulated net P&L (Jul 14 – Dec 3);
  - 57k alternate-regime evaluations;
  - 393k alternate-exit variants of VTS trades.

**20. Trade path (MFE/MAE).** **Not stored anywhere.**
- Paper trades keep entry, exit, stop, target, ladder rungs, fees and slippage.
- VTS keeps entry, exit, gross and net P&L and the exit reason.
- Old MFE/MAE columns sit in unused tables.
- The path could be rebuilt from the 1-minute bars within their retention window.

---

## F. Constraints

**21. Capital**
- **Paper balance:** about $824.
- **Live capital:** NOT ESTABLISHED; documents mention figures from about $880 to a $2,250 anchor.
- **Paper limits:**
  - each position at most 5% of the balance (about $40);
  - total exposure at most 100%, about 20 slots;
  - 2% risk per position;
  - a kill switch at a 15% rolling 24-hour realized loss.

**22. Compute**
- A laptop: 4-core i7 with no discrete GPU.
- Two small 4-vCPU cloud servers.
- A managed Postgres database.
- No GPU and no research budget. The real binding limit is AI-model usage caps.

**23. Stack**
- **Application:** TypeScript on Node 20 (Express, React, Drizzle) and Postgres.
- **Data:** stored in partitioned Postgres tables. The archive is gzipped JSON lines; Parquet export exists but is off.
- **No machine-learning, statistics or backtesting libraries.** Analysis is done with TypeScript scripts and SQL. Python could be added.

**24. The method this session has already proposed** (research lead's draft r1, not yet through review)

An edge is a repeatable improvement in an attainable decision, after costs, at the same capital and risk. Every forecast is recorded as made, with what was knowable then, and later scored against what happened.

**Each candidate follows one path:**
1. an observed contrast;
2. a theory, with a rival theory;
3. a forecast (a probability, a range, and the time to exit);
4. the simplest model that fits: a base rate first, then a regularized model or shallow tree, fitted on earlier data, calibrated, then frozen;
5. a decision compared against standing aside and against the current strategy.

**How confidence is stated:**
- calibration and Brier scores;
- interval scores;
- effective independent session-days;
- bounds against a hurdle declared in advance.

**How searching stays honest:**
- Every look is logged, with alpha-spending of 1/[j(j+1)].
- A negative result triggers alternative explanations, each with an observation that would separate it.

**The method's own test:** it is judged going forward against a frozen simple alternative.

The draft draws on asset pricing, weather forecasting, epidemiology, clinical prediction, insurance and credit, and reliability engineering.
