# Edge research brief: how predictive trading algorithms are built, and where to look for edge

PM Claude, 2026-12-03, for KD-173 and KD-174. This brief is written from the established literature I already know. It is **not** a fresh web survey: Coltrane extends it with a current search for less mainstream methods. The group (the owner, Langston and Coltrane, KD-34) decides what we adopt, and Kyle agrees the order. Nothing here changes a setting.

Kyle's frame (KD-174): pockets in the data are **clues**. A clue becomes a theory. A theory is tested on data that did not produce it, and finally on **real-time** trades that have not happened yet. A single first-pass test is never the verdict (KD-173).

## 0. Clean the prices before slicing anything

Older records contain fills priced at a **midpoint** that no real order would have received. For example, `#962` found that 59% of xStock maker exits were booked at a price no bid ever reached, and some decision prices were the midpoint of a collapsed book. A pocket found on those prices is a pocket in our own bookkeeping, not in the market.

The check, per trade:
1. **Use the stamp where it exists.** Records written after the 8c work carry a price-basis stamp (`sided` or `mid`); the owner confirms which tables and dates carry it.
2. **Otherwise re-price against the recorded quote.** Take the last bid and ask at or just before each fill. A buy is repriced at the ask and a sell at the bid. A fill strictly inside the spread is flagged as a midpoint fill, and its P&L is recomputed at the executable side.
3. **Flag nonsense books.** A spread beyond a stated width, or a midpoint far from the last trade, means the quote itself is unusable.
4. **Unverifiable trades** (no quote near the fill) form their own bucket. They are reported but never pooled with verified trades.
5. **Report each result twice:** as booked and as repriced. A pocket that survives only on booked prices is dismissed.

The `strong_bull_trend` June to July 12 cell (117 of 117 targets hit) is the first candidate for this check.

## 1. The discipline: how predictive algorithms are made

This is the standard statistical-learning workflow, adapted to trading.

