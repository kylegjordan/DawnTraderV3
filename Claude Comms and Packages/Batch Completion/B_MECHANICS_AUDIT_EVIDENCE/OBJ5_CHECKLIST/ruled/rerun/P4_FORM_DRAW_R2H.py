"""P-4 form sample, round 2 H redraw (P4_FORM_R2H_AND_SEEDS2.md, registered before this ran; Langston 1585743340274585702 item 1).
Identical to P4_FORM_DRAW_R2.py except: H2 only, and cards are drawn at evenly spaced indices round(i*n/12), i = 0..11,
over the whole card list, instead of cards[::k][:12] (which at k = 1 took the first 12 of 23). Same clause hash salt
(H2:R2), so a card drawn in both draws yields the same clause. Labels H2R-1..12.
Run from the rerun folder: python P4_FORM_DRAW_R2H.py <pin checkout>
Reuses HAND_READ_LIST.py's census classification unchanged. Rebuilds round 1's 25 rows by round 1's own rule
(P4_FORM_DRAW.py) so they can be excluded, excludes the G-same-line and H-sibling clauses (P4_FORM_DEFECT_COUNT.py's
definitions), then draws: stratified by card, target 12, k = floor(cards/12), one clause per drawn card at
int(sha256("<pin>:<stratum>:R2:<card>").hexdigest(), 16) mod m. No forced row. Stratum labels G2, H2.
"""
import sys, hashlib, io, contextlib
from pathlib import Path
PIN = '8c8b46bf6ca88ab29d0cc719d508b5a646192ded'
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
def cards_of(pop):
    out = []
    for x in pop:
        if x[3] not in out: out.append(x[3])
    return out
def pick(pop, salt):
    cards = cards_of(pop)
    k = 'spaced'
    idx = [round(i * len(cards) / 12) for i in range(12)] if len(cards) > 12 else list(range(len(cards)))
    print(f'  card indices {idx}')
    drawn = [cards[i] for i in idx]
    res = []
    for c in drawn:
        mine = [x for x in pop if x[3] == c]
        res.append((c, len(mine), mine[int(hashlib.sha256(f'{PIN}:{salt}:{c}'.encode()).hexdigest(), 16) % len(mine)]))
    return cards, k, res
def pick_r1(pop, salt):  # round 1's own rule, unchanged, used only to rebuild round 1's rows for exclusion
    cards = cards_of(pop)
    k = max(1, len(cards) // 12)
    drawn = cards[::k][:12] if len(cards) > 12 else cards
    res = []
    for c in drawn:
        mine = [x for x in pop if x[3] == c]
        res.append((c, len(mine), mine[int(hashlib.sha256(f'{PIN}:{salt}:{c}'.encode()).hexdigest(), 16) % len(mine)]))
    return cards, k, res
G = [x for x in rows if x[0] == 'guard-arm-terminates']
H = [x for x in rows if x[0] == 'head-contains']
# round 1, by round 1's rule
r1 = set()
r0 = [x for x in rows if x[6].endswith('fx5-scanner.ts:1342')]
if r0: r1.add(key(r0[0]))
for s, pop in (('G', G), ('H', H)):
    for _, _, x in pick_r1(pop, s)[2]: r1.add(key(x))
print(f'round 1 rows rebuilt: {len(r1)} distinct clauses (25 rows; G0 and G1 are two forks, so distinct by fork key)')
def samefile(a, b): return pc.norm(a).rsplit(':', 1)[0] == pc.norm(b).rsplit(':', 1)[0]
def rl(loc):
    f, s = pc.source(loc); return s
g_same = {key(x) for x in G if samefile(x[6], x[7]) and x[10] == x[11]}
h_sib = set()
for x in H:
    s = rl(x[7])
    if s and pc._ind(s[x[11] - 1]) <= pc._ind(s[x[10] - 1]): h_sib.add(key(x))
for s, pop, shape in (('H2', H, h_sib),):
    in_r1 = [x for x in pop if key(x) in r1]
    in_shape = [x for x in pop if key(x) in shape]
    pop2 = [x for x in pop if key(x) not in r1 and key(x) not in shape]
    print(f'\nSTRATUM {s}: census {len(pop)}; less defect-shape {len(in_shape)}; less round-1 {len(in_r1)} '
          f'(overlap {len([x for x in in_r1 if key(x) in shape])}); population {len(pop2)}')
    cards, k, res = pick(pop2, f'{s}:R2')
    print(f'  {len(cards)} cards; k = {k}; drawn {len(res)}: {[c for c, _, _ in res]}')
    for i, (c, m, x) in enumerate(res, 1):
        kk, p, ln, card, r, fk, loc, readloc, cl, line = x[:10]
        print(f'  {s}R-{i} [{kk}] {card} {r} {fk}  {p}:{ln}  (m = {m})\n    cut  {loc}: {line[:140]}\n    read {readloc}\n    clause: {cl[:300]}')
