import csv, sys, collections
from datetime import datetime
R = sys.argv[1]
rows = list(csv.DictReader(open(R + '/step3_p2_20261213/rerun2_trades.csv')))
EX = ('unverified-legacy', 'gate-deployed-unrecorded')
d = [r for r in rows if r['date'] <= '2026-12-02' and r['basis'] not in EX]
L = [r for r in d if r['side'] == '1']
def off(r):
    t = datetime.strptime(r['signal_t'].replace('T',' ').rstrip('Z')[:19], '%Y-%m-%d %H:%M:%S')
    o = t.replace(hour=13 if r['date'] < '2026-11-01' else 14, minute=30, second=0)
    return int((t - o).total_seconds() // 60) + 1   # entry bar offset
print('longs', len(L))
offs = collections.defaultdict(set); prodoffs = collections.defaultdict(set); nbm = collections.Counter()
for r in L: offs[r['group']].add(off(r)); prodoffs[(r['group'], r['sym'])].add(off(r))
for r in d:
    if r['status'] == 'no_event': nbm[(r['group'], r['sym'])] += 1
print('distinct entry offsets per group', {g: len(s) for g, s in offs.items()})
print('offset range', {g: (min(s), max(s)) for g, s in offs.items()})
tot = collections.Counter()
for k, s in prodoffs.items(): tot[k[0]] += len(s) * nbm[k]
print('control entries (sum over products of offsets x no-break mornings)', dict(tot), sum(tot.values()))
pc = collections.Counter((r['group'], r['sym']) for r in L)
print('longs per product', sorted(pc.items(), key=lambda x: -x[1]))
print('no-break per product', sorted(nbm.items()))
