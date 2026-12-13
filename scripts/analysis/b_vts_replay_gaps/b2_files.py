import json, os, sys, collections
D = '/home/deploy/dawntrader/logs/virtual_trades'
st = {}
npv = {}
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
        s = 'np' if t.get('netProfit') is not None else ('never_filled' if t.get('neverFilled') else 'noresult')
        for v in (t.get('id'), t.get('originalTradeId'), (t.get('signal') or {}).get('id')):
            if v and (st.get(v) != 'np'):
                st[v] = s
                if s == 'np':
                    npv[v] = t.get('netProfit')
sys.stderr.write('files=%d ids=%d oldest=%s\n' % (nf, len(st), min(x for x in os.listdir(D) if x.endswith('.json'))))
for line in sys.stdin:
    tid = line.strip()
    if tid:
        print('%s,%s,%s' % (tid, st.get(tid, 'absent'), npv.get(tid, '')))
