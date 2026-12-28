#!/bin/bash
# KD-183 B-XSTOCK-INTAKE-SELF-RECOVERY drill preflight, Step 7 doc section 5.13(d) and (e).
# Reads which ENTRY_GATE_EVIDENCE_WINDOWS_UTC value the RUNNING app loaded, with positive controls.
# Why not /proc/<pid>/environ: the app loads .env through node --env-file (ecosystem.config.cjs),
# which never writes the process environment, so that read is empty whatever is loaded (PM, Langston item 3).
# Run on staging as root:  bash entry-gate-preflight.sh <drill date YYYY-MM-DD>
# Prints no secret: only this one variable's value and a yes/no that .env loaded.
# Last line is GO or NO-GO; anything else (a traceback, no line) is NO-GO. The date must be today (UTC) and a registered drill date, or it is NO-GO
# (Langston, 2026-12-24: a run naming another date would be silent about the day the lock is taken).
set -u; D=${1:?drill date YYYY-MM-DD}; APP=/home/deploy/dawntrader; ENVF=$APP/.env
PID=$(su - deploy -c 'pm2 pid dawntrader' | tail -1); NOW=$(date -u +%s)
case "$PID" in ''|0|*[!0-9]*) echo "NO-GO: no running dawntrader pid (got '$PID')"; exit 1;; esac
# The app's --env-file path is RELATIVE and resolves against pm2's pm_cwd; /proc/<pid>/cmdline does not carry
# node_args, so pin the file from pm2's own definition (Langston 1585634726486745171 item 1).
PMDEF=$(su - deploy -c 'pm2 jlist' | python3 -c '
import sys,json,os
# Every entry named dawntrader is read, not the first: the gate needs exactly one, and its pid must be the pid
# whose .env mtime is compared below (Langston 1585649381137322046 gap 2: a restart or a second entry between
# the two reads would describe a different process).
m=[p for p in json.load(sys.stdin) if p.get("name")=="dawntrader"]
e=m[0].get("pm2_env",{}) if len(m)==1 else {}
cwd=e.get("pm_cwd",""); a=e.get("node_args") or []
f=[x.split("=",1)[1] for x in a if x.startswith("--env-file=")]
print(json.dumps({"entries":len(m),"pid":m[0].get("pid") if len(m)==1 else None,"node_args":a,"pm_cwd":cwd,
                  "env_file":os.path.realpath(os.path.join(cwd,f[0])) if len(f)==1 else None}))')
echo "pm2_definition=$PMDEF"
START=$((NOW - $(ps -o etimes= -p "$PID" | tr -d ' '))); MT=$(stat -c %Y "$ENVF")
BEFORE=$([ "$MT" -lt "$START" ] && echo yes || echo no)
echo "pid=$PID start=$(date -u -d @$START +%FT%TZ) env_mtime=$(date -u -d @$MT +%FT%TZ) env_written_before_start=$BEFORE"
# A value already in the process environment would override .env (node --env-file does not overwrite).
INENV=$(tr '\0' '\n' < /proc/$PID/environ | grep -c '^ENTRY_GATE_EVIDENCE_WINDOWS_UTC=')
echo "name_in_process_environ=$INENV"
JS='const v=process.env.ENTRY_GATE_EVIDENCE_WINDOWS_UTC;const c=process.env.DATABASE_URL;console.log(JSON.stringify({value:v===undefined?null:v,control_file_loaded:typeof c==="string"&&c.length>0}))'
FX=$(mktemp); trap 'rm -f "$FX"' EXIT
printf 'ENTRY_GATE_EVIDENCE_WINDOWS_UTC=2026-12-29T14:28:00Z/2026-12-29T20:58:00Z\n' > "$FX"; chmod 644 "$FX"
FIX=$(su deploy -s /bin/bash -c "env -i PATH=/usr/bin:/bin node --env-file=$FX -e '$JS'")
LIVE=$(su deploy -s /bin/bash -c "cd $APP && env -i PATH=/usr/bin:/bin node --env-file=$ENVF -e '$JS'")
echo "fixture=$FIX"; echo "live=$LIVE"
PID2=$(su - deploy -c 'pm2 pid dawntrader' | tail -1)
python3 - "$D" "$FIX" "$LIVE" "$BEFORE" "$INENV" "${PMDEF:-null}" "$(realpath "$ENVF")" "$PID" "$PID2" <<'PY'
import sys, json, datetime as dt
d, fix, live, before, inenv = sys.argv[1], json.loads(sys.argv[2]), json.loads(sys.argv[3]), sys.argv[4], sys.argv[5]
pmdef, envf, pid1, pid2 = json.loads(sys.argv[6]), sys.argv[7], sys.argv[8], sys.argv[9]
p = lambda s: dt.datetime.strptime(s, "%Y-%m-%dT%H:%M:%SZ")
def hits(value, day):
    # Collection runs from start-2 min (guard) to end+15 min drain+2 min guard (entry-gate-evidence.ts).
    # Raw intervals are checked, not D's parser: a value the parser rejects collects nothing, so this is a superset.
    a, b, out = p(day + "T14:30:00Z"), p(day + "T15:30:00Z"), []
    for iv in [x for x in (value or "").split(",") if x]:
        try: s, e = [p(t) for t in iv.split("/")]
        except Exception: out.append(iv + " (unparsed, treated as overlapping)"); continue
        if s - dt.timedelta(minutes=2) < b and e + dt.timedelta(minutes=17) > a: out.append(iv)
    return out
why = []
REGISTERED = ("2026-12-28", "2027-01-04", "2027-01-05")
today = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d")
print("drill_date=" + d, "today_utc=" + today, "registered=" + ",".join(REGISTERED))
if d != today: why.append("drill date " + d + " is not today (UTC " + today + ")")
if d not in REGISTERED: why.append("drill date " + d + " is not a registered drill date")
if fix["value"] != "2026-12-29T14:28:00Z/2026-12-29T20:58:00Z": why.append("control: fixture value not read back")
if not hits(fix["value"], "2026-12-29"): why.append("control: overlap test missed the fixture on 2026-12-29")
if hits(fix["value"], "2026-12-28"): why.append("control: overlap test hit the fixture on 2026-12-28")
if not live["control_file_loaded"]: why.append("control: .env did not load in the reader")
if before != "yes": why.append(".env changed after the app started; loaded value unknown")
if inenv != "0": why.append("variable is in the process environment; it overrides .env, read it there")
print("pm2_entries=" + str(pmdef and pmdef.get("entries")), "pm2_pid=" + str(pmdef and pmdef.get("pid")), "pid_at_start=" + pid1, "pid_at_end=" + pid2)
if not pmdef or pmdef.get("entries") != 1: why.append("pm2 lists " + str(pmdef and pmdef.get("entries")) + " entries named dawntrader, not exactly one")
elif str(pmdef.get("pid")) != pid1: why.append("pm2's dawntrader entry has pid " + str(pmdef.get("pid")) + ", not the pid " + pid1 + " whose .env age was compared")
if pid2 != pid1: why.append("the app restarted during the preflight (pid " + pid1 + " then " + pid2 + ")")
if not pmdef or pmdef.get("env_file") != envf:
    why.append("the running app's pm2 definition does not load " + envf + " (got " + str(pmdef and pmdef.get("env_file")) + ")")
# Not a gate arm (Langston item 2): an empty or unexpected value cannot overlap the band, so it must not spend a
# drill date, but from the Dec 25 release on, D's registered set should be loaded; say so if it is not.
D_SET = {("2026-12-29T14:30:00Z","2026-12-29T21:00:00Z"),("2026-12-30T14:30:00Z","2026-12-30T21:00:00Z"),
         ("2026-12-31T14:30:00Z","2026-12-31T21:00:00Z"),("2027-01-06T14:30:00Z","2027-01-06T21:00:00Z")}
ivs = [x for x in (live["value"] or "").split(",") if x]
got = set(tuple(x.split("/", 1)) for x in ivs if "/" in x)
print("loaded_interval_count=", len(ivs))
if got != D_SET: print("WARN (not a gate arm): loaded value is " + ("empty" if not ivs else "not the registered D set") + "; check the release appended D")
h = hits(live["value"], d)
print("overlapping_drill_window=", h or "none")
if h: why.append("a D window overlaps 14:30-15:30Z on " + d)
print("GO" if not why else "NO-GO: " + "; ".join(why))
PY
