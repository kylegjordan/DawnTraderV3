-- B-ACCUMULATION-GATE (row 125) P-5: positive controls for the two zeros (pre-audit 4.5, F-7/F-8).
-- A zero counts only once the SAME predicate is shown returning 1 when one such row exists.
-- Read-only: the control rows are COPIES built in this statement from one real paper row (the O-4 control seed),
-- with only the tested field changed. Nothing is written.
--   hard_reset: written by closeOpenTradesForHardReset, storage.ts:897-900 (.set closeReason 'hard_reset').
--   record_restored_from_position: closed_trades column, NOT NULL default false (schema.ts:1838),
--     set true only by trade-record-restore.ts:184.
-- Bucket predicate copied unchanged from step0_active.sql.
set statement_timeout='120s';
with c as (select timestamptz '2026-12-06 11:00:00+00' as cut),
src as (select t.id, t.asset_class::text cls, t.close_reason::text close_reason, t.closed_at, t.opened_at,
               t.record_restored_from_position rr
          from closed_trades t, c where t.mode='paper' and t.opened_at < c.cut),
seed as (select * from src where id='d1adea47-cb3b-4cf3-9e01-748138eaad4b'),
fed as (
  select 'real' arm, s.* from src s
  union all select 'real+hard_reset_copy', s.* from src s
  union all select 'real+hard_reset_copy', 'ctl-hard-reset', cls, 'hard_reset', closed_at, opened_at, rr from seed
  union all select 'real+restored_copy', s.* from src s
  union all select 'real+restored_copy', 'ctl-restored', cls, close_reason, closed_at, opened_at, true from seed),
b as (select f.*, case when closed_at is null or closed_at >= c.cut then 'still_open_at_cut'
            when close_reason='never_filled' then 'never_filled'
            when close_reason='hard_reset' then 'hard_reset'
            when close_reason in ('manual_stop','reset') then 'manual_or_reset(booked)'
            when close_reason in ('target_hit','stop_hit','trailing_stop_hit','max_holding_period','guardrail','engine_stop_cleanup') then 'booked_outcome'
            else 'unknown:'||coalesce(close_reason,'NULL') end bucket
        from fed f, c)
select arm, 'bucket=hard_reset' metric, count(*) filter (where bucket='hard_reset') n from b group by arm
union all select arm, 'record_restored_from_position=true', count(*) filter (where rr) from b group by arm
union all select arm, 'rows read', count(*) from b group by arm
union all select 'seed', 'seed row present', count(*) from seed
union all select 'reach: all modes, no cut', 'close_reason=hard_reset', count(*) from closed_trades where close_reason='hard_reset'
union all select 'reach: all modes, no cut', 'record_restored_from_position=true', count(*) from closed_trades where record_restored_from_position
union all select 'reach: all modes, no cut', 'record_restored_from_position is not null', count(*) from closed_trades where record_restored_from_position is not null
union all select 'reach: all modes, no cut', 'rows', count(*) from closed_trades
order by 1, 2;
