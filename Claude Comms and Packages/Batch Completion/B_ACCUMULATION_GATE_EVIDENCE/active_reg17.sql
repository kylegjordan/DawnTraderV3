-- B-ACCUMULATION-GATE: ACTIVE exclusion register candidates (manual/reset closes), fixed cutoff.
select id::text, symbol, asset_class::text cls, close_reason::text, opened_at, closed_at
  from closed_trades
 where mode='paper' and opened_at < timestamptz '2026-12-06 11:00:00+00'
   and closed_at < timestamptz '2026-12-06 11:00:00+00'
   and close_reason::text in ('manual_stop','reset','hard_reset','engine_stop_cleanup')
 order by close_reason, closed_at;
