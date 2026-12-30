#!/usr/bin/env bash
# Run a reviewed chore from its Git blob. The path locates its helpers and labels the call.
set -u
path=${1:-}; blob=${2:-}
case "$path" in
  scripts/crew-tooling/chores/stage.sh|scripts/crew-tooling/chores/commit-push.sh|scripts/crew-tooling/chores/ci-wait.sh) ;;
  *) echo 'Use a repo-relative stage.sh, commit-push.sh or ci-wait.sh path' >&2; exit 64;;
esac
[[ "$blob" =~ ^[0-9a-f]{40}$ ]] || { echo 'Give the approved script blob SHA' >&2; exit 64; }
shift 2
unset CHORE_INVOCATION_ID
if [ "${1:-}" = --receipt-id ]; then
  [[ "${2:-}" =~ ^[0-9a-f]{32}$ ]] || { echo 'Give a unique 32-hex-digit receipt ID' >&2; exit 64; }
  export CHORE_INVOCATION_ID=$2
  shift 2
fi
# Preserve trailing newlines so the receipt hashes exactly the script bytes Bash executes.
program=$(git cat-file blob "$blob" && printf '.') || exit 80
exec bash -c "${program%.}" "$path" "$@"
