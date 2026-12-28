"""#686 r23 F7 (R1, Langston 1585620580672077986): the post-restart VTS no-trigger read.

Run as root on staging, from a file, 35 minutes or more after the F6 restart:
    scp r1_vts_alarm_read.py root@188.245.193.8:/root/r1_vts_alarm_read.py
    ssh root@188.245.193.8 'python3 /root/r1_vts_alarm_read.py <F6 restart instant, e.g. 2026-12-25T09:20:00Z>'

Reads the WHOLE alert file (never a tail, #980), merges rows by id, and keeps every id whose dedupe key starts with
'no-trigger-vts-' (RAIL_KEY_PREFIX, server/core/trading/vts-rail.ts:29 at cb572666b) and whose FIRST record's
triggers_at is at or after the restart. State is NOT filtered: 39.1 % of past rows cleared inside 35 minutes, so an
active-only read would be empty for two in five by construction (Langston's R1 condition).

Class comes from the trade id inside the key, because the family carries no asset class in its metadata and the
symbol alone does not tell (STRK/USD appears with xStock trade ids):
  '-vts_xstock_spot_'                  -> xstock  (registerOpenVtsTrade, vts-runner.ts:5163)
  '-vts_crypto_spot_' or '-vts_<B>_<Q>_' -> crypto (vts-runner.ts:2383, or :5163 with assetClass crypto_spot)
  no '-vts_' in the key                -> unclassified (none since 2026-10-16); reported, never dropped
A misread can only raise a false crypto alarm, never hide one.

Prints the count line per class, every crypto and unclassified row, and the trip file's presence. The last line is a
COUNT line naming the host; a run without it did not happen. Expected on Dec 25: crypto 0, unclassified 0, trip absent.
Positive control (run before the slot, or with a past instant): '<instant a week ago>' must print crypto > 0.
"""
import json
import os
import socket
import sys
from datetime import datetime, timezone

ALERTS = '/var/log/dawntrader/system-alerts.jsonl'
TRIP = '/var/log/dawntrader/kd262-alert-hold.tripped'
PREFIX = 'no-trigger-vts-'


def ts(s):
    return datetime.fromisoformat(s.replace('Z', '+00:00'))


def main():
    if len(sys.argv) != 2:
        print('usage: r1_vts_alarm_read.py <F6 restart instant, ISO-8601 Z>')
        sys.exit(2)
    since = ts(sys.argv[1])
    first, last, bad = {}, {}, 0
    with open(ALERTS, encoding='utf-8') as fh:
        for line in fh:
            try:
                r = json.loads(line)
            except ValueError:
                bad += 1
                continue
# Reads the top-level dedupe_key only. ~496 rows in the file carry their key in metadata instead; none of the
# no-trigger-vts- family did at 2026-12-24 12:01Z (Langston 1585629520352907297, with a positive control).
# If that changes, a metadata-only family row would be missed here.
            if not str(r.get('dedupe_key') or '').startswith(PREFIX):
                continue
            first.setdefault(r['id'], r)
            last[r['id']] = r
    rows = {'crypto': [], 'xstock': [], 'unclassified': []}
    for i, r in first.items():
        t = r.get('triggers_at') or r.get('created_at')
        if not t or ts(t) < since:
            continue
        k = r['dedupe_key']
        cls = 'xstock' if '-vts_xstock_spot_' in k else ('crypto' if '-vts_' in k else 'unclassified')
        rows[cls].append((t, i, k, last[i].get('state')))
    print(f'since {since.isoformat()} · family {PREFIX} · all states · ids in family {len(first)} · unparsable lines {bad}')
    for cls in ('crypto', 'unclassified', 'xstock'):
        print(f'{cls}: {len(rows[cls])}')
        if cls != 'xstock':
            for t, i, k, st in sorted(rows[cls]):
                print(f'  {t} {i} {st} {k}')
    print(f'trip file {TRIP}: {"PRESENT" if os.path.exists(TRIP) else "absent"}')
    print(f'COUNT host={socket.gethostname()} read_at={datetime.now(timezone.utc).isoformat()} '
          f'crypto={len(rows["crypto"])} unclassified={len(rows["unclassified"])} xstock={len(rows["xstock"])}')


main()
