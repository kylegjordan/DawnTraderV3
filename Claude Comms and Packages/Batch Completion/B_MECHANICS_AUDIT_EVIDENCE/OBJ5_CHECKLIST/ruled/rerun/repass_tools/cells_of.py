"""List the cells (file, line, arm, SINK, R6) under given handlers. usage: python -I cells_of.py <rerun dir> <handler> [<handler>...]"""
import sys, re, csv, os, collections
RR = sys.argv[1]; H = set(sys.argv[2:])
out = collections.Counter(); rows = []
for cls in ('R1', 'R2'):
    items = {(r['chunk'], r['anchor'], int(r['item'])): r for r in csv.DictReader(open(f'{RR}/{cls}_ITEMS.tsv', encoding='utf-8'), delimiter='\t')}
    for f in sorted(os.listdir(RR)):
        if not re.match(rf'{cls}_PERITEM_P\d_FILLED\.md$', f): continue
        key = None
        for i, line in enumerate(open(os.path.join(RR, f), encoding='utf-8').read().split('\n')):
            m = re.match(r'^### (C0\d) (.+) · item (\d+)$', line)
            if m: key = (m.group(1), m.group(2), int(m.group(3))); continue
            if key and line.startswith('LANDS:'):
                it = items[key]
                if it['handler'] in H:
                    call = it['call']; arm = ''
                    if it['handler'].endswith('active-execution-engine.ts:9161') and call.startswith('server/services/active-execution-engine.ts:'):
                        arm = 'R' if int(call.rsplit(':', 1)[1]) < 9092 else 'P'
                    sink = re.search(r' · SINK: (.*?)(?: · R6: |$)', line); r6 = re.search(r' · R6: (.*?)(?: · EXCEPTION|$)', line)
                    rows.append((f, i + 1, it['handler'].rsplit('/', 1)[1], arm, sink.group(1) if sink else '?', r6.group(1) if r6 else '?'))
                key = None
c = collections.Counter((r[2], r[3], r[4]) for r in rows)
for k, v in sorted(c.items(), key=lambda x: -x[1]): print(v, k[0], k[1] or '-', '|', k[2][:260])
print('cells', len(rows))
