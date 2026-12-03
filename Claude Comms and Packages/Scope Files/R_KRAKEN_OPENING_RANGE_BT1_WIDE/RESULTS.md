# R-KRAKEN-OPENING-RANGE — BT1 rules on every named product over all retained history (KD-179) — results (receipt)

Directive: PM Claude KD-179 (commit `975aa8708`), Kyle-directed. Kyle asked for everything to be retested, and asked why only one month was tested when the data reaches back to May. **The BT1 rules and both variants are unchanged** from the spot run (`../R_KRAKEN_OPENING_RANGE_BT1/RESULTS.md`) and the perp run (`../R_KRAKEN_OPENING_RANGE_BT1_PERP/RESULTS.md`). This run only adds products, history and each product's own fee. It is a baseline only: the edge search and any new variants wait for Coltrane's plan (KD-177).
Script: `scripts/analysis/kd179_bt1_wide_opening_range_backtest.py` (this commit). It is a copy of `kd130_bt1_opening_range_backtest.py`. The signal, entry and exit logic is untouched. Added:
- per-table fee, exchange and group maps;
- the holiday list;
- the clock-change open time (13:30 UTC before Nov 1, 14:30 UTC from it);
- the per-object verification lookup (`--basis`);
- de-duplication of minutes across input files;
- per-session bar counts.

Bar pull: `scripts/analysis/kd179/wide_bars_job.sh` (archive) and `scripts/analysis/kd179/live_bars_*.sql` (live tables). Run 2026-12-03 ~22:15Z by ANALYST Claude. **Exploratory, candle proxy, not decision-grade. Reviewed by Langston at `6277feed6` (Discord 1578162773186191441): the four pooled headline rows re-derived from `trades.csv`, receipt accepted as exploratory. The edits he asked for before KD-177 cites it are in this revision (spread bound, TSLA lead, ANT, Dec 3 window, crypto spot wording, flat-range statement).**

## Inputs (staging, read-only; local files not committed — re-pull with the job and queries and compare)
| source | what | rows | sha256 (local file) |
|---|---|---|---|
| warm archive, rehydrated month by month (`b75-rehydrate.ts`), filtered to the 18 named symbols, weekdays, 09:45–16:00 UTC | `xstock_spot`, `xstock_perp`, `crypto_spot` Apr–Nov 2; `crypto_perp` Aug–Nov 2 | 712,417 + header | `cb868ed8d20369a80212367616a1664eff1496e43c0d1a61f67686edca14bbf9` |
| live `xstock_spot_ohlc_1m` | Nov 1 – Dec 3 | — | `a78f303dc21a943efc71024b19a2cad13c5a5d0ab815355da0f6afa5e9b79a93` |
| live `xstock_perp_ohlc_1m` | Nov 1 – Dec 3 | — | `f2ae1e9bd55c34ceb4edae5af081ad3f9cecb5f0ecc5d431f612bd2c065bf0f1` |
| live `crypto_perp_ohlc_1m` | Nov 1 – Dec 3 | — | `f805e2633e7438466fd2b07bff5014a05a7a0fd9e6fc95bbd63188b4a2687a5d` |
| live `crypto_spot_ohlc_1m` | Nov 1 – Dec 3 | — | `bc2313fecf29b861bd3576fecc465447f1212a24a08db94182d7101f0a6edb39` |
| per-object verification record (`completeness.json` of each archive object) | `basis.csv`, 117 objects | — | `d3b3b92070c8d38e7ce2c120b80d01d0f96fa4bac25dfcd817a4cbedc4a34fce` |

Checks across inputs:
- 0 rows dropped for an unexpected exchange.
- 0 duplicate minutes across archive and live (Nov 1–2 overlap).
- The staging work folder was deleted after the pull.
- Output: `trades.csv` (2,391 product-sessions + header), sha256 `8822f940c770cf5f7e475e0a936aa5606d7a83651c50ac6d2cd81f0ff72beb62`.
- Full printed output: `run_output.txt`. Raw verification lines: `completeness.txt`.

## Calendar — one calendar drives every product
- **154 weekday mornings, 2026-04-27 .. 2026-12-03.** Excluded US market holidays: 05-25, 06-19, 07-03, 09-07, 11-26.
- Range: the 15 bars from the New York open. Signal: the first close beyond the range in bars open+15 .. open+59. A: enter at the next minute's open, exit at the close of the 10th held bar. B: stop at the opposite boundary, 1R target, stop checked first, expiry at the close of bar open+89.
- The BT1 blocks (discovery Nov 2–20, holdout Nov 23–27, forward Nov 30–Dec 3) are reported again below for the tie-out. The headline is all retained history.
- ⚠️ **The citable window ends Dec 2, the last certified day.** Dec 3 is still under revision (see the tie-out section), so the tables below include Dec 3 as run, and the through-Dec-2 figures are given beside them in that section. Excluding Dec 3 changes no sign and no decision.

