-- R-OPENING-RANGE-DEJABREW-EDGE P5 / AMD-4 (b)(ii) — per-symbol availability lag on the reader clock (visible_by), Dec 10.
-- Same population and definitions as visible_perbar_dec10.sql; the 8 symbols traded in the discovery ledger shown
-- individually, every other xStock symbol pooled as (others). late_bars = last visible_by > 1000 s after the label.
-- Run: ssh root@188.245.193.8 "dt-sql" < this file  (2026-12-13, dt_reader)
-- RESULT  sym|bars|pairs|ties|viol|fv_p50|fv_p99|lv_p50|lv_max|late_bars|bps_p50|bps_p99|changed
--   (others)|26865|23989|2579|0|909.4|959.4|955.0|4120.4|57|5.64|74.96|20553
--   AAPL/USD|103|102|39|0|905.0|947.7|960.0|969.0|0|3.74|30.24|87
--   ANT/USD|105|105|51|0|905.0|922.9|962.3|969.0|0|14.19|91.36|96
--   GOOGL/USD|104|103|36|0|905.0|937.9|960.0|969.0|0|5.81|32.28|95
--   NVDA/USD|105|105|67|0|904.7|912.6|963.1|969.0|0|12.11|69.11|99
--   QQQ/USD|105|105|67|0|904.9|927.6|963.7|969.0|0|6.05|42.68|103
--   SPCX/USD|105|105|49|0|905.0|928.1|963.0|969.0|0|12.49|58.54|99
--   SPY/USD|105|105|58|0|905.0|937.6|963.4|969.0|0|3.91|24.63|102
--   TSLA/USD|104|103|41|0|905.1|927.7|960.1|969.0|0|6.74|49.38|94
-- READING: the 8 traded symbols have 0 order violations, fv p50 ~905 s, lv max 969 s; all 57 late bars (to 4120 s)
-- are in non-traded symbols, so nothing the ledger trades on Dec 10 was censored by a late final. ONE DATE ONLY.
with e as (
  select symbol, interval_begin, arrived_at, visible_by, visible_seq, close,
    row_number() over (partition by symbol, interval_begin order by visible_seq) rf,
    row_number() over (partition by symbol, interval_begin order by visible_seq desc) rl
  from xstock_bar_revision_event
  where arrived_at >= '2026-12-10 13:45' and arrived_at < '2026-12-10 20:00'
    and interval_begin >= '2026-12-10 13:45' and interval_begin < '2026-12-10 15:31'
    and reject_reason is null
), g as (
  select symbol, interval_begin, count(*) n, min(arrived_at) fa, max(arrived_at) la, min(visible_by) fv, max(visible_by) lv,
    max(case when rf=1 then close end) c_first, max(case when rl=1 then close end) c_final
  from e group by symbol, interval_begin
), b as (
  select a.*, abs(a.c_final-a.c_first)/a.c_first*1e4 bps, extract(epoch from nb.fv - a.lv) gap_v,
    extract(epoch from a.fv-a.interval_begin) fvl, extract(epoch from a.lv-a.interval_begin) lvl
  from g a left join g nb on nb.symbol=a.symbol and nb.interval_begin=a.interval_begin+interval '1 minute'
  where a.interval_begin < '2026-12-10 15:30'
)
select coalesce(case when symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD') then symbol end,'(others)') sym,
  count(*) bars, count(gap_v) pairs, sum(case when gap_v=0 then 1 else 0 end) ties, sum(case when gap_v<0 then 1 else 0 end) viol,
  round(percentile_cont(0.5) within group (order by fvl)::numeric,1) fv_p50, round(percentile_cont(0.99) within group (order by fvl)::numeric,1) fv_p99,
  round(percentile_cont(0.5) within group (order by lvl)::numeric,1) lv_p50, round(max(lvl)::numeric,1) lv_max,
  sum(case when lvl>1000 then 1 else 0 end) late_bars,
  round(percentile_cont(0.5) within group (order by bps)::numeric,2) bps_p50, round(percentile_cont(0.99) within group (order by bps)::numeric,2) bps_p99,
  sum(case when c_final is distinct from c_first then 1 else 0 end) changed
from b group by 1 order by 1;
