-- B-PAPER-STANDARD-REGISTRATION pre-audit §C2 — row-level size control around the v6 re-anchor.
-- One row per paper open in [2026-11-19T07:41:46Z, 2026-11-20T21:00:00Z): its notional (quantity*entry_price)
-- and money held reconstructed at its open instant = anchor balance + entry cost of positions open across the
-- anchor instant + realized P&L closed between the anchor and this open (guardrail-settings.ts:214's three terms).
-- Window: start = v6 instant minus 24 h (the before-side's opening edge); end = 21:00Z, before the only sizing-path
-- commit that day (ee1728451, 21:57Z). Excludes never_filled / hard_reset closes, as recon does.
with a as (select anchor_version v, new_balance b, occurred_at t from portfolio_anchor_events
           where mode='paper' and anchor_version in (5,6)),
o as (select c.id, c.opened_at, c.asset_class, c.symbol, c.quantity*c.entry_price nz,
        case when c.opened_at < (select t from a where v=6) then 5 else 6 end v
      from closed_trades c where c.mode='paper'
        and (c.close_reason is null or c.close_reason not in ('never_filled','hard_reset'))
        and c.opened_at >= '2026-11-19T07:41:46Z' and c.opened_at < '2026-11-20T21:00:00Z'),
m as (select o.*, a.b
  + (select coalesce(sum(quantity*entry_price),0) from closed_trades s where s.mode='paper' and s.opened_at < a.t
       and (s.closed_at is null or s.closed_at > a.t) and (s.close_reason is null or s.close_reason not in ('never_filled','hard_reset')))
  + (select coalesce(sum(coalesce(reconstructed_net_pnl,pnl)),0) from closed_trades r where r.mode='paper'
       and r.closed_at >= a.t and r.closed_at < o.opened_at and (r.close_reason is null or r.close_reason not in ('never_filled','hard_reset'))) mh
  from o join a on a.v=o.v)
select v anchor_v, opened_at, asset_class, symbol, id, round(nz::numeric,4) notional, round(mh::numeric,4) money_held,
       round((nz/mh)::numeric,6) share
from m order by opened_at;
