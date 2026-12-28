# OBJ-5 per-handler consistency census (Langston 1585522800947626026 item 3, conditions 1-6).
# For every handler named in a ruling text, every per-item cell under it must carry each file:line token of the
# handler row's SINK and R6 (normalised token sets, form-blind), unless the cell is excluded with a stated reason.
# usage: python -I census.py <rerun dir> <ruling_texts.jsonl> [--list]
import re, sys, os, json, collections
RR = sys.argv[1] if len(sys.argv) > 2 else None; RT = sys.argv[2] if len(sys.argv) > 2 else None; LIST = '--list' in sys.argv
ABBR = {'aee': 'server/services/active-execution-engine.ts', 'so': 'server/services/signal-orchestrator.ts',
        'apm': 'server/services/active-portfolio-manager.ts', 'tec': 'server/services/trailing-exit-controller.ts',
        'dlb': 'server/services/daily-loss-budget.ts'}
# Condition 6: declared exclusions (provenance, never edited): raw reader outputs and held-back fills.
EXCLUDED_FILES = ['REPASS_R2_PART*_RAW.md', 'REPASS_C_PART*_FILLED.md (raw R1 re-pass answers; copied into R1_PERITEM_P*_FILLED.md by repass_tools/writeC*.py)',
                  'REPASS_B_HANDLERS_FILLED.md (raw re-pass B; copied into R1_HANDLERS_FILLED.md)', '*_ITEMDRAW_FILL_KEY.md', 'R2_KDRAW_ORIGINAL_FILL.md',
                  '*_COLUMN_KEY.md / R1_WIDEN_COLUMN_UZ.md (scoring snapshots)', '*_SECOND_READER.md / *_READER_FILLED.md (check readers)']
CITE = re.compile(r'((?:server|shared|client|scripts)/[\w./-]+\.(?:ts|mjs|js)|\b(?:aee|so|apm|tec|dlb)\b)?:(\d+)(?:-(\d+))?')

def tokens(text):
    """file:line tokens, form-blind: a range a-b expands to every line; a slash list :a/b/c adds each; a bare :N inherits
    the last file named in the same field. Returned as (file, line, line) singletons so set comparison is per line."""
    out = set(); last = None
    for m in re.finditer(r'((?:[\w.-]+/)*[\w-]+(?:\.[\w-]+)*\.(?:ts|mjs|js)|\b(?:aee|so|apm|tec|dlb)\b)?:(\d+)((?:-\d+)|(?:/\d+)+)?', text):
        f, a, tail = m.group(1), int(m.group(2)), m.group(3) or ''
        if f: f = os.path.basename(ABBR.get(f, f)); last = f  # form-blind: a bare filename equals its full path (limit: two files sharing a basename compare equal)
        else: f = last
        if f is None: continue
        lines = {a}
        if tail.startswith('-'):
            b = int(tail[1:])
            if b >= a and b - a <= 60: lines = set(range(a, b + 1))
        elif tail.startswith('/'):
            lines |= {int(x) for x in tail[1:].split('/')}
        for ln in lines: out.add((f, ln, ln))
    return out

def covered(tok, toks):
    return tok in toks

def fields(line):
    d = {}
    for part in re.split(r' · (?=(?:LANDS|SINK|R6|EXCEPTION):?\s)', line):
        m = re.match(r'^(LANDS|SINK|R6|EXCEPTION):?\s(.*)$', part.strip(), re.S)
        if m: d[m.group(1)] = m.group(2)
    return d

def handler_rows(col):
    rows = {}; cur = None
    for l in open(os.path.join(RR, f'{col}_HANDLERS_FILLED.md'), encoding='utf-8').read().split('\n'):
        if l.startswith('## '): cur = l[3:].strip(); rows[cur] = {}; continue
        m = re.match(r'^(LANDS|SINK|R6|EXCEPTION):\s(.*)$', l)
        if cur and m: rows[cur][m.group(1)] = m.group(2)
    return rows

def peritem(col):
    import glob
    cells = []
    for f in sorted(glob.glob(os.path.join(RR, f'{col}_PERITEM_P*_FILLED.md'))):
        h = item = call = None
        for n, l in enumerate(open(f, encoding='utf-8').read().split('\n'), 1):
            if l.startswith('## '): h = l[3:].strip(); continue
            m = re.match(r'^### (C0\d) (.+) · item (\d+)$', l)
            if m: item = (m.group(2), m.group(3)); call = None; continue
            if l.startswith('call:'): call = l; continue
            if l.startswith('LANDS:') and h and item:
                cells.append(dict(col=col, file=os.path.basename(f), line=n, handler=h, item=item, call=call or '', **fields(l)))
    return cells

