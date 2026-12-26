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
            if (h - t).total_seconds() >= SNAP_WINDOW_S:
                counts['snap_stale'] += 1; continue
            # eligible = valid AND inside some hour's window; only these can ever serve (Langston condition 3)
            counts['eligible_per_symbol'][sym] = counts['eligible_per_symbol'].get(sym, 0) + 1
            k = (h, sym)
            if k not in best or t > best[k][0]:
                best[k] = (t, bid, ask)
    return best, objects

def load_bars(paths, counts):
    """Universe: coins with a 1-minute bar BEGINNING in [hour-1h, hour) - the hour that has ended at `hour`, so no
    bar from after the decision moment counts (CHOICE: membership as of the hour just completed). Fallback close:
    the close of the newest bar ending in (hour - BAR_CLOSE_WINDOW_S, hour]."""
    univ, close, seen, objects = set(), {}, {}, []
    for p in paths:
        rows, meta = read_rows(p); objects.append(meta)
        for r in rows:
            counts['bar_rows'] += 1
            b = iso(r['interval_begin']); sym = r['symbol']
            cv = fnum(r.get('close'))
            if (sym, b) in seen:     # the same bar restated must agree, or the result would depend on file order
                if seen[(sym, b)] != cv:
                    raise SystemExit(f'REFUSED: bar {sym} {b.isoformat()} appears twice with different close')
                counts['bar_duplicate'] += 1; continue
            seen[(sym, b)] = cv
            h_univ = b.replace(minute=0, second=0, microsecond=0) + dt.timedelta(hours=1)
            univ.add((h_univ, sym))
            end = b + dt.timedelta(minutes=1)
            h = hour_of(end)
            if (h - end).total_seconds() >= BAR_CLOSE_WINDOW_S: continue
            c = cv
            if c is None or c <= 0: continue
            k = (h, sym)
            if k not in close or end > close[k][0]:
                close[k] = (end, c)
    return univ, close, objects

def load_hour_range(bar_paths):
    """Langston 1586451867813285961 (call 4): the move of a coin-hour is its RANGE, max close / min close - 1, over every
    1-minute bar beginning in [hour-1h, hour). The warm filter writes it beside each bar CSV (`<csv>.hourrange.csv`),
    from the pass that sees every bar; the CSV itself keeps only the bars the quotes need. A bar input without that file
    contributes no move (its hours go to 'no_move'), and the sidecar names it - never a silent close-to-close stand-in."""
    # Langston 1586460996313284771 finding 2: an hour whose bars sit in two objects (a daily object boundary) appears in
    # two sidecars with two partial ranges; merge them (min of mins, max of maxes) as load_bars merges the bars
    # themselves. A restated bar with a different close is refused by load_bars, so no fault check is lost here.
    cell, basis = {}, {}
    for p in bar_paths:
        rp = p + '.hourrange.csv'
        if not os.path.exists(rp):
            basis[os.path.basename(p)] = 'none (no hour-range file: hours carry no move)'; continue
        n = 0
        with open(rp, newline='', encoding='utf-8') as f:
            for r in csv.DictReader(f):
                lo, hi = float(r['min_close']), float(r['max_close'])
                if lo <= 0: continue
                h = dt.datetime.fromtimestamp(int(r['hour_begin_epoch']), dt.timezone.utc) + dt.timedelta(hours=1)
                k = (h, r['symbol'])
                c = cell.get(k)
                if c is None: cell[k] = [lo, hi]
                else: c[0] = min(c[0], lo); c[1] = max(c[1], hi)
                n += 1
        basis[os.path.basename(p)] = f'range over every bar ({n} coin-hours)'
    move = {k: hi / lo - 1 for k, (lo, hi) in cell.items()}
    return move, basis

