import json, collections
# F0: state of the pool keys (whole alert file, merged by id, last row wins).
rows = {}
for line in open('/var/log/dawntrader/system-alerts.jsonl', encoding='utf-8', errors='replace'):
    try:
        e = json.loads(line)
    except Exception:
        continue
    if 'id' in e:
        rows.setdefault(e['id'], {}).update(e)
n = 0
for r in rows.values():
    k = str(r.get('dedupe_key') or r.get('dedupeKey') or '')
    if k.startswith('db-pool-acquire-timeout:dawntrader_main') or k.startswith('db-pool-wait:dawntrader_main') or r.get('id', '').startswith('ba2d0ddd'):
        n += 1
        print(r.get('id'), k, r.get('state'), 'ack', r.get('acknowledged_at'), 'fired', r.get('fired_at'), 'trig', r.get('triggers_at'))
print('COUNT pool-key rows', n, 'of', len(rows), 'ids')
