"""P-4 OBJ-5 direction leg draw (P4_DIRECTION_LEG_METHOD.md sections 2, 3 and 6, registered at 76ffe8526 before this ran).
Run from the rerun folder: python P4_DIRECTION_DRAW.py > P4_DIRECTION_DRAW_OUT.txt
Reads FORM_MATCHER_ROWS_OUT.json (rows) and FORM_MATCHER_ALL_OUT.txt (the form class per row at ac6a6fc42). Looks at no verdict.
Population: rows the form matcher PASSED, less rows already hand-read in a P-4 OBJ-5 sample (any tag, plus H2R-1..12 by
card+cell+fork from P4_FORM_DRAW_R2H_OUT.txt). Strata: G = arm-leaves, H = inside-arm.
Sample: cards in rows order, 12 at round(i*n/12), one clause per card at sha256("<pin>:DIR:<stratum>:<card>") mod m.
Seed candidates: the population less the sample, ordered by sha256("<pin>:DIRSEED:<stratum>:<row index>"); the first 12 per
stratum are printed and the whole ordered list is written to the JSON; the guard in DIRECTION_SELECTOR.mjs walks that list
and accepts the first 4 per stratum that pass it (method section 7, guard 4 added at the same commit as this script).
"""
import json, hashlib, re, sys
PIN = '8c8b46bf6ca88ab29d0cc719d508b5a646192ded'
rows = json.load(open('FORM_MATCHER_ROWS_OUT.json', encoding='utf-8'))['rows']
assert len(rows) == 795, len(rows)
form = {}
for line in open('FORM_MATCHER_ALL_OUT.txt', encoding='utf-8'):
    f = line.rstrip('\n').split('\t')
    if len(f) >= 5 and f[0] in ('PASS', 'DISAGREE'):
        form[int(f[1])] = (f[0], f[4].split(' ')[0].split('(')[0])
assert len(form) == 795, len(form)
h2r = set()
for line in open('P4_FORM_DRAW_R2H_OUT.txt', encoding='utf-8'):
    m = re.match(r'\s*H2R-\d+ \[(\S+)\] (\S+) (\S+) (\S+)\s', line)
    if m: h2r.add((m.group(1), m.group(2), m.group(3), m.group(4)))
assert len(h2r) == 12, len(h2r)
STRAT = {'arm-leaves': 'G', 'inside-arm': 'H'}
excluded_tag, excluded_h2r, pop = [], [], {'G': [], 'H': []}
for r in rows:
    verdict, cls = form[r['i']]
    if verdict != 'PASS': continue
    s = STRAT[cls]
    if r['tags']: excluded_tag.append(r['i']); continue
    if (r['census'], r['card'], r['cell'], r['fork']) in h2r: excluded_h2r.append(r['i']); continue
    pop[s].append(r)
print(f'PIN {PIN}')
print(f'PASS rows 711 expected; got {sum(1 for v in form.values() if v[0] == "PASS")}')
print(f'excluded, tagged sample rows: {len(excluded_tag)} {excluded_tag}')
print(f'excluded, H2R rows: {len(excluded_h2r)} {excluded_h2r}')
sample = {}
for s in ('G', 'H'):
    cards = []
    for r in pop[s]:
        if r['card'] not in cards: cards.append(r['card'])
    n = len(cards)
    idx = list(range(n)) if n <= 12 else sorted({round(i * n / 12) for i in range(12)})
    print(f'\nSTRATUM {s}: {len(pop[s])} rows on {n} cards; drawn card indices {idx}')
    sample[s] = []
    for k, ci in enumerate(idx, 1):
        card = cards[ci]
        cand = [r for r in pop[s] if r['card'] == card]
        h = int(hashlib.sha256(f'{PIN}:DIR:{s}:{card}'.encode()).hexdigest(), 16) % len(cand)
        r = cand[h]; sample[s].append(r)
        print(f'  D{s}-{k}\trow {r["i"]}\t{r["card"]} {r["cell"]} {r["fork"]}\t{r["cutFile"].split("/")[-1]}:{r["cutLine"]} -> {r["readLine"]}\t(m = {len(cand)})')
print('\nSEED CANDIDATES (population less sample, in hash order; the guard takes the first 4 per stratum that pass):')
seedc = {}
for s in ('G', 'H'):
    taken = {r['i'] for r in sample[s]}
    rest = [r for r in pop[s] if r['i'] not in taken]
    rest.sort(key=lambda r: hashlib.sha256(f'{PIN}:DIRSEED:{s}:{r["i"]}'.encode()).hexdigest())
    seedc[s] = rest
    for k, r in enumerate(rest[:12], 1):
        print(f'  S{s}-{k}\trow {r["i"]}\t{r["card"]} {r["cell"]} {r["fork"]}\t{r["cutFile"].split("/")[-1]}:{r["cutLine"]} -> {r["readLine"]}')
json.dump({'pin': PIN, 'sample': {s: [r['i'] for r in sample[s]] for s in sample}, 'seedCandidates': {s: [r['i'] for r in seedc[s]] for s in seedc}},
          open('P4_DIRECTION_DRAW_OUT.json', 'w', encoding='utf-8'), indent=1)
