#!/bin/sh
# B-NETEV-REFUSAL-INSTRUMENT (row 152) — the only supported entry path for the R-4 index attach.
#
# Takes the B75 retention sweep's own kernel lock (same file, same descriptor form as
# b75-retention-run.sh) for the whole run. The sweep drops the oldest signal_eval_archive
# partition with no lock timeout; holding its lock means the sweep can never start while a
# partition is being indexed. Unlike the sweep launcher this one REFUSES (exit 1) when the
# lock is held: an operator ran it by hand and must be told it did nothing.

set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
ROOT_DIR=$(CDPATH= cd -- "$SCRIPT_DIR/../.." && pwd)
LOCK_FILE=${B75_SWEEP_LOCK_FILE:-/tmp/b75-retention-sweep.lock}

exec 9>>"$LOCK_FILE"
if ! /usr/bin/flock -n 9; then
  echo "[NETEV_INDEX_ATTACH] refused: the B75 sweep (or another attach run) holds the kernel lock; run again after it finishes"
  exit 1
fi

export B75_SWEEP_LOCK_HELD=1
cd "$ROOT_DIR"

exec /usr/bin/npx tsx server/scripts/b-netev-refusal-index-attach.ts "$@"
