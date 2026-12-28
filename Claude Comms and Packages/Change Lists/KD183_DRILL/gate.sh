#!/bin/bash
# KD-183 14:41 gate, section 5.13(a)+(b) r3, read-only. Arg: drill date. Prints each leg; last line GO or NO-GO.
D=${1:?date}; NOW=$(date -u +%FT%T.%NZ); echo "GATE AT $NOW"
R=()
S=$(dt-sql --csv -c "select coalesce(sum(accepted_input_frames),0) from xstock_bar_projection_flush_admission where admitted_at >= timestamptz '$D 14:15:00+00' and admitted_at < timestamptz '$D 14:40:00+00'" | tail -1)
echo "(a) S=$S T=4859"; case "$S" in ''|*[!0-9]*) R+=("(a) unreadable");; *) [ "$S" -lt 4859 ] && R+=("(a) S<T");; esac
P=$(su - deploy -c 'pm2 jlist' | python3 -c 'import json,sys;m=[p for p in json.load(sys.stdin) if p["name"]=="dawntrader"];e=m[0]["pm2_env"];print(m[0]["pid"],e["restart_time"],e["pm_uptime"])')
echo "(iv) pid restarts pm_uptime_ms = $P  BUILD $(cat /home/deploy/dawntrader/dist/BUILD_SHA)"
UP=$(echo $P | cut -d' ' -f3); L11=$(date -u -d "$D 14:11:00" +%s)000; [ "$UP" -ge "$L11" ] && R+=("(iv) restart since 14:11")
python3 - "$D" <<'PY' || R+=("(b) leg failed")
import json,sys,re,datetime as dt
D=sys.argv[1]; ms=lambda s: int(dt.datetime.fromisoformat(s.replace('Z','+00:00')).timestamp()*1000)
a=ms(D+'T14:11:00Z'); b=ms(D+'T14:41:00Z'); first={}; rows={}
for l in open('/var/log/dawntrader/system-alerts.jsonl'):
    try: r=json.loads(l)
    except Exception: continue
    if (r.get('dedupe_key') or '')!='db-pool-wait:dawntrader_main': continue
    i=r['id']; m=r.get('metadata') or {}
    if i not in first and 'fromWallMs' in m: first[i]=m['fromWallMs']
    rows.setdefault(i,{}).update(r)
bad=[]
for i,r in rows.items():
    m=r.get('metadata') or {}; la=m.get('last_at') or r.get('created_at')
    if r.get('state')!='resolved' and ms(r.get('triggers_at') or r['created_at'])<=b: bad.append('(b)(i) OPEN '+i)
    s=first.get(i, m.get('fromWallMs')); e=ms(la) if la else None
    if s is not None and e is not None and s<=b and e>=a:
        print('(b)(ii) overlapping', i[:8], r.get('state'), 'waitsOver5s', m.get('waitsOver5s'))
        if (m.get('waitsOver5s') or 0)>0: bad.append('(b)(ii) waitsOver5s '+i)
print('(b) rows on key', len(rows), 'open', sum(1 for r in rows.values() if r.get('state')!='resolved'))
pat=re.compile(r'^(\S+ \S+) \+00:00: \[B-DB-POOL-GUARD\]\[POOL_MINUTE_V2\] pool=dawntrader_main .*')
L=[(m.group(1),m.group(0)) for m in (pat.match(x) for x in open('/var/log/dawntrader/error.log')) if m]
kv=lambda s: dict(t.split('=',1) for t in s.split() if '=' in t)
upto=[x for x in L if x[0]<=D+' 14:41:00']; g=upto[-1] if upto else None
if not g or g[0]<D+' 14:40:00': bad.append('(iii) blind: no line in [14:40,14:41]')
else:
    k=kv(g[1]); print('(iii) line',g[0],'open',k['open'],'waiting',k['waiting'])
    if int(k['open'])>=8 or int(k['waiting'])>0: bad.append('(iii) occupancy')
for mn in ('14:40','14:41'):
    ls=[x for x in L if x[0].startswith(D+' '+mn)]
    if not ls: bad.append('(v) no %s line'%mn); continue
    k=kv(ls[-1][1]); print('(v) line',ls[-1][0],'wait_gt_5000ms',k['wait_gt_5000ms'],'open',k['open'],'waiting',k['waiting'])
    if int(k['wait_gt_5000ms'])>0: bad.append('(v) wait>5s at '+mn)
for x in bad: print('FAIL',x)
sys.exit(1 if bad else 0)
PY
[ -e /home/deploy/dawntrader-deploy.lock ] && R+=("deploy lock present")
echo "DTSQL $(dt-sql --status | head -1)"
if [ ${#R[@]} -eq 0 ]; then echo GO; else printf 'NO-GO: %s\n' "${R[*]}"; fi
