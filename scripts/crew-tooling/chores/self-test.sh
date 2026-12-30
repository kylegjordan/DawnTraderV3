#!/usr/bin/env bash
# B-WORKFLOW-TRIM OBJ-1 proof: stage.sh + commit-push.sh against a throwaway repo and bare origin.
# usage: bash scripts/crew-tooling/chores/self-test.sh   -> PASS/FAIL per case, exit 0 only if all pass.
set -u
H=$(cd "$(dirname "$0")" && pwd); W=$(mktemp -d); export CHORE_LEDGER="$W/ledger.jsonl"; E="$W/err"
git init -q --bare "$W/origin.git"; git clone -q "$W/origin.git" "$W/a" 2>"$E"
cd "$W/a"; git config user.email t@t; git config user.name t; git checkout -q -b main
echo x > f1; echo y > f2; git add f1 f2; git commit -q -m init; git push -q -u origin main
F=0; t() { if [ "$2" = "$3" ]; then echo "PASS $1"; else echo "FAIL $1 (exit $2, want $3)"; F=1; fi; }
echo m > "$W/msg"
stage_f1() {
  bash "$H/stage.sh" f1 >"$W/staged" || return
  TOKEN=$(sed -n 's/^STAGED //p' "$W/staged")
}
echo x2 > f1; stage_f1; bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >/dev/null
t "a clean run pushes" $? 0
[ "$(git ls-remote origin main | cut -f1)" = "$(git rev-parse HEAD)" ] && [ "$(git rev-parse origin/main)" = "$(git rev-parse HEAD)" ] &&
  [ "$(git log -1 --name-only --format= HEAD)" = f1 ] && echo "PASS a pushed exactly f1 and advanced origin tracking" || { echo "FAIL a content or tracking"; F=1; }
echo y2 > f2; git add f2; echo x3 > f1; bash "$H/stage.sh" f1 >/dev/null 2>"$E"; t "b foreign staged path refused" $? 68
git reset -q --hard
bash "$H/stage.sh" f1 >/dev/null 2>"$E"; t "b2 nothing to commit refused" $? 70
echo x3 > f1; stage_f1; echo z > f2; git add f2; bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >/dev/null 2>"$E"; t "c index changed after read refused" $? 73
git reset -q f2; git checkout -q -- f2
stage_f1; echo x4 > f1; bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >/dev/null 2>"$E"; t "c2 file edited after read refused" $? 74
git reset -q --hard
echo READ > f1; stage_f1; RB=$(git rev-parse :f1); echo SNEAKED > f1
bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >/dev/null 2>"$E"; RC=$?
[ "$(git rev-parse HEAD:f1)" != "$(git hash-object f1)" ] && [ $RC = 74 ] && echo "PASS e worktree changed after read: nothing unread committed" || { echo "FAIL e"; F=1; }
git checkout -q -- f1; stage_f1; bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >/dev/null
[ "$(git rev-parse HEAD:f1)" = "$RB" ] && echo "PASS e2 committed blob equals the blob that was read" || { echo "FAIL e2"; F=1; }
echo READ2 > f1; stage_f1
CHORE_SELFTEST=1 CHORE_TEST_BETWEEN='echo RACE > f1; git add f1' bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >/dev/null 2>"$E"; RC=$?
[ $RC = 78 ] && [ "$(git rev-list --count origin/main..HEAD)" = 1 ] && echo "PASS f change between gate and commit: refused before push" || { echo "FAIL f ($RC)"; F=1; }
git reset -q --hard origin/main
git config diff.external true
echo first-view > f1; stage_f1
FIRST_TOKEN=$TOKEN
grep -qx '+first-view' "$W/staged" || { echo "FAIL receipt first diff"; F=1; }
git config --unset diff.external
echo second-view > f1; stage_f1
[ "$FIRST_TOKEN" != "$TOKEN" ] && grep -qx '+second-view' "$W/staged" || { echo "FAIL receipt changed diff"; F=1; }
H0=$(git rev-parse HEAD)
bash "$H/commit-push.sh" --staged "$FIRST_TOKEN" "$W/msg" f1 >/dev/null 2>"$E"; t "f2 another staging call cannot authorize its unread tree" $? 80
[ "$(git rev-parse HEAD)" = "$H0" ] || { echo "FAIL f2 created a commit"; F=1; }
git reset -q --hard origin/main
git clone -q -b main "$W/origin.git" "$W/b" 2>"$E"; (cd "$W/b"; git config user.email t@t; git config user.name t; echo q > f3; git add f3; git commit -q -m b; git push -q)
echo x5 > f1; bash "$H/stage.sh" f1 >/dev/null 2>"$E"; t "d behind origin refused" $? 67
git reset -q --hard; git pull -q --rebase origin main 2>"$E"
mkdir -p .claude; printf '%s' '{"hooks":{"PreToolUse":[{"matcher":"Bash","hooks":[{"type":"command","command":"grep -q \"$GUARD_WORD\" && { echo refused-by-test >&2; exit 2; } || exit 0"}]}]}}' > .claude/settings.local.json
echo x6 > f1; stage_f1; H0=$(git rev-parse HEAD)
GUARD_WORD="git commit" bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >/dev/null 2>"$E"; RC=$?
[ $RC = 79 ] && [ "$(git rev-parse HEAD)" = "$H0" ] && grep -q refused-by-test "$E" &&
  tail -n 1 "$CHORE_LEDGER" | grep -q '"exit":79,"stage":"guard-refused"' && echo "PASS g a guard refusing the inner commit stops it: nothing committed" || { echo "FAIL g ($RC)"; F=1; }
