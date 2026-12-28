"""Langston 1585562333793484913 applied: (1) H12 (D53) class-N mark, re-derived at the pin 8c8b46bf6; (2) H73 re-trace corrected:
a throw reaching the call at aee:5094 comes from the uncaught work after the flag is set at :1512, not from the caught raise.
usage: python -I pass3e_apply.py <rerun dir> <pass3_work.md> [--apply]"""
import sys, os, re
RR, W3 = sys.argv[1:3]; APPLY = '--apply' in sys.argv
A = 'server/services/active-execution-engine.ts'; RTB = 'server/core/rtb/ready_to_buy_service.ts'
def sink_of(hid):
    t = open(W3, encoding='utf-8').read()
    return re.search(rf'^## {hid} .*?\n- CELL SINK TEXT: *(.*)$', t, re.M).group(1).strip()
CLEAR = f'the flag clears only when the position is priced ({A}:4182) or by the clearing sweep\'s clearLatch ({A}:1658)'
OLD73 = (f'decision: the call returns void, but a failed raise inside it (the catches at {A}:1478 and {A}:1553, or a failed standing-record join) '
         f'leaves the escalated flag set ({A}:1467, :1512), so {A}:1466 / :1511 skip every later raise in this streak; ' + CLEAR)
NEW73 = (f'decision: the raise\'s own failure is caught inside ({A}:1553) and never reaches this call; a throw that does comes from the uncaught work after '
         f'the escalated flag is set at {A}:1512 (buildPriceSkipAlertCopy :1517, measureXstockTicking :1529, joinsStandingRecord :1536, the standing-record join), '
         f'so it skips both the raise and the loud log at {A}:1541 and leaves the flag set; {A}:1511 then skips every later raise in this streak; ' + CLEAR +
         ' [corrected per Langston 1585562333793484913 R2; CC-A at the pin]')
MARK12 = (f' [class N mark, throw-at-read arm: the value at its first reader is identical to a non-error outcome. R4: a throw from getRankedSignals ({A}:7111) '
          f'reaches the catch before any claim and before passGlobalCauses exists ({A}:7132), so no promotion streak is settled and the finally releases the latch '
          f'and runs the rerun check ({A}:7492-7497), as on the empty-queue exit; non-error producers {A}:7113-7116 (no queued signals: return without settle, '
          f'same finally), reached when {RTB}:2437-2439 returns an empty list. Rule 24 outcome 2, by design, not a finding. Langston 1585562333793484913 R1 item 1; CC-A at the pin]')
files = {}
def lines():
    for f in sorted(os.listdir(RR)):
        if not re.match(r'R[12]_(HANDLERS|PERITEM_P\d)_FILLED\.md$', f): continue
        if f not in files: files[f] = open(os.path.join(RR, f), encoding='utf-8').read().split('\n')
        yield f, files[f]
n73 = 0
for f, L in lines():
    for i, l in enumerate(L):
        if OLD73 in l: L[i] = l.replace(OLD73, NEW73, 1); n73 += 1
assert n73 == 1, n73
old12 = sink_of('H12'); n12 = 0
for f, L in lines():
    for i, l in enumerate(L):
        if ' · SINK:' not in l: continue
        sink = l.split(' · SINK:', 1)[1].split(' · R6')[0]
        if old12 in sink and 'class N mark' not in sink:
            L[i] = l.replace(old12, old12 + MARK12, 1); n12 += 1
assert n12 == 2, n12
assert 'non-error producer' in MARK12 and 'Rule 24 outcome 2' in MARK12
print('H73', n73, 'H12', n12, 'APPLIED' if APPLY else 'DRY RUN')
if APPLY:
    for f, L in files.items(): open(os.path.join(RR, f), 'w', encoding='utf-8', newline='\n').write('\n'.join(L))
