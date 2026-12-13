-- R-OPENING-RANGE-DEJABREW-EDGE P5 / AMD-4 BLOCKING-1 — the three clocks on one revision event, Dec 10.
-- Replaces the arrived_at reading in first_vs_final_dec10.sql / nextbar_completion_dec10.sql (cad441594):
-- the reader gates on visible_by (server/asset_classes/xstock_spot/availability-aggregator.ts:223,255,260), so
-- availability must be measured on visible_by. arrived_at = app host clock (ohlc-batch-writer.ts:809, 5 s flush);
-- created_at = DB clock_timestamp(); visible_by = DB clock at certify, separate post-commit transaction.
-- Object: xstock_bar_revision_event, reject_reason null, interval_begin [13:45,15:31) UTC 2026-12-10,
--         arrived_at [13:45,20:00) UTC (arrival bound only; arrived_after_1600 = 0 shows it cuts nothing).
-- Run: ssh root@188.245.193.8 "dt-sql" < this file  (2026-12-13, dt_reader)
-- RESULT (one row):
--   events 150402 | uncertified 0 | not_healthy 0
--   created-arrived s: p50 1.966  p99 5.182  min 0.171  max 10.282
--   visible-created s: p50 0.189  p95 0.326  p99 0.503  min 0.100  max 0.757
--   visible-arrived s: max 10.604 | arrived_after_1600 0 | max_arrived 2026-12-10 15:46:00.053+00
with e as (
  select symbol, interval_begin, arrived_at, created_at, visible_by, visible_seq, close, certificate_clock_healthy h
  from xstock_bar_revision_event
  where arrived_at >= '2026-12-10 13:45' and arrived_at < '2026-12-10 20:00'
    and interval_begin >= '2026-12-10 13:45' and interval_begin < '2026-12-10 15:31'
    and reject_reason is null
)
select count(*) events,
  sum(case when visible_by is null then 1 else 0 end) uncertified,
  sum(case when h is not true then 1 else 0 end) not_healthy,
  round(percentile_cont(0.5) within group (order by extract(epoch from created_at-arrived_at))::numeric,3) ca_p50,
  round(percentile_cont(0.99) within group (order by extract(epoch from created_at-arrived_at))::numeric,3) ca_p99,
  round(min(extract(epoch from created_at-arrived_at))::numeric,3) ca_min,
  round(max(extract(epoch from created_at-arrived_at))::numeric,3) ca_max,
  round(percentile_cont(0.5) within group (order by extract(epoch from visible_by-created_at))::numeric,3) cert_p50,
  round(percentile_cont(0.95) within group (order by extract(epoch from visible_by-created_at))::numeric,3) cert_p95,
  round(percentile_cont(0.99) within group (order by extract(epoch from visible_by-created_at))::numeric,3) cert_p99,
  round(min(extract(epoch from visible_by-created_at))::numeric,3) cert_min,
  round(max(extract(epoch from visible_by-created_at))::numeric,3) cert_max,
  round(max(extract(epoch from visible_by-arrived_at))::numeric,3) va_max,
  sum(case when arrived_at >= '2026-12-10 16:00' then 1 else 0 end) arrived_after_1600,
  max(arrived_at) max_arrived
from e;