GUARD_WORD="git push" bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >/dev/null 2>"$E"; RC=$?
[ $RC = 79 ] && [ "$(git rev-list --count origin/main..HEAD)" = 1 ] && echo "PASS h a guard refusing the inner push stops it: committed locally, not pushed" || { echo "FAIL h ($RC)"; F=1; }
git reset -q --hard origin/main
# Resume a verified local commit, without creating an additional commit.
echo resume > f1; stage_f1
GUARD_WORD="git push" bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >/dev/null 2>"$E"; t "h2 push refusal preserves a verified local commit" $? 79
SAVED=$(git rev-parse HEAD); PARENT=$(git rev-parse "$SAVED^")
GUARD_WORD=never-match bash "$H/commit-push.sh" --resume "$PARENT" >/dev/null 2>"$E"; t "h3 resume rejects any other SHA" $? 80
GUARD_WORD="git push" bash "$H/commit-push.sh" --resume "$SAVED" >/dev/null 2>"$E"; t "h4 resume runs push guards again" $? 79
GUARD_WORD=never-match bash "$H/commit-push.sh" --resume "$SAVED" >"$W/resume" 2>"$E"; t "h5 resume publishes the verified SHA" $? 0
grep -qx "PUSHED $SAVED" "$W/resume" && [ "$(git rev-parse HEAD)" = "$SAVED" ] &&
  [ "$(git ls-remote origin refs/heads/main | cut -f1)" = "$SAVED" ] || { echo "FAIL h5 exact SHA readback"; F=1; }
GUARD_WORD=never-match bash "$H/commit-push.sh" --resume "$SAVED" >"$W/resume" 2>"$E"; t "h6 a confirmed resume is idempotent" $? 0
grep -qx "ALREADY PUBLISHED $SAVED" "$W/resume" || { echo "FAIL h6 repeated save claim"; F=1; }

# Advance the peer while the push guard runs. The post-guard read must stop before invoking git push.
PEER=$(cd "$W/b" && pwd); export PEER
git -C "$PEER" pull -q --ff-only origin main
echo changed > "$PEER/f3"; git -C "$PEER" add f3; git -C "$PEER" commit -q -m peer
printf '%s' '{"hooks":{"PreToolUse":[{"matcher":"Bash","hooks":[{"type":"command","command":"grep -q \"git push\" && git -C \"$PEER\" push -q origin main || true"}]}]}}' > .claude/settings.local.json
echo race > f1; stage_f1
bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >/dev/null 2>"$E"; t "r remote advance during guard is refused before push" $? 67
grep -q 'stage=behind:' "$E" && [ "$(git ls-remote origin refs/heads/main | cut -f1)" = "$(git -C "$PEER" rev-parse HEAD)" ] ||
  { echo "FAIL r peer advancement control"; F=1; }
rm -f .claude/settings.local.json
git fetch -q origin; git reset -q --hard origin/main

printf '#!/bin/sh\necho deliberate-refusal >&2\nexit 1\n' > "$W/origin.git/hooks/pre-receive"
chmod +x "$W/origin.git/hooks/pre-receive"
echo reject > f1; stage_f1
bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >/dev/null 2>"$E"; t "r2 actual git rejection has its own stage" $? 76
grep -q 'stage=push-rejected:' "$E" && grep -q 'deliberate-refusal' "$E" &&
  [ "$(git ls-remote origin refs/heads/main | cut -f1)" = "$(git rev-parse HEAD^)" ] ||
  { echo "FAIL r2 rejection evidence"; F=1; }
rm -f "$W/origin.git/hooks/pre-receive"
git reset -q --hard origin/main

# Fail only the post-push remote read. The real local test remote must still receive the intended SHA.
export READBACK_TEST="$W/readback"
git() {
  if [ "$1" = ls-remote ] && [ "$2" = --exit-code ]; then
    [[ -e "$READBACK_TEST" ]] && return 1
    : > "$READBACK_TEST"
  fi
  command git "$@"
}
export -f git
echo unconfirmed > f1; stage_f1
bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >"$W/read" 2>"$E"; t "r3 successful push with failed remote read stays unconfirmed" $? 77
unset -f git
grep -q 'stage=push-unconfirmed:' "$E" && ! grep -q '^PUSHED ' "$W/read" &&
  [ "$(git ls-remote origin refs/heads/main | cut -f1)" = "$(git rev-parse HEAD)" ] ||
  { echo "FAIL r3 real upload and withheld success"; F=1; }
