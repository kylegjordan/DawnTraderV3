#!/bin/bash
# OLD's F3 read under the fence (procedure r32). Read-only.
L="B-DB-REACHABILITY-ALERT,B-DB-UNREACHABLE-POSTURE,B-ENTRY-GATE-INC-D,B-ENTRY-GATE-INC-E,B-EXCURSION-RECORD,B-ORCH-BAR-TIME,B-OUTCOME-CORPUS-CAPTURE,B-PAPER-LANE-PROVENANCE,B-RECORDER-BOOT-SET,B-RTB-PROMOTION-RETRY-STORM,B-RTB-REFRESH-INCARNATION,B-TEC-PRIME-BOOT-RACE,B-VTS-CRYPTO-DI-CARRY,B-VTS-REPLAY-GAPS,B-WS-RECONNECT-BACKOFF-RESET,B-XSTOCK-INTAKE-SELF-RECOVERY"
echo "== F3 at $(date -u +%FT%TZ)"
echo "== members"
cd /home/deploy/dawntrader && sha256sum bridge/canonical/phase9_predictive-learning.json bridge/canonical/backups/*.json
echo "== windows dry-run (no --now) with the F0 list"
su - deploy -c "cd /home/deploy/dawntrader && git fetch -q origin; git rev-parse origin/migration/aws-supabase; git rev-parse origin/migration/aws-supabase:1-system-manual/DEPLOY_WINDOWS.jsonl; git show origin/migration/aws-supabase:1-system-manual/DEPLOY_WINDOWS.jsonl | dt-obs-windows check --in-window $L > /tmp/f3w.txt 2>&1; echo exit=\$?; grep ^IN_WINDOW /tmp/f3w.txt; grep -c '^WINDOW' /tmp/f3w.txt"
echo "== tracked identity"
su - deploy -c 'git -C /home/deploy/dawntrader rev-parse HEAD; A=$(git -C /home/deploy/dawntrader ls-tree -r cb572666b8526b8cb81b48d6fb9374c825a29246 -- bridge/canonical); B=$(git -C /home/deploy/dawntrader ls-tree -r bf656884c9523498dafe1428f7a2ea5bf43d88ba -- bridge/canonical); echo "$A" | wc -l; echo "$B" | wc -l; if [ "$A" = "$B" ]; then echo "TREES IDENTICAL"; else echo "TREES DIFFER"; fi; echo "$A" | sha256sum'
echo "== pool read"
T=$(nice -n 19 ionice -c3 tail -c 40000000 /var/log/dawntrader/error.log | grep -aE "POOL_MINUTE_V2\] pool=dawntrader_main |timeout exceeded when trying to connect" | tail -40)
echo "$T" | head -1 | cut -c1-30; echo "$T" | tail -1 | cut -c1-30
echo "lines $(echo "$T" | wc -l)"; echo "$T" | grep -o "acquire_timeouts=[0-9]*" | sort | uniq -c; echo "connect-timeout lines: $(echo "$T" | grep -c 'timeout exceeded')"
echo "== F3 end $(date -u +%FT%TZ)"
