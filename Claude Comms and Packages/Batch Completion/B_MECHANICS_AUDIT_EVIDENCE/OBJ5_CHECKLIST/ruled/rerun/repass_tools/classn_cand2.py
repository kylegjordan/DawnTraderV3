# Class N candidates (Langston 1585522800947626026 item 4): cells where a P arm's first SINK is durable (second pass, Langston 1585539380389347391 R4).
# usage: python -I classn_cand.py <rerun dir> <out.tsv>
import re, sys, glob, os, collections
os.chdir(sys.argv[1])
rows = []
def short(s): return (s.replace('server/services/active-execution-engine.ts', 'aee').replace('server/services/signal-orchestrator.ts', 'so')
                       .replace('server/services/', '').replace('server/core/', 'core/').replace('server/asset_classes/xstock_spot/', 'xs/'))
for col in ('R1', 'R2'):
    for f in sorted(glob.glob(f'{col}_PERITEM_P*_FILLED.md')):
        handler = item = callee = None
        for n, l in enumerate(open(f, encoding='utf-8').read().split('\n'), 1):
            if l.startswith('## '): handler = l[3:].strip(); continue
            m = re.match(r'^### (C0\d) (.+) · item (\d+)$', l)
            if m: item = (m.group(2), m.group(3)); callee = None; continue
            if l.startswith('call:'): callee = l; continue
            if l.startswith('LANDS:') and item:
                lands = l.split(' · SINK:')[0]
                sink = l.split(' · SINK:')[1].split(' · R6:')[0] if ' · SINK:' in l else ''
                letters = re.findall(r'(?:^LANDS: |\| |; |/ )([TPSR])(?: \(E\d\))?:', lands)
                if re.match(r'^LANDS: P\b', lands) and 'durable' in sink and 'decision' not in sink and 'class N mark' not in sink:
                    e1 = 'yes' if callee and re.search(r'callee .*?: no: catches its own', callee) else ''
                    rows.append((col, f, n, handler, item[0], item[1], e1, short(sink.strip())[:160]))
    for f in [f'{col}_HANDLERS_FILLED.md']:
        cur = None; lands = ''
        for n, l in enumerate(open(f, encoding='utf-8').read().split('\n'), 1):
            if l.startswith('## '): cur = l[3:].strip(); lands = ''; continue
            if l.startswith('LANDS:'): lands = l
            if l.startswith('SINK:') and cur and re.match(r'^LANDS: P\b', lands) and 'durable' in l and 'decision' not in l and '|' not in lands:
                rows.append((col, f, n, cur, 'HANDLER ROW', '', '', short(l[5:].strip())[:160]))
with open(sys.argv[2], 'w', encoding='utf-8', newline='\n') as o:
    o.write('col\tfile\tline\thandler\tanchor\titem\tE1\tsink\n')
    for r in rows: o.write('\t'.join(map(str, r)) + '\n')
c = collections.Counter((r[0], r[4] == 'HANDLER ROW', r[6]) for r in rows)
print(len(rows), dict(c))
print('distinct handlers', len({(r[0], r[3]) for r in rows}))
