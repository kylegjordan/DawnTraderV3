"""OBJ-5 path-card re-run, step 3: the fan-out trigger (Langston 1585597293019529228 condition 2).

Usage: python -I fanout_check.py <filled cards file> [<more files> ...] [--out <file>]

The re-pass trigger is the PATH, not the absent-input wording. A card is in the fan-out set when the forks whose
condition describes the absent input (an absence word: absent, missing, null, undefined, no, empty, zero,
unreadable, unpublished, unready, fails, invalid, non-finite, NaN, stale, unavailable, lacks, without, none) take more than one
distinct exit, and that carries at least one read (the predicate the code runs; Langston 1585602804150575227 noted the
old text claimed each read carries one ARRIVES and one R6, which was never tested). Prints the set, and how many of it are NOT
multi-member-input cards (absent input with ' or ', '/' or ', ') - the class a wording trigger would have missed.
Every path:line is at the pin 8c8b46bf6.

Honest limits: the absence-word list is a lexical test over a prose fork condition, so a fork described without
one of the words is missed (false negative) and a fork about an unrelated absence is counted (false positive);
the printout lists each card's absence forks so a reader can check them. Forks about a throw are excluded. F1 is
INCLUDED (Langston 1585602804150575227: 90 of 218 cards carry an absence word in F1, which is often the absent input
itself; excluding it dropped 7 cards and 65 reads). A fork about the absence of a DIFFERENT input (a survivor lacking a field) still counts, so the
set over-reports; the anchor-level SHAPE reading decides each card.
"""
import re
import sys
from pathlib import Path

ABS = re.compile(r'\b(absent|missing|null|undefined|no|empty|zero|unreadable|unpublished|unready|fails?|invalid|'
                 r'non-finite|nan|stale|unavailable|lacks?|without|none)\b', re.I)
MULTI = re.compile(r' or |/|, ')
EX = re.compile(r'^  - (E\d+) (\S+:\d+) .* · CLASS: (taken \[([^\]]*)\]|[^·]*)')
RD = re.compile(r'^  - ([AB]\d+) ')
args = sys.argv[1:]
out = None
if '--out' in args:
    i = args.index('--out')
    out = Path(args[i + 1])
    args = args[:i] + args[i + 2:]
rows = []
for f in args:
    cards, cur = [], None
    for line in Path(f).read_text(encoding='utf-8').split('\n'):
        if line.startswith('## '):
            cur = {'file': Path(f).name, 'anc': line[3:].strip(), 'absent': '', 'path': '', 'exits': {}, 'reads': 0}
            cards.append(cur)
        elif cur is None:
            continue
        elif line.startswith('absent input:'):
            cur['absent'] = line[len('absent input:'):].split(' · asset class')[0].strip()
        elif line.startswith('PATH: '):
            cur['path'] = line[6:]
        elif RD.match(line):
            cur['reads'] += 1
        else:
            m = EX.match(line)
            if m and m.group(4):
                for fk in re.findall(r'F\d+', m.group(4)):
                    cur['exits'].setdefault(fk, set()).add(m.group(1))
    for c in cards:
        conds = dict(re.findall(r'(?:^|\|)\s*(F\d+)\s*\[([^\]]*)\]', c['path']))
        absf = {fk: cond for fk, cond in conds.items() if ABS.search(cond) and 'throw' not in cond.lower()}
        ex = set().union(*[c['exits'].get(fk, set()) for fk in absf]) if absf else set()
        if len(ex) > 1 and c['reads']:
            rows.append((c, absf, sorted(ex, key=lambda e: int(e[1:]))))
notmulti = [r for r in rows if not MULTI.search(r[0]['absent'])]
o = [f'# Fan-out trigger (Langston 1585597293019529228 condition 2) · every path:line at the pin `8c8b46bf6`', '',
     f'Cards whose absence forks take more than one exit and that carry reads: {len(rows)} · of them NOT multi-member-'
     f'input cards: {len(notmulti)} · reads on the set: {sum(r[0]["reads"] for r in rows)}', '']
for c, absf, ex in rows:
    tag = '' if MULTI.search(c['absent']) else ' · NOT MULTI-MEMBER'
    o.append(f'- {c["file"]} {c["anc"]} · absent input: {c["absent"]} · exits {",".join(ex)} · reads {c["reads"]}{tag}')
    o.append('  absence forks: ' + ' | '.join(f'{k} [{v}]' for k, v in absf.items()))
text = '\n'.join(o) + '\n'
if out:
    out.write_text(text, encoding='utf-8')
print(o[2])