# Lose the Git process response after a real upload. Exact independent readback is still required.
git fetch -q origin
echo interrupted > f1; stage_f1
git() {
  if [ "$1" = push ]; then
    command git "$@" || return $?
    echo 'fixture: lost the push response' >&2
    return 128
  fi
  command git "$@"
}
export -f git
bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >"$W/read" 2>"$E"; t "r3a interrupted upload succeeds only with exact readback" $? 0
unset -f git
grep -q 'independent readback verified' "$E" && grep -qx "PUSHED $(git rev-parse HEAD)" "$W/read" &&
  [ "$(git ls-remote origin refs/heads/main | cut -f1)" = "$(git rev-parse HEAD)" ] ||
  { echo "FAIL r3a did not independently confirm the real upload"; F=1; }
# Without a structured rejection or exact readback, a generic Git failure remains unconfirmed.
echo interrupted-before-update > f1; stage_f1
git() { if [ "$1" = push ]; then return 128; fi; command git "$@"; }
export -f git
bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >"$W/read" 2>"$E"; t "r3b generic push failure without an update is unconfirmed" $? 77
unset -f git
grep -q 'stage=push-unconfirmed:' "$E" && ! grep -q '^PUSHED ' "$W/read" &&
  [ "$(git ls-remote origin refs/heads/main | cut -f1)" = "$(git rev-parse HEAD^)" ] ||
  { echo "FAIL r3b generic failure misclassified"; F=1; }
git reset -q --hard origin/main
# The configured push endpoint may differ from the fetch endpoint.
git clone -q --bare "$W/origin.git" "$W/push-only.git"
git remote set-url --push origin "$W/push-only.git"
echo split-endpoint > f1; stage_f1
bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >"$W/read" 2>"$E"
t 'r3c the push endpoint supplies both readbacks' $? 0
grep -qx "PUSHED $(git rev-parse HEAD)" "$W/read" &&
  [ "$(git ls-remote "$W/push-only.git" refs/heads/main | cut -f1)" = "$(git rev-parse HEAD)" ] &&
  [ "$(git ls-remote origin refs/heads/main | cut -f1)" = "$(git rev-parse HEAD^)" ] &&
  [ "$(git rev-parse origin/main)" = "$(git rev-parse HEAD^)" ] ||
  { echo 'FAIL r3c fetch and push destinations did not remain distinct'; F=1; }
git config --unset remote.origin.pushurl
git reset -q --hard origin/main

# A configured rewrite can turn the resolved alias URL into a different destination.
git clone -q --bare "$W/origin.git" "$W/rewritten.git" || exit 1
git config remote.origin.pushurl 'fixture-push:/origin.git'
git config "url.$W/.insteadOf" 'fixture-push:/'
git config "url.$W/rewritten.git.insteadOf" "$W/origin.git"
H0=$(git rev-parse HEAD)
echo twice-rewritten > f1; stage_f1
bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >"$W/read" 2>"$E"
t 'r3e a second rewrite of the push endpoint refuses before upload' $? 66
grep -q 'Git rewrote or changed the push destination' "$E" &&
  [ "$(command git --git-dir="$W/origin.git" rev-parse refs/heads/main)" = "$H0" ] &&
  [ "$(command git --git-dir="$W/rewritten.git" rev-parse refs/heads/main)" = "$H0" ] ||
  { echo 'FAIL r3e effective endpoint control'; F=1; }
git config --unset remote.origin.pushurl
git config --unset "url.$W/.insteadOf"
git config --unset "url.$W/rewritten.git.insteadOf"
git reset -q --hard origin/main

# A different checkout after upload cannot alter the confirmed commit in the ledger.
git() {
  if [ "$1" = push ]; then
    command git "$@" || return $?
    command git switch --detach -q HEAD^
    return $?
  fi
  command git "$@"
}
export -f git
echo switched-after-push > f1; stage_f1
bash "$H/commit-push.sh" --staged "$TOKEN" "$W/msg" f1 >"$W/read" 2>"$E"
t 'r3d the ledger retains the verified SHA when the checkout moves' $? 0
unset -f git
PUSHED=$(sed -n 's/^PUSHED //p' "$W/read")
[ -n "$PUSHED" ] && [ "$PUSHED" != "$(git rev-parse HEAD)" ] &&
  [ "$PUSHED" = "$(git ls-remote origin refs/heads/main | cut -f1)" ] &&
  tail -1 "$CHORE_LEDGER" | grep -q "\"head\":\"$PUSHED\"" || { echo 'FAIL r3d receipt followed the checkout'; F=1; }
git switch -q main
git fetch -q origin
PYTHON=$(command -v python || command -v python3)
"$PYTHON" "$H/../../pm/token-measure/chains.py" --self-test-save; t "r4 save classifier controls" $? 0

