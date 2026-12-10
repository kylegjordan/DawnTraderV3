# B-WORKFLOW-TRIM OBJ-7(b): the MISTAKE baseline for the chores, measured before install (Langston 1580709435729387591).
# OBJECT: Bash tool calls in the four mechanical chains (git save/sync, CI, comms, deploy), as clsdef.py classifies them,
# and the share whose tool result came back as an error (is_error true). POPULATION: the four building sessions'
# transcripts, assistant turns 2026-12-01T09:00Z..12-07T10:40Z, the same window tok2.py measured. Run from ~/.claude/projects.
# usage: python3 mistakes.py [start] [end]    (ISO prefixes; default the baseline window)
import json,glob,collections,os,sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'clsdef.py')).read().split('tot=collections.Counter()')[0])
S=sys.argv[1] if len(sys.argv)>1 else '2026-12-01T09'; E=sys.argv[2] if len(sys.argv)>2 else '2026-12-07T10:40'
MECH={'git save/sync','CI','comms (Discord, wake watcher)','deploy'}
calls=collections.Counter(); errs=collections.Counter(); ex=collections.defaultdict(list); files=0
for folder in ['C--DawnTraderV3-old','C--DawnTraderV3-new','C--DawnTraderV3-analyst','C--DawnTraderV3-infra']:
  for f in glob.glob(folder+'/*.jsonl'):
    files+=1; pend={}
    for l in open(f,encoding='utf-8',errors='ignore'):
      try: d=json.loads(l)
      except: continue
      ts=d.get('timestamp','')
      if not (S<=ts<E): continue
      m=d.get('message') or {}
      for x in (m.get('content') or []) if isinstance(m.get('content'),list) else []:
        if not isinstance(x,dict): continue
        if x.get('type')=='tool_use' and x.get('name')=='Bash':
          k=cat('Bash',x.get('input',{}))
          if k in MECH: pend[x.get('id')]=(k,x['input'].get('command','')[:90])
        elif x.get('type')=='tool_result' and x.get('tool_use_id') in pend:
          k,c=pend.pop(x['tool_use_id']); calls[k]+=1
          if x.get('is_error'):
            errs[k]+=1
            if len(ex[k])<3: ex[k].append(c)
print(f'window {S}..{E} · transcript files read {files}')
for k in sorted(calls): print(f'{k:34s} calls {calls[k]:6d}  errors {errs[k]:5d}  rate {100*errs[k]/calls[k]:5.1f}%')
T=sum(calls.values()); print(f'{"ALL MECHANICAL":34s} calls {T:6d}  errors {sum(errs.values()):5d}  rate {100*sum(errs.values())/max(T,1):5.1f}%')
for k in ex: print('e.g.',k,'|',' || '.join(ex[k]))
