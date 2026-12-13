select source_type, count(*) as rows, min(evaluated_at) as oldest, max(evaluated_at) as newest from regime_factor_alternates group by source_type order by 1;
select asset_class, count(distinct symbol) as symbols_7d from vts_open_trades where opened_at > now() - interval '7 days' and coalesce((context->>'shadow')::boolean, false) = false group by asset_class order by 1;
select asset_class, count(distinct pair_symbol) as symbols_1d, count(*) as rows_1d from regime_factor_alternates where evaluated_at > now() - interval '1 day' group by asset_class order by 1;
