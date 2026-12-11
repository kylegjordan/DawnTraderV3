#!/bin/bash
# Rollback-clean proof: schema-only dump of each database compared against the untouched seed copy 'base',
# plus row-level data hashes. Uses the container's own pg_dump 17.6.
C=ccb-bepf-scratch
echo "===== proof host $(hostname) $(date -u +%FT%TZ)"
for d in base nc1 nc2 main; do docker exec $C pg_dump -U postgres -s --no-owner -d $d > /tmp/ccb_bepf/schema_$d.sql; echo "schema_$d lines=$(wc -l < /tmp/ccb_bepf/schema_$d.sql) sha=$(sha256sum < /tmp/ccb_bepf/schema_$d.sql | cut -c1-16)"; done
for d in nc1 nc2 main; do echo "----- diff schema base vs $d"; diff /tmp/ccb_bepf/schema_base.sql /tmp/ccb_bepf/schema_$d.sql; echo "diff_exit=$?"; done
DQ="SELECT 'migrations '||count(*)||' md5 '||md5(string_agg(name||'|'||applied_at::text||'|'||coalesce(checksum,''),',' ORDER BY name)) FROM _migrations
UNION ALL SELECT 'module_constants '||count(*)||' md5 '||md5(string_agg(m::text,'|' ORDER BY m::text)) FROM module_constants m
UNION ALL SELECT 'vts_open_trades '||count(*)||' md5 '||md5(string_agg(to_jsonb(v)::text,'|' ORDER BY v.id)) FROM vts_open_trades v
UNION ALL SELECT 'closed_trades '||count(*) FROM closed_trades UNION ALL SELECT 'active_open_positions '||count(*) FROM active_open_positions
UNION ALL SELECT 'boundaries_table '||coalesce(to_regclass('public.calibration_epoch_boundaries')::text,'absent')"
for d in base nc1 nc2 main; do echo "----- data $d"; docker exec $C psql -U postgres -X -At -d $d -c "$DQ" 2>&1; echo "exit=$?"; done
echo "----- nc1 missing vs base"; docker exec $C psql -U postgres -X -At -d base -c "SELECT name FROM _migrations WHERE name='2026-09-11-b-xstock-fee-contract.sql'"; docker exec $C psql -U postgres -X -At -d nc1 -c "SELECT count(*) FROM _migrations WHERE name='2026-09-11-b-xstock-fee-contract.sql'"
echo "----- nc2 bumped cell"; docker exec $C psql -U postgres -X -At -d nc2 -c "SELECT constant_name||'/'||asset_class||'='||value FROM module_constants WHERE module_name='calibration_epoch' AND constant_name='vts' AND asset_class='xstock_spot'"
