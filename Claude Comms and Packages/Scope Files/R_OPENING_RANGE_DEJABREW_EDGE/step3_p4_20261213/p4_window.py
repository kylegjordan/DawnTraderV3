# Window filter for the P4 archive quote extract: keep a quote row only if its key (table,symbol,date)
# belongs to a discovery long and captured_at lies in [signal_t - 2 min, signal_t + 100 min] in CAPTURED time.
# Expiry is the close of bar open+89 = content time <= signal_t + 75 min; xStock spot captured = content + 900 s
# (perps captured = content - 10..50 s), so +100 min covers entry AND every exit on every class.
import csv, sys, gzip
from datetime import datetime, timedelta
trades, qin, qout = sys.argv[1:4]
EX = ('unverified-legacy', 'gate-deployed-unrecorded')
def ts(s):
    s = s.replace('T', ' ').rstrip('Z')
    return datetime.strptime(s[:26], '%Y-%m-%d %H:%M:%S.%f' if '.' in s else '%Y-%m-%d %H:%M:%S')
win = {}
for r in csv.DictReader(open(trades)):
    if r['side'] != '1' or r['basis'] in EX or r['date'] == '2026-12-03': continue
    k = (r['tbl'].replace('_ohlc_1m', '_ticker_snap'), r['sym'], r['date'])
    t = ts(r['signal_t']); win.setdefault(k, []).append((t - timedelta(minutes=2), t + timedelta(minutes=100)))
n_in = n_out = 0
fin = open(qin)
fout = gzip.open(qout, 'wt', newline='')
rd = csv.reader(fin); hdr = next(rd); w = csv.writer(fout, lineterminator='\n'); w.writerow(hdr)
it, isym, icap = hdr.index('table'), hdr.index('symbol'), hdr.index('captured_at')
for row in rd:
    n_in += 1
    k = (row[it], row[isym], row[icap][:10])
    if k not in win: continue
    c = ts(row[icap])
    if any(a <= c <= b for a, b in win[k]): w.writerow(row); n_out += 1
fout.close(); fin.close()
print('rows_in', n_in, 'rows_kept', n_out, 'keys', len(win))
