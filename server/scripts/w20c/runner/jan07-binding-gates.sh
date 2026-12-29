#!/usr/bin/env bash
# Source from the pinned harness checkout. The dated launcher supplies the
# identity and reader/engine receipt commands. Sourcing this file does no I/O.

probe_binding_pool() {
  node --import tsx server/scripts/w20c/runner/pool-check.ts --before-epoch-ms "$1"
}

wait_for_binding_pool() {
  local earliest="$1" cutoff="$2" retry="$3"
  local now receipt status evidence
  local cleared='^[0-9T:.-]+Z POOL OK \(no live contention\)$'
  local busy='^[0-9T:.-]+Z POOL HOLD: a pool alert is active, so the run does not start: .+$'

  while :; do
    now=$(utc_seconds) || return 1
    if (( now < earliest || now >= cutoff )); then
      printf '%s\n' 'Outside the registered pre-start interval' >&2
      return 75
    fi
    status=0
    receipt=$(probe_binding_pool "$((cutoff * 1000))" 2>&1) || status=$?
    printf '%s\n' "$receipt" >&2
    now=$(utc_seconds) || return 1
    if (( now < earliest || now >= cutoff )); then
      printf '%s\n' 'Pool probe finished outside the registered pre-start interval' >&2
      return 75
    fi
    evidence=$(printf '%s\n' "$receipt" | grep -E '^[0-9T:.-]+Z POOL (OK|HOLD)' || :)
    if [[ "$evidence" == *$'\n'* ]]; then
      printf '%s\n' 'Conflicting or repeated pool receipts' >&2
      return 1
    fi
    if (( status == 0 )); then
      if [[ "$evidence" =~ $cleared ]]; then
        return 0
      fi
      printf '%s\n' 'Expected one unambiguous pool clearance' >&2
      return 1
    fi
    if (( status != 3 )) || [[ "$retry" != yes || ! "$evidence" =~ $busy ]]; then
      return "$status"
    fi
    if (( now + 300 >= cutoff )); then
      printf '%s\n' 'No five-minute retry fits before the registered cutoff' >&2
      return 75
    fi
    wait_five_minutes || return 1
  done
}

run_binding_pipeline() {
  local custody="$1" earliest="$2" cutoff="$3" retry="$4"
  local out="$custody/read" now

  # The reader requires an empty destination. Keep our logs beside it.
  (umask 077; mkdir -- "$custody") || return 1
  preflight_binding_identity > "$custody/preflight.log" 2>&1 || return $?
  wait_for_binding_pool "$earliest" "$cutoff" "$retry" > "$custody/pool.log" 2>&1 || return $?

  # Pool clearance can arrive just before the deadline. Check again at dispatch.
  now=$(utc_seconds) || return 1
  if (( now < earliest || now >= cutoff )); then
    printf '%s\n' 'Outside the registered window at reader dispatch' >&2
    return 75
  fi
  collect_binding_read "$out" > "$custody/read.log" 2>&1 || return $?
  verify_binding_read "$out" > "$custody/read-receipt.json" 2> "$custody/read-receipt.err" || return $?
  test -s "$custody/read-receipt.json" || return 1
  run_binding_engine "$out" > "$custody/engine.log" 2>&1 || return $?
  verify_binding_results "$out" > "$custody/result-receipt.pending.json" 2> "$custody/result-receipt.err" || return $?
  test -s "$custody/result-receipt.pending.json" || return 1
  mv -- "$custody/result-receipt.pending.json" "$custody/result-receipt.json"
}
