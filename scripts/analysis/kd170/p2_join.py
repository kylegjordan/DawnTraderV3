"""KD-170 Phase 2 (2026-06-01 to 2026-11-02 02:00Z): xStock ATR retrospective, offline join.
Same rules as the Phase 1 SQL (vts_coverage/vts_outcomes/paper_coverage/paper_outcomes):
 VTS   : same symbol+strategy, provenance stop/target rounded to 8 dp equal to the trade's stop/target,
         captured_at in [opened_at-15min, opened_at]; matched = exactly one distinct ind_atr.
         Deviation (stated): if the trade's stored stop does not match, the exit row's originalStopPrice
         is tried as the stop key; counted separately.
 PAPER : stop and target within 0.5%, same window; matched = ATR spread <= 1%, latest ATR taken.
Inputs (CSV): prov_xstock.csv (symbol,strategy,captured_at,stop,target,ind_atr), p2_vts.csv, p2_paper.csv,
exit_xstock.csv (from exit_decision_archive warm objects). Usage: python p2_join.py <dir>
"""
import csv, sys, bisect, statistics as st
from collections import defaultdict, Counter
from datetime import datetime, timedelta
from decimal import Decimal, ROUND_HALF_UP
D = sys.argv[1]
Q8 = Decimal('0.00000001')
def q8(x): return Decimal(x).quantize(Q8, rounding=ROUND_HALF_UP)
def ts(x):
    x = x.replace(' ', 'T').replace('Z', '+00:00')
    if x.endswith('+00'): x += ':00'
    return datetime.fromisoformat(x)
def rows(path):
    with open(path, newline='') as f:
        lines = [l for l in f if l.strip() != 'SET']
    return list(csv.DictReader(lines))
LEGACY = {'2026-06', '2026-07', '2026-08'}
# provenance index
prov = defaultdict(list); seen = set(); dup = 0
with open(f'{D}/prov_xstock.csv', newline='') as f:
    for sym, strat, cap, s, g, a in csv.reader(f):
        k = (sym, strat, cap, s, g, a)
        if k in seen: dup += 1; continue
        seen.add(k)
        prov[(sym, strat)].append((ts(cap), s, g, float(a)))
del seen
for v in prov.values(): v.sort(key=lambda r: r[0])
keys = {k: [r[0] for r in v] for k, v in prov.items()}
print(f'provenance rows kept {sum(len(v) for v in prov.values())} (exact duplicates dropped {dup})')
def window(sym, strat, t):
    v = prov.get((sym, strat));
    if not v: return []
    ks = keys[(sym, strat)]
    return v[bisect.bisect_left(ks, t - timedelta(minutes=15)):bisect.bisect_right(ks, t)]
_ex = [r for r in rows(f'{D}/exit_xstock.csv') if r['mode'] == 'vts']
exits = {r['trade_id']: r for r in _ex if r['pnl_pct'] not in ('', 'None') and r['exit_price'] not in ('', 'None')}
print(f'VTS exit rows {len(_ex)}; dropped for blank pnl/exit price {len(_ex) - len(exits)} (counted as no exit row)')
def pct(n, d): return f'{100*n/d:.1f}%' if d else '-'
def oc(e):
    return 'target' if e.startswith('TP') else 'stop' if e == 'SL_hit' else 'time'
def bucket(x):
    return '<1' if x < 1 else '1-2' if x < 2 else '2-3' if x < 3 else '3-5' if x < 5 else '5-10' if x < 10 else '10+'
ORDER = ['<1', '1-2', '2-3', '3-5', '5-10', '10+']
def table(name, us, keyf, order=None):
    g = defaultdict(list)
    for u in us: g[keyf(u)].append(u)
    print(f'\n{name}\n| cell | n | target hit | stop hit | time exit | avg P&L % | med stop ATRs | med travel ATRs |')
    for k in (order or sorted(g)):
        v = g.get(k, [])
        if not v: continue
        n = len(v)
        if n < 30:
            print(f'| {k} | {n} | - | - | - | underpowered | - | - |'); continue
        c = Counter(u['oc'] for u in v)
        print(f"| {k} | {n} | {pct(c['target'],n)} | {pct(c['stop'],n)} | {pct(c['time'],n)} | {st.mean(u['pnl'] for u in v):.2f} | {st.median(u['stp'] for u in v):.2f} | {st.median(u['trv'] for u in v):.2f} |")
