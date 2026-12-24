"""R2 handler rows whose letters differ from the re-passed R1 row for the SAME handler (60 shared) are rewritten
whole (LANDS, SINK, R6) from the R1 row, which was re-passed by fresh readers and confirmed at the pin; the R2
EXCEPTION is kept (it depends on R2's joined calls). Letter-led, Langston 1585465971458576556 condition (2):
the SINK and R6 follow the letter. Usage: python -I r2_handler_align.py <rerun dir> [--write]"""
import sys,re
from pathlib import Path
rr=Path(sys.argv[1])
LET=re.compile(r'(?<![\w/.\-])([PSRT]):\s')
TAGRE=re.compile(r'\s*\[(?:re-pass|CC-A|carried)[^\]]*\]')
def rows(fn):
    out={}; cur=None
    for l in (rr/fn).read_text(encoding='utf-8').split('\n'):
        if l.startswith('## '): cur=l[3:].strip(); out[cur]={}
        elif cur:
            for f in ('LANDS','SINK','R6'):
                if l.startswith(f+':'): out[cur][f]=l
    return out
def ls(x): return ''.join(sorted(set(LET.findall(TAGRE.sub('',x)[6:]))-{'T'}))
a=rows('R1_HANDLERS_FILLED.md'); b=rows('R2_HANDLERS_FILLED.md')
todo={k:ls(b[k]['LANDS']) for k in b if k in a and ls(a[k]['LANDS'])!=ls(b[k]['LANDS'])}
print(len(todo),'rows to align')
if '--write' in sys.argv:
    p=rr/'R2_HANDLERS_FILLED.md'; lines=p.read_text(encoding='utf-8').split('\n'); cur=None; n=0
    for i,l in enumerate(lines):
        if l.startswith('## '): cur=l[3:].strip(); continue
        if cur in todo:
            for f in ('LANDS','SINK','R6'):
                if l.startswith(f+':'):
                    new=TAGRE.sub('',a[cur][f])
                    if f=='LANDS': new+=f' [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave {todo[cur] or "T only"}; CC-A, letter-led re-pass 1585465971458576556]'
                    lines[i]=new; n+=1
    assert n==3*len(todo),(n,len(todo))
    p.write_text('\n'.join(lines),encoding='utf-8',newline='\n'); print('rewritten',n,'lines')
