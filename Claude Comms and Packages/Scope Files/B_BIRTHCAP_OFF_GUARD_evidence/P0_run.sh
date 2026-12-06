#!/bin/sh
# Runs the P0 sequence inside the 22:48:20-23:08:20Z OFF window of 2026-12-06.
O=/root/ic_p0/out.jsonl
export PYTHONDONTWRITEBYTECODE=1 TOKEN_WATCH_ROOT=/var/lib/token-watch
at() { while [ "$(date -u +%H:%M:%S)" \< "$1" ]; do sleep 1; done; }
at 22:50:00; python3 /root/ic_p0/ic_p0.py usage $O </dev/null
at 22:53:00; python3 /root/ic_p0/ic_p0.py usage $O </dev/null
at 22:53:30; python3 /root/ic_p0/ic_p0.py list  $O </dev/null
at 22:56:30; python3 /root/ic_p0/ic_p0.py usage $O </dev/null
at 22:59:30; python3 /root/ic_p0/ic_p0.py usage $O </dev/null
at 23:02:30; python3 /root/ic_p0/ic_p0.py usage $O </dev/null
at 23:05:30; python3 /root/ic_p0/ic_p0.py usage $O </dev/null
echo DONE >> /root/ic_p0/done
