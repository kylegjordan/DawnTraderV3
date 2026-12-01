#!/bin/bash
# B-ENTRY-GATE P7 Dec 1 capture. READ-ONLY on /var/log/dawntrader. Writes only under $OUT.
# usage: p7_capture.sh <outdir> <file>...   (files are absolute paths under /var/log/dawntrader)
set -euo pipefail
OUT="$1"; shift
mkdir -p "$OUT/per-file"
PATS="$OUT/patterns.txt"
cat > "$PATS" <<'EOF'
[B-ENTRY-GATE][P7][PRICED_SHARE_HOUR]
[B-RTB-REFRESH-LIVE-PRICE][RETIRE]
xstock_spot:unpriced:ask_expired
[B-REGIME-INPUTS-LIVE][REFRESH_REJECT]
serving on port
[PerfAudit] Server started
EOF
CENSUS="$OUT/census.tsv"
printf 'file\tbytes_read\tsha256_of_bytes_read\tcaptured_at\n' > "$CENSUS"
for f in "$@"; do
  b=$(basename "$f")
  cap=$(date -u +%FT%TZ)
  sz=$(stat -c %s "$f")          # freeze the size NOW; a live file is read only up to here
  sha=$(head -c "$sz" "$f" | sha256sum | cut -d' ' -f1)
  printf '%s\t%s\t%s\t%s\n' "$b" "$sz" "$sha" "$cap" >> "$CENSUS"
  # one decompression: matches with line numbers, and a per-minute line census for gap detection
  rm -f "$OUT/fifo"; mkfifo "$OUT/fifo"
  ( rc=0; LC_ALL=C grep -n -F -f "$PATS" < "$OUT/fifo" > "$OUT/per-file/$b.extract" || rc=$?; [ "$rc" -le 1 ] ) &
  gp=$!
  case "$f" in
    *.gz) head -c "$sz" "$f" | gzip -dc ;;
    *)    head -c "$sz" "$f" ;;
  esac | tee "$OUT/fifo" | LC_ALL=C cut -c1-16 | LC_ALL=C uniq -c > "$OUT/per-file/$b.minutes"
  wait "$gp"
  rm -f "$OUT/fifo"
done
# merged extract, each line prefixed with its source file
: > "$OUT/extract.txt"
for f in "$@"; do b=$(basename "$f"); sed "s|^|$b:|" "$OUT/per-file/$b.extract" >> "$OUT/extract.txt"; done
sha256sum "$OUT/extract.txt" "$CENSUS" > "$OUT/hashes.txt"
echo DONE
