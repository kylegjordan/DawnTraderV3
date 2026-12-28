"""Pass 3 worklist for one reader: every UNESTABLISHED / NO-TERMINUS group from pass3.tsv, plus a seeded random sample of 10 PLAUSIBLE pass-3 groups
and 10 pass-2 CONTAINED arms, unlabelled and shuffled together, so the read gives a recall estimate (Langston 1585546943885615205 R1: 13/16 is
precision only). The key (which item came from which stratum) is written to a separate file the reader never sees.
usage: python -I pass3_work.py <pass3.tsv> <pass2_verdicts.md> <pass2_work.md> <out_work.md> <out_key.tsv>"""
import sys, csv, random, re
P3, V2, W2, OW, OK = sys.argv[1:6]
rows = list(csv.DictReader(open(P3, encoding='utf-8'), delimiter='\t'))
items = []
for r in rows:
    if r['verdict'] != 'PLAUSIBLE':
        items.append(('screen-flagged', r['verdict'], r['handler'], r['first_arm_sink'], r['terminus'], r['at']))
rnd = random.Random(20261224)
plaus = [r for r in rows if r['verdict'] == 'PLAUSIBLE']
for r in rnd.sample(plaus, 10):
    items.append(('sample-plausible', 'PLAUSIBLE', r['handler'], r['first_arm_sink'], r['terminus'], r['at']))
# pass-2 CONTAINED arms: take arm id, then the arm text + sink + AT from the pass-2 worklist
v2 = re.findall(r'^## (G\d\d\.[a-z]) · VERDICT: CONTAINED', open(V2, encoding='utf-8').read(), re.M)
w2 = open(W2, encoding='utf-8').read()
groups = {}
for blk in re.split(r'^## (?=G\d\d )', w2, flags=re.M)[1:]:
    gid = blk[:3]; head = blk.split('\n')[0]
    arms = []
    for m in re.finditer(r'^- P ARM: (.*)\n  SINK: (.*)\n  AT \(\d+\): (.*)$', blk, re.M):
        for p in m.group(1).split(' || '): arms.append((p, m.group(2), m.group(3)))
    groups[gid] = (head, arms)
for a in rnd.sample(v2, 10):
    head, arms = groups[a[:3]]; arm = arms[ord(a[4]) - 97]
    items.append(('sample-pass2-contained', a, head.split(' · ')[1] if ' · ' in head else head, arm[1] + '  [arm: ' + arm[0][:300] + ']', '', arm[2]))
rnd.shuffle(items)
with open(OW, 'w', encoding='utf-8', newline='\n') as o, open(OK, 'w', encoding='utf-8', newline='\n') as k:
    k.write('id\tstratum\tsource\n')
    o.write('# Pass 3 worklist\n\nEach item: a failure handler, the cell text that claims where the failed value stops, and the cells it stands for. '
            'Read at the pin (the checkout path is in your brief).\n\n')
    for i, it in enumerate(items, 1):
        hid = f'H{i:02d}'
        k.write(f'{hid}\t{it[0]}\t{it[1]}\n')
        o.write(f'## {hid} · {it[2]}\n- CELL SINK TEXT: {it[3]}\n' + (f'- CITED TERMINUS: {it[4]}\n' if it[4] else '') + f'- AT: {it[5]}\n\n')
print(len(items), sum(1 for i in items if i[0] == 'screen-flagged'))
