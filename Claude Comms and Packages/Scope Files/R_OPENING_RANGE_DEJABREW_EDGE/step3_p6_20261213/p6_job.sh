#!/bin/bash
# 19c P6: re-extract the archive keys of p6_keys.csv over [held end, need] (P6_NOTES.md; P4 held [signal - 2 min,
# min(signal + 100 min, 16:00Z)) per key). Same instrument as p4_job.sh: restore each warm object in p6_need.csv one at a
# time, checksum (b75-rehydrate), lines read vs manifest rows, filter + stream exit codes, seen/kept classification
# (kept>0 OK; kept=0 with seen>0 NO-WINDOW-ROWS; anything else INSTRUMENT-FAILED), then delete the restored object.
# Writes no table. Run on staging as deploy:  nohup setsid bash /home/deploy/ic19c_p6/p6_job.sh > /dev/null 2>&1 &
set -u -o pipefail
cd /home/deploy/dawntrader
W=/home/deploy/ic19c_p6; OUT=$W/raw; LOG=$W/job.log
mkdir -p "$OUT"; chmod 0700 "$W" "$OUT"
[ -e $W/quotes6.csv ] || echo "table,label,exchange,symbol,captured_at,bid,ask,bid_qty,ask_qty,last" > $W/quotes6.csv
[ -e $W/objects.csv ] || echo "table,label,file,checksum_ok,completeness_basis,manifest_rows,lines_read,days_present,days_in_label" > $W/objects.csv
[ -e $W/instrument.csv ] || echo "table,label,grep_filter_rc,stream_rc,lines_read,manifest_rows,seen,kept,instrument" > $W/instrument.csv
# grep patterns = the quoted key symbols, built from p6_keys.csv so no symbol is hand-typed
awk -F, 'NR>1 && $5=="archive" {print $2}' $W/p6_keys.csv | sort -u | sed 's/.*/"&"/' > $W/patterns.txt
echo "$(date -u +%FT%TZ) START patterns=$(wc -l < $W/patterns.txt)" >> $LOG
tail -n +2 $W/p6_need.csv | while IFS=, read -r t label from to mrows bytes basis; do
  grep -q "^$t,$label," $W/objects.csv && continue        # resumable
  echo "$(date -u +%FT%TZ) REHYDRATE $t $label $from..$to" >> $LOG
  nice -n 19 ionice -c3 npx tsx server/scripts/b75-rehydrate.ts --table $t --from $from --to $to --out $OUT >> $LOG 2>&1
  echo "$(date -u +%FT%TZ) rehydrate rc=$?" >> $LOG
  f="$OUT/${t}_${label}.jsonl.gz"; sc="$f.completeness.json"; lab=$label
  days=$(( ( $(date -ud "$to" +%s) - $(date -ud "$from" +%s) ) / 86400 + 1 ))
  ck=no; [ -e "$f" ] && [ -e "$sc" ] && grep -q '"checksum_ok": true' "$sc" && ck=yes
  [ -e "$f" ] || ls "$OUT" | sed 's/^/  present: /' >> $LOG
  if [ "$ck" = yes ]; then
    fifo=$W/f.fifo; rm -f $fifo; mkfifo $fifo
    rm -f $W/frc.txt $W/kept.txt
    ( grep -F -f $W/patterns.txt < $fifo \
        | nice -n 19 python3 $W/p6_filter.py $t $lab $W/p6_keys.csv $W/quotes6.csv 2> $W/kept.txt
      echo "${PIPESTATUS[*]}" > $W/frc.txt ) &
    fp=$!
    nice -n 19 zcat "$f" | tee $fifo | grep -oE '"captured_at": ?"[0-9]{4}-[0-9]{2}-[0-9]{2}' | grep -oE '[0-9-]{10}$' \
      | awk '{c[$0]++} END {for (k in c) print k, c[k]}' | sort > $W/days_${t}_${lab}.txt
    src="${PIPESTATUS[*]}"
    wait $fp; rm -f $fifo
    frc=$(cat $W/frc.txt 2>&1); cat $W/kept.txt >> $LOG
    kept=$(sed -n 's/^kept=\([0-9][0-9]*\)$/\1/p' $W/kept.txt | tail -1); kept=${kept:-MISSING}
    seen=$(sed -n 's/^seen=\([0-9][0-9]*\)$/\1/p' $W/kept.txt | tail -1); seen=${seen:-MISSING}
    lines=$(awk '{s+=$2} END {print s+0}' $W/days_${t}_${lab}.txt)
    dp=$(awk -v a="$from" -v b="$to" '$1>=a && $1<=b && $2>0' $W/days_${t}_${lab}.txt | wc -l)
    st=INSTRUMENT-FAILED
    if [ "$frc" = "0 0" ] && [ "$src" = "0 0 0 0 0 0" ] && [ "$lines" = "$mrows" ] && [ "$kept" != MISSING ] && [ "$seen" != MISSING ]; then
      if [ "$kept" -gt 0 ]; then st=OK; elif [ "$seen" -gt 0 ]; then st=NO-WINDOW-ROWS; fi
    fi
    echo "$t,$lab,${frc// /-},${src// /-},$lines,$mrows,$seen,$kept,$st" >> $W/instrument.csv
  else lines=0; dp=0; fi
  [ -e "$f" ] && fn=$(basename "$f") || fn=NONE
  echo "$t,$lab,$fn,$ck,$basis,$mrows,$lines,$dp,$days" >> $W/objects.csv
  rm -f "$OUT"/*
done
echo "$(date -u +%FT%TZ) END" >> $LOG
