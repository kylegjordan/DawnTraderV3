"""OBJ-5 path-card re-run, step 3: mechanical checks on filled path cards (Langston 1585439822535729264
R5-a/b; R4 fold-in 1585441342115418196 conditions a and c).

Usage: python -I path_check.py <filled cards file> [<more files> ...]

Per card, refuses (exit 1, every failure printed) unless:
  - no `___` is left;
  - the PATH names its forks as `F1: ... | F2: ...` (or is one unlabelled path), and for each fork exactly ONE
    exit is `taken` (a fallthrough counts as an exit; with forks the taken exit carries `[F<n>]` or `[F1,F2]`);
  - every `diverted at <path:line>` cites a path:line that appears in the PATH, and its `→ takes E<k>` names an
    exit that is taken;
  - every `unreachable: <path:line>` names a path:line that does NOT appear in the PATH (a line on the card
    cannot be an unconditional cut), and states that the cut holds with the input present;
  - every R4 read (A<n>, B<n>) carries a form on arrival from the fixed list: `raw absence`, `substituted value`,
    `typed negative`, `throw`, `hole` (the absent input never reaches the read, yet its output changes: the (f)
    cell), `not reached`, or `unaffected`; every form but `unaffected` cites the path:line that sets it, and
    that line is on the PATH, is the site, or is a taken exit (the form is derived from the card);
  - `unaffected` if and only if `ARM: none:`, and `ARM: none:` carries `SINK: n/a (arm none) · R6: n/a (arm none)`;
  - a `hole` never carries `ARM: none:` (W14's shape). A `hole` lettered other than P is listed as a WARN for
    review: under Langston's (f) ruling a hole is P unless the read compares the collection against a roster,
    count or keyed slot.
"""
import re
import sys
from pathlib import Path

LOC = re.compile(r'[\w./-]+\.\w+:\d+')
EX = re.compile(r'^  - (E\d+) (\S+:\d+) .* · CLASS: (.*) · R6: (.*)$')
RD = re.compile(r'^  - ([AB]\d+) .* · ARRIVES: (.*) · ARM: (.*) · SINK: (.*) · R6: (.*)$')
FORMS = ('raw absence', 'substituted value', 'typed negative', 'throw', 'hole', 'not reached', 'unaffected')
WARN = []


def norm(loc):
    return loc.split('/')[-1]


def check(card, name, site=None):
    errs = []
    path = next((l[len('PATH: '):] for l in card if l.startswith('PATH: ')), None)
    exits = [EX.match(l).groups() for l in card if EX.match(l)]
    if path is None or '___' in path:
        return [f'{name}: PATH missing or blank']
    if any('___' in c or '___' in r for _, _, c, r in exits):
        errs.append(f'{name}: blank CLASS or R6')
    forks = re.findall(r'(?:^|\|)\s*(F\d+)\s*[\[:]', path) or ['']
    onpath = {norm(x) for x in LOC.findall(path)}
    taken = {}
    for e, _, c, _ in exits:
        if c.startswith('taken'):
            fm = re.match(r'taken \[(F\d+(?:,\s*F\d+)*)\]', c)
            for f in (re.findall(r'F\d+', fm.group(1)) if fm else ['']):
                taken.setdefault(f, []).append(e)
    for f in forks:
        n = len(taken.get(f, []))
        if n != 1:
            errs.append(f'{name}: fork {f or "(single)"} has {n} taken exits {taken.get(f, [])}')
    extra = set(taken) - set(forks)
    if extra:
        errs.append(f'{name}: taken exits name forks not on the PATH: {sorted(extra)}')
    takenset = {e for v in taken.values() for e in v}
    for e, _, c, _ in exits:
        if c.startswith('diverted at'):
            m = LOC.search(c)
            if not m or norm(m.group(0)) not in onpath:
                errs.append(f'{name} {e}: diverted line {m.group(0) if m else "?"} is not on the PATH')
            t = re.search(r'→ takes (E\d+)', c)
            if not t or t.group(1) not in takenset:
                errs.append(f'{name} {e}: diverted → takes {t.group(1) if t else "?"} is not a taken exit')
        elif c.startswith('unreachable'):
            m = LOC.search(c)
            if not m:
                errs.append(f'{name} {e}: unreachable names no cut')
            elif norm(m.group(0)) in onpath:
                errs.append(f'{name} {e}: unreachable cut {m.group(0)} is ON the PATH')
            if 'holds with the input present' not in c:
                errs.append(f'{name} {e}: unreachable does not state the cut holds with the input present')
        elif not c.startswith('taken'):
            errs.append(f'{name} {e}: CLASS is not taken / diverted at / unreachable')
    allowed = onpath | ({norm(site)} if site else set()) | {norm(p) for e, p, c, _ in exits if c.startswith('taken')}
    for line in card:
        m = RD.match(line)
        if not m:
            continue
        r, arr, arm, sink, r6 = m.groups()
        if '___' in line:
            errs.append(f'{name} {r}: blank cell')
            continue
        form = next((f for f in FORMS if arr.startswith(f)), None)
        if form is None:
            errs.append(f'{name} {r}: ARRIVES is not one of {FORMS}')
            continue
        none = arm.startswith('none')
        if (form == 'unaffected') != none:
            errs.append(f'{name} {r}: ARRIVES {form} with ARM {"none" if none else "a letter"}')
        if none and not (sink.startswith('n/a (arm none)') and r6.startswith('n/a (arm none)')):
            errs.append(f'{name} {r}: ARM none without SINK/R6 n/a (arm none)')
        if form != 'unaffected':
            lm = LOC.search(arr)
            if not lm:
                errs.append(f'{name} {r}: ARRIVES {form} cites no path:line')
            elif norm(lm.group(0)) not in allowed:
                errs.append(f'{name} {r}: ARRIVES line {lm.group(0)} is not on the PATH, the site, or a taken exit')
        if form == 'hole' and not none and not arm.startswith('P'):
            WARN.append(f'{name} {r}: hole lettered {arm[:1]} (P unless the read compares against a roster)')
    return errs


def main():
    errs, ncards, nexits = [], 0, 0
    for f in sys.argv[1:]:
        card, name = [], None
        for line in Path(f).read_text(encoding='utf-8').split('\n') + ['## END']:
            if line.startswith('## '):
                if name:
                    ncards += 1
                    nexits += sum(1 for l in card if EX.match(l))
                    sm = LOC.search(name)
                    errs += check(card, f'{Path(f).name} {name}', sm.group(0) if sm else None)
                name, card = line[3:].strip(), []
                continue
            card.append(line)
    for e in errs:
        print('FAIL', e)
    for w in WARN:
        print('WARN', w)
    print(f'cards {ncards} · exits {nexits} · failures {len(errs)}')
    sys.exit(1 if errs else 0)


if __name__ == '__main__':
    main()
