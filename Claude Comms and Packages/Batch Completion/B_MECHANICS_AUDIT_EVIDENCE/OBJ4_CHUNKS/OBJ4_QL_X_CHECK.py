"""B-MECHANICS-AUDIT OBJ-4 Q-L: re-runnable check of the X rows in the two Q-L reader files.

Usage (from OBJ4_CHUNKS):  python OBJ4_QL_X_CHECK.py <pin checkout>  > OBJ4_QL_X_CHECK_OUT.txt

Input: OBJ4_QL_READER_1.md and OBJ4_QL_READER_2.md, every table row whose class cell is X.
For each row the "why" cell is scanned left to right. A file token (name.ts or path/name.ts, with an
optional :line) sets the current file. A catch token (":N" preceded by the word "catch", or ".catch :N")
is resolved against the current file. A bare file name that matches more than one tracked file resolves
to the one under server/ when exactly one does (this is the fix for the routes.ts misattribution in the
first, unsaved run).

Predicate, per cited catch, at the pin:
  CATCH  the cited line contains the token "catch"
  NOTHROW  no "throw" token in the catch body (from the cited line to the first line at or left of its
           indent that starts with "}"), comment lines and // tails removed
  A catch passing both is PASS. Anything else is FLAG and is read by hand; the hand dispositions are in
  OBJ4_QL_SCORE.md and are not decided here.
Per row: PASS if every cited catch passes; FLAG if any fails; NOCITE if the row cites no catch line
(those rows defer to sibling rows by text; see OBJ4_QL_SCORE.md).
Script files on the path (under server/scripts/ or scripts/): the whole file is also scanned for a
process.exit or exitCode token, because a catch that sets a non-zero exit does not absorb under the T4
causation convention (Langston 1586379978906402951).

Cannot see: a catch not cited in the reader's text; a rethrow through a called function inside the catch
body; a returned rejected promise; the reader's choice of which catch ends the path. It checks the cited
catches, not the paths.
"""
import os, re, subprocess, sys

PIN = sys.argv[1]
FILES = subprocess.run(['git', '-C', PIN, 'ls-files'], capture_output=True, text=True, check=True).stdout.split()

def resolve(name):
    if name in FILES:
        return name
    c = [f for f in FILES if f.endswith('/' + name)]
    if len(c) == 1:
        return c[0]
    s = [f for f in c if f.startswith('server/')]
    if len(s) == 1:
        return s[0]
    return None

def lines(p):
    return open(os.path.join(PIN, p), encoding='utf-8', errors='replace').read().split('\n')

def strip_comment(x):
    t = x.strip()
    if t.startswith('//') or t.startswith('*') or t.startswith('/*'):
        return ''
    return re.sub(r'//.*$', '', x)

def check_catch(p, ln):
    L = lines(p)
    if ln < 1 or ln > len(L):
        return 'FLAG', 'line out of range'
    head = L[ln - 1]
    if 'catch' not in head:
        return 'FLAG', 'no catch on line: ' + head.strip()[:70]
    ind = len(head) - len(head.lstrip())
    body = [head]
    for x in L[ln:ln + 60]:
        body.append(x)
        if x.strip().startswith('}') and (len(x) - len(x.lstrip())) <= ind:
            break
    if any(re.search(r'\bthrow\b', strip_comment(x)) for x in body):
        return 'FLAG', 'throw in catch body'
    return 'PASS', ''

TOK = re.compile(r'([\w./-]+\.(?:ts|mjs|js))(?::(\d+))?|(\.?catch)\s*\(?\s*(?:at\s*)?(?:~)?:(\d+)')

rows = []
for fn in ('OBJ4_QL_READER_1.md', 'OBJ4_QL_READER_2.md'):
    for l in open(fn, encoding='utf-8'):
        if not re.match(r'^\| \d+ \|', l):
            continue
        f = [x.strip() for x in l.split(' | ')]
        if len(f) < 6 or f[3] != 'X':
            continue
        n, rid, ref, why = f[0][2:].strip(), f[1], f[2], f[5]
        cur = resolve(ref.split(':')[0])
        cites, scripts = [], set()
        for m in TOK.finditer(why):
            if m.group(1):
                r = resolve(m.group(1))
                if r:
                    cur = r
                    if '/scripts/' in '/' + r:
                        scripts.add(r)
            elif m.group(4) and cur:
                cites.append((cur, int(m.group(4))))
        if cur and '/scripts/' in '/' + cur:
            scripts.add(cur)
        res = [(p, ln) + check_catch(p, ln) for p, ln in cites]
        exits = {s: bool(re.search(r'process\.exit|exitCode', '\n'.join(lines(s)))) for s in scripts}
        verdict = 'NOCITE' if not res else ('PASS' if all(r[2] == 'PASS' for r in res) else 'FLAG')
        rows.append((fn, n, rid, ref, verdict, res, exits))

print('# OBJ4_QL_X_CHECK at pin', subprocess.run(['git', '-C', PIN, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip())
from collections import Counter
print('# X rows', len(rows), 'by verdict', dict(Counter(r[4] for r in rows)), 'by row id', dict(Counter(r[2] for r in rows)))
print('# cited catches', sum(len(r[5]) for r in rows), 'flagged catches', sum(1 for r in rows for c in r[5] if c[2] != 'PASS'))
print('# script files on X paths', sorted({s for r in rows for s in r[6]}), 'with process.exit/exitCode token:', sorted({s for r in rows for s, e in r[6].items() if e}))
for fn, n, rid, ref, verdict, res, exits in rows:
    print(f'{n}\t{rid}\t{ref}\t{verdict}\t' + '; '.join(f'{p}:{ln} {v}{(" (" + w + ")") if w else ""}' for p, ln, v, w in res))
