"""OBJ-5 R1 re-run, step 4: lay each R1 item's re-run answer beside its fill answer and list every difference.

Usage: python -I r1_diff.py <OBJ5_CHECKLIST dir> <pin checkout> [R1|R2] [--partial] [--out <file>]
The class argument (default R1) picks the R1_* or R2_* inputs and the fill class; --out writes the diff elsewhere than <CLS>_DIFF.md.

Re-run answer per item: its per-item read (R1_PERITEM_P*_FILLED.md, when the item was sent there) or else
its handler's row in R1_HANDLERS_FILLED.md. Fill answer: the item's line in ruled/fill/C0x_FILLED.md, found by
(chunk, anchor, position in the anchor's R1 list), the same key r1_join.py uses.
Compared (the RULED_RUN §4 unit): the landing letter; the first sink by file and enclosing function (resolved
at the pin); the set of R6 kinds (row / counter / log / nothing). Refuses unless every item has both answers,
unless --partial (per-item parts still being read: those items are skipped and counted).
Writes R1_DIFF.md and prints the counts. A difference is a lead for confirmation at the pin, never a verdict.
"""
import csv
import re
import sys
from pathlib import Path

HEAD = re.compile(r'^\*\*(R1|R2|R3|R4a|R4b|R5)\b')
LOC = re.compile(r'((?:[\w.-]+/)*[\w.-]+\.ts):(\d+)')
# a function or method DECLARATION at file or class level (indent <= 2), never a local const or a call
FN = re.compile(r'^(?: {0,2})(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*(\w+)\s*[(<]'
                r'|^ {0,2}(?:(?:private|public|protected|static|async|readonly|override)\s+)*(?:get\s+|set\s+)?(\w+)\s*(?:<[^>]*>)?\s*\([^;]*$'
                r'|^(?:export\s+)?(?:const|let)\s+(\w+)\s*(?::[^=]+)?=\s*(?:async\s*)?(?:\([^)]*\)|\w+)\s*(?::[^=]+)?=>')
KEYWORDS = {'if', 'for', 'while', 'switch', 'catch', 'return', 'constructor', 'super', 'await', 'new', 'typeof'}


def letter(lands):
    m = re.search(r'R3\b[^|]*\|\s*([PSRT])\s*:', lands) or re.search(r'R3\b.*?\bis\s+([PSRT])\s*:', lands)
    if m:
        return m.group(1)
    m = re.match(r'\s*([PSRT])\s*:', lands)
    return m.group(1) if m else '?'


def r6kinds(r6):
    t = r6.lower()
    ks = {k for k in ('row', 'counter', 'log') if k in t}
    return ks or ({'nothing'} if 'nothing' in t else {'?'})


