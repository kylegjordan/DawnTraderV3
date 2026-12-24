"""Write re-pass answers whose keys have no line in R1_PERITEM_P1..4_FILLED.md (handler-joined items promoted to
per-item by a callee row that became `partly`) into R1_PERITEM_P5_FILLED.md, grouped by handler, same line form.
Usage: python -I writeC_new.py <reader file> <rerun dir>. Refuses if a key already exists in P1..4 or P5."""
import sys,re,glob,csv
from pathlib import Path
new_f,rr=sys.argv[1],Path(sys.argv[2])
TAG=' [re-pass, Langston 1585465971458576556; letters checked against the confirmed rows by CC-A]'
have=set()
for f in sorted(rr.glob('R1_PERITEM_P*_FILLED.md')):
    for l in f.read_text(encoding='utf-8').split('\n'):
        m=re.match(r'^### (C0\d) (.+) · item (\d+)$',l)
        if m: have.add((m.group(1),m.group(2),int(m.group(3))))
items={(r['chunk'],r['anchor'],int(r['item'])):r for r in csv.DictReader(open(rr/'R1_ITEMS.tsv',encoding='utf-8'),delimiter='\t')}
out={}; key=None; call=None
for l in open(new_f,encoding='utf-8').read().split('\n'):
    m=re.match(r'^### (C0\d) (.+) · item (\d+)$',l)
    if m: key=(m.group(1),m.group(2),int(m.group(3))); continue
    if key and l.startswith('call:'): call=l
    elif key and l.startswith('LANDS:'):
        if key not in have: out.setdefault(items[key]['handler'],[]).append((key,call,l+TAG))
        key=None
p=rr/'R1_PERITEM_P5_FILLED.md'
lines=['# R1 per-item reads · part 5 · items promoted to per-item by the re-pass (a callee row became `partly`)','']
for h,rows in out.items():
    lines.append(f'## {h}')
    for (c,a,i),call,l in rows: lines+= [f'### {c} {a} · item {i}',call,l]
    lines.append('')
assert not p.exists()
p.write_text('\n'.join(lines),encoding='utf-8',newline='\n'); print('new keys written',sum(len(v) for v in out.values()))
