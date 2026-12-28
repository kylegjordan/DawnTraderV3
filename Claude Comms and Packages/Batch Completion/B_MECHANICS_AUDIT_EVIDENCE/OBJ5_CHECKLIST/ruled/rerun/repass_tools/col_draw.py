"""Assemble the corrected R2 column for a drawn item set (generalises col_y.py).
Usage: python -I col_draw.py <rerun dir> <reader input file name> <letter> <out>. Per-item block if one exists (LANDS/SINK/R6); else the handler row,
with the callee row's REACHES answer (R2_CALLEES_FILLED.md, then R2_CALLEES_NEW_FILLED.md)."""
import sys,re,csv
from pathlib import Path
rr=Path(sys.argv[1])
items={(r['anchor'],r['item']):r for r in csv.DictReader(open(rr/'R2_ITEMS.tsv',encoding='utf-8'),delimiter='\t')}
per={}
for f in sorted(rr.glob('R2_PERITEM_P*_FILLED.md')):
    k=None
    for l in f.read_text(encoding='utf-8').split('\n'):
        m=re.match(r'^### (C0\d) (.+) · item (\d+)$',l)
        if m: k=(m.group(2),m.group(3)); per[k]=[f.name]; continue
        if k and re.match(r'^(LANDS|SINK|R6|EXCEPTION):',l): per[k].append(l)
        elif k and l.startswith('### '): k=None
def rows(fn,field):
    out={}; cur=None
    p=rr/fn
    if not p.exists(): return out
    for l in p.read_text(encoding='utf-8').split('\n'):
        if l.startswith('## '): cur=l[3:].strip()
        elif cur and l.startswith(field+':'): out[cur]=l
    return out
H='R2_HANDLERS_FILLED.md'
han,hs,hr=rows(H,'LANDS'),rows(H,'SINK'),rows(H,'R6')
cal={**rows('R2_CALLEES_NEW_FILLED.md','REACHES THE CALL'),**rows('R2_CALLEES_FILLED.md','REACHES THE CALL')}
out=[]
for u,i,a in re.findall(r'(?m)^### ('+sys.argv[3]+r'\d\d) · R2 item (\d+) of anchor (.+?) \(',(rr/sys.argv[2]).read_text(encoding='utf-8')):
    it=items[(a.strip(),i)]
    out.append(f'### {u} · {a.strip()} item {i}\ncall: {it["call"]} · callee: {it["callee"]} · {cal.get(it["callee"],"(no callee row)")}\nhandler: {it["handler"]}')
    if (a.strip(),i) in per and len(per[(a.strip(),i)])>1: out.append(f'COLUMN (per-item, {per[(a.strip(),i)][0]}):\n'+'\n'.join(per[(a.strip(),i)][1:]))
    else: out.append(f'COLUMN (handler row): {han.get(it["handler"],"(none)")}\n{hs.get(it["handler"],"")}\n{hr.get(it["handler"],"")}')
    out.append('')
Path(sys.argv[4]).write_text('\n'.join(out),encoding='utf-8',newline='\n'); print(len(out))
