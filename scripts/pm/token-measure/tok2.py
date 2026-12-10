import json,glob,collections,re,statistics,sys
import os; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'clsdef.py')).read())
SEARCH=re.compile(r'^\s*(cd [^;&]+&&\s*)?(grep|rg|git grep|git log -S|git log -G|find |ls )')
MECH={'git save/sync','CI','comms (Discord, wake watcher)','deploy'}
READ={'other shell','git reading history/diffs','code reading/search','staging reads (DB, logs, API)'}
direct=collections.Counter(); growth=collections.Counter(); n=collections.Counter()
floors_start=[]; floors_post=[]; floor_cost=0; TOTAL=0
mech_extra=0; same_extra=0; search_extra=0; search_turns=0; search_cost=0
for folder in ['C--DawnTraderV3-old','C--DawnTraderV3-new','C--DawnTraderV3-analyst','C--DawnTraderV3-infra']:
  for f in glob.glob(folder+'/*.jsonl'):
    seen={}
    for l in open(f,encoding='utf-8',errors='ignore'):
        if '"assistant"' not in l: continue
        try: d=json.loads(l)
        except: continue
        ts=d.get('timestamp','')
        if not ('2026-12-01T09'<=ts<'2026-12-07T10:40'): continue
        m=d.get('message',{}); mid=m.get('id')
        if not mid or m.get('model')=='<synthetic>': continue
        u=m.get('usage',{}); c=u.get('input_tokens',0)+u.get('cache_read_input_tokens',0)+u.get('cache_creation_input_tokens',0)
        tools=[(x['name'],x.get('input',{})) for x in (m.get('content') or []) if isinstance(x,dict) and x.get('type')=='tool_use']
        if mid in seen: seen[mid][2].extend(tools)
        else: seen[mid]=[ts,c,tools]
    turns=sorted(seen.values(),key=lambda x:x[0])
    if not turns: continue
    # segments split at compaction (context drop >40%)
    segs=[[turns[0]]]
    for a,b in zip(turns,turns[1:]):
        if b[1]<0.6*a[1]: segs.append([b])
        else: segs[-1].append(b)
    for si,seg in enumerate(segs):
        (floors_start if si==0 else floors_post).append(seg[0][1])
        floor=seg[0][1]; floor_cost+=floor*len(seg)
        cats=[]
        for t in seg:
            k=cat(*t[2][0]) if t[2] else 'text only'
            cats.append(k); direct[k]+=t[1]; n[k]+=1; TOTAL+=t[1]
        L=len(seg)
        for j in range(L-1):
            add=max(0,seg[j+1][1]-seg[j][1])
            growth[cats[j]]+=add*(L-1-j)
        # runs of consecutive mechanical turns: all but one could be a single script call
        i=0
        while i<L:
            if cats[i] in MECH:
                k=i
                while k<L and cats[k] in MECH: k+=1
                mech_extra+=sum(seg[x][1] for x in range(i+1,k)); i=k
            else: i+=1
        def tgt(t):
            if not t[2]: return None
            nm,inp=t[2][0]
            if nm=='Read': return inp.get('file_path')
            if nm=='Bash':
                c=inp.get('command','')
                if re.match(r'^\s*(cd [^;&]+&&\s*)?(sed -n|cat|head|tail|nl|awk)',c):
                    p=re.findall(r'[\w./\\-]+\.(?:ts|tsx|js|mjs|py|md|json|sql|sh|yml|yaml|txt)',c)
                    return p[-1] if p else None
                m=re.search(r'git show [0-9a-f]{6,40}:(\S+)',c)
                if m: return m.group(1)
            return None
        tg=[tgt(t) for t in seg]
        for j in range(1,L):
            if tg[j] and tg[j]==tg[j-1]: same_extra+=seg[j][1]
        # runs of consecutive search turns (literal finds)
        isS=[bool(t[2]) and ((t[2][0][0] in ('Grep','Glob')) or (t[2][0][0]=='Bash' and SEARCH.search(t[2][0][1].get('command','')))) for t in seg]
        i=0
        while i<L:
            if isS[i]:
                k=i
                while k<L and isS[k]: k+=1
                search_turns+=k-i; search_cost+=sum(seg[x][1] for x in range(i,k))
                if k-i>=3: search_extra+=sum(seg[x][1] for x in range(i+2,k))  # helper replaces run with ~2 session turns
                i=k
            else: i+=1
G=sum(growth.values())
print(f'TOTAL {TOTAL/1e9:.2f}G turns {sum(n.values())}')
#print(f'floor (always-loaded + summary) share {100*floor_cost/TOTAL:.1f}%  start median {statistics.median(floors_start)/1e3:.0f}k (n={len(floors_start)})  post-compaction median {statistics.median(floors_post)/1e3:.0f}k (n={len(floors_post)})')
#print(f'growth share {100*G/TOTAL:.1f}%')
for k,_ in direct.most_common():
    print(f'{k:34s} turns {100*n[k]/sum(n.values()):5.1f}%  tokens {100*direct[k]/TOTAL:5.1f}%')
print(f'same-file consecutive read turns beyond the first = {100*same_extra/TOTAL:.1f}% of tokens')
print(f'mechanical runs: turns beyond the first in each run = {100*mech_extra/TOTAL:.1f}% of tokens')
print(f'search turns {search_turns} = {100*search_cost/TOTAL:.1f}% of tokens; beyond-2 in runs>=3 = {100*search_extra/TOTAL:.1f}%')
