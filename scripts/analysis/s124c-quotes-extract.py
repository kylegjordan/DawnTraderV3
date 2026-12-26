#!/usr/bin/env python3
"""S-124c-MACRO-RETEST - the quotes extract (row 124c objective 8, plan items B5 (ii)-(iii) and read 6).

Builds the one file the study script reads as --quotes (`s124c-macro-retest.py`): one row per (top of the UTC
hour, crypto coin) with the bid and ask a taker would have met at that moment, the regime, whether the quote was
substituted, and whether the coin was in the bar universe that hour.

READ-ONLY, OUTSIDE THE APP. It never connects to a database or a store. It reads local extract files produced
separately inside PM database windows (the crew's read-only database tool for the database half, the archive read
path for the warm objects), and writes only its output CSV and a sidecar JSON of counts. No app code, no import
from `server/`.

Registered design it implements (pre-audit `B_NEWS_ALTDATA_LAYER_PRE_AUDIT.md` §B5 read 6, Langston's B5 ruling
conditions (i)-(iv)): the outcome is bid/ask from `crypto_spot_ticker_snap`; the close-plus-half-spread fallback is
used only for coin-hours with no snapshot; the half-spread is per coin and per hour-of-week, never one global
median, with its population stated; every substituted coin-hour is counted as an exclusion-class line; and the
per-month share of real snapshots is reported so it can go back to Langston before the loader builds features.
Where the record leaves a choice open, the choice is stated in a comment marked CHOICE.

Inputs (each may be given several times; formats .csv with header, .jsonl, .jsonl.gz)
  --snaps FILE   crypto_spot_ticker_snap rows: captured_at, symbol, asset_class, bid, ask
  --bars FILE    crypto_spot_ohlc_1m rows: interval_begin, symbol, close
  --scans FILE   pair_scan_archive rows: captured_at, symbol, asset_class, regime_label
  --from / --to  first and last top-of-hour to emit (UTC ISO); --out FILE.csv; --sidecar FILE.json
  selftest       synthetic data only.
"""
import argparse, csv, datetime as dt, gzip, hashlib, io, json, math, os, statistics, sys

ASSET = 'crypto_spot'
SNAP_WINDOW_S = 300     # CHOICE: a snapshot serves the hour only if captured in (hour-300 s, hour]; 300 s is the study's stale bound (STALE_S)
BAR_CLOSE_WINDOW_S = 300  # CHOICE: the fallback close is the last 1-minute bar ending in (hour-300 s, hour]
SCAN_WINDOW_S = 900     # CHOICE: the regime is the newest scan label in (hour-900 s, hour]; older => regime unknown, counted
HS_MIN_N = 3            # CHOICE: a half-spread estimate needs >= 3 prior same-hour-of-week snapshots for that coin, else unpriced
SYMBOL_OVERLAP_MIN = 0.5  # CHOICE: refuse if fewer than half the bar symbols appear in the snapshots (a symbol-form mismatch)

def iso(s):
    s = str(s).strip().replace(' ', 'T')
    if s.endswith('Z'): s = s[:-1] + '+00:00'
    tail = s[19:]
    if len(tail) >= 3 and tail[-3] in '+-' and tail[-2:].isdigit(): s += ':00'   # "+00" from a CSV export
    elif '+' not in tail and '-' not in tail: s += '+00:00'
    return dt.datetime.fromisoformat(s).astimezone(dt.timezone.utc)

def fnum(v):
    if v is None or v == '' or str(v).lower() == 'null': return None
    try:
        x = float(v)
        return x if math.isfinite(x) else None
    except ValueError:
        return None

def read_rows(path):
    """Yields rows; the file's sha256 is computed over the raw bytes and returned through `meta`."""
    raw = open(path, 'rb').read()
    data = gzip.decompress(raw) if path.endswith('.gz') else raw
    text = data.decode('utf-8')
    rows = list(csv.DictReader(io.StringIO(text))) if path.endswith('.csv') else \
        [json.loads(l) for l in text.splitlines() if l.strip()]
    return rows, {'id': os.path.basename(path), 'sha256': hashlib.sha256(raw).hexdigest(), 'rows': len(rows)}

