"""List distinct SINK/R6 values of per-item cells under given handlers, per column. Usage: anchor_cells.py <rerun dir> <col> <handler-substring>..."""
import sys, re, collections
from pathlib import Path
rr = Path(sys.argv[1]); col = sys.argv[2]; subs = sys.argv[3:]
cnt = collections.Counter()
for f in sorted(rr.glob(f'{col}_PERITEM_P*_FILLED.md')):
    lines = f.read_text(encoding='utf-8').split('\n')
    hand = call = None
    for i, l in enumerate(lines):
        m = re.match(r'call: (\S+)', l)
        if m: call = m.group(1)
        m = re.match(r'handler: (.+)', l)
        if m: hand = m.group(1).strip()
        for fld in ('SINK', 'R6'):
            if l.startswith(fld + ':') and hand and any(s in hand for s in subs):
                cnt[(hand, fld, l)] += 1
ab = lambda s: s.replace('server/services/active-execution-engine.ts', 'aee').replace('server/services/', '')
for (h, fld, l), n in sorted(cnt.items()):
    print(n, '|', ab(h)[-40:], '|', ab(l)[:260])
