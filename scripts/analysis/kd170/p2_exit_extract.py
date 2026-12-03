import sys,json,gzip,glob,csv
w=csv.writer(sys.stdout)
w.writerow(["file","trade_id","symbol","mode","source","strategy","exit_reason","captured_at","entry_price","exit_price","pnl_pct","r_multiple","duration_min","stopLoss","originalStopPrice","target","atrAtOpen","rawExitReason","netPnl","dollarValue","admissionBasis"])
for f in sorted(glob.glob("/home/deploy/kd170/exit/*.jsonl.gz")):
    for l in gzip.open(f,"rt"):
        r=json.loads(l)
        if r.get("asset_class")!="xstock_spot": continue
        s=r.get("state_snapshot") or {}
        w.writerow([f.split("_")[-1][:7],r["trade_id"],r["symbol"],r["mode"],r["source"],r["strategy"],r["exit_reason"],r["captured_at"],r["entry_price"],r["exit_price"],r["pnl_pct"],r["r_multiple"],r["duration_min"],s.get("stopLoss"),s.get("originalStopPrice"),s.get("target"),s.get("atrAtOpen"),s.get("rawExitReason"),s.get("netPnl"),s.get("dollarValue"),s.get("admissionBasis")])
