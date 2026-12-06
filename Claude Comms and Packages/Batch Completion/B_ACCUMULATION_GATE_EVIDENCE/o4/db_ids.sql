select id, strategy_name, asset_class::text as asset_class, close_reason, closed_at
from closed_trades
where mode::text='paper' and closed_at is not null and closed_at <= '2026-12-06 11:00:00+00'
  and (close_reason='never_filled' or (exit_price>0 and coalesce(close_reason,'')<>''))
order by id;
