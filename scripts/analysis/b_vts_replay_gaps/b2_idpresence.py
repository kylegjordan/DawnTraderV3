import json, os, collections
# Presence of each identity key on CLOSED (result or never-filled) trade-file records, per asset class.
D = '/home/deploy/dawntrader/logs/virtual_trades'
c = collections.Counter()
nf = 0
for f in sorted(os.listdir(D)):
    if not f.endswith('.json') or '.bak' in f:
        continue
    try:
        arr = json.load(open(os.path.join(D, f)))
    except Exception:
        continue
    nf += 1
    for t in arr:
        if t.get('mtTwin'):
            continue
        closed = t.get('netProfit') is not None or bool(t.get('neverFilled'))
        if not closed:
            continue
        sig = (t.get('signal') or {})
        ac = t.get('assetClass') or sig.get('assetClass') or 'unknown'
        c[(ac, 'closed')] += 1
        c[(ac, 'has_id')] += 1 if t.get('id') else 0
        c[(ac, 'has_signal_id')] += 1 if sig.get('id') else 0
        c[(ac, 'has_originalTradeId')] += 1 if t.get('originalTradeId') else 0
        c[(ac, 'id_eq_signal_id')] += 1 if (t.get('id') and t.get('id') == sig.get('id')) else 0
print('files', nf)
for k in sorted(c):
    print(k[0], k[1], c[k])
