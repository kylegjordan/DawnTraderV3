#!/bin/bash
# OLD's F0 read-only preflight for the #686 slot (procedure r32). Runs as root on staging. Changes nothing.
echo "== F0 at $(date -u +%FT%TZ) host=$(hostname)"
echo "== serving identity"
su - deploy -c 'cat /home/deploy/dawntrader/dist/BUILD_SHA; echo; git -C /home/deploy/dawntrader rev-parse HEAD'
su - deploy -c 'pm2 jlist' | python3 -c '
import json,sys,datetime
for p in json.load(sys.stdin):
    if p.get("name")=="dawntrader":
        e=p["pm2_env"]; print("pid",p["pid"],"restart_time",e.get("restart_time"),"pm_uptime",e.get("pm_uptime"),datetime.datetime.utcfromtimestamp(e.get("pm_uptime",0)/1000).isoformat()+"Z","cwd",e.get("pm_cwd"),"node_args",e.get("node_args"))'
echo "== worktree"
su - deploy -c 'git -C /home/deploy/dawntrader status --porcelain'
echo "== [11.7D] lines (out.log, error.log, tail 60MB each)"
for f in /var/log/dawntrader/out.log /var/log/dawntrader/error.log; do echo "-- $f"; nice -n 19 ionice -c3 tail -c 60000000 $f | grep -a "\[11.7D\]" | tail -5; done
echo "== weights file"
stat -c '%n %s %y' /home/deploy/dawntrader/bridge/canonical/phase9_predictive-learning.json
echo "== pool read"
nice -n 19 ionice -c3 tail -c 40000000 /var/log/dawntrader/error.log | grep -aE "POOL_MINUTE_V2\] pool=dawntrader_main |timeout exceeded when trying to connect" | tail -40
echo "== firewall"
ufw status verbose
ss -ltnp | grep -E ':(5000|8080|80|443|22) '
echo "== nginx site"
readlink /etc/nginx/sites-enabled/dawntrader; sha256sum /etc/nginx/sites-enabled/dawntrader /etc/nginx/sites-available/dawntrader
echo "== env lines (counts only)"
grep -c '^PREDICTIVE_' /home/deploy/dawntrader/.env; grep -c '^ENTRY_GATE' /home/deploy/dawntrader/.env
echo "== dt-deploy installed"
sha256sum /usr/local/bin/dt-deploy
echo "== kd262 trip file"
ls -l /var/log/dawntrader/kd262-alert-hold.tripped; echo "exit=$?"
echo "== F0 end $(date -u +%FT%TZ)"
