#!/bin/sh
# B-TOKEN-WATCH-FOLLOWUP-MEMORY Step 9 F-2 (Langston 1578645161603498095): reviewer-readable mirror
# of the root-only storesplit carrier output + the R-2 tier pairing. Copies only; reads nothing else.
set -eu
D=/srv/token-watch-review/followup-memory-storesplit
install -d -m 0755 "$D"
install -m 0644 /root/ic_storesplit/split.jsonl "$D/split.jsonl"
install -m 0644 /root/ic_storesplit.py "$D/ic_storesplit.py"
sha256sum /root/ic_storesplit.py > "$D/ic_storesplit.py.sha256"
chmod 0644 "$D/ic_storesplit.py.sha256"
now=$(date -u +%FT%TZ); d=$(date -u +%F)
printf '{"read_at":"%s","tier_last_run":%s}\n' "$now" "$(cat /var/lib/token-watch/state/tier_last_run.json)" >> "$D/tier_reads.jsonl"
chmod 0644 "$D/tier_reads.jsonl"
journalctl -u token-watch-followup.service --since "$d 00:00" --no-pager -o short-iso-precise | grep 'follow-up tail' > "$D/followup_tail.$d.log" || true
chmod 0644 "$D/followup_tail.$d.log"
# Durable unit<->invocation map for today's carrier rows (R-1: an endpoint names its unit).
: > "$D/units.$d.txt"
for u in ic-storesplit ic-storesplit-retake; do
  journalctl -u "$u.service" --since "$d 00:00" -o export --no-pager | grep -a '^_SYSTEMD_INVOCATION_ID=' | sort -u | sed "s/^_SYSTEMD_INVOCATION_ID=/$u /" >> "$D/units.$d.txt" || true
done
chmod 0644 "$D/units.$d.txt"
