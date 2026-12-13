set statement_timeout='110s';
-- F-2 restart re-stamp read. Object: arrived_at on the three non-xStock-spot bar tables.
-- Population: every bar with interval_begin in [2026-12-01 00:00Z, 2026-12-03 00:00Z).
-- "late" = arrived_at more than 10 min after interval_begin. Clusters = arrived_at minute.
-- Positive control: staging deploy (restart) times from the staging repo reflog
-- 12-02 09:00Z, 11:44Z, 22:15Z, 12-03 07:39Z, 12-04 00:27Z (a later restart within ~33 h re-stamps again).
with t as (
  select 'crypto_perp' tbl, interval_begin, arrived_at from crypto_perp_ohlc_1m where interval_begin >= '2026-12-01 00:00Z' and interval_begin < '2026-12-03 00:00Z'
  union all
  select 'xstock_perp', interval_begin, arrived_at from xstock_perp_ohlc_1m where interval_begin >= '2026-12-01 00:00Z' and interval_begin < '2026-12-03 00:00Z'
  union all
  select 'crypto_spot', interval_begin, arrived_at from crypto_spot_ohlc_1m where interval_begin >= '2026-12-01 00:00Z' and interval_begin < '2026-12-03 00:00Z'
), tot as (
  select tbl, count(*) bars, count(*) filter (where arrived_at is null) null_arr,
         count(*) filter (where arrived_at - interval_begin > interval '10 min') late
  from t group by 1
), cl as (
  select tbl, date_trunc('minute', arrived_at) m, count(*) n,
         row_number() over (partition by tbl order by count(*) desc) rk
  from t where arrived_at - interval_begin > interval '10 min' group by 1,2
)
select 'TOTAL' kind, tot.tbl, null::timestamptz m, tot.bars, tot.null_arr, tot.late, null::bigint n from tot
union all
select 'CLUSTER', cl.tbl, cl.m, null, null, null, cl.n from cl where rk <= 12
order by 2, 1 desc, 7 desc nulls first;
