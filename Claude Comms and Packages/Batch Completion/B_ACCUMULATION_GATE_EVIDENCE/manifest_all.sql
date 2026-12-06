set statement_timeout='120s';
select source_table, tier::text, state::text, coalesce(completeness_basis::text,'NULL') basis, count(*) n, min(date_range_start)::date::text mn, max(date_range_end)::date::text mx
from data_archive_manifest group by 1,2,3,4 order by 1,2,3,4;
