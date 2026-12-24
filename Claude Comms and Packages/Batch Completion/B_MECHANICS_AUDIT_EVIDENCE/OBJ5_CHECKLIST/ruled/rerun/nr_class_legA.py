"""OBJ-5 step 4, Langston 1585576060496515103 R1 leg A: the textual census over the not-reached reads that differ.

Usage: python -I nr_class_legA.py <nr_rows.json from path_diff.py --nr-json> [--out <file>]

Population: every card read whose ARRIVES is `not reached` and which differs from the fill on SINK (first sink by
file and enclosing function) or on the set of R6 kinds. Rows whose ARM differs other than by the step-2.4
convention (fill `none`, card a letter) are OUTSIDE the class and listed apart, for item-by-item reading.
Leg A asserts four textual conditions on each remaining row, line-level, not function-level:
  F-SINK  the fill's SINK describes the read itself: it starts `none`, cites no line, or its first cited line is
          the read's own line;
  F-R6    the fill's R6 is `nothing`;
  C-SINK  the card's SINK first cited line is the stopping exit's line, the cut ARRIVES names, or a line that the
          stopping exit's CLASS or R6 cites;
  C-R6    the card's R6 kinds equal the stopping exit's R6 kinds.
The stopping exit is the card exit at the line ARRIVES names; failing that, the one taken exit whose CLASS or R6
cites that line; failing that, the card's only taken exit. No stopping exit found = the row fails C-SINK and C-R6.
A row passing all four is a class member (eligible for the leg-B draw); a row failing any is read item by item.
"""
import json
import re
import sys
from pathlib import Path

LOC = re.compile(r'((?:[\w.-]+/)*[\w.-]+\.ts):(\d+)')


def lines_of(text):
    return [(m.group(1).rsplit('/', 1)[-1], int(m.group(2))) for m in LOC.finditer(text or '')]


def first(text):
    ls = lines_of(text)
    return ls[0] if ls else None


rows = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
out = Path(sys.argv[sys.argv.index('--out') + 1]) if '--out' in sys.argv else None
members, fails, outside = [], [], []
for r in rows:
    f, c = r['fill'], r['card']
    differs = f['sinkkey'] != c['sinkkey'] or f['r6k'] != c['r6k']
    if not differs:
        continue
    tag = f"{r['chunk']} {r['anchor'].split()[0]} {r['id']} {r['loc']}"
    if not (f['letter'] == 'none' or f['letter'] == c['letter']):
        outside.append(f"{tag} · ARM fill {f['letter']} card {c['letter']}")
        continue
    read = first(r['loc'])
    cut = first(c['arrives'])
    fs = f['sink'].strip()
    f_sink = fs.lower().startswith('none') or first(fs) is None or first(fs) == read
    f_r6 = f['r6k'] == ['nothing']
    stop = [e for e in r['exits'] if first(e['loc']) == cut]
    if not stop and cut:
        stop = [e for e in r['exits'] if e['class'].startswith('taken') and cut in lines_of(e['class'] + ' ' + e['r6'])]
    if not stop:
        tk = [e for e in r['exits'] if e['class'].startswith('taken')]
        stop = tk if len(tk) == 1 else []
    e = stop[0] if stop else None
    if e:
        cited = {first(e['loc']), cut, *lines_of(e['class']), *lines_of(e['r6'])}
        c_sink = first(c['sink']) in cited
        c_r6 = c['r6k'] == e['r6k']
    else:
        c_sink = c_r6 = False
    res = {'F-SINK': f_sink, 'F-R6': f_r6, 'C-SINK': c_sink, 'C-R6': c_r6}
    if all(res.values()):
        members.append(tag)
    else:
        fails.append(f"{tag} · fails {', '.join(k for k, v in res.items() if not v)} · stop {e['id'] if e else 'none'}")
lines = [f'# Leg A census (Langston 1585576060496515103 R1) · input {Path(sys.argv[1]).name}', '',
         f'Differing not-reached reads: {len(members) + len(fails) + len(outside)} · class members (pass all four): '
         f'{len(members)} · fail leg A (read item by item): {len(fails)} · ARM differs outside the convention '
         f'(read item by item): {len(outside)}', '', '## Fail leg A', *fails, '', '## ARM outside the class', *outside,
         '', '## Members', *members, '']
text = '\n'.join(lines)
if out:
    out.write_text(text, encoding='utf-8')
print(lines[2])
from collections import Counter
print(Counter(x.split(' · fails ')[1].split(' · stop')[0] for x in fails).most_common(8))
