set statement_timeout='300s';
select c.asset_class::text cls, (e.trade_id is not null) linked, count(*) n
from vts_open_trades c
left join (select distinct trade_id from exit_decision_archive where source='vts-runner'
           and captured_at >= timestamptz '2026-11-29 10:00+00') e on e.trade_id=c.id::text
where c.closed and c.closed_at >= timestamptz '2026-11-29 11:00+00' and c.closed_at < timestamptz '2026-12-06 11:00+00'
  and coalesce((c.context->>'shadow')::boolean,false)=false and strpos(c.id,'_twin')=0
group by 1,2 order by 1,2;
select c.asset_class::text cls, coalesce(c.context->>'shadow','null') sh, (strpos(c.id,'_twin')>0) twin, count(*)
from vts_open_trades c where c.closed and c.closed_at >= timestamptz '2026-11-29 11:00+00' and c.closed_at < timestamptz '2026-12-06 11:00+00'
group by 1,2,3 order by 1,2,3;
