# OBJ-2 class A: mechanical diff of reader A (the lead, OBJ2_RERUN_PIN.md Part 1, verdict and note
# columns only; its reach column is struck under method r2 section 1) against reader B
# (OBJ2_Qnn_READER_B.md). Usage: python OBJ2_DIFF.py Qnn
# Prints one line per row: AGREE, DISAGREE, or WILDCARD (lead A-CONFIRMED vs B RECLASS-C driven by the
# w1 wildcard leg the lead never read; method r3 section 4 and r4 amendment 1, counted apart, never in the A:B tally), A's verdict and mark, B's verdict, failure and mark.
# The settle file (OBJ2_Qnn_SETTLED.md) is written by hand from this output, at the pin.
import re, sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
q = sys.argv[1]
ids = [l.split('\t')[0] for l in open(os.path.join(HERE, 'inputs', q + '.tsv'), encoding='utf-8').read().splitlines()[1:]]

def cells(line):
    # split a markdown table row on ' | ' outside backticks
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

def mark_of(note):
    # the lead's notes: 32 say silent, 17 logged or counted, A087 both, A147 neither (method r2 section 4)
    n = note.lower()
    lg = bool(re.search(r'\blogged\b|\bcounted\b', n)); sl = bool(re.search(r'\bsilent', n))
    return 'both' if lg and sl else 'logged' if lg else 'silent' if sl else 'unmarked'

A = {}
for l in open(os.path.join(HERE, '..', 'OBJ2_RERUN_PIN.md'), encoding='utf-8'):
    if re.match(r'^\| A\d{3} ', l):
        c = cells(l)
        A[c[0]] = (c[1], mark_of(c[3]) if c[1] == 'RECLASS-C' else '-')
B = {}
for l in open(os.path.join(HERE, 'OBJ2_%s_READER_B.md' % q), encoding='utf-8'):
    if re.match(r'^\| A\d{3} ', l):
        c = cells(l)
        # r3 columns: id | verdict | failure | per-failure | await | mark | partial | first use | evidence
        m = c[5].split(':')[0].strip() if len(c) > 5 else '-'
        B[c[0]] = (c[1], c[2] if len(c) > 2 else '?', m, c[6] if len(c) > 6 else '?', c[3] if len(c) > 3 else '?')
agree = dis = 0
for i in ids:
    a = A.get(i); b = B.get(i)
    if a is None or b is None:
        print('MISSING', i, 'A' if a is None else '', 'B' if b is None else ''); dis += 1; continue
    same = a[0] == b[0] and (a[0] != 'RECLASS-C' or a[1] == b[2])
    # amendment 1 (Langston 1586402383418626201): w1 is written under `absent` (absent=C (w1)); w2 is not a C.
    # WILDCARD = lead A-CONFIRMED, B RECLASS-C, and every C in B's per-failure cell is a w1 (no N anywhere).
    pf = [p.strip() for p in b[4].split(';') if '=' in p]
    cs = [p for p in pf if re.match(r'^\w+=C\b', p)]
    wild = ((not same) and a[0] == 'A-CONFIRMED' and b[0] == 'RECLASS-C' and cs
            and all('w1' in p for p in cs) and not any(re.match(r'^\w+=N\b', p) for p in pf))
    tag = 'AGREE' if same else ('WILDCARD' if wild else 'DISAGREE')
    print('%-8s %s  A=%s/%s  B=%s/%s/%s  [%s]%s' % (tag, i, a[0], a[1], b[0], b[1], b[2], b[4], ' PARTIAL' if b[3] == 'PARTIAL' else ''))
    agree += same; dis += (not same)
print('%s rows %d agree %d disagree %d' % (q, len(ids), agree, dis))
