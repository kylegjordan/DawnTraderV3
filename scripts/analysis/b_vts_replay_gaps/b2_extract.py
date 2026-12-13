import sys, json, gzip, glob, csv
w = csv.writer(sys.stdout)
w.writerow(["trade_id", "asset_class", "source", "mode", "exit_reason", "pnl_pct", "captured_at"])
n = 0
for f in sorted(glob.glob(sys.argv[1] + "/exit_decision_archive_*.jsonl.gz")):
    for line in gzip.open(f, "rt"):
        r = json.loads(line)
        n += 1
        w.writerow([r.get("trade_id"), r.get("asset_class"), r.get("source"), r.get("mode"),
                    r.get("exit_reason"), r.get("pnl_pct"), r.get("captured_at")])
sys.stderr.write("rows=%d\n" % n)
