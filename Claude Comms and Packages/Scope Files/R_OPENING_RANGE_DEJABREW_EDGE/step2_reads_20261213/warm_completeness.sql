set statement_timeout='110s';
-- #1195 (B-B75-EXPORT-COMPLETENESS): only completeness_basis = 'source-count-matched' is a proven-complete copy.
-- Which warm ticker-snap / revision-ledger objects are proven, by table, basis and month.
select source_table, completeness_basis, to_char(date_range_start,'YYYY-MM') as month, count(*) as objects, sum(row_count) as rows
from data_archive_manifest
where source_table ilike '%ticker_snap%' or source_table ilike '%revision_event%'
group by 1,2,3 order by 1,3,2;
