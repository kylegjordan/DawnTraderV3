#!/bin/bash
# 19c P2 follow-up (Langston 1581716187249778789): the crypto-perp Nov 3-12 bars are NOT gone - warm
# objects 2026-11-03..2026-11-12 exist (data_archive_manifest, archived 12-04..12-13). Rehydrate them,
# keep the same products and window as kd179 wide_bars_job.sh (weekdays 09:45-16:00Z), write gap_bars.csv.
# Every stage's exit code is recorded (pipefail); a filter that did not reach EOF is INSTRUMENT-FAILED.
# Run on staging as deploy. Writes no table. Separate folder from P4 (its loop deletes its own raw/*).
set -u -o pipefail
cd /home/deploy/dawntrader
W=/home/deploy/ic19c_p2b; OUT=$W/raw; CSV=$W/gap_bars.csv; LOG=$W/job.log
mkdir -p "$OUT"; chmod 0700 "$W" "$OUT"
echo "tbl,exchange,symbol,interval_begin,open,high,low,close" > "$CSV"
echo "$(date -u +%FT%TZ) START" >> $LOG
nice -n 19 ionice -c3 npx tsx server/scripts/b75-rehydrate.ts --table crypto_perp_ohlc_1m --from 2026-11-03 --to 2026-11-12 --out $OUT >> $LOG 2>&1
echo "$(date -u +%FT%TZ) rehydrate rc=$?" >> $LOG
for f in "$OUT"/crypto_perp_ohlc_1m_*.jsonl.gz; do
  echo "COMPLETENESS $(basename $f) $(tr -d '\n ' < $f.completeness.json)" >> $LOG
  zcat "$f" | grep -F -e '"PF_XBTUSD"' -e '"PF_ETHUSD"' | nice -n 19 python3 -c '
import sys, json, csv
from datetime import datetime
w = csv.writer(sys.stdout); n = k = 0
for l in sys.stdin:
    r = json.loads(l)
    if r.get("symbol") not in ("PF_XBTUSD", "PF_ETHUSD"): continue
    n += 1
    ts = str(r["interval_begin"]).replace("T", " ")[:19]
    t = datetime.strptime(ts, "%Y-%m-%d %H:%M:%S")
    if t.weekday() > 4: continue
    hm = t.hour * 60 + t.minute
    if hm < 9 * 60 + 45 or hm >= 16 * 60: continue
    k += 1
    w.writerow(["crypto_perp_ohlc_1m", r.get("exchange"), r["symbol"], ts, r["open"], r["high"], r["low"], r["close"]])
sys.stderr.write("EOF named_rows=%d kept=%d\n" % (n, k))
' >> "$CSV" 2>> $LOG
  echo "$(date -u +%FT%TZ) done $(basename $f) rc=${PIPESTATUS[*]}" >> $LOG
done
echo "$(date -u +%FT%TZ) END" >> $LOG
