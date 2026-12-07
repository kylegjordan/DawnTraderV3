-- B-PAPER-STANDARD-REGISTRATION pre-audit §C2 — median paper open size either side of the v6 re-anchor, by asset class,
-- plus the module_constants exclusion read (the third settings surface besides guardrails_v2 and deploys).
-- The split uses the anchor's exact instant (portfolio_anchor_events.occurred_at, 07:41:46.30997Z), not a truncated second:
-- one crypto open (SKR/USD, 07:41:46.085Z) precedes the anchor by 225 ms and was sized off the pre-anchor money held.
with t as (select opened_at, asset_class, quantity*entry_price nz from closed_trades
  where mode='paper' and (close_reason is null or close_reason not in ('never_filled','hard_reset'))
  and opened_at >= '2026-11-19T07:41:46Z' and opened_at < '2026-11-20T21:00:00Z')
select case when opened_at < (select occurred_at from portfolio_anchor_events where mode='paper' and anchor_version=6)
            then 'before' else 'after' end side, asset_class, count(*) n,
  round(percentile_cont(0.5) within group (order by nz)::numeric,2) med, min(opened_at) first_open, max(opened_at) last_open
from t group by rollup(1,2) order by 1 desc,2;
-- LIMITATION: updated_at holds only the latest write per row, so a write inside the window later overwritten is invisible here.
select module_name, asset_class, constant_name, value, updated_at, updated_by from module_constants
 where updated_at >= '2026-11-19T00:00:00Z' and updated_at < '2026-11-21T00:00:00Z' order by updated_at;
select count(*) mc_rows_total, max(updated_at) newest from module_constants;
