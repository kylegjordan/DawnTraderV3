#!/usr/bin/env python3
"""obj4_normalise.py -- B-MECHANICS-AUDIT OBJ-4: the one normalised enumeration (OBJ4_PREREG_AND_REACH s5 "Counts").

Reads the eight chunk tables OBJ4_CHUNKS/OBJ4_T1..T8_SETTLED.md and writes ONE schema:
  chunk, id, site, function, kind, verdict (the settled cell, verbatim), class, reach, absorbers, paths, readers, losing.
Rules, each one a defect Langston found in reading the tables by column position:
  - cells split on UNESCAPED pipes only (T5-T8 rows carry `\\|` inside cells);
  - columns are mapped by HEADER NAME per file, never by position (T1-T4 have 7 columns, T5-T8 have 10);
  - T3's header does not describe its rows: the rows carry [id, site, kind, paths/note, verdict, readers, losing]
    under a header that names column 4 `settled verdict` and column 5 `absorber kinds / note`. T3 is read with
    that row schema (HEADER_OVERRIDE), and the run prints that the override applied;
  - the FIRST row per id is the row; a later row with the same id (the 3-column guard tables in T6 and T8)
    is a continuation, kept under `continuation` and never counted;
  - the class is the first verdict token of the settled cell after markup is stripped:
    UNREACHED-ASSERTED, NOT ABSORBED, PARTIAL or ABSORBED (NOT ABSORBED is tested before ABSORBED).
A row whose class cannot be read is printed as UNREADABLE with its cell, never dropped.
Usage: python obj4_normalise.py <OBJ4_CHUNKS dir> <out.json>
"""
import json
import re
import sys
from collections import Counter, OrderedDict
from pathlib import Path

CHUNKS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8']
HEADER_OVERRIDE = {'T3': ['id', 'site', 'kind', 'paths', 'verdict', 'readers', 'losing']}
# The one published count (Langston 1585414410954874881), held HERE only; obj4_qpop.py imports it
# so the producer and its consumer cannot drift (Langston 1585422564845424711).
DECLARED_ROWS = 146
ID_RE = re.compile(r'^\| ([UK]\d+[a-z]?) \|')
# The population gate's own control (Langston 1585420357089890496 F3): any line that LOOKS like an id row,
# markup and all, must parse through ID_RE, or the run refuses rather than dropping it unnoticed.
ID_CANDIDATE = re.compile(r'^\|\s*\**`?[UK]\d+[a-z]?`?\**\s*\|')  # his looser pattern: an id-only cell, any markup
CLASSES = ['UNREACHED-ASSERTED', 'NOT ABSORBED', 'PARTIAL', 'ABSORBED']
REACH_RE = re.compile(r'UNREACHED-ASSERTED\s*/\s*(no-catch|latent-absorber|guard-unreachable(?:\s*\((?:type-impossible|call-graph-today)\))?)')

# header name -> schema field, per header wording used in the files
FIELD = {
    'id': 'id', 'site': 'site', 'path:line': 'site', 'function': 'function', 'kind': 'kind',
    'settled verdict': 'verdict', 'verdict': 'verdict', 'readers': 'readers',
}


def cells(line):
    """Split a table row on pipes that are neither escaped nor inside a code span (a pipe after an odd
    number of backticks in the row). Four reader-A rows carry `a || b` guards inside code spans
    (T1 U6 U17, T3 U65 U69); a plain split mis-cut them (found 2026-12-23 when the header-name map
    began asserting the cell count)."""
    s = line.strip()
    out, cur, ticks, prev = [], [], 0, ''
    for ch in s:
        if ch == '`':
            ticks += 1
        if ch == '|' and prev != '\\' and ticks % 2 == 0:
            out.append(''.join(cur))
            cur = []
        else:
            cur.append(ch)
        prev = ch
    out.append(''.join(cur))
    return [p.strip() for p in out[1:-1]]


def field_for(header):
    h = header.strip().lower()
    if h in FIELD:
        return FIELD[h]
    if h.startswith('absorber kinds'):
        return 'absorbers'
    if h.startswith('paths'):
        return 'paths'
    if h.startswith('throw'):
        return 'throw'
    if h.startswith('losing reading'):
        return 'losing'
    return None


