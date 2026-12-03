#!/bin/bash
# KD-179: rehydrate the four 1-minute bar tables from the warm archive month by month,
# keep only the named products, weekdays, 09:45-16:00 UTC (covers the ATR pre-window and the
# B expiry under both summer 13:30 and winter 14:30 opens), delete each raw object after filtering.
# Run on staging as deploy:  nohup bash wide_bars_job.sh > /dev/null 2>&1 &
set -u
cd /home/deploy/dawntrader
W=/home/deploy/kd179
OUT=$W/raw
CSV=$W/archive_bars.csv
LOG=$W/job.log
mkdir -p "$OUT"; chmod 0700 "$W" "$OUT"
[ -e "$CSV" ] || echo "tbl,exchange,symbol,interval_begin,open,high,low,close" > "$CSV"
filter() {
  local tbl=$1
  for f in "$OUT"/${tbl}_*.jsonl.gz; do
    [ -e "$f" ] || continue
    echo "$(date -u +%T) filter $f" >> $LOG
    [ -e "$f.completeness.json" ] && { echo "COMPLETENESS $(basename $f) $(tr -d '\n ' < $f.completeness.json)" >> $LOG; }
    zcat "$f" | grep -F -e '"SPY/USD"' -e '"QQQ/USD"' -e '"NVDA/USD"' -e '"AAPL/USD"' -e '"TSLA/USD"' -e '"GOOGL/USD"' \
        -e '"ANT/USD"' -e '"SPCX/USD"' -e '"PF_SPYXUSD"' -e '"PF_QQQXUSD"' -e '"PF_NVDAXUSD"' -e '"PF_AAPLXUSD"' \
        -e '"PF_TSLAXUSD"' -e '"PF_GOOGLXUSD"' -e '"PF_XBTUSD"' -e '"PF_ETHUSD"' -e '"BTC/USD"' -e '"ETH/USD"' \
      | nice -n 19 python3 -c '
import sys, json, csv
from datetime import datetime
tbl = sys.argv[1]
SYMS = {"SPY/USD","QQQ/USD","NVDA/USD","AAPL/USD","TSLA/USD","GOOGL/USD","ANT/USD","SPCX/USD",
        "PF_SPYXUSD","PF_QQQXUSD","PF_NVDAXUSD","PF_AAPLXUSD","PF_TSLAXUSD","PF_GOOGLXUSD",
        "PF_XBTUSD","PF_ETHUSD","BTC/USD","ETH/USD"}
w = csv.writer(sys.stdout); n = k = 0; first = True
for l in sys.stdin:
    r = json.loads(l)
    if first: sys.stderr.write("keys=%s sample_ts=%s\n" % (sorted(r.keys()), r.get("interval_begin"))); first = False
    if r.get("symbol") not in SYMS: continue
    n += 1
    ts = str(r["interval_begin"]).replace("T", " ")[:19]
    t = datetime.strptime(ts, "%Y-%m-%d %H:%M:%S")
    if t.weekday() > 4: continue
    hm = t.hour * 60 + t.minute
    if hm < 9 * 60 + 45 or hm >= 16 * 60: continue
    k += 1
    w.writerow([tbl, r.get("exchange"), r["symbol"], ts, r["open"], r["high"], r["low"], r["close"]])
sys.stderr.write("named_rows=%d kept=%d\n" % (n, k))
' "$tbl" >> "$CSV" 2>> $LOG
    echo "$(date -u +%T) done $f rc=${PIPESTATUS[*]}" >> $LOG
    rm -f "$f" "$f.completeness.json"
  done
}
run() {  # table from to
  echo "$(date -u +%T) REHYDRATE $1 $2..$3" >> $LOG
  nice -n 19 ionice -c3 npx tsx server/scripts/b75-rehydrate.ts --table $1 --from $2 --to $3 --out $OUT >> $LOG 2>&1
  filter $1
}
echo "$(date -u +%T) START" >> $LOG
for t in xstock_perp_ohlc_1m xstock_spot_ohlc_1m crypto_spot_ohlc_1m; do
  run $t 2026-04-01 2026-04-30
  run $t 2026-05-01 2026-05-31
  run $t 2026-06-01 2026-06-30
  run $t 2026-07-01 2026-07-31
  run $t 2026-08-01 2026-08-31
  run $t 2026-09-01 2026-09-30
  run $t 2026-10-01 2026-10-31
  run $t 2026-11-01 2026-11-02
done
run crypto_perp_ohlc_1m 2026-08-01 2026-08-31
run crypto_perp_ohlc_1m 2026-09-01 2026-09-30
run crypto_perp_ohlc_1m 2026-10-01 2026-10-31
run crypto_perp_ohlc_1m 2026-11-01 2026-11-02
echo "$(date -u +%T) END" >> $LOG
