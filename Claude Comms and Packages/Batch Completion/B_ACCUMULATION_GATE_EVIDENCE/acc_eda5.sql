select asset_class, state_snapshot->>'chosenEntryMode' cem, count(*),
 round(avg((state_snapshot->>'grossPnl')::numeric - (state_snapshot->>'netPnl')::numeric),6) avg_friction_fraction,
 round(min((state_snapshot->>'grossPnl')::numeric - (state_snapshot->>'netPnl')::numeric),6) mn,
 round(max((state_snapshot->>'grossPnl')::numeric - (state_snapshot->>'netPnl')::numeric),6) mx
from exit_decision_archive where source='vts-runner' and captured_at >= '2026-11-29 11:00:00+00' and captured_at < '2026-12-06 11:00:00+00'
 and jsonb_typeof(state_snapshot->'netPnl')='number' group by 1,2 order by 1,2;
