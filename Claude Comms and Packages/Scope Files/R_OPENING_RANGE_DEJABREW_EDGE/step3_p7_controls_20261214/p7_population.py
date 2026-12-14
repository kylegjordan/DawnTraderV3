import csv, sys, collections
R = sys.argv[1]
need = list(csv.DictReader(open(R + '/step3_p4_20261213/p4_need.csv')))
rows = list(csv.DictReader(open(R + '/step3_p2_20261213/rerun2_trades.csv')))
EX = ('unverified-legacy', 'gate-deployed-unrecorded')
def snap(r): return r['tbl'].replace('_ohlc_1m', '_ticker_snap')
disc = [r for r in rows if r['date'] <= '2026-12-02' and r['date'] != '2026-12-03']
# population reconcile
longs = [r for r in disc if r['side'] == '1']
print('discovery longs', len(longs), 'excl basis', sum(r['basis'] in EX for r in longs), 'kept', sum(r['basis'] not in EX for r in longs))
print('basis counts all disc rows', collections.Counter(r['basis'] for r in disc))
nb = [r for r in disc if r['status'] == 'no_event']
print('no-break disc', len(nb), 'excl basis', sum(r['basis'] in EX for r in nb))
def covered(t, d):
    return [n['label'] for n in need if n['table'] == t and n['from'] <= d <= n['to']]
miss = collections.Counter(); hit = collections.Counter()
for r in nb:
    if r['basis'] in EX: continue
    (hit if covered(snap(r), r['date']) else miss)[(r['group'])] += 1
print('no-break mornings inside a P4 object', dict(hit)); print('outside', dict(miss))
mdays = sorted({(snap(r), r['date']) for r in nb if r['basis'] not in EX and not covered(snap(r), r['date'])})
print('distinct (table,day) outside', len(mdays), mdays[:12])
print('status counts', collections.Counter(r['status'] for r in disc))
