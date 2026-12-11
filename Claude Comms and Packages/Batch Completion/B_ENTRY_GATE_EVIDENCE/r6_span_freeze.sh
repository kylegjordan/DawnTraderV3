#!/bin/bash
# B-ENTRY-GATE r6 span freeze (Langston ruling 1580742568461734043, 2026-12-11, disposition (1) of f054bf64).
# Keeps a read-only copy of every app log archive that covers the first r6 span
# (Dec 8 21:00Z -> Dec 15 08:00Z), because logrotate deletes an archive at 7 days
# (/etc/dawntrader/logrotate-app.conf, out.log stanza `maxage 7`) and the read is
# Dec 15 12:00Z (verdict carrier 7170a7d9).
# It protects BYTES, not emission: a restart still drops the in-progress hour from
# the in-memory tally, so the Dec 15 read must still name restarts inside the span.
# Installed at /var/lib/dawntrader-frozen/b-entry-gate-r6/freeze.sh, run hourly by
# /etc/cron.d/b-entry-gate-r6-freeze; idempotent; retires itself after Dec 17.
# Only .log.gz archives are copied: under delaycompress the newest rotation stays
# .log for one cycle and is picked up once it is compressed.
set -u
D=/var/lib/dawntrader-frozen/b-entry-gate-r6
SRC=/var/log/dawntrader
NOW=$(date -u +%Y%m%d)
[ "$NOW" -gt 20261217 ] && exit 0
exec 9>"$D/.lock"; flock -n 9 || exit 0
# out__ name = rotation instant, content = since the previous rotation, so the file
# named just after 21:00Z Dec 8 holds the span's first minutes; error__ rotates at
# ~00:00Z and holds the preceding UTC day, so Dec 8 lives in the Dec 9 file.
# Upper bound Dec 16 01:00Z covers the rotation holding Dec 15 08:00Z on both streams.
HI=20261216010000
for f in "$SRC"/out__*.log.gz "$SRC"/error__*.log.gz; do
  [ -e "$f" ] || continue
  b=$(basename "$f")
  ts=${b#*__}; ts=${ts%.log.gz}
  k=${ts//[-_]/}
  case $b in out__*) LO=20261208210000 ;; error__*) LO=20261209000000 ;; *) continue ;; esac
  [ "$k" -ge "$LO" ] && [ "$k" -le "$HI" ] || continue
  [ -e "$D/$b" ] && continue
  cp --preserve=timestamps "$f" "$D/$b.part" || { echo "$(date -u +%FT%TZ) COPY-FAILED $b" >> "$D/freeze.log"; rm -f "$D/$b.part"; continue; }
  s1=$(sha256sum < "$f" | cut -d' ' -f1); s2=$(sha256sum < "$D/$b.part" | cut -d' ' -f1)
  if [ "$s1" != "$s2" ]; then echo "$(date -u +%FT%TZ) HASH-MISMATCH $b $s1 $s2" >> "$D/freeze.log"; rm -f "$D/$b.part"; continue; fi
  mv "$D/$b.part" "$D/$b" && chmod 444 "$D/$b" && chattr +i "$D/$b"
  echo "$s2  $b" >> "$D/SHA256SUMS"
  echo "$(date -u +%FT%TZ) froze $b $(stat -c %s "$D/$b") $s2" >> "$D/freeze.log"
done
