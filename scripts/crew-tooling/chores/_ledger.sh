# B-WORKFLOW-TRIM OBJ-6: shared run record for the chore scripts (sourced, never run).
# One JSON line per run in ~/.claude/chore-runs.jsonl: time, script, clone, exit code, the stage
# that ended it. This is the mistake/repair monitor Kyle asked for (KD-232); never remove a line.
CHORE_LEDGER="${CHORE_LEDGER:-$HOME/.claude/chore-runs.jsonl}"
_chore_clone() { git rev-parse --show-toplevel || pwd; }
# Which crew ran it (KD-246, both crews share the clones): Claude Code sets CLAUDECODE, Codex sets CODEX_THREAD_ID.
_chore_crew() { if [ -n "${CLAUDECODE:-}" ]; then echo claude; elif [ -n "${CODEX_THREAD_ID:-}" ]; then echo codex; else echo unknown; fi; }
# Capture the entry script before work starts. A checkout can replace its file while a wait is running.
CHORE_BLOB=$(git hash-object "$0") || { echo "CHORE-FAIL $SCRIPT stage=receipt: cannot fingerprint the launch script" >&2; exit 80; }
readonly CHORE_BLOB
CHORE_CI_TARGET=
chore_ledger() { # <exit> <stage>
  printf '{"ts":"%s","script":"%s","blob":"%s","clone":"%s","head":"%s","exit":%s,"stage":"%s","crew":"%s","ci_target":"%s"}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$SCRIPT" "$CHORE_BLOB" "$(_chore_clone)" \
    "$(git rev-parse HEAD)" "$1" "$2" "$(_chore_crew)" "${CHORE_CI_TARGET:-}" >> "$CHORE_LEDGER"
}
chore_fail() { # <stage> <exit> <message>
  echo "CHORE-FAIL $SCRIPT stage=$1: $3" >&2; chore_ledger "$2" "$1"; exit "$2"
}
chore_ok() { chore_ledger 0 "${1:-done}"; }
