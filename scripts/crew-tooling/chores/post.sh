#!/usr/bin/env bash
# B-WORKFLOW-TRIM OBJ-3 (KD-232): post a file to Discord #general in one command.
# usage: bash scripts/crew-tooling/chores/post.sh --sender "<display name>" [--notify] <file>
# The body goes to cc-send as --message "$(cat <file>)" (cc-send has no read-from-file mode; --file is an attachment).
# The remote copy sits in a 0700 directory under the sending account's home, not shared /tmp (#979), and is removed.
# The sender check is a TYPO GUARD on this wrapper only: cc-send itself does not validate --sender (Langston C-2c).
# The allowed names are read from the one site in code, crew-switch.py's CREWS 'claude' AND 'codex' lists, never a copy
# here: the same command serves both crews (Kyle 2026-12-16, KD-246).
set -u
SCRIPT=post; . "$(dirname "$0")/_ledger.sh"
S=""; N=""; F=""
# Langston r3 C-2/C-3: a dangling --sender, an unknown flag or a second file is refused, never looped on or silently taken.
while [ $# -gt 0 ]; do case "$1" in
  --sender) [ $# -ge 2 ] || chore_fail usage 64 "--sender needs a name"; S=$2; shift 2;;
  --notify) N=--notify; shift;;
  -*) chore_fail usage 64 "unknown option: $1";;
  *) [ -z "$F" ] || chore_fail usage 64 "one file only (got '$F' and '$1')"; F=$1; shift;; esac; done
TOP=$(git rev-parse --show-toplevel) || chore_fail repo 65 "not inside a git clone"
NAMES=$(grep -E "^\s*'(claude|codex)':\s*\[" "$TOP/comms-infra/crew-switch/crew-switch.py" | grep -oE "'[^']*(Claude|Codex)'") || chore_fail names 65 "cannot read the sender list from crew-switch.py"
grep -qxF "'$S'" <<<"$NAMES" || chore_fail usage 64 "sender '$S' is not one of: $(echo $NAMES)"
[ -s "$F" ] || chore_fail usage 64 "file missing or empty: $F"
# The app's guards see only "bash post.sh", so show them the real send first, in the form PM's slot guard resolves
# (--message "$(cat <file>)", read locally; a no-space copy so the path parses). Sender is from the fixed list above. r3 finding.
# Langston r3 C-1: the copy the guards read is the copy that is SENT, it lives 0600 under $HOME (not shared /tmp, #979),
# and its hash is re-checked just before the send, so a vetted body and a sent body cannot differ.
umask 077; mkdir -p "$HOME/.cc-post" && chmod 700 "$HOME/.cc-post" || chore_fail copy 66 "cannot make the private local directory"
G=$(mktemp "$HOME/.cc-post/p.XXXXXX") || chore_fail copy 66 "cannot make a local temp file"
trap 'rm -f "$G"' EXIT
cp "$F" "$G" || chore_fail copy 66 "cannot copy $F"; GW=$(cygpath -m "$G" 2>/dev/null || printf %s "$G")
HG=$(sha256sum "$G" | cut -c1-64)
node "$(cd "$(dirname "$0")" && pwd)/run-guards.mjs" "$TOP" "cc-send --sender '$S' $N --message \"\$(cat $GW)\"" || chore_fail guard 79 "a guard refused the post (its reason is above); nothing sent"
H=root@204.168.141.77
R=$(ssh "$H" 'umask 077; mkdir -p "$HOME/.cc-post" && chmod 700 "$HOME/.cc-post" && mktemp "$HOME/.cc-post/p.XXXXXX"') || chore_fail copy 66 "cannot make the private temp file on Helsinki"
[ "$(sha256sum "$G" | cut -c1-64)" = "$HG" ] || chore_fail blob-mismatch 78 "the body changed after the guards read it; nothing sent"
scp -q "$G" "$H:$R" || chore_fail copy 66 "scp to Helsinki failed"
OUT=$(ssh "$H" "cc-send --sender '$S' $N --message \"\$(cat '$R')\"; rc=\$?; rm -f '$R'; exit \$rc") || chore_fail send 77 "cc-send failed: $OUT"
echo "$OUT"
grep -q 'sent id=' <<<"$OUT" || chore_fail send 77 "no message id returned"
chore_ok sent
