import json, sys, math, datetime as dt
UTC=dt.timezone.utc
d=json.load(open(sys.argv[1])); b=d['b']; s=d['s']
P0=dt.datetime(2026,11,27,0,0,20,429054,tzinfo=UTC); CEND=dt.datetime(2026,12,27,tzinfo=UTC)
hours=sorted(set(b)|set(s))
def hstart(k): return dt.datetime.strptime(k,'%Y-%m-%dT%H').replace(tzinfo=UTC)
def plan(now, rem, launch=35273.6, rpc=0.0):
    days=(CEND-now).total_seconds()/86400; gross=rem/days
    reserve=max(rpc*days, launch*60/86400, 0.2*launch)
    w=max(4,min(12,math.floor(0.08*gross/200)))
    raw=(rem-reserve)/days-2*w*100-rpc; allow=min(raw, 29600.0)
    return dict(raw=raw, at=now, rate=allow+2*w*100+rpc, reserve=reserve, allow=allow, w=w, rem=rem)
for f in (1.0, 0.99):
    print('=== vendor factor', f)
    pl=plan(P0, 1_000_000.0); spent_cycle=0.0; base=0.0; fired=[]; mx=(-1e9,None)
    daily={}
    for k in hours:
        H=hstart(k)+dt.timedelta(hours=1)          # the check at the first tick of the next hour
        v=f*(b.get(k,0)+s.get(k,0)); spent_cycle+=v
        daily[k[:10]]=daily.get(k[:10],0)+v
        ahead=(spent_cycle-base)-pl['rate']*(H-pl['at']).total_seconds()/86400
        if ahead>mx[0]: mx=(ahead,H.isoformat())
        if ahead>pl['reserve']:
            new=plan(H, 1_000_000.0-spent_cycle)
            fired.append((H.isoformat(), round(ahead), round(pl['reserve'],1), round(pl['allow'],1), round(new['allow'],1), round(new['rem']), 'raw', round(new['raw'],1), 'margin', round((new['raw']-29600)*(CEND-H).total_seconds()/86400)))
            pl=new; base=spent_cycle; mx=(-1e9,None)
    print('fires (at, ahead, reserve, allow_before, allow_after, remaining):'); [print(' ',x) for x in fired]
    print('max ahead after last fire', round(mx[0]), mx[1])
    print('daily vendor-est', {k:round(v) for k,v in daily.items()})
# ahead trajectory per 6h on the original plan, no replan, factor 0.99
pl=plan(P0,1_000_000.0); sp=0
print('=== trajectory, original plan, f=0.99 (ahead at hour boundary)')
for k in hours:
    sp+=0.99*(b.get(k,0)+s.get(k,0)); H=hstart(k)+dt.timedelta(hours=1)
    a=sp-pl['rate']*(H-P0).total_seconds()/86400
    if H.hour%6==0: print(' ',H.strftime('%m-%dT%H'), round(a))