# ---------- VTS ----------
vts = rows(f'{D}/p2_vts.csv')
cov = Counter(); us = []; agree = Counter()
for t in vts:
    m = t['opened_at'][:7]; to = ts(t['opened_at'])
    cand = window(t['symbol'], t['strategy'], to)
    sl, tp = Decimal(t['stop_loss']), Decimal(t['take_profit'])
    hit = [c for c in cand if q8(c[1]) == sl and q8(c[2]) == tp]
    via = 'stored stop'
    e = exits.get(t['id'])
    if not hit and e and e['originalStopPrice'] not in ('', 'None'):
        osl = q8(e['originalStopPrice'])
        if osl != sl:
            hit = [c for c in cand if q8(c[1]) == osl and q8(c[2]) == tp]; via = 'original stop'
    nd = len({c[3] for c in hit})
    st_ = 'matched' if nd == 1 else 'ambiguous' if nd > 1 else 'unmatched'
    cov[(m, st_)] += 1; cov[('ALL', st_)] += 1
    if nd == 1: cov[('ALL', 'via ' + via)] += 1
    cov[(m, 'exit row' if e else 'no exit row')] += 1; cov[('ALL', 'exit row' if e else 'no exit row')] += 1
    if nd == 1 and e:
        atr = hit[0][3]; ep = float(t['entry_price'])
        ao = t['atr_open']
        if ao not in ('', '0'):
            agree['both'] += 1; agree['within1pct'] += abs(float(ao) / atr - 1) < 0.01
        us.append(dict(m=m, strat=t['strategy'], oc=oc(e['exit_reason']), pnl=float(e['pnl_pct']),
                       tgt=abs(float(t['take_profit']) - ep) / atr, stp=abs(ep - float(t['stop_loss'])) / atr,
                       trv=abs(float(e['exit_price']) - ep) / atr))
print(f'\n## VTS primary trades: {len(vts)}')
for m in ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', 'ALL']:
    print(m, {k[1]: v for k, v in cov.items() if k[0] == m})
# Secondary read, a labelled DEVIATION from the study record: provenance carries no ind_atr for xStock
# before 2026-07-13 (measured: 2026-07-10 object, 703,682 xStock rows, ind_atr null on all). For VTS
# trades opened before then, use the trade's own atrAtOpen where positive. Never pooled with the primary read.
sec = []
for t in vts:
    if t['opened_at'] >= '2026-07-13': continue
    e = exits.get(t['id']); ao = t['atr_open']
    if not e or ao in ('', '0') or float(ao) <= 0: cov[('pre-07-13', 'no exit row' if not e else 'atrAtOpen absent/zero')] += 1; continue
    atr = float(ao); ep = float(t['entry_price'])
    sec.append(dict(m=t['opened_at'][:7], strat=t['strategy'], oc=oc(e['exit_reason']), pnl=float(e['pnl_pct']),
                    tgt=abs(float(t['take_profit']) - ep) / atr, stp=abs(ep - float(t['stop_loss'])) / atr,
                    trv=abs(float(e['exit_price']) - ep) / atr))
print('pre-07-13 VTS trades:', sum(1 for t in vts if t['opened_at'] < '2026-07-13'), '| usable on atrAtOpen:', len(sec),
      {k[1]: v for k, v in cov.items() if k[0] == 'pre-07-13'})
