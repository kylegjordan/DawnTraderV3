set statement_timeout='900s';
select id, symbol, strategy, entry_price, stop_loss, take_profit, opened_at,
       context->>'atrAtOpen' atr_open
from vts_open_trades
where asset_class='xstock_spot' and closed and opened_at >= '2026-06-01' and opened_at < '2026-11-02 02:00Z'
  and left(id,4)='vts_' and id not like '%_twin'
order by opened_at;
