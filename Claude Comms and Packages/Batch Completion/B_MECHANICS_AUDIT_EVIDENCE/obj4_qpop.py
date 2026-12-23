#!/usr/bin/env python3
"""obj4_qpop.py -- B-MECHANICS-AUDIT OBJ-4: the populations of the registered Q-C and Q-X passes
(OBJ4_PREREG_AND_REACH section 6), generated from the one normalised enumeration (OBJ4_NORMALISED.json).

Row text: the settled row's own paths cell where its table has one (T3, T5-T8); otherwise reader A's
paths cell (T1, T2, T4, whose settled tables carry no paths column), plus the settled absorber/legs cell
in every chunk (T4's carries the re-read's corrected legs).
Short file names (AEE, HOST, ...) are resolved from each chunk's reader-A legend. A bare ":NNN" takes the
last file named before it in the same row text, else the row's own site file.
A cited file is resolved against the pin's own file list (`git ls-files` at the pin, passed as
<files.txt>): the citation is matched as a path suffix; one match resolves, none or several is kept
as written and marked `?` so OLD resolves it by hand.
Text is cut into clauses at ";" and at numbered or lettered items "(1)", "(a)".

Q-C population: every catch the settled record names in a row whose verdict rests on absorption:
  class ABSORBED or PARTIAL, or UNREACHED-ASSERTED / latent-absorber. A catch is a clause containing the
  word "catch" (also ".catch", "catches"); its sites are the clause's path:line citations.
Q-X population: every exit leg the settled record names: a clause OF THE PATHS TEXT containing "script exit", "boot exit",
  "module-load", "module load", "process.exit", "exitCode" or "unhandled rejection"; its sites are the
  clause's citations (the absorber-kinds cell only labels a row, so a row whose label names an exit
  kind and whose paths text has no exit clause is listed as NO-SITE). All classes (an exit leg the record cites in an absorbed row is in scope too).
A clause that matches and yields NO citation is listed as NO-SITE, for OLD to complete by hand from the
row; it is never dropped. The reader of either pass gets the id, the row's site, and the extracted
sites, never the verdict or the clause text.
Usage: OBJ4_PIN_ROOT=<pinned checkout at 8c8b46bf6> python obj4_qpop.py <OBJ4_CHUNKS dir> <out dir> <files.txt> [--inputs]
(the pin root is read only to break a tie when a bare file name matches two files; without it that case refuses)
"""
import json
import os
import re
import sys
from pathlib import Path

CHUNKS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8']
SETTLED_HAS_PATHS = {'T3', 'T5', 'T6', 'T7', 'T8'}
CATCH = re.compile(r'(?i)\.?\bcatch(es)?\b')
EXIT = re.compile(r'(?i)script exit|script-exit|boot exit|boot-exit|module-load|module load|process\.exit|exitCode|unhandled rejection')
LEGEND = re.compile(r'\*{0,2}\b([A-Z][A-Z0-9]{1,5})\b\*{0,2}\s*=\s*`?((?:server/|shared/|scripts/)?[\w./-]+\.ts)`?')
CITE = re.compile(r'(?:(?P<file>(?:[\w-]+/)*[\w.-]+\.ts)|\b(?P<abbr>[A-Z][A-Z0-9]{1,5}))?:(?P<line>\d+)(?:-(?P<end>\d+))?')
SPLIT = re.compile(r';|\(\d+\)|\([a-z]\)(?=\s)')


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


READER_A_FIELDS = {'id': 'id', 'path:line': 'site', 'function': 'function', 'throw (quoted) + guard': 'throw'}


def reader_a_field(h):
    h = h.strip().lower()
    if h in READER_A_FIELDS:
        return READER_A_FIELDS[h]
    return 'paths' if h.startswith('paths') else None


