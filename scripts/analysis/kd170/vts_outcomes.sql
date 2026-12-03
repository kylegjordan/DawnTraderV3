set statement_timeout='900s';
with t as (
  select id, symbol, strategy, entry_price, stop_loss, take_profit, opened_at,
         nullif((context->>'atrAtOpen')::numeric,0) atr_open
  from vts_open_trades
  where asset_class='xstock_spot' and closed and opened_at >= '2026-11-02 02:00Z'
    and left(id,4)='vts_' and id not like '%_twin'
), p as (
  select symbol, strategy, captured_at, round(resolved_stop_price,8) s, round(resolved_target_price,8) g, ind_atr
  from signal_eval_provenance
  where captured_at >= '2026-11-02 01:45Z' and asset_class='xstock_spot'
    and resolved_stop_price is not null and ind_atr > 0
), m as (
  select t.id, count(distinct p.ind_atr) nd, min(p.ind_atr) atr
  from t join p on p.symbol=t.symbol and p.strategy=t.strategy and p.s=t.stop_loss and p.g=t.take_profit
   and p.captured_at between t.opened_at - interval '15 min' and t.opened_at
  group by t.id
), j as (
  select t.*, m.nd, m.atr, e.exit_reason, e.exit_price, e.pnl_pct, e.r_multiple
  from t left join m on m.id=t.id
  left join exit_decision_archive e on e.trade_id=t.id and e.source='vts-runner' and e.captured_at >= '2026-11-02'
), u as (
  select *, abs(take_profit-entry_price)/atr::numeric tgt_atr, abs(entry_price-stop_loss)/atr::numeric stp_atr,
     abs(exit_price-entry_price)/atr::numeric travel_atr,
     case when exit_reason like 'TP%' then 'target'
          when exit_reason='SL_hit' then 'stop' else 'time' end oc
  from j where nd=1 and exit_reason is not null
)
, b as (select *, case when tgt_atr<1 then 'a <1' when tgt_atr<2 then 'b 1-2' when tgt_atr<3 then 'c 2-3' when tgt_atr<5 then 'd 3-5' when tgt_atr<10 then 'e 5-10' else 'f 10+' end tb from u)
select 'ALL' strategy, tb, count(*) n,
  round(100.0*count(*) filter (where oc='target')/count(*),1) tgt_pct,
  round(100.0*count(*) filter (where oc='stop')/count(*),1) stop_pct,
  round(100.0*count(*) filter (where oc='time')/count(*),1) time_pct,
  round(avg(pnl_pct),3) avg_pnl_pct, round(avg(r_multiple),3) avg_r,
  round(percentile_cont(0.5) within group (order by stp_atr)::numeric,2) med_stop_atr,
  round(percentile_cont(0.5) within group (order by travel_atr)::numeric,2) med_travel_atr
from b group by tb
union all
select strategy, 'all', count(*),
  round(100.0*count(*) filter (where oc='target')/count(*),1),
  round(100.0*count(*) filter (where oc='stop')/count(*),1),
  round(100.0*count(*) filter (where oc='time')/count(*),1),
  round(avg(pnl_pct),3), round(avg(r_multiple),3),
  round(percentile_cont(0.5) within group (order by stp_atr)::numeric,2),
  round(percentile_cont(0.5) within group (order by travel_atr)::numeric,2)
from b group by strategy
union all
select strategy||' tgtATR p10/p50/p90', round(percentile_cont(0.1) within group (order by tgt_atr)::numeric,2)||'/'||round(percentile_cont(0.5) within group (order by tgt_atr)::numeric,2)||'/'||round(percentile_cont(0.9) within group (order by tgt_atr)::numeric,2), count(*),null,null,null,null,null,null,null
from b group by strategy
order by 1,2;
