-- B-PAPER-STANDARD-REGISTRATION pre-audit §C2 — the getMoneyHeld before/after reconstruction for every paper anchor event.
-- before = prior balance + entry cost of positions open across the prior anchor + realized P&L between the anchors;
-- after = new balance + entry cost of positions open across the new anchor (guardrail-settings.ts:214 terms).
with ev as (
  select anchor_version v, new_balance b, occurred_at t,
         lag(new_balance) over (order by anchor_version) b_prev,
         lag(occurred_at) over (order by anchor_version) t_prev
  from portfolio_anchor_events where mode='paper'
), x as (
  select ev.*,
   (select coalesce(sum(quantity*entry_price),0) from closed_trades c where c.mode='paper' and c.opened_at < ev.t_prev
      and (c.closed_at is null or c.closed_at > ev.t_prev) and (c.close_reason is null or c.close_reason not in ('never_filled','hard_reset'))) s_prev,
   (select count(*) from closed_trades c where c.mode='paper' and c.opened_at < ev.t_prev
      and (c.closed_at is null or c.closed_at > ev.t_prev) and (c.close_reason is null or c.close_reason not in ('never_filled','hard_reset'))) n_prev,
   (select coalesce(sum(coalesce(reconstructed_net_pnl,pnl)),0) from closed_trades c where c.mode='paper' and c.closed_at is not null
      and c.closed_at >= ev.t_prev and c.closed_at < ev.t and (c.close_reason is null or c.close_reason not in ('never_filled','hard_reset'))) r_prev,
   (select count(*) from closed_trades c where c.mode='paper' and c.closed_at is not null
      and c.closed_at >= ev.t_prev and c.closed_at < ev.t and (c.close_reason is null or c.close_reason not in ('never_filled','hard_reset'))) rn_prev,
   (select coalesce(sum(quantity*entry_price),0) from closed_trades c where c.mode='paper' and c.opened_at < ev.t
      and (c.closed_at is null or c.closed_at > ev.t) and (c.close_reason is null or c.close_reason not in ('never_filled','hard_reset'))) s_new,
   (select count(*) from closed_trades c where c.mode='paper' and c.opened_at < ev.t
      and (c.closed_at is null or c.closed_at > ev.t) and (c.close_reason is null or c.close_reason not in ('never_filled','hard_reset'))) n_new
  from ev where t_prev is not null
)
select v, t, b_prev, round(s_prev::numeric,2) s_prev, n_prev, round(r_prev::numeric,2) r_prev, rn_prev,
  round((b_prev+s_prev+r_prev)::numeric,2) mh_before, b, round(s_new::numeric,2) s_new, n_new,
  round((b+s_new)::numeric,2) mh_after,
  round((b+s_new - (b_prev+s_prev+r_prev))::numeric,2) delta,
  round((b-b_prev)::numeric,2) rebase
from x order by v;
