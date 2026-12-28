#!/bin/bash
# KD-183 section 7.4: pre-clear the open xStock VTS no-decision rail rows before the 09:45 ET flip (Langston 1587160247078748324).
# Run by hand by CC-C on the drill day, starting 13:30Z. Resolves (never acks) every open alert whose dedupe_key starts
# `no-trigger-vts-` and names a `vts_xstock_spot_` trade, through the CLI (out of the app process). No resolve starts after
# 14:08:00Z. Writes /root/kd183/preclear_<DAY>.ok only if a whole-file re-read at the end finds 0 such rows open and the time
# is before 14:10:00Z; launch_hold.sh takes no lock without that file. Log: /root/kd183/preclear_<DAY>.log.
DAY="${1:-$(date -u +%F)}"; L=/root/kd183/preclear_$DAY.log; OK=/root/kd183/preclear_$DAY.ok; rm -f "$OK"
STOP=$(date -u -d "$DAY 14:08:00" +%s); END=$(date -u -d "$DAY 14:10:00" +%s)
EV="KD183-PRECLEAR section-7.4: hand-resolved before the 09:45 ET paging run; vts-no-trigger-streak.ts:43-44 restarts the page latch at that run, so a trade still undecided re-pages on a fresh row 10 min in (vts-runner.ts:233)"
list() { python3 - <<'PY'
import json
rows = {}
for l in open("/var/log/dawntrader/system-alerts.jsonl"):
    l = l.strip()
    if l: r = json.loads(l); rows[r["id"]] = r
for r in rows.values():
    k = r.get("dedupe_key") or ""
    if r.get("state") != "resolved" and k.startswith("no-trigger-vts-") and "vts_xstock_spot_" in k: print(r["id"])
PY
}
IDS=$(list); echo "PRECLEAR start $(date -u +%T) day=$DAY open=$(echo -n "$IDS" | grep -c .)" > "$L"
for id in $IDS; do
  [ "$(date -u +%s)" -ge "$STOP" ] && { echo "STOP: 14:08:00Z reached, remaining rows left open" >> "$L"; break; }
  ( cd /home/deploy/dawntrader && su deploy -c "npm run -s system-alerts -- resolve $id --by cc-c --evidence '$EV'" ) >> "$L" 2>&1 || echo "FAILED $id" >> "$L"
done
LEFT=$(list | grep -c .); NOW=$(date -u +%s); echo "PRECLEAR end $(date -u +%T) open_after=$LEFT" >> "$L"
if [ "$LEFT" = 0 ] && [ "$NOW" -lt "$END" ]; then echo "$(date -u +%FT%TZ) open_after=0" > "$OK"; echo "OK written" >> "$L"; else echo "NOT OK: no lock will be taken" >> "$L"; fi
