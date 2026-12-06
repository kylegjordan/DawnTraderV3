# B-ACCUMULATION-GATE (row 125) Step 3 P-7: the per-cell verdict. Dry run on today's corpus, pre-restart, NOT decision-grade.
# Composes committed CSVs only (no database read of its own):
#   p6_states.csv      the 38-cell x 2-population state table (P-6)
#   p4_hot_states.csv  the epoch start per population x class (P-4; dated by deploy, AF rule 7)
#   cell_active.csv    ACTIVE first_in_epoch per cell (min opened_at, not in register, in epoch)
#   p6_vts.csv         VTS first_in_epoch per cell (min opened_at, in epoch)
# THE RULE (scope §3, F-5; pre-audit §4.7). Three verdicts, and the floor is NEVER chosen here (scope :101):
#   MET                       n_with_field >= the consuming row's REGISTERED floor
#   UNDERPOWERED              observable, n_with_field below that floor; the projection to the floor is printed
#   STRUCTURALLY UNOBSERVED   no eligible outcome in the window: a projected date has an empty denominator; published as
#                             "no organic path at this configuration", with NO projection
# Applied to the P-6 states (Langston Step 4 ruling 1579235123444977835, C-1 and the rendering condition):
#   zero_eligible  -> STRUCTURALLY UNOBSERVED (scope §3 item 5 verbatim: no eligible outcome in its window)
#   missing_field  -> FIELD UNOBSERVED (instrument). Eligible rows exist and none carries the field, so what is
#                     unobserved is the INSTRUMENT's capture, not the strategy's path: the cell traded. It is NOT
#                     STRUCTURALLY UNOBSERVED (C-1 refused that mapping) and it carries NO rate claim (n is tiny; the
#                     one live case is VTS crypto sma_trend_ride, n_eligible 1, unlinked by md_expiry).
#   observed       -> UNDECIDED, floor not registered. No verdict: no consumer row (126-154a) has registered a floor,
#                     so neither MET nor UNDERPOWERED can be decided in Part A. Each consumer row defines its own cell
#                     and registers its own floor at its Step 1/2 (scope :101, §3 item 3), so the owing row is the
#                     consuming row, 126-154a, and no single row number is attributable per cell here. The rates are
#                     printed so the projection is one division once a floor exists. No projected date is printed,
#                     and none against the KD-159 illustration of 30.
# TWO RATES, and neither is the admissibility rate (C-2). A cell that first traded mid-epoch was not necessarily
#   admissible from the epoch start, so:
#   rate_per_30d_from_epoch_start  n_with_field over (cut - epoch start). Understates a cell admitted mid-epoch.
#   rate_per_30d_from_first_open   n_with_field over (cut - the cell's own first in-epoch open). Its window opens on
#                                  the cell's first event, which it then counts, so it leans high, most at small n.
#   The admissibility rate lies between the two. It needs each cell's switch-on record (row 52), not read in Part A,
#   so NEITHER column is to be divided into a floor unqualified: a projection made from them is a bracket, not a date.
# WINDOW: epoch start (deploy-dated) to the cut 2026-12-06 11:00Z, the same cut as cell_active.sql and p6_vts.sql.
#   Rows are counted in-epoch by opened_at in both sources, so the window is measured from the same edge.
# usage: python p7_verdicts.py <evidence dir> <out csv>
import csv, os, sys
from datetime import datetime, timezone

ev, out = sys.argv[1], sys.argv[2]
CUT = datetime(2026, 12, 6, 11, 0, 0, tzinfo=timezone.utc)

def rows(name):
    with open(os.path.join(ev, name), newline='', encoding='utf-8') as f:
        r = [x for x in csv.reader(f) if x and x != ['SET']]
    return [dict(zip(r[0], x)) for x in r[1:]]

def ts(s):
    s = s.strip()
    if s.endswith('+00'):
        s = s[:-3] + '+00:00'
    t = datetime.fromisoformat(s)
    assert t.tzinfo is not None, s
    return t

