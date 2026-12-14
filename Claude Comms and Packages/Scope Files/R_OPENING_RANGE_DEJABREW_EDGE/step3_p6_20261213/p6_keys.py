# 19c P6 key list: the discovery longs whose EXIT quotes lie past what P4 extracted.
# Population and quote source = p4_cover989.csv (the 989 longs P4 graded; quote_source = archive label or 'hot').
# What P4 holds per key, in CAPTURED time: [signal - 2 min, min(signal + 100 min, 16:00Z)) - p4_window.py cut at
# signal + 100, and BOTH extractors cut at 16:00Z (p4_filter.py `hm >= 16*60` dropped; hot_quotes_split.sql `< 16:00`).
# On dates from 2026-11-02 the NY open is 14:30Z, so 16:00Z is only open + 90 min.
# What an exit needs, in CAPTURED time:
#   xStock spot  open + 125 min  (availability variant: last-bar exit decided up to open + 121.2 min, P5_NOTES.md s1)
#   other groups open + 95 min   (expiry = content close of bar open+89 = open + 90 min, fill window 10 s, and every
#                                 non-xStock-spot offset in p4_cover989.csv is <= 0 s; 4 min 50 s margin)
# Exposed = need > held end. Window to extract = [held end, need], bounds inclusive.
# NY open: 13:30Z inside US daylight time (2026-03-08 .. 2026-11-01), 14:30Z outside it (hand-coded: no tzdata).
# Computes no return, signal or outcome. Writes p6_keys.csv and prints the controls.
import csv, sys
from datetime import datetime, timedelta
cover, out = sys.argv[1:3]
F = '%Y-%m-%d %H:%M:%S'
def ny_open(d):
    if not d.startswith('2026-'): sys.exit('unexpected year ' + d)
    h = 13 if '2026-03-08' <= d <= '2026-11-01' else 14
    return datetime.strptime(d, '%Y-%m-%d') + timedelta(hours=h, minutes=30)
rows = list(csv.DictReader(open(cover)))
print('population', len(rows))
exp = []; tally = {}
for r in rows:
    o = ny_open(r['date']); s = datetime.strptime(r['signal_t'][:19], F)
    k = (s - o).total_seconds() / 60
    if not 15 <= k < 60: sys.exit('signal outside open+15..59: %s %s %s' % (r['sym'], r['date'], k))
    if r['group'] != 'xStock spot' and int(r['offset_s']) > 0: sys.exit('positive offset outside xStock spot: %s' % r)
    cut = datetime.strptime(r['date'], '%Y-%m-%d') + timedelta(hours=16)
    held = min(s + timedelta(minutes=100), cut)
    need = o + timedelta(minutes=125 if r['group'] == 'xStock spot' else 95)
    if need <= held: continue
    src = 'hot' if r['quote_source'] == 'hot' else 'archive'
    why = '16:00Z-cut' if held == cut else 'signal+100'
    exp.append((r['tbl'], r['sym'], r['date'], r['signal_t'][:19], src, r['quote_source'],
                held.strftime(F), need.strftime(F), why, r['group']))
    key = (r['group'], src, why); tally[key] = tally.get(key, 0) + 1
print('exposed', len(exp))
for key in sorted(tally): print(' ', key, tally[key])
print('keys(table,symbol,date)', len({e[:3] for e in exp}), 'archive objects', len({(e[0], e[5]) for e in exp if e[4] == 'archive'}))
with open(out, 'w', newline='') as f:
    w = csv.writer(f, lineterminator='\n')
    w.writerow(['table', 'symbol', 'date', 'signal_t', 'source', 'label', 'win_from', 'win_to', 'reason', 'group'])
    for e in sorted(exp): w.writerow(e)