def scope(rows):
    """Condition 4: handlers named in the ruling texts (catch file:line, or boundary function name), not pass tags."""
    texts = [json.loads(l)['text'] for l in open(RT, encoding='utf-8')]
    named = set()
    for h in rows:
        m = re.match(r'^catch (\S+):(\d+)$', h)
        if m:
            f, ln = m.group(1), m.group(2)
            short = [k for k, v in ABBR.items() if v == f]
            pats = [re.escape(os.path.basename(f)) + r':' + ln] + [r'\b' + s + r':' + ln + r'\b' for s in short]
            if any(re.search(p, t) for p in pats for t in texts): named.add(h)
            continue
        m = re.match(r'^boundary (\S+) @', h)
        if m and any(re.search(r'\b' + re.escape(m.group(1).split('.')[-1]) + r'\b', t) for t in texts): named.add(h)
    return named

def run():
    report = collections.Counter(); flags = []
    for col in ('R1', 'R2'):
        rows = handler_rows(col); named = scope(rows); cells = peritem(col)
        report[f'{col} handler rows'] = len(rows); report[f'{col} handlers in ruling scope'] = len(named)
        conf = sum(1 for h in named if re.search(r'confirmed at the pin|blind confirmation|re-pass, Langston|per Langston', ' '.join(rows[h].values())))
        report[f'{col} scoped rows carrying a confirmation or ruling stamp'] = conf
        for c in cells:
            if c['handler'] not in named: continue
            report[f'{col} cells in scope'] += 1
            # Excluded with reason: the callee catches its own throws, so this call never reaches the handler.
            if re.search(r'callee .*?: no: catches its own', c['call']):
                report[f'{col} excluded (E1: the handler is not reached)'] += 1; continue
            row = rows[c['handler']]
            for fld in ('SINK', 'R6'):
                want = tokens(row.get(fld, '')); have = tokens(c.get(fld, ''))
                miss = sorted(t for t in want if not covered(t, have))
                if miss:
                    flags.append((col, c['file'], c['line'], c['handler'], fld, miss))
                    report[f'{col} {fld} cells missing a handler-row token'] += 1
    return report, flags

if __name__ == '__main__':
    print('EXCLUDED (declared, condition 6):'); [print('  -', e) for e in EXCLUDED_FILES]
    rep, flags = run()
    for k, v in rep.items(): print(f'{k}: {v}')
    by = collections.Counter((f[0], f[3], f[4], tuple(f'{os.path.basename(t[0])}:{t[1]}' + (f'-{t[2]}' if t[2] != t[1] else '') for t in f[5])) for f in flags)
    print('flag groups:', len(by))
    for (col, h, fld, miss), n in by.most_common():
        print(f'  {n:4d} {col} {fld} {h.replace("server/services/", "")[:70]} missing {", ".join(miss)[:120]}')
    if LIST:
        for f in flags: print('\t'.join(map(str, f[:5])))

# ---- Layer 2 (anchor integrity across handlers): a landing signature is the R6 token set of an in-scope handler row
# with 3+ tokens. Any R6 field anywhere in the same column (cell or handler row) that carries all but one of a signature's
# tokens is quoting that landing, and must carry the whole signature or be listed in SIG_EXEMPT with a reason.
SIG_EXEMPT = {}   # (col, file, line) -> reason; filled only after a hand read at the pin

def layer2(root=None):
    global RR
    if root: RR = root
    out = []
    for col in ('R1', 'R2'):
        rows = handler_rows(col); named = scope(rows)
        sigs = {h: tokens(rows[h].get('R6', '')) for h in named}
        sigs = {h: s for h, s in sigs.items() if len(s) >= 3}
        fields_ = [(f"{col}_HANDLERS_FILLED.md", None, h, r.get('R6', '')) for h, r in rows.items()]
        fields_ += [(c['file'], c['line'], c['handler'], c.get('R6', '')) for c in peritem(col)]
        for h, s in sigs.items():
            for f, n, hh, r6 in fields_:
                have = tokens(r6); hit = [t for t in s if covered(t, have)]
                if len(hit) >= len(s) - 1 and len(hit) < len(s):
                    key = (col, f, n)
                    if key in SIG_EXEMPT: continue
                    out.append((col, f, n, hh, h, sorted(t for t in s if not covered(t, have))))
    return out
