# 19c P4 per-signal quote coverage (pre-audit P4: "per signal, whether a quote within 10 s exists").
# Reads the frozen 19a trade list and one or more quote files in the p4_filter.py layout
# (table,label,exchange,symbol,captured_at,bid,ask,...). Computes NO price, return or outcome:
# for each discovery long it reports only whether a quote with bid>0 AND ask>0 exists whose
# CONTENT time (captured_at - frozen offset, pre-audit rung-2 content-time row) lies in
# [decision instant, decision instant + 10 s], and the gap in seconds from the window start to the
# first good quote at or after it (the deciding quantity; above 10 means the trade is refused).
# Decision instant = the 19a-comparable variant (pre-audit rung-2 decision-instant row): xStock spot
# = the bar label; crypto and perps = end of the bar's minute (label + 60 s, assumption A-5.2).
# The xStock spot availability variant needs P5's measured lag and is NOT computed here.
# xStock perp: the per-symbol frozen offset, plus the class -10 s sensitivity arm beside it.
# Usage: p4_cover.py <trades.csv> <out.csv> <quotes.csv> [<quotes.csv> ...]
import sys, csv
from datetime import datetime, timedelta

trades_path, out_path = sys.argv[1:3]
quote_paths = sys.argv[3:]
OFFSET = {'crypto_spot_ticker_snap': 0, 'crypto_perp_ticker_snap': -10, 'xstock_spot_ticker_snap': 900}
XPERP = {'PF_AAPLXUSD': -50, 'PF_GOOGLXUSD': -20, 'PF_NVDAXUSD': -10, 'PF_QQQXUSD': -30,
         'PF_SPYXUSD': -30, 'PF_TSLAXUSD': -20}
XPERP_CLASS = -10
EXCLUDE = ('unverified-legacy', 'gate-deployed-unrecorded')

def ts(s):
    s = s.replace('T', ' ').rstrip('Z')
    return datetime.strptime(s[:26], '%Y-%m-%d %H:%M:%S.%f' if '.' in s else '%Y-%m-%d %H:%M:%S')

pop = [r for r in csv.DictReader(open(trades_path))
       if r['side'] == '1' and r['basis'] not in EXCLUDE and r['date'] != '2026-12-03']
sigs = []
for r in pop:
    tbl = r['tbl'].replace('_ohlc_1m', '_ticker_snap')
    label = ts(r['signal_t'])
    d = label if tbl == 'xstock_spot_ticker_snap' else label + timedelta(seconds=60)
    offs = [XPERP[r['sym']], XPERP_CLASS] if tbl == 'xstock_perp_ticker_snap' else [OFFSET[tbl]]
    sigs.append(dict(r=r, tbl=tbl, d=d, offs=offs))
need = {(s['tbl'], s['r']['sym'], s['r']['date']) for s in sigs}

quotes = {}; src = {}
for qp in quote_paths:
    for q in csv.DictReader(open(qp)):
        tbl = q.get('table') or q.get('tbl')
        k = (tbl, q['symbol'], q['captured_at'][:10])
        if k not in need: continue
        src.setdefault(k, set()).add(q['label'])
        b, a = q['bid'], q['ask']
        if b in (None, '') or a in (None, '') or float(b) <= 0 or float(a) <= 0: continue
        quotes.setdefault(k, []).append(ts(q['captured_at']))
for v in quotes.values(): v.sort()

with open(out_path, 'w', newline='') as f:
    w = csv.writer(f, lineterminator='\n')
    w.writerow(['group', 'tbl', 'sym', 'date', 'signal_t', 'quote_source', 'decision_instant',
                'offset_s', 'covered', 'gap_s', 'class_arm_offset_s', 'class_arm_covered', 'class_arm_gap_s'])
    for s in sigs:
        r = s['r']; k = (s['tbl'], r['sym'], r['date'])
        source = '+'.join(sorted(src.get(k, set()))) or 'none'
        cells = []
        for o in s['offs']:
            lo = s['d'] + timedelta(seconds=o); hi = lo + timedelta(seconds=10)   # captured = content + offset
            # Deciding quantity, logged for covered AND refused trades: seconds from the window start to the
            # first good quote at or after it (> 10 means refused), or 'no quote' when none follows at all.
            nxt = next((t for t in quotes.get(k, []) if t >= lo), None)
            hit = nxt is not None and nxt <= hi
            cells += [o, 'Y' if hit else 'N', '%.3f' % (nxt - lo).total_seconds() if nxt else 'no quote']
        if len(cells) == 3: cells += ['', '', '']
        w.writerow([r['group'], s['tbl'], r['sym'], r['date'], r['signal_t'], source,
                    s['d'].strftime('%Y-%m-%d %H:%M:%S')] + cells)
