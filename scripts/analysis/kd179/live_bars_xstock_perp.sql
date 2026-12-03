select 'xstock_perp_ohlc_1m' as tbl, exchange, symbol, to_char(interval_begin at time zone 'UTC','YYYY-MM-DD HH24:MI:SS') as interval_begin, open, high, low, close
  from public.xstock_perp_ohlc_1m
 where symbol in ('PF_SPYXUSD','PF_QQQXUSD','PF_NVDAXUSD','PF_AAPLXUSD','PF_TSLAXUSD','PF_GOOGLXUSD')
   and interval_begin >= '2026-11-01' and interval_begin < '2026-12-04'
   and (interval_begin at time zone 'UTC')::time >= '09:45' and (interval_begin at time zone 'UTC')::time < '16:00'
   and extract(isodow from interval_begin at time zone 'UTC') between 1 and 5;
