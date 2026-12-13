import datetime as d, sys
C = [
 ('crypto_spot','crypto_spot_ohlc_1m','crypto_spot_ticker_snap',['BTC/USD','ETH/USD'],-300,180),
 ('crypto_perp','crypto_perp_ohlc_1m','crypto_perp_ticker_snap',['PF_XBTUSD','PF_ETHUSD'],-300,180),
 ('xstock_perp','xstock_perp_ohlc_1m','xstock_perp_ticker_snap',['PF_AAPLXUSD','PF_GOOGLXUSD','PF_NVDAXUSD','PF_QQQXUSD','PF_SPYXUSD','PF_TSLAXUSD'],-300,180),
 ('xstock_spot','xstock_spot_ohlc_1m','xstock_spot_ticker_snap',['AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD'],600,1200),
]
out = ["set statement_timeout='110s';",
"-- C-1 + C-3 (Langston r2 ruling 1581691366151422056). Widened, per-symbol companion to offset10s.sql.",
"-- Object: |bar open of minute T - ticker mid of ONE row| / mid, bps, binned by (captured_at - T) in 10 s bins.",
"-- Population: EVERY symbol that carries a verified long in long_only_recut.txt (2 crypto spot, 2 crypto perp, 6 xStock perp,",
"--   8 xStock spot) -- offset10s.sql scanned 3 per class, two of them outside the trade population (SOL).",
"-- Bins: crypto spot and both perps -300..+170 s; xStock spot +600..+1190 s (offset10s: -60..+50 and +840..+950).",
"-- Dates: EVERY calendar date in FIT 2026-11-17..11-25 and TEST 2026-11-26..12-02. offset.sql/offset10s.sql omitted",
"--   11-22, 11-23, 11-29, 11-30 by an error in the date list, not by selection (C-3); all four are restored here.",
"--   xStock spot has no session on weekends or 11-26; those statements return no rows by construction.",
"-- Bars 14:30-15:30Z. Positive control: xStock spot must still minimise near +900 s; crypto spot near 0 s.",
"-- No holdout date (>= 2026-12-03) is read."]
for (cls,bt,st,syms,lo,hi) in C:
  sl = ",".join("'%s'"%s for s in syms)
  for i in range(16):
    dt = d.date(2026,11,17)+d.timedelta(i); win = 'fit' if dt <= d.date(2026,11,25) else 'test'
    out.append(f"""with b as (select symbol, interval_begin, open::float8 o from {bt} where symbol in ({sl}) and open > 0
  and interval_begin >= '{dt} 14:30Z' and interval_begin < '{dt} 15:30Z'),
s as (select symbol, captured_at, ((bid+ask)/2)::float8 mid from {st} where symbol in ({sl})
  and captured_at >= '{dt} 14:20Z' and captured_at < '{dt} 16:00Z' and bid > 0 and ask > 0 and ask >= bid)
select '{cls}' cls, '{dt}' dt, '{win}' win, b.symbol, (floor(extract(epoch from s.captured_at - b.interval_begin)/10)*10)::int bin_s,
  count(*) n, round(sum(abs(b.o - s.mid)/s.mid*1e4)::numeric,4) sum_bps
from b join s on s.symbol=b.symbol and s.captured_at >= b.interval_begin + interval '{lo} seconds' and s.captured_at < b.interval_begin + interval '{hi} seconds'
group by 1,2,3,4,5 order by 4,5;""")
print("\n".join(out))
