"""Pass-2 class N marks (Langston 1585539380389347391 R4). Only arms whose IDENTICAL verdict CC-A re-derived at the pin get a mark;
SINK text is never rewritten except the force-close committed arm, whose 'contained ... false success goes on R4' was a class-N
contained form (the value reaches active-portfolio-manager.ts:458, so it is not traced to termination).
usage: python -I pass2_mark.py <rerun dir> <cand2.tsv> <cand3.tsv> [--apply]"""
import sys, csv, re, os, collections
RR, C2, C3 = sys.argv[1:4]; APPLY = '--apply' in sys.argv
A = 'server/services/active-execution-engine.ts'; SO = 'server/services/signal-orchestrator.ts'; RTB = 'server/core/rtb/ready_to_buy_service.ts'
TEC = 'server/services/trailing-exit-controller.ts'; APM = 'server/services/active-portfolio-manager.ts'
LR = 'Langston 1585539380389347391 R4, second pass'
def mark(arm, what, prods):
    return (f' [class N mark, {arm}: the value at its first reader is identical to a non-error outcome. R4: {what}; non-error producers {prods}. '
            f'Rule 24 outcome 2, by design, not a finding. {LR}; CC-A at the pin]')
P_ARM = re.compile(r'(?:^LANDS: |\| |; |/ )(P(?: \(E\d\))?:.*?)(?= \| (?:[TPSR])(?: \(E\d\))?:|; (?:[TPSR])(?: \(E\d\))?:| / (?:[TPSR])(?: \(E\d\))?:|$)')
MARKS = {
 'G01.a': mark('alert arm', f'the warning-alert row is missing and the close goes on unchanged to the trade-log write {A}:6655',
               f'{A}:6635 (a close whose entry costs did not come from the record raises no alert)'),
 'G01.b': mark('archive arm', f'the exit-decision archive row is missing and the close goes on unchanged to the trade-log write {A}:6655, which is byte-identical to a successful close',
               f'every successful close (the trade-log row); the missing archive row alone is identical only with the learning-fenced and unclassifiable skips, which are not counted'),
 'G04.a': mark('factor arm', f'the confidence chain is left unmultiplied and no b68_3 alternate is pushed, so emitAblationRecord {SO}:2161 records what an unapplied factor records',
               f'{SO}:1999 (interval_unsupported) and {SO}:2029 (series_short); the missing-data arms {SO}:2036 and :2041 are not counted'),
 'G05.a': mark('factor arm', f'no multi-timeframe factor and no alternate, so emitAblationRecord {SO}:2161 records what a skipped factor records',
               f'{SO}:2057 false (no OHLC attached: silent skip)'),
 'G07.a': mark('cooldown arm', f'the re-entry cooldown guard is skipped and queueing reaches upsertRtbSignal {RTB}:3048 as when no stop-out is recent',
               f'{RTB}:2939-2944 (no recent stop_hit row: falls through to the same upsert)'),
 'G16.c': mark('boot retry arm', f'after a successful retry the same snapshot, expiry, last-success time and a fail count of 0 are written ({TEC}:485-491)',
               f'{TEC}:1466 (the first attempt succeeding)'),
 'G16.e': mark('boot retry arm', f'after a successful retry the same snapshot, expiry, last-success time and a fail count of 0 are written ({TEC}:485-491)',
               f'{TEC}:1466 (the first attempt succeeding)'),
 'G24.a': mark('latch arm', f'the finally releases the latch at {A}:7492-7497 exactly as after a normal pass', f'{A}:7485-7499 (the same finally after any pass that completes or returns early)'),
 'G24.b': mark('claim arm', f'held stays false, so the finally deletes the claim at {RTB}:1971', f'every return of promoteSignal before held is set ({RTB}:1844-1966)'),
 'G27.a': mark('ranking arm', f'the pass aborts and the finally releases the latch at {A}:7492-7497 as after a normal pass that promotes nothing', f'{A}:7485-7499'),
}
FC_OLD = f'contained (terminates at {A}:2443: dropped; the false success goes on R4)'
FC_NEW = (f'decision {APM}:458 (guarded: only a paper xStock close sets committedReason, {A}:2423, and guarded is paper xStock, {APM}:397; '
          f'result.committed reads true, as after a clean commit)')
FC_MARK = mark('committed arm', f'the catch at {A}:2441 returns success and committed true with the close reason ({A}:2447-2448), the value the try returns after a clean commit, so the post-commit error is visible only in the log {A}:2443',
               f'{A}:2438-2439 (the clean committed return)') .replace('second pass;', 'second pass; was contained at the catch, a class-N contained form reverted under the same ruling;')
# rebuild the worklist arms exactly as pass2_work.py numbered them
groups = collections.OrderedDict()
for path in (C2, C3):
    for r in csv.DictReader(open(path, encoding='utf-8'), delimiter='\t'):
        if r['handler'].endswith('active-execution-engine.ts:8803'): continue
        L = open(os.path.join(RR, r['file']), encoding='utf-8').read().split('\n')
        i = int(r['line']) - 1; line = L[i]
        if r['anchor'] == 'HANDLER ROW':
            lands = next(L[k] for k in range(i, i - 4, -1) if L[k].startswith('LANDS:')); sink = line[5:].strip()
        else:
            lands = line.split(' · SINK:')[0]; sink = line.split(' · SINK:')[1].split(' · R6:')[0].strip() if ' · SINK:' in line else ''
        parms = [m.group(1) for m in P_ARM.finditer(lands)]
        k2 = (' || '.join(p[:400] for p in parms) or lands[:400], sink[:500])
        groups.setdefault(r['handler'], collections.OrderedDict()).setdefault(k2, []).append((r['file'], int(r['line']), r['anchor'] == 'HANDLER ROW'))
arm_cells = {}
for gi, (h, g) in enumerate(groups.items(), 1):
    letter = 0
    for (p, s), locs in g.items():
        for _ in p.split(' || '):
            arm_cells[f'G{gi:02d}.{chr(97 + letter)}'] = (h, locs); letter += 1
files = {}; done = collections.Counter()
def get(f):
    if f not in files: files[f] = open(os.path.join(RR, f), encoding='utf-8').read().split('\n')
    return files[f]
for arm, m in MARKS.items():
    h, locs = arm_cells[arm]
    for f, ln, is_row in locs:
        L = get(f); l = L[ln - 1]; assert m not in l, (arm, f, ln)
        if is_row: assert l.startswith('SINK:'), (arm, f, ln); L[ln - 1] = l + m
        else: assert l.count(' · R6:') == 1, (arm, f, ln); L[ln - 1] = l.replace(' · R6:', m + ' · R6:')
        done[arm] += 1
for f in sorted(os.listdir(RR)):
    if not re.match(r'R[12]_(HANDLERS|PERITEM_P\d)_FILLED\.md$', f): continue
    L = get(f)
    for i, l in enumerate(L):
        if FC_OLD in l:
            assert l.count(FC_OLD) == 1, (f, i + 1); L[i] = l.replace(FC_OLD, FC_NEW + FC_MARK); done['force-close committed'] += 1
for m in list(MARKS.values()) + [FC_NEW, FC_MARK]:
    assert not re.findall(r'(?<![\w/.\-])[PSRT]:\s', m), m[:80]
assert done['force-close committed'] == 111, done
print(dict(done)); print('APPLIED' if APPLY else 'DRY RUN')
if APPLY:
    for f, L in files.items(): open(os.path.join(RR, f), 'w', encoding='utf-8', newline='\n').write('\n'.join(L))
