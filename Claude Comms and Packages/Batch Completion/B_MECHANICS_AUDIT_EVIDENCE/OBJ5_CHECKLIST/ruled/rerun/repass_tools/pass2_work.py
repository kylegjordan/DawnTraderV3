"""Pass-2 class N worklist (Langston 1585539380389347391 R4): P arms with a durable first sink (classn_cand2.tsv) plus P arms in any
non-first position (classn_cand3.tsv). Groups by handler (+ callee for E1 rows); per group, the distinct P-arm text and SINK text.
usage: python -I pass2_work.py <rerun dir> <cand2.tsv> <cand3.tsv> <out.md>"""
import sys, csv, re, collections, os
RR, C2, C3, OUT = sys.argv[1:5]
P_ARM = re.compile(r'(?:^LANDS: |\| |; |/ )(P(?: \(E\d\))?:.*?)(?= \| (?:[TPSR])(?: \(E\d\))?:|; (?:[TPSR])(?: \(E\d\))?:| / (?:[TPSR])(?: \(E\d\))?:|$)')
groups = collections.OrderedDict(); n = 0; skipped = collections.Counter()
for src, path in (('durable-first', C2), ('non-first P', C3)):
    for r in csv.DictReader(open(path, encoding='utf-8'), delimiter='\t'):
        if r['handler'].endswith('active-execution-engine.ts:8803'): skipped['aee:8803 unreachable'] += 1; continue
        L = open(os.path.join(RR, r['file']), encoding='utf-8').read().split('\n')[int(r['line']) - 1]
        lands = L.split(' · SINK:')[0] if L.startswith('LANDS:') else ''
        if r['anchor'] == 'HANDLER ROW':
            lines = open(os.path.join(RR, r['file']), encoding='utf-8').read().split('\n'); i = int(r['line']) - 1
            lands = next(lines[k] for k in range(i, i - 4, -1) if lines[k].startswith('LANDS:')); sink = L[5:].strip()
        else:
            sink = L.split(' · SINK:')[1].split(' · R6:')[0].strip() if ' · SINK:' in L else ''
        parms = [m.group(1) for m in P_ARM.finditer(lands)]
        key = r['handler']; g = groups.setdefault(key, collections.OrderedDict())
        k2 = (' || '.join(p[:400] for p in parms) or lands[:400], sink[:500])
        g.setdefault(k2, []).append(f"{r['col']} {r['file']}:{r['line']}" + (' (handler row)' if r['anchor'] == 'HANDLER ROW' else ''))
        n += 1
with open(OUT, 'w', encoding='utf-8', newline='\n') as o:
    o.write(f'# Pass-2 class N worklist: {n} cells/rows in {len(groups)} handler groups; skipped {dict(skipped)}\n\n')
    for gi, (h, g) in enumerate(groups.items(), 1):
        o.write(f'## G{gi:02d} · {h} · {sum(len(v) for v in g.values())} cells\n')
        for (p, s), locs in g.items():
            o.write(f'- P ARM: {p}\n  SINK: {s}\n  AT ({len(locs)}): {", ".join(locs[:4])}{" ..." if len(locs) > 4 else ""}\n')
        o.write('\n')
print(n, 'cells', len(groups), 'groups', dict(skipped))
