# #707 bar fix — PRE-REGISTERED PREDICTION: what the fix does to every ATR consumer, and the worst-case dollar risk (r1, draft)

- **Owner:** CC-C (ANALYST Claude), batch `B-XSTOCK-BAR-AVAILABILITY`, #707. **Asked by:** PM 1587060234734796873 (by 08:00Z Dec 29, before the deploy), on Langston's clearance condition 1587060118938329200.
- **Written:** 2026-12-28 ~11:10Z, **before** NEW's Dec 29 03:20–08:00Z US-session read. Directions and formulas are fixed here; the size factor **k** is filled from NEW's read and nothing else in this note changes when it arrives.
- **Code read at:** `origin/migration/aws-supabase` @ `45540e39e`. Settings read live on staging (`module_constants`, `guardrails_v2`), 2026-12-28 ~11:00Z.

## 0. The one input: k

All xStock strategies take their ATR from one array: the stored 15m bars (`eval-cycle.ts:461` hands `ohlc` to the MCE; `:542` builds the strategies' candles from the same `ohlc`). Measured today (1587058302796308625): `ind_atr` equals ATR-14 on the stored bars, 5 of 5. The fix makes the oldest bars whole, so for each name **k = ATR-14 on whole bars ÷ ATR-14 on stored bars ≥ 1** (the inverse of the thinned-over-whole ratio PM and Langston quote).
- **Source of k:** NEW's Dec 29 read, ATR-14 window ending 21:00Z Dec 28 (all 14 bars US session, first and last bar time printed), per name. **The population is the names that actually opened an xStock paper or VTS position** (Langston 1587064131356196885: entries decide, not names with a bar), each with its stop distance % and round-trip fee %. Reported as median, p90 and max, and **per name for the tail** (a stop is a per-name test, not a mean).
- **Not a source of k:** PM's 10:25Z pre-open read (148 of 161 within 5 %, 10 of 71 thin names under 95 %, worst 0.781 ⇒ k ≤ 1.28). Used below only as a bracket until NEW's read lands. **Withdrawn (2026-12-28 r1 amendment, before any data):** the ~0.62 figure (first posted by Langston 1587051232017645651 at 10:15:01Z as a one-day SIMULATION of the cutoff, Dec 23 14:30–21:00Z, and relayed by PM 1587051445180432465 49 s later) is ATR-56, the DBS normaliser, and is never a stop input; it was a bracket in the first draft and is removed.

## 1. Every setting that multiplies ATR, its direction, and its size in k

| # | consumer (xStock opens, last 21 d, n = 376) | where | setting (live) | effect of k |
|---|---|---|---|---|
| 1 | **strong_bull_trend stop** (202, 54 %) | `strong-bull-trend.ts:153` | `stop_loss_atr_multiplier` 3.0 | stop distance **× k exactly** |
| 2 | strong_bull_trend target | `:154` | `target_exit_atr_multiplier` 6.0 | × k |
| 3 | strong_bull_trend breakout gate | `:137-138` | `breakout_buffer_atr_mult` 0.15 | stricter (fewer pass): the bar must close k× further above the N-bar high. The N-bar high itself also rises on whole bars (not an ATR effect), same direction |
| 4 | strong_bull_trend anti-exhaustion gate | `:145` | `anti_exhaustion_atr_mult` 1.5 | looser (more pass) |
| 5 | **vwap_pullback stop** (60, 16 %) | `strategy-engine.ts:261` | `stop_atr_mult_vwap` 0.5, `stop_atr_mult_low24h` 0.10 | stop = min(VWAP − 0.5·ATR, 24h low + 0.10·ATR): the VWAP leg moves down with k, the 24h-low leg up; distance grows by **at most** 0.5·ATR·(k−1) plus the entry move in row 6 |
| 6 | vwap_pullback entry | `:242` | `entry_atr_premium` 0.10 | entry rises by 0.10·ATR·(k−1) |
| 7 | vwap_pullback target | `:262-266` | `target_atr_offset_high24h` 0.25 | max(24h high − 0.25·ATR, entry + 2R): the anchor leg falls, the 2R leg rises with the stop |
| 8 | **pivot_shift stop** (32, 9 %) | `pivot-shift.ts:180-181` | `stop_loss_atr_multiplier` 1.5 | stop = max(pattern low, entry − 1.5·ATR): × k only where the ATR leg binds; a larger ATR makes the pattern low bind more often, so **≤ × k** |
| 9 | pivot_shift target | `:183` | `target_exit_atr_multiplier` 3.0 | × k |
| 10 | morning_star target (53, 14 %) | `morning-star.ts:176` | `target_exit_atr_multiplier` 2.5 | × k. **Its stop is not ATR** (`:174`, pattern low × (1 − buffer)): unchanged |
| 11 | **Reach ceiling** | `eval-cycle.ts:795` | `reach_atr_max` 6.5 SBT / 6.0 vwap_pullback / 4.0 default | SBT, pivot_shift and morning_star targets are fixed ATR multiples (6.0, 3.0, 2.5), so their ATRs-to-target do **not** move (#1052's spike). vwap_pullback's anchor target falls in ATR units ⇒ **more vwap_pullback signals pass** |
| 12 | DBS (all xStock) | `xstock_spot/pair-dbs.ts`, ATR-56 | `directional_bias.atr_period` 56 | the score is divided by ATR-56 ⇒ \|DBS\| shrinks ⇒ regime mix moves. **Measured by NEW's regime A/B test, not predicted here** |
| 13 | **Fee share of the stop → Net Expectancy** | — | xStock taker round trip ≈ 0.1998 % (#1010) | the fee is fixed in price while stop and target both scale by k, so `min_rr` reads the same at any k (scale-invariant) and **the fee's share of the stop falls by 1/k**. Langston's row-52 census (strong_bull_trend xStock `stop_hit`, 12 rows, his window): tightest stop 0.2177 %, fee = 92 % of it; at k = 1.28 the intended share was ~72 %. **Hypothesis, his:** ATR understatement contributes to row 52's friction finding |
| 14 | range_trading stop (7, 2 %) | `strategy-engine.ts:886`, ATR at `:849` (the shared ATR-14, `:102`) | `range_trade.stop_atr_below_low` 0.5 | stop = range low − 0.5·ATR: distance grows by 0.5·ATR·(k−1); its ATR-sized minimum range width (`:849-852`) also widens, so fewer ranges qualify |
| 15 | mean_reversion entry (1) | `strategy-engine.ts:746` | `deviation_threshold_atr_mult` 1.5, floor 0.03 | the required deviation rises with k where it exceeds the floor (fewer entries). Its stop is a fixed buffer (`:777`): unchanged |
| — | vwap_bounce, sma_trend_ride (21, 6 %) | `strategy-engine.ts:989`, `:541` | — | stops are VWAP × multiplier and min(swing low, SMA) × multiplier: **no ATR term, unchanged** |
| — | trailing / break-even | — | — | **off in paper and VTS until after live (KD-36)**: no effect |

### 1b. Per-detector stop form over the enabled set, and the paired-read denominator [r1 amendment 3, Langston 1587095608865325279, before any data]

**Withdrawn:** my 13:07Z post's line that the arms' stop shift per decision is `Δatr × that strategy's multiplier`, readable from the provenance rows without recomputing. The forms differ per detector (table §1 and below), and several anchors move with the same truncation.

**The enabled set, read live** (`module_constants`, `module_name='strategy_gates'`, `asset_class='xstock_spot'`, 2026-12-28 ~13:20Z): **10 enabled** — breakout, inside_bar_reversal, mean_reversion, morning_star, pivot_shift, range_trade, sma_trend_ride, strong_bull_trend, vwap_bounce, vwap_pullback. **9 off** — abcd_long, adaptive_flow, defensive_hedge, dhma, liquidity_trap, orb (row dated 2026-05-18), reverse_impulse, support_bounce, volatility_edge. Every label in the dispatch (`vts-runner.ts:1668` onward) has a row, so no detector reaches xStock through the default-open path (`canonical-regime-strategy-map.ts:1243-1246`). ORB's ATR-free stop (`orb.ts:285`) therefore does not enter this prediction.

**Added to §1 (two enabled detectors it lacked, and one branch):**

| detector | stop | dStop/dATR | target | what ATR also gates |
|---|---|---|---|---|
| breakout | `rangeLow × stop_below_low_mult` (0.998), `strategy-engine.ts:673` | 0; the range low itself moves with whole bars | entry + range height (`:675`): no ATR | ATR sets the maximum range width and touch tolerance (`:641-645`) ⇒ which ranges qualify |
| inside_bar_reversal | `parentLow × (1 − buffer)`, `inside-bar-reversal.ts:190` | 0; parent low moves with whole bars | entry + 2.0 × effective ATR (`:191`): × k | the ATR guard returns null on a too-small ATR (`:175-178`) |
| vwap_pullback, override branch | `entry − ATR × stopAtrMultiplier` with entry = price + ATR × `entry_atr_premium` (`strategy-engine.ts:242,:254`) | `entry_atr_premium − stopAtrMultiplier`; the distance from entry is ATR × stopAtrMultiplier (× k) | entry + R × `targetAsRMultiple` | applies only where the strong-trend override is attached |

**Anchors move with the same truncation.** VWAP, 24h low and 24h high are in provenance (`ind_vwap`, `ind_low24h`, `ind_high24h`). The range low (range_trade, breakout), the parent low (inside_bar_reversal) and the pattern low (morning_star, pivot_shift) are not. ⇒ **A per-decision stop comparison between arms reads `resolved_stop_price` in each arm, or recomputes the stop; it is never derived from Δatr.**

**Denominator.** ATR can delete a decision, not only move its stop: `invalid_atr` (`strategy-engine.ts:238-241`), the inside_bar_reversal ATR guard, breakout's range width, and strong_bull_trend's breakout buffer and anti-exhaustion gates (`strong-bull-trend.ts:137-138,:145`). **A paired per-decision read is over decisions present in both arms.** Per detector it reports N in both, N in the stored-bar arm only, and N in the whole-bar arm only; only the first is graded, and the other two are reported as the population change. Falsifier 1 (strong_bull_trend stop × k) is graded on that both-arms set, where `Δstop = −Δatr × 3.0` holds exactly (`strong-bull-trend.ts:152-153`, entry = the bar close).

**Limit on k, from Langston's re-derivation (1587097637914681557, before any data).** Of 263 xStock opens since Dec 7 12:05Z, every ATR has 14 bars; what varies is the clock span. 14 bars of 15m need 3 h 30, so only opens at or after 18:00Z can hold 14 in-session bars: 42 of those 44 are contiguous, against 55 of 151 opens at 14:30–17:59Z. NEW's k (14 US-session bars ending 21:00Z) therefore describes the ATR of the 18:00–20:59Z opens. For an open before 18:00Z the ATR mixes overnight and pre-market bars, so its k can differ from that name's k. Falsifiers 1, 4 and 5 report the two bands separately, and k is applied without adjustment only to the later band. Whether an ATR part-built from overnight bars is the right volatility for a 14:30–18:00Z entry is a decision for Kyle (taxonomy outcome 2), not this prediction's to settle.

## 2. Worst-case dollar risk per xStock trade

**Size is fixed notional and does not see the stop** (`active-position-sizing.ts:262-263`): notional = balance × `max_total_exposure_pct` × `max_position_percent_pct` × 0.97. Paper today (`guardrails_v2`, mode paper): 100.00 % and 5.00 %; buffer `active_sizing.max_position_buffer_factor` 0.97. So a trade is about 4.85 % of the balance, about 20 trades fill the budget, and the daily-loss kill switch is 15.00 % of the balance.

**Measured, xStock paper opens, last 21 days (`closed_trades`, `asset_class='xstock_spot'`, `mode='paper'`, stop = `original_stop_price` else `stop_loss`), n = 376:**

| strategy | n | median notional | max notional | median stop | p90 stop | max stop | median $ at stop | max $ at stop |
|---|---|---|---|---|---|---|---|---|
| strong_bull_trend | 202 | $43.14 | $48.78 | 1.551 % | 3.063 % | 5.365 % | $0.68 | $2.36 |
| vwap_pullback | 60 | $44.40 | $48.47 | 0.975 % | 2.817 % | 3.310 % | $0.42 | $1.49 |
| morning_star | 53 | $44.80 | $48.32 | 0.718 % | 1.164 % | 2.029 % | $0.33 | $0.89 |
| pivot_shift | 32 | $44.00 | $48.52 | 0.449 % | 0.692 % | 1.218 % | $0.20 | $0.57 |
| others (4) | 29 | — | $48.48 | — | — | 2.426 % | — | $1.04 |

The max notional $48.78 implies a balance of about $1,006 (48.78 ÷ 0.0485). That figure is an inference from the sizing formula, not a balance read; the ratios below do not depend on it, and the paper anchor is read before any dollar figure goes to Kyle.

**At the fix:** the largest dollar risk sits on strong_bull_trend, whose stop scales exactly with k. Worst case per trade = $2.36 × k_max (the largest name's k among entries, not the median):
- bracket, PM pre-open worst (k = 1.28): **$3.02**, 0.30 % of about $1,006;
- **at NEW's k_max: filled on Dec 29.**

**Against the budget:** a full book of 20 trades all stopped at that worst case is 20 × $3.02 = **$60 at the 1.28 bracket, about 40 % of the 15 % kill switch (about $151)**. Two limits, stated: a stop is a ceiling only when the exit fills at the stop (an xStock gap through it can lose more, and k does not change that); and 20 simultaneous worst-case stops is an upper bound, not an expected day.

## 3. What would show this prediction wrong (checked on the first full US session after the rebuild's epoch)

1. strong_bull_trend median stop % rises by k_median (from NEW's read) within ±20 %, and its ATRs-to-target stays exactly 6.0.
2. morning_star, vwap_bounce, sma_trend_ride and mean_reversion stop % distributions do not move beyond their own week-to-week spread.
3. vwap_pullback's share of opens does not fall (row 11 predicts more of its signals clear the reach ceiling).
4. No xStock trade's dollar risk at the stop exceeds $2.36 × k_max × 1.05.
5. The round-trip fee's share of the stop on strong_bull_trend xStock entries falls by 1/k **per name**, against the 21 days before the epoch. **[r1 amendment 2, Langston 1587087623317364747, before any data]** Two changes, both computable from what §0 already requires:
   - **(a) Split by fee arm, not "same fee schedule".** The round trip is about 0.20 % on taker entries and 0.077–0.079 % on maker entries (`entry_fee_rate` −0.0002). That 2.6× gap is far larger than the predicted move, so a change in the maker/taker mix between the two windows could explain either outcome. The test runs **separately for each arm**, split on `entry_fee_rate`.
   - **(b) Grade the tail per name, not by k_median.** PM's pre-open read puts k_median near 1.00 (148 of 161 within 5 %), so a fleet-median test predicts about no change and cannot fail. The deciding set is the tail names in NEW's read (those with k ≥ 1.05). Each is tested against its own k, with k_median kept only as a fleet description. A tail name with fewer than 3 entries in either window is reported, not graded.
   - **[r1 amendment 4, Langston 1587112773622567165, before any data] (b) is replaced: the graded unit is the ENTRY, not the name.** His count at `c6376654c` (`closed_trades`, paper, `xstock_spot`, `strong_bull_trend`, opened in the 21 days to Dec 28; n=202, the §2 population): 8 of 159 (name, arm) cells reach n≥3 and 0 of 195 (name, arm, day) cells do, so a per-name n≥3 rule over a one-session post window could not grade a single cell.
     - **The statistic.** For each post-epoch entry e on name n: `r_e = (stop%_e / S_n) / k_n`, where `S_n` is the median stop % of name n's strong_bull_trend entries in the 21 pre-epoch days (both arms) and `k_n` is that name's k from NEW's read. Fee share is `round-trip fee rate / stop %`, and each entry's fee rate is its own arm's known constant, so dividing it out is exact: the maker/taker mix cannot move `r_e`, which is what (a) was guarding against. (a) still holds for any POOLED fee-share figure this note reports.
     - **Pass:** the median of `r_e` lies in [0.8, 1.25] (the ±20 % of falsifier 1). **Fail:** outside it. Entries on a name with no pre-epoch entry are counted and reported, not graded.
     - **Priced now (`dt-sql`, same 202 rows, 2026-12-28 14:21Z):** 120 of 202 entries (59 %) had their name in the 21 days before their own day; 83 (41 %) had the same name and arm. Per session that is 0 to 24 gradable entries, median about 7. One session is therefore not enough to grade reliably.
     - **So the post window is a QUANTITY, not one session:** full US sessions after the epoch, until **12 gradable entries** have accumulated, capped at **8 sessions**; if the cap comes first, falsifier 5 is reported **ungradable** with its count, not passed.
     - **Time bands (§1b limit).** `k_n` is applied unadjusted only to opens at or after 18:00Z. Earlier-band entries are graded the same way and reported as their own row; a later-band pass with an earlier-band fail is written back as evidence on the §1b question (Kyle's, taxonomy outcome 2), not as a pass of this falsifier. Only about 17 % of opens fall in the later band (44 of 263 since Dec 7, §1b), so the later band alone would need roughly 6 or more sessions to reach 12; the later-band row is reported with its own count either way.
     - **Rider: k is one moment.** `k_n` comes from one read (window ending 21:00Z Dec 28) and is carried across 21 pre-epoch days and the post window. Asked of NEW's read: the per-name k at three window ends (19:00, 20:00, 21:00Z) so each tail name carries a spread. A name whose spread exceeds ±10 % is graded but flagged; if the read cannot give the spread, this rider stands as a stated limit of falsifier 5.
Any of these failing is a finding against this note, written back here with the data.
