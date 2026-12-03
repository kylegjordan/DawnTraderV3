#!/bin/bash
# usage: take_snap.sh <n> <summary_first:0|1>
set -u
cd "$(dirname "$0")"
n=$1; sf=$2
rc() { ssh root@188.245.193.8 "su - deploy -c 'pm2 jlist'" | python3 -c "import json,sys; a=[p for p in json.load(sys.stdin) if p['name']=='dawntrader'][0]; print(a['pm2_env']['restart_time'], a['pm2_env']['pm_uptime'])"; }
api() { ssh root@188.245.193.8 "su - deploy -c 'sudo -n -u dtapi /usr/local/bin/dt-api GET $1'"; }
echo "pre $(rc) $(date -u +%FT%T.%3NZ)" >> log.txt
if [ "$sf" = 1 ]; then s0=$(date -u +%FT%T.%3NZ); api /api/telemetry/summary > sum$n.json 2> sum$n.err; fi
t0=$(date -u +%FT%T.%3NZ); api '/api/pairs/ranked?limit=1000' > snap$n.raw 2> snap$n.err; t1=$(date -u +%FT%T.%3NZ)
if [ "$sf" = 1 ]; then echo "snap$n summary-first $s0 ranked $t0..$t1" >> log.txt
else api /api/telemetry/summary > sum$n.json 2> sum$n.err; t2=$(date -u +%FT%T.%3NZ); echo "snap$n ranked $t0..$t1 summary ..$t2" >> log.txt; fi
echo "post $(rc) $(date -u +%FT%T.%3NZ)" >> log.txt
tail -3 log.txt; wc -c snap$n.raw sum$n.json; cat snap$n.err sum$n.err
