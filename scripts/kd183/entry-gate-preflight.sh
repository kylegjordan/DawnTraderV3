#!/bin/bash
# KD-183 B-XSTOCK-INTAKE-SELF-RECOVERY drill preflight, Step 7 doc section 5.13(d) and (e).
# Reads which ENTRY_GATE_EVIDENCE_WINDOWS_UTC value the RUNNING app loaded, with positive controls.
# Why not /proc/<pid>/environ: the app loads .env through node --env-file (ecosystem.config.cjs),
# which never writes the process environment, so that read is empty whatever is loaded (PM, Langston item 3).
# Run on staging as root:  bash entry-gate-preflight.sh <drill date YYYY-MM-DD>
# Prints no secret: only this one variable's value and a yes/no that .env loaded.
# Last line is GO or NO-GO. The date must be today (UTC) and a registered drill date, or it is NO-GO
# (Langston, 2026-12-24: a run naming another date would be silent about the day the lock is taken).
set -u; D=${1:?drill date YYYY-MM-DD}; APP=/home/deploy/dawntrader; ENVF=$APP/.env
PID=$(su - deploy -c 'pm2 pid dawntrader' | tail -1); NOW=$(date -u +%s)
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
python3 - "$D" "$FIX" "$LIVE" "$BEFORE" "$INENV" <<'PY'
import sys, json, datetime as dt
d, fix, live, before, inenv = sys.argv[1], json.loads(sys.argv[2]), json.loads(sys.argv[3]), sys.argv[4], sys.argv[5]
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
h = hits(live["value"], d)
print("overlapping_drill_window=", h or "none")
if h: why.append("a D window overlaps 14:30-15:30Z on " + d)
print("GO" if not why else "NO-GO: " + "; ".join(why))
PY
