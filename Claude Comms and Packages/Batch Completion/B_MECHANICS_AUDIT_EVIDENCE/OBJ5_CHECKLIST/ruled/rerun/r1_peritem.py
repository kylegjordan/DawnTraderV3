"""OBJ-5 R1 re-run, step 4 input: the items the exception test sends to individual reads.

Usage: python -I r1_peritem.py <rerun dir> [R1|R2]   (class argument added 2026-12-24 for R2; default R1)

For R2 the callee table is R2_CALLEES_FILLED.md, whose rows carry bracketed provenance tags; those tags are
stripped from the form so the reader sees the answer, not who confirmed it. Refuses to overwrite a form.

An item is read individually when its handler's EXCEPTION is not `no` (E2-E4, or E1 found at the handler) or its
callee's REACHES THE CALL is not `yes` (E1 at the callee). Writes R1_PERITEM_Pn.md, items grouped by handler
in R1_ITEMS.tsv order, each carrying its handler and callee rows as context and blank LANDS / SINK / R6.
Split into parts of at most 180 items, never splitting a handler. Prints the counts.
"""
import csv
import re
import sys
from pathlib import Path


def secs(text, fields):
    d, cur = {}, None
    for line in text.split('\n'):
        if line.startswith('## '):
            cur = line[3:].strip()
            d[cur] = {}
        elif cur and any(line.startswith(f + ':') for f in fields):
            k, v = line.split(':', 1)
            d[cur][k] = v.strip()
    return d


TAG = re.compile(r'\s*\[(?:re-pass|carried|CC-A|R2 row)[^\]]*\]')


def strip(s):
    return TAG.sub('', s)


def main():
    r = Path(sys.argv[1])
    cls = sys.argv[2] if len(sys.argv) > 2 else 'R1'
    assert cls in ('R1', 'R2'), cls
    hand = secs((r / f'{cls}_HANDLERS_FILLED.md').read_text(encoding='utf-8'), ('LANDS', 'SINK', 'R6', 'EXCEPTION'))
    call = secs((r / f'{cls}_CALLEES_FILLED.md').read_text(encoding='utf-8'), ('REACHES THE CALL',))
    items = list(csv.DictReader(open(r / f'{cls}_ITEMS.tsv', encoding='utf-8'), delimiter='\t'))
    assert all(i['handler'] in hand for i in items) and all(i['callee'] in call for i in items), 'item key missing a table row'
    exh = {h for h, v in hand.items() if not v['EXCEPTION'].lower().startswith('no')}
    nyc = {c for c, v in call.items() if not v['REACHES THE CALL'].startswith('yes')}
    per = [i for i in items if i['handler'] in exh or i['callee'] in nyc]
    groups = {}
    for i in per:
        groups.setdefault(i['handler'], []).append(i)
    parts, cur = [], []
    for h, its in groups.items():
        if cur and sum(len(g) for _, g in cur) + len(its) > 180:
            parts.append(cur)
            cur = []
        cur.append((h, its))
    if cur:
        parts.append(cur)
    for n, part in enumerate(parts, 1):
        out = [f'# {cls} per-item reads · part {n} of {len(parts)} · {sum(len(g) for _, g in part)} items\n']
        for h, its in part:
            v = hand[h]
            out.append(f'\n## {h}\nhandler row: LANDS {strip(v["LANDS"])} · SINK {strip(v["SINK"])} · R6 {strip(v["R6"])} · EXCEPTION {v["EXCEPTION"]}\n')
            for i in its:
                out.append(f'### {i["chunk"]} {i["anchor"]} · item {i["item"]}\ncall: {i["call"]} · callee {i["callee"]}: '
                           f'{strip(call[i["callee"]]["REACHES THE CALL"])}\nLANDS: ___ · SINK: ___ · R6: ___\n')
        dst = r / f'{cls}_PERITEM_P{n}.md'
        assert cls == 'R1' or '--force' in sys.argv or not dst.exists(), dst
        dst.write_text(''.join(out), encoding='utf-8', newline='\n')
    print(f'items {len(items)} · individual {len(per)} (exception handlers {len(exh)}, non-yes callees {len(nyc)}) · '
          f'take the handler answer {len(items) - len(per)} · parts {len(parts)} '
          + ' '.join(str(sum(len(g) for _, g in p)) for p in parts))


if __name__ == '__main__':
    main()
