"""Pass 3 results (Langston 1585546943885615205 R1), only what CC-A re-derived at the pin 8c8b46bf6:
- three class-N marks with the SINK re-traced to the real first reader (so:1542, aee:7269, aee:6781);
- four sink re-traces with no mark, failure-only values (aee:8936, aee:6804, aee:6831 in both columns).
rtb:3088 is HELD (its identity rests on an inferred subscribe-pending window) and goes to Langston as a question.
usage: python -I pass3_apply.py <rerun dir> [--apply]"""
import sys, os, re
RR = sys.argv[1]; APPLY = '--apply' in sys.argv
A = 'server/services/active-execution-engine.ts'; SO = 'server/services/signal-orchestrator.ts'; T = 'server/services/trailing-exit-controller.ts'
LR = 'Langston 1585546943885615205 R1, pass 3'
def mark(arm, what, prods):
    return (f' [class N mark, {arm}: the value at its first reader is identical to a non-error outcome. R4: {what}; non-error producers {prods}. '
            f'Rule 24 outcome 2, by design, not a finding. {LR}; CC-A at the pin]')
RET = f' [pass 3 re-trace, {LR}; failure-only value, so no mark; CC-A at the pin; was: '
SO_NEW = (f'decision at the caller\'s presence test ({SO}:3148 and the sibling `if (sizedSignal)` tests in evaluateSymbol; {SO}:607/616-618 pass the null up)'
          + mark('refusal arm', f'the fail-closed catch returns null ({SO}:1549), as the cap-reached refusal does ({SO}:1540), so the caller drops the signal the same way; '
                 f'the reason stays distinguishable as the post-SQE funnel reason position_cap_<why> ({SO}:1548; server/core/observability/active-funnel-tracker.ts:389-392, checkpointed to file). '
                 f'Fail-closed by design (B-SIZING-DEC-RESTORE P-9, {SO}:1543-1545)', f'{SO}:1536-1540 (the cap refusing)'))
AMR_NEW = (f'decision: the candidate goes on to the pre-claim gate and the claim {A}:7399, as when the AMR gate allows it'
           + mark('gate-error arm', f'the catch logs and falls through ({A}:7269-7271), the same continuation as gate.allowed true ({A}:7264-7268 not taken)',
                  'server/core/governance/amr-gates.ts:113-115 (flag disabled: allowed, skipped) and the shadow evaluation, allowed true by design (server/core/governance/amr-gates.ts:103)'))
FB_NEW = (f'durable: the outcome-feedback EMA store keeps no update from this close ({A}:6754 updateEma not reached), read by later signal evaluation (server/core/metrics/outcome-feedback-store.ts:447)'
          + mark('feedback arm', 'the store is left as a close that skips the update by design leaves it',
                 f'{A}:6738 false on a learn-excluded close (the flatten fence); the missing-config arm ({A}:6742) and the no-regimeAtOpen arm are not counted'))
ORPH_NEW = (f'durable: the losing open\'s closed_trades record survives with closed_at null ({A}:8935 delete not done); first reader server/storage.ts:4203-4216 (findOpenTradeRecord), '
            f'where it and the winner\'s record give status many, so a later close of that symbol is refused')
TRAIL_NEW = (f'durable: the position\'s trailing state is not cleared ({T}:1644-1661 not reached or stopped before the delete at :1657), so it stays in the persisted trailing-state map '
             f'and, for a TRAILING_TAKE position, the concurrent-moonbag count can stay raised, read by the moonbag cap test {T}:536-542')
DEL_NEW = (f'durable: the active_open_positions row survives ({A}:6810 delete failed) after the close record was written; the next monitor cycle reads the surviving position '
           f'(loop {A}:3435) and its close is refused with a critical alert ({A}:6212-6217, reader-traced)')
T_ = [  # (column, old first-arm text, new text, expected count, is_mark)
 ('R2', f'contained (terminates at {SO}:1549: signal not queued; the null is skipped by the caller\'s presence test, {SO}:3148: dropped)', SO_NEW, 16, True),
 ('R1', f'contained (terminates at {SO}:1549: the signal is not queued; the null return is skipped by the caller)', SO_NEW, 1, True),
 ('R2', f'contained (terminates at {SO}:1549: the signal is not queued; the null return is skipped by the caller)', SO_NEW, 1, True),
 ('R1', f'contained (terminates at {A}:7270: dropped)', AMR_NEW, 1, True),
 ('R2', f'contained (terminates at {A}:7270: dropped)', AMR_NEW, 1, True),
 ('R1', f'contained (terminates at {A}:6782: dropped)', FB_NEW, 1, True),
 ('R2', f'contained (terminates at {A}:6782: dropped)', FB_NEW, 1, True),
 ('R2', f'contained (terminates at {A}:8937: dropped)', ORPH_NEW, 1, False),
 ('R1', f'contained (terminates at {A}:6805: dropped)', TRAIL_NEW, 1, False),
 ('R2', f'contained (terminates at {A}:6805: dropped)', TRAIL_NEW, 1, False),
 ('R1', 'contained (terminates at server/services/aj19b-lifecycle-diagnostic.ts:242 when disabled, the default, otherwise at :255/:265: dropped)', DEL_NEW, 1, False),
 ('R2', 'contained (terminates at server/services/aj19b-lifecycle-diagnostic.ts:255: in-memory diagnostic list)', DEL_NEW, 1, False),
]
files = {}
def fl(col): return [f for f in sorted(os.listdir(RR)) if re.match(rf'{col}_(HANDLERS|PERITEM_P\d)_FILLED\.md$', f)]
for col, old, new, exp, is_mark in T_:
    n = 0
    for f in fl(col):
        if f not in files: files[f] = open(os.path.join(RR, f), encoding='utf-8').read().split('\n')
        L = files[f]
        for i, l in enumerate(L):
            sink = (l.split(' · SINK:')[1] if ' · SINK:' in l else (l[5:] if l.startswith('SINK:') else '')).split(' · R6')[0]
            if old in sink:
                assert sink.count(old) == 1, (f, i + 1)
                rep = new if is_mark else new + RET + old + ']'
                L[i] = l.replace(old, rep, 1); n += 1
    assert n == exp, (col, old[:60], n, exp)
for f, L in files.items():
    for l in L:
        for m in re.findall(r'\[class N mark.*?Rule 24 outcome 2', l): assert 'non-error producer' in m, m[:120]
print('targets', len(T_), 'cells', sum(t[3] for t in T_), 'APPLIED' if APPLY else 'DRY RUN')
if APPLY:
    for f, L in files.items(): open(os.path.join(RR, f), 'w', encoding='utf-8', newline='\n').write('\n'.join(L))
