with a as (
  select id, asset_class, vts_trade_id, replay_outcome->>'outcome' oc, evaluated_at,
         case when vts_trade_id like 'vsig_p10_%' then split_part(vts_trade_id,'_',3)::bigint end vms,
         pair_symbol sym, strategy strat
  from regime_factor_alternates
  where source_type='vts_trade' and replay_completed_at is not null
    and replay_outcome->>'outcome' in ('unreplayable_real_rejected','admitted_breakeven')),
sig as (select distinct vts_trade_id, asset_class, vms, sym, strat from a where vms is not null),
t as materialized (select id, symbol, strategy, asset_class, closed, closed_at, (regexp_match(id,'_([0-9]+)$'))[1]::bigint tms from vts_open_trades),
sj as (
  select sig.vts_trade_id, min(t.id) tid, count(t.id) n
  from sig join t on t.asset_class=sig.asset_class and t.symbol=sig.sym and t.strategy=sig.strat and t.tms between sig.vms-5000 and sig.vms
  group by sig.vts_trade_id),
m as (
  select a.id rid, a.asset_class, a.oc, a.evaluated_at,
         case when a.vms is null then a.vts_trade_id else sj.tid end tid, coalesce(sj.n,0) n
  from a left join sj on sj.vts_trade_id=a.vts_trade_id),
hot as (select distinct trade_id from exit_decision_archive where pnl_pct is not null)
select m.rid, m.asset_class, m.oc, m.evaluated_at::text, m.tid, m.n, t.closed, t.closed_at::text,
  (hot.trade_id is not null) hot
from m left join t on t.id=m.tid left join hot on hot.trade_id=m.tid;
