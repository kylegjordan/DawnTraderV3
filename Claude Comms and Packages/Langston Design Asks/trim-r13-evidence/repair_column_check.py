import importlib.util,sys,json
from datetime import datetime
from pathlib import Path
from collections import Counter
sys.stdout.reconfigure(encoding='utf-8')
sp=importlib.util.spec_from_file_location('ct','codex-tokens.py'); ct=importlib.util.module_from_spec(sp); sp.loader.exec_module(ct)
root=Path.home()/'.codex'
for name,a,b in(('BASE','2026-11-25T00:00:00Z','2026-12-02T00:00:00Z'),('S9','2026-12-17T13:30:50Z','2026-12-22T18:26:54Z')):
    s,e=map(datetime.fromisoformat,(a,b)); bd=[int(x.timestamp()*1000) for x in(s,e)]
    with ct.open_db(root/'state_5.sqlite') as st, ct.open_db(root/'thread_history_1.sqlite') as h:
        for o,t in ct.THREADS.items():
            p,cwd=st.execute('select rollout_path,cwd from threads where id=?',(t,)).fetchone(); cwd=ct.windows_path(cwd)
            tot,_=ct.read_rollout(Path(p),s,e)
            its=[(x,json.loads(j)) for x,j in h.execute("select turn_id,item_json from thread_items where thread_id=? and item_type='commandExecution' and created_at_ms>=? and created_at_ms<? order by created_at_ms,rollout_ordinal",(t,*bd))]
            allsh={x for x,_ in its}; incwd={x for x,i in its if ct.windows_path(i.get('cwd') or '')==cwd}
            rows=[(x,i['command'],i.get('exitCode') not in(0,None) or i.get('status') in('failed','declined'),i.get('aggregatedOutput') or '') for x,i in its if ct.windows_path(i.get('cwd') or '')==cwd]
            at,di,fa,up,_=ct.scan_commands(rows)
            print(name,o,'turns with usage',len(tot),'| with shell',len(allsh),'in own folder',len(incwd),'| chore turns',len(di),'| shell, no chore',len(incwd-di),'| charged as repair',len(up),'| gross not in chore turns %.1f%%'%(100*sum(v['gross'] for k,v in tot.items() if k not in di)/sum(v['gross'] for v in tot.values())),'| requests per chore turn %.1f'%(sum(tot[k]['requests'] for k in di if k in tot)/len(di)),'| chores per chore turn %.1f'%(sum(sum(v.values()) for v in at.values())/len(di)))
