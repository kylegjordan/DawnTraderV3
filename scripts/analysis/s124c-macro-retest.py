#!/usr/bin/env python3
"""S-124c-MACRO-RETEST — the value retest of the three crypto macro inputs (row 124c objective 8).

Registered design: `Claude Comms and Packages/Scope Files/B_NEWS_ALTDATA_LAYER_SCOPE.md` §3d and the study
record in `B_NEWS_ALTDATA_LAYER_PRE_AUDIT.md` §B5/§B6 (plan items P8-1 .. P8-5). This file implements that
design; where the record leaves a choice open, the choice is stated in a comment marked CHOICE and goes to the
reviewer with the script.

READ-ONLY, OUTSIDE THE APP. It never connects to a database or a store. It reads local extract files that are
produced separately, inside PM database windows (`dt-sql`, the archive read path), and it writes only its own
run index (a JSON file). No app code, no import from `server/`.

Inputs
  --macro FILE ...   macro_feed_archive rows, one file per warm object plus the database half. Formats: .jsonl,
                     .jsonl.gz, .csv (header). Columns used: captured_at, source, btc_dominance_pct,
                     mcap_momentum, funding_rate, fallback_active, snapshot (JSON with lastSuccessAt).
                     `modifier_value` may be present or absent (P8-1's pre-drop/post-drop control); it is never read.
                     Each extract file is NAMED by its archive object id (`data_archive_manifest`) or `db-<from>-<to>` for
                     the database half; the run index records that name as the object id, with the file's sha256.
                     Overlapping minutes across files must agree on every input, or the load refuses.
  --quotes FILE      one row per (hour_ts, symbol): hour_ts (UTC top of hour, ISO), symbol, bid, ask, regime,
                     substituted (1 = close +/- half-spread fallback, Langston B5 (ii)-(iii)), in_universe (1 = the
                     coin had a 1-minute bar in that hour). Built by a separate registered extract step.
Phases (run in order; each appends to the run index and refuses to run out of order)
  load      P8-1 + P8-2: parse every macro file (id + sha256), build the minute series, count stale minutes
            (lastSuccessAt more than 300 s behind captured_at), gaps, fallback minutes, nulls, per day; count
            quote coverage and substituted coin-hours. No feature is built against an outcome.
  sigma     P8-3: split days (50/25/25), sigma_d on TRAIN days only, feature-blind, and the minimum detectable
            gap, written before any tertile is scored.
  train     tertile bounds fitted on train hours and frozen; train-period looks (free inspection).
  validate  validation looks with the frozen bounds (once the frozen rule is committed).
  test      the final test, opened once; the three decision looks decide; all 144 looks logged.
  selftest  synthetic data only: proves the loader control, both study controls, a planted effect is retained,
            a null input is not, out-of-order phases refuse, and a second test opening refuses.
"""
import argparse, bisect, csv, datetime as dt, gzip, hashlib, io, json, math, os, random, statistics, sys

COLUMNS = ('btc_dominance_pct', 'mcap_momentum', 'funding_rate')   # as stored in macro_feed_archive (read + counted)
# Langston ruling C (1586432477331726347): the registered mcap input is replaced BEFORE any outcome is computed by the
# 60-minute change of the vendor total, total_t / total_(t-60 min) - 1, read from snapshot.totalMarketCapUsd. The stored
# column mcap_momentum is poll-over-poll (external-macro-feed.ts:430-432) and is exactly 0 on 89.2% of minutes. Both
# endpoints must pass the same freshness test as every other input; either missing => the hour is unknown and counted,
# never 0. The original definition stays in the study record; this is the only amendment (no third definition).
MCAP_WINDOW_S = 3600
INPUTS = ('btc_dominance_pct', 'mcap_change_60m', 'funding_rate')
# Langston ruling A(2)/B(2): the trading-universe sensitivity (coin-hours with a known regime label = coins the scanner
# labelled that hour) carries its own minimum population and REFUSES below it rather than publishing a thin arm.
SENS_MIN_DAYS = 20
SENS_MIN_COIN_HOURS = 2000
REGIMES = ('strong_bull_trend', 'bull_trend', 'ranging', 'bear_trend', 'strong_bear_trend')  # canonical-regime-strategy-map.ts:64-69
FEE_TAKER = 0.008          # per side, #1010 (conservative case)
HURDLE_PP = 0.20           # worthwhile gain, percentage points, frozen in scope §3d
DECISION_LEVEL = 1 - 0.05 / 3   # 98.3% (Bonferroni over the three decision looks)
DESCRIPTIVE_LEVEL = 0.95
STALE_S = 300
GAP_S = 90              # one missed 60 s poll
GAP_LONG_S = 300        # the definition B5 read 2 used (found 2 gaps)
PLACEBO_SHIFTS = 200
VISIBILITY_MARGIN_S = 1
MIN_REGIME_DAYS = 20
BOOT_N = 4000
SEED = 1240008

def iso(s):
    s = s.strip().replace(' ', 'T')
    if s.endswith('Z'): s = s[:-1] + '+00:00'
    if '+' not in s[10:] and '-' not in s[10:]: s += '+00:00'
    return dt.datetime.fromisoformat(s).astimezone(dt.timezone.utc)

def fnum(v):
    if v is None or v == '' or str(v).lower() == 'null': return None
    try:
        x = float(v)
        return x if math.isfinite(x) else None
    except ValueError:
        return None

# ───────────────────────────── loader (P8-1) ─────────────────────────────
def read_rows(path):
    raw = open(path, 'rb').read()
    sha = hashlib.sha256(raw).hexdigest()
    data = gzip.decompress(raw) if path.endswith('.gz') else raw
    text = data.decode('utf-8')
    rows = []
    if path.endswith('.csv'):
        rows = list(csv.DictReader(io.StringIO(text)))
    else:
        for n, line in enumerate(text.splitlines(), 1):
            if not line.strip(): continue
            rows.append(json.loads(line))
    cols = sorted(set().union(*(r.keys() for r in rows))) if rows else []
    return rows, sha, cols

def load_macro(paths):
    """One minute series, keyed by captured_at at full precision (the 1 s visibility margin is not eroded).
    A captured_at present in two files must carry the same input values; a disagreement is counted and refuses."""
    objects, series, dup, disagree = [], {}, 0, 0
    for p in paths:
        rows, sha, cols = read_rows(p)
        objects.append({'id': os.path.basename(p), 'sha256': sha, 'rows': len(rows), 'columns': cols,
                        'has_modifier_value': 'modifier_value' in cols})
        for r in rows:
            t = iso(str(r['captured_at']))
            snap = r.get('snapshot')
            if isinstance(snap, str) and snap.strip():
                try: snap = json.loads(snap)
                except json.JSONDecodeError: snap = None
            ls = snap.get('lastSuccessAt') if isinstance(snap, dict) else None
            lag = None
            if ls is not None:
                lst = dt.datetime.fromtimestamp(ls / 1000, dt.timezone.utc) if isinstance(ls, (int, float)) else iso(str(ls))
                lag = (t - lst).total_seconds()
            key = t
            vals = {k: fnum(r.get(k)) for k in COLUMNS}
            vals['total_mcap'] = fnum(snap.get('totalMarketCapUsd')) if isinstance(snap, dict) else None
            if key in series:
                dup += 1
                old = series[key]
                if any((old[k] is None) != (vals[k] is None) or (old[k] is not None and abs(old[k] - vals[k]) > 1e-9 * max(1.0, abs(old[k])))
                       for k in COLUMNS + ('total_mcap',)):
                    disagree += 1
                continue
            series[key] = {
                'source': r.get('source'),
                'fallback': str(r.get('fallback_active')).lower() in ('true', '1', 't'),
                'lag_s': lag,
                **vals,
            }
    if disagree:
        raise SystemExit(f'REFUSED: {disagree} minutes appear in two extract files with different input values')
    times = sorted(series)
    return objects, times, series, dup

def coverage(times, series):
    """P8-2: per day — minutes, stale (> 300 s or unknown lastSuccessAt), fallback, nulls, gaps.
    Gaps are counted twice: over GAP_S (90 s, one missed poll) and over GAP_LONG_S (300 s, B5 read 2's definition,
    which is also where feature_at refuses a row as too old)."""
    days = {}
    prev = None
    for t in times:
        d = t.date().isoformat(); s = series[t]
        c = days.setdefault(d, {'minutes': 0, 'stale': 0, 'lag_unknown': 0, 'fallback': 0, 'gaps_gt90s': 0,
                                'gaps_gt300s': 0, 'max_gap_s': 0,
                                **{f'null_{k}': 0 for k in COLUMNS + ('total_mcap',)},
                                'mcap_change_60m_known': 0, 'mcap_change_60m_exact_zero': 0})
        c['minutes'] += 1
        if s['lag_s'] is None: c['lag_unknown'] += 1
        elif s['lag_s'] > STALE_S: c['stale'] += 1
        if s['fallback']: c['fallback'] += 1
        for k in COLUMNS + ('total_mcap',):
            if s[k] is None: c[f'null_{k}'] += 1
        # Langston F1 (1586448153580675083): a vendor total frozen over the whole 60 min yields an exact 0 that is NOT
        # unknown - the old definition's 89.2% degeneracy was found after the fact; this is the instrument that finds it
        v, _ = mcap_change_at(times, series, t)
        if v is not None:
            c['mcap_change_60m_known'] += 1
            if v == 0: c['mcap_change_60m_exact_zero'] += 1
        if prev is not None:
            g = (t - prev).total_seconds()
            # Langston 1586460996313284771 finding 1: the day's largest gap, not the largest gap over 90 s (the warm
            # filter's twin is unconditional; on a store with clean proven days the old form gave a band of 0)
            c['max_gap_s'] = max(c['max_gap_s'], g)
            if g > GAP_S:
                c['gaps_gt90s'] += 1
            if g > GAP_LONG_S:
                c['gaps_gt300s'] += 1
        prev = t
    for c in days.values():
        c['mcap_change_60m_exact_zero_share'] = (round(c['mcap_change_60m_exact_zero'] / c['mcap_change_60m_known'], 6)
                                                 if c['mcap_change_60m_known'] else None)
    return days

