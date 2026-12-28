"""Compare the blind 45-row read with R2_HANDLERS_FILLED.md: letter set, first sink (path:line), R6 kinds."""
import re,sys
LET=re.compile(r'(?<![\w/.\-])([PSRT]):\s'); LETA=re.compile(r'(?<![\w/.\-])(T)\s*(?:→|->)')
def rows(f):
    t=open(f,encoding='utf-8').read(); d={}
    for b in t.split('\n## ')[1:]:
        h,rest=b.split('\n',1); g={}
        for l in rest.split('\n'):
            m=re.match(r'(LANDS|SINK|R6|EXCEPTION):\s*(.*)',l)
            if m: g[m.group(1)]=m.group(2)
        d[h.strip()]=g
    return d
def lset(s): return set(LET.findall(s))|set(LETA.findall(s))
AB={'aee':'active-execution-engine.ts','rtb':'ready_to_buy_service.ts','sqe':'signal_quality_evaluator.ts','so':'signal-orchestrator.ts','fx5':'fx5-scanner.ts'}
def sink(s):
    if s.strip().lower().startswith('contained'): return 'contained'
    m=re.search(r'([\w/.\-]+\.ts|\baee|\brtb|\bsqe|\bso|\bfx5):(\d+)',s)
    if not m: return s[:40]
    f=AB.get(m.group(1),m.group(1)).split('/')[-1]
    return f'{f}:{m.group(2)}'
def r6(s): return set(k for k in ('row','counter','log','nothing') if re.search(r'\b'+k+r'\b',s))
a=rows('R2_CONFIRM45_FILLED.md'); b=rows('R2_HANDLERS_FILLED.md')
n=0; out=[]
for h,g in a.items():
    o=b[h]; d=[]
    if lset(g['LANDS'])!=lset(o['LANDS']): d.append(f"letter {''.join(sorted(lset(o['LANDS'])))}->{''.join(sorted(lset(g['LANDS'])))}")
    if sink(g['SINK'])!=sink(o['SINK']): d.append(f"sink {sink(o['SINK'])} -> {sink(g['SINK'])}")
    if r6(g['R6'])!=r6(o['R6']): d.append(f"R6 {sorted(r6(o['R6']))}->{sorted(r6(g['R6']))}")
    if d: n+=1; out.append(f'- {h}: '+'; '.join(d))
print(f'rows {len(a)} · agree {len(a)-n} · differ {n}'); print('\n'.join(out))
