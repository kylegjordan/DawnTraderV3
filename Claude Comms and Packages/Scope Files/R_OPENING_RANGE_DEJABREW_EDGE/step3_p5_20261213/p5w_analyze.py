# R-OPENING-RANGE-DEJABREW-EDGE P5 / AMD-4 — analysis of the warm revision-ledger extract (p5w_job.sh -> revisions.csv).
# Writes no table. Clock = visible_by (the reader gate, availability-aggregator.ts:223,255,260). Accepted revisions only
# (reject_reason empty). Order within a bar = visible_seq. "nr" = drop payload_repeated_from_winner rows.
# Usage: python3 p5w_analyze.py revisions.csv objects.csv p5w_cells.csv out_dir
# Outputs (out_dir):
#   perdate.csv   (b)(i): per ledger date, the same columns as visible_perdate_traded.sql, plus coverage.
#   persym.csv    per symbol over all 29 dates: dec p50/p99/max, viol_nr.
#   cells.csv     FINDING-5: per discovery cell (105): signal under FINAL bar values vs FIRST-visible bar values,
#                 control against the recorded discovery signal (rerun2), signal-bar first-vs-final close bps.
#   summary.txt   trend / dispersion statement, coverage refusals, cell flip counts.
import csv, sys, statistics as st
from collections import defaultdict
from datetime import datetime, timedelta, date

rev_path, obj_path, cells_path, out = sys.argv[1:5]
SYMS = ['AAPL/USD', 'ANT/USD', 'GOOGL/USD', 'NVDA/USD', 'QQQ/USD', 'SPCX/USD', 'SPY/USD', 'TSLA/USD']

def ts(s):
    return datetime.fromisoformat(s.replace('Z', '+00:00'))

def num(s):
    return None if s in ('', 'None', None) else float(s)

def nyopen(d):
    dd = datetime.fromisoformat(d + 'T00:00:00+00:00')
    return dd.replace(hour=13 if d < '2026-11-02' else 14, minute=30)

def pct(xs, q):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    k = (len(xs) - 1) * q
    f = int(k); c = min(f + 1, len(xs) - 1)
    return xs[f] + (xs[c] - xs[f]) * (k - f)

def r(x, n=1):
    return '' if x is None else round(x, n)

# instrument status per object
objs = list(csv.DictReader(open(obj_path)))
bad_objs = [o['label'] for o in objs if o['instrument'] != 'OK']

# load revisions, dedupe on (symbol, interval_begin, visible_seq)
bars = defaultdict(dict)   # (sym, ib) -> {seq: row}
dups = rejected = 0
for row in csv.DictReader(open(rev_path)):
    if row['reject_reason'] not in ('', 'None'):
        rejected += 1
        continue
    k = (row['symbol'], row['interval_begin'])
    seq = int(row['visible_seq'])
    if seq in bars[k]:
        dups += 1
        if bars[k][seq]['payload_hash'] != row['payload_hash']:
            raise SystemExit(f'DUP-CONFLICT {k} {seq}')
        continue
    bars[k][seq] = row

# per-bar summary
B = {}
for (sym, ibs), revs in bars.items():
    seqs = sorted(revs)
    rows = [revs[s] for s in seqs]
    ib = ts(ibs)
    vis = [ts(x['visible_by']) for x in rows]
    nr = [ts(x['visible_by']) for x in rows if x['payload_repeated_from_winner'] != 'True']
    B[(sym, ib)] = dict(
        n=len(rows), nrep=sum(1 for x in rows if x['payload_repeated_from_winner'] == 'True'),
        fv=min(vis), lv=max(vis), lv_nr=max(nr) if nr else None,
        first=rows[0], final=rows[-1])

