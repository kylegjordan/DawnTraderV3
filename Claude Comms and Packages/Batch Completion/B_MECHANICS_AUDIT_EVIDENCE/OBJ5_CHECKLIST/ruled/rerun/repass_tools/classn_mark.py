"""Class N becomes a MARK, not a sink value (Langston 1585539380389347391, withdrawing 1585522800947626026 item 4).
Every cell classn_pass.py re-wrote goes back to its traced SINK (the old text, exactly), followed by the class-N mark carrying
the R4 enumeration of non-error producers. Asserted per line: the restored text is present at the same line of the pre-pass
tree (git object, passed as a directory of copies), and the mark's producer list is non-empty.
usage: python -I classn_mark.py <rerun dir> <classn_pass.py> <pre-pass copies dir> [--apply]"""
import sys, re, os, collections
RR, PASS, PRE = sys.argv[1:4]; APPLY = '--apply' in sys.argv
src = open(PASS, encoding='utf-8').read()
ns = {}; exec(src[:src.index('items = {}')], ns)   # the MAP and TAG definitions only
MAP, TAG = ns['MAP'], ns['TAG']
SEG = re.compile(r'contained \(terminates at (.+?): (.+?); R4: the failure is conflated with the non-error outcome, whose producers are (.+?); rule 24 outcome 2, by design, not a finding\)')
def mark(new):
    segs = SEG.findall(new); assert segs, new[:120]
    body = ' | '.join(f'{why} at {term}; non-error producers {prod}' for term, why, prod in segs)
    for term, why, prod in segs: assert prod.strip(), new[:120]
    return (f' [class N mark: the value at its first reader is identical to a non-error outcome. R4: {body}. Rule 24 outcome 2, '
            f'by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]')
pairs = sorted({(o.strip(), n.strip()) for g in MAP for o, n in MAP[g]}, key=lambda p: -len(p[1]))   # stripped: some groups carry a leading space
done = collections.Counter(); bad = []
for f in sorted(os.listdir(RR)):
    if not re.match(r'R[12]_(HANDLERS|PERITEM_P\d)_FILLED\.md$', f): continue
    L = open(os.path.join(RR, f), encoding='utf-8').read().split('\n')
    pre = open(os.path.join(PRE, f), encoding='utf-8').read().split('\n')
    ch = False
    for i, l in enumerate(L):
        if TAG not in l: continue
        hit = [(o, n) for o, n in pairs if (n + TAG) in l]
        assert hit, (f, i + 1)
        nlen = len(hit[0][1]); hit = [h for h in hit if len(h[1]) == nlen]   # the longest new text; several old texts can share it
        ok = sorted([h for h in hit if h[0].strip() in pre[i]], key=lambda h: -len(h[0]))
        if not ok: bad.append((f, i + 1)); continue
        o, n = ok[0]; assert l.count(n + TAG) == 1, (f, i + 1)
        L[i] = l.replace(n + TAG, o + mark(n)); ch = True; done[f] += 1
    if ch and APPLY: open(os.path.join(RR, f), 'w', encoding='utf-8', newline='\n').write('\n'.join(L))
assert not bad, bad
print(dict(done)); print('restored + marked', sum(done.values())); print('APPLIED' if APPLY else 'DRY RUN')
