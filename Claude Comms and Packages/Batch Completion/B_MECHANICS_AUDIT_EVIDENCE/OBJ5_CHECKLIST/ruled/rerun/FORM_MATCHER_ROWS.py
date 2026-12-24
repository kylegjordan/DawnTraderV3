"""Form-method input: every census G (guard-arm-terminates) and H (head-contains) clause, as JSON for FORM_MATCHER.mjs.
Run from the rerun folder: python FORM_MATCHER_ROWS.py <pin checkout> > FORM_MATCHER_ROWS.json
Reuses HAND_READ_LIST.py's census classification unchanged (same hook as P4_FORM_DRAW_R2.py). Tags each row with its
round-1 and round-2 sample id and whether it is one of the 21 defect-shape clauses, so the matcher's output can be
compared against the hand-read controls. The pin path is written relative (the matcher takes the pin as an argument).
"""
import sys, io, json, hashlib, contextlib, re
from pathlib import Path
PIN = '8c8b46bf6ca88ab29d0cc719d508b5a646192ded'
pin = Path(sys.argv[1]).resolve()
src = Path('HAND_READ_LIST.py').read_text(encoding='utf-8')
hook = "res[k] += 1; ex[k].append((card, r, km.group(1), loc, line.strip()[:70]))"
assert src.count(hook) == 1, 'classifier line moved; refuse rather than guess'
src = src.replace(hook, hook + "; ALLROWS.append((k, p, ln, card, r, km.group(1), loc, readloc, cl, line.strip(), n, rline))")
src = src.split('def norm_same')[0]
g = {'ALLROWS': [], '__name__': 'hr'}
with contextlib.redirect_stdout(io.StringIO()):
    exec(compile(src, 'HAND_READ_LIST.py', 'exec'), g)
rows, pc = g['ALLROWS'], g['pc']
key = lambda x: (x[3], x[4], x[5], x[6], x[7])
G = [x for x in rows if x[0] == 'guard-arm-terminates']
H = [x for x in rows if x[0] == 'head-contains']
def cards_of(pop):
    out = []
    for x in pop:
        if x[3] not in out: out.append(x[3])
    return out
def pick(pop, salt):
    cards = cards_of(pop); k = max(1, len(cards) // 12)
    drawn = cards[::k][:12] if len(cards) > 12 else cards
    res = []
    for c in drawn:
        mine = [x for x in pop if x[3] == c]
        res.append(mine[int(hashlib.sha256(f'{PIN}:{salt}:{c}'.encode()).hexdigest(), 16) % len(mine)])
    return res
tag = {}
r0 = [x for x in rows if x[6].endswith('fx5-scanner.ts:1342')]
tag.setdefault(key(r0[0]), []).append('R1-G0')
for s, pop in (('G', G), ('H', H)):
    for i, x in enumerate(pick(pop, s), 1): tag.setdefault(key(x), []).append(f'R1-{s}{i}')
def samefile(a, b): return pc.norm(a).rsplit(':', 1)[0] == pc.norm(b).rsplit(':', 1)[0]
shape = set()
for x in G:
    if samefile(x[6], x[7]) and x[10] == x[11]: shape.add(key(x))
for x in H:
    f, s = pc.source(x[7])
    if s and pc._ind(s[x[11] - 1]) <= pc._ind(s[x[10] - 1]): shape.add(key(x))
for s, pop in (('G2', G), ('H2', H)):
    pop2 = [x for x in pop if key(x) not in shape and not any(t.startswith('R1-') for t in tag.get(key(x), []))]
    for i, x in enumerate(pick(pop2, f'{s}:R2'), 1): tag.setdefault(key(x), []).append(f'{s}-{i}')
out = []
for i, x in enumerate(G + H):
    k, p, ln, card, r, fk, loc, readloc, cl, line, n, rline = x
    cf, _ = pc.source(loc); rf, _ = pc.source(readloc)
    out.append({'i': i, 'census': k, 'card': card, 'cell': r, 'fork': fk, 'cardfile': f'{p}:{ln}',
                'cutFile': Path(cf).resolve().relative_to(pin).as_posix(), 'cutLine': n,
                'readFile': Path(rf).resolve().relative_to(pin).as_posix(), 'readLine': rline,
                'tags': tag.get(key(x), []), 'shape': key(x) in shape, 'clause': cl[:300]})
json.dump({'pin': PIN, 'rows': out}, sys.stdout, ensure_ascii=False, indent=0)
print(file=sys.stderr)
print(f'rows {len(out)}: G {len(G)}, H {len(H)}; tagged {sum(1 for o in out if o["tags"])}; shape {sum(1 for o in out if o["shape"])}', file=sys.stderr)
