# Langston 1585512258325455081 condition (a)/(b): rewrite the _closePositionBody landing cells whole.
# usage: python -I cps_pass.py <rerun dir> [--apply]
import re, sys, glob, os, collections
os.chdir(sys.argv[1]); APPLY = '--apply' in sys.argv
AF = 'server/services/active-execution-engine.ts'; PF = 'server/services/active-portfolio-manager.ts'
def N(s): return s.replace(AF, 'aee').replace(PF, 'apm')
def D(s): return re.sub(r'\baee:', AF + ':', re.sub(r'\bapm:', PF + ':', s))
CONT = 'contained (terminates at aee:4723: dropped)'
COMMIT = 'contained (terminates at aee:2443: dropped; the false success goes on R4)'
FC = f'committed, {COMMIT}; not committed, decision apm:458 (guarded, result.committed) or apm:462 (not guarded, !result.success)'
OUT = ('decision aee:5753 (isDbConnectionClassError: break, or log and take the next hit), then durable aee:5760 '
       '(outage copy written at aee:5686; it catches its own write failure, aee:5688-5690)')
R6OLD = 'log aee:2441; log aee:4723; log aee:5764'
R6NEW = 'log aee:2443; log aee:4723; log aee:5754 or aee:5757'
TAG = ' [_closePositionBody landing re-written per Langston 1585512258325455081; CC-A at the pin]'

def tail(s, key=' · R6 '):
    i = s.find(key); return '' if i < 0 else s[i:]

def T(s):
    """norm cell -> (form, new norm cell) or None"""
    # ---- R2 forms ----
    if s.startswith('force-close: decision aee:2447 · outage booking: durable aee:5686 (outage copy written, reached from aee:5760) · exit monitor: ' + CONT):
        return 'R2#0', f'force-close: {FC} · outage booking: {OUT} · exit monitor: {CONT}' + s[len('force-close: decision aee:2447 · outage booking: durable aee:5686 (outage copy written, reached from aee:5760) · exit monitor: ' + CONT):]
    if s.startswith('R arm: decision aee:2447 (chooses the returned result; next tested at apm:457-462) ; P monitor arm: '):
        assert s.endswith('P outage arm: durable aee:5760 (the still-held hit is written to the outage copy at aee:5686)'), s
        return 'R2#1', f'R arm: decision apm:458 (guarded, result.committed) or apm:462 (not guarded, !result.success) ; P monitor arm: {CONT} ; P outage arm: {OUT}'
    if s.startswith('R arm: decision aee:2447 (then apm:462) ; P committed-flatten arm: decision aee:2447 (then apm:458) ; '):
        assert s.endswith('P outage arm: durable aee:5760 (the still-held hit is written to the outage copy at aee:5686)'), s
        return 'R2#2', f'R arm: decision apm:462 (not guarded, !result.success) ; P committed-flatten arm: {COMMIT} ; P monitor arm: {CONT} ; P outage arm: {OUT}'
    p3 = 'P arm: decision aee:5601 (flatten or first streak), then durable aee:5604 (alert) · T arm: force-close: decision aee:2447 · outage booking: durable aee:5686 (outage copy written, reached from aee:5760) · exit monitor: ' + CONT
    if s.startswith(p3):
        return 'R2#3', f'P arm: decision aee:5601 (flatten or first streak), then durable aee:5604 (alert) · T arm: force-close: {FC} · outage booking: {OUT} · exit monitor: {CONT}' + s[len(p3):]
    p4 = 'decision aee:2447 (committedReason chooses the returned result) on the force-close path; the monitor and outage-booking paths are contained (terminates at aee:4723 / aee:5764: dropped)'
    if s.startswith(p4):
        t = tail(s); assert t == '' or t.startswith(' · R6 ' + R6OLD + ' · EXCEPTION'), t
        return ('R2#4' if t else 'R2#6'), f'force-close: {FC} · outage booking: {OUT} · exit monitor: {CONT}' + t.replace(R6OLD, R6NEW)
    p5 = 'contained (terminates at aee:6721: in-memory entries evicted); then on the force-close path decision aee:2447'
    if s.startswith(p5):
        t = tail(s); assert t == '' or t.startswith(' · R6 ' + R6OLD + ' · EXCEPTION'), t
        return ('R2#5' if t else 'R2#7'), f'contained (terminates at aee:6721: in-memory entries evicted); then force-close: {FC} · outage booking: {OUT} · exit monitor: {CONT}' + t.replace(R6OLD, R6NEW)
    # ---- R1 forms ----
    c0 = ('cycle: decision, the next position\'s evaluation from aee:3440 (after the last position, the after-cycle sweeps, durable, aee:4733-4735); '
          'outage: decision `!before` for the next held hit at aee:5707, or with none left or after the break the gate at aee:5680 then the durable outage file (aee:5686-5687); flatten: ')
    if s.startswith(c0):
        return 'R1#0/4/8', f'cycle: {CONT}; outage: {OUT}; flatten: ' + s[len(c0):]
    if s == 'decision: the next position\'s evaluation from aee:3440 (after the last position, the after-cycle sweeps, durable, aee:4733-4735)':
        return 'R1#1', CONT
    c2 = ('exit cycle: decision aee:3440 (next position\'s outage-hit test; after the last position the sweep gate that follows the loop) · outage recovery: decision aee:5680, then durable aee:5686 '
          '(the held hit is written back to the outage file; with further hits and no connection error, the next hit\'s read test aee:5707 comes first) · flatten: ')
    if s.startswith(c2):
        f = s[len(c2):]
        if f == 'decision apm:458 (guarded: result.committed true) or decision apm:462 (non-guarded: !result.success)':
            f = FC
        return 'R1#2/5/6/7', f'exit cycle: {CONT} · outage recovery: {OUT} · flatten: ' + f
    c3 = 'other-error arm: exit monitor contained (terminates at aee:4723: dropped), force close decision apm:462, recovery booking durable aee:5760 (outage copy still carrying the held hit)'
    if s.startswith('FeeUnpricedError arm: decision aee:5601') and s.endswith(c3):
        return 'R1#3', s[:-len(c3)] + f'other-error arm: exit monitor {CONT}, force close decision apm:462, recovery booking {OUT}'
    if s == 'forceClosePosition path: decision apm:462 (result.success test; the committed arm reads result.committed at :456) · exit-loop path: decision aee:3440 (next position\'s outageHits gate), or aee:4744 (residual test) when it was the last position · outage-booking path: decision aee:5753 (error class), then durable write aee:5760 (_writeOutagePositionsFile)':
        return 'R1#9', f'forceClosePosition path: {FC} · exit-loop path: {CONT} · outage-booking path: {OUT}'
    if s in ('decision aee:3440 (next position\'s outageHits gate), or aee:4744 (residual test) when it was the last position', 'decision aee:3440 (next position), or aee:4744 when it was the last position'):
        return 'R1#10/11', CONT
    if s == 'forceClosePosition: decision apm:462 · exit loop: decision aee:3440, or aee:4744 · outage booking: decision aee:5753, then durable write aee:5760':
        return 'R1#12', f'forceClosePosition: {FC} · exit loop: {CONT} · outage booking: {OUT}'
    hr = 'decision aee:2447 (flatten result, read at apm:456); exit-loop path contained (terminates at aee:4724: dropped); outage path durable aee:5760 (outage copy)'
    if s.startswith(hr):
        t = tail(s); assert t.startswith(' · R6 log (aee:2443, aee:4723, aee:5754, aee:5757) · EXCEPTION'), t
        return 'R1#hr', f'force-close: {FC} · outage booking: {OUT} · exit monitor: {CONT}' + t
    return None

