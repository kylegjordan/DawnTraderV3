# Aggregates offset.csv (from offset.sql) into per (class, window, symbol) argmin-k and per-class pooled curves.
import csv, sys, collections
H=["cls","dt","win","symbol","k","n","sum_bps"]
rows=[dict(zip(H,x)) for x in csv.reader(open(sys.argv[1])) if len(x)==7 and x[0]!="cls"]
agg=collections.defaultdict(lambda:[0,0.0]); pooled=collections.defaultdict(lambda:[0,0.0]); days=collections.defaultdict(set)
for r in rows:
    n=int(r['n']); s=float(r['sum_bps']); k=int(r['k'])
    a=agg[(r['cls'],r['win'],r['symbol'],k)]; a[0]+=n; a[1]+=s
    p=pooled[(r['cls'],r['win'],k)]; p[0]+=n; p[1]+=s
    if n>0: days[(r['cls'],r['win'])].add(r['dt'])
print('rows',len(rows))
for (c,w),v in sorted(days.items()): print('days_with_data',c,w,len(v),sorted(v))
def best(d,key):
    c=[(v[1]/v[0],k,v[0]) for (kk,v) in d.items() for k in [kk[-1]] if kk[:-1]==key and v[0]>0]
    return sorted(c)
print('\nPOOLED per class/window: argmin k, bps at argmin, bps at k=0, k=15, n at argmin')
for c in ['crypto_spot','crypto_perp','xstock_perp','xstock_spot']:
    for w in ['fit','test']:
        b=best(pooled,(c,w))
        if not b: print(c,w,'NO DATA'); continue
        at=lambda kk: next((round(x[0],2) for x in b if x[1]==kk),None)
        print(c,w,'argmin',b[0][1],'bps',round(b[0][0],2),'| k0',at(0),'k1',at(1),'k-1',at(-1),'k15',at(15),'k16',at(16),'| n',b[0][2])
print('\nPER SYMBOL: argmin k (bps) fit vs test, and test bps at the FIT argmin')
syms=sorted({(k[0],k[2]) for k in agg})
for c,s in syms:
    bf=best(agg,(c,'fit',s)); bt=best(agg,(c,'test',s))
    if not bf or not bt: print(c,s,'missing',bool(bf),bool(bt)); continue
    kf=bf[0][1]; tat=next((round(x[0],2) for x in bt if x[1]==kf),None)
    print(c,s,'fit k',kf,round(bf[0][0],2),'| test k',bt[0][1],round(bt[0][0],2),'| test@fitk',tat)