def hour_of(t):
    """The top of the hour a captured moment can serve: the hour at or after it (a moment exactly on the hour serves that hour)."""
    h = t.replace(minute=0, second=0, microsecond=0)
    return h if h == t else h + dt.timedelta(hours=1)

def load_snaps(paths, counts):
    """Per (hour, symbol): the newest valid snapshot captured in (hour - SNAP_WINDOW_S, hour]. Never one after the hour."""
    best, seen, objects = {}, {}, []
    for p in paths:
        rows, meta = read_rows(p); objects.append(meta)
        for r in rows:
            counts['snap_rows'] += 1
            if (r.get('asset_class') or ASSET) != ASSET:
                counts['snap_other_class'] += 1; continue
            t = iso(r['captured_at']); sym = r['symbol']
            bid, ask = fnum(r.get('bid')), fnum(r.get('ask'))
            key0 = (sym, t)
            if key0 in seen:
                if seen[key0] != (bid, ask):
                    raise SystemExit(f'REFUSED: snapshot {sym} {t.isoformat()} appears in two files with different bid/ask')
                counts['snap_duplicate'] += 1; continue
            seen[key0] = (bid, ask)
            counts['snaps_per_symbol'][sym] = counts['snaps_per_symbol'].get(sym, 0) + 1
            if not (bid and ask) or bid <= 0 or ask <= 0 or bid > ask:
                counts['snap_invalid'] += 1; continue
            h = hour_of(t)
            if (h - t).total_seconds() >= SNAP_WINDOW_S: continue
            k = (h, sym)
            if k not in best or t > best[k][0]:
                best[k] = (t, bid, ask)
    return best, objects

def load_bars(paths, counts):
    """Universe: coins with a 1-minute bar BEGINNING in [hour-1h, hour) - the hour that has ended at `hour`, so no
    bar from after the decision moment counts (CHOICE: membership as of the hour just completed). Fallback close:
    the close of the newest bar ending in (hour - BAR_CLOSE_WINDOW_S, hour]."""
    univ, close, objects = set(), {}, []
    for p in paths:
        rows, meta = read_rows(p); objects.append(meta)
        for r in rows:
            counts['bar_rows'] += 1
            b = iso(r['interval_begin']); sym = r['symbol']
            h_univ = b.replace(minute=0, second=0, microsecond=0) + dt.timedelta(hours=1)
            univ.add((h_univ, sym))
            end = b + dt.timedelta(minutes=1)
            h = hour_of(end)
            if (h - end).total_seconds() >= BAR_CLOSE_WINDOW_S: continue
            c = fnum(r.get('close'))
            if c is None or c <= 0: continue
            k = (h, sym)
            if k not in close or end > close[k][0]:
                close[k] = (end, c)
    return univ, close, objects

def load_scans(paths, counts):
    reg, objects = {}, []
    for p in paths:
        rows, meta = read_rows(p); objects.append(meta)
        for r in rows:
            counts['scan_rows'] += 1
            if (r.get('asset_class') or ASSET) != ASSET: continue
            lab = r.get('regime_label') or None
            if not lab: continue
            t = iso(r['captured_at']); h = hour_of(t)
            if (h - t).total_seconds() >= SCAN_WINDOW_S: continue
            k = (h, r['symbol'])
            if k not in reg or t > reg[k][0]:
                reg[k] = (t, lab)
    return reg, objects

