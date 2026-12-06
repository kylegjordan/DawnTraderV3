-- B-ACCUMULATION-GATE (row 125) Step 3 P-4: partition layout of the three hot tables the instrument reads.
-- The retention sweep drops a partitioned table one CHILD at a time (b75-retention-sweep.ts PARTITIONED_TABLES), and a
-- child is eligible by its RANGE, not by row age (sweep-slicing.ts isPartitionEligible: a monthly child when
-- rangeStart < first-of-month(now - days), a daily child when rangeEnd <= now - days). So the hot-start check needs
-- each child's bounds. relkind 'p' = partitioned parent; 'r' = plain table (aged row by row, no children).
select p.relname as tbl, p.relkind::text as parent_kind, c.relname as child,
       pg_get_expr(c.relpartbound, c.oid) as bound
  from pg_class p
  left join pg_inherits i on i.inhparent = p.oid
  left join pg_class c on c.oid = i.inhrelid
 where p.relname in ('closed_trades', 'vts_open_trades', 'exit_decision_archive')
   and p.relkind in ('p', 'r')
   and p.relnamespace = 'public'::regnamespace
 order by 1, 3;
