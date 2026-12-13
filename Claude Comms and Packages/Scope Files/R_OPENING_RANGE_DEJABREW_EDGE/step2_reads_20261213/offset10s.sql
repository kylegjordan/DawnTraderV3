set statement_timeout='110s';
-- Sub-minute companion to offset.sql (same population, same FIT/TEST dates).
-- Object: |bar open of minute T - ticker mid of ONE row| / mid, bps, binned by (captured_at - T) in 10 s bins.
-- Crypto + perps: bins -60..+60 s. xStock spot (control): bins +840..+960 s, where offset.sql places its lag.
-- Caveat: bar open = first trade at or after T:00, so a zero-lag feed still minimises a few seconds after 0.
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-17 14:30Z' and interval_begin < '2026-11-17 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-17 14:20Z' and captured_at < '2026-11-17 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-17' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-18 14:30Z' and interval_begin < '2026-11-18 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-18 14:20Z' and captured_at < '2026-11-18 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-18' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-19 14:30Z' and interval_begin < '2026-11-19 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-19 14:20Z' and captured_at < '2026-11-19 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-19' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-20 14:30Z' and interval_begin < '2026-11-20 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-20 14:20Z' and captured_at < '2026-11-20 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-20' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-21 14:30Z' and interval_begin < '2026-11-21 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-21 14:20Z' and captured_at < '2026-11-21 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-21' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-24 14:30Z' and interval_begin < '2026-11-24 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-24 14:20Z' and captured_at < '2026-11-24 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-24' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-25 14:30Z' and interval_begin < '2026-11-25 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-25 14:20Z' and captured_at < '2026-11-25 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-25' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-26 14:30Z' and interval_begin < '2026-11-26 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-26 14:20Z' and captured_at < '2026-11-26 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-26' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-27 14:30Z' and interval_begin < '2026-11-27 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-27 14:20Z' and captured_at < '2026-11-27 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-27' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-11-28 14:30Z' and interval_begin < '2026-11-28 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-11-28 14:20Z' and captured_at < '2026-11-28 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-28' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-12-01 14:30Z' and interval_begin < '2026-12-01 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-12-01 14:20Z' and captured_at < '2026-12-01 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-12-01' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD','SOL/USD') and open > 0
  and interval_begin >= '2026-12-02 14:30Z' and interval_begin < '2026-12-02 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD','SOL/USD')
  and captured_at >= '2026-12-02 14:20Z' and captured_at < '2026-12-02 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-12-02' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-17 14:30Z' and interval_begin < '2026-11-17 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-17 14:20Z' and captured_at < '2026-11-17 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-17' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-18 14:30Z' and interval_begin < '2026-11-18 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-18 14:20Z' and captured_at < '2026-11-18 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-18' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-19 14:30Z' and interval_begin < '2026-11-19 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-19 14:20Z' and captured_at < '2026-11-19 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-19' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-20 14:30Z' and interval_begin < '2026-11-20 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-20 14:20Z' and captured_at < '2026-11-20 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-20' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-21 14:30Z' and interval_begin < '2026-11-21 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-21 14:20Z' and captured_at < '2026-11-21 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-21' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-24 14:30Z' and interval_begin < '2026-11-24 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-24 14:20Z' and captured_at < '2026-11-24 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-24' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-25 14:30Z' and interval_begin < '2026-11-25 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-25 14:20Z' and captured_at < '2026-11-25 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-25' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-26 14:30Z' and interval_begin < '2026-11-26 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-26 14:20Z' and captured_at < '2026-11-26 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-26' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-27 14:30Z' and interval_begin < '2026-11-27 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-27 14:20Z' and captured_at < '2026-11-27 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-27' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-11-28 14:30Z' and interval_begin < '2026-11-28 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-11-28 14:20Z' and captured_at < '2026-11-28 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-28' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-12-01 14:30Z' and interval_begin < '2026-12-01 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-12-01 14:20Z' and captured_at < '2026-12-01 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-12-01' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD') and open > 0
  and interval_begin >= '2026-12-02 14:30Z' and interval_begin < '2026-12-02 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD','PF_SOLUSD')
  and captured_at >= '2026-12-02 14:20Z' and captured_at < '2026-12-02 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-12-02' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-17 14:30Z' and interval_begin < '2026-11-17 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-17 14:20Z' and captured_at < '2026-11-17 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-17' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-18 14:30Z' and interval_begin < '2026-11-18 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-18 14:20Z' and captured_at < '2026-11-18 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-18' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-19 14:30Z' and interval_begin < '2026-11-19 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-19 14:20Z' and captured_at < '2026-11-19 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-19' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-20 14:30Z' and interval_begin < '2026-11-20 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-20 14:20Z' and captured_at < '2026-11-20 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-20' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-21 14:30Z' and interval_begin < '2026-11-21 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-21 14:20Z' and captured_at < '2026-11-21 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-21' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-24 14:30Z' and interval_begin < '2026-11-24 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-24 14:20Z' and captured_at < '2026-11-24 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-24' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-25 14:30Z' and interval_begin < '2026-11-25 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-25 14:20Z' and captured_at < '2026-11-25 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-25' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-26 14:30Z' and interval_begin < '2026-11-26 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-26 14:20Z' and captured_at < '2026-11-26 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-26' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-27 14:30Z' and interval_begin < '2026-11-27 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-27 14:20Z' and captured_at < '2026-11-27 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-27' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-28 14:30Z' and interval_begin < '2026-11-28 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-28 14:20Z' and captured_at < '2026-11-28 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-28' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-12-01 14:30Z' and interval_begin < '2026-12-01 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-12-01 14:20Z' and captured_at < '2026-12-01 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-12-01' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-12-02 14:30Z' and interval_begin < '2026-12-02 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_SPYXUSD','PF_NVDAXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-12-02 14:20Z' and captured_at < '2026-12-02 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-12-02' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-60 seconds' and s.captured_at < b.interval_begin + interval '60 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-17 14:30Z' and interval_begin < '2026-11-17 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-17 14:20Z' and captured_at < '2026-11-17 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-17' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '840 seconds' and s.captured_at < b.interval_begin + interval '960 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-18 14:30Z' and interval_begin < '2026-11-18 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-18 14:20Z' and captured_at < '2026-11-18 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-18' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '840 seconds' and s.captured_at < b.interval_begin + interval '960 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-19 14:30Z' and interval_begin < '2026-11-19 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-19 14:20Z' and captured_at < '2026-11-19 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-19' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '840 seconds' and s.captured_at < b.interval_begin + interval '960 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-20 14:30Z' and interval_begin < '2026-11-20 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-20 14:20Z' and captured_at < '2026-11-20 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-20' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '840 seconds' and s.captured_at < b.interval_begin + interval '960 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-21 14:30Z' and interval_begin < '2026-11-21 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-21 14:20Z' and captured_at < '2026-11-21 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-21' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '840 seconds' and s.captured_at < b.interval_begin + interval '960 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-24 14:30Z' and interval_begin < '2026-11-24 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-24 14:20Z' and captured_at < '2026-11-24 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-24' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '840 seconds' and s.captured_at < b.interval_begin + interval '960 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-25 14:30Z' and interval_begin < '2026-11-25 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-25 14:20Z' and captured_at < '2026-11-25 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-25' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '840 seconds' and s.captured_at < b.interval_begin + interval '960 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-26 14:30Z' and interval_begin < '2026-11-26 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-26 14:20Z' and captured_at < '2026-11-26 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-26' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '840 seconds' and s.captured_at < b.interval_begin + interval '960 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-27 14:30Z' and interval_begin < '2026-11-27 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-27 14:20Z' and captured_at < '2026-11-27 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-27' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '840 seconds' and s.captured_at < b.interval_begin + interval '960 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-28 14:30Z' and interval_begin < '2026-11-28 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-11-28 14:20Z' and captured_at < '2026-11-28 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-28' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '840 seconds' and s.captured_at < b.interval_begin + interval '960 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-12-01 14:30Z' and interval_begin < '2026-12-01 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-12-01 14:20Z' and captured_at < '2026-12-01 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-12-01' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '840 seconds' and s.captured_at < b.interval_begin + interval '960 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('SPY/USD','NVDA/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-12-02 14:30Z' and interval_begin < '2026-12-02 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('SPY/USD','NVDA/USD','TSLA/USD')
  and captured_at >= '2026-12-02 14:20Z' and captured_at < '2026-12-02 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-12-02' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '840 seconds' and s.captured_at < b.interval_begin + interval '960 seconds'
group by 1,2,3,4,5 order by 4,5;
