# Outside data: what published work says about its size (PM, 2026-12-27)

For row 124c (KD-275 baseline). Kyle asked, about 11:25Z: what was looked at, how it feeds confidence, how much influence, what experts say, and whether any real correlation has been found. PM's reading, a lead for the owner, not a ruling. "Read" = the paper's own text opened; "summary" = search summary only, to be opened before it is relied on.

| input | what was found | size | status |
|---|---|---|---|
| Company news (Ke, Kelly, Xiu, NBER w26186) | a news score ranks next-day stock returns; the effect is gone by about day 3 (fresh news: 4 days) | long-short 33 bps/day average; fresh 39, stale 23; large stocks 11 bps first day; small stocks 52 bps in 15 minutes. With their 10 bps cost and turnover control, net Sharpe peaks at 2.3 | read |
| Futures premium (BIS WP 1087, "Crypto carry") | a high premium of dated futures over spot is followed by lower spot returns (strongest at 3 months) and more crash-shaped returns; realized skew is significant on OKEx only | not a perpetual funding-rate test: treat as indirect for our funding input | read |
| Exchange flows (Chi, Chu, Hao, arXiv 2411.06327) | USDT into exchanges precedes higher ETH and BTC returns at 1-2 h; ETH inflows precede lower ETH returns; BTC inflows mostly nothing | adjusted R-squared 0.000-0.003 for USDT on ETH; USD 100M of USDT = +0.11% ETH, +0.065% BTC | read |
| Attention and momentum (Liu, Tsyvinski, NBER w24877) | both predict crypto returns a week ahead | one s.d. of Google searches = +1.84% next-week BTC | summary |
| Token unlocks (Keyrock, 16,000+ events) | about 90% followed by price pressure, starting up to 30 days before | industry study, method not seen | summary |
| Listings | positive listing-day returns | 2% to 33% by venue and period; one thesis finds reversal from day 1. Nothing found on delistings | summary |
| Stablecoin issuance (Lyons, Viswanath-Natraj) | no systematic effect on crypto prices | none | summary |
| Any published predictor (McLean, Pontiff, J. Finance 2016, 97 predictors) | returns shrink once published | 26% lower out of sample, 58% lower after publication | summary |
| Weight for a weak signal (Carver blog, 2017) | an optimiser with shrinkage gives a weak extra signal a small share | about 10% | read in part |

**Reading.** Real relationships exist, they are small and short-lived, and crypto evidence is thinner than stock evidence. DawnTrader's conservative crypto round trip (0.80% a side, `#1010`) is larger than every per-event intraday or daily effect read above, so an input like these can tilt a choice between trades, not justify a trade alone.

**Gaps for the owner:** (1) `w_max` has no value and no rule for setting it (scope §3f part 3); the weight should come from measured skill, with a small cap first. (2) No study read tests perpetual funding, open interest or long/short ratio as a predictor. (3) C3 stablecoin supply scored 2 for standing, yet the one direct study summarised here finds no effect. (4) 54 of 76 queue rows sat at the 0.60 ceiling, where a positive rating does nothing.
