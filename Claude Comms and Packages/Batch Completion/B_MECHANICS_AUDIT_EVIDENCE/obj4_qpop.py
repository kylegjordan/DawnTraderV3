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
Usage: python obj4_qpop.py <OBJ4_CHUNKS dir> <out dir> <files.txt>
"""
import json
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
    return [p.strip() for p in re.split(r'(?<!\\)\|', line.strip())[1:-1]]


def legend_and_rows(path):
    text = path.read_text(encoding='utf-8')
    legend, rows = {}, {}
    for line in text.split('\n'):
        if line.startswith('| '):
            m = re.match(r'^\| ([UK]\d+[a-z]?) \|', line)
            if m and m.group(1) not in rows:
                rows[m.group(1)] = cells(line)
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


def cites(clause, legend, last_file):
    out = []
    for m in CITE.finditer(clause):
        if m.group('file'):
            last_file = norm(m.group('file'))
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


def main(root, outdir, files):
    root, outdir = Path(root), Path(outdir)
    FILES.extend(l.strip() for l in open(files, encoding='utf-8') if l.strip().endswith('.ts'))
    FILES_SET.update(FILES)
    norm_doc = json.loads((root / 'OBJ4_NORMALISED.json').read_text(encoding='utf-8'))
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
            body = a[5] if a and len(a) >= 6 else ''
        label = r.get('absorbers', '')
        site = norm(r['site'].rsplit(':', 1)[0]) + ':' + r['site'].rsplit(':', 1)[1]
        m = re.match(r'^([A-Z][A-Z0-9]{1,5}):(\d+)$', r['site'])
        if m and m.group(1) in lg:
            site = f'{norm(lg[m.group(1)])}:{m.group(2)}'
        last = site.rsplit(':', 1)[0]
        in_qc = r['class'] in ('ABSORBED', 'PARTIAL') or r['reach'] == 'latent-absorber'
        x_found = False
        for i, clause in enumerate(SPLIT.split(body + ' ; ' + label)):
            got, last = cites(clause, lg, last)
            in_label = i >= len(SPLIT.split(body))
            if in_qc and CATCH.search(clause):
                qc.append({'id': r['id'], 'chunk': ch, 'site': site, 'clause': i, 'sites': got or ['NO-SITE']})
            if EXIT.search(clause) and not in_label:
                x_found = True
                qx.append({'id': r['id'], 'chunk': ch, 'site': site, 'clause': i, 'sites': got or ['NO-SITE']})
        if not x_found and EXIT.search(label):
            qx.append({'id': r['id'], 'chunk': ch, 'site': site, 'clause': 'label', 'sites': ['NO-SITE']})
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
    ra = {}
    for ch in CHUNKS:
        _, rows = legend_and_rows(Path(root) / f'OBJ4_{ch}_READER_A.md')
        ra.update({k: (ch, v) for k, v in rows.items()})
    qc_sites, qx_sites = collections.defaultdict(list), collections.defaultdict(list)
    for x in q['qc']:
        qc_sites[x['id']] += [s for s in x['sites'] if s != 'NO-SITE']
    for x in q['qx']:
        qx_sites[x['id']] += [s for s in x['sites'] if s != 'NO-SITE']
    kinds = {}
    for r in nd['records']:
        ch, a = ra[r['id']]
        text = ' '.join([r.get('paths', ''), r.get('absorbers', ''), a[5] if len(a) > 5 else ''])
        k = sorted({m.lower().replace('-', ' ').replace('process.exit', 'script exit') for m in EXIT.findall(text)})
        if k:
            kinds[r['id']] = k
    absorbing = [r for r in nd['records'] if r['class'] in ('ABSORBED', 'PARTIAL') or r['reach'] == 'latent-absorber']
    exiting = [r for r in nd['records'] if r['id'] in kinds]
    def head(r):
        ch, a = ra[r['id']]
        return f"## {r['id']} ({ch}) {a[1]}\nfunction: {a[2]}\nthrow: {a[3]}\n"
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
