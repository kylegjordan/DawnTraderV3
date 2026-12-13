import csv, collections
warm = set(r['trade_id'] for r in csv.DictReader(open('warm_exit.csv', encoding='utf-8')) if r['pnl_pct'] != '')
fs = dict(l.strip().split(',', 1) for l in open('file_state.csv', encoding='utf-8') if l.strip())
c = collections.Counter(); ct = collections.Counter(); seen = set()
for r in csv.DictReader(open('rows_map.csv', encoding='utf-8')):
    tid = r['tid']; f = fs.get(tid, 'absent')
    if r['closed'] == 'f':
        lab = 'open'
    elif f == 'np':
        lab = 'file'
    elif r['hot'] == 't':
        lab = 'hot'
    elif tid in warm:
        lab = 'WARM_ONLY'
    elif f == 'never_filled':
        lab = 'never_filled'
    else:
        lab = 'unavailable'
    oc = 'breakeven' if r['oc'] == 'admitted_breakeven' else 'rr'
    c[(r['asset_class'], oc, lab)] += 1
    if tid not in seen:
        seen.add(tid); ct[(r['asset_class'], lab)] += 1
for k in sorted(c): print('rows', k, c[k])
for k in sorted(ct): print('trades', k, ct[k])
# warm-only by evaluated month
m = collections.Counter()
for r in csv.DictReader(open('rows_map.csv', encoding='utf-8')):
    tid = r['tid']; f = fs.get(tid, 'absent')
    if r['closed'] != 'f' and f != 'np' and r['hot'] != 't' and tid in warm:
        m[(r['asset_class'], r['evaluated_at'][:7])] += 1
print('warm-only by month', dict(m))
