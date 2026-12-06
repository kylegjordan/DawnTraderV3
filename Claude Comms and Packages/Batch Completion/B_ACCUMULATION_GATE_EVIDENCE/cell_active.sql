-- B-ACCUMULATION-GATE objective 3 dry run, ACTIVE population, per (class x canonical strategy). NOT decision-grade.
-- Denominator: paper, opened and closed before cut, close_reason in the BOOKED vocabulary (trade-close-reason.ts:36),
-- minus the register (manual_stop/reset ids = the 17; MDB #1065, ANET #1066). Epoch boundary = module_constants stamp (lead only).
set statement_timeout='120s';
with c as (select timestamptz '2026-12-06 11:00:00+00' cut),
e as (select 'crypto_spot'::text cls, timestamptz '2026-09-15 11:59:22+00' ep union all select 'xstock_spot', timestamptz '2026-11-07 19:06:15+00'),
b as (
 select t.*, case when t.strategy_name::text='range_trading' then 'range_trade' else t.strategy_name::text end strat
   from closed_trades t, c
  where t.mode='paper' and t.opened_at < c.cut and t.closed_at < c.cut
    and t.close_reason in ('target_hit','stop_hit','trailing_stop_hit','max_holding_period','guardrail','engine_stop_cleanup','manual_stop','reset')
)
select b.asset_class cls, b.strat,
  count(*) n_booked_all,
  count(*) filter (where close_reason in ('manual_stop','reset') or id in ('8ec14a38-47f9-4c39-a0e9-9f6e29ef2292','b2a1dcd3-3696-4e66-9123-6ad3f2544166')) n_register,
  count(*) filter (where close_reason not in ('manual_stop','reset') and id not in ('8ec14a38-47f9-4c39-a0e9-9f6e29ef2292','b2a1dcd3-3696-4e66-9123-6ad3f2544166')) n_total,
  count(*) filter (where close_reason not in ('manual_stop','reset') and id not in ('8ec14a38-47f9-4c39-a0e9-9f6e29ef2292','b2a1dcd3-3696-4e66-9123-6ad3f2544166') and opened_at >= e.ep) n_total_in_epoch,
  count(*) filter (where close_reason not in ('manual_stop','reset') and id not in ('8ec14a38-47f9-4c39-a0e9-9f6e29ef2292','b2a1dcd3-3696-4e66-9123-6ad3f2544166') and opened_at >= e.ep and entry_fee_rate is not null) w_entry_fee_rate,
  count(*) filter (where close_reason not in ('manual_stop','reset') and id not in ('8ec14a38-47f9-4c39-a0e9-9f6e29ef2292','b2a1dcd3-3696-4e66-9123-6ad3f2544166') and opened_at >= e.ep and total_fee is not null) w_total_fee,
  count(*) filter (where close_reason not in ('manual_stop','reset') and id not in ('8ec14a38-47f9-4c39-a0e9-9f6e29ef2292','b2a1dcd3-3696-4e66-9123-6ad3f2544166') and opened_at >= e.ep and exit_price > 0) w_exit_price,
  count(*) filter (where close_reason not in ('manual_stop','reset') and id not in ('8ec14a38-47f9-4c39-a0e9-9f6e29ef2292','b2a1dcd3-3696-4e66-9123-6ad3f2544166') and opened_at >= e.ep and net_pnl is not null) w_net_pnl,
  min(opened_at) filter (where opened_at >= e.ep) first_in_epoch
from b join e on e.cls=b.asset_class
group by 1,2 order by 1,2;
