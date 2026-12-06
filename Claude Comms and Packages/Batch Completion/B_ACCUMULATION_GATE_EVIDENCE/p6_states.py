# B-ACCUMULATION-GATE (row 125) Step 3 P-6: the per-cell state table. Dry run on today's corpus, pre-restart, NOT decision-grade.
# Composes committed CSVs only (no database read of its own):
#   cell_active.csv  ACTIVE cells (closed_trades, paper, register-excluded, epoch by deploy)
#   p6_vts.csv       VTS cells with the outcome link applied (exit_decision_archive)
#   f2_defaults.csv  calibration_state values per table and class (CALIB rows)
# UNIVERSE: 38 cells = the 19 canonical strategies in server/services/strategy-sync.ts CORE_STRATEGIES x 2 classes
#   (crypto_spot, xstock_spot), the same 38 the KD-159 receipt used (scope §2). A cell with no row in the source is
#   ZERO ELIGIBLE, never zero-with-field.
# STATES (scope objective 6; pre-audit §4.6), decided in this order:
#   zero_eligible    n_eligible = 0
#   missing_field    n_eligible > 0 and n_with_field = 0
#   observed         n_with_field > 0; its MET / UNDERPOWERED verdict needs the consumer row's REGISTERED floor (P-7).
#   The column illustrative_floor_30 compares n_with_field with 30, the KD-159 illustration ONLY (scope §4), so the
#   "insufficient observed outcomes" state has a real instance here. It is not a registered floor and decides nothing.
# n_eligible   = ACTIVE n_total_in_epoch ; VTS n_total_in_epoch
# n_with_field = ACTIVE w_net_pnl (the outcome field) ; VTS n_linked (an exit_decision_archive row exists)
# Source-level rows follow the cells: REJECTED (unavailable source), calibration_state (present-by-default),
#   the per-source hot-start verdicts (P-4), and the warm read of the archives (KD-163, owed).
# usage: python p6_states.py <evidence dir> <out csv>
import csv, os, sys
from collections import defaultdict

ev, out = sys.argv[1], sys.argv[2]
CORE = ['vwap_pullback', 'abcd_long', 'sma_trend_ride', 'breakout', 'mean_reversion', 'range_trade', 'vwap_bounce',
        'liquidity_trap', 'dhma', 'morning_star', 'inside_bar_reversal', 'support_bounce', 'pivot_shift',
        'reverse_impulse', 'defensive_hedge', 'adaptive_flow', 'volatility_edge', 'strong_bull_trend', 'orb']
CLASSES = ['crypto_spot', 'xstock_spot']
assert len(CORE) == 19 and len(set(CORE)) == 19

def rows(name):
    with open(os.path.join(ev, name), newline='', encoding='utf-8') as f:
        r = [x for x in csv.reader(f) if x and x != ['SET']]
    return [dict(zip(r[0], x)) for x in r[1:]]

act = defaultdict(dict)
for d in rows('cell_active.csv'):
    act[(d['cls'], d['strat'])][d['metric']] = int(d['n'])
vts = {(d['cls'], d['strat']): d for d in rows('p6_vts.csv')}

for src, keys in (('cell_active.csv', act), ('p6_vts.csv', vts)):
    stray = [k for k in keys if k[0] not in CLASSES or k[1] not in CORE]
    assert not stray, f'{src}: cell outside the 38-cell universe: {stray}'

def state(n_el, n_wf):
    if n_el == 0:
        return 'zero_eligible'
    if n_wf == 0:
        return 'missing_field'
    return 'observed'

out_rows = []
H = ['population', 'cls', 'strat', 'n_eligible', 'with_field_basis', 'n_with_field', 'state', 'illustrative_floor_30', 'note']
for pop in ('ACTIVE', 'VTS'):
    for cls in CLASSES:
        for s in CORE:
            note = ''
            if pop == 'ACTIVE':
                m = act.get((cls, s))
                n_el, n_wf = (m['n_total_in_epoch'], m['w_net_pnl']) if m else (0, 0)
                basis = 'net_pnl is not null'
                if not m:
                    note = 'no booked paper close in the extract before the cut'
            else:
                d = vts.get((cls, s))
                n_el, n_wf = (int(d['n_total_in_epoch']), int(d['n_linked'])) if d else (0, 0)
                basis = 'exit_decision_archive row exists'
                if not d:
                    note = 'no closed VTS row before the cut'
                elif n_el == 0:
                    note = f"{d['n_total']} closed rows, all before the epoch boundary"
                elif n_wf < n_el:
                    note = (f"unlinked: md_expiry {d['unl_md_expiry']}, weekend {d['unl_weekend']}, "
                            f"late {d['unl_late']}, other {d['unl_other']}")
                assert not d or n_el == n_wf + sum(int(d[k]) for k in ('unl_md_expiry', 'unl_weekend', 'unl_late', 'unl_other'))
            if s == 'orb' and cls == 'crypto_spot':
                note = (note + '; ' if note else '') + 'orb is xstock_spot only (strategy-sync.ts, B79.0d)'
            st = state(n_el, n_wf)
            ill = '' if st != 'observed' else ('>= 30' if n_wf >= 30 else '< 30: insufficient observed outcomes at the illustration')
            out_rows.append([pop, cls, s, n_el, basis, n_wf, st, ill, note])

for cls in CLASSES:
    for site in ('A1 SQE birth', 'B1 RTB refresh', 'C1 open gate'):
        for grade in ('Fill-bounded', 'Price-only', 'Unobservable'):
            out_rows.append(['REJECTED', cls, f'{site} / {grade}', '', '', '', 'unavailable_source', '',
                             'row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists'])

for d in rows('f2_defaults.csv'):
    if d['k'] == 'CALIB' and d['t'] in ('closed_trades', 'vts_open_trades'):
        out_rows.append(['FIELD calibration_state', d['c'], d['t'], d['n'], f"value = {d['v']}", 0,
                         'missing_field (present-by-default)', '',
                         'every row carries the column DEFAULT; writer census in the pre-audit field table (only writer '
                         'is exit-strategy-replay-service.ts into exit_strategy_alternates), so it never counts as n_with_field'])

# P-4: the fail-closed hot-start check (p4_hot_check.py -> p4_hot_states.csv). A cell whose source no longer holds its
# whole epoch is published as expired, never as a count; a refused key refuses the cell.
for d in rows('p4_hot_states.csv'):
    out_rows.append(['SOURCE', f"{d['population']} {d['cls']}", d['tbl'], '', d['key_name'] + ' = ' + d['key_days'], '',
                     d['state'], '', f"epoch {d['epoch_start']}; hot start {d['hot_start']}; "
                     f"complete from hot until {d['hot_until']}"])
out_rows.append(['SOURCE', 'archives', 'warm copy of known-incomplete basis', '', '', '', 'owed: KD-163 read', '',
                 'KD-163 rehydrate read with completeness_basis printed beside the count'])

with open(out, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, lineterminator='\n')
    w.writerow(H)
    w.writerows(out_rows)

cells = [r for r in out_rows if r[0] in ('ACTIVE', 'VTS')]
for pop in ('ACTIVE', 'VTS'):
    c = defaultdict(int)
    for r in cells:
        if r[0] == pop:
            c[r[6]] += 1
            if r[7].startswith('<'):
                c['observed, < 30'] += 1
    print(pop, dict(c))
print('rows', len(out_rows))
