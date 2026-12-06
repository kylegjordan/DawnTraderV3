-- B-ACCUMULATION-GATE (row 125) Step 3 P-6: VTS cells with the outcome link applied. Dry run, NOT decision-grade.
-- POPULATION: vts_open_trades, closed, opened and closed before the cut, non-shadow (context.shadow), non-twin (id has no '_twin').
-- EPOCH: dated by DEPLOY (ADJUSTMENT_FRAMEWORK rule 7), stamp gap printed as a control column.
--   crypto_spot/vts = 8: KD-19 deploy 6c39f14cb, restart 2026-11-07 15:15:11Z (BATCH_CATALOG.md:1090); stamp 15:14:58.68Z (accum_epoch.csv:6).
--   xstock_spot/vts = 11: #1250 deploy 1d4be9cf7, process up 2026-11-07 19:06:27Z; stamp 19:06:15.245Z (accum_epoch.csv:9).
-- OUTCOME LINK: the trade id has at least one exit_decision_archive row (any source; vts-runner source counted separately).
--   Hot reach: exit_decision_archive.hot_retention_days = 30, aged by captured_at (b75-retention-sweep.ts:225), and
--   dropped one CHILD at a time (sweep-slicing.ts isPartitionEligible :146-152). Both epoch starts sit in the MONTHLY
--   child exit_decision_archive_2026_11 (2026-11-01 to 2026-12-01, p4_partitions.csv), which becomes eligible at
--   2026-12-31 00:00Z (rangeStart < first-of-month(now - 30d)). Until then every in-epoch link is hot (p4_hot_states.csv,
--   which also shows its control flipping at that moment). A run from then on must publish n_linked as
--   'expired hot, warm read owed'.
-- UNLINKED rows are classified by the maker deadline (stored without zone, read as UTC as cov_drop.sql does):
--   md_expiry  = closed within 120 s of the maker deadline;
--   weekend    = closed >= 120 s after the deadline and a Saturday (UTC) lies between deadline and close;
--   late       = closed >= 120 s after the deadline, no Saturday between;
--   other      = no deadline, or closed >= 120 s BEFORE it.
set statement_timeout='300s';
with c as (select timestamptz '2026-12-06 11:00:00+00' cut),
e(cls, ep, stamp) as (values ('crypto_spot', timestamptz '2026-11-07 15:15:11+00', timestamptz '2026-11-07 15:14:58.681+00'),
                             ('xstock_spot', timestamptz '2026-11-07 19:06:27+00', timestamptz '2026-11-07 19:06:15.245+00')),
a as (select trade_id, bool_or(source='vts-runner') vr from exit_decision_archive
       where captured_at >= timestamptz '2026-11-01 00:00+00' group by trade_id),
b as (
 select v.id, v.asset_class::text cls, case when v.strategy='range_trading' then 'range_trade' else v.strategy end strat,
        v.opened_at, v.closed_at, (v.maker_deadline at time zone 'UTC') dl, v.entry_fee_rate, v.chosen_entry_mode,
        (v.opened_at >= e.ep) in_ep, (v.opened_at >= e.stamp and v.opened_at < e.ep) in_gap,
        (a.trade_id is not null) linked, coalesce(a.vr,false) linked_vr
   from vts_open_trades v join e on e.cls=v.asset_class::text cross join c left join a on a.trade_id=v.id
  where v.closed and v.closed_at < c.cut and v.opened_at < c.cut
    and not coalesce((v.context->>'shadow')::boolean,false) and strpos(v.id,'_twin')=0),
k as (
 select b.*, case
   when b.linked then 'linked'
   when b.dl is not null and abs(extract(epoch from (b.closed_at - b.dl))) < 120 then 'md_expiry'
   when b.dl is not null and extract(epoch from (b.closed_at - b.dl)) >= 120
        and exists (select 1 from generate_series(date_trunc('day', b.dl), date_trunc('day', b.closed_at), interval '1 day') g
                    where extract(isodow from g) = 6) then 'weekend'
   when b.dl is not null and extract(epoch from (b.closed_at - b.dl)) >= 120 then 'late'
   else 'other' end kind
 from b where b.in_ep)
select x.cls, x.strat,
  (select count(*) from b where b.cls=x.cls and b.strat=x.strat) n_total,
  count(k.id) n_total_in_epoch,
  (select count(*) from b where b.cls=x.cls and b.strat=x.strat and b.in_gap) ctl_stamp_gap,
  count(*) filter (where kind='linked') n_linked,
  count(*) filter (where linked_vr) n_linked_vts_runner,
  count(*) filter (where kind='md_expiry') unl_md_expiry,
  count(*) filter (where kind='weekend') unl_weekend,
  count(*) filter (where kind='late') unl_late,
  count(*) filter (where kind='other') unl_other,
  count(*) filter (where kind='linked' and entry_fee_rate is not null) linked_w_entry_fee_rate,
  count(*) filter (where kind='linked' and chosen_entry_mode is not null) linked_w_entry_mode,
  min(opened_at) first_in_epoch
from (select distinct cls, strat from b) x left join k on k.cls=x.cls and k.strat=x.strat
group by x.cls, x.strat order by 1,2;
