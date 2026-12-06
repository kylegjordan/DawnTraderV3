import sys, json, re, collections
sys.stdout.reconfigure(encoding="utf-8")
S = sys.argv[1]
J = lambda f: json.load(open(S + '/' + f, encoding='utf-8'))
items = J('items_v3.json'); dec = J('decisions.json'); man = J('manual_extra.json')
t88 = J('table88.json')
# recompute draft.final()
uc = []
for i in items:
    d = dec.get(i['key'])
    if d:
        b, why, fl = d[0], d[1], d[2]; src = 'decision'
    elif i['bucket'] == 'PRUNE':
        b, why, fl = 'UNCONFIRMED', i.get('why', ''), 'verify'; src = 'auto-prune'
    else:
        b, why, fl, src = i['bucket'], i.get('why', ''), '', 'bucket'
    if b == 'UNCONFIRMED':
        uc.append(dict(key=i['key'], name=i.get('name') or i['key'], issues=i.get('issues') or [], src=src, why=why,
                       raw_bucket=i['bucket'], raw_why=i.get('why', ''), body_states=i.get('body_states'), phases=i.get('phases'),
                       status_text=(i.get('status_text') or '')[:200], sources=i.get('sources')))
mu = [m for m in man if m.get('bucket') == 'UNCONFIRMED']
print('recomputed UNCONFIRMED from items:', len(uc), ' manual UNCONFIRMED:', len(mu), ' table rows:', len(t88))
print('by src', collections.Counter(u['src'] for u in uc))
print('by raw why', collections.Counter(u['raw_why'][:60] for u in uc))
# keys behind the decided-UNCONFIRMED rows
for u in uc:
    if u['src'] == 'decision':
        print('  decided-UC', u['key'], '|', u['why'][:100])
# PRUNE bucket overall vs decided PRUNE
pr = [i for i in items if i['bucket'] == 'PRUNE']
dp = collections.Counter((dec[i['key']][0], dec[i['key']][2]) for i in pr if i['key'] in dec)
print('raw PRUNE', len(pr), ' of which decided:', sum(dp.values()), dict(dp), ' undecided:', sum(1 for i in pr if i['key'] not in dec))
print('raw PRUNE by why', collections.Counter(i.get('why', '')[:60] for i in pr))
verify_keys = [k for k, v in dec.items() if v[2] == 'verify']
print('decisions with verify flag:', len(verify_keys), collections.Counter(dec[k][0] for k in verify_keys))
print('  ', verify_keys)
json.dump(uc, open(S + '/uc_recomputed.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
