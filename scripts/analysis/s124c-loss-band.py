#!/usr/bin/env python3
"""S-124c - the registered loss band for the warm objects not proven complete (row 124c obj 8, study record 2.4).

READ-ONLY, OUTSIDE THE APP. No database, no network. Two modes:
  band    <per_day.json> <proven_from YYYY-MM-DD> <stat> [<stat> ...]
          per_day.json maps day -> {stat: value}. Days on or after proven_from are the PROVEN reference.
  macro   <proven_from YYYY-MM-DD> <macro_feed_archive .jsonl.gz> ...
          the dry run Langston asked for (1586451867813285961): the same band applied to the macro store, whose
          proof structure is the same (May-Aug unverified-legacy, Sep-Oct source-count-matched) and which is already
          held locally, so the instrument is shown on known data before any snapshot or scan object is downloaded.
  selftest

THE RULE (registered before any warm snapshot or scan object is opened):
- for each statistic the band is the LARGEST value over proven days (larger = worse for every statistic used here;
  a statistic where smaller is worse is passed negated, e.g. modal share as `neg_modal_share`);
- an unproven day EXCEEDS when its value is above that band. Under no difference each day exceeds with probability at
  most p0 = 1 / (n_proven + 1);
- an unproven month is FLAGGED on a statistic when P(X >= exceeding days), X ~ binomial(n_days, p0), is below ALPHA;
- a day whose statistic is undefined (None - e.g. an empty move-tertile cell for a top-minus-bottom statistic) is
  NOT in n_days and is counted as `undefined_days` beside it; it neither exceeds nor dilutes;
- FAMILY: months x statistics x stores tests are run. Under the null the chance of at least one flag somewhere is
  reported as `family_null_any_flag` (computed from each test's own exact discrete tail, not from ALPHA). A single flag
  in a large family carries near-zero weight on its own; it is published, and acts only through the registered
  consequence (study record 2.4), never through the decision.
"""
import datetime as dt
import importlib.util
import json
import math
import os
import sys
from collections import Counter

ALPHA = 0.01

def binom_tail(n, k, p):
    """P(X >= k), X ~ binomial(n, p)."""
    if k <= 0: return 1.0
    return sum(math.comb(n, i) * p ** i * (1 - p) ** (n - i) for i in range(k, n + 1))

def null_flag_prob(n, p, alpha=ALPHA):
    """Under the null, the exact probability that this test flags: P(tail(X) < alpha)."""
    kmin = next((k for k in range(n + 1) if binom_tail(n, k, p) < alpha), None)
    return 0.0 if kmin is None else binom_tail(n, kmin, p)

def band(per_day, proven_from, stats, alpha=ALPHA):
    proven = {d: v for d, v in per_day.items() if d >= proven_from}
    unproven = {d: v for d, v in per_day.items() if d < proven_from}
    out, nulls = {}, []
    for st in stats:
        ref = [v[st] for v in proven.values() if v.get(st) is not None]
        if not ref:
            out[st] = {'refused': 'no proven day carries this statistic'}; continue
        bmax = max(ref); p0 = 1 / (len(ref) + 1)
        months = {}
        for d, v in sorted(unproven.items()):
            m = months.setdefault(d[:7], {'n_days': 0, 'undefined_days': 0, 'exceeding_days': []})
            x = v.get(st)
            if x is None: m['undefined_days'] += 1; continue
            m['n_days'] += 1
            if x > bmax: m['exceeding_days'].append(d)
        for k, m in months.items():
            m['tail_p'] = binom_tail(m['n_days'], len(m['exceeding_days']), p0)
            m['flagged'] = m['tail_p'] < alpha
            nulls.append(null_flag_prob(m['n_days'], p0, alpha))
        out[st] = {'proven_days': len(ref), 'band_max': bmax, 'p0': p0, 'months': months}
    fam = 1 - math.prod(1 - q for q in nulls) if nulls else None
    return {'rule': f'month flagged when binomial(n_days, 1/(n_proven+1)) upper tail of exceeding days < {alpha}',
            'tests': len(nulls), 'family_null_any_flag': fam, 'per_stat': out}

