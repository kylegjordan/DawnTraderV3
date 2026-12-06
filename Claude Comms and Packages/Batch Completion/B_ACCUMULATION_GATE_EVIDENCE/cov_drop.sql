set statement_timeout='300s';
with u as (
 select c.* from vts_open_trades c
 where c.closed and c.closed_at >= timestamptz '2026-11-29 11:00+00' and c.closed_at < timestamptz '2026-12-06 11:00+00'
   and coalesce((c.context->>'shadow')::boolean,false)=false and strpos(c.id,'_twin')=0)
, a as (select distinct trade_id from exit_decision_archive where captured_at >= timestamptz '2026-11-01 00:00+00')
select u.asset_class::text cls, (a.trade_id is not null) linked, coalesce(u.chosen_entry_mode,'null') em,
       (u.maker_deadline is not null) has_dl,
       (u.maker_deadline is not null and abs(extract(epoch from (u.closed_at - (u.maker_deadline at time zone 'UTC')))) < 120) closed_at_dl,
       count(*)
from u left join a on a.trade_id=u.id group by 1,2,3,4,5 order by 1,2,3,4,5;
