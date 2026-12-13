-- R-OPENING-RANGE-DEJABREW-EDGE P5 / AMD-4 — what are the late (visible_by - label > 1000 s) revisions behind the
-- Dec 8 (149) and Dec 11 (866) ordering violations in visible_perdate_traded.out (*_all columns)?
-- Object: xstock_bar_revision_event (hot table), the 8 traded xStock spot symbols, labels 13:30-16:00Z on 12-08 and
-- 12-11, reject_reason null. Each late revision is joined to the revision it supersedes (supersedes_revision_id).
-- HOLDOUT dates (AMD-3): clock/payload identity only, no price path or return.
-- Run: ssh root@188.245.193.8 "dt-sql" < this file  (2026-12-13, dt_reader, rc 0)
-- RESULT, statement 1 (date|symbol|n|close_changed|hash_changed|no_prev|min_vis|max_vis|prev_vis_lag_p50 s):
--   2026-12-08|SPCX/USD |150|0|0|0|2026-12-09 01:04:52.119Z (one instant)|961.2
--   2026-12-11|ANT/USD  |147|0|0|0|2026-12-12 02:15:17.152Z|960.7
--   2026-12-11|GOOGL/USD|149|0|0|0|2026-12-12 02:25:27.319Z|960.8
--   2026-12-11|NVDA/USD |150|0|0|0|2026-12-12 02:18:29.797Z|960.9
--   2026-12-11|SPCX/USD |143|0|0|0|2026-12-12 02:08:36.938Z|960.8
--   2026-12-11|SPY/USD  |150|0|0|0|2026-12-12 02:39:18.085Z|960.8
--   2026-12-11|TSLA/USD |146|0|0|0|2026-12-12 02:44:17.902Z|960.5
--   => 1,035 late revisions, every one supersedes a prior revision, 0 changed close, 0 changed payload_hash; the
--      superseded revision was itself visible at p50 ~961 s (the normal completion lag). Grouped by writer: all 1,035
--      carry payload_repeated_from_winner = true, projection_applied = true, contract xstock-bar-availability/v1,
--      writer_boot_id 19ae64f0 (the boot live 2026-12-07 08:39:51Z .. 2026-12-12 09:48:18Z, statement 2).
--   Reading: a per-symbol batch re-certification of already-final payloads ~9-11 h after the session, one instant per
--   symbol. It carries no new price, so it cannot change any decision; the violation counts that exclude it
--   (viol_nr) are 0 on every date. Which job issues the batch is NOT established here (writer-side read owed only
--   if a decision comes to depend on it).
-- RESULT, statement 2 (writer_boot_id|first visible_by|last visible_by|rows, visible_by 12-07..12-13):
--   f418e8b7|12-07 01:15:03Z|12-07 05:46:48Z|45,613
--   b5387a60|12-07 05:47:09Z|12-07 08:39:31Z|16,796
--   19ae64f0|12-07 08:39:51Z|12-12 09:48:18Z|4,300,043
with late as (
  select l.symbol, l.interval_begin, l.visible_by, l.close, l.payload_hash, l.supersedes_revision_id,
         p.close as prev_close, p.payload_hash as prev_hash, p.visible_by as prev_vis
  from xstock_bar_revision_event l
  left join xstock_bar_revision_event p on p.revision_id = l.supersedes_revision_id
  where l.symbol in ('AAPL/USD','ANT/USD','GOOGL/USD','NVDA/USD','QQQ/USD','SPCX/USD','SPY/USD','TSLA/USD')
    and ((l.interval_begin >= '2026-12-08 13:30' and l.interval_begin < '2026-12-08 16:00')
      or (l.interval_begin >= '2026-12-11 13:30' and l.interval_begin < '2026-12-11 16:00'))
    and l.reject_reason is null
    and l.visible_by - l.interval_begin > interval '1000 seconds'
)
select interval_begin::date d, symbol, count(*) n,
  sum(case when close is distinct from prev_close then 1 else 0 end) close_changed,
  sum(case when payload_hash is distinct from prev_hash then 1 else 0 end) hash_changed,
  sum(case when prev_close is null then 1 else 0 end) no_prev,
  min(visible_by) min_vis, max(visible_by) max_vis,
  round(percentile_cont(0.5) within group (order by extract(epoch from prev_vis - interval_begin))::numeric,1) prev_vis_lag_p50
from late group by 1,2 order by 1,2;
select writer_boot_id, min(visible_by), max(visible_by), count(*)
from xstock_bar_revision_event
where visible_by >= '2026-12-07' and visible_by < '2026-12-13'
group by 1 order by 2;
