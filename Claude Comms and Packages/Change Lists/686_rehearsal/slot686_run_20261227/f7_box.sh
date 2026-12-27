#!/bin/bash
# OLD's F7 serving readback (procedure r32). Read-only. Run as root.
D=cb572666b8526b8cb81b48d6fb9374c825a29246
PIN=cb4e7dd2ada9292f6e88e02b512a76396e7ba1484f6f7fd6dbdad71423be1264
echo "== F7 at $(date -u +%FT%T.%3NZ)"
cd /home/deploy/dawntrader
echo "BUILD_SHA $(cat dist/BUILD_SHA)"
su deploy -c "git -C /home/deploy/dawntrader rev-parse HEAD"
J=$(su - deploy -c 'pm2 jlist')
echo "$J" | python3 -c 'import json,sys
for p in json.load(sys.stdin):
  e=p.get("pm2_env",{}); print("pm2", p.get("name"), "pid", p.get("pid"), "restart_time", e.get("restart_time"), "pm_uptime", e.get("pm_uptime"), "status", e.get("status"), "cwd", e.get("pm_cwd"))'
PID=$(echo "$J" | python3 -c 'import json,sys
for p in json.load(sys.stdin):
  if p.get("name")=="dawntrader": print(p.get("pid"))')
UP=$(echo "$J" | python3 -c 'import json,sys
for p in json.load(sys.stdin):
  if p.get("name")=="dawntrader": print(p["pm2_env"]["pm_uptime"])')
echo "PID=$PID pm_uptime=$UP"
echo "== deploy record"
cat /home/deploy/dawntrader-deploy.record
echo "== worktree"
su deploy -c "git -C /home/deploy/dawntrader status --porcelain"; echo "porcelain_rc=$?"
sha256sum bridge/canonical/phase9_predictive-learning.json; stat -c "%s B" bridge/canonical/phase9_predictive-learning.json
echo "== ml/status"
su - deploy -c 'sudo -n -u dtapi /usr/local/bin/dt-api GET /api/calibration/ml/status' 2>&1 | head -c 3000; echo
echo "== state root"
R=/var/lib/dawntrader/predictive-weights
cat $R/current.json; echo
python3 -c 'import json,sys; d=json.load(open(sys.argv[1])); print("keys",sorted(d), "types", {k:type(v).__name__ for k,v in d.items()})' $R/current.json
stat -c "%n %s B %F" $R/current.json $R/generations/$PIN.json; sha256sum $R/generations/$PIN.json
echo "== (a) env stamp vs start"
E=$(stat -c %Y .env); S=$((UP/1000)); echo "env_mtime=$E start=$S diff=$((S-E))"
BT=$(awk '/^btime/{print $2}' /proc/stat); ST=$(sed 's/.*) //' /proc/$PID/stat | awk '{print $20}'); echo "fallback start=$((BT + ST / $(getconf CLK_TCK)))"
echo "== (a) file check re-run"
node /root/r2_windows_check.cjs 2>&1 | tail -3
echo "== (b) loader with the process's own node"
B=$(readlink /proc/$PID/exe); echo "exe=$B $($B --version)"
(cd /home/deploy/dawntrader && env -u ENTRY_GATE_EVIDENCE_WINDOWS_UTC $B --env-file=.env /root/r2_windows_check.cjs --loaded 2>&1 | tail -4)
echo "== (c) environ names (as deploy)"
N=$(su deploy -s /bin/bash -c "tr '\0' '\n' < /proc/$PID/environ | cut -d= -f1")
for k in NODE_ENV PORT ENTRY_GATE_EVIDENCE_WINDOWS_UTC; do echo "$k: $(echo "$N" | grep -cx "$k")"; done
echo "== end $(date -u +%FT%T.%3NZ)"
