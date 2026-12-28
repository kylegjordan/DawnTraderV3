#!/usr/bin/env python3
"""R-OPENING-RANGE-DEJABREW-EDGE (row 19c, KD-237) - plan-P6 remainder: rung-2 / rung-3 pricing.

Design: step3_p6b_pricing_20261214/PRICING_NOTES.md r3 (77da67f1f), Langston PROCEED 1581835658492780696.
One process, no database, nothing written outside --out-dir. Prints the sha256 of every input and of this
script (and this script's git blob sha) before anything else. No return is narrated here: the summary holds
coverage, refusals, censuses and controls only; returns sit in p6b_trades.csv until P7's controls pass.

Section numbers in comments (Sx) are PRICING_NOTES sections.
"""
import argparse, csv, gzip, hashlib, os, statistics as st, sys
from array import array
from bisect import bisect_left, bisect_right
from collections import defaultdict, Counter
from datetime import datetime, timedelta, date, timezone

# ---- copied unchanged from scripts/analysis/kd179_bt1_wide_opening_range_backtest.py (blob 318c4e47...) ----
FEE_SIDE = {  # per side
    "xstock_spot_ohlc_1m": 0.0010,   # module_constants fee_model.spot_taker_fee xstock_spot (#1010)
    "crypto_spot_ohlc_1m": 0.0080,   # module_constants fee_model.spot_taker_fee crypto_spot
    "xstock_perp_ohlc_1m": 0.0005,   # Kraken Futures published default taker - external, NOT RE-READ
    "crypto_perp_ohlc_1m": 0.0005,   # same
}
EXCHANGE = {"xstock_spot_ohlc_1m": "kraken-equities", "xstock_perp_ohlc_1m": "kraken-futures",
            "crypto_perp_ohlc_1m": "kraken-futures", "crypto_spot_ohlc_1m": "kraken"}
GROUP = {"xstock_spot_ohlc_1m": "xStock spot", "xstock_perp_ohlc_1m": "xStock perp",
         "crypto_spot_ohlc_1m": "crypto spot", "crypto_perp_ohlc_1m": "crypto perp"}
GROUPS = ["xStock spot", "xStock perp", "crypto spot", "crypto perp"]
DST_END = date(2026, 11, 1)

def open_utc(d):
    return datetime(d.year, d.month, d.day, 13, 30) if d < DST_END else datetime(d.year, d.month, d.day, 14, 30)
# ---- end copy ----

# ---- offsets copied unchanged from step3_p4_20261213/p4_cover.py (S4) ----
OFFSET = {'crypto_spot_ticker_snap': 0, 'crypto_perp_ticker_snap': -10, 'xstock_spot_ticker_snap': 900}
XPERP = {'PF_AAPLXUSD': -50, 'PF_GOOGLXUSD': -20, 'PF_NVDAXUSD': -10, 'PF_QQQXUSD': -30, 'PF_SPYXUSD': -30,
         'PF_TSLAXUSD': -20}
XPERP_CLASS = -10
# ---- end copy ----

SNAP = {t: t.replace('_ohlc_1m', '_ticker_snap') for t in FEE_SIDE}
OHLC = {v: k for k, v in SNAP.items()}
BAND_RANK = {'hot': 0, 'source-count-matched': 1, 'unverified-legacy': 2, 'gate-deployed-unrecorded': 3}
LAG_P50 = 904_500_000      # S3 ASSUMED arm: per-date p50 first-arrival lag, microseconds
LAG_BOUND = 986_000_000    # S3 ASSUMED arm bound (Langston C-2)
RESID_GATE_BPS = 1.0       # S6
WIN_US = 10_000_000        # S4 step 2: [d, d + 10 s], both ends inclusive
MIN = 60_000_000
EPOCH = datetime(1970, 1, 1)

def dt_us(d):
    return (d - EPOCH) // timedelta(microseconds=1)

def us(s):
    """Epoch microseconds from 'YYYY-MM-DD[ T]HH:MM:SS[.f{1,}][Z|+00:00|+00]'. Anything else raises."""
    x = s.strip().replace('T', ' ')
    for suf in ('+00:00', '+00', 'Z'):
        if x.endswith(suf):
            x = x[:-len(suf)]
            break
    frac = '000000'
    if '.' in x:
        x, f = x.split('.', 1)
        if not f.isdigit():
            raise ValueError('bad timestamp %r' % s)
        frac = f[:6].ljust(6, '0')
    return dt_us(datetime.strptime(x, '%Y-%m-%d %H:%M:%S')) + int(frac)

def iso(u):
    return (EPOCH + timedelta(microseconds=u)).strftime('%Y-%m-%d %H:%M:%S.%f')

# ------------------------------------------------------------------------------------------ output helpers
LINES, MISMATCH = [], []
def P(*a):
    s = ' '.join(str(x) for x in a)
    print(s, flush=True)
    LINES.append(s)

def expect(name, exp, got):
    ok = exp == got
    P('EXPECT %s: %s | GOT %s%s' % (name, exp, got, '' if ok else '   <<< MISMATCH'))
    if not ok:
        MISMATCH.append(name)

def fatal(msg):
    P('FATAL:', msg)
    flush_summary()
    sys.exit(2)

OUT_DIR = '.'
def flush_summary():
    with open(os.path.join(OUT_DIR, 'p6b_summary.txt'), 'w', newline='\n') as f:
        f.write('\n'.join(LINES) + '\n')

def file_info(p):
    h, first = hashlib.sha256(), b''
    with open(p, 'rb') as f:
        for ch in iter(lambda: f.read(1 << 20), b''):
            if not first:
                first = ch[:65536]
            h.update(ch)
    info = 'sha256=%s bytes=%d' % (h.hexdigest(), os.path.getsize(p))
    if p.endswith('.gz'):
        hc, first = hashlib.sha256(), b''
        with gzip.open(p, 'rb') as f:
            for ch in iter(lambda: f.read(1 << 20), b''):
                if not first:
                    first = ch[:65536]
                hc.update(ch)
        info += ' content_sha256=%s' % hc.hexdigest()
    eol = 'CRLF' if b'\r\n' in first else ('LF' if b'\n' in first else 'none')
    return info + ' eol=%s' % eol

def pct(v, q):
    v = sorted(v)
    return v[min(len(v) - 1, int(q * (len(v) - 1) + 0.5))]

# ------------------------------------------------------------------------------------------ pipeline helpers
# Moved out of the pipeline unchanged (B: P7b import smoke, 19c-AMD-6). Each reads the module globals the
# pipeline in main() binds, exactly as before; walk19a reads none.
def keyset(path):
    with open(path, newline='') as f:
        return {(r['table'], r['symbol'], r['date']) for r in csv.DictReader(f)}

