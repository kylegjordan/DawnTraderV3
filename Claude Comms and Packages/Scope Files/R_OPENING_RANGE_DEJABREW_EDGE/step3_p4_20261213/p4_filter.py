# 19c P4 filter: reads the named-product lines of ONE restored ticker object on stdin.
# Per symbol, in the opening window 13:30-16:00Z on weekdays: rows, and rows with bid AND ask both present (>0).
# Writes full quote rows only for the frozen signal (table, symbol, date) keys. Computes no return, signal or outcome.
# At EOF: seen= (lines of this table's signal symbols, any time) then kept= (rows written for signal keys).
import sys, json, csv
from datetime import datetime
table, label, keys_path, quotes_path, stats_path = sys.argv[1:6]
keys = {(r['symbol'], r['date']) for r in csv.DictReader(open(keys_path)) if r['table'] == table}
syms = {s for s, _ in keys}
n = {}; ok = {}; kept = 0; seen = 0; first = True
with open(quotes_path, 'a', newline='') as qf:
    q = csv.writer(qf, lineterminator='\n')
    for line in sys.stdin:
        r = json.loads(line)
        if first:
            sys.stderr.write('keys=%s sample_ts=%s\n' % (sorted(r.keys()), r.get('captured_at'))); first = False
        s = r.get('symbol')
        if s not in syms: continue
        seen += 1
        ts = str(r['captured_at']).replace('T', ' ')
        t = datetime.strptime(ts[:19], '%Y-%m-%d %H:%M:%S')
        if t.weekday() > 4: continue
        hm = t.hour * 60 + t.minute
        if hm < 13 * 60 + 30 or hm >= 16 * 60: continue
        n[s] = n.get(s, 0) + 1
        b, a = r.get('bid'), r.get('ask')
        good = b not in (None, '') and a not in (None, '') and float(b) > 0 and float(a) > 0
        if good: ok[s] = ok.get(s, 0) + 1
        if (s, ts[:10]) in keys:
            q.writerow([table, label, r.get('exchange'), s, ts, b, a, r.get('bid_qty'), r.get('ask_qty'), r.get('last')]); kept += 1
with open(stats_path, 'a', newline='') as sf:
    w = csv.writer(sf, lineterminator='\n')
    for s in sorted(syms):
        w.writerow([table, label, s, n.get(s, 0), ok.get(s, 0)])
sys.stderr.write('seen=%d\n' % seen)
sys.stderr.write('kept=%d\n' % kept)
