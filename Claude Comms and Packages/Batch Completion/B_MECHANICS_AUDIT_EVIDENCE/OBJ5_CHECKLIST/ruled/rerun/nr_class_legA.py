"""OBJ-5 step 4, not-reached class, leg A (textual census): Langston 1585576060496515103 R1, as amended by
1585579643325648967.

Usage: python -I nr_class_legA.py <nr_rows.json from path_diff.py --nr-json> [--out <file>]

Population: every card read whose ARRIVES is `not reached` and which differs from the fill on SINK (first sink by
file and enclosing function, resolved at the pin by path_diff.py) or on the set of R6 kinds. A row whose ARM
differs other than by the step-2.4 convention (fill `none`, card a letter) is OUTSIDE the class, listed apart.
Per row, three textual legs, each reported on its own (a row fails the class if it fails any):
  F-SINK  the fill's SINK starts `none`, cites no line, or first cites the read, the ARRIVES cut, or a card exit
          line. (Over C01-C04 the common form cites the exit while the card's ARRIVES cites the guard line before
          it - PATH_CARD_METHOD.md :26 asks for the returning line, :37 accepts any PATH line, so a guard-line cut
          conforms. Recorded as format latitude.)
  F-R6    the fill's R6 is `nothing`.
  C-R6    the card read's R6 equals the stopping exit's R6: on kinds {row, counter, log}, and separately on the
          set of cited lines. Both are reported; the row fails C-R6 on a kinds mismatch.
Stopping exit: from the card's own PATH - the fork segment(s) `F<n> [...]: ... -> E<k>` that cite the ARRIVES cut;
if they name exactly one exit, that one (source `fork`). Else the exit at the cut line (source `exit-line`). Else
the first taken exit at or after the cut in the same file (source `lexical`, a fallback, rows printed). None
found = fails C-R6.
Uniqueness, reported: how many taken card exits carry the read's R6 kind-set, and how many its R6 line set.
C-SINK is not tested textually (no object: exit rows carry no SINK). Instead every distinct card SINK statement
whose first cited line sits on no object of its card is listed with its row count, for confirmation in full.
The object set omits the card read's own R6 lines, so that list can only over-report: a lead generator, not an
error count. Rows whose exits share a first cited line are listed (the exit-line source would be ambiguous there).
Reproduce: python -I path_diff.py <OBJ5_CHECKLIST> <checkout at 8c8b46bf6> --partial --nr-json NR.json, keep the
chunks wanted (rows carry `chunk`), then python -I nr_class_legA.py NR.json --out LEGA.md. The input json used
for each committed LEGA file is committed beside it (LEGA_ALL.md: NR_ALL.json.gz; run `gzip -dc NR_ALL.json.gz > nr_all.json` first, so the output's
line-1 input name matches).
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

LOC = re.compile(r'((?:[\w.-]+/)*[\w.-]+\.ts):(\d+)')
SEG = re.compile(r'(?:^|\|)\s*(F\d+)\s*\[[^\]]*\]\s*:?(.*?)(?=\|\s*F\d+\s*\[|$)', re.S)


def lines_of(text):
    return [(m.group(1).rsplit('/', 1)[-1], int(m.group(2))) for m in LOC.finditer(text or '')]


def first(text):
    ls = lines_of(text)
    return ls[0] if ls else None


rows = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
out = Path(sys.argv[sys.argv.index('--out') + 1]) if '--out' in sys.argv else None
legs = Counter()
fsink_form = Counter()
src = Counter()
uniq_k, uniq_l = Counter(), Counter()
line_agree = Counter()
lexver = Counter()
members, fails, outside, fallback, collide = [], [], [], [], []
offcard = Counter()
for r in rows:
    f, c = r['fill'], r['card']
    if not (f['sinkkey'] != c['sinkkey'] or f['r6k'] != c['r6k']):
        continue
    tag = f"{r['chunk']} {r['anchor'].split()[0]} {r['id']} {r['loc']}"
    if not (f['letter'] == 'none' or f['letter'] == c['letter']):
        outside.append(f"{tag} · ARM fill {f['letter']} card {c['letter']}")
        continue
    read, cut = first(r['loc']), first(c['arrives'])
    exl = {first(e['loc']): e for e in r['exits']}
    if len(exl) != len(r['exits']):
        # two exits on one line would collapse here and the exit-line source would pick whichever came last
        collide.append(f"{tag} · {len(r['exits'])} exits, {len(exl)} distinct exit lines")
    fs = f['sink'].strip()
    fl = first(fs)
    if fs.lower().startswith('none'):
        form = 'none'
    elif fl is None:
        form = 'no line'
    elif fl in exl:
        form = 'exit line'
    elif fl == cut:
        form = 'cut'
    elif fl == read:
        form = 'read'
    else:
        form = 'neither'
    fsink_form[form] += 1
    f_sink = form != 'neither'
    f_r6 = f['r6k'] == ['nothing']
    # stopping exit
    e, how = None, None
    segs = [(fk, body) for fk, body in SEG.findall(r.get('path', ''))]
    tgt = set()
    for fk, body in segs:
        if cut and cut in lines_of(body):
            tgt.update(re.findall(r'(?:→|->)\s*(E\d+)', body))
    how_tag = 'fork'
    if len(tgt) > 1 and read:
        # the cut sits on several forks. `not reached` means the fork's exit comes before the read: keep the forks
        # whose exit is in the read's file and above the read line.
        ids = {x['id']: first(x['loc']) for x in r['exits']}
        tgt = {k for k in tgt if ids.get(k) and ids[k][0] == read[0] and ids[k][1] < read[1]}
        how_tag = 'fork-before-read'
    if len(tgt) == 1:
        e = next((x for x in r['exits'] if x['id'] == next(iter(tgt))), None)
        how = how_tag if e else None
    if e is None and cut in exl:
        e, how = exl[cut], 'exit-line'
    if e is None and cut:
        tk = sorted((x for x in r['exits'] if x['class'].startswith('taken') and first(x['loc'])[0] == cut[0]
                     and first(x['loc'])[1] >= cut[1]), key=lambda x: first(x['loc'])[1])
        if tk:
            e, how = tk[0], 'lexical'
            fallback.append(f"{tag} · cut {cut[0]}:{cut[1]} -> {e['id']} {e['loc']}")
    src[how or 'none'] += 1
    taken = [x for x in r['exits'] if x['class'].startswith('taken')]
    rl = set(lines_of(c['r6']))
    uniq_k[sum(1 for x in taken if x['r6k'] == c['r6k'])] += 1
    uniq_l[sum(1 for x in taken if set(lines_of(x['r6'])) == rl and rl)] += 1
    c_r6 = bool(e) and c['r6k'] == e['r6k']
    if how == 'lexical':
        same = [x for x in taken if set(lines_of(x['r6'])) == rl and rl]
        verified = len(same) == 1 and same[0]['id'] == e['id']
        lexver['line-verified' if verified else 'unverified'] += 1
        fallback[-1] += ' · ' + ('line-verified' if verified else 'UNVERIFIED')
    if e:
        line_agree['line set equal' if set(lines_of(e['r6'])) == rl else 'line set differs'] += 1
    res = {'F-SINK': f_sink, 'F-R6': f_r6, 'C-R6': c_r6}
    for k, v in res.items():
        if not v:
            legs[k] += 1
    cs = first(c['sink'])
    objs = {read, cut, *exl, *lines_of(r.get('path', '')), *(l for x in r['exits'] for l in lines_of(x['r6'] + ' ' + x['class']))}
    if cs is not None and cs not in objs:
        offcard[c['sink'].strip()[:140]] += 1
    if all(res.values()):
        members.append(f"{tag} · stop {e['id']} ({how})")
    else:
        fails.append(f"{tag} · fails {', '.join(k for k, v in res.items() if not v)} · stop {e['id'] if e else 'none'} ({how})")
n = len(members) + len(fails)
lines = [f'# Leg A census (Langston 1585576060496515103 R1, amended 1585579643325648967) · input {Path(sys.argv[1]).name} · every path:line at the pin `8c8b46bf6`',
         '', f'Differing not-reached reads: {n + len(outside)} · in the class population: {n} · pass all three legs: '
         f'{len(members)} · fail (read item by item): {len(fails)} · ARM differs outside the convention: {len(outside)}',
         f'Per leg (a row may fail more than one; the legs are not a partition, the union is the fail count): ' + ', '.join(f'{k} {legs[k]}' for k in ('F-SINK', 'F-R6', 'C-R6'))
         + f' · union {len(fails)}',
         f'Fill SINK form: ' + ', '.join(f'{k} {v}' for k, v in fsink_form.most_common()),
         f'Stopping exit source: ' + ', '.join(f'{k} {v}' for k, v in src.most_common())
         + ' · lexical rows checked by unique R6 line set: ' + ', '.join(f'{k} {v}' for k, v in lexver.most_common()),
         f'Taken exits carrying the read R6 kind-set (count of exits: rows): ' + ', '.join(f'{k}: {v}' for k, v in sorted(uniq_k.items())),
         f'Taken exits carrying the read R6 line set (count of exits: rows): ' + ', '.join(f'{k}: {v}' for k, v in sorted(uniq_l.items())),
         f'Stopping exit R6 line set vs card read R6 lines: ' + ', '.join(f'{k} {v}' for k, v in line_agree.most_common()),
         '', '## Card SINK statements whose first line is on no object of the card - confirm each in full',
         *[f'- {v}x {k}' for k, v in offcard.most_common()], '',
         f'## Rows whose exits share a line ({len(collide)})', *collide, '',
         '## Lexical fallback rows', *fallback, '', '## Fail', *fails, '', '## ARM outside the class', *outside, '',
         '## Members', *members, '']
text = '\n'.join(lines)
if out:
    out.write_text(text, encoding='utf-8')
print('\n'.join(lines[2:9]))
print(f'off-card SINK statements: {len(offcard)} distinct, {sum(offcard.values())} rows')
