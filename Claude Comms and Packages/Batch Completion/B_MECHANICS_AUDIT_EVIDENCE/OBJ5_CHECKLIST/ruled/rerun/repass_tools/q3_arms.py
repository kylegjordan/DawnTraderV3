"""Apply Langston's Q3 ruling (1585487865020809227) to every per-item answer landing at the evaluateSymbol catch
(server/services/signal-orchestrator.ts:3781): S AND P by arm, the arm set following the item's own reaching call.

Facts at the pin 8c8b46bf6 (re-read 2026-12-24): signals is declared at so:2800; the early exits at so:2812/:2823/
:2860/:2944 return that empty array; the first push is so:3148; EVERY push in evaluateSymbol (so:3148 ... so:3719) is
guarded (if (sizedSignal) / if (sizedHybridSignal)) and every strategy block by activeStrategies.has(...). So:
  - a call at so:2808 or so:3147 runs before any push can have happened: P alone (the catch returns [], the same as
    the so:2812 early exit);
  - any later call can run with signals still empty (every earlier strategy declined or was inactive): P arm; or after
    at least one push: S arm (a partial list that skipped the NetEV filter at so:3731-3778, which no non-throwing arm
    returns);
  - a call reached through buildSizedSignalForStrategy (so:639; callers so:917, so:1388, so:1621) has its FIRST
    reaching invocation at so:3147, one line above the first push: S and P.

Usage: python -I q3_arms.py <file> [--write]   Prints per-rule counts; refuses an so:3781 line no rule matched.
"""
import re
import sys

TAG = '[CC-A, ruling 1585487865020809227 Q3: S and P by arm; '
PREPUSH = {'2808', '3147'}
GEN = ('[CC-A: the reader also lettered the pre-push sub-arm P; the so:3781 landing stays S per the ruling, '
       'sub-arm put to Langston] ')
LATE = ('every earlier push in evaluateSymbol is guarded (server/services/signal-orchestrator.ts:3148 onwards, '
        'if (sizedSignal)), so this call can run with nothing pushed]')
FIRST = ('the first reaching invocation of buildSizedSignalForStrategy is server/services/signal-orchestrator.ts:3147, '
         'before the first push at server/services/signal-orchestrator.ts:3148]')
R1_BS = 'S: catch logs and returns the signals built so far (server/services/signal-orchestrator.ts:3781-3793)'
R2_BS = 'P: evaluateSymbol catch logs, adds nothing, returns signals as accumulated'
R2_LATE_HEAD = ('S: ' + TAG + 'not P alone as the reader wrote; after at least one earlier push the catch returns a '
                'partial list that skipped the NetEV filter (server/services/signal-orchestrator.ts:3731-3778), '
                'which no non-throwing arm returns; ' + LATE + ' P: with nothing pushed earlier, ')
PRE_TAG = (' [CC-A, ruling 1585487865020809227 Q3: P alone, accepted; this call resolves before the first push at '
           'server/services/signal-orchestrator.ts:3148, so the catch returns [], the same as the early exit '
           '(server/services/signal-orchestrator.ts:2812)]')


def main():
    p = sys.argv[1]
    lines = open(p, encoding='utf-8').read().split('\n')
    call, n, refused = None, {}, []
    for i, l in enumerate(lines):
        if l.startswith('call: '):
            call = l.split()[1].rsplit(':', 1)[1]
            continue
        if not (l.startswith('LANDS:') and 'signal-orchestrator.ts:3781' in l) or 'ruling 1585487865020809227 Q3' in l:
            continue
        new, rule = l, None
        if call in PREPUSH:
            head, sep, rest = l.partition(' · SINK')
            new, rule = head + PRE_TAG + sep + rest, 'prepush P alone'
        elif GEN in l:
            reason = FIRST if call == '2445' else LATE
            new, rule = l.replace(GEN, 'P: ' + TAG + reason + ' '), 'generic note -> named P arm'
        elif call in ('917', '1388', '1621') and l.count(R1_BS) == 1:
            new = l.replace(R1_BS, R1_BS + '; P: ' + TAG + FIRST + ' a throw before any push returns [], the same as '
                            'the early exit (server/services/signal-orchestrator.ts:2812)')
            rule = 'R1 buildSized + P arm'
        elif call in ('917', '1388', '1621') and l.count(R2_BS) == 1:
            new = l.replace(R2_BS, 'S: ' + TAG + 'not P alone as the reader wrote; ' + FIRST + ' after at least one '
                            'push the catch returns a partial list; P: with nothing pushed it returns [], the same as the '
                            'early exit (server/services/signal-orchestrator.ts:2812); the evaluateSymbol catch logs, adds '
                            'nothing, returns signals as accumulated')
            rule = 'R2 buildSized + S arm'
        elif l.startswith('LANDS: P: ') and int(call) > 3148:
            new, rule = 'LANDS: ' + R2_LATE_HEAD + l[len('LANDS: P: '):], 'R2 late call + S arm'
        if rule is None:
            refused.append((i + 1, call, l[:160]))
            continue
        lines[i] = new
        n[rule] = n.get(rule, 0) + 1
    print(p.rsplit('/', 1)[-1], n, 'refused', len(refused))
    for r in refused:
        print('  REFUSED', r)
    assert not refused
    if '--write' in sys.argv:
        open(p, 'w', encoding='utf-8', newline='\n').write('\n'.join(lines))


if __name__ == '__main__':
    main()