def build(snap_paths, bar_paths, scan_paths, t_from, t_to):
    counts = {'snap_rows': 0, 'snap_other_class': 0, 'snap_duplicate': 0, 'snap_invalid': 0, 'snaps_per_symbol': {},
              'bar_rows': 0, 'scan_rows': 0}
    snaps, so = load_snaps(snap_paths, counts)
    univ, close, bo = load_bars(bar_paths, counts)
    reg, co = load_scans(scan_paths, counts)
    bar_syms = {s for _, s in univ}; snap_syms = set(counts['snaps_per_symbol'])
    overlap = len(bar_syms & snap_syms) / len(bar_syms) if bar_syms else 0.0
    if overlap < SYMBOL_OVERLAP_MIN:
        raise SystemExit(f'REFUSED: only {overlap:.1%} of bar symbols appear in the snapshots - check the symbol form '
                         f'(bars e.g. {sorted(bar_syms)[:3]}, snapshots e.g. {sorted(snap_syms)[:3]})')
    hours = []
    h = t_from
    while h <= t_to:
        hours.append(h); h += dt.timedelta(hours=1)
    syms = sorted(bar_syms | {s for _, s in snaps})
    # expanding per (symbol, hour-of-week) list of half-spreads from REAL top-of-hour snapshots, strictly earlier hours
    hs_hist, out = {}, []
    c = {'coin_hours_in_universe': 0, 'real': 0, 'substituted': 0, 'unpriced_no_close': 0,
         'unpriced_hs_population': 0, 'regime_unknown': 0, 'quote_not_in_universe': 0, 'hs_n_used': []}
    month = {}
    for h in hours:
        how = h.weekday() * 24 + h.hour
        pending = []
        for sym in syms:
            inu = (h, sym) in univ
            s = snaps.get((h, sym))
            row = {'hour_ts': h.strftime('%Y-%m-%dT%H:%M:%SZ'), 'symbol': sym, 'bid': '', 'ask': '',
                   'regime': (reg.get((h, sym)) or (None, ''))[1], 'substituted': 0, 'in_universe': int(inu)}
            mk = h.strftime('%Y-%m')
            m = month.setdefault(mk, {'in_universe': 0, 'real': 0, 'substituted': 0, 'unpriced': 0})
            if s:
                _, bid, ask = s
                row['bid'], row['ask'] = f'{bid:.10g}', f'{ask:.10g}'
                pending.append((sym, (ask - bid) / ((ask + bid) / 2) / 2))
                if inu: c['real'] += 1; m['real'] += 1
            elif inu:
                hist = hs_hist.get((sym, how), [])
                cl = close.get((h, sym))
                if cl is None:
                    c['unpriced_no_close'] += 1; m['unpriced'] += 1
                elif len(hist) < HS_MIN_N:
                    c['unpriced_hs_population'] += 1; m['unpriced'] += 1
                else:
                    hs = statistics.median(hist)
                    row['bid'], row['ask'] = f'{cl[1] * (1 - hs):.10g}', f'{cl[1] * (1 + hs):.10g}'
                    row['substituted'] = 1
                    c['substituted'] += 1; m['substituted'] += 1; c['hs_n_used'].append(len(hist))
            if not inu and not s: continue
            if not inu: c['quote_not_in_universe'] += 1
            if inu:
                c['coin_hours_in_universe'] += 1; m['in_universe'] += 1
                if not row['regime']: c['regime_unknown'] += 1
            out.append(row)
        for sym, hs in pending:     # added only after the hour is written: an hour never informs its own fallback
            hs_hist.setdefault((sym, how), []).append(hs)
    n_used = c.pop('hs_n_used')
    side = {
        'design': {'snap_window_s': SNAP_WINDOW_S, 'bar_close_window_s': BAR_CLOSE_WINDOW_S, 'scan_window_s': SCAN_WINDOW_S,
                   'hs_min_n': HS_MIN_N, 'symbol_overlap_min': SYMBOL_OVERLAP_MIN, 'from': t_from.isoformat(), 'to': t_to.isoformat()},
        'objects': {'snaps': so, 'bars': bo, 'scans': co},
        'input_counts': {k: v for k, v in counts.items() if k != 'snaps_per_symbol'},
        'symbol_overlap': round(overlap, 4),
        'snapshots_per_coin': {'coins': len(counts['snaps_per_symbol']),
                               'min': min(counts['snaps_per_symbol'].values(), default=0),
                               'median': statistics.median(counts['snaps_per_symbol'].values()) if counts['snaps_per_symbol'] else 0,
                               'max': max(counts['snaps_per_symbol'].values(), default=0)},
        'coin_hours': c,
        'exclusion_lines': {'substituted_coin_hours': c['substituted'],
                            'unpriced_coin_hours': c['unpriced_no_close'] + c['unpriced_hs_population']},
        'half_spread_population': {'estimates': len(n_used), 'min_n': min(n_used, default=0),
                                   'median_n': statistics.median(n_used) if n_used else 0},
        'per_month_real_share': {k: {**v, 'real_share': round(v['real'] / v['in_universe'], 4) if v['in_universe'] else None}
                                 for k, v in sorted(month.items())},
    }
    return out, side

