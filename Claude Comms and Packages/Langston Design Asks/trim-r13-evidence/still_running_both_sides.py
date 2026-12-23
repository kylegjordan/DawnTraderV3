import sys,json,sqlite3,os,collections as C,re
from datetime import datetime
sys.stdout.reconfigure(encoding='utf-8'); sys.argv=['chains.py']
src=open('chains.py',encoding='utf-8').read().split("if '--self-test' in sys.argv:")[0].replace('__file__','"'+os.path.abspath('chains.py').replace('\\','/')+'"')
ns={}; exec(src,ns)
con=sqlite3.connect('file:'+os.path.expanduser('~/.codex/thread_history_1.sqlite').replace('\\','/')+'?mode=ro',uri=True)
cw=['C:\\DawnTraderV3-'+x for x in('old','new','analyst','infra')]
q=("select thread_id,turn_id,item_json from thread_items where item_type='commandExecution' and created_at_ms>=? and created_at_ms<? and json_extract(item_json,'$.cwd') in (?,?,?,?) order by thread_id,created_at_ms")
RUN=re.compile(r'in_progress|\bqueued\b|\bpending\b|still running|"conclusion":""',re.I); ST=re.compile(r'CHORE-FAIL ci-wait stage=([a-z-]+):')
for name,a,b in(('BASE','2026-11-25T00:00:00+00:00','2026-12-02T00:00:00+00:00'),('S9','2026-12-17T13:30:50+00:00','2026-12-22T18:26:54+00:00')):
    S,E=[datetime.fromisoformat(x).timestamp()*1000 for x in(a,b)]
    ev=[]
    for th,tu,j in con.execute(q,[S,E,*cw]):
        d=json.loads(j); rc=d.get('exitCode'); e=rc not in(0,None) or d.get('status') in('failed','declined'); o=d.get('aggregatedOutput') or ''
        ev.append((th,tu,d.get('command',''),e,(f'Exit code {rc}\n' if e else '')+o))
    calls,err,turns,done,_=ns['measure']([ev]); n=done['CI']; tot=err['CI']['mistake']
    k=C.Counter()
    for th,tu,c,e,r in ev:
        f=ns['CI_FAIL'].search(r)
        if (e or f) and (f or ns['ci_green_refs'](r) or ns['cat']('Bash',{'command':c})=='CI') and ns['sort'](c,r,f)=='mistake':
            m=ST.search(r); k[('wrapper '+m[1]) if m else 'plain, output says still running' if RUN.search(r) else 'plain, other']+=1
    print(name,'attempts',n,'mistakes',tot,dict(k)); 
    still=k['wrapper timeout']+k['plain, output says still running']; print('   excluding still-running on both sides:',tot-still,'=',round(100*(tot-still)/n,2),'per 100')
    globals()[name]=(n,tot,tot-still)
bn,bt,bx=BASE; n,t,x=S9
for lab,num,den,obs in(('registered',bt,bn,t),('wrapper timeout only removed from S9',bt,bn,43),('still-running removed on both sides',bx,bn,x)):
    ex=n*num/den; print(lab,'| observed',obs,'expected',round(ex,1),'pause above',round(ex+2*ex**.5,1),'->','PAUSE' if obs>ex+2*ex**.5 else 'ok')
