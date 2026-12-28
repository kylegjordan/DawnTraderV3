"""P-4 form sample draw (P4_SAMPLE_OBJ5_FORM.md, registered at 302fc9dd4 before this ran).
Run from the rerun folder: python P4_FORM_DRAW.py <pin checkout>
Reuses HAND_READ_LIST.py's census classification unchanged (its source is executed up to its hand-read printer),
then applies the registered draw: stratified by card, target 12, k = floor(cards/12), one clause per drawn card at
int(sha256("<pin>:<stratum>:<card>").hexdigest(), 16) mod m, plus forced row 0 (first clause cutting at
fx5-scanner.ts:1342). Stratum labels in the hash are the registration's letters, G and H.
"""
import sys, hashlib, io, contextlib
from pathlib import Path
PIN = '8c8b46bf6ca88ab29d0cc719d508b5a646192ded'
src = Path('HAND_READ_LIST.py').read_text(encoding='utf-8')
hook = "res[k] += 1; ex[k].append((card, r, km.group(1), loc, line.strip()[:70]))"
assert src.count(hook) == 1, 'classifier line moved; refuse rather than guess'
src = src.replace(hook, hook + "; ALLROWS.append((k, p, ln, card, r, km.group(1), loc, readloc, cl, line.strip()))")
src = src.split('def norm_same')[0]
g = {'ALLROWS': [], '__name__': 'hr'}
with contextlib.redirect_stdout(io.StringIO()):
    exec(compile(src, 'HAND_READ_LIST.py', 'exec'), g)
rows = g['ALLROWS']
print(f'classified per-cell not-reached clauses: {len(rows)}  by class: ' +
      str({c: sum(1 for x in rows if x[0] == c) for c in sorted({x[0] for x in rows})}))
STRATA = {'G': 'guard-arm-terminates', 'H': 'head-contains'}
def show(tag, x):
    k, p, ln, card, r, key, loc, readloc, cl, line = x
    print(f'{tag} [{k}] {card} {r} {key}  {p}:{ln}\n    cut  {loc}: {line[:140]}\n    read {readloc}\n    clause: {cl[:260]}')
r0 = [x for x in rows if x[6].endswith('fx5-scanner.ts:1342')]
print(f'\nROW 0 (forced): clauses cutting at fx5-scanner.ts:1342 = {len(r0)}; the first in file order:')
if r0: show('  G0', r0[0])
for s, cls in STRATA.items():
    pop = [x for x in rows if x[0] == cls]
    cards = []
    for x in pop:
        if x[3] not in cards: cards.append(x[3])
    k = max(1, len(cards) // 12)
    drawn = cards[::k][:12] if len(cards) > 12 else cards
    print(f'\nSTRATUM {s} ({cls}): {len(pop)} clauses on {len(cards)} cards; k = {k}; drawn cards {len(drawn)}: {drawn}')
    for i, c in enumerate(drawn, 1):
        mine = [x for x in pop if x[3] == c]
        idx = int(hashlib.sha256(f'{PIN}:{s}:{c}'.encode()).hexdigest(), 16) % len(mine)
        same0 = ' (SAME CLAUSE AS ROW 0)' if r0 and mine[idx] == r0[0] else ''
        print(f'  card {c}: m = {len(mine)}, index {idx}{same0}')
        show(f'  {s}{i}', mine[idx])