# per date
dates = sorted({k[1].date().isoformat() for k in B})
ledger = [l.strip() for l in open(cells_path.replace('p5w_cells.csv', 'p5w_dates.txt')) if l.strip()]
pd_rows = []
for d in ledger:
    op = nyopen(d)
    labels = [op + timedelta(minutes=i) for i in range(91)]
    recs = []
    for sym in SYMS:
        for L in labels:
            b = B.get((sym, L))
            if not b:
                continue
            nb = B.get((sym, L + timedelta(minutes=1)))
            fc, lc = num(b['first']['close']), num(b['final']['close'])
            recs.append(dict(
                sym=sym, b=b,
                fvl=(b['fv'] - L).total_seconds(), lvl=(b['lv'] - L).total_seconds(),
                lvl_nr=(b['lv_nr'] - L).total_seconds() if b['lv_nr'] else None,
                dec=(nb['fv'] - L).total_seconds() if nb else None,
                gap_all=(nb['fv'] - b['lv']).total_seconds() if nb else None,
                gap_nr=(nb['fv'] - b['lv_nr']).total_seconds() if nb and b['lv_nr'] else None,
                bps=abs(lc - fc) / fc * 1e4 if (fc and lc is not None) else None,
                changed=(fc != lc), fnull=(fc is None)))
    present = sorted({x['sym'] for x in recs})
    absent = [s for s in SYMS if s not in present]
    short = {s: sum(1 for x in recs if x['sym'] == s) for s in present}
    short = {s: n for s, n in short.items() if n != 91}
    exp = len(present) * 91
    g = [x['gap_nr'] for x in recs if x['gap_nr'] is not None]
    ga = [x['gap_all'] for x in recs if x['gap_all'] is not None]
    dec = [x['dec'] for x in recs]
    # three clocks, every accepted revision row of the window's bars
    cert, ing = [], []
    for x in recs:
        for rv in bars[(x['sym'], x['b']['first']['interval_begin'])].values():
            vb, ca, aa = ts(rv['visible_by']), ts(rv['created_at']), ts(rv['arrived_at'])
            cert.append((vb - ca).total_seconds()); ing.append((ca - aa).total_seconds())
    pd_rows.append(dict(
        d=d, bars=len(recs), expected=exp,
        coverage=('EMPTY' if not recs else 'FULL' if not short else 'PARTIAL'),
        symbols_absent=' '.join(absent), symbols_short=' '.join(f'{s}:{n}' for s, n in short.items()),
        rev_rows=len(cert),
        cert_lag_min=r(min(cert) if cert else None, 3), cert_lag_p50=r(pct(cert, .5), 3), cert_lag_max=r(max(cert) if cert else None, 3),
        cert_lag_neg=sum(1 for v in cert if v < 0),
        ingest_lag_min=r(min(ing) if ing else None, 3), ingest_lag_p50=r(pct(ing, .5), 3), ingest_lag_max=r(max(ing) if ing else None, 3),
        ingest_lag_neg=sum(1 for v in ing if v < 0),
        ties_all=sum(1 for v in ga if v == 0),
        pairs=sum(1 for x in recs if x['gap_all'] is not None),
        repeats=sum(x['b']['nrep'] for x in recs),
        viol_all=sum(1 for x in recs if x['gap_all'] is not None and x['gap_all'] < 0),
        viol_nr=sum(1 for x in g if x < 0), ties_nr=sum(1 for x in g if x == 0),
        within1s_nr=sum(1 for x in g if 0 <= x < 1),
        gap_nr_p1=r(pct(g, .01), 3), gap_nr_p50=r(pct(g, .5), 3), gap_nr_min=r(min(g) if g else None, 3),
        fv_p50=r(pct([x['fvl'] for x in recs], .5)), fv_p99=r(pct([x['fvl'] for x in recs], .99)),
        lv_max_all=r(max([x['lvl'] for x in recs]) if recs else None),
        lv_nr_p50=r(pct([x['lvl_nr'] for x in recs], .5)),
        lv_nr_max=r(max([x['lvl_nr'] for x in recs if x['lvl_nr'] is not None], default=None)),
        dec_p50=r(pct(dec, .5)), dec_p99=r(pct(dec, .99)),
        dec_max=r(max([x for x in dec if x is not None], default=None)),
        bps_p50=r(pct([x['bps'] for x in recs], .5), 2), bps_p99=r(pct([x['bps'] for x in recs], .99), 2),
        changed=sum(1 for x in recs if x['changed']), first_close_null=sum(1 for x in recs if x['fnull'])))
    for x in recs:
        x['d'] = d
    pd_rows[-1]['_recs'] = recs

