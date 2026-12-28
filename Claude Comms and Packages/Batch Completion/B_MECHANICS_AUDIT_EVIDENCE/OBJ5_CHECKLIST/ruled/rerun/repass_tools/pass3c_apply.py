"""Pass 3c (Langston 1585553879305556071 R3): sink corrections CC-A re-derived at the pin 8c8b46bf6, failure-only, no mark.
Old texts are taken by id from the worklists, so a cell is changed only where it carries exactly that text.
H80 (pass-3 sample, read CONTAINED there) is the R1 twin of S27 and is corrected with it.
usage: python -I pass3c_apply.py <rerun dir> <pass3c_work.md> <pass3_work.md> [--apply]"""
import sys, os, re
RR, W3C, W3 = sys.argv[1:4]; APPLY = '--apply' in sys.argv
A = 'server/services/active-execution-engine.ts'; F = 'server/services/fx5-scanner.ts'; X = 'server/asset_classes/xstock_spot/scanner.ts'
TAG = ' [pass 3c re-trace, Langston 1585553879305556071 R3; failure-only value, no mark; CC-A at the pin; was: '
def sink_of(path, hid):
    t = open(path, encoding='utf-8').read()
    m = re.search(rf'^## {hid} .*?\n(?:- COLUMN: .*\n)?- CELL SINK TEXT: *(.*)$', t, re.M); return m.group(1).strip()
BOOK = (f'durable: the event is missing from the position row\'s metadata.bookState. The in-memory merge ({A}:1713-1714) lives only for this cycle, '
        f'the exit cycle re-fetches the rows ({A}:3327), so the next persisted event ({A}:1716) builds on a row without it, and the close carries the row copy '
        f'onto the closed trade ({A}:6486): an undercounted hollowSkips / yields record')
BOOK_SKIP = BOOK + f' (a skip event writes only on a due tick, streak 1 or every 10th, {A}:1715)'
DBS = (f'reaches getMarketIndicators: a throw before {X}:958 skips the rest of the cycle, so the xStock global DBS snapshot is not republished and '
       f'server/services/market-indicators.ts:520-523 reads the previous one, with its old isStale flag (its age in seconds is still computed from snapshotTime, :523); '
       f'the decision downstream is not traced. The diag fields at {X}:1158-1160 are diagnostics only')
FX = (f'decision: a throw before {F}:1687 skips updateCurrentBatch, so the previous scan batch stays in currentBatch, which carries no age ({F}:1844-1846); '
      f'VTS takes it as its pool when it holds at least 10 pairs (server/services/vts-runner.ts:3310-3312). The null itself is discarded ({F}:581, :586, :621)')
FX_H = FX + f'. Every listed call (658-821) is before 1687; a throw after it skips the pool, stage-3 and scan-completion writes instead (not traced)'
VQ = (f'durable: the position is not added to the venue-quiet standing record\'s members (the join at {A}:1565-1602 failed), while {A}:1512 has already set the '
      f'escalated flag, so it neither pages on its own nor re-joins during this streak; the clearing sweep reads members (server/services/venue-quiet-alerting.ts:346-367) '
      f'and gives it no duration escalation')
T_ = [  # (column, old, new, expected)
 ('R1', sink_of(W3C, 'S18'), BOOK, 1), ('R2', sink_of(W3C, 'S39'), BOOK, 5),
 ('R1', sink_of(W3C, 'S19'), BOOK_SKIP, 1), ('R2', sink_of(W3C, 'S41'), BOOK_SKIP, 6),
 ('R1', sink_of(W3C, 'S23'), DBS, 1),
 ('R1', sink_of(W3C, 'S26'), FX_H, 1), ('R2', sink_of(W3C, 'S63'), FX_H, 1),
 ('R2', sink_of(W3C, 'S27'), FX, 24), ('R1', sink_of(W3, 'H80'), FX, 26),
 ('R2', sink_of(W3C, 'S45'), VQ, 1),
]
assert sink_of(W3C, 'S26') == sink_of(W3C, 'S63')
files = {}
for col, old, new, exp in T_:
    n = 0
    for f in sorted(os.listdir(RR)):
        if not re.match(rf'{col}_(HANDLERS|PERITEM_P\d)_FILLED\.md$', f): continue
        if f not in files: files[f] = open(os.path.join(RR, f), encoding='utf-8').read().split('\n')
        L = files[f]
        for i, l in enumerate(L):
            sink = (l.split(' · SINK:')[1] if ' · SINK:' in l else (l[5:] if l.startswith('SINK:') else '')).split(' · R6')[0]
            if old in sink and TAG not in sink:
                L[i] = l.replace(old, new + TAG + old + ']', 1); n += 1
    if col == 'R2' and old == sink_of(W3C, 'S63'): pass
    assert n == exp, (col, old[:70], n, exp)
# S24 is the aee:6831 R1 cell already re-traced in pass 3: its old text must be gone
s24 = sink_of(W3C, 'S24')
assert all(('was: ' + s24) in l for L in files.values() for l in L if s24 in l), 'S24 old text live outside a was: note'
print('targets', len(T_), 'cells', sum(t[3] for t in T_), 'APPLIED' if APPLY else 'DRY RUN')
if APPLY:
    for f, L in files.items(): open(os.path.join(RR, f), 'w', encoding='utf-8', newline='\n').write('\n'.join(L))
