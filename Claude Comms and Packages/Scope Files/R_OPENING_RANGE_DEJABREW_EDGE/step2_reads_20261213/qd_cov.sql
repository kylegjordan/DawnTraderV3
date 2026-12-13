set statement_timeout='110s';
-- xstock_qd_probe_history (5-minute buckets, raw bid/ask/qty; schema.ts:5326) per symbol per UTC day,
-- buckets starting in the 14:30-16:00Z opening window. ok = quote_quality 'ok' and not stale.
select symbol, (bucket_start at time zone 'UTC')::date as dt, count(*) as n,
       count(*) filter (where quote_quality='ok' and not stale) as ok,
       min(bucket_start) as first_bucket, max(bucket_start) as last_bucket
from xstock_qd_probe_history
where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and (bucket_start at time zone 'UTC')::time >= '14:30' and (bucket_start at time zone 'UTC')::time < '16:00'
group by 1,2 order by 1,2;
