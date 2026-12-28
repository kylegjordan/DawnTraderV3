"""Build R2_CALLEES_FILLED.md: the 90 callees shared with R1 carry their R1_CALLEES_FILLED.md row (after the R1
letter-led re-pass, Langston 1585465971458576556 ruling (a)), tagged; the 64 new ones come from
R2_CALLEES_NEW_FILLED.md. R2's own item counts are kept. Refuses on a missing or doubly-sourced callee.
Usage: python -I r2_callee_carry.py <rerun dir>"""
import sys,re
from pathlib import Path
rr=Path(sys.argv[1])
def rows(fn):
    out={}; cur=None
    for l in (rr/fn).read_text(encoding='utf-8').split('\n'):
        if l.startswith('## '): cur=l[3:].strip()
        elif cur and l.startswith('REACHES THE CALL:'): out[cur]=l
    return out
r1=rows('R1_CALLEES_FILLED.md'); new=rows('R2_CALLEES_NEW_FILLED.md')
TAG=' [carried from R1_CALLEES_FILLED.md after the R1 re-pass, ruling (a) 1585465971458576556]'
out=[]; nc=nn=0; kinds={}
for l in (rr/'R2_CALLEES.md').read_text(encoding='utf-8').split('\n'):
    if l.startswith('# '): out.append(l.replace('callee table','callee table (filled: 90 carried, 64 new)')); continue
    if l.startswith('## '): cur=l[3:].strip(); out.append(l); continue
    if l.startswith('REACHES THE CALL:'):
        a,b=cur in r1,cur in new
        assert a!=b,(cur,a,b)
        row=r1[cur]+TAG if a else new[cur]
        nc+=a; nn+=b; k=row.split(':',2)[1].strip(); kinds[(a,k)]=kinds.get((a,k),0)+1
        out.append(row); continue
    out.append(l)
p=rr/'R2_CALLEES_FILLED.md'; assert not p.exists()
p.write_text('\n'.join(out),encoding='utf-8',newline='\n')
print('carried',nc,'new',nn,{('R1' if a else 'new')+':'+k:v for (a,k),v in sorted(kinds.items())})
