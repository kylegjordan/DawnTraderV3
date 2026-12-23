"""Diff a compiler walk against the reader/settled files of one chunk, both ways.
usage: walkdiff.py <walk.json> <chunk dir> <T#>
walk -> readers: every distinct non-test caller ref in the walk tree of a site, and whether the
same id's row (in reader A, reader B or SETTLED) cites that line (":<line>" present in the row,
and the file's basename, or a range covering the line, somewhere in that row).
readers -> walk: per site, the walk's stops (NO REFERENCES, ANONYMOUS, TOP LEVEL, ...), so a
reader path the walk cannot see is listed for a by-hand look.
A matching line number in the same row is a lead, not proof the reader meant that line."""
import json, re, sys, os
walk, D, T = sys.argv[1], sys.argv[2], sys.argv[3]
W = json.load(open(walk, encoding='utf-8'))
rows = {}
for name in ('READER_A', 'READER_B', 'SETTLED'):
    p = os.path.join(D, f'OBJ4_{T}_{name}.md')
    for l in open(p, encoding='utf-8'):
        m = re.match(r'^\| ((?:U|K|A)\d+) \|', l)
        if m:
            rows.setdefault(m.group(1), []).append(l)

def walk_refs(node, out, stops):
    for c in node.get('callers', []):
        if c.get('test'):
            continue
        out.append((c['ref'], c.get('text', '')[:90], c.get('stop', '')))
        if 'stop' in c:
            stops.append(c['stop'].split(':')[0])
        up = c.get('up')
        if up:
            if 'stop' in up:
                stops.append(up['stop'].split(':')[0] + ' (' + up.get('fn', '') + ')')
            walk_refs(up, out, stops)

def cited(ref, text):
    path, line = ref.rsplit(':', 1)
    base = os.path.basename(path)
    line = int(line)
    if f':{line}' in text and (base in text or base.replace('.ts', '') in text):
        if re.search(r':%d(?!\d)' % line, text):
            return 'line'
    for a, b in re.findall(r':(\d+)-(\d+)', text):
        if int(a) <= line <= int(b) and base in text:
            return 'range'
    return None

# Short forms the chunk files define in their own text (T4-T8; each definition grepped from the files).
ABBR = {'AEE': 'active-execution-engine.ts', 'AES': 'active-engine-service.ts', 'CRON': 'cron-occurrence-runner.ts',
        'SA': 'system-alerts.ts', 'SO': 'signal-orchestrator.ts', 'TEC': 'trailing-exit-controller.ts',
        'TE': 'tec-evaluator.ts', 'UL': 'universe-loader.ts', 'VTS': 'vts-runner.ts', 'XOC': 'xstock-ohlc-cache.ts'}
def expand(t):
    return re.sub(r'\b(AEE|AES|CRON|SA|SO|TEC|TE|UL|VTS|XOC):(?=\d)', lambda m: ABBR[m.group(1)] + ':', t)

tot = cit = 0
for r in W['results']:
    rid = r['id']
    text = expand(' '.join(rows.get(rid, [])))
    w = r.get('walk') or {}
    out, stops = [], []
    if 'stop' in w:
        stops.append(w['stop'].split(':')[0])
    walk_refs(w, out, stops)
    seen = {}
    for ref, t, s in out:
        seen.setdefault(ref, (t, s))
    unc = [(ref, t) for ref, (t, s) in seen.items() if not cited(ref, text)]
    tot += len(seen); cit += len(seen) - len(unc)
    print(f'{rid} {r["site"]} fn={w.get("fn")} refs={len(seen)} uncited={len(unc)} stops={sorted(set(stops))}')
    for ref, t in unc:
        print(f'    UNCITED {ref}  {t}')
print(f'TOTAL distinct non-test caller refs {tot}, cited {cit}, uncited {tot - cit}')