# The approved blobs must exercise the same stage, guard and remote confirmation path.
chores=scripts/crew-tooling/chores
mkdir -p "$chores"
cp "$H/_ledger.sh" "$H/run-guards.mjs" "$chores/"
mkdir -p .claude/hooks
write_save_guard_stubs() {
  for guard in guard-bare-commit guard-push-tsc-baseline guard-pm-slot guard-pm-decisions; do
    echo 'process.exit(0)' > ".claude/hooks/$guard.mjs"
  done
}
write_save_guard_stubs
save_settings() {
  printf '%s%s%s' '{"hooks":{"PreToolUse":[{"matcher":"Bash","hooks":[{"type":"command","command":"node \"$CLAUDE_PROJECT_DIR/.claude/hooks/guard-bare-commit.mjs\""},{"type":"command","command":"node \"$CLAUDE_PROJECT_DIR/.claude/hooks/guard-push-tsc-baseline.mjs\"","timeout":20},{"type":"command","command":"node \"$CLAUDE_PROJECT_DIR/.claude/hooks/guard-pm-slot.mjs\""},{"type":"command","command":"node \"$CLAUDE_PROJECT_DIR/.claude/hooks/guard-pm-decisions.mjs\""}' "${1:-}" ']}]}}' > .claude/settings.local.json
}
save_settings
stage_blob=$(git hash-object -w --no-filters "$H/stage.sh") || exit 1
save_blob=$(git hash-object -w --no-filters "$H/commit-push.sh") || exit 1
echo pinned-save > f1
bash "$H/run-pinned.sh" "$chores/stage.sh" "$stage_blob" f1 > "$W/pinned-stage" 2>"$E"; t 'r5 pinned stage' $? 0
PINNED_TOKEN=$(sed -n 's/^STAGED //p' "$W/pinned-stage")
bash "$H/run-pinned.sh" "$chores/commit-push.sh" "$save_blob" --staged "$PINNED_TOKEN" "$W/msg" f1 > "$W/pinned-save" 2>"$E"; t 'r6 pinned commit and push' $? 0
grep -qx "PUSHED $(git rev-parse HEAD)" "$W/pinned-save" &&
  tail -n 2 "$CHORE_LEDGER" | grep -q "\"script\":\"stage\",\"blob\":\"$stage_blob\".*\"blob_attested\":true" &&
  tail -n 1 "$CHORE_LEDGER" | grep -q "\"script\":\"commit-push\",\"blob\":\"$save_blob\".*\"blob_attested\":true" &&
  [ "$(git ls-remote origin refs/heads/main | cut -f1)" = "$(git rev-parse HEAD)" ] || { echo 'FAIL pinned save receipt'; F=1; }

# j: a guard past its registered limit refuses AND its grandchild is stopped. The grandchild writes a marker 4 s in; the limit is 1 s.
echo 'setTimeout(()=>require("fs").writeFileSync(process.argv[2],"x"),4000)' > "$W/grand.js"
echo 'require("child_process").spawnSync("node",[process.argv[2],process.argv[3]])' > "$W/parent.js"
M() { command -v cygpath >/dev/null && cygpath -m "$1" || echo "$1"; }
command -v cygpath >/dev/null && WIN=1 || WIN=0
J() { printf '{"hooks":{"PreToolUse":[{"matcher":"Bash","hooks":[{"type":"command","command":"node %s %s %s","timeout":%s}]}]}}' "$(M "$W/parent.js")" "$(M "$W/grand.js")" "$(M "$W")/$1" "$2" > .claude/settings.local.json; node "$H/run-guards.mjs" "$(M "$W/a")" "git push" 2>"$E"; }
J mark1 1; RC=$?; sleep 6
gone() { [ ! -e "$W/$1" ] || { [ $WIN = 0 ] && echo "SKIP $2 survivor check (the tree kill is Windows-only)"; }; }
[ $RC = 3 ] && grep -q ETIMEDOUT "$E" && gone mark1 j && echo "PASS j a guard past its limit refuses and leaves no process behind" || { echo "FAIL j ($RC, marker $(ls "$W" | grep -c mark1))"; F=1; }
J mark2 20; RC=$?
[ $RC = 0 ] && [ -e "$W/mark2" ] && echo "PASS j2 control: with a longer registered limit the same guard finishes" || { echo "FAIL j2 ($RC)"; F=1; }
# Exercise the real pinned wrapper with only the last output line retained by the caller.
echo guard-timeout > f1
stage_f1
H0=$(git rev-parse HEAD)
save_settings ',{"type":"command","command":"grep -q \"git commit\" && sleep 5 || true","timeout":1}'
bash "$H/run-pinned.sh" "$chores/commit-push.sh" "$save_blob" --staged "$TOKEN" "$W/msg" f1 2>&1 | tail -1 >"$E"
t 'j3 pinned save timeout with shortened output' "${PIPESTATUS[0]}" 79
grep -q 'stage=guard-timeout:' "$E" &&
  tail -1 "$CHORE_LEDGER" | grep -q '"exit":79,"stage":"guard-timeout".*"blob_attested":true' &&
  [ "$(git rev-parse HEAD)" = "$H0" ] && [ "$(git ls-remote origin refs/heads/main | cut -f1)" = "$H0" ] ||
  { echo "FAIL j3 timeout receipt or changed ref"; F=1; }

