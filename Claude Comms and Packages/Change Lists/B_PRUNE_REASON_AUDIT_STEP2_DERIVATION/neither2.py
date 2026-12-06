import sys, json, re
sys.stdout.reconfigure(encoding="utf-8")
S = sys.argv[1]
uc = json.load(open(S + '/uc_recomputed.json', encoding='utf-8'))
t88 = json.load(open(S + '/table88.json', encoding='utf-8'))
W = open(S + '/working_9d.md', encoding='utf-8').read().split('\n')
def sec(title):
    i = next(n for n, l in enumerate(W) if l.startswith('## ' + title))
    j = next((n for n in range(i + 1, len(W)) if W[n].startswith('## ')), len(W))
    return '\n'.join(W[i:j])
A = sec('In a session task list'); B = sec('An OPEN issue with NO plan row')
lanes = ''.join(open(S + '/' + f, encoding='utf-8').read() for f in ('lane_CC_A.md', 'lane_CC-INFRA.md', 'lane_CC_C.md'))
def has(nums, names, txt):
    return any(re.search(r'#%s\b' % n, txt) for n in nums) or any(n and re.search(re.escape(n), txt) for n in names)
pops = {'pin74': [(u['issues'] or [], [u['key']] if not u['key'].startswith('#') else []) for u in uc],
        'r8table88': [([r['issue']] if r['issue'] else [], [re.sub(r'\*\*(.+?)\*\*.*', r'\1', r['item'])] if not r['issue'] else []) for r in t88]}
for p, L in pops.items():
    nA = sum(1 for n, m in L if not has(n, m, A) and not has(n, m, B))
    inA = sum(1 for n, m in L if has(n, m, A)); inB = sum(1 for n, m in L if has(n, m, B))
    nl = sum(1 for n, m in L if not has(n, m, lanes))
    print(p, len(L), 'in taskonly', inA, 'in open-unhomed', inB, 'in neither working section', nA, '| in no lane reply', nl)
