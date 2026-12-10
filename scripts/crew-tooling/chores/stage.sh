#!/usr/bin/env bash
# B-WORKFLOW-TRIM OBJ-1 (KD-232), phase 1 of 2: stage explicit paths and SHOW the staged content.
# usage: bash scripts/crew-tooling/chores/stage.sh <path>...
# Keeps CLAUDE.md rule 25 / 25.c: explicit paths, fetch first, and the session READS the diff this
# prints. Records a fingerprint (index tree, pathspec list, per-file blobs) that commit-push.sh
# re-checks, so nothing can change between the read and the commit.
set -u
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
[ -n "$(git diff --cached --name-only -- "$@")" ] || chore_fail empty 70 "nothing to commit in the named paths"
GD=$(git rev-parse --git-dir)
# Record: line 1 index tree; then the pathspec list; then "--"; then the per-file blobs of every indexed file under it.
{ git write-tree; printf '%s\n' "$@"; echo --; git ls-files -s -- "$@" | awk -F'\t' '{split($1,m," "); print m[2]"\t"$2}'; } > "$GD/chore-stage.rec"
echo "== STAGED (read this before commit-push; rule 25.c) =="
git diff --cached --stat -- "$@"
git diff --cached -- "$@"
git status --porcelain | grep '^??' | sed 's/^/UNTRACKED (not staged): /'
chore_ok staged
