-- R-OPENING-RANGE-DEJABREW-EDGE P5 / AMD-4 BLOCKING-1/2, FINDING-3/4/5 — per-bar availability on the READER's clock (visible_by), Dec 10.
-- Population: every (symbol, interval_begin) bar with interval_begin [13:45,15:30) UTC 2026-12-10 (all xStock symbols),
-- revisions from xstock_bar_revision_event, reject_reason null. Lags are seconds after interval_begin (the bar LABEL).
-- fv/lv = first/last revision visible_by; dv = lv-fv; bps = |final close - first close| / first close;
-- gap_v = next bar's first visible_by - this bar's last visible_by (reader clock); gap_a = same on arrived_at (host clock).
-- Run: ssh root@188.245.193.8 "dt-sql" < this file  (2026-12-13, dt_reader)
-- RESULT (one row):
--   bars 27701 | fv p50 909.0 p01 902.8 p99 959.4 | lv p50 955.1 p99 965.3 max 4120.4 | la max 4117.2
--   dv p50 44.9 p01 0.0 p99 60.3 | close changed 21328 of 27701 (77.0%), close null 0
--   bps p50 5.68 p90 28.59 p99 74.51 max 340.56
--   pairs 24822 | gap_v: violations(<0) 0, <1 s 2987 (all exact ties: gapv_min 0.000), p01 0.000, p50 14.988
--                | gap_a: violations 0, <1 s 223, p01 1.050, p50 13.955, min 0.004
-- READING: no writer enforces "bar L final before bar L+1 first", yet on Dec 10 none landed out of order on either clock;
-- 2987 pairs TIE on the reader clock (same certify instant), so "first visible of L+1" can equal "final of L" exactly.
with e as (
  select symbol, interval_begin, arrived_at, visible_by, visible_seq, close,
    row_number() over (partition by symbol, interval_begin order by visible_seq) rf,
    row_number() over (partition by symbol, interval_begin order by visible_seq desc) rl
  from xstock_bar_revision_event
  where arrived_at >= '2026-12-10 13:45' and arrived_at < '2026-12-10 20:00'
    and interval_begin >= '2026-12-10 13:45' and interval_begin < '2026-12-10 15:31'
    and reject_reason is null
), g as (
  select symbol, interval_begin, count(*) n,
    min(arrived_at) fa, max(arrived_at) la, min(visible_by) fv, max(visible_by) lv,
    max(case when rf=1 then close end) c_first, max(case when rl=1 then close end) c_final
  from e group by symbol, interval_begin
), b as (
  select a.*, extract(epoch from a.lv-a.fv) dv, abs(a.c_final-a.c_first)/a.c_first*1e4 bps,
    extract(epoch from nb.fv - a.lv) gap_v, extract(epoch from nb.fa - a.la) gap_a
  from g a left join g nb on nb.symbol=a.symbol and nb.interval_begin=a.interval_begin+interval '1 minute'
  where a.interval_begin < '2026-12-10 15:30'
)
select count(*) bars,
  round(percentile_cont(0.5) within group (order by extract(epoch from fv-interval_begin))::numeric,1) fv_p50,
  round(percentile_cont(0.01) within group (order by extract(epoch from fv-interval_begin))::numeric,1) fv_p01,
  round(percentile_cont(0.99) within group (order by extract(epoch from fv-interval_begin))::numeric,1) fv_p99,
  round(percentile_cont(0.5) within group (order by extract(epoch from lv-interval_begin))::numeric,1) lv_p50,
  round(percentile_cont(0.99) within group (order by extract(epoch from lv-interval_begin))::numeric,1) lv_p99,
  round(max(extract(epoch from lv-interval_begin))::numeric,1) lv_max,
  round(max(extract(epoch from la-interval_begin))::numeric,1) la_max,
  round(percentile_cont(0.5) within group (order by dv)::numeric,1) dv_p50,
  round(percentile_cont(0.01) within group (order by dv)::numeric,1) dv_p01,
  round(percentile_cont(0.99) within group (order by dv)::numeric,1) dv_p99,
  sum(case when c_final is distinct from c_first then 1 else 0 end) close_distinct,
  sum(case when c_first is null or c_final is null then 1 else 0 end) close_null,
  round(percentile_cont(0.5) within group (order by bps)::numeric,2) bps_p50,
  round(percentile_cont(0.9) within group (order by bps)::numeric,2) bps_p90,
  round(percentile_cont(0.99) within group (order by bps)::numeric,2) bps_p99,
  round(max(bps)::numeric,2) bps_max,
  count(gap_v) pairs,
  sum(case when gap_v < 0 then 1 else 0 end) viol_v,
  sum(case when gap_v < 1 then 1 else 0 end) within1s_v,
  round(percentile_cont(0.01) within group (order by gap_v)::numeric,3) gapv_p01,
  round(percentile_cont(0.5) within group (order by gap_v)::numeric,3) gapv_p50,
  round(min(gap_v)::numeric,3) gapv_min,
  sum(case when gap_a < 0 then 1 else 0 end) viol_a,
  sum(case when gap_a < 1 then 1 else 0 end) within1s_a,
  round(percentile_cont(0.01) within group (order by gap_a)::numeric,3) gapa_p01,
  round(percentile_cont(0.5) within group (order by gap_a)::numeric,3) gapa_p50,
  round(min(gap_a)::numeric,3) gapa_min
from b;
