import csv,sys,collections
rows=collections.defaultdict(lambda:[0,0.0]); days=collections.defaultdict(set); clsof={}
for r in csv.reader(open(sys.argv[1])):
    if len(r)!=7 or r[0]=='cls': continue
    c,dt,w,sym,b,n,s=r; k=(c,w,sym,int(b)); rows[k][0]+=int(n); rows[k][1]+=float(s); days[(c,w,sym)].add(dt); clsof[sym]=c
out=[]
def summ(keyf,label):
    g=collections.defaultdict(dict)
    for (c,w,sym,b),(n,s) in rows.items():
        g[keyf(c,w,sym)].setdefault(b,[0,0.0]); g[keyf(c,w,sym)][b][0]+=n; g[keyf(c,w,sym)][b][1]+=s
    for key in sorted(g):
        bins=g[key]; bs=sorted(bins); m={b:bins[b][1]/bins[b][0] for b in bs if bins[b][0]>0}
        a=min(m,key=m.get); interior = a not in (bs[0],bs[-1])
        srt=sorted(m.values()); second=sorted(m.items(),key=lambda x:x[1])[1]
        out.append(f"{label} {' '.join(key)} | bins {bs[0]}..{bs[-1]} | argmin {a} ({m[a]:.2f} bps) | runner-up {second[0]} ({second[1]:.2f}) | edge {m[bs[0]]:.2f}/{m[bs[-1]]:.2f} | {'INTERIOR' if interior else 'AT EDGE'} | n@argmin {bins[a][0]}")
summ(lambda c,w,s:(c,w),'POOLED')
summ(lambda c,w,s:(c,w,s),'SYMBOL')
for (c,w,s),d in sorted(days.items()): out.append(f"DAYS {c} {w} {s} {len(d)} {','.join(sorted(x[5:] for x in d))}")
print("\n".join(out))
