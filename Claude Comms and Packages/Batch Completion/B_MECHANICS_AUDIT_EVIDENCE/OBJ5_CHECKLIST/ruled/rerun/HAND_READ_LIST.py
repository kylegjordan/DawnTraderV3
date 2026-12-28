"""Classify every per-cell `not reached` clause by the mechanism its cited line shows at the pin (Langston
1585702570410770566). Trial instrument, run from the rerun folder: python nr_mech.py <pin> > out
Classes, first match wins:
  terminator      the cited statement starts with return/throw/continue/break
  own-line        the cited line is the read's own line and carries ?, &&, || or ??
  head-contains   the cited line heads a construct (if/else/for/while/switch/case/default/catch/try) and the read
                  lies inside the block it opens: every non-blank line after it up to the read is indented deeper
  call-stated     the cited statement holds a call and the clause or ARM says it throws/rejects
  head-outside    the cited line heads a construct but the read is not inside its block
  other
"""
import re, sys, glob, importlib.util
from pathlib import Path
from collections import Counter, defaultdict
spec = importlib.util.spec_from_file_location('pc', 'path_check.py'); pc = importlib.util.module_from_spec(spec); spec.loader.exec_module(pc)
pc.PIN = Path(sys.argv[1])
HEAD = re.compile(r'\s*(?:\}\s*)?(?:else\s+)?(if|else|for|while|switch|case|default|catch|try|do)\b')
TERM = re.compile(r'\s*(?:\}\s*)?(return|throw|continue|break)\b')
HR = []; res = Counter(); ex = defaultdict(list); unres = 0
for p in sorted(glob.glob('PATH_CARDS_C0*_FILLED.md')):
    card = None
    for ln, l in enumerate(Path(p).read_text(encoding='utf-8').splitlines(), 1):
        if l.startswith('## '):
            card = l.split()[1]; continue
        m = pc.RD.match(l)
        if not m: continue
        r, arr, arm = m.group(1), m.group(2), m.group(3)
        rlm = re.match(r'\s*-\s+[AB]\d+\s+([\w./-]+\.\w+:\d+)\s', l)
        pcm = re.search(r'\[per-cell: (.*)\]', arr)
        if not (pcm and rlm): continue
        readloc = rlm.group(1); rline = int(readloc.rsplit(':', 1)[1])
        for cl in pcm.group(1).split(' · '):
            km = re.match(r'([\w/]+(?: \([^)]*\))?):\s*(.*)', cl)
            if not km: continue
            body = re.sub(r'^fill state \([a-z]\):\s*', '', km.group(2))
            if not body.startswith('not reached'): continue
            m2 = re.search(r'([\w./-]+\.\w+:\d+)|(?<![\w.)\]])(:\d+)\b', body[len('not reached'):])
            if not m2: res['no location'] += 1; continue
            loc = m2.group(1) or (readloc.rsplit(':', 1)[0] + m2.group(2))
            f, src = pc.source(loc)
            if src is None: unres += 1; res['unresolved'] += 1; ex['unresolved'].append((card, r, loc)); continue
            n = int(loc.rsplit(':', 1)[1]); line = src[n - 1] if 0 < n <= len(src) else ''
            same = pc.norm(loc) == pc.norm(readloc)
            if TERM.match(line): k = 'terminator'
            elif same and re.search(r'\?|&&|\|\|', line): k = 'own-line'
            elif HEAD.match(line):
                inside = pc.norm(loc).rsplit(':', 1)[0] == pc.norm(readloc).rsplit(':', 1)[0] and n < rline and all(
                    (not src[j].strip()) or pc._ind(src[j]) > pc._ind(line) for j in range(n, rline - 1))
                if inside: k = 'head-contains'
                else:
                    d0 = pc._ind(line); armlines = [line]
                    for j in range(n, min(n + 60, len(src))):
                        if src[j].strip() and pc._ind(src[j]) <= d0: break
                        armlines.append(src[j])
                    one = line.split('//')[0]
                    if re.search(r'\b(return|throw|continue|break)\b', one) or any(TERM.match(a) and pc._ind(a) == d0 + (pc._ind(armlines[1]) - d0 if len(armlines) > 1 else 2) for a in armlines[1:]):
                        k = 'guard-arm-terminates'
                    else: k = 'head-outside'
            elif pc.CALL.search(line) and re.search(r'throw|reject', body + ' ' + arm): k = 'call-stated'
            else: k = 'other'
            res[k] += 1; ex[k].append((card, r, km.group(1), loc, line.strip()[:70]))
            if k in ('head-outside', 'other'): HR.append((k, p, ln, card, r, km.group(1), loc, readloc, cl))
def norm_same(a, b):
    return pc.norm(a).rsplit(':', 1)[0] == pc.norm(b).rsplit(':', 1)[0]
print('per-cell not-reached clauses by mechanism, census rules at the cards as they stand:', dict(res), 'total', sum(res.values()))
print(f'hand-read list: {len(HR)} (head-outside {sum(1 for h in HR if h[0]=="head-outside")}, other {sum(1 for h in HR if h[0]=="other")})')
for k, p, ln, card, r, key, loc, readloc, cl in HR:
    pc.CROSSED.clear()
    fn = None
    f, src = pc.source(readloc)
    if src is not None:
        fn = pc.enclosing_fn(src, int(readloc.rsplit(':', 1)[1]))
    try:
        mk, pb = pc.nr_mech(loc, readloc, 'throws' if re.search(r'throw|reject', cl) else '', fn if isinstance(fn, str) else None)
    except Exception as e:
        mk, pb = 'ERR', repr(e)
    _, s2 = pc.source(loc); n = int(loc.rsplit(':', 1)[1])
    _, s3 = pc.source(readloc); m = int(readloc.rsplit(':', 1)[1])
    arms = ''
    if mk == 'not-entered' and s2 is not None and norm_same(loc, readloc):
        kk = n - 1; d = pc._ind(s2[kk]); end = pc._construct_end(s2, kk)
        heads = [kk] + [q for q in range(kk + 1, end) if s2[q].strip() and pc._ind(s2[q]) == d and re.match(r'\s*\}?\s*(else|catch|finally)\b', s2[q])]
        at = max(h for h in heads if h < m - 1) if any(h < m - 1 for h in heads) else None
        arms = (f'  ARM: the read is in arm {heads.index(at) + 1} of {len(heads)} (opened at :{at + 1}: {s2[at].strip()[:70]})'
                if at is not None else '  ARM: ?')
        if '?' in s2[kk] and not pc.HEAD_RE.match(s2[kk]): arms = '  ARM: ternary, the read is in an arm of the expression at the cut'
    print(f'\n[{k}] {card} {r} {key}  {p}:{ln}\n  clause: {cl[:300]}\n  cut  {loc}: {(s2[n-1].strip() if s2 else "?")[:150]}\n  read {readloc}: {(s3[m-1].strip() if s3 else "?")[:150]}\n  nr_mech: {mk} {pb!r} crossed={pc.CROSSED}' + ('\n' + arms if arms else ''))