CITES = ['decision aee:2447', 'durable aee:5686 (outage copy written', 'aee:3440', 'aee:4744', 'at :456', 'aee:5764', 'log aee:2441', 'durable aee:5760 (the still-held', 'apm:458', 'apm:462', 'aee:5753']
SINKRE = re.compile(r'((?:^|· )SINK:? )(.*?)(?= · R6:|$)')
forms = collections.Counter(); before = collections.Counter(); after = collections.Counter(); files_changed = []
for f in sorted(glob.glob('R[12]_PERITEM_P*_FILLED.md')) + ['R1_HANDLERS_FILLED.md', 'R2_HANDLERS_FILLED.md']:
    raw = open(f, encoding='utf-8').read(); lines = raw.split('\n'); out = []; hit_rows = set()
    for i, l in enumerate(lines):
        n = N(l)
        for c in CITES:
            for m in SINKRE.finditer(n): before[c] += m.group(2).count(c)
        def rep(m):
            r = T(m.group(2))
            if r is None: return m.group(0)
            forms[r[0]] += 1
            if f.endswith('HANDLERS_FILLED.md'): hit_rows.add(i)
            return m.group(1) + r[1] + (TAG if f.endswith('HANDLERS_FILLED.md') else '')
        n2 = SINKRE.sub(rep, n)
        # handler-row R6 line directly under a rewritten SINK line
        if f.endswith('HANDLERS_FILLED.md') and n2.startswith('R6: ') and (i - 1) in hit_rows and R6OLD in n2:
            n2 = n2.replace(R6OLD, R6NEW) + TAG; forms['R6 row'] += 1
        for c in CITES:
            for m in SINKRE.finditer(n2): after[c] += m.group(2).count(c)
        out.append(D(n2) if n2 != n else l)
    new = '\n'.join(out)
    if new != raw:
        files_changed.append(f)
        if APPLY: open(f, 'w', encoding='utf-8', newline='\n').write(new)
print('forms rewritten:', dict(sorted(forms.items())), 'total', sum(forms.values()))
print('per-cite counts inside SINK cells, before -> after:')
for c in CITES: print(f'  {before[c]:4d} -> {after[c]:4d}  {c}')
for c in ['decision aee:2447', 'durable aee:5686 (outage copy written', 'aee:3440', 'aee:4744', 'at :456', 'aee:5764', 'log aee:2441', 'durable aee:5760 (the still-held']:
    assert after[c] == 0, ('straggler', c, after[c])
print('stragglers: 0 asserted for the 8 old cites'); print('files changed:', len(files_changed), files_changed)
print('APPLIED' if APPLY else 'DRY RUN')
