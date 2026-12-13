# 19c P6 coverage: per key of p6_keys.csv, how completely the P6 extract covers the key's window [win_from, win_to].
# Inputs: p6_keys.csv, the archive extract (quotes6.csv[.gz], from p6_job.sh) and the hot extract (hot_quotes6.csv.gz).
# A row counts only if bid > 0 and ask > 0 and its captured time lies in [win_from, win_to + 1 s) - the same bound the
# hot SQL uses and the archive filter's whole-second inclusive bound. Rows are de-duplicated on (table, symbol,
# captured_at) before counting (P6_NOTES section 5). Computes no signal, return or outcome.
# Per key: rows, start gap (first row - win_from), end gap (win_to + 1 s - last row), max gap between consecutive rows,
# the number of gaps over 10 s (the fill-window length), and refusal-exposed seconds = the sum over gaps of (gap - 10 s):
# the seconds of the window at which a decision would find no quote within 10 s. Class: EMPTY (no row), HOLES (any gap, edges included,
# over 10 s), OK. An exit P7 decides inside a HOLES gap or an EMPTY key is refused there, never mid-filled.
# Usage: python p6_cover.py p6_keys.csv quotes6.csv.gz hot_quotes6.csv.gz p6_cover.csv
import sys, csv, gzip, collections
from datetime import datetime, timedelta
keys_p, arch_p, hot_p, out_p = sys.argv[1:5]
def ts(s):
    s = str(s).replace('T', ' ').rstrip('Z')
    if '+' in s[10:]: s = s[:10] + s[10:].split('+')[0]
    return datetime.strptime(s, '%Y-%m-%d %H:%M:%S.%f' if '.' in s else '%Y-%m-%d %H:%M:%S')
def opn(p):
    return gzip.open(p, 'rt', newline='') if p.endswith('.gz') else open(p, newline='')
keys = list(csv.DictReader(open(keys_p, newline='')))
byk = {}
for k in keys:
    byk[(k['table'], k['symbol'], k['date'])] = k
rows = collections.defaultdict(set)
src_rows = collections.Counter()
for p, lab in ((arch_p, 'archive'), (hot_p, 'hot')):
    rd = csv.reader(opn(p)); hdr = next(rd)
    it, isym, icap = 0, hdr.index('symbol'), hdr.index('captured_at')
    ib, ia = hdr.index('bid'), hdr.index('ask')
    for r in rd:
        src_rows[lab] += 1
        k = byk.get((r[it], r[isym], r[icap][:10]))
        if k is None or k['source'] != lab: continue
        try:
            if not (float(r[ib]) > 0 and float(r[ia]) > 0): continue
        except ValueError:
            continue
        c = ts(r[icap])
        if ts(k['win_from']) <= c < ts(k['win_to']) + timedelta(seconds=1):
            rows[(r[it], r[isym], r[icap][:10])].add(c)
out = csv.writer(open(out_p, 'w', newline=''), lineterminator='\n')
out.writerow(['table', 'symbol', 'date', 'group', 'source', 'reason', 'win_from', 'win_to', 'rows', 'start_gap_s',
              'end_gap_s', 'max_gap_s', 'gaps_over_10s', 'exposed_s', 'window_s', 'class'])
tally = collections.defaultdict(collections.Counter)
for k in keys:
    t = sorted(rows.get((k['table'], k['symbol'], k['date']), ()))
    a, b = ts(k['win_from']), ts(k['win_to']) + timedelta(seconds=1)
    if not t:
        cls = 'EMPTY'; sg = eg = mg = ''; n10 = ''; ex = (b - a).total_seconds()
    else:
        edges = [a] + t + [b]
        gaps = [(edges[i + 1] - edges[i]).total_seconds() for i in range(len(edges) - 1)]
        sg, eg, mg = gaps[0], gaps[-1], max(gaps)
        n10 = sum(g > 10 for g in gaps)
        ex = sum(max(0.0, g - 10) for g in gaps)
        cls = 'HOLES' if n10 else 'OK'
        sg, eg, mg = '%.3f' % sg, '%.3f' % eg, '%.3f' % mg
    out.writerow([k['table'], k['symbol'], k['date'], k['group'], k['source'], k['reason'], k['win_from'], k['win_to'],
                  len(t), sg, eg, mg, n10, '%.3f' % ex, '%.0f' % (b - a).total_seconds(), cls])
    g = (k['group'], k['source'], k['reason'])
    tally[g][cls] += 1; tally[g]['exposed_s'] += ex; tally[g]['window_s'] += (b - a).total_seconds()
print('source rows read:', dict(src_rows))
print('kept after window + two-sided + dedup:', sum(len(v) for v in rows.values()))
for g in sorted(tally):
    d = tally[g]; w = d.pop('window_s'); e = d.pop('exposed_s')
    print(' | '.join(g), dict(d), 'exposed %.1f of %.0f s (%.2f%%)' % (e, w, 100 * e / w))
