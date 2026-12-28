"""Langston 1585539380389347391 R2, R3 and the aee:8803 disposition. Every edit asserted to match exactly once per target.
usage: python -I ruling_r2r3.py <rerun dir> [--apply]"""
import sys, re, os, csv
RR = sys.argv[1]; APPLY = '--apply' in sys.argv
A = 'server/services/active-execution-engine.ts'; SO = 'server/services/signal-orchestrator.ts'
SQE = 'server/core/filters/signal_quality_evaluator.ts'; RTB = 'server/core/rtb/ready_to_buy_service.ts'
POC = 'server/services/promotion-outcome-class.ts'; MVC = 'server/services/market-volume-cache.ts'
LR = 'Langston 1585539380389347391'
MARK9161 = (f' [class N mark: the value at its first reader is identical to a non-error outcome. R4: {A}:9165 returns opened true with '
            f'postOpenError, and classifyOpenOutcome returns OPENED off o.opened alone ({POC}:153), so {A}:7422 reads a clean open; the verdict '
            f'is blind to postOpenError by design ({A}:9163); non-error producer {A}:9160 (the clean open). The arm ships whichever audit was '
            f'current: a throw inside {A}:9141-9148 returns the {A}:9093 version, so portfolio_value and the feed readings are absent from the '
            f'attempt row without a trace. Rule 24 outcome 2, by design, not a finding. {LR} R2; CC-A at the pin]')
DUR9161 = (f'then durable {A}:7428 (finalizePromotion on the OPENED verdict deletes the queue row, {RTB}:2002) and durable {A}:7437 '
           f'(postOpenError lands in error_text, {A}:635)')
SINK1138 = (f'contained (terminates at {SQE}:609: an undefined regimeStability makes the test false and the governance gate is skipped; even '
            f'entered, the one call {SO}:1388 passes gateShadowMode true, so the only reachable arm is the shadow log {SQE}:622, failures is '
            f'untouched and passed at {SQE}:630 is byte-identical) [CONTINGENT ON CONFIG, NOT STRUCTURAL: gateShadowMode is the standing Kyle '
            f'decision #514 ({SQE}:614-620); if it is turned live this sink becomes decision {SQE}:609 then failures.push at {SQE}:624. '
            f'regimeStability is read only at {SQE}:609, :611, :622, :624, :625; the confidence floor the {SO}:1366 comment names was deleted '
            f'({SQE}:568-578), so that comment is stale. Was decision {SQE}:609; {LR} R3; CC-A at the pin]')
UNREACH = (f' [UNREACHABLE: getVolume cannot throw. Refusals return at {MVC}:111 and :114, values at :120, :127, :136, fetchFromKraken '
           f'catches everything at {MVC}:175-178 and returns setVolume(key,0), and the helpers it calls are synchronous and throwless '
           f'({MVC}:51-95); the header states it at {MVC}:104. Recorded on the R4 output as an unreachable handler; an OBJ-6 fix-on-find '
           f'candidate inside this batch. The real identity (a genuine zero and a no-data zero write the same volume24h 0 and Very Low to '
           f'{A}:8811) belongs to the pool fallback at {A}:8780-8807. {LR} R4; CC-A at the pin]')
EDITS = {  # file -> list of (old, new, expected count)
 'R2_PERITEM_P4_FILLED.md': [(f'SINK: decision {A}:7422 (classifyOpenOutcome returns OPENED), then durable {A}:7437',
                              f'SINK: decision {A}:7422 (classifyOpenOutcome returns OPENED), {DUR9161}{MARK9161}', 19)],
 'R1_HANDLERS_FILLED.md': [(f'SINK: decision {A}:7422 (classifyOpenOutcome), both arms; then durable write {A}:7437\n',
                            f'SINK: decision {A}:7422 (classifyOpenOutcome), both arms; then durable {A}:7428 (finalizePromotion; on the P arm the '
                            f'OPENED verdict deletes the queue row, {RTB}:2002) and durable write {A}:7437 (P arm: postOpenError into error_text, '
                            f'{A}:635){MARK9161.replace("[class N mark:", "[P arm, class N mark:")}\n', 1),
                           (f'SINK: decision {SQE}:609 (value passed at {SO}:1366) [census anchor read, Langston 1585522800947626026 condition 3; CC-A at the pin]',
                            f'SINK: {SINK1138}', 1),
                           (f'Cannot see: whether any path lets getVolume reject at all', 'Cannot see: nothing (see the UNREACHABLE note on LANDS)', 1)],
 'R2_HANDLERS_FILLED.md': [(f'SINK: decision {A}:7422 (classifyOpenOutcome)\nR6: log {A}:9164',
                            f'SINK: decision {A}:7422 (classifyOpenOutcome); then durable {A}:7428 (finalizePromotion; on the P arm the OPENED verdict '
                            f'deletes the queue row, {RTB}:2002) and durable {A}:7437 (attempt row){MARK9161.replace("[class N mark:", "[P arm, class N mark:")}\nR6: log {A}:9164', 1),
                           (f'SINK: decision {SQE}:609\nR6: nothing {SO}:1138', f'SINK: {SINK1138}\nR6: nothing {SO}:1138', 1)],
}
LANDS8803 = {'R1_HANDLERS_FILLED.md': f'## catch {A}:8803', 'R2_HANDLERS_FILLED.md': f'## catch {A}:8803'}
for f, eds in EDITS.items():
    t = open(os.path.join(RR, f), encoding='utf-8').read()
    for o, n, k in eds:
        assert t.count(o) == k, (f, o[:80], t.count(o)); t = t.replace(o, n)
    if f in LANDS8803:
        L = t.split('\n'); i = L.index(LANDS8803[f]); j = next(x for x in range(i + 1, i + 4) if L[x].startswith('LANDS:'))
        assert 'UNREACHABLE' not in L[j]; L[j] = L[j] + UNREACH; t = '\n'.join(L)
    for bad in re.findall(r'(?<![\w/.\-])[PSRT]:\s', UNREACH + MARK9161 + SINK1138): raise SystemExit(f'letter token in note: {bad!r}')
    print(f, 'ok')
    if APPLY: open(os.path.join(RR, f), 'w', encoding='utf-8', newline='\n').write(t)
print('APPLIED' if APPLY else 'DRY RUN')
