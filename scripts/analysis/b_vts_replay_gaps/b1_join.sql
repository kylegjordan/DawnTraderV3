with a as (
  select id, asset_class, vts_trade_id, replay_outcome->>'outcome' oc,
         case when vts_trade_id like 'vsig_p10_%' then split_part(vts_trade_id,'_',3)::bigint end vms,
         pair_symbol sym, strategy strat
  from regime_factor_alternates
  where source_type='vts_trade' and replay_completed_at is not null
    and replay_outcome->>'outcome' in ('unreplayable_real_rejected','admitted_breakeven')),
sig as (select distinct vts_trade_id, asset_class, vms, sym, strat from a where vms is not null),
t as materialized (select id, symbol, strategy, asset_class, (regexp_match(id,'_([0-9]+)$'))[1]::bigint tms from vts_open_trades),
sj as (
  select sig.vts_trade_id, count(t.id) n
  from sig left join t on t.asset_class=sig.asset_class and t.symbol=sig.sym and t.strategy=sig.strat and t.tms between sig.vms-5000 and sig.vms
  group by sig.vts_trade_id),
m as (
  select a.asset_class, a.oc,
    case when a.vms is not null then 'timekey' when a.vts_trade_id like 'vsig_%' then 'vsig_other' else 'id' end kind,
    case when a.vms is not null then least(sj.n,2)
         else (select count(*) from vts_open_trades o where o.id=a.vts_trade_id) end cand
  from a left join sj on sj.vts_trade_id=a.vts_trade_id)
select now()::text snap, asset_class, oc, kind, cand, count(*) n
from m group by 2,3,4,5 order by 2,3,4,5;