save_settings ',{"type":"command","command":"grep -q \"git push\" && sleep 5 || true","timeout":1}'
bash "$H/run-pinned.sh" "$chores/commit-push.sh" "$save_blob" --staged "$TOKEN" "$W/msg" f1 2>&1 | tail -1 >"$E"
t 'j4 pinned push stops on guard timeout' "${PIPESTATUS[0]}" 79
SAVED=$(git rev-parse HEAD)
grep -q 'stage=guard-timeout:' "$E" &&
  tail -1 "$CHORE_LEDGER" | grep -q '"exit":79,"stage":"guard-timeout".*"blob_attested":true' &&
  [ "$(git rev-parse "$SAVED^")" = "$H0" ] && [ "$(git ls-remote origin refs/heads/main | cut -f1)" = "$H0" ] ||
  { echo "FAIL j4 timeout receipt or changed remote ref"; F=1; }
rm -f .claude/settings.local.json
bash "$H/run-pinned.sh" "$chores/commit-push.sh" "$save_blob" --resume "$SAVED" >"$W/resume" 2>"$E"
t 'j5a missing project guard settings block resume' $? 79
grep -q 'stage=guard-incomplete:' "$E" &&
  [ "$(git ls-remote origin refs/heads/main | cut -f1)" = "$H0" ] || { echo "FAIL j5a missing guards"; F=1; }
save_settings
bash "$H/run-pinned.sh" "$chores/commit-push.sh" "$save_blob" --resume "$SAVED" >"$W/resume" 2>"$E"
t 'j5 pinned resume publishes the timed-out push only after guards pass' $? 0
grep -qx "PUSHED $SAVED" "$W/resume" || { echo "FAIL j5 exact SHA readback"; F=1; }
rm -rf .claude
# k: the tsc push gate's own layer, with a stand-in comparator and a copy of the gate whose only change is a 1 s limit.
echo 'let a=1' > k.ts; git add k.ts; git commit -q -m k; mkdir -p "$W/p/scripts"; C="$W/p/scripts/check-tsc-baseline.mjs"
G="$H/../../../.claude/hooks/guard-push-tsc-baseline.mjs"; sed 's/COMPARATOR_MS = 360 \* 1000/COMPARATOR_MS = 1000/' "$G" > "$W/gate.mjs"
grep -q 'COMPARATOR_MS = 1000' "$W/gate.mjs" || { echo "FAIL k the limit line was not found in the gate"; F=1; }
K() { printf '{"tool_name":"Bash","tool_input":{"command":"git push"}}' | CLAUDE_PROJECT_DIR="$(M "$W/p")" node "$(M "$1")" >/dev/null 2>"$E"; }
# through a shell, as the real check runs npx: a plain node child would die with its parent on Windows and prove nothing.
printf 'import{execSync}from"node:child_process";execSync("node %s %s")' "$(M "$W/grand.js")" "$(M "$W/mark3")" > "$C"
K "$W/gate.mjs"; RC=$?; sleep 6
[ $RC = 2 ] && grep -q 'timed out after' "$E" && gone mark3 k && echo "PASS k a type check past the gate's limit refuses and leaves no process behind" || { echo "FAIL k ($RC, marker $(ls "$W" | grep -c mark3))"; F=1; }
echo 'process.exit(0)' > "$C"; K "$G"; t "k2 a passing type check allows the push" $? 0
echo 'process.exit(1)' > "$C"; K "$G"; t "k3 a failing type check refuses" $? 2
rm "$C"; K "$G"; t "k4 a missing type check refuses" $? 2
git reset -q --hard origin/main

# The comparator has its own shorter deadline inside the hook. Every outcome below passes through pinned Save.
mkdir -p .claude/hooks scripts
write_save_guard_stubs
cp "$W/gate.mjs" .claude/hooks/guard-push-tsc-baseline.mjs
echo 'let b=2' > k.ts
bash "$H/stage.sh" k.ts >"$W/staged"
TOKEN=$(sed -n 's/^STAGED //p' "$W/staged")
H0=$(git rev-parse HEAD)
pinned_save() { bash "$H/run-pinned.sh" "$chores/commit-push.sh" "$save_blob" "$@"; }
expect_save_guard() {
  grep -q "stage=$1:" "$E" &&
    tail -1 "$CHORE_LEDGER" | grep -q "\"exit\":79,\"stage\":\"$1\".*\"blob_attested\":true" &&
    [ "$(git ls-remote origin refs/heads/main | cut -f1)" = "$H0" ] ||
    { echo "FAIL expected $1 receipt with unchanged remote"; F=1; }
}
echo '{malformed' > .claude/settings.local.json
pinned_save --staged "$TOKEN" "$W/msg" k.ts 2>&1 | tail -1 >"$E"
t 'k5 malformed configuration blocks the commit' "${PIPESTATUS[0]}" 79
expect_save_guard guard-incomplete
[ "$(git rev-parse HEAD)" = "$H0" ] || { echo "FAIL k5 created a commit"; F=1; }

