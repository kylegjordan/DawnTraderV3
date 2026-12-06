set statement_timeout='300s';
select 'rc' k, constant_name, value::text, null::text c from module_constants where constant_name in ('exit_decision_archive.hot_retention_days','vts_open_trades.closed_gc_retention_days')
union all
select 'hot_min', mode::text, min(captured_at)::text, count(*)::text from exit_decision_archive where source='vts-runner' group by mode
union all
select 'manifest', coalesce(completeness_basis::text,'NULL')||'|'||tier::text||'|'||state::text, min(date_range_start)::date::text||'..'||max(date_range_end)::date::text, count(*)::text from data_archive_manifest where source_table='exit_decision_archive' group by 2
union all
select 'cov7d', (e.trade_id is not null)::text, null, count(*)::text
from vts_open_trades c left join exit_decision_archive e on e.trade_id=c.id::text and e.source='vts-runner'
where c.closed and c.closed_at >= timestamptz '2026-11-29 11:00+00' and c.closed_at < timestamptz '2026-12-06 11:00+00'
  and coalesce((c.context->>'shadow')::boolean,false)=false and strpos(c.id,'_twin')=0
group by 2;
