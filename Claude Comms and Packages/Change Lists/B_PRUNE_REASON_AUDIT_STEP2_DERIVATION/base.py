import sys, json, collections
sys.stdout.reconfigure(encoding="utf-8")
S = sys.argv[1]; D = sys.argv[2] if len(sys.argv) > 2 else S
J = lambda d, f: json.load(open(d + '/' + f, encoding='utf-8'))
items = J(S, 'items_v3.json'); dec = J(D, 'decisions.json')
def kind(i):
    w = i.get('why', '')
    return 'status-cell' if w.startswith('own status cell') else ('word-match' if w.startswith('issue body records') else 'other:' + w[:30])
pr = [i for i in items if i['bucket'] == 'PRUNE']
c = collections.Counter(); tot = collections.Counter(); und = collections.Counter()
for i in pr:
    k = kind(i)
    if i['key'] in dec:
        tot[k] += 1
        c[(k, dec[i['key']][0].split(':')[0], dec[i['key']][2])] += 1
    else:
        und[k] += 1
print('decided by kind', dict(tot)); print('undecided by kind', dict(und))
for k, n in sorted(c.items()): print(n, k)
for k in tot:
    p = sum(n for (kk, b, f), n in c.items() if kk == k and b == 'PRUNE')
    pnv = sum(n for (kk, b, f), n in c.items() if kk == k and b == 'PRUNE' and f != 'verify')
    print(k, 'decided', tot[k], 'stayed PRUNE', p, 'of which not verify-flagged', pnv)
