-- B-PAPER-STANDARD-REGISTRATION (row 8) P10 — S5(a): booked slippage against the modelled 0.05 % a leg, per class x leg.
-- Run: ssh root@188.245.193.8 "dt-sql --csv" < scripts/analysis/paper_standard/s5_query.sql
-- Window: edit the w(s,e) literals (dt-sql refuses any backslash, so no psql variables). Values = r12 §2 void window, the control.
-- Population: as control_population.sql (paper, closed, ORGANIC), TAKER legs only — a maker leg books 0 by construction.
-- Booked slippage, adverse positive, in dollars: entry_slippage = (fill - intended) x qty (order-placer.ts:78);
--   exit_slippage = (requested - fill) x qty (trade-pnl.ts:176), requested = target_exit_price.
-- booked_pct = 100 x slippage / (qty x leg reference): entry ref intended_entry_price, exit ref target_exit_price.
-- Modelled: 0.0005 a leg = 0.05 % (cost-model.ts:128-139; crypto exchange-defaults.ts:21 via friction.ts:29;
--   xStock friction.ts:40; perPairOverrides {} in both). delta_pct = booked_pct - 0.05.
-- GATE (r12 S5(a)): median delta_pct <= +0.02 in every cell with n >= 50; a cell with n < 50 reads INCONCLUSIVE.
-- LIMITATION: leg-notional basis. xStock is spread-only; its depth half is unearned. Committed-opens denominator and the
--   (b), (b2), (c) buckets DEPEND ON #1083 — not computed here, never reported as zero.
with w as (select timestamptz '2026-09-14T21:46:59Z' s, timestamptz '2026-09-28T21:46:59Z' e),
 t as (select * from closed_trades, w where mode='paper' and closed_at is not null
  and closed_at >= w.s and closed_at < w.e
  and metadata->>'admissionBasis'='organic'
  and close_reason is distinct from 'never_filled'),
 legs as (
  select asset_class, 'entry' leg, 100.0*entry_slippage/(quantity*intended_entry_price) booked_pct
    from t where chosen_entry_mode='taker' and intended_entry_price > 0 and quantity > 0 and entry_slippage is not null
  union all
  select asset_class, 'exit' leg, 100.0*exit_slippage/(quantity*target_exit_price) booked_pct
    from t where exit_fee_mode='taker' and target_exit_price > 0 and quantity > 0 and exit_slippage is not null),
 d as (select asset_class, leg, booked_pct - 0.05 delta_pct from legs)
select asset_class, leg, count(*) n,
  round(percentile_cont(0.5) within group (order by delta_pct)::numeric,6) median_delta_pct,
  round(avg(delta_pct)::numeric,6) mean_delta_pct,
  round(percentile_cont(0.9) within group (order by delta_pct)::numeric,6) p90_delta_pct,
  case when count(*) < 50 then 'INCONCLUSIVE (n<50)'
       when percentile_cont(0.5) within group (order by delta_pct) <= 0.02 then 'PASS' else 'FAIL' end verdict
from d group by 1,2 order by 1,2;
-- Coverage: taker legs that could NOT be graded (null slippage or null/zero reference), shown so a drop is never silent.
with w as (select timestamptz '2026-09-14T21:46:59Z' s, timestamptz '2026-09-28T21:46:59Z' e),
 t as (select * from closed_trades, w where mode='paper' and closed_at is not null
  and closed_at >= w.s and closed_at < w.e
  and metadata->>'admissionBasis'='organic'
  and close_reason is distinct from 'never_filled')
select asset_class,
  count(*) filter (where chosen_entry_mode='taker') taker_entries,
  count(*) filter (where chosen_entry_mode='taker' and (entry_slippage is null or coalesce(intended_entry_price,0) <= 0)) entry_ungraded,
  count(*) filter (where exit_fee_mode='taker') taker_exits,
  count(*) filter (where exit_fee_mode='taker' and (exit_slippage is null or coalesce(target_exit_price,0) <= 0)) exit_ungraded,
  count(*) filter (where chosen_entry_mode='maker' and coalesce(entry_slippage,0) <> 0) maker_entry_nonzero,
  count(*) filter (where exit_fee_mode='maker' and coalesce(exit_slippage,0) <> 0) maker_exit_nonzero
from t group by 1 order by 1;
