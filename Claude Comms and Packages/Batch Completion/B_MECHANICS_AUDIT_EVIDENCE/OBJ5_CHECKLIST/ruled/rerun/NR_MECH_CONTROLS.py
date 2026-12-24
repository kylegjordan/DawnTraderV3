import sys, os
sys.path.insert(0, os.getcwd())
import path_check as pc
from pathlib import Path; pc.PIN = Path(sys.argv[1])
A = 'server/services/active-execution-engine.ts'
D = 'server/asset_classes/xstock_spot/active-dispatch.ts'
S = 'server/services/signal-orchestrator.ts'
cases = [
  ('(a) plain assignment as a cut, read below it', f'{S}:1137', f'{S}:1141', False, 'must FAIL'),
  ('(b) cited throw caught at :298, catch logs and counts, read after it', f'{D}:234', f'{D}:304', True, 'must FAIL'),
  ('(c) _recordPriceSkip :4119 cited as throwing, read inside catch :4166 (:4174)', f'{A}:4119', f'{A}:4174', True, 'must FAIL'),
  ('(c2) same throw, read after the try (:4207); catch :4166 leaves by continue', f'{A}:4119', f'{A}:4207', True, 'holds, catch crossed and named'),
  ('(d) real terminator: :4120 continue, read :4207', f'{A}:4120', f'{A}:4207', False, 'holds'),
]
for name, cut, read, thr, want in cases:
    pc.CROSSED.clear()
    mk, pb = pc.nr_mech(cut, read, 'throws' if thr else '', 'checkOpenPositions' if A in cut else None)
    print(f'{name}\n   cut {cut} read {read} -> mechanism={mk} problem={pb!r}\n   catches crossed={pc.CROSSED}  [{want}]')

# (e) Langston 1585716670234759249: the FAILING arm of the one-line split, synthetic (no pin file has it verbatim).
print('(e) one-line arm split, synthetic lines through _oneline_arm and _arm_terminator:')
for line, want in [
    ('    if (a) { if (b) return; log(); }', 'no top-level terminator -> must NOT count'),
    ('    if (lq < x) { failedLQ++; if (isEngineActive) capture({ a: 1 }); continue; }', 'top-level continue -> counts'),
    ('    if (a) return;', 'bare one-line guard -> counts'),
    ('    if (a) { log(); }', 'no terminator -> must NOT count'),
]:
    src = [line, '    next();']
    print(f'   {line.strip()!r}: _oneline_arm={pc._oneline_arm(line)!r} _arm_terminator={pc._arm_terminator(src, 0)!r}  [{want}]')
