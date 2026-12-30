#!/usr/bin/env bash
# B-WORKFLOW-TRIM OBJ-1 (KD-232), phase 2 of 2: commit exactly what stage.sh showed, then push.
# usage: bash scripts/crew-tooling/chores/commit-push.sh --staged <BASE:TREE> <msgfile> <path>...
#        bash scripts/crew-tooling/chores/commit-push.sh --resume <exact SHA>
# Refuses if: the paths differ from stage's; the index changed since stage; the working tree of the
# paths differs from the index (git commit -- <paths> takes the WORKING TREE, so an edit after the
# read would otherwise be committed unread); the index holds other paths; the clone is behind.
# The path-limited form is kept (CLAUDE.md rule 25, enforced by guard-bare-commit); the worktree check above it is what
# makes the committed blob equal the blob that was read (self-test case e, Langston BLOCKER-1).
set -uo pipefail
SCRIPT=commit-push; . "$(dirname "$0")/_ledger.sh"
HERE=$(cd "$(dirname "$0")" && pwd)
check_save_guards() {
  local command=$1 operation=$2
  local -a guard_args=("$TOP" "$command")
  if [ "$CHORE_BLOB_ATTESTED" = true ]; then guard_args+=(--require-save-guards); fi
  node "$HERE/run-guards.mjs" "${guard_args[@]}"
  case $? in
    0) return 0 ;;
    2) chore_fail guard-refused 79 "a guard refused: $operation" ;;
    3) chore_fail guard-timeout 79 "a guard exceeded its time limit: $operation" ;;
    *) chore_fail guard-incomplete 79 "the guard check could not complete: $operation" ;;
  esac
}
publish_verified() {
  local sha=$1 branch=$2 parent ref remote tab push_report push_status=0 endpoint spec
  local destination="chore-save-$BASHPID" config_count=${GIT_CONFIG_COUNT:-0}
  ref="refs/heads/$branch"
  parent=$(git rev-parse --verify "$sha^") || chore_fail receipt 80 "could not read parent of $sha"
  CHORE_HEAD=$sha
  endpoint=$(git remote get-url --push --all origin) || chore_fail fetch 66 "could not resolve the push destination"
  [[ -n $endpoint && $endpoint != *$'\n'* && $config_count =~ ^[0-9]+$ ]] ||
    chore_fail fetch 66 "Save requires one configured push destination"
  # Give both operations the same process-local remote. The URL itself stays out of the guard payload.
  local -x "GIT_CONFIG_KEY_$config_count=remote.$destination.url" "GIT_CONFIG_VALUE_$config_count=$endpoint"
  ((config_count+=1))
  local -x "GIT_CONFIG_KEY_$config_count=remote.$destination.pushurl" "GIT_CONFIG_VALUE_$config_count=$endpoint"
  ((config_count+=1))
  # Preserve origin's usual tracking update only when origin also fetches from this endpoint.
  if [ "$(git remote get-url origin)" = "$endpoint" ]; then
    while IFS= read -r spec; do
      local -x "GIT_CONFIG_KEY_$config_count=remote.$destination.fetch" "GIT_CONFIG_VALUE_$config_count=$spec"
      ((config_count+=1))
    done < <(git config --get-all remote.origin.fetch)
  fi
  local -x GIT_CONFIG_COUNT=$config_count
  tab=$'\t'
  local -a push=(git push --porcelain -q --no-follow-tags "$destination" "$sha:$ref")
  DAWNTRADER_CHORE_SAVE_SHA="$sha" DAWNTRADER_CHORE_SAVE_PARENT="$parent" \
    check_save_guards "$(printf '%q ' "${push[@]}")" "local commit $sha kept without a push"
  [ "$(git symbolic-ref --quiet HEAD)" = "$ref" ] && [ "$(git rev-parse --verify HEAD)" = "$sha" ] ||
    chore_fail receipt 80 "branch or HEAD changed during checks: kept verified commit $sha"
  # Git may apply another insteadOf rule to an already-resolved URL used in an alias.
  # ls-remote resolves process-local remotes. remote get-url only sees configured names.
  # The explicit pushurl bypasses pushInsteadOf and uses the same insteadOf mapping as url.
  [ "$(git remote get-url --push --all origin)" = "$endpoint" ] &&
    [ "$(git config --get-all "remote.$destination.pushurl")" = "$endpoint" ] &&
    [ "$(git ls-remote --get-url "$destination")" = "$endpoint" ] ||
    chore_fail fetch 66 "Git rewrote or changed the push destination: kept local commit $sha"
  # Read the live ref after the guards. The normal fast-forward rule still protects the race after this read.
  remote=$(git ls-remote --exit-code "$destination" "$ref") ||
    chore_fail fetch 66 "could not read $ref before push: kept local commit $sha"
  if [ "$remote" = "$sha$tab$ref" ]; then
    chore_ok already-published || return $?
    echo "ALREADY PUBLISHED $sha"
  else
    [ "$remote" = "$parent$tab$ref" ] ||
      chore_fail behind 67 "$ref no longer points to the verified commit's parent: kept local commit $sha"
    # A transport error can lose the response after the update has landed.
    push_report=$("${push[@]}") || push_status=$?
    [ "$(git ls-remote --get-url "$destination")" = "$endpoint" ] ||
      chore_fail push-unconfirmed 77 "Git changed the destination before readback: $sha"
    remote=$(git ls-remote --exit-code "$destination" "$ref") ||
      chore_fail push-unconfirmed 77 "push exited $push_status and the live ref could not be read: $sha"
    if [ "$remote" != "$sha$tab$ref" ]; then
      if [ "$push_status" != 0 ] && awk -F '\t' -v target="$sha:$ref" \
        '$1 == "!" && $2 == target && $3 ~ /^\[(remote )?rejected\]/ { print; rejected=1 } END { exit !rejected }' <<< "$push_report" >&2; then
        chore_fail push-rejected 76 "Git reported rejection for $sha:$ref and the live ref did not match"
      fi
      chore_fail push-unconfirmed 77 "push exited $push_status and $ref did not read back as $sha"
    fi
    [ "$push_status" = 0 ] || echo "Push exited $push_status; independent readback verified $ref at $sha" >&2
    chore_ok pushed || return $?
    echo "PUSHED $sha"
  fi
}

