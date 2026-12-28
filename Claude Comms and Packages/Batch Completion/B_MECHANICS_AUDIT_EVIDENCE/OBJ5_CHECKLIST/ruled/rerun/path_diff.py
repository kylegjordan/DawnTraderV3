"""OBJ-5 path-card re-run, step 4 (PATH_CARD_METHOD.md): lay each R5 / R4a / R4b item's card answer beside its
fill answer and list every difference.

Usage: python -I path_diff.py <OBJ5_CHECKLIST dir> <pin checkout> [--partial] [--out <file>]

Card answer: the item's row in rerun/PATH_CARDS_C0x_FILLED.md (E<n> exit, A<n> R4a read, B<n> R4b use).
Fill answer: the item's line in ruled/fill/C0x_FILLED.md, found by (chunk, anchor, class, position in the
anchor's list) - the same key path_join.py used to build the cards.
Compared, per the method's step 4:
  exit  - the arm kind (taken / diverted / unreachable) plus the letter on a taken exit; the set of R6 kinds.
  read  - the arm letter or `none`; the first sink by file and enclosing function (resolved at the pin); the
          set of R6 kinds. SINK and R6 are unscored when both sides read `none`.
Refuses unless every item of every compared chunk has both answers. --partial compares only the chunks whose
filled card file exists (and says which). A difference is a lead for confirmation at the pin, never a verdict.
"""
import re
import subprocess
import sys
from pathlib import Path

HEAD = re.compile(r'^\*\*(R1|R2|R3|R4a|R4b|R5)\b')
LOC = re.compile(r'((?:[\w.-]+/)*[\w.-]+\.ts):(\d+)')
FN = re.compile(r'^(?: {0,2})(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*(\w+)\s*[(<]'
                r'|^ {0,2}(?:(?:private|public|protected|static|async|readonly|override)\s+)*(?:get\s+|set\s+)?(\w+)\s*(?:<[^>]*>)?\s*\([^;]*$'
                r'|^(?:export\s+)?(?:const|let)\s+(\w+)\s*(?::[^=]+)?=\s*(?:async\s*)?(?:\([^)]*\)|\w+)\s*(?::[^=]+)?=>')
KEYWORDS = {'if', 'for', 'while', 'switch', 'catch', 'return', 'constructor', 'super', 'await', 'new', 'typeof'}
FILL_EX = re.compile(r'^  - (\S+:\d+) .* · ARM: (.*) · R6: (.*)$')
FILL_RD = re.compile(r'^  - .*?(\S+\.ts:\d+) `.*` · ARM: (.*) · SINK: (.*) · R6: (.*)$')
CARD_EX = re.compile(r'^  - (E\d+) (\S+:\d+) .* · CLASS: (.*) · R6: (.*)$')
CARD_RD = re.compile(r'^  - ([AB]\d+) .* · ARRIVES: (.*) · ARM: (.*) · SINK: (.*) · R6: (.*)$')
TAG = {'R5': 'E', 'R4a': 'A', 'R4b': 'B'}


def r6kinds(r6):
    t = r6.lower()
    if t.startswith('n/a'):
        return frozenset({'n/a'})
    ks = {k for k in ('row', 'counter', 'log') if k in t}
    return frozenset(ks or ({'nothing'} if 'nothing' in t else {'?'}))


def exit_kind(arm, card):
    a = arm.strip()
    if a.startswith('diverted'):
        return 'diverted'
    if a.startswith('unreachable'):
        return 'unreachable'
    m = (re.match(r'taken(?:\s*\[[^\]]*\])?\s*:\s*([PSRT])\s*:', a) if card
         else re.match(r'([PSRT])\s*:', a))
    return f'taken {m.group(1)}' if m else f'? {a[:30]}'


def read_letter(arm):
    a = arm.strip()
    if a.startswith('none'):
        return 'none'
    m = re.match(r'([PSRT])\s*(?::|$|\s)', a)
    return m.group(1) if m else f'? {a[:30]}'


