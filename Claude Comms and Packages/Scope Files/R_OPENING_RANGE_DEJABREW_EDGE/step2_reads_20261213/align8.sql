set statement_timeout='110s';
with bars as (select symbol, interval_begin, close::float8 as c from xstock_spot_ohlc_1m
  where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and interval_begin >= '2026-12-08 14:30Z' and interval_begin < '2026-12-08 15:30Z'),
sp as (select symbol, date_trunc('minute', captured_at) m, avg((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap
  where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and captured_at >= '2026-12-08 14:20Z' and captured_at < '2026-12-08 16:00Z' and bid>0 and ask>0 group by 1,2),
pp as (select case symbol when 'PF_SPYXUSD' then 'SPY/USD' when 'PF_NVDAXUSD' then 'NVDA/USD' when 'PF_TSLAXUSD' then 'TSLA/USD' end symbol,
  date_trunc('minute', captured_at) m, avg((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap
  where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and captured_at >= '2026-12-08 14:20Z' and captured_at < '2026-12-08 16:00Z' and bid>0 and ask>0 group by 1,2),
off as (select unnest(array[0,15,16]) k)
select 'spot_ticker' src, b.symbol, off.k, count(s.mid) n, round((avg(abs(b.c-s.mid)/s.mid)*1e4)::numeric,2) bps
from bars b cross join off left join sp s on s.symbol=b.symbol and s.m=b.interval_begin+make_interval(mins=>off.k) group by 1,2,3
union all
select 'perp_ticker', b.symbol, off.k, count(p.mid), round((avg(abs(b.c-p.mid)/p.mid)*1e4)::numeric,2)
from bars b cross join off left join pp p on p.symbol=b.symbol and p.m=b.interval_begin+make_interval(mins=>off.k) group by 1,2,3 order by 1,2,3;