def legend_and_rows(path):
    """Reader-A rows as dicts keyed by HEADER NAME (Langston 1585414410954874881 (c): never positional);
    the run refuses if a reader-A header lacks a required column."""
    text = path.read_text(encoding='utf-8')
    legend, rows, header = {}, {}, None
    for line in text.split('\n'):
        if line.startswith('| '):
            if re.match(r'^\| id \|', line):
                header = [reader_a_field(h) for h in cells(line)]
                missing = {'id', 'site', 'function', 'throw', 'paths'} - set(header)
                assert not missing, f'{path.name}: reader-A header lacks {missing}'
                continue
            m = re.match(r'^\| ([UK]\d+[a-z]?) \|', line)
            if m and m.group(1) not in rows:
                c = cells(line)
                assert header is not None and len(c) == len(header), f'{path.name}: {m.group(1)} has {len(c)} cells'
                rows[m.group(1)] = {f: v for f, v in zip(header, c) if f}
            continue
        for a, f in LEGEND.findall(line):
            legend.setdefault(a, f)
    return legend, rows


FILES = []


def norm(f):
    f = f.strip('`')
    for cand in (f, 'server/' + f):
        if cand in FILES_SET:
            return cand
    hits = [x for x in FILES if x.endswith('/' + f)]
    return hits[0] if len(hits) == 1 else f + '?'


FILES_SET = set()
PIN_ROOT = None
_LC = {}


def LINES(path):
    # the pinned checkout (pin 8c8b46bf6), named by OBJ4_PIN_ROOT; read only when a bare name is ambiguous
    root = PIN_ROOT or os.environ.get('OBJ4_PIN_ROOT')
    assert root, 'refusing: an ambiguous bare file name needs OBJ4_PIN_ROOT set to the pinned checkout'
    if path not in _LC:
        _LC[path] = sum(1 for _ in open(Path(root) / path, encoding='utf-8', errors='replace'))
    return _LC[path]

# the one published count, approved by Langston 1585414410954874881 and re-derived 1585420357089890496
DECLARED_ROWS = 146
SITE = {}


def cites(clause, legend, last_file, own_file):
    """A bare file name that matches two files at the pin resolves to the row's OWN file when that is
    one of them (U145: `system-alerts.ts:874` names resolveAlertsByDedupeKey in its own
    services/system-alerts.ts; the scripts/ file has 417 lines). main() refuses if a site that
    reaches a reader input is still ambiguous."""
    out = []
    for m in CITE.finditer(clause):
        if m.group('file'):
            last_file = norm(m.group('file'))
            if last_file.endswith('?') and own_file.endswith('/' + m.group('file').strip('`')):
                # only when the cited line exists in the own file and in no other candidate
                # (Langston 1585420357089890496: a line valid in both must not resolve silently)
                ln = int(m.group('line'))
                fits = [x for x in FILES if x.endswith('/' + m.group('file').strip('`')) and LINES(x) >= ln]
                if fits == [own_file]:
                    last_file = own_file
            f = last_file
        elif m.group('abbr'):
            if m.group('abbr') not in legend:
                continue
            last_file = norm(legend[m.group('abbr')])
            f = last_file
        else:
            f = last_file
        out.append(f'{f}:{m.group("line")}' + (f'-{m.group("end")}' if m.group('end') else ''))
    return out, last_file


PREV_FILE = {}


def resolve_site(raw, lg, ch, rid):
    """A row's own site as an openable path. Legend form (`AA:123`) through the chunk legend; T2's
    positional `same file:NNN` carries the preceding row's file in the same table (Langston
    1585416138949529616); anything still unresolved REFUSES rather than reaching a reader."""
    raw = raw.strip('`')
    m = re.match(r'^([A-Z][A-Z0-9]{1,5}):(\d+)$', raw)
    if m and m.group(1) in lg:
        site = f'{norm(lg[m.group(1)])}:{m.group(2)}'
    elif raw.startswith('same file:'):
        assert ch in PREV_FILE, f'{rid}: "same file" with no preceding row in {ch}'
        site = f'{PREV_FILE[ch]}:{raw.split(":", 1)[1]}'
    else:
        assert ':' in raw, f'{rid} ({ch}): site {raw!r} has no line number'
        site = norm(raw.rsplit(':', 1)[0]) + ':' + raw.rsplit(':', 1)[1]
    assert '?' not in site, f'{rid} ({ch}): site {raw!r} does not resolve to one file at the pin'
    PREV_FILE[ch] = site.rsplit(':', 1)[0]
    return site


