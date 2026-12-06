set statement_timeout='300s';
with u as (
 select c.* from vts_open_trades c
 where c.closed and c.closed_at >= timestamptz '2026-11-29 11:00+00' and c.closed_at < timestamptz '2026-12-06 11:00+00'
   and coalesce((c.context->>'shadow')::boolean,false)=false and strpos(c.id,'_twin')=0)
, a as (select trade_id, min(captured_at) mn, bool_or(source='vts-runner') vr from exit_decision_archive
        where captured_at >= timestamptz '2026-11-01 00:00+00' group by trade_id)
select u.asset_class::text cls, u.state, coalesce(u.context->>'exitReason', u.context->>'exit_reason', u.context->>'closeReason','?') rsn,
       (a.trade_id is not null) any_arch, (a.mn < timestamptz '2026-11-29 10:00+00') arch_before_win, count(*)
from u left join a on a.trade_id=u.id
group by 1,2,3,4,5 order by 1,2,3,4,5;
select jsonb_object_keys(context) k, count(*) from vts_open_trades
 where closed and closed_at >= timestamptz '2026-12-05 11:00+00' and closed_at < timestamptz '2026-12-06 11:00+00' group by 1 order by 2 desc;
