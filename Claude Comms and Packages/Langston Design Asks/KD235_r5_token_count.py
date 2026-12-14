import sys,json,glob,collections,os
base=sys.argv[1]
files=[base+'.jsonl']+glob.glob(base+'/subagents/**/*.jsonl',recursive=True)
seen=set(); d=collections.defaultdict(lambda:[0,0,0,0,0])
for f in files:
    sub = f!=base+'.jsonl'
    for line in open(f,encoding='utf-8',errors='replace'):
        try: r=json.loads(line)
        except: continue
        m=r.get('message') or {}
        u=m.get('usage') if isinstance(m,dict) else None
        if not u or r.get('type')!='assistant': continue
        mid=m.get('id')
        if mid in seen: continue
        seen.add(mid)
        day=(r.get('timestamp') or '')[:10]
        k=(day,'sub' if sub else 'main')
        x=d[k]; x[0]+=u.get('cache_read_input_tokens',0); x[1]+=u.get('input_tokens',0)+u.get('cache_creation_input_tokens',0); x[2]+=u.get('output_tokens',0); x[3]+=1
print('files',len(files))
for k in sorted(d):
    c,f,o,n,_=d[k]; print(k[0],k[1],'cached %.1fM fresh %.1fM out %.2fM calls %d'%(c/1e6,f/1e6,o/1e6,n))
