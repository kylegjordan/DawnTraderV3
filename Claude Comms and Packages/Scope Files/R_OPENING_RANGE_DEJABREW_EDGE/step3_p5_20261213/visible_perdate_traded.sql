-- R-OPENING-RANGE-DEJABREW-EDGE P5 / AMD-4 (b)(i) — per-date availability lag on the reader clock (visible_by),
-- the 8 xStock spot symbols the discovery ledger trades, bars labelled 13:30-16:00Z (NY open+90 min, EDT and EST).
-- POPULATION, stated: the HOT table only. Measured 2026-12-13: xstock_bar_revision_event holds labels
-- 2026-12-04 16:35Z .. 2026-12-12 (4,416,433 rows; every row has visible_by). Earlier ledger dates are in the warm
-- archive (data_archive_manifest, source_table xstock_bar_revision_event, 51 objects 10-15..12-04) and are NOT read here.
-- In this window the hot table yields Dec 7-11 only — the AMD-3 HOLDOUT mornings. This is a clock/availability read:
-- no price path, no signal and no return is computed from it.
-- Definitions (as visible_perbar_dec10.sql):
--   fvl = first visible_by - label; lvl = last visible_by - label; dec = first visible_by of bar L+1 - label of L
--   (the AMD-4 decision instant); gap = first visible_by of L+1 - last visible_by of L (headroom);
--   viol = gap < 0; ties = gap = 0; within1s = 0 <= gap < 1 s.
--   *_all columns use every accepted revision. *_nr columns drop revisions the writer flags
--   payload_repeated_from_winner (an identical payload re-certified; it carries no new price). Measured: every late
--   revision (visible_by - label > 1000 s) on Dec 8 (SPCX, 150, at 2026-12-09 01:04:52Z) and Dec 11 (6 symbols, 885,
--   at 2026-12-12 02:08-02:44Z) is such a repeat: payload_hash and close identical to the revision it supersedes.
-- Run: ssh root@188.245.193.8 "dt-sql" < this file  (2026-12-13, dt_reader, rc 0). RESULT: the .out file beside it,
-- columns in select order. Summary (Dec 7-11, 5,860 bars, 5,723 L/L+1 pairs):
--   viol_nr 0 on every date (viol_all 149 on 12-08 and 866 on 12-11 = the repeat re-certifications only);
--   gap_nr min 0.000 every date; every pair within 1 s is an exact tie (ties_nr = within1s_nr: 738/594/512/504/474),
--   i.e. L's last non-repeat revision and L+1's first are certified at the SAME visible_by instant;
--   decision instant (dec) p50 963.0-965.2 s, p99 994.3-1009.4 s, max 1018.1-1024.4 s;
--   first visible (fv) p50 903.0-905.2 s; lv_nr max 965.1-970.1 s; first-vs-final close p50 4.26-6.83 bps.
with e as (
  select symbol, interval_begin, visible_by, visible_seq, close, payload_repeated_from_winner rep,
    row_number() over (partition by symbol, interval_begin order by visible_seq) rf,
    row_number() over (partition by symbol, interval_begin order by visible_seq desc) rl
  from xstock_bar_revision_event
  where interval_begin >= '2026-09-01' and interval_begin < '2026-12-13'
    and interval_begin::time >= '13:30' and interval_begin::time < '16:00'
    and symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
    and reject_reason is null
), g as (
  select symbol, interval_begin, count(*) n, sum(case when rep then 1 else 0 end) nrep,
    min(visible_by) fv, max(visible_by) lv, max(visible_by) filter (where not rep) lv_nr,
    max(case when rf=1 then close end) c_first, max(case when rl=1 then close end) c_final
  from e group by symbol, interval_begin
), b as (
  select a.*, a.interval_begin::date d,
    extract(epoch from nb.fv - a.lv) gap_all, extract(epoch from nb.fv - a.lv_nr) gap_nr,
    extract(epoch from a.fv-a.interval_begin) fvl, extract(epoch from a.lv-a.interval_begin) lvl,
    extract(epoch from a.lv_nr-a.interval_begin) lvl_nr,
    extract(epoch from nb.fv-a.interval_begin) dec,
    abs(a.c_final-a.c_first)/a.c_first*1e4 bps
  from g a left join g nb on nb.symbol=a.symbol and nb.interval_begin=a.interval_begin+interval '1 minute'
)
select d, count(*) bars, count(gap_all) pairs, sum(nrep) repeats,
  sum(case when gap_all<0 then 1 else 0 end) viol_all, sum(case when gap_nr<0 then 1 else 0 end) viol_nr,
  sum(case when gap_nr=0 then 1 else 0 end) ties_nr, sum(case when gap_nr>=0 and gap_nr<1 then 1 else 0 end) within1s_nr,
  round(percentile_cont(0.01) within group (order by gap_nr)::numeric,3) gap_nr_p1,
  round(percentile_cont(0.5) within group (order by gap_nr)::numeric,3) gap_nr_p50,
  round(min(gap_nr)::numeric,3) gap_nr_min,
  sum(case when fvl is null then 1 else 0 end) fv_null,
  round(percentile_cont(0.5) within group (order by fvl)::numeric,1) fv_p50, round(percentile_cont(0.99) within group (order by fvl)::numeric,1) fv_p99,
  round(max(lvl)::numeric,1) lv_max_all, round(percentile_cont(0.5) within group (order by lvl_nr)::numeric,1) lv_nr_p50,
  round(max(lvl_nr)::numeric,1) lv_nr_max,
  round(percentile_cont(0.5) within group (order by dec)::numeric,1) dec_p50, round(percentile_cont(0.99) within group (order by dec)::numeric,1) dec_p99,
  round(max(dec)::numeric,1) dec_max,
  round(percentile_cont(0.5) within group (order by bps)::numeric,2) bps_p50,
  sum(case when c_final is distinct from c_first then 1 else 0 end) changed
from b group by d order by d;
