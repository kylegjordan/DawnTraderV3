#!/bin/bash
# KD-183 preflight (Step 7 sections 5.10-5.12). Read-only.
echo "AT $(date -u +%FT%TZ) host=$(hostname)"
echo "BUILD $(cat /home/deploy/dawntrader/dist/BUILD_SHA)"
su - deploy -c "pm2 jlist" | python3 -c "import json,sys; [print('PM2',p['name'],'restarts',p['pm2_env']['restart_time'],'status',p['pm2_env']['status'],'pid',p['pid']) for p in json.load(sys.stdin)]"
[ -e /home/deploy/dawntrader-deploy.lock ] && echo "DEPLOY-LOCK PRESENT: $(cat /home/deploy/dawntrader-deploy.lock)" || echo "DEPLOY-LOCK none"
echo "DTSQL $(dt-sql --status | head -1)"
echo "LOAD $(cut -d' ' -f1-3 /proc/loadavg) MEM $(free -m | awk '/Mem/{print $7"MB avail"}') DISK $(df -h / | awk 'NR==2{print $5" used"}')"
python3 - <<'PY'
import json
rows={}
for l in open('/var/log/dawntrader/system-alerts.jsonl'):
    try: r=json.loads(l)
    except Exception: continue
    if 'db-pool-wait' in (r.get('dedupe_key') or '') or r.get('title','').startswith('Database connection waits on dawntrader_main'):
        rows.setdefault(r['id'],{}).update(r)
act=[r for r in rows.values() if r.get('state')!='resolved']
print('POOL-ALERT rows', len(rows), 'non-resolved', len(act))
for r in act: print('  ACTIVE', r['id'], r.get('state'), 'created', r.get('created_at'), 'fired', r.get('fired_at'))
last=max(rows.values(), key=lambda r:r.get('created_at',''), default=None)
if last: print('  LATEST', last['id'][:8], last.get('state'), 'created', last.get('created_at'), 'resolved', last.get('resolved_at'))
PY
