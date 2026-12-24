"""Pass 3c worklist (Langston 1585553879305556071 R3): the PLAUSIBLE pass-3 groups NOT in the blind sample, sink only.
Reproduces the seeded sample of pass3_work.py (first draw of Random(20261224)) to exclude it.
usage: python -I pass3c_work.py <pass3.tsv> <out_work.md>"""
import sys, csv, random
P3, OW = sys.argv[1:3]
rows = list(csv.DictReader(open(P3, encoding='utf-8'), delimiter='\t'))
plaus = [r for r in rows if r['verdict'] == 'PLAUSIBLE']
samp = random.Random(20261224).sample(plaus, 10)
ids = {id(r) for r in samp}
rest = [r for r in plaus if id(r) not in ids]
assert len(plaus) == 74 and len(rest) == 64, (len(plaus), len(rest))
with open(OW, 'w', encoding='utf-8', newline='\n') as o:
    o.write('# Pass 3c worklist: sink correctness only\n\n')
    for i, r in enumerate(rest, 1):
        o.write(f'## S{i:02d} · {r["handler"]}\n- COLUMN: {r["col"]} · CELLS: {r["cells"]}\n- CELL SINK TEXT: {r["first_arm_sink"].strip()}\n'
                f'- CITED TERMINUS: {r["terminus"]}\n- AT: {r["at"]}\n\n')
print(len(rest), sum(int(r['cells']) for r in rest))
