#!/bin/bash
# R-OPENING-RANGE-DEJABREW-EDGE P5 / AMD-4: restore each warm xstock_bar_revision_event object the 29 ledger dates need
# (p5w_need.csv: object D and D+1 for every ledger date D = 47 objects, weekends included), ONE AT A TIME, keep the 8 traded symbols'
# opening-window revisions (p5w_filter.py), then delete the restored object before the next. Writes no table.
# Per object it records: rehydrate rc, checksum_ok (b75-rehydrate's completeness file), manifest rows vs lines read,
# the stream and filter exit codes, seen and kept. An object is OK only if rc 0, checksum ok, lines read = manifest
# rows, every pipe stage exit 0 (grep exit 1 = no 8-symbol line, accepted only with seen=0 and kept=0), and both
# counts present; anything else is INSTRUMENT-FAILED. Resumable. Headroom: refuses to restore with < 5 GiB free.
# Run on staging as deploy:  nohup setsid bash /home/deploy/ic19c_p5w/p5w_job.sh > /dev/null 2>&1 &
set -u -o pipefail
cd /home/deploy/dawntrader
W=/home/deploy/ic19c_p5w; OUT=$W/raw; LOG=$W/job.log
mkdir -p "$OUT"; chmod 0700 "$W" "$OUT"
[ -e $W/revisions.csv ] || echo "obj,symbol,interval_begin,visible_seq,visible_by,arrived_at,created_at,open,high,low,close,payload_repeated_from_winner,reject_reason,payload_hash" > $W/revisions.csv
[ -e $W/objects.csv ] || echo "label,rehydrate_rc,checksum_ok,manifest_rows,lines_read,stream_rc,filter_rc,seen,kept,instrument" > $W/objects.csv
echo "$(date -u +%FT%TZ) START" >> $LOG
tail -n +2 $W/p5w_need.csv | while IFS=, read -r label mrows; do
  grep -q "^$label," $W/objects.csv && continue
  avail=$(df -B1 --output=avail / | tail -1)
  if [ "$avail" -lt 5368709120 ]; then echo "$(date -u +%FT%TZ) HEADROOM-REFUSED $label avail=$avail" >> $LOG; break; fi
  echo "$(date -u +%FT%TZ) REHYDRATE $label avail=$avail" >> $LOG
  nice -n 19 ionice -c3 npx tsx server/scripts/b75-rehydrate.ts --table xstock_bar_revision_event --from $label --to $label --out $OUT >> $LOG 2>&1
  rrc=$?
  f="$OUT/xstock_bar_revision_event_${label}.jsonl.gz"; sc="$f.completeness.json"
  ck=no; [ -e "$f" ] && [ -e "$sc" ] && grep -q '"checksum_ok": true' "$sc" && ck=yes
  lines=0; src=NA; frc=NA; seen=MISSING; kept=MISSING; st=INSTRUMENT-FAILED
  if [ "$ck" = yes ]; then
    rm -f $W/lines.txt $W/kept.txt
    nice -n 19 zcat "$f" | tee >(wc -l > $W/lines.txt) \
      | grep -F -e '"AAPL/USD"' -e '"ANT/USD"' -e '"GOOGL/USD"' -e '"NVDA/USD"' -e '"QQQ/USD"' -e '"SPCX/USD"' -e '"SPY/USD"' -e '"TSLA/USD"' \
      | nice -n 19 python3 $W/p5w_filter.py $label $W/p5w_dates.txt $W/revisions.csv 2> $W/kept.txt
    ps=("${PIPESTATUS[@]}"); src="${ps[0]}-${ps[1]}"; frc="${ps[2]}-${ps[3]}"
    sleep 1   # the wc in the process substitution writes after tee closes
    lines=$(tr -dc '0-9' < $W/lines.txt); lines=${lines:-0}
    cat $W/kept.txt >> $LOG
    kept=$(sed -n 's/^kept=\([0-9][0-9]*\)$/\1/p' $W/kept.txt | tail -1); kept=${kept:-MISSING}
    seen=$(sed -n 's/^seen=\([0-9][0-9]*\)$/\1/p' $W/kept.txt | tail -1); seen=${seen:-MISSING}
    g=${ps[2]}; p=${ps[3]}
    if [ "$rrc" = 0 ] && [ "$src" = "0-0" ] && [ "$p" = 0 ] && [ "$lines" = "$mrows" ] && [ "$kept" != MISSING ] && [ "$seen" != MISSING ]; then
      if [ "$g" = 0 ] || { [ "$g" = 1 ] && [ "$seen" = 0 ] && [ "$kept" = 0 ]; }; then st=OK; fi
    fi
  fi
  echo "$label,$rrc,$ck,$mrows,$lines,$src,$frc,$seen,$kept,$st" >> $W/objects.csv
  rm -f "$OUT"/*
done
echo "$(date -u +%FT%TZ) END" >> $LOG
