set statement_timeout='110s';
-- Ticker CONTENT offset per class (F-1, Langston 1581683572467572808). One statement per (class, date), literal bounds.
-- Object: |bar open at minute T - mean ticker mid over captured minute T+k| / mid, in bps; k = -5..20.
-- Reference = bar OPEN (first trade of minute T): not affected by the futures partial-first-poll truncation (#1030: open matched 116/116).
-- Population: 3 symbols per class, bars 14:30-15:30Z, discovery dates only, time-ordered split:
--   FIT  = 2026-11-17,18,19,20,21,24,25   TEST = 2026-11-26,27,28, 2026-12-01,02 (calendar dates; every date is before the 12-03 cut).
--   Crypto and both perps trade every listed date. xStock spot has no session on 11-21/11-28 (Saturdays) or 11-26 (US Thanksgiving),
--   so xStock spot carries 6 FIT days and 3 TEST days (11-27 half-day, 12-01, 12-02).
-- No holdout date is read. Positive controls: xstock_spot must reproduce the known ~15-16 min content lag
--   (align8.csv: SPY k=15 2.20 bps vs k=0 15.77); xstock_perp must minimise at k=0 (perp.csv).
-- Output: per (cls, dt, symbol, k) the count and SUM of abs bps; aggregate means are computed from these sums (offset_summary.txt).
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-17 14:30Z' and interval_begin < '2026-11-17 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-17 14:20Z' and captured_at < '2026-11-17 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_spot' cls, '2026-11-17' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-18 14:30Z' and interval_begin < '2026-11-18 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-18 14:20Z' and captured_at < '2026-11-18 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_spot' cls, '2026-11-18' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-19 14:30Z' and interval_begin < '2026-11-19 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-19 14:20Z' and captured_at < '2026-11-19 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_spot' cls, '2026-11-19' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-20 14:30Z' and interval_begin < '2026-11-20 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-20 14:20Z' and captured_at < '2026-11-20 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_spot' cls, '2026-11-20' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-21 14:30Z' and interval_begin < '2026-11-21 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-21 14:20Z' and captured_at < '2026-11-21 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_spot' cls, '2026-11-21' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-24 14:30Z' and interval_begin < '2026-11-24 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-24 14:20Z' and captured_at < '2026-11-24 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_spot' cls, '2026-11-24' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-25 14:30Z' and interval_begin < '2026-11-25 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-25 14:20Z' and captured_at < '2026-11-25 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_spot' cls, '2026-11-25' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-26 14:30Z' and interval_begin < '2026-11-26 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-26 14:20Z' and captured_at < '2026-11-26 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_spot' cls, '2026-11-26' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-28 14:30Z' and interval_begin < '2026-11-28 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-28 14:20Z' and captured_at < '2026-11-28 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_spot' cls, '2026-11-28' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-12-01 14:30Z' and interval_begin < '2026-12-01 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-12-01 14:20Z' and captured_at < '2026-12-01 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_spot' cls, '2026-12-01' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-12-02 14:30Z' and interval_begin < '2026-12-02 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-12-02 14:20Z' and captured_at < '2026-12-02 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_spot' cls, '2026-12-02' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-17 14:30Z' and interval_begin < '2026-11-17 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-17 14:20Z' and captured_at < '2026-11-17 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_perp' cls, '2026-11-17' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-18 14:30Z' and interval_begin < '2026-11-18 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-18 14:20Z' and captured_at < '2026-11-18 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_perp' cls, '2026-11-18' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-19 14:30Z' and interval_begin < '2026-11-19 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-19 14:20Z' and captured_at < '2026-11-19 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_perp' cls, '2026-11-19' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-20 14:30Z' and interval_begin < '2026-11-20 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-20 14:20Z' and captured_at < '2026-11-20 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_perp' cls, '2026-11-20' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-21 14:30Z' and interval_begin < '2026-11-21 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-21 14:20Z' and captured_at < '2026-11-21 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_perp' cls, '2026-11-21' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-24 14:30Z' and interval_begin < '2026-11-24 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-24 14:20Z' and captured_at < '2026-11-24 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_perp' cls, '2026-11-24' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-25 14:30Z' and interval_begin < '2026-11-25 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-25 14:20Z' and captured_at < '2026-11-25 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_perp' cls, '2026-11-25' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-26 14:30Z' and interval_begin < '2026-11-26 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-26 14:20Z' and captured_at < '2026-11-26 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_perp' cls, '2026-11-26' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-28 14:30Z' and interval_begin < '2026-11-28 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-28 14:20Z' and captured_at < '2026-11-28 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_perp' cls, '2026-11-28' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-12-01 14:30Z' and interval_begin < '2026-12-01 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-12-01 14:20Z' and captured_at < '2026-12-01 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_perp' cls, '2026-12-01' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-12-02 14:30Z' and interval_begin < '2026-12-02 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-12-02 14:20Z' and captured_at < '2026-12-02 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_perp' cls, '2026-12-02' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-17 14:30Z' and interval_begin < '2026-11-17 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-17 14:20Z' and captured_at < '2026-11-17 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_perp' cls, '2026-11-17' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-18 14:30Z' and interval_begin < '2026-11-18 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-18 14:20Z' and captured_at < '2026-11-18 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_perp' cls, '2026-11-18' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-19 14:30Z' and interval_begin < '2026-11-19 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-19 14:20Z' and captured_at < '2026-11-19 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_perp' cls, '2026-11-19' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-20 14:30Z' and interval_begin < '2026-11-20 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-20 14:20Z' and captured_at < '2026-11-20 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_perp' cls, '2026-11-20' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-21 14:30Z' and interval_begin < '2026-11-21 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-21 14:20Z' and captured_at < '2026-11-21 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_perp' cls, '2026-11-21' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-24 14:30Z' and interval_begin < '2026-11-24 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-24 14:20Z' and captured_at < '2026-11-24 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_perp' cls, '2026-11-24' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-25 14:30Z' and interval_begin < '2026-11-25 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-25 14:20Z' and captured_at < '2026-11-25 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_perp' cls, '2026-11-25' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-26 14:30Z' and interval_begin < '2026-11-26 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-26 14:20Z' and captured_at < '2026-11-26 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_perp' cls, '2026-11-26' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-28 14:30Z' and interval_begin < '2026-11-28 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-28 14:20Z' and captured_at < '2026-11-28 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_perp' cls, '2026-11-28' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-12-01 14:30Z' and interval_begin < '2026-12-01 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-12-01 14:20Z' and captured_at < '2026-12-01 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_perp' cls, '2026-12-01' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-12-02 14:30Z' and interval_begin < '2026-12-02 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-12-02 14:20Z' and captured_at < '2026-12-02 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_perp' cls, '2026-12-02' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-17 14:30Z' and interval_begin < '2026-11-17 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-17 14:20Z' and captured_at < '2026-11-17 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_spot' cls, '2026-11-17' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-18 14:30Z' and interval_begin < '2026-11-18 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-18 14:20Z' and captured_at < '2026-11-18 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_spot' cls, '2026-11-18' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-19 14:30Z' and interval_begin < '2026-11-19 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-19 14:20Z' and captured_at < '2026-11-19 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_spot' cls, '2026-11-19' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-20 14:30Z' and interval_begin < '2026-11-20 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-20 14:20Z' and captured_at < '2026-11-20 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_spot' cls, '2026-11-20' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-21 14:30Z' and interval_begin < '2026-11-21 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-21 14:20Z' and captured_at < '2026-11-21 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_spot' cls, '2026-11-21' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-24 14:30Z' and interval_begin < '2026-11-24 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-24 14:20Z' and captured_at < '2026-11-24 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_spot' cls, '2026-11-24' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-25 14:30Z' and interval_begin < '2026-11-25 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-25 14:20Z' and captured_at < '2026-11-25 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_spot' cls, '2026-11-25' dt, 'fit' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-26 14:30Z' and interval_begin < '2026-11-26 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-26 14:20Z' and captured_at < '2026-11-26 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_spot' cls, '2026-11-26' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-28 14:30Z' and interval_begin < '2026-11-28 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-28 14:20Z' and captured_at < '2026-11-28 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_spot' cls, '2026-11-28' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-12-01 14:30Z' and interval_begin < '2026-12-01 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-12-01 14:20Z' and captured_at < '2026-12-01 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_spot' cls, '2026-12-01' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-12-02 14:30Z' and interval_begin < '2026-12-02 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-12-02 14:20Z' and captured_at < '2026-12-02 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_spot' cls, '2026-12-02' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-27 14:30Z' and interval_begin < '2026-11-27 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-27 14:20Z' and captured_at < '2026-11-27 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_spot' cls, '2026-11-27' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-27 14:30Z' and interval_begin < '2026-11-27 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-27 14:20Z' and captured_at < '2026-11-27 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'crypto_perp' cls, '2026-11-27' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-27 14:30Z' and interval_begin < '2026-11-27 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-27 14:20Z' and captured_at < '2026-11-27 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_perp' cls, '2026-11-27' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-27 14:30Z' and interval_begin < '2026-11-27 15:30Z'),
s as (select date_trunc('minute', captured_at) m, symbol, avg((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-27 14:20Z' and captured_at < '2026-11-27 16:00Z' and bid > 0 and ask > 0 and ask >= bid group by 1,2),
k as (select generate_series(-5,20) k)
select 'xstock_spot' cls, '2026-11-27' dt, 'test' win, b.symbol, k.k, count(s.mid) n, round(coalesce(sum(abs(b.o - s.mid)/s.mid)*1e4,0)::numeric,4) sum_bps
from b cross join k left join s on s.symbol=b.symbol and s.m = b.interval_begin + make_interval(mins => k.k)
group by 1,2,3,4,5 order by 4,5;
