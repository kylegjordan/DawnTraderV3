"""For every `yes` callee row: resolve the callee's declaration at the pin, run outside.py over it, and report
whether any await/throw sits outside a try (tag ' ') or inside a catch/finally (tag 'C'). Rows with no such
line, or whose declaration cannot be resolved to exactly one site, are listed for a read by hand."""
import re, subprocess, sys
rr, pin = sys.argv[1], sys.argv[2]
rows=[]; cur=None
for l in open(rr+'/R2_CALLEES_FILLED.md',encoding='utf-8'):
    if l.startswith('## '): cur=l[3:].strip()
    elif cur and l.startswith('REACHES THE CALL:'):
        if l.split(':',2)[1].strip().lower()=='yes': rows.append(cur)
        cur=None
def decls(name, files):
    pats=[rf'^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*{name}\s*[(<]',
          rf'^\s*(?:(?:private|public|protected|static|async|readonly|override)\s+)*{name}\s*(?:<[^>]*>)?\s*\(',
          rf'^\s*(?:export\s+)?(?:const|let)\s+{name}\s*(?::[^=]+)?=\s*(?:async\s*)?(?:\(|\w+\s*=>)']
    out=[]
    for f in files:
        try: src=open(pin+'/'+f,encoding='utf-8').read().split('\n')
        except FileNotFoundError: continue
        for i,s in enumerate(src):
            if any(re.match(p,s) for p in pats) and not s.rstrip().endswith(';'): out.append((f,i+1))
    return out
allts=subprocess.run(['git','-C',pin,'ls-files','server/*.ts','shared/*.ts'],capture_output=True,text=True).stdout.split()
allts=[f for f in allts if '/tests/' not in f and not f.endswith('.test.ts')]
res={'escape':[], 'none':[], 'unresolved':[]}
for key in rows:
    callfile, expr = key.split(' ',1)
    if expr.startswith(('throw ','await ')) or ' ' in expr.strip():
        res['unresolved'].append((key,'not a function name')); continue
    name=re.sub(r'\W','',expr.split('.')[-1])
    if expr.startswith('storage.'): files=['server/storage.ts']
    elif expr.startswith('this.'): files=[callfile]
    else: files=None
    d=decls(name, files) if files else []
    if not d: d=decls(name, allts)
    if len(d)!=1: res['unresolved'].append((key,f'{len(d)} declarations: {d[:4]}')); continue
    f,ln=d[0]
    o=subprocess.run([sys.executable,'-X','utf8','-I',rr+'/outside.py',pin+'/'+f,str(ln)],capture_output=True,text=True,encoding='utf-8').stdout.split('\n')
    hits=[x for x in o if re.match(r'^\s*\d+[ C] ',x) and re.search(r'\b(await|throw)\b',x)]
    hl=[int(x.split()[0].rstrip('C')) for x in hits]
    ans=[l for l in open(rr+'/R2_CALLEES_FILLED.md',encoding='utf-8').read().split('\n## ') if l.startswith(key+'\n')][0]
    ans=ans.split('REACHES THE CALL:',1)[1].split('\n')[0]
    cited=set()
    for m in re.finditer(r'(server/[\w/.\-]+\.ts):(\d+)(?:-(\d+))?((?:, :\d+(?:-\d+)?)*)',ans):
        if m.group(1)!=f: continue
        cited.add(int(m.group(2)))
        for n in re.findall(r':(\d+)',m.group(4) or ''): cited.add(int(n))
    both=sorted(cited & set(hl))
    res['escape' if hits else 'none'].append((key,f'{f}:{ln}',len(hits),'cited-in-hits' if both else 'NOT-corroborated',both or sorted(cited)[:6],hl[:6]))
for k,v in res.items():
    print(f'## {k}: {len(v)}')
    if True:
        for x in v: print('  ',*x)
