# K-draw consequences (K19 R6 straggler of cps_pass; the (d) strike carried to the per-item cells of catch rtb-retirement-ask:88).
# usage: python -I k_fix.py <rerun dir> [--apply]
import os, sys
os.chdir(sys.argv[1]); APPLY = '--apply' in sys.argv
A = 'server/services/active-execution-engine.ts'
RR = 'server/core/rtb/ready_to_buy_service.ts'; RS = 'server/services/rtb-refresh-service.ts'; SQ = 'server/core/filters/signal_quality_evaluator.ts'
f = 'R2_PERITEM_P7_FILLED.md'; t7 = open(f, encoding='utf-8').read()
old = f'log {A}:2443; log {A}:4723; log {A}:5757'
new = f'log {A}:2443; log {A}:4723; log {A}:5754 or {A}:5757'
n7 = t7.count(old); assert n7 == 83, n7
t7 = t7.replace(old, new)
g = 'R2_PERITEM_P8_FILLED.md'; t8 = open(g, encoding='utf-8').read()
o1 = (f'refresh: log {RR}:1452 (reason tally) + log {RR}:1542 (hourly priced/unpriced) + log {RS}:550 (admissible count); '
      f'birth: log {SQ}:394 + counter {SQ}:389')
n1 = (f'refresh: log {RR}:1452 (reason tally, keyed by the reason); birth: log {SQ}:394 (carries reason=) '
      f'[:8803 discriminator per Langston 1585512258325455081, carried from the handler row\'s step (d) strike: '
      f'{RR}:1542 (per-symbol priced/unpriced), {RS}:550 (admissible count) and counter {SQ}:389 (outcome skip_price_refused) '
      f'move the same way for any refused price, so they are struck; CC-A at the pin]')
c1 = t8.count(o1); assert c1 == 2, c1
t8 = t8.replace(o1, n1)
o2 = 'R6 nothing server/services/rtb-retirement-ask.ts:88; log server/services/rtb-refresh-service.ts:549 ·'
n2 = (f'R6 counter {RR}:1193 (_tallyPriceOutcome, keyed by the reason); nothing at the handler ·')
c2 = t8.count(o2); assert c2 == 1, c2
t8 = t8.replace(o2, n2)
print('P7 R6 cells', n7, '| P8 per-item cells', c1, '| P8 handler-row copy', c2)
assert t7.count(old) == 0 and t8.count(f'{RS}:549') == 0 and t8.count(f'+ log {RS}:550 (admissible') == 0
if APPLY:
    open(f, 'w', encoding='utf-8', newline='\n').write(t7); open(g, 'w', encoding='utf-8', newline='\n').write(t8); print('APPLIED')
else: print('DRY RUN')
