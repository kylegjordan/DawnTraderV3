"""Langston 1585546943885615205 R2 amendments: drop aee:2443 from the force-close cell text; the identity is the try-path return aee:2438-2440.
usage: python -I fc_amend.py <rerun dir> [--apply]"""
import sys, os, re
RR = sys.argv[1]; APPLY = '--apply' in sys.argv
A = 'server/services/active-execution-engine.ts'
OLD = (f'the catch at {A}:2441 returns success and committed true with the close reason ({A}:2447-2448), the value the try returns after a clean commit, '
       f'so the post-commit error is visible only in the log {A}:2443; non-error producers {A}:2438-2439 (the clean committed return).')
NEW = (f'the catch path returns success and committed true with the close reason ({A}:2447-2449), identical to the try-path return {A}:2438-2440 after a clean commit; '
       f'non-error producers {A}:2438-2440 (the clean committed return). Amended per Langston 1585546943885615205 R2.')
n = 0; out = {}
for f in sorted(os.listdir(RR)):
    if not re.match(r'R[12]_(HANDLERS|PERITEM_P\d)_FILLED\.md$', f): continue
    s = open(os.path.join(RR, f), encoding='utf-8').read(); c = s.count(OLD)
    if c: n += c; out[f] = s.replace(OLD, NEW)
for f, s in out.items():
    for l in s.split('\n'):
        if NEW in l:
            sink = (l.split(' · SINK:')[1] if ' · SINK:' in l else l).split(' · R6')[0]
            assert ':2443' not in sink, f  # the R6 log field may keep aee:2443: that is where the error is visible
assert n == 111, n
print('occurrences', n, 'APPLIED' if APPLY else 'DRY RUN')
if APPLY:
    for f, s in out.items(): open(os.path.join(RR, f), 'w', encoding='utf-8', newline='\n').write(s)
