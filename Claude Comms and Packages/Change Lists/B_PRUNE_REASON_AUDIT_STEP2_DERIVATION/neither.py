import sys, json, re, collections
sys.stdout.reconfigure(encoding="utf-8")
S = sys.argv[1]; r = sys.argv[2]
uc = json.load(open(S + '/uc_recomputed.json', encoding='utf-8'))
stl = open(S + f'/stl_{r}.md', encoding='utf-8').read(); pls = open(S + f'/pls_{r}.md', encoding='utf-8').read()
def hit(u, txt):
    for n in u['issues'] or []:
        if re.search(r'#%s\b' % n, txt): return True
    k = u['key']; nm = u['name']
    for t in (k, nm):
        if t and not t.startswith('#') and len(t) > 4 and re.search(re.escape(t.split(' ')[0]), txt): return True
    return False
c = collections.Counter(); neither = []
for u in uc:
    a, b = hit(u, stl), hit(u, pls)
    c[(a, b)] += 1
    if not a and not b: neither.append(u['key'])
print(r, 'population', len(uc), {('plan' if a else '-') + '/' + ('afterlive' if b else '-'): n for (a, b), n in c.items()})
print(' neither', len(neither))
# control: #947 key
k947 = [u for u in uc if '947' in (u['issues'] or [])]
print(' control #947 in population:', [u['key'] for u in k947], 'hit plan', [hit(u, stl) for u in k947], 'hit pls', [hit(u, pls) for u in k947])
json.dump(neither, open(S + f'/neither_{r}.json', 'w'), indent=1)
