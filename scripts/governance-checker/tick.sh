#!/usr/bin/env bash
# B-CHECKER-REPACK-KILL (row 1j2, KD-264, #1278) — one governance-checker tick, under one lock.
#
# Installed BY COPY to /usr/local/bin/governance-checker-tick and checked by hash (README "Clone upkeep"). It is
# never run from the clone: the tick's own merge rewrites the clone, and a script must not be rewritten mid-run.
# The unit's drop-in (governance-checker.service.d/20-auto-redeploy.conf) makes this the tick's ONLY command.
#
# WHAT IT FIXES. Git 2.43 ends a fetch or a merge by starting its automatic cleanup in the background. When the
# tick then ended, systemd killed that cleanup part-way (the default KillMode=control-group), and the half-written
# pack was left on disk: 15 such files, 4.15 GiB, on Dec 23 (pre-audit A2/A3). So:
#   1. The automatic cleanup is switched off for EVERY git command the tick runs — the fetch, the merge and the
#      poller's own fetch (checker.mjs resolveGovRefSha) — through git's environment variables, which the poller
#      inherits because this script execs it (P1). Nothing is written to the clone's config.
#   2. The cleanup runs instead in its own unit (governance-checker-gc.service), in the foreground, under the same
#      lock, so it never runs inside a tick and a tick never runs over it.
#
# THE LOCK. Held for the whole tick: taken here, then inherited by the poller through exec, so it is released only
# when the poller exits. The gc never waits for it (flock -n); a tick waits at most GOV_LOCK_WAIT_S seconds (90,
# inside TimeoutStartSec=300, set by this batch's drop-in: the poller alone has run 29 s, max of 1,083 spans, so the
# base unit's 120 s left too little; Step 4 C-2). A tick
# that cannot get it exits 0 having graded nothing; the checker grades a ref, not an event, so the next tick grades
# everything this one would have, and two skips in a row page through the heartbeat (60 min of silence).
#
# NON-FATAL, AS BEFORE (B-GOV-INTEGRITY-0 OBJ-0): a failed fetch or merge still runs the poller on the code it has;
# the poller's own fetch then raises gov-fetch-failed, and the drift canary flags code that did not update.
#
# Overrides exist for the test harness only (test_repack_kill.py); the installed unit sets none of them.
set -u

CLONE="${GOV_CLONE:-/opt/governance-checker/DawnTraderV3}"
LOCK="${GOV_LOCK:-/var/lock/governance-checker.lock}"
WAIT_S="${GOV_LOCK_WAIT_S:-90}"
BRANCH="${GOV_MERGE_REF:-origin/migration/aws-supabase}"
POLLER=(/usr/bin/node scripts/governance-checker/poller.mjs)
if [ -n "${GOV_POLLER_CMD:-}" ]; then read -r -a POLLER <<< "$GOV_POLLER_CMD"; fi

cd "$CLONE" || { echo "[gov-tick] cannot enter the clone $CLONE; tick not run" >&2; exit 1; }

exec 9>>"$LOCK" || { echo "[gov-tick] cannot open the lock $LOCK; tick not run" >&2; exit 1; }
if ! flock -w "$WAIT_S" 9; then
  echo "[gov-tick] gc running, tick skipped (lock $LOCK held for ${WAIT_S}s)"
  exit 0
fi

# P1. GIT_CONFIG_COUNT replaces any earlier list wholesale, and a -c on the command line (GIT_CONFIG_PARAMETERS)
# outranks it, so the run asserts the values actually in effect rather than trusting the count (r5 fence).
export GIT_CONFIG_COUNT=2
export GIT_CONFIG_KEY_0=gc.auto GIT_CONFIG_VALUE_0=0
export GIT_CONFIG_KEY_1=maintenance.auto GIT_CONFIG_VALUE_1=false
got_gc=$(git config --get gc.auto); got_mt=$(git config --get maintenance.auto)
if [ "$got_gc" != "0" ] || [ "$got_mt" != "false" ]; then
  echo "[gov-tick] REFUSED: automatic cleanup not off in this environment (gc.auto=${got_gc:-unset}" \
       "maintenance.auto=${got_mt:-unset}); running git here would start the cleanup this unit kills" >&2
  exit 78
fi

git fetch --quiet origin || echo "[gov-tick] fetch failed (non-fatal; the poller's own fetch will flag it)" >&2
git merge --ff-only --quiet "$BRANCH" || echo "[gov-tick] merge --ff-only failed (non-fatal; the drift canary flags it)" >&2

exec "${POLLER[@]}"
