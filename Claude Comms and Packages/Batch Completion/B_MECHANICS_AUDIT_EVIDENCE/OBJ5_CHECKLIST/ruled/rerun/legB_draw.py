"""OBJ-5 step 4, not-reached class, leg B (Langston 1585576060496515103 R1): a seeded, recorded draw for a blind pin
check.

Usage: python -I legB_draw.py <LEGA.md from nr_class_legA.py> <rerun dir holding PATH_CARDS_C0*_FILLED.md>
                              --seed <int> [--n 20] [--decoys 5] --out <draw.tsv> --key <key.tsv>

Members: the `## Members` rows of the leg-A census (class confirmed textually). Decoys: card reads whose ARRIVES is
NOT `not reached` (the card says the read runs on the absent-input path), drawn from the same cards' files.
Only R4a reads (A<k>) are parsed; R4b uses (B<k>, 93 over the nine chunks) are not in either population.
Both draws use one random.Random(seed); members first, then decoys, then one shuffle of the combined list.
draw.tsv is what the blind reader gets: item id, chunk, card, card site, read id, read location, read code. It
carries no ARRIVES, no class and no hint which items are decoys. key.tsv maps item id -> member|decoy and the
card's ARRIVES, and is not given to the reader.
Bound wording for the record (Langston): 0 member errors in 20 bounds the member error rate at about 15% (95%,
one-sided, 1 - 0.05^(1/20) = 13.9%). The record says "class confirmed, members scored under a stated 15% bound",
never "verified at the pin".
"""
import random
import re
import sys
from pathlib import Path

args = sys.argv[1:]


def opt(name, default=None):
    return args[args.index(name) + 1] if name in args else default


lega, rdir = Path(args[0]), Path(args[1])
seed, n, nd = int(opt('--seed')), int(opt('--n', 20)), int(opt('--decoys', 5))
text = lega.read_text(encoding='utf-8')
mem = text.split('## Members', 1)[1].strip().splitlines()
members = []
for m in mem:
    p = m.split(' ')
    if len(p) >= 4 and p[0].startswith('C0'):
        members.append((p[0], p[1], p[2]))
cards, reads = {}, []
for f in sorted(rdir.glob('PATH_CARDS_C0*_FILLED.md')):
    ch = re.search(r'C0\d', f.name).group(0)
    card = None
    for line in f.read_text(encoding='utf-8').splitlines():
        if line.startswith('## '):
            card = line[3:].split()[0]
            cards[(ch, card)] = {'site': line[3:].split()[1] if len(line[3:].split()) > 1 else ''}
        m = re.match(r'  - (A\d+) (\S+) (.*?) · ARRIVES: (.*?) · ', line)
        if m and card:
            reads.append({'chunk': ch, 'card': card, 'id': m.group(1), 'loc': m.group(2), 'code': m.group(3),
                          'arrives': m.group(4)})
byk = {(r['chunk'], r['card'], r['id']): r for r in reads}
decoy_pool = [r for r in reads if not r['arrives'].startswith('not reached')]
rng = random.Random(seed)
pick_m = rng.sample(members, n)
pick_d = rng.sample(decoy_pool, nd)
items = [('member', byk[k]) for k in pick_m] + [('decoy', r) for r in pick_d]
rng.shuffle(items)
draw = ['item\tchunk\tcard\tcard_site\tread\tread_loc\tread_code']
key = ['item\tkind\tchunk\tcard\tread\tcard_arrives']
for i, (kind, r) in enumerate(items, 1):
    draw.append(f"B{i:02d}\t{r['chunk']}\t{r['card']}\t{cards[(r['chunk'], r['card'])]['site']}\t{r['id']}\t{r['loc']}\t{r['code']}")
    key.append(f"B{i:02d}\t{kind}\t{r['chunk']}\t{r['card']}\t{r['id']}\t{r['arrives']}")
Path(opt('--out')).write_text('\n'.join(draw) + '\n', encoding='utf-8')
Path(opt('--key')).write_text('\n'.join(key) + '\n', encoding='utf-8')
print(f'seed {seed} · members population {len(members)} drew {n} · decoy population {len(decoy_pool)} drew {nd} · '
      f'reads parsed {len(reads)}')