def move_cutpoints(move, univ):
    """Per month, the 1/3 and 2/3 quantiles of |move| over in-universe coin-hours that have one (ties fall low)."""
    by = {}
    for (h, sym), m in move.items():
        if (h, sym) in univ: by.setdefault(h.strftime('%Y-%m'), []).append(m)
    out = {}
    for k, v in by.items():
        v.sort(); out[k] = (v[int(len(v) / 3)], v[int(2 * len(v) / 3)]) if len(v) >= 3 else None
    return out

def move_tertile(m, cuts):
    if m is None or cuts is None: return 'no_move'
    return 't1_low' if m <= cuts[0] else ('t2_mid' if m <= cuts[1] else 't3_high')

def loss_table(cells):
    """Langston 1586439733205143574: per month and per day, by the coin-hour's move tertile, the shares a lost row would
    move - substituted, unpriced, regime unknown - and the serving ages a lost row would stretch, p50 and p90."""
    def q(v, p):   # linear interpolation, the same estimator as s124c-macro-retest.py quantile (Langston nit)
        v = sorted(v)
        if not v: return None
        k = (len(v) - 1) * p; f = int(k); c = min(f + 1, len(v) - 1)
        return v[f] + (v[c] - v[f]) * (k - f)
    out = {}
    for key, c in cells.items():
        scope, period, tert = key
        n = c['in_universe']
        out.setdefault(scope, {}).setdefault(period, {})[tert] = {
            'in_universe': n, 'real': c['real'], 'substituted': c['substituted'], 'unpriced': c['unpriced'],
            'substituted_share': round(c['substituted'] / n, 4) if n else None,
            'unpriced_share': round(c['unpriced'] / n, 4) if n else None,
            'regime_unknown_share': round(c['regime_unknown'] / n, 4) if n else None,
            'snap_age_s_p50_p90': [q(c['snap_age'], .5), q(c['snap_age'], .9)],
            'scan_age_s_p50_p90': [q(c['scan_age'], .5), q(c['scan_age'], .9)]}
    return out

def load_scans(paths, counts):
    reg, seen, objects = {}, {}, []
    for p in paths:
        rows, meta = read_rows(p); objects.append(meta)
        for r in rows:
            counts['scan_rows'] += 1
            if (r.get('asset_class') or ASSET) != ASSET: continue
            lab = r.get('regime_label') or None
            if not lab: continue
            t = iso(r['captured_at']); sym = r['symbol']
            if (sym, t) in seen:     # the same scan restated must agree, or the regime would depend on file order
                if seen[(sym, t)] != lab:
                    raise SystemExit(f'REFUSED: scan {sym} {t.isoformat()} appears twice with different regime labels')
                counts['scan_duplicate'] += 1; continue
            seen[(sym, t)] = lab
            counts['scan_labelled'] += 1; counts['scan_symbols'].add(sym)
            h = hour_of(t)
            if (h - t).total_seconds() >= SCAN_WINDOW_S: continue
            k = (h, r['symbol'])
            if k not in reg or t > reg[k][0]:
                reg[k] = (t, lab)
    return reg, objects