def write(out, side, out_path, side_path):
    with open(out_path, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=['hour_ts', 'symbol', 'bid', 'ask', 'regime', 'substituted', 'in_universe'], lineterminator='\n')
        w.writeheader(); w.writerows(out)
    side['output'] = {'path': os.path.basename(out_path), 'rows': len(out),
                      'sha256': hashlib.sha256(open(out_path, 'rb').read()).hexdigest()}
    with open(side_path, 'w', encoding='utf-8') as f:
        json.dump(side, f, indent=1, sort_keys=True)
    worst = min(((v['real_share'], k) for k, v in side['per_month_real_share'].items() if v['real_share'] is not None), default=None)
    print(f"WROTE {len(out)} rows sha256={side['output']['sha256'][:16]}; substituted={side['exclusion_lines']['substituted_coin_hours']} "
          f"unpriced={side['exclusion_lines']['unpriced_coin_hours']}; lowest monthly real-snapshot share={worst}")
    print('COVERAGE goes to Langston before the study load phase (B5 condition (iv)); see per_month_real_share in the sidecar.')

# ----------------------------- selftest (synthetic only) -----------------------------
def selftest():
    import tempfile
    results = []
    def check(name, cond, detail=''):
        results.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name + (f' - {detail}' if detail else ''))
    U = dt.timezone.utc
    base = dt.datetime(2026, 6, 1, 0, tzinfo=U)          # a Monday
    def ts(t): return t.strftime('%Y-%m-%d %H:%M:%S.%f')[:-3] + '+00'   # the CSV export's timestamp shape
    with tempfile.TemporaryDirectory() as tmp:
        snaps, bars, scans = [], [], []
        coins = ['AAA/USD', 'BBB/USD']
        days = 50                                          # 4 later same-hour weeks (28-49) outnumber the 3 earlier: a leaky median shows 1%
        GAP = 21                                           # days 0, 7, 14 give each hour-of-week exactly HS_MIN_N = 3 prior snapshots
        for d in range(days):
            for hr in range(24):
                h = base + dt.timedelta(days=d, hours=hr)
                for sym in coins:
                    px = 100.0 + d + hr / 100
                    for m in range(60):                     # bars for the hour that ENDS at h+1h
                        bars.append({'interval_begin': ts(h + dt.timedelta(minutes=m)), 'symbol': sym, 'close': px})
                    # BBB has no snapshot at all on day 21 (forces the fallback); AAA always has one 20 s before the hour.
                    # BBB's spread is 0.4% before day 21 and 2% after it: a fallback that read a later week would show 1%.
                    if not (sym == 'BBB/USD' and d == GAP):
                        sp = 0.002 if sym == 'AAA/USD' else (0.004 if d < GAP else 0.02)
                        snaps.append({'captured_at': ts(h - dt.timedelta(seconds=20)), 'symbol': sym, 'asset_class': ASSET,
                                      'bid': px * (1 - sp / 2), 'ask': px * (1 + sp / 2)})
                    scans.append({'captured_at': ts(h - dt.timedelta(seconds=60)), 'symbol': sym, 'asset_class': ASSET,
                                  'regime_label': 'ranging'})
        t1 = base + dt.timedelta(days=3, hours=5)
        # look-ahead plant: a snapshot 1 s AFTER the hour with an absurd price must never serve that hour
        snaps.append({'captured_at': ts(t1 + dt.timedelta(seconds=1)), 'symbol': 'AAA/USD', 'asset_class': ASSET, 'bid': 1.0, 'ask': 1.01})
        # stale plant: on the gap day a BBB snapshot 301 s before the hour must not serve (fallback instead)
        t2 = base + dt.timedelta(days=GAP, hours=7)
        snaps.append({'captured_at': ts(t2 - dt.timedelta(seconds=301)), 'symbol': 'BBB/USD', 'asset_class': ASSET, 'bid': 5.0, 'ask': 5.1})
        # xStock row must be filtered
        snaps.append({'captured_at': ts(t1 - dt.timedelta(seconds=5)), 'symbol': 'AAA/USD', 'asset_class': 'xstock_spot', 'bid': 2.0, 'ask': 2.1})
        # invalid book (bid > ask) counted and dropped
        snaps.append({'captured_at': ts(t1 - dt.timedelta(seconds=3)), 'symbol': 'BBB/USD', 'asset_class': ASSET, 'bid': 9.0, 'ask': 8.0})
        def wcsv(name, rows):
            p = os.path.join(tmp, name)
            with open(p, 'w', newline='', encoding='utf-8') as f:
                w = csv.DictWriter(f, fieldnames=list(rows[0].keys()), extrasaction='ignore'); w.writeheader(); w.writerows(rows)
            return p
        sp_, bp_, cp_ = wcsv('snaps.csv', snaps), wcsv('bars.csv', bars), wcsv('scans.csv', scans)
        t_from, t_to = base, base + dt.timedelta(days=days) - dt.timedelta(hours=1)
        out, side = build([sp_], [bp_], [cp_], t_from, t_to)
        rows = {(r['hour_ts'], r['symbol']): r for r in out}
        k1 = (t1.strftime('%Y-%m-%dT%H:%M:%SZ'), 'AAA/USD')
        px1 = 100.0 + 3 + 5 / 100
        check('look-ahead: a snapshot 1 s after the hour never serves it', abs(float(rows[k1]['bid']) - px1 * 0.999) < 1e-6,
              f"bid={rows[k1]['bid']} want {px1 * 0.999:.6f}")
        check('asset class: an xStock row with the same symbol is filtered', side['input_counts']['snap_other_class'] == 1)
        check('invalid book (bid > ask) is counted and not served', side['input_counts']['snap_invalid'] == 1)
        k2 = (t2.strftime('%Y-%m-%dT%H:%M:%SZ'), 'BBB/USD')
        px2 = 100.0 + GAP + 6 / 100     # the last bar ENDING at the hour is the previous hour's bar (synthetic price of hour 6)
        r2 = rows[k2]
        check('stale: a snapshot 301 s before the hour does not serve; the fallback does',
              r2['substituted'] == 1 and abs(float(r2['bid']) - px2 * (1 - 0.002)) < 1e-6,
              f"substituted={r2['substituted']} bid={r2['bid']} want {px2 * 0.998:.6f}")
        sub = [r for r in out if r['substituted'] == 1]
        check('fallback half-spread is per coin and hour-of-week from PRIOR weeks only (0.4% => half 0.2%; later weeks are 2%)',
              len(sub) == 24 and all(r['symbol'] == 'BBB/USD' for r in sub)
              and all(abs(float(r['ask']) / float(r['bid']) - 1.002 / 0.998) < 1e-9 for r in sub), f'n={len(sub)}')
        check('substituted coin-hours are an exclusion line', side['exclusion_lines']['substituted_coin_hours'] == 24)
        # universe: a bar beginning exactly ON the hour belongs to the NEXT hour, so the first emitted hour's membership
        # comes only from bars in [base, base+1h)
        h0, h1 = base.strftime('%Y-%m-%dT%H:%M:%SZ'), (base + dt.timedelta(hours=1)).strftime('%Y-%m-%dT%H:%M:%SZ')
        check('universe membership is the hour just ended (the first hour has no earlier bars; the bar AT it counts for the next)',
              rows[(h0, 'AAA/USD')]['in_universe'] == 0 and rows[(h1, 'AAA/USD')]['in_universe'] == 1)
        check('regime is the newest scan label at or before the hour', all(r['regime'] == 'ranging' for r in out))
        # the first weeks have no population for a fallback: blank a BBB snapshot in week 1 and it must be UNPRICED, not guessed
        snaps2 = [s for s in snaps if not (s['symbol'] == 'BBB/USD' and s['captured_at'] == ts(base + dt.timedelta(days=2, hours=9) - dt.timedelta(seconds=20)))]
        out2, side2 = build([wcsv('snaps2.csv', snaps2)], [bp_], [cp_], t_from, t_to)
        r3 = {(r['hour_ts'], r['symbol']): r for r in out2}[((base + dt.timedelta(days=2, hours=9)).strftime('%Y-%m-%dT%H:%M:%SZ'), 'BBB/USD')]
        check('too few prior same-hour snapshots => unpriced and counted, never a guessed spread',
              r3['bid'] == '' and r3['substituted'] == 0 and side2['coin_hours']['unpriced_hs_population'] == 1)
        # duplicate across files must agree
        dup = dict(snaps[0]); dup['bid'] = snaps[0]['bid'] * 1.01
        try:
            build([sp_, wcsv('dup.csv', [dup])], [bp_], [cp_], t_from, t_to); check('a snapshot in two files with different bid/ask refuses', False)
        except SystemExit as e:
            check('a snapshot in two files with different bid/ask refuses', 'REFUSED' in str(e))
        # symbol-form mismatch refuses
        badbars = [dict(b, symbol=b['symbol'].replace('/', '')) for b in bars[:240]]
        try:
            build([sp_], [wcsv('badbars.csv', badbars)], [cp_], t_from, t_to); check('a symbol-form mismatch between stores refuses', False)
        except SystemExit as e:
            check('a symbol-form mismatch between stores refuses', 'symbol form' in str(e))
        # per-month coverage reported; output is deterministic; output loads through the study script's own loader
        o1, s1 = os.path.join(tmp, 'q1.csv'), os.path.join(tmp, 'q1.json')
        o2, s2 = os.path.join(tmp, 'q2.csv'), os.path.join(tmp, 'q2.json')
        write(out, side, o1, s1); write(*build([sp_], [bp_], [cp_], t_from, t_to), o2, s2)
        check('deterministic: two runs give the same sha256', json.load(open(s1))['output']['sha256'] == json.load(open(s2))['output']['sha256'])
        pm = json.load(open(s1))['per_month_real_share']
        check('per-month real-snapshot share is reported (condition (iv))', set(pm) == {'2026-06', '2026-07'}
              and 0 < pm['2026-06']['real_share'] < 1 and pm['2026-07']['real_share'] == 1,
              json.dumps(pm))
        import importlib.util
        spec = importlib.util.spec_from_file_location('s124c', os.path.join(os.path.dirname(os.path.abspath(__file__)), 's124c-macro-retest.py'))
        mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
        q = mod.load_quotes(o1)
        check("the output loads through the study script's own load_quotes",
              len(q) == len(out) and sum(1 for v in q.values() if v['sub']) == 24
              and sum(1 for v in q.values() if v['univ']) == side['coin_hours']['coin_hours_in_universe'], f'{len(q)} rows')
    print(f'SELFTEST {sum(results)}/{len(results)} passed')
    return 0 if all(results) else 1

def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('phase', choices=['extract', 'selftest'])
    ap.add_argument('--snaps', nargs='*', default=[]); ap.add_argument('--bars', nargs='*', default=[])
    ap.add_argument('--scans', nargs='*', default=[])
    ap.add_argument('--from', dest='t_from'); ap.add_argument('--to', dest='t_to')
    ap.add_argument('--out'); ap.add_argument('--sidecar')
    a = ap.parse_args(argv)
    if a.phase == 'selftest': return selftest()
    missing = [n for n, v in (('--snaps', a.snaps), ('--bars', a.bars), ('--scans', a.scans), ('--from', a.t_from),
                              ('--to', a.t_to), ('--out', a.out), ('--sidecar', a.sidecar)) if not v]
    if missing: raise SystemExit('REFUSED: missing ' + ', '.join(missing))
    out, side = build(a.snaps, a.bars, a.scans, iso(a.t_from), iso(a.t_to))
    write(out, side, a.out, a.sidecar)
    return 0

if __name__ == '__main__':
    sys.exit(main())