save_settings
prepare_type_save() {
  git reset -q --hard "$H0" || exit 1
  rm -f .tsc-baseline.json scripts/check-tsc-baseline.mjs package.json package-lock.json tsconfig.json
  printf '%s\n' "${3:-let b=2}" > k.ts
  if [ -n "$1" ]; then printf '%s\n' "$1" > scripts/check-tsc-baseline.mjs; fi
  if [ "$1" = real ]; then cp "$H/../../check-tsc-baseline.mjs" scripts/check-tsc-baseline.mjs; fi
  if [ -n "${2:-}" ]; then printf '%s\n' "$2" > .tsc-baseline.json; fi
  type_paths=(k.ts)
  [ ! -f scripts/check-tsc-baseline.mjs ] || type_paths+=(scripts/check-tsc-baseline.mjs)
  [ ! -f .tsc-baseline.json ] || type_paths+=(.tsc-baseline.json)
  if [ "${4:-}" = locked ]; then
    cp "$W/type-fixture/"*.json . || exit 1
    type_paths+=(package.json package-lock.json tsconfig.json)
  fi
  bash "$H/stage.sh" "${type_paths[@]}" >"$W/staged" || exit 1
  TOKEN=$(sed -n 's/^STAGED //p' "$W/staged")
}
type_save() { pinned_save --staged "$TOKEN" "$W/msg" "${type_paths[@]}"; }

prepare_type_save 'setTimeout(()=>{},4000)'
type_save 2>&1 | tail -1 >"$E"
t 'k6 inner comparator timeout blocks the push' "${PIPESTATUS[0]}" 79
expect_save_guard guard-timeout
SAVED=$(git rev-parse HEAD)
[ "$(git rev-parse "$SAVED^")" = "$H0" ] || { echo "FAIL k6 missing verified local commit"; F=1; }
echo 'process.exit(74)' > scripts/check-tsc-baseline.mjs
pinned_save --resume "$SAVED" 2>&1 | tail -1 >"$E"
t 'k6b an uncommitted comparator cannot approve the pending commit' "${PIPESTATUS[0]}" 79
expect_save_guard guard-timeout

prepare_type_save 'console.error("CHORE-GUARD timeout"); process.exit(73)'
type_save 2>&1 | tail -1 >"$E"
t 'k7 deliberate baseline failure blocks the push' "${PIPESTATUS[0]}" 79
expect_save_guard guard-refused
prepare_type_save ''
type_save 2>&1 | tail -1 >"$E"
t 'k8 missing comparator blocks the push' "${PIPESTATUS[0]}" 79
expect_save_guard guard-incomplete
prepare_type_save 'const missing = ;'
type_save 2>&1 | tail -1 >"$E"
t 'k8e comparator syntax fault blocks without a deliberate refusal' "${PIPESTATUS[0]}" 79
expect_save_guard guard-incomplete
prepare_type_save 'process.exit(0)'
type_save 2>&1 | tail -1 >"$E"
t 'k8f comparator silent success blocks without a completed result' "${PIPESTATUS[0]}" 79
expect_save_guard guard-incomplete
prepare_type_save real
type_save 2>&1 | tail -1 >"$E"
t 'k8a missing real baseline blocks the push' "${PIPESTATUS[0]}" 79
expect_save_guard guard-incomplete
prepare_type_save real '{malformed'
type_save 2>&1 | tail -1 >"$E"
t 'k8b malformed real baseline blocks the push' "${PIPESTATUS[0]}" 79
expect_save_guard guard-incomplete
mkdir -p "$W/fake-tsc" "$W/type-fixture"
cp "$G" .claude/hooks/guard-push-tsc-baseline.mjs
node - "$(M "$H/../../../package-lock.json")" "$(M "$W/type-fixture")" <<'NODE' || exit 1
const fs = require('node:fs');
const path = require('node:path');
const [lockPath, directory] = process.argv.slice(2);
const typescript = JSON.parse(fs.readFileSync(lockPath)).packages['node_modules/typescript'];
const manifest = { name: 'save-fixture', version: '1.0.0', devDependencies: { typescript: typescript.version } };
const lock = { name: manifest.name, version: manifest.version, lockfileVersion: 3,
  packages: { '': manifest, 'node_modules/typescript': typescript } };
