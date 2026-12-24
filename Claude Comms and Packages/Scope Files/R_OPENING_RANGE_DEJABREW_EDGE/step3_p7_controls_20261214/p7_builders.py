#!/usr/bin/env python3
"""R-OPENING-RANGE-DEJABREW-EDGE P7b - the bar-level trade builders for the controls (P7_NOTES §2, AMD-6 D3/D4).

Rung 1 (bars) only; rung-2 pricing of these trades is wired later through p6b_price.lookup. Nothing runs at import.
A morning's bars are a dict {minute datetime: (open, high, low, close)}, the same shape walk19a reads; o is that
morning's open (p6b_price.open_utc). Long only: the study grades the long side (scope §5 item 1), so a short break is
reported as `short_break`, never priced.

  lookahead(m, o)     D3. The honest rule (walk19a, unchanged) and, on the same morning and the same rule-A exit:
                      the frozen plant (enter at the signal bar's CLOSE) and the graded plant (enter at the signal bar's
                      OPEN). Also the diagnostic gap close(signal) -> open(signal + 1).
  placebo(m, o)       (4b). walk19a(m, o + 60 min), unchanged: range o+60..74, break o+75..119, A = entry + 9,
                      B walks to o+149. Every offset comes from walk19a's own code; nothing is re-implemented.
  control_walk(m, o, mm)
                      (4a). A long entered at the open of bar o+mm on a morning with no break, under the rule's A and
                      B (stop = that morning's range low, target = entry + risk, walk to o+89, both-hit = stop). Its
                      B loop is walk19a's, copied; test_p7_builders proves it equals walk19a on a break morning.
  no_break(m, o)      True when walk19a finds no event on the morning (the only mornings 4a and its placebo comparator
                      draw controls from).
"""
import importlib.util
import os
from datetime import timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
PRICING = os.path.join(os.path.dirname(HERE), 'step3_p6b_pricing_20261214', 'p6b_price.py')
PLACEBO_SHIFT = timedelta(minutes=60)


def load_pricing(path=PRICING):
    """Import p6b_price for its helpers. The import runs nothing (test_p7b_import_smoke.py, case 1)."""
    spec = importlib.util.spec_from_file_location('p6b_price', path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


_P = None


def pricing():
    global _P
    if _P is None:
        _P = load_pricing()
    return _P


def lookahead(m, o):
    """D3 pair on one morning. Returns the walk19a status when there is no long event."""
    w = pricing().walk19a(m, o)
    if w.get('status') != 'event':
        return {'status': w.get('status')}
    if w['side'] != 1:
        return {'status': 'short_break'}
    sig, ent, aex = w['signal_t'], w['entry_t'], w['a_exit_t']
    exit_a = m[aex][3]
    honest = w['entry']
    sig_open, sig_close = m[sig][0], m[sig][3]
    return {'status': 'event', 'signal_t': sig, 'entry_t': ent, 'a_exit_t': aex,
            'honest_entry': honest, 'honest_a': w['a_gross'],
            'close_entry': sig_close, 'close_a': (exit_a - sig_close) / sig_close,
            'open_entry': sig_open, 'open_a': (exit_a - sig_open) / sig_open,
            'paired_open_minus_honest': (exit_a - sig_open) / sig_open - w['a_gross'],
            'paired_close_minus_honest': (exit_a - sig_close) / sig_close - w['a_gross'],
            'gap_close_to_next_open': (honest - sig_close) / sig_close}


def placebo(m, o):
    """(4b): the rule exactly as walk19a runs it, one hour later."""
    return pricing().walk19a(m, o + PLACEBO_SHIFT)


def no_break(m, o):
    return pricing().walk19a(m, o).get('status') == 'no_event'


def control_walk(m, o, mm):
    """(4a): a long at the open of bar o+mm, the rule's A and B. The caller passes only no-break mornings."""
    rng = [o + timedelta(minutes=i) for i in range(15)]
    if not all(x in m for x in rng):
        return {'status': 'data_gap'}
    lo = min(m[x][2] for x in rng)
    entry_t = o + timedelta(minutes=mm)
    a_bars = [entry_t + timedelta(minutes=i) for i in range(10)]
    if not all(x in m for x in a_bars):
        return {'status': 'data_gap_after_entry'}
    entry = m[entry_t][0]
    exit_a = m[a_bars[-1]][3]
    rec = {'status': 'entry', 'offset_min': mm, 'entry_t': entry_t, 'entry': entry, 'a_exit_t': a_bars[-1],
           'a_gross': (exit_a - entry) / entry, 'lo': lo}
    stop = lo
    risk = entry - stop
    if risk <= 0:
        rec['b_status'] = 'no_positive_risk'
        return rec
    target = entry + risk
    last = o + timedelta(minutes=89)
    t2, out, both, lastc = entry_t, None, False, None
    while t2 <= last:                       # walk19a's B loop, side = +1
        if t2 in m:
            _, h, l, c = m[t2]
            hit_s = l <= stop
            hit_t = h >= target
            if hit_s and hit_t:
                both = True
            if hit_s:
                out = ('stop', stop)
                break
            if hit_t:
                out = ('target', target)
                break
            lastc = c
        t2 += timedelta(minutes=1)
    exit_t, note = t2, ''
    if not out:
        out = ('expiry', m[last][3] if last in m else lastc)
        exit_t, note = last, ('' if last in m else 'expiry_last_bar_missing_used_lastc')
    rec['b_status'], px = out
    rec['b_both'] = both
    rec['b_gross'] = (px - entry) / entry
    rec.update(stop=stop, target=target, b_exit_t=exit_t, b_note=note)
    return rec
