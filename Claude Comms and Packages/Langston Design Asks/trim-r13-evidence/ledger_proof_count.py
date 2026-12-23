import sys,json,sqlite3,os,collections as C,re
from datetime import datetime
sys.stdout.reconfigure(encoding='utf-8'); sys.argv=['chains.py']
src=open('chains.py',encoding='utf-8').read().split("if '--self-test' in sys.argv:")[0].replace('__file__','"'+os.path.abspath('chains.py').replace('\\','/')+'"')
ns={}; exec(src,ns)
con=sqlite3.connect('file:'+os.path.expanduser('~/.codex/thread_history_1.sqlite').replace('\\','/')+'?mode=ro',uri=True)
cw=['C:\\DawnTraderV3-'+x for x in('old','new','analyst','infra')]
q=("select thread_id,turn_id,started_at_ms,completed_at_ms,item_json from thread_items where item_type='commandExecution' and created_at_ms>=? and created_at_ms<? and json_extract(item_json,'$.cwd') in (?,?,?,?) order by thread_id,created_at_ms")
S,E=[datetime.fromisoformat(x).timestamp() for x in('2026-12-17T13:30:50+00:00','2026-12-22T18:26:54+00:00')]
L=[json.loads(l) for l in open(os.path.expanduser('~/.claude/chore-runs.jsonl'),encoding='utf-8')]
L=[dict(r,t=datetime.fromisoformat(r['ts']).timestamp()) for r in L if r['script']=='ci-wait' and not r['clone'].endswith('-pm')]
L=[r for r in L if S-5<=r['t']<E+5]
ST=re.compile(r'\bCHORE-FAIL ci-wait stage=([a-z-]+):'); GH=re.compile(r'gh(\.exe)?["\']* +(run|api)|gh run')
ev=[]
for th,tu,s,e,j in con.execute(q,[S*1000,E*1000,*cw]):
    d=json.loads(j); rc=d.get('exitCode'); f=rc not in(0,None) or d.get('status') in('failed','declined'); o=d.get('aggregatedOutput') or ''
    ev.append([th,tu,d.get('command',''),f,(f'Exit code {rc}\n' if f else '')+o,d['cwd'].split('-')[-1].lower(),s/1000,e/1000])
# shortest interval first, one ledger row each
used=set(); proof={}
for i,x in sorted(enumerate(ev),key=lambda p:p[1][7]-p[1][6]):
    st=set(ST.findall(x[4])); g=bool(ns['ci_green_refs'](x[4]))
    if not(st or g): continue
    c=[k for k,r in enumerate(L) if k not in used and r['clone'].lower().endswith('-'+x[5]) and x[6]-1.5<=r['t']<=x[7]+1.5 and ((g and r['exit']==0) or r['stage'] in st)]
    if c: k=min(c,key=lambda k:abs(L[k]['t']-x[7])); used.add(k); proof[i]=k
def count(rule):
    n=0; due=False; cur=None; why=C.Counter()
    for i,x in enumerate(ev):
        if x[0]!=cur: cur=x[0]; due=False
        stamped=ST.search(x[4]) or ns['ci_green_refs'](x[4]); chain='CI' if stamped else ns['cat']('Bash',{'command':x[2]})
        lit='chores/ci-wait.sh' in x[2].replace('\\','/')
        if chain=='git save/sync' and ns['PUSH'].search(x[2]) and not x[3]: due=True
        if chain=='CI' and due:
            if rule=='ledger':
                if (stamped or lit) and i not in proof and not (not lit and not stamped):
                    why['wrapper text without a run' if not stamped else 'stamp without a run']+=1; continue
            n+=1; due=False
    return n,dict(why)
print('r12 attempts',count('r12')); print('ledger-proved attempts',count('ledger'))
for lab,frac,obs in(('registered fraction, still-running removed from S9 only',49/385,43),('still-running removed on both sides',23/385,32)):
    r=(((1+obs)**.5)-1)**2; print(lab,'observed',obs,'needs at least',round(r/frac,1),'attempts to stay under the line')
print('unused ledger rows',C.Counter((r['exit'],r['stage']) for k,r in enumerate(L) if k not in used))
