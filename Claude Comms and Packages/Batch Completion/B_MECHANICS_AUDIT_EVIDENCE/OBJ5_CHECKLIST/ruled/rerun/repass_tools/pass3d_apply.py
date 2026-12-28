"""Pass 3d (Langston 1585557700107046963): sink corrections CC-A re-derived at the pin 8c8b46bf6, failure-only, no mark.
The four controls (D02 S23, D04 S27, D14 S45, D28 S39) were all caught and are already corrected (3c); not touched here.
usage: python -I pass3d_apply.py <rerun dir> <pass3_work.md> [--apply]"""
import sys, os, re
RR, W3 = sys.argv[1:3]; APPLY = '--apply' in sys.argv
A = 'server/services/active-execution-engine.ts'
TAG = ' [pass 3d re-trace, Langston 1585557700107046963; failure-only value, no mark; CC-A at the pin; was: '
TAG3C = ' [pass 3c re-trace, Langston 1585553879305556071 R3; failure-only value, no mark; CC-A at the pin; was: '
def sink_of(hid):
    t = open(W3, encoding='utf-8').read()
    return re.search(rf'^## {hid} .*?\n- CELL SINK TEXT: *(.*)$', t, re.M).group(1).strip()
hr = [l for l in open(os.path.join(RR, 'R1_HANDLERS_FILLED.md'), encoding='utf-8') if 'market-indicators.ts:520-523' in l and TAG3C in l]
assert len(hr) == 1, len(hr)
DBS = 'reaches getMarketIndicators' + hr[0].split('reaches getMarketIndicators', 1)[1].split(TAG3C)[0]
CLEAR = f'the flag clears only when the position is priced ({A}:4182) or by the clearing sweep\'s clearLatch ({A}:1658)'
ESC_STAMP = (f'decision: the escalated flag is set before the raise ({A}:1467), so after a failed raise no critical stamp-missing alert row exists '
             f'while {A}:1466 skips every later raise for this position; ' + CLEAR)
ESC_SKIP = (f'decision: the escalated flag is set before the raise ({A}:1512), so after a failed raise no price-skip alert row exists '
            f'while {A}:1511 skips every later raise in this streak; ' + CLEAR)
ESC_CALL = (f'decision: the call returns void, but a failed raise inside it (the catches at {A}:1478 and {A}:1553, or a failed standing-record join) '
            f'leaves the escalated flag set ({A}:1467, :1512), so {A}:1466 / :1511 skip every later raise in this streak; ' + CLEAR)
NT = (f'decision: the streak is already stored at the threshold ({A}:5377) and the raise is one-shot on strict equality ({A}:5382), so after a failed raise '
      f'no later refusal in this streak raises it; the streak resets only when a cycle decides ({A}:5438)')
PROMO = (f'decision, conditional: the throw skips settlePromotionGlobalStreaks ({A}:7486), so causes this pass recorded before the failing candidate are lost '
         f'and promotionGlobalStreak is neither bumped nor ended; the next pass\'s settle reads it ({A}:7003-7011), which can delay the 20-pass alert '
         f'({A}:7009-7011) or keep a cause this pass would have ended. Nothing changes when the pass had recorded no cause and no streak exists')
T_ = [('H07', ESC_STAMP, 1), ('H02', ESC_SKIP, 1), ('H73', ESC_CALL, 1), ('H14', NT, 1), ('H62', PROMO, 1), ('H10', DBS, 2)]
files = {}; tot = 0
for hid, new, exp in T_:
    old = sink_of(hid); n = 0
    for f in sorted(os.listdir(RR)):
        if not re.match(r'R[12]_(HANDLERS|PERITEM_P\d)_FILLED\.md$', f): continue
        if f not in files: files[f] = open(os.path.join(RR, f), encoding='utf-8').read().split('\n')
        L = files[f]
        for i, l in enumerate(L):
            if ' · SINK:' in l: pre, rest = l.split(' · SINK:', 1); sep = ' · SINK:'
            elif l.startswith('SINK:'): pre, rest, sep = '', l[5:], 'SINK:'
            elif l.startswith('handler row:') and ' · SINK ' in l: pre, rest = l.split(' · SINK ', 1); sep = ' · SINK '  # per-item copy of the handler row
            else: continue
            sink = rest.split(' · R6')[0]
            if old in sink and ('was: ' + old) not in sink:
                L[i] = l.replace(old, new + TAG + old + ']', 1); n += 1
    assert n == exp, (hid, n, exp); tot += n
print('groups', len(T_), 'cells', tot, 'APPLIED' if APPLY else 'DRY RUN')
if APPLY:
    for f, L in files.items(): open(os.path.join(RR, f), 'w', encoding='utf-8', newline='\n').write('\n'.join(L))
