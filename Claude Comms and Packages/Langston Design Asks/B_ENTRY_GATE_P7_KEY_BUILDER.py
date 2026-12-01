"""B-ENTRY-GATE P7 key-table builder (r6 rule), parameterised by session dates.

Key = moves of `last` per REAL US session-hour, xstock_spot_ticker_snap, 14:30-21:00Z.
Seven hour-labels per session (14:30,15:30,...,19:30 full; 20:30-21:00 half). A move is a
row whose `last` differs from the previous row of the same symbol INSIDE the same label
(LAG partitioned by symbol+label) -- identical to the provisional k4/k5 method.
r6 A2.3: classified only if rows in every hour-label AND total_moves >= session-hours
(rounded up); else unclassified. Cut busy >= 323, thin <= 81, between = dead band.

Usage: python p7_binding.py --dates 2026-12-01,2026-12-02,... --out table.tsv
       [--compare provisional.tsv]   (control: reproduce a committed table)
One dt-sql call per session date (bounded load). Run outside 14:30-21:00Z.
"""
import argparse, csv, io, math, subprocess, sys, collections

X, Y = 323, 81
HOURS = [('14:30', '15:30'), ('15:30', '16:30'), ('16:30', '17:30'), ('17:30', '18:30'),
         ('18:30', '19:30'), ('19:30', '20:30'), ('20:30', '21:00')]
# One statement per hour-label (the k4/k5 shape): a whole-session statement hits the
# dt-sql statement timeout (measured 2026-12-01 21:05Z on 2026-11-23). LAG is partitioned
# by symbol inside a label-bounded window, identical to the full-day partition by label.
STMT = """WITH s AS (SELECT symbol, last, LAG(last) OVER (PARTITION BY symbol ORDER BY captured_at) AS pl
  FROM xstock_spot_ticker_snap
  WHERE captured_at >= timestamptz '{d} {a}:00+00' AND captured_at < timestamptz '{d} {b}:00+00')
SELECT '{d}' AS d, {l} AS lbl, symbol, count(*) AS n,
       count(*) FILTER (WHERE pl IS NOT NULL AND last IS DISTINCT FROM pl) AS moves
FROM s GROUP BY symbol ORDER BY symbol;
"""

def run(d):
    sql = ''.join(STMT.format(d=d, a=a, b=b, l=l) for l, (a, b) in enumerate(HOURS))
    p = subprocess.run(['ssh', 'root@188.245.193.8', 'dt-sql --csv'], input=sql,
                       capture_output=True, text=True, encoding='utf-8')
    if p.returncode != 0:
        sys.exit('dt-sql refused for %s (exit %d): %s' % (d, p.returncode, p.stderr.strip()))
    rows = [r for r in csv.DictReader(io.StringIO(p.stdout)) if r.get('lbl') not in (None, 'lbl', '')]
    if not rows:
        sys.exit('REFUSAL: zero rows for %s -- not an absence, a failed read' % d)
    seen = {int(r['lbl']) for r in rows}
    print('%s: %d rows, labels returned %s' % (d, len(rows), sorted(seen)))
    return rows

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--dates', required=True)
    ap.add_argument('--out', required=True); ap.add_argument('--compare')
    ap.add_argument('--from-csv', help='comma list of saved per-hour CSVs (h,symbol,n,n2,med_bps,moves); offline control, no DB')
    a = ap.parse_args(); dates = a.dates.split(',')
    labels_expected = 7 * len(dates); hours = 6.5 * len(dates); minmv = math.ceil(hours)
    mv = collections.Counter(); lbls = collections.defaultdict(set); perday = {}
    offline = collections.defaultdict(list)
    if a.from_csv:
        for fn in a.from_csv.split(','):
            for r in csv.DictReader(open(fn, encoding='utf-8')):
                if r['h'] == 'h': continue
                d, hm = r['h'][:10], r['h'][11:16]
                l = int(hm[:2]) - 14
                if hm[3:5] != '30': sys.exit('bad label %s' % r['h'])
                offline[d].append({'lbl': l, 'symbol': r['symbol'], 'moves': r['moves']})
    for d in dates:
        rows = offline[d] if a.from_csv else run(d); perday[d] = len(rows)
        if not rows: sys.exit('REFUSAL: zero rows for %s' % d)
        for r in rows:
            l = int(r['lbl'])
            if not 0 <= l <= 6: sys.exit('label out of range %s %s' % (d, l))
            mv[r['symbol']] += int(r['moves']); lbls[r['symbol']].add((d, l))
    def grp(s):
        if len(lbls[s]) < labels_expected or mv[s] < minmv: return 'unclassified'
        rt = mv[s] / hours; return 'busy' if rt >= X else ('thin' if rt <= Y else 'dead')
    U = sorted(lbls, key=lambda s: (-mv[s], s))
    with open(a.out, 'w', newline='\n', encoding='utf-8') as f:
        f.write('# B-ENTRY-GATE P7 key table (r6 rule). Sessions %s, 14:30-21:00Z, %.1f real session-hours, %d hour-labels. '
                'Classified only if rows in all %d labels AND total_moves >= %d. Cut busy>=%d, thin<=%d.\n'
                % ('/'.join(dates), hours, labels_expected, labels_expected, minmv, X, Y))
        f.write('symbol\tmoves_per_session_h\ttotal_moves\thour_labels_observed\tgroup\n')
        for s in U: f.write('%s\t%.1f\t%d\t%d\t%s\n' % (s, mv[s] / hours, mv[s], len(lbls[s]), grp(s)))
    c = collections.Counter(grp(s) for s in U)
    print('rows per day', perday, '| symbols', len(U), '| groups', dict(c))
    print('unclassified', [s for s in U if grp(s) == 'unclassified'])
    if a.compare:
        ref = {}
        for r in csv.reader(open(a.compare, encoding='utf-8'), delimiter='\t'):
            if not r or r[0].startswith('#') or r[0] == 'symbol': continue
            ref[r[0]] = (int(r[2]), int(r[3]), r[5])
        diffs = [(s, ref.get(s), (mv[s], len(lbls[s]), grp(s))) for s in set(ref) | set(U)
                 if ref.get(s) != (mv[s], len(lbls[s]), grp(s))]
        print('CONTROL vs %s: %d symbols in ref, %d here, %d differ' % (a.compare, len(ref), len(U), len(diffs)))
        for x in sorted(diffs, key=str)[:25]: print('  DIFF', x)

if __name__ == '__main__': main()