def main():
    root, pin = Path(sys.argv[1]), Path(sys.argv[2])
    partial = '--partial' in sys.argv
    CLS = next((a for a in sys.argv[3:] if a in ('R1', 'R2')), 'R1')
    rr = root / 'ruled' / 'rerun'
    fncache = {}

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

    import subprocess
    files = subprocess.run(['git', '-C', str(pin), 'ls-files', '*.ts'], capture_output=True, text=True, check=True).stdout.split()
    byname = {}
    for f in files:
        byname.setdefault(f.rsplit('/', 1)[-1], []).append(f)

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
        m = LOC.search(sink)
        if not m:
            return ('no-loc', re.sub(r'[^a-z].*', '', sink.strip().lower()) or '?')
        path = resolve(m.group(1), near)
        if path is None:
            return (m.group(1), '? ambiguous file')
        return (path, enclosing(path, int(m.group(2))))

    def fields(ans):
        m = re.search(r'LANDS:\s*(.*?)\s*·\s*SINK:\s*(.*?)\s*·\s*R6:\s*(.*)$', ans)
        return m.groups() if m else None

    hand, cur = {}, None
    for line in (rr / f'{CLS}_HANDLERS_FILLED.md').read_text(encoding='utf-8').split('\n'):
        if line.startswith('## '):
            cur = line[3:].strip()
            hand[cur] = {}
        elif cur and re.match(r'^(LANDS|SINK|R6):', line):
            k, v = line.split(':', 1)
            hand[cur][k] = v.strip()
    per = {}
    for f in sorted(rr.glob(f'{CLS}_PERITEM_P*_FILLED.md')):
        key = None
        for line in f.read_text(encoding='utf-8').split('\n'):
            m = re.match(r'^### (C0\d) (.+) · item (\d+)$', line)
            if m:
                key = (m.group(1), m.group(2), int(m.group(3)))
            elif key and line.startswith('LANDS:'):
                per[key] = line
                key = None
    sent = set()
    for f in sorted(rr.glob(f'{CLS}_PERITEM_P*.md')):
        if f.name.endswith('_FILLED.md'):
            continue
        for line in f.read_text(encoding='utf-8').split('\n'):
            m = re.match(r'^### (C0\d) (.+) · item (\d+)$', line)
            if m:
                sent.add((m.group(1), m.group(2), int(m.group(3))))
    fill = {}
    for ch in [f'C0{i}' for i in range(1, 10)]:
        anc = cls = None
        n = 0
        for line in (root / 'ruled' / 'fill' / f'{ch}_FILLED.md').read_text(encoding='utf-8').split('\n'):
            if line.startswith('## '):
                anc, cls = line[3:].strip(), None
                continue
            m = HEAD.match(line)
            if m:
                cls, n = m.group(1), 0
                continue
            if line.startswith('**'):
                cls = None
                continue
            if cls == CLS and line.startswith('  - ') and not line.startswith('  - enumerated:'):
                n += 1
                fill[(ch, anc, n)] = line
    items = list(csv.DictReader(open(rr / f'{CLS}_ITEMS.tsv', encoding='utf-8'), delimiter='\t'))
    callee_ans, cur = {}, None
    for line in (rr / f'{CLS}_CALLEES_FILLED.md').read_text(encoding='utf-8').split('\n'):
        if line.startswith('## '):
            cur = line[3:].strip()
        elif cur and line.startswith('REACHES THE CALL:'):
            callee_ans[cur] = line.split(':', 1)[1].strip().split(':', 1)[0].strip().lower()
            cur = None
    out, ndiff, skipped, nmiss, groups, units = [], 0, 0, [], {}, {}
    counts = {'letter': 0, 'sink': 0, 'r6': 0}
    dump = []
    for it in items:
        key = (it['chunk'], it['anchor'], int(it['item']))
        if key in sent:
            if key not in per:
                if partial:
                    skipped += 1
                    continue
                nmiss.append(('per-item unread', key))
                continue
            re_ans, src = per[key], 'per-item'
        else:
            h = hand[it['handler']]
            re_ans, src = f'LANDS: {h["LANDS"]} · SINK: {h["SINK"]} · R6: {h["R6"]}', 'handler'
        if key not in fill:
            nmiss.append(('fill line missing', key))
            continue
        a, b = fields(fill[key]), fields(re_ans)
        if a is None or b is None:
            nmiss.append(('unparsed', key))
            continue
        d = []
        if letter(a[0]) != letter(b[0]):
            d.append(f'letter {letter(a[0])} → {letter(b[0])}')
            counts['letter'] += 1
        near = it['call'].rsplit(':', 1)[0]
        ka, kb = sinkkey(a[1], near), sinkkey(b[1], near)
        if ka != kb:
            d.append(f'first sink {ka} → {kb}')
            counts['sink'] += 1
        if r6kinds(a[2]) != r6kinds(b[2]):
            d.append(f'R6 {sorted(r6kinds(a[2]))} → {sorted(r6kinds(b[2]))}')
            counts['r6'] += 1
        if d:
            ndiff += 1
            # kind of difference and the object it is confirmed on (one confirmation per unit, at the pin)
            ca = callee_ans.get(it['callee'], '?')
            la, lb = letter(a[0]), letter(b[0])
            if la != lb and ca in ('no', 'partly'):
                kind, unit = f'E1 callee {ca}: fill {la}, re-run {lb}', f"callee {it['callee']}"
            elif la != lb and la == 'T':
                kind, unit = f'T-bare fill vs landing letter {lb}', f"handler {it['handler']}"
            elif la != lb:
                kind, unit = f'letter {la} vs {lb}', f"handler {it['handler']}" + ('' if src == 'handler' else f" · item {key[0]} {key[1].split()[0]} #{key[2]}")
            else:
                kind, unit = 'sink/R6 only', f"handler {it['handler']}" + ('' if src == 'handler' else f" · item {key[0]} {key[1].split()[0]} #{key[2]}")
            units.setdefault((kind.split(':')[0].split(' fill')[0] if kind.startswith('E1') else kind, unit), []).append(key)
            dump.append({'kind': kind, 'unit': unit, 'key': list(key), 'call': it['call'], 'fill': fill[key].split(' · LANDS:', 1)[-1], 're_run': re_ans})
            g = (it['handler'], src, '; '.join(d))
            groups.setdefault(g, []).append(f'{key[0]} {key[1].split()[0]} #{key[2]}')
            out.append(f'\n### {key[0]} {key[1]} · item {key[2]} · call {it["call"]} · re-run from {src}\n'
                       f'- differs: {"; ".join(d)}\n- fill: {fill[key].split(" · LANDS:", 1)[-1][:700]}\n'
                       f'- re-run: {re_ans[:700]}\n- confirmed at the pin: ___\n')
    for m in nmiss:
        print('MISSING', *m)
    assert not nmiss, f'{len(nmiss)} items lack an answer on one side'
    if '--units-json' in sys.argv:  # read-only dump for unit confirmation; leaves R1_DIFF.md (and its confirmations) untouched
        import json
        Path(sys.argv[sys.argv.index('--units-json') + 1]).write_text(json.dumps(dump, indent=1), encoding='utf-8')
        print('dumped', len(dump))
        return
    head = (f'# {CLS} re-run vs fill · {len(items) - skipped} compared · {ndiff} differ (letter {counts["letter"]}, '
            f'first sink {counts["sink"]}, R6 {counts["r6"]})' + (f' · {skipped} per-item answers not yet read' if skipped else '')
            + '\nEach difference is a lead, confirmed at the pin before any fill line changes.\n')
    summ = ['\n## Groups: one handler, one re-run source, one difference signature (confirm once per group, at the pin)\n']
    for (h, src, sig), ks in sorted(groups.items(), key=lambda kv: -len(kv[1])):
        summ.append(f'- {len(ks)} × `{h}` · from {src} · {sig} · e.g. {", ".join(ks[:3])}\n')
    head = head + f'Groups: {len(groups)}\n'
    ukinds = {}
    for (k, u), ks in units.items():
        base = 'E1 callee' if k.startswith('E1') else ('T-bare' if k.startswith('T-bare') else ('letter' if k.startswith('letter') else 'sink/R6 only'))
        ukinds.setdefault(base, [0, 0]); ukinds[base][0] += 1; ukinds[base][1] += len(ks)
    head += 'Confirmation units (kind: units / items): ' + ' · '.join(f'{k}: {v[0]} / {v[1]}' for k, v in sorted(ukinds.items())) + '\n'
    ulines = ['\n## Confirmation units: one read at the pin per unit\n']
    for (k, u), ks in sorted(units.items(), key=lambda kv: (kv[0][0], -len(kv[1]))):
        ulines.append(f'- [{k}] {u} · {len(ks)} items · confirmed: ___\n')
    summ = ulines + summ
    outp = Path(sys.argv[sys.argv.index('--out') + 1]) if '--out' in sys.argv else rr / f'{CLS}_DIFF.md'
    outp.write_text(head + ''.join(summ) + '\n## Items\n' + ''.join(out), encoding='utf-8', newline='\n')
    print(head.split('\n')[0])


if __name__ == '__main__':
    main()
