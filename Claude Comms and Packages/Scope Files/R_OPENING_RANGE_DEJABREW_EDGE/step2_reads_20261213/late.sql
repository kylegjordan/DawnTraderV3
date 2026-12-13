set statement_timeout='110s';
select c.relname, pg_get_expr(c.relpartbound,c.oid) as bound from pg_inherits i join pg_class c on c.oid=i.inhrelid where i.inhparent='xstock_bar_revision_event'::regclass order by c.relname;
select (e.interval_begin at time zone 'UTC')::date as day, e.symbol,
 count(*) as late_applied, count(*) filter (where not e.payload_repeated_from_winner) as late_changed,
 count(distinct e.interval_begin) as bars_touched, min(e.arrived_at) as first_late, max(e.arrived_at) as last_late,
 count(*) filter (where e.visible_by is null) as late_uncert
from xstock_bar_revision_event e
where e.projection_applied and e.arrived_at >= '2026-12-07 00:00Z'
 and e.interval_begin >= '2026-12-07 14:30Z' and e.interval_begin < '2026-12-12 00:00Z'
 and extract(hour from e.interval_begin at time zone 'UTC')*60+extract(minute from e.interval_begin at time zone 'UTC') between 870 and 959
 and e.arrived_at > e.interval_begin + interval '20 minutes'
group by 1,2 order by 1,2;
