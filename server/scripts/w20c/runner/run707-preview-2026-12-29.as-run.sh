#!/usr/bin/env bash
# CC-B, #707 preview read, Dec 29 03:20Z-08:00Z (PM go 2026-12-28T18:29Z). One-shot, unattended.
# Re-checks the harness checkout, the serving process and the prewarm, waits out LIVE pool contention until 05:00Z,
# runs the graded read, then the offline engine step. Posts start and end; no numbers (PM: store-arm numbers stay out of
# anything Kyle sees until Langston rules). DRY=1 stops after the checks and posts nothing.
set -u
S=C:/Users/kyleg/AppData/Local/Temp/claude/ae0590f5bb2bfc18/0fe1c46a-a390-40b1-92b3-b160c6024f60/scratchpad
F=$S/floor
LOG=$S/707-1229-job.log
DRY=${DRY:-0}
[ "$DRY" = 1 ] || exec >>"$LOG" 2>&1
export DATABASE_URL=postgres://none@127.0.0.1:1/none   # the harness imports the app's db module; it never connects
HARNESS=7f11e6c0cc816c8b0a4fb1f64ed3d4594bfea7b4
SERVING=cb572666b8526b8cb81b48d6fb9374c825a29246
PID_EXPECT="153873 731"
DEADLINE=$(date -u -d 2026-12-29T05:00:00Z +%s)
ts() { date -u +%FT%TZ; }
post() {
  if [ "$DRY" = 1 ]; then echo "[DRY post] $1"; return; fi
  printf '%s' "$1" > "$S/ccb_job_msg.txt"
  scp -q "$S/ccb_job_msg.txt" root@204.168.141.77:/tmp/ccb_job.txt \
    && ssh root@204.168.141.77 'cc-send --sender "NEW Claude" --message "$(cat /tmp/ccb_job.txt)"' | tail -1
}
echo "== job start $(ts) DRY=$DRY"
if [ "$DRY" != 1 ] && [ "$(date -u +%s)" -ge "$DEADLINE" ]; then
  post "PM Claude — #707 preview read SLIPPED: the job started late, at $(ts), past the 05:00Z cutoff. Nothing read."; exit 0
fi
cd "$F" || { post "PM Claude — #707 preview read did NOT start: the harness checkout is missing."; exit 1; }
head=$(git rev-parse HEAD)
dirty=$(git status --porcelain --untracked-files=no)
if [ "$head" != "$HARNESS" ] || [ -n "$dirty" ]; then
  post "PM Claude — #707 preview read did NOT start: the harness checkout is at $head (expected $HARNESS) or has changes."; exit 1
fi
proc=$(ssh -o BatchMode=yes root@188.245.193.8 "su - deploy -c 'pm2 jlist'" | python -c "import sys,json; p=[x for x in json.load(sys.stdin) if x['name']=='dawntrader'][0]; print(p['pid'], p['pm2_env']['restart_time'])")
echo "process: $proc"
if [ "$proc" != "$PID_EXPECT" ]; then
  post "PM Claude — #707 preview read did NOT start: the app restarted since the prewarm window was measured (pid/restarts now $proc, was $PID_EXPECT). A restart reruns the prewarm, so the measured window is stale. Nothing read; I re-measure and rebook."; exit 1
fi
pw=$(ssh -o BatchMode=yes root@188.245.193.8 "grep -h 'PREWARM_RESTART\] OK\|PREWARM_SHUTDOWN\] OK' /var/log/dawntrader/out.log | tail -1")
echo "prewarm lines in the current log: ${pw:-none}"
if [ -n "$pw" ]; then
  post "PM Claude — #707 preview read did NOT start: a prewarm ran after the one the arguments were measured from ($pw). Nothing read; I re-measure and rebook."; exit 1
