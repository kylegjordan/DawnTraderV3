import os,re,glob,json,collections,datetime as dt
D='/root/b-entry-gate-p7-dec1/capture-1200'
# (a) log reach per eligible hour, stdout vs stderr, from per-minute census
hours=[]
d0=dt.datetime(2026,11,24,21)
t=d0
while t<dt.datetime(2026,12,1,8):
    if t.hour>=21 or t.hour<8: hours.append(t.strftime('%Y-%m-%d %H'))
    t+=dt.timedelta(hours=1)
print('eligible hours',len(hours))
reach={'out':collections.Counter(),'error':collections.Counter()}
mins={'out':collections.defaultdict(set),'error':collections.defaultdict(set)}
for f in glob.glob(D+'/per-file/*.minutes'):
    k='error' if os.path.basename(f).startswith('error') else 'out'
    for line in open(f,errors='replace'):
        p=line.strip().split(None,1)
        if len(p)<2: continue
        n,m=int(p[0]),p[1]
        if not re.match(r'\d{4}-\d\d-\d\d \d\d:\d\d',m): continue
        reach[k][m[:13]]+=n; mins[k][m[:13]].add(m[14:16])
for k in reach:
    miss=[h for h in hours if reach[k][h]==0]
    thin=[(h,len(mins[k][h])) for h in hours if 0<len(mins[k][h])<60]
    print(k,'hours with zero lines:',miss)
    print(k,'hours with <60 populated minutes:',thin)
# parse extract
ex=[l.rstrip('\n') for l in open(D+'/extract.txt',errors='replace')]
names=set("AMZN MSFT META AVGO NFLX COST PLTR MSTR COIN MU KMB PPL DUK EXC FE ESS CBOE BALL ROP KDP PPLT EWQ A T".split())
def ts(l):
    m=re.search(r'(\d{4}-\d\d-\d\d \d\d):\d\d:\d\d',l); return m.group(1) if m else None
ret=collections.Counter(); retl=[]
rej=collections.Counter(); rejfiles=collections.Counter()
ask=collections.Counter()
boots=[]
for l in ex:
    f=l.split(':',1)[0]
    h=ts(l)
    if '[B-RTB-REFRESH-LIVE-PRICE][RETIRE]' in l:
        if 'xstock' in l:
            m=re.search(r'symbol[=:" ]+([A-Z]+)',l) or re.search(r'\b([A-Z]{1,5})\b',l.split('[RETIRE]')[1])
            retl.append(l[:400])
            if h in hours and m: ret[m.group(1)]+=1
    if '[REFRESH_REJECT]' in l:
        rejfiles[f]+=1
        if h in hours: rej[h]+=1
    if 'xstock_spot:unpriced:ask_expired' in l and h in hours: ask[h]+=1
    if 'serving on port' in l or '[PerfAudit] Server started' in l: boots.append(l[:160])
print('xStock RETIRE lines total',len(retl)); print('sample',retl[:3])
print('xStock RETIRE in eligible hours by symbol',dict(ret))
print('REFRESH_REJECT by file',dict(rejfiles)); print('REFRESH_REJECT in eligible hours',sum(rej.values()))
print('ask_expired lines in eligible hours',sum(ask.values()), dict(ask))
print('boot markers'); [print(' ',b) for b in boots]