[ $# -ge 2 ] || chore_fail usage 64 "usage: commit-push.sh --staged <BASE:TREE> <msgfile> <path>... or --resume <exact SHA>"
TOP=$(git rev-parse --show-toplevel) || chore_fail repo 65 "not inside a git clone"
GD=$(git rev-parse --absolute-git-dir) || chore_fail repo 65 "cannot locate the Git directory"
BR=$(git symbolic-ref --quiet HEAD) || chore_fail repo 65 "a checked-out branch is required"
BR=${BR#refs/heads/}
REC="$GD/chore-stage.rec"; PENDING="$GD/chore-push.rec"
if [ "$1" = --resume ]; then
  [ $# -eq 2 ] && [[ $2 =~ ^[0-9a-f]{40}$ ]] || chore_fail usage 64 "resume requires one full commit SHA"
  [ -f "$PENDING" ] && [ "$(cat "$PENDING")" = "$(printf '%s\n%s' "$BR" "$2")" ] &&
    [ "$(git rev-parse --verify HEAD)" = "$2" ] || chore_fail receipt 80 "no matching verified receipt for this branch and HEAD"
  cd "$TOP" || chore_fail repo 65 "cannot enter $TOP"
  publish_verified "$2" "$BR"
  exit $?
fi

[ $# -ge 4 ] && [ "$1" = --staged ] && [[ $2 =~ ^[0-9a-f]{40}:[0-9a-f]{40}$ ]] ||
  chore_fail usage 64 "supply --staged with the token printed under the diff you read"
TOKEN=$2; MSG=$3; shift 3
cd "$TOP" || chore_fail repo 65 "cannot enter $TOP"
[ -s "$MSG" ] || chore_fail usage 64 "message file missing or empty: $MSG"
MSG=$(cd "$(dirname "$MSG")" && pwd)/$(basename "$MSG")
[ -f "$REC" ] || chore_fail no-stage 71 "no stage record: run stage.sh first and read its output"
STAGED=$(cat "$REC") || chore_fail receipt 80 "cannot read the staging receipt"
[ "$TOKEN" = "$(head -n 1 <<<"$STAGED")" ] ||
  chore_fail receipt 80 "the staging receipt changed: stage again and read the new diff"
PATHS=$(sed -n '2,/^--$/p' <<<"$STAGED" | sed '$d'); BLOBS=$(sed '1,/^--$/d' <<<"$STAGED")
[ "$(sort <<<"$PATHS")" = "$(printf '%s\n' "$@" | sort)" ] || chore_fail paths-differ 72 "paths differ from the ones staged (set-compared)"
READ_TREE=${TOKEN#*:}
[ -n "$READ_TREE" ] && [ "$READ_TREE" = "$(git write-tree)" ] || chore_fail index-changed 73 "the index changed after you read it: stage again"
git diff --quiet -- "$@" || chore_fail worktree-changed 74 "the files changed after staging; commit would take unread content: stage again"
OTHER=$(comm -23 <(git diff --cached --name-only | sort) <(git diff --cached --name-only -- "$@" | sort))
[ -z "$OTHER" ] || chore_fail mixed-index 68 "the index holds paths you did not name: $(echo $OTHER)"
git fetch -q origin || chore_fail fetch 66 "git fetch failed"
B=$(git rev-list --count "HEAD..origin/$BR") || chore_fail fetch 66 "cannot compare with origin/$BR"
[ "$B" = 0 ] || chore_fail behind 67 "behind origin/$BR by $B: git pull --rebase, then stage again"
PARENT=$(git rev-parse --verify HEAD) || chore_fail repo 65 "cannot read the commit parent"
[ "$PARENT" = "${TOKEN%:*}" ] || chore_fail receipt 80 "HEAD changed since staging: read a fresh diff before committing"
[ "$PARENT" = "$(git rev-parse --verify "origin/$BR")" ] ||
  chore_fail receipt 80 "review the outstanding local commits or resume the last verified SHA before creating another save"
[ "${CHORE_SELFTEST:-}" = 1 ] && [ -n "${CHORE_TEST_BETWEEN:-}" ] && eval "$CHORE_TEST_BETWEEN"   # self-test seam only
# The app's guards see only "bash commit-push.sh", so show them the real commit first (run-guards.mjs; r3 folded finding).
check_save_guards "git commit -q -F $(printf %q "$MSG") -- $(printf '%q ' "$@")" "nothing committed"
git commit -q -F "$MSG" -- "$@" || chore_fail commit 75 "git commit failed"
NEW=$(git rev-parse --verify HEAD) || chore_fail receipt 80 "cannot identify the committed object"
# Runtime invariant before the irreversible edge (Langston BLOCKER-1 cond 1): every committed blob equals the blob read.
GOT=$(git ls-tree -r "$NEW" -- "$@" | awk -F'\t' '{split($1,m," "); print m[3]"\t"$2}') ||
  chore_fail receipt 80 "cannot verify the committed blobs of $NEW"
if [ "$GOT" != "$BLOBS" ] || [ "$(git rev-parse "$NEW^{tree}")" != "$READ_TREE" ] ||
   [ "$(git rev-parse "$NEW^")" != "$PARENT" ]; then
  diff <(echo "$BLOBS") <(echo "$GOT") | sed 's/^</READ:     /;s/^>/COMMITTED:/' | grep -v '^[0-9]'
  chore_fail blob-mismatch 78 "commit $NEW differs from what was read; NOT pushed, nothing reset: inspect it"
fi
RECORD=$(mktemp "$PENDING.XXXXXX") || chore_fail receipt 80 "cannot create the verified receipt for $NEW"
if ! printf '%s\n%s\n' "$BR" "$NEW" > "$RECORD" || ! mv -f "$RECORD" "$PENDING"; then
  rm -f -- "$RECORD"
  chore_fail receipt 80 "cannot save the verified receipt for $NEW"
fi
rm -f -- "$REC" || chore_fail receipt 80 "cannot retire the staging record for $NEW"
publish_verified "$NEW" "$BR"
