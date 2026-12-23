#!/bin/bash
# #686 slot both-ends read (custody note 2952da4b5 §1/§5). READ-ONLY.
# Usage: ssh root@188.245.193.8 'bash -s "<slot entry UTC>" "<slot exit UTC>"' < slot686_read.sh
#   times as "YYYY-MM-DD HH:MM:SS"
# r2 (Langston 1585218942438211625): log files are chosen by the times they COVER (first and last
# timestamped line), never by filename hour; an empty file list FAILS; coverage is the union of
# intervals over [entry, exit] with every seam named; the positive control runs through the SAME
# function as the slot read, plus a negative control that must report UNCOVERED.
# r3 (Langston 1585245297712300234): no expiry date. The positive control is DISCOVERED (the newest
# retained [11.7D] run, printed) instead of pinned to Dec 21, and 'no retained file reaches a known run'
# (UNAVAILABLE) is told apart from 'covered, count 0' (FAIL, a blind instrument). Section 2 reports a
# missing member loudly (keep-3 backup retention removes the oldest each weekly run). The slot count is
# timed in-window lines only; untimed needle lines are reported and HOLD instead of being added.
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
MISSING=0
for f in bridge/canonical/phase9_predictive-learning.json \
         bridge/canonical/backups/phase9_predictive-learning_2026-11-03T23-13-13-361Z.json \
         bridge/canonical/backups/phase9_predictive-learning_2026-12-14T08-39-43-267Z.json \
         bridge/canonical/backups/phase9_predictive-learning_2026-12-21T08-39-43-273Z.json; do
  if [ -f "$f" ]; then ls -la --time-style=full-iso "$f"; sha256sum "$f"
  else echo "MISSING MEMBER: $f"; MISSING=$((MISSING+1)); fi
done
[ "$MISSING" -eq 0 ] && echo "members: all 4 present" || echo "members: $MISSING MISSING (HOLD: compare custody note 2952da4b5 before reading on)"
ls -la --time-style=full-iso bridge/canonical/backups/
git -C "$R" status --porcelain
echo "== 3 nginx hits on the three fenced paths (current + previous access log)"
for L in /var/log/nginx/access.log /var/log/nginx/access.log.1; do
  [ -f "$L" ] && { echo "-- $L first: $(head -1 "$L" | cut -c1-60)"; grep -inE "recalibration/+trigger|schedulers/+run|regime-archive/+trigger" "$L" | tail -5; echo "lines in log: $(wc -l < "$L")"; }
done
echo "== 4 [11.7D] lines in the app logs over the slot, by covered interval"
python3 - "$ENTRY" "$EXIT" <<'PY'
import sys, glob, os, re, subprocess
from datetime import datetime, timezone, timedelta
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
    untimed_total = [0]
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
        if untimed: print(f"   HOLD: {len(untimed)} untimed {NEEDLE} line(s) in this file cannot be placed in or out of the slot")
        count += len(inwin); untimed_total[0] += len(untimed); prev_last = last
    reach_end = min(exit_, now)
    covered = sel[0][0] <= entry and prev_last >= reach_end and not holes and untimed_total[0] == 0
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
def newest_run(stream):
    """The newest timed NEEDLE line in any retained file, searching files newest-first."""
    files = [f for f in glob.glob(f"{D}/{stream}__*.log*") + [f"{D}/{stream}.log"] if os.path.isfile(f)]
    for s, f in sorted(((first_ts(f), f) for f in files), reverse=True):
        rc, out, err = sh(f"zcat -f '{f}' | grep -F '{NEEDLE}'")
        if rc not in (0, 1): raise SystemExit(f"FAIL: control discovery read of {f} rc {rc}: {err.strip()}")
        times = [p(m.group(1)) for m in (TS.match(l) for l in out.splitlines()) if m]
        if times: return max(times), os.path.basename(f)
    return None
run = newest_run("out")
if run is None:
    print("-- POSITIVE: no retained out file holds a timed " + NEEDLE + " line")
    print("CONTROL+ UNAVAILABLE: no retained file reaches a known run (log retention, not a blind instrument); HOLD")
else:
    t0 = run[0].replace(second=0)
    a, b = t0 - timedelta(minutes=1), t0 + timedelta(minutes=2)
    print(f"-- POSITIVE: newest retained run at {run[0]} (in {run[1]}); window {a}..{b}, out stream; must be COVERED with count > 0")
    r = window("out", a, b, now)
    if r is None or not r[1]: print("CONTROL+ UNAVAILABLE: the control window is not fully covered; HOLD")
    elif r[0] > 0: print("CONTROL+ PASS")
    else: print("CONTROL+ FAIL: covered, count 0 at a known run; the instrument is blind and the slot zero means nothing")
print("-- NEGATIVE: a window before every retained file; must report UNCOVERED")
r = window("out", p("2020-01-01 00:00:00"), p("2020-01-01 00:10:00"), now)
print("CONTROL- " + ("PASS" if r is None or not r[1] else "FAIL: the coverage check cannot fail"))
PY
