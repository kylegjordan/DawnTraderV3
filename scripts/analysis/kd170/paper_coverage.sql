set statement_timeout='900s';
with t as (
  select id, symbol, strategy_name::text strategy, entry_price, coalesce(intended_entry_price,entry_price) ie,
         coalesce(original_stop_price, stop_loss) sl, take_profit tp, opened_at, close_reason, net_pnl_percent, exit_price,
         coalesce(metadata->>'admissionBasis','none') lane
  from closed_trades
  where asset_class='xstock_spot' and closed_at is not null and opened_at >= '2026-11-02 02:00Z'
    and coalesce(phantom_fill_suspect,false)=false
), p as (
  select symbol, strategy, captured_at, resolved_stop_price s, resolved_target_price g, ind_atr
  from signal_eval_provenance
  where captured_at >= '2026-11-02 01:45Z' and asset_class='xstock_spot' and resolved_stop_price is not null and ind_atr > 0
), m as (
  select t.id, count(*) n, max(p.ind_atr)/min(p.ind_atr)-1 spread,
    (array_agg(p.ind_atr order by p.captured_at desc))[1] atr
  from t join p on p.symbol=t.symbol and p.strategy=t.strategy
   and abs(p.s/t.sl-1) < 0.005 and abs(p.g/t.tp-1) < 0.005
   and p.captured_at between t.opened_at - interval '15 min' and t.opened_at
  group by t.id
), j as (select t.*, m.n, m.spread, m.atr from t left join m on m.id=t.id)
select lane, count(*) trades, count(*) filter (where spread <= 0.01) matched, count(*) filter (where spread > 0.01) ambiguous,
  count(*) filter (where n is null) unmatched from j group by lane;