def klass(verdict):
    plain = re.sub(r'[*`]', '', verdict).strip()
    for c in CLASSES:
        if plain.startswith(c):
            return c
    return 'UNREADABLE'


def main(root, out):
    rows = OrderedDict()
    problems = []
    for ch in CHUNKS:
        path = Path(root) / f'OBJ4_{ch}_SETTLED.md'
        text = path.read_text(encoding='utf-8')
        header = None
        for n, line in enumerate(text.split('\n'), 1):
            if re.match(r'^\| id \|', line):
                header = [field_for(h) for h in cells(line)]
                if ch in HEADER_OVERRIDE:
                    assert len(HEADER_OVERRIDE[ch]) == len(header), (ch, len(header))
                    header = list(HEADER_OVERRIDE[ch])
                    print(f'  {ch}: header override applied at {path.name}:{n} -> {header}')
                continue
            m = ID_RE.match(line)
            if not m:
                if ID_CANDIDATE.match(line):
                    problems.append(f'{path.name}:{n}: looks like an id row but ID_RE does not parse it: {line[:60]!r}')
                continue
            c = cells(line)
            rid = m.group(1)
            if rid in rows:
                # a continuation is only ever a same-file repeat (Langston 1585414410954874881): refuse otherwise
                assert rows[rid]['chunk'] == ch, f'{rid} appears in {rows[rid]["chunk"]} and {ch}'
                rows[rid].setdefault('continuation', []).append({'file': path.name, 'line': n, 'cells': c})
                continue
            if header is None or len(c) != len(header):
                problems.append(f'{path.name}:{n} {rid}: {len(c)} cells against header {None if header is None else len(header)}')
                continue
            rec = {'chunk': ch, 'id': rid, 'file': path.name, 'line': n}
            for f, v in zip(header, c):
                if f:
                    rec[f] = v
            for f in ('function', 'throw', 'absorbers', 'paths'):
                rec.setdefault(f, '')
            rec['class'] = klass(rec.get('verdict', ''))
            r = REACH_RE.search(re.sub(r'[*`]', '', rec.get('verdict', '')))
            rec['reach'] = r.group(1) if (r and rec['class'] == 'UNREACHED-ASSERTED') else ''
            rows[rid] = rec
    recs = list(rows.values())
    by_chunk = {ch: Counter(r['class'] for r in recs if r['chunk'] == ch) for ch in CHUNKS}
    total = Counter(r['class'] for r in recs)
    reach = Counter(r['reach'] for r in recs if r['class'] == 'UNREACHED-ASSERTED')
    doc = {'tool': 'obj4_normalise.py', 'rows': len(recs), 'problems': problems,
           'class_total': dict(total), 'class_by_chunk': {k: dict(v) for k, v in by_chunk.items()},
           'reach': dict(reach), 'records': recs}
    # a mis-split or unparsed row must stop the run, not shrink the published population (Langston
    # 1585416138949529616), and the refusal comes BEFORE the artifact is written (1585420357089890496 F1),
    # which is then replaced in one step so a reader never sees a half-written file
    assert not problems, 'refusing: ' + '; '.join(problems)
    assert len(recs) == DECLARED_ROWS, f'refusing: {len(recs)} rows parsed, declared {DECLARED_ROWS}'
    tmp = Path(str(out) + '.tmp')
    tmp.write_text(json.dumps(doc, indent=1, ensure_ascii=False), encoding='utf-8')
    tmp.replace(out)
    print(f'rows {len(recs)} problems {len(problems)} continuation-ids {sum(1 for r in recs if "continuation" in r)}')
    for p in problems:
        print('  PROBLEM', p)
    for ch in CHUNKS:
        print(f'  {ch}: {dict(by_chunk[ch])} ({sum(by_chunk[ch].values())})')
    print(f'  TOTAL: {dict(total)}')
    print(f'  REACH: {dict(reach)}')
    for r in recs:
        if r['class'] == 'UNREADABLE':
            print('  UNREADABLE', r['id'], r.get('verdict', '')[:120])


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
