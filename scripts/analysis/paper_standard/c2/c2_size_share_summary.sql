-- B-PAPER-STANDARD-REGISTRATION pre-audit §C2 — size as a share of reconstructed money held at each open, by anchor side and class.
-- Expected share if size is a pure multiple of getMoneyHeld: max_position_percent_pct 5 x buffer 0.97 = 0.0485.
with a as (select anchor_version v, new_balance b, occurred_at t from portfolio_anchor_events where mode='paper' and anchor_version in (5,6)),
o as (select c.id, c.opened_at, c.asset_class, c.quantity*c.entry_price nz,
   case when c.opened_at < (select t from a where v=6) then 5 else 6 end v
  from closed_trades c where c.mode='paper' and (c.close_reason is null or c.close_reason not in ('never_filled','hard_reset'))
   and c.opened_at >= '2026-11-19T07:41:46Z' and c.opened_at < '2026-11-20T21:00:00Z'),
m as (select o.*, a.b
  + (select coalesce(sum(quantity*entry_price),0) from closed_trades s where s.mode='paper' and s.opened_at < a.t and (s.closed_at is null or s.closed_at > a.t) and (s.close_reason is null or s.close_reason not in ('never_filled','hard_reset')))
  + (select coalesce(sum(coalesce(reconstructed_net_pnl,pnl)),0) from closed_trades r where r.mode='paper' and r.closed_at >= a.t and r.closed_at < o.opened_at and (r.close_reason is null or r.close_reason not in ('never_filled','hard_reset'))) mh
  from o join a on a.v=o.v)
select v, asset_class, count(*) n, round(min(mh)::numeric,2) mh_min, round(max(mh)::numeric,2) mh_max,
  round(percentile_cont(0.5) within group (order by mh)::numeric,2) mh_med,
  round(percentile_cont(0.5) within group (order by nz)::numeric,2) nz_med,
  round(percentile_cont(0.5) within group (order by nz/mh)::numeric,5) share_med,
  round(min(nz/mh)::numeric,5) share_min, round(max(nz/mh)::numeric,5) share_max
from m group by rollup(1,2) order by 1,2;
