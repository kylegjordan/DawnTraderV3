#!/usr/bin/env bash
# B-WORKFLOW-TRIM OBJ-2 (KD-232): wait for CI on one commit and report every required job (REQ below).
# B-CI-SPLIT-SLOW-TESTS (KD-257): REQ grew from four jobs to six, then seven (P-10); the summary line prints the count from REQ.
# usage: bash scripts/crew-tooling/chores/ci-wait.sh <40-char sha> [timeout-seconds, default 1800]
# Run it in the background. It reads CI only; it never re-runs anything.
# EXIT TABLE (the one table; the scope and the self-test use it):
#   0  every job in REQ concluded success, and the job set on the run is exactly REQ
#   1  a job concluded failure
#   2  timeout: a run exists and is still going
#   3  no run found for the sha within the timeout (the push may never have reached GitHub)
#   4  a job concluded neither success nor failure (cancelled, skipped, neutral, timed_out, action_required, stale)
#   5  the job set on the run differs from REQ (renamed, added or missing job; a run from before the
#      B-CI-SPLIT-SLOW-TESTS cut-over has the old four, and one from before its P-10 job has six; both land here)
#   6  superseded: the run completed with NO jobs and conclusion cancelled (most often cancelled in the queue by a newer
#      push; a manual cancel looks the same, so the message says both); grade the head
#   7  no-jobs: the run completed with NO jobs and any other conclusion (e.g. startup_failure, a bad workflow file at
#      this sha); read the run, do not move to the head
#   64 usage · 66 gh failed
# Run selection: only the workflow named CI; of its runs on this sha, the newest (highest id). gh run view returns that
# run's latest attempt, so a re-run is graded on its re-run. A job with no conclusion yet means still going, never green.
set -u
SCRIPT=ci-wait; . "$(dirname "$0")/_ledger.sh"
SHA=${1:-}; T=${2:-1800}; POLL=${CI_WAIT_POLL:-30}
[[ "$SHA" =~ ^[0-9a-f]{40}$ ]] || chore_fail usage 64 "give the full 40-character sha"
CHORE_CI_TARGET=$SHA
GH=${GH:-gh}; command -v "$GH" >/dev/null || GH="/c/Program Files/GitHub CLI/gh.exe"
REQ=("TypeScript Check (baseline gate)" "Test Suite" "Build" "Docker Build" "Mutation tests (dt-sql)" "Mutation tests (birth cap)" "Mutation tests (Token Watch P10)")
END=$(( $(date +%s) + T ))
while :; do
  RUN=$("$GH" run list --commit "$SHA" --workflow CI --json databaseId,status,conclusion --jq 'sort_by(.databaseId) | last | select(.) | "\(.databaseId) \(.status) \(.conclusion)"') || chore_fail gh 66 "gh run list failed for $SHA"
  read -r RID RST RCO <<<"$RUN"
  [ "${RST:-}" = completed ] && break
  if [ "$(date +%s)" -ge "$END" ]; then
    [ -n "$RUN" ] || chore_fail no-run 3 "no CI run found for $SHA in ${T}s: check the push reached GitHub"
    chore_fail timeout 2 "CI still running on $SHA after ${T}s: run $RID $RST"
  fi
  sleep "$POLL"
done
JOBS=$("$GH" run view "$RID" --json jobs --jq '.jobs[] | "\(.name)\t\(.conclusion)"') || chore_fail gh 66 "gh run view failed for $SHA"
printf '%s\n' "$JOBS"
if [ -z "$JOBS" ]; then   # the cause is read from the run's conclusion (A-2, Langston 1580733752542232755), never assumed
  [ "$RCO" = cancelled ] && chore_fail superseded 6 "run $RID on $SHA was cancelled with no jobs (a newer push replaced it in the queue, or a manual cancel): wait on the branch head instead"
  chore_fail no-jobs 7 "run $RID on $SHA completed with no jobs, conclusion ${RCO:-none}: read the run (a bad workflow file at this sha looks like this); do not move to the head"
fi
[ "$(cut -f1 <<<"$JOBS" | sort -u)" = "$(printf '%s\n' "${REQ[@]}" | sort)" ] || chore_fail job-set 5 "job set differs from the ${#REQ[@]} required on $SHA (B-CI-SPLIT-SLOW-TESTS made it seven; a run before its cut-over has four, one before its P-10 job six): $(cut -f1 <<<"$JOBS" | sort -u | tr '\n' ',')"
grep -q $'\t''failure$' <<<"$JOBS" && chore_fail red 1 "CI failed on $SHA"
grep -qv $'\t''success$' <<<"$JOBS" && chore_fail not-success 4 "a job ended neither success nor failure on $SHA"
chore_ok green || exit $?
echo "CI GREEN ${#REQ[@]}/${#REQ[@]} $SHA"
