"""OBJ-5 second-reader draw over checklist ITEMS (OBJ5_RULED_RUN.md section 4, registered before any fill).

Usage: python -I obj5_draw.py <OBJ5_CHECKLIST dir> <seed> <per_class> <out_reader.md> <out_key.md>
          [--widen <prior_seed> <prior_per_class> <CLASS,CLASS,...>] [--letter <X>]

--letter (added 2026-12-24 for draw 4): the item-id prefix, so a second widen does not reuse draw 2's W ids.

--widen (the registered 1-error rule: "patch it and widen that class to 20"): re-creates the prior draw
exactly (same population, same prior seed and size), removes its items, and draws <per_class> NEW items
with <seed> from what remains, for the named classes only. Prior items plus these = the widened sample.

Population: every item line of the nine filled chunks (ruled/fill/C0x_FILLED.md), by class R1 R2 R3
R4a R4b R5, in chunk then file order. Refuses unless each class count equals ruled/ruled.json's count for
that class (all 220 anchors are in the nine chunks, so the two must agree) and every item in the fill
lines up with the same item in its input.

Writes two files:
  out_reader.md  the drawn items as they stand in the INPUT (blanks unfilled), grouped by anchor with the
                 anchor's site and function line: what the second reader works from.
  out_key.md     the same items with the first reader's filled line: held back for scoring.
"""
import json
import random
import re
import sys
from pathlib import Path

CLASSES = ['R1', 'R2', 'R3', 'R4a', 'R4b', 'R5']
HEAD = re.compile(r'^\*\*(R1|R2|R3|R4a|R4b|R5)\b')
CHUNKS = [f'C0{i}' for i in range(1, 10)]


def items(path):
    """Yield (anchor, class, idx, line) for every item line; header lines (site, PIN) kept per anchor."""
    anchor, cls, meta, out, counts = None, None, {}, [], {}
    rows = {}
    for line in Path(path).read_text(encoding='utf-8').split('\n'):
        rm = re.match(r'^- (\S+) · (.+) · ([^·]+)$', line)
        if rm and anchor is None:
            rows[rm.group(1)] = f'absent input: {rm.group(2)} · asset class {rm.group(3)}'
        if line.startswith('## '):
            anchor, cls = line[3:].strip(), None
            rid = anchor.split('#')[0]
            assert rid in rows, f'{path}: anchor {anchor} has no row line'
            meta[anchor] = [line, rows[rid]]
            continue
        if anchor and cls is None and (line.startswith('PIN ') or line.startswith('site: ')):
            meta[anchor].append(line)
        m = HEAD.match(line)
        if m:
            cls = m.group(1)
            continue
        if line.startswith('**'):
            cls = None
            continue
        if cls and line.startswith('  - ') and not line.startswith('  - enumerated:'):
            k = (anchor, cls)
            counts[k] = counts.get(k, 0) + 1
            out.append((anchor, cls, counts[k], line))
    return out, meta


def main():
    root, seed, k = Path(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3])
    out_reader, out_key = Path(sys.argv[4]), Path(sys.argv[5])
    ruled = json.loads((root / 'ruled' / 'ruled.json').read_text(encoding='utf-8'))['rows']
    expect = {c: sum(len(r.get(c) or []) for r in ruled) for c in CLASSES}
    pop = {c: [] for c in CLASSES}
    metas = {}
    for ch in CHUNKS:
        fin, meta = items(root / 'ruled' / 'chunks' / f'{ch}_INPUT.md')
        ffi, _ = items(root / 'ruled' / 'fill' / f'{ch}_FILLED.md')
        assert len(fin) == len(ffi), f'{ch}: {len(fin)} input items against {len(ffi)} filled'
        for a, b in zip(fin, ffi):
            assert a[:3] == b[:3], f'{ch}: item order differs at {a[:3]} / {b[:3]}'
            prefix = a[3].split('___')[0]
            assert b[3].startswith(prefix), f'{ch} {a[:3]}: filled line does not start with its input text'
            pop[a[1]].append((ch, a[0], a[1], a[2], a[3], b[3]))
        metas[ch] = meta
    got = {c: len(pop[c]) for c in CLASSES}
    assert got == expect, f'class counts {got} against ruled.json {expect}'
    widen = sys.argv[6:]
    override = None
    if '--letter' in widen:
        j = widen.index('--letter')
        override = widen[j + 1]
        del widen[j:j + 2]
    drawn, tag, letter = [], '', 'D'
    if widen:
        assert len(widen) == 4 and widen[0] == '--widen', 'usage: --widen <prior_seed> <prior_per_class> <CLASSES>'
        pseed, pk, wcls = int(widen[1]), int(widen[2]), widen[3].split(',')
        assert all(c in CLASSES for c in wcls), f'unknown class in {wcls}'
        prng, prior = random.Random(pseed), set()
        for c in CLASSES:
            prior.update(prng.sample(pop[c], min(pk, len(pop[c]))))
        rng = random.Random(seed)
        for c in CLASSES:
            if c in wcls:
                rest = [x for x in pop[c] if x not in prior]
                assert len(rest) == len(pop[c]) - min(pk, len(pop[c])), f'{c}: prior items not all found'
                drawn += rng.sample(rest, min(k, len(rest)))
        tag, letter = f' · WIDEN of seed {pseed} x{pk} for {",".join(wcls)} (prior items excluded)', 'W'
    else:
        rng = random.Random(seed)
        for c in CLASSES:
            drawn += rng.sample(pop[c], min(k, len(pop[c])))
    if override:
        letter = override
    head = (f'# OBJ-5 second-reader draw · seed {seed} · {k} per class{tag} · population '
            + ' · '.join(f'{c} {got[c]}' for c in CLASSES) + '\n')
    rd, ky = [head, '\nWork from the site at the pin alone. One answer per blank.\n'], [head]
    for n, (ch, anc, c, i, lin, lfill) in enumerate(drawn, 1):
        hdr = f'\n### {letter}{n:02d} · {c} item {i} of anchor {anc} ({ch})\n'
        rd.append(hdr + '\n'.join(metas[ch][anc]) + '\n' + lin + '\n')
        ky.append(hdr + lfill + '\n')
    out_reader.write_text(''.join(rd), encoding='utf-8', newline='\n')
    out_key.write_text(''.join(ky), encoding='utf-8', newline='\n')
    print(head.strip())
    for n, (ch, anc, c, i, _, _) in enumerate(drawn, 1):
        print(f'{letter}{n:02d} {c} {ch} {anc} item {i}')


if __name__ == '__main__':
    main()
