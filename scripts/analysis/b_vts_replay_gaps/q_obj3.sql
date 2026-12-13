with a as (
  select id, asset_class, vts_trade_id, replay_outcome->>'outcome' oc, evaluated_at,
         case when vts_trade_id like 'vsig_p10_%' then split_part(vts_trade_id,'_',3)::bigint end vms,
         pair_symbol sym, strategy strat
  from regime_factor_alternates
  where source_type='vts_trade' and replay_completed_at is not null
    and replay_outcome->>'outcome' in ('unreplayable_real_rejected','admitted_breakeven')),
sig as (select distinct vts_trade_id, asset_class, vms, sym, strat from a where vms is not null),
t as materialized (select id, symbol, strategy, asset_class, (regexp_match(id,'_([0-9]+)$'))[1]::bigint tms from vts_open_trades where asset_class='crypto_spot'),
sj as (
  select sig.vts_trade_id, min(t.id) tid, count(t.id) n
  from sig left join t on t.asset_class=sig.asset_class and t.symbol=sig.sym and t.strategy=sig.strat and t.tms between sig.vms-5000 and sig.vms
  group by sig.vts_trade_id),
m as (
  select a.id, a.asset_class, a.oc, a.evaluated_at, a.vts_trade_id like 'vsig_%' is_vsig,
         case when a.vms is null then (select o.id from vts_open_trades o where o.id=a.vts_trade_id)
              when sj.n=1 then sj.tid end tid
  from a left join sj on sj.vts_trade_id=a.vts_trade_id)
select m.asset_class, m.oc, m.is_vsig, count(*) n, count(m.tid) joined,
  count(*) filter (where exists (select 1 from exit_decision_archive e where e.trade_id=m.tid and e.pnl_pct is not null)) arch_pnl,
  min(m.evaluated_at)::text oldest, max(m.evaluated_at)::text newest
from m group by 1,2,3 order by 1,2,3;
