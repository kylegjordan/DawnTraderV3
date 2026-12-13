-- 19c P5 prep (Infra Claude, 2026-12-13). Dec 10: does any revision of bar L arrive after bar L+1min first arrives?
-- Result at run time: pairs 24822, last_after_next_first 0, nextfirst_p50 964.7 s, nextfirst_p99 1014.4 s, worst_overlap_s -0.004.
with g as (
  select symbol, interval_begin, min(arrived_at) fa, max(arrived_at) la
  from xstock_bar_revision_event
  where arrived_at >= '2026-12-10 13:45' and arrived_at < '2026-12-10 16:00'
    and interval_begin >= '2026-12-10 13:45' and interval_begin < '2026-12-10 15:31'
    and reject_reason is null
  group by symbol, interval_begin
), p as (
  select a.symbol, a.interval_begin, a.la, b.fa next_fa
  from g a join g b on b.symbol=a.symbol and b.interval_begin=a.interval_begin + interval '1 minute'
  where a.interval_begin < '2026-12-10 15:30'
)
select count(*) pairs,
  sum(case when la > next_fa then 1 else 0 end) last_after_next_first,
  round(percentile_cont(0.5) within group (order by extract(epoch from next_fa - interval_begin))::numeric,1) nextfirst_p50,
  round(percentile_cont(0.99) within group (order by extract(epoch from next_fa - interval_begin))::numeric,1) nextfirst_p99,
  round(max(extract(epoch from la - next_fa))::numeric,3) worst_overlap_s
from p;