def main():
    root, pin = Path(sys.argv[1]), Path(sys.argv[2])
    partial = '--partial' in sys.argv
    out = Path(sys.argv[sys.argv.index('--out') + 1]) if '--out' in sys.argv else root / 'ruled' / 'rerun' / 'PATH_DIFF.md'
    rr = root / 'ruled' / 'rerun'
    files = subprocess.run(['git', '-C', str(pin), 'ls-files', '*.ts'], capture_output=True, text=True, check=True).stdout.split()
    byname, fncache = {}, {}
    for f in files:
        byname.setdefault(f.rsplit('/', 1)[-1], []).append(f)

    def enclosing(path, line):
        if path not in fncache:
            fncache[path] = (pin / path).read_text(encoding='utf-8').split('\n')
        src = fncache[path]
        for i in range(min(line, len(src)) - 1, -1, -1):
            m = FN.match(src[i])
            if m:
                name = next(g for g in m.groups() if g)
                if name not in KEYWORDS:
                    return name
        return '?'

    def resolve(name, near):
        if '/' in name and name in files:
            return name
        cands = byname.get(name.rsplit('/', 1)[-1], [])
        if len(cands) == 1:
            return cands[0]
        if near in cands:
            return near
        hits = [c for c in cands if c.endswith(name)]
        return hits[0] if len(hits) == 1 else None

    def sinkkey(sink, near):
        s = sink.strip()
        if s.lower().startswith('n/a'):
            return ('n/a', '')
        m = LOC.search(s)
        if not m:
            return ('no-loc', re.sub(r'[^a-z].*', '', s.lower()) or '?')
        path = resolve(m.group(1), near)
        if path is None:
            return (m.group(1), '? ambiguous file')
        return (path, enclosing(path, int(m.group(2))))

    chunks = [f'C0{i}' for i in range(1, 10)]
    done = [c for c in chunks if (rr / f'PATH_CARDS_{c}_FILLED.md').exists()]
    if not partial and done != chunks:
        sys.exit(f'REFUSED: filled cards missing for {sorted(set(chunks) - set(done))} (use --partial)')
    diffs, n, bad, conv, conv_r6, conv_c = [], {'exit': 0, 'read': 0}, [], [], [], []
    cexits, nr_rows, cpath = {}, [], {}
    card_only = []
    for ch in done:
        fill, anc, cls, pos = {}, None, None, 0
        for line in (root / 'ruled' / 'fill' / f'{ch}_FILLED.md').read_text(encoding='utf-8').split('\n'):
            if line.startswith('## '):
                anc, cls = line[3:].strip(), None
                continue
            m = HEAD.match(line)
            if m:
                cls, pos = m.group(1), 0
                continue
            if line.startswith('**'):
                cls = None
            if cls in TAG and anc:
                fm = FILL_EX.match(line) if cls == 'R5' else FILL_RD.match(line)
                if fm:
                    pos += 1
                    fill[(anc, f'{TAG[cls]}{pos}')] = fm.groups()
        anc = None
        seen = set()
        for line in (rr / f'PATH_CARDS_{ch}_FILLED.md').read_text(encoding='utf-8').split('\n'):
            if line.startswith('## '):
                anc = line[3:].strip()
                near = LOC.search(anc).group(1)
                continue
            if line.startswith('PATH: ') and anc:
                cpath[(ch, anc)] = line[len('PATH: '):]
            cm, rm = CARD_EX.match(line), CARD_RD.match(line)
            if not (cm or rm) or not anc:
                continue
            rid = (cm or rm).group(1)
            key = (anc, rid)
            seen.add(key)
            f = fill.get(key)
            if f is None:
                if cm and 'not in the R5 enumeration' in line:
                    card_only.append(f'{ch} {anc} {rid}')  # a pre-site exit the card gained (UNLISTED rule)
                else:
                    bad.append(f'{ch} {anc} {rid}: no fill answer')
                continue
            delta = []
            if cm:
                n['exit'] += 1
                loc, klass, r6 = cm.group(2), cm.group(3), cm.group(4)
                cexits.setdefault((ch, anc), []).append((rid, loc, klass, r6))
                if f[0] != loc:
                    bad.append(f'{ch} {anc} {rid}: line mismatch card {loc} fill {f[0]}')
                    continue
                ck, fk = exit_kind(klass, True), exit_kind(f[1], False)
                if fk == 'diverted' and ck.startswith('taken'):
                    # Langston 1585573535256936550 R2 shape (c): the card reaches the exit on a fork; the fill's single
                    # path says this absence diverts. Recorded on the card side with its count, not scored - but only
                    # once the fork's condition is confirmed at the pin as NOT the absent input (listed below).
                    conv_c.append((ch, anc, rid, loc, f'fill ARM: {f[1]}', f'card CLASS: {klass}'))
                    continue
                if ck != fk:
                    delta.append(f'arm: fill `{fk}` · card `{ck}`')
                if r6kinds(r6) != r6kinds(f[2]):
                    if ck != fk:
                        # Langston 1585573535256936550 R1: an R6 difference on an exit whose ARM already differs is
                        # entailed by that one error; scoring it too would count the error twice. Counted, not scored.
                        conv_r6.append((ch, anc, rid))
                    else:
                        # both sides agree on the arm (taken, or both not taken): the brief's own R6 rule (a not-taken
                        # exit's R6 is what the absence actually produces) bound the fill too, so it is scored.
                        delta.append(f'R6: fill {sorted(r6kinds(f[2]))} · card {sorted(r6kinds(r6))}')
                if delta:
                    diffs.append((ch, anc, rid, loc, delta, f'fill ARM: {f[1]} · R6: {f[2]}', f'card CLASS: {klass} · R6: {r6}'))
            else:
                n['read'] += 1
                arrives, arm, sink, r6 = rm.groups()[1:]
                loc = f[0]
                cl, fl = read_letter(arm), read_letter(f[1])
                if arrives.strip().startswith('not reached'):
                    rp = resolve(LOC.search(loc).group(1), near) if LOC.search(loc) else None
                    nr_rows.append({'chunk': ch, 'anchor': anc, 'id': rid, 'loc': loc, 'path': cpath.get((ch, anc), ''),
                                    'readkey': list((rp, enclosing(rp, int(LOC.search(loc).group(2))))) if rp else None,
                                    'fill': {'arm': f[1], 'sink': f[2], 'r6': f[3], 'letter': fl,
                                             'sinkkey': list(sinkkey(f[2], near)), 'r6k': sorted(r6kinds(f[3]))},
                                    'card': {'arrives': arrives, 'arm': arm, 'sink': sink, 'r6': r6, 'letter': cl,
                                             'sinkkey': list(sinkkey(sink, near)), 'r6k': sorted(r6kinds(r6))},
                                    'exits': [{'id': e, 'loc': l, 'class': k, 'r6': r, 'r6k': sorted(r6kinds(r))}
                                              for e, l, k, r in cexits.get((ch, anc), [])]})
                if fl == 'none' and arrives.strip().startswith('not reached') and cl in 'PSRT':
                    # method convention (PATH_CARD_METHOD step 2.4, `none` only with `unaffected`, arrived after the
                    # fill): the ARM cell alone is not scored. SINK and R6 are not governed by it and are compared
                    # below (Langston 1585573535256936550 R1: the skip is the cell, not the row).
                    conv.append((ch, anc, rid, cl))
                elif cl != fl:
                    delta.append(f'arm: fill `{fl}` · card `{cl}`')
                if not (cl == 'none' and fl == 'none'):
                    if sinkkey(sink, near) != sinkkey(f[2], near):
                        delta.append(f'sink: fill {sinkkey(f[2], near)} · card {sinkkey(sink, near)}')
                    if r6kinds(r6) != r6kinds(f[3]):
                        delta.append(f'R6: fill {sorted(r6kinds(f[3]))} · card {sorted(r6kinds(r6))}')
                if delta:
                    diffs.append((ch, anc, rid, loc, delta, f'fill ARM: {f[1]} · SINK: {f[2]} · R6: {f[3]}',
                                  f'card ARRIVES: {arrives} · ARM: {arm} · SINK: {sink} · R6: {r6}'))
        for key in fill:
            if key not in seen:
                bad.append(f'{ch} {key[0]} {key[1]}: no card answer')
    if bad:
        print('\n'.join(bad[:40]))
        sys.exit(f'REFUSED: {len(bad)} items without both answers or with a line mismatch')
    lines = [f'# OBJ-5 path-card re-run, step 4 diff - chunks {", ".join(done)}' + (' (PARTIAL)' if done != chunks else ''),
             '', f'Compared: {n["exit"]} exits, {n["read"]} reads · differences: {len(diffs)} items · card-only pre-site exits '
             f'(gained under the UNLISTED rule, no fill answer exists, not compared): {len(card_only)} '
             f'({", ".join(card_only)}). '
             'Each difference is a lead, confirmed at the pin before any fill line changes. Every path:line is at the pin '
             '`8c8b46bf6`, never at the branch head. The pin is not the graded ref: 18 of the 73 resolvable cited files '
             'differ there (PATH_CARD_METHOD.md, opening line; find a citation at the ref by its quoted token, never its number).',
             f'ARM cell not scored (method convention, fill `none` / card not-reached with a letter; SINK and R6 still compared): {len(conv)} of {n["read"]} reads ({100*len(conv)//max(n["read"],1)} %). DECLARED INSTRUMENT LIMIT (Langston 1585593704138407939): a fill ARM text that contradicts the card on a further shape is invisible to this diff when it sits in an unscored ARM cell; it surfaces only if SINK or R6 also differ. The step-4 SHAPE lines (resolved at the anchor) are the check for it.',
             f'R6 not scored because the exit\'s ARM already differs (entailed): {len(conv_r6)} exits.',
             f'Shape (c), listed at the end, not scored pending the fork check: {len(conv_c)} exits.', '']
    for ch, anc, rid, loc, delta, fa, ca in diffs:
        lines += [f'### {ch} {anc} · {rid} {loc}', *[f'- {d}' for d in delta], f'  - {fa}', f'  - {ca}', '']
    lines += ['## Shape (c), card side: fill `diverted`, card `taken` on a fork - unscored once the fork condition is '
              f'confirmed at the pin as not the absent input ({len(conv_c)})', '']
    for ch, anc, rid, loc, fa, ca in conv_c:
        lines += [f'### {ch} {anc} · {rid} {loc}', f'  - {fa}', f'  - {ca}', '']
    out.write_text('\n'.join(lines), encoding='utf-8')
    if '--nr-json' in sys.argv:
        import json
        Path(sys.argv[sys.argv.index('--nr-json') + 1]).write_text(json.dumps(nr_rows, indent=1), encoding='utf-8')
    kinds = {}
    for d in diffs:
        for x in d[4]:
            kinds[x.split(':', 1)[0]] = kinds.get(x.split(':', 1)[0], 0) + 1
    print(f'chunks {done} · exits {n["exit"]} · reads {n["read"]} · items differing {len(diffs)} · not-reached ARM-cell convention {len(conv)} · R6 entailed by arm {len(conv_r6)} · shape (c) {len(conv_c)} · by field {kinds} · wrote {out.name}')


if __name__ == '__main__':
    main()
