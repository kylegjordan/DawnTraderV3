import sys
import re, json, sys, collections
sys.stdout.reconfigure(encoding="utf-8")
S = sys.argv[1]
L = open(S + '/draft.md', encoding='utf-8').read().split('\n')
start = next(i for i, l in enumerate(L) if l.startswith('## UNCONFIRMED'))
rows = []
for i in range(start + 1, len(L)):
    l = L[i]
    if l.startswith('## '):
        break
    if l.startswith('| ') and not l.startswith('| item') and not l.startswith('|---'):
        cells = [c.strip() for c in l.strip().strip('|').split('|')]
        rows.append((i + 1, cells))
print('rows', len(rows), 'first line', rows[0][0], 'last', rows[-1][0])
PFX = 'pruned only because the issue body contains a status word — '
cls = collections.Counter(); reasons = collections.Counter()
out = []
for ln, c in rows:
    item, owner, why = c[0], c[1], c[-1]
    num = re.findall(r'#(\d{2,4})\b', item)
    if why.startswith(PFX):
        suf = why[len(PFX):]
        k = 'status-cell' if suf.startswith('own status cell') else ('word-match' if suf.startswith('issue body records') else 'prefix-other:' + suf[:40])
    else:
        k = 'other'
    cls[k] += 1; reasons[why[:90]] += 1
    out.append(dict(line=ln, item=item, owner=owner, why=why, cls=k, issue=num[0] if num else None))
print(cls)
print('distinct reasons', len(reasons))
for r, n in reasons.most_common():
    print(n, r)
print('prefix rows', sum(1 for o in out if o['why'].startswith(PFX)))
print('no issue number:', [(o['line'], o['item'][:50]) for o in out if not o['issue']])
print('other rows:'); [print(' ', o['line'], o['item'][:60], '|', o['why'][:120]) for o in out if o['cls'] == 'other']
print('status-cell rows:'); [print(' ', o['line'], o['item'][:60]) for o in out if o['cls'] == 'status-cell']
json.dump(out, open(S + '/table88.json', 'w'), indent=1)