| stage | what it means for us | key source |
|---|---|---|
| **Label** | Decide what we predict. For a signal: did it reach target before stop, after costs, within its time limit? This is the "triple barrier" label. | López de Prado, *Advances in Financial Machine Learning* (2018) |
| **Features** | Everything known **at decision time** and nothing after it: regime, ATR, spread, time of day, DBS, volume, distance to the stop and target, strategy, recent volatility, what the wider market was doing. | same |
| **Model ladder** | Start simple and add complexity only when it earns its place: logistic regression → decision trees → random forests and gradient boosting → anything exotic. | Hastie, Tibshirani and Friedman, *The Elements of Statistical Learning* |
| **Meta-labeling** | The strategy proposes a trade; a **second model learns which proposals to skip** and how much to size the rest. This is Kyle's "learn when not to trade the losers", and it is the single best-fitting method for our data. | López de Prado (2018), ch. 3 |
| **Time-respecting validation** | Train on earlier dates, test on later ones, with a gap so overlapping trades cannot leak (purged and embargoed cross-validation; walk-forward). | same, ch. 7 |
| **Explain the model** | Ask the model which traits drive wins and losses (SHAP values). That is "what do the winners have in common", answered across every trait at once. | Lundberg and Lee (2017) |
| **Forward test** | The final proof is live paper trading on new days (Kyle's real-time test). | Study Framework, KD-138 |

## 2. Finding pockets: winners and losers compared

- **Subgroup discovery** (data-mining field) searches every combination of traits for groups whose win rate differs sharply from the average. It is built for exactly "big pockets or small pockets".
- **Contrast-set mining** (Bay and Pazzani, 2001) finds the traits that differ most between two groups: winners against losers.
- **Decision trees** split trades into readable rules ("regime X, spread under Y, before 15:00 → 41% win").
- **Clustering** (k-means, HDBSCAN) groups trades that look alike without being told the outcome; then each cluster's results are compared.
- **Parameter sweeps and heat maps.** Run each stop and target distance across a grid. Trust a **plateau** of good settings, never a single spike.

## 3. Keeping ourselves honest while searching widely

Slicing many ways guarantees that some slices look good by luck. This does not argue against searching. It argues for keeping score.
- **Trial ledger:** every slice, setting and model tried is counted and kept, including the failures (Study Framework §3).
- **Raise the bar with the count:** false-discovery-rate control (Benjamini and Hochberg, 1995); White's Reality Check (2000) and Hansen's SPA test (2005); the Deflated Sharpe Ratio (Bailey and López de Prado, 2014); and the Probability of Backtest Overfitting (Bailey, Borwein, López de Prado and Zhu, 2014). Harvey, Liu and Zhu (2016) argue that a new finance factor needs a t-statistic above about 3, not 2.
- **Minimum pocket size and effective sample:** one market morning drives every product, so count days, not trades.

## 4. Less mainstream methods, borrowed from other fields

| method | from | what it could do for us |
|---|---|---|
| **Survival analysis with competing risks** | medicine (Fine and Gray, 1999) | Models time-to-target against time-to-stop directly. Our stop/target data is exactly this shape. |
| **Conformal prediction** | statistics and machine learning (Vovk et al., 2005) | Puts a calibrated confidence level on each prediction: the "level of confidence" Kyle asked for. |
| **Multi-armed bandits / Thompson sampling** | clinical trials, online advertising | Runs many candidate pockets at small paper size and shifts weight to the ones that keep working. This is the real-time test, run efficiently. |
| **Genetic programming / symbolic regression** | evolutionary computing (Koza, 1992) | Machine-generates candidate trading rules: a "tool that generates algorithms". It overfits easily, so it lives inside the trial ledger. |
| **Regime detection: hidden Markov models, Bayesian online change-point detection** | speech recognition; Adams and MacKay (2007) | Labels market states so we can ask when not to trade at all. |
| ~~**Permutation entropy**~~ | physics (Bandt and Pompe, 2002) | **Ruled out by Kyle, 2026-12-03 (KD-175):** trading only when the market is orderly is not something we can rely on. |
| **Transfer entropy, mutual information** | information theory (Schreiber, 2000) | Finds lead-lag (does SPY move before the single names?) and ranks which features carry information. |
| **Causal inference: double machine learning, matching** | economics, medicine (Chernozhukov et al., 2018) | Tests whether a filter **causes** better results, not just coincides with them. |
| **Topological data analysis** | mathematics (Gidea and Katz, 2018) | Early-warning signals of market stress from the shape of price data. |
| **Order-flow toxicity (VPIN), Hawkes processes** | market microstructure (Easley, López de Prado and O'Hara, 2012); seismology | Detects when informed traders dominate the book, a bad time to enter. |
| **Block bootstrap and synthetic paths** | statistics | Re-runs a result on thousands of reshuffled histories to see how fragile it is. |
| **Fractional Kelly sizing** | information theory (Kelly, 1956) | Sizes a confirmed edge without risking ruin. It stays inside Kyle's risk envelope. |

## 5. The shape of our own tool (an "Edge Lab"), for the group to design

1. **Clean dataset:** executable prices (§0) and decision-time features, one row per signal, **including rejected signals**, so we can learn from what we skipped as well as what we took.
2. **Pocket finder:** subgroup discovery, contrast sets, trees and clustering, run over winners and losers.
3. **Candidate generator:** meta-label models, swept stop and target grids, genetic rules.
4. **Trial ledger and overfitting score** on every candidate.
5. **Time-split validation**, then **forward paper observation** of the survivors (bandit allocation).
6. **Promotion** through the Study Framework and the normal approval gates.

## 6. Limits, stated

- Data quality caps everything: the midpoint era, and the June to August archives that are unverified legacy (`#1195`).
- A 0.20% round-trip fee is a high bar for intraday xStocks.
- Edges decay, so forward monitoring never stops.
- Each run spends model usage, so it goes on Kyle's agreed list like any other work.