def walk19a(m, o):
    """kd179 walk, range check through b_gross, copied; adds the exit bar (exit_t) and the expiry note."""
    rec = {}
    rng = [o + timedelta(minutes=i) for i in range(15)]
    if not all(x in m for x in rng):
        return {'status': 'data_gap'}
    hi = max(m[x][1] for x in rng); lo = min(m[x][2] for x in rng)
    rec.update(hi=hi, lo=lo)
    ev = None
    for i in range(15, 60):
        t = o + timedelta(minutes=i)
        if t not in m: rec["status"] = "data_gap"; break
        c = m[t][3]
        if c > hi: ev = (t, 1); break
        if c < lo: ev = (t, -1); break
    if "status" in rec: return rec
    if not ev:
        rec["status"] = "no_event"; return rec
    t, side = ev
    entry_t = t + timedelta(minutes=1)
    a_bars = [entry_t + timedelta(minutes=i) for i in range(10)]
    if not all(x in m for x in a_bars):
        rec["status"] = "data_gap_after_event"; return rec
    entry = m[entry_t][0]
    exit_a = m[a_bars[-1]][3]
    rec.update(status="event", side=side, signal_t=t, entry=entry, entry_t=entry_t, a_exit_t=a_bars[-1])
    rec["a_gross"] = side * (exit_a - entry) / entry
    stop = lo if side == 1 else hi
    risk = side * (entry - stop)
    if risk <= 0:
        rec["b_status"] = "no_positive_risk"
    else:
        target = entry + side * risk
        last = o + timedelta(minutes=89)
        t2, out, both, lastc = entry_t, None, False, None
        while t2 <= last:
            if t2 in m:
                _, h, l, c = m[t2]
                hit_s = (l <= stop) if side == 1 else (h >= stop)
                hit_t = (h >= target) if side == 1 else (l <= target)
                if hit_s and hit_t: both = True
                if hit_s: out = ("stop", stop); break
                if hit_t: out = ("target", target); break
                lastc = c
            t2 += timedelta(minutes=1)
        exit_t, note = t2, ''
        if not out:
            out = ("expiry", m[last][3] if last in m else lastc)
            exit_t, note = last, ('' if last in m else 'expiry_last_bar_missing_used_lastc')
        rec["b_status"], px = out
        rec["b_both"] = both
        rec["b_gross"] = side * (px - entry) / entry
        rec.update(stop=stop, target=target, b_exit_t=exit_t, b_note=note)
    return rec

def read_rows(p):
    with open(p, newline='') as f:
        return list(csv.DictReader(f))

def interval(k, u):
    """index of the merged interval holding instant u, or None"""
    if k not in merged:
        return None
    starts, ends = merged[k]
    i = bisect_right(starts, u) - 1
    return i if i >= 0 and u < ends[i] else None

def band_of(k, lo, hi):
    b = [s[2] for s in spans.get(k, ()) if s[0] <= hi and s[1] > lo]
    return max(b, key=BAND_RANK.get) if b else ''

def lookup(k, d, off):
    """S4 steps 2-5 + S5 class. d = decision instant (content time, us); off = offset O (s)."""
    lo = d + off * 1_000_000
    hi = lo + WIN_US
    g = SNAP_GROUP[k[0]]
    L = {'d': iso(d), 'cap': '', 'px': '', 'status': '', 'band': band_of(k, lo, hi), 'wait_s': '',
         'class': '', 'class_sym': '', 'displaced': ''}
    zt, _zb, _zq, zs = Z.get(k, (array('q'), None, None, array('b')))
    j = bisect_left(zt, lo)
    L['displaced'] = 'Y' if j < len(zt) and zt[j] <= hi and not zs[j] else 'N'
    iv = interval(k, lo)
    if iv is None or interval(k, hi) != iv:
        L['status'] = 'outside_extraction'
        return L, None, None
    ts, bs, qs = S.get(k, (array('q'), array('d'), array('d')))
    i = bisect_left(ts, lo)
    if i < len(ts) and ts[i] <= hi:
        L.update(status='covered', cap=iso(ts[i]))
        return L, bs[i], qs[i]
    starts, ends = merged[k]
    nxt = ts[i] if i < len(ts) and ts[i] < ends[iv] else None
    prv = ts[i - 1] if i > 0 and ts[i - 1] >= starts[iv] else None
    L['status'] = 'uncovered'
    L['wait_s'] = '%.3f' % ((nxt - lo) / 1e6) if nxt is not None else 'no quote'
    if nxt is None or prv is None:
        L['class'] = L['class_sym'] = 'no quote'
    else:
        span = nxt - prv
        L['class'] = 'cadence' if span <= 2 * MED_G[g] else 'gap'
        ms = MED_S.get((g, k[1]))
        L['class_sym'] = 'no median' if ms is None else ('cadence' if span <= 2 * ms else 'gap')
    return L, None, None

def in_p4(k, u):
    if k not in p4m:
        return False
    starts, ends = p4m[k]
    i = bisect_right(starts, u) - 1
    return i >= 0 and u < ends[i]

def p4_rule(k, ds, d, off):
    # p4_cover.py: first zero-side-passing quote at or after lo in that day's P4 extraction; covered if <= lo+10 s.
    # Only rows inside the P4 spans count, so rows P6 added cannot move a P4 verdict.
    zt = Z.get(k, (array('q'),))[0]
    lo = d + off * 1_000_000
    j = bisect_left(zt, lo)
    while j < len(zt) and iso(zt[j])[:10] == ds and not in_p4(k, zt[j]):
        j += 1
    nxt = zt[j] if j < len(zt) and iso(zt[j])[:10] == ds else None
    if nxt is None:
        return 'N', 'no quote'
    return ('Y' if nxt <= lo + WIN_US else 'N'), '%.3f' % ((nxt - lo) / 1e6)

def asof(sym, bar_us, D):
    best = None
    for seq, x in revs.get((sym, bar_us), {}).items():
        if x[0] <= D and (best is None or seq > best[0]):
            best = (seq, x)
    return best[1][1:] if best else None

def final_rev(sym, bar_us):
    v = revs.get((sym, bar_us))
    return v[max(v)][1:] if v else None