def feature_at(times, series, t, k):
    """Latest row with captured_at <= t - margin. None (and why) when stale, null, or older than STALE_S."""
    i = bisect.bisect_right(times, t - dt.timedelta(seconds=VISIBILITY_MARGIN_S)) - 1
    if i < 0: return None, 'no_row'
    tr = times[i]; s = series[tr]
    if (t - tr).total_seconds() > STALE_S: return None, 'gap'
    if s['lag_s'] is None or s['lag_s'] > STALE_S: return None, 'stale'
    if s[k] is None: return None, 'null'
    return s[k], None

def mcap_change_at(times, series, t):
    """Ruling C: total_t / total_(t-60 min) - 1. Each endpoint is the latest row at or before its instant minus the
    visibility margin and must pass feature_at's own freshness test; a missing endpoint names which end failed."""
    now, why = feature_at(times, series, t, 'total_mcap')
    if now is None: return None, f'{why}_now'
    then, why = feature_at(times, series, t - dt.timedelta(seconds=MCAP_WINDOW_S), 'total_mcap')
    if then is None: return None, f'{why}_60m_ago'
    if then <= 0: return None, 'nonpositive_60m_ago'
    return now / then - 1, None

def feature_fn(times, series, k):
    if k == 'mcap_change_60m': return lambda t: mcap_change_at(times, series, t)
    return lambda t: feature_at(times, series, t, k)

# ───────────────────────────── outcomes ─────────────────────────────
def load_quotes(path):
    q = {}
    with open(path, newline='', encoding='utf-8') as f:
        for r in csv.DictReader(f):
            t = iso(r['hour_ts']).replace(minute=0, second=0, microsecond=0)
            q[(t, r['symbol'])] = {'bid': fnum(r['bid']), 'ask': fnum(r['ask']), 'regime': r.get('regime') or None,
                                   'sub': r.get('substituted') in ('1', 'true', 'True'),
                                   'univ': r.get('in_universe') in ('1', 'true', 'True')}
    return q

def net_ret(ask_in, bid_out, fee):
    return (bid_out * (1 - fee)) / (ask_in * (1 + fee)) - 1

def coin_hours(quotes, horizon_h, fee=FEE_TAKER):
    """Every in-universe coin-hour with a quote; outcome = net forward return or None (unknown, counted)."""
    out = []
    for (t, sym), v in quotes.items():
        if not v['univ']: continue
        fwd = quotes.get((t + dt.timedelta(hours=horizon_h), sym))
        ok = v['ask'] and fwd and fwd['bid'] and v['ask'] > 0 and fwd['bid'] > 0
        back = quotes.get((t - dt.timedelta(hours=24), sym))
        trail = None
        if back and back['bid'] and back['ask'] and v['bid'] and v['ask']:
            trail = ((v['bid'] + v['ask']) / 2) / ((back['bid'] + back['ask']) / 2) - 1
        out.append({'t': t, 'day': t.date().isoformat(), 'out_day': (t + dt.timedelta(hours=horizon_h)).date().isoformat(),
                    'sym': sym, 'regime': v['regime'],
                    'sub': bool(v['sub'] or (fwd and fwd['sub'])),
                    'ask': v['ask'], 'bid_out': fwd['bid'] if ok else None,
                    'y': net_ret(v['ask'], fwd['bid'], fee) if ok else None, 'trail': trail})
    out.sort(key=lambda r: (r['t'], r['sym']))
    return out

def split_days(days):
    days = sorted(days); n = len(days)
    a, b = n // 2, n // 2 + n // 4
    return {'train': days[:a], 'validation': days[a:b], 'test': days[b:]}

# ───────────────────────────── statistics ─────────────────────────────
def quantile(xs, p):
    xs = sorted(xs)
    if not xs: return None
    k = (len(xs) - 1) * p; f = math.floor(k); c = math.ceil(k)
    return xs[f] if f == c else xs[f] + (xs[c] - xs[f]) * (k - f)

def tertile(x, b):
    return None if x is None else (0 if x <= b[0] else (2 if x > b[1] else 1))

def per_day(rows, val):
    """day -> [sum, n] per tertile index (0 bottom, 2 top), for a coin-hour value function val(r) -> (tert, y)."""
    d = {}
    for r in rows:
        tv = val(r)
        if tv is None: continue
        tt, y = tv
        e = d.setdefault(r['day'], [[0.0, 0], [0.0, 0], [0.0, 0]])
        e[tt][0] += y; e[tt][1] += 1
    return d

def stat_spread(days_tab, keys):
    s = [[0.0, 0], [0.0, 0], [0.0, 0]]
    for k in keys:
        for i in range(3): s[i][0] += days_tab[k][i][0]; s[i][1] += days_tab[k][i][1]
    if s[0][1] == 0 or s[2][1] == 0: return None, None
    top = s[2][0] / s[2][1]; bot = s[0][0] / s[0][1]
    return (top - bot) * 100, top * 100

def block_boot(days_tab, level, block, seed, idx):
    """Day-block bootstrap (blocks of `block` consecutive days). idx 0 = spread pp, 1 = top-tertile net pp."""
    keys = sorted(days_tab)
    if not keys: return None
    est = stat_spread(days_tab, keys)[idx]
    if est is None: return None
    blocks = [keys[i:i + block] for i in range(0, len(keys), block)]
    rng = random.Random(seed); vals = []
    for _ in range(BOOT_N):
        pick = [k for _ in range(len(blocks)) for k in rng.choice(blocks)]
        v = stat_spread(days_tab, pick)[idx]
        if v is not None: vals.append(v)
    a = (1 - level) / 2
    return {'est': est, 'lo': quantile(vals, a), 'hi': quantile(vals, 1 - a), 'n_days': len(keys), 'level': level,
            'block_days': block, 'boot_n': len(vals)}

def fee_to_clear(rows_top):
    """Per-side fee at which the top tertile's mean net return reaches zero (bisection).
    Returns (fee, reason): fee None with reason 'no_rows' or 'gross_not_positive' (no fee level clears it)."""
    pairs = [(r['ask'], r['bid_out']) for r in rows_top if r['bid_out']]
    if not pairs: return None, 'no_rows'
    f = lambda fee: sum(net_ret(a, b, fee) for a, b in pairs) / len(pairs)
    if f(0.0) <= 0: return None, 'gross_not_positive'
    lo, hi = 0.0, 0.5
    for _ in range(60):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if f(mid) > 0 else (lo, mid)
    return lo, None

def ols(X, y):
    k = len(X[0]); A = [[0.0] * k for _ in range(k)]; b = [0.0] * k
    for xi, yi in zip(X, y):
        for i in range(k):
            b[i] += xi[i] * yi
            for j in range(k): A[i][j] += xi[i] * xi[j]
    for i in range(k): A[i][i] += 1e-9
    for i in range(k):  # Gauss-Jordan
        p = max(range(i, k), key=lambda r: abs(A[r][i])); A[i], A[p] = A[p], A[i]; b[i], b[p] = b[p], b[i]
        for r in range(k):
            if r != i and A[i][i]:
                m = A[r][i] / A[i][i]
                for c in range(i, k): A[r][c] -= m * A[i][c]
                b[r] -= m * b[i]
    return [b[i] / A[i][i] if A[i][i] else 0.0 for i in range(k)]