fi
[ "$DRY" = 1 ] && { npx tsx .cc-b-local/pool.ts 2>&1 | grep POOL; echo "DRY: checks done"; exit 0; }
# keep the laptop awake for the read (ES_CONTINUOUS|ES_SYSTEM_REQUIRED), released when the job exits
powershell.exe -NoProfile -Command "Add-Type -Name P -Namespace W -MemberDefinition '[DllImport(\"kernel32.dll\")] public static extern uint SetThreadExecutionState(uint f);'; [W.P]::SetThreadExecutionState(2147483649) | Out-Null; Start-Sleep -Seconds 16200" &
AWAKE=$!
trap 'kill $AWAKE 2>/dev/null' EXIT

attempt=0; started=0; rc=1; OUT=
while :; do
  if [ "$(date -u +%s)" -ge "$DEADLINE" ]; then
    if [ $attempt = 0 ] && [ $started = 0 ] && ! [ -s "$S/707-1229-pool.log" ]; then
      post "PM Claude — #707 preview read SLIPPED: the job started late, at $(ts), past the 05:00Z cutoff. Nothing read."; exit 0
    fi
    post "PM Claude — #707 preview read SLIPPED: live pool contention held the start until 05:00Z (attempts: $attempt). Nothing graded."; exit 0
  fi
  if npx tsx .cc-b-local/pool.ts 2>&1 | grep POOL | tee -a "$S/707-1229-pool.log" | grep -q "POOL OK"; then
    attempt=$((attempt + 1)); OUT=$S/707-1229-a$attempt
    if [ $started = 0 ]; then
      post "PM Claude — #707 preview read STARTED $(ts), no live pool contention at start. Graded (--expect-serving cb572666b), harness $HARNESS; prewarm window and the item-2 control measured by hand at 18:40Z. Unattended; I post again when it ends."
      started=1
    fi
    npx tsx server/scripts/w20c/regime-ab-707-read.ts --out "$OUT" \
      --moments-from 2026-12-28T14:30:00Z --moments-to 2026-12-28T21:00:00Z --step-minutes 15 \
      --history-days 6 --chunk 60 --max-calls 120 --atr-end 2026-12-28T21:00:00Z \
      --control-from 2026-12-29T00:00:00Z --control-to 2026-12-29T03:00:00Z \
      --expect-serving "$SERVING" \
      --recount-from 2026-12-28T01:00:00Z --recount-to 2026-12-29T03:00:00Z \
      --last-prewarm 2026-12-28T01:05:05Z --first-writeback 2026-12-28T01:05:07Z \
      --prewarm-captured-from 2026-12-28T01:00:00Z --prewarm-captured-to 2026-12-28T01:05:05Z \
      > "$OUT.log" 2>&1
    rc=$?
    calls=$(python -c "import json,sys; print(len(json.load(open(sys.argv[1])).get('calls',[])))" "$OUT/run.json" 2>&1 || echo "?")
    echo "attempt $attempt rc=$rc calls=$calls $(ts)"
    if [ $rc -ne 0 ] && [ "$calls" = 0 ] && grep -q "pool rule stop" "$OUT.log"; then sleep 300; continue; fi
    break
  fi
  sleep 300
done
status=$(python -c "import json,sys; print(json.load(open(sys.argv[1])).get('status'))" "$OUT/run.json" 2>&1)
if [ $rc -ne 0 ]; then
  reason=$(grep -m1 "REGIME-AB READ FAILED" "$OUT.log" | cut -c1-300)
  post "PM Claude — #707 preview read ENDED $(ts) WITHOUT a complete result: run.json status $status. ${reason:-see the log}. Files kept as they are for inspection; nothing retried."; exit 1
fi
REGIME_AB_DIR="$OUT" npx vitest run -c vitest.w20c.config.ts server/scripts/w20c/regime-ab-707.w20c.ts > "$OUT-engine.log" 2>&1
erc=$?
post "PM Claude — #707 preview read ENDED $(ts): run.json status $status, read exit 0; the offline engine step exit $erc. Results stay off the channel until Langston has ruled on my 18:26Z answer; the write-up follows from the files."
echo "== job end $(ts)"
