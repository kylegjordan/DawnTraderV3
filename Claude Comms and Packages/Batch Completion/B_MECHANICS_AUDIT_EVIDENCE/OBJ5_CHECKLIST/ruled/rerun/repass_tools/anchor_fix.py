"""Census condition 3 (anchor integrity): fixes from the blind read of the 16 unstamped rows (R_ANCHOR16.md),
each re-derived at the pin 8c8b46bf6 by CC-A. Usage: python -I anchor_fix.py <rerun dir>. Asserted counts."""
import sys, re
from pathlib import Path
rr = Path(sys.argv[1])
A = 'server/services/active-execution-engine.ts'; S = 'server/services/signal-orchestrator.ts'
EG = 'server/core/observability/entry-gate-evidence.ts'; SQE = 'server/core/filters/signal_quality_evaluator.ts'
NOTE = '[census anchor read, Langston 1585522800947626026 condition 3; CC-A at the pin]'

def set_row(fname, header, field, new, old_expect):
    p = rr / fname; L = p.read_text(encoding='utf-8').split('\n'); hit = 0; cur = None
    for i, l in enumerate(L):
        if l.startswith('## '): cur = l[3:].strip(); continue
        if cur == header and l.startswith(field + ':'):
            assert l == f'{field}: {old_expect}', (fname, header, l)
            L[i] = f'{field}: {new}'; hit += 1
    assert hit == 1, (fname, header, hit)
    p.write_text('\n'.join(L), encoding='utf-8', newline='\n')

# 1. R2 rows omit the promotion attempt row that their own cells, the R2 executeSimulatedTrade row and the re-passed R1 rows carry.
#    recordPromotionAttemptRow (aee:7437) runs for every committed promotion; its content differs on these failures:
#    open-fail stage and block detail = the reason (aee:637-642), or error_text = postOpenError (aee:635).
set_row('R2_HANDLERS_FILLED.md', f'catch {A}:9509', 'R6',
    f'log {A}:9510 + counter {A}:9514 (when i3.attempted) + row {A}:7437 (stage OTHER, block detail = the reason, {A}:637-642) {NOTE}',
    f'log {A}:9510 + counter {A}:9514')
set_row('R2_HANDLERS_FILLED.md', f'catch {A}:8326', 'R6',
    f'FeeUnpriced arm: log {A}:8329 + counter {A}:8330; thrown arm: log {A}:9510 + counter {A}:9514; both row {A}:7437 {NOTE}',
    f'log {A}:8329 + counter {A}:8330')
set_row('R2_HANDLERS_FILLED.md', f'boundary _evaluateOpenDepthGate @ {A}:1172', 'R6',
    f'log {A}:9510 + counter {A}:9514 (i3.attempted set at {A}:7699) + row {A}:7437 (stage OTHER, block detail = the reason, {A}:637-642) {NOTE}',
    f'log {A}:9510 + counter {A}:9514')
set_row('R2_HANDLERS_FILLED.md', f'catch {A}:9161', 'R6',
    f'log {A}:9164 or {A}:9168 + counter {A}:9172 (R arm only) + row {A}:7437 (R arm: stage TRADE_INSERT_ERROR; P arm: error_text = postOpenError, {A}:635) {NOTE}',
    f'log {A}:9164 / {A}:9168 + counter {A}:9172')

# 2. The exit-evaluation partition check. A throw from the stop write (aee:5330) or the mode write (aee:5444) comes after
#    _exitEvalInvoked++ (aee:5284) and before any outcome counter (aee:5368, :5454, :5455, :5473), so the residual is
#    non-zero and EVAL_PARTITION_BROKEN logs after the loop in the same cycle (aee:4741-4745). The R1 re-pass cells
#    already carry it; the R2 cells named only the counter.
PB = f'log {A}:4745 for a throw from {A}:5330 or {A}:5444 (counted as invoked at {A}:5284 with no outcome arm, so the partition check fires later in the cycle, {A}:4743-4745)'
set_row('R2_HANDLERS_FILLED.md', f'boundary checkExitConditions @ {A}:4966', 'R6', f'log {A}:4723; + {PB} {NOTE}', f'log {A}:4723')
set_row('R1_HANDLERS_FILLED.md', f'boundary checkExitConditions @ {A}:4966', 'R6', f'log ({A}:4723); + {PB} {NOTE}', f'log ({A}:4723)')
p = rr / 'R2_PERITEM_P5_FILLED.md'; t = p.read_text(encoding='utf-8')
old = f'R6: log {A}:4723; counter invoked already incremented {A}:5284, neither noHit nor hit moves'
new = f'R6: log {A}:4723 + log {A}:4745: the evaluation was already counted as invoked ({A}:5284) with no outcome arm, so the partition check fires later in the same cycle ({A}:4743-4745) {NOTE}'
assert t.count(old) == 7, t.count(old)
p.write_text(t.replace(old, new), encoding='utf-8', newline='\n')

# 3. R2 catch so:2777: its 19 cells and the R1 row carry the scan-end evidence written in the finally (so:2781 ->
#    endEntryGateScan, outcome 'error'); the row did not.
set_row('R2_HANDLERS_FILLED.md', f'catch {S}:2777', 'R6',
    f'log {S}:2779 + evidence {S}:2781 (scan_end with outcome error, {EG}:241-245; paper crypto inside an evidence window only, {EG}:230-232) {NOTE}',
    f'log {S}:2779')

# 4. R1 catch so:1138: so:1366 is where the value is passed; the decision that reads it is the SQE presence test (sqe:609),
#    as the R2 row for the same handler already says.
set_row('R1_HANDLERS_FILLED.md', f'catch {S}:1138', 'SINK',
    f'decision {SQE}:609 (value passed at {S}:1366) {NOTE}', f'decision {S}:1366 (SQE input)')
print('anchor_fix: 7 rows (R2 9509, 8326, depth gate, 9161, exit check, so:2777; R1 exit check, so:1138 = 8) + 7 cells')
