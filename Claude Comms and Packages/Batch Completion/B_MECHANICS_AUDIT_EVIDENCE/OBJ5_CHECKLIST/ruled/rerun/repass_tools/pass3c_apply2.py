"""Pass 3c follow-on: H25 (the 38 R1 cells under catch xstock scanner.ts:1156, read CONTAINED in pass 3) carries the same skipped-publish
consequence as the S23 handler row; every one of its calls (scanner.ts:581-807) is before the publish at :958. CC-A re-derived at the pin.
usage: python -I pass3c_apply2.py <rerun dir> <pass3_work.md> <unused> [--apply] (the new text is read from the S23 handler row)"""
import sys, os, re, importlib.util
RR, W3, AP = sys.argv[1:4]; APPLY = '--apply' in sys.argv
TAG = ' [pass 3c re-trace, Langston 1585553879305556071 R3; failure-only value, no mark; CC-A at the pin; was: '
hr = [l for l in open(os.path.join(RR, 'R1_HANDLERS_FILLED.md'), encoding='utf-8') if 'market-indicators.ts:520-523' in l and TAG in l]
assert len(hr) == 1, len(hr)
DBS = hr[0].split('reaches getMarketIndicators', 1)[1].split(TAG)[0]; DBS = 'reaches getMarketIndicators' + DBS
t = open(W3, encoding='utf-8').read()
old = re.search(r'^## H25 .*?\n- CELL SINK TEXT: *(.*)$', t, re.M).group(1).strip()
f = 'R1_PERITEM_P4_FILLED.md'; p = os.path.join(RR, f); L = open(p, encoding='utf-8').read().split('\n'); n = 0
for i, l in enumerate(L):
    if ' · SINK:' not in l: continue
    sink = l.split(' · SINK:')[1].split(' · R6')[0]
    if old in sink and TAG not in sink:
        L[i] = l.replace(old, DBS + TAG + old + ']', 1); n += 1
assert n == 38, n
assert 'market-indicators.ts:520-523' in DBS
print('cells', n, 'APPLIED' if APPLY else 'DRY RUN')
if APPLY: open(p, 'w', encoding='utf-8', newline='\n').write('\n'.join(L))
