import sys, json, re, collections
sys.stdout.reconfigure(encoding="utf-8")
S = sys.argv[1]
J = lambda f: json.load(open(S + '/' + f, encoding='utf-8'))
items = J('items_v3.json'); dec = J('decisions.json'); man = J('manual_extra.json'); t88 = J('table88.json'); uc = J('uc_recomputed.json')
def norm(s): return re.sub(r'[^a-z0-9#.]+', ' ', s.lower()).strip()
def tname(item):
    m = re.match(r'\*\*(.+?)\*\*', item); return m.group(1) if m else item
tab = {}
for r in t88:
    tab.setdefault(norm(tname(r['item'])), []).append(r)
rec = {}
for u in uc:
    rec.setdefault(norm(u['name']), []).append(u)
for m in man:
    if m.get('bucket') == 'UNCONFIRMED': rec.setdefault(norm(m['name']), []).append(dict(key=m['key'], name=m['name'], src='manual'))
only_tab = [k for k in tab if k not in rec]
only_rec = [k for k in rec if k not in tab]
print('table names', len(tab), 'recomputed names', len(rec), 'common', len(set(tab) & set(rec)))
print('ONLY IN TABLE (%d):' % len(only_tab))
for k in only_tab:
    for r in tab[k]: print('  ', r['line'], r['item'][:70], '|', r['cls'], '|', r['why'][:80])
print('ONLY IN RECOMPUTE (%d):' % len(only_rec))
for k in only_rec:
    for u in rec[k]: print('  ', u['key'], u['name'][:60], u['src'])
# for table-only rows, find the item key by issue number and show its current bucket/decision
byiss = collections.defaultdict(list)
for i in items:
    for n in i.get('issues') or []: byiss[n].append(i)
print('TABLE-ONLY rows resolved by issue number at the pinned JSON:')
for k in only_tab:
    for r in tab[k]:
        if r['issue']:
            for i in byiss.get(r['issue'], []):
                print('  ', r['line'], '#' + r['issue'], '->', i['key'], 'bucket', i['bucket'], 'dec', dec.get(i['key']))
