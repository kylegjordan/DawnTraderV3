import json,glob,os,collections,re
def cat(name,inp):
    s=json.dumps(inp)
    if name=='Bash':
        c=inp.get('command','')
        if re.search(r'cc-send|discord-cc-bridge|cc-discord-inbox|cc-wake',c): return 'comms (Discord, wake watcher)'
        if re.search(r'dt-deploy|pm2 ',c): return 'deploy'
        if re.search(r'gh(\.exe)?"? run|gh run',c): return 'CI'
        if re.search(r'dt-sql|dt-api|188\.245\.193\.8|journalctl',c): return 'staging reads (DB, logs, API)'
        if re.search(r'npm (run )?test|vitest|tsc|node --test|pytest|npx ',c): return 'tests and type checks'
        if re.search(r'\bgit\b',c):
            if re.search(r'git (add|commit|push|fetch|pull|status|rev-list|stash)',c): return 'git save/sync'
            return 'git reading history/diffs'
        if re.search(r'1-system-manual|Claude Comms|MEMORY|\.claude/',c): return 'governance/records/memory'
        return 'other shell'
    if name in ('Read','Edit','Write','Grep','Glob'):
        p=inp.get('file_path') or inp.get('path') or ''
        if re.search(r'1-system-manual|Claude Comms|MEMORY|\.claude[/\\]memory|CLAUDE\.md|CONDUCT',p): return 'governance/records/memory'
        if name in ('Edit','Write'): return 'code edits'
        return 'code reading/search'
    if name=='Agent': return 'helpers'
    if name.startswith('mcp__claude-in-chrome') or 'Browser' in name: return 'browser checks'
    if name.startswith('mcp__ccd') or name in ('TaskStop','ToolSearch','CronCreate','CronList','CronDelete'): return 'app/plan/housekeeping'
    return 'other tools'
tot=collections.Counter(); ctx=collections.Counter(); notool=0; ntot=0
for folder in ['C--DawnTraderV3-old','C--DawnTraderV3-new','C--DawnTraderV3-analyst','C--DawnTraderV3-infra']:
    seen={}
    for f in glob.glob(folder+'/*.jsonl'):
        for l in open(f,encoding='utf-8',errors='ignore'):
            if '"assistant"' not in l: continue
            try: d=json.loads(l)
            except: continue
            ts=d.get('timestamp','')
            if not ('2026-12-01T09'<=ts<'2026-12-07T10:40'): continue
            m=d.get('message',{}); mid=m.get('id')
            if not mid or m.get('model')=='<synthetic>': continue
            u=m.get('usage',{}); c=u.get('input_tokens',0)+u.get('cache_read_input_tokens',0)+u.get('cache_creation_input_tokens',0)
            tools=[x for x in (m.get('content') or []) if isinstance(x,dict) and x.get('type')=='tool_use']
            prev=seen.get(mid,(c,[]))
            seen[mid]=(c, prev[1]+[(t['name'],t.get('input',{})) for t in tools])
    for mid,(c,tools) in seen.items():
        ntot+=1
        if not tools: tot['text only (reasoning, replies)']+=1; ctx['text only (reasoning, replies)']+=c; continue
        k=cat(*tools[0]); tot[k]+=1; ctx[k]+=c
T=sum(ctx.values())
print('turns',ntot,'tokens',round(T/1e9,2),'G')
for k,v in ctx.most_common(): print(f'{k:38s} turns {tot[k]:6d} {100*tot[k]/ntot:5.1f}%  tokens {100*v/T:5.1f}%')

# sub-sample: first words of 'other shell' and 'git reading' commands
import random
sub=collections.Counter(); gsub=collections.Counter()
for folder in ['C--DawnTraderV3-new','C--DawnTraderV3-old']:
    for f in glob.glob(folder+'/*.jsonl'):
        for l in open(f,encoding='utf-8',errors='ignore'):
            if '"tool_use"' not in l or '"Bash"' not in l: continue
            try: d=json.loads(l)
            except: continue
            if not ('2026-12-01T09'<=d.get('timestamp','')<'2026-12-07T10:40'): continue
            for x in d.get('message',{}).get('content') or []:
                if isinstance(x,dict) and x.get('type')=='tool_use' and x['name']=='Bash':
                    k=cat('Bash',x['input']); c=x['input'].get('command','')
                    if k=='other shell':
                        m=re.search(r'(ssh [^ ]+|python3?|node [^ ]+|grep|sed|cat|awk|curl|ls|wc|find|head|tail|cd [^&;]+&& \w+)',c); sub[(m.group(1)[:40] if m else c[:25])]+=1
                    if k=='git reading history/diffs':
                        m=re.search(r'git (\w+)',c); p=re.search(r'(server/|scripts/|tests?/|shared/|client/|1-system-manual|Claude Comms)',c)
                        gsub[(m.group(1) if m else '?')+' '+(p.group(1) if p else '-')]+=1
print('OTHER SHELL', sub.most_common(14)); print('GIT READ', gsub.most_common(12))