print('usable (matched + exit row):', len(us), '| atrAtOpen vs ind_atr within 1%:', agree['within1pct'], 'of', agree['both'])
table('VTS by target distance (decision ATRs)', us, lambda u: bucket(u['tgt']), ORDER)
table('VTS by strategy', us, lambda u: u['strat'])
table('VTS by month (legacy = Jun-Aug, unverified-legacy archive)', us, lambda u: u['m'])
table('SECONDARY (DEVIATION, atrAtOpen) VTS opened before 2026-07-13, by target distance', sec, lambda u: bucket(u['tgt']), ORDER)
table('SECONDARY (DEVIATION, atrAtOpen) VTS opened before 2026-07-13, by strategy', sec, lambda u: u['strat'])
for s in sorted({u['strat'] for u in us}):
    v = sorted(u['tgt'] for u in us if u['strat'] == s)
    if len(v) >= 30: print(f'{s} target ATRs p10/p50/p90 {v[len(v)//10]:.2f}/{v[len(v)//2]:.2f}/{v[9*len(v)//10]:.2f}')
# ---------- PAPER ----------
pap = rows(f'{D}/p2_paper.csv')
print(f'\n## PAPER closed xStock trades: {len(pap)}  lanes {dict(Counter(t["lane"] for t in pap))}')
pc = Counter(); pu = []
for t in pap:
    lane = t['lane']; to = ts(t['opened_at'])
    sl, tp = float(t['sl']), float(t['tp'])
    hit = [c for c in window(t['symbol'], t['strategy'], to)
           if abs(float(c[1]) / sl - 1) < 0.005 and abs(float(c[2]) / tp - 1) < 0.005]
    if not hit: pc[(lane, 'unmatched')] += 1; continue
    a = [c[3] for c in hit]
    if max(a) / min(a) - 1 > 0.01: pc[(lane, 'ambiguous')] += 1; continue
    pc[(lane, 'matched')] += 1
    atr = hit[-1][3]; ie = float(t['ie'])
    pu.append(dict(lane=lane, m=t['opened_at'][:7], strat=t['strategy'], reason=t['close_reason'],
                   net=float(t['net_pnl_percent']) if t['net_pnl_percent'] else None,
                   tgt=abs(tp - ie) / atr, stp=abs(ie - sl) / atr,
                   trv=abs(float(t['exit_price']) - float(t['entry_price'])) / atr if t['exit_price'] else None))
print('coverage', dict(pc))
for lane in sorted({u['lane'] for u in pu}):
    v = [u for u in pu if u['lane'] == lane]
    print(f'\n### PAPER lane {lane}: matched {len(v)}  exits {dict(Counter(u["reason"] for u in v))}')
    nets = [u['net'] for u in v if u['net'] is not None]
    if nets: print(f'avg net % {st.mean(nets):.2f}')
    trv = sorted(u['trv'] for u in v if u['trv'] is not None)
    if trv: print(f'travel ATRs p50 {trv[len(trv)//2]:.2f} p90 {trv[9*len(trv)//10]:.2f}')
    for keyname, kf, order in (('target distance', lambda u: bucket(u['tgt']), ORDER), ('strategy', lambda u: u['strat'], None), ('month', lambda u: u['m'], None)):
        g = defaultdict(list)
        for u in v: g[kf(u)].append(u)
        print(f'| {keyname} | n | target hit (of filled) | stop hit (of filled) | avg net % | med target ATRs | med stop ATRs |')
        for k in (order or sorted(g)):
            w = g.get(k, [])
            if not w: continue
            if len(w) < 30: print(f'| {k} | {len(w)} | - | - | underpowered | - | - |'); continue
            fil = [u for u in w if u['reason'] != 'never_filled']
            c = Counter(u['reason'] for u in fil)
            ns = [u['net'] for u in w if u['net'] is not None]
            print(f"| {k} | {len(w)} | {pct(c['target_hit'],len(fil))} | {pct(c['stop_hit'],len(fil))} | {st.mean(ns):.2f} | {st.median(u['tgt'] for u in w):.2f} | {st.median(u['stp'] for u in w):.2f} |")
