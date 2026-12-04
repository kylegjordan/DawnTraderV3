import json, subprocess, re, collections, datetime
out = subprocess.run(["journalctl","-u","token-watch-followup.service","--since","2026-11-15","-o","json","--no-pager","--output-fields=MESSAGE,_PID,__REALTIME_TIMESTAMP"],capture_output=True,text=True)
print("journalctl rc", out.returncode, "stderr", out.stderr[:200].strip())
rows=[]
for l in out.stdout.splitlines():
    if not l.strip(): continue
    d=json.loads(l); m=d.get("MESSAGE")
    if isinstance(m,list): m=bytes(m).decode("utf-8","replace")
    rows.append((int(d["__REALTIME_TIMESTAMP"])//10**6, str(d.get("_PID","")), m or ""))
pass  # keep journal order: same-second Starting must follow the prior Consumed
print("records", len(rows), "first", datetime.datetime.fromtimestamp(rows[0][0], datetime.UTC).replace(tzinfo=None).isoformat() if rows else None)
starts=[r for r in rows if r[1]=="1" and r[2].startswith("Starting ")]
consumed=[r for r in rows if r[1]=="1" and "Consumed" in r[2]]
print("starts", len(starts), "consumed-lines", len(consumed))
# walk runs: start -> next consumed
runs=[]; cur=None; res=None
for t,pid,m in rows:
    if pid!="1": continue
    if m.startswith("Starting "): cur=t; res="?"
    elif "Main process exited" in m:
        mm=re.search(r"status=(\S+)",m); res=mm.group(1) if mm else m[-30:]
    elif "Consumed" in m:
        peak=re.search(r"([\d.]+[KMG]?) memory peak",m)
        runs.append(dict(start=cur,stop=t,dur=(t-cur) if cur else None,res=res,peak=peak.group(1) if peak else None))
        cur=None; res=None
print("runs with consumed line", len(runs))
def key(r):
    p="peak" if r["peak"] else "nopeak"; return p
grp=collections.defaultdict(list)
for r in runs: grp[key(r)].append(r)
for k,v in grp.items():
    rc=collections.Counter(x["res"] for x in v)
    durs=sorted(x["dur"] for x in v if x["dur"] is not None)
    q=lambda f: durs[int(f*(len(durs)-1))] if durs else None
    pk=collections.Counter(x["peak"] for x in v)
    print(k, len(v), "results", dict(rc), "dur p10/p50/p90/max", q(.1),q(.5),q(.9),durs[-1] if durs else None, "no-start", sum(1 for x in v if x["dur"] is None))
    if k=="peak": print("  peak values top", pk.most_common(6))
byday=collections.defaultdict(lambda:[0,0])
for r in runs: byday[datetime.datetime.fromtimestamp(r["stop"], datetime.UTC).replace(tzinfo=None).date().isoformat()][0 if r["peak"] else 1]+=1
print("by day [peak,nopeak]:", dict(sorted(byday.items())))
