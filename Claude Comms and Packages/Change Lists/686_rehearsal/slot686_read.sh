#!/bin/bash
# #686 slot both-ends read (custody note 2952da4b5 §1/§5). READ-ONLY.
# Usage (r6): scp slot686_read.sh root@188.245.193.8:/root/slot686_read.sh
#   then: ssh root@188.245.193.8 'bash /root/slot686_read.sh "<slot entry UTC>" "<slot exit UTC>" [<entry NAMESET digest>]'
#   times as "YYYY-MM-DD HH:MM:SS". Run from a FILE so the header can hash it; read from stdin it prints
#   'script sha256 UNAVAILABLE' and the read is not a run of record.
#   Pass the entry read's NAMESET digest as the 3rd argument at exit; section 2b then prints MATCH or DIFFER.
# r2 (Langston 1585218942438211625): log files are chosen by the times they COVER (first and last
# timestamped line), never by filename hour; an empty file list FAILS; coverage is the union of
# intervals over [entry, exit] with every seam named; the positive control runs through the SAME
# function as the slot read, plus a negative control that must report UNCOVERED.
# r3 (Langston 1585245297712300234): no expiry date. The positive control is DISCOVERED (the newest
# retained [11.7D] run, printed) instead of pinned to Dec 21, and 'no retained file reaches a known run'
# (UNAVAILABLE) is told apart from 'covered, count 0' (FAIL, a blind instrument). Section 2 reports a
# missing member loudly (keep-3 backup retention removes the oldest each weekly run). The slot count is
# timed in-window lines only; untimed needle lines are reported and HOLD instead of being added.
# r4 (Langston 1585269947817271468): the [11.7D] needle cannot see every canonical writer (the
# canonical-bridge sync rewrote two bridge/canonical files at 2026-12-23 08:39:43 with no [11.7D] line),
# so section 2b witnesses every bridge/canonical file by mtime AND ctime against the slot, and the
# RESULT lines state only what the needle licenses. Section 2 derives the backup set from disk: an
# expected backup gone because keep-3 retired it for a newer one is RETIRED, not MISSING; a backup
# newer than the custody set is NEW and HOLDs. CONTROL- asserts r is None. The control discovery is
# bounded to files starting in the last 8 days (see r5: the reason is out-stream retention, not cadence).
# r5 (Langston 1585280917893681204, cleared r4 for the 15:35Z run; these fold after it): 2b's RESULT line
# carries the 'slot exit not reached yet' qualifier section 4 carries. The 8-day control bound is stated
# as what it is: it exceeds the out stream's retention (oldest retained out file started 2026-12-18 at the
# 2026-12-23 read), so it clips nothing; it is NOT a cadence -- [11.7D] runs are irregular (six in
# system_events.log: 08-14, 09-29, 10-27, 11-03, 12-14, 12-21). New section 2c reads the app's own
# unrotated logs/system_events.log for lines inside the slot (it names the writer, e.g. [11.7F][Sync]),
# with a positive control on the newest [11.7F][Sync] line through the same function. 2c is app-written,
# so it can never witness AGAINST the app: it adds to 2b's mtime/ctime witness and section 4, never replaces.
# SEAM_TOL stays 5 s: a rotation inside the slot shows as a named HOLE (12-22's next file started ~21 s
# after its rotation stamp) -- read it as a seam, not as custody.
# r6 (Langston 1585327695456243783): the READ AT header carries the script's own sha256, so which revision ran is
# measured, not inferred from a behavioural tell. Section 2b walks surviving files only, so it sees change
# and creation and CANNOT see a deletion ('0 changed' means no SURVIVING file changed; 17 == 17 is a count,
# not a set). It now prints the sorted bridge/canonical name set with its sha256 (NAMESET); at exit, given
# the entry digest, it compares and on DIFFER HOLDs. Diff the two printed lists to name the file.)
ENTRY="${1:?slot entry time UTC required}"
EXIT="${2:?slot exit time UTC required}"
NAMESET_ENTRY="${3:-}"
SELF="${BASH_SOURCE[0]}"
if [ -f "$SELF" ]; then SELFSHA="script sha256 $(sha256sum "$SELF" | cut -d" " -f1)"; else SELFSHA="script sha256 UNAVAILABLE (read from stdin; not a run of record)"; fi
R=/home/deploy/dawntrader
echo "READ AT $(date -u '+%F %T') UTC  host=$(hostname)  slot=[$ENTRY, $EXIT]  $SELFSHA"
echo "== 1 serving identity"
cat "$R/dist/BUILD_SHA"; echo
su - deploy -c 'pm2 jlist' | python3 -c 'import sys,json
for p in json.load(sys.stdin):
  if p["name"]=="dawntrader":
    e=p["pm2_env"]; print("pid",p["pid"],"restart_time",e.get("restart_time"),"pm_uptime",e.get("pm_uptime"))'