# ───────────────────────────── the study ─────────────────────────────
class Study:
    def __init__(self, times, series, quotes, splits, features=None):
        self.times, self.series, self.quotes, self.splits = times, series, quotes, splits
        self.features = features or {k: feature_fn(self.times, self.series, k) for k in INPUTS}
        self.rows = {h: coin_hours(quotes, h) for h in (24, 4)}
        self.split_of = {d: s for s, ds in splits.items() for d in ds}
        self._fcache = {}

    def feat(self, name, t):
        key = (name, t)
        if key not in self._fcache: self._fcache[key] = self.features[name](t)
        return self._fcache[key]

    def inside(self, r, split):
        """Both the coin-hour and its outcome instant fall in `split` (a later split's prices never grade it)."""
        return self.split_of.get(r['day']) == split and self.split_of.get(r['out_day']) == split

    def bounds(self, name):
        hours = sorted({r['t'] for r in self.rows[24] if self.split_of.get(r['day']) == 'train'})
        xs = [v for v, why in (self.feat(name, t) for t in hours) if v is not None]
        return [quantile(xs, 1 / 3), quantile(xs, 2 / 3)], len(xs)

    def table(self, name, b, h, split, regime=None, exclude_sub=False, scanned_only=False):
        excl = {'unknown_outcome': 0, 'split_tail': 0, 'substituted': 0}
        def val(r):
            if self.split_of.get(r['day']) != split: return None
            if regime is not None and r['regime'] != regime: return None
            if scanned_only and r['regime'] is None: return None
            if r['y'] is None: excl['unknown_outcome'] += 1; return None
            if self.split_of.get(r['out_day']) != split: excl['split_tail'] += 1; return None
            if exclude_sub and r['sub']: excl['substituted'] += 1; return None
            x, why = self.feat(name, r['t'])
            if x is None: excl[why] = excl.get(why, 0) + 1; return None
            return tertile(x, b), r['y']
        return per_day(self.rows[h], val), excl

    def look(self, name, b, h, split, leg, level, regime=None, exclude_sub=False, block=1, seed=SEED, scanned_only=False):
        tab, excl = self.table(name, b, h, split, regime, exclude_sub, scanned_only)
        res = block_boot(tab, level, block, seed, 0 if leg == 'spread' else 1)
        # ruling B(3): every look publishes its own coin-hour denominator, so a regime arm resting on few labelled
        # coins per day is visible beside the overall arm (MIN_REGIME_DAYS thin-flags on days only)
        n_ch = sum(c[1] for d in tab.values() for c in d)
        return {'input': name, 'horizon_h': h, 'split': split, 'leg': leg, 'regime': regime or 'overall',
                'exclude_substituted': exclude_sub, 'result': res, 'exclusions': excl, 'n_coin_hours': n_ch,
                'n_coin_hours_per_day': (n_ch / len(tab)) if tab else 0.0,
                'thin': bool(regime) and (res is None or res['n_days'] < MIN_REGIME_DAYS)}

    def sensitivity(self, name, b, primary, seed=SEED):
        """Ruling A(2), pre-registered in the study record before the warm download: the decision look (24 h, test,
        spread, block 1 and 2) re-run on coin-hours whose coin carried a regime label that hour (the scanner's trading
        universe). REFUSES below SENS_MIN_DAYS test days or SENS_MIN_COIN_HOURS coin-hours. Reading: 'consistent' when
        both block lengths have the primary's sign and the block-1 intervals overlap; otherwise 'inconsistent'. It never
        changes the decision. An interval-overlap test on a wide sensitivity interval is low-power by construction, so
        'consistent' means NOT CONTRADICTED AT THIS PRECISION, never confirmed (Langston, call 3); it cannot
        show what the coin-hours without a serving quote would have done, and does not validate their exclusion."""
        s1 = self.look(name, b, 24, 'test', 'spread', DECISION_LEVEL, block=1, seed=seed, scanned_only=True)
        s2 = self.look(name, b, 24, 'test', 'spread', DECISION_LEVEL, block=2, seed=seed, scanned_only=True)
        out = {'input': name, 'population': 'coin-hours with a known regime label (scanned coins)',
               'min_days': SENS_MIN_DAYS, 'min_coin_hours': SENS_MIN_COIN_HOURS, 'looks': [s1, s2],
               'label': 'SENSITIVITY - not decision-bearing; cannot show what excluded coin-hours would have done'}
        n_days = s1['result']['n_days'] if s1['result'] else 0
        if n_days < SENS_MIN_DAYS or s1['n_coin_hours'] < SENS_MIN_COIN_HOURS or not s2['result']:
            out.update(refused=True, reading=None, reason=f'below minimum: {n_days} days, {s1["n_coin_hours"]} coin-hours')
            return out
        p = (primary or {}).get('result')
        if not p:
            out.update(refused=False, reading=None, reason='no primary result to compare'); return out
        same = all((L['result']['est'] > 0) == (p['est'] > 0) for L in (s1, s2))
        a = s1['result']
        overlap = (None not in (a['lo'], a['hi'], p['lo'], p['hi'])) and a['lo'] <= p['hi'] and p['lo'] <= a['hi']
        out.update(refused=False, reading='consistent' if same and overlap else 'inconsistent',
                   sign_agrees=same, intervals_overlap=overlap)
        return out

    def decide(self, name, b, seed=SEED):
        """The decision look for one input (24 h, overall, single-input spread), with its conditions."""
        s1 = self.look(name, b, 24, 'test', 'spread', DECISION_LEVEL, block=1, seed=seed)
        s2 = self.look(name, b, 24, 'test', 'spread', DECISION_LEVEL, block=2, seed=seed)
        va = self.look(name, b, 24, 'validation', 'spread', DECISION_LEVEL, block=1, seed=seed)
        a_all = self.look(name, b, 24, 'test', 'absolute', DECISION_LEVEL, block=1, seed=seed)
        a_obs = self.look(name, b, 24, 'test', 'absolute', DECISION_LEVEL, exclude_sub=True, block=1, seed=seed)
        # Langston 1586451867813285961 (judgement call 1): the spread and validation legs are run BOTH ways (all
        # coin-hours, and with substituted quotes excluded) and DECIDE on the interval union per branch
        s1o = self.look(name, b, 24, 'test', 'spread', DECISION_LEVEL, exclude_sub=True, block=1, seed=seed)
        s2o = self.look(name, b, 24, 'test', 'spread', DECISION_LEVEL, exclude_sub=True, block=2, seed=seed)
        vao = self.look(name, b, 24, 'validation', 'spread', DECISION_LEVEL, exclude_sub=True, block=1, seed=seed)
        looks = [s1, s2, va, a_all, a_obs]          # looks[0] stays the primary (the sensitivity compares against it)
        res = outcome_of(*(x['result'] for x in (s1, s2, va, s1o, s2o, vao, a_all, a_obs)))
        if res['outcome'] == 'no_result':
            return {'input': name, 'outcome': 'no_result', 'missing_looks': res['missing'], 'looks': looks,
                    'spread_observed_only': {'looks': [s1o, s2o, vao]}}
        outcome = res['outcome']; worse = a_obs if res['abs_worse_leg'] == 'observed_only' else a_all
        rec = {'input': name, 'outcome': outcome, 'sign_agrees': res['sign_agrees'], 'abs_lo_worse': res['abs_lo_worse'],
               'abs_worse_leg': res['abs_worse_leg'], 'spread_union': res['spread_union'], 'looks': looks,
               'spread_observed_only': {'label': 'DECISION-BEARING: decided on the interval union with the all-coin-hours '
                                                 'looks (retain on the lower lo, retire on the higher hi, signs agreeing '
                                                 'under both)', 'looks': [s1o, s2o, vao]}}
        # scope 3d: wherever the absolute leg is negative, the per-side fee at which it turns positive — on the worse leg
        if worse['result']['est'] < 0 or outcome == 'park_fee_blocked':
            top = [x for x in self.rows[24] if self.inside(x, 'test') and x['y'] is not None
                   and not (worse is a_obs and x['sub']) and tertile(self.feat(name, x['t'])[0], b) == 2]
            fee, why = fee_to_clear(top)
            rec['fee_per_side_to_clear'] = fee; rec['fee_per_side_to_clear_reason'] = why
        return rec

    def refit(self, bounds, drop, h=24, regime=None, seed=SEED):
        """Method step 6 joint check (descriptive): OLS on tertile dummies, full vs drop-one, scored on test days."""
        names = [k for k in INPUTS if k != drop]
        def X(r, use):
            xs = [1.0]
            for k in use:
                tt = tertile(self.feat(k, r['t'])[0], bounds[k])
                if tt is None: return None
                xs += [1.0 if tt == 0 else 0.0, 1.0 if tt == 2 else 0.0]
            return xs
        tr = [r for r in self.rows[h] if self.inside(r, 'train') and r['y'] is not None]
        te = [r for r in self.rows[h] if self.inside(r, 'test') and r['y'] is not None
              and (regime is None or r['regime'] == regime)]
        out = {}
        for tag, use in (('full', list(INPUTS)), ('dropped', names)):
            pairs = [(X(r, list(INPUTS)), X(r, use), r) for r in tr]
            pairs = [(xf, xu, r) for xf, xu, r in pairs if xf and xu]  # same rows for both versions
            beta = ols([xu for _, xu, _ in pairs], [r['y'] for _, _, r in pairs])
            pred_tr = [sum(a * b for a, b in zip(beta, xu)) for _, xu, _ in pairs]
            pb = [quantile(pred_tr, 1 / 3), quantile(pred_tr, 2 / 3)]
            per = {}
            for r in te:
                xf, xu = X(r, list(INPUTS)), X(r, use)
                if not (xf and xu): continue
                p = sum(a * b for a, b in zip(beta, xu))
                e = per.setdefault(r['day'], [0.0, 0, 0.0, 0])
                e[0] += (r['y'] - p) ** 2; e[1] += 1
                if p > pb[1]: e[2] += r['y']; e[3] += 1
            out[tag] = per
        days = sorted(set(out['full']) & set(out['dropped']))
        def ratio(t, num, den, keys):
            d = sum(out[t][k][den] for k in keys)
            return None if d == 0 else sum(out[t][k][num] for k in keys) / d   # an empty denominator is no measurement
        def diff(keys):
            mf, md = ratio('full', 0, 1, keys), ratio('dropped', 0, 1, keys)
            tf, td = ratio('full', 2, 3, keys), ratio('dropped', 2, 3, keys)
            return (None if mf is None or md is None else md - mf,
                    None if tf is None or td is None else (tf - td) * 100)
        if len(days) < 2:
            return {'dropped': drop, 'horizon_h': h, 'regime': regime or 'overall', 'n_days': len(days), 'result': None}
        est = diff(days); rng = random.Random(seed); bs = []
        for _ in range(BOOT_N // 4):
            bs.append(diff([rng.choice(days) for _ in days]))
        a = (1 - DESCRIPTIVE_LEVEL) / 2
        def interval(i):
            if est[i] is None: return None
            v = [b[i] for b in bs if b[i] is not None]
            return {'est': est[i], 'lo': quantile(v, a), 'hi': quantile(v, 1 - a), 'boot_n': len(v)}
        return {'dropped': drop, 'horizon_h': h, 'regime': regime or 'overall', 'n_days': len(days),
                'thin': bool(regime) and len(days) < MIN_REGIME_DAYS, 'label': 'descriptive, not decision-bearing',
                'delta_mse': interval(0), 'delta_top_pp': interval(1)}

    def family(self, bounds, seed=SEED):
        """All 144 looks: 3 inputs x {tertile, refit} x {overall + 5 regimes} x {24h, 4h} x 2 measures."""
        looks = []
        for k in INPUTS:
            for h in (24, 4):
                for reg in (None,) + REGIMES:
                    for leg in ('spread', 'absolute'):
                        decision = (h == 24 and reg is None and leg == 'spread')
                        L = self.look(k, bounds[k], h, 'test', leg, DECISION_LEVEL if decision else DESCRIPTIVE_LEVEL,
                                      regime=reg, seed=seed)
                        L['label'] = 'DECISION' if decision else 'descriptive, not decision-bearing'
                        L['kind'] = 'tertile'; looks.append(L)
                for reg in (None,) + REGIMES:
                    R = self.refit(bounds, k, h=h, regime=reg, seed=seed)
                    for m in ('delta_mse', 'delta_top_pp'):
                        looks.append({'kind': 'refit', 'input': k, 'horizon_h': h, 'regime': reg or 'overall',
                                      'measure': m, 'label': 'descriptive, not decision-bearing',
                                      'n_days': R['n_days'], 'thin': R.get('thin', False), 'result': R.get(m)})
        return looks

    def baselines(self, split, seed=SEED):
        ys = [r['y'] for r in self.rows[24] if self.inside(r, split) and r['y'] is not None]
        tr = [r['trail'] for r in self.rows[24] if self.inside(r, 'train') and r['trail'] is not None]
        b = [quantile(tr, 1 / 3), quantile(tr, 2 / 3)] if tr else None
        own = None
        if b:
            tab = per_day(self.rows[24], lambda r: None if (not self.inside(r, split) or r['y'] is None
                          or r['trail'] is None) else (tertile(r['trail'], b), r['y']))
            own = block_boot(tab, DESCRIPTIVE_LEVEL, 1, seed, 0)
        return {'unconditional_mean_net_pp': (sum(ys) / len(ys) * 100) if ys else None, 'n_coin_hours': len(ys),
                'own_trailing_24h_tertile_spread': own, 'label': 'descriptive, not decision-bearing'}

Z_DECISION = statistics.NormalDist().inv_cdf(1 - (1 - DECISION_LEVEL) / 2)   # two-sided 98.3%: the rule's own level
Z_POWER = statistics.NormalDist().inv_cdf(0.80)

def sigma_d(study, seed=SEED):
    """P8-3, before any tertile is scored, on TRAIN days only.
    (a) B5's formula: sigma_d (day SD of the equal-weighted 24 h forward net return, feature-blind) x sqrt(2/k),
        with k = test days / 3 — kept for the record, labelled, because it assumes days sort into tertiles.
    (b) the decision statistic's own null spread (B5 r3): each input's train-day hourly series is circularly shifted
        against the outcomes by a random offset of at least 7 days, PLACEBO_SHIFTS times, and the top-minus-bottom
        spread is recomputed, coin-hour weighted like stat_spread. Its SD is the null SE at train size; the test-size
        SE is measured on three test-length sub-windows of train (Langston 4(b) item 3) beside the sqrt scaling.
        The shift keeps the input's own persistence and destroys its alignment with outcomes; no outcome is
        conditioned on the input. The published figure adds the hurdle: HURDLE_PP + (Z_DECISION + Z_POWER) x SE."""
    by = {}
    for r in study.rows[24]:
        if study.inside(r, 'train') and r['y'] is not None:
            by.setdefault(r['day'], []).append(r['y'])
    m = [sum(v) / len(v) for v in by.values()]
    if len(m) < 2: return None
    mu = sum(m) / len(m); sd = math.sqrt(sum((x - mu) ** 2 for x in m) / (len(m) - 1))
    n_test = len(study.splits['test']); k = n_test / 3
    se_b5 = sd * math.sqrt(2 / k) if k else None
    out = {'sigma_d_pp': sd * 100, 'train_days': len(m), 'test_days': n_test,
           'z_decision_two_sided': Z_DECISION, 'z_power': Z_POWER,
           'b5_formula': {'days_per_tertile_assumed': k, 'se_diff_pp': se_b5 * 100 if se_b5 else None,
                          'min_detectable_gap_pp': (Z_DECISION + Z_POWER) * se_b5 * 100 if se_b5 else None,
                          'label': 'B5 r1 formula; assumes days sort into tertiles, which a market-wide hourly input does not'}}
    hours = {}
    for r in study.rows[24]:
        if study.inside(r, 'train') and r['y'] is not None:
            e = hours.setdefault(r['t'], [0.0, 0, r['day']]); e[0] += r['y']; e[1] += 1
    hs_all = sorted(hours); min_shift = 7 * 24
    train_days = sorted(study.splits['train'])
    # Langston 4(b) item 3: MEASURE the train->test scaling instead of assuming sqrt. Three test-length sub-windows of
    # train (start, middle, end; they overlap because train is about twice test), same placebo, same frozen bounds.
    w = min(n_test, len(train_days))
    starts = sorted({0, (len(train_days) - w) // 2, len(train_days) - w})
    windows = [set(train_days[s0:s0 + w]) for s0 in starts]
    def placebo(hs, tert_of, rng_seed):
        """SD and mean of the top-minus-bottom spread over PLACEBO_SHIFTS circular shifts of the input's tertile
        series against the outcomes. Pooled per tertile from coin-hour sums and counts, then divided - the same
        aggregation as stat_spread, so it is COIN-HOUR weighted. The shift unit is the populated-hour index, so with
        coverage gaps ">= 7 days" is a floor in clock time."""
        N = len(hs)
        if N <= 2 * min_shift: return None
        tert = [tert_of(t) for t in hs]
        if sum(1 for x in tert if x is not None) < 3: return None
        rng = random.Random(rng_seed); vals = []
        for _ in range(PLACEBO_SHIFTS):
            sh = rng.randrange(min_shift, N - min_shift)
            tot = [[0.0, 0], [0.0, 0], [0.0, 0]]
            for i, t in enumerate(hs):
                tt = tert[(i + sh) % N]
                if tt is None: continue
                tot[tt][0] += hours[t][0]; tot[tt][1] += hours[t][1]
            if tot[0][1] and tot[2][1]:
                vals.append((tot[2][0] / tot[2][1] - tot[0][0] / tot[0][1]) * 100)
        if len(vals) < 2: return None
        mu_ = sum(vals) / len(vals)
        return {'sd': math.sqrt(sum((v - mu_) ** 2 for v in vals) / (len(vals) - 1)), 'mean': mu_, 'n': len(vals)}
    val_days = set(study.splits['validation'])
    out['placebo'] = {}
    for name in INPUTS:
        bnd, nb = study.bounds(name)    # exactly the cutpoints the train phase freezes and the decision uses
        if nb < 3:
            out['placebo'][name] = {'error': 'too few train hours'}; continue
        tert_of = lambda t, name=name: tertile(study.feat(name, t)[0], bnd)
        # CHOICE (Langston item 5): one seed for all three inputs = common random numbers, so the three MDGs are
        # comparable; the cost is that they share one offset set and fail together on an unlucky one.
        full = placebo(hs_all, tert_of, seed + 17)
        if full is None:
            out['placebo'][name] = {'error': 'too few train hours'}; continue
        # one population on both sides: declared train days over declared test days (Langston r3 note)
        se_scaled = full['sd'] * math.sqrt(len(train_days) / n_test) if n_test else None
        sub = [placebo([t for t in hs_all if hours[t][2] in win], tert_of, seed + 17) for win in windows]
        sub_sd = [x['sd'] for x in sub if x]
        # Langston B-1: the decision is taken on block_boot's percentile interval, not on the placebo SE. Price the
        # decision's OWN instrument: the half-width of the 98.3% day-block bootstrap interval of the spread, at both
        # decision block lengths, on the same test-length train sub-windows, divided by Z_DECISION. Widths only; the
        # estimates are not emitted (the train phase is where train spreads are first scored).
        tab_tr, _ = study.table(name, bnd, 24, 'train')
        di = []
        for win in windows:
            subtab = {d: v for d, v in tab_tr.items() if d in win}
            for blk in (1, 2):
                bb = block_boot(subtab, DECISION_LEVEL, blk, seed + 29, 0) if subtab else None
                if bb and bb['lo'] is not None and bb['hi'] is not None:
                    di.append({'window_index': windows.index(win), 'block_days': blk, 'n_days': bb['n_days'],
                               'se_pp': (bb['hi'] - bb['lo']) / (2 * Z_DECISION)})
        di_se = [x['se_pp'] for x in di]
        # (c), no outcome look: the frozen bounds applied to the VALIDATION window's input values, coin-hour weighted
        cnt = [0, 0, 0]
        for r in study.rows[24]:
            if r['day'] in val_days:
                tt = tert_of(r['t'])
                if tt is not None: cnt[tt] += 1
        tot_v = sum(cnt)
        shares = [c_ / tot_v for c_ in cnt] if tot_v else None
        small = min(shares[0], shares[2]) if shares else None
        cell_factor = math.sqrt((1 / 3) / small) if small and small < 1 / 3 else 1.0
        cands = [x for x in [se_scaled] + sub_sd + di_se if x is not None]
        se_used = max(cands) * cell_factor if cands else None
        unavailable = [k for k, v in (('placebo_sub_windows', sub_sd), ('decision_interval_sub_windows', di_se)) if not v]
        mdg0 = (Z_DECISION + Z_POWER) * se_used if se_used else None
        out['placebo'][name] = {
            'shifts': full['n'], 'se_train_pp': full['sd'],
            'placebo_mean_pp': full['mean'], 'placebo_mean_over_se': full['mean'] / full['sd'] if full['sd'] else None,
            'se_test_scaled_sqrt_pp': se_scaled,
            'se_test_measured_pp': {'windows_days': w, 'window_starts': starts, 'sd_pp': sub_sd,
                                    'spread_pp': (max(sub_sd) - min(sub_sd)) if len(sub_sd) > 1 else None,
                                    'note': 'three test-length sub-windows of train, overlapping; spread shows how much SE at test size varies'},
            'se_from_decision_interval_pp': {'per_window_block': di, 'max_pp': max(di_se) if di_se else None,
                                             'note': '(hi-lo)/(2 x Z_DECISION) of the decision\'s own 98.3% day-block '
                                                     'bootstrap on test-length train sub-windows, blocks 1 and 2'},
            'measurements_unavailable': unavailable,
            'validation_cell_shares': shares, 'cell_factor': cell_factor,
            'se_test_used_pp': se_used,
            'min_detectable_gap_vs_zero_pp': mdg0,
            'min_retainable_gap_pp': HURDLE_PP + mdg0 if mdg0 is not None else None,
            'label': ('se_test_used = the largest of: the sqrt-scaled placebo SE, the three placebo SEs measured on '
                      'test-length train sub-windows, and the six decision-interval SEs (the bootstrap the decision uses, '
                      'same windows, blocks 1 and 2); times the cell factor from the validation shares on the frozen train '
                      'bounds. Any measurement in measurements_unavailable (a test split of 14 days or less leaves the '
                      'placebo sub-windows empty) is NOT in that max. min_retainable_gap = HURDLE_PP + (z two-sided 98.3% '
                      '+ z 80% power) x se_test_used. PRICED: a single-SE one-sided test of the SPREAD LEG at the hurdle '
                      '(about 80% power for lo > HURDLE_PP). NOT PRICED, all conjuncts of retain in decide(): the AND '
                      'across block lengths 1 and 2, the union with the substituted-excluded spread looks (lower lo), sign agreement with validation under both versions, the worse absolute leg lo > 0 '
                      '(fees and drift, not the gap - no gap value buys retain power when fees block it), and the '
                      'missing-look refusal (any absent look refuses regardless of gap). Outside decide(), the test '
                      'phase\'s void gate (a misbehaving positive or negative control voids every decision) is also not '
                      'priced. The test phase publishes a POST HOC decision_interval_check beside this figure, never '
                      'folded into it. LOWER BOUND: the circular wrap (one artificial seam '
                      'per shift) and test-day dependence beyond the sub-window measurement make the null narrower; a '
                      'placebo mean far from zero against se_train flags residual alignment at short shifts, which would '
                      'make it wider.')}
    return out

# ───────────────────────────── run index (inspection discipline) ─────────────────────────────
ORDER = ['load', 'sigma', 'train', 'validate', 'test']

def index_read(path):
    return json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {'study': 'S-124c-MACRO-RETEST', 'entries': []}

def index_gate(ix, phase, force_reason=None):
    done = [e['phase'] for e in ix['entries']]
    need = ORDER[:ORDER.index(phase)]
    missing = [p for p in need if p not in done]
    if missing: raise SystemExit(f'REFUSED: phase {phase} needs {missing} first (run index)')
    if phase == 'test' and 'test' in done and not force_reason:
        raise SystemExit('REFUSED: the final test is opened once; it is already in the run index')

def index_append(path, ix, entry):
    entry['at'] = dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')
    ix['entries'].append(entry)
    json.dump(ix, open(path, 'w', encoding='utf-8'), indent=1, default=str)

def pin_of(ix):
    for e in ix['entries']:
        if e['phase'] == 'load': return e['pin']
    return None

def check_pin(ix, pin, phase):
    """Every phase after load must run on exactly the population load recorded."""
    want = pin_of(ix)
    if want is None: return
    bad = [k for k in ('cutoff', 'epoch_start', 'macro_objects', 'quotes_sha256') if want.get(k) != pin.get(k)]
    if bad:
        raise SystemExit(f'REFUSED: phase {phase} population differs from the load entry in {bad} (run index)')

def frozen_bounds(ix):
    for e in ix['entries']:
        if e['phase'] == 'train':
            if sorted(e['bounds']) != sorted(INPUTS):
                raise SystemExit(f"REFUSED: frozen bounds are for {sorted(e['bounds'])}, this script studies {sorted(INPUTS)} "
                                 '(a run index from another version of the input list)')
            return e['bounds']
    raise SystemExit('REFUSED: no frozen bounds in the run index')

def outcome_of(s1, s2, va, s1o, s2o, vao, a_all, a_obs):
    """The decision rule on the eight look results (each a dict with est/lo/hi, or None).
    Spread and validation (Langston 1586451867813285961, call 1): the spread legs gate both arms, so each branch takes
    its conservative end of the union of the all-coin-hours and observed-only intervals - retain needs
    min(lo_all, lo_obs) > HURDLE on both block lengths, retire needs max(hi_all, hi_obs) < HURDLE on both; the test and
    validation signs must agree under BOTH versions. Absolute (B5 (i)): one-sided, so the worse leg is the lower lo.
    Any missing look refuses: a missing observed-only look would otherwise degrade the union back to all-coin-hours."""
    named = (('spread_1d', s1), ('spread_2d', s2), ('validation', va), ('spread_1d_observed_only', s1o),
             ('spread_2d_observed_only', s2o), ('validation_observed_only', vao), ('absolute_all', a_all),
             ('absolute_observed_only', a_obs))
    missing = [n for n, x in named if not x or None in (x.get('est'), x.get('lo'), x.get('hi'))]
    if missing: return {'outcome': 'no_result', 'missing': missing}
    lo1, lo2 = min(s1['lo'], s1o['lo']), min(s2['lo'], s2o['lo'])
    hi1, hi2 = max(s1['hi'], s1o['hi']), max(s2['hi'], s2o['hi'])
    sign_ok = ((s1['est'] > 0) == (va['est'] > 0)) and ((s1o['est'] > 0) == (vao['est'] > 0))
    worse_obs = a_obs['lo'] < a_all['lo']
    abs_lo = a_obs['lo'] if worse_obs else a_all['lo']
    spread_ok = lo1 > HURDLE_PP and lo2 > HURDLE_PP
    if hi1 < HURDLE_PP and hi2 < HURDLE_PP: outcome = 'retire'
    elif spread_ok and sign_ok and abs_lo > 0: outcome = 'retain'
    elif spread_ok and sign_ok: outcome = 'park_fee_blocked'
    else: outcome = 'park_open'
    return {'outcome': outcome, 'sign_agrees': sign_ok, 'abs_lo_worse': abs_lo,
            'abs_worse_leg': 'observed_only' if worse_obs else 'all_coin_hours',
            'spread_union': {'lo_1d': lo1, 'lo_2d': lo2, 'hi_1d': hi1, 'hi_2d': hi2}}

# ───────────────────────────── CLI ─────────────────────────────
def build(args, ix=None):
    objects, times, series, dup = load_macro(args.macro)
    quotes_all = load_quotes(args.quotes)
    qsha = hashlib.sha256(open(args.quotes, 'rb').read()).hexdigest()
    cutoff = iso(args.cutoff); epoch = iso(args.epoch_start)
    quotes = {k: v for k, v in quotes_all.items() if epoch <= k[0] < cutoff}
    univ = lambda pred: sum(1 for k, v in quotes_all.items() if v['univ'] and pred(k[0]))
    window_excl = {'coin_hours_before_epoch': univ(lambda t: t < epoch), 'coin_hours_at_or_after_cutoff': univ(lambda t: t >= cutoff)}
    days = sorted({k[0].date().isoformat() for k, v in quotes.items() if v['univ']})
    pin = {'cutoff': args.cutoff, 'epoch_start': args.epoch_start,
           'macro_objects': sorted([o['id'], o['sha256']] for o in objects), 'quotes_sha256': qsha}
    return objects, times, series, dup, quotes, split_days(days), pin, window_excl

def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument('phase', choices=ORDER + ['selftest'])
    ap.add_argument('--macro', nargs='*', default=[]); ap.add_argument('--quotes')
    ap.add_argument('--index', default='s124c-run-index.json')
    ap.add_argument('--cutoff', help='UTC midnight before the run (written into the run index)')
    ap.add_argument('--epoch-start', help='first UTC day after the B-NEW-32 Pro-tier deploy (dated by its record)')
    ap.add_argument('--force-reason')
    a = ap.parse_args(argv)
    if a.phase == 'selftest': return selftest()
    missing = [n for n, v in (('--macro', a.macro), ('--quotes', a.quotes), ('--cutoff', a.cutoff),
                              ('--epoch-start', a.epoch_start)) if not v]
    if missing: raise SystemExit(f'REFUSED: missing {missing}')
    ix = index_read(a.index); index_gate(ix, a.phase, a.force_reason)
    objects, times, series, dup, quotes, splits, pin, window_excl = build(a)
    check_pin(ix, pin, a.phase)
    st = Study(times, series, quotes, splits)
    if a.phase == 'load':
        cov = coverage(times, series)
        subs = sum(1 for v in quotes.values() if v['univ'] and v['sub'])
        index_append(a.index, ix, {'phase': 'load', 'pin': pin, 'window_exclusions': window_excl, 'objects': objects,
                     'duplicate_minutes': dup, 'minutes': len(times), 'coverage_per_day': cov,
                     'coin_hours_in_universe': sum(1 for v in quotes.values() if v['univ']),
                     'substituted_coin_hours': subs, 'days': {k: len(v) for k, v in splits.items()}})
    elif a.phase == 'sigma':
        index_append(a.index, ix, {'phase': 'sigma', 'pin': pin, **(sigma_d(st) or {'error': 'too few train days'})})
    elif a.phase == 'train':
        b = {k: st.bounds(k) for k in INPUTS}
        looks = [st.look(k, b[k][0], h, 'train', leg, DESCRIPTIVE_LEVEL) for k in INPUTS for h in (24, 4) for leg in ('spread', 'absolute')]
        index_append(a.index, ix, {'phase': 'train', 'pin': pin, 'bounds': {k: v[0] for k, v in b.items()},
                     'bound_hours': {k: v[1] for k, v in b.items()}, 'looks': looks, 'baselines': st.baselines('train')})
    elif a.phase == 'validate':
        b = frozen_bounds(ix)
        looks = [st.look(k, b[k], h, 'validation', leg, DESCRIPTIVE_LEVEL) for k in INPUTS for h in (24, 4) for leg in ('spread', 'absolute')]
        index_append(a.index, ix, {'phase': 'validate', 'pin': pin, 'looks': looks, 'baselines': st.baselines('validation')})
    elif a.phase == 'test':
        b = frozen_bounds(ix)
        controls = run_controls(st, b)
        # B5: a control that misbehaves voids the result — the positive, or ANY input's own negative (run per input)
        void = not controls['positive']['detected'] or any(v['detected'] for v in controls['negative'].values())
        decisions = [] if void else [st.decide(k, b[k]) for k in INPUTS]
        sens = [] if void else [st.sensitivity(d['input'], b[d['input']], d['looks'][0]) for d in decisions]
        sig = next((e for e in ix['entries'] if e['phase'] == 'sigma'), {})
        def di_se(res): return (res['hi'] - res['lo']) / (2 * Z_DECISION) if res and res.get('lo') is not None else None
        di_check = {}
        for k in INPUTS:
            pk = sig.get('placebo', {}).get(k) or {}
            used, mdg0_k = pk.get('se_test_used_pp'), pk.get('min_detectable_gap_vs_zero_pp')
            obs = {f"decision_block{L['result']['block_days']}": di_se(L['result']) for d in decisions if d['input'] == k
                   for L in d.get('looks', [])[:2] if L.get('result')}
            obs['negative_control'] = di_se(controls['negative'].get(k, {}).get('result'))
            ratio = {n: (v / used if v is not None and used else None) for n, v in obs.items()}
            di_check[k] = {'se_test_used_pp': used, 'observed_se_pp': obs, 'ratio_to_used': ratio,
                           'published_min_retainable_gap_pp': HURDLE_PP + mdg0_k if mdg0_k is not None else None,
                           # the ratio corrects the SE term only: HURDLE_PP + r x mdg0, never r x the whole figure
                           'gap_if_se_scaled_by_ratio_pp': {n: (HURDLE_PP + r * mdg0_k if r is not None and mdg0_k is not None
                                                                else None) for n, r in ratio.items()}}
        di_check['label'] = ('POST HOC, after the decision; NOT folded into se_test_used (that would condition the '
                             'pre-registered sigma-phase figure on the test split). Ratios are published PER COMPARATOR, '
                             'PER INPUT, never as one max. negative_control is a null-shuffle interval and is the like-for-like '
                             'comparator for se_test_used, which claims to be a null SE; decision_block1/2 are intervals around '
                             'the realized spread, a different instrument. A ratio r corrects only the SE term: the implied '
                             'gap is HURDLE_PP + r x min_detectable_gap_vs_zero (gap_if_se_scaled_by_ratio_pp), which is '
                             'smaller than r x the published gap. Each ratio is ONE observation on this run; it does not '
                             'establish the magnitude, or the sign, on another population.')
        index_append(a.index, ix, {'phase': 'test', 'pin': pin, 'force_reason': a.force_reason, 'controls': controls, 'void': void,
                     'headline_population': headline_population(quotes), 'decisions': decisions, 'sensitivity': sens,
                     'decision_interval_check': di_check,
                     'refits': [st.refit(b, k) for k in INPUTS], 'family': st.family(b),
                     'baselines': st.baselines('test')})
    print(json.dumps(ix['entries'][-1], default=str)[:2000])

def headline_population(quotes):
    """Ruling A(1): the result is reported with its effective denominator at the headline."""
    u = [v for v in quotes.values() if v['univ']]
    real = sum(1 for v in u if not v['sub'] and v['bid'] and v['ask'])
    sub = sum(1 for v in u if v['sub'] and v['bid'] and v['ask'])
    return {'in_universe': len(u), 'serving_snapshot_quote': real, 'substituted_close': sub,
            'unpriced': len(u) - real - sub, 'serving_share': (real / len(u)) if u else None,
            'label': ('measured on the share of the registered bar universe carrying a serving quote. Unpriced = no '
                      'serving snapshot in (hour-300 s, hour] and no fallback close; this is NOT condition (ii) (no '
                      'eligible snapshot in any window), which is a per-coin quantity two orders of magnitude smaller. '
                      'Substituted here = the ENTRY hour is a substituted close; exclude_substituted drops a coin-hour '
                      'when EITHER end is substituted, so its population is smaller than serving_snapshot_quote.')}

def run_controls(st, b_real, seed=SEED, noise_ratio=1.0):
    """Positive: synthetic input = the hour's equal-weighted forward 24 h net return + noise (sd = noise_ratio x its
    sd) must be RETAINED-shaped (spread lower bound above the hurdle). Negative: the first real input's hourly
    values shuffled in whole-day blocks must NOT be detected, run separately for EACH input on its own series
    (their distributions and null patterns differ; Langston 1586348357142450237 item 3)."""
    # CHOICE: noise_ratio 1.0 (signal-to-noise 1).
    by_t = {}
    for r in st.rows[24]:
        if r['y'] is not None: by_t.setdefault(r['t'], []).append(r['y'])
    target = {t: sum(v) / len(v) for t, v in by_t.items()}
    vals = list(target.values()); mu = sum(vals) / len(vals)
    sd = math.sqrt(sum((x - mu) ** 2 for x in vals) / max(1, len(vals) - 1))
    rng = random.Random(seed)
    pos = {t: v + rng.gauss(0, noise_ratio * sd) for t, v in target.items()}
    days = sorted({t.date() for t in target})
    perm = days[:]; random.Random(seed + 1).shuffle(perm)
    dmap = dict(zip(days, perm))
    def neg_for(real):
        def neg(t):
            src = dt.datetime.combine(dmap.get(t.date(), t.date()), t.time(), dt.timezone.utc)
            return st.feat(real, src)
        return neg
    feats = {'pos': lambda t: ((pos[t], None) if t in pos else (None, 'no_row'))}
    feats.update({f'neg:{k}': neg_for(k) for k in INPUTS})
    sp = Study(st.times, st.series, st.quotes, st.splits, features=feats)
    out = {'negative': {}}
    for name in feats:
        b = sp.bounds(name)[0]
        L = sp.look(name, b, 24, 'test', 'spread', DECISION_LEVEL, seed=seed)
        res = L['result']
        rec = {'detected': bool(res and res['lo'] > HURDLE_PP), 'result': res, 'exclusions': L['exclusions']}
        if name == 'pos': rec['noise_ratio'] = noise_ratio; out['positive'] = rec
        else: out['negative'][name.split(':', 1)[1]] = rec
    return out

# ───────────────────────────── selftest (synthetic only) ─────────────────────────────
def synth(tmp, n_days=120, n_coins=30, effect_pp=2.0, drift_pp=2.5, seed=7):
    """Synthetic macro objects (one with modifier_value, one without) and hourly quotes. btc_dominance_pct carries a
    planted effect on the next-24 h return; mcap_momentum and funding_rate are pure noise."""
    rng = random.Random(seed)
    start = dt.datetime(2026, 5, 16, tzinfo=dt.timezone.utc)
    minutes = n_days * 1440
    # hourly driver: AR(1), phi 0.995, unit stationary sd, so its value at t carries the next 24 h
    dom, x = [], 0.0
    for _ in range(n_days * 24 + 48):
        x = 0.995 * x + math.sqrt(1 - 0.995 ** 2) * rng.gauss(0, 1); dom.append(x)
    mcw, y = [], 0.0
    for _ in range(minutes):
        y += rng.gauss(0, 1); mcw.append(y)        # vendor total: a pure random walk (noise input)
    paths = []
    half = minutes // 2
    for part, (a, b, with_mod) in enumerate(((0, half, True), (half, minutes, False))):
        p = os.path.join(tmp, f'obj{part}.jsonl.gz'); buf = io.StringIO()
        for m in range(a, b):
            t = start + dt.timedelta(minutes=m)
            if m % 4001 < 3 or m % 40009 < 6: continue     # gaps: 240 s (3 missed polls) and 420 s (6)
            lag = 400 if m % 1499 == 0 else 30             # stale minutes
            row = {'captured_at': t.isoformat(), 'source': 'coingecko-pro-global',
                   'btc_dominance_pct': 50 + dom[m // 60], 'mcap_momentum': rng.gauss(0, 1),
                   'funding_rate': None if m % 2003 == 0 else rng.gauss(0, 1), 'fallback_active': m % 3001 == 0,
                   'snapshot': json.dumps({'lastSuccessAt': (t - dt.timedelta(seconds=lag)).isoformat(),
                                           'totalMarketCapUsd': None if m % 2503 == 0 else
                                               3e12 * math.exp(0.001 * mcw[m - m % (120 if m // 1440 == 3 else 10)])})}
            if with_mod: row['modifier_value'] = None
            buf.write(json.dumps(row) + '\n')
        open(p, 'wb').write(gzip.compress(buf.getvalue().encode()))
        paths.append(p)
    qp = os.path.join(tmp, 'quotes.csv')
    with open(qp, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f); w.writerow(['hour_ts', 'symbol', 'bid', 'ask', 'regime', 'substituted', 'in_universe'])
        px = {c: 100.0 for c in range(n_coins)}
        for h in range(n_days * 24):
            t = start + dt.timedelta(hours=h)
            for c in range(n_coins):
                # hourly drift = market drift + c x driver; top-minus-bottom tertile gap ~ effect_pp over 24 h
                px[c] *= 1 + drift_pp / 100 / 24 + (effect_pp / 100 / (24 * 2.18)) * dom[h] + rng.gauss(0, 0.004)
                sp = 0.001
                w.writerow([t.isoformat(), f'C{c}', px[c] * (1 - sp / 2), px[c] * (1 + sp / 2),
                            REGIMES[(h // 24 + c) % 5], int(rng.random() < 0.02), 1])
    return paths, qp

def selftest():
    import tempfile
    results = []
    def check(name, cond, detail=''):
        results.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + (f' — {detail}' if detail else ''))
    with tempfile.TemporaryDirectory() as tmp:
        paths, qp = synth(tmp)
        objects, times, series, dup = load_macro(paths)
        check('P8-1 loader control: a pre-drop and a post-drop object parse in one run',
              [o['has_modifier_value'] for o in objects] == [True, False] and all(o['rows'] > 0 for o in objects),
              json.dumps([(o['id'], o['rows'], o['has_modifier_value'], o['sha256'][:12]) for o in objects]))
        cov = coverage(times, series)
        st_ = sum(c['stale'] for c in cov.values()); gp = sum(c['gaps_gt90s'] for c in cov.values())
        gl = sum(c['gaps_gt300s'] for c in cov.values())
        check('P8-2 counts stale minutes and gaps under both definitions (>90 s and >300 s)',
              st_ > 0 and gp > gl > 0, f'stale={st_} gaps_gt90s={gp} gaps_gt300s={gl} (synthetic gaps are 240 s and 420 s)')
        # visibility margin at full precision: a row captured 0.1 s before the hour is NOT served to that hour
        t0 = dt.datetime(2026, 6, 1, 12, tzinfo=dt.timezone.utc)
        ser = {t0 - dt.timedelta(seconds=30): {'lag_s': 5, 'btc_dominance_pct': 1.0},
               t0 - dt.timedelta(milliseconds=100): {'lag_s': 5, 'btc_dominance_pct': 2.0}}
        v, _ = feature_at(sorted(ser), ser, t0, 'btc_dominance_pct')
        check('visibility margin keeps microseconds (row at t-0.1 s is not served)', v == 1.0, f'served={v}')
        # ruling C: the 60-minute ratio, read at both endpoints; a null or stale endpoint is unknown, never 0
        mk = lambda tot, lag=5: {'lag_s': lag, 'total_mcap': tot}
        serm = {t0 - dt.timedelta(seconds=3630): mk(2.0e12), t0 - dt.timedelta(seconds=30): mk(2.1e12)}
        v, w = mcap_change_at(sorted(serm), serm, t0)
        check('mcap_change_60m = total_t / total_(t-60 min) - 1', v is not None and abs(v - 0.05) < 1e-12, f'{v} {w}')
        serm[t0 - dt.timedelta(seconds=30)] = mk(None)
        v, w = mcap_change_at(sorted(serm), serm, t0)
        check('a null total at t is unknown (counted), never 0', v is None and w == 'null_now', f'{v} {w}')
        serm = {t0 - dt.timedelta(seconds=4000): mk(2.0e12), t0 - dt.timedelta(seconds=30): mk(2.1e12)}
        v, w = mcap_change_at(sorted(serm), serm, t0)
        check('a gap at t-60 min refuses that end rather than splicing an older row', v is None and w == 'gap_60m_ago', f'{v} {w}')
        # overlapping minutes across files must agree
        dpath = os.path.join(tmp, 'dup.jsonl')
        with open(dpath, 'w', encoding='utf-8') as f:
            r0 = json.loads(gzip.decompress(open(paths[1], 'rb').read()).decode().splitlines()[0])
            r0['btc_dominance_pct'] = (r0['btc_dominance_pct'] or 0) + 1.0
            f.write(json.dumps(r0) + '\n')
        try:
            load_macro(paths + [dpath]); check('a minute present in two files with different values refuses', False)
        except SystemExit as e:
            check('a minute present in two files with different values refuses', 'REFUSED' in str(e), str(e))
        try:
            main(['load', '--index', os.path.join(tmp, 'none.json')]); check('missing arguments refuse cleanly', False)
        except SystemExit as e:
            check('missing arguments refuse cleanly', 'REFUSED: missing' in str(e), str(e))
        idx = os.path.join(tmp, 'ix.json')
        base = ['--macro', *paths, '--quotes', qp, '--index', idx, '--cutoff', '2026-09-12T00:00:00Z',
                '--epoch-start', '2026-05-16T00:00:00Z']
        try:
            main(['train'] + base); check('out-of-order phase refuses', False)
        except SystemExit as e:
            check('out-of-order phase refuses', 'REFUSED' in str(e), str(e))
        main(['load'] + base)
        for bad, why in ((['--cutoff', '2026-09-01T00:00:00Z'], 'cutoff'), (['--quotes', os.path.join(tmp, 'q2.csv')], 'quotes')):
            if why == 'quotes':
                open(bad[1], 'w', encoding='utf-8').write(open(qp, encoding='utf-8').read() + '\n')
            argv = list(base)
            i = argv.index(bad[0]); argv[i + 1] = bad[1]
            try:
                main(['sigma'] + argv); check(f'population pin: a different {why} after load refuses', False)
            except SystemExit as e:
                check(f'population pin: a different {why} after load refuses', 'population differs' in str(e), str(e))
        for ph in ORDER[1:]: main([ph] + base)
        ix = index_read(idx); test = ix['entries'][-1]
        we = ix['entries'][0]['window_exclusions']
        check('coin-hours outside the epoch/cutoff window are counted, not silently dropped',
              we['coin_hours_at_or_after_cutoff'] == 24 * 30 and we['coin_hours_before_epoch'] == 0, json.dumps(we))
        check('every phase records the load pin', all(e.get('pin') == ix['entries'][0]['pin'] for e in ix['entries']),
              json.dumps(ix['entries'][0]['pin'])[:160])
        tr = [e for e in ix['entries'] if e['phase'] == 'train'][0]
        tails = {L['split'] + str(L['horizon_h']): L['exclusions']['split_tail'] for L in tr['looks'] if L['leg'] == 'spread'}
        va = [e for e in ix['entries'] if e['phase'] == 'validate'][0]
        tails.update({L['split'] + str(L['horizon_h']): L['exclusions']['split_tail'] for L in va['looks'] if L['leg'] == 'spread'})
        check('split-boundary tail excluded and counted on train and validation', all(v > 0 for v in tails.values()), json.dumps(tails))
        check('positive control detected', test['controls']['positive']['detected'],
              json.dumps(test['controls']['positive']['result'])[:200])
        neg = test['controls']['negative']
        check('negative control run per input, none detected', sorted(neg) == sorted(INPUTS) and
              not any(v['detected'] for v in neg.values()),
              json.dumps({k: round(v['result']['lo'], 3) for k, v in neg.items()}))
        out = {d['input']: d['outcome'] for d in test['decisions']}
        check('planted effect (btc_dominance_pct) is retained', out.get('btc_dominance_pct') == 'retain', json.dumps(out))
        check('noise inputs are not retained', all(out.get(k) != 'retain' for k in ('mcap_change_60m', 'funding_rate')), json.dumps(out))
        hp = test.get('headline_population') or {}
        check('ruling A(1): the test entry carries the effective denominator at the headline',
              hp.get('in_universe') and hp['serving_snapshot_quote'] + hp['substituted_close'] + hp['unpriced'] == hp['in_universe']
              and 'NOT condition (ii)' in hp.get('label', ''), json.dumps({k: v for k, v in hp.items() if k != 'label'}))
        so = [d.get('spread_observed_only', {}).get('looks', []) for d in test['decisions'] if d['outcome'] != 'no_result']
        check('the spread and validation legs are also run with substituted quotes excluded, and are decision-bearing',
              so and all(len(L) == 3 and all(x['exclude_substituted'] and x['result'] for x in L) for L in so)
              and [x['split'] for x in so[0]] == ['test', 'test', 'validation']
              and all('spread_union' in d for d in test['decisions'] if d['outcome'] != 'no_result'), str(len(so)))
        H = HURDLE_PP; R = lambda e, lo, hi: {'est': e, 'lo': lo, 'hi': hi}
        good, bad_lo = R(H + 3, H + 1, H + 5), R(H + 3, H - 1, H + 5)
        low, low_hi = R(H - 3, H - 5, H - 1), R(H - 3, H - 5, H + 1)
        ab = R(1, 0.5, 2)
        cases = {
            'retain when both versions clear': (outcome_of(good, good, good, good, good, good, ab, ab)['outcome'], 'retain'),
            'observed-only lo below the hurdle blocks retain': (outcome_of(good, good, good, bad_lo, good, good, ab, ab)['outcome'], 'park_open'),
            'observed-only sign disagreement blocks retain': (outcome_of(good, good, good, good, good, R(-1, -2, 0), ab, ab)['outcome'], 'park_open'),
            'retire when both versions sit below': (outcome_of(low, low, low, low, low, low, ab, ab)['outcome'], 'retire'),
            'observed-only hi above the hurdle blocks retire': (outcome_of(low, low, low, low, low_hi, low, ab, ab)['outcome'], 'park_open'),
            'a missing observed-only look refuses': (outcome_of(good, good, good, good, None, good, ab, ab)['outcome'], 'no_result'),
            'absolute worse leg is the lower lo': (outcome_of(good, good, good, good, good, good, ab, R(1, -0.1, 2))['outcome'], 'park_fee_blocked')}
        check('judgement call 1: the union rule, each branch and the missing-look refusal',
              all(a == b for a, b in cases.values()), json.dumps({k: v[0] for k, v in cases.items()}))
        sen = {x['input']: x for x in test.get('sensitivity', [])}
        check('ruling A(2): the trading-universe sensitivity runs per input and reads consistent on the planted input',
              sorted(sen) == sorted(INPUTS) and sen['btc_dominance_pct'].get('reading') == 'consistent'
              and not sen['btc_dominance_pct']['refused'], json.dumps({k: (v['refused'], v.get('reading')) for k, v in sen.items()}))
        fam_reg = [L for L in test['family'] if L.get('kind') == 'tertile' and L['regime'] != 'overall']
        check('ruling B(3): every regime arm publishes its own coin-hour denominator',
              fam_reg and all('n_coin_hours' in L and 'n_coin_hours_per_day' in L for L in fam_reg), str(len(fam_reg)))
        _, tms_s, ser_s, _, qts_s, spl_s, _, _ = build(argparse.Namespace(macro=paths, quotes=qp, cutoff=base[base.index('--cutoff') + 1],
                                                                          epoch_start=base[base.index('--epoch-start') + 1]))
        # one scanned coin: enough test DAYS (>= SENS_MIN_DAYS) but too few coin-hours, so only the coin-hour minimum can refuse
        unl = {k: (v if k[1] == 'C0' else dict(v, regime=None)) for k, v in qts_s.items()}
        sr = Study(tms_s, ser_s, unl, spl_s).sensitivity('btc_dominance_pct', frozen_bounds(ix)['btc_dominance_pct'], None)
        nd = sr['looks'][0]['result']['n_days'] if sr['looks'][0]['result'] else 0
        check('ruling B(2): a thin scanned population (days met, coin-hours short) REFUSES instead of publishing a thin arm',
              nd >= SENS_MIN_DAYS and 0 < sr['looks'][0]['n_coin_hours'] < SENS_MIN_COIN_HOURS and sr['refused']
              and sr['reading'] is None, f"{sr.get('reason')} days={nd}")
        cov = ix['entries'][0]['coverage_per_day']
        d3 = cov.get('2026-05-19', {}); d4 = cov.get('2026-05-21', {})   # 05-20's first hour still reaches back into the frozen day
        check('F1: a vendor total frozen over 60 min is counted as exact zero per day; a 10-min hold is not',
              d3.get('mcap_change_60m_exact_zero', 0) > 0 and d4.get('mcap_change_60m_exact_zero') == 0
              and d4.get('mcap_change_60m_known', 0) > 0 and 'mcap_change_60m_exact_zero_share' in d4,
              json.dumps({k: (v.get('mcap_change_60m_exact_zero'), v.get('mcap_change_60m_known')) for k, v in (('d3', d3), ('d4', d4))}))
        stf = Study(tms_s, ser_s, qts_s, spl_s)
        bb = frozen_bounds(ix)['btc_dominance_pct']
        e = stf.sensitivity('btc_dominance_pct', bb, None)['looks'][0]['result']['est']
        real = stf.sensitivity('btc_dominance_pct', bb, {'result': {'est': e, 'lo': -1e9, 'hi': 1e9}})
        flip = stf.sensitivity('btc_dominance_pct', bb, {'result': {'est': -e, 'lo': -1e9, 'hi': 1e9}})
        far = stf.sensitivity('btc_dominance_pct', bb, {'result': {'est': e, 'lo': (1e6 if e > 0 else -1e7), 'hi': (1e7 if e > 0 else -1e6)}})
        check('F2: the inconsistent branch fires on a sign flip and on a disjoint interval (each leg alone)',
              real['reading'] == 'consistent' and flip['reading'] == 'inconsistent' and not flip['sign_agrees']
              and flip['intervals_overlap'] and far['reading'] == 'inconsistent' and far['sign_agrees']
              and not far['intervals_overlap'], json.dumps([real['reading'], flip['reading'], far['reading']]))
        badix = {'entries': [{'phase': 'train', 'bounds': dict(frozen_bounds(ix), mcap_momentum=[0, 1])}]}
        try:
            frozen_bounds(badix); check('F3: bounds from another input list refuse with a named reason', False)
        except SystemExit as ex:
            check('F3: bounds from another input list refuse with a named reason', 'another version of the input list' in str(ex), str(ex))
        dic = test.get('decision_interval_check', {})
        check('test records the realized decision-interval SE against the pre-registered one (post hoc, labelled)',
              all(set(dic.get(k, {}).get('observed_se_pp', {})) == {'decision_block1', 'decision_block2', 'negative_control'}
                  and all(v is not None for v in dic[k]['ratio_to_used'].values())
                  and all(abs(dic[k]['gap_if_se_scaled_by_ratio_pp'][n] - (HURDLE_PP + r * (dic[k]['published_min_retainable_gap_pp'] - HURDLE_PP))) < 1e-9
                          for n, r in dic[k]['ratio_to_used'].items())
                  for k in INPUTS) and 'POST HOC' in dic.get('label', '') and 'PER COMPARATOR' in dic.get('label', '') and 'ONE observation on this run' in dic.get('label', ''),
              json.dumps({k: {n: round(v, 2) for n, v in dic[k]['ratio_to_used'].items()} for k in INPUTS if k in dic}))
        fam = test['family']
        check('family has 144 looks, three decide', len(fam) == 144 and
              sum(1 for L in fam if L['label'] == 'DECISION') == 3,
              f"looks={len(fam)} decision={sum(1 for L in fam if L['label'] == 'DECISION')}")
        sig = [e for e in ix['entries'] if e['phase'] == 'sigma'][0]
        pl = sig.get('placebo', {})
        check('sigma_d, the B5 formula and the per-input placebo MDG are recorded before train, at the two-sided level',
              all(pl.get(k, {}).get('min_retainable_gap_pp') for k in INPUTS) and abs(sig['z_decision_two_sided'] - 2.394) < 0.01 and
              [e['phase'] for e in ix['entries']].index('sigma') < [e['phase'] for e in ix['entries']].index('train'),
              f"sigma_d={sig['sigma_d_pp']:.3f}pp b5_mdg={sig['b5_formula']['min_detectable_gap_pp']:.3f}pp placebo_mdg=" +
              json.dumps({k: round(pl[k]['min_retainable_gap_pp'], 3) for k in INPUTS}))
        check('the published gap includes the hurdle, and the test-size SE is measured on three sub-windows, not assumed',
              all(abs(pl[k]['min_retainable_gap_pp'] - HURDLE_PP - pl[k]['min_detectable_gap_vs_zero_pp']) < 1e-9
                  and len(pl[k]['se_test_measured_pp']['sd_pp']) == 3
                  and pl[k]['se_test_used_pp'] >= max([pl[k]['se_test_scaled_sqrt_pp']] + pl[k]['se_test_measured_pp']['sd_pp']) - 1e-12
                  and pl[k]['placebo_mean_pp'] is not None and pl[k]['validation_cell_shares']
                  and len(pl[k]['se_from_decision_interval_pp']['per_window_block']) == 6
                  and pl[k]['se_test_used_pp'] >= pl[k]['se_from_decision_interval_pp']['max_pp'] * pl[k]['cell_factor'] - 1e-12
                  and pl[k]['measurements_unavailable'] == [] and 'SPREAD LEG' in pl[k]['label']
                  and 'missing-look refusal' in pl[k]['label'] and 'void gate' in pl[k]['label'] for k in INPUTS),
              json.dumps({k: {'scaled': round(pl[k]['se_test_scaled_sqrt_pp'], 3),
                              'decision_interval_max': round(pl[k]['se_from_decision_interval_pp']['max_pp'], 3),
                              'cell_factor': round(pl[k]['cell_factor'], 4),
                              'measured': [round(x, 3) for x in pl[k]['se_test_measured_pp']['sd_pp']],
                              'shares': [round(x, 3) for x in pl[k]['validation_cell_shares']],
                              'mean_over_se': round(pl[k]['placebo_mean_over_se'], 2)} for k in INPUTS}))
        # B5 (i): a missing observed-only leg refuses instead of deciding on the other leg
        class Half(Study):
            def look(self, name, b, h, split, leg, level, regime=None, exclude_sub=False, block=1, seed=SEED):
                L = super().look(name, b, h, split, leg, level, regime, exclude_sub, block, seed)
                if exclude_sub: L['result'] = None
                return L
        objs, tms, ser2, _, qts, spl, _, _ = build(argparse.Namespace(macro=paths, quotes=qp, cutoff=base[base.index('--cutoff') + 1],
                                                                     epoch_start=base[base.index('--epoch-start') + 1]))
        hd = Half(tms, ser2, qts, spl).decide('btc_dominance_pct', frozen_bounds(ix)['btc_dominance_pct'])
        # since judgement call 1 (Langston 1586451867813285961) every substituted-excluded look decides, so all four refuse
        check('a missing observed-only look refuses on every leg (no silent one-leg decision)',
              hd['outcome'] == 'no_result' and hd.get('missing_looks') == ['spread_1d_observed_only', 'spread_2d_observed_only',
                                                                            'validation_observed_only', 'absolute_observed_only'],
              json.dumps(hd.get('missing_looks')))
        try:
            main(['test'] + base); check('a second test opening refuses', False)
        except SystemExit as e:
            check('a second test opening refuses', 'opened once' in str(e), str(e))
        # mutation: an effect-free world must not retain the planted input
        tmp2 = os.path.join(tmp, 'null'); os.makedirs(tmp2)
        paths2, qp2 = synth(tmp2, effect_pp=0.0, seed=11)
        idx2 = os.path.join(tmp2, 'ix.json')
        base2 = ['--macro', *paths2, '--quotes', qp2, '--index', idx2, '--cutoff', '2026-09-13T00:00:00Z',
                 '--epoch-start', '2026-05-16T00:00:00Z']
        for ph in ORDER: main([ph] + base2)
        t2 = index_read(idx2)['entries'][-1]
        out2 = {d['input']: d['outcome'] for d in t2['decisions']}
        check('null world: nothing retained, and the controls still behave', not t2['void'] and
              all(v != 'retain' for v in out2.values()), json.dumps(out2))
        # fee-blocked world: the same planted spread, no market drift -> spread passes, top tertile below costs
        tmp3 = os.path.join(tmp, 'fee'); os.makedirs(tmp3)
        paths3, qp3 = synth(tmp3, drift_pp=0.0, seed=7)
        idx3 = os.path.join(tmp3, 'ix.json')
        base3 = ['--macro', *paths3, '--quotes', qp3, '--index', idx3, '--cutoff', '2026-09-13T00:00:00Z',
                 '--epoch-start', '2026-05-16T00:00:00Z']
        for ph in ORDER: main([ph] + base3)
        d3 = {d['input']: d for d in index_read(idx3)['entries'][-1]['decisions']}
        b3 = d3.get('btc_dominance_pct', {})
        check('no market drift: planted input is parked fee-blocked, with a fee level to clear',
              b3.get('outcome') == 'park_fee_blocked' and b3.get('fee_per_side_to_clear') is not None,
              json.dumps({'outcome': b3.get('outcome'), 'fee_per_side_to_clear': b3.get('fee_per_side_to_clear')}))
        negabs = {k: v for k, v in d3.items() if 'looks' in v and min(v['looks'][3]['result']['est'], v['looks'][4]['result']['est']) < 0}
        check('fee-to-clear is reported wherever the worse absolute leg is negative, not only when fee-blocked',
              negabs and all('fee_per_side_to_clear' in v for v in negabs.values()),
              json.dumps({k: [v['outcome'], v.get('fee_per_side_to_clear'), v.get('fee_per_side_to_clear_reason')] for k, v in negabs.items()}))
    bad = [n for n, ok in results if not ok]
    print(f'SELFTEST {len(results) - len(bad)}/{len(results)} PASS' + (f' — FAILED: {bad}' if bad else ''))
    return 1 if bad else 0

if __name__ == '__main__':
    sys.exit(main() or 0)
