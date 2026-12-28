# OBJ-2 class A, strata N2 / D / DS (method r3 section 2, r4 table): these rows have no lead, so two
# new readers read each chunk independently under the same brief (OBJ2_Qnn_READER_B.md and
# OBJ2_Qnn_READER_C.md). Usage: python OBJ2_DIFF_NEW.py Qnn
# Prints AGREE / DISAGREE per row with both readers' verdict, failure, mark and per-failure cell.
# AGREE = same verdict, and for RECLASS-C the same log mark. The settle file is written by hand at the pin;
# its settled-for-B/C count is kept apart from the lead chunks' A:B tally (there is no lead to favour).
import re, sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
q = sys.argv[1]
ids = [l.split('\t')[0] for l in open(os.path.join(HERE, 'inputs', q + '.tsv'), encoding='utf-8').read().splitlines()[1:]]

def cells(line):
    out, cur, tick = [], '', False
    s = line.strip()
    if s.startswith('|'): s = s[1:]
    if s.endswith('|'): s = s[:-1]
    for ch in s:
        if ch == '`': tick = not tick
        if ch == '|' and not tick:
            out.append(cur.strip()); cur = ''
        else:
            cur += ch
    out.append(cur.strip())
    return out

def read(who):
    R = {}
    for l in open(os.path.join(HERE, 'OBJ2_%s_READER_%s.md' % (q, who)), encoding='utf-8'):
        if re.match(r'^\| A\d{3} ', l):
            c = cells(l)
            # r3 columns: id | verdict | failure | per-failure | await | mark | partial | first use | evidence
            R[c[0]] = (c[1], c[2] if len(c) > 2 else '?', c[5].split(':')[0].strip() if len(c) > 5 else '-',
                       c[3] if len(c) > 3 else '?')
    return R
B, C = read('B'), read('C')
agree = dis = 0
for i in ids:
    b, c = B.get(i), C.get(i)
    if b is None or c is None:
        print('MISSING', i, '' if b else 'B', '' if c else 'C'); dis += 1; continue
    same = b[0] == c[0] and (b[0] != 'RECLASS-C' or b[2] == c[2])
    print('%-8s %s  B=%s/%s/%s [%s]  C=%s/%s/%s [%s]' % ('AGREE' if same else 'DISAGREE', i, b[0], b[1], b[2], b[3], c[0], c[1], c[2], c[3]))
    agree += same; dis += (not same)
print('%s rows %d agree %d disagree %d' % (q, len(ids), agree, dis))
