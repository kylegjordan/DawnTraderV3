set statement_timeout='110s';
with bars as (select symbol, interval_begin, close::float8 as c from xstock_spot_ohlc_1m
  where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and interval_begin >= '2026-12-10 14:30Z' and interval_begin < '2026-12-10 15:30Z'),
snap as (select symbol, date_trunc('minute', captured_at) as m, avg((bid+ask)/2)::float8 as mid
  from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-12-10 14:20Z' and captured_at < '2026-12-10 16:00Z' and bid > 0 and ask > 0
  group by 1,2),
off as (select generate_series(-5,20) as k)
select b.symbol, off.k as offset_min, count(s.mid) as n,
 round((avg(abs(b.c - s.mid)/s.mid)*1e4)::numeric,2) as mean_abs_bps
from bars b cross join off
left join snap s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => off.k)
group by 1,2 order by 1,2;
