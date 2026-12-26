#!/usr/bin/env python3
"""S-124c - keep only the rows the quotes extract can serve from, out of one rehydrated warm object (row 124c obj 8).

READ-ONLY, OUTSIDE THE APP. Reads one `.jsonl.gz` written by `server/scripts/b75-rehydrate.ts`, streams it line by line
(never the whole object in memory), and writes a plain CSV with the columns `s124c-quotes-extract.py` reads. It applies
the same serving windows the extract uses (`s124c-quotes-extract.py:30-32`) and the same SQL filter as the database
half (study record section 1.3), so warm and database halves are cut identically:
  snap  crypto_spot_ticker_snap  captured_at in (hour-300 s, hour]             -> captured_at,symbol,asset_class,bid,ask
  scan  pair_scan_archive        captured_at in (hour-900 s, hour], crypto_spot -> captured_at,symbol,asset_class,regime_label
  bar   crypto_spot_ohlc_1m      interval_begin after :54:00, plus the first bar of each (symbol, hour)
                                                                               -> interval_begin,symbol,close
A row the window drops can never serve a quote, a fallback close, a regime label or a universe membership.

usage: s124c-warm-filter.py {snap|scan|bar} IN.jsonl.gz OUT.csv     prints one JSON line of counts
       s124c-warm-filter.py selftest
"""
import csv, datetime as dt, gzip, hashlib, json, os, sys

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

def run(kind, src, dst):
    n_in = n_out = 0
    first_bar = set()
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
            else:
                sec = epoch(r['captured_at']) % 3600
                keep = in_window(sec, 300 if kind == 'snap' else 900)
                if kind == 'scan' and r.get('asset_class') != 'crypto_spot': keep = False
            if keep:
                w.writerow(['' if r.get(c) is None else r.get(c) for c in COLS[kind]]); n_out += 1
    os.replace(tmp, dst)
    h = hashlib.sha256(open(dst, 'rb').read()).hexdigest()
    return {'kind': kind, 'in': os.path.basename(src), 'rows_in': n_in, 'out': os.path.basename(dst), 'rows_out': n_out,
            'out_sha256': h}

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
    bars = [{'interval_begin': t, 'symbol': 'A', 'close': '3'} for t in
            ('2026-05-15 10:01:00+00', '2026-05-15 10:30:00+00', '2026-05-15 10:55:00+00', '2026-05-15 10:54:00+00')]
    o3 = run('bar', mk('b.jsonl.gz', bars), os.path.join(d, 'b.csv'))
    ok3 = o3['rows_out'] == 2      # first bar of the hour (10:01) and 10:55; 10:30 and 10:54 dropped
    for name, ok, got in (('snap window (hour-300 s, hour]', ok1, o), ('scan window + class', ok2, o2), ('bar window + first bar', ok3, o3)):
        print(('PASS ' if ok else 'FAIL ') + name + ' ' + json.dumps(got['rows_out']))
    return 0 if ok1 and ok2 and ok3 else 1

if __name__ == '__main__':
    if len(sys.argv) == 2 and sys.argv[1] == 'selftest': sys.exit(selftest())
    if len(sys.argv) != 4 or sys.argv[1] not in COLS: sys.exit(__doc__)
    print(json.dumps(run(sys.argv[1], sys.argv[2], sys.argv[3])))
