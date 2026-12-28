"""OBJ-5 path-card re-run, step 1: one path card per anchor carrying its R5 exits AND its R4a/R4b reads.

Methods approved by Langston: R5 in 1585439822535729264 (conditions R5-a/b/c), and the R4a/R4b fold-in in
1585441342115418196 (conditions a, b, c, and the totality print).

Usage: python -I path_join.py <OBJ5_CHECKLIST dir> <out dir>

Joins every R5, R4a and R4b item in the nine chunk inputs to exactly one card row, keyed by
(anchor, class, position in the anchor's list). Each card carries the anchor's site, absent input and
function, a blank PATH for the reader, then:
  exits  E1..En   in item order (fallthrough included, as the script lists it), blanks CLASS and R6;
  reads  A1..An   (R4a) and B1..Bn (R4b) in item order, blanks ARRIVES, ARM, SINK and R6.
The same line can be listed twice in one anchor's R4 list (two names read on one line, or a binding
write and a read): each listing is its own item and its own row. Refuses unless every item is joined
exactly once and each class total equals ruled.json's, and writes NOTHING until every check passes. Writes PATH_CARDS_C0x.md (one file per chunk, one
reader per file) and PATH_ITEMS.tsv, and prints the counts AFTER the join.
"""
import json
import re
import sys
from pathlib import Path

HEAD = re.compile(r'^\*\*(R1|R2|R3|R4a|R4b|R5)\b')
R5_ITEM = re.compile(r'^  - (\S+:\d+) (.+?) `(.*)` · ARM: ___ · R6: ___$')
R4_ITEM = re.compile(r'^  - (.*?)(\S+\.ts:\d+) `(.*)` · ARM: ___ · SINK: ___ · R6: ___$')
ROW = re.compile(r'^- (\S+) · (.+) · ([^·]+)$')
CLASSES = ('R5', 'R4a', 'R4b')
TAG = {'R5': 'E', 'R4a': 'A', 'R4b': 'B'}


def main():
    root, out = Path(sys.argv[1]), Path(sys.argv[2])
    ruled = json.loads((root / 'ruled' / 'ruled.json').read_text(encoding='utf-8'))['rows']
    expect = {c: sum(len(r.get(c) or []) for r in ruled) for c in CLASSES}
    items, bad, ncards, files = [], [], 0, {}
    for ch in [f'C0{i}' for i in range(1, 10)]:
        rows, cards, meta, order = {}, {}, {}, []
        anc = cls = None
        for line in (root / 'ruled' / 'chunks' / f'{ch}_INPUT.md').read_text(encoding='utf-8').split('\n'):
            rm = ROW.match(line)
            if rm and anc is None:
                rows[rm.group(1)] = (rm.group(2), rm.group(3))
            if line.startswith('## '):
                anc, cls = line[3:].strip(), None
                meta[anc] = []
                cards[anc] = {c: [] for c in CLASSES}
                order.append(anc)
                continue
            if anc and cls is None and (line.startswith('PIN ') or line.startswith('site: ')):
                meta[anc].append(line)
            m = HEAD.match(line)
            if m:
                cls = m.group(1)
                if cls in ('R4a', 'R4b'):
                    meta[anc].append(f'{cls} list: ' + re.sub(r'\s*\(reader:.*$', '', line.split('** ', 1)[1])[:300])
                continue
            if line.startswith('**'):
                cls = None
                continue
            if cls not in CLASSES or not line.startswith('  - ') or line.startswith('  - enumerated:'):
                continue
            im = (R5_ITEM if cls == 'R5' else R4_ITEM).match(line)
            if not im:
                bad.append((ch, anc, cls, line[:160]))
                continue
            if cls == 'R5':
                loc, kind, txt = im.groups()
            else:
                kind, loc, txt = im.group(1).strip(), im.group(2), im.group(3)
            cards[anc][cls].append((loc, kind, txt))
            items.append((ch, anc, cls, f'{TAG[cls]}{len(cards[anc][cls])}', loc, kind.split()[0] if kind else 'read'))
        parts = [f'# Path cards · {ch} · {len(order)} anchors · exits '
                 f'{sum(len(cards[a]["R5"]) for a in order)} · R4a reads {sum(len(cards[a]["R4a"]) for a in order)}'
                 f' · R4b uses {sum(len(cards[a]["R4b"]) for a in order)}\n']
        for a in order:
            c = cards[a]
            if not any(c.values()):
                continue
            absent, asset = rows[a.split('#')[0]]
            body = [f'\n## {a}', f'absent input: {absent} · asset class {asset.strip()}', *meta[a], 'PATH: ___']
            if c['R5']:
                body.append('exits:')
                body += [f'  - E{n} {p} {k} `{t}` · CLASS: ___ · R6: ___' for n, (p, k, t) in enumerate(c['R5'], 1)]
            for cl in ('R4a', 'R4b'):
                if c[cl]:
                    body.append(f'{cl} reads:' if cl == 'R4a' else 'R4b this-field uses:')
                    body += [f'  - {TAG[cl]}{n} {(k + " ") if k else ""}{p} `{t}` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___'
                             for n, (p, k, t) in enumerate(c[cl], 1)]
            parts.append('\n'.join(body) + '\n')
            ncards += 1
        files[f'PATH_CARDS_{ch}.md'] = ''.join(parts)
    for b in bad:
        print('UNJOINED', *b)
    assert not bad, f'{len(bad)} items unjoined'
    got = {c: sum(1 for r in items if r[2] == c) for c in CLASSES}
    for c in CLASSES:
        assert got[c] == expect[c], f'{c}: {got[c]} joined, ruled.json declares {expect[c]}'
    keys = [(r[0], r[1], r[3]) for r in items]
    assert len(keys) == len(set(keys)), 'an item joined twice'
    out.mkdir(parents=True, exist_ok=True)
    for name, text in files.items():
        (out / name).write_text(text, encoding='utf-8', newline='\n')
    (out / 'PATH_ITEMS.tsv').write_text('chunk\tanchor\tclass\trow\tpath\tkind\n'
                                        + ''.join('\t'.join(map(str, r)) + '\n' for r in items), encoding='utf-8', newline='\n')
    kinds = {}
    for r in items:
        if r[2] == 'R5':
            kinds[r[5]] = kinds.get(r[5], 0) + 1
    print(f'joined R5 {got["R5"]}/{expect["R5"]} · R4a {got["R4a"]}/{expect["R4a"]} · R4b {got["R4b"]}/{expect["R4b"]}'
          f' · unjoined 0 · joined twice 0 · cards {ncards} · R5 by kind '
          + ' '.join(f'{k} {v}' for k, v in sorted(kinds.items())))


if __name__ == '__main__':
    main()
