# B-XSTOCK-SCAN-STALLS B3 (b') threshold input, design B r2 §10 / change list §3c. Read-only; runs on staging:
#   ssh root@188.245.193.8 'nice -n 19 python3 - <first day YYYY-MM-DD>' < scripts/analysis/alert-store-burst-baseline.py
# Reads the WHOLE live alerts file (never a tail). Measured 2026-12-28 before B3 deploys: no archive file exists and the
# live file holds every row (12,838,919 B, 6,744 ids). After B3 compacts, rows move to the archive: extend this to read it.
# (b') threshold input: visible-axis alert writes per minute in each weekday's US-open hour [14:30, 15:30)Z.
# Visible axis (Langston's 13:28Z method): each created_at = 1 write; each DISTINCT fired_at instant = 1 write (fireDue
# promotes all due rows in one write); acknowledged_at = 1 write unless it equals resolved_at (a never-acked resolve
# stamps both from one now); resolved_at = 1 write. Re-surface, metadata merges and no-op holds stamp nothing and are
# NOT counted, so this UNDER-counts the timing file's `landed`. Last row per id wins (the file is append-or-rewrite).
import collections, datetime, json, socket, sys

since = sys.argv[1]  # first day, YYYY-MM-DD
rows = {}
for line in open('/var/log/dawntrader/system-alerts.jsonl', encoding='utf-8', errors='replace'):
    try:
        r = json.loads(line)
    except ValueError:
        continue
    if r.get('id'):
        rows[r['id']] = r
events = []
fired = set()
for r in rows.values():
    for f in ('created_at', 'resolved_at'):
        if r.get(f):
            events.append(r[f])
    if r.get('acknowledged_at') and r.get('acknowledged_at') != r.get('resolved_at'):
        events.append(r['acknowledged_at'])
    if r.get('fired_at'):
        fired.add(r['fired_at'])
events += list(fired)
per_day = collections.defaultdict(lambda: collections.Counter())
for t in events:
    d, hm = t[:10], t[11:16]
    if d >= since and '14:30' <= hm < '15:30':
        per_day[d][hm] += 1
day = datetime.date.fromisoformat(since)
peaks = []
while day.isoformat() <= max(per_day) if per_day else False:
    if day.weekday() < 5:
        c = per_day.get(day.isoformat(), collections.Counter())
        top = c.most_common(1)[0] if c else ('-', 0)
        peaks.append(top[1])
        print('DAY %s total=%d minutes_with_writes=%d peak_minute=%s peak=%d' % (day, sum(c.values()), len(c), top[0], top[1]))
    day += datetime.timedelta(days=1)
s = sorted(peaks)
med = s[(len(s) - 1) // 2] if s else None
print('PEAKS n=%d sorted=%s median(lower)=%s' % (len(s), s, med))
print('COUNT | host=%s ids=%d events=%d' % (socket.gethostname(), len(rows), len(events)))
