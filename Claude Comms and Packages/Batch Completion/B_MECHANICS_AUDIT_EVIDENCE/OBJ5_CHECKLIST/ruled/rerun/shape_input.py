"""Build the anchor-level SHAPE input (Langston 1585593704138407939 R4 (a)+(b)).
Affected anchors: absent input names several members (' or ', '/', ', '), or a card read's ARM text names a further
shape ('shape', 'with only'). Per anchor: absent input, PATH, existing SHAPE lines, then the reads grouped by
(card ARRIVES, fill ARM text) so one determination per group settles every read in it.
Usage: python -I shape_input.py <OBJ5_CHECKLIST dir> <out.md>   (every path:line at the pin 8c8b46bf6)"""
import re
import sys
from collections import OrderedDict
from pathlib import Path

root, out = Path(sys.argv[1]), Path(sys.argv[2])
rr = root / 'ruled' / 'rerun'
HEAD = re.compile(r'^\*\*(R1|R2|R3|R4a|R4b|R5)\b')
TAG = {'R4a': 'A', 'R4b': 'B'}
FILL_RD = re.compile(r'^  - .*?(\S+\.ts:\d+) `.*` · ARM: (.*) · SINK: (.*) · R6: (.*)$')
CARD_RD = re.compile(r'^  - ([AB]\d+) (\S+) .* · ARRIVES: (.*) · ARM: (.*) · SINK: (.*) · R6: (.*)$')
MULTI = re.compile(r' or |/|, ')
anchors = []
for ch in [f'C0{i}' for i in range(1, 10)]:
    fill, anc, cls, pos = {}, None, None, 0
    for line in (root / 'ruled' / 'fill' / f'{ch}_FILLED.md').read_text(encoding='utf-8').split('\n'):
        if line.startswith('## '):
            anc, cls = line[3:].strip(), None
            continue
        m = HEAD.match(line)
        if m:
            cls, pos = m.group(1), 0
            continue
        if line.startswith('**'):
            cls = None
        if cls in TAG and anc:
            fm = FILL_RD.match(line)
            if fm:
                pos += 1
                fill[(anc, f'{TAG[cls]}{pos}')] = fm.groups()
    cur = None
    for line in (rr / f'PATH_CARDS_{ch}_FILLED.md').read_text(encoding='utf-8').split('\n'):
        if line.startswith('## '):
            cur = {'ch': ch, 'anc': line[3:].strip(), 'absent': '', 'path': '', 'shape': [], 'reads': []}
            anchors.append(cur)
        elif cur is None:
            continue
        elif line.startswith('absent input:'):
            cur['absent'] = line[len('absent input:'):].split(' · asset class')[0].strip()
        elif line.startswith('PATH: '):
            cur['path'] = line[6:]
        elif line.startswith('SHAPE'):
            cur['shape'].append(line)
        else:
            m = CARD_RD.match(line)
            if m:
                f = fill.get((cur['anc'], m.group(1)), ('', '?', '?', '?'))
                cur['reads'].append((m.group(1), m.group(2), m.group(3), m.group(4), f[1]))
sel = [a for a in anchors if a['reads'] and (MULTI.search(a['absent']) or
       any('shape' in r[3] or 'with only' in r[3] for r in a['reads']))]
o = [f'# Anchor-level SHAPE input · {len(sel)} anchors · {sum(len(a["reads"]) for a in sel)} reads', '']
for i, a in enumerate(sel, 1):
    o += [f'## H{i:03d} · {a["ch"]} {a["anc"]}', f'absent input: {a["absent"]}', f'PATH: {a["path"]}']
    o += a['shape']
    groups = OrderedDict()
    for rid, loc, arr, carm, farm in a['reads']:
        groups.setdefault((arr, farm), []).append(f'{rid} {loc}')
    for g, ((arr, farm), ids) in enumerate(groups.items(), 1):
        o.append(f'- G{g} ({len(ids)} reads: {", ".join(ids)})')
        o.append(f'  card ARRIVES: {arr}')
        o.append(f'  fill ARM: {farm}')
    o += ['ANCHOR VERDICT: ___', '']
out.write_text('\n'.join(o), encoding='utf-8')
print(len(sel), 'anchors', sum(len(a['reads']) for a in sel), 'reads', sum(1 for a in sel for _ in a['reads']))
