#!/bin/bash
# KD-183 section 7.7, Langston 1587206971352682527 item 2: the standing record `vts-quiet-xstock_spot` read at HOLD END.
# preclear.sh records it once, before 14:10Z (a snapshot); members join on the rail's own cadence, so that figure does not
# bound the hold. launch_hold.sh runs this after hold.sql returns and appends the line to preclear_DAY.ok and hold.out.
# Usage: standing.sh <SINCE ISO, e.g. 2027-01-04T14:44:50Z>. ALERTS env overrides the file (tests only).
# Prints: open state, id, created, live_members (member_* keys with a non-null value; keys are nulled on departure, never
# deleted, vts-rail-reporting.ts:211 write, :236/:294/:308 null, so a key count is NOT an occupancy), joined_since (live
# members whose joinedAtMs >= SINCE), and rows_touched_since (rows of this key created or resolved at or after SINCE).
# LIMIT: a member that joined and left inside the window is a null tombstone at read time and is invisible here.
# Reads the live file only, last row per id; there is no alert archive on staging before the B3 freeze repair deploys.
python3 - "${1:?SINCE required}" "${ALERTS:-/var/log/dawntrader/system-alerts.jsonl}" <<'PY'
import json, sys
from datetime import datetime
since, path = sys.argv[1], sys.argv[2]
sms = datetime.fromisoformat(since.replace("Z", "+00:00")).timestamp() * 1000
rows = {}
for l in open(path, encoding="utf-8", errors="replace"):
    l = l.strip()
    if l:
        r = json.loads(l); rows[r["id"]] = r
key = [r for r in rows.values() if r.get("dedupe_key") == "vts-quiet-xstock_spot"]
def ms(t):
    return datetime.fromisoformat(t.replace("Z", "+00:00")).timestamp() * 1000 if t else None
touched = sum(1 for r in key if (ms(r.get("created_at")) or 0) >= sms or (ms(r.get("resolved_at")) or 0) >= sms)
op = [r for r in key if r.get("state") != "resolved"]
out = []
if not op: out.append("standing_record_open=0")
for r in op:
    live = [v for k, v in (r.get("metadata") or {}).items() if k.startswith("member_") and v]
    j = sum(1 for v in live if isinstance(v, dict) and isinstance(v.get("joinedAtMs"), (int, float)) and v["joinedAtMs"] >= sms)
    out.append(f"standing_record_open=1 id={r['id']} created={r.get('created_at')} live_members={len(live)} joined_since={j}")
out.append(f"rows_touched_since={touched} since={since}")
print(" ".join(out))
PY