## Fees — each product's own, per side
| product group | per side | round trip | source |
|---|---|---|---|
| xStock spot | 0.10% | 0.20% | `#1010` |
| crypto spot | 0.80% | 1.60% | `module_constants` / `#1010` — our current, lowest-volume (Tier-1) account-wide rate |
| xStock perps and crypto perps | 0.05% | 0.10% | Kraken Futures published default taker fee. ⚠️ **External, NOT RE-READ against the live schedule** (same figure and caveat as KD-178). |

**No spread line.** There are no stored quotes for the older months, so this run has no fee-plus-spread figure.

**Spread bound — why the negative verdict does not rest on the unchecked perp fee** (Langston's point 2):
- Measured full quoted spread at the fills, `../R_KRAKEN_OPENING_RANGE_BT1_PERP/quotes_at_fills.csv`: PF_SPYXUSD and PF_QQQXUSD only, 135 fills, Nov 2–Dec 3, **median 0.044%, p90 0.074%**, median quote age 2.3 s (re-computed this revision as (ask − bid) / mid).
- A round trip crosses half the spread twice, i.e. one full spread. **xStock perp gross is +0.021% (A) and +0.023% (B) over full history, +0.023% / +0.020% through Dec 2 — below one median crossing either way.** So the xStock perps lose before any fee, and the 0.05% perp fee figure — external and not re-read — does not carry the verdict.
- Not the same bound for every group, and stated rather than stretched:
  - **xStock spot:** its own measured median spread is 0.019% (SPY/QQQ, BT1). B gross +0.032% is above one spot crossing, so here the verdict rests on the fee — but that is the repo-sourced 0.10% per side (`#1010`), not an unchecked figure, and gross minus one crossing (≈ +0.013%) is far below it.
  - **crypto spot:** rests on the repo-sourced 0.80% per side fee.
  - **crypto perps:** A gross is negative (−0.094%). B gross is +0.009% over full history (n 102) but **+0.053% through Dec 2, the citable window (n 100)**; no crypto perp spread was measured, so for B the verdict rests on the external 0.05% fee. At the citable cut the margin is about six times tighter: a round trip under ~0.053% (≈0.027% per side, about half the published figure) would flip B's sign after fee. It stays negative at the published fee (−0.047%), so no sign and no decision changes. The two Dec 3 trades moved that mean by 0.044 percentage points on n ≈ 100, so this cell is bound by sample size more than by the fee — **the cell in this receipt most likely to be over-read** (Langston, Discord 1578167045189668936).
- These spreads are Nov–Dec and two symbols; they are not measured for the older months or the other products.
**Funding is ignored** on the perps. Every hold ends inside 90 minutes.

## Which history counts — verification basis, reported apart and never pooled
Every archive object carries its own verification record.
- **Counted as verified:**
  - `source-count-matched`: the archive object holds exactly the rows the table held, proven by count and checksum;
  - the live tables.
- **Reported apart:**
  - `unverified-legacy`: the `#1195` legacy months;
  - `gate-deployed-unrecorded`.

| table | months and basis (product-sessions) |
|---|---|
| xstock_spot | May–Oct source-count-matched · Nov–Dec live |
| xstock_perp | Apr–Oct source-count-matched · Nov–Dec live |
| crypto_spot | May–Oct source-count-matched · Nov–Dec live |
| crypto_perp | **Aug: unverified-legacy 18** · **Sep: unverified-legacy 20, gate-deployed-unrecorded 2**, source-count-matched 20 · Oct: source-count-matched 44 · Nov: source-count-matched 2, live 38 · Dec: live 6 |

**Only crypto perps have unverified days.** They come from 17 trades in Aug–Sep (results in their own section below).
Not fetched: a stray 2-row `xstock_perp` object dated 2025-01-15 (unverified).

## Coverage — first stored morning, and per month
- **First stored morning:**
  - xStock perps: Apr 29;
  - xStock spot and crypto spot: May 1;
  - SPCX spot: Jun 15;
  - crypto perps: Aug 19;
  - ANT spot: Nov 20.
- **Per product per month:** the full table is in `run_output.txt`, section *"coverage + bar completeness per product per month"*. It gives sessions, event, no_event, data_gap, gap_after_event, window bars got/expected, pre-window bars got/expected, and basis.
- **Window bars** (open to open+89): near complete for xStock spot.
- **Pre-window bars** (ATR only, never a filter): often partial for xStock spot (e.g. AAPL May 2,790 of 4,500). Complete for the perps except April (225 of 450).
- **Data gaps:**
  - ETH/USD: Oct 8 (window bars 1,260 of 1,980), Nov 2;
  - PF_XBTUSD: Aug 9 of 9, Sep 10;
  - SPCX Oct and ETH May: 1 gap after an event each.

## Results — all verified history, mean per trade, percent of entry (win counts from `run_output.txt`)
| product | n | A gross | A after fee | B gross | B after fee |
|---|---|---|---|---|---|
| SPY/USD | 139 | −0.011% | −0.211% (11/139) | −0.021% | −0.221% |
| QQQ/USD | 139 | −0.012% | −0.212% (22/139) | −0.094% | −0.294% |
| NVDA/USD | 129 | −0.017% | −0.217% | +0.006% | −0.194% |
| AAPL/USD | 113 | +0.007% | −0.193% | −0.011% | −0.211% |
| TSLA/USD | 123 | +0.023% | −0.177% | +0.220% | **+0.020%** (65/123) |
| GOOGL/USD | 115 | −0.020% | −0.220% | −0.078% | −0.278% |
| SPCX/USD | 96 | +0.140% | −0.060% | +0.192% | −0.008% |
| ANT/USD | 7 | +0.332% | +0.132% | +1.095% | +0.895% (n = 7, Nov 20 on) |
| **xStock spot, pooled** | **861** | **+0.014%** | **−0.186%** (221/861) | **+0.032%** | **−0.168%** |
| PF_SPYXUSD | 126 | −0.006% | −0.106% | −0.010% | −0.110% |
| PF_QQQXUSD | 132 | −0.002% | −0.102% | −0.041% | −0.141% |
| PF_NVDAXUSD | 127 | −0.026% | −0.126% | −0.059% | −0.159% |
| PF_AAPLXUSD | 98 | +0.037% | −0.063% | +0.070% | −0.030% |
| PF_TSLAXUSD | 123 | +0.112% | **+0.012%** (50/123) | +0.203% | **+0.103%** (69/123) |
| PF_GOOGLXUSD | 111 | +0.018% | −0.082% | −0.009% | −0.109% |
| **xStock perp, pooled** | **717** | **+0.021%** | **−0.079%** (202/717) | **+0.023%** | **−0.077%** |
| BTC/USD | 140 | −0.026% | −1.626% (1/140) | −0.040% | −1.640% |
| ETH/USD | 121 | +0.067% | −1.533% (2/121) | +0.103% | −1.497% |
| **crypto spot, pooled** | **261** | **+0.017%** | **−1.583%** (3/261) | **+0.027%** | **−1.573%** |
| PF_XBTUSD | 52 | −0.114% | −0.214% | +0.002% | −0.098% |
| PF_ETHUSD | 50 | −0.072% | −0.172% | +0.016% | −0.084% |
| **crypto perp, pooled** | **102** | **−0.094%** | **−0.194%** (31/102) | **+0.009%** | **−0.091%** |

**Unverified crypto perp days (Aug–Sep), not pooled with the above:**
- PF_ETHUSD n = 16: A after fee +0.020%, B after fee −0.040%.
- PF_XBTUSD n = 1: A −0.282%, B −0.530%.
- Pooled n = 17: A +0.002%, B −0.069%.

## Per month, pooled per group, verified only — A after fee / B after fee
| month | xStock spot | xStock perp | crypto spot | crypto perp |
|---|---|---|---|---|
| Apr | – | n 2: −0.025% / −0.624% | – | – |
| May | n 101: −0.292% / −0.256% | n 85: −0.170% / −0.174% | n 37: −1.680% / −1.662% | – |
| Jun | n 119: −0.151% / −0.151% | n 85: −0.060% / −0.055% | n 37: −1.387% / −1.415% | – |
| Jul | n 128: −0.154% / −0.135% | n 102: −0.056% / −0.018% | n 40: −1.587% / −1.739% | – |
| Aug | n 127: −0.168% / −0.157% | n 113: −0.028% / −0.048% | n 37: −1.623% / −1.632% | – |
| Sep | n 123: −0.162% / −0.163% | n 102: −0.072% / −0.062% | n 37: −1.525% / −1.502% | n 19: −0.125% / +0.018% |
| Oct | n 120: −0.245% / −0.259% | n 107: −0.128% / −0.134% | n 34: −1.651% / −1.673% | n 42: −0.222% / −0.203% |
| Nov | n 123: −0.140% / −0.110% | n 105: −0.049% / −0.063% | n 33: −1.571% / −1.161% | n 35: −0.131% / +0.167% |
| Dec (3 days) | n 20: −0.279% / +0.063% | n 16: −0.127% / +0.020% | n 6: −1.970% / −2.679% | n 6: −0.578% / −1.160% |

- **No group is positive after fee on A in any month.**
- Per product per month: `run_output.txt`, section *"per month, per product, verified only"*.
- PF_TSLAXUSD after fee is positive in 7 of 9 months on B (and 5 of 9 on A, which is not carried as a lead — see the last section).

## Per morning — the independent count is mornings, not trades
One morning's market drives every product, so trades on the same morning are not independent.
| group | trades | mornings with a trade | mornings with a positive mean (A after fee) | mean of morning means |
|---|---|---|---|---|
| xStock spot | 861 | 147 | 26 | −0.196% |
| xStock perp | 717 | 151 | 37 | −0.079% |
| crypto spot | 261 | 145 | 2 | −1.593% |
| crypto perp | 102 | 54 | 12 | −0.195% |

All products together: 1,941 verified trades, with at least one trade on 151 of the 154 calendar mornings.

## B exits and long/short (verified)
- **B exits (expiry / target / stop):**
  - xStock spot 571 / 140 / 150;
  - xStock perp 475 / 129 / 113;
  - crypto spot 92 / 85 / 84;
  - crypto perp 35 / 33 / 34.
  - No bar touched both stop and target in any group.
- **Long vs short after fee, A / B:**
  - xStock spot: long n 449, −0.177% / −0.129%; short n 412, −0.197% / −0.210%.
  - xStock perp: long n 376, −0.087% / −0.090%; short n 341, −0.070% / −0.062%.
  - crypto spot: long n 128, −1.597% / −1.621%; short n 133, −1.570% / −1.527%.
  - crypto perp: long n 46, −0.223% / −0.052%; short n 56, −0.170% / −0.124%.
- The short side is directional research only.

## ⚠️ Flat-range perp mornings (measured from `trades.csv`; NOT RE-READ by a second reader)
- **116 of the 717 verified xStock perp trades (16%) began from a range where all 15 bars sat at one price** (range high = range low). Every stored minute is present, but the perp evidently did not trade, so the "breakout" is just the first price change.
- The same count is 0 for xStock spot, crypto spot and crypto perps.
- **By month:** Apr 2 of 2, May 28 of 85, Jun 43 of 85, Jul 24 of 102, Aug 10 of 113, Sep 8 of 102, Oct 1 of 107, Nov–Dec 0. So most of the problem is in the early, thin months.
- **Flat vs normal range, after fee:**
  - all perps pooled: flat A −0.085% / B −0.144% (n 116); normal range A −0.078% / B −0.064% (n 601). The verdict does not change either way.
  - PF_TSLAXUSD: flat n 18, A −0.003% / B −0.159%; normal range n 105, A +0.015% / B +0.148%. **The TSLA perp result comes from the normal-range mornings, not the flat ones.**
  - Per perp product with flat mornings excluded, after fee A / B: AAPL −0.061% / −0.023%, GOOGL −0.089% / −0.095%, NVDA −0.136% / −0.160%, QQQ −0.094% / −0.136%, SPY −0.094% / −0.104%, TSLA +0.015% / +0.148%.
  - **Excluding the flat-range trades changes no sign and no decision** — pooled, or for any single perp.
- **Disposition:** reported for KD-177. No rule was changed (the scope stays the baseline).

## Tie-out to the earlier receipts
- **KD-178 (perps, Nov 2–Dec 3): 46 of 46 trades exact.** PF_SPYXUSD B by block +0.134% / −0.527% / −0.273%, the same as KD-178.
- **BT1 spot (Nov 2–Dec 3): 119 of 119 events identical.** The only differences are the B expiry exits of the 5 Dec 3 trades:

| product | BT1 | now |
|---|---|---|
| AAPL | −0.377% | +0.114% |
| NVDA | −0.668% | +0.655% |
| QQQ | +0.075% | +0.239% |
| SPY | −0.041% | −0.060% |
| TSLA | +0.107% | +0.095% |

- Because of that, forward-block B after fee moves: SPY −0.315% → −0.320%, QQQ −0.293% → −0.252%.
- Why — **cause established (Langston, Discord 1578162773186191441): Dec 3 is a day still under revision.** BT1's input held 39,902 rows; the same filter today returns 40,058 (+156). Dec 3 had 8 xStock bar-certification failures (alert `bbbe4b01`, 755 revisions), and the xStock archive intake fail-stopped at 21:14:47Z with its retry buffer at the 50,000-frame bound (alert `51e2f701`). The +156 rows are that revision landing between the two pulls.
- **Outcome: working as designed** (bug taxonomy outcome 2) — late-arriving and revised bars are what the intake is built to accept. It is not a defect in either backtest.
- **Disposition:** the citable window ends **Dec 2**, the last certified day. Dec 3 is not re-run until the preserved buffer drains and Dec 3 is certified (alert `51e2f701`, owner ANALYST Claude).
- **Through Dec 2 (verified, 1,924 trades), A gross / A after fee / B gross / B after fee:**
  - xStock spot n 854: +0.017% / −0.183% / +0.035% / −0.165%;
  - xStock perp n 711: +0.023% / −0.077% / +0.020% / −0.080%;
  - crypto spot n 259: +0.025% / −1.575% / +0.046% / −1.554%;
  - crypto perp n 100: −0.076% / −0.176% / +0.053% / −0.047%;
  - PF_TSLAXUSD n 122: B after fee +0.102%.
  - Every sign matches the full table; no decision changes.
- BT1 blocks, B after fee (discovery / holdout / forward):
  - SPY spot +0.094% / −0.746% / −0.320%;
  - QQQ spot −0.123% / −1.217% / −0.252%.
- PF_TSLAXUSD A after fee by block: +0.220% / +0.144% / +0.178%.

## Absent products and sources
- **OpenAI:** no symbol in any stored table. `OPEN/USD` exists but is presumably Opendoor, so it was not used.
- **ANTx and SPCXx:** spot only (no perp listed). ANT has stored bars from Nov 20 only (7 trades).
- **CME ES/NQ reference:** no source exists in the system. **Missing.**

## Check made before posting
**PF_TSLAXUSD 2026-06-12, re-derived by hand from the raw archive bars.**
- Range: every bar 13:30–13:44 UTC is 402.16, so high = low = 402.16 (a flat-range morning).
- Signal: the 13:49 bar closes at 396.80, below the range, so this is a short. Entry is the 13:50 open, 396.80.
- **A:** the 10th held bar is 13:59, close 395.70, giving **+0.277%** gross.
- **B:** stop 402.16, target 391.44. From 13:50 to 14:59 the highest high is 397.40 and the lowest low is 391.95, so neither was touched. Expiry is the 14:59 close, 391.95, giving **+1.222%** gross.
- Both match `trades.csv`. **NOT RE-READ by a second reader.**

## What this does and does not show
**Shows:** on stored 1-minute candles for every named product, over all retained history (Apr 29 / May 1 → Dec 3, 154 calendar mornings), the move before costs is close to zero in every group:
- A gross: xStock spot +0.014%, xStock perp +0.021%, crypto spot +0.017%, crypto perp −0.094%.
- **So the fee decides the result.**
- After each product's own fee, every pooled group loses on both variants.
- Crypto spot does not work **at our current fee tier** (0.80% per side): 3 of 261 trades win. This is a statement about that fee, not about crypto spot at any fee.
- The perps lose least because their fee is the smallest, not because the move is bigger.
- No group is positive on A after fee in any single month.

**Positive results, and what they are worth:**
- **PF_TSLAXUSD B: +0.103% after fee, 69 of 123 winning — carried to KD-177 as a lead, not an edge.** One product out of 18, found after looking at all of them. TSLA's own order book is unmeasured, so whether +0.103% survives the spread is not known.
- PF_TSLAXUSD A (+0.012% after fee) is **not** carried: it is about a quarter of one median perp crossing (0.044%), so it is zero once the spread is paid.
- TSLA spot B (+0.020% after fee) is about one spot crossing (0.019%), so it is also zero after spread; not carried.
- **ANT/USD spot is the largest positive result — n = 7, A +0.132% / B +0.895% after fee — and it is noise at n = 7** (stored from Nov 20 only). Listed so it is not mistaken for an omission.

**Does not show:**
- whether these trades could actually be filled: no spread for the older months or for most products, and no order-book depth;
- funding cost;
- whether flat perp minutes are real trades (16% of perp trades start from a flat range);
- anything about the unverified crypto perp months beyond the 17 trades listed;
- a decision-grade edge in either direction.
