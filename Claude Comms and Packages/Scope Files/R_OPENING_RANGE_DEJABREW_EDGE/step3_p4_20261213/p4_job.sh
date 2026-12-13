#!/bin/bash
# 19c P4: restore each warm ticker object that holds a frozen discovery long (p4_need.csv), one at a time.
# Per object: checksum (from b75-rehydrate), manifest rows vs lines read, rows per UTC day (days present),
# and per symbol the opening-window bid/ask share (p4_filter.py). Keeps quotes only for signal (symbol, date)
# keys, then deletes the restored object. Writes no table. Run on staging as deploy:
#   nohup setsid bash /home/deploy/ic19c_p4/p4_job.sh > /dev/null 2>&1 &
set -u -o pipefail
cd /home/deploy/dawntrader
W=/home/deploy/ic19c_p4; OUT=$W/raw; LOG=$W/job.log
mkdir -p "$OUT"; chmod 0700 "$W" "$OUT"
[ -e $W/quotes.csv ] || echo "table,label,exchange,symbol,captured_at,bid,ask,bid_qty,ask_qty,last" > $W/quotes.csv
[ -e $W/symstats.csv ] || echo "table,label,symbol,window_rows,bidask_rows" > $W/symstats.csv
[ -e $W/objects.csv ] || echo "table,label,file,checksum_ok,completeness_basis,manifest_rows,lines_read,days_present,days_in_label" > $W/objects.csv
# Langston 1581716187249778789 item 5: the filter exit code and the stream exit codes are recorded per object, and an
# object whose filter or stream failed, or whose lines read differ from its manifest rows, is INSTRUMENT-FAILED.
[ -e $W/instrument.csv ] || echo "table,label,filter_rc,stream_rc,lines_read,manifest_rows,instrument" > $W/instrument.csv
echo "$(date -u +%FT%TZ) START" >> $LOG
tail -n +2 $W/p4_need.csv | while IFS=, read -r t label from to mrows bytes basis; do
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
    grep -F -e '"PF_XBTUSD"' -e '"PF_ETHUSD"' -e '"BTC/USD"' -e '"ETH/USD"' -e '"AAPL/USD"' -e '"ANT/USD"' \
         -e '"GOOGL/USD"' -e '"NVDA/USD"' -e '"QQQ/USD"' -e '"SPCX/USD"' -e '"SPY/USD"' -e '"TSLA/USD"' \
         -e '"PF_AAPLXUSD"' -e '"PF_GOOGLXUSD"' -e '"PF_NVDAXUSD"' -e '"PF_QQQXUSD"' -e '"PF_SPYXUSD"' -e '"PF_TSLAXUSD"' < $fifo \
      | nice -n 19 python3 $W/p4_filter.py $t $lab $W/p4_keys.csv $W/quotes.csv $W/symstats.csv 2>> $LOG &
    fp=$!
    nice -n 19 zcat "$f" | tee $fifo | grep -oE '"captured_at": ?"[0-9]{4}-[0-9]{2}-[0-9]{2}' | grep -oE '[0-9-]{10}$' \
      | awk '{c[$0]++} END {for (k in c) print k, c[k]}' | sort > $W/days_${t}_${lab}.txt
    src="${PIPESTATUS[*]}"
    wait $fp; frc=$?; rm -f $fifo
    lines=$(awk '{s+=$2} END {print s+0}' $W/days_${t}_${lab}.txt)
    dp=$(awk -v a="$from" -v b="$to" '$1>=a && $1<=b && $2>0' $W/days_${t}_${lab}.txt | wc -l)
    st=OK; [ "$frc" = 0 ] && [ "$src" = "0 0 0 0 0 0" ] && [ "$lines" = "$mrows" ] || st=INSTRUMENT-FAILED
    echo "$t,$lab,$frc,${src// /-},$lines,$mrows,$st" >> $W/instrument.csv
  else lines=0; dp=0; fi
  [ -e "$f" ] && fn=$(basename "$f") || fn=NONE
  echo "$t,$lab,$fn,$ck,$basis,$mrows,$lines,$dp,$days" >> $W/objects.csv
  rm -f "$OUT"/*
done
echo "$(date -u +%FT%TZ) END" >> $LOG
