set statement_timeout='300s';
with u as (
 select c.* from vts_open_trades c
 where c.closed and c.closed_at >= timestamptz '2026-11-29 11:00+00' and c.closed_at < timestamptz '2026-12-06 11:00+00'
   and coalesce((c.context->>'shadow')::boolean,false)=false and strpos(c.id,'_twin')=0 and c.asset_class='xstock_spot')
select u.id, u.symbol, u.opened_at, u.maker_deadline, u.closed_at,
 round(extract(epoch from (u.closed_at - (u.maker_deadline at time zone 'UTC')))/60) min_after_dl
from u where not exists (select 1 from exit_decision_archive e where e.trade_id=u.id and e.captured_at >= timestamptz '2026-11-01')
 and abs(extract(epoch from (u.closed_at - (u.maker_deadline at time zone 'UTC')))) >= 120 order by u.closed_at;