echo "== 2 four members (custody note 2952da4b5)"
cd "$R" || exit 9
python3 - <<'PY'
import os, glob, hashlib
C = "bridge/canonical/phase9_predictive-learning.json"
EXPECTED = ["phase9_predictive-learning_2026-11-03T23-13-13-361Z.json",
            "phase9_predictive-learning_2026-12-14T08-39-43-267Z.json",
            "phase9_predictive-learning_2026-12-21T08-39-43-273Z.json"]
B = "bridge/canonical/backups"
def show(f):
    st = os.stat(f)
    h = hashlib.sha256(open(f, "rb").read()).hexdigest()
    print(f"  {f}  {st.st_size} B  sha256 {h}")
hold = 0
if os.path.isfile(C): show(C)
else: print(f"MISSING MEMBER: {C}"); hold += 1
disk = sorted(os.path.basename(f) for f in glob.glob(f"{B}/phase9_predictive-learning_*.json"))
oldest_expected_kept = min((e for e in EXPECTED if e in disk), default=None)
for e in EXPECTED:
    f = f"{B}/{e}"
    if e in disk: show(f)
    elif oldest_expected_kept and e < oldest_expected_kept and len(disk) >= 3 and any(d > max(EXPECTED) for d in disk):
        print(f"  RETIRED (keep-3 removed it for a newer backup; benign retention): {f}")
    else:
        print(f"MISSING MEMBER: {f}"); hold += 1
for d in disk:
    if d not in EXPECTED:
        print(f"NEW MEMBER (newer than the custody set, so a weights run wrote since the note): {B}/{d}"); show(f"{B}/{d}"); hold += 1
print("members: as the custody note" if hold == 0 else f"members: {hold} differ from the custody note (HOLD: compare 2952da4b5 before reading on)")
PY
ls -la --time-style=full-iso bridge/canonical/backups/
git -C "$R" status --porcelain
echo "== 2b every bridge/canonical file changed inside the slot (mtime or ctime), any writer"
python3 - "$ENTRY" "$EXIT" "$NAMESET_ENTRY" <<'PY'
import os, sys, hashlib
from datetime import datetime, timezone
p = lambda s: datetime.strptime(s, "%Y-%m-%d %H:%M:%S")
entry, exit_ = p(sys.argv[1]), p(sys.argv[2])
now = datetime.now(timezone.utc).replace(tzinfo=None, microsecond=0)
end = min(exit_, now)
utc = lambda x: datetime.fromtimestamp(x, timezone.utc).replace(tzinfo=None, microsecond=0)
n, changed, names = 0, [], []
for root, dirs, files in os.walk("bridge/canonical"):
    for name in files:
        f = os.path.join(root, name); st = os.stat(f); n += 1; names.append(f)
        m, c = utc(st.st_mtime), utc(st.st_ctime)
        if entry <= m <= end or entry <= c <= end: changed.append((f, m, c))
print(f"  files witnessed: {n}; window [{entry} .. {end}]")
for f, m, c in changed: print(f"  CHANGED IN SLOT: {f}  mtime {m}  ctime {c}")
print("RESULT canonical: " + ("0 files changed in the slot" if not changed else f"{len(changed)} file(s) changed in the slot (HOLD: name the writer before reading on)")
      + ("" if exit_ <= now else f" (slot exit not reached yet: window ends {end})"))
names.sort()
digest = hashlib.sha256("\n".join(names).encode()).hexdigest()
for f in names: print(f"  NAME {f}")
print(f"NAMESET sha256 {digest} (n={len(names)})")
given = sys.argv[3]
if given:
    print("NAMESET vs entry: " + ("MATCH" if given == digest else f"DIFFER from {given} (HOLD: a bridge/canonical file was created or deleted; diff the NAME lists)"))
