#!/usr/bin/env bash
# B-WORKFLOW-TRIM OBJ-1 (KD-232), phase 2 of 2: commit exactly what stage.sh showed, then push.
# usage: bash scripts/crew-tooling/chores/commit-push.sh <msgfile> <path>...   (same paths as stage)
# Refuses if: the paths differ from stage's; the index changed since stage; the working tree of the
# paths differs from the index (git commit -- <paths> takes the WORKING TREE, so an edit after the
# read would otherwise be committed unread); the index holds other paths; the clone is behind.
# The path-limited form is kept (CLAUDE.md rule 25, enforced by guard-bare-commit); the worktree check above it is what
# makes the committed blob equal the blob that was read (self-test case e, Langston BLOCKER-1).
set -u
SCRIPT=commit-push; . "$(dirname "$0")/_ledger.sh"
HERE=$(cd "$(dirname "$0")" && pwd)
[ $# -ge 2 ] || chore_fail usage 64 "usage: commit-push.sh <msgfile> <path>..."
MSG=$1; shift
[ -s "$MSG" ] || chore_fail usage 64 "message file missing or empty: $MSG"
MSG=$(cd "$(dirname "$MSG")" && pwd)/$(basename "$MSG")
TOP=$(git rev-parse --show-toplevel) || chore_fail repo 65 "not inside a git clone"
cd "$TOP" || chore_fail repo 65 "cannot enter $TOP"
GD=$(git rev-parse --git-dir); REC="$GD/chore-stage.rec"
[ -f "$REC" ] || chore_fail no-stage 71 "no stage record: run stage.sh first and read its output"
PATHS=$(sed -n '2,/^--$/p' "$REC" | sed '$d'); BLOBS=$(sed '1,/^--$/d' "$REC")
[ "$(sort <<<"$PATHS")" = "$(printf '%s\n' "$@" | sort)" ] || chore_fail paths-differ 72 "paths differ from the ones staged (set-compared)"
[ "$(head -n 1 "$REC")" = "$(git write-tree)" ] || chore_fail index-changed 73 "the index changed after you read it: stage again"
git diff --quiet -- "$@" || chore_fail worktree-changed 74 "the files changed after staging; commit would take unread content: stage again"
OTHER=$(comm -23 <(git diff --cached --name-only | sort) <(git diff --cached --name-only -- "$@" | sort))
[ -z "$OTHER" ] || chore_fail mixed-index 68 "the index holds paths you did not name: $(echo $OTHER)"
BR=$(git rev-parse --abbrev-ref HEAD)
git fetch -q origin || chore_fail fetch 66 "git fetch failed"
B=$(git rev-list --count "HEAD..origin/$BR") || chore_fail fetch 66 "cannot compare with origin/$BR"
[ "$B" = 0 ] || chore_fail behind 67 "behind origin/$BR by $B: git pull --rebase, then stage again"
[ "${CHORE_SELFTEST:-}" = 1 ] && [ -n "${CHORE_TEST_BETWEEN:-}" ] && eval "$CHORE_TEST_BETWEEN"   # self-test seam only
# The app's guards see only "bash commit-push.sh", so show them the real commit first (run-guards.mjs; r3 folded finding).
node "$HERE/run-guards.mjs" "$TOP" "git commit -q -F $(printf %q "$MSG") -- $(printf '%q ' "$@")" || chore_fail guard 79 "a guard refused the commit (its reason is above); nothing committed"
git commit -q -F "$MSG" -- "$@" || chore_fail commit 75 "git commit failed"
NEW=$(git rev-parse HEAD)
# Runtime invariant before the irreversible edge (Langston BLOCKER-1 cond 1): every committed blob equals the blob read.
GOT=$(git ls-tree -r "$NEW" -- "$@" | awk -F'\t' '{split($1,m," "); print m[3]"\t"$2}')
if [ "$GOT" != "$BLOBS" ]; then
  diff <(echo "$BLOBS") <(echo "$GOT") | sed 's/^</READ:     /;s/^>/COMMITTED:/' | grep -v '^[0-9]'
  chore_fail blob-mismatch 78 "commit $NEW differs from what was read; NOT pushed, nothing reset: inspect it"
fi
rm -f "$REC"
node "$HERE/run-guards.mjs" "$TOP" "git push -q origin $BR" || chore_fail guard 79 "a guard refused the push (its reason is above): local commit $NEW, not pushed"
git push -q origin "$BR" || chore_fail push 76 "push rejected: local commit $NEW, not pushed. git pull --rebase, then push"
git branch -r --contains "$NEW" | grep -qx "  origin/$BR" || chore_fail push 76 "push returned but origin/$BR does not contain $NEW: local commit, not confirmed on GitHub"
echo "PUSHED $NEW"
chore_ok pushed
