-- B-ACCUMULATION-GATE (row 125) Step 3 P-6: positive control for the zero in p6_vts.csv's unl_other column.
-- unl_other is 0 in all 24 cells. A zero counts only once the classifier is shown able to return 'other' (CONDUCT §10).
-- METHOD: one REAL unlinked in-epoch VTS row (the earliest md_expiry row, xstock_spot, by opened_at then id) is copied in a CTE; the copy is
--   altered two ways and fed through the classifier text copied VERBATIM from p6_vts.sql (the CASE in CTE k). Nothing is written.
--   arm 'real'          : the row as stored                          -> expect md_expiry
--   arm 'no_deadline'   : copy with the deadline set NULL            -> expect other
--   arm 'deadline_after': copy with the deadline 1 h after the close -> expect other
set statement_timeout='300s';
with c as (select timestamptz '2026-12-06 11:00:00+00' cut),
a as (select distinct trade_id from exit_decision_archive where captured_at >= timestamptz '2026-11-01 00:00+00'),
src as (
 select v.id, v.closed_at, (v.maker_deadline at time zone 'UTC') dl
   from vts_open_trades v cross join c left join a on a.trade_id=v.id
  where v.closed and v.closed_at < c.cut and v.asset_class::text='xstock_spot'
    and v.opened_at >= timestamptz '2026-11-07 19:06:27+00'
    and not coalesce((v.context->>'shadow')::boolean,false) and strpos(v.id,'_twin')=0
    and a.trade_id is null and v.maker_deadline is not null
    and abs(extract(epoch from (v.closed_at - (v.maker_deadline at time zone 'UTC')))) < 120
  order by v.opened_at, v.id limit 1),
b as (
 select 'real' arm, id, closed_at, dl, false linked from src
 union all select 'no_deadline', id, closed_at, null::timestamptz, false from src
 union all select 'deadline_after', id, closed_at, closed_at + interval '1 hour', false from src)
select b.arm, b.id, b.closed_at, b.dl, case
   when b.linked then 'linked'
   when b.dl is not null and abs(extract(epoch from (b.closed_at - b.dl))) < 120 then 'md_expiry'
   when b.dl is not null and extract(epoch from (b.closed_at - b.dl)) >= 120
        and exists (select 1 from generate_series(date_trunc('day', b.dl), date_trunc('day', b.closed_at), interval '1 day') g
                    where extract(isodow from g) = 6) then 'weekend'
   when b.dl is not null and extract(epoch from (b.closed_at - b.dl)) >= 120 then 'late'
   else 'other' end kind
from b order by 1;
