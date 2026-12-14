import csv, gzip, collections, sys
from datetime import datetime, date, timedelta, timezone
DST_END = date(2026,11,1)
OFF = {'crypto_spot_ticker_snap':0,'crypto_perp_ticker_snap':-10,'xstock_spot_ticker_snap':900,'xstock_perp_ticker_snap':-10}
def opn(d): return datetime(d.year,d.month,d.day,13 if d<DST_END else 14,30,tzinfo=timezone.utc)
# per (snap,sym,date): set of content-minute offsets from open (content = captured - offset)
cov = collections.defaultdict(set)
with gzip.open('/home/deploy/ic19c_keep/quotes_merged.csv.gz','rt') as f:
    r = csv.reader(f); next(r)
    for row in r:
        t, sym, ca = row[0], row[3], row[4]
        ts = datetime.strptime(ca[:19],'%Y-%m-%d %H:%M:%S').replace(tzinfo=timezone.utc) - timedelta(seconds=OFF[t])
        d = ts.date()
        m = int((ts - opn(d)).total_seconds()//60)
        if -5 <= m <= 160: cov[(t,sym,d.isoformat())].add(m)
rows = [x for x in csv.DictReader(open('/home/deploy/ic19c_p6b/in/rerun2_trades.csv')) if x['date'] <= '2026-12-02']
def snap(x): return x['tbl'].replace('_ohlc_1m','_ticker_snap')
def has(k, lo, hi): s = cov.get(k, ()); return any(lo <= m <= hi for m in s)
def full(k, lo, hi): s = cov.get(k, set()); return all(m in s for m in range(lo, hi+1))
out = collections.defaultdict(collections.Counter)
for x in rows:
    k = (snap(x), x['sym'], x['date']); g = x['group']
    if x['status'] == 'no_event':
        out[g]['nb_mornings'] += 1
        out[g]['nb_any_quote_o15_o99'] += has(k, 15, 99)
        out[g]['nb_every_min_o15_o99'] += full(k, 15, 99)
    if x['status'] in ('event','no_event','data_gap_after_event'):
        out[g]['pd_all'] += 1
        out[g]['pd_any_quote_o75_o149'] += has(k, 75, 149)
        out[g]['pd_every_min_o75_o149'] += full(k, 75, 149)
        out[g]['pd_every_min_o0_o99'] += full(k, 0, 99)
for g in sorted(out): print(g, dict(out[g]))
print('product-days with any quote', len(cov))
