#!/bin/bash
# B-EPOCH-PARITY-FENCE Step 6 scratch rehearsal. Each migration file is sent as ONE query string (psql -c), the way
# scripts/db-migrate.ts:193 sends it with client.query(sql); the runner's ledger insert (:194) follows on success.
C=ccb-bepf-scratch
q()  { docker exec $C psql -U postgres -X -d "$1" -v ON_ERROR_STOP=1 -c "$2" 2>&1; echo "exit=$?"; }
qa() { docker exec $C psql -U postgres -X -d "$1" -At -v ON_ERROR_STOP=1 -c "$2" 2>&1; echo "exit=$?"; }
mig(){ echo "----- apply $2 on db $1"; docker exec $C sh -c "psql -U postgres -X -d $1 -c \"\$(cat /w/$2)\"" 2>&1; local rc=$?; echo "exit=$rc"; if [ $rc = 0 ] && [ "${3:-}" = ledger ]; then echo "----- runner ledger insert for $2"; q "$1" "INSERT INTO _migrations (name) VALUES ('$2') ON CONFLICT DO NOTHING"; fi; }
fp() { echo "----- fingerprint db $1 ($2)"; docker exec $C psql -U postgres -X -d "$1" -At -F ' | ' -f /w/fp.sql 2>&1; }
A=2026-12-07-b-epoch-parity-fence-a.sql; AR=2026-12-07-b-epoch-parity-fence-a-rollback.sql
A2=2026-12-07-b-epoch-parity-fence-a2-shadow-source.sql; A2R=2026-12-07-b-epoch-parity-fence-a2-shadow-source-rollback.sql
echo "===== host $(hostname) $(date -u +%FT%TZ) image $(docker inspect -f '{{.Config.Image}} {{.Image}}' $C)"
echo "===== 0. seed base"
q postgres "CREATE DATABASE base"
docker exec $C psql -U postgres -X -d base -v ON_ERROR_STOP=1 -f /w/bepf_seed.sql 2>&1 | tail -3; echo "exit=${PIPESTATUS[0]}"
qa base "SELECT constant_name||'/'||asset_class||'='||value FROM module_constants ORDER BY 1"
fp base pre
for d in nc1 nc2 main; do q postgres "CREATE DATABASE $d TEMPLATE base"; done
echo "===== 1. NEGATIVE CONTROL 1 — drop one of the 13 guarded _migrations rows"
q nc1 "DELETE FROM _migrations WHERE name='2026-09-11-b-xstock-fee-contract.sql'"
fp nc1 before
mig nc1 $A ledger
fp nc1 after-failed-A
echo "===== 2. NEGATIVE CONTROL 2 — bump one live epoch by 1 (vts/xstock_spot 11 -> 12)"
q nc2 "UPDATE module_constants SET value = to_jsonb(12) WHERE module_name='calibration_epoch' AND constant_name='vts' AND asset_class='xstock_spot'"
fp nc2 before
mig nc2 $A ledger
fp nc2 after-failed-A
echo "===== 3. POSITIVE — A on main"
fp main pre
mig main $A ledger
fp main after-A
echo "----- per-cell rows / final epoch"
qa main "SELECT source||'/'||asset_class||' rows='||count(*)||' final='||max(to_epoch) FROM calibration_epoch_boundaries GROUP BY source, asset_class ORDER BY 1"
qa main "SELECT count(*) FROM calibration_epoch_boundaries"
echo "===== 4. a-rollback"
mig main $AR
fp main after-a-rollback
echo "===== 5. A again"
mig main $A ledger
fp main after-A-again
qa main "SELECT count(*) FROM calibration_epoch_boundaries"
echo "===== 6. A2, then recovery order A2-rollback, A-rollback"
mig main $A2 ledger
fp main after-A2
mig main $A2R
fp main after-A2-rollback
mig main $AR
fp main after-a-rollback-2
echo "===== done $(date -u +%FT%TZ)"
