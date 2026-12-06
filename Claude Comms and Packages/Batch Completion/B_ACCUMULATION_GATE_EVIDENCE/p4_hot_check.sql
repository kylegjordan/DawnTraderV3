-- B-ACCUMULATION-GATE (row 125) Step 3 P-4: the hot-start reading the fail-closed check (p4_hot_check.py) decides on.
-- For every hot table the instrument counts from, two edges are read:
--   key_edge  = now() - the data_lifecycle retention key, read with the SAME scope filter as the sweep and the readers
--               (DATA_LIFECYCLE_SCOPE_SQL, server/services/data-archive/hot-horizon.ts:25-26). A value that is not a
--               positive jsonb number is printed as-is and the script REFUSES on it (parseLifecycleNumber, :30-32).
--   data_edge = the earliest timestamp on the column the sweep ages rows out by (b75-retention-sweep.ts:271 closed_at with
--               closed = true; :276 closed_at is not null; :225 exit_decision_archive by captured_at, partitioned).
-- Tables (each is read by a committed instrument query):
--   closed_trades          cell_active.sql, p8_cost.sql      (ACTIVE outcome and cost cells)
--   vts_open_trades        p6_vts.sql                        (VTS eligible rows)
--   exit_decision_archive  p6_vts.sql                        (VTS outcome link: n_with_field)
-- Companion read p4_partitions.sql gives each table's kind and partition bounds: a partitioned table leaves hot by
-- whole children, not by row age, so the key edge alone is not the hot start (p4_hot_check.py decides both kinds).
set statement_timeout = '120s';
with k as (
  select constant_name, jsonb_typeof(value) vtype, value::text vtext
    from module_constants
   where module_name = 'data_lifecycle' and exchange = '*' and asset_class = '*' and strategy = '*' and regime = '*'
     and constant_name in ('closed_trades.hot_retention_days', 'vts_open_trades.closed_gc_retention_days',
                           'exit_decision_archive.hot_retention_days'))
select 'closed_trades' tbl, 'closed_at' edge_col,
       (select min(closed_at) from closed_trades where closed_at is not null)::text data_edge,
       (select constant_name from k where constant_name = 'closed_trades.hot_retention_days') key_name,
       (select vtype from k where constant_name = 'closed_trades.hot_retention_days') key_type,
       (select vtext from k where constant_name = 'closed_trades.hot_retention_days') key_value,
       now()::text read_at
union all
select 'vts_open_trades', 'closed_at (closed = true)',
       (select min(closed_at) from vts_open_trades where closed = true)::text,
       (select constant_name from k where constant_name = 'vts_open_trades.closed_gc_retention_days'),
       (select vtype from k where constant_name = 'vts_open_trades.closed_gc_retention_days'),
       (select vtext from k where constant_name = 'vts_open_trades.closed_gc_retention_days'),
       now()::text
union all
select 'exit_decision_archive', 'captured_at',
       (select min(captured_at) from exit_decision_archive)::text,
       (select constant_name from k where constant_name = 'exit_decision_archive.hot_retention_days'),
       (select vtype from k where constant_name = 'exit_decision_archive.hot_retention_days'),
       (select vtext from k where constant_name = 'exit_decision_archive.hot_retention_days'),
       now()::text;
