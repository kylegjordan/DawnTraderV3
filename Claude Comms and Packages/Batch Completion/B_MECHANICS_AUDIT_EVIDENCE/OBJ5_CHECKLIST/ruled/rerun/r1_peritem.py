"""OBJ-5 R1 re-run, step 4 input: the items the exception test sends to individual reads.

Usage: python -I r1_peritem.py <rerun dir>

An item is read individually when its handler's EXCEPTION is not `no` (E2-E4, or E1 found at the handler) or its
callee's REACHES THE CALL is not `yes` (E1 at the callee). Writes R1_PERITEM_Pn.md, items grouped by handler
in R1_ITEMS.tsv order, each carrying its handler and callee rows as context and blank LANDS / SINK / R6.
Split into parts of at most 180 items, never splitting a handler. Prints the counts.
"""
import csv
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


def main():
    r = Path(sys.argv[1])
    hand = secs((r / 'R1_HANDLERS_FILLED.md').read_text(encoding='utf-8'), ('LANDS', 'SINK', 'R6', 'EXCEPTION'))
    call = secs((r / 'R1_CALLEES_FILLED.md').read_text(encoding='utf-8'), ('REACHES THE CALL',))
    items = list(csv.DictReader(open(r / 'R1_ITEMS.tsv', encoding='utf-8'), delimiter='\t'))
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
        out = [f'# R1 per-item reads · part {n} of {len(parts)} · {sum(len(g) for _, g in part)} items\n']
        for h, its in part:
            v = hand[h]
            out.append(f'\n## {h}\nhandler row: LANDS {v["LANDS"]} · SINK {v["SINK"]} · R6 {v["R6"]} · EXCEPTION {v["EXCEPTION"]}\n')
            for i in its:
                out.append(f'### {i["chunk"]} {i["anchor"]} · item {i["item"]}\ncall: {i["call"]} · callee {i["callee"]}: '
                           f'{call[i["callee"]]["REACHES THE CALL"]}\nLANDS: ___ · SINK: ___ · R6: ___\n')
        (r / f'R1_PERITEM_P{n}.md').write_text(''.join(out), encoding='utf-8', newline='\n')
    print(f'items {len(items)} · individual {len(per)} (exception handlers {len(exh)}, non-yes callees {len(nyc)}) · '
          f'take the handler answer {len(items) - len(per)} · parts {len(parts)} '
          + ' '.join(str(sum(len(g) for _, g in p)) for p in parts))


if __name__ == '__main__':
    main()