def macro_days(paths):
    here = os.path.dirname(os.path.abspath(__file__))
    spec = importlib.util.spec_from_file_location('mr', os.path.join(here, 's124c-macro-retest.py'))
    mr = importlib.util.module_from_spec(spec); spec.loader.exec_module(mr)
    _, times, series, _ = mr.load_macro(paths)
    cov = mr.coverage(times, series)
    by_day = {}
    for a, b in zip(times, times[1:]):
        if a.date() == b.date(): by_day.setdefault(a.date().isoformat(), []).append((b - a).total_seconds())
    days = {}
    edges = (min(cov), max(cov)) if cov else ()
    for d, c in cov.items():
        iv = by_day.get(d, [])
        modal = Counter(round(x) for x in iv if x > 0).most_common(1)
        ms = (sum(1 for x in iv if abs(x - modal[0][0]) <= 0.1 * modal[0][0]) / len(iv)) if modal else None
        days[d] = {'max_gap_s': c['max_gap_s'], 'gaps_gt90s': c['gaps_gt90s'], 'gaps_gt300s': c['gaps_gt300s'],
                   'stale_share': c['stale'] / c['minutes'] if c['minutes'] else None,
                   # the store's first and last covered day are partial by construction, not loss (Langston finding 3)
                   'missing_minutes': None if d in edges else max(0, 1440 - c['minutes']),
                   'modal_s': modal[0][0] if modal else None, 'neg_modal_share': -ms if ms is not None else None,
                   'mcap_change_60m_exact_zero_share': c.get('mcap_change_60m_exact_zero_share')}
    return days

# fleet statistics are a snapshot-store concern; the macro store is one series, so its own gaps play that role
MACRO_STATS = ('max_gap_s', 'gaps_gt90s', 'gaps_gt300s', 'stale_share', 'missing_minutes', 'neg_modal_share',
               'mcap_change_60m_exact_zero_share')

def selftest():
    ok = []
    def check(name, cond, got=''):
        ok.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name + ' ' + str(got))
    check('binomial tail', abs(binom_tail(31, 1, 1 / 62) - (1 - (61 / 62) ** 31)) < 1e-12 and binom_tail(5, 0, .3) == 1.0)
    pd = {f'2026-09-{i:02d}': {'g': 10.0 + i % 3} for i in range(1, 31)}
    pd.update({f'2026-10-{i:02d}': {'g': 10.0 + i % 3} for i in range(1, 32)})
    pd.update({f'2026-07-{i:02d}': {'g': 10.0} for i in range(1, 32)}); pd['2026-07-15']['g'] = 16718.0
    pd.update({f'2026-08-{i:02d}': {'g': (99.0 if i <= 6 else 10.0)} for i in range(1, 32)})
    pd['2026-08-20']['g'] = None
    r = band(pd, '2026-09-01', ['g'])['per_stat']['g']
    jul, aug = r['months']['2026-07'], r['months']['2026-08']
    check('one outage day exceeds but does not flag a month (known event, P ~ 0.40)',
          jul['exceeding_days'] == ['2026-07-15'] and not jul['flagged'] and 0.39 < jul['tail_p'] < 0.41, json.dumps(jul))
    check('six exceeding days flag a month; an undefined day is counted apart, not in n_days',
          aug['flagged'] and len(aug['exceeding_days']) == 6 and aug['n_days'] == 30 and aug['undefined_days'] == 1, json.dumps(aug))
    b = band(pd, '2026-09-01', ['g'])
    check('family null probability is reported from the exact discrete tails', 0 < b['family_null_any_flag'] < 0.05 and b['tests'] == 2,
          b['family_null_any_flag'])
    return 0 if all(ok) else 1

def main(argv):
    if argv[:1] == ['selftest']: return selftest()
    if len(argv) >= 4 and argv[0] == 'band':
        print(json.dumps(band(json.load(open(argv[1])), argv[2], argv[3:]), indent=1, sort_keys=True)); return 0
    if len(argv) >= 3 and argv[0] == 'macro':
        days = macro_days(argv[2:])
        res = band(days, argv[1], MACRO_STATS)
        res['per_day'] = days
        print(json.dumps(res, indent=1, sort_keys=True, default=str)); return 0
    sys.exit(__doc__)

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
