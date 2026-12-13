-- 19c P5 prep (Infra Claude, 2026-12-13). Dec 10 revision ledger, all xStock spot symbols, bars labelled 13:45-15:30Z.
-- Result at run time: bars 27701, syms 468, first_p50 905.8 s, last_p50 953.2 s, last_p99 960.0 s, revs_p50 4, close_changed 21328.
with r as (
  select symbol, interval_begin, arrived_at, close,
         row_number() over (partition by symbol, interval_begin order by arrived_at, visible_seq) rn_first,
         row_number() over (partition by symbol, interval_begin order by arrived_at desc, visible_seq desc) rn_last,
         count(*) over (partition by symbol, interval_begin) n
  from xstock_bar_revision_event
  where arrived_at >= '2026-12-10 13:45' and arrived_at < '2026-12-10 16:00'
    and interval_begin >= '2026-12-10 13:45' and interval_begin < '2026-12-10 15:30'
    and reject_reason is null
), b as (
  select f.symbol, f.interval_begin, f.n,
         extract(epoch from f.arrived_at - f.interval_begin) first_lag,
         extract(epoch from l.arrived_at - l.interval_begin) last_lag,
         (f.close <> l.close) changed
  from r f join r l on l.symbol=f.symbol and l.interval_begin=f.interval_begin and l.rn_last=1
  where f.rn_first=1
)
select count(*) bars, count(distinct symbol) syms,
  round(percentile_cont(0.5) within group (order by first_lag)::numeric,1) first_p50,
  round(percentile_cont(0.5) within group (order by last_lag)::numeric,1) last_p50,
  round(percentile_cont(0.99) within group (order by last_lag)::numeric,1) last_p99,
  round(percentile_cont(0.5) within group (order by n)::numeric,1) revs_p50,
  sum(case when changed then 1 else 0 end) close_changed
from b;
