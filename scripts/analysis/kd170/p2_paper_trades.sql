set statement_timeout='900s';
select id, symbol, strategy_name::text strategy, entry_price, coalesce(intended_entry_price,entry_price) ie,
       coalesce(original_stop_price, stop_loss) sl, take_profit tp, opened_at, closed_at, close_reason, net_pnl_percent, exit_price,
       coalesce(metadata->>'admissionBasis','none') lane
from closed_trades
where asset_class='xstock_spot' and closed_at is not null and opened_at >= '2026-06-01' and opened_at < '2026-11-02 02:00Z'
  and coalesce(phantom_fill_suspect,false)=false
order by opened_at;
