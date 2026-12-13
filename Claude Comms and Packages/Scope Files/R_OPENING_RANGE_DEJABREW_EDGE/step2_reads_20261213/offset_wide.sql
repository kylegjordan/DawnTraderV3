set statement_timeout='110s';
-- C-1 + C-3 (Langston r2 ruling 1581691366151422056). Widened, per-symbol companion to offset10s.sql.
-- Object: |bar open of minute T - ticker mid of ONE row| / mid, bps, binned by (captured_at - T) in 10 s bins.
-- Population: EVERY symbol that carries a verified long in long_only_recut.txt (2 crypto spot, 2 crypto perp, 6 xStock perp,
--   8 xStock spot) -- offset10s.sql scanned 3 per class, two of them outside the trade population (SOL).
-- Bins: crypto spot and both perps -300..+170 s; xStock spot +600..+1190 s (offset10s: -60..+50 and +840..+950).
-- Dates: EVERY calendar date in FIT 2026-11-17..11-25 and TEST 2026-11-26..12-02. offset.sql/offset10s.sql omitted
--   11-22, 11-23, 11-29, 11-30 by an error in the date list, not by selection (C-3); all four are restored here.
--   xStock spot has no session on weekends or 11-26; those statements return no rows by construction.
-- Bars 14:30-15:30Z. Positive control: xStock spot must still minimise near +900 s; crypto spot near 0 s.
-- No holdout date (>= 2026-12-03) is read.
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD') and open > 0
  and interval_begin >= '2026-11-17 14:30Z' and interval_begin < '2026-11-17 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD')
  and captured_at >= '2026-11-17 14:20Z' and captured_at < '2026-11-17 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-17' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD') and open > 0
  and interval_begin >= '2026-11-18 14:30Z' and interval_begin < '2026-11-18 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD')
  and captured_at >= '2026-11-18 14:20Z' and captured_at < '2026-11-18 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-18' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD') and open > 0
  and interval_begin >= '2026-11-19 14:30Z' and interval_begin < '2026-11-19 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD')
  and captured_at >= '2026-11-19 14:20Z' and captured_at < '2026-11-19 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-19' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD') and open > 0
  and interval_begin >= '2026-11-20 14:30Z' and interval_begin < '2026-11-20 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD')
  and captured_at >= '2026-11-20 14:20Z' and captured_at < '2026-11-20 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-20' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD') and open > 0
  and interval_begin >= '2026-11-21 14:30Z' and interval_begin < '2026-11-21 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD')
  and captured_at >= '2026-11-21 14:20Z' and captured_at < '2026-11-21 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-21' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD') and open > 0
  and interval_begin >= '2026-11-22 14:30Z' and interval_begin < '2026-11-22 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD')
  and captured_at >= '2026-11-22 14:20Z' and captured_at < '2026-11-22 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-22' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD') and open > 0
  and interval_begin >= '2026-11-23 14:30Z' and interval_begin < '2026-11-23 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD')
  and captured_at >= '2026-11-23 14:20Z' and captured_at < '2026-11-23 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-23' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD') and open > 0
  and interval_begin >= '2026-11-24 14:30Z' and interval_begin < '2026-11-24 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD')
  and captured_at >= '2026-11-24 14:20Z' and captured_at < '2026-11-24 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-24' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD') and open > 0
  and interval_begin >= '2026-11-25 14:30Z' and interval_begin < '2026-11-25 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD')
  and captured_at >= '2026-11-25 14:20Z' and captured_at < '2026-11-25 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-25' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD') and open > 0
  and interval_begin >= '2026-11-26 14:30Z' and interval_begin < '2026-11-26 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD')
  and captured_at >= '2026-11-26 14:20Z' and captured_at < '2026-11-26 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-26' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD') and open > 0
  and interval_begin >= '2026-11-27 14:30Z' and interval_begin < '2026-11-27 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD')
  and captured_at >= '2026-11-27 14:20Z' and captured_at < '2026-11-27 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-27' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD') and open > 0
  and interval_begin >= '2026-11-28 14:30Z' and interval_begin < '2026-11-28 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD')
  and captured_at >= '2026-11-28 14:20Z' and captured_at < '2026-11-28 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-28' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD') and open > 0
  and interval_begin >= '2026-11-29 14:30Z' and interval_begin < '2026-11-29 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD')
  and captured_at >= '2026-11-29 14:20Z' and captured_at < '2026-11-29 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-29' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD') and open > 0
  and interval_begin >= '2026-11-30 14:30Z' and interval_begin < '2026-11-30 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD')
  and captured_at >= '2026-11-30 14:20Z' and captured_at < '2026-11-30 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-11-30' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD') and open > 0
  and interval_begin >= '2026-12-01 14:30Z' and interval_begin < '2026-12-01 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD')
  and captured_at >= '2026-12-01 14:20Z' and captured_at < '2026-12-01 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-12-01' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_spot_ohlc_1m where symbol in ('BTC/USD','ETH/USD') and open > 0
  and interval_begin >= '2026-12-02 14:30Z' and interval_begin < '2026-12-02 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_spot_ticker_snap where symbol in ('BTC/USD','ETH/USD')
  and captured_at >= '2026-12-02 14:20Z' and captured_at < '2026-12-02 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_spot' cls, '2026-12-02' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD') and open > 0
  and interval_begin >= '2026-11-17 14:30Z' and interval_begin < '2026-11-17 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD')
  and captured_at >= '2026-11-17 14:20Z' and captured_at < '2026-11-17 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-17' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD') and open > 0
  and interval_begin >= '2026-11-18 14:30Z' and interval_begin < '2026-11-18 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD')
  and captured_at >= '2026-11-18 14:20Z' and captured_at < '2026-11-18 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-18' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD') and open > 0
  and interval_begin >= '2026-11-19 14:30Z' and interval_begin < '2026-11-19 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD')
  and captured_at >= '2026-11-19 14:20Z' and captured_at < '2026-11-19 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-19' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD') and open > 0
  and interval_begin >= '2026-11-20 14:30Z' and interval_begin < '2026-11-20 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD')
  and captured_at >= '2026-11-20 14:20Z' and captured_at < '2026-11-20 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-20' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD') and open > 0
  and interval_begin >= '2026-11-21 14:30Z' and interval_begin < '2026-11-21 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD')
  and captured_at >= '2026-11-21 14:20Z' and captured_at < '2026-11-21 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-21' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD') and open > 0
  and interval_begin >= '2026-11-22 14:30Z' and interval_begin < '2026-11-22 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD')
  and captured_at >= '2026-11-22 14:20Z' and captured_at < '2026-11-22 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-22' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD') and open > 0
  and interval_begin >= '2026-11-23 14:30Z' and interval_begin < '2026-11-23 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD')
  and captured_at >= '2026-11-23 14:20Z' and captured_at < '2026-11-23 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-23' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD') and open > 0
  and interval_begin >= '2026-11-24 14:30Z' and interval_begin < '2026-11-24 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD')
  and captured_at >= '2026-11-24 14:20Z' and captured_at < '2026-11-24 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-24' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD') and open > 0
  and interval_begin >= '2026-11-25 14:30Z' and interval_begin < '2026-11-25 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD')
  and captured_at >= '2026-11-25 14:20Z' and captured_at < '2026-11-25 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-25' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD') and open > 0
  and interval_begin >= '2026-11-26 14:30Z' and interval_begin < '2026-11-26 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD')
  and captured_at >= '2026-11-26 14:20Z' and captured_at < '2026-11-26 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-26' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD') and open > 0
  and interval_begin >= '2026-11-27 14:30Z' and interval_begin < '2026-11-27 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD')
  and captured_at >= '2026-11-27 14:20Z' and captured_at < '2026-11-27 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-27' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD') and open > 0
  and interval_begin >= '2026-11-28 14:30Z' and interval_begin < '2026-11-28 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD')
  and captured_at >= '2026-11-28 14:20Z' and captured_at < '2026-11-28 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-28' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD') and open > 0
  and interval_begin >= '2026-11-29 14:30Z' and interval_begin < '2026-11-29 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD')
  and captured_at >= '2026-11-29 14:20Z' and captured_at < '2026-11-29 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-29' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD') and open > 0
  and interval_begin >= '2026-11-30 14:30Z' and interval_begin < '2026-11-30 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD')
  and captured_at >= '2026-11-30 14:20Z' and captured_at < '2026-11-30 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-11-30' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD') and open > 0
  and interval_begin >= '2026-12-01 14:30Z' and interval_begin < '2026-12-01 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD')
  and captured_at >= '2026-12-01 14:20Z' and captured_at < '2026-12-01 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-12-01' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from crypto_perp_ohlc_1m where symbol in ('PF_XBTUSD','PF_ETHUSD') and open > 0
  and interval_begin >= '2026-12-02 14:30Z' and interval_begin < '2026-12-02 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from crypto_perp_ticker_snap where symbol in ('PF_XBTUSD','PF_ETHUSD')
  and captured_at >= '2026-12-02 14:20Z' and captured_at < '2026-12-02 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'crypto_perp' cls, '2026-12-02' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-17 14:30Z' and interval_begin < '2026-11-17 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-17 14:20Z' and captured_at < '2026-11-17 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-17' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-18 14:30Z' and interval_begin < '2026-11-18 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-18 14:20Z' and captured_at < '2026-11-18 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-18' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-19 14:30Z' and interval_begin < '2026-11-19 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-19 14:20Z' and captured_at < '2026-11-19 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-19' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-20 14:30Z' and interval_begin < '2026-11-20 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-20 14:20Z' and captured_at < '2026-11-20 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-20' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-21 14:30Z' and interval_begin < '2026-11-21 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-21 14:20Z' and captured_at < '2026-11-21 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-21' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-22 14:30Z' and interval_begin < '2026-11-22 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-22 14:20Z' and captured_at < '2026-11-22 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-22' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-23 14:30Z' and interval_begin < '2026-11-23 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-23 14:20Z' and captured_at < '2026-11-23 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-23' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-24 14:30Z' and interval_begin < '2026-11-24 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-24 14:20Z' and captured_at < '2026-11-24 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-24' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-25 14:30Z' and interval_begin < '2026-11-25 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-25 14:20Z' and captured_at < '2026-11-25 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-25' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-26 14:30Z' and interval_begin < '2026-11-26 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-26 14:20Z' and captured_at < '2026-11-26 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-26' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-27 14:30Z' and interval_begin < '2026-11-27 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-27 14:20Z' and captured_at < '2026-11-27 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-27' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-28 14:30Z' and interval_begin < '2026-11-28 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-28 14:20Z' and captured_at < '2026-11-28 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-28' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-29 14:30Z' and interval_begin < '2026-11-29 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-29 14:20Z' and captured_at < '2026-11-29 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-29' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-11-30 14:30Z' and interval_begin < '2026-11-30 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-11-30 14:20Z' and captured_at < '2026-11-30 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-11-30' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-12-01 14:30Z' and interval_begin < '2026-12-01 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-12-01 14:20Z' and captured_at < '2026-12-01 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-12-01' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_perp_ohlc_1m where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD') and open > 0
  and interval_begin >= '2026-12-02 14:30Z' and interval_begin < '2026-12-02 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_perp_ticker_snap where symbol in ('PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD')
  and captured_at >= '2026-12-02 14:20Z' and captured_at < '2026-12-02 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_perp' cls, '2026-12-02' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '-300 seconds' and s.captured_at < b.interval_begin + interval '180 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-17 14:30Z' and interval_begin < '2026-11-17 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and captured_at >= '2026-11-17 14:20Z' and captured_at < '2026-11-17 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-17' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '600 seconds' and s.captured_at < b.interval_begin + interval '1200 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-18 14:30Z' and interval_begin < '2026-11-18 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and captured_at >= '2026-11-18 14:20Z' and captured_at < '2026-11-18 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-18' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '600 seconds' and s.captured_at < b.interval_begin + interval '1200 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-19 14:30Z' and interval_begin < '2026-11-19 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and captured_at >= '2026-11-19 14:20Z' and captured_at < '2026-11-19 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-19' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '600 seconds' and s.captured_at < b.interval_begin + interval '1200 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-20 14:30Z' and interval_begin < '2026-11-20 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and captured_at >= '2026-11-20 14:20Z' and captured_at < '2026-11-20 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-20' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '600 seconds' and s.captured_at < b.interval_begin + interval '1200 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-21 14:30Z' and interval_begin < '2026-11-21 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and captured_at >= '2026-11-21 14:20Z' and captured_at < '2026-11-21 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-21' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '600 seconds' and s.captured_at < b.interval_begin + interval '1200 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-22 14:30Z' and interval_begin < '2026-11-22 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and captured_at >= '2026-11-22 14:20Z' and captured_at < '2026-11-22 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-22' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '600 seconds' and s.captured_at < b.interval_begin + interval '1200 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-23 14:30Z' and interval_begin < '2026-11-23 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and captured_at >= '2026-11-23 14:20Z' and captured_at < '2026-11-23 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-23' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '600 seconds' and s.captured_at < b.interval_begin + interval '1200 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-24 14:30Z' and interval_begin < '2026-11-24 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and captured_at >= '2026-11-24 14:20Z' and captured_at < '2026-11-24 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-24' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '600 seconds' and s.captured_at < b.interval_begin + interval '1200 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-25 14:30Z' and interval_begin < '2026-11-25 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and captured_at >= '2026-11-25 14:20Z' and captured_at < '2026-11-25 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-25' dt, 'fit' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '600 seconds' and s.captured_at < b.interval_begin + interval '1200 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-26 14:30Z' and interval_begin < '2026-11-26 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and captured_at >= '2026-11-26 14:20Z' and captured_at < '2026-11-26 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-26' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '600 seconds' and s.captured_at < b.interval_begin + interval '1200 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-27 14:30Z' and interval_begin < '2026-11-27 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and captured_at >= '2026-11-27 14:20Z' and captured_at < '2026-11-27 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-27' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '600 seconds' and s.captured_at < b.interval_begin + interval '1200 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-28 14:30Z' and interval_begin < '2026-11-28 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and captured_at >= '2026-11-28 14:20Z' and captured_at < '2026-11-28 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-28' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '600 seconds' and s.captured_at < b.interval_begin + interval '1200 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-29 14:30Z' and interval_begin < '2026-11-29 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and captured_at >= '2026-11-29 14:20Z' and captured_at < '2026-11-29 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-29' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '600 seconds' and s.captured_at < b.interval_begin + interval '1200 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-11-30 14:30Z' and interval_begin < '2026-11-30 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and captured_at >= '2026-11-30 14:20Z' and captured_at < '2026-11-30 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-11-30' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '600 seconds' and s.captured_at < b.interval_begin + interval '1200 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-12-01 14:30Z' and interval_begin < '2026-12-01 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and captured_at >= '2026-12-01 14:20Z' and captured_at < '2026-12-01 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-12-01' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '600 seconds' and s.captured_at < b.interval_begin + interval '1200 seconds'
group by 1,2,3,4,5 order by 4,5;
with b as (select symbol, interval_begin, open::float8 o from xstock_spot_ohlc_1m where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') and open > 0
  and interval_begin >= '2026-12-02 14:30Z' and interval_begin < '2026-12-02 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from xstock_spot_ticker_snap where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and captured_at >= '2026-12-02 14:20Z' and captured_at < '2026-12-02 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select 'xstock_spot' cls, '2026-12-02' dt, 'test' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '600 seconds' and s.captured_at < b.interval_begin + interval '1200 seconds'
group by 1,2,3,4,5 order by 4,5;
