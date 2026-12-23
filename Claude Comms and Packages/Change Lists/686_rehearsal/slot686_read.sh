#!/bin/bash
# #686 slot both-ends read (custody note 2952da4b5 §1/§5). READ-ONLY.
# Usage: ssh root@188.245.193.8 'bash -s "<slot entry UTC>" "<slot exit UTC>"' < slot686_read.sh
#   times as "YYYY-MM-DD HH:MM:SS"
# r2 (Langston 1585218942438211625): log files are chosen by the times they COVER (first and last
# timestamped line), never by filename hour; an empty file list FAILS; coverage is the union of
# intervals over [entry, exit] with every seam named; the positive control runs through the SAME
# function as the slot read, plus a negative control that must report UNCOVERED.
ENTRY="${1:?slot entry time UTC required}"
EXIT="${2:?slot exit time UTC required}"
R=/home/deploy/dawntrader
echo "READ AT $(date -u '+%F %T') UTC  host=$(hostname)  slot=[$ENTRY, $EXIT]"
echo "== 1 serving identity"
cat "$R/dist/BUILD_SHA"; echo
su - deploy -c 'pm2 jlist' | python3 -c 'import sys,json
for p in json.load(sys.stdin):
  if p["name"]=="dawntrader":
    e=p["pm2_env"]; print("pid",p["pid"],"restart_time",e.get("restart_time"),"pm_uptime",e.get("pm_uptime"))'
echo "== 2 four members"
cd "$R" || exit 9
for f in bridge/canonical/phase9_predictive-learning.json \
         bridge/canonical/backups/phase9_predictive-learning_2026-11-03T23-13-13-361Z.json \
         bridge/canonical/backups/phase9_predictive-learning_2026-12-14T08-39-43-267Z.json \
         bridge/canonical/backups/phase9_predictive-learning_2026-12-21T08-39-43-273Z.json; do
  ls -la --time-style=full-iso "$f"; sha256sum "$f"
done
ls -la --time-style=full-iso bridge/canonical/backups/
git -C "$R" status --porcelain
echo "== 3 nginx hits on the three fenced paths (current + previous access log)"
for L in /var/log/nginx/access.log /var/log/nginx/access.log.1; do
  [ -f "$L" ] && { echo "-- $L first: $(head -1 "$L" | cut -c1-60)"; grep -inE "recalibration/+trigger|schedulers/+run|regime-archive/+trigger" "$L" | tail -5; echo "lines in log: $(wc -l < "$L")"; }
done
echo "== 4 [11.7D] lines in the app logs over the slot, by covered interval"
python3 - "$ENTRY" "$EXIT" <<'PY'
import sys, glob, os, re, subprocess
from datetime import datetime, timezone
D = "/var/log/dawntrader"
TS = re.compile(r"^(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d) ")
NEEDLE = "[11.7D]"          # fixed string: [11.7D.1] lines are ML calibration / VTS telemetry
SEAM_TOL = 5                # seconds; a larger gap between files is reported as a HOLE

def p(s): return datetime.strptime(s, "%Y-%m-%d %H:%M:%S")

def sh(cmd):
    r = subprocess.run(["bash", "-o", "pipefail", "-c", cmd], capture_output=True, text=True)
    return r.returncode, r.stdout, r.stderr

def first_ts(f):
    rc, out, err = sh(f"zcat -f '{f}' | grep -m1 -E '^[0-9]{{4}}-[0-9]{{2}}-[0-9]{{2}} '")
    m = TS.match(out)        # rc 141 (SIGPIPE after grep -m1) is expected; the line is what counts
    if not m: raise SystemExit(f"FAIL: no timestamped first line in {f} (rc {rc}) {err.strip()}")
    return p(m.group(1))

