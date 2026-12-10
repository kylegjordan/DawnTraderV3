#!/usr/bin/env bash
# B-WORKFLOW-TRIM OBJ-2 (KD-232): wait for CI on one commit and report the four jobs.
# usage: bash scripts/crew-tooling/chores/ci-wait.sh <40-char sha> [timeout-seconds, default 1800]
# Run it in the background. It reads CI only; it never re-runs anything.
# EXIT TABLE (the one table; the scope and the self-test use it):
#   0  all four required jobs concluded success, and the job set on the run is exactly those four
#   1  a job concluded failure
#   2  timeout: a run exists and is still going
#   3  no run found for the sha within the timeout (the push may never have reached GitHub)
#   4  a job concluded neither success nor failure (cancelled, skipped, neutral, timed_out, action_required, stale)
#   5  the job set on the run differs from the four names (renamed, added or missing job)
#   6  superseded: the run completed with NO jobs (cancelled in the queue when a newer push replaced it); grade the head
#   64 usage · 66 gh failed
# Run selection: only the workflow named CI; of its runs on this sha, the newest (highest id). gh run view returns that
# run's latest attempt, so a re-run is graded on its re-run. A job with no conclusion yet means still going, never green.
set -u
SCRIPT=ci-wait; . "$(dirname "$0")/_ledger.sh"
SHA=${1:-}; T=${2:-1800}; POLL=${CI_WAIT_POLL:-30}
[[ "$SHA" =~ ^[0-9a-f]{40}$ ]] || chore_fail usage 64 "give the full 40-character sha"
GH=${GH:-gh}; command -v "$GH" >/dev/null || GH="/c/Program Files/GitHub CLI/gh.exe"
REQ=("TypeScript Check (baseline gate)" "Test Suite" "Build" "Docker Build")
END=$(( $(date +%s) + T ))
while :; do
  RUN=$("$GH" run list --commit "$SHA" --workflow CI --json databaseId,status --jq 'sort_by(.databaseId) | last | select(.) | "\(.databaseId) \(.status)"') || chore_fail gh 66 "gh run list failed"
  [ "${RUN#* }" = completed ] && break
  if [ "$(date +%s)" -ge "$END" ]; then
    [ -n "$RUN" ] || chore_fail no-run 3 "no CI run found for $SHA in ${T}s: check the push reached GitHub"
    chore_fail timeout 2 "CI still running on $SHA after ${T}s: run $RUN"
  fi
  sleep "$POLL"
done
JOBS=$("$GH" run view "${RUN%% *}" --json jobs --jq '.jobs[] | "\(.name)\t\(.conclusion)"') || chore_fail gh 66 "gh run view failed"
printf '%s\n' "$JOBS"
[ -n "$JOBS" ] || chore_fail superseded 6 "run ${RUN%% *} on $SHA ended with no jobs (cancelled in the queue by a newer push): wait on the branch head instead"
[ "$(cut -f1 <<<"$JOBS" | sort -u)" = "$(printf '%s\n' "${REQ[@]}" | sort)" ] || chore_fail job-set 5 "job set differs from the four: $(cut -f1 <<<"$JOBS" | sort -u | tr '\n' ',')"
grep -q $'\t''failure$' <<<"$JOBS" && chore_fail red 1 "CI failed on $SHA"
grep -qv $'\t''success$' <<<"$JOBS" && chore_fail not-success 4 "a job ended neither success nor failure on $SHA"
echo "CI GREEN 4/4 $SHA"; chore_ok green
