set statement_timeout='110s';
select to_char(interval_begin,'HH24:MI') as lbl, sum(volume)::bigint as vol8
from xstock_spot_ohlc_1m where symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD')
 and interval_begin >= '2026-12-10 14:00Z' and interval_begin < '2026-12-10 15:00Z' group by 1 order by 1;
select to_char(date_trunc('minute',captured_at),'HH24:MI') as m, round((avg((ask-bid)/((ask+bid)/2))*1e4)::numeric,2) as spread_bps, count(*) n
from xstock_spot_ticker_snap where symbol='SPY/USD' and captured_at >= '2026-12-10 14:15Z' and captured_at < '2026-12-10 15:00Z' and bid>0 and ask>0 group by 1 order by 1;