def main(root, outdir, files):
    root, outdir = Path(root), Path(outdir)
    FILES.extend(l.strip() for l in open(files, encoding='utf-8') if l.strip().endswith('.ts'))
    FILES_SET.update(FILES)
    norm_doc = json.loads((root / 'OBJ4_NORMALISED.json').read_text(encoding='utf-8'))
    # refuse a normalised file that is not the approved population (Langston 1585420357089890496 F2)
    assert norm_doc['problems'] == [], f'refusing: OBJ4_NORMALISED.json carries problems {norm_doc["problems"]}'
    assert norm_doc['rows'] == len(norm_doc['records']) == DECLARED_ROWS, \
        f'refusing: OBJ4_NORMALISED.json has rows {norm_doc["rows"]} / records {len(norm_doc["records"])}, declared {DECLARED_ROWS}'
    legends, readerA = {}, {}
    for ch in CHUNKS:
        legends[ch], readerA[ch] = legend_and_rows(root / f'OBJ4_{ch}_READER_A.md')
    qc, qx = [], []
    for r in norm_doc['records']:
        ch = r['chunk']
        lg = legends[ch]
        if ch in SETTLED_HAS_PATHS:
            body = r.get('paths', '')
        else:
            a = readerA[ch].get(r['id'])
            body = a['paths'] if a else ''
        label = r.get('absorbers', '')
        site = resolve_site(r['site'], lg, ch, r['id'])
        SITE[r['id']] = site
        last = site.rsplit(':', 1)[0]
        in_qc = r['class'] in ('ABSORBED', 'PARTIAL') or r['reach'] == 'latent-absorber'
        x_found = False
        for i, clause in enumerate(SPLIT.split(body + ' ; ' + label)):
            got, last = cites(clause, lg, last, site.rsplit(':', 1)[0])
            in_label = i >= len(SPLIT.split(body))
            if in_qc and CATCH.search(clause):
                qc.append({'id': r['id'], 'chunk': ch, 'site': site, 'clause': i, 'sites': got or ['NO-SITE']})
            if EXIT.search(clause) and not in_label:
                x_found = True
                qx.append({'id': r['id'], 'chunk': ch, 'site': site, 'clause': i, 'sites': got or ['NO-SITE']})
        if not x_found and EXIT.search(label):
            qx.append({'id': r['id'], 'chunk': ch, 'site': site, 'clause': 'label', 'sites': ['NO-SITE']})
    bad = [(x['id'], s_) for x in qc + qx for s_ in x['sites'] if '?' in s_]
    assert not bad, f'refusing: sites that would reach a reader do not resolve to one file: {bad}'
    qc_rows = sorted({x['id'] for x in qc}, key=lambda s: (s[0], int(re.sub(r'\D', '', s))))
    absorbing = [r['id'] for r in norm_doc['records'] if r['class'] in ('ABSORBED', 'PARTIAL') or r['reach'] == 'latent-absorber']
    no_catch_rows = [i for i in absorbing if i not in qc_rows]
    doc = {'tool': 'obj4_qpop.py', 'qc': qc, 'qx': qx, 'qc_absorbing_rows': len(absorbing), 'qc_rows_without_catch_clause': no_catch_rows}
    (outdir / 'OBJ4_QPOP.json').write_text(json.dumps(doc, indent=1, ensure_ascii=False), encoding='utf-8')
    def summary(name, xs):
        sites = [s for x in xs for s in x['sites']]
        print(f'{name}: clauses {len(xs)} rows {len({x["id"] for x in xs})} sites {len(sites)} distinct {len(set(sites))} NO-SITE {sites.count("NO-SITE")}')
    summary('Q-C', qc)
    summary('Q-X', qx)
    print(f'Q-C absorbing rows {len(absorbing)}; with no catch clause {len(no_catch_rows)}: {" ".join(no_catch_rows)}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3])


# ---- reader inputs (added 2026-12-23, amendment in OBJ4_PREREG_AND_REACH section 6) ----
# The unit of Q-C and Q-X is the ROW: the settled text names many catches and legs through chunk-level
# sets ("set K-priv", "chain W", "[C-TEC]", "U143 paths below"), which a per-clause extraction cannot
# follow (measured: 9 of 71 absorbing rows have no catch clause of their own; 25 exit clauses carry no
# citation). So the reader re-derives every catch / exit leg of each row at the code, given the site,
# the function and the throw (reader A's columns 2-4, which carry no verdict), plus, as a starting
# list it must extend, the catch sites (Q-C) or the cited sites (Q-X) extracted above.
def write_inputs(root, outdir, files):
    import collections
    q = json.loads((Path(outdir) / 'OBJ4_QPOP.json').read_text(encoding='utf-8'))
    nd = json.loads((Path(root) / 'OBJ4_NORMALISED.json').read_text(encoding='utf-8'))
    ra, legends = {}, {}
    for ch in CHUNKS:
        legends[ch], rows = legend_and_rows(Path(root) / f'OBJ4_{ch}_READER_A.md')
        ra.update({k: (ch, v) for k, v in rows.items()})
    qc_sites, qx_sites = collections.defaultdict(list), collections.defaultdict(list)
    for x in q['qc']:
        qc_sites[x['id']] += [s for s in x['sites'] if s != 'NO-SITE']
    for x in q['qx']:
        qx_sites[x['id']] += [s for s in x['sites'] if s != 'NO-SITE']
    kinds = {}
    for r in nd['records']:
        ch, a = ra[r['id']]
        text = ' '.join([r.get('paths', ''), r.get('absorbers', ''), a['paths']])
        k = sorted({m.lower().replace('-', ' ').replace('process.exit', 'script exit') for m in EXIT.findall(text)})
        if k:
            kinds[r['id']] = k
    absorbing = [r for r in nd['records'] if r['class'] in ('ABSORBED', 'PARTIAL') or r['reach'] == 'latent-absorber']
    exiting = [r for r in nd['records'] if r['id'] in kinds]
    def head(r):
        ch, a = ra[r['id']]
        return f"## {r['id']} ({ch}) {SITE[r['id']]}\nfunction: {a['function']}\nthrow: {a['throw']}\n"
    def dedup(xs):
        return list(dict.fromkeys(xs))
    qc_md = [f'# Q-C reader input: {len(absorbing)} rows\n']
    for r in absorbing:
        qc_md.append(head(r) + 'catch sites to start from (extend it): ' + (', '.join(dedup(qc_sites[r['id']])) or '(none extracted)') + '\n')
    qx_md = [f'# Q-X reader input: {len(exiting)} rows\n']
    for r in exiting:
        qx_md.append(head(r) + 'exit kinds named: ' + ', '.join(kinds[r['id']]) + '\ncited sites to start from (extend it): ' + (', '.join(dedup(qx_sites[r['id']])) or '(none extracted)') + '\n')
    (Path(outdir) / 'OBJ4_QC_INPUT.md').write_text('\n'.join(qc_md), encoding='utf-8')
    (Path(outdir) / 'OBJ4_QX_INPUT.md').write_text('\n'.join(qx_md), encoding='utf-8')
    print(f'Q-C input rows {len(absorbing)} · Q-X input rows {len(exiting)} · exit kinds {collections.Counter(k for v in kinds.values() for k in v)}')


if __name__ == '__main__' and len(sys.argv) > 4 and sys.argv[4] == '--inputs':
    write_inputs(sys.argv[1], sys.argv[2], sys.argv[3])