def scan(f):
    """Full read of one file: its last timestamped line, and every NEEDLE line with its time."""
    rc, out, err = sh(f"zcat -f '{f}' | tail -c 2000000 | grep -E '^[0-9]{{4}}-[0-9]{{2}}-[0-9]{{2}} ' | tail -1")
    if rc != 0: raise SystemExit(f"FAIL: tail read of {f} rc {rc}: {err.strip()}")
    m = TS.match(out)
    if not m: raise SystemExit(f"FAIL: no timestamped last line in {f}")
    last = p(m.group(1))
    rc, out, err = sh(f"zcat -f '{f}' | grep -F '{NEEDLE}'")
    if rc not in (0, 1): raise SystemExit(f"FAIL: needle read of {f} rc {rc}: {err.strip()}")
    hits = []
    for line in out.splitlines():
        m = TS.match(line)
        hits.append((p(m.group(1)) if m else None, line[:160]))
    return last, hits

def window(stream, entry, exit_, now):
    files = glob.glob(f"{D}/{stream}__*.log*") + [f"{D}/{stream}.log"]
    files = [f for f in files if os.path.isfile(f)]
    if not files: raise SystemExit(f"FAIL: {stream}: file list is EMPTY")
    starts = sorted((first_ts(f), f) for f in files)
    # file i nominally covers [start_i, start_{i+1}); select every file meeting [entry, exit]
    sel = []
    for i, (s, f) in enumerate(starts):
        nxt = starts[i + 1][0] if i + 1 < len(starts) else datetime.max
        if s <= exit_ and nxt > entry: sel.append((s, f))
    print(f"-- {stream}: {len(files)} files on disk, oldest start {starts[0][0]}; selected {len(sel)}")
    if not sel:
        print(f"   UNCOVERED: no file meets [{entry}, {exit_}]"); return None
    count, prev_last, holes = 0, None, []
    for s, f in sel:
        last, hits = scan(f)
        if prev_last is not None:
            gap = (s - prev_last).total_seconds()
            print(f"   seam {prev_last} -> {s} ({gap:.0f} s){'  HOLE' if gap > SEAM_TOL else ''}")
            if gap > SEAM_TOL: holes.append((prev_last, s))
        inwin = [h for h in hits if h[0] is not None and entry <= h[0] <= exit_]
        untimed = [h for h in hits if h[0] is None]
        print(f"   {os.path.basename(f)}  [{s} .. {last}]  {NEEDLE} in file {len(hits)}, in slot {len(inwin)}, untimed {len(untimed)}")
        for h in inwin[-5:]: print(f"      {h[1]}")
        count += len(inwin) + len(untimed); prev_last = last
    reach_end = min(exit_, now)
    covered = sel[0][0] <= entry and prev_last >= reach_end and not holes
    print(f"   coverage: [{sel[0][0]} .. {prev_last}] vs needed [{entry} .. {reach_end}]"
          f"{'' if exit_ <= now else ' (slot exit not reached yet)'} -> {'COVERED' if covered else 'NOT COVERED (HOLD)'}")
    return count, covered

entry, exit_ = p(sys.argv[1]), p(sys.argv[2])
now = datetime.now(timezone.utc).replace(tzinfo=None, microsecond=0)
for stream in ("out", "error"):
    r = window(stream, entry, exit_, now)
    if r is None: print(f"RESULT {stream}: HOLD (no coverage)")
    else: print(f"RESULT {stream}: {NEEDLE} in slot = {r[0]}; {'covered' if r[1] else 'HOLD: not covered'}")
print("== controls (same function)")
print("-- POSITIVE: the Dec 21 weekly run, 2026-12-21 08:39:00..08:41:00, out stream; must be COVERED with count > 0")
r = window("out", p("2026-12-21 08:39:00"), p("2026-12-21 08:41:00"), now)
print("CONTROL+ " + ("PASS" if r and r[0] > 0 and r[1] else "FAIL: the instrument cannot see a known run; the slot zero means nothing"))
print("-- NEGATIVE: a window before every retained file; must report UNCOVERED")
r = window("out", p("2020-01-01 00:00:00"), p("2020-01-01 00:10:00"), now)
print("CONTROL- " + ("PASS" if r is None or not r[1] else "FAIL: the coverage check cannot fail"))
PY
