set statement_timeout='110s';
select source_table, tier, state, completeness_basis, count(*) n, min(partition_label) lo, max(partition_label) hi,
  sum(case when exists(select 1 from data_archive_cold_readback c where c.manifest_id=m.id) then 1 else 0 end) readback_rows
from data_archive_manifest m
where source_table like '%ticker_snap'
group by 1,2,3,4 order by 1,2,3,4;
