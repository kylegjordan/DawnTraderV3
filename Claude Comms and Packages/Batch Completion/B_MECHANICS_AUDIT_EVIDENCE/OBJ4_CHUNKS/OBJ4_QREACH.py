"""B-MECHANICS-AUDIT OBJ-4: Q-reader reach over the rows that assert a reachable throw.

Usage (from OBJ4_CHUNKS):  python OBJ4_QREACH.py > OBJ4_QREACH_OUT.txt

Object: the records in OBJ4_NORMALISED.json (the normaliser's output at this commit).
Population: every record whose class is not UNREACHED-ASSERTED (the rows that assert the throw can fire).
Read by a Q reader: the id is the first cell of a table row in OBJ4_QC_READER_1.md, OBJ4_QC_READER_2.md,
OBJ4_QX_READER_1.md or OBJ4_QX_READER_2.md (a row whose first cell is a range such as K24-K33 is expanded).
A mention in a reader's prose does not count. Rows not read are listed with their chunk, and T1-T3 rows
are checked against the id column of OBJ4_T13_GUARDPASS.md, the T1-T3 guard pass.
Control, printed: the same membership test over the UNREACHED-ASSERTED rows, which must find some
(K4, K12, K22 moved there after being read by Q readers).
"""
import json, re
from collections import Counter

d = json.load(open('OBJ4_NORMALISED.json', encoding='utf-8'))
recs = d['records']
key = lambda r: r.get('id') or r.get('row')

def ids_in(fn):
    out = set()
    for l in open(fn, encoding='utf-8'):
        m = re.match(r'^\| ([UK])(\d+)(?:-([UK])?(\d+))? \|', l)
        if not m:
            continue
        p, a, b = m.group(1), int(m.group(2)), m.group(4)
        for n in range(a, (int(b) if b else a) + 1):
            out.add(f'{p}{n}')
    return out

READERS = ['OBJ4_QC_READER_1.md', 'OBJ4_QC_READER_2.md', 'OBJ4_QX_READER_1.md', 'OBJ4_QX_READER_2.md']
read = set().union(*(ids_in(f) for f in READERS))
gp = set()
for l in open('OBJ4_T13_GUARDPASS.md', encoding='utf-8'):
    m = re.match(r'^\| ([UK]\d+) \|', l)
    if m:
        gp.add(m.group(1))

pop = [r for r in recs if r['class'] != 'UNREACHED-ASSERTED']
ua = [r for r in recs if r['class'] == 'UNREACHED-ASSERTED']
hit = [r for r in pop if key(r) in read]
miss = [r for r in pop if key(r) not in read]
print('# records', len(recs), 'class totals', dict(Counter(r['class'] for r in recs)))
print('# population (class != UNREACHED-ASSERTED):', len(pop), 'by chunk', dict(sorted(Counter(r['chunk'] for r in pop).items())))
print('# read by a Q-C/Q-X reader (table row):', len(hit))
print('# not read:', len(miss))
for r in miss:
    print(f"  {key(r)}\t{r['chunk']}\t{r['class']}\tT1-T3 guard pass row: {'yes' if key(r) in gp else 'no'}")
print('# control: UNREACHED-ASSERTED rows with a Q reader table row:', sorted(key(r) for r in ua if key(r) in read))
