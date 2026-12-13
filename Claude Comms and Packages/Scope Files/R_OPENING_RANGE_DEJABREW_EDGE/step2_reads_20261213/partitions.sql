set statement_timeout='110s';
-- Partition bounds of the four ticker-snap parents + the revision ledger, and the retention constant.
select p.relname as parent, count(*) as partitions,
       min(pg_get_expr(c.relpartbound, c.oid)) as first_bound,
       max(pg_get_expr(c.relpartbound, c.oid)) as last_bound
from pg_inherits i join pg_class c on c.oid=i.inhrelid join pg_class p on p.oid=i.inhparent
where p.relname in ('crypto_perp_ticker_snap','crypto_spot_ticker_snap','xstock_perp_ticker_snap','xstock_spot_ticker_snap','xstock_bar_revision_event')
group by p.relname order by p.relname;
select 'xstock_qd_probe_history' as tbl, c.relkind from pg_class c where c.relname='xstock_qd_probe_history';
select module_name, constant_name, value, updated_at from module_constants where constant_name ilike '%revision_event%' or constant_name ilike '%hot_retention%' order by constant_name;
