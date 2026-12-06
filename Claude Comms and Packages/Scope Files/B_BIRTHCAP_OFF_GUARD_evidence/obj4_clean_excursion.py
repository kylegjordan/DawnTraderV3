import json, sys, datetime as dt
d=json.load(open(sys.argv[1])); b=d['b']; s=d['s']
t=dt.datetime(2026,11,30,0); end=dt.datetime(2026,12,6,19); ks=[]
while t<end: ks.append(t.strftime('%Y-%m-%dT%H')); t+=dt.timedelta(hours=1)
miss=[k for k in ks if k not in b and k not in s]
v=[b.get(k,0)+s.get(k,0) for k in ks]
R=32000/24.0
print('wall hours',len(ks),'hours with no rows',len(miss),miss[:12])
for f in (1.0,0.99):
    best=(-1e9,None,None)
    for i in range(len(v)):
        acc=0
        for j in range(i,len(v)):
            acc+=f*v[j]-R
            if acc>best[0]: best=(acc,ks[i],ks[j])
    print('f',f,'worst excursion above 32k/day from any hourly baseline:',round(best[0]),best[1],'->',best[2])
