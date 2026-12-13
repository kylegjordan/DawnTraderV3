# 19c P3: holdout bar COVERAGE only (counts of 1-min bars in the opening window); computes no price, return or signal.
import csv, glob, collections
H = ['2026-12-04','2026-12-07','2026-12-08','2026-12-09','2026-12-10','2026-12-11']
c = collections.Counter(); syms = collections.defaultdict(set)
for f in sorted(glob.glob('/home/deploy/kd179/live_*.csv')):
    for r in csv.DictReader(open(f)):
        d, t = r['interval_begin'][:10], r['interval_begin'][11:16]
        syms[r['tbl']].add(r['symbol'])
        if d in H and '14:30' <= t < '16:00':
            c[(r['tbl'], r['symbol'], d)] += 1
print('tbl,symbol,' + ','.join(H))
for tbl in sorted(syms):
    for s in sorted(syms[tbl]):
        print(tbl + ',' + s + ',' + ','.join(str(c[(tbl, s, d)]) for d in H))
