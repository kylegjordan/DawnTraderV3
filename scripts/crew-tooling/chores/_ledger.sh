# B-WORKFLOW-TRIM OBJ-6: shared run record for the chore scripts (sourced, never run).
# One JSON line per run in ~/.claude/chore-runs.jsonl: time, script, clone, exit code, the stage
# that ended it. This is the mistake/repair monitor Kyle asked for (KD-232); never remove a line.
CHORE_LEDGER="${CHORE_LEDGER:-$HOME/.claude/chore-runs.jsonl}"
_chore_clone() { git rev-parse --show-toplevel || pwd; }
# Which crew ran it (KD-246, both crews share the clones): Claude Code sets CLAUDECODE, Codex sets CODEX_THREAD_ID.
_chore_crew() { if [ -n "${CLAUDECODE:-}" ]; then echo claude; elif [ -n "${CODEX_THREAD_ID:-}" ]; then echo codex; else echo unknown; fi; }
# Only a script presented to Bash as immutable text can attest which bytes executed.
# Normal path invocations retain the existing file fingerprint as an observational field.
CHORE_BLOB_ATTESTED=false
if [[ -n ${BASH_EXECUTION_STRING:-} ]]; then
  CHORE_BLOB=$(printf '%s' "$BASH_EXECUTION_STRING" | git hash-object --stdin) || {
    echo "CHORE-FAIL $SCRIPT stage=receipt: cannot fingerprint the executing script" >&2
    exit 80
  }
  CHORE_BLOB_ATTESTED=true
else
  CHORE_BLOB=$(git hash-object "${CHORE_SELF:-$0}")
fi
readonly CHORE_BLOB CHORE_BLOB_ATTESTED
CHORE_CI_TARGET=
CHORE_HEAD=
chore_ledger() { # <exit> <stage>
  local invocation=
  if [ "$CHORE_BLOB_ATTESTED" = true ] && [[ "${CHORE_INVOCATION_ID:-}" =~ ^[0-9a-f]{32}$ ]]; then invocation=$CHORE_INVOCATION_ID; fi
  printf '{"ts":"%s","script":"%s","blob":"%s","clone":"%s","head":"%s","exit":%s,"stage":"%s","crew":"%s","ci_target":"%s","blob_attested":%s,"invocation":"%s"}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$SCRIPT" "$CHORE_BLOB" "$(_chore_clone)" \
    "${CHORE_HEAD:-$(git rev-parse HEAD)}" "$1" "$2" "$(_chore_crew)" "${CHORE_CI_TARGET:-}" "$CHORE_BLOB_ATTESTED" "$invocation" >> "$CHORE_LEDGER" || {
      if [ "$CHORE_BLOB_ATTESTED" = true ]; then
        echo "CHORE-FAIL $SCRIPT stage=receipt-write: cannot record outcome $2 (exit $1), invocation ${invocation:-unassigned}" >&2
        exit 81
      fi
      return 1
    }
}
chore_fail() { # <stage> <exit> <message>
  echo "CHORE-FAIL $SCRIPT stage=$1: $3" >&2; chore_ledger "$2" "$1"; exit "$2"
}
chore_ok() { chore_ledger 0 "${1:-done}"; }
