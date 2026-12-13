set statement_timeout='110s';
-- Warm-archive manifest (B75): which ticker-snap and revision-ledger partitions were archived and dropped from hot.
-- If ticker_snap history before the hot partitions exists, it is here and can be rehydrated (b75-rehydrate.ts).
select source_table, tier, state, count(*) as objects, min(date_range_start) as first_start, max(date_range_end) as last_end,
       sum(row_count) as rows, count(*) filter (where hot_partition_dropped_at is not null) as hot_dropped
from data_archive_manifest
where source_table ilike '%ticker_snap%' or source_table ilike '%revision_event%' or source_table ilike '%qd_probe%'
group by 1,2,3 order by 1,2,3;
-- Per-object listing (gap check).
select source_table, partition_label, date_range_start, date_range_end, row_count, state, verified_at is not null as verified
from data_archive_manifest
where source_table ilike '%ticker_snap%' or source_table ilike '%revision_event%'
order by source_table, date_range_start;