def avail_walk(t, t_in, E, Dfun, barfun):
    """S3 availability B: bars k with label(k) >= t_in, k <= o+89; one test per bar at D(k) <= E, on bar k as
    barfun reads it at D(k); exit = the hit with the smallest D (ties: lower k); else expiry at E.
    Returns (status, k or None, d_us, both, nonmono, tested_keys) or (refusal, ...)."""
    w, o = t['w'], t['o']
    k = EPOCH + timedelta(microseconds=-(-t_in // MIN) * MIN)   # first minute label >= t_in
    last = o + timedelta(minutes=89)
    hits, prevD, nonmono, tested = [], None, 0, []
    while k <= last:
        D = Dfun(k)
        if D is None:
            # D(k) is a visible_by of bar k+1, which cannot precede k+1's close = label(k) + 120 s. When that is
            # already past E the bar is unreachable by construction; otherwise the walk cannot be decided.
            if dt_us(k) + 2 * MIN > E:
                k += timedelta(minutes=1)
                continue
            return ('no_revision_walk', None, None, False, nonmono, tested)
        if prevD is not None and D < prevD:
            nonmono += 1
        prevD = D
        if D <= E:
            v = barfun(k, D)
            if v == 'refuse':
                return ('no_revision_walk', None, None, False, nonmono, tested)
            if v is not None:
                tested.append((k, D))
                hit_s, hit_t = v[2] <= w['stop'], v[1] >= w['target']
                if hit_s or hit_t:
                    hits.append((D, k, 'stop' if hit_s else 'target', hit_s and hit_t))
        k += timedelta(minutes=1)
    if hits:
        D, k, s, both = min(hits)
        return (s, k, D, both, nonmono, tested)
    return ('expiry', None, E, False, nonmono, tested)

def make_row(t, variant, arm, off, rkind, legs, b_status_v, b_exit_bar, b_note, refused=''):
    k = (t['snap'], t['sym'])
    rv = resid[k][0 if rkind == 'class' else 1]
    gate = 'fail' if rv > RESID_GATE_BPS else 'pass'
    row = {'group': t['group'], 'tbl': t['tbl'], 'sym': t['sym'], 'date': t['date'], 'signal_t': t['c']['signal_t'],
           'bar_basis': t['r']['basis'], 'variant': variant, 'arm': arm, 'offset_s': off, 'resid_bps': rv,
           'resid_kind': rkind, 'resid_gate': gate, 'b_status_19a': t['w']['b_status'], 'b_status_v': b_status_v,
           'b_exit_bar': b_exit_bar, 'b_exit_note': b_note, 'refused_reason': refused}
    px = {}
    for leg in ('entry', 'a', 'b'):
        if leg in legs:
            L, bid, ask = lookup(k, legs[leg], off)
            px[leg] = (L['status'] == 'covered', bid, ask)
        else:
            L = {x: '' for x in ('d', 'cap', 'px', 'status', 'band', 'wait_s', 'class', 'class_sym', 'displaced')}
            L['status'] = 'not_priced'
            px[leg] = (False, None, None)
        if px[leg][0]:
            L['px'] = repr(px[leg][2] if leg == 'entry' else px[leg][1])   # entry at the ask, exits at the bid
        for x, v in L.items():
            row['%s_%s' % (leg, x)] = v
    fee = FEE_SIDE[t['tbl']]
    for leg in ('a', 'b'):
        bands = [row['entry_band'], row['%s_band' % leg]]
        bands = [b for b in bands if b]
        row['band_%s' % leg] = max(bands, key=BAND_RANK.get) if bands else ''
        ok = px['entry'][0] and px[leg][0] and gate == 'pass' and not refused
        row['%s_covered' % leg] = 'Y' if ok else 'N'
        if ok:
            r2 = px[leg][1] / px['entry'][2] - 1
            row['%s_rung2' % leg] = repr(r2)
            row['%s_rung3' % leg] = repr(r2 - 2 * fee)
            row['%s_breakeven_fee' % leg] = repr(r2 / 2)
        else:
            row['%s_rung2' % leg] = row['%s_rung3' % leg] = row['%s_breakeven_fee' % leg] = ''
    row['rung3_label'] = 'PROVISIONAL' if t['tbl'] in ('xstock_perp_ohlc_1m', 'crypto_perp_ohlc_1m') else ''
    rows.append(row)


def main(argv=None):
    """The P6b run, unchanged: every name it binds stays a module global, so the helpers above see them."""
    global D, Da, Dm, E, FIELDS, FIRST_VIS, L, MED_G, MED_S, OUT_DIR, S, SNAP_GROUP, Z, _, _b, _c, _q, _s, a, add
    global ap, ar, arm, arms, as_, ass, b, bX, band, bars, basis_disagree, bps_mid, bs, c, c1_bad, c2_bad, cap
    global cells, ck, cls, conflicts, cov, cv, d, diff, ds, dupes, e, exp_0, exp_le5, f, fb, first, fld
    global foreign_exchange, fr, g, gaps_g, gaps_s, got_cv, got_gp, gp, h, hdr, hi, hi_a, hi_x, hk, i, j, k, key, kk
    global l, lab, lag, lastk, lc, lc_tot, le5, leg, legs, legs_out, lg, line, lo, lo_a, m, me, meas, merged, n
    global n_rows, need_bars, need_by_tbl, nm, none, notes, o, obj_basis, objs, off, out, outside, p, p4_need
    global p4_obj, p4_uncovered, p4k, p4m, p6_missing, p6_obj, pair, path, prev_i, q, r, raw, rd, reach, rej_empty
    global rej_zero, rej_zero_rows, res, resf, resid, rev_conf, rev_dup, rev_rej, rev_rows, revs, rkind, rng, row
    global rows, rr, s, seq, sig_a, sig_of, sig_off, skipped, spans, st_count, strict, sts, sym, t, t_in, tb, trades
    global ts, u, unreach, unsorted, v, variants, vname, w, w4, walk, warm, worst, wr, x, xc_cov, xc_di, xc_gap
    global xc_ngap, xs
    ap = argparse.ArgumentParser()
    for k in ('rerun2', 'cover989', 'p4-keys', 'hot-keys', 'p4-need', 'p4-objects', 'p6-keys', 'p6-objects', 'resid',
              'revisions', 'warm-dates', 'quotes', 'out-dir'):
        ap.add_argument('--' + k, required=True)
    ap.add_argument('--bars', nargs='+', required=True,
                    help='archive_bars.csv, p2b_gap_bars.csv, then the four live pulls (P2 s5a order; first row wins)')
    a = ap.parse_args(argv)
    OUT_DIR = a.out_dir
    os.makedirs(OUT_DIR, exist_ok=True)

    # ------------------------------------------------------------------------------------------ S9 provenance
    me = open(os.path.abspath(__file__), 'rb').read()
    P('== provenance ==')
    P('script', os.path.abspath(__file__), 'sha256=%s git_blob=%s bytes=%d' % (
        hashlib.sha256(me).hexdigest(), hashlib.sha1(b'blob %d\0' % len(me) + me).hexdigest(), len(me)))
    P('utc_start', datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'python', sys.version.split()[0])
    for k in ('rerun2', 'cover989', 'p4_keys', 'hot_keys', 'p4_need', 'p4_objects', 'p6_keys', 'p6_objects', 'resid',
              'revisions', 'warm_dates', 'quotes'):
        P('input', k, getattr(a, k), file_info(getattr(a, k)))
    for i, p in enumerate(a.bars):
        P('input bars[%d]' % i, p, file_info(p))

    # ------------------------------------------------------------------------------------------ S0 population
    P('\n== S0 population ==')
    rr = {}
    with open(a.rerun2, newline='') as f:
        for r in csv.DictReader(f):
            rr[(r['tbl'], r['sym'], r['date'])] = r
    with open(a.cover989, newline='') as f:
        cov = list(csv.DictReader(f))
    expect('cover989 rows', 989, len(cov))
    expect('cover989 groups', {'xStock spot': 444, 'xStock perp': 371, 'crypto spot': 128, 'crypto perp': 46},
           dict(Counter(r['group'] for r in cov)))
    trades = []
    for c in cov:
        k = (OHLC[c['tbl']], c['sym'], c['date'])
        r = rr.get(k)
        if r is None:
            fatal('cover989 key not in rerun2: %s' % (k,))
        if (r['status'], r['side'], r['signal_t'], r['group']) != ('event', '1', c['signal_t'], c['group']):
            fatal('cover989/rerun2 disagree at %s: %s' % (k, (r['status'], r['side'], r['signal_t'], r['group'])))
        trades.append({'c': c, 'r': r, 'tbl': k[0], 'snap': c['tbl'], 'sym': c['sym'], 'date': c['date'],
                       'd0': datetime.strptime(c['date'], '%Y-%m-%d').date(), 'group': c['group'],
                       'L': datetime.strptime(c['signal_t'], '%Y-%m-%d %H:%M:%S')})
    expect('bar basis (bar-side, 19a)', {'source-count-matched': 830, 'live-table': 159},
           dict(Counter(t['r']['basis'] for t in trades)))

    p4k, hk = keyset(a.p4_keys), keyset(a.hot_keys)
    ck = {(t['snap'], t['sym'], t['date']) for t in trades}
    expect('p4_keys', 867, len(p4k))
    expect('hot_keys', 122, len(hk))
    if p4k & hk or (p4k | hk) != ck or len(ck) != 989:
        fatal('key split: p4&hot=%d, p4|hot==cover989 keys: %s, distinct keys %d' % (len(p4k & hk), (p4k | hk) == ck,
                                                                                  len(ck)))
    P('key split: 867 archive + 122 hot = 989, disjoint, equal to the cover989 keys')

    # ------------------------------------------------------------------------------------------ S2 bars + re-walk
    P('\n== S2 bars (kd179 loader, filtered to the 989 keys after its exchange check) ==')
    need_bars = {(t['tbl'], t['sym'], t['d0']) for t in trades}
    bars = defaultdict(dict)  # (tbl, sym, date) -> {minute: (o,h,l,c)}
    foreign_exchange, conflicts, dupes, skipped = Counter(), 0, 0, 0
    for path in a.bars:
        with open(path) as f:
            for r in csv.DictReader(f):
                if r["exchange"] != EXCHANGE[r["tbl"]]:
                    foreign_exchange[(r["tbl"], r["exchange"], r["symbol"])] += 1; continue
                t = datetime.strptime(r["interval_begin"].replace("T", " ")[:19], "%Y-%m-%d %H:%M:%S")
                if (r["tbl"], r["symbol"], t.date()) not in need_bars:
                    skipped += 1; continue
                v = tuple(float(r[k]) for k in ("open", "high", "low", "close"))
                m = bars[(r["tbl"], r["symbol"], t.date())]
                if t in m:
                    dupes += 1
                    if m[t] != v: conflicts += 1
                    continue
                m[t] = v
    P('rows dropped for an unexpected exchange:', dict(foreign_exchange) or 0)
    P('rows outside the 989 keys (not loaded):', skipped)
    P('duplicate minutes across inputs WITHIN THE 989 KEYS ONLY: %d (differing values: %d); first copy kept' % (
        dupes, conflicts))


    P('\n== S2 controls (both must pass before anything is priced) ==')
    c1_bad = []
    for t in trades:
        m = bars.get((t['tbl'], t['sym'], t['d0']), {})
        t['o'] = open_utc(t['d0'])
        w = walk19a(m, t['o'])
        t['w'], t['m'] = w, m
        if w.get('status') != 'event' or w.get('side') != 1:
            c1_bad.append((t['tbl'], t['sym'], t['date'], 'status/side', w.get('status'), w.get('side')))
            continue
        for fld in ('signal_t', 'entry', 'hi', 'lo', 'a_gross', 'b_status', 'b_gross'):
            if str(w.get(fld)) != t['r'][fld]:
                c1_bad.append((t['tbl'], t['sym'], t['date'], fld, str(w.get(fld)), t['r'][fld]))
    for b in c1_bad[:50]:
        P('  CONTROL-1 MISMATCH', b)
    expect('control 1 (re-walk reproduces rerun2 signal_t, entry, hi, lo, a_gross, b_status, b_gross; string-equal)',
           0, len(c1_bad))
    if c1_bad:
        fatal('control 1 failed')

    c2_bad, st_count = [], Counter()
    for t in trades:
        w = t['w']
        st_count[w['b_status']] += 1
        if w['b_status'] not in ('stop', 'target'):
            continue
        x, n = w['entry_t'], 0
        while x < w['b_exit_t']:
            if x in t['m']:
                _, h, l, _c = t['m'][x]
                if l <= w['stop'] or h >= w['target']:
                    n += 1
            x += timedelta(minutes=1)
        if n:
            c2_bad.append((t['tbl'], t['sym'], t['date'], n))
    if set(st_count) - {'stop', 'target', 'expiry'}:
        fatal('unexpected 19a b_status %s' % dict(st_count))
    expect('19a b_status over the 989', {'stop': 199, 'target': 200, 'expiry': 590}, dict(st_count))
    for b in c2_bad[:50]:
        P('  CONTROL-2 MISMATCH (crossing bars before the recorded exit bar)', b)
    expect('control 2 (stop/target trades: crossing bars in [entry bar, exit bar))', 0, len(c2_bad))
    if c2_bad:
        fatal('control 2 failed')
    notes = Counter(t['w']['b_note'] for t in trades if t['w']['b_note'])
    P('expiry trades whose o+89 bar is missing (19a priced lastc):', dict(notes) or 0)
    P('exit-bar offset (exit bar - entry bar, minutes) per group x b_status:')
    for g in GROUPS:
        for s in ('stop', 'target', 'expiry'):
            v = [(t['w']['b_exit_t'] - t['w']['entry_t']) // timedelta(minutes=1) for t in trades
                 if t['group'] == g and t['w']['b_status'] == s]
            if v:
                P('  %-12s %-6s n=%d min=%d p25=%d median=%s p75=%d max=%d | %s' % (
                    g, s, len(v), min(v), pct(v, .25), st.median(v), pct(v, .75), max(v),
                    ' '.join('%d:%d' % kv for kv in sorted(Counter(v).items()))))

    # ------------------------------------------------------------------------------------------ S4 extraction spans
    P('\n== S4 extraction spans (reconstructed from the P4 and P6 records) ==')
    p4_need, p4_obj, p6_obj = read_rows(a.p4_need), read_rows(a.p4_objects), read_rows(a.p6_objects)
    obj_basis = {}
    for r in p4_obj + p6_obj:
        if r['completeness_basis'] not in BAND_RANK:
            fatal('unknown completeness_basis %r on %s %s' % (r['completeness_basis'], r['table'], r['label']))
        k = (r['table'], r['label'])
        if k in obj_basis and obj_basis[k] != r['completeness_basis']:
            fatal('object %s carries two bases' % (k,))
        obj_basis[k] = r['completeness_basis']
    need_by_tbl = defaultdict(list)
    basis_disagree = 0
    for r in p4_need:
        need_by_tbl[r['table']].append(r)
        if obj_basis.get((r['table'], r['label'])) != r['completeness_basis']:
            basis_disagree += 1
    P('p4_need rows whose completeness_basis differs from p4_objects/p6_objects (band source = the objects):',
      basis_disagree)

    spans = defaultdict(list)   # (table, sym) -> [(lo, hi_exclusive, band, source)]
    sig_of = {(t['snap'], t['sym'], t['date']): t['L'] for t in trades}
    p4_uncovered = []
    for (tb, sym, ds) in sorted(p4k):
        D = datetime.strptime(ds, '%Y-%m-%d')
        s = sig_of[(tb, sym, ds)]
        objs = [r for r in need_by_tbl[tb] if r['from'] <= ds <= r['to']]
        if not objs:
            p4_uncovered.append((tb, sym, ds)); continue
        band = max((obj_basis[(tb, r['label'])] for r in objs), key=BAND_RANK.get)
        lo = max(D + timedelta(hours=13, minutes=30), s - timedelta(seconds=120))
        hi_x = min(dt_us(D + timedelta(hours=16)), dt_us(s + timedelta(seconds=6000)) + 1)   # exclusive
        spans[(tb, sym)].append((dt_us(lo), hi_x, band, 'p4-archive'))
    for (tb, sym, ds) in sorted(hk):
        D = datetime.strptime(ds, '%Y-%m-%d')
        spans[(tb, sym)].append((dt_us(D + timedelta(hours=13, minutes=30)), dt_us(D + timedelta(hours=16)), 'hot',
                                 'p4-hot'))
    p6_missing = 0
    for r in read_rows(a.p6_keys):
        if r['source'] == 'hot':
            band = 'hot'
        else:
            band = obj_basis.get((r['table'], r['label']))
            if band is None:
                p6_missing += 1; continue
        spans[(r['table'], r['symbol'])].append((us(r['win_from']), us(r['win_to']) + 1_000_000, band,
                                                 'p6-' + r['source']))
    expect('p4 archive keys with no covering p4_need object', 0, len(p4_uncovered))
    expect('p6 archive keys whose object is not in p6_objects', 0, p6_missing)
    merged = {}
    for k, v in spans.items():
        v.sort()
        out = []
        for lo, hi, _b, _s in v:
            if out and lo <= out[-1][1]:
                out[-1][1] = max(out[-1][1], hi)
            else:
                out.append([lo, hi])
        merged[k] = ([x[0] for x in out], [x[1] for x in out])
    p4m = {}
    for k, v in spans.items():
        w4 = sorted((lo, hi) for lo, hi, _b, src in v if src.startswith('p4-'))
        out = []
        for lo, hi in w4:
            if out and lo <= out[-1][1]:
                out[-1][1] = max(out[-1][1], hi)
            else:
                out.append([lo, hi])
        p4m[k] = ([x[0] for x in out], [x[1] for x in out])
    P('products with spans:', len(spans), '| spans:', sum(len(v) for v in spans.values()),
      '| merged intervals:', sum(len(v[0]) for v in merged.values()))



    # ------------------------------------------------------------------------------------------ S4 quotes
    P('\n== S4 quotes (merged file; candidate = bid > 0 AND ask > 0 AND bid < ask) ==')
    SNAP_GROUP = {SNAP[t]: GROUP[t] for t in GROUP}
    raw = defaultdict(list)            # (table, sym) -> [(t, bid, ask, strict)] zero-side-passing rows
    outside = Counter()
    rej_empty, rej_zero, rej_zero_rows = Counter(), Counter(), []
    lc = defaultdict(lambda: [0, 0, 0.0, '', 0.0])   # (group, sym) -> [locked, crossed, worst_bps_mid, at, worst_bps_ask]
    n_rows = 0
    with gzip.open(a.quotes, 'rt', newline='') as f:
        rd = csv.reader(f)
        hdr = next(rd)
        if hdr[:7] != ['table', 'label', 'exchange', 'symbol', 'captured_at', 'bid', 'ask']:
            fatal('merged quote header %s' % hdr)
        for row in rd:
            n_rows += 1
            tb, sym, cap, bs, as_ = row[0], row[3], row[4], row[5], row[6]
            u = us(cap)
            g = SNAP_GROUP[tb]
            if interval((tb, sym), u) is None:
                outside[g] += 1
            if bs == '' or as_ == '':
                rej_empty[g] += 1; continue
            b, q = float(bs), float(as_)
            if not (b > 0 and q > 0):
                rej_zero[g] += 1
                rej_zero_rows.append((tb, sym, cap, bs, as_)); continue
            strict = b < q
            if not strict:
                e = lc[(g, sym)]
                e[0 if b == q else 1] += 1
                bps_mid = (b - q) / ((b + q) / 2) * 1e4
                if bps_mid > e[2]:
                    e[2], e[3], e[4] = bps_mid, cap, (b - q) / q * 1e4
            raw[(tb, sym)].append((u, b, q, strict))
    P('merged rows read:', n_rows)
    expect('merged rows (P6 receipt)', 2320283, n_rows)
    expect('quote rows outside the reconstructed extraction spans', 0, sum(outside.values()))
    if outside:
        P('  outside by group:', dict(outside))
    P('zero-side rejects per group (empty side):', dict(rej_empty) or 0)
    P('zero-side rejects per group (a side <= 0):', dict(rej_zero) or 0)
    for x in rej_zero_rows[:10]:
        P('  zero-side row', x)
    expect('zero-side rows (Langston census: PF_AAPLXUSD 2026-05-20 13:51:19.171Z)', 1,
           sum(rej_zero.values()) + sum(rej_empty.values()))
    P('locked / crossed (bid >= ask) per group and symbol:')
    lc_tot = Counter()
    worst = (0.0, '', '', 0.0)
    for (g, sym), e in sorted(lc.items()):
        P('  %-12s %-12s locked=%d crossed=%d worst_bps(mid)=%.2f worst_bps(ask)=%.2f at %s' % (
            g, sym, e[0], e[1], e[2], e[4], e[3]))
        lc_tot[g + ' locked'] += e[0]; lc_tot[g + ' crossed'] += e[1]
        if e[2] > worst[0]:
            worst = (e[2], sym, e[3], e[4])
    expect('locked/crossed rows', {'xStock spot locked': 534, 'xStock spot crossed': 483}, dict(lc_tot))
    P('worst locked/crossed: %s %s %.2f bps (mid) / %.2f bps (ask); Langston census: TSLA/USD 2026-06-11 '
      '14:05:17.806Z 8.83 bps' % (worst[1], worst[2], worst[0], worst[3]))

    Z, S = {}, {}   # zero-side-passing and strict-candidate arrays per (table, sym)
    unsorted = 0
    for k, v in raw.items():
        if any(v[i][0] >= v[i + 1][0] for i in range(len(v) - 1)):
            unsorted += 1
            v.sort()
        Z[k] = (array('q', (x[0] for x in v)), array('d', (x[1] for x in v)), array('d', (x[2] for x in v)),
                array('b', (1 if x[3] else 0 for x in v)))
        w = [x for x in v if x[3]]
        S[k] = (array('q', (x[0] for x in w)), array('d', (x[1] for x in w)), array('d', (x[2] for x in w)))
    raw.clear()
    P('products whose rows were not strictly time-ordered in the file (re-sorted):', unsorted)

    # S5: the gap census is taken AFTER both S4 step-1 filters (bid > 0 AND ask > 0 AND bid < ask) - the same
    # candidates the fills draw from - and only between consecutive candidates inside one extracted interval.
    gaps_g, gaps_s = defaultdict(list), defaultdict(list)
    for k, (ts, _b, _q) in S.items():
        g = SNAP_GROUP[k[0]]
        prev_i = None
        for j in range(len(ts)):
            i = interval(k, ts[j])
            if j and i is not None and i == prev_i:
                d = ts[j] - ts[j - 1]
                gaps_g[g].append(d); gaps_s[(g, k[1])].append(d)
            prev_i = i
    MED_G = {g: st.median(v) for g, v in gaps_g.items()}
    MED_S = {k: st.median(v) for k, v in gaps_s.items()}
    P('median gap between consecutive candidates (s), group | per symbol:')
    for g in GROUPS:
        if g in MED_G:
            P('  %-12s group=%.3f n=%d | %s' % (g, MED_G[g] / 1e6, len(gaps_g[g]), ' '.join(
                '%s=%.3f' % (s, MED_S[(gg, s)] / 1e6) for (gg, s) in sorted(MED_S) if gg == g)))

    # ------------------------------------------------------------------------------------------ S6 residuals
    resid = {}
    with open(a.resid) as f:
        next(f)
        for line in f:
            p = [x.strip() for x in line.split(' | ')]
            if len(p) < 7:
                continue
            cls, sym = p[0].split()
            resid[(cls + '_ticker_snap', sym)] = (float(p[5].split()[0]), float(p[6].split()[0]))
    P('\n== S6 residual gate (> %.1f bps => uncovered) ==' % RESID_GATE_BPS)
    for k in sorted({(t['snap'], t['sym']) for t in trades}):
        if k not in resid:
            fatal('no residual for %s' % (k,))
        P('  %-26s %-12s resid@class=%.2f resid@ownfit=%.2f' % (k[0], k[1], resid[k][0], resid[k][1]))

    # ------------------------------------------------------------------------------------------ S4 leg lookup

    # ------------------------------------------------------------------------------------------ S4 P4 cross-check
    P('\n== P4 cross-check (p4_cover.py rule on the merged file: zero-side filter only, same-day list) ==')
    xc_cov, xc_gap, xc_ngap, xc_di = 0, 0, 0, 0
    for t in trades:
        c, k = t['c'], (t['snap'], t['sym'])
        d = dt_us(t['L']) + (0 if t['snap'] == 'xstock_spot_ticker_snap' else MIN)
        if iso(d)[:19] != c['decision_instant']:
            xc_di += 1
        arms = [(c['offset_s'], c['covered'], c['gap_s'])]
        if t['snap'] == 'xstock_perp_ticker_snap':
            arms.append((c['class_arm_offset_s'], c['class_arm_covered'], c['class_arm_gap_s']))
        for off, cv, gp in arms:
            got_cv, got_gp = p4_rule(k, t['date'], d, int(off))
            if got_cv != cv:
                xc_cov += 1
                if xc_cov <= 10:
                    P('  cross-check covered mismatch', t['snap'], t['sym'], t['date'], off, 'cover989', cv, gp, 'got',
                      got_cv, got_gp)
            elif cv == 'Y' and got_gp != gp:
                xc_gap += 1
            elif cv == 'N' and got_gp != gp:
                xc_ngap += 1
    expect('cross-check decision_instant mismatches', 0, xc_di)
    expect('cross-check covered-flag mismatches vs cover989', 0, xc_cov)
    expect('cross-check gap_s mismatches on covered legs', 0, xc_gap)
    P('cross-check gap_s differences on uncovered legs (P6 rows now in the file can sit after the window): %d'
      % xc_ngap)

    # ------------------------------------------------------------------------------------------ S3 revisions
    P('\n== S3 revisions (MEASURED arm) ==')
    warm = {x.strip() for x in open(a.warm_dates) if x.strip()}
    expect('warm dates', 29, len(warm))
    revs = defaultdict(dict)   # (sym, bar_us) -> {seq: (vis, o, h, l, c)}
    rev_rows, rev_rej, rev_dup, rev_conf = 0, 0, 0, 0
    with gzip.open(a.revisions, 'rt', newline='') as f:
        for r in csv.DictReader(f):
            rev_rows += 1
            if r['reject_reason'] not in ('', 'None'):
                rev_rej += 1; continue
            k = (r['symbol'], us(r['interval_begin']))
            seq = int(r['visible_seq'])
            v = (us(r['visible_by']), float(r['open']), float(r['high']), float(r['low']), float(r['close']))
            if seq in revs[k]:
                rev_dup += 1
                if revs[k][seq] != v:
                    rev_conf += 1
                continue
            revs[k][seq] = v
    P('revision rows %d, rejected %d, duplicate (symbol, bar, seq) %d (differing %d)' % (rev_rows, rev_rej, rev_dup,
                                                                                        rev_conf))
    FIRST_VIS = {k: min(x[0] for x in v.values()) for k, v in revs.items()}

    # ------------------------------------------------------------------------------------------ S3 availability walk

    # reach report (S3, Langston B-2 / C-2) over all 444 xStock spot longs
    P('\n== S3 reach (ASSUMED arm, all 444 xStock spot longs) ==')
    xs = [t for t in trades if t['group'] == 'xStock spot']
    sig_off = [(t['L'] - t['o']) // timedelta(minutes=1) for t in xs]
    P('signal offset (L - o): min=%d median=%s max=%d' % (min(sig_off), st.median(sig_off), max(sig_off)))
    P('19a b_status, these 444:', dict(Counter(t['w']['b_status'] for t in xs)))
    expect('19a b_status, xStock spot', {'expiry': 295, 'target': 78, 'stop': 71},
           dict(Counter(t['w']['b_status'] for t in xs)))
    for lag, nm, exp_le5, exp_0 in ((LAG_P50, 'p50 904.5 s', 19, 6), (LAG_BOUND, 'bound 986 s', 26, 9)):
        reach, walk, le5, none, unreach = [], [], 0, 0, Counter()
        for t in xs:
            o, L = t['o'], t['L']
            t_in = dt_us(L + timedelta(minutes=1)) + lag
            E = dt_us(o + timedelta(minutes=89)) + MIN
            first = -(-t_in // MIN) * MIN
            lastk = (E - lag) // MIN * MIN - MIN          # largest k with label(k+1) + lag <= E
            lastk = min(lastk, dt_us(o + timedelta(minutes=89)))
            n = max(0, (lastk - first) // MIN + 1)
            reach.append(n); walk.append(89 - (L - o) // timedelta(minutes=1))
            le5 += n <= 5; none += n == 0
            if not (first <= dt_us(t['w']['b_exit_t']) <= lastk):
                unreach[t['w']['b_status']] += 1
        P('%s: mean 19a walk %.1f bars, mean reachable %.1f; <=5 reachable %d; none %d; 19a exit bar unreachable by '
          '19a b_status %s' % (nm, st.mean(walk), st.mean(reach), le5, none, dict(unreach)))
        expect('reach %s <=5' % nm, exp_le5, le5)
        expect('reach %s none' % nm, exp_0, none)

    # ------------------------------------------------------------------------------------------ variant rows
    P('\n== pricing ==')
    FIELDS = ['group', 'tbl', 'sym', 'date', 'signal_t', 'bar_basis', 'variant', 'arm', 'offset_s', 'resid_bps',
              'resid_kind', 'resid_gate', 'b_status_19a', 'b_status_v', 'b_exit_bar', 'b_exit_note']
    for leg in ('entry', 'a', 'b'):
        FIELDS += ['%s_%s' % (leg, x) for x in ('d', 'cap', 'px', 'status', 'band', 'wait_s', 'class', 'class_sym',
                                                'displaced')]
    FIELDS += ['a_covered', 'b_covered', 'band_a', 'band_b', 'a_rung2', 'a_rung3', 'a_breakeven_fee', 'b_rung2',
               'b_rung3', 'b_breakeven_fee', 'rung3_label', 'refused_reason']

    rows = []
    meas = {'n': 0, 'refused': Counter(), 'asof_eq': 0, 'asof_diff': [], 'nonmono': 0, 'c6_bars_rev': 0,
            'c6_bars_final': 0, 'c6_tested': 0, 'c6_exit_moved': 0, 'status': Counter(), 'status19a': Counter(),
            'unreach': Counter()}
    ass = {nm: {'status': Counter(), 'unreach': Counter()} for nm in ('ASSUMED_p50', 'ASSUMED_986')}


    for t in trades:
        w, o, L, k = t['w'], t['o'], t['L'], (t['snap'], t['sym'])
        lab = lambda X: dt_us(X)
        bX = w['b_exit_t']
        if t['snap'] == 'xstock_perp_ticker_snap':
            arms = [('primary', XPERP[t['sym']], 'ownfit'), ('sens_m10', XPERP_CLASS, 'class')]
        else:
            arms = [('primary', OFFSET[t['snap']], 'ownfit')]
        variants = [('end', MIN)]
        if t['snap'] == 'xstock_spot_ticker_snap':
            variants = [('label', 0), ('end', MIN)]
        for vname, add in variants:
            for arm, off, rkind in arms:
                legs = {'entry': lab(L) + add, 'a': lab(L + timedelta(minutes=10)) + add, 'b': lab(bX) + add}
                make_row(t, vname, arm, off, rkind, legs, w['b_status'], str(bX), w['b_note'])
        if t['snap'] != 'xstock_spot_ticker_snap':
            continue
        off = OFFSET['xstock_spot_ticker_snap']
        E = dt_us(o + timedelta(minutes=89)) + MIN
        if t['date'] in warm:
            meas['n'] += 1
            sym = t['sym']
            t_in = FIRST_VIS.get((sym, lab(L + timedelta(minutes=1))))
            if t_in is None:
                meas['refused']['no_revision_entry'] += 1
                make_row(t, 'avail', 'MEASURED', off, 'ownfit', {}, '', '', '', 'no_revision_entry')
                continue
            # S3: signal, range high and range low re-read as-of t; compared with the final record
            rng = [asof(sym, lab(o + timedelta(minutes=i)), t_in) for i in range(15)]
            diff = None
            if any(x is None for x in rng):
                diff = 'range bar not visible as-of t'
            else:
                hi_a, lo_a = max(x[1] for x in rng), min(x[2] for x in rng)
                sig_a = None
                for i in range(15, 60):
                    x = asof(sym, lab(o + timedelta(minutes=i)), t_in)
                    if x is None:
                        break
                    if x[3] > hi_a or x[3] < lo_a:
                        sig_a = (o + timedelta(minutes=i), 1 if x[3] > hi_a else -1); break
                if (hi_a, lo_a) != (w['hi'], w['lo']):
                    diff = 'hi/lo %s/%s vs final %s/%s' % (hi_a, lo_a, w['hi'], w['lo'])
                elif sig_a != (L, 1):
                    diff = 'signal as-of %s vs final %s' % (sig_a, L)
            if diff:
                meas['asof_diff'].append((sym, t['date'], diff))
            else:
                meas['asof_eq'] += 1
            Dm = lambda kk: FIRST_VIS.get((sym, lab(kk + timedelta(minutes=1))))
            def bar_asof(kk, D):
                v = asof(sym, lab(kk), D)
                return 'refuse' if v is None else v
            res = avail_walk(t, t_in, E, Dm, bar_asof)
            resf = avail_walk(t, t_in, E, Dm, lambda kk, D: t['m'].get(kk))
            legs = {'entry': t_in, 'a': t_in + 600_000_000}
            if res[0] == 'no_revision_walk':
                meas['refused']['no_revision_walk'] += 1
                make_row(t, 'avail', 'MEASURED', off, 'ownfit', legs, 'no_revision_walk', '', '', '')
                continue
            meas['nonmono'] += res[4]
            meas['status'][res[0]] += 1
            meas['status19a'][w['b_status']] += 1
            for kk, D in res[5]:
                ar, fr, fb = asof(sym, lab(kk), D), final_rev(sym, lab(kk)), t['m'].get(kk)
                meas['c6_tested'] += 1
                meas['c6_bars_rev'] += ar != fr
                meas['c6_bars_final'] += fb is not None and ar != fb
            if (res[0], res[1]) != (resf[0], resf[1]):
                meas['c6_exit_moved'] += 1
            if w['b_status'] in ('stop', 'target') and not any(kk == w['b_exit_t'] for kk, _D in res[5]):
                meas['unreach'][w['b_status']] += 1
            legs['b'] = res[2]
            make_row(t, 'avail', 'MEASURED', off, 'ownfit', legs, res[0], str(res[1]) if res[1] else 'expiry@E',
                     'both' if res[3] else '')
        else:
            for lag, arm in ((LAG_P50, 'ASSUMED_p50'), (LAG_BOUND, 'ASSUMED_986')):
                t_in = lab(L + timedelta(minutes=1)) + lag
                Da = lambda kk, lag=lag: lab(kk + timedelta(minutes=1)) + lag
                res = avail_walk(t, t_in, E, Da, lambda kk, D: t['m'].get(kk))
                ass[arm]['status'][res[0]] += 1
                if w['b_status'] in ('stop', 'target') and not any(kk == w['b_exit_t'] for kk, _D in res[5]):
                    ass[arm]['unreach'][w['b_status']] += 1
                legs = {'entry': t_in, 'a': t_in + 600_000_000, 'b': res[2]}
                make_row(t, 'avail', arm, off, 'ownfit', legs, res[0], str(res[1]) if res[1] else 'expiry@E',
                         'both' if res[3] else '')

    P('\n== S3 MEASURED arm ==')
    expect('MEASURED longs (29 warm dates)', 105, meas['n'])
    P('refusals:', dict(meas['refused']) or 0)
    expect('as-of-t re-read of signal, hi, lo equal to final', 105, meas['asof_eq'])
    for x in meas['asof_diff'][:20]:
        P('  as-of differs', x)
    P('non-monotone D(k) steps in the walks:', meas['nonmono'])
    P('b_status (MEASURED walk):', dict(meas['status']), '| 19a for the same trades:', dict(meas['status19a']))
    P('19a stop/target exit bar not tested by the MEASURED walk:', dict(meas['unreach']) or 0)
    P('C-6: tested walk bars %d; as-of revision != final revision %d; as-of != final bar %d; trades whose exit would '
      'move on final bars %d' % (meas['c6_tested'], meas['c6_bars_rev'], meas['c6_bars_final'], meas['c6_exit_moved']))
    P('\n== S3 ASSUMED arm (339 longs) ==')
    for arm, v in ass.items():
        P('%s b_status: %s | 19a stop/target exit bar not tested: %s' % (arm, dict(v['status']),
                                                                          dict(v['unreach']) or 0))

    # ------------------------------------------------------------------------------------------ S8 summary
    P('\n== coverage (counts only; no returns) ==')
    expect('trade rows (989 x variants x arms)', 2587, len(rows))
    P('rows per group x variant x arm:', dict(Counter((r['group'], r['variant'], r['arm']) for r in rows)))
    legs_out = Counter(r[l + '_status'] for r in rows for l in ('entry', 'a', 'b'))
    P('leg statuses:', dict(legs_out))
    expect('legs outside extraction', 0, legs_out.get('outside_extraction', 0))
    expect('residual gate failures', 0, sum(1 for r in rows if r['resid_gate'] == 'fail'))
    P('group | variant | arm | pair | band | n | covered | uncovered: window / extraction / residual / refused / '
      'not_priced | leg class (group) cadence/gap/no quote | (symbol) | disagree | displaced legs')
    cells = defaultdict(lambda: Counter())
    for r in rows:
        for pair, leg in (('A', 'a'), ('B', 'b')):
            c = cells[(r['group'], r['variant'], r['arm'], pair, r['band_' + leg])]
            c['n'] += 1
            sts = [r['entry_status'], r[leg + '_status']]
            if r[pair.lower() + '_covered'] == 'Y':
                c['covered'] += 1
            elif r['refused_reason']:
                c['refused'] += 1
            elif r['resid_gate'] == 'fail':
                c['residual'] += 1
            elif 'not_priced' in sts:
                c['not_priced'] += 1
            elif 'outside_extraction' in sts:
                c['extraction'] += 1
            else:
                c['window'] += 1
            for lg in ('entry', leg):
                if r[lg + '_status'] == 'uncovered':
                    c['g_' + r[lg + '_class']] += 1
                    c['s_' + r[lg + '_class_sym']] += 1
                    c['disagree'] += r[lg + '_class'] != r[lg + '_class_sym']
                c['displaced'] += r[lg + '_displaced'] == 'Y'
    for key in sorted(cells, key=lambda x: (GROUPS.index(x[0]), x[1], x[2], x[3], BAND_RANK.get(x[4], 9))):
        c = cells[key]
        P('%s | %s | %s | %s | %s | %d | %d | %d / %d / %d / %d / %d | %d/%d/%d | %d/%d/%d | %d | %d' % (
            key + (c['n'], c['covered'], c['window'], c['extraction'], c['residual'], c['refused'], c['not_priced'],
                   c['g_cadence'], c['g_gap'], c['g_no quote'], c['s_cadence'], c['s_gap'], c['s_no quote'],
                   c['disagree'], c['displaced'])))
    P('displaced legs (first in-window quote under the zero-side filter alone was locked/crossed), all rows:',
      sum(1 for r in rows for l in ('entry', 'a', 'b') if r[l + '_displaced'] == 'Y'))

    with open(os.path.join(OUT_DIR, 'p6b_trades.csv'), 'w', newline='') as f:
        wr = csv.DictWriter(f, fieldnames=FIELDS, lineterminator='\n')
        wr.writeheader()
        for r in rows:
            wr.writerow(r)
    P('\nwrote', os.path.join(OUT_DIR, 'p6b_trades.csv'), file_info(os.path.join(OUT_DIR, 'p6b_trades.csv')))
    P('EXPECT mismatches: %d %s' % (len(MISMATCH), MISMATCH))
    P('utc_end', datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'))
    flush_summary()
    sys.exit(3 if MISMATCH else 0)


if __name__ == '__main__':
    main()
