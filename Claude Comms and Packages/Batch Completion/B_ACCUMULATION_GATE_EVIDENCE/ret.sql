select module_name, constant_name, asset_class::text, value::text, updated_at from module_constants where constant_name in ('vts_open_trades.closed_gc_retention_days','closed_trades.hot_retention_days','closed_gc_retention_days','hot_retention_days') or constant_name like '%closed_trades%' or constant_name like '%vts_open_trades%';
select 'closed_trades' t, min(closed_at)::text, count(*) from closed_trades where closed_at is not null
union all select 'vts_open_trades', min(closed_at)::text, count(*) from vts_open_trades where closed = true;