for (const [file, content] of Object.entries({ 'package.json': manifest, 'package-lock.json': lock,
  'tsconfig.json': { files: ['k.ts'] } })) {
  fs.writeFileSync(path.join(directory, file), JSON.stringify(content)+'\n');
}
NODE
printf '%s\n' '#!/usr/bin/env bash' 'exit 0' > "$W/fake-tsc/npx"
chmod +x "$W/fake-tsc/npx"
printf '%s\n' '@exit /b 0' > "$W/fake-tsc/npx.cmd"
prepare_type_save real '{"files":[{"path":"old.ts","errors":{"TS2322":{"old error":8}}}],"file_count":1,"total_errors":8}' 'const b: string=2' locked
PATH="$W/fake-tsc:$PATH" npm_config_bin_links=false type_save >"$W/real-regression" 2>"$E"
t 'k8c a proven type regression blocks despite a simultaneous baseline drop' $? 79
expect_save_guard guard-refused
grep -q 'typecheck regressed above baseline' "$E" || { echo 'FAIL k8c comparator failed for a different reason'; F=1; }
SAVED=$(git rev-parse HEAD)
echo 'let fixed=2' > k.ts
PATH="$W/fake-tsc:$PATH" pinned_save --resume "$SAVED" >"$W/resume" 2>"$E"
t 'k8c2 an unstaged source correction cannot approve a bad commit' $? 79
expect_save_guard guard-refused
grep -q 'typecheck regressed above baseline' "$E" || { echo 'FAIL k8c2 did not check the committed source'; F=1; }
prepare_type_save real '{"files":[],"file_count":0,"total_errors":0}'
PATH="$W/fake-tsc:$PATH" type_save 2>&1 | tail -1 >"$E"
t 'k8d compiler launch failure blocks even an empty valid baseline' "${PIPESTATUS[0]}" 79
expect_save_guard guard-incomplete
prepare_type_save real '{"files":[],"file_count":0,"total_errors":0}' 'const b: string="fixed"' locked
PATH="$W/fake-tsc:$PATH" npm_config_bin_links=false type_save >"$W/resume" 2>"$E"
t 'k9 the locked compiler allows a clean commit with npm links disabled' $? 0
SAVED=$(git rev-parse HEAD)
grep -qx "PUSHED $SAVED" "$W/resume" &&
  [ "$(git ls-remote origin refs/heads/main | cut -f1)" = "$SAVED" ] || { echo "FAIL k9 exact SHA readback"; F=1; }

# A stale checkout dependency must not satisfy the comparator for a different lockfile.
git reset -q --hard "$SAVED" || exit 1
cp "$G" .claude/hooks/guard-push-tsc-baseline.mjs
git rm -q tsconfig.json || exit 1
mkdir -p node_modules/fixture-stale
printf '%s\n' '{"name":"fixture-stale","version":"1.0.0"}' > node_modules/fixture-stale/package.json
printf '%s\n' '{"name":"save-fixture","version":"1.0.0"}' > package.json
printf '%s\n' '{"name":"save-fixture","version":"1.0.0","lockfileVersion":3,"packages":{"":{"name":"save-fixture","version":"1.0.0"}}}' > package-lock.json
printf '%s\n' "import {existsSync} from 'node:fs';" "process.exit(existsSync(new URL('../node_modules/fixture-stale/package.json',import.meta.url)) ? 74 : 73);" > scripts/check-tsc-baseline.mjs
type_paths=(package.json package-lock.json scripts/check-tsc-baseline.mjs tsconfig.json)
bash "$H/stage.sh" "${type_paths[@]}" >"$W/staged" || exit 1
TOKEN=$(sed -n 's/^STAGED //p' "$W/staged")
type_save >"$W/locked-regression" 2>"$E"
t 'k9b a package outside the candidate lockfile cannot approve the commit' $? 79
H0=$SAVED
expect_save_guard guard-refused
LOCKED_SAVE=$(git rev-parse HEAD)
mkdir -p compiler-parent
TEMP="$(M "$PWD/compiler-parent")" TMP="$(M "$PWD/compiler-parent")" TMPDIR="$(M "$PWD/compiler-parent")" \
  pinned_save --resume "$LOCKED_SAVE" >"$W/locked-inside" 2>"$E"
t 'k9c a compiler temp parent inside the checkout fails closed' $? 79
expect_save_guard guard-incomplete
grep -q 'compiler snapshot must be outside the active checkout' "$E" || { echo 'FAIL k9c snapshot isolation'; F=1; }
if [ "$(node -p 'process.platform')" = win32 ] && [ -n "${LOCALAPPDATA:-}" ]; then
  mkdir -p "$W/ambient-temp/node_modules"
  TEMP="$(M "$W/ambient-temp")" TMP="$(M "$W/ambient-temp")" TMPDIR="$(M "$W/ambient-temp")" \
    pinned_save --resume "$LOCKED_SAVE" >"$W/locked-relocated" 2>"$E"
  t 'k9d ambient Windows Temp dependencies still reach the isolated comparator' $? 79
  expect_save_guard guard-refused
fi

