import sys, os
sys.path.insert(0, os.getcwd())
import path_check as pc
from pathlib import Path; pc.PIN = Path(sys.argv[1])
A = 'server/services/active-execution-engine.ts'
D = 'server/asset_classes/xstock_spot/active-dispatch.ts'
S = 'server/services/signal-orchestrator.ts'
B = 'synthetic/b_caught.ts'
pc.source(f'{S}:1')  # load the real index first
pc._SRC['__index__'].append(B); pc._SRC[pc.PIN / B] = ['function f(a) {', '  try {', "    if (a) throw new Error('x');", '    work();', '  } catch (err) {', '    count++;', '  }', '  read();', '}']
cases = [
  ('(a) plain assignment as a cut, read below it', f'{S}:1137', f'{S}:1141', False, 'must FAIL'),
  # (b) was D:234 -> D:304, and active-dispatch.ts has 303 lines: :304 does not exist. The old function finder had no
  # end-of-scope, so a line past the function's close still read as inside it and the case FAILed for the right
  # reason on a read that is not there. Re-cut on a synthetic file with a real read after the catch (CC-A 2026-12-24).
  ('(b) cited throw caught by a catch that logs and counts, read after the try (synthetic)', f'{B}:3', f'{B}:8', True, 'must FAIL'),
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

# (e2) Langston 1585721034718585087: the inner guard shares the outer's line number, so a card citing that line FOR
# THE INNER return gets the outer verdict. Synthetic file injected into the pin index (no pin file has this shape),
# run through nr_mech whole. If the nested case FAILs, the shape is uncitable by line and needs an exit token.
print('(e2) inner return on the outer guard line, synthetic file through nr_mech:')
pc.source(f'{S}:1')  # load the real index first
for tag, body, want in [
    ('nested', ['function f(a, b) {', '  if (a) { if (b) return; log(); }', '  read();', '}'],
     'the line is cited for the inner return; must FAIL (outer arm has no top-level terminator)'),
    ('flat reference', ['function f(a, b) {', '  if (b) return;', '  read();', '}'], 'holds'),
]:
    name = f'synthetic/e2_{tag.split()[0]}.ts'
    pc._SRC['__index__'].append(name); pc._SRC[pc.PIN / name] = body
    pc.CROSSED.clear()
    mk, pb = pc.nr_mech(f'{name}:2', f'{name}:3', '', 'f')
    print(f'   {tag}: {body[1].strip()!r} cut :2 read :3 -> mechanism={mk} problem={pb!r}  [{want}]')
