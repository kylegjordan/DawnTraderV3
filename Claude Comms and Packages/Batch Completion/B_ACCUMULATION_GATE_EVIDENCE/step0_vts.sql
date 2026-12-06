-- B-ACCUMULATION-GATE step-0, VTS population: vts_open_trades, fixed cutoff, by class x state x shadow/twin.
-- vts_open_trades has no close_reason column; the outcome is linked from exit_decision_archive (trade_id).
set statement_timeout='300s';
with c as (select timestamptz '2026-12-06 11:00:00+00' as cut)
select asset_class cls, state::text st,
       case when not closed or closed_at >= c.cut then 'open_at_cut' else 'closed' end lifecycle,
       coalesce((context->>'shadow')::boolean,false) shadow, (strpos(id,'_twin')>0) twin,
       count(*) n, min(opened_at) first_open, max(closed_at) last_close
  from vts_open_trades, c
 where opened_at < c.cut
 group by 1,2,3,4,5 order by 1,2,3,4,5;