def build(snap_paths, bar_paths, scan_paths, t_from, t_to):
    counts = {'snap_rows': 0, 'snap_other_class': 0, 'snap_duplicate': 0, 'snap_invalid': 0, 'snap_stale': 0,
              'snaps_per_symbol': {}, 'eligible_per_symbol': {}, 'bar_rows': 0, 'bar_duplicate': 0,
              'scan_rows': 0, 'scan_duplicate': 0, 'scan_labelled': 0, 'scan_symbols': set()}
    snaps, so = load_snaps(snap_paths, counts)
    univ, close, bo = load_bars(bar_paths, counts)
    move, move_basis = load_hour_range(bar_paths)
    cuts = move_cutpoints(move, univ)
    reg, co = load_scans(scan_paths, counts)
    bar_syms = {s for _, s in univ}; snap_syms = set(counts['eligible_per_symbol'])
    overlap = len(bar_syms & snap_syms) / len(bar_syms) if bar_syms else 0.0
    if overlap < SYMBOL_OVERLAP_MIN:
        # Langston: name the likelier cause and carry the discriminator, since build() refuses before write().
        # ~0% shared symbols reads as a spelling (form) mismatch; a partial share reads as a coverage shortfall.
        no_el = sorted(bar_syms - snap_syms)
        raw_shared = len(bar_syms & set(counts['snaps_per_symbol']))
        cause = ('check the symbol form' if raw_shared == 0 else
                 'a COVERAGE shortfall (symbols match; these coins have no valid in-window snapshot), not a symbol-form fault')
        raise SystemExit(f'REFUSED: only {overlap:.1%} of bar symbols have an eligible snapshot - {cause}; '
                         f'{len(no_el)} of {len(bar_syms)} bar symbols have none, e.g. {no_el[:5]} '
                         f'(snapshots e.g. {sorted(snap_syms)[:3]})')
    scan_syms = counts['scan_symbols']   # the scans store is the third store; it must share the form too (condition 1)
    scan_overlap = len(bar_syms & scan_syms) / len(bar_syms) if bar_syms else 0.0
    # Langston ruling B (1586432477331726347): the scans gate refuses on a FORM fault only - labelled scans that share
    # NO symbol with the bars. A partial share is the scanner's coverage (other quote currencies, fewer coins), not a
    # fault: the regime feeds only the descriptive per-regime looks and the trading-universe sensitivity, which carries
    # its own pre-registered minimum population (s124c-macro-retest.py, SENS_MIN_*) and refuses below it. The share is
    # recorded as symbol_overlap_scans_windowed. The all-unknown refusal after the loop is unchanged.
    if counts['scan_labelled'] and not (bar_syms & scan_syms):
        raise SystemExit(f'REFUSED: no bar symbol appears in the scans - check the symbol form '
                         f'(bars e.g. {sorted(bar_syms)[:3]}, scans e.g. {sorted(scan_syms)[:3]})')
    hours = []
    h = t_from
    while h <= t_to:
        hours.append(h); h += dt.timedelta(hours=1)
    syms = sorted(bar_syms | {s for _, s in snaps})
    # expanding per (symbol, hour-of-week) list of half-spreads from REAL top-of-hour snapshots, strictly earlier hours
    hs_hist, out = {}, []
    c = {'coin_hours_in_universe': 0, 'real': 0, 'substituted': 0, 'unpriced_no_close': 0,
         'unpriced_hs_population': 0, 'regime_unknown': 0, 'quote_not_in_universe': 0, 'hs_n_used': []}
    snap_age, scan_age = [], []     # seconds before the hour of the serving snapshot / scan label, in-universe rows
    month = {}
    cells = {}                      # (scope month|day, period, move tertile incl. 'all') -> counts and ages
    for h in hours:
        how = h.weekday() * 24 + h.hour
        pending = []
        for sym in syms:
            inu = (h, sym) in univ
            s = snaps.get((h, sym))
            rg = reg.get((h, sym))
            row = {'hour_ts': h.strftime('%Y-%m-%dT%H:%M:%SZ'), 'symbol': sym, 'bid': '', 'ask': '',
                   'regime': rg[1] if rg else '', 'substituted': 0, 'in_universe': int(inu)}
            if inu and s: snap_age.append((h - s[0]).total_seconds())
            if inu and rg: scan_age.append((h - rg[0]).total_seconds())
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
                tert = move_tertile(move.get((h, sym)), cuts.get(mk))
                for key in (('per_month', mk, tert), ('per_month', mk, 'all'), ('per_day', h.strftime('%Y-%m-%d'), tert)):
                    e = cells.setdefault(key, {'in_universe': 0, 'real': 0, 'substituted': 0, 'unpriced': 0,
                                               'regime_unknown': 0, 'snap_age': [], 'scan_age': []})
                    e['in_universe'] += 1
                    if s: e['real'] += 1; e['snap_age'].append((h - s[0]).total_seconds())
                    elif row['substituted']: e['substituted'] += 1
                    else: e['unpriced'] += 1
                    if rg: e['scan_age'].append((h - rg[0]).total_seconds())
                    else: e['regime_unknown'] += 1
            out.append(row)
        for sym, hs in pending:     # added only after the hour is written: an hour never informs its own fallback
            hs_hist.setdefault((sym, how), []).append(hs)
    n_used = c.pop('hs_n_used')
    if counts['scan_rows'] and c['coin_hours_in_universe'] and c['regime_unknown'] == c['coin_hours_in_universe']:
        # keyed on rows READ, not rows labelled: an export whose label column is empty on every row must refuse too
        raise SystemExit('REFUSED: scans were supplied but every in-universe coin-hour has regime unknown - check the scan '
                         'symbol form and timestamps; an all-unknown regime is not a result')
    def dist(v):
        if not v: return {'n': 0}
        q = sorted(v)
        return {'n': len(q), 'min': q[0], 'p50': statistics.median(q), 'p90': q[min(len(q) - 1, int(0.9 * len(q)))], 'max': q[-1]}
    no_eligible = sorted(s for s in bar_syms if s not in snap_syms)
    side = {
        'design': {'snap_window_s': SNAP_WINDOW_S, 'bar_close_window_s': BAR_CLOSE_WINDOW_S, 'scan_window_s': SCAN_WINDOW_S,
                   'hs_min_n': HS_MIN_N, 'symbol_overlap_min_snapshots': SYMBOL_OVERLAP_MIN, 'from': t_from.isoformat(), 'to': t_to.isoformat()},
        'objects': {'snaps': so, 'bars': bo, 'scans': co},
        'input_counts': {k: v for k, v in counts.items() if k not in ('snaps_per_symbol', 'eligible_per_symbol', 'scan_symbols')},
        'symbol_overlap': round(overlap, 4),
        # WINDOWED: only scan rows inside a serving window (hour-900 s, hour] are read, so this is the share of bar
        # symbols labelled in at least one window - not the scans store's full coverage (study record section 1.3: 229 -> 218).
        'symbol_overlap_scans_windowed': round(scan_overlap, 4),
        'snapshots_per_coin': {'coins': len(counts['snaps_per_symbol']),
                               'min': min(counts['snaps_per_symbol'].values(), default=0),
                               'median': statistics.median(counts['snaps_per_symbol'].values()) if counts['snaps_per_symbol'] else 0,
                               'max': max(counts['snaps_per_symbol'].values(), default=0),
                               'label': 'all rows read, including invalid and stale; see eligible_snapshots_per_coin for rows that can serve'},
        'eligible_snapshots_per_coin': {'coins': len(counts['eligible_per_symbol']),
                                        'min': min(counts['eligible_per_symbol'].values(), default=0),
                                        'median': statistics.median(counts['eligible_per_symbol'].values()) if counts['eligible_per_symbol'] else 0,
                                        'max': max(counts['eligible_per_symbol'].values(), default=0)},
        'bar_symbols_with_no_eligible_snapshot': no_eligible,
        'serving_age_s': {'snapshot': dist(snap_age), 'scan_label': dist(scan_age)},
        'assumptions': {
            'close_as_mid': 'A substituted quote applies the half-spread around a 1-minute bar CLOSE, a last-trade price that sits '
                            'at the bid or the ask, not at mid; a substituted row carries up to one half-spread of side bias on top '
                            'of the spread model error. Substituted rows are flagged and the headline excludes them; never read one '
                            'as a measured book.',
            'coverage_gradient': 'Half-spread history is built only from hours inside [from, to], so each hour-of-week needs '
                                 f'{HS_MIN_N} earlier weeks before a fallback can be priced; the early weeks fall to unpriced, and '
                                 'because the study splits by day that gradient lands on the train split. per_month_real_share shows it.'},
        'coin_hours': c,
        # Langston (1(b) close): the all-unknown refusal is exact, so a 99%-unknown export passes; state the share outright
        'regime_unknown_share': round(c['regime_unknown'] / c['coin_hours_in_universe'], 4) if c['coin_hours_in_universe'] else None,
        'exclusion_lines': {'substituted_coin_hours': c['substituted'],
                            'unpriced_coin_hours': c['unpriced_no_close'] + c['unpriced_hs_population']},
        'half_spread_population': {'estimates': len(n_used), 'min_n': min(n_used, default=0),
                                   'median_n': statistics.median(n_used) if n_used else 0},
        'per_month_real_share': {k: {**v, 'real_share': round(v['real'] / v['in_universe'], 4) if v['in_universe'] else None}
                                 for k, v in sorted(month.items())},
        # Langston 1586439733205143574: a lost snapshot or scan row does not only add an unpriced hour; it can promote an
        # older in-window row (age rises, uncounted) or a calm-weighted substituted quote. Published per month and per
        # day, split by the coin-hour's |move| tertile (bar closes, which are proven complete), so the loss channels can be
        # compared between unproven and proven objects at day level. Cutpoints are per month; ties fall to the lower tertile.
        'loss_by_move_tertile': {**loss_table(cells), 'cutpoints': {k: (list(v) if v else None) for k, v in sorted(cuts.items())},
                                 'move': 'max close / min close - 1 over every bar beginning in [hour-1h, hour), from the filter hour-range file',
                                 'move_basis': move_basis},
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
    print(f"REGIME unknown share of in-universe coin-hours = {side['regime_unknown_share']} (state it in the PM run report)")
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
        def refuses(name, fn, needle):
            try:
                fn(); check(name, False, 'no refusal')
            except SystemExit as e:
                check(name, needle in str(e), str(e)[:90])
        # condition 1: the scans store in another symbol form refuses; scans all outside the window refuse
        refuses('a symbol-form mismatch in the scans store refuses',
                lambda: build([sp_], [bp_], [wcsv('badscans.csv', [dict(x, symbol=x['symbol'].replace('/', '')) for x in scans])], t_from, t_to),
                'in the scans')
        # ruling B: right form, partial coverage (scans label one of the bar coins) passes and records the windowed share
        # a third quoted coin (CCC, a copy of AAA's snapshots and bars) the scans never label: scans share 1 of 3 (< 0.5),
        # which the pre-ruling gate refused
        part = [x for x in scans if x['symbol'] == 'AAA/USD']
        sp3 = wcsv('snap3.csv', [dict(x, symbol='CCC/USD') for x in snaps if x['symbol'] == 'AAA/USD'])
        bp3 = wcsv('bar3.csv', [dict(x, symbol='CCC/USD') for x in bars if x['symbol'] == 'AAA/USD'])
        try:
            _, sidep = build([sp_, sp3], [bp_, bp3], [wcsv('partscans.csv', part)], t_from, t_to)
            check('scans in the right form covering fewer than half the bar coins pass, share recorded as windowed',
                  0 < sidep['symbol_overlap_scans_windowed'] < SYMBOL_OVERLAP_MIN, str(sidep['symbol_overlap_scans_windowed']))
        except SystemExit as e:
            check('scans in the right form covering fewer than half the bar coins pass, share recorded as windowed', False, str(e)[:90])
        old = [dict(x, captured_at=ts(iso(x['captured_at']) - dt.timedelta(seconds=SCAN_WINDOW_S))) for x in scans]
        refuses('scans supplied but every in-universe regime unknown refuses',
                lambda: build([sp_], [bp_], [wcsv('oldscans.csv', old)], t_from, t_to), 'regime unknown')
        refuses('scans supplied with the regime column empty on every row refuses (Langston 1(b))',
                lambda: build([sp_], [bp_], [wcsv('nullscans.csv', [dict(x, regime_label='') for x in scans])], t_from, t_to),
                'regime unknown')
        # a coverage shortfall (right form, few quoted coins) is named as coverage and lists the unquoted coins
        many = [dict(b_, symbol=f'Z{i}/USD') for i in range(3) for b_ in bars if b_['symbol'] == 'AAA/USD']
        refuses('a coverage shortfall refuses as coverage, naming the coins with no eligible snapshot',
                lambda: build([sp_], [bp_, wcsv('many.csv', many)], [cp_], t_from, t_to), 'COVERAGE shortfall')
        try:
            build([sp_], [bp_, wcsv('many.csv', many)], [cp_], t_from, t_to)
        except SystemExit as e:
            check('the coverage refusal carries the count and the names', '3 of 5' in str(e) and 'Z0/USD' in str(e), str(e)[:160])
        # condition 2: the same bar or scan restated with a different value refuses (never decided by file order)
        refuses('a bar in two files with a different close refuses',
                lambda: build([sp_], [bp_, wcsv('dupbar.csv', [dict(bars[0], close=9999.0)])], [cp_], t_from, t_to), 'different close')
        refuses('a scan in two files with a different regime refuses',
                lambda: build([sp_], [bp_], [cp_, wcsv('dupscan.csv', [dict(scans[0], regime_label='trending_up')])], t_from, t_to),
                'different regime')
        # condition 3: a coin whose only snapshots are an inverted book and a stale row has zero ELIGIBLE and is named
        cb = [dict(b, symbol='CCC/USD') for b in bars if b['symbol'] == 'AAA/USD']
        cs = [{'captured_at': ts(base + dt.timedelta(hours=5) - dt.timedelta(seconds=10)), 'symbol': 'CCC/USD', 'asset_class': ASSET, 'bid': 9.0, 'ask': 8.0},
              {'captured_at': ts(base + dt.timedelta(hours=6) - dt.timedelta(seconds=400)), 'symbol': 'CCC/USD', 'asset_class': ASSET, 'bid': 7.0, 'ask': 7.1}]
        _, side3 = build([sp_, wcsv('ccc.csv', cs)], [bp_, wcsv('cccbars.csv', cb)], [cp_], t_from, t_to)
        check('eligible snapshots are counted apart from rows read; a coin with none is listed by name',
              side3['bar_symbols_with_no_eligible_snapshot'] == ['CCC/USD'] and side3['eligible_snapshots_per_coin']['coins'] == 2
              and side3['snapshots_per_coin']['coins'] == 3 and side3['symbol_overlap'] < 1,
              f"no_eligible={side3['bar_symbols_with_no_eligible_snapshot']} overlap={side3['symbol_overlap']}")
        # condition 4: serving ages reported (snapshots 20 s before the hour, scans 60 s)
        ag = side['serving_age_s']
        check('the regime-unknown share is stated outright', side['regime_unknown_share'] == 0.0 and
              side3['regime_unknown_share'] is not None and side3['regime_unknown_share'] > 0, str(side3['regime_unknown_share']))
        check('serving age of the snapshot and the scan label is reported', ag['snapshot']['p50'] == 20 and ag['scan_label']['p50'] == 60
              and ag['snapshot']['n'] == side['coin_hours']['real'], json.dumps(ag))
        # conditions 5-6: the close-as-mid assumption and the coverage gradient are written in the sidecar
        check('the close-as-mid assumption and the coverage gradient are stated', 'close_as_mid' in side['assumptions']
              and 'coverage_gradient' in side['assumptions'])
        # per-month coverage reported; output is deterministic; output loads through the study script's own loader
        o1, s1 = os.path.join(tmp, 'q1.csv'), os.path.join(tmp, 'q1.json')
        o2, s2 = os.path.join(tmp, 'q2.csv'), os.path.join(tmp, 'q2.json')
        write(out, side, o1, s1); write(*build([sp_], [bp_], [cp_], t_from, t_to), o2, s2)
        check('deterministic: two runs give the same sha256', json.load(open(s1))['output']['sha256'] == json.load(open(s2))['output']['sha256'])
        lbt = json.load(open(s1))['loss_by_move_tertile']
        tot = sum(v['in_universe'] for k, v in lbt['per_month']['2026-06'].items() if k != 'all')
        check('loss-by-move table: tertile cells sum to the month, and the month equals per_month_real_share',
              tot == lbt['per_month']['2026-06']['all']['in_universe']
              == json.load(open(s1))['per_month_real_share']['2026-06']['in_universe'], str(tot))
        mv = {(base, 'X'): 0.001, (base, 'Y'): 0.002, (base, 'Z'): 0.010, (base, 'W'): 0.020}
        ct = move_cutpoints(mv, set(mv))['2026-06']
        lt = loss_table({('per_month', '2026-06', 't3_high'): {'in_universe': 4, 'real': 1, 'substituted': 2, 'unpriced': 1,
                         'regime_unknown': 1, 'snap_age': [10.0], 'scan_age': [60.0, 70.0, 80.0]}})['per_month']['2026-06']['t3_high']
        check('loss-by-move helpers: cutpoints at 1/3 and 2/3, tertile assignment, shares and ages',
              ct == (0.002, 0.010) and move_tertile(0.0015, ct) == 't1_low' and move_tertile(0.005, ct) == 't2_mid'
              and move_tertile(0.5, ct) == 't3_high' and move_tertile(None, ct) == 'no_move'
              and lt['substituted_share'] == 0.5 and lt['unpriced_share'] == 0.25 and lt['regime_unknown_share'] == 0.25
              and lt['scan_age_s_p50_p90'] == [70.0, 78.0], json.dumps([ct, lt]))
        rb = os.path.join(tmp, 'rb.csv'); open(rb, 'w', encoding='utf-8').write('interval_begin,symbol,close\n')
        with open(rb + '.hourrange.csv', 'w', newline='', encoding='utf-8') as f:
            f.write('symbol,hour_begin_epoch,min_close,max_close,bars\nAAA/USD,1781510400,2.0,5.0,4\n')
        mv, bs = load_hour_range([rb, bp_])
        hk = (dt.datetime(2026, 6, 15, 9, tzinfo=dt.timezone.utc), 'AAA/USD')
        check('hour range: move = max/min - 1 keyed to the hour that ends after the bars; a bar file with no range file is named',
              abs(mv.get(hk, -1) - 1.5) < 1e-12 and len(mv) == 1 and bs['rb.csv'].startswith('range')
              and bs[os.path.basename(bp_)].startswith('none'), json.dumps([[str(k) for k in mv], bs]))
        rb2 = os.path.join(tmp, 'rb2.csv'); open(rb2, 'w', encoding='utf-8').write('interval_begin,symbol,close\n')
        with open(rb2 + '.hourrange.csv', 'w', newline='', encoding='utf-8') as f:
            f.write('symbol,hour_begin_epoch,min_close,max_close,bars\nAAA/USD,1781510400,1.25,4.0,3\n')
        mv2, _ = load_hour_range([rb, rb2])
        check('hour range: one hour split across two bar objects merges (min of mins, max of maxes), never refuses',
              abs(mv2.get(hk, -1) - (5.0 / 1.25 - 1)) < 1e-12 and len(mv2) == 1, json.dumps({str(k): v for k, v in mv2.items()}))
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
        o3, s3 = os.path.join(tmp, 'q3.csv'), os.path.join(tmp, 'q3.json')
        write(out2, side2, o3, s3)
        q3 = mod.load_quotes(o3)
        v3 = [q3[(base + dt.timedelta(days=2, hours=9), 'BBB/USD')]] if (base + dt.timedelta(days=2, hours=9), 'BBB/USD') in q3 else []
        check('an unpriced row is written and loads with no price (it becomes a counted unknown outcome downstream)',
              json.load(open(s3))['exclusion_lines']['unpriced_coin_hours'] == 1 and len(v3) == 1
              and v3[0].get('bid') is None and v3[0].get('ask') is None, repr(v3)[:160])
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
