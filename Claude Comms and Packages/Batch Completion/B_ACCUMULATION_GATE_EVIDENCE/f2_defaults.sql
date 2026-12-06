select 'DEFAULTS' k, table_name::text t, column_name::text c, column_default::text v, null::bigint n
  from information_schema.columns
 where table_schema='public' and table_name in ('closed_trades','vts_open_trades','active_open_positions') and column_default is not null
union all
select 'CALIB','closed_trades',coalesce(asset_class::text,'?')||'/'||coalesce(mode::text,'?'),calibration_state,count(*) from closed_trades group by 3,4
union all
select 'CALIB','vts_open_trades',coalesce(asset_class::text,'?'),calibration_state,count(*) from vts_open_trades group by 3,4
union all
select 'CALIB','active_open_positions',coalesce(asset_class::text,'?'),calibration_state,count(*) from active_open_positions group by 3,4
order by 1,2,3;