# The real PM decision hook must differentiate an unreadable staged ledger from an uncited placement.
git clone -q -b main "$W/origin.git" "$W/DawnTraderV3-pm" && cd "$W/DawnTraderV3-pm" || exit 1
git config user.email t@t; git config user.name t
mkdir -p .claude/hooks "$chores" scripts/pm 1-system-manual/pm
write_save_guard_stubs
save_settings
cp "$H/_ledger.sh" "$H/run-guards.mjs" "$chores/"
cp "$H/../../../.claude/hooks/guard-pm-decisions.mjs" .claude/hooks/
cp "$H/../../pm/reconcile-decisions.mjs" scripts/pm/
save_blob=$(git hash-object -w --no-filters "$H/commit-push.sh") || exit 1
export PM_RECONCILE_REF=origin/main PM_SLOT_MISS_LOG="$W/pm-misses.log" PM_SLOT_PROBE_LOG="$W/pm-probe.log"
H0=$(git rev-parse HEAD)
ledger=1-system-manual/pm/DECISIONS.md
printf '%s\n' '| Bad header | date | anchors | status | kind |' '| KD-999 | 2026-12-30 | none | OPEN | placement |' > "$ledger"
bash "$H/stage.sh" "$ledger" >"$W/staged" || exit 1
TOKEN=$(sed -n 's/^STAGED //p' "$W/staged")
pinned_save --receipt-id 00000000000000000000000000000001 --staged "$TOKEN" "$W/msg" "$ledger" 2>&1 | tail -1 >"$E"
t 'k10 unreadable decision ledger blocks before commit' "${PIPESTATUS[0]}" 79
expect_save_guard guard-incomplete
tail -1 "$CHORE_LEDGER" | grep -q '"invocation":"00000000000000000000000000000001"' || { echo 'FAIL k10 receipt identifier'; F=1; }
printf '%s\n' '| D | date | anchors | status | kind |' '| KD-999 | 2026-12-30 | none | OPEN | placement |' > "$ledger"
bash "$H/stage.sh" "$ledger" >"$W/staged" || exit 1
TOKEN=$(sed -n 's/^STAGED //p' "$W/staged")
pinned_save --receipt-id 00000000000000000000000000000002 --staged "$TOKEN" "$W/msg" "$ledger" 2>&1 | tail -1 >"$E"
t 'k11 readable decision ledger still refuses uncited placement' "${PIPESTATUS[0]}" 79
expect_save_guard guard-refused
[ "$(git rev-parse HEAD)" = "$H0" ] || { echo 'FAIL k10/k11 created a commit'; F=1; }
mv scripts/pm/reconcile-decisions.mjs "$W/reconciler.mjs"
pinned_save --receipt-id 00000000000000000000000000000003 --staged "$TOKEN" "$W/msg" "$ledger" 2>&1 | tail -1 >"$E"
t 'k12 missing reconciliation program blocks before commit' "${PIPESTATUS[0]}" 79
expect_save_guard guard-incomplete
[ "$(git rev-parse HEAD)" = "$H0" ] || { echo "FAIL k12 created a commit"; F=1; }
mv "$W/reconciler.mjs" scripts/pm/reconcile-decisions.mjs
printf '%s\n' '| D | date | anchors | status | kind |' '| KD-999 | 2026-12-30 | PLACEMENT: warning text | OPEN | other |' > "$ledger"
bash "$H/stage.sh" "$ledger" >"$W/staged" || exit 1
TOKEN=$(sed -n 's/^STAGED //p' "$W/staged")
node scripts/pm/reconcile-decisions.mjs --index --require-kind --save-guard-result >"$W/warnings" 2>&1
t 'k13 control: reconciler reports an anchor warning' $? 73
grep -q 'PLACEMENT: warning text' "$W/warnings" || { echo 'FAIL k13 warning fixture'; F=1; }
pinned_save --receipt-id 00000000000000000000000000000004 --staged "$TOKEN" "$W/msg" "$ledger" >"$W/resume" 2>"$E"
t 'k13 an anchor warning containing placement text still allows the save' $? 0
[ "$(git ls-remote origin refs/heads/main | cut -f1)" = "$(git rev-parse HEAD)" ] || { echo 'FAIL k13 exact live readback'; F=1; }
# post.sh argument refusals (Langston r3 C-2/C-3); each refuses before any network step; a hang fails at the 10 s timeout.
timeout 10 bash "$H/post.sh" --sender >/dev/null 2>&1; t "i1 post.sh dangling --sender refused, no hang" $? 64
timeout 10 bash "$H/post.sh" --sender "PM Claude" --notifyy f1 >/dev/null 2>&1; t "i2 post.sh unknown option refused" $? 64
timeout 10 bash "$H/post.sh" --sender "PM Claude" f1 f2 >/dev/null 2>&1; t "i3 post.sh second file refused" $? 64
L=$(wc -l < "$CHORE_LEDGER"); [ "$L" -ge 8 ] && echo "PASS ledger has $L lines" || { echo "FAIL ledger $L lines"; F=1; }
rm -rf "$W"; exit $F
