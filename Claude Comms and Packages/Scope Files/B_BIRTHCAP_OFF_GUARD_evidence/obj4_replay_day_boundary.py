# OBJ-4 variant: the spend-ahead check evaluated only at the first cross-check of each UTC day.
import json, sys, datetime as dt
UTC=dt.timezone.utc
d=json.load(open(sys.argv[1])); b=d['b']; s=d['s']
P0=dt.datetime(2026,11,27,0,0,20,429054,tzinfo=UTC); CEND=dt.datetime(2026,12,27,tzinfo=UTC)
def plan(now, rem, launch=35273.6, rpc=0.0):
    days=(CEND-now).total_seconds()/86400
    reserve=max(rpc*days, launch*60/86400, 0.2*launch)
    raw=(rem-reserve)/days-2*12*100-rpc; allow=min(raw,29600.0)
    return dict(at=now, rate=allow+2400+rpc, reserve=reserve, allow=allow, raw=raw, rem=rem)
H0=dt.datetime(2026,11,27,0,tzinfo=UTC); END=dt.datetime(2026,12,6,19,tzinfo=UTC)
for f in (1.0,0.99):
    pl=plan(P0,1e6); sp=0; base=0; fires=[]; worst=(-1e9,None); hh=H0
    while hh<END:
        k=hh.strftime('%Y-%m-%dT%H'); sp+=f*(b.get(k,0)+s.get(k,0)); hh+=dt.timedelta(hours=1)
        if hh.hour!=0: continue
        ahead=(sp-base)-pl['rate']*(hh-pl['at']).total_seconds()/86400
        if ahead>pl['reserve']:
            new=plan(hh,1e6-sp); fires.append((hh.isoformat(),round(ahead),round(pl['reserve'],1),round(new['raw'],1)))
            pl=new; base=sp
        elif ahead>worst[0]: worst=(round(ahead),hh.isoformat())
    print('f',f,'fires',fires,'worst non-firing day-boundary ahead',worst)
