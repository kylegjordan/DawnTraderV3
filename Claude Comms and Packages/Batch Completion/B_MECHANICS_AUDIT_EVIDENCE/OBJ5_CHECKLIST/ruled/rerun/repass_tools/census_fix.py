# Census fixes (Langston 1585522800947626026 item 3, condition 5: each changed cell rewritten whole for the field changed).
# Every edit was re-derived by CC-A at the pin 8c8b46bf6 from the helper's leads (SP/census_judgement.md), plus two the
# helper did not flag (F: 14 cells at so:2724; G: 30 cells at aee:6214/6789). usage: python -I census_fix.py <rerun> <judgement.tsv> <flags.tsv> [--apply]
import sys, csv, re, collections
RR, JT, FT = sys.argv[1:4]; APPLY = '--apply' in sys.argv
A = 'server/services/active-execution-engine.ts'; SO = 'server/services/signal-orchestrator.ts'; APM = 'server/services/active-portfolio-manager.ts'
EG = 'server/core/observability/entry-gate-evidence.ts'; CM = 'server/core/math/cost-model.ts'; XS = 'server/asset_classes/xstock_spot'
RTB = 'server/core/rtb/ready_to_buy_service.ts'
T = ' [census, Langston 1585522800947626026 item 3; CC-A at the pin]'
files = {}; done = collections.Counter()
def get(f):
    if f not in files: files[f] = open(f'{RR}/{f}', encoding='utf-8').read().split('\n')
    return files[f]
def sub(f, ln, old, new, key):
    ls = get(f); line = ls[ln - 1]
    assert line.count(old) == 1, (key, f, ln, line.count(old)); ls[ln - 1] = line.replace(old, new); done[key] += 1
def call_of(f, ln):
    m = re.match(r'call: \S*?:(\d+) ', get(f)[ln - 2]); assert m, (f, ln); return int(m.group(1))
J = list(csv.DictReader(open(JT, encoding='utf-8'), delimiter='\t'))
H = {}
for l in open(FT, encoding='utf-8'):
    c, f, n, h, fld = l.rstrip('\n').split('\t'); H[(f, n, fld)] = h

# A: the one post-commit close cell
sub('R1_PERITEM_P3_FILLED.md', 139,
    f'flatten: decision `result.committed` at {APM}:458 (paper xStock) or `!result.success` at {APM}:462',
    f'flatten: paper xStock (its close committed at {A}:6631, before this call): contained (terminates at {A}:2443: dropped; the false success goes on R4); every other close: decision `!result.success` at {APM}:462 [census: this call runs after the commit, so the committed arm applies; Langston 1585512258325455081 / 1585522800947626026; CC-A at the pin]', 'A')

# B: R1 buildSizedSignalForStrategy cells, SINK re-written whole to the confirmed row
NEWB = (f'evaluateSymbol path: decision {SO}:2459 (validation of the signals already returned; with none returned, contained: terminates at {SO}:2457, the loop runs zero times) · pattern path: contained (terminates at {SO}:2761: cycle log count of patternEvalErrors) · xStock path: contained (terminates at {XS}/active-dispatch.ts:301: dropped; the call is void-ed at {XS}/eval-cycle.ts:1444)'
        f' [census: re-written whole to the confirmed row (inverse Class-Q, Langston 1585512258325455081); the pattern arm had stopped at the loop; CC-A at the pin]')
for r in J:
    if r['verdict'] == 'OMISSION' and r['field'] == 'SINK' and 'buildSizedSignalForStrategy' in H[(r['file'], r['line'], 'SINK')]:
        f, ln = r['file'], int(r['line']); line = get(f)[ln - 1]
        old = line.split(' · SINK: ', 1)[1].split(' · R6: ', 1)[0]; assert old.startswith('quant: decision'), (f, ln)
        sub(f, ln, ' · SINK: ' + old + ' · R6: ', ' · SINK: ' + NEWB + ' · R6: ', 'B')

# C: R1 catch so:3781 cells, the evidence writes for evaluations still planned
for r in J:
    if r['verdict'] == 'OMISSION' and r['field'] == 'R6' and '3781' in H[(r['file'], r['line'], 'R6')]:
        f, ln = r['file'], int(r['line']); c = call_of(f, ln)
        if 2950 < c < 3585: ev = f'{SO}:3784-3786 (upstream_error for each watched-strategy evaluation still planned when this call throws'
        elif c > 3708: ev = f'{SO}:3787-3789 (upstream_error for each hybrid evaluation planned after this one'
        else: raise AssertionError((f, ln, c))
        sub(f, ln, f'R6: log {SO}:3790', f'R6: log {SO}:3790 + evidence {ev}; paper crypto inside an evidence window only, {EG}:230-232)' + T, 'C')

