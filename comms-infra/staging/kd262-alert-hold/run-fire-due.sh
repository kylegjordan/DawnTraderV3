#!/bin/bash
# KD-262 holiday alert hold: ExecStart of system-alerts-dispatcher.service while the hold is installed
# (drop-in kd262-alert-hold.conf). Outside every hold window, or on ANY fault, it runs the dispatcher
# exactly as the unit always has. The failure direction is always "alarms deliver", never "hidden".
# Design: Claude Comms and Packages/Langston Design Asks/KD262_HOLIDAY_ALERT_HOLD_r1.md
set -u
LIB="${KD262_LIB:-/usr/local/lib/kd262-alert-hold}"
if [ -n "${KD262_ORIG:-}" ]; then read -r -a ORIG <<< "$KD262_ORIG"; else ORIG=(/usr/bin/npm run system-alerts -- fire-due); fi
ts() { date -u +%Y-%m-%dT%H:%M:%SZ; }

active="$(/usr/bin/python3 -I "$LIB/relay.py" --active-now)" || active=""
if [ -z "$active" ]; then
  echo "[kd262] $(ts) no hold window active: dispatcher runs unchanged"
  exec "${ORIG[@]}"
fi

portdir="$(mktemp -d)" || { echo "[kd262] $(ts) mktemp failed: dispatcher runs unchanged"; exec "${ORIG[@]}"; }
/usr/bin/python3 -I "$LIB/relay.py" --serve "$portdir/port" &
rpid=$!
for _ in $(seq 1 100); do [ -s "$portdir/port" ] && break; kill -0 "$rpid" 2>/dev/null || break; sleep 0.1; done
read -r port token < "$portdir/port" 2>/dev/null; rm -rf "$portdir"
if ! [[ "${port:-}" =~ ^[0-9]+$ ]] || ! [[ "${token:-}" =~ ^[0-9a-f]{32}$ ]] || ! kill -0 "$rpid" 2>/dev/null; then
  kill "$rpid" 2>/dev/null
  echo "[kd262] $(ts) relay did not start: dispatcher runs unchanged, nothing held"
  exec "${ORIG[@]}"
fi
echo "[kd262] $(ts) hold window(s) active: $active (relay pid $rpid)"
start=$SECONDS
ALERTS_DISCORD_WEBHOOK_URL="http://127.0.0.1:$port/kd262/$token" "${ORIG[@]}"
rc=$?
took=$((SECONDS - start))
trip_after="${KD262_TRIP_AFTER_S:-300}"; trip_after="${trip_after%.*}"
trip_file="${KD262_TRIP:-/var/log/dawntrader/kd262-alert-hold.tripped}"
if [ "$took" -gt "$trip_after" ] && [ ! -e "$trip_file" ]; then
  echo "{\"tripped_at\": \"$(ts)\", \"reason\": \"tick took ${took} s\"}" > "$trip_file" \
    || echo "[kd262] $(ts) WARNING: could not write the trip file $trip_file"
fi
[ -e "$trip_file" ] && echo "[kd262] $(ts) TRIPPED: hold is off for the rest of the holiday (tick took ${took} s; $trip_file)"
if ! kill -0 "$rpid" 2>/dev/null; then
  echo "[kd262] $(ts) WARNING: the relay exited during this tick; posts after that point were not delivered and will re-surface"
fi
kill "$rpid" 2>/dev/null; wait "$rpid" 2>/dev/null
echo "[kd262] $(ts) dispatcher exit $rc after ${took} s"
exit "$rc"
