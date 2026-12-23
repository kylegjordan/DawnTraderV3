# usage: python C05_fill.py IN OUT  -- fills sections handled by the answer modules; others stay blank
import re,sys,importlib
inp,out=sys.argv[1],sys.argv[2]
import C05_engine as E
mods=[E]
for m in ('C05_other',):
    try: mods.append(importlib.import_module(m))
    except ModuleNotFoundError: pass
OTHER=mods[1] if len(mods)>1 else None
ENGINE={'C8.1#1','C8.2#2','C8.3#1','C8.4#1','C8.4#2','C8.5#1','C8.5#2','C8.5#3','C8.6#1','C8.6#2','C8.7#1','C8.7#2','C8.9#1','C8.9#2'}
lines=open(inp,encoding='utf-8').read().split('\n')
res=[];sec=None;grp=None
def lab_repl(line,ans):
    def f(m):
        k=m.group(1)
        return f'{k}: {ans[k]}'
    return re.sub(r'\b(LANDS|SINK|R6|ARM): ___',f,line)
def footer():
    if sec is None: return
    if sec in ENGINE: res.extend(E.OUTF[sec].split('\n'))
    elif OTHER and sec in OTHER.OUTF: res.extend(OTHER.OUTF[sec].split('\n'))
for l in lines:
    if l.startswith('## '):
        while res and res[-1]=='': res.pop()
        footer()
        if sec is not None: res.append('')
        sec=l.split()[1];grp=None;res.append(l);continue
    m=re.match(r'\*\*(R[1-5][ab]?)',l)
    if m: grp=m.group(1)
    if '___' in l:
        m=re.search(r'(server/[^ :]+):(\d+)',l)
        fil,n=m.group(1),int(m.group(2))
        ans=None
        if sec in ENGINE:
            if grp in ('R1','R2'): ans=E.R12[n]
            elif grp=='R3': ans=dict(LANDS=E.R3[n])
            elif grp=='R4a': ans=E.engine_r4a(sec,n)
            elif grp=='R5':
                arm,r6=E.engine_r5(sec,n); ans=dict(ARM=arm,R6=r6)
        elif OTHER:
            ans=OTHER.answer(sec,grp,fil,n,l)
        if ans is not None:
            l=lab_repl(l,ans)
    res.append(l)
while res and res[-1]=='': res.pop()
footer()
open(out,'w',encoding='utf-8').write('\n'.join(res)+'\n')
print('blanks left',sum(x.count('___') for x in res))
