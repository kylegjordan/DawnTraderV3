#!/bin/bash
# S-124c warm price-object pull (row 124c objective 8). PREPARED, NOT RUN: it runs only after PM's go (Kyle on the
# Supabase download question) and after PM's release-done post on 2026-12-27.
#
# Runs on staging as `deploy`. Reads through the archive read path only (`server/scripts/b75-rehydrate.ts`: manifest
# SELECTs + warm storage download, which checks each object's sha256 against the manifest and renames a mismatch to
# .CORRUPT). Each object is downloaded ONCE, filtered by `s124c-warm-filter.py` to the rows the quotes extract can serve
# from, and the raw object is deleted. Low priority (nice 19, idle IO class). Resumable: a finished object leaves a
# `.done` record and is never fetched again; a stop part-way through a month re-fetches only that month's unfinished
# objects' month (the read path takes a date range, not an object id).
#
# Scope (study record section 1.3): May-Oct 2026, the three price stores. April objects are left out (the registered
# start is the 2026-05-15 Pro deploy; the April snapshot and bar objects end 2026-04-30).
#
# usage: s124c-warm-pull.sh            (from ~/r124c, with s124c-warm-filter.py beside it)
# stop:  touch ~/r124c/warm/STOP       (checked between objects and between months)
set -u
umask 077
R=~/r124c; W=$R/warm; APP=~/dawntrader
mkdir -p "$W/raw" "$W/filtered" "$W/done"
LOG=$W/pull.log
log() { echo "$(date -u +%FT%TZ) $*" >> "$LOG"; }
stop_check() {
  if [ -e "$W/STOP" ]; then log "STOP file present - stopping"; exit 5; fi
  if tail -3000 /var/log/dawntrader/error.log | grep 'POOL_MINUTE_V2' | grep 'pool=dawntrader_main' | grep -qvE 'acquire_timeouts=0( |$)'; then
    log "STOP main-pool acquire_timeouts>0"; exit 4
  fi
}
declare -A KIND=([crypto_spot_ticker_snap]=snap [pair_scan_archive]=scan [crypto_spot_ohlc_1m]=bar)
log "start; filter sha256 $(sha256sum "$R/s124c-warm-filter.py" | cut -c1-64)"
for M in 05 06 07 08 09 10; do
  last=$(date -u -d "2026-$M-01 +1 month -1 day" +%d)
  for T in crypto_spot_ticker_snap pair_scan_archive crypto_spot_ohlc_1m; do
    stop_check
    k=${KIND[$T]}
    if [ -e "$W/done/$T-2026-$M.month" ]; then continue; fi
    log "fetch $T 2026-$M"
    ( cd "$APP" && nice -n 19 ionice -c3 npx tsx server/scripts/b75-rehydrate.ts --table "$T" \
        --from "2026-$M-01" --to "2026-$M-$last" --out "$W/raw" ) >> "$LOG" 2>&1 || { log "FAIL rehydrate $T 2026-$M"; exit 3; }
    for f in "$W/raw/${T}_"*.jsonl.gz; do
      [ -e "$f" ] || continue
      b=$(basename "$f" .jsonl.gz)
      if [ -e "$W/done/$b.done" ]; then rm -f "$f" "$f.completeness.json"; continue; fi
      if ! grep -q '"checksum_ok": *true' "$f.completeness.json"; then log "FAIL checksum $b"; exit 6; fi
      raw_sha=$(sha256sum "$f" | cut -c1-64)
      out=$(nice -n 19 ionice -c3 python3 -I "$R/s124c-warm-filter.py" "$k" "$f" "$W/filtered/$b.csv") || { log "FAIL filter $b"; exit 7; }
      printf '{"object":"%s","raw_sha256":"%s","completeness":%s,"filter":%s}\n' "$b" "$raw_sha" \
        "$(cat "$f.completeness.json")" "$out" > "$W/done/$b.done"
      rm -f "$f" "$f.completeness.json"
      log "done $b $out"
      stop_check
    done
    ls "$W/raw/${T}_"*.CORRUPT >/dev/null 2>&1 && { log "FAIL corrupt object in $T 2026-$M"; exit 6; }
    touch "$W/done/$T-2026-$M.month"
  done
done
log "DONE"
