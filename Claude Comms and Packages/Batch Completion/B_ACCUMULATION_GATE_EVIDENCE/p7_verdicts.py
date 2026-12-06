# B-ACCUMULATION-GATE (row 125) Step 3 P-7: the per-cell verdict. Dry run on today's corpus, pre-restart, NOT decision-grade.
# Composes committed CSVs only (no database read of its own):
#   p6_states.csv      the 38-cell x 2-population state table (P-6)
#   p4_hot_states.csv  the epoch start per population x class (P-4; dated by deploy, AF rule 7)
# THE RULE (scope §3, F-5; pre-audit §4.7). Three verdicts, and the floor is NEVER chosen here (scope :101):
#   MET                       n_with_field >= the consuming row's REGISTERED floor
#   UNDERPOWERED              observable, n_with_field below that floor; the projection to the floor is printed
#   STRUCTURALLY UNOBSERVED   no field-present outcome in the window: the rate is zero, so a projected date has an empty
#                             denominator; published as "no organic path at this configuration", with NO projection
# Applied to the P-6 states:
#   zero_eligible  -> STRUCTURALLY UNOBSERVED (scope §3 item 5 verbatim: no eligible outcome in its window)
#   missing_field  -> STRUCTURALLY UNOBSERVED for that field (eligible rows exist, none carries the field, so the
#                     field-present rate is zero; the same empty denominator). This application of item 5 to the
#                     missing-field state is put to Langston at Step 4; it is not taken as settled here.
#   observed       -> FLOOR NOT REGISTERED. No consumer row (126-154a) has registered a floor yet, so neither MET nor
#                     UNDERPOWERED can be decided in Part A. The rate is printed so the projection is one division once
#                     a floor exists: days_to_floor = (floor - n_with_field) / rate_per_day. No projected date is printed,
#                     and none is printed against the KD-159 illustration of 30 (scope :101: illustration only).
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
    return datetime.strptime(s.replace('+00', '+0000'), '%Y-%m-%d %H:%M:%S%z')

# epoch start per (population, class): the trade table's row (ACTIVE closed_trades, VTS vts_open_trades)
TBL = {'ACTIVE': 'closed_trades', 'VTS': 'vts_open_trades'}
ep = {}
for d in rows('p4_hot_states.csv'):
    if d['tbl'] == TBL[d['population']]:
        ep[(d['population'], d['cls'])] = ts(d['epoch_start'])
assert len(ep) == 4, ep

H = ['population', 'cls', 'strat', 'p6_state', 'n_eligible', 'n_with_field', 'window_start', 'window_days',
     'rate_with_field_per_30d', 'verdict', 'projection', 'note']
out_rows = []
for d in rows('p6_states.csv'):
    if d['population'] not in ('ACTIVE', 'VTS'):
        continue
    pop, cls = d['population'], d['cls']
    start = ep[(pop, cls)]
    days = (CUT - start).total_seconds() / 86400
    n_el, n_wf, st = int(d['n_eligible']), int(d['n_with_field']), d['state']
    note = d['note']
    if st == 'zero_eligible':
        verdict, proj = 'STRUCTURALLY UNOBSERVED', 'none (no eligible outcome in the window)'
        rate = ''
    elif st == 'missing_field':
        verdict, proj = 'STRUCTURALLY UNOBSERVED', 'none (eligible rows, none field-present; rate zero)'
        rate = '0'
    elif st == 'observed':
        verdict = 'FLOOR NOT REGISTERED'
        proj = 'owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor'
        rate = f'{n_wf / days * 30:.2f}'
    else:
        raise SystemExit(f'unknown P-6 state {st!r}')
    out_rows.append([pop, cls, d['strat'], st, n_el, n_wf, start.strftime('%Y-%m-%d %H:%M:%SZ'), f'{days:.2f}',
                     rate, verdict, proj, note])

assert len(out_rows) == 76, len(out_rows)  # 38 cells x 2 populations, nothing dropped

with open(out, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, lineterminator='\n')
    w.writerow(H)
    w.writerows(out_rows)

from collections import Counter
for pop in ('ACTIVE', 'VTS'):
    print(pop, dict(Counter(r[9] for r in out_rows if r[0] == pop)))
print('rows', len(out_rows))
