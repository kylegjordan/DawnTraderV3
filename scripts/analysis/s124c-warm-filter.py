#!/usr/bin/env python3
"""S-124c - keep only the rows the quotes extract can serve from, out of one rehydrated warm object (row 124c obj 8).

READ-ONLY, OUTSIDE THE APP. Reads one `.jsonl.gz` written by `server/scripts/b75-rehydrate.ts`, streams it line by line
(never the whole object of ROWS in memory; the loss check below keeps one 8-byte timestamp per snap/scan row, and the
bar pass one small [min, max, n] cell per (symbol, hour)), and writes a plain CSV with the columns `s124c-quotes-extract.py` reads. It applies
the same serving windows the extract uses (`s124c-quotes-extract.py:30-32`) and the same SQL filter as the database
half (study record section 1.3), so warm and database halves are cut identically:
  snap  crypto_spot_ticker_snap  captured_at in (hour-300 s, hour]             -> captured_at,symbol,asset_class,bid,ask
  scan  pair_scan_archive        captured_at in (hour-900 s, hour], crypto_spot -> captured_at,symbol,asset_class,regime_label
  bar   crypto_spot_ohlc_1m      interval_begin after :54:00, plus the first bar of each (symbol, hour)
                                                                               -> interval_begin,symbol,close
A row the window drops can never serve a quote, a fallback close, a regime label or a universe membership.

LOSS CHECK (Langston 1586439733205143574, the objects not proven complete): for snap and scan the same pass also writes
`OUT.csv.intervals.json`, the inter-row interval distribution per (symbol, UTC day) over EVERY row of the object, not
only the kept ones. Export loss shows as excess intervals at integer multiples (2, 3, ...) of the modal interval, a
truncation as a gap at the day's head or tail, a lost chunk as one long gap. Each (symbol, day) is measured on its own
modal interval and intervals that cross midnight are dropped, so a monthly object and a daily object are measured the
same way. The modal interval and its share are published per (symbol, day): the check degrades where they are unstable.

usage: s124c-warm-filter.py {snap|scan|bar} IN.jsonl.gz OUT.csv     prints one JSON line of counts
       s124c-warm-filter.py selftest
"""
import csv, datetime as dt, gzip, hashlib, json, os, sys
from array import array
from collections import Counter

COLS = {'snap': ('captured_at', 'symbol', 'asset_class', 'bid', 'ask'),
        'scan': ('captured_at', 'symbol', 'asset_class', 'regime_label'),
        'bar': ('interval_begin', 'symbol', 'close')}

def epoch(s):
    s = str(s).replace(' ', 'T')
    if s.endswith('+00'): s += ':00'
    return dt.datetime.fromisoformat(s.replace('Z', '+00:00')).timestamp()

def in_window(sec_into_hour, width):
    """(hour - width, hour]: the last `width` seconds of an hour, or exactly on the hour."""
    return sec_into_hour == 0 or sec_into_hour > 3600 - width

DAY_S = 86400
MULT_BINS = ('1', '2', '3', '4', '5+')

