-- B-ACCUMULATION-GATE objective 3 dry run, VTS population, per (class x canonical strategy). NOT decision-grade.
-- Denominator: closed before cut, non-shadow, non-twin. Outcome link (exit_decision_archive) is NOT applied here: the hot
-- exit_decision_archive reaches back only to 2026-11-01 (ret.csv), so a linked count is a Step-3 read. Epoch boundary = stamp (lead).
set statement_timeout='300s';
with c as (select timestamptz '2026-12-06 11:00:00+00' cut),
e as (select 'crypto_spot'::text cls, timestamptz '2026-11-07 15:14:58+00' ep union all select 'xstock_spot', timestamptz '2026-11-07 19:06:15+00')
select v.asset_class cls, case when v.strategy='range_trading' then 'range_trade' else v.strategy end strat,
  count(*) n_total,
  count(*) filter (where v.opened_at >= e.ep) n_total_in_epoch,
  count(*) filter (where v.opened_at >= e.ep and v.entry_fee_rate is not null) w_entry_fee_rate,
  count(*) filter (where v.opened_at >= e.ep and v.chosen_entry_mode is not null) w_entry_mode,
  min(v.opened_at) filter (where v.opened_at >= e.ep) first_in_epoch
from vts_open_trades v, c, e
where e.cls=v.asset_class and v.closed and v.closed_at < c.cut and v.opened_at < c.cut
  and not coalesce((v.context->>'shadow')::boolean,false) and strpos(v.id,'_twin')=0
group by 1,2 order by 1,2;
