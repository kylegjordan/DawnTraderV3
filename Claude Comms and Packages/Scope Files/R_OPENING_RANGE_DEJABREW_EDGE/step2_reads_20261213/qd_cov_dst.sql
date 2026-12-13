set statement_timeout='110s';
-- Control for qd_cov.sql: before the US DST change (2026-11-01) the cash open is 13:30Z, not 14:30Z.
-- Same 8 symbols, weekdays 2026-09-14..2026-10-30, buckets in 13:30-15:00Z.
select symbol, count(distinct (bucket_start at time zone 'UTC')::date) as days,
       count(*) as n, count(*) filter (where quote_quality='ok' and not stale) as ok
from xstock_qd_probe_history
where symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
  and bucket_start >= '2026-09-14' and bucket_start < '2026-10-31'
  and extract(isodow from bucket_start at time zone 'UTC') < 6
  and (bucket_start at time zone 'UTC')::time >= '13:30' and (bucket_start at time zone 'UTC')::time < '15:00'
group by 1 order by 1;
