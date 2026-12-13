select now()::text snap, asset_class, source_type,
  case when vts_trade_id like 'vsig_p10_%' then 'timekey' else 'id' end kind,
  coalesce(replay_outcome->>'outcome','PENDING') oc, count(*) n,
  min(evaluated_at)::text oldest, max(evaluated_at)::text newest
from regime_factor_alternates group by 2,3,4,5 order by 2,3,4,5;