# D: the two friction cells keep the row's untraced-wrapper note; the row's two unreachable P arms are struck
for ln in (58, 61):
    line = get('R2_PERITEM_P3_FILLED.md')[ln - 1]; seg = line.split(' · R6: ', 1)[0]
    sub('R2_PERITEM_P3_FILLED.md', ln, seg + ' · R6: ', seg + f'; wrapper chains UNTRACED beyond {CM}:132 (the same throw reaches it through getCachedCostMetrics, {CM}:246/253) [census: carried from the row; CC-A at the pin] · R6: ', 'D cells')
HR = get('R2_HANDLERS_FILLED.md'); i = HR.index(f'## boundary getFrictionForAssetClass @ {CM}:72')
li = next(k for k in range(i, i + 12) if HR[k].startswith('LANDS: ')); ri = next(k for k in range(i, i + 12) if HR[k].startswith('R6: '))
arms = (f'P: xStock eval-pair catch counts and logs ({XS}/eval-cycle.ts:1496-1498, call {XS}/eval-cycle.ts:856)'
        f' · P: RTB maker/taker re-run warns, keeps snapshot ({RTB}:894-895, call {RTB}:850) · ')
sub('R2_HANDLERS_FILLED.md', li + 1, arms, '', 'D row LANDS')
note = (f' [census: two P arms struck, neither can receive these throws: the eval-cycle call passes the constant xstock_spot ({XS}/eval-cycle.ts:126, :856), and the RTB re-run at {RTB}:850 runs after getCachedCostMetrics at {RTB}:815, which throws first; CC-A at the pin]')
for cut in (f'{XS}/eval-cycle.ts:1498, ', f'{RTB}:895, ', f'{XS}/eval-cycle.ts:1497, '): sub('R2_HANDLERS_FILLED.md', ri + 1, cut, '', 'D row R6')
HR[li] = HR[li] + note; HR[ri] = HR[ri] + note

# E: the outage-booking catch span in two R2 rows
for k, l in enumerate(get('R2_HANDLERS_FILLED.md')):
    if f'{A}:5758-5764' in l: HR[k] = l.replace(f'{A}:5758-5764', f'{A}:5752-5758'); done['E'] += l.count(f'{A}:5758-5764')

# F: catch so:2746, the row's evidence writes, and the children still planned at a so:2724 throw
ri = next(k for k in range(HR.index(f'## catch {SO}:2746'), len(HR)) if HR[k].startswith('R6: '))
sub('R2_HANDLERS_FILLED.md', ri + 1, f'R6: log {SO}:2747 + counter',
    f'R6: evidence {SO}:2747-2753 (pattern_error on the pattern child and parents in flight, upstream_error on the children still planned; paper crypto inside an evidence window only, {EG}:230-232) + counter', 'F row')
HR[ri] += ' [census: so:2747 is an evidence observe, not a log, and so:2748-2753 were omitted; CC-A at the pin]'
for f in [x for x in sorted({k[0] for k in H}) if x.startswith('R2_PERITEM')]:
    for ln, l in enumerate(get(f), 1):
        if l.startswith('LANDS') and get(f)[ln - 2].startswith(f'call: {SO}:2724 ') and H.get((f, str(ln), 'R6'), '').endswith('2746'):
            sub(f, ln, f'R6: log {SO}:2755', f'R6: log {SO}:2755 + evidence {SO}:2751-2753 (upstream_error for the pattern children still planned for this symbol; the child in hand was cleared at {SO}:2723 and the parents at {SO}:2637; paper crypto inside an evidence window only)' + T, 'F cells')

# G: aee:6214 runs only on a guarded close, aee:6789 only on an unguarded one (guardedClose = paper xStock, aee:5895)
RA = f'R arm: decision {APM}:458 (guarded, result.committed) or {APM}:462 (not guarded, !result.success)'
for f in [x for x in sorted({k[0] for k in H} | {f'R2_PERITEM_P{n}_FILLED.md' for n in range(1, 9)}) if x.startswith('R2_PERITEM')]:
    for ln, l in enumerate(get(f), 1):
        if not l.startswith('LANDS') or RA not in l: continue
        c = get(f)[ln - 2]
        if c.startswith(f'call: {A}:6214 '):
            sub(f, ln, RA, f'R arm: decision {APM}:458 (guarded, result.committed; this query runs only on a guarded close, {A}:6214 short-circuits on guardedClose, so the not-guarded arm cannot occur)' + T, 'G 6214')
        elif c.startswith(f'call: {A}:6789 '):
            sub(f, ln, RA, f'R arm: decision {APM}:462 (not guarded, !result.success; on a guarded close the count was taken at {A}:6626 and this query is skipped, {A}:6789)' + T, 'G 6789')
print(dict(done))
if APPLY:
    for f, ls in files.items(): open(f'{RR}/{f}', 'w', encoding='utf-8', newline='\n').write('\n'.join(ls))
    print('APPLIED')
else: print('DRY RUN')