# epoch start per (population, class): the trade table's row (ACTIVE closed_trades, VTS vts_open_trades)
TBL = {'ACTIVE': 'closed_trades', 'VTS': 'vts_open_trades'}
ep = {}
for d in rows('p4_hot_states.csv'):
    if d['tbl'] == TBL[d['population']]:
        ep[(d['population'], d['cls'])] = ts(d['epoch_start'])
assert len(ep) == 4, ep

# first in-epoch open per cell, from the two cell extracts
first = {}
for d in rows('cell_active.csv'):
    if d['metric'] == 'first_in_epoch' and d['first_opened']:
        first[('ACTIVE', d['cls'], d['strat'])] = ts(d['first_opened'])
for d in rows('p6_vts.csv'):
    if d['first_in_epoch']:
        first[('VTS', d['cls'], d['strat'])] = ts(d['first_in_epoch'])

H = ['population', 'cls', 'strat', 'p6_state', 'n_eligible', 'n_with_field', 'window_start', 'window_days',
     'rate_per_30d_from_epoch_start', 'first_in_epoch', 'days_from_first_open', 'rate_per_30d_from_first_open',
     'verdict', 'projection', 'note']
out_rows = []
for d in rows('p6_states.csv'):
    if d['population'] not in ('ACTIVE', 'VTS'):
        continue
    pop, cls = d['population'], d['cls']
    start = ep[(pop, cls)]
    days = (CUT - start).total_seconds() / 86400
    n_el, n_wf, st = int(d['n_eligible']), int(d['n_with_field']), d['state']
    note = d['note']
    f0 = first.get((pop, cls, d['strat']))
    # a cell with eligible rows must have a first open, and it must sit inside the window; a cell with none must not
    assert (f0 is not None) == (n_el > 0), (pop, cls, d['strat'], n_el, f0)
    assert f0 is None or start <= f0 < CUT, (pop, cls, d['strat'], f0)
    f0_s = f0.strftime('%Y-%m-%d %H:%M:%SZ') if f0 else ''
    fdays = (CUT - f0).total_seconds() / 86400 if f0 else None
    rate_ep = rate_f0 = fdays_s = ''
    if st == 'zero_eligible':
        verdict, proj = 'STRUCTURALLY UNOBSERVED', 'none (no eligible outcome in the window)'
    elif st == 'missing_field':
        verdict = 'FIELD UNOBSERVED (instrument)'
        proj = 'none (eligible rows exist, none carries the field; no rate claim)'
        fdays_s = f'{fdays:.2f}'
    elif st == 'observed':
        verdict = 'UNDECIDED - floor not registered (owed: the consuming row, 126-154a)'
        proj = 'owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date'
        rate_ep = f'{n_wf / days * 30:.2f}'
        fdays_s = f'{fdays:.2f}'
        rate_f0 = f'{n_wf / fdays * 30:.2f}'
    else:
        raise SystemExit(f'unknown P-6 state {st!r}')
    out_rows.append([pop, cls, d['strat'], st, n_el, n_wf, start.strftime('%Y-%m-%d %H:%M:%SZ'), f'{days:.2f}',
                     rate_ep, f0_s, fdays_s, rate_f0, verdict, proj, note])

assert len(out_rows) == 76, len(out_rows)  # 38 cells x 2 populations, nothing dropped

with open(out, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, lineterminator='\n')
    w.writerow(H)
    w.writerows(out_rows)

from collections import Counter
for pop in ('ACTIVE', 'VTS'):
    print(pop, dict(Counter(r[12] for r in out_rows if r[0] == pop)))
und = sum(1 for r in out_rows if r[12].startswith('UNDECIDED'))
fu = sum(1 for r in out_rows if r[12].startswith('FIELD UNOBSERVED'))
su = sum(1 for r in out_rows if r[12] == 'STRUCTURALLY UNOBSERVED')
assert und + fu + su == len(out_rows)
print(f'{und} of {len(out_rows)} cells carry no verdict (floor not registered); {fu} carries none because the instrument '
      f'did not observe the field; {su} are STRUCTURALLY UNOBSERVED')
print('rows', len(out_rows))
