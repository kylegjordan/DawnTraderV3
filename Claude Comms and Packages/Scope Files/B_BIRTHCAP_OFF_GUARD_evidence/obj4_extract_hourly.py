# OBJ-4 replay: hourly births (first_seen_at) + switch credits since the Nov 27 plan. Read-only.
import json, collections, datetime as dt
UTC=dt.timezone.utc
def ts(s): 
    t=dt.datetime.fromisoformat(s.replace('Z','+00:00'))
    return t if t.tzinfo else t.replace(tzinfo=UTC)
P0=ts("2026-11-27T00:00:20.429054+00:00"); END=ts("2026-12-06T19:00:00+00:00")
hb=collections.Counter(); hs=collections.Counter(); hsoff=collections.Counter()
n=0
for d in range(27,37):
    day=(dt.date(2026,11,27)+dt.timedelta(days=d-27)).isoformat()
    try: fh=open('/var/lib/token-watch/births/%s.jsonl'%day,'rb')
    except FileNotFoundError: print('MISSING',day); continue
    for raw in fh:
        if not raw.endswith(b'\n'): break
        try: t=json.loads(raw).get('first_seen_at')
        except ValueError: continue
        if not t: continue
        t=ts(t)
        if P0<=t<END: hb[t.strftime('%Y-%m-%dT%H')]+=1; n+=1
for line in open('/var/lib/token-watch/provenance/switches.jsonl'):
    r=json.loads(line); t=ts(r['requested_at'])
    if P0<=t<END: hs[t.strftime('%Y-%m-%dT%H')]+=int(r.get('credits',0))
print('births',n,'switchcr',sum(hs.values()))
out={'b':hb,'s':hs}
json.dump(out,open('/root/ic_obj4.json','w'))
