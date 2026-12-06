select asset_class, exchange, trade_mode, signal_type, record_restored_from_position, count(*) n
from closed_trades group by 1,2,3,4,5 order by 1,2,3,4,5;
