"""Assemble the re-passed R1 column for the 20 check items (U01-U10, Z01-Z10).
Usage: python -I col_uz.py <rerun dir> <out>. Per-item line if one exists; else the handler row (and, for a
callee answered no/partly, the callee row's REACHES answer, which carries the E1 answer)."""
import sys,re,csv
from pathlib import Path
rr=Path(sys.argv[1])
items={(r['anchor'],r['item']):r for r in csv.DictReader(open(rr/'R1_ITEMS.tsv',encoding='utf-8'),delimiter='\t')}
per={}
for f in sorted(rr.glob('R1_PERITEM_P*_FILLED.md')):
    k=None
    for l in f.read_text(encoding='utf-8').split('\n'):
        m=re.match(r'^### (C0\d) (.+) · item (\d+)$',l)
        if m: k=(m.group(2),m.group(3)); continue
        if k and l.startswith('LANDS:'): per[k]=(f.name,l); k=None
def rows(fn,field):
    out={}; cur=None
    for l in (rr/fn).read_text(encoding='utf-8').split('\n'):
        if l.startswith('## '): cur=l[3:].strip()
        elif cur and l.startswith(field+':'): out[cur]=l
    return out
han=rows('R1_HANDLERS_FILLED.md','LANDS'); hs=rows('R1_HANDLERS_FILLED.md','SINK'); hr=rows('R1_HANDLERS_FILLED.md','R6')
cal=rows('R1_CALLEES_FILLED.md','REACHES THE CALL')
out=[]
for fn,pre in (('R1_WIDEN_U_READER_INPUT.md','U'),('R1_ITEMDRAW_READER_INPUT.md','Z')):
    for u,i,a in re.findall(r'(?m)^### ('+pre+r'\d\d) · R1 item (\d+) of anchor (.+?) \(',(rr/fn).read_text(encoding='utf-8')):
        it=items[(a.strip(),i)]
        out.append(f'### {u} · {a.strip()} item {i}\ncallee: {it["callee"]} · {cal.get(it["callee"],"(no callee row)")}\nhandler: {it["handler"]}')
        if (a.strip(),i) in per: out.append(f'COLUMN (per-item, {per[(a.strip(),i)][0]}): {per[(a.strip(),i)][1]}')
        else: out.append(f'COLUMN (handler row): {han.get(it["handler"],"(none)")}\n{hs.get(it["handler"],"")}\n{hr.get(it["handler"],"")}')
        out.append('')
Path(sys.argv[2]).write_text('\n'.join(out),encoding='utf-8',newline='\n'); print(len(out))
