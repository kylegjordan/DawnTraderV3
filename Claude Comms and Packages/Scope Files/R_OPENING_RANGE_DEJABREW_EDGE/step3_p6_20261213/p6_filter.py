# 19c P6 filter: reads the named-product lines of ONE restored ticker object on stdin.
# Writes a quote row only when its (symbol, UTC date) is an archive P6 key of THIS object (p6_keys.csv: table and label
# match, source = archive) and its CAPTURED time lies in that key's [win_from, win_to] (held end .. need), bounds inclusive. Computes no return, signal or outcome.
# At EOF on stderr: seen= (lines of a key symbol, any time) then kept= (rows written).
import sys, json, csv
from datetime import datetime
table, label, keys_path, quotes_path = sys.argv[1:5]
def ts(s):  # whole seconds, as p4_filter.py reads captured_at
    return datetime.strptime(str(s).replace('T', ' ')[:19], '%Y-%m-%d %H:%M:%S')
win = {}
for r in csv.DictReader(open(keys_path)):
    if r['table'] == table and r['source'] == 'archive' and r['label'] == label:
        win[(r['symbol'], r['date'])] = (ts(r['win_from']), ts(r['win_to']))
syms = {s for s, _ in win}
kept = seen = 0; first = True
with open(quotes_path, 'a', newline='') as qf:
    q = csv.writer(qf, lineterminator='\n')
    for line in sys.stdin:
        r = json.loads(line)
        if first:
            sys.stderr.write('keys=%s sample_ts=%s\n' % (sorted(r.keys()), r.get('captured_at'))); first = False
        s = r.get('symbol')
        if s not in syms: continue
        seen += 1
        c = str(r['captured_at']).replace('T', ' ')
        w = win.get((s, c[:10]))
        if w is None: continue
        t = ts(c)
        if w[0] <= t <= w[1]:
            q.writerow([table, label, r.get('exchange'), s, c, r.get('bid'), r.get('ask'), r.get('bid_qty'),
                        r.get('ask_qty'), r.get('last')]); kept += 1
sys.stderr.write('seen=%d\n' % seen)
sys.stderr.write('kept=%d\n' % kept)
