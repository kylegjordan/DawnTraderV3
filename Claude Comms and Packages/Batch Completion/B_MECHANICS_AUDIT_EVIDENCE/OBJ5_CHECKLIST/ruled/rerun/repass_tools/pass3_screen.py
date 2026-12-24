"""Pass 3 (Langston 1585546943885615205 R1): P-first cells whose sink is neither decision nor durable, so no earlier selector reached them
(classn_cand.py needs 'decision', classn_cand2.py needs 'durable', classn_cand3.py needs a non-first P arm).
Mechanical screen BEFORE any reader: read each cited terminus line's TEXT at the pin. A return, a console.* call, or an argument line of a
call inside a catch means the containment claim is unestablished (the terminus is not where the value stops). Otherwise PLAUSIBLE.
usage: python -I pass3_screen.py <rerun dir> <pin dir> <out.tsv> <out.md>"""
import re, sys, glob, os, collections
RR, PIN, OT, OM = sys.argv[1:5]
os.chdir(RR)
recs = []
def first_arm_sink(sink):
    return re.split(r' ; | \| ', sink)[0]
for col in ('R1', 'R2'):
    for f in sorted(glob.glob(f'{col}_PERITEM_P*_FILLED.md')):
        handler = item = None
        for n, l in enumerate(open(f, encoding='utf-8').read().split('\n'), 1):
            if l.startswith('## '): handler = l[3:].strip(); continue
            m = re.match(r'^### (C0\d) (.+) · item (\d+)$', l)
            if m: item = (m.group(2), m.group(3)); continue
            if l.startswith('LANDS:') and item and ' · SINK:' in l:
                lands = l.split(' · SINK:')[0]; sink = l.split(' · SINK:')[1].split(' · R6')[0]
                if re.match(r'^LANDS: P\b', lands) and 'decision' not in sink and 'durable' not in sink and 'class N mark' not in sink:
                    recs.append((col, f, n, handler, item[0], item[1], lands, sink))
    f = f'{col}_HANDLERS_FILLED.md'; cur = None; lands = ''
    for n, l in enumerate(open(f, encoding='utf-8').read().split('\n'), 1):
        if l.startswith('## '): cur = l[3:].strip(); lands = ''; continue
        if l.startswith('LANDS:'): lands = l
        if l.startswith('SINK:') and cur and re.match(r'^LANDS: P\b', lands):
            sink = l[5:].split(' · R6')[0]
            if 'decision' not in sink and 'durable' not in sink and 'class N mark' not in sink:
                recs.append((col, f, n, cur, 'HANDLER ROW', '', lands, sink))
src = {}
def line_at(path, ln):
    if path not in src:
        p = os.path.join(PIN, path)
        src[path] = open(p, encoding='utf-8').read().split('\n') if os.path.exists(p) else None
    L = src[path]
    return None if L is None or ln > len(L) else L[ln - 1]
def in_catch(path, ln):
    L = src.get(path)
    if not L: return False
    depth = 0
    for k in range(ln - 1, max(0, ln - 80), -1):
        t = L[k - 1]
        depth += t.count('}') - t.count('{')
        if depth < 0 and re.search(r'\bcatch\b', t): return True
        if depth < 0: depth = 0 if not re.search(r'\bcatch\b', t) else depth
    return False
def screen(sink):
    a = first_arm_sink(sink)
    m = re.search(r'terminates at ((?:server|shared)/[\w/.\-]+\.ts):(\d+)', a)
    if not m: return ('NO-TERMINUS', '', '', a)
    path, ln = m.group(1), int(m.group(2)); t = line_at(path, ln)
    if t is None: return ('UNREADABLE', path, ln, a)
    s = t.strip(); why = ''
    if re.match(r'return\b', s): why = 'return'
    elif re.search(r'\bconsole\.\w+\(', s): why = 'console call'
    elif re.search(r'[,(\[{]\s*$', s) and in_catch(path, ln): why = 'argument line inside a catch'
    return ('UNESTABLISHED' if why else 'PLAUSIBLE', path, ln, s[:140] + ('  <' + why + '>' if why else ''))
groups = collections.OrderedDict()
for r in recs:
    key = (r[0], r[3], first_arm_sink(r[7])[:300])
    groups.setdefault(key, []).append(r)
rows = []; c = collections.Counter(); cg = collections.Counter()
for key, rs in groups.items():
    v, path, ln, txt = screen(rs[0][7]); cg[v] += 1; c[v] += len(rs)
    rows.append((v, key[0], key[1], len(rs), f'{path}:{ln}' if path else '', txt, key[2], '; '.join(f'{r[1]}:{r[2]}' for r in rs[:6])))
with open(OT, 'w', encoding='utf-8', newline='\n') as o:
    o.write('verdict\tcol\thandler\tcells\tterminus\tterminus_text\tfirst_arm_sink\tat\n')
    for r in rows: o.write('\t'.join(map(str, r)).replace('\n', ' ') + '\n')
with open(OM, 'w', encoding='utf-8', newline='\n') as o:
    o.write(f'# Pass 3 mechanical screen (Langston 1585546943885615205 R1)\n\nrecords {len(recs)} · groups (col, handler, first-arm sink) {len(groups)} · '
            f'handlers {len({(k[0], k[1]) for k in groups})}\n\ncells by verdict {dict(c)} · groups by verdict {dict(cg)}\n\n'
            'UNESTABLISHED = the cited terminus line is a return, a console call, or an argument line inside a catch: the containment claim is not shown; '
            'goes to a reader. PLAUSIBLE = the screen does not flag it; NOT a verdict that it is contained.\n\n')
    for r in rows:
        if r[0] != 'PLAUSIBLE': o.write(f'- **{r[0]}** {r[1]} `{r[2]}` ({r[3]} cells) terminus {r[4]}: `{r[5]}`\n')
print(len(recs), len(groups), dict(c), dict(cg))
