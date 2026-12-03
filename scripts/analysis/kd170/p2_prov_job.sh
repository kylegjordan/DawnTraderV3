#!/bin/bash
# KD-170 Phase 2: rehydrate signal_eval_provenance month by month, keep only xStock rows with a resolved stop and a positive ind_atr, delete raw objects.
set -u
cd /home/deploy/dawntrader
OUT=/home/deploy/kd170/prov
FILT=/home/deploy/kd170/prov_xstock.csv
LOG=/home/deploy/kd170/prov_job.log
filter() {
  for f in "$OUT"/signal_eval_provenance_*.jsonl.gz; do
    [ -e "$f" ] || continue
    echo "$(date -u +%T) filter $f" >> $LOG
    zcat "$f" | grep -F '"xstock_spot"' | nice -n 19 python3 -c '
import sys,json,csv
w=csv.writer(sys.stdout)
n=0;k=0
for l in sys.stdin:
    r=json.loads(l)
    if r.get("asset_class")!="xstock_spot": continue
    n+=1
    a=r.get("ind_atr"); s=r.get("resolved_stop_price"); t=r.get("resolved_target_price")
    if s is None or t is None or a is None: continue
    try:
        if float(a)<=0: continue
    except Exception: continue
    k+=1
    w.writerow([r["symbol"],r["strategy"],r["captured_at"],s,t,a])
sys.stderr.write("xstock_rows=%d kept=%d\n"%(n,k))
' >> $FILT 2>> $LOG
    echo "$(date -u +%T) done $f rc=${PIPESTATUS[*]}" >> $LOG
    rm -f "$f"
  done
}
echo "$(date -u +%T) START" >> $LOG
filter
for m in 07 08 09 10; do
  last=31; [ $m = 09 ] && last=30
  for d in $(seq -w 1 $last); do
    nice -n 19 ionice -c3 npx tsx server/scripts/b75-rehydrate.ts --table signal_eval_provenance --from 2026-$m-$d --to 2026-$m-$d --out $OUT >> $LOG 2>&1
    filter
  done
done
nice -n 19 ionice -c3 npx tsx server/scripts/b75-rehydrate.ts --table signal_eval_provenance --from 2026-11-01 --to 2026-11-01 --out $OUT >> $LOG 2>&1
filter
echo "$(date -u +%T) END" >> $LOG