cols = [k for k in pd_rows[0] if not k.startswith('_')]
with open(out + '/perdate.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, cols, extrasaction='ignore'); w.writeheader(); w.writerows(pd_rows)

allrecs = [x for p in pd_rows for x in p['_recs']]
# every ordering violation on visible_by (next bar first-visible before this bar's last visible), all revisions
with open(out + '/violations.csv', 'w', newline='') as f:
    w = csv.writer(f)
    w.writerow(['date', 'symbol', 'label', 'gap_all_s', 'gap_nr_s', 'n_rev', 'last_seq', 'last_visible_by', 'last_repeat',
                'next_first_visible_by'])
    for x in allrecs:
        if x['gap_all'] is not None and x['gap_all'] < 0:
            b = x['b']; L = b['first']['interval_begin']
            nb = B[(x['sym'], ts(L) + timedelta(minutes=1))]
            w.writerow([x['d'], x['sym'], L, r(x['gap_all'], 3), r(x['gap_nr'], 3), b['n'], b['final']['visible_seq'],
                        b['final']['visible_by'], b['final']['payload_repeated_from_winner'], nb['fv'].isoformat()])
with open(out + '/persym.csv', 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['symbol', 'bars', 'dec_p50', 'dec_p99', 'dec_max', 'viol_nr', 'bps_p50', 'bps_p99'])
    for sym in SYMS:
        xs = [x for x in allrecs if x['sym'] == sym]
        dec = [x['dec'] for x in xs]
        w.writerow([sym, len(xs), r(pct(dec, .5)), r(pct(dec, .99)), r(max([v for v in dec if v is not None], default=None)),
                    sum(1 for x in xs if x['gap_nr'] is not None and x['gap_nr'] < 0),
                    r(pct([x['bps'] for x in xs], .5), 2), r(pct([x['bps'] for x in xs], .99), 2)])

# FINDING-5: the discovery rule on FINAL vs FIRST-visible bar values, per cell
def rule(sym, d, which):
    op = nyopen(d)
    rng = [B.get((sym, op + timedelta(minutes=i))) for i in range(15)]
    if any(b is None for b in rng):
        return dict(status='RANGE-INCOMPLETE')
    hi = [num(b[which]['high']) for b in rng]
    if any(h is None for h in hi):
        return dict(status='RANGE-NULL')
    H = max(hi)
    for i in range(15, 60):
        b = B.get((sym, op + timedelta(minutes=i)))
        if b is None:
            return dict(status='WINDOW-GAP', hi=H, at=i)
        c = num(b[which]['close'])
        if c is not None and c > H:
            return dict(status='SIGNAL', hi=H, k=i, t=(op + timedelta(minutes=i)).strftime('%Y-%m-%d %H:%M:%S'))
    return dict(status='NO-SIGNAL', hi=H)

# AVAILABILITY variant: at candidate bar k the decision instant is t_k = first visible_by of bar k+1; every bar
# (range bars and bar k) is read AS OF t_k = its latest accepted revision with visible_by <= t_k (tie -> higher seq).
def asof(sym, L, t):
    revs = bars.get((sym, L.isoformat()))
    if not revs:
        return None
    best = None
    for s in sorted(revs):
        if ts(revs[s]['visible_by']) <= t:
            best = revs[s]
    return best

def rule_asof(sym, d):
    op = nyopen(d)
    if any(B.get((sym, op + timedelta(minutes=i))) is None for i in range(15)):
        return dict(status='RANGE-INCOMPLETE')
    for i in range(15, 60):
        L = op + timedelta(minutes=i)
        b, nb = B.get((sym, L)), B.get((sym, L + timedelta(minutes=1)))
        if b is None or nb is None:
            return dict(status='WINDOW-GAP', at=i)
        t = nb['fv']
        rng = [asof(sym, op + timedelta(minutes=j), t) for j in range(15)]
        if any(x is None for x in rng):
            return dict(status='RANGE-NOT-VISIBLE', at=i)
        H = max(num(x['high']) for x in rng)
        cur = asof(sym, L, t)
        c = num(cur['close']) if cur else None
        if c is not None and c > H:
            return dict(status='SIGNAL', hi=H, k=i, t=L.strftime('%Y-%m-%d %H:%M:%S'), close=c, dec_s=(t - L).total_seconds(),
                        cur_is_final=(cur['visible_seq'] == b['final']['visible_seq']))
    return dict(status='NO-SIGNAL')

def cmp(a, f):
    if f['status'] not in ('SIGNAL', 'NO-SIGNAL'):
        return 'UNGRADED:' + f['status']
    if a['status'] not in ('SIGNAL', 'NO-SIGNAL'):
        return 'UNGRADED-VARIANT:' + a['status']
    if a['status'] == f['status'] and a.get('t') == f.get('t'):
        return 'SAME'
    if a.get('k') is not None and f.get('k') is not None:
        return 'EARLIER' if a['k'] < f['k'] else 'LATER'
    return a['status'] + '/' + f['status']

cells = list(csv.DictReader(open(cells_path)))
crow = []
for c in cells:
    sym, d = c['sym'], c['date']
    fin, fst, av = rule(sym, d, 'final'), rule(sym, d, 'first'), rule_asof(sym, d)
    # signal-bar first vs final close (recorded discovery signal bar)
    sb = B.get((sym, ts(c['signal_t'] + '+00:00')))
    sfc = num(sb['first']['close']) if sb else None
    slc = num(sb['final']['close']) if sb else None
    rh = float(c['hi'])
    crow.append(dict(
        sym=sym, date=d, rec_signal_t=c['signal_t'], rec_hi=rh,
        final_status=fin['status'], final_signal_t=fin.get('t', ''), final_hi=fin.get('hi', ''),
        control_match=(fin.get('t') == c['signal_t'] and fin.get('hi') is not None and abs(fin['hi'] - rh) < 1e-9),
        first_status=fst['status'], first_signal_t=fst.get('t', ''), first_hi=fst.get('hi', ''),
        first_vs_final=('UNGRADED:' + fin['status'] if fin['status'] not in ('SIGNAL', 'NO-SIGNAL') else
                        'UNGRADED-FIRST:' + fst['status'] if fst['status'] not in ('SIGNAL', 'NO-SIGNAL') else
                        'SAME' if fst.get('t') == fin.get('t') and fst['status'] == fin['status'] else
                        'EARLIER' if fst.get('k') is not None and fin.get('k') is not None and fst['k'] < fin['k'] else
                        'LATER' if fst.get('k') is not None and fin.get('k') is not None else
                        fst['status'] + '/' + fin['status']),
        sigbar_n=sb['n'] if sb else '', sigbar_first_close=sfc if sfc is not None else '', sigbar_final_close=slc if slc is not None else '',
        sigbar_bps=r(abs(slc - sfc) / sfc * 1e4, 2) if (sfc and slc is not None) else '',
        sigbar_first_crosses_rec_hi=('' if sfc is None else sfc > rh),
        avail_status=av['status'], avail_signal_t=av.get('t', ''), avail_hi=av.get('hi', ''), avail_close=av.get('close', ''),
        avail_dec_s=r(av.get('dec_s'), 3), avail_bar_is_final=av.get('cur_is_final', ''),
        avail_vs_final=cmp(av, fin)))
with open(out + '/cells.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, list(crow[0])); w.writeheader(); w.writerows(crow)

# summary
def ols(xs, ys):
    pts = [(x, y) for x, y in zip(xs, ys) if y is not None]
    n = len(pts); mx = sum(p[0] for p in pts) / n; my = sum(p[1] for p in pts) / n
    sxx = sum((p[0] - mx) ** 2 for p in pts)
    return sum((p[0] - mx) * (p[1] - my) for p in pts) / sxx if sxx else None

full = [p for p in pd_rows if p['coverage'] == 'FULL']
dn = [(date.fromisoformat(p['d']) - date(2026, 10, 15)).days for p in full]
lines = []
lines.append(f'objects: {len(objs)}, not OK: {bad_objs or "none"}; accepted revision rows kept: {sum(len(v) for v in bars.values())}; '
             f'rejected skipped: {rejected}; duplicate (same seq, same payload) dropped: {dups}')
lines.append(f'ledger dates: {len(ledger)}; FULL (91 bars for every symbol present): {len(full)}; not FULL: ' +
             (', '.join(f"{p['d']} {p['coverage']} {p['bars']}/{p['expected']} short[{p['symbols_short']}]"
                        for p in pd_rows if p['coverage'] != 'FULL') or 'none'))
lines.append('symbols absent (no rows in window), by date: ' +
             (', '.join(f"{p['d']}:{p['symbols_absent']}" for p in pd_rows if p['symbols_absent']) or 'none'))
lines.append(f"ties (next first-visible == this last-visible, all revisions) over FULL dates: {sum(p['ties_all'] for p in full)} "
             f"of {sum(p['pairs'] for p in full)} pairs; within-1s(nr, incl ties): {sum(p['within1s_nr'] for p in full)}")
lines.append(f"three clocks over FULL dates: rows {sum(p['rev_rows'] for p in full)}; visible_by-created_at min "
             f"{min(p['cert_lag_min'] for p in full)} max {max(p['cert_lag_max'] for p in full)} neg {sum(p['cert_lag_neg'] for p in full)}; "
             f"created_at-arrived_at min {min(p['ingest_lag_min'] for p in full)} max {max(p['ingest_lag_max'] for p in full)} "
             f"neg {sum(p['ingest_lag_neg'] for p in full)}")
for key in ('dec_p50', 'dec_p99', 'dec_max', 'fv_p50', 'bps_p50'):
    ys = [p[key] if p[key] != '' else None for p in full]
    v = [y for y in ys if y is not None]
    lines.append(f'{key} over FULL dates: min {min(v)} p50 {round(st.median(v), 1)} max {max(v)} sd {round(st.pstdev(v), 2)}; '
                 f'OLS slope per calendar day {r(ols(dn, ys), 3)}')
lines.append(f"viol_nr total over FULL dates: {sum(p['viol_nr'] for p in full)}; viol_all total: {sum(p['viol_all'] for p in full)}")
pre = [p for p in full if p['d'] < '2026-11-02']; post = [p for p in full if p['d'] >= '2026-11-02']
for nm, grp in (('EDT 13:30Z open', pre), ('EST 14:30Z open', post)):
    v = [p['dec_p50'] for p in grp]
    lines.append(f'{nm}: {len(grp)} dates, dec_p50 median {round(st.median(v), 1) if v else ""}')
from collections import Counter
graded = [c for c in crow if c['final_status'] in ('SIGNAL', 'NO-SIGNAL')]
lines.append('cells: ' + str(len(crow)) + '; graded (all 15 range bars + window present): ' + str(len(graded)) +
             '; control (final-value rule reproduces recorded signal bar and range high): ' +
             str(sum(1 for c in graded if c['control_match'])) + ' of ' + str(len(graded)) +
             '; ungraded by reason: ' + str(dict(Counter(c['final_status'] for c in crow if c not in graded))))
lines.append('first-vs-final signal: ' + str(dict(Counter(c['first_vs_final'] for c in crow))))
lines.append('signal-bar FIRST-visible close crosses recorded range high: ' +
             str(dict(Counter(str(c['sigbar_first_crosses_rec_hi']) for c in crow))))
lines.append('AVAILABILITY variant (every bar read as of first-visible of bar k+1) vs final: ' +
             str(dict(Counter(c['avail_vs_final'] for c in crow))))
lines.append('AVAILABILITY variant: signal bar read is that bar\'s final revision: ' +
             str(dict(Counter(str(c['avail_bar_is_final']) for c in crow if c['avail_status'] == 'SIGNAL'))))
sb = [float(c['sigbar_bps']) for c in crow if c['sigbar_bps'] != '']
lines.append(f'signal-bar first-vs-final close bps: n {len(sb)} p50 {r(pct(sb, .5), 2)} p90 {r(pct(sb, .9), 2)} max {r(max(sb), 2)}')
open(out + '/summary.txt', 'w').write('\n'.join(lines) + '\n')
print('\n'.join(lines))
