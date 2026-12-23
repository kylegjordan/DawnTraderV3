"""OBJ-5 R5 re-run, step 1: one path card per anchor (method approved by Langston 1585439822535729264,
conditions R5-a/b/c).

Usage: python -I r5_join.py <OBJ5_CHECKLIST dir> <out dir>

Joins every R5 item in the nine chunk inputs to exactly one card, keyed by its anchor (the section it is
listed under). Each card carries the anchor's site, absent input and function, a blank PATH for the reader,
and the anchor's exits E1..En in item order (fallthrough included, as the script lists it), each with blank
CLASS and R6. Refuses unless all items (ruled.json's R5 count) are joined and none is joined twice. Writes
R5_CARDS_C0x.md (one file per chunk, one helper per file) and R5_ITEMS.tsv; prints the counts AFTER the join.
"""
import json
import re
import sys
from pathlib import Path

HEAD = re.compile(r'^\*\*(R1|R2|R3|R4a|R4b|R5)\b')
ITEM = re.compile(r'^  - (\S+:\d+) (.+?) `(.*)` · ARM: ___ · R6: ___$')
ROW = re.compile(r'^- (\S+) · (.+) · ([^·]+)$')


def main():
    root, out = Path(sys.argv[1]), Path(sys.argv[2])
    ruled = json.loads((root / 'ruled' / 'ruled.json').read_text(encoding='utf-8'))['rows']
    expect = sum(len(r.get('R5') or []) for r in ruled)
    out.mkdir(parents=True, exist_ok=True)
    items, bad, seen, ncards = [], [], set(), 0
    for ch in [f'C0{i}' for i in range(1, 10)]:
        rows, cards, anc, cls, meta = {}, {}, None, None, {}
        for line in (root / 'ruled' / 'chunks' / f'{ch}_INPUT.md').read_text(encoding='utf-8').split('\n'):
            rm = ROW.match(line)
            if rm and anc is None:
                rows[rm.group(1)] = (rm.group(2), rm.group(3))
            if line.startswith('## '):
                anc, cls = line[3:].strip(), None
                meta[anc] = []
                continue
            if anc and cls is None and (line.startswith('PIN ') or line.startswith('site: ')):
                meta[anc].append(line)
            m = HEAD.match(line)
            if m:
                cls = m.group(1)
                continue
            if line.startswith('**'):
                cls = None
                continue
            if cls != 'R5' or not line.startswith('  - ') or line.startswith('  - enumerated:'):
                continue
            im = ITEM.match(line)
            if not im:
                bad.append((ch, anc, line[:160]))
                continue
            cards.setdefault(anc, []).append(im.groups())
            key = (ch, anc, len(cards[anc]))
            assert key not in seen, f'joined twice: {key}'
            seen.add(key)
            items.append((ch, anc, len(cards[anc]), im.group(1), im.group(2)))
        parts = [f'# R5 path cards · {ch} · {len(cards)} anchors · {sum(len(v) for v in cards.values())} exits\n']
        for a, exits in cards.items():
            absent, asset = rows[a.split('#')[0]]
            parts.append(f'\n## {a}\nabsent input: {absent} · asset class {asset.strip()}\n' + '\n'.join(meta[a]) + '\n'
                         + 'PATH: ___\n'
                         + ''.join(f'  - E{n} {p} {kind} `{txt}` · CLASS: ___ · R6: ___\n'
                                   for n, (p, kind, txt) in enumerate(exits, 1)))
        (out / f'R5_CARDS_{ch}.md').write_text(''.join(parts), encoding='utf-8', newline='\n')
        ncards += len(cards)
    for b in bad:
        print('UNJOINED', *b)
    assert not bad, f'{len(bad)} R5 items unjoined'
    assert len(items) == expect, f'{len(items)} R5 items joined, ruled.json declares {expect}'
    (out / 'R5_ITEMS.tsv').write_text('chunk\tanchor\texit\tpath\tkind\n'
                                      + ''.join('\t'.join(map(str, r)) + '\n' for r in items), encoding='utf-8', newline='\n')
    kinds = {}
    for r in items:
        k = r[4].split()[0]
        kinds[k] = kinds.get(k, 0) + 1
    print(f'R5 items joined {len(items)} of {expect} · unjoined 0 · joined twice 0 · cards {ncards} · by kind '
          + ' '.join(f'{k} {v}' for k, v in sorted(kinds.items())))


if __name__ == '__main__':
    main()
