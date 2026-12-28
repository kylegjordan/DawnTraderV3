# KD-266 P-3: burst (in-process alert-file writes) vs CentralClock drift, full error-log reach. Read-only.
import json,glob,gzip,re,datetime as dt,collections,sys
def ts(s):
    s=s.replace('Z','+00:00'); return dt.datetime.fromisoformat(s).timestamp()
OUTP={'governance','verification','soak_verification','reminder','one_off','comms_decommission','weekend_restart_verification','b46b_soak_analysis','scheduled_verification','test','reorg_b2_1_window','tec_selfheal_verify'}
ev=[]  # (t, kind, inproc)
for l in open('/var/log/dawntrader/system-alerts.jsonl'):
    try: d=json.loads(l)
    except: continue
    cat=d.get('category'); title=d.get('title') or ''
    inp = cat not in OUTP and not title.startswith('Deploy ')
    ev.append((ts(d['created_at']),'mint',inp,d['id']))
    m=d.get('metadata') or {}
    if isinstance(m,dict) and m.get('decidedAtMs'):
        try: ev.append((float(m['decidedAtMs'])/1000,'mark',True,d['id']))
        except: pass
    if d.get('resolved_at'):
        ev.append((ts(d['resolved_at']),'resolve',d.get('resolved_by_transport')=='engine',d['id']))
ev.sort()
seen=set(); E2=[]
for e in ev:
    k=(e[3],int(e[0]))
    if e[1]!='mint' and k in seen: continue
    seen.add(k); E2.append(e)
ev=E2
drift=[]; rx=re.compile(r'^(\S+ \S+) \+00:00: \[CentralClock\]\[DRIFT_WARNING\].*drift=(\d+)ms')
files=sorted(glob.glob('/var/log/dawntrader/error__*.log*'))+['/var/log/dawntrader/error.log']
first=None
for f in files:
    op=gzip.open if f.endswith('.gz') else open
    with op(f,'rt',errors='replace') as h:
        for line in h:
            if 'DRIFT_WARNING' not in line: continue
            m=rx.match(line)
            if not m: continue
            t=dt.datetime.strptime(m.group(1),'%Y-%m-%d %H:%M:%S').replace(tzinfo=dt.timezone.utc).timestamp()
            if first is None: first=t
            drift.append((t,int(m.group(2))))
lo=first; hi=drift[-1][0]
print('REACH drift lines', len(drift), 'from', dt.datetime.utcfromtimestamp(lo), 'to', dt.datetime.utcfromtimestamp(hi))
inp=[e for e in ev if e[2] and lo<=e[0]<=hi+60]
outp=[e for e in ev if not e[2] and lo<=e[0]<=hi+60]
def bursts(E,gap=3.0):
    B=[];cur=[]
    for e in E:
        if cur and e[0]-cur[-1][0]>gap: B.append(cur); cur=[]
        cur.append(e)
    if cur: B.append(cur)
    return B
def drift_in(a,b):
    return [(t,ms) for t,ms in drift if a<=t<=b]
print('IN-PROCESS bursts >=10 writes (gap<=3s): start | n (mint/mark/resolve) | span s | summed drift ms in [start, end+15s] | ratio')
bi=[b for b in bursts(inp) if len(b)>=10]
covered=set()
for b in bi:
    a,z=b[0][0],b[-1][0]; d=drift_in(a,z+15); s=sum(ms for _,ms in d if ms>=100)
    for x in d: covered.add(x)
    k=collections.Counter(e[1] for e in b)
    print(dt.datetime.utcfromtimestamp(a).strftime('%m-%d %H:%M:%S'), len(b), f"{k['mint']}/{k['mark']}/{k['resolve']}", round(z-a,3), s, round(s/((z-a)*1000),2) if z>a else 'NA')
print('OUT-OF-PROCESS bursts >=10 writes:')
for b in [b for b in bursts(outp) if len(b)>=10]:
    a,z=b[0][0],b[-1][0]; d=drift_in(a,z+15)
    print(dt.datetime.utcfromtimestamp(a).strftime('%m-%d %H:%M:%S'), len(b), round(z-a,3), 'max drift', max([ms for _,ms in d],default=0))
import statistics
R=[sum(ms for _,ms in drift_in(b[0][0],b[-1][0]+15) if ms>=100)/((b[-1][0]-b[0][0])*1000) for b in bi if b[-1][0]>b[0][0]]
print('RATIO all n>=10:',len(R),'min',round(min(R),2),'median',round(statistics.median(R),2),'max',round(max(R),2))
R15=[r for b,r in zip([b for b in bi if b[-1][0]>b[0][0]],R) if len(b)>=15]
print('RATIO n>=15:',len(R15),'min',round(min(R15),2),'median',round(statistics.median(R15),2),'max',round(max(R15),2),'within0.6-1.2:',sum(1 for r in R15 if 0.6<=r<=1.2))
print('DRIFT >=1000ms NOT inside an in-process >=10 burst window:')
n=0
for t,ms in drift:
    if ms>=1000 and (t,ms) not in covered:
        n+=1
        near=[e for e in inp if t-120<=e[0]<=t+2]
        print(dt.datetime.utcfromtimestamp(t).strftime('%m-%d %H:%M:%S'), ms, 'in-proc writes in prior 120s:', len(near))
print('COUNT drift>=1000:', sum(1 for _,ms in drift if ms>=1000), 'uncovered:', n, 'in-proc bursts>=10:', len(bi))
