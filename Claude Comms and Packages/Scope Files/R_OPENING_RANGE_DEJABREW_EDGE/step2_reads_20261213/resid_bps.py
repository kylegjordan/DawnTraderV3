# Per-symbol residual in bps (Langston r3 D-1/D-2, 1581695175493689455), from offset_wide.csv only.
# For each (class, symbol): mean |open - mid| bps per 10 s bin, per window (fit/test).
# Reports: fit argmin; test error at the CLASS frozen offset, at the symbol's OWN fit argmin, and the symbol's own test minimum;
# residual = test error at the offset in question minus own test minimum (bps), and the bin distance.
import csv,sys,collections
CLASS_OFF={'crypto_spot':0,'crypto_perp':-10,'xstock_perp':-10,'xstock_spot':900}
acc=collections.defaultdict(lambda:[0,0.0])
for r in csv.reader(open(sys.argv[1])):
    if len(r)!=7 or r[0]=='cls': continue
    c,dt,w,sym,b,n,s=r; k=(c,sym,w,int(b)); acc[k][0]+=int(n); acc[k][1]+=float(s)
m=collections.defaultdict(dict)
for (c,sym,w,b),(n,s) in acc.items():
    if n>0: m[(c,sym,w)][b]=s/n
print("cls symbol | fit_argmin | test@class(off) | test@ownfit | test_min(argmin) | resid@class bps (bins) | resid@ownfit bps (bins) | ownfit beats class?")
worst={}
for (c,sym) in sorted({(c,s) for (c,s,w) in m}):
    f=m[(c,sym,'fit')]; t=m[(c,sym,'test')]
    fa=min(f,key=f.get); ta=min(t,key=t.get); co=CLASS_OFF[c]
    rc=t[co]-t[ta]; rf=t[fa]-t[ta]
    beat = 'same' if fa==co else ('YES' if t[fa]<t[co] else 'NO')
    print(f"{c} {sym} | {fa} | {t[co]:.2f} ({co}) | {t[fa]:.2f} | {t[ta]:.2f} ({ta}) | {rc:.2f} ({abs(co-ta)//10}) | {rf:.2f} ({abs(fa-ta)//10}) | {beat}")
    worst[c]=max(worst.get(c,0),rf)
for c,v in sorted(worst.items()): print(f"WORST resid@ownfit {c}: {v:.2f} bps")
