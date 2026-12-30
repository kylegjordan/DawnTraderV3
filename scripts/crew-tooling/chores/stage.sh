#!/usr/bin/env bash
# B-WORKFLOW-TRIM OBJ-1 (KD-232), phase 1 of 2: stage explicit paths and SHOW the staged content.
# usage: bash scripts/crew-tooling/chores/stage.sh <path>...
# Keeps CLAUDE.md rule 25 / 25.c: explicit paths, fetch first, and the session READS the diff this
# prints. Records a fingerprint (index tree, pathspec list, per-file blobs) that commit-push.sh
# re-checks, so nothing can change between the read and the commit.
set -uo pipefail
SCRIPT=stage; . "$(dirname "$0")/_ledger.sh"
[ $# -ge 1 ] || chore_fail usage 64 "usage: stage.sh <path>..."
TOP=$(git rev-parse --show-toplevel) || chore_fail repo 65 "not inside a git clone"
cd "$TOP" || chore_fail repo 65 "cannot enter $TOP"
BR=$(git rev-parse --abbrev-ref HEAD)
git fetch -q origin || chore_fail fetch 66 "git fetch failed"
B=$(git rev-list --count "HEAD..origin/$BR") || chore_fail fetch 66 "cannot compare with origin/$BR"
[ "$B" = 0 ] || chore_fail behind 67 "behind origin/$BR by $B commit(s): run git pull --rebase, then stage again"
OTHER=$(comm -23 <(git diff --cached --name-only | sort) <(git diff --cached --name-only -- "$@" | sort))
[ -z "$OTHER" ] || chore_fail mixed-index 68 "the index already holds paths you did not name (rule 25.c, check whose they are): $(echo $OTHER)"
git add -- "$@" || chore_fail add 69 "git add failed"
BASE=$(git rev-parse --verify HEAD) || chore_fail repo 65 "cannot read HEAD"
TREE=$(git write-tree) || chore_fail receipt 80 "cannot snapshot the index"
CHANGED=$(git diff --name-only "$BASE" "$TREE" -- "$@") || chore_fail receipt 80 "cannot read the saved paths"
[ -n "$CHANGED" ] || chore_fail empty 70 "nothing to commit in the named paths"
ALL_CHANGED=$(git diff --name-only "$BASE" "$TREE") || chore_fail receipt 80 "cannot read the complete captured tree"
OTHER=$(comm -23 <(sort <<<"$ALL_CHANGED") <(sort <<<"$CHANGED"))
[ -z "$OTHER" ] || chore_fail mixed-index 68 "the captured tree holds paths you did not name"
GD=$(git rev-parse --absolute-git-dir) || chore_fail repo 65 "cannot locate the Git directory"
BLOBS=$(git ls-tree -r "$TREE" -- "$@" | awk -F'\t' '{split($1,m," "); print m[3]"\t"$2}') ||
  chore_fail receipt 80 "cannot read blobs from the captured tree"
# The receipt, stat, and displayed diff all refer to the same immutable tree.
RECORD=$(mktemp "$GD/chore-stage.rec.XXXXXX") || chore_fail receipt 80 "cannot create the staging receipt"
if ! printf '%s\n' "$BASE:$TREE" "$@" -- "$BLOBS" > "$RECORD" || ! mv -f "$RECORD" "$GD/chore-stage.rec"; then
  rm -f -- "$RECORD"
  chore_fail receipt 80 "cannot save the staging receipt"
fi
echo "== STAGED (read this before commit-push; rule 25.c) =="
git diff --stat "$BASE" "$TREE" -- "$@" && git diff --no-ext-diff --no-textconv --binary "$BASE" "$TREE" -- "$@" ||
  chore_fail receipt 80 "cannot display the captured diff"
git status --porcelain | grep '^??' | sed 's/^/UNTRACKED (not staged): /'
chore_ok staged || exit $?
echo "STAGED $BASE:$TREE"
