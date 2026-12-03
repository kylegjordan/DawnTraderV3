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
)
select 'coverage' k, count(*) n, count(*) filter (where nd=1) matched, count(*) filter (where nd>1) ambiguous,
  count(*) filter (where nd is null) unmatched, count(exit_reason) with_exit,
  count(*) filter (where nd=1 and exit_reason is not null) usable,
  count(*) filter (where nd=1 and atr_open is not null) both_atr,
  round(avg(case when nd=1 and atr_open is not null then abs(atr_open/atr::numeric-1) end),4) mean_abs_rel_diff,
  count(*) filter (where nd=1 and atr_open is not null and abs(atr_open/atr::numeric-1) < 0.01) within1pct
from j;