else:
    print("NAMESET vs entry: not compared (no entry digest given; this is the entry read, or pass it at exit)")
PY
echo "== 2c the app's own event log (logs/system_events.log) over the slot -- names the writer; app-written, so an addition, never a replacement"
python3 - "$ENTRY" "$EXIT" <<'PY'
import sys, re
from datetime import datetime, timezone, timedelta
F = "logs/system_events.log"
TS = re.compile(r"^\[?(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.\d+)?Z\]?")   # three forms in the file: bare, [..] , [..]no-space
p = lambda s: datetime.strptime(s, "%Y-%m-%d %H:%M:%S")
entry, exit_ = p(sys.argv[1]), p(sys.argv[2])
now = datetime.now(timezone.utc).replace(tzinfo=None, microsecond=0)
try: lines = open(F, encoding="utf-8", errors="replace").read().splitlines()
except OSError as e: raise SystemExit(f"FAIL 2c: cannot read {F}: {e}")
if not lines: raise SystemExit(f"FAIL 2c: {F} is empty")
timed, untimed = [], 0
for l in lines:
    m = TS.match(l)
    if m: timed.append((datetime.strptime(m.group(1), "%Y-%m-%dT%H:%M:%S"), l))
    else: untimed += 1
def window(a, b):
    end = min(b, now)
    return [x for x in timed if a <= x[0] <= end], end
first, last = timed[0][0], timed[-1][0]
inwin, end = window(entry, exit_)
print(f"  {len(lines)} lines, {len(timed)} timed, {untimed} untimed; spans [{first} .. {last}]; window [{entry} .. {end}]")
for t, l in inwin[-20:]: print(f"  IN SLOT: {l[:200]}")
if untimed: print(f"  HOLD: {untimed} untimed line(s) cannot be placed in or out of the slot")
print(f"RESULT events: {len(inwin)} line(s) in the slot" + ("" if exit_ <= now else " (slot exit not reached yet)")
      + (" (HOLD: name each writer)" if inwin else "") + " -- a zero here licenses only: the app logged no event in the slot")
sync = [x for x in timed if "[11.7F][Sync]" in x[1]]
if not sync: print("CONTROL+ 2c UNAVAILABLE: no [11.7F][Sync] line in the file; HOLD")
else:
    t0 = sync[-1][0]; got, _ = window(t0 - timedelta(seconds=1), t0 + timedelta(seconds=1))
    print(f"CONTROL+ 2c {'PASS' if any('[11.7F][Sync]' in l for _, l in got) else 'FAIL: the same function missed a known line'} (newest sync line {t0})")
PY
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
    else: print(f"RESULT {stream}: {NEEDLE} in slot = {r[0]}; {'covered' if r[1] else 'HOLD: not covered'}"
                f" (licenses only: no {NEEDLE}-logging run in the slot; canonical writes are section 2b)")
print("== controls (same function)")
def newest_run(stream):
    """The newest timed NEEDLE line in any retained file, searching files newest-first."""
    files = [f for f in glob.glob(f"{D}/{stream}__*.log*") + [f"{D}/{stream}.log"] if os.path.isfile(f)]
    floor = now - timedelta(days=8)          # exceeds out-stream retention, so clips nothing (r5); not a cadence
    for s, f in sorted(((first_ts(f), f) for f in files), reverse=True):
        if s < floor: break
        rc, out, err = sh(f"zcat -f '{f}' | grep -F '{NEEDLE}'")
        if rc not in (0, 1): raise SystemExit(f"FAIL: control discovery read of {f} rc {rc}: {err.strip()}")
        times = [p(m.group(1)) for m in (TS.match(l) for l in out.splitlines()) if m]
        if times: return max(times), os.path.basename(f)
    return None
run = newest_run("out")
if run is None:
    print("-- POSITIVE: no out file starting in the last 8 days holds a timed " + NEEDLE + " line")
    print("CONTROL+ UNAVAILABLE: no file in the bounded search reaches a known run (no [11.7D] run inside out-stream retention -- runs are irregular -- not a blind instrument); HOLD")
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
print("CONTROL- " + ("PASS" if r is None else "FAIL: files were selected for a window before every retained file"))
PY