def interval_stats(ts_by_sym):
    """Per (symbol, UTC day): rows, modal interval (whole seconds), the share of intervals within 10% of it, intervals
    binned by round(interval / modal), the longest gap, and the head and tail gaps to the day's edges. Rolled up per day."""
    per_sd, per_day = {}, {}
    fleet = {}        # day -> every row's time across symbols, for the fleet-wide silence statistic
    for sym, arr in ts_by_sym.items():
        days = {}
        for t in sorted(arr):
            days.setdefault(int(t // DAY_S), []).append(t)
        for d, ts in days.items():
            fleet.setdefault(d, array('d')).extend(ts)
            iv = [ts[i + 1] - ts[i] for i in range(len(ts) - 1)]
            pos = [round(x) for x in iv if x > 0]
            day = dt.datetime.fromtimestamp(d * DAY_S, dt.timezone.utc).strftime('%Y-%m-%d')
            rec = {'rows': len(ts), 'dup': len(iv) - len([x for x in iv if x > 0]),
                   'head_gap_s': round(ts[0] - d * DAY_S, 1), 'tail_gap_s': round((d + 1) * DAY_S - ts[-1], 1)}
            mult = Counter()
            modal = Counter(pos).most_common(1)[0][0] if pos else 0
            if modal > 0:
                rec['modal_s'] = modal
                rec['modal_share'] = round(len([x for x in iv if x > 0 and abs(x - modal) <= 0.1 * modal]) / len(pos), 4)
                for x in iv:
                    if x <= 0: continue
                    k = max(1, round(x / modal)); mult['5+' if k >= 5 else str(k)] += 1
                rec['mult'] = {b: mult[b] for b in MULT_BINS}
                rec['max_gap_s'] = round(max(iv), 1)
            per_sd.setdefault(sym, {})[day] = rec
            a = per_day.setdefault(day, {'symbols': 0, 'rows': 0, 'intervals': 0, 'mult': Counter(), 'max_gap_s': 0.0,
                                         'tail_gaps': [], 'head_gaps': [], 'modal_shares': []})
            a['symbols'] += 1; a['rows'] += len(ts); a['intervals'] += sum(mult.values()); a['mult'].update(mult)
            a['max_gap_s'] = max(a['max_gap_s'], rec.get('max_gap_s', 0.0))
            a['tail_gaps'].append(rec['tail_gap_s']); a['head_gaps'].append(rec['head_gap_s'])
            if 'modal_share' in rec: a['modal_shares'].append(rec['modal_share'])
    def q(v, p):   # linear interpolation, the same estimator as s124c-macro-retest.py quantile (Langston nit)
        v = sorted(v)
        if not v: return None
        k = (len(v) - 1) * p; f = int(k); c = min(f + 1, len(v) - 1)
        return v[f] + (v[c] - v[f]) * (k - f)
    # FLEET SILENCE - a SECONDARY statistic, never the primary (Langston 1586460996313284771): crypto snapshots are
    # written when a coin's ticker updates, throttled to one per second per coin (ticker-batch-writer.ts,
    # b74_ticker_snapshot_min_interval_ms). A stretch in which NO coin has a row is a writer or connection outage. It is
    # blind to row-at-a-time loss (that is the per-coin 2x bin), so a failed per-coin precondition stays a declared
    # blindness. The day's edges are measured too: gaps between rows alone cannot see a fleet truncated at either end.
    fleet_out = {}
    for d, arr in fleet.items():
        ts = sorted(arr); gaps = [ts[i + 1] - ts[i] for i in range(len(ts) - 1)]
        day = dt.datetime.fromtimestamp(d * DAY_S, dt.timezone.utc).strftime('%Y-%m-%d')
        fleet_out[day] = {'fleet_max_gap_s': round(max(gaps), 1) if gaps else None,
                          'fleet_head_gap_s': round(ts[0] - d * DAY_S, 1),
                          'fleet_tail_gap_s': round((d + 1) * DAY_S - ts[-1], 1)}
    days_out = {}
    for day, a in sorted(per_day.items()):
        m = {b: a['mult'][b] for b in MULT_BINS}
        days_out[day] = {'symbols': a['symbols'], 'rows': a['rows'], 'intervals': a['intervals'], 'mult': m,
                         'excess_multiple_share': round(sum(m[b] for b in MULT_BINS[1:]) / a['intervals'], 6) if a['intervals'] else None,
                         'max_gap_s': a['max_gap_s'],
                         'tail_gap_s_p50_p90': [q(a['tail_gaps'], .5), q(a['tail_gaps'], .9)],
                         'head_gap_s_p50_p90': [q(a['head_gaps'], .5), q(a['head_gaps'], .9)],
                         'modal_share_p10_p50': [q(a['modal_shares'], .1), q(a['modal_shares'], .5)],
                         **fleet_out.get(day, {})}
    return {'per_day': days_out, 'per_symbol_day': per_sd,
            'method': 'per (symbol, UTC day) modal interval; cross-midnight intervals dropped; k = round(interval/modal)'}

def run(kind, src, dst):
    n_in = n_out = 0
    first_bar = set()
    ts_by_sym = {}
    hour_range = {}   # (symbol, bar-begin hour) -> [min close, max close, bars]: every bar, not only the kept ones
    tmp = dst + '.part'
    with gzip.open(src, 'rt', encoding='utf-8') as f, open(tmp, 'w', newline='', encoding='utf-8') as g:
        w = csv.writer(g); w.writerow(COLS[kind])
        for line in f:
            if not line.strip(): continue
            r = json.loads(line); n_in += 1
            if kind == 'bar':
                e = epoch(r['interval_begin']); sec = e % 3600
                key = (r['symbol'], int(e // 3600))
                keep = sec > 3240
                if key not in first_bar:      # universe membership: any one bar in the hour
                    first_bar.add(key); keep = True
                try: cv = float(r.get('close'))
                except (TypeError, ValueError): cv = None
                if cv is not None and cv > 0:
                    hr = hour_range.get(key)
                    if hr is None: hour_range[key] = [cv, cv, 1]
                    else: hr[0] = min(hr[0], cv); hr[1] = max(hr[1], cv); hr[2] += 1
            else:
                e = epoch(r['captured_at']); sec = e % 3600
                if kind == 'snap' or r.get('asset_class') == 'crypto_spot':
                    ts_by_sym.setdefault(r['symbol'], array('d')).append(e)
                keep = in_window(sec, 300 if kind == 'snap' else 900)
                if kind == 'scan' and r.get('asset_class') != 'crypto_spot': keep = False
            if keep:
                w.writerow(['' if r.get(c) is None else r.get(c) for c in COLS[kind]]); n_out += 1
    os.replace(tmp, dst)
    h = hashlib.sha256(open(dst, 'rb').read()).hexdigest()
    res = {'kind': kind, 'in': os.path.basename(src), 'rows_in': n_in, 'out': os.path.basename(dst), 'rows_out': n_out,
           'out_sha256': h}
    if kind == 'bar':
        # Langston 1586451867813285961 (call 4): the loss-by-move table splits hours by how much price MOVED inside them;
        # close-to-close misses a round trip, and the CSV keeps only the last six bars plus the first, so the hour's
        # min/max close is recoverable only here, in the pass that sees every bar
        rp = dst + '.hourrange.csv'
        with open(rp + '.part', 'w', newline='', encoding='utf-8') as g:
            wr = csv.writer(g); wr.writerow(('symbol', 'hour_begin_epoch', 'min_close', 'max_close', 'bars'))
            for (sym, hb), (lo, hi, n) in sorted(hour_range.items()):
                wr.writerow((sym, hb * 3600, repr(lo), repr(hi), n))
        os.replace(rp + '.part', rp)
        res['hourrange'] = os.path.basename(rp)
        res['hourrange_sha256'] = hashlib.sha256(open(rp, 'rb').read()).hexdigest()
    if kind != 'bar':
        ip = dst + '.intervals.json'
        with open(ip + '.part', 'w', encoding='utf-8') as g:
            json.dump(interval_stats(ts_by_sym), g, sort_keys=True)
        os.replace(ip + '.part', ip)
        res['intervals'] = os.path.basename(ip)
        res['intervals_sha256'] = hashlib.sha256(open(ip, 'rb').read()).hexdigest()
    return res

def selftest():
    import tempfile
    d = tempfile.mkdtemp()
    def mk(name, rows):
        p = os.path.join(d, name)
        with gzip.open(p, 'wt') as f:
            for r in rows: f.write(json.dumps(r) + '\n')
        return p
    snaps = [{'captured_at': t, 'symbol': 'BTC/USD', 'asset_class': 'crypto_spot', 'bid': '1', 'ask': '2'}
             for t in ('2026-05-15T10:55:00.000Z', '2026-05-15T10:55:00.001Z', '2026-05-15T11:00:00.000Z', '2026-05-15T11:00:00.001Z')]
    o = run('snap', mk('s.jsonl.gz', snaps), os.path.join(d, 's.csv'))
    ok1 = o['rows_out'] == 2       # :55:00.000 is exactly hour-300 s (excluded); :55:00.001 and 11:00:00.000 kept; 11:00:00.001 belongs to 12:00, 3599.999 s before it
    scans = [{'captured_at': '2026-05-15T10:45:00.5Z', 'symbol': 'A', 'asset_class': 'crypto_spot', 'regime_label': 'ranging'},
             {'captured_at': '2026-05-15T10:45:00.5Z', 'symbol': 'A', 'asset_class': 'xstock_spot', 'regime_label': 'ranging'},
             {'captured_at': '2026-05-15T10:44:59Z', 'symbol': 'A', 'asset_class': 'crypto_spot', 'regime_label': 'ranging'}]
    o2 = run('scan', mk('c.jsonl.gz', scans), os.path.join(d, 'c.csv'))
    ok2 = o2['rows_out'] == 1
    bars = [{'interval_begin': t, 'symbol': 'A', 'close': c} for t, c in
            (('2026-05-15 10:01:00+00', '3'), ('2026-05-15 10:30:00+00', '5'), ('2026-05-15 10:55:00+00', '3'),
             ('2026-05-15 10:54:00+00', '2'))]
    o3 = run('bar', mk('b.jsonl.gz', bars), os.path.join(d, 'b.csv'))
    hrr = list(csv.reader(open(os.path.join(d, 'b.csv.hourrange.csv'), encoding='utf-8')))
    # first bar of the hour (10:01) and 10:55 kept; 10:30 and 10:54 dropped from the CSV but still in the hour's range
    # (a round trip 3 -> 5 -> 2 -> 3: close-to-close 0, range 5/2)
    ok3 = (o3['rows_out'] == 2 and hrr[1] == ['A', str(int(epoch('2026-05-15 10:00:00+00'))), '2.0', '5.0', '4']
           and 'hourrange_sha256' in o3)
    # loss check: a 10 s series on 2026-05-16 with one row dropped (one 2x interval), a 5-row chunk lost (one 6x gap) and
    # the last 90 s missing (tail gap 100 s); a clean coin the same day; a row on the next day that must not join an interval
    base = dt.datetime(2026, 5, 16, tzinfo=dt.timezone.utc).timestamp()
    def iso(t): return dt.datetime.fromtimestamp(t, dt.timezone.utc).isoformat().replace('+00:00', 'Z')
    lt = [base + 10 * i for i in range(8631) if i != 50 and not 200 <= i < 205]
    rows = [{'captured_at': iso(t), 'symbol': 'L', 'asset_class': 'crypto_spot', 'bid': '1', 'ask': '2'} for t in lt]
    rows += [{'captured_at': iso(base + 10 * i), 'symbol': 'C', 'asset_class': 'crypto_spot', 'bid': '1', 'ask': '2'} for i in range(8640)]
    rows.append(dict(rows[0], captured_at='2026-05-17T00:00:05Z'))
    o4 = run('snap', mk('l.jsonl.gz', rows), os.path.join(d, 'l.csv'))
    st = json.load(open(os.path.join(d, 'l.csv.intervals.json')))
    L = st['per_symbol_day']['L']['2026-05-16']; C = st['per_symbol_day']['C']['2026-05-16']
    ok4 = (L['modal_s'] == 10 and L['mult'] == {'1': 8622, '2': 1, '3': 0, '4': 0, '5+': 1} and L['max_gap_s'] == 60
           and L['tail_gap_s'] == 100 and C['mult']['1'] == 8639 and C['mult']['2'] == 0
           and st['per_symbol_day']['L']['2026-05-17']['rows'] == 1 and 'mult' not in st['per_symbol_day']['L']['2026-05-17']
           and st['per_day']['2026-05-16']['excess_multiple_share'] == round(2 / (8624 + 8639), 6) and 'intervals_sha256' in o4
           # C covers L's lost row and chunk, so the fleet is never silent; only the cut tail (L only) is uncovered too
           and st['per_day']['2026-05-16']['fleet_max_gap_s'] == 10.0 and st['per_day']['2026-05-16']['fleet_tail_gap_s'] == 10.0)
    # fleet silence: two coins both silent for 300 s at the same time = one fleet gap; staggered silences = none
    fr = []
    for sym, hole in (('X', range(100, 130)), ('Y', range(100, 130)), ('Z', range(400, 430))):
        fr += [{'captured_at': iso(base + 10 * i), 'symbol': sym, 'asset_class': 'crypto_spot', 'bid': '1', 'ask': '2'}
               for i in range(1000) if i not in hole]
    run('snap', mk('f.jsonl.gz', fr), os.path.join(d, 'f.csv'))
    fd = json.load(open(os.path.join(d, 'f.csv.intervals.json')))['per_day']['2026-05-16']
    # the fixture covers only the day's first 10,000 s: the between-row gap reads clean, the tail edge carries the loss
    ok4 = ok4 and fd['fleet_max_gap_s'] == 10.0 and fd['fleet_head_gap_s'] == 0.0 and fd['fleet_tail_gap_s'] == DAY_S - 9990
    fr2 = [r for r in fr if r['symbol'] != 'Z']
    run('snap', mk('f2.jsonl.gz', fr2), os.path.join(d, 'f2.csv'))
    fd2 = json.load(open(os.path.join(d, 'f2.csv.intervals.json')))['per_day']['2026-05-16']
    ok4 = ok4 and fd2['fleet_max_gap_s'] == 310.0
    # Langston's case: the whole fleet loses the first 19.2 h - no between-row gap, the head edge carries it
    fr3 = [r for r in fr if r['symbol'] != 'Z']
    fr3 = [dict(r, captured_at=iso(epoch(r['captured_at']) + 69120)) for r in fr3]
    run('snap', mk('f3.jsonl.gz', fr3), os.path.join(d, 'f3.csv'))
    fd3 = json.load(open(os.path.join(d, 'f3.csv.intervals.json')))['per_day']['2026-05-16']
    ok4 = ok4 and fd3['fleet_head_gap_s'] == 69120.0 and fd3['fleet_max_gap_s'] == 310.0
    for name, ok, got in (('snap window (hour-300 s, hour]', ok1, o['rows_out']), ('scan window + class', ok2, o2['rows_out']),
                          ('bar window + first bar; hour range over every bar', ok3, [o3['rows_out'], hrr[1:]]),
                          ('loss check: dropped row = one 2x, lost chunk = one 6x gap, tail cut = tail gap, no cross-midnight interval; fleet silence only when every coin is silent; fleet head/tail edges see whole-fleet truncation',
                           ok4, {'L': L, 'day': st['per_day']['2026-05-16']})):
        print(('PASS ' if ok else 'FAIL ') + name + ' ' + json.dumps(got))
    return 0 if ok1 and ok2 and ok3 and ok4 else 1

if __name__ == '__main__':
    if len(sys.argv) == 2 and sys.argv[1] == 'selftest': sys.exit(selftest())
    if len(sys.argv) != 4 or sys.argv[1] not in COLS: sys.exit(__doc__)
    print(json.dumps(run(sys.argv[1], sys.argv[2], sys.argv[3])))
